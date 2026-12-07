<!-- products/src/ui/user/UserBoard/UserBoard.vue -->
<!-- LiveConsole で操作した、ユーザーの得点・チーム・優勝を表示する (表示はコンポーネントで選ぶ) -->
<template>
  <UserBoardSelector :users="users" :winner="winner" :settings="settings" :fontFamily="appStore.data.ui.fontFamily" />
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { UserBoardSchema } from '@product/types/ui'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import UserBoardSelector from './UserBoardSelector.vue'
  import { useUserStatsList } from './composables/useUserStatsList'
  import { useWinner } from './composables/useWinner'

  const appStore = useAppStore()
  const users = useUserStatsList()
  const winner = useWinner()

  const settings = computed(() => UserBoardSchema.parse(appStore.data.ui?.settings?.userBoard ?? {}))
</script>
