// products/src/games/scripts/game/GoogolClover/execute.ts
import { OmikenCommentType, UserNameType } from '@/types/OmikenComment'
import { BotMessageRankingType } from '@/types/generator'
import { ScriptClass, ScriptResult, GameRunContext } from '@/games/types'
import { resolveLocale } from '@/games/shared/gameLocale'
import { buildBotMessageRanking, prepareUserInfo } from '@/games/shared/rankingMessage'
import { buildVariableStep } from '@/games/shared/variableStep'

import { OUTPUT_RANKING_SCORE, OUTPUT_SCORE, OUTPUT_SCORE_TEXT, OUTPUT_SYMBOL } from './meta'
import { calculateScoreValue, formatScoreText } from './logic/format'
import { playTurn } from './logic/game'
import { INITIAL_STATE, type TurnResult, type UserState } from './logic/types'
import { buildMessage } from './message'
import { msg } from './messages'
import { buildSteps } from './steps'

const GAME_KEY = 'GoogolClover'

export class ExecuteScript implements ScriptClass {
  // 成功を続けている間だけ残る、ユーザーごとの状態
  private readonly userStates = new Map<string, UserState>()

  /**
   * ゲームを実行する
   */
  run(queryString: string, characterKey: string, omiken?: OmikenCommentType, ctx?: GameRunContext): ScriptResult {
    const locale = resolveLocale(ctx)
    const user = prepareUserInfo(omiken, msg(locale, 'botName'))

    const turn = playTurn(this.userStates.get(user.userId) ?? INITIAL_STATE)

    // 状態の更新(失敗したら消える)
    if (turn.kind === 'failure') this.userStates.delete(user.userId)
    else this.userStates.set(user.userId, turn.state)

    const ranking = this.buildRanking(user, turn)

    return {
      steps: [
        buildVariableStep(
          [
            { variable: OUTPUT_SCORE, value: ranking.slots.score },
            { variable: OUTPUT_SYMBOL, value: ranking.slots.symbol },
            { variable: OUTPUT_SCORE_TEXT, value: ranking.slots.scoreText },
            { variable: OUTPUT_RANKING_SCORE, value: String(ranking.slots.score) },
          ],
          omiken?.userId
        ),
        ...buildSteps({
          bubble: buildMessage(locale, user.userName, turn),
          isSuccess: turn.kind === 'success',
          characterKey,
        }),
      ],
      rankingMessages: [ranking],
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
   * ランキング用メッセージ。絵柄には回数を言語によらない形(#3)で渡す
   */
  private buildRanking(user: UserNameType, turn: TurnResult): BotMessageRankingType {
    if (turn.kind === 'failure') {
      return buildBotMessageRanking({
        user,
        score: 0,
        symbol: `#${turn.successCount}`,
        scoreText: '0',
        gameKey: GAME_KEY,
      })
    }

    const { funds, exp, successCount } = turn.state
    return buildBotMessageRanking({
      user,
      score: calculateScoreValue(funds, exp) * 1000000,
      symbol: `#${successCount}`,
      scoreText: formatScoreText(funds, exp),
      gameKey: GAME_KEY,
    })
  }
}

export default new ExecuteScript()
