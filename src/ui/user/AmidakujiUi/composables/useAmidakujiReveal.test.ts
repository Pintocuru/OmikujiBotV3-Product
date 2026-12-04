// products/src/ui/user/AmidakujiUi/composables/useAmidakujiReveal.test.ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { AMIDAKUJI_STATE_VERSION, type AmidakujiStateType } from '@product/types/ui'
import { FIRST_REVEAL_DELAY_MS, useAmidakujiReveal } from './useAmidakujiReveal'

const winners = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ userId: `u${i}`, name: `User${i}`, prize: `景品${i}` }))

const drawn = (drawId: string, n: number, componentId = 'topStars'): AmidakujiStateType => ({
  v: AMIDAKUJI_STATE_VERSION,
  sessionId: 's1',
  status: 'drawn',
  componentId,
  participantCount: 10,
  participants: [],
  result: { drawId, winners: winners(n) },
})

const recruiting = (): AmidakujiStateType => ({
  v: AMIDAKUJI_STATE_VERSION,
  sessionId: 's1',
  status: 'recruiting',
  componentId: 'topStars',
  participantCount: 2,
  participants: [
    { userId: 'a', name: 'A' },
    { userId: 'b', name: 'B' },
  ],
})

const setup = (initial: AmidakujiStateType | null, intervalSec = 2) => {
  const state = ref<AmidakujiStateType | null>(initial)
  const interval = ref(intervalSec)
  const scope = effectScope()
  const { view } = scope.run(() => useAmidakujiReveal(state, interval))!
  return { state, interval, scope, view }
}

/** drawn の表示だけを取り出す */
const shown = (view: ReturnType<typeof setup>['view']) => {
  const v = view.value
  if (v.kind !== 'drawn') throw new Error(`drawn ではありません: ${v.kind}`)
  return v
}

describe('useAmidakujiReveal', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('状態がなければ none、募集中なら顔ぶれと人数を返す', () => {
    const { state, view, scope } = setup(null)
    expect(view.value).toEqual({ kind: 'none' })
    state.value = recruiting()
    expect(view.value).toMatchObject({ kind: 'recruiting', participantCount: 2 })
    scope.stop()
  })

  it('確定を見つけたら、最初は 0 人で、一人ずつ、間隔をおいて発表する', async () => {
    const { state, view, scope } = setup(recruiting(), 2)
    state.value = drawn('d1', 3)
    await nextTick()
    expect(shown(view).winners).toHaveLength(0)

    vi.advanceTimersByTime(FIRST_REVEAL_DELAY_MS)
    expect(shown(view).winners.map((w) => w.userId)).toEqual(['u0'])
    vi.advanceTimersByTime(1999)
    expect(shown(view).winners).toHaveLength(1)
    vi.advanceTimersByTime(1)
    expect(shown(view).winners.map((w) => w.userId)).toEqual(['u0', 'u1'])
    vi.advanceTimersByTime(2000)
    expect(shown(view).winners.map((w) => w.userId)).toEqual(['u0', 'u1', 'u2'])
    expect(shown(view).total).toBe(3)

    // 全員を発表したあとは、増えない
    vi.advanceTimersByTime(10000)
    expect(shown(view).winners).toHaveLength(3)
    scope.stop()
  })

  it('発表の間隔は、発表のたびに最新の設定を使う', async () => {
    const { state, interval, view, scope } = setup(null, 2)
    state.value = drawn('d1', 3)
    await nextTick()
    vi.advanceTimersByTime(FIRST_REVEAL_DELAY_MS)
    interval.value = 5
    vi.advanceTimersByTime(2000) // 次の予約は、最初の発表のときの間隔 (2 秒) で入っている
    expect(shown(view).winners).toHaveLength(2)
    vi.advanceTimersByTime(4999)
    expect(shown(view).winners).toHaveLength(2)
    vi.advanceTimersByTime(1)
    expect(shown(view).winners).toHaveLength(3)
    scope.stop()
  })

  it('同じ drawId の状態が届き直しても、発表をやり直さない', async () => {
    const { state, view, scope } = setup(null, 1)
    state.value = drawn('d1', 3)
    await nextTick()
    vi.advanceTimersByTime(FIRST_REVEAL_DELAY_MS + 1000)
    expect(shown(view).winners).toHaveLength(2)

    state.value = drawn('d1', 3)
    await nextTick()
    expect(shown(view).winners).toHaveLength(2)
    scope.stop()
  })

  it('新しい drawId を見つけたら、最初からやり直し、drawKey が増える', async () => {
    const { state, view, scope } = setup(null, 1)
    state.value = drawn('d1', 2)
    await nextTick()
    vi.advanceTimersByTime(FIRST_REVEAL_DELAY_MS + 1000)
    const firstKey = shown(view).drawKey
    expect(shown(view).winners).toHaveLength(2)

    state.value = drawn('d2', 2)
    await nextTick()
    expect(shown(view).winners).toHaveLength(0)
    expect(shown(view).drawKey).toBeGreaterThan(firstKey)
    scope.stop()
  })

  it('募集中に戻ると、発表を止める。同じ drawId に戻っても、新しい確定として最初から流す', async () => {
    const { state, view, scope } = setup(null, 1)
    state.value = drawn('d1', 3)
    await nextTick()
    vi.advanceTimersByTime(FIRST_REVEAL_DELAY_MS)
    state.value = recruiting()
    await nextTick()
    vi.advanceTimersByTime(10000)
    expect(view.value.kind).toBe('recruiting')

    state.value = drawn('d1', 3)
    await nextTick()
    expect(shown(view).winners).toHaveLength(0)
    scope.stop()
  })

  it('valentineCoupling は、2 人そろうまで waiting のまま (途中で「人数不足」を出さない)', async () => {
    const { state, view, scope } = setup(null, 1)
    state.value = drawn('d1', 2, 'valentineCoupling')
    await nextTick()
    expect(shown(view).waiting).toBe(true)
    vi.advanceTimersByTime(FIRST_REVEAL_DELAY_MS)
    expect(shown(view).winners).toHaveLength(1)
    expect(shown(view).waiting).toBe(true)
    vi.advanceTimersByTime(1000)
    expect(shown(view).winners).toHaveLength(2)
    expect(shown(view).waiting).toBe(false)
    scope.stop()
  })

  it('topStars は、最初の一人が出たら waiting を外す', async () => {
    const { state, view, scope } = setup(null, 1)
    state.value = drawn('d1', 3, 'topStars')
    await nextTick()
    expect(shown(view).waiting).toBe(true)
    vi.advanceTimersByTime(FIRST_REVEAL_DELAY_MS)
    expect(shown(view).waiting).toBe(false)
    scope.stop()
  })

  it('当選者が 0 人のときは、waiting にせず、すぐ「当選者なし」を出せる', async () => {
    const { state, view, scope } = setup(null, 1)
    state.value = drawn('d1', 0)
    await nextTick()
    expect(shown(view)).toMatchObject({ total: 0, waiting: false })
    scope.stop()
  })

  it('当選者が、コンポーネントの求める人数より少なくても、発表待ちのままにならない', async () => {
    const { state, view, scope } = setup(null, 1)
    state.value = drawn('d1', 1, 'valentineCoupling')
    await nextTick()
    vi.advanceTimersByTime(FIRST_REVEAL_DELAY_MS)
    expect(shown(view).waiting).toBe(false)
    scope.stop()
  })

  it('scope を止めたら、タイマーも止まる', async () => {
    const { state, view, scope } = setup(null, 1)
    state.value = drawn('d1', 3)
    await nextTick()
    scope.stop()
    vi.advanceTimersByTime(10000)
    expect(shown(view).winners).toHaveLength(0)
  })
})
