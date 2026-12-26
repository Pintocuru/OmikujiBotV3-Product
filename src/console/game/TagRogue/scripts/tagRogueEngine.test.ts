// products/src/console/game/TagRogue/scripts/tagRogueEngine.test.ts
import { describe, expect, it } from 'vitest'
import { SIZE, TagRogue, createMap, multiplier } from './tagRogueEngine'

describe('TagRogue', () => {
  it('床はすべてつながっている', () => {
    for (let n = 0; n < 50; n++) {
      const floor = createMap(Math.random)
      const cells = floor.flat()
      const all = cells.filter(Boolean).length
      const start = cells.indexOf(true)
      const seen = new Set([start])
      for (const i of seen)
        for (const j of [i - 1, i + 1, i - SIZE, i + SIZE]) if (cells[j]) seen.add(j)
      expect(seen.size).toBe(all)
    }
  })
  it('次の属性にだけ 2 倍', () => {
    expect([multiplier(0, 1), multiplier(1, 0), multiplier(3, 0), multiplier(0, 2)]).toEqual([2, 1, 2, 1])
  })
  it('1つの出口の鍵穴を2つ開けると降りる', () => {
    const game = new TagRogue()
    const exit = game.exits[0]
    exit.keys.forEach((value, kind) => game.tags[kind][value]++)
    const dx = game.floor[exit.y][exit.x - 1] ? 1 : -1
    game.hero = { x: exit.x - dx, y: exit.y }
    game.floor[exit.y][game.hero.x] = true
    game.enemies = []
    game.move(dx, 0)
    expect(game.floorNumber).toBe(2)
  })
})
