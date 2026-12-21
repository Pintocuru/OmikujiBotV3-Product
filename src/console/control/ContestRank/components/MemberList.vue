<!-- products/src/console/control/ContestRank/components/MemberList.vue -->
<!-- ユーザーのアイコンと名前を並べる。多いときは中でスクロールする -->
<template>
  <ul v-if="users.length" class="flex max-h-32 flex-wrap content-start gap-1 overflow-y-auto">
    <li
      v-for="user in users"
      :key="user.userId"
      class="flex max-w-full items-center gap-1 rounded-full bg-base-200 py-0.5 pr-2 pl-0.5 text-xs"
      :title="user.userName"
    >
      <UserIcon :src="user.profileImage" :userName="user.userName" />
      <span class="truncate">{{ user.userName }}</span>
    </li>
  </ul>
  <p v-else class="text-xs opacity-40">なし</p>
</template>

<script setup lang="ts">
  import UserIcon from '@/console/common/components/UserIcon.vue'
  import type { UserListItemType } from '@/types/api'

  defineProps<{ users: readonly UserListItemType[] }>()
</script>
