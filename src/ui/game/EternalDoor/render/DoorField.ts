// products/src/ui/game/EternalDoor/render/DoorField.ts
// 盤面のドア(近づいてくる 3 枚と、通過後に左へ流れていく残り)。デザイン・画像の枠・大きさ・位置・描画を受け持つ。
// ゲームの状態は読むだけ。画像のドアは canvas ではなく位置だけ onDoors で渡して、Vue(DOM)が描く。
import { ETERNAL_DOOR_SIZE_DEFAULT } from '@product/types/ui'
import {
  DOOR_DESIGN_NEUTRAL,
  DOOR_DESIGN_SAFE,
  DOOR_DESIGN_TRAP,
  DOOR_VISIBLE_SECONDS,
  HIT_X,
  LANE_COUNT,
  STAGE_WIDTH,
  doorBox,
  laneFootY,
  laneShiftX,
  type DoorDesignKey,
} from '../scripts/eternalDoorConstants'
import { doorApproach, type GameState } from '../scripts/eternalDoorEngine'
import { doorSlotOf } from '../scripts/eternalDoorSlots'
import { DOOR_DESIGNS, drawPixelDoor } from './doorDesign'

/** 画像で描くドア 1 枚の位置(内部解像度。x は中心、footY は足元。slot はドアの画像の枠) */
export type StageDoor = { lane: number; x: number; footY: number; slot: number }

/** ドアを突破・跳ね返されたあとも、左へ流れていく他のドア */
type LeavingDoor = { x: number; lane: number; trap: boolean; slot: number | null }

export class DoorField {
  private size = ETERNAL_DOOR_SIZE_DEFAULT
  /** ドアのデザインで当落を見分けられるか */
  private revealByDesign = false
  /** ドアの画像の枠ごとに、画像があるか(無い枠は、ドット絵のドア) */
  private slotHasImage: boolean[] = []
  private readonly leaving: LeavingDoor[] = []
  private lastDomCount = 0

  constructor(
    /** 画像のドアの、いまの位置(毎フレーム)。画像は DOM で出す(canvas に描くと、別オリジンの画像で描画が失敗するため) */
    private readonly onDoors: (doors: StageDoor[]) => void
  ) {}

  setSize(size: number): void {
    this.size = size
  }

  setRevealByDesign(reveal: boolean): void {
    this.revealByDesign = reveal
  }

  setSlotImages(flags: readonly boolean[]): void {
    this.slotHasImage = [...flags]
  }

  /** ドアのデザイン(当落の見分け OFF なら全部同じ。ON なら安全 2 枚とハズレ 1 枚で別) */
  designOf(trap: boolean): DoorDesignKey {
    if (!this.revealByDesign) return DOOR_DESIGN_NEUTRAL
    return trap ? DOOR_DESIGN_TRAP : DOOR_DESIGN_SAFE
  }

  /** そのドアが使う画像の枠(画像がなければ null) */
  slotFor(lane: number, trapLane: number): number | null {
    return doorSlotOf(lane, trapLane, this.revealByDesign, (slot) => this.slotHasImage[slot] === true)
  }

  /** そのドアの大きさ(画像は size 四方、ドット絵は比例) */
  boxOf(slot: number | null) {
    return doorBox(this.size, slot !== null)
  }

  private get startX(): number {
    // 画面の外から出てくるので、画像のドア・ドット絵のドアのうち、広いほうに合わせる
    const widest = Math.max(
      doorBox(this.size, false).width,
      this.slotHasImage.some(Boolean) ? doorBox(this.size, true).width : 0
    )
    return STAGE_WIDTH + widest / 2 + laneShiftX(LANE_COUNT - 1)
  }

  private get speed(): number {
    return (this.startX - HIT_X) / DOOR_VISIBLE_SECONDS
  }

  /** 突破したあと、突破しなかったほかのドアを、そのまま左へ流す */
  leaveAfterBreak(breakLane: number, trapLane: number): void {
    for (let lane = 0; lane < LANE_COUNT; lane++) {
      if (lane === breakLane) continue
      this.leaving.push({
        x: HIT_X + laneShiftX(lane),
        lane,
        trap: lane === trapLane,
        slot: this.slotFor(lane, trapLane),
      })
    }
  }

  clearLeaving(): void {
    this.leaving.length = 0
  }

  update(dt: number): void {
    const speed = this.speed
    for (const door of this.leaving) door.x -= speed * dt
    for (let i = this.leaving.length - 1; i >= 0; i--)
      if (this.leaving[i].x < -this.boxOf(this.leaving[i].slot).width) this.leaving.splice(i, 1)
  }

  /** 3 枚のドア。最後の一瞬だけ右端から現れる。ゲームオーバー中は、跳ね返された位置で止まる。画像のレーンは位置だけ onDoors で渡す */
  draw(ctx: CanvasRenderingContext2D, state: GameState): void {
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
      const startX = this.startX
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
