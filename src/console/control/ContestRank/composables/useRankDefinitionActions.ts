// products/src/console/control/ContestRank/composables/useRankDefinitionActions.ts
import { useI18n } from 'vue-i18n'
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
  const { t, locale } = useI18n()
  const separator = () => t('contestRank.common.listSeparator')

  const addRankByName = (name: string) => {
    if (!busy.value) settings.value = addRank(settings.value, name)
  }

  const reorderRanks = (ranks: RankDefinition[]) => {
    if (!busy.value) settings.value = { ...settings.value, ranks }
  }

  const setAnswerable = (name: string, answerable: boolean) => {
    if (!busy.value) settings.value = setRankAnswerable(settings.value, name, answerable)
  }

  /** プリセットのランク一覧で、今の一覧を置き換える(Key と、ユーザーのタグは変えない) */
  const applyPresetById = async (id: string) => {
    const preset = findPreset(id, locale.value)
    if (!preset || busy.value) return
    const presetNames = new Set(preset.ranks.map((rank) => rank.name))
    const orphaned = settings.value.ranks.reduce(
      (sum, rank) => (presetNames.has(rank.name) ? sum : sum + (counts.value.get(rank.name) ?? 0)),
      0
    )
    const confirmed = await dialog.confirm({
      tone: 'warning',
      title: t('contestRank.applyPreset.title', { name: preset.name }),
      text: t('contestRank.applyPreset.text'),
      items: [
        t('contestRank.applyPreset.current', {
          names: settings.value.ranks.map((rank) => rank.name).join(separator()) || t('contestRank.common.none'),
        }),
        t('contestRank.applyPreset.preset', { names: preset.ranks.map((rank) => rank.name).join(separator()) }),
      ],
      note: orphaned > 0 ? t('contestRank.applyPreset.orphaned', { count: orphaned }) : undefined,
      confirmLabel: t('contestRank.applyPreset.confirm'),
    })
    if (confirmed) settings.value = applyPreset(settings.value, preset)
  }

  const renameRankByName = async (name: string) => {
    if (busy.value) return
    const input = await dialog.prompt({
      title: t('contestRank.renameRank.title', { name }),
      defaultValue: name,
      placeholder: t('contestRank.renameRank.placeholder'),
      confirmLabel: t('contestRank.renameRank.confirm'),
      validate: (value) => {
        const error = validateRankName(value.trim(), settings.value.ranks, name)
        return error ? rankNameErrorText(t, error) : null
      },
    })
    const next = input?.trim()
    if (!next || next === name) return

    const latest = await reload()
    const affected = latest.filter((user) => tagValueOf(user, settings.value.rankKey) === name).length
    const confirmed = await dialog.confirm({
      tone: 'question',
      title: t('contestRank.renameRank.confirmTitle'),
      items: [t('contestRank.renameRank.before', { name }), t('contestRank.renameRank.after', { name: next })],
      note:
        affected > 0
          ? t('contestRank.renameRank.affected', { key: settings.value.rankKey, from: name, to: next, count: affected })
          : t('contestRank.renameRank.noUsers'),
      confirmLabel: t('contestRank.renameRank.confirm'),
    })
    if (!confirmed) return

    settings.value = renameRank(settings.value, name, next)
    if (!(await renameRankTags(name, next))) settings.value = renameRank(settings.value, next, name)
  }

  const removeRankByName = async (name: string) => {
    if (busy.value) return
    const confirmed = await dialog.confirmDelete({
      title: t('contestRank.removeRank.title', { name }),
      text: t('contestRank.removeRank.text'),
      note: t('contestRank.removeRank.note', { name, count: counts.value.get(name) ?? 0 }),
      confirmLabel: t('contestRank.common.delete'),
    })
    if (confirmed) settings.value = removeRank(settings.value, name)
  }

  return { addRankByName, reorderRanks, setAnswerable, applyPresetById, renameRankByName, removeRankByName }
}
