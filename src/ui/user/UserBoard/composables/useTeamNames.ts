// products/src/ui/user/UserBoard/composables/useTeamNames.ts
import { getCurrentInstance, onBeforeUnmount, onMounted, ref } from 'vue'
import { teamSettingsApi } from '@/manager/services/teamSettingsApi'
import { defaultTeamName } from '@/types/api'
import type { DaisyUIColorType } from '@/types/core'

type TeamNames = Partial<Record<DaisyUIColorType, string>>

// 画面ごとに読み込まず、UserBoard 内で共有する (取得に失敗しても、直前の値か既定名で表示を続ける)
const names = ref<TeamNames>({})
let loading: Promise<void> | null = null

/** サーバーのチーム設定からチーム名を読み込む。読み込み中なら、その完了を待つ。失敗しても例外にしない */
export function loadTeamNames(): Promise<void> {
  if (!loading) {
    loading = teamSettingsApi
      .loadTeamSettings()
      .then(
        (settings) => {
          names.value = settings.teamNames
        },
        (error: unknown) => {
          console.error('Failed to load team settings:', error)
        }
      )
      .finally(() => {
        loading = null
      })
  }
  return loading
}

/** コンソールでの名前変更に追随する更新間隔 (ms) */
export const TEAM_NAMES_POLL_MS = 10_000

/** すぐ 1 回読み込み、以降は一定間隔で読み込み直す。戻り値を呼ぶと止まる */
export function startTeamNamesPolling(intervalMs: number = TEAM_NAMES_POLL_MS): () => void {
  void loadTeamNames()
  const timer = setInterval(() => void loadTeamNames(), intervalMs)
  return () => clearInterval(timer)
}

/**
 * チーム名の取得 (サーバー設定 → 未設定なら「チーム1〜8」)。DaisyUI の色名は、そのまま名前にしない
 * コンポーネントの中では、マウント時に読み込み、一定間隔で更新し、アンマウントで止める
 */
export function useTeamNames() {
  if (getCurrentInstance()) {
    let stop: (() => void) | undefined
    onMounted(() => {
      stop = startTeamNamesPolling()
    })
    onBeforeUnmount(() => stop?.())
  } else {
    void loadTeamNames()
  }
  const teamName = (team: DaisyUIColorType): string => names.value[team] ?? defaultTeamName(team)
  return { teamName }
}
