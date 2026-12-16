// products/src/games/scripts/game/BomberSpin/execute.ts
import { ScenarioStepType } from '@/types/OmikujiData'
import { OmikenCommentType } from '@/types/OmikenComment'
import { ScriptClass, ScriptResult, GameRunContext } from '@/games/types'
import { resolveLocale } from '@/games/shared/gameLocale'

import { GameParams, GameParamsSchema } from './params'
import { playGame, type GameResult } from './logic/game'
import { buildMessage } from './message'
import { msg } from './messages'
import { prepareUserInfo } from '@/games/shared/userInfo'
import { parseQueryString } from '@/games/shared/parseQueryString'
import { buildVariableStep } from '@/games/shared/variableStep'
import { OUTPUT_MESSAGE, OUTPUT_PAYOUT, OUTPUT_SYMBOL } from './meta'

export class ExecuteScript implements ScriptClass {
  /**
   * ゲームを実行する
   */
  run(queryString: string, _characterKey: string, omiken?: OmikenCommentType, ctx?: GameRunContext): ScriptResult {
    const locale = resolveLocale(ctx)
    const { symbol, spin } = this.parseParams(queryString)
    const user = prepareUserInfo(omiken, msg(locale, 'botName'))
    const gameResult = playGame(symbol, spin)

    return {
      steps: [
        buildVariableStep(
          [
            { variable: OUTPUT_PAYOUT, value: gameResult.total },
            { variable: OUTPUT_SYMBOL, value: gameResult.symbol.icon }, // 言語によらない絵柄
            { variable: OUTPUT_MESSAGE, value: buildMessage(locale, user.userName, gameResult) },
          ],
          omiken?.userId
        ),
        ...this.buildSteps(gameResult),
      ],
    }
  }

  /**
   * サンプルラン
   */
  sampleRun(queryString: string, ctx?: GameRunContext): string {
    const locale = resolveLocale(ctx)
    const { symbol, spin } = this.parseParams(queryString)
    return buildMessage(locale, msg(locale, 'sampleUser'), playGame(symbol, spin))
  }

  /**
   * パラメータをパース
   */
  private parseParams(queryString: string): GameParams {
    const paramsObject = parseQueryString(queryString)
    return GameParamsSchema.parse({
      symbol: paramsObject.symbol ?? '',
      spin: Number(paramsObject.spin),
    })
  }

  /**
   * ステップ の構築
   */
  private buildSteps(gameResult: GameResult): ScenarioStepType[] {
    return [
      // TODO:WordPartyに頼らない演出にする
      { kind: 'wordParty', delaySeconds: 1, repeat: 1, wordPartyId: 'BomberSpinBack' },
      { kind: 'wordParty', delaySeconds: 1.1, repeat: 1, wordPartyId: gameResult.symbol.party },
      { kind: 'wordParty', delaySeconds: 2.8, repeat: 1, wordPartyId: 'CommonBombFire' },
    ]
  }
}

export default new ExecuteScript()
