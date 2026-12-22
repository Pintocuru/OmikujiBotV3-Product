<!-- products/src/console/control/ContestRank/components/AnswerPanel.vue -->
<!-- 回答の値ごとのユーザーと、回答タグのリセット -->
<template>
  <section class="flex flex-col gap-3 rounded-box bg-base-200 p-3">
    <div class="flex items-center gap-3">
      <h2 class="flex items-center gap-2 font-bold"><MessageCircle class="h-4 w-4" />回答</h2>
      <span class="flex items-center gap-1 text-sm tabular-nums opacity-70" title="回答あり">
        <Users class="h-4 w-4" />{{ answeredCount }}
      </span>
      <button type="button" class="btn btn-sm btn-ghost bg-base-100 ml-auto" :disabled="busy" @click="emit('options')">
        <Settings class="h-4 w-4" />
        オプション
      </button>
      <button
        class="btn btn-sm btn-ghost bg-base-100 text-warning"
        :disabled="busy || answeredCount === 0"
        @click="emit('resetAnswers')"
      >
        <RotateCcw class="h-4 w-4" />
        回答タグをリセット
      </button>
    </div>
    <p class="text-xs opacity-60">
      <template v-if="settings.showUnanswerable">
        薄い表示の人は、回答できるランクにいないため、回答条件で移行するときの対象外です
      </template>
      <template v-else>
        回答できるランクにいる人だけを表示しています
        <template v-if="hiddenCount > 0"
          >(回答できない人 {{ hiddenCount }} 人は非表示。オプションで表示できます)</template
        >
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
  import { computed } from 'vue'
  import { MessageCircle, RotateCcw, Settings, Users } from '@lucide/vue'
  import { groupByAnswer, rankOf, tagValueOf, type AnswerGroup, type ContestRankSettings } from '../scripts/contestRank'
  import MemberList from './MemberList.vue'
  import type { UserListItemType } from '@/types/api'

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
  const groupLabel = (condition: AnswerGroup<UserListItemType>['condition']) =>
    condition === 'none' ? '無回答' : condition === 'invalid' ? '範囲外' : `回答${condition}`
</script>
