// products/src/ui/common/useLiveState.test.ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'
import { z } from 'zod'

const load = vi.fn()
vi.mock('@product/manager/services/liveStateApi', () => ({ liveStateApi: { load } }))

const Schema = z.object({ v: z.literal(1), text: z.string() })

const setup = async () => {
  const { useLiveState } = await import('./useLiveState')
  const scope = effectScope()
  const state = scope.run(() => useLiveState('sample', Schema, { intervalMs: 1000 }))!
  return { scope, state }
}

describe('useLiveState', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    load.mockReset()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('最初は sinceRev なしで読み、検証に通った値を持つ', async () => {
    load.mockResolvedValue({ key: 'sample', changed: true, rev: 10, value: { v: 1, text: 'a' } })
    const { scope, state } = await setup()
    await vi.advanceTimersByTimeAsync(0)
    expect(load).toHaveBeenCalledWith('sample', undefined)
    expect(state.value.value).toEqual({ v: 1, text: 'a' })
    scope.stop()
  })

  it('以降は、受け取った rev を sinceRev に付けて読み、changed: false のときは値を変えない', async () => {
    load.mockResolvedValueOnce({ key: 'sample', changed: true, rev: 10, value: { v: 1, text: 'a' } })
    load.mockResolvedValue({ key: 'sample', changed: false, rev: 10 })
    const { scope, state } = await setup()
    await vi.advanceTimersByTimeAsync(0)
    await vi.advanceTimersByTimeAsync(1000)
    expect(load).toHaveBeenLastCalledWith('sample', 10)
    expect(state.value.value).toEqual({ v: 1, text: 'a' })
    scope.stop()
  })

  it('値が更新されたら、新しい値に変わる', async () => {
    load.mockResolvedValueOnce({ key: 'sample', changed: true, rev: 10, value: { v: 1, text: 'a' } })
    load.mockResolvedValueOnce({ key: 'sample', changed: true, rev: 11, value: { v: 1, text: 'b' } })
    load.mockResolvedValue({ key: 'sample', changed: false, rev: 11 })
    const { scope, state } = await setup()
    await vi.advanceTimersByTimeAsync(0)
    await vi.advanceTimersByTimeAsync(1000)
    expect(state.value.value).toEqual({ v: 1, text: 'b' })
    scope.stop()
  })

  it('未保存 (null)・知らないバージョン・形の違う値は無視し、いまの値を保つ', async () => {
    load.mockResolvedValueOnce({ key: 'sample', changed: true, rev: 10, value: { v: 1, text: 'a' } })
    load.mockResolvedValueOnce({ key: 'sample', changed: true, rev: 11, value: { v: 2, text: 'new' } })
    load.mockResolvedValueOnce({ key: 'sample', changed: true, rev: 12, value: null })
    load.mockResolvedValue({ key: 'sample', changed: true, rev: 13, value: 'broken' })
    const { scope, state } = await setup()
    await vi.advanceTimersByTimeAsync(0)
    await vi.advanceTimersByTimeAsync(3000)
    expect(state.value.value).toEqual({ v: 1, text: 'a' })
    // 無視した値の rev でも、次の確認には進む (同じ値を読み直し続けない)
    expect(load).toHaveBeenLastCalledWith('sample', 12)
    scope.stop()
  })

  it('通信に失敗しても例外にならず、いまの値を保って、次の確認を続ける', async () => {
    load.mockResolvedValueOnce({ key: 'sample', changed: true, rev: 10, value: { v: 1, text: 'a' } })
    load.mockRejectedValueOnce(new Error('offline'))
    load.mockResolvedValue({ key: 'sample', changed: true, rev: 11, value: { v: 1, text: 'c' } })
    const { scope, state } = await setup()
    await vi.advanceTimersByTimeAsync(0)
    await vi.advanceTimersByTimeAsync(1000)
    expect(state.value.value).toEqual({ v: 1, text: 'a' })
    await vi.advanceTimersByTimeAsync(1000)
    expect(state.value.value).toEqual({ v: 1, text: 'c' })
    scope.stop()
  })

  it('scope を止めたら、確認をやめる', async () => {
    load.mockResolvedValue({ key: 'sample', changed: false, rev: 0 })
    const { scope } = await setup()
    await vi.advanceTimersByTimeAsync(0)
    const calls = load.mock.calls.length
    scope.stop()
    await vi.advanceTimersByTimeAsync(5000)
    expect(load.mock.calls.length).toBe(calls)
  })
})
