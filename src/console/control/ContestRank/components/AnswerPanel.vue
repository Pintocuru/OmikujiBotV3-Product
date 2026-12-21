<!-- products/src/console/control/ContestRank/components/AnswerPanel.vue -->
<!-- 回答の値ごとのユーザーと、回答タグのリセット -->
<template>
  <section class="flex flex-col gap-3 rounded-box bg-base-200 p-3">
    <div class="flex items-center gap-3">
      <h2 class="flex items-center gap-2 font-bold"><MessageCircle class="h-4 w-4" />回答</h2>
      <span class="flex items-center gap-1 text-sm tabular-nums opacity-70" title="回答あり">
        <Users class="h-4 w-4" />{{ answeredCount }}
      </span>
      <button
        class="btn btn-sm btn-ghost bg-base-100 ml-auto text-warning"
        :disabled="busy || answeredCount === 0"
        @click="emit('resetAnswers')"
      >
        <RotateCcw class="h-4 w-4" />
        回答タグをリセット
      </button>
    </div>
    <p class="text-xs opacity-60">
      薄い表示の人は、回答できるランクにいないため、移行の対象外です。無回答は、回答できるランクの人だけを表示します
    </p>

    <div class="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-2">
      <div v-for="group in shownGroups" :key="group.condition" class="flex flex-col gap-2 rounded-box bg-base-100 p-3">
        <div class="flex items-center justify-between">
          <span class="font-bold">{{ groupLabel(group.condition) }}</span>
          <span class="badge badge-ghost gap-1 tabular-nums"><Users class="h-3 w-3" />{{ group.users.length }}</span>
        </div>
        <MemberList :users="group.users.filter(canAnswer)" />
        <MemberList
          v-if="group.users.some((user) => !canAnswer(user))"
          class="opacity-40"
          :users="group.users.filter((user) => !canAnswer(user))"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { MessageCircle, RotateCcw, Users } from '@lucide/vue'
  import { groupByAnswer, rankOf, type AnswerGroup, type ContestRankSettings } from '../scripts/contestRank'
  import MemberList from './MemberList.vue'
  import type { UserListItemType } from '@/types/api'

  const props = defineProps<{
    settings: ContestRankSettings
    users: readonly UserListItemType[]
    /** 回答 Key に値を持つユーザーの数 */
    answeredCount: number
    busy: boolean
  }>()
  const emit = defineEmits<{ resetAnswers: [] }>()

  // 範囲外の値は、あるときだけ表示する
  const shownGroups = computed(() =>
    groupByAnswer(props.users, props.settings).filter((g) => g.condition !== 'invalid' || g.users.length > 0)
  )
  const canAnswer = (user: UserListItemType) => rankOf(user, props.settings)?.answerable === true
  const groupLabel = (condition: AnswerGroup<UserListItemType>['condition']) =>
    condition === 'none' ? '無回答' : condition === 'invalid' ? '範囲外' : `回答${condition}`
</script>
