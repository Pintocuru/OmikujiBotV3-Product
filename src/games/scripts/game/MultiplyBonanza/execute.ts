// products/src/games/scripts/game/MultiplyBonanza/execute.ts
import { ScenarioStepMessageSchema, ScenarioStepType } from '@/types/OmikujiData'
import { OmikenCommentType } from '@/types/OmikenComment'
import { ScriptClass, ScriptResult, GameRunContext } from '@/games/types'
import { DEFAULT_GAME_LOCALE } from '@/types/OmikujiData/common/SettingsSchema'

import { GameParams, GameParamsSchema } from './params'
import { GameEngine } from './game'
import { msg } from './messages'
import { buildBotMessageRanking, prepareUserInfo } from '@/games/shared/rankingMessage'
import { parseQueryString } from '@/games/shared/parseQueryString'
import { buildVariableStep } from '@/games/shared/variableStep'
import { OUTPUT_PAYOUT } from './meta'
import { WordPartySelector } from './wordPartySelector'

export class ExecuteScript implements ScriptClass {
  run(
    queryString: string,
    characterKey: string,
    omiken?: OmikenCommentType,
    ctx?: GameRunContext
  ): ScriptResult {
    const locale = ctx?.locale ?? DEFAULT_GAME_LOCALE
    const params = this.parseParams(queryString)
    const user = prepareUserInfo(omiken, msg(locale, 'botName'))

    // ゲームの実行
    const gameResult = this.executeGame(user.userName, params.mode, locale)

    // ゲーム結果に基づいてWordPartyを生成
    const wordPartySteps = this.selectWordParties(gameResult.result)

    // omiken(コメント)がある場合のみランキング用メッセージを付与
    const rankingMessages = omiken
      ? [
          buildBotMessageRanking({
            user,
            score: gameResult.result.payout,
            symbol: gameResult.result.symbol,
            gameKey: 'MultiplyBonanza',
          }),
        ]
      : []

    return {
      steps: [
        buildVariableStep([{ variable: OUTPUT_PAYOUT, value: gameResult.result.payout }], omiken?.userId),
        ...this.buildSteps(gameResult, wordPartySteps, characterKey),
      ],
      rankingMessages,
    }
  }

  sampleRun(queryString: string, ctx?: GameRunContext): string {
    const locale = ctx?.locale ?? DEFAULT_GAME_LOCALE
    const { mode } = this.parseParams(queryString)
    return this.executeGame(msg(locale, 'sampleUser'), mode, locale).message
  }

  private parseParams(queryString: string): GameParams {
    const paramsObject = parseQueryString(queryString)
    return GameParamsSchema.parse(paramsObject)
  }

  /**
   * ゲームの実行
   */
  private executeGame(userName: string, mode: GameParams['mode'], locale = DEFAULT_GAME_LOCALE) {
    const engine = new GameEngine()
    const result = engine.playGame(mode)
    const message = engine.createMessage(userName, result, locale)

    return {
      result,
      message,
    }
  }

  /**
   * WordPartyの選択
   */
  private selectWordParties(gameResult: ReturnType<GameEngine['playGame']>): ScenarioStepType[] {
    const selector = new WordPartySelector()
    return selector.selectWordParties(gameResult)
  }

  /**
   * ステップ の構築
   */
  private buildSteps(
    gameResult: {
      result: ReturnType<GameEngine['playGame']>
      message: string
    },
    wordPartySteps: ScenarioStepType[],
    characterKey: string
  ): ScenarioStepType[] {
    const messageAction = ScenarioStepMessageSchema.parse({
      delaySeconds: 3.5,
      characterKey,
      message: gameResult.message,
      sound: 'decision',
    })

    return [
      { kind: 'wordParty', delaySeconds: 1, repeat: 1, wordPartyId: gameResult.result.party },
      { kind: 'wordParty', delaySeconds: 3.2, repeat: 1, wordPartyId: 'MultiplyBonanzaCracker1' },
      ...wordPartySteps,
      messageAction,
    ]
  }
}

export default new ExecuteScript()
