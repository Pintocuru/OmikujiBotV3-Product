// products/src/manager/services/liveStateApi.ts
import { registerActionErrorMessages } from '@/manager/services/apiServiceUtils'
import {
  LIVE_STATE_ACTION,
  type LiveStateActionName,
  LoadLiveStateResponseSchema,
  type LoadLiveStateResponseType,
  SaveLiveStateConflictSchema,
  type SaveLiveStateConflictType,
  SaveLiveStateResponseSchema,
  type SaveLiveStateResponseType,
} from '@product/types/api'
import { BaseApiClient } from '@/manager/services/baseApiClient'

// アクション名から引くエラーメッセージ (追加し忘れは型で検出する)
const LIVE_STATE_ERROR_MESSAGES: Record<LiveStateActionName, string> = {
  'load-live-state': '共有ステートの取得に失敗しました',
  'save-live-state': '共有ステートの保存に失敗しました',
}
registerActionErrorMessages(LIVE_STATE_ERROR_MESSAGES)

/** expectedRev 不一致時に投げる。current にサーバー上の最新状態が入る */
export class LiveStateConflictError extends Error {
  readonly conflict: SaveLiveStateConflictType
  constructor(conflict: SaveLiveStateConflictType) {
    super('共有ステートが他で更新されています')
    this.name = 'LiveStateConflictError'
    this.conflict = conflict
  }
}

/**
 * 共有ステートの API (汎用)
 * - 書く側 (LiveConsole): save。値はキーごとに最新で上書きされる。expectedRev で楽観的ロック可
 * - 読む側 (OBS 側の UI): load を sinceRev 付きでポーリングする
 * 値の型と検証は、使う側が持つ (このクライアントは value を unknown のまま返す)
 */
class LiveStateApiService extends BaseApiClient {
  /**
   * 値を預ける (同じキーは上書き)
   * @param expectedRev 指定時、サーバーの rev と一致しなければ LiveStateConflictError
   */
  async save(key: string, value: unknown, expectedRev?: number): Promise<SaveLiveStateResponseType> {
    const body: { key: string; value: unknown; expectedRev?: number } = { key, value }
    if (expectedRev !== undefined) body.expectedRev = expectedRev

    const response = await this.post(LIVE_STATE_ACTION.saveLiveState.action, body)

    // 409: 楽観的ロック失敗。data に現在の rev/value が入る
    if (response.status === 409 || (response.data as { code?: number } | undefined)?.code === 409) {
      const raw = (response.data as { data?: unknown })?.data ?? response.data
      const conflict = SaveLiveStateConflictSchema.parse(raw)
      throw new LiveStateConflictError(conflict)
    }

    this.validateResponse(response, '共有ステートの保存に失敗しました')
    return SaveLiveStateResponseSchema.parse(response.data)
  }

  /**
   * 値を取得する
   * sinceRev が現在の rev と同じなら changed: false (value は付かない)。未保存のキーは rev: 0、value: null
   */
  async load(key: string, sinceRev?: number): Promise<LoadLiveStateResponseType> {
    const response = await this.get(LIVE_STATE_ACTION.loadLiveState.action, { key, sinceRev })
    this.validateResponse(response, '共有ステートの取得に失敗しました')

    return LoadLiveStateResponseSchema.parse(response.data)
  }
}

export const liveStateApi = new LiveStateApiService()
