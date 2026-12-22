// products/src/console/control/ContestRank/composables/useRankResetActions.ts
import { useI18n } from 'vue-i18n'
import type { ComputedRef, Ref } from 'vue'
import { dialog } from '@/common/Dialog/dialogState'
import type { ContestRankSettings } from '../scripts/contestRank'
import { countAnswered, resetRankUpdates } from '../scripts/contestRank'
import { buildRankResetLogs } from '../scripts/rankResetLog'
import type { UserListItemType } from '@/types/api'

type UseRankResetActionsOptions = {
  settings: Ref<ContestRankSettings>
  busy: ComputedRef<boolean>
  reload: () => Promise<UserListItemType[]>
  resetAnswers: () => Promise<boolean>
  resetRanks: (display: { label: string; scoreLabel: string; itemLabel: string }) => Promise<boolean>
}

export function useRankResetActions({ settings, busy, reload, resetAnswers, resetRanks }: UseRankResetActionsOptions) {
  const { t } = useI18n()

  const confirmResetRanks = async () => {
    if (busy.value) return
    const latest = await reload()
    const total = resetRankUpdates(latest, settings.value.rankKey).length
    if (total === 0) return
    const logged = buildRankResetLogs({ resetId: '', users: latest, settings: settings.value, createdAt: 0 }).length
    const confirmed = await dialog.confirm({
      tone: 'warning',
      title: t('contestRank.confirmReset.ranksTitle'),
      text: t('contestRank.confirmReset.ranksText', { key: settings.value.rankKey }),
      note: t('contestRank.confirmReset.ranksNote', { total, logged }),
      confirmLabel: t('contestRank.confirmReset.confirm'),
      danger: true,
    })
    if (!confirmed) return
    await resetRanks({
      label: t('contestRank.gameLog.label'),
      scoreLabel: t('contestRank.gameLog.scoreLabel'),
      itemLabel: t('contestRank.gameLog.itemLabel'),
    })
  }

  const confirmResetAnswers = async () => {
    if (busy.value) return
    const count = countAnswered(await reload(), settings.value.answerKey)
    if (count === 0) return
    const confirmed = await dialog.confirm({
      tone: 'warning',
      title: t('contestRank.confirmReset.answersTitle'),
      text: t('contestRank.confirmReset.answersText', { key: settings.value.answerKey }),
      note: t('contestRank.confirmReset.answersNote', { count }),
      confirmLabel: t('contestRank.confirmReset.confirm'),
      danger: true,
    })
    if (confirmed) await resetAnswers()
  }

  return { confirmResetRanks, confirmResetAnswers }
}
