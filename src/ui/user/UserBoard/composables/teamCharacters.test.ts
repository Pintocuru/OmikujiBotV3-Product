// products/src/ui/user/UserBoard/composables/teamCharacters.test.ts
import { describe, expect, it } from 'vitest'
import { resolveTeamCharacters } from './teamCharacters'

const resolver = {
  hasImage: (key: string) => key !== '' && key !== 'noImage',
  resolveEmotion: (_key: string, iconKey: string) => iconKey,
  iconSrc: (key: string, emotion: string) => [`${key}/${emotion}.png`],
  getCharacter: (key: string) => ({ image: { happy: { animation: key === 'anim' ? 'bounce' : undefined } } }),
} as any

const setting = (characterKey: string, iconKey = 'default') => ({ characterKey, iconKey })

describe('resolveTeamCharacters', () => {
  it('TEAM_COLOR_ORDER の順 (error, info, ...) にキャラクターを割り当てる', () => {
    const map = resolveTeamCharacters([setting('a'), setting('b', 'happy')], resolver)
    expect(map.error?.key).toBe('a')
    expect(map.error?.layers).toEqual(['a/default.png'])
    expect(map.info?.layers).toEqual(['b/happy.png'])
  })

  it('未設定・画像なしのチームは含めない (色ドットになる)', () => {
    const map = resolveTeamCharacters([setting(''), setting('noImage'), setting('c')], resolver)
    expect(Object.keys(map)).toEqual(['warning'])
  })

  it('設定が空なら、全チームが含まれない', () => {
    expect(resolveTeamCharacters([], resolver)).toEqual({})
  })

  it('表情のアニメーションを引き継ぐ', () => {
    const map = resolveTeamCharacters([setting('anim', 'happy')], resolver)
    expect(map.error?.animation).toBe('bounce')
  })

  it('8 件目 (neutral) まで割り当てる', () => {
    const map = resolveTeamCharacters(
      Array.from({ length: 8 }, (_, i) => setting(`k${i}`)),
      resolver
    )
    expect(map.neutral?.key).toBe('k7')
  })
})
