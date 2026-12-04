// products/src/console/control/Amidakuji/scripts/requirements.ts
// 表示コンポーネントが結果に求める条件 (当たりの人数の範囲) の検証
import { amidakujiUiComponentSets, getAmidakujiRequirement } from '@product/types/ui'

/** 選択できる表示コンポーネントの ID (全セットの合計) */
export const amidakujiComponentIds: readonly string[] = Object.values(amidakujiUiComponentSets).flat()

export type HitCountCheck = { ok: true } | { ok: false; reason: 'tooFew' | 'tooMany'; min: number; max: number }

/** 当たりの合計個数が、コンポーネントの要求を満たすか。max は上限なしのとき Infinity */
export const checkHitCount = (componentId: string, hitTotal: number): HitCountCheck => {
  const { min, max = Infinity } = getAmidakujiRequirement(componentId).hitCount
  if (hitTotal < min) return { ok: false, reason: 'tooFew', min, max }
  if (hitTotal > max) return { ok: false, reason: 'tooMany', min, max }
  return { ok: true }
}
