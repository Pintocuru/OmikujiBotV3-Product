// products/server/core/handlers/liveStateHandler.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LIVE_STATE_MAX_KEYS, LIVE_STATE_MAX_VALUE_BYTES } from '@product/types/api'

// ハンドラーはモジュール内にメモリを持つので、テストごとに読み込み直して空にする
const load = async () => {
  vi.resetModules()
  return await import('./liveStateHandler')
}

type SaveData = { key: string; rev: number; updatedAt: number }
type LoadData = { key: string; changed: boolean; rev: number; value?: unknown }

describe('liveStateHandler', () => {
  let handler: Awaited<ReturnType<typeof load>>

  beforeEach(async () => {
    handler = await load()
  })

  it('保存した値を取得できる', async () => {
    const saved = await handler.saveLiveState({ key: 'sample', value: { v: 1, text: 'こんにちは' } })
    expect(saved.code).toBe(200)

    const loaded = await handler.loadLiveState('sample')
    expect(loaded.code).toBe(200)
    expect(loaded.data as LoadData).toMatchObject({
      key: 'sample',
      changed: true,
      value: { v: 1, text: 'こんにちは' },
    })
  })

  it('未保存のキーは、エラーにせず rev 0 / value null を返す', async () => {
    const loaded = await handler.loadLiveState('nothing')
    expect(loaded.code).toBe(200)
    expect(loaded.data).toEqual({ key: 'nothing', changed: true, rev: 0, value: null })
  })

  it('保存のたびに rev が必ず進む (同じミリ秒でも)', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(1_000_000)
    try {
      const first = (await handler.saveLiveState({ key: 'a', value: 1 })).data as SaveData
      const second = (await handler.saveLiveState({ key: 'a', value: 2 })).data as SaveData
      const third = (await handler.saveLiveState({ key: 'a', value: 3 })).data as SaveData
      expect(second.rev).toBeGreaterThan(first.rev)
      expect(third.rev).toBeGreaterThan(second.rev)
    } finally {
      vi.useRealTimers()
    }
  })

  it('同じキーは最新の値で上書きされ、キーごとに独立している', async () => {
    await handler.saveLiveState({ key: 'a', value: { v: 1, n: 1 } })
    await handler.saveLiveState({ key: 'a', value: { v: 1, n: 2 } })
    await handler.saveLiveState({ key: 'b', value: { v: 1, n: 9 } })

    expect(((await handler.loadLiveState('a')).data as LoadData).value).toEqual({ v: 1, n: 2 })
    expect(((await handler.loadLiveState('b')).data as LoadData).value).toEqual({ v: 1, n: 9 })
  })

  it('sinceRev が現在の rev と同じなら changed: false で、value を返さない', async () => {
    const saved = (await handler.saveLiveState({ key: 'a', value: { v: 1 } })).data as SaveData

    const same = (await handler.loadLiveState('a', String(saved.rev))).data as LoadData
    expect(same).toEqual({ key: 'a', changed: false, rev: saved.rev })
    expect('value' in same).toBe(false)

    const older = (await handler.loadLiveState('a', String(saved.rev - 1))).data as LoadData
    expect(older.changed).toBe(true)
    expect(older.value).toEqual({ v: 1 })
  })

  it('未保存のキーでも、sinceRev が 0 なら changed: false', async () => {
    const loaded = (await handler.loadLiveState('nothing', '0')).data as LoadData
    expect(loaded).toEqual({ key: 'nothing', changed: false, rev: 0 })
  })

  it('sinceRev が 0 以上の整数でなければ 400', async () => {
    for (const bad of ['-1', '1.5', 'abc']) {
      expect((await handler.loadLiveState('a', bad)).code).toBe(400)
    }
  })

  it('不正なキーは 400 (保存も取得も)', async () => {
    for (const key of ['', 'a b', 'a/b', '__proto__.x', 'あ', 'a'.repeat(65)]) {
      expect((await handler.saveLiveState({ key, value: { v: 1 } })).code).toBe(400)
      expect((await handler.loadLiveState(key)).code).toBe(400)
    }
    expect((await handler.loadLiveState(undefined)).code).toBe(400)
  })

  it('constructor などの名前でも、通常のキーとして扱える (Map で持つ)', async () => {
    // 正規表現を通る、Object のプロパティ名でも、プロトタイプを汚染しない
    await handler.saveLiveState({ key: 'constructor', value: { v: 1 } })
    expect(({} as Record<string, unknown>).v).toBeUndefined()
    expect(((await handler.loadLiveState('constructor')).data as LoadData).value).toEqual({ v: 1 })
  })

  it('value が無い・JSON にできない値は 400', async () => {
    expect((await handler.saveLiveState({ key: 'a' })).code).toBe(400)

    const circular: Record<string, unknown> = {}
    circular.self = circular
    expect((await handler.saveLiveState({ key: 'a', value: circular })).code).toBe(400)
    expect((await handler.saveLiveState({ key: 'a', value: 10n })).code).toBe(400)
  })

  it('値のサイズ上限を超えると 400、上限ちょうどなら保存できる', async () => {
    const overhead = JSON.stringify('').length // 引用符の 2 バイト
    const exact = 'a'.repeat(LIVE_STATE_MAX_VALUE_BYTES - overhead)
    expect((await handler.saveLiveState({ key: 'a', value: exact })).code).toBe(200)
    expect((await handler.saveLiveState({ key: 'a', value: exact + 'a' })).code).toBe(400)
  })

  it('キー数の上限を超えると新しいキーは 400、既存のキーの上書きはできる', async () => {
    for (let i = 0; i < LIVE_STATE_MAX_KEYS; i++) {
      expect((await handler.saveLiveState({ key: `key${i}`, value: i })).code).toBe(200)
    }
    expect((await handler.saveLiveState({ key: 'extra', value: 1 })).code).toBe(400)
    expect((await handler.saveLiveState({ key: 'key0', value: 'updated' })).code).toBe(200)
  })

  it('預けた値は呼び出し元の参照と切り離される', async () => {
    const value = { v: 1, list: [1, 2] }
    await handler.saveLiveState({ key: 'a', value })
    value.list.push(3)
    expect(((await handler.loadLiveState('a')).data as LoadData).value).toEqual({ v: 1, list: [1, 2] })
  })
})
