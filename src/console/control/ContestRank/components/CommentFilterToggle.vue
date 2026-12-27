<!-- products/src/console/control/ContestRank/components/CommentFilterToggle.vue -->
<!-- 格付けのコメント表示ルールの ON/OFF。詳細はツールチップで出す -->
<template>
  <section
    class="flex items-center gap-2 rounded-box bg-base-200 px-3 py-2"
    :class="{ 'bg-warning text-warning-content': enabled }"
  >
    <MessageSquareOff class="h-4 w-4 shrink-0" aria-hidden="true" />
    <label class="flex cursor-pointer items-center gap-2 text-sm font-bold whitespace-nowrap">
      <input v-model="enabled" type="checkbox" class="toggle toggle-warning toggle-sm" />
      {{ t('contestRank.commentFilter.label') }}
    </label>
    <span class="truncate text-xs" :class="{ 'opacity-60': !enabled }">
      {{ enabled ? t('contestRank.commentFilter.on') : t('contestRank.commentFilter.off') }}
    </span>
    <span class="tooltip tooltip-left ml-auto shrink-0" :data-tip="detail" :title="detail" tabindex="0">
      <CircleHelp class="h-4 w-4 opacity-60" aria-hidden="true" />
    </span>
  </section>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { CircleHelp, MessageSquareOff } from '@lucide/vue'
  import type { CommentFilterRuleType } from '@/types/api'

  const { t } = useI18n()
  const enabled = defineModel<boolean>({ required: true })
  const props = defineProps<{ rules: CommentFilterRuleType[]; rankNames: string[] }>()

  /** ルールの対象になる、ランク一覧にある名前 */
  const namesOf = (type: CommentFilterRuleType['action']['type']) => {
    const names = props.rules.flatMap((rule) =>
      rule.action.type === type && 'equals' in rule.when ? [rule.when.equals] : []
    )
    const existing = names.filter((name) => props.rankNames.includes(name))
    return existing.join(t('contestRank.common.listSeparator')) || t('contestRank.common.none')
  }

  const detail = computed(
    () =>
      `${t('contestRank.commentFilter.hide', { names: namesOf('hide') })} / ${t('contestRank.commentFilter.rename', { names: namesOf('renameFromTag') })}`
  )
</script>
