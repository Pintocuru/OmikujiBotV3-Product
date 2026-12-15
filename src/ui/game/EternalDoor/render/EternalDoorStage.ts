// products/src/ui/game/EternalDoor/render/EternalDoorStage.ts
// Excalibur による描画・演出。ゲームの状態(GameState)を毎フレーム読み取って映すだけで、ゲームには何も返さない。
// ドット絵は、内部解像度(320×240)に整数座標の矩形で描き、拡大して見せる。登録キャラクター・進捗バー・各種表示は DOM(EternalDoorBoard.vue)
import { Actor, Canvas, Color, DisplayMode, Engine, vec } from 'excalibur'
import {
  BACKGROUND_SCROLL_SPEED,
  CHARACTER_SIZE,
  GROUND_SCROLL_SPEED,
  DOOR_VISIBLE_SECONDS,
  HIT_X,
  LANE_COUNT,
  LANE_HEIGHT,
  LANE_TOP,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  doorBox,
  laneCenterY,
  laneFootY,
  laneShiftX,
} from '../scripts/eternalDoorConstants'
import { doorApproach, type GameEvent, type GameState } from '../scripts/eternalDoorEngine'

/** 画像で描くドア 1 枚の位置(内部解像度。x は中心、footY は足元) */
export type StageDoor = { lane: number; x: number; footY: number }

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

/** ドアを通過した瞬間の画面揺れ(成功・失敗とも同じ)。振れ幅(内部解像度 px)と、収まる速さ(1 秒あたり) */
const SHAKE_AMPLITUDE = 6
const SHAKE_DECAY = 2.2
/** ヒントの光り方(ゆっくり 1 周 約 3 秒) */
const HINT_GLOW_SPEED = 2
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

/** ドット絵のドア(画像が無いとき)。28×36 を基準に、幅に比例して拡縮する */
const drawPixelDoor = (ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number): void => {
  const r = w / 28
  const u = (n: number) => Math.max(1, Math.round(n * r))
  const x = Math.round(cx - w / 2)
  const y = Math.round(cy - h) // cy は足元(下揃え)
  ctx.fillStyle = COLOR.doorOutline
  ctx.fillRect(x, y, w, h)
  ctx.fillStyle = COLOR.doorBody
  ctx.fillRect(x + u(2), y + u(2), w - u(4), h - u(4))
  ctx.fillStyle = COLOR.doorPanel
  ctx.fillRect(x + u(5), y + u(5), w - u(10), u(11))
  ctx.fillRect(x + u(5), y + u(19), w - u(10), u(12))
  ctx.fillStyle = COLOR.doorLight
  ctx.fillRect(x + u(2), y + u(2), u(2), h - u(4))
  ctx.fillRect(x + u(5), y + u(5), w - u(10), u(1))
  ctx.fillStyle = COLOR.doorKnob
  ctx.fillRect(x + w - u(8), y + Math.round(h / 2), u(3), u(3))
}

export class EternalDoorStage {
  private readonly engine: Engine
  private readonly standTile: HTMLCanvasElement
  private readonly particles: Particle[] = []
  private readonly popups: Popup[] = []
  private readonly leaving: LeavingDoor[] = []
  /** レーンごとに、ドアを画像(DOM)で出すか。画像のレーンは、盤面ではなく onDoors で位置を渡して、Vue が描く */
  private domDoorLanes: boolean[] = []
  private lastDomCount = 0
  private size = CHARACTER_SIZE
  private clock = 0
  /** 背景・地面が流れる時間。キャラクターが走っていない(ゲームオーバー)間は進めない */
  private scrollClock = 0
  private shake = 0
  private shakeTarget: HTMLElement | null = null
  private flash = 0
  private disposed = false

  constructor(
    canvas: HTMLCanvasElement,
    private readonly source: EternalDoorStageSource,
    /** 画像のドアの、いまの位置(毎フレーム)。画像は DOM で出す(canvas に描くと、別オリジンの画像で描画が失敗するため) */
    private readonly onDoors: (doors: StageDoor[]) => void = () => {}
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

  /** 画面揺れを与える要素(盤面の canvas とキャラクターをまとめた層)。揺れは盤面の大きさに比例させる */
  setShakeTarget(el: HTMLElement | null): void {
    this.shakeTarget = el
  }

  /** プレイヤー・ドア共通のサイズ(内部解像度ベース) */
  setSize(size: number): void {
    this.size = size
  }

  /** 画像のドアにするレーン(true のレーンは DOM で描く。false はドット絵) */
  setDomDoorLanes(lanes: readonly boolean[]): void {
    this.domDoorLanes = [...lanes]
  }

  /** そのレーンのドアの大きさ(画像は size 四方、ドット絵は比例) */
  private doorOf(lane: number) {
    return doorBox(this.size, this.domDoorLanes[lane] === true)
  }

  private get doorStartX(): number {
    const widest = Math.max(...Array.from({ length: LANE_COUNT }, (_, lane) => this.doorOf(lane).width))
    return W + widest / 2 + laneShiftX(LANE_COUNT - 1)
  }

  private get doorSpeed(): number {
    return (this.doorStartX - HIT_X) / DOOR_VISIBLE_SECONDS
  }

  /** 画面に出ていない間は、盤面の更新・描画を止める(再び出たら続きから) */
  setRunning(running: boolean): void {
    if (this.disposed) return
    if (running && !this.engine.isRunning) void this.engine.start()
    else if (!running && this.engine.isRunning) this.engine.stop()
  }

  /** 画面を片付ける(Vue の onBeforeUnmount から呼ぶ) */
  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    if (this.shakeTarget) this.shakeTarget.style.transform = ''
    this.shakeTarget = null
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
    if (this.source.getState().phase !== 'gameOver') this.scrollClock += dt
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

    const speed = this.doorSpeed
    for (const door of this.leaving) door.x -= speed * dt
    for (let i = this.leaving.length - 1; i >= 0; i--)
      if (this.leaving[i].x < -this.doorOf(this.leaving[i].lane).width) this.leaving.splice(i, 1)

    this.shake = Math.max(0, this.shake - dt * SHAKE_DECAY)
    this.applyShake()
    this.flash = Math.max(0, this.flash - dt * 2.5)
  }

  /** 揺れを DOM に反映(振れ幅は内部解像度 px。少し拡大して、端の隙間を隠す) */
  private applyShake(): void {
    const el = this.shakeTarget
    if (!el) return
    if (this.shake <= 0) {
      el.style.transform = ''
      return
    }
    const unit = el.clientHeight / H
    const amp = this.shake * SHAKE_AMPLITUDE * unit
    const dx = (Math.random() - 0.5) * 2 * amp
    const dy = (Math.random() - 0.5) * 2 * amp
    el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1.04)`
  }

  private onEvent(event: GameEvent): void {
    if (event.type === 'break') {
      this.burstDoor(event.lane, 22)
      this.shake = 1
      // 突破しなかったほかのドアは、そのまま左へ流れていく
      for (let lane = 0; lane < LANE_COUNT; lane++)
        if (lane !== event.lane) this.leaving.push({ x: HIT_X + laneShiftX(lane), lane })
    } else if (event.type === 'bounce') {
      this.burstDoor(event.lane, 8, '#ffffff')
      this.shake = 1
      this.flash = 1
    } else if (event.type === 'restart') {
      this.leaving.length = 0
      this.particles.length = 0
    }
  }

  /** ドアの破片(ドット風の四角)を飛ばす */
  private burstDoor(lane: number, count: number, color?: string): void {
    const palette = [COLOR.doorBody, COLOR.doorPanel, COLOR.doorLight, COLOR.doorKnob, COLOR.doorOutline]
    const doorHeight = this.doorOf(lane).height
    const cy = laneFootY(lane) - doorHeight / 2
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: HIT_X + laneShiftX(lane) + (Math.random() - 0.5) * 8,
        y: cy + (Math.random() - 0.5) * doorHeight,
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
    const offset = Math.floor(this.scrollClock * BACKGROUND_SCROLL_SPEED) % TILE_W
    for (let x = -offset; x < W; x += TILE_W) ctx.drawImage(this.standTile, x, 0)

    // 芝(縞が流れる)
    const stripe = 16
    const grassOffset = Math.floor(this.scrollClock * GROUND_SCROLL_SPEED) % (stripe * 2)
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
    const offset = Math.floor(this.scrollClock * GROUND_SCROLL_SPEED) % markSpacing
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

  /** 答えが光るレーン(安全レーン 1 つだけ。ゆっくり明るさが変わるだけで、点滅はしない) */
  private drawHint(ctx: CanvasRenderingContext2D, state: GameState): void {
    if (state.phase !== 'running' || state.hintLeft <= 0) return
    const blink = 0.7 + 0.3 * Math.sin(this.clock * HINT_GLOW_SPEED)
    const y = LANE_TOP + state.hintLane * LANE_HEIGHT
    ctx.fillStyle = `rgba(255, 227, 110, ${(0.5 * blink).toFixed(3)})`
    ctx.fillRect(0, y, W, LANE_HEIGHT)
    ctx.fillStyle = COLOR.hint
    ctx.fillRect(0, y, W, 2)
    ctx.fillRect(0, y + LANE_HEIGHT - 2, W, 2)
  }

  /** 3 枚のドア。最後の 1 秒だけ右端から現れる。ゲームオーバー中は、跳ね返された位置で止まる。画像のレーンは位置だけ onDoors で渡す */
  private drawDoors(ctx: CanvasRenderingContext2D, state: GameState): void {
    const dom: StageDoor[] = []
    const place = (lane: number, x: number) => {
      const footY = laneFootY(lane)
      if (this.domDoorLanes[lane]) dom.push({ lane, x, footY })
      else {
        const { width, height } = this.doorOf(lane)
        drawPixelDoor(ctx, x, footY, width, height)
      }
    }
    const approach = state.phase === 'gameOver' ? 1 : doorApproach(state)
    if (approach !== null) {
      const startX = this.doorStartX
      const x = Math.round(startX + (HIT_X - startX) * approach)
      // 下のレーンほど右へずらして、斜めに並べる(全レーンが同じ速さで動くので、ずれは保たれる)
      for (let lane = 0; lane < LANE_COUNT; lane++) place(lane, x + laneShiftX(lane))
    }
    for (const door of this.leaving) place(door.lane, Math.round(door.x))
    if (dom.length > 0 || this.lastDomCount > 0) this.onDoors(dom)
    this.lastDomCount = dom.length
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
