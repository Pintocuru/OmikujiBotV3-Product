// products/src/ui/game/DeadAir/composables/useDeadAirView.ts
// 共有ステートを読み、残り時間だけ手元で補間して、表示コンポーネントへ渡す値にする (ゲームは進めない)
import { computed, onScopeDispose, ref, watch, type ShallowRef } from 'vue'
import type { DeadAirStateType } from '@product/types/ui'
import { toDeadAirView } from './deadAirView'

/** 表示の更新間隔 (ミリ秒)。mm:ss の切り替わりを、ほぼ遅れなく見せる */
const DISPLAY_TICK_MS = 250

export function useDeadAirView(state: ShallowRef<DeadAirStateType | null>) {
  const now = ref(Date.now())
  /** 最後に、新しい値を受け取った時刻 (Console との時計のずれに左右されないよう、受け取った時刻を基準にする) */
  const receivedAt = ref(Date.now())

  watch(state, () => {
    receivedAt.value = Date.now()
    now.value = receivedAt.value
  })

  const timer = setInterval(() => {
    now.value = Date.now()
  }, DISPLAY_TICK_MS)
  onScopeDispose(() => clearInterval(timer))

  /** まだ状態を受け取っていない (Console が開かれていない) 間は null */
  const view = computed(() => (state.value ? toDeadAirView(state.value, now.value - receivedAt.value) : null))

  return { view }
}
