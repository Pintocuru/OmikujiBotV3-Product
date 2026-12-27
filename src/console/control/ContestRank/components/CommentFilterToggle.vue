<!-- products/src/console/control/ContestRank/components/CommentFilterToggle.vue -->
<!-- 格付けのコメント表示ルールの ON/OFF と、いま効く内容 -->
<template>
  <section class="flex flex-wrap items-center gap-3 rounded-box bg-base-200 p-3">
    <label class="flex cursor-pointer items-center gap-2 font-bold">
      <input v-model="enabled" type="checkbox" class="toggle toggle-warning" />
      {{ t('contestRank.commentFilter.label') }}
    </label>
    <span class="text-sm" :class="{ 'opacity-60': !enabled }">
      {{ enabled ? t('contestRank.commentFilter.on') : t('contestRank.commentFilter.off') }}
    </span>
    <ul class="w-full text-xs opacity-70">
      <li>{{ t('contestRank.commentFilter.hide', { names: namesOf('hide') }) }}</li>
      <li>{{ t('contestRank.commentFilter.rename', { names: namesOf('renameFromTag') }) }}</li>
    </ul>
  </section>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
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
</script>
