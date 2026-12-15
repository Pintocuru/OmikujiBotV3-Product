// products/src/games/scripts/game/BomberSpin/execute.ts
import { ScenarioStepMessageSchema, ScenarioStepType } from '@/types/OmikujiData'
import { OmikenCommentType } from '@/types/OmikenComment'
import { ScriptClass, ScriptResult, GameRunContext } from '@/games/types'
import { DEFAULT_GAME_LOCALE } from '@/types/OmikujiData/common/SettingsSchema'

import { GameParams, GameParamsSchema } from './params'
import { playGame } from './game'
import { msg } from './messages'
import { buildBotMessageRanking, prepareUserInfo } from '@/games/shared/rankingMessage'
import { parseQueryString } from '@/games/shared/parseQueryString'
import { buildVariableStep } from '@/games/shared/variableStep'
import { OUTPUT_PAYOUT } from './meta'

export class ExecuteScript implements ScriptClass {
  /**
   * ゲームを実行する
   */
  run(
    queryString: string,
    characterKey: string,
    omiken?: OmikenCommentType,
    ctx?: GameRunContext
  ): ScriptResult {
    const locale = ctx?.locale ?? DEFAULT_GAME_LOCALE
    const { symbol, spin } = this.parseParams(queryString)
    const user = prepareUserInfo(omiken, msg(locale, 'botName'))
    const gameResult = playGame(user.userName, symbol, spin, locale)

    // omiken(コメント)がある場合のみランキング用メッセージを付与
    const rankingMessages = omiken
      ? [
          buildBotMessageRanking({
            user,
            score: gameResult.payout,
            symbol: gameResult.symbol,
            gameKey: 'BomberSpin',
          }),
        ]
      : []

    return {
      steps: [
        buildVariableStep([{ variable: OUTPUT_PAYOUT, value: gameResult.payout }], omiken?.userId),
        ...this.buildSteps(gameResult, characterKey),
      ],
      rankingMessages,
    }
  }

  /**
   * サンプルラン
   */
  sampleRun(queryString: string, ctx?: GameRunContext): string {
    const locale = ctx?.locale ?? DEFAULT_GAME_LOCALE
    const { symbol, spin } = this.parseParams(queryString)
    const gameResult = playGame(msg(locale, 'sampleUser'), symbol, spin, locale)
    return gameResult.message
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
  private buildSteps(gameResult: ReturnType<typeof playGame>, characterKey: string): ScenarioStepType[] {
    const messageAction = ScenarioStepMessageSchema.parse({
      delaySeconds: 3.5,
      characterKey,
      message: gameResult.message,
      sound: 'decision',
    })

    return [
      // TODO:WordPartyに頼らない演出にする
      { kind: 'wordParty', delaySeconds: 1, repeat: 1, wordPartyId: 'BomberSpinBack' },
      { kind: 'wordParty', delaySeconds: 1.1, repeat: 1, wordPartyId: gameResult.party },
      { kind: 'wordParty', delaySeconds: 2.8, repeat: 1, wordPartyId: 'CommonBombFire' },
      messageAction,
    ]
  }
}

export default new ExecuteScript()
