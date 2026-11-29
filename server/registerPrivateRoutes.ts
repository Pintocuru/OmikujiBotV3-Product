// products/server/registerPrivateRoutes.ts
import { registerApiRoutes } from '@server/core/router'
import { BINGO_ACTION } from '@product/types/api'
import * as bingoHandler from './core/handlers/bingoHandler'
import * as bingoPatternHandler from './core/handlers/bingoPatternHandler'

export const registerPrivateServerRoutes = (): void => {
  registerApiRoutes({
    GET: {
      // LiveConsole ⇔ OBS の同期
      [BINGO_ACTION.loadBingoCommands.action]: (params) => bingoHandler.loadBingoCommands(params.since),
      [BINGO_ACTION.loadBingoSnapshot.action]: () => bingoHandler.loadBingoSnapshot(),
      // 保存パターン
      [BINGO_ACTION.listBingoPatterns.action]: () => bingoPatternHandler.listBingoPatterns(),
      [BINGO_ACTION.loadBingoPattern.action]: (params) => bingoPatternHandler.loadBingoPattern(params.id),
    },
    POST: {
      [BINGO_ACTION.sendBingoCommand.action]: (_params, body) => bingoHandler.sendBingoCommand(body),
      [BINGO_ACTION.saveBingoSnapshot.action]: (_params, body) => bingoHandler.saveBingoSnapshot(body),
      [BINGO_ACTION.saveBingoPattern.action]: (_params, body) => bingoPatternHandler.saveBingoPattern(body),
      [BINGO_ACTION.deleteBingoPattern.action]: (params, body) =>
        bingoPatternHandler.deleteBingoPattern(params.id || body.id),
    },
  })
}
