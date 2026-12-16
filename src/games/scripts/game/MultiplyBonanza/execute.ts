// products/src/games/scripts/game/MultiplyBonanza/execute.ts
import { ScenarioStepType } from '@/types/OmikujiData'
import { OmikenCommentType } from '@/types/OmikenComment'
import { ScriptClass, ScriptResult, GameRunContext } from '@/games/types'
import { resolveLocale } from '@/games/shared/gameLocale'

import { GameParams, GameParamsSchema } from './params'
import { playGame } from './logic/game'
import type { GameResult } from './logic/types'
import { buildMessage } from './message'
import { msg } from './messages'
import { prepareUserInfo } from '@/games/shared/userInfo'
import { parseQueryString } from '@/games/shared/parseQueryString'
import { buildVariableStep } from '@/games/shared/variableStep'
import { OUTPUT_MESSAGE, OUTPUT_PAYOUT, OUTPUT_SYMBOL } from './meta'
import { WordPartySelector } from './wordPartySelector'

export class ExecuteScript implements ScriptClass {
  run(queryString: string, _characterKey: string, omiken?: OmikenCommentType, ctx?: GameRunContext): ScriptResult {
    const locale = resolveLocale(ctx)
    const params = this.parseParams(queryString)
    const user = prepareUserInfo(omiken, msg(locale, 'botName'))

    // ゲームの実行
    const result = playGame(params.mode)
    const message = buildMessage(locale, user.userName, result)

    return {
      steps: [
        buildVariableStep(
          [
            { variable: OUTPUT_PAYOUT, value: result.payout },
            { variable: OUTPUT_SYMBOL, value: result.icons }, // 言語によらない絵柄
            { variable: OUTPUT_MESSAGE, value: message },
          ],
          omiken?.userId
        ),
        ...this.buildSteps(result),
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

  /**
   * ステップ の構築
   */
  private buildSteps(result: GameResult): ScenarioStepType[] {
    return [
      { kind: 'wordParty', delaySeconds: 1, repeat: 1, wordPartyId: result.party },
      { kind: 'wordParty', delaySeconds: 3.2, repeat: 1, wordPartyId: 'MultiplyBonanzaCracker1' },
      ...new WordPartySelector().selectWordParties(result),
    ]
  }
}

export default new ExecuteScript()
