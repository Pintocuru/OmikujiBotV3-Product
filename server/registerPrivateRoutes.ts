// products/server/registerPrivateRoutes.ts
import { registerApiRoutes } from '@server/core/router'
import { registerCommentFilter } from '@server/core/commentFilters'
import { BINGO_ACTION, LIVE_STATE_ACTION } from '@product/types/api'
import * as bingoHandler from './core/handlers/bingoHandler'
import * as bingoPatternHandler from './core/handlers/bingoPatternHandler'
import * as liveStateHandler from './core/handlers/liveStateHandler'
import { contestRankCommentFilter } from './core/commentFilters/contestRankCommentFilter'

/** Product のコメントフィルター登録 (本体 plugin.ts が一度だけ呼ぶ) */
export const registerPrivateCommentFilters = (): void => {
  registerCommentFilter(contestRankCommentFilter)
}

export const registerPrivateServerRoutes = (): void => {
  registerApiRoutes({
    GET: {
      // LiveConsole ⇔ OBS の同期
      [BINGO_ACTION.loadBingoCommands.action]: (params) => bingoHandler.loadBingoCommands(params.since),
      [BINGO_ACTION.loadBingoSnapshot.action]: () => bingoHandler.loadBingoSnapshot(),
      // 保存パターン
      [BINGO_ACTION.listBingoPatterns.action]: () => bingoPatternHandler.listBingoPatterns(),
      [BINGO_ACTION.loadBingoPattern.action]: (params) => bingoPatternHandler.loadBingoPattern(params.id),
      // 共有ステート (LiveConsole → OBS 側の UI へ、汎用の JSON を渡す)
      [LIVE_STATE_ACTION.loadLiveState.action]: (params) => liveStateHandler.loadLiveState(params.key, params.sinceRev),
    },
    POST: {
      [BINGO_ACTION.sendBingoCommand.action]: (_params, body) => bingoHandler.sendBingoCommand(body),
      [BINGO_ACTION.saveBingoSnapshot.action]: (_params, body) => bingoHandler.saveBingoSnapshot(body),
      [BINGO_ACTION.saveBingoPattern.action]: (_params, body) => bingoPatternHandler.saveBingoPattern(body),
      [BINGO_ACTION.deleteBingoPattern.action]: (params, body) =>
        bingoPatternHandler.deleteBingoPattern(params.id || body.id),
      [LIVE_STATE_ACTION.saveLiveState.action]: (_params, body) => liveStateHandler.saveLiveState(body),
    },
  })
}
