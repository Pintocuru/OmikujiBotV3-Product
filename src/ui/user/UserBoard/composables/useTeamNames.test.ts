// products/src/ui/user/UserBoard/composables/useTeamNames.test.ts
// チーム名: サーバー設定を優先し、未設定・取得失敗のときは既定名 (チーム1〜8) で表示を続ける。
import { beforeEach, describe, expect, it, vi } from 'vitest'

const loadTeamSettings = vi.hoisted(() => vi.fn())
vi.mock('@/manager/services/teamSettingsApi', () => ({ teamSettingsApi: { loadTeamSettings } }))

const setup = async () => {
  vi.resetModules()
  return import('./useTeamNames')
}

describe('useTeamSettings (チーム数)', () => {
  beforeEach(() => {
    loadTeamSettings.mockReset()
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  it('読み込み前は ready でなく、読み込み後はサーバーのチーム数を返す', async () => {
    loadTeamSettings.mockResolvedValue({ teamCount: 3, teamNames: {} })
    const { loadTeamNames, useTeamSettings } = await setup()
    const { teamCount, ready } = useTeamSettings()
    expect(ready.value).toBe(false)
    await loadTeamNames()
    expect(ready.value).toBe(true)
    expect(teamCount.value).toBe(3)
  })

  it('サーバーのチーム数 0 (チーム区分なし) も、そのまま返す', async () => {
    loadTeamSettings.mockResolvedValue({ teamCount: 0, teamNames: {} })
    const { loadTeamNames, useTeamSettings } = await setup()
    const { teamCount, ready } = useTeamSettings()
    await loadTeamNames()
    expect(ready.value).toBe(true)
    expect(teamCount.value).toBe(0)
  })

  it('取得に失敗しても ready になり、既定の 8 チームで表示を続ける', async () => {
    loadTeamSettings.mockRejectedValue(new Error('network'))
    const { loadTeamNames, useTeamSettings } = await setup()
    const { teamCount, ready } = useTeamSettings()
    await loadTeamNames()
    expect(ready.value).toBe(true)
    expect(teamCount.value).toBe(8)
  })

  it('表示用のチーム数は、読み込み前は 0、読み込み後はサーバー値になる', async () => {
    loadTeamSettings.mockResolvedValue({ teamCount: 4, teamNames: {} })
    const { loadTeamNames, useEffectiveTeamCount } = await setup()
    const effective = useEffectiveTeamCount()
    expect(effective.value).toBe(0)
    await loadTeamNames()
    expect(effective.value).toBe(4)
  })
})

describe('useTeamNames', () => {
  beforeEach(() => {
    loadTeamSettings.mockReset()
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  it('読み込み前は、既定名 (チーム1〜8) を返す', async () => {
    loadTeamSettings.mockReturnValue(new Promise(() => undefined))
    const { useTeamNames } = await setup()
    const { teamName } = useTeamNames()
    expect(teamName('error')).toBe('チーム1')
    expect(teamName('neutral')).toBe('チーム8')
  })

  it('サーバーの設定があるチームは、その名前を返す。未設定のチームは既定名', async () => {
    loadTeamSettings.mockResolvedValue({ teamCount: 2, teamNames: { error: 'あかチーム' } })
    const { loadTeamNames, useTeamNames } = await setup()
    const { teamName } = useTeamNames()
    await loadTeamNames()
    expect(teamName('error')).toBe('あかチーム')
    expect(teamName('info')).toBe('チーム2')
  })

  it('取得に失敗しても例外にせず、既定名で表示を続ける', async () => {
    loadTeamSettings.mockRejectedValue(new Error('network'))
    const { loadTeamNames, useTeamNames } = await setup()
    const { teamName } = useTeamNames()
    await expect(loadTeamNames()).resolves.toBeUndefined()
    expect(teamName('warning')).toBe('チーム3')
  })

  it('読み込み中の呼び出しは、1 回の取得にまとめる', async () => {
    loadTeamSettings.mockResolvedValue({ teamCount: 1, teamNames: {} })
    const { loadTeamNames } = await setup()
    await Promise.all([loadTeamNames(), loadTeamNames()])
    expect(loadTeamSettings).toHaveBeenCalledTimes(1)
  })

  it('色名 (error など) を、そのまま名前にしない', async () => {
    loadTeamSettings.mockResolvedValue({ teamCount: 8, teamNames: {} })
    const { loadTeamNames, useTeamNames } = await setup()
    const { teamName } = useTeamNames()
    await loadTeamNames()
    for (const team of ['error', 'info', 'warning', 'success', 'primary', 'secondary', 'accent', 'neutral'] as const) {
      expect(teamName(team)).toMatch(/^チーム[1-8]$/)
    }
  })

  it('定期更新: 開始時に 1 回、以降は間隔ごとに読み込み、止めると読み込まない', async () => {
    vi.useFakeTimers()
    try {
      loadTeamSettings.mockResolvedValue({ teamCount: 1, teamNames: {} })
      const { startTeamNamesPolling, TEAM_NAMES_POLL_MS } = await setup()
      const stop = startTeamNamesPolling()
      await vi.advanceTimersByTimeAsync(0)
      expect(loadTeamSettings).toHaveBeenCalledTimes(1)
      await vi.advanceTimersByTimeAsync(TEAM_NAMES_POLL_MS)
      expect(loadTeamSettings).toHaveBeenCalledTimes(2)
      stop()
      await vi.advanceTimersByTimeAsync(TEAM_NAMES_POLL_MS * 3)
      expect(loadTeamSettings).toHaveBeenCalledTimes(2)
    } finally {
      vi.useRealTimers()
    }
  })
})
