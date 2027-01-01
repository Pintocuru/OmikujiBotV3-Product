// products/src/console/game/TagRogue/scripts/tagRogueEngine.test.ts
import { describe, expect, it } from 'vitest'
import { createFridge, SIZE } from './fridge'
import { BURIED_CARD_COUNT, TagRogue } from './tagRogueEngine'

const openRoom = () => {
  const game = new TagRogue()
  game.map = Array.from({ length: SIZE }, (_, y) => Array.from({ length: SIZE }, (_, x) => x > 0 && x < 6 && y === 1))
  game.hero = { x: 1, y: 1 }
  game.words = [{ id: 99, text: 'ねこ', x: 2, y: 1 }]
  return game
}

describe('TagRogue', () => {
  it('冷蔵庫の床は、ひとつながりになる', () => {
    for (let n = 0; n < 50; n++) {
      const map = createFridge()
      const seen = new Set(['15,15'])
      for (const key of seen) {
        const [x, y] = key.split(',').map(Number)
        for (const [a, b] of [
          [x + 1, y],
          [x - 1, y],
          [x, y + 1],
          [x, y - 1],
        ])
          if (map[b]?.[a]) seen.add(`${a},${b}`)
      }
      expect(map[15][15]).toBe(true)
      expect(seen.size).toBe(map.flat().filter(Boolean).length)
    }
  })
  it('ことばに触れると取れる', () => {
    const game = openRoom()
    game.move(1, 0)
    expect(game.cards.map((c) => c.text)).toEqual(['ねこ'])
  })
  it('使った札だけが消える', () => {
    const game = new TagRogue()
    game.cards = [
      { id: 1, text: 'はん' },
      { id: 2, text: 'ねこ' },
    ]
    game.craft(
      [1, 2],
      [
        { cardId: 1, char: 'は' },
        { cardId: 1, char: 'ん' },
      ]
    )
    expect(game.madeRecipes.map((r) => r.word)).toEqual(['パン'])
    expect(game.cards.map((c) => c.id)).toEqual([2])
  })
  it('料理の所持上限に達した調合は理由を表示して拒否する', () => {
    const game = new TagRogue()
    game.cards = [
      { id: 1, text: 'はん' },
      { id: 2, text: 'ねこ' },
    ]
    game.dishes = Array.from({ length: game.dishCapacity }, () => ({
      word: 'パン',
      reading: 'ぱん',
      genre: '洋風',
      region: '欧州',
      description: '',
    }))
    expect(
      game.craft(
        [1, 2],
        [
          { cardId: 1, char: 'は' },
          { cardId: 1, char: 'ん' },
        ]
      )
    ).toBeNull()
    expect(game.message).toContain('いっぱい')
    expect(game.cards).toHaveLength(2)
  })
  it('鍋に入れていない札や存在しない文字は調合に使えない', () => {
    const game = new TagRogue()
    game.cards = [
      { id: 1, text: 'はん' },
      { id: 2, text: 'ねこ' },
      { id: 3, text: 'ぱん' },
    ]
    expect(
      game.craft(
        [1, 2],
        [
          { cardId: 3, char: 'ぱ' },
          { cardId: 3, char: 'ん' },
        ]
      )
    ).toBeNull()
    expect(
      game.craft(
        [1, 2],
        [
          { cardId: 1, char: 'こ' },
          { cardId: 1, char: 'ん' },
        ]
      )
    ).toBeNull()
    expect(game.cards).toHaveLength(3)
  })
  it('辞書にない組み合わせは全部戻り、同じ料理は1回だけ', () => {
    const game = new TagRogue()
    game.cards = [
      { id: 1, text: 'ぱん' },
      { id: 2, text: 'ぱん' },
    ]
    expect(game.craft([1, 2], [{ cardId: 1, char: 'ぱ' }])).toBeNull()
    expect(game.cards).toHaveLength(2)
    const chars = (cardId: number) => [
      { cardId, char: 'ぱ' },
      { cardId, char: 'ん' },
    ]
    expect(game.craft([1, 2], chars(1))?.word).toBe('パン')
    game.cards.push({ id: 3, text: 'ねこ' })
    expect(game.craft([2, 3], chars(2))).toBeNull()
  })
  it('注文ヒントは近づいてから4段階で開示され、離れると隠れる', () => {
    const game = openRoom()
    const order = {
      word: 'シュクメルリ',
      reading: 'しゆくめるり',
      genre: '煮込み料理',
      region: 'ジョージア',
      description: '鶏肉をニンニクと牛乳で煮込んだ料理',
    }
    const customer = {
      id: 1,
      userId: 'a',
      userName: 'a',
      profileImage: '',
      genre: order.genre,
      order,
      x: 2,
      y: 1,
    }
    game.customers = [customer]
    // 表示関数を呼んだだけでは会話状態を開始しない
    expect(game.customerHint(customer)).toBeNull()
    game.tick(0.1)
    expect(game.customerHint(customer)).toContain('ジョージア')
    game.tick(5)
    expect(game.customerHint(customer)).toContain('鶏肉')
    game.tick(7)
    expect(game.customerHint(customer)).toContain('し')
    game.tick(8)
    expect(game.customerHint(customer)).toContain('シュクメルリ')
    game.hero = { x: 10, y: 10 }
    game.tick(0.1)
    expect(game.customerHint(customer)).toBeNull()
  })
  it('客と位置を入れ替えて狭い通路を通過できる', () => {
    const game = openRoom()
    const customer = {
      id: 1,
      userId: 'a',
      userName: 'a',
      profileImage: '',
      genre: '',
      order: {
        word: 'パン',
        reading: 'ぱん',
        genre: '洋風',
        region: '欧州',
        description: '小麦粉を焼いた料理',
      },
      x: 2,
      y: 1,
    }
    game.customers = [customer]
    expect(game.customerHint(customer)).toBeNull()
    game.tick(0.1)
    expect(game.customerHint(customer)).toContain('欧州')
    game.move(1, 0)
    expect(game.hero).toEqual({ x: 2, y: 1 })
    expect(customer).toMatchObject({ x: 1, y: 1 })
    game.hero = { x: 4, y: 1 }
    game.tick(0.1)
    expect(game.customerHint(customer)).toBeNull()
  })
  it('食材が上限に達すると埋没する', () => {
    const game = openRoom()
    game.cards = Array.from({ length: BURIED_CARD_COUNT - 1 }, (_, id) => ({ id, text: 'あ' }))
    game.utensils = ['storage']
    game.cards = [...game.cards]
    game.words = [{ id: 999, text: 'ねこ', x: 1, y: 1 }]
    game.tick(2.5) // 重くて動けないので、食材の方から触れる
    expect(game.overReason).toBe('buried')
  })
  it('空腹ゲージが0になるとゲームオーバー', () => {
    const game = openRoom()
    game.gauge = 0.01
    game.tick(1)
    expect(game.overReason).toBe('hunger')
  })
  it('料理は食べると胃袋が育ち、客に出すとスコアと機能が増える', () => {
    const game = openRoom()
    const pan = () => ({ word: 'パン', reading: 'ぱん', genre: '洋風', region: '欧州', description: '' })
    game.dishes = [pan()]
    game.eatDish(0)
    expect(game.maxGauge).toBe(102)
    game.dishes = [pan()]
    expect(game.serve(0)).toBe(false)
    game.customers = [
      { id: 1, userId: 'a', userName: 'a', profileImage: '', genre: '洋風', order: null, x: 2, y: 1, hintStartedAt: 0 },
    ]
    expect(game.serve(0)).toBe(true)
    expect([game.served, game.utensils]).toEqual([1, ['knife']])
  })
})
