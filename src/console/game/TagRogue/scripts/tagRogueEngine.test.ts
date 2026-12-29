// products/src/console/game/TagRogue/scripts/tagRogueEngine.test.ts
import { describe, expect, it } from 'vitest'
import { findRecipe, normalize, pickWords, TagRogue } from './tagRogueEngine'

const card = (text: string, id = 1) => ({ id, text, x: 0, y: 0, angle: 0, placed: true })

describe('TagRogue', () => {
  it('濁点を区別せず、ひらがなだけを拾う', () => {
    expect(normalize('ぱん')).toBe('はん')
    expect(pickWords('お弁当 すいか')).toEqual(['すいか'])
  })
  it('使ったカードだけを返す', () => {
    const found = findRecipe([card('はん'), card('ねこ', 2)], [])
    expect(found?.recipe.word).toBe('ぱん')
    expect(found?.used.map((c) => c.id)).toEqual([1])
  })
  it('弾くとワードは消え、耐久値が減る', () => {
    const game = new TagRogue()
    game.weapon = { name: 'けん', durability: 2 }
    game.spawn('ねこ')
    game.repel(game.words[0].id)
    expect(game.words).toHaveLength(0)
    expect(game.weapon?.durability).toBe(1)
  })
})
