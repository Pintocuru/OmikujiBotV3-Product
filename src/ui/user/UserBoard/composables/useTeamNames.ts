// products/src/ui/user/UserBoard/composables/useTeamNames.ts
// チーム設定 (チーム名とチーム数) の取得: サーバーの TeamSettings が正で、コンソールでの変更に追随する
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, readonly, ref } from 'vue'
import { teamSettingsApi } from '@/manager/services/teamSettingsApi'
import { defaultTeamName, type TeamCountType } from '@/types/api'
import type { DaisyUIColorType } from '@/types/core'

type TeamNames = Partial<Record<DaisyUIColorType, string>>

/** サーバーの設定を読めなかったときのチーム数 (コンソールの既定と同じ 8) */
const DEFAULT_TEAM_COUNT: TeamCountType = 8

// 画面ごとに読み込まず、UserBoard 内で共有する (取得に失敗しても、直前の値か既定値で表示を続ける)
const names = ref<TeamNames>({})
const teamCount = ref<TeamCountType>(DEFAULT_TEAM_COUNT)
/** 読み込みが終わった (成功・失敗どちらでも)。それまでは既定値なので、チーム数は表示に使わない */
const ready = ref(false)
let loading: Promise<void> | null = null

/** サーバーのチーム設定 (名前と数) を読み込む。読み込み中なら、その完了を待つ。失敗しても例外にしない */
export function loadTeamNames(): Promise<void> {
  if (!loading) {
    loading = teamSettingsApi
      .loadTeamSettings()
      .then(
        (settings) => {
          names.value = settings.teamNames
          teamCount.value = settings.teamCount
        },
        (error: unknown) => {
          console.error('Failed to load team settings:', error)
        }
      )
      .finally(() => {
        loading = null
        ready.value = true
      })
  }
  return loading
}

/** コンソールでの設定変更に追随する更新間隔 (ms) */
export const TEAM_NAMES_POLL_MS = 10_000

/** すぐ 1 回読み込み、以降は一定間隔で読み込み直す。戻り値を呼ぶと止まる */
export function startTeamNamesPolling(intervalMs: number = TEAM_NAMES_POLL_MS): () => void {
  void loadTeamNames()
  const timer = setInterval(() => void loadTeamNames(), intervalMs)
  return () => clearInterval(timer)
}

const teamNameOf = (team: DaisyUIColorType): string => names.value[team] ?? defaultTeamName(team)

/**
 * チーム設定の取得 (チーム名とチーム数。サーバー設定 → 未設定の名前は「チーム1〜8」)。
 * コンポーネントの中では、マウント時に読み込み、一定間隔で更新し、アンマウントで止める。
 * teamCount は ready になるまで既定値 (8) なので、表示に使う側は ready を見てから使うこと
 */
export function useTeamSettings() {
  if (getCurrentInstance()) {
    let stop: (() => void) | undefined
    onMounted(() => {
      stop = startTeamNamesPolling()
    })
    onBeforeUnmount(() => stop?.())
  } else {
    void loadTeamNames()
  }
  return { teamName: teamNameOf, teamCount: readonly(teamCount), ready: readonly(ready) }
}

/** チーム名だけが要る表示用 (チーム数は使わない) */
export function useTeamNames() {
  const { teamName } = useTeamSettings()
  return { teamName }
}

/** 表示に使うチーム数: 読み込み前は 0 (実データのあるチームだけ出し、既定の 8 チームが一瞬見えるのを防ぐ) */
export function useEffectiveTeamCount() {
  const { teamCount: count, ready: isReady } = useTeamSettings()
  return computed(() => (isReady.value ? count.value : 0))
}
