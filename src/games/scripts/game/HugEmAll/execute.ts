// products/src/games/scripts/game/HugEmAll/execute.ts
import { OmikenCommentType } from '@/types/OmikenComment'
import { ScriptClass, ScriptResult, GameRunContext } from '@/games/types'
import { resolveLocale } from '@/games/shared/gameLocale'

import { GameParams, GameParamsSchema } from './params'
import { playGame } from './logic/game'
import { buildMessage } from './message'
import { msg } from './messages'
import { prepareUserInfo } from '@/games/shared/userInfo'
import { parseQueryString } from '@/games/shared/parseQueryString'
import { buildVariableStep } from '@/games/shared/variableStep'
import { OUTPUT_MESSAGE, OUTPUT_PAYOUT } from './meta'

export class ExecuteScript implements ScriptClass {
  run(queryString: string, _characterKey: string, omiken?: OmikenCommentType, ctx?: GameRunContext): ScriptResult {
    const locale = resolveLocale(ctx)
    const params = this.parseParams(queryString)
    const user = prepareUserInfo(omiken, msg(locale, 'botName'))

    // ゲームの実行
    const result = playGame(params.mode)

    return {
      steps: [
        buildVariableStep(
          [
            { variable: OUTPUT_PAYOUT, value: result.payout },
            { variable: OUTPUT_MESSAGE, value: buildMessage(locale, user.userName, result) },
          ],
          omiken?.userId
        ),
        // TODO:演出の作成
      ],
    }
  }

  sampleRun(queryString: string, ctx?: GameRunContext): string {
    const locale = resolveLocale(ctx)
    const { mode } = this.parseParams(queryString)
    return buildMessage(locale, msg(locale, 'sampleUser'), playGame(mode))
  }

  private parseParams(queryString: string): GameParams {
    return GameParamsSchema.parse(parseQueryString(queryString))
  }
}

export default new ExecuteScript()
