<!-- products/src/ui/comment/UserComment/UserComment.vue -->
<!-- おみくじが反応したコメントと、その結果をレス風に並べて表示する -->
<template>
  <UserCommentSelector :settings="settings" :entries="entries" :fontFamily="appStore.data.ui.fontFamily" />
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { UserCommentSchema } from '@product/types/ui'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import { useFilteredBotMessages } from '@/ui/common/useFilteredBotMessages'
  import UserCommentSelector from './UserCommentSelector.vue'
  import { buildEntries } from './scripts/userCommentEntries'

  const appStore = useAppStore()
  const settings = computed(() => UserCommentSchema.parse(appStore.data.ui?.settings?.userComment ?? {}))

  // uiKey が userComment のメッセージだけが届く(結果が空のものは除かれる)
  const { messages } = useFilteredBotMessages('userComment', { userIconSize: 6 })

  // 二つ名は UsersConsole の操作結果(合成ビュー)から引く
  const { userStatsSync } = appStore
  const entries = computed(() =>
    buildEntries(messages.value, settings.value, (userId) => userStatsSync.getRecord(userId))
  )
</script>
