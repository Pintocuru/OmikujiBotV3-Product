// products/src/ui/game/EternalDoor/render/EternalDoorStage.ts
// Excalibur による描画・演出。ゲームの状態(GameState)を毎フレーム読み取って映すだけで、ゲームには何も返さない。
// ドット絵は、内部解像度(320×240)に整数座標の矩形で描き、拡大して見せる。登録キャラクター・進捗バー・各種表示は DOM(EternalDoorBoard.vue)
import { Actor, Canvas, Color, DisplayMode, Engine, vec } from 'excalibur'
import { ETERNAL_DOOR_BACKGROUNDS, type EternalDoorBackgroundType } from '@product/types/ui'
import {
  BACKGROUND_SCROLL_SPEED,
  CHARACTER_SIZE,
  DOOR_DESIGN_NEUTRAL,
  DOOR_DESIGN_SAFE,
  DOOR_DESIGN_TRAP,
  GROUND_SCROLL_SPEED,
  type DoorDesignKey,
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
import { pickNextBackground } from '../scripts/eternalDoorBackground'
import { doorSlotOf } from '../scripts/eternalDoorSlots'
import { STAND_BOTTOM, TILE_W, buildBackgroundTheme, type BackgroundTheme } from './eternalDoorBackgrounds'

/** 画像で描くドア 1 枚の位置(内部解像度。x は中心、footY は足元) */
/** slot はドアの画像の枠(0〜2) */
export type StageDoor = { lane: number; x: number; footY: number; slot: number }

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
// ヒントの光の色。背景・地面の色は eternalDoorBackgrounds.ts
const HINT_COLOR = '#ffe36e'

/** ドアのデザイン(どれを安全・ハズレに割り当てるかは eternalDoorConstants.ts の DOOR_DESIGN_*) */
type DoorDesign = {
  outline: string
  body: string
  panel: string
  light: string
  knob: string
  /** panel: 上下 2 枚の板 / stripe: 横縞 */
  pattern: 'panel' | 'stripe'
}
const DOOR_DESIGNS: Record<DoorDesignKey, DoorDesign> = {
  blue: { outline: '#1b2a52', body: '#3a6fd8', panel: '#2f5cb5', light: '#7aa4f2', knob: '#ffd34d', pattern: 'panel' },
  red: { outline: '#4a1414', body: '#d84a3a', panel: '#b53a2c', light: '#f29a8c', knob: '#ffd34d', pattern: 'stripe' },
}

const SKY_COLOR = '#8fd3f4'
const GRASS_TOP = STAND_BOTTOM
const TRACK_BOTTOM = LANE_TOP + LANE_HEIGHT * LANE_COUNT

type Particle = { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; color: string }
type Popup = { emoji: string; x: number; y: number; age: number }
/** ドアを突破・跳ね返されたあとも、左へ流れていく他のドア */
type LeavingDoor = { x: number; lane: number; trap: boolean; slot: number | null }

/** ドット絵のドア(画像が無いとき)。28×36 を基準に、幅に比例して拡縮する */
const drawPixelDoor = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  design: DoorDesign
): void => {
  const r = w / 28
  const u = (n: number) => Math.max(1, Math.round(n * r))
  const x = Math.round(cx - w / 2)
  const y = Math.round(cy - h) // cy は足元(下揃え)
  ctx.fillStyle = design.outline
  ctx.fillRect(x, y, w, h)
  ctx.fillStyle = design.body
  ctx.fillRect(x + u(2), y + u(2), w - u(4), h - u(4))
  ctx.fillStyle = design.panel
  if (design.pattern === 'stripe') {
    for (let row = 0; row < 4; row++) ctx.fillRect(x + u(2), y + u(5) + row * u(8), w - u(4), u(4))
  } else {
    ctx.fillRect(x + u(5), y + u(5), w - u(10), u(11))
    ctx.fillRect(x + u(5), y + u(19), w - u(10), u(12))
  }
  ctx.fillStyle = design.light
  ctx.fillRect(x + u(2), y + u(2), u(2), h - u(4))
  if (design.pattern === 'panel') ctx.fillRect(x + u(5), y + u(5), w - u(10), u(1))
  ctx.fillStyle = design.knob
  ctx.fillRect(x + w - u(8), y + Math.round(h / 2), u(3), u(3))
}

export class EternalDoorStage {
  private readonly engine: Engine
  /** 作った背景(使うときに 1 度だけ作る) */
  private readonly themes = new Map<EternalDoorBackgroundType, BackgroundTheme>()
  /** エディターで選んだ開始背景 */
  private startBackground: EternalDoorBackgroundType = ETERNAL_DOOR_BACKGROUNDS[0]
  /** ゲームオーバーからの再開ごとに背景を変えるか */
  private changeOnGameOver = false
  /** ランダムに変わったあとの背景(実行中だけの状態。設定の開始背景は書き換えない)。null なら開始背景 */
  private runtimeBackground: EternalDoorBackgroundType | null = null
  /** ドアのデザインで当落を見分けられるか */
  private revealByDesign = false
  private readonly particles: Particle[] = []
  private readonly popups: Popup[] = []
  private readonly leaving: LeavingDoor[] = []
  /** ドアの画像の枠(0〜2)ごとに、画像があるか。画像のドアは、盤面ではなく onDoors で位置を渡して、Vue が描く */
  private slotHasImage: boolean[] = []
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
    this.engine = new Engine({
      canvasElement: canvas,
      width: W,
      height: H,
      displayMode: DisplayMode.FitContainer,
      antialiasing: false, // ドット絵を、にじませずに拡大する
      backgroundColor: Color.fromHex(SKY_COLOR),
      suppressPlayButton: true,
    })
    const board = new Actor({ pos: vec(W / 2, H / 2), width: W, height: H, z: 0 })
    board.graphics.use(new Canvas({ width: W, height: H, cache: false, draw: (ctx) => this.draw(ctx) }))
    this.engine.add(board)
    this.engine.currentScene.on('preupdate', (event) => this.update(event.elapsed / 1000))
    void this.engine.start()
  }

  /** 開始背景と、再開ごとの背景変更。どちらかが変わったら、ランダムに変わった背景は捨てて、開始背景からやり直す */
  setBackground(start: EternalDoorBackgroundType, changeOnGameOver: boolean): void {
    if (start !== this.startBackground || changeOnGameOver !== this.changeOnGameOver) this.runtimeBackground = null
    this.startBackground = start
    this.changeOnGameOver = changeOnGameOver
  }

  /** ドアのデザインで当落を見分けられるようにするか */
  setRevealByDesign(reveal: boolean): void {
    this.revealByDesign = reveal
  }

  private get theme(): BackgroundTheme {
    const key = this.runtimeBackground ?? this.startBackground
    let theme = this.themes.get(key)
    if (!theme) {
      theme = buildBackgroundTheme(key)
      this.themes.set(key, theme)
    }
    return theme
  }

  /** ドアのデザイン(当落の見分け OFF なら全部同じ。ON なら安全 2 枚とハズレ 1 枚で別) */
  private designOf(trap: boolean): DoorDesignKey {
    if (!this.revealByDesign) return DOOR_DESIGN_NEUTRAL
    return trap ? DOOR_DESIGN_TRAP : DOOR_DESIGN_SAFE
  }

  /** 画面揺れを与える要素(盤面の canvas とキャラクターをまとめた層)。揺れは盤面の大きさに比例させる */
  setShakeTarget(el: HTMLElement | null): void {
    this.shakeTarget = el
  }

  /** プレイヤー・ドア共通のサイズ(内部解像度ベース) */
  setSize(size: number): void {
    this.size = size
  }

  /** ドアの画像の枠(0〜2)ごとの、画像の有無(無い枠は、ドット絵のドア) */
  setDoorSlotImages(flags: readonly boolean[]): void {
    this.slotHasImage = [...flags]
  }

  /** そのドアが使う画像の枠(画像がなければ null) */
  private slotFor(lane: number, trapLane: number): number | null {
    return doorSlotOf(lane, trapLane, this.revealByDesign, (slot) => this.slotHasImage[slot] === true)
  }

  /** そのドアの大きさ(画像は size 四方、ドット絵は比例) */
  private boxOf(slot: number | null) {
    return doorBox(this.size, slot !== null)
  }

  private get doorStartX(): number {
    // 画面の外から出てくるので、画像のドア・ドット絵のドアのうち、広いほうに合わせる
    const widest = Math.max(doorBox(this.size, false).width, this.slotHasImage.some(Boolean) ? doorBox(this.size, true).width : 0)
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
      if (this.leaving[i].x < -this.boxOf(this.leaving[i].slot).width) this.leaving.splice(i, 1)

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
      this.burstDoor(event.lane, event.trapLane, 22, undefined, this.designOf(false))
      this.shake = 1
      // 突破しなかったほかのドアは、そのまま左へ流れていく
      for (let lane = 0; lane < LANE_COUNT; lane++) {
        if (lane === event.lane) continue
        const slot = this.slotFor(lane, event.trapLane)
        this.leaving.push({ x: HIT_X + laneShiftX(lane), lane, trap: lane === event.trapLane, slot })
      }
    } else if (event.type === 'bounce') {
      this.burstDoor(event.lane, event.trapLane, 8, '#ffffff', this.designOf(true))
      this.shake = 1
      this.flash = 1
    } else if (event.type === 'restart') {
      // ゲームオーバーからの再開で、設定が ON なら、いまの背景以外へ変える(同じ背景は続かない)
      if (this.changeOnGameOver) {
        this.runtimeBackground = pickNextBackground(
          this.runtimeBackground ?? this.startBackground,
          ETERNAL_DOOR_BACKGROUNDS,
          Math.random
        )
      }
      this.leaving.length = 0
      this.particles.length = 0
    }
  }

  /** ドアの破片(ドット風の四角)を飛ばす */
  private burstDoor(
    lane: number,
    trapLane: number,
    count: number,
    color: string | undefined,
    design: DoorDesignKey
  ): void {
    const d = DOOR_DESIGNS[design]
    const palette = [d.body, d.panel, d.light, d.knob, d.outline]
    const doorHeight = this.boxOf(this.slotFor(lane, trapLane)).height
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
    const theme = this.theme
    for (let x = -offset; x < W; x += TILE_W) ctx.drawImage(theme.tile, x, 0)

    // 芝(縞が流れる)
    const stripe = 16
    const grassOffset = Math.floor(this.scrollClock * GROUND_SCROLL_SPEED) % (stripe * 2)
    ctx.fillStyle = theme.groundA
    ctx.fillRect(0, GRASS_TOP, W, LANE_TOP - GRASS_TOP)
    ctx.fillStyle = theme.groundB
    for (let x = -grassOffset; x < W; x += stripe * 2) ctx.fillRect(x, GRASS_TOP, stripe, LANE_TOP - GRASS_TOP)
  }

  /** トラックとレーン(右から左へ流れる) */
  private drawTrack(ctx: CanvasRenderingContext2D): void {
    const theme = this.theme
    ctx.fillStyle = theme.track
    ctx.fillRect(0, LANE_TOP, W, LANE_HEIGHT * LANE_COUNT)

    const markSpacing = 40
    const offset = Math.floor(this.scrollClock * GROUND_SCROLL_SPEED) % markSpacing
    ctx.fillStyle = theme.trackMark
    for (let lane = 0; lane < LANE_COUNT; lane++) {
      const y = laneCenterY(lane)
      for (let x = -offset; x < W; x += markSpacing) ctx.fillRect(x, y, 14, 2)
    }

    ctx.fillStyle = theme.lane
    for (let i = 0; i <= LANE_COUNT; i++) ctx.fillRect(0, LANE_TOP + i * LANE_HEIGHT - (i === LANE_COUNT ? 2 : 0), W, 2)
    ctx.fillStyle = theme.border
    ctx.fillRect(0, TRACK_BOTTOM, W, H - TRACK_BOTTOM)
  }

  /** 答えが光るレーン(安全レーン 1 つだけ。ゆっくり明るさが変わるだけで、点滅はしない) */
  private drawHint(ctx: CanvasRenderingContext2D, state: GameState): void {
    if (state.phase !== 'running' || state.hintLeft <= 0) return
    const blink = 0.7 + 0.3 * Math.sin(this.clock * HINT_GLOW_SPEED)
    const y = LANE_TOP + state.hintLane * LANE_HEIGHT
    ctx.fillStyle = `rgba(255, 227, 110, ${(0.5 * blink).toFixed(3)})`
    ctx.fillRect(0, y, W, LANE_HEIGHT)
    ctx.fillStyle = HINT_COLOR
    ctx.fillRect(0, y, W, 2)
    ctx.fillRect(0, y + LANE_HEIGHT - 2, W, 2)
  }

  /** 3 枚のドア。最後の 1 秒だけ右端から現れる。ゲームオーバー中は、跳ね返された位置で止まる。画像のレーンは位置だけ onDoors で渡す */
  private drawDoors(ctx: CanvasRenderingContext2D, state: GameState): void {
    const dom: StageDoor[] = []
    const place = (lane: number, x: number, trap: boolean, slot: number | null) => {
      const footY = laneFootY(lane)
      if (slot !== null) dom.push({ lane, x, footY, slot })
      else {
        const { width, height } = this.boxOf(null)
        drawPixelDoor(ctx, x, footY, width, height, DOOR_DESIGNS[this.designOf(trap)])
      }
    }
    const approach = state.phase === 'gameOver' ? 1 : doorApproach(state)
    if (approach !== null) {
      const startX = this.doorStartX
      const x = Math.round(startX + (HIT_X - startX) * approach)
      // 下のレーンほど右へずらして、斜めに並べる(全レーンが同じ速さで動くので、ずれは保たれる)
      for (let lane = 0; lane < LANE_COUNT; lane++) place(lane, x + laneShiftX(lane), lane === state.trapLane, this.slotFor(lane, state.trapLane))
    }
    for (const door of this.leaving) place(door.lane, Math.round(door.x), door.trap, door.slot)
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
