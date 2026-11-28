// products/src/games/scripts/tool/FortuneRanking/execute.ts
import { ScenarioStepMessageSchema, ScenarioStepVariableSchema } from '@/types/OmikujiData'
import { OmikenCommentType } from '@/types/OmikenComment'
import { ScriptClass, ScriptResult } from '@/games/types'

import { resolveFortuneConfig } from './params'
import { parseQueryString } from '@/games/shared/parseQueryString'

export class ExecuteScript implements ScriptClass {
  /**
   * ゲームを実行する
   */
  run(queryString: string, characterKey: string, _omiken?: OmikenCommentType): ScriptResult {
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

    const messageAction = ScenarioStepMessageSchema.parse({
      delaySeconds: 0,
      characterKey,
      message: '占いランキングを作成したよ',
      sound: 'decision',
    })

    return {
      steps: [variableAction, messageAction],
      rankingMessages: [],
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
