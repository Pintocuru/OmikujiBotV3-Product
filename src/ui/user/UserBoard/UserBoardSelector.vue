<!-- products/src/ui/user/UserBoard/UserBoardSelector.vue -->
<template>
  <div class="relative" :class="useFontFamily(fontFamily)">
    <component
      :is="currentComponent"
      v-if="currentComponent"
      :users="users"
      :winner="winner"
      :teamScores="teamScores"
      v-bind="teamCountProps"
      :settings="settings"
    />
    <div v-else-if="editorPreview && loadError" class="alert alert-error" role="alert">
      {{ $t(loadError.key, { id: loadError.id }) }}
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, provide, shallowRef, watch, type Component } from 'vue'
  import type { TeamScoresType, UserStatsRecord, WinnerType } from '@/types/api'
  import { FontFamilyType } from '@/types/OmikujiData'
  import { useFontFamily } from '@/common/FontFamily/fontFamily'
  import type { UserBoardType } from '@product/types/ui'
  import { getUserBoardComponent, type UserBoardComponent } from './UserBoardRegistry'
  import { notifyUserBoardComponentIssue } from './notifyUserBoardComponentIssue'
  import { teamCharactersKey, type TeamCharacterMap } from './composables/teamCharacters'

  const props = withDefaults(
    defineProps<{
      users: UserStatsRecord[]
      settings: UserBoardType
      fontFamily?: FontFamilyType
      winner?: WinnerType | null
      teamScores?: TeamScoresType // チーム自体の得点 (なければメンバー合計だけ)
      teamCount?: number // サーバーのチーム数 (teamMode が server の表示だけに渡す)
      teamCharacters?: TeamCharacterMap // チームのキャラクター (解決済み)。なければ全チーム色ドット
      editorPreview?: boolean
    }>(),
    { editorPreview: false, teamScores: () => ({}), teamCount: 0, teamCharacters: () => ({}) }
  )

  // 表示コンポーネントの props を増やさないよう、provide で渡す (TeamCharacter が受け取る)
  provide(
    teamCharactersKey,
    computed(() => props.teamCharacters)
  )

  // 未登録・読み込み失敗のときは null のまま(配信画面は無表示。わんコメへ一度だけ通知する)
  const currentComponent = shallowRef<Component | null>(null)
  const currentDefinition = shallowRef<UserBoardComponent | undefined>(undefined)
  const loadError = shallowRef<{ key: string; id: string } | null>(null)

  // チーム数は、サーバーのチーム数を使う表示 (teamMode: server) にだけ渡す
  const teamCountProps = computed(() =>
    currentDefinition.value?.teamMode === 'server' ? { teamCount: props.teamCount } : {}
  )

  watch(
    () => props.settings.component,
    async (id) => {
      currentComponent.value = null
      loadError.value = null

      const definition = getUserBoardComponent(id)
      currentDefinition.value = definition
      if (!definition) {
        loadError.value = { key: 'uiSettings.common.loadError.unregistered', id }
        if (!props.editorPreview) {
          notifyUserBoardComponentIssue(id, `ユーザーボードの表示タイプ「${id}」は、このバージョンには含まれていません`)
        }
        return
      }

      try {
        const module = await definition.loader()
        if (props.settings.component === id) currentComponent.value = module.default
      } catch (error) {
        if (props.settings.component !== id) return
        console.error(`[UserBoard] Component load failed: ${id}`, error)
        loadError.value = { key: 'uiSettings.common.loadError.loadFailed', id }
        if (!props.editorPreview) {
          notifyUserBoardComponentIssue(id, `ユーザーボードの表示タイプ「${id}」の読み込みに失敗しました`)
        }
      }
    },
    { immediate: true }
  )
</script>
