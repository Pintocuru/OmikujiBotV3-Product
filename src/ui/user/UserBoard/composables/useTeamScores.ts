// products/src/ui/user/UserBoard/composables/useTeamScores.ts
import { computed } from 'vue'
import { useAppStore } from '@/generator/stores/useAppStore'
import type { TeamScoresType } from '@/types/api'

/**
 * チーム自体の得点 (チームの合計は、メンバーの合計 + この値) を、変わると再描画される形で返す
 * サーバーの応答 (teamScores) をそのまま使う。Editor プレビューでは appStore がないため、空を返す (useWinner と同じ分岐)
 */
export function useTeamScores() {
  try {
    const { userStatsSync } = useAppStore()
    return computed<TeamScoresType>(() => userStatsSync.teamScores ?? {})
  } catch {
    // Editor プレビュー: appStore を提供していない環境では、チーム得点なしで表示する
    return computed<TeamScoresType>(() => ({}))
  }
}
