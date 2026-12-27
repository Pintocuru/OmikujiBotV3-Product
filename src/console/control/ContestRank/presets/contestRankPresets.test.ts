// products/src/console/control/ContestRank/presets/contestRankPresets.test.ts
import { describe, expect, it } from 'vitest'
import { defaultContestRankSettings, validateRankName, type RankDefinition } from '../scripts/contestRank'
import { applyPreset, contestRankPresets, DEFAULT_PRESET_ID, findPreset, contestStart } from './contestRankPresets'

describe.each(['ja', 'en'])('contestRankPresets(%s)', (locale) => {
  const presets = contestRankPresets(locale)

  it('id と名前が重ならない', () => {
    expect(new Set(presets.map((preset) => preset.id)).size).toBe(presets.length)
    expect(new Set(presets.map((preset) => preset.name)).size).toBe(presets.length)
  })

  it('どのプリセットも、ランク名がランクとして使える(空・長すぎ・重複がない)', () => {
    for (const preset of presets) {
      const accepted: RankDefinition[] = []
      for (const rank of preset.ranks) {
        expect(validateRankName(rank.name, accepted), `${preset.id}/${rank.name}`).toBeNull()
        accepted.push(rank)
      }
      expect(accepted.length).toBeGreaterThan(1)
    }
  })

  it('最初に入れるプリセットが存在する', () => {
    expect(findPreset(DEFAULT_PRESET_ID)).toBeDefined()
    expect(findPreset('none')).toBeUndefined()
  })
})

describe('applyPreset', () => {
  it('ランク一覧だけを置き換え、Key は変えない', () => {
    const preset = findPreset('ultraQuiz')!
    const before = { ...defaultContestRankSettings(), rankKey: 'grade', answerKey: 'ans' }
    const after = applyPreset(before, preset)
    expect(after.ranks.map((rank) => rank.name)).toEqual(preset.ranks.map((rank) => rank.name))
    expect(after.rankKey).toBe('grade')
    expect(after.answerKey).toBe('ans')
  })

  it('適用後に編集しても、プリセットの定義は変わらない', () => {
    const preset = findPreset('kakuzukeCheck')!
    const after = applyPreset(defaultContestRankSettings(), preset)
    after.ranks[0].answerable = true
    expect(preset.ranks[0].answerable).toBe(false)
  })
})

describe('contestStart', () => {
  it('格付けプリセットでは参加 → 一流(右へ1段階)を返す', () => {
    const settings = applyPreset(defaultContestRankSettings(), findPreset('kakuzukeCheck')!)
    expect(contestStart(settings)).toEqual({ from: '参加', to: '一流', steps: 1 })
  })

  it('英語で適用したプリセットでも拾う', () => {
    const settings = applyPreset(defaultContestRankSettings(), findPreset('kakuzukeCheck', 'en')!)
    expect(contestStart(settings)).toEqual({ from: 'Entry', to: 'First Class', steps: 1 })
  })

  it('勝ち残りプリセットでは参加 → 予選(右へ1段階)を返す', () => {
    const settings = applyPreset(defaultContestRankSettings(), findPreset('ultraQuiz')!)
    expect(contestStart(settings)).toEqual({ from: '参加', to: '予選', steps: 1 })
    const en = applyPreset(defaultContestRankSettings(), findPreset('ultraQuiz', 'en')!)
    expect(contestStart(en)).toEqual({ from: 'Entry', to: 'Qualifier', steps: 1 })
  })

  it('ルールなしでは返さない', () => {
    const kakuzuke = applyPreset(defaultContestRankSettings(), findPreset('kakuzukeCheck')!)
    expect(contestStart({ ...kakuzuke, rule: null })).toBeNull()
  })

  it('開始移行に相当するランクが無い構成では返さない', () => {
    const settings = applyPreset(defaultContestRankSettings(), findPreset('kakuzukeCheck')!)
    const renamed = {
      ...settings,
      ranks: settings.ranks.map((rank, i) => (i === 0 ? { ...rank, name: '待機' } : rank)),
    }
    expect(contestStart(renamed)).toBeNull()
  })
})
