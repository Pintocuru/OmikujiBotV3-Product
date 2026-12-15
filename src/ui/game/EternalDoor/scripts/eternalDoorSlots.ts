// products/src/ui/game/EternalDoor/scripts/eternalDoorSlots.ts
// ドアの画像の割り当て(純粋な TypeScript)。ドアの画像は 3 枠(設定の 2〜4 枚目)。
// - 当落の見分け OFF: レーンの順(上から 枠 0・1・2)。見た目では当落が分からない
// - 当落の見分け ON : 安全なドアは 枠 0・1(上のドアが 枠 0)、ハズレのドアは 枠 2 専用
// 画像のない枠は、ドット絵のドアになる(安全なドアだけは、もう一方の安全用の枠に画像があれば、それを使う)
import { LANE_COUNT, TRAP_DOOR_SLOT } from './eternalDoorConstants'

/** そのドアが使う画像の枠(0〜2)。画像がなければ null(ドット絵のドア) */
export const doorSlotOf = (
  lane: number,
  trapLane: number,
  revealByDesign: boolean,
  hasImage: (slot: number) => boolean
): number | null => {
  if (!revealByDesign) return hasImage(lane) ? lane : null
  if (lane === trapLane) return hasImage(TRAP_DOOR_SLOT) ? TRAP_DOOR_SLOT : null
  const safeLanes = Array.from({ length: LANE_COUNT }, (_, l) => l).filter((l) => l !== trapLane)
  const order = safeLanes.indexOf(lane) // 0 = 上の安全なドア / 1 = 下の安全なドア
  const primary = order
  const other = 1 - order
  if (hasImage(primary)) return primary
  if (hasImage(other)) return other
  return null
}
