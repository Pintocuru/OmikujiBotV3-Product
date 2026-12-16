// products/src/games/scripts/game/GoogolClover/execute.ts
import { OmikenCommentType } from '@/types/OmikenComment'
import { ScriptClass, ScriptResult, GameRunContext } from '@/games/types'
import { resolveLocale } from '@/games/shared/gameLocale'
import { prepareUserInfo } from '@/games/shared/userInfo'
import { buildVariableStep } from '@/games/shared/variableStep'

import { OUTPUT_MESSAGE, OUTPUT_RANKING_SCORE, OUTPUT_SCORE, OUTPUT_SCORE_TEXT, OUTPUT_SYMBOL } from './meta'
import { calculateScoreValue, formatScoreText } from './logic/format'
import { playTurn } from './logic/game'
import { INITIAL_STATE, type TurnResult, type UserState } from './logic/types'
import { buildMessage } from './message'
import { msg } from './messages'
import { buildSteps } from './steps'

export class ExecuteScript implements ScriptClass {
  // 成功を続けている間だけ残る、ユーザーごとの状態
  private readonly userStates = new Map<string, UserState>()

  /**
   * ゲームを実行する
   */
  run(queryString: string, _characterKey: string, omiken?: OmikenCommentType, ctx?: GameRunContext): ScriptResult {
    const locale = resolveLocale(ctx)
    const user = prepareUserInfo(omiken, msg(locale, 'botName'))

    const turn = playTurn(this.userStates.get(user.userId) ?? INITIAL_STATE)

    // 状態の更新(失敗したら消える)
    if (turn.kind === 'failure') this.userStates.delete(user.userId)
    else this.userStates.set(user.userId, turn.state)

    const result = this.buildResult(turn)

    return {
      steps: [
        buildVariableStep(
          [
            { variable: OUTPUT_SCORE, value: result.score },
            { variable: OUTPUT_SYMBOL, value: result.symbol },
            { variable: OUTPUT_SCORE_TEXT, value: result.scoreText },
            { variable: OUTPUT_RANKING_SCORE, value: String(result.score) },
            { variable: OUTPUT_MESSAGE, value: buildMessage(locale, user.userName, turn) },
          ],
          omiken?.userId
        ),
        ...buildSteps({ isSuccess: turn.kind === 'success' }),
      ],
    }
  }

  /**
   * サンプルラン(状態は保存しない)
   */
  sampleRun(_queryString: string, ctx?: GameRunContext): string {
    const locale = resolveLocale(ctx)
    return buildMessage(locale, msg(locale, 'sampleUser'), playTurn(INITIAL_STATE))
  }

  /**
   * 出力変数の値。symbol には回数を言語によらない形(#3)で渡す
   */
  private buildResult(turn: TurnResult): { score: number; symbol: string; scoreText: string } {
    if (turn.kind === 'failure') {
      return { score: 0, symbol: `#${turn.successCount}`, scoreText: '0' }
    }

    const { funds, exp, successCount } = turn.state
    return {
      score: calculateScoreValue(funds, exp) * 1000000,
      symbol: `#${successCount}`,
      scoreText: formatScoreText(funds, exp),
    }
  }
}

export default new ExecuteScript()
