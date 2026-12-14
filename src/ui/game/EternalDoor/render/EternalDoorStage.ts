// products/src/ui/game/EternalDoor/render/EternalDoorStage.ts
// Excalibur による描画・演出。ゲームの状態(GameState)を毎フレーム読み取って映すだけで、ゲームには何も返さない。
// ドット絵は、内部解像度(320×240)に整数座標の矩形で描き、拡大して見せる。登録キャラクター・進捗バー・各種表示は DOM(EternalDoorBoard.vue)
import { Actor, Canvas, Color, DisplayMode, Engine, vec } from 'excalibur'
import {
  DOOR_HEIGHT,
  DOOR_VISIBLE_SECONDS,
  DOOR_WIDTH,
  HIT_X,
  HINT_SECONDS,
  LANE_COUNT,
  LANE_HEIGHT,
  LANE_TOP,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  laneCenterY,
} from '../scripts/eternalDoorConstants'
import { doorApproach, type GameEvent, type GameState } from '../scripts/eternalDoorEngine'

/** 盤面が読み取るゲームの窓口(読み取り専用) */
export type EternalDoorStageSource = {
  getState: () => GameState
  /** 溜まった演出用イベントを受け取って、空にする */
  drainEvents: () => GameEvent[]
  /** 浮かべる絵文字を受け取って、空にする */
  drainPopups: () => string[]
}

const W = STAGE_WIDTH
const H = STAGE_HEIGHT

/** 背景(観客席)・トラックの流れる速さ(px/秒)。遠い背景ほどゆっくり */
const STAND_SPEED = 30
const TRACK_SPEED = 150
/** ドアが右端から HIT_X まで進む速さ(DOOR_VISIBLE_SECONDS で着く) */
const DOOR_START_X = W + DOOR_WIDTH / 2
const DOOR_SPEED = (DOOR_START_X - HIT_X) / DOOR_VISIBLE_SECONDS

// パレット(競技場: 屋根・観客席・芝・トラック。ドアは 3 枚とも同じ色)
const COLOR = {
  sky: '#8fd3f4',
  roof: '#9aa3ad',
  roofLight: '#c3cad2',
  roofDark: '#4d545c',
  truss: '#6e7680',
  standWall: '#5a6b86',
  standShade: '#46556d',
  grassA: '#3f9b45',
  grassB: '#378a3d',
  track: '#c9573b',
  trackMark: '#b04830',
  lane: '#f6efe2',
  border: '#2c5f31',
  doorOutline: '#1b2a52',
  doorBody: '#3a6fd8',
  doorPanel: '#2f5cb5',
  doorLight: '#7aa4f2',
  doorKnob: '#ffd34d',
  hint: '#ffe36e',
} as const
const SPECTATOR_COLORS = [
  '#f4c7a1',
  '#e8a97c',
  '#ffffff',
  '#e0463c',
  '#3f7fd6',
  '#f2c230',
  '#58b45a',
  '#b06ad6',
] as const

const TILE_W = 64
const ROOF_H = 34
const STAND_BOTTOM = 100
const GRASS_TOP = STAND_BOTTOM
const TRACK_BOTTOM = LANE_TOP + LANE_HEIGHT * LANE_COUNT

type Particle = { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; color: string }
type Popup = { emoji: string; x: number; y: number; age: number }
/** ドアを突破・跳ね返されたあとも、左へ流れていく他のドア */
type LeavingDoor = { x: number; lane: number }

/** 乱数(観客席の模様を、いつも同じにするため) */
const lcg = (seed: number) => {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 0x100000000
  }
}

/** 屋根と観客席の 1 タイル(横にタイルして流す)。観客は、タイルの中で静止している */
const buildStandTile = (): HTMLCanvasElement => {
  const tile = document.createElement('canvas')
  tile.width = TILE_W
  tile.height = STAND_BOTTOM
  const ctx = tile.getContext('2d')
  if (!ctx) return tile
  const rnd = lcg(20261215)

  // 空と屋根
  ctx.fillStyle = COLOR.sky
  ctx.fillRect(0, 0, TILE_W, ROOF_H)
  ctx.fillStyle = COLOR.roof
  ctx.fillRect(0, 6, TILE_W, 20)
  ctx.fillStyle = COLOR.roofLight
  ctx.fillRect(0, 6, TILE_W, 2)
  ctx.fillStyle = COLOR.roofDark
  ctx.fillRect(0, 26, TILE_W, 3)
  // 屋根の梁(斜め)
  ctx.fillStyle = COLOR.truss
  for (let i = 0; i < 20; i++) {
    ctx.fillRect(i, 8 + i, 2, 1)
    ctx.fillRect(TILE_W - 1 - i, 8 + i, 2, 1)
  }

  // 観客席の壁と段
  ctx.fillStyle = COLOR.standWall
  ctx.fillRect(0, ROOF_H - 4, TILE_W, STAND_BOTTOM - ROOF_H + 4)
  const rows = Math.floor((STAND_BOTTOM - ROOF_H) / 8)
  for (let row = 0; row < rows; row++) {
    const y = ROOF_H + row * 8
    ctx.fillStyle = COLOR.standShade
    ctx.fillRect(0, y + 7, TILE_W, 1)
    // 観客(2×3 の小さな人影)
    for (let x = 1; x < TILE_W - 2; x += 4) {
      if (rnd() < 0.18) continue // 空席
      ctx.fillStyle = SPECTATOR_COLORS[Math.floor(rnd() * SPECTATOR_COLORS.length)]
      ctx.fillRect(x, y + 3, 2, 2)
      ctx.fillStyle = SPECTATOR_COLORS[Math.floor(rnd() * SPECTATOR_COLORS.length)]
      ctx.fillRect(x, y + 5, 2, 2)
    }
  }
  return tile
}

const drawDoor = (ctx: CanvasRenderingContext2D, cx: number, cy: number): void => {
  const x = Math.round(cx - DOOR_WIDTH / 2)
  const y = Math.round(cy - DOOR_HEIGHT / 2)
  ctx.fillStyle = COLOR.doorOutline
  ctx.fillRect(x, y, DOOR_WIDTH, DOOR_HEIGHT)
  ctx.fillStyle = COLOR.doorBody
  ctx.fillRect(x + 2, y + 2, DOOR_WIDTH - 4, DOOR_HEIGHT - 4)
  ctx.fillStyle = COLOR.doorPanel
  ctx.fillRect(x + 5, y + 5, DOOR_WIDTH - 10, 11)
  ctx.fillRect(x + 5, y + 19, DOOR_WIDTH - 10, 12)
  ctx.fillStyle = COLOR.doorLight
  ctx.fillRect(x + 2, y + 2, 2, DOOR_HEIGHT - 4)
  ctx.fillRect(x + 5, y + 5, DOOR_WIDTH - 10, 1)
  ctx.fillStyle = COLOR.doorKnob
  ctx.fillRect(x + DOOR_WIDTH - 8, y + Math.round(DOOR_HEIGHT / 2), 3, 3)
}

export class EternalDoorStage {
  private readonly engine: Engine
  private readonly standTile: HTMLCanvasElement
  private readonly particles: Particle[] = []
  private readonly popups: Popup[] = []
  private readonly leaving: LeavingDoor[] = []
  private clock = 0
  private shake = 0
  private flash = 0
  private disposed = false

  constructor(
    canvas: HTMLCanvasElement,
    private readonly source: EternalDoorStageSource
  ) {
    this.standTile = buildStandTile()
    this.engine = new Engine({
      canvasElement: canvas,
      width: W,
      height: H,
      displayMode: DisplayMode.FitContainer,
      antialiasing: false, // ドット絵を、にじませずに拡大する
      backgroundColor: Color.fromHex(COLOR.sky),
      suppressPlayButton: true,
    })
    const board = new Actor({ pos: vec(W / 2, H / 2), width: W, height: H, z: 0 })
    board.graphics.use(new Canvas({ width: W, height: H, cache: false, draw: (ctx) => this.draw(ctx) }))
    this.engine.add(board)
    this.engine.currentScene.on('preupdate', (event) => this.update(event.elapsed / 1000))
    void this.engine.start()
  }

  /** 画面を片付ける(Vue の onBeforeUnmount から呼ぶ) */
  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    this.engine.stop()
    this.engine.dispose()
    this.particles.length = 0
    this.popups.length = 0
    this.leaving.length = 0
  }

  // ---- 更新 ----
  private update(dt: number): void {
    if (this.disposed) return
    this.clock += dt
    for (const event of this.source.drainEvents()) this.onEvent(event)
    for (const emoji of this.source.drainPopups()) {
      this.popups.push({ emoji, x: 40 + Math.random() * (W - 80), y: H - 24, age: 0 })
    }

    for (const p of this.particles) {
      p.age += dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 420 * dt
    }
    for (let i = this.particles.length - 1; i >= 0; i--)
      if (this.particles[i].age >= this.particles[i].life) this.particles.splice(i, 1)

    for (const popup of this.popups) {
      popup.age += dt
      popup.y -= 38 * dt
    }
    for (let i = this.popups.length - 1; i >= 0; i--) if (this.popups[i].age >= 2) this.popups.splice(i, 1)

    for (const door of this.leaving) door.x -= DOOR_SPEED * dt
    for (let i = this.leaving.length - 1; i >= 0; i--) if (this.leaving[i].x < -DOOR_WIDTH) this.leaving.splice(i, 1)

    this.shake = Math.max(0, this.shake - dt * 14)
    this.flash = Math.max(0, this.flash - dt * 2.5)
  }

  private onEvent(event: GameEvent): void {
    if (event.type === 'break') {
      this.burstDoor(event.lane, 22)
      this.shake = 1.5
      // 突破しなかったほかのドアは、そのまま左へ流れていく
      for (let lane = 0; lane < LANE_COUNT; lane++) if (lane !== event.lane) this.leaving.push({ x: HIT_X, lane })
    } else if (event.type === 'bounce') {
      this.burstDoor(event.lane, 8, '#ffffff')
      this.shake = 2.5
      this.flash = 1
    } else if (event.type === 'restart') {
      this.leaving.length = 0
      this.particles.length = 0
    }
  }

  /** ドアの破片(ドット風の四角)を飛ばす */
  private burstDoor(lane: number, count: number, color?: string): void {
    const palette = [COLOR.doorBody, COLOR.doorPanel, COLOR.doorLight, COLOR.doorKnob, COLOR.doorOutline]
    const cy = laneCenterY(lane)
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: HIT_X + (Math.random() - 0.5) * 8,
        y: cy + (Math.random() - 0.5) * DOOR_HEIGHT,
        vx: color ? (Math.random() - 0.7) * 160 : 40 + Math.random() * 190,
        vy: -60 - Math.random() * 150,
        age: 0,
        life: 0.5 + Math.random() * 0.5,
        size: Math.random() < 0.5 ? 2 : 3,
        color: color ?? palette[Math.floor(Math.random() * palette.length)],
      })
    }
  }

  // ---- 描画 ----
  private draw(ctx: CanvasRenderingContext2D): void {
    ctx.imageSmoothingEnabled = false
    ctx.clearRect(0, 0, W, H)
    const state = this.source.getState()

    ctx.save()
    if (this.shake > 0)
      ctx.translate(
        Math.round((Math.random() - 0.5) * 2 * this.shake),
        Math.round((Math.random() - 0.5) * 2 * this.shake)
      )

    this.drawBackground(ctx)
    this.drawTrack(ctx)
    this.drawHint(ctx, state)
    this.drawDoors(ctx, state)
    this.drawParticles(ctx)
    ctx.restore()

    this.drawPopups(ctx)
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${(0.45 * this.flash).toFixed(3)})`
      ctx.fillRect(0, 0, W, H)
    }
  }

  /** 屋根・観客席・芝(右から左へ流れる。観客は静止) */
  private drawBackground(ctx: CanvasRenderingContext2D): void {
    const offset = Math.floor(this.clock * STAND_SPEED) % TILE_W
    for (let x = -offset; x < W; x += TILE_W) ctx.drawImage(this.standTile, x, 0)

    // 芝(縞が流れる)
    const stripe = 16
    const grassOffset = Math.floor(this.clock * TRACK_SPEED) % (stripe * 2)
    ctx.fillStyle = COLOR.grassA
    ctx.fillRect(0, GRASS_TOP, W, LANE_TOP - GRASS_TOP)
    ctx.fillStyle = COLOR.grassB
    for (let x = -grassOffset; x < W; x += stripe * 2) ctx.fillRect(x, GRASS_TOP, stripe, LANE_TOP - GRASS_TOP)
  }

  /** トラックとレーン(右から左へ流れる) */
  private drawTrack(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = COLOR.track
    ctx.fillRect(0, LANE_TOP, W, LANE_HEIGHT * LANE_COUNT)

    const markSpacing = 40
    const offset = Math.floor(this.clock * TRACK_SPEED) % markSpacing
    ctx.fillStyle = COLOR.trackMark
    for (let lane = 0; lane < LANE_COUNT; lane++) {
      const y = laneCenterY(lane)
      for (let x = -offset; x < W; x += markSpacing) ctx.fillRect(x, y, 14, 2)
    }

    ctx.fillStyle = COLOR.lane
    for (let i = 0; i <= LANE_COUNT; i++) ctx.fillRect(0, LANE_TOP + i * LANE_HEIGHT - (i === LANE_COUNT ? 2 : 0), W, 2)
    ctx.fillStyle = COLOR.border
    ctx.fillRect(0, TRACK_BOTTOM, W, H - TRACK_BOTTOM)
  }

  /** 答えが光るレーン(レーン全体。消える直前の 1 秒は点滅) */
  private drawHint(ctx: CanvasRenderingContext2D, state: GameState): void {
    if (state.phase !== 'running' || state.hintLeft <= 0) return
    const ending = state.hintLeft < Math.min(1, HINT_SECONDS)
    const blink = ending ? (Math.floor(this.clock * 10) % 2 === 0 ? 1 : 0.35) : 0.75 + 0.25 * Math.sin(this.clock * 8)
    const y = LANE_TOP + state.hintLane * LANE_HEIGHT
    ctx.fillStyle = `rgba(255, 227, 110, ${(0.5 * blink).toFixed(3)})`
    ctx.fillRect(0, y, W, LANE_HEIGHT)
    ctx.fillStyle = COLOR.hint
    ctx.fillRect(0, y, W, 2)
    ctx.fillRect(0, y + LANE_HEIGHT - 2, W, 2)
  }

  /** 3 枚のドア(同じ色)。最後の 1 秒だけ右端から現れる。ゲームオーバー中は、跳ね返された位置で止まる */
  private drawDoors(ctx: CanvasRenderingContext2D, state: GameState): void {
    const approach = state.phase === 'gameOver' ? 1 : doorApproach(state)
    if (approach !== null) {
      const x = Math.round(DOOR_START_X + (HIT_X - DOOR_START_X) * approach)
      for (let lane = 0; lane < LANE_COUNT; lane++) drawDoor(ctx, x, laneCenterY(lane))
    }
    for (const door of this.leaving) drawDoor(ctx, Math.round(door.x), laneCenterY(door.lane))
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    for (const p of this.particles) {
      ctx.fillStyle = p.color
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size)
    }
  }

  /** 押されたリアクションの絵文字(誰が押したかは分からないので、アイコンは出さない) */
  private drawPopups(ctx: CanvasRenderingContext2D): void {
    ctx.font = '16px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (const popup of this.popups) {
      ctx.globalAlpha = Math.max(0, 1 - popup.age / 2)
      ctx.fillText(popup.emoji, Math.round(popup.x), Math.round(popup.y))
    }
    ctx.globalAlpha = 1
  }
}
