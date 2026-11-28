// products/src/games/scripts/game/GoogolClover/execute.ts
import { OmikenCommentType } from '@/types/OmikenComment'
import { ScriptClass, ScriptResult } from '@/games/types'

import { GameParams, GameParamsSchema } from './params'
import { prepareUserInfo } from '@/games/shared/rankingMessage'
import { parseQueryString } from '@/games/shared/parseQueryString'
import { buildVariableStep } from '@/games/shared/variableStep'
import { OUTPUT_SCORE } from './meta'
import { executeGame } from './sub/game'
import { buildSteps } from './sub/stepBuilder'
import { UserState } from './sub/types'

export class ExecuteScript implements ScriptClass {
  private readonly userStates = new Map<string, UserState>()

  /**
   * ゲームを実行する
   */
  run(queryString: string, characterKey: string, omiken?: OmikenCommentType): ScriptResult {
    const {} = this.parseParams(queryString)
    const user = prepareUserInfo(omiken)

    // ゲームの実行
    const gameResult = executeGame(this.userStates, user)

    // ステップの構築
    const steps = buildSteps({
      bubble: gameResult.bubble,
      score: gameResult.rankingMessage.slots.score,
      characterKey,
    })

    return {
      steps: [
        buildVariableStep([{ variable: OUTPUT_SCORE, value: gameResult.rankingMessage.slots.score }], omiken?.userId),
        ...steps,
      ],
      rankingMessages: [gameResult.rankingMessage],
    }
  }

  /**
   * サンプルラン
   */
  sampleRun(queryString: string): string {
    const {} = this.parseParams(queryString)
    const user = prepareUserInfo()

    const gameResult = executeGame(this.userStates, user)
    return gameResult.bubble
  }

  /**
   * パラメータをパース
   */
  private parseParams(queryString: string): GameParams {
    const paramsObject = parseQueryString(queryString)
    return GameParamsSchema.parse(paramsObject)
  }
}

export default new ExecuteScript()
