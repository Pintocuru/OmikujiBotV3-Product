// products/src/console/control/ContestRank/composables/useRankMigrationActions.ts
import type { ComputedRef, Ref } from 'vue'
import { dialog } from '@/common/Dialog/dialogState'
import {
  ANSWER_CONDITIONS,
  CONFIRM_MIN_USERS,
  planMigration,
  planSignature,
  type AnswerCondition,
  type AnswerValue,
  type ContestRankSettings,
  type MigrationOptions,
  type PlannedMove,
} from '../scripts/contestRank'
import { planJudge, type JudgeKind } from '../scripts/judge'
import type { UserListItemType } from '@/types/api'

const SEPARATOR = '、'

type UseRankMigrationActionsOptions = {
  settings: Ref<ContestRankSettings>
  busy: ComputedRef<boolean>
  reload: () => Promise<UserListItemType[]>
  migrate: (moves: readonly PlannedMove[], cause: string) => Promise<boolean>
  judge: (moves: readonly PlannedMove[], cause: string) => Promise<boolean>
}

export function useRankMigrationActions({ settings, busy, reload, migrate, judge }: UseRankMigrationActionsOptions) {
  const answerLabel = (condition: AnswerCondition) => (condition === 'none' ? '無回答' : `回答${condition}`)

  /** 回答条件を使うのに、回答不可のランクを対象にしているときの、そのランク名(移行の対象外になる) */
  const unansweredTargets = (options: MigrationOptions) =>
    options.answerConditions.size === 0
      ? []
      : settings.value.ranks
          .filter((rank) => options.sourceRanks.has(rank.name) && !rank.answerable)
          .map((rank) => rank.name)

  const runMigration = async (options: MigrationOptions) => {
    if (busy.value) return
    let plan = planMigration(await reload(), settings.value, options)
    let confirmedSignature: string | null = null

    for (;;) {
      if (plan.moves.length === 0) {
        const blocked = unansweredTargets(options)
        await dialog.alert({
          tone: 'info',
          title: '移行する人がいません',
          text:
            confirmedSignature !== null
              ? '確認している間に状況が変わり、移行する人がいなくなりました。'
              : '条件に当てはまる人がいないか、すでに端のランクにいます。',
          note:
            blocked.length > 0
              ? `回答条件を使うと、回答できないランクの人は対象外になります。対象外のランク: ${blocked.join(SEPARATOR)}(ランクのタブで「回答可能」をオンにできます)`
              : undefined,
        })
        return
      }

      const signature = planSignature(plan)
      if (signature === confirmedSignature) break
      if (plan.moves.length < CONFIRM_MIN_USERS && confirmedSignature === null) break

      const rankNames = settings.value.ranks
        .filter((rank) => options.sourceRanks.has(rank.name))
        .map((rank) => rank.name)
      const answers = ANSWER_CONDITIONS.filter((condition) => options.answerConditions.has(condition)).map(answerLabel)
      const confirmed = await dialog.confirm({
        tone: 'question',
        title: `${plan.moves.length}人のランクを移行します`,
        text: '移行後は、移行先ランクの回答可能設定がすぐに適用されます。「戻す」で、直前の1回だけ取り消せます(移行後にランクが変わった人は戻しません)。',
        items: [
          `対象ランク: ${rankNames.join(SEPARATOR)}`,
          `回答条件: ${answers.length > 0 ? answers.join(SEPARATOR) : 'なし(回答では絞り込まない)'}`,
          `移動: ${options.direction === 'left' ? '左' : '右'}へ ${options.steps} 段階`,
          `対象人数: ${plan.matched} 人(ランクが変わる人 ${plan.moves.length} 人)`,
        ],
        note:
          confirmedSignature !== null
            ? '確認している間に、対象が変わりました。変わった内容で、もう一度確認します'
            : undefined,
        confirmLabel: '移行する',
      })
      if (!confirmed) return

      confirmedSignature = signature
      plan = planMigration(await reload(), settings.value, options)
    }
    await migrate(plan.moves, '手動')
  }

  const runJudge = async (kind: JudgeKind, correct: AnswerValue) => {
    const { rule } = settings.value
    if (busy.value || !rule) return
    const cause = `${kind === 'revival' ? '敗者復活' : '判定'}(正解${correct})`
    let plan = planJudge(await reload(), settings.value, rule, kind, correct)
    let changed = false

    for (;;) {
      if (plan.matched === 0) {
        await dialog.alert({
          tone: 'info',
          title: '判定する人がいません',
          text: kind === 'revival' ? '敗退した人がいません。' : '回答できるランクに人がいません。',
        })
        return
      }
      const signature = planSignature(plan)
      const confirmed = await dialog.confirm({
        tone: 'question',
        title: `正解は「${correct}」で判定しますか?`,
        items: [`対象: ${plan.matched} 人`, `ランクが変わる人: ${plan.moves.length} 人`],
        note: `${changed ? '確認している間に、対象が変わりました。' : ''}実行すると、全員の回答をリセットします`,
        confirmLabel: '判定する',
      })
      if (!confirmed) return
      plan = planJudge(await reload(), settings.value, rule, kind, correct)
      if (planSignature(plan) === signature) break
      changed = true
    }
    await judge(plan.moves, cause)
  }

  return { runMigration, runJudge }
}
