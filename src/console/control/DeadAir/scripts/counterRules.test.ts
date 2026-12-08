// products/src/console/control/DeadAir/scripts/counterRules.test.ts
import { describe, expect, it } from 'vitest'
import type { DeadAirRule } from './deadAirConfig'
import {
  MAX_FIRES_PER_OBSERVATION,
  createTracker,
  observeCounters,
  type CounterSnapshot,
  type CounterTracker,
} from './counterRules'

const rule = (patch: Partial<DeadAirRule> = {}): DeadAirRule => ({
  counterKey: 'viewer',
  effect: 'timer',
  value: 1,
  threshold: 10,
  ...patch,
})

/** 値の列を順に観測して、発動の合計回数を返す */
const run = (start: CounterSnapshot, values: CounterSnapshot[], rules: DeadAirRule[], active = true) => {
  let tracker: CounterTracker = createTracker(start)
  let total = 0
  for (const v of values) {
    const result = observeCounters(tracker, v, rules, active)
    tracker = result.tracker
    total += result.fired.length
  }
  return { tracker, total }
}

describe('observeCounters', () => {
  it('開始時点の値は、増加に数えない。基準からの増加で発動する', () => {
    const { total } = run({ viewer: 523 }, [{ viewer: 530 }, { viewer: 533 }, { viewer: 540 }], [rule()])
    expect(total).toBe(1) // 523 → 533 で 1 回 (10 増えた)
  })

  it('値が閾値の境目で揺れても、二重に発動しない (ピーク基準)', () => {
    const wobble = [
      { viewer: 109 },
      { viewer: 111 },
      { viewer: 109 },
      { viewer: 111 },
      { viewer: 109 },
      { viewer: 111 },
    ]
    const { total } = run({ viewer: 100 }, wobble, [rule()])
    expect(total).toBe(1)
  })

  it('一度下がってから、前のピークを超えたぶんだけ発動する', () => {
    const { total } = run(
      { viewer: 100 },
      [{ viewer: 120 }, { viewer: 90 }, { viewer: 115 }, { viewer: 131 }],
      [rule()]
    )
    // 120 で 2 回、115 は前のピーク以下、131 で 3 回目 (増加 31)
    expect(total).toBe(3)
  })

  it('1 回の観測で、閾値を何回またいだかぶん発動する', () => {
    const { total } = run({ reaction: 0 }, [{ reaction: 35 }], [rule({ counterKey: 'reaction', threshold: 10 })])
    expect(total).toBe(3)
  })

  it('累計の値 (reaction) は、増加分だけ発動する', () => {
    const { total } = run(
      { reaction: 5 },
      [{ reaction: 10 }, { reaction: 15 }, { reaction: 25 }],
      [rule({ counterKey: 'reaction', threshold: 10 })]
    )
    expect(total).toBe(2) // 5 → 25 で増加 20
  })

  it('ルールのないキーは、発動しない。同じキーのルールは、それぞれ数える', () => {
    const rules = [rule({ threshold: 10 }), rule({ threshold: 5, effect: 'life' })]
    const { total } = run({ viewer: 0, upVote: 0 }, [{ viewer: 10, upVote: 100 }], rules)
    expect(total).toBe(1 + 2)
  })

  it('発動したルールが、回数ぶん並ぶ', () => {
    const r = rule({ threshold: 10, effect: 'life', value: 2 })
    const { fired } = observeCounters(createTracker({ viewer: 0 }), { viewer: 20 }, [r], true)
    expect(fired).toEqual([r, r])
  })

  it('値のなかったキーは、最初に受け取った値を基準にする (取得完了時の初期値を増加扱いしない)', () => {
    let tracker = createTracker({})
    let result = observeCounters(tracker, { viewer: 800 }, [rule()], true)
    expect(result.fired).toHaveLength(0)
    tracker = result.tracker
    result = observeCounters(tracker, { viewer: 810 }, [rule()], true)
    expect(result.fired).toHaveLength(1)
  })

  it('進行中でないときは発動せず、停止中の増加は捨てる', () => {
    let tracker = createTracker({ viewer: 100 })
    // 停止中に 100 → 150
    let result = observeCounters(tracker, { viewer: 150 }, [rule()], false)
    expect(result.fired).toHaveLength(0)
    tracker = result.tracker
    // 再開直後の同じ値では、発動しない
    result = observeCounters(tracker, { viewer: 150 }, [rule()], true)
    expect(result.fired).toHaveLength(0)
    tracker = result.tracker
    // 再開後に 10 増えたら発動する
    result = observeCounters(tracker, { viewer: 160 }, [rule()], true)
    expect(result.fired).toHaveLength(1)
  })

  it('停止前の進み具合は、停止中も保たれる', () => {
    let tracker = createTracker({ viewer: 100 })
    tracker = observeCounters(tracker, { viewer: 107 }, [rule()], true).tracker // progress 7
    tracker = observeCounters(tracker, { viewer: 200 }, [rule()], false).tracker
    // 再開後に 3 増えると、合計 10 でちょうど 1 回
    const result = observeCounters(tracker, { viewer: 203 }, [rule()], true)
    expect(result.fired).toHaveLength(1)
  })

  it('1 回の観測での発動回数に上限がある', () => {
    const { fired } = observeCounters(
      createTracker({ reaction: 0 }),
      { reaction: 100000 },
      [rule({ counterKey: 'reaction', threshold: 1 })],
      true
    )
    expect(fired).toHaveLength(MAX_FIRES_PER_OBSERVATION)
  })

  it('値が数でないときは無視する', () => {
    const result = observeCounters(createTracker({ viewer: 10 }), { viewer: Number.NaN }, [rule()], true)
    expect(result.fired).toHaveLength(0)
  })
})
