// products/src/console/game/ReactionRescue/render/ReactionRescueStage.ts
// Excalibur による盤面の描画・演出。ゲームの状態 (GameState) を毎フレーム読み取って映すだけで、ゲームには何も返さない。
// 見た目の方針: 落下・移動・プレイヤーは液晶ゲーム風 (マス単位でカクカク、単色寄り)。フィルターだけ滑らかに動く。
// 爆発だけ、パーティクル・画面揺れ・閃光でリアルに派手にする
import { Actor, Canvas, Color, DisplayMode, Engine, vec } from 'excalibur'
import { reactionMap } from '@/maps/OmikujiData'
import { BOTTOM_ROW, CELL_PX, COLS, FILTER_ROW, ROWS, type FilterTile } from '../scripts/reactionRescueConstants'
import {
  explosionCountOf,
  valueTier,
  type FallingObject,
  type GameEvent,
  type GameState,
  type ReactionKey,
  type RisingObject,
} from '../scripts/reactionRescueEngine'
import {
  playAbsorb,
  playExplosion,
  playFilter,
  playGameOver,
  playReturn,
  playScore,
  playSpawn,
  playVanish,
} from './ReactionRescueAudio'

/** 盤面が読み取るゲームの窓口 (読み取り専用) */
export type ReactionRescueStageSource = {
  getState: () => GameState | null
  /** 溜まった演出用イベントを受け取って、空にする */
  drainEvents: () => GameEvent[]
}

const WIDTH = COLS * CELL_PX
const HEIGHT = ROWS * CELL_PX
const LCD_BACKGROUND = '#a9b79a'
const LCD_GRID = 'rgba(30, 42, 28, 0.10)'
const LCD_INK = '#1e2a1c'
/** 数値の色の段階 (0〜3。4 は虹色で、時計から作る) */
const TIER_COLORS = ['#1e2a1c', '#1d4ed8', '#15803d', '#c2410c'] as const

type Particle = { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; color: string }
type Popup = { text: string; x: number; y: number; age: number; color: string }
type Burst = { delay: number; x: number; y: number; power: number }
type Ring = { x: number; y: number; age: number }

export class ReactionRescueStage {
  private readonly engine: Engine
  private readonly particles: Particle[] = []
  private readonly popups: Popup[] = []
  private readonly bursts: Burst[] = []
  private readonly rings: Ring[] = []
  /** 巻き込んだ数 (打ち返しごと。音階を上げるのに使う) */
  private readonly absorbCounts = new Map<number, number>()
  /** フィルターのタイルが光る残り秒 (列ごと) */
  private readonly tileFlash = new Map<number, number>()
  private shake = 0
  private flash = 0
  private clock = 0
  private disposed = false

  constructor(
    canvas: HTMLCanvasElement,
    private readonly source: ReactionRescueStageSource
  ) {
    this.engine = new Engine({
      canvasElement: canvas,
      width: WIDTH,
      height: HEIGHT,
      displayMode: DisplayMode.FitContainerAndFill,
      backgroundColor: Color.fromHex(LCD_BACKGROUND),
      suppressPlayButton: true,
    })
    const board = new Actor({ pos: vec(WIDTH / 2, HEIGHT / 2), width: WIDTH, height: HEIGHT, z: 0 })
    board.graphics.use(new Canvas({ width: WIDTH, height: HEIGHT, cache: false, draw: (ctx) => this.draw(ctx) }))
    this.engine.add(board)
    this.engine.currentScene.on('preupdate', (event) => this.update(event.elapsed / 1000))
    void this.engine.start()
  }

  /** 画面を片付ける (Vue の onBeforeUnmount から呼ぶ) */
  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    this.engine.stop()
    this.engine.dispose()
    this.particles.length = 0
    this.popups.length = 0
    this.bursts.length = 0
  }

  // ---- 更新 (出来事の受け取りと、演出の時間を進める) ----

  private update(dt: number): void {
    const step = Math.min(dt, 0.1)
    this.clock += step
    for (const event of this.source.drainEvents()) this.handle(event)
    this.tickEffects(step)
  }

  private cx = (col: number): number => col * CELL_PX + CELL_PX / 2
  private cy = (row: number): number => row * CELL_PX + CELL_PX / 2

  private handle(event: GameEvent): void {
    switch (event.kind) {
      case 'spawn':
        playSpawn(valueTier(event.value))
        break
      case 'return':
        playReturn()
        this.rings.push({ x: this.cx(event.col), y: this.cy(BOTTOM_ROW), age: 0 })
        break
      case 'absorb': {
        const n = (this.absorbCounts.get(event.riseId) ?? 0) + 1
        this.absorbCounts.set(event.riseId, n)
        playAbsorb(n)
        this.popups.push({
          text: `+${event.value}`,
          x: this.cx(event.col),
          y: this.cy(FILTER_ROW),
          age: 0,
          color: '#facc15',
        })
        break
      }
      case 'filter': {
        if (event.tile.kind === 'mul' && event.tile.n === 1) break
        const good = event.tile.kind === 'add' || event.tile.n > 1
        playFilter(good)
        this.tileFlash.set(event.col, 0.25)
        this.popups.push({
          text: tileLabel(event.tile),
          x: this.cx(event.col),
          y: this.cy(FILTER_ROW) - 18,
          age: 0,
          color: good ? '#16a34a' : '#64748b',
        })
        break
      }
      case 'vanish':
        playVanish()
        for (let i = 0; i < 14; i++) this.addParticle(this.cx(event.col), this.cy(event.row), '#475569', 60, 0.5, 4)
        break
      case 'score':
        playScore(event.value)
        this.absorbCounts.delete(event.id)
        this.popups.push({ text: `+${event.value}`, x: this.cx(event.col), y: this.cy(0), age: 0, color: '#facc15' })
        for (let i = 0; i < 12; i++) this.addParticle(this.cx(event.col), this.cy(0), '#fde047', 90, 0.6, 3)
        break
      case 'explode': {
        const tier = valueTier(event.value)
        playExplosion(tier)
        const count = explosionCountOf(event.value)
        for (let i = 0; i < count; i++) {
          this.bursts.push({
            delay: i * 0.12,
            x: this.cx(event.col) + (i ? (Math.random() - 0.5) * 40 : 0),
            y: this.cy(event.row),
            power: 1 + tier,
          })
        }
        this.shake = Math.max(this.shake, 4 + tier * 4)
        this.flash = Math.max(this.flash, 0.25 + tier * 0.1)
        break
      }
      case 'gameOver':
        playGameOver()
        this.shake = 18
        break
      case 'damage':
        break
    }
  }

  private addParticle(x: number, y: number, color: string, speed: number, life: number, size: number): void {
    const angle = Math.random() * Math.PI * 2
    const v = speed * (0.3 + Math.random())
    this.particles.push({
      x,
      y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v,
      age: 0,
      life: life * (0.6 + Math.random() * 0.6),
      size,
      color,
    })
  }

  private tickEffects(dt: number): void {
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const burst = this.bursts[i]
      burst.delay -= dt
      if (burst.delay > 0) continue
      this.bursts.splice(i, 1)
      const colors = ['#fef08a', '#fb923c', '#ef4444', '#fff7ed']
      for (let k = 0; k < 18 + burst.power * 10; k++) {
        this.addParticle(
          burst.x,
          burst.y,
          colors[k % colors.length],
          140 + burst.power * 60,
          0.7,
          3 + Math.random() * 4
        )
      }
      this.flash = Math.max(this.flash, 0.2)
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]
      p.age += dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 220 * dt
      if (p.age >= p.life) this.particles.splice(i, 1)
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].age += dt
      if (this.popups[i].age > 0.8) this.popups.splice(i, 1)
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      this.rings[i].age += dt
      if (this.rings[i].age > 0.3) this.rings.splice(i, 1)
    }
    for (const [col, left] of this.tileFlash) {
      if (left - dt <= 0) this.tileFlash.delete(col)
      else this.tileFlash.set(col, left - dt)
    }
    this.shake = Math.max(0, this.shake - 40 * dt)
    this.flash = Math.max(0, this.flash - 1.5 * dt)
  }

  // ---- 描画 ----

  private draw(ctx: CanvasRenderingContext2D): void {
    const state = this.source.getState()
    ctx.save()
    if (this.shake > 0) ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake)
    this.drawBoard(ctx)
    if (state) {
      this.drawFilter(ctx, state)
      for (const obj of state.falling) this.drawFigure(ctx, obj.col * CELL_PX, obj.row * CELL_PX, obj)
      for (const rise of state.rising) this.drawFigure(ctx, rise.col * CELL_PX, Math.round(rise.y) * CELL_PX, rise)
      this.drawPlayer(ctx, state.playerCol, state.over)
    }
    this.drawEffects(ctx)
    ctx.restore()
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(255, 245, 220, ${Math.min(0.6, this.flash)})`
      ctx.fillRect(0, 0, WIDTH, HEIGHT)
    }
  }

  private drawBoard(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = LCD_BACKGROUND
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
    ctx.strokeStyle = LCD_GRID
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let c = 1; c < COLS; c++) {
      ctx.moveTo(c * CELL_PX + 0.5, 0)
      ctx.lineTo(c * CELL_PX + 0.5, HEIGHT)
    }
    for (let r = 1; r < ROWS; r++) {
      ctx.moveTo(0, r * CELL_PX + 0.5)
      ctx.lineTo(WIDTH, r * CELL_PX + 0.5)
    }
    ctx.stroke()
  }

  /** フィルター: 1 行ぶんのタイルが、滑らかに左へ流れる (盤面のカクカクとは対照的) */
  private drawFilter(ctx: CanvasRenderingContext2D, state: GameState): void {
    const len = state.filterTiles.length
    const base = Math.floor(state.filterOffset)
    const frac = state.filterOffset - base
    const y = FILTER_ROW * CELL_PX
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, y, WIDTH, CELL_PX)
    ctx.clip()
    for (let c = -1; c <= COLS; c++) {
      const tile = state.filterTiles[(((base + c) % len) + len) % len]
      const x = (c - frac) * CELL_PX
      const plain = tile.kind === 'mul' && tile.n === 1
      const flashing = (this.tileFlash.get(Math.round(c - frac)) ?? 0) > 0
      ctx.fillStyle = plain ? 'rgba(30, 42, 28, 0.05)' : tileColor(tile, flashing)
      ctx.fillRect(x + 3, y + 8, CELL_PX - 6, CELL_PX - 16)
      if (!plain) {
        ctx.fillStyle = '#f8fafc'
        ctx.font = 'bold 20px sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(tileLabel(tile), x + CELL_PX / 2, y + CELL_PX / 2)
      }
    }
    ctx.restore()
  }

  private colorOf(value: number): string {
    const tier = valueTier(value)
    return tier === 4 ? `hsl(${Math.floor(this.clock * 360) % 360}, 90%, 45%)` : TIER_COLORS[tier]
  }

  /** 棒人間 (絵文字を抱えている)。マス単位でカクカク動く */
  private drawFigure(ctx: CanvasRenderingContext2D, x: number, y: number, obj: FallingObject | RisingObject): void {
    const color = this.colorOf(obj.value)
    ctx.strokeStyle = color
    ctx.fillStyle = color
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    const mx = x + CELL_PX / 2
    ctx.beginPath()
    ctx.arc(mx, y + 14, 7, 0, Math.PI * 2)
    ctx.moveTo(mx, y + 21)
    ctx.lineTo(mx, y + 42)
    ctx.moveTo(mx, y + 28)
    ctx.lineTo(mx - 15, y + 18)
    ctx.moveTo(mx, y + 28)
    ctx.lineTo(mx + 15, y + 18)
    ctx.moveTo(mx, y + 42)
    ctx.lineTo(mx - 8, y + 58)
    ctx.moveTo(mx, y + 42)
    ctx.lineTo(mx + 8, y + 58)
    ctx.stroke()
    ctx.font = '24px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(emojiOf(obj.face), mx, y + 36)
    ctx.font = 'bold 15px sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText(`×${obj.value}`, x + 3, y + 10)
  }

  private drawPlayer(ctx: CanvasRenderingContext2D, col: number, over: boolean): void {
    const x = col * CELL_PX
    const y = BOTTOM_ROW * CELL_PX
    const mx = x + CELL_PX / 2
    ctx.strokeStyle = over ? '#7f1d1d' : LCD_INK
    ctx.fillStyle = ctx.strokeStyle
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(mx, y + 24, 7, 0, Math.PI * 2)
    ctx.moveTo(mx, y + 31)
    ctx.lineTo(mx, y + 46)
    ctx.moveTo(mx, y + 36)
    ctx.lineTo(mx - 16, y + 30)
    ctx.moveTo(mx, y + 36)
    ctx.lineTo(mx + 16, y + 30)
    ctx.moveTo(mx, y + 46)
    ctx.lineTo(mx - 7, y + 60)
    ctx.moveTo(mx, y + 46)
    ctx.lineTo(mx + 7, y + 60)
    ctx.stroke()
    // 受け止める板 (トランポリン)
    ctx.fillRect(x + 6, y + 14, CELL_PX - 12, 4)
  }

  private drawEffects(ctx: CanvasRenderingContext2D): void {
    for (const ring of this.rings) {
      ctx.strokeStyle = `rgba(250, 204, 21, ${1 - ring.age / 0.3})`
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(ring.x, ring.y, 10 + ring.age * 120, 0, Math.PI * 2)
      ctx.stroke()
    }
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, 1 - p.age / p.life)
      ctx.fillStyle = p.color
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size)
    }
    ctx.globalAlpha = 1
    ctx.font = 'bold 22px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (const popup of this.popups) {
      ctx.globalAlpha = Math.max(0, 1 - popup.age / 0.8)
      ctx.lineWidth = 4
      ctx.strokeStyle = '#1e2a1c'
      ctx.strokeText(popup.text, popup.x, popup.y - popup.age * 40)
      ctx.fillStyle = popup.color
      ctx.fillText(popup.text, popup.x, popup.y - popup.age * 40)
    }
    ctx.globalAlpha = 1
  }
}

const emojiOf = (key: ReactionKey): string => (reactionMap.youtube as Record<string, string>)[key] ?? '❤'

const tileLabel = (tile: FilterTile): string => {
  if (tile.kind === 'add') return `+${tile.n}`
  return tile.n === 0 ? '✕' : `×${tile.n}`
}

const tileColor = (tile: FilterTile, flashing: boolean): string => {
  if (flashing) return '#facc15'
  if (tile.kind === 'add') return '#2563eb'
  if (tile.n === 0) return '#475569'
  return tile.n >= 10 ? '#dc2626' : '#16a34a'
}
