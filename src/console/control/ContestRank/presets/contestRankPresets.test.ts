// products/src/console/control/ContestRank/presets/contestRankPresets.test.ts
import { describe, expect, it } from 'vitest'
import { defaultContestRankSettings, validateRankName, type RankDefinition } from '../scripts/contestRank'
import { applyPreset, CONTEST_RANK_PRESETS, DEFAULT_PRESET_ID, findPreset } from './contestRankPresets'

describe('CONTEST_RANK_PRESETS', () => {
  it('id と名前が重ならない', () => {
    expect(new Set(CONTEST_RANK_PRESETS.map((preset) => preset.id)).size).toBe(CONTEST_RANK_PRESETS.length)
    expect(new Set(CONTEST_RANK_PRESETS.map((preset) => preset.name)).size).toBe(CONTEST_RANK_PRESETS.length)
  })

  it('どのプリセットも、ランク名がランクとして使える(空・長すぎ・重複がない)', () => {
    for (const preset of CONTEST_RANK_PRESETS) {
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
