// products/src/ui/game/DeadAir/editor/useDeadAirPreview.ts
import { computed, ref } from 'vue'
import { DEAD_AIR_STATE_VERSION, type DeadAirStateType } from '@product/types/ui'
import { toDeadAirView } from '../composables/deadAirView'

/** プレビューの設定 (ゲームのルールは Console にあるので、見た目の確認用に、固定の値を使う) */
export const DEAD_AIR_PREVIEW_MAX_SECONDS = 300
export const DEAD_AIR_PREVIEW_MAX_LIVES = 5

/**
 * エディタのプレビュー用。ゲームは進めず、操作した値をそのまま、表示コンポーネントへ渡す
 * (本番と同じ toDeadAirView を通すので、警告・危険・ゲームオーバーの見た目を、そのまま確認できる)
 * 本番の共有ステートには触れない。
 */
export function useDeadAirPreview() {
  const remainSeconds = ref(DEAD_AIR_PREVIEW_MAX_SECONDS)
  const lives = ref(DEAD_AIR_PREVIEW_MAX_LIVES)
  const bonusEnabled = ref(true)
  const bonusPercent = ref(40)
  const counterVisible = ref(true)

  const view = computed(() => {
    const state: DeadAirStateType = {
      v: DEAD_AIR_STATE_VERSION,
      sessionId: 'preview',
      seq: 0,
      // ライフ 0 でゲームオーバー (残り時間も 0 として見せる)
      phase: lives.value <= 0 ? 'gameOver' : 'paused',
      remainSeconds: lives.value <= 0 ? 0 : remainSeconds.value,
      speed: 1,
      lives: lives.value,
      initialLives: DEAD_AIR_PREVIEW_MAX_LIVES,
      bonusEnabled: bonusEnabled.value,
      bonusFraction: bonusPercent.value / 100,
      optional: counterVisible.value ? { label: '視聴者', value: 123 } : null,
    }
    return toDeadAirView(state, 0)
  })

  const reset = () => {
    remainSeconds.value = DEAD_AIR_PREVIEW_MAX_SECONDS
    lives.value = DEAD_AIR_PREVIEW_MAX_LIVES
    bonusEnabled.value = true
    bonusPercent.value = 40
    counterVisible.value = true
  }

  return { remainSeconds, lives, bonusEnabled, bonusPercent, counterVisible, view, reset }
}
