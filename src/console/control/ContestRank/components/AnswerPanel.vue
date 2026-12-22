<!-- products/src/console/control/ContestRank/components/AnswerPanel.vue -->
<!-- 回答の値ごとのユーザーと、回答タグのリセット -->
<template>
  <section class="flex flex-col gap-3 rounded-box bg-base-200 p-3">
    <div class="flex items-center gap-3">
      <h2 class="flex items-center gap-2 font-bold">
        <MessageCircle class="h-4 w-4" />{{ t('contestRank.answerPanel.title') }}
      </h2>
      <span
        class="flex items-center gap-1 text-sm tabular-nums opacity-70"
        :title="t('contestRank.answerPanel.answered')"
      >
        <Users class="h-4 w-4" />{{ displayedAnsweredCount }}
      </span>
      <button type="button" class="btn btn-sm btn-ghost bg-base-100 ml-auto" :disabled="busy" @click="emit('options')">
        <Settings class="h-4 w-4" />
        {{ t('contestRank.answerPanel.options') }}
      </button>
      <button
        class="btn btn-sm btn-ghost bg-base-100 text-warning"
        :disabled="busy || answeredCount === 0"
        @click="emit('resetAnswers')"
      >
        <RotateCcw class="h-4 w-4" />
        {{ t('contestRank.answerPanel.reset') }}
      </button>
    </div>
    <p class="text-xs opacity-60">
      <template v-if="settings.showUnanswerable">
        {{ t('contestRank.answerPanel.dimmedHint') }}
      </template>
      <template v-else>
        {{ t('contestRank.answerPanel.onlyAnswerable') }}
        <template v-if="hiddenCount > 0">{{ t('contestRank.answerPanel.hidden', { count: hiddenCount }) }}</template>
      </template>
    </p>

    <div class="grid grid-cols-3 gap-2">
      <div v-for="group in shownGroups" :key="group.condition" class="flex flex-col gap-2 rounded-box bg-base-100 p-3">
        <div class="flex items-center justify-between">
          <span class="font-bold">{{ groupLabel(group.condition) }}</span>
          <span class="badge badge-ghost gap-1 tabular-nums"><Users class="h-3 w-3" />{{ group.users.length }}</span>
        </div>
        <MemberList :users="group.users.filter(canAnswer)" @select="emit('selectUser', $event)" />
        <MemberList
          v-if="settings.showUnanswerable && group.users.some((user) => !canAnswer(user))"
          class="opacity-40"
          :users="group.users.filter((user) => !canAnswer(user))"
          @select="emit('selectUser', $event)"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { MessageCircle, RotateCcw, Settings, Users } from '@lucide/vue'
  import { groupByAnswer, rankOf, tagValueOf, type AnswerGroup, type ContestRankSettings } from '../scripts/contestRank'
  import MemberList from './MemberList.vue'
  import type { UserListItemType } from '@/types/api'

  const { t } = useI18n()
  const props = defineProps<{
    settings: ContestRankSettings
    users: readonly UserListItemType[]
    /** 回答 Key に値を持つユーザーの数 */
    answeredCount: number
    busy: boolean
  }>()
  const emit = defineEmits<{ resetAnswers: []; options: []; selectUser: [user: UserListItemType] }>()

  const canAnswer = (user: UserListItemType) => rankOf(user, props.settings)?.answerable === true

  // 回答できないランクの人は、オプションで表示にしたときだけ出す(出さないとき、グループの人数にも数えない)
  const visibleUsers = computed(() => (props.settings.showUnanswerable ? props.users : props.users.filter(canAnswer)))
  const hiddenCount = computed(
    () => props.users.filter((user) => !canAnswer(user) && !!tagValueOf(user, props.settings.answerKey)).length
  )
  // 範囲外の値は、あるときだけ表示する
  const shownGroups = computed(() =>
    groupByAnswer(visibleUsers.value, props.settings).filter((g) => g.condition !== 'invalid' || g.users.length > 0)
  )
  // 見出しは、表示中のグループ(回答あり)の合計と合わせる。リセット対象の全数は answeredCount のまま
  const displayedAnsweredCount = computed(() =>
    shownGroups.value.filter((g) => g.condition !== 'none').reduce((sum, g) => sum + g.users.length, 0)
  )
  const groupLabel = (condition: AnswerGroup<UserListItemType>['condition']) =>
    condition === 'none' || condition === 'invalid'
      ? t(`contestRank.answer.${condition}`)
      : t('contestRank.answer.value', { value: condition })
</script>
