// products/src/types/api/liveState/LiveStateActions.ts
// 共有ステート API のアクション名 (クライアント src/manager/services/liveStateApi.ts とサーバー registerPrivateRoutes.ts が共有する)
// Engine の API_ACTION には置かない (Engine は共有ステートを知らない)

export const LIVE_STATE_ACTION = {
  // GET
  loadLiveState: { method: 'GET', action: 'load-live-state' },

  // POST
  saveLiveState: { method: 'POST', action: 'save-live-state' },
} as const

/** 全共有ステートアクション名 ('load-live-state' | 'save-live-state') */
export type LiveStateActionName = (typeof LIVE_STATE_ACTION)[keyof typeof LIVE_STATE_ACTION]['action']
