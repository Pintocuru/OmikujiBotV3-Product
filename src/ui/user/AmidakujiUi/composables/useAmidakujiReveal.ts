// products/src/ui/user/AmidakujiUi/composables/useAmidakujiReveal.ts
// 共有ステート(Console が確定した結果)から、OBS 側の発表の演出を進める
// - 確定 (drawId が未見の drawn) を見つけたら、当選者を一人ずつ、間隔をおいて発表する。進行は、この UI だけが持つ
// - 募集中に戻る (または状態がなくなる) と、発表を止めて、表示を空に戻す
// - OBS を開き直したときは、最新の結果の発表を、もう一度流す
import { computed, onScopeDispose, ref, watch, type Ref } from 'vue'
import { getAmidakujiRequirement, type AmidakujiStateType, type AmidakujiWinnerType } from '@product/types/ui'

/** 結果を見つけてから、最初の一人を発表するまでの待ち(ミリ秒)。表示の登場アニメーションを待つ */
export const FIRST_REVEAL_DELAY_MS = 500

export type AmidakujiRevealView =
  | { kind: 'none' }
  | { kind: 'recruiting'; participantCount: number; participants: AmidakujiStateType['participants'] }
  | {
      kind: 'drawn'
      componentId: string
      /** ここまでに発表した当選者 (順位順) */
      winners: AmidakujiWinnerType[]
      /** 当選者の総数 */
      total: number
      /** 結果の確定ごとに増える (登場アニメーションをやり直すため) */
      drawKey: number
      /** 表示コンポーネントが求める人数に、まだ足りない間は true (発表待ちの表示) */
      waiting: boolean
    }

export function useAmidakujiReveal(state: Ref<AmidakujiStateType | null>, intervalSec: Ref<number>) {
  const revealed = ref(0)
  const drawKey = ref(0)
  let lastDrawId: string | null = null
  let timer: ReturnType<typeof setTimeout> | null = null

  const stopTimer = () => {
    if (timer) clearTimeout(timer)
    timer = null
  }

  // 一人ずつ発表する。間隔は、発表のたびに最新の設定を読む
  const startReveal = (total: number) => {
    stopTimer()
    revealed.value = 0
    drawKey.value++
    const step = () => {
      timer = null
      if (revealed.value >= total) return
      revealed.value++
      if (revealed.value < total) timer = setTimeout(step, intervalSec.value * 1000)
    }
    if (total > 0) timer = setTimeout(step, FIRST_REVEAL_DELAY_MS)
  }

  watch(
    () => [state.value?.status, state.value?.result?.drawId, state.value?.result?.winners.length] as const,
    ([status, drawId, total]) => {
      if (status === 'drawn' && drawId !== undefined) {
        if (drawId === lastDrawId) return
        lastDrawId = drawId
        startReveal(total ?? 0)
        return
      }
      stopTimer()
      lastDrawId = null
      revealed.value = 0
    },
    { immediate: true }
  )

  onScopeDispose(stopTimer)

  const view = computed<AmidakujiRevealView>(() => {
    const s = state.value
    if (!s) return { kind: 'none' }
    if (s.status === 'recruiting' || !s.result) {
      return { kind: 'recruiting', participantCount: s.participantCount, participants: s.participants }
    }
    const total = s.result.winners.length
    const need = Math.min(getAmidakujiRequirement(s.componentId).hitCount.min, total)
    return {
      kind: 'drawn',
      componentId: s.componentId,
      winners: s.result.winners.slice(0, revealed.value),
      total,
      drawKey: drawKey.value,
      waiting: revealed.value < need,
    }
  })

  return { view }
}
