// products/src/games/scripts/tool/FortuneRanking/execute.ts
import { ScenarioStepVariableSchema } from '@/types/OmikujiData'
import { OmikenCommentType } from '@/types/OmikenComment'
import { ScriptClass, ScriptResult } from '@/games/types'

import { buildVariableStep } from '@/games/shared/variableStep'
import { fortuneRankingMeta } from './meta'
import { resolveFortuneConfig } from './params'
import { parseQueryString } from '@/games/shared/parseQueryString'

export class ExecuteScript implements ScriptClass {
  /**
   * ゲームを実行する
   */
  run(queryString: string, _omiken?: OmikenCommentType): ScriptResult {
    const { projectName, fruitPairs } = this.parseParams(queryString)

    // シャッフルして順位決定
    const shuffled = [...fruitPairs].sort(() => Math.random() - 0.5)

    // fortune_xxx = n を ; で連結生成 (variable ステップで評価する)
    const assignments = shuffled
      .map((fruit, index) => {
        const rank = index + 1
        return `${projectName}_${fruit.key} = ${rank}`
      })
      .join('; ')

    const variableAction = ScenarioStepVariableSchema.parse({
      kind: 'variable',
      delaySeconds: 0,
      message: assignments,
    })

    // 告知文は変数で返す。表示・投稿はシナリオ側の step が決める
    const messageAction = buildVariableStep([
      { variable: fortuneRankingMeta.outputs[0], value: '占いランキングを作成したよ' },
    ])

    return {
      steps: [variableAction, messageAction],
    }
  }

  /**
   * サンプルラン
   */
  sampleRun(queryString: string): string {
    const { projectName, fruitPairs } = this.parseParams(queryString)
    const random = fruitPairs[Math.floor(Math.random() * fruitPairs.length)]

    return `${random.label}は [[${projectName}_${random.key}]] で順位が出るよ`
  }

  /**
   * パラメータをパース
   */
  private parseParams(queryString: string) {
    return resolveFortuneConfig(parseQueryString(queryString))
  }
}

export default new ExecuteScript()
