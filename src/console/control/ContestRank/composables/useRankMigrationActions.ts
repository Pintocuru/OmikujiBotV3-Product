// products/src/console/control/ContestRank/composables/useRankMigrationActions.ts
import { useI18n } from 'vue-i18n'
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
import { contestStart } from '../presets/contestRankPresets'
import type { UserListItemType } from '@/types/api'

type UseRankMigrationActionsOptions = {
  settings: Ref<ContestRankSettings>
  busy: ComputedRef<boolean>
  reload: () => Promise<UserListItemType[]>
  migrate: (moves: readonly PlannedMove[], cause: string) => Promise<boolean>
  judge: (moves: readonly PlannedMove[], cause: string) => Promise<boolean>
  hasPendingAnswerReset: ComputedRef<boolean>
  retryAnswerReset: () => Promise<boolean>
  /** 判定の移行が完了したあとに呼ばれる(問題の自動非公開など) */
  onJudgeDone?: () => void | Promise<void>
}

export function useRankMigrationActions({
  settings,
  busy,
  reload,
  migrate,
  judge,
  hasPendingAnswerReset,
  retryAnswerReset,
  onJudgeDone,
}: UseRankMigrationActionsOptions) {
  const { t } = useI18n()
  const separator = () => t('contestRank.common.listSeparator')
  const answerLabel = (condition: AnswerCondition) =>
    condition === 'none' ? t('contestRank.answer.none') : t('contestRank.answer.value', { value: condition })

  /** 回答条件を使うのに、回答不可のランクを対象にしているときの、そのランク名(移行の対象外になる) */
  const unansweredTargets = (options: MigrationOptions) =>
    options.answerConditions.size === 0
      ? []
      : settings.value.ranks
          .filter((rank) => options.sourceRanks.has(rank.name) && !rank.answerable)
          .map((rank) => rank.name)

  const runMigration = async (options: MigrationOptions, cause = t('contestRank.cause.manual')) => {
    if (busy.value) return
    let plan = planMigration(await reload(), settings.value, options)
    let confirmedSignature: string | null = null

    for (;;) {
      if (plan.moves.length === 0) {
        const blocked = unansweredTargets(options)
        await dialog.alert({
          tone: 'info',
          title: t('contestRank.confirmMigration.noneTitle'),
          text:
            confirmedSignature !== null
              ? t('contestRank.confirmMigration.changedNone')
              : t('contestRank.confirmMigration.noMatch'),
          note:
            blocked.length > 0
              ? t('contestRank.confirmMigration.blocked', { names: blocked.join(separator()) })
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
        title: t('contestRank.confirmMigration.title', { count: plan.moves.length }),
        text: t('contestRank.confirmMigration.text'),
        items: [
          t('contestRank.confirmMigration.ranks', { names: rankNames.join(separator()) }),
          t('contestRank.confirmMigration.answers', {
            names: answers.length > 0 ? answers.join(separator()) : t('contestRank.confirmMigration.noFilter'),
          }),
          t('contestRank.confirmMigration.move', {
            direction: options.direction === 'left' ? t('contestRank.common.left') : t('contestRank.common.right'),
            steps: options.steps,
          }),
          t('contestRank.confirmMigration.count', { matched: plan.matched, moves: plan.moves.length }),
        ],
        note: confirmedSignature !== null ? t('contestRank.confirmMigration.changed') : undefined,
        confirmLabel: t('contestRank.migration.run'),
      })
      if (!confirmed) return

      confirmedSignature = signature
      plan = planMigration(await reload(), settings.value, options)
    }
    await migrate(plan.moves, cause)
  }

  /** 開始: 「参加」の人を開始先のランクへ。通常の移行として確認・戻す・履歴に乗せる */
  const runStartMigration = async () => {
    const start = contestStart(settings.value)
    if (busy.value || !start) return
    await runMigration(
      { direction: 'right', steps: start.steps, sourceRanks: new Set([start.from]), answerConditions: new Set() },
      t('contestRank.cause.start', { from: start.from, to: start.to })
    )
  }

  const runJudge = async (kind: JudgeKind, correct: AnswerValue) => {
    const { rule } = settings.value
    if (busy.value || !rule) return
    // 前回の回答が残っているときは、判定せず、消去だけを確認して実行する
    if (hasPendingAnswerReset.value) {
      const confirmed = await dialog.confirm({
        tone: 'warning',
        title: t('contestRank.retryAnswerReset.title'),
        text: t('contestRank.retryAnswerReset.text'),
        confirmLabel: t('contestRank.retryAnswerReset.confirm'),
      })
      if (confirmed) await retryAnswerReset()
      return
    }
    const cause = t(`contestRank.cause.${kind === 'revival' ? 'revival' : 'judge'}`, { correct })
    let plan = planJudge(await reload(), settings.value, rule, kind, correct)
    let changed = false

    for (;;) {
      if (plan.matched === 0) {
        await dialog.alert({
          tone: 'info',
          title: t('contestRank.confirmJudge.noneTitle'),
          text:
            kind === 'revival'
              ? t('contestRank.confirmJudge.noEliminated')
              : t('contestRank.confirmJudge.noAnswerable'),
        })
        return
      }
      const signature = planSignature(plan)
      const confirmed = await dialog.confirm({
        tone: 'question',
        title: t('contestRank.confirmJudge.title', { correct }),
        items: [
          t('contestRank.confirmJudge.matched', { count: plan.matched }),
          t('contestRank.confirmJudge.moves', { count: plan.moves.length }),
        ],
        note: changed ? t('contestRank.confirmJudge.changedNote') : t('contestRank.confirmJudge.note'),
        confirmLabel: t('contestRank.confirmJudge.confirm'),
      })
      if (!confirmed) return
      plan = planJudge(await reload(), settings.value, rule, kind, correct)
      if (planSignature(plan) === signature) break
      changed = true
    }
    if (await judge(plan.moves, cause)) await onJudgeDone?.()
  }

  return { runMigration, runJudge, runStartMigration }
}
