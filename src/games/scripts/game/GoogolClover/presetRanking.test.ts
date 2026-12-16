// products/src/games/scripts/game/GoogolClover/presetRanking.test.ts
// sesupinOnly の「gameScript → gameRanking 宛て message step」が、実エンジンでランキングの値になることの確認
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const notices = vi.hoisted(() => [] as string[])
// 投稿(わんコメ)・効果音は、このテストの対象外
vi.mock('@/engine/PostOmikuji/PostOmikujiService', () => ({
  PostOmikujiService: class {
    post = async () => {}
  },
}))
vi.mock('@/common/sounds', () => ({ playSoundDelay: () => {} }))
vi.mock('@/generator/scripts/Notice/showNotice', () => ({
  describeError: (e: unknown) => String(e),
  showErrorNotice: (m: string) => {
    notices.push(m)
  },
}))

import { OmikujiDataSchema } from '@/types/OmikujiData'
import type { OmikenCommentType } from '@/types/OmikenComment'
import { toRankingEntry } from '@/types/generator'
import type { BotMessageType } from '@/types/generator'
import { PlaceholderVariable } from '@/engine/types/VariablePlaceholder'
import { OmikujiResultProcessor } from '@/engine/OmikujiResult/OmikujiResultProcessor'
import gouseiSuika from '@/games/scripts/game/GouseiSuika/execute'
import googolClover from './execute'

const presetPath = fileURLToPath(new URL('../../../../../server/presets/sesupinOnly.json', import.meta.url))
const preset = OmikujiDataSchema.parse(JSON.parse(readFileSync(presetPath, 'utf-8')))
const omiken = { userId: 'u9', userName: 'テスト', comment: 'おみくじ' } as OmikenCommentType
const scripts = { GouseiSuika: gouseiSuika, GoogolClover: googolClover }

const run = async (scenarioKey: string, withComment: boolean) => {
  const processor = new OmikujiResultProcessor(
    preset,
    async (step, o) => scripts[step.scriptKey as keyof typeof scripts].run(step.queryString, step.characterKey, o, { locale: 'ja' }),
    new PlaceholderVariable()
  )
  const steps = Object.values(preset.assets.scenarios[scenarioKey].steps)
  const deferred: BotMessageType[] = []
  const first = await processor.processTimeline(steps, withComment ? { user: 'テスト', userId: 'u9' } : {}, withComment ? omiken : undefined, (m) =>
    deferred.push(...m)
  )
  await vi.advanceTimersByTimeAsync(5000)
  return { immediate: first.messages, deferred }
}

describe('プリセット sesupinOnly の gameRanking', () => {
  afterEach(() => vi.useRealTimers())

  it('GoogolClover: symbol・scoreText・score が、従来と同じ値でランキングに届く(成功も失敗も)', async () => {
    vi.useFakeTimers()
    const key = 'GoogolClover_1759673656457'
    let sawFailure = false
    for (let i = 0; i < 60; i++) {
      const { immediate, deferred } = await run(key, true)
      // 従来のランキング (GameScript が直接出す rankingMessages。段階4で止める)
      const legacy = immediate.map(toRankingEntry).filter((e) => e !== null)[0]
      const entries = deferred.map(toRankingEntry).filter((e) => e !== null)
      expect(entries).toHaveLength(1)
      const [entry] = entries
      expect(entry.slots.gameKey).toBe('GoogolClover')
      expect(entry.slots.symbol).toBe(legacy.slots.symbol)
      expect(entry.slots.scoreText).toBe(legacy.slots.scoreText)
      expect(entry.slots.score).toBe(legacy.slots.score)
      expect(entry.user.userId).toBe('u9')
      if (entry.slots.score === 0) sawFailure = true
    }
    expect(sawFailure).toBe(true)
  })

  it('GouseiSuika: ランキングの値が届く', async () => {
    vi.useFakeTimers()
    const { deferred } = await run('U2qH92rg1Rr4vXyavD49__C9_7a_fCTBp4QFm3MLteD', true)
    const entries = deferred.map(toRankingEntry).filter((e) => e !== null)
    expect(entries).toHaveLength(1)
    expect(entries[0].slots.gameKey).toBe('GouseiSuika')
    expect(entries[0].slots.symbol).toBe('スイカ')
  })

  it('コメントなしでは、ランキングに出ない', async () => {
    vi.useFakeTimers()
    const { deferred } = await run('GoogolClover_1759673656457', false)
    expect(deferred.map(toRankingEntry).filter((e) => e !== null)).toHaveLength(0)
  })
})
