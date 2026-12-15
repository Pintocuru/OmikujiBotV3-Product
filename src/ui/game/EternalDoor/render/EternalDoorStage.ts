// products/src/ui/game/EternalDoor/render/EternalDoorStage.ts
// Excalibur による描画・演出。ゲームの状態(GameState)を毎フレーム読み取って映すだけで、ゲームには何も返さない。
// ドット絵は、内部解像度(320×240)に整数座標の矩形で描き、拡大して見せる。登録キャラクター・進捗バー・各種表示は DOM(EternalDoorBoard.vue)
import { Actor, Canvas, Color, DisplayMode, Engine, vec } from 'excalibur'
import { ETERNAL_DOOR_BACKGROUNDS, type EternalDoorBackgroundType } from '@product/types/ui'
import {
  CHARACTER_SIZE,
  DOOR_DESIGN_NEUTRAL,
  DOOR_DESIGN_SAFE,
  DOOR_DESIGN_TRAP,
  type DoorDesignKey,
  DOOR_VISIBLE_SECONDS,
  HIT_X,
  LANE_COUNT,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  doorBox,
  laneFootY,
  laneShiftX,
} from '../scripts/eternalDoorConstants'
import { doorApproach, type GameEvent, type GameState } from '../scripts/eternalDoorEngine'
import { pickNextBackground } from '../scripts/eternalDoorBackground'
import { doorSlotOf } from '../scripts/eternalDoorSlots'
import { buildBackgroundTheme, type BackgroundTheme } from './backgrounds'
import { DOOR_DESIGNS, drawPixelDoor } from './doorDesign'
import { drawBackground, drawHint, drawTrack } from './drawScene'
import {
  drawParticles,
  drawPopups,
  spawnDoorBurst,
  spawnPopup,
  updateParticles,
  updatePopups,
  type Particle,
  type Popup,
} from './effects'
import { ScreenShake } from './screenShake'

/** 画像で描くドア 1 枚の位置(内部解像度。x は中心、footY は足元。slot はドアの画像の枠 0〜2) */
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

const SKY_COLOR = '#8fd3f4'

/** ドアを突破・跳ね返されたあとも、左へ流れていく他のドア */
type LeavingDoor = { x: number; lane: number; trap: boolean; slot: number | null }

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
  private readonly shake = new ScreenShake()
  private flash = 0
  private disposed = false

  constructor(
    canvas: HTMLCanvasElement,
    private readonly source: EternalDoorStageSource,
    /** 画像のドアの、いまの位置(毎フレーム)。画像は DOM で出す(canvas に描くと、別オリジンの画像で描画が失敗するため) */
    private readonly onDoors: (doors: StageDoor[]) => void = () => {
      // meow...
    }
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
    this.shake.setTarget(el)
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
    const widest = Math.max(
      doorBox(this.size, false).width,
      this.slotHasImage.some(Boolean) ? doorBox(this.size, true).width : 0
    )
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
    this.shake.dispose()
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
    for (const emoji of this.source.drainPopups()) spawnPopup(this.popups, emoji)
    updateParticles(this.particles, dt)
    updatePopups(this.popups, dt)

    const speed = this.doorSpeed
    for (const door of this.leaving) door.x -= speed * dt
    for (let i = this.leaving.length - 1; i >= 0; i--)
      if (this.leaving[i].x < -this.boxOf(this.leaving[i].slot).width) this.leaving.splice(i, 1)

    this.shake.update(dt)
    this.flash = Math.max(0, this.flash - dt * 2.5)
  }

  private onEvent(event: GameEvent): void {
    if (event.type === 'break') {
      this.burstDoor(event.lane, event.trapLane, 22, undefined, this.designOf(false))
      this.shake.trigger()
      // 突破しなかったほかのドアは、そのまま左へ流れていく
      for (let lane = 0; lane < LANE_COUNT; lane++) {
        if (lane === event.lane) continue
        const slot = this.slotFor(lane, event.trapLane)
        this.leaving.push({ x: HIT_X + laneShiftX(lane), lane, trap: lane === event.trapLane, slot })
      }
    } else if (event.type === 'bounce') {
      this.burstDoor(event.lane, event.trapLane, 8, '#ffffff', this.designOf(true))
      this.shake.trigger()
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

  /** ドアの破片を飛ばす */
  private burstDoor(
    lane: number,
    trapLane: number,
    count: number,
    color: string | undefined,
    design: DoorDesignKey
  ): void {
    const d = DOOR_DESIGNS[design]
    const doorHeight = this.boxOf(this.slotFor(lane, trapLane)).height
    spawnDoorBurst(this.particles, {
      x: HIT_X + laneShiftX(lane),
      cy: laneFootY(lane) - doorHeight / 2,
      doorHeight,
      count,
      color,
      palette: [d.body, d.panel, d.light, d.knob, d.outline],
    })
  }

  // ---- 描画 ----
  private draw(ctx: CanvasRenderingContext2D): void {
    ctx.imageSmoothingEnabled = false
    ctx.clearRect(0, 0, W, H)
    const state = this.source.getState()

    ctx.save()
    drawBackground(ctx, this.theme, this.scrollClock)
    drawTrack(ctx, this.theme, this.scrollClock)
    if (state.phase === 'running' && state.hintLeft > 0) drawHint(ctx, this.clock, state.hintLane)
    this.drawDoors(ctx, state)
    drawParticles(ctx, this.particles)
    ctx.restore()

    drawPopups(ctx, this.popups)
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${(0.45 * this.flash).toFixed(3)})`
      ctx.fillRect(0, 0, W, H)
    }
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
      for (let lane = 0; lane < LANE_COUNT; lane++)
        place(lane, x + laneShiftX(lane), lane === state.trapLane, this.slotFor(lane, state.trapLane))
    }
    for (const door of this.leaving) place(door.lane, Math.round(door.x), door.trap, door.slot)
    if (dom.length > 0 || this.lastDomCount > 0) this.onDoors(dom)
    this.lastDomCount = dom.length
  }
}
