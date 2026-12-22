// products/src/console/control/ContestRank/composables/useRankDefinitionActions.ts
import type { ComputedRef, Ref } from 'vue'
import { dialog } from '@/common/Dialog/dialogState'
import type { UserListItemType } from '@/types/api'
import {
  addRank,
  removeRank,
  renameRank,
  setRankAnswerable,
  tagValueOf,
  validateRankName,
  type ContestRankSettings,
  type RankDefinition,
} from '../scripts/contestRank'
import { rankNameErrorText } from '../scripts/validationMessages'
import { applyPreset, findPreset } from '../presets/contestRankPresets'

const SEPARATOR = '、'

type UseRankDefinitionActionsOptions = {
  settings: Ref<ContestRankSettings>
  counts: ComputedRef<Map<string, number>>
  busy: ComputedRef<boolean>
  reload: () => Promise<UserListItemType[]>
  renameRankTags: (from: string, to: string) => Promise<boolean>
}

export function useRankDefinitionActions({
  settings,
  counts,
  busy,
  reload,
  renameRankTags,
}: UseRankDefinitionActionsOptions) {
  const addRankByName = (name: string) => {
    settings.value = addRank(settings.value, name)
  }

  const reorderRanks = (ranks: RankDefinition[]) => {
    settings.value = { ...settings.value, ranks }
  }

  const setAnswerable = (name: string, answerable: boolean) => {
    settings.value = setRankAnswerable(settings.value, name, answerable)
  }

  /** プリセットのランク一覧で、今の一覧を置き換える(Key と、ユーザーのタグは変えない) */
  const applyPresetById = async (id: string) => {
    const preset = findPreset(id)
    if (!preset || busy.value) return
    const presetNames = new Set(preset.ranks.map((rank) => rank.name))
    const orphaned = settings.value.ranks.reduce(
      (sum, rank) => (presetNames.has(rank.name) ? sum : sum + (counts.value.get(rank.name) ?? 0)),
      0
    )
    const confirmed = await dialog.confirm({
      tone: 'warning',
      title: `「${preset.name}」のプリセットを入れますか?`,
      text: '今のランク一覧を、プリセットのランク一覧に置き換えます。ランク Key・回答 Key と、ユーザーのタグは変わりません。',
      items: [
        `今のランク: ${settings.value.ranks.map((rank) => rank.name).join(SEPARATOR) || 'なし'}`,
        `プリセット: ${preset.ranks.map((rank) => rank.name).join(SEPARATOR)}`,
      ],
      note:
        orphaned > 0
          ? `今のランクにいる ${orphaned} 人は、プリセットにない名前のため、未登録のランク扱い(移行の対象外)になります`
          : undefined,
      confirmLabel: '入れる',
    })
    if (confirmed) settings.value = applyPreset(settings.value, preset)
  }

  const renameRankByName = async (name: string) => {
    if (busy.value) return
    const input = await dialog.prompt({
      title: `「${name}」の名前を変更`,
      defaultValue: name,
      placeholder: '新しいランク名',
      confirmLabel: '変更',
      validate: (value) => {
        const error = validateRankName(value.trim(), settings.value.ranks, name)
        return error ? rankNameErrorText(error) : null
      },
    })
    const next = input?.trim()
    if (!next || next === name) return

    const latest = await reload()
    const affected = latest.filter((user) => tagValueOf(user, settings.value.rankKey) === name).length
    const confirmed = await dialog.confirm({
      tone: 'question',
      title: 'ランク名を変更しますか?',
      items: [`変更前: ${name}`, `変更後: ${next}`],
      note:
        affected > 0
          ? `「${settings.value.rankKey}」の値が「${name}」の ${affected} 人も、「${next}」に変更されます`
          : '該当するユーザーはいません',
      confirmLabel: '変更',
    })
    if (!confirmed) return

    settings.value = renameRank(settings.value, name, next)
    if (!(await renameRankTags(name, next))) settings.value = renameRank(settings.value, next, name)
  }

  const removeRankByName = async (name: string) => {
    const confirmed = await dialog.confirmDelete({
      title: `「${name}」を削除しますか?`,
      text: 'このランクの定義を削除します。',
      note: `「${name}」の値を持つ ${counts.value.get(name) ?? 0} 人は、そのまま未登録のランク扱い(移行の対象外)になります。ランクの記録が必要なら、先に GameLog などの記録機能で残してください`,
      confirmLabel: '削除',
    })
    if (confirmed) settings.value = removeRank(settings.value, name)
  }

  return { addRankByName, reorderRanks, setAnswerable, applyPresetById, renameRankByName, removeRankByName }
}
