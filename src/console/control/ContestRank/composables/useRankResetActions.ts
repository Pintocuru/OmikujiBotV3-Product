// products/src/console/control/ContestRank/composables/useRankResetActions.ts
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
  const confirmResetRanks = async () => {
    if (busy.value) return
    const latest = await reload()
    const total = resetRankUpdates(latest, settings.value.rankKey).length
    if (total === 0) return
    const logged = buildRankResetLogs({ resetId: '', users: latest, settings: settings.value, createdAt: 0 }).length
    const confirmed = await dialog.confirm({
      tone: 'warning',
      title: 'ランクをリセットしますか?',
      text: `全ユーザーの「${settings.value.rankKey}」の値を空にします(ランク未設定になります)。リセット前の状態(誰がどのランクだったか)は、GameLog に記録します。`,
      note: `対象: ${total} 人(GameLog に記録: ${logged} 人)。「戻す」では取り消せません。移行の「戻す」も使えなくなります`,
      confirmLabel: 'リセット',
      danger: true,
    })
    if (!confirmed) return
    await resetRanks({
      label: 'コンテストランク',
      scoreLabel: 'ランクの順番',
      itemLabel: 'リセット前のランク',
    })
  }

  const confirmResetAnswers = async () => {
    if (busy.value) return
    const count = countAnswered(await reload(), settings.value.answerKey)
    if (count === 0) return
    const confirmed = await dialog.confirm({
      tone: 'warning',
      title: '回答タグをリセットしますか?',
      text: `全ユーザーの「${settings.value.answerKey}」の値を空にします(無回答になります)。ランクには影響しません。`,
      note: `対象: ${count} 人。「戻す」では取り消せません`,
      confirmLabel: 'リセット',
      danger: true,
    })
    if (confirmed) await resetAnswers()
  }

  return { confirmResetRanks, confirmResetAnswers }
}
