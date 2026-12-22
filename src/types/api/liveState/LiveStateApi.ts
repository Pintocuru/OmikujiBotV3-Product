// products/src/types/api/liveState/LiveStateApi.ts
import { z } from 'zod'

/**
 * 共有ステート API: LiveConsole (書く側) から OBS 側の UI (読む側) へ、JSON を渡すための汎用の「伝言板」
 *
 * - サーバーは、キーごとに JSON の値を 1 つだけ預かる (最新の値で上書き)。値の中身は解釈しない
 * - 値の型と検証は、使う側 (書く側と読む側) が持つ。サーバーには、機能固有のコードも型も置かない
 * - 保存はしない (サーバーを再起動したら空に戻る)
 * - 書き込みは LiveConsole だけ。OBS 側は読むだけ (docs: development/conventions/obs-server-access.md)
 * - 任意の expectedRev で楽観的ロックできる。不一致時は 409 と現在の値を返す
 */

/** 預けるキー。英数字・アンダースコア・ハイフンのみ (プロトタイプ汚染や、パスとしての誤用を避ける) */
export const LIVE_STATE_KEY_PATTERN = /^[A-Za-z0-9_-]{1,64}$/
export const LiveStateKeySchema = z.string().regex(LIVE_STATE_KEY_PATTERN, 'key must match [A-Za-z0-9_-]{1,64}')

/** 値 1 つ (JSON にしたとき) の最大バイト数 */
export const LIVE_STATE_MAX_VALUE_BYTES = 64 * 1024
/** サーバーが預かるキーの最大数 */
export const LIVE_STATE_MAX_KEYS = 32

/**
 * 値の規約 (使う側が守る。サーバーは見ない)
 * - オブジェクトで、整数の v (バージョン) を持つ
 * - 読む側は、知らない v や、検証に失敗した値を、静かに無視する
 */
export const LiveStateVersionedSchema = z.object({ v: z.number().int().min(1) }).loose()
export type LiveStateVersionedType = z.infer<typeof LiveStateVersionedSchema>

/** save-live-state: リクエスト (value は JSON にできるもの。サイズはサーバーが検証する) */
export const SaveLiveStateRequestSchema = z.object({
  key: LiveStateKeySchema,
  value: z.unknown().refine((value) => value !== undefined, 'value is required'),
  /**
   * 楽観的ロック用。指定時、サーバー上の rev と一致しなければ保存せず 409 を返す。
   * 未指定なら従来どおり無条件上書き。
   * 未保存キーは rev 0 として扱う (expectedRev: 0 で新規作成を明示できる)。
   */
  expectedRev: z.number().int().min(0).optional(),
})
export type SaveLiveStateRequestType = z.infer<typeof SaveLiveStateRequestSchema>

/**
 * save-live-state: レスポンス
 * rev はキーごとに必ず進む整数 (時刻ベース。サーバーを再起動しても、読む側の sinceRev と食い違わない)
 */
export const SaveLiveStateResponseSchema = z.object({
  key: z.string(),
  rev: z.number().int().min(1),
  updatedAt: z.number().int(),
})
export type SaveLiveStateResponseType = z.infer<typeof SaveLiveStateResponseSchema>

/**
 * save-live-state: 競合時 (expectedRev 不一致) のレスポンス body
 * HTTP 相当 code は 409。現在の rev と value を返し、呼び出し側が再取得なしで追従できる。
 */
export const SaveLiveStateConflictSchema = z.object({
  key: z.string(),
  rev: z.number().int().min(0),
  value: z.unknown().nullable(),
})
export type SaveLiveStateConflictType = z.infer<typeof SaveLiveStateConflictSchema>

/**
 * load-live-state: レスポンス
 * - sinceRev が現在の rev と同じなら changed: false (value は付かない)
 * - それ以外は changed: true。未保存のキーは rev: 0、value: null (エラーにしない)
 */
export const LoadLiveStateResponseSchema = z.object({
  key: z.string(),
  changed: z.boolean(),
  rev: z.number().int().min(0),
  value: z.unknown().optional(),
})
export type LoadLiveStateResponseType = z.infer<typeof LoadLiveStateResponseSchema>
