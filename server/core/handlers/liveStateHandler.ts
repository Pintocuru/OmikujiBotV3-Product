// products/server/core/handlers/liveStateHandler.ts
// 共有ステート: LiveConsole (書く側) と OBS 側の UI (読む側) の間の、汎用の「伝言板」。
// - キーごとに JSON の値を 1 つ預かり、最新の値で上書きする。値の中身は解釈しない (機能固有の型・コードを置かない)
// - 保存はしない (サーバーを再起動したら空に戻る)
// - expectedRev 指定時は楽観的ロック。不一致なら 409 と現在の値を返す
import { ApiResult } from '@server/types'
import { ok, badRequest } from '@server/core/utils/result'
import { parseWith } from '@server/core/utils/schema'
import { parseSince } from '@server/core/utils/validation'
import {
  LIVE_STATE_MAX_KEYS,
  LIVE_STATE_MAX_VALUE_BYTES,
  LiveStateKeySchema,
  SaveLiveStateRequestSchema,
  type LoadLiveStateResponseType,
  type SaveLiveStateConflictType,
  type SaveLiveStateResponseType,
} from '@product/types/api'

type Entry = { rev: number; updatedAt: number; value: unknown }

// キーは LiveStateKeySchema で制限済みだが、プロトタイプ汚染を避けるため Map で持つ
const store = new Map<string, Entry>()

/**
 * 値を預かる (同じキーは上書き)
 * rev は時刻ベースで、同じミリ秒でも前回より必ず進める (サーバーを再起動しても戻らず、読む側の sinceRev とずれない)
 * expectedRev がある場合、現在の rev (未保存は 0) と一致しなければ保存せず 409 を返す
 */
export async function saveLiveState(body: unknown): Promise<ApiResult> {
  const parsed = parseWith(SaveLiveStateRequestSchema, body)
  if (!parsed.ok) return badRequest(parsed.error)
  const { key, value, expectedRev } = parsed.data

  // JSON にできない値 (循環参照・BigInt など) は受け付けない
  let json: string | undefined
  try {
    json = JSON.stringify(value)
  } catch {
    return badRequest('value must be JSON serializable')
  }
  if (json === undefined) return badRequest('value must be JSON serializable')
  if (Buffer.byteLength(json, 'utf8') > LIVE_STATE_MAX_VALUE_BYTES) {
    return badRequest(`value must be ${LIVE_STATE_MAX_VALUE_BYTES} bytes or less`)
  }

  const previous = store.get(key)
  const currentRev = previous?.rev ?? 0

  if (expectedRev !== undefined && expectedRev !== currentRev) {
    const conflict: SaveLiveStateConflictType = {
      key,
      rev: currentRev,
      value: previous ? previous.value : null,
    }
    return { code: 409, error: 'conflict: expectedRev does not match current rev', data: conflict }
  }

  if (!previous && store.size >= LIVE_STATE_MAX_KEYS) {
    return badRequest(`too many keys (max ${LIVE_STATE_MAX_KEYS})`)
  }

  const now = Date.now()
  const rev = Math.max(now, currentRev + 1)
  // 呼び出し元の参照を持ち続けないよう、JSON を通した複製を預かる
  store.set(key, { rev, updatedAt: now, value: JSON.parse(json) })

  const response: SaveLiveStateResponseType = { key, rev, updatedAt: now }
  return ok(response)
}

/**
 * 値を返す
 * - sinceRev が現在の rev と同じなら changed: false (value は返さない)
 * - 未保存のキーは rev: 0、value: null (404 にしない。読む側は、まだ書かれていないだけとして扱える)
 * - sinceRev は 0 以上の整数で、そうでなければ 400
 */
export async function loadLiveState(key?: string, sinceRev?: string): Promise<ApiResult> {
  const parsedKey = LiveStateKeySchema.safeParse(key)
  if (!parsedKey.success) return badRequest('Invalid key')

  const parsedSince = parseSince(sinceRev)
  if (!parsedSince.ok) return badRequest('sinceRev must be a non-negative integer')

  const entry = store.get(parsedKey.data)
  const rev = entry?.rev ?? 0

  if (parsedSince.value !== undefined && parsedSince.value === rev) {
    const unchanged: LoadLiveStateResponseType = { key: parsedKey.data, changed: false, rev }
    return ok(unchanged)
  }

  const response: LoadLiveStateResponseType = {
    key: parsedKey.data,
    changed: true,
    rev,
    value: entry ? entry.value : null,
  }
  return ok(response)
}
