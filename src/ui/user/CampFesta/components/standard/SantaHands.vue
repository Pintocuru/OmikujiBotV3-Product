<!-- products/src/ui/user/CampFesta/components/standard/SantaHands.vue -->
<!-- サンタの両手: 右にいい子(values[0])・左に悪い子(values[1])。見出しはOBS側で付け足す -->
<template>
  <div class="flex items-start justify-between gap-4 p-4">
    <!-- 左手: 悪い子 -->
    <div class="w-64">
      <div class="text-6xl" aria-hidden="true">🫲</div>
      <div class="badge badge-neutral">{{ lists[1]?.length ?? 0 }}</div>
      <ul class="mt-2 space-y-1">
        <li v-for="entry in lists[1]" :key="entry.key" class="flex items-center gap-2">
          <img v-if="entry.profileImage" :src="entry.profileImage" alt="" class="h-6 w-6 rounded-full" />
          <span class="truncate">{{ entry.userName }}</span>
          <span v-if="entry.comment" class="truncate opacity-70">{{ entry.comment }}</span>
        </li>
      </ul>
    </div>
    <!-- 右手: いい子 -->
    <div class="w-64 text-right">
      <div class="text-6xl" aria-hidden="true">🫱</div>
      <div class="badge badge-error">{{ lists[0]?.length ?? 0 }}</div>
      <ul class="mt-2 space-y-1">
        <li v-for="entry in lists[0]" :key="entry.key" class="flex items-center justify-end gap-2">
          <span v-if="entry.comment" class="truncate opacity-70">{{ entry.comment }}</span>
          <span class="truncate">{{ entry.userName }}</span>
          <img v-if="entry.profileImage" :src="entry.profileImage" alt="" class="h-6 w-6 rounded-full" />
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { CampEntry } from '../../scripts/campLists'
  import type { CampFestaType } from '@product/types/ui'

  defineProps<{ lists: CampEntry[][]; settings: CampFestaType }>()
</script>
