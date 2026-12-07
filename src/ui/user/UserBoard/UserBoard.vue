<!-- products/src/ui/user/UserBoard/UserBoard.vue -->
<!-- LiveConsole で操作した、ユーザーの得点・チーム・優勝を表示する (表示はコンポーネントで選ぶ) -->
<template>
  <UserBoardSelector
    :users="users"
    :winner="winner"
    :teamScores="teamScores"
    :teamCount="teamCount"
    :settings="settings"
    :teamCharacters="teamCharacters"
    :fontFamily="appStore.data.ui.fontFamily"
  />
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { UserBoardSchema } from '@product/types/ui'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import { useAppCharacters } from '@/ui/common/useAppCharacters'
  import UserBoardSelector from './UserBoardSelector.vue'
  import { resolveTeamCharacters } from './composables/teamCharacters'
  import { useUserStatsList } from './composables/useUserStatsList'
  import { useEffectiveTeamCount } from './composables/useTeamNames'
  import { useTeamScores } from './composables/useTeamScores'
  import { useWinner } from './composables/useWinner'

  const appStore = useAppStore()
  const users = useUserStatsList()
  const winner = useWinner()
  const teamScores = useTeamScores()
  // チーム数はコンソールのチーム設定 (サーバー) が正。保存設定には持たない
  const teamCount = useEffectiveTeamCount()

  const settings = computed(() => UserBoardSchema.parse(appStore.data.ui?.settings?.userBoard ?? {}))

  // キャラクターの解決は component の外で行う
  const appCharacters = useAppCharacters()
  const teamCharacters = computed(() => resolveTeamCharacters(settings.value.characters, appCharacters))
</script>
