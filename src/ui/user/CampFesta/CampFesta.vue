<!-- products/src/ui/user/CampFesta/CampFesta.vue -->
<!-- 今の配信の名簿(UserStats)を、タグ値でリストへ振り分けて表示する(プラグイン必須) -->
<template>
  <CampFestaSelector
    :lists="lists"
    :userLists="userLists"
    :commentLists="commentLists"
    :settings="settings"
    :fontFamily="appStore.data.ui.fontFamily"
  />
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { CampFestaSchema } from '@product/types/ui'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import CampFestaSelector from './CampFestaSelector.vue'
  import { buildCampCommentLists, buildCampLists, buildCampUserLists } from './scripts/campLists'

  const appStore = useAppStore()
  const settings = computed(() => CampFestaSchema.parse(appStore.data.ui?.settings?.campFesta ?? {}))
  // UserBoardと同じ経路: userStatsSync.getAll()は今の配信の名簿+操作結果(tags)の合成ビュー
  const lists = computed(() =>
    buildCampLists(appStore.userStatsSync.getAll(), appStore.recentComments.getAll(), settings.value)
  )
  // FesCommentsはアイコン(ユーザー)と最新コメントの両方を使う
  const userLists = computed(() => buildCampUserLists(appStore.userStatsSync.getAll(), settings.value))
  const commentLists = computed(() =>
    buildCampCommentLists(appStore.recentComments.getAll(), appStore.userStatsSync.getAll(), settings.value)
  )
</script>
