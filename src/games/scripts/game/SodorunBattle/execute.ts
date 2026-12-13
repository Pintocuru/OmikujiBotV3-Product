// products/src/games/scripts/game/SodorunBattle/execute.ts
import { ScenarioStepMessageSchema } from '@/types/OmikujiData'
import { OmikenCommentType } from '@/types/OmikenComment'
import { ScriptClass, ScriptResult } from '@/games/types'
import { SodorunBattle } from './game'

const EMPTY_RESULT: ScriptResult = { steps: [], rankingMessages: [] }

export class ExecuteScript implements ScriptClass {
  private readonly battle = new SodorunBattle()

  run(_queryString: string, characterKey: string, omiken?: OmikenCommentType): ScriptResult {
    // コメント起動時は参加登録・勢い加算のみ。戦闘進行は外部タイマー起動に任せる。
    if (omiken) {
      this.battle.join(omiken.userId, omiken.userName)
      return EMPTY_RESULT
    }

    // omiken を伴わない外部タイマー起動で、戦闘を1段階だけ進める。
    const result = this.battle.tick()
    if (!result) return EMPTY_RESULT

    return {
      steps: [
        ScenarioStepMessageSchema.parse({
          delaySeconds: 0,
          characterKey,
          message: result.message,
          sound: 'decision',
        }),
      ],
      rankingMessages: [],
    }
  }

  sampleRun(): string {
    return 'コメントで参加し、外部タイマーの実行ごとに戦闘が1段階進みます。'
  }
}

export default new ExecuteScript()
