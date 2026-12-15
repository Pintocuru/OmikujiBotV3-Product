// products/src/ui/game/EternalDoor/render/EternalDoorStage.ts
// Excalibur による描画・演出。ゲームの状態(GameState)を毎フレーム読み取って映すだけで、ゲームには何も返さない。
// ドット絵は、内部解像度(320×240)に整数座標の矩形で描き、拡大して見せる。登録キャラクター・進捗バー・各種表示は DOM(EternalDoorBoard.vue)
// ドアは DoorField、背景の選択は BackgroundSelector。ここは、それらと演出(破片・絵文字・画面揺れ)をつなぐ。
import { Actor, Canvas, Color, DisplayMode, Engine, vec } from 'excalibur'
import type { EternalDoorBackgroundType } from '@product/types/ui'
import {
  HIT_X,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  laneFootY,
  laneShiftX,
  type DoorDesignKey,
} from '../scripts/eternalDoorConstants'
import type { GameEvent, GameState } from '../scripts/eternalDoorEngine'
import { BackgroundSelector } from './BackgroundSelector'
import { DoorField, type StageDoor } from './DoorField'
import { DOOR_DESIGNS } from './doorDesign'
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

export type { StageDoor }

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

export class EternalDoorStage {
  private readonly engine: Engine
  private readonly backgrounds = new BackgroundSelector()
  private readonly doors: DoorField
  private readonly particles: Particle[] = []
  private readonly popups: Popup[] = []
  private clock = 0
  /** 背景・地面が流れる時間。キャラクターが走っていない(ゲームオーバー)間は進めない */
  private scrollClock = 0
  private readonly shake = new ScreenShake()
  private flash = 0
  private disposed = false

  constructor(
    canvas: HTMLCanvasElement,
    private readonly source: EternalDoorStageSource,
    /** 画像のドアの、いまの位置(毎フレーム)。画像は DOM で出す */
    onDoors: (doors: StageDoor[]) => void = () => undefined
  ) {
    this.doors = new DoorField(onDoors)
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

  /** 開始背景と、再開ごとの背景変更 */
  setBackground(start: EternalDoorBackgroundType, changeOnGameOver: boolean): void {
    this.backgrounds.set(start, changeOnGameOver)
  }

  /** ドアのデザインで当落を見分けられるようにするか */
  setRevealByDesign(reveal: boolean): void {
    this.doors.setRevealByDesign(reveal)
  }

  /** プレイヤー・ドア共通のサイズ(内部解像度ベース) */
  setSize(size: number): void {
    this.doors.setSize(size)
  }

  /** ドアの画像の枠ごとの、画像の有無(無い枠は、ドット絵のドア) */
  setDoorSlotImages(flags: readonly boolean[]): void {
    this.doors.setSlotImages(flags)
  }

  /** 画面揺れを与える要素(盤面の canvas とキャラクターをまとめた層)。揺れは盤面の大きさに比例させる */
  setShakeTarget(el: HTMLElement | null): void {
    this.shake.setTarget(el)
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
    this.doors.clearLeaving()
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
    this.doors.update(dt)
    this.shake.update(dt)
    this.flash = Math.max(0, this.flash - dt * 2.5)
  }

  private onEvent(event: GameEvent): void {
    if (event.type === 'break') {
      this.burstDoor(event.lane, event.trapLane, 22, undefined, this.doors.designOf(false))
      this.shake.trigger()
      this.doors.leaveAfterBreak(event.lane, event.trapLane)
    } else if (event.type === 'bounce') {
      this.burstDoor(event.lane, event.trapLane, 8, '#ffffff', this.doors.designOf(true))
      this.shake.trigger()
      this.flash = 1
    } else if (event.type === 'restart') {
      this.backgrounds.onRestart()
      this.doors.clearLeaving()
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
    const doorHeight = this.doors.boxOf(this.doors.slotFor(lane, trapLane)).height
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
    const theme = this.backgrounds.theme

    ctx.save()
    drawBackground(ctx, theme, this.scrollClock)
    drawTrack(ctx, theme, this.scrollClock)
    if (state.phase === 'running' && state.hintLeft > 0) drawHint(ctx, this.clock, state.hintLane)
    this.doors.draw(ctx, state)
    drawParticles(ctx, this.particles)
    ctx.restore()

    drawPopups(ctx, this.popups)
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${(0.45 * this.flash).toFixed(3)})`
      ctx.fillRect(0, 0, W, H)
    }
  }
}
