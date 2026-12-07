// products/src/ui/user/UserBoard/composables/useWinner.ts
import { computed } from 'vue'
import { useAppStore } from '@/generator/stores/useAppStore'
import type { WinnerType } from '@/types/api'

/**
 * 現在の優勝状態 (優勝がなければ null) を、変わると再描画される形で返す
 * 優勝は LiveConsole の手動宣言なので、得点の値からは分からない。サーバーの応答 (winner) をそのまま使う
 * Editor プレビューでは appStore がないため、null を返す (useUserStatsList と同じ分岐)
 */
export function useWinner(): { value: WinnerType | null } {
  try {
    const { userStatsSync } = useAppStore()
    return computed(() => userStatsSync.winner ?? null)
  } catch {
    // Editor プレビュー: appStore を提供していない環境では、優勝表示をしない
    return computed(() => null)
  }
}
