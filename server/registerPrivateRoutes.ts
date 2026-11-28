// products/server/registerPrivateRoutes.ts
import { API_ACTION } from '@server/api/actions'
import { registerApiRoutes } from '@server/core/router'
import * as bingoPatternHandler from './core/handlers/bingoPatternHandler'

export const registerPrivateServerRoutes = (): void => {
  registerApiRoutes({
    GET: {
      [API_ACTION.listBingoPatterns.action]: () => bingoPatternHandler.listBingoPatterns(),
      [API_ACTION.loadBingoPattern.action]: (params) => bingoPatternHandler.loadBingoPattern(params.id),
    },
    POST: {
      [API_ACTION.saveBingoPattern.action]: (_params, body) => bingoPatternHandler.saveBingoPattern(body),
      [API_ACTION.deleteBingoPattern.action]: (params, body) =>
        bingoPatternHandler.deleteBingoPattern(params.id || body.id),
    },
  })
}
