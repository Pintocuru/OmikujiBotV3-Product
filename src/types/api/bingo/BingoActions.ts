// products/src/types/api/bingo/BingoActions.ts
// ライバービンゴの API アクション名 (クライアント src/manager/services/bingoApi.ts とサーバー registerPrivateRoutes.ts が共有する)
// Engine の API_ACTION には置かない (Engine はライバービンゴを知らない)

export const BINGO_ACTION = {
  // GET
  loadBingoCommands: { method: 'GET', action: 'load-bingo-commands' },
  loadBingoSnapshot: { method: 'GET', action: 'load-bingo-snapshot' },
  listBingoPatterns: { method: 'GET', action: 'list-bingo-patterns' },
  loadBingoPattern: { method: 'GET', action: 'load-bingo-pattern' },

  // POST
  sendBingoCommand: { method: 'POST', action: 'send-bingo-command' },
  saveBingoSnapshot: { method: 'POST', action: 'save-bingo-snapshot' },
  saveBingoPattern: { method: 'POST', action: 'save-bingo-pattern' },
  deleteBingoPattern: { method: 'POST', action: 'delete-bingo-pattern' },
} as const

/** 全ビンゴアクション名 ('load-bingo-commands' | ...) */
export type BingoActionName = (typeof BINGO_ACTION)[keyof typeof BINGO_ACTION]['action']
