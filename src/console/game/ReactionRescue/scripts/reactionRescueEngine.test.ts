// products/src/console/game/ReactionRescue/scripts/reactionRescueEngine.test.ts
import { describe, expect, it } from 'vitest'
import { autoReactionCounts } from './autoReaction'
import { createRng } from '../../common/rng'
import { COLS, FILTER_TILE_COUNT, FILTER_TILE_WEIGHTS, MAX_HP, type FilterTile } from './reactionRescueConstants'
import {
  addReactions,
  createGame,
  drainEvents,
  explosionCountOf,
  fallStepSeconds,
  setFilterBoost,
  setMoveInput,
  stepGame,
  tileAt,
  valueTier,
  type GameState,
} from './reactionRescueEngine'

const flat = (n: number, kind: FilterTile['kind'] = 'mul') =>
  Array.from({ length: FILTER_TILE_COUNT }, (): FilterTile => ({ kind, n }))
const DT = 0.05
const run = (state: GameState, seconds: number) => {
  for (let i = 0; i < Math.round(seconds / DT); i++) stepGame(state, DT)
}
/** 1 秒後に 1 体降る状態を作る (value = n、列は spawnCol) */
const spawnOne = (state: GameState, n: number, face: 'heart' | 'smile' = 'heart') => {
  addReactions(state, { [face]: n })
  run(state, 1)
}

describe('降らせる', () => {
  it('リアクションが無ければ降らず、あれば 1 秒ごとに合計 N の 1 体が降る', () => {
    const s = createGame({ seed: 1, tiles: flat(1) })
    run(s, 1)
    expect(s.falling).toHaveLength(0)
    addReactions(s, { heart: 2, smile: 3 })
    run(s, 1)
    expect(s.falling.map((o) => o.value)).toEqual([5])
  })

  it('顔は、最も多く押された絵文字', () => {
    const s = createGame({ seed: 1, tiles: flat(1) })
    addReactions(s, { heart: 1, praise: 4, smile: 2 })
    run(s, 1)
    expect(s.falling[0].face).toBe('praise')
  })

  it('出現列は 1 秒ごとに 1 列動き、端で折り返す', () => {
    const s = createGame({ seed: 1, tiles: flat(1) })
    const cols: number[] = []
    for (let i = 0; i < COLS + 2; i++) {
      addReactions(s, { heart: 1 })
      run(s, 1)
      cols.push(s.falling[s.falling.length - 1].col)
    }
    expect(cols.slice(0, 3)).toEqual([0, 1, 2])
    expect(cols[COLS - 1]).toBe(COLS - 1)
    expect(cols[COLS]).toBe(COLS - 2)
  })

  it('降らせた数が増えるほど、落下は速くなる (下限あり)', () => {
    expect(fallStepSeconds(0)).toBeCloseTo(0.5)
    expect(fallStepSeconds(50)).toBeLessThan(fallStepSeconds(10))
    expect(fallStepSeconds(10_000)).toBeCloseTo(0.125)
  })
})

describe('受ける・落とす', () => {
  it('同じ列にプレイヤーがいれば打ち返し、天井で得点になる', () => {
    const s = createGame({ seed: 1, tiles: flat(1) })
    s.playerCol = 0
    spawnOne(s, 7) // 列 0
    run(s, 2.2)
    expect(s.rising).toHaveLength(1)
    run(s, 0.6)
    expect(s.score).toBe(7)
    expect(s.hp).toBe(MAX_HP)
  })

  it('いなければ地面で爆発し、数値ぶんダメージ', () => {
    const s = createGame({ seed: 1, tiles: flat(1) })
    s.playerCol = 9
    spawnOne(s, 30)
    run(s, 2.2)
    expect(s.hp).toBe(MAX_HP - 30)
    expect(drainEvents(s).some((e) => e.kind === 'explode')).toBe(true)
  })

  it('虹色 (100 以上) を落とすと即死', () => {
    const s = createGame({ seed: 1, tiles: flat(1) })
    s.playerCol = 9
    spawnOne(s, 100)
    run(s, 2.2)
    expect(s.hp).toBe(0)
    expect(s.over).toBe(true)
  })

  it('ゲームオーバー後は進まない', () => {
    const s = createGame({ seed: 1, tiles: flat(1) })
    s.hp = 1
    s.playerCol = 9
    spawnOne(s, 5)
    run(s, 2.2)
    expect(s.over).toBe(true)
    const elapsed = s.elapsed
    run(s, 1)
    expect(s.elapsed).toBe(elapsed)
  })
})

describe('フィルター', () => {
  it('落下時と打ち返し時の両方で倍率がかかる (3 × 2 × 2 = 12)', () => {
    const s = createGame({ seed: 1, tiles: flat(2) })
    s.playerCol = 0
    spawnOne(s, 3)
    run(s, 3.2)
    expect(s.score).toBe(12)
  })

  it('0 倍に当たると、その場で消失する (ライフは減らない)', () => {
    const s = createGame({ seed: 1, tiles: flat(0) })
    s.playerCol = 0
    spawnOne(s, 8)
    run(s, 1.2)
    expect(s.hp).toBe(MAX_HP)
    expect(s.falling).toHaveLength(0)
    expect(drainEvents(s).some((e) => e.kind === 'vanish' && e.phase === 'fall')).toBe(true)
  })

  it('打ち上がり中に 0 倍に当たっても、消えるだけでライフは減らない', () => {
    const s = createGame({ seed: 1, tiles: flat(1) })
    s.playerCol = 0
    s.falling.push({ id: 100, col: 0, row: 3, value: 4, face: 'heart', acc: 0 })
    s.filterTiles = flat(0)
    run(s, 1.2)
    expect(s.score).toBe(0)
    expect(s.hp).toBe(MAX_HP)
    expect(s.rising).toHaveLength(0)
  })

  it('加算タイル (+10) は、落下時と打ち返し時に足される (3 + 10 + 10 = 23)', () => {
    const s = createGame({ seed: 1, tiles: flat(10, 'add') })
    s.playerCol = 0
    spawnOne(s, 3)
    run(s, 3.2)
    expect(s.score).toBe(23)
  })

  it('タイルの出やすさ: 1 倍が 67%、フィルターのうち 0 倍は約 10%', () => {
    const total = FILTER_TILE_WEIGHTS.reduce((sum, t) => sum + t.weight, 0)
    const plain = FILTER_TILE_WEIGHTS.filter((t) => t.tile.kind === 'mul' && t.tile.n === 1).reduce(
      (sum, t) => sum + t.weight,
      0
    )
    const zero = FILTER_TILE_WEIGHTS.filter((t) => t.tile.kind === 'mul' && t.tile.n === 0).reduce(
      (sum, t) => sum + t.weight,
      0
    )
    expect(plain / total).toBeCloseTo(0.67, 2)
    expect(zero / (total - plain)).toBeCloseTo(0.1, 1)
  })

  it('S キーでフィルターが速く動く', () => {
    const a = createGame({ seed: 1 })
    const b = createGame({ seed: 1 })
    setFilterBoost(b, true)
    run(a, 2)
    run(b, 2)
    expect(b.filterOffset).toBeCloseTo(a.filterOffset * 3)
    expect(tileAt(a, 0).kind).toMatch(/mul|add/)
  })
})

describe('巻き込み', () => {
  it('打ち上がる途中で、同じ列の落下中を巻き込んで合算する', () => {
    const s = createGame({ seed: 1, tiles: flat(1) })
    s.playerCol = 0
    // 1 体目は、もうすぐ地面 (打ち返す)。2 体目は、同じ列のすこし上
    s.falling.push({ id: 100, col: 0, row: 3, value: 4, face: 'heart', acc: 0 })
    s.falling.push({ id: 101, col: 0, row: 1, value: 6, face: 'smile', acc: 0 })
    run(s, 1.2)
    expect(s.score).toBe(10)
    expect(s.falling).toHaveLength(0)
  })

  it('別の列の落下中は、巻き込まない', () => {
    const s = createGame({ seed: 1, tiles: flat(1) })
    s.playerCol = 0
    s.falling.push({ id: 100, col: 0, row: 3, value: 4, face: 'heart', acc: 0 })
    s.falling.push({ id: 101, col: 5, row: 1, value: 6, face: 'smile', acc: 0 })
    run(s, 1.2)
    expect(s.score).toBe(4)
    expect(s.falling).toHaveLength(1)
  })
})

describe('プレイヤー', () => {
  it('列単位で動き、端で止まる', () => {
    const s = createGame({ seed: 1, tiles: flat(1) })
    setMoveInput(s, -1)
    run(s, 3)
    expect(s.playerCol).toBe(0)
    setMoveInput(s, 1)
    run(s, 5)
    expect(s.playerCol).toBe(COLS - 1)
  })
})

describe('見た目の判定', () => {
  it('色の段階と爆発の回数', () => {
    expect(valueTier(1)).toBe(0)
    expect(valueTier(10)).toBe(1)
    expect(valueTier(99)).toBe(3)
    expect(valueTier(100)).toBe(4)
    expect(explosionCountOf(1)).toBe(1)
    expect(explosionCountOf(10)).toBe(3)
    expect(explosionCountOf(10_000)).toBe(5)
  })
})

describe('autoReactionCounts', () => {
  it('同じ種なら同じ結果で、必ず 1 個以上になる', () => {
    const a = autoReactionCounts(createRng(3), 0)
    const b = autoReactionCounts(createRng(3), 0)
    expect(a).toEqual(b)
    expect(Object.values(a).reduce((x, y) => x + (y ?? 0), 0)).toBeGreaterThanOrEqual(1)
  })
})
