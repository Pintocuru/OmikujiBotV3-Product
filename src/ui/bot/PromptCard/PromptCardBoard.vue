<!-- products/src/ui/bot/PromptCard/PromptCardBoard.vue -->
<!-- カンペ本体: 表示中の最新の投稿を PromptCardSelector に渡す -->
<template>
  <PromptCardSelector
    :settings="settings"
    :lines="lines"
    :messageId="latest?.id ?? ''"
    :fontFamily="appStore.data.ui.fontFamily"
  />
</template>

<script setup lang="ts">
  import { computed, onMounted, onUnmounted } from 'vue'
  import type { PromptCardType } from '@product/types/ui'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import { useFilteredBotMessages } from '@/ui/common/useFilteredBotMessages'
  import { useBotDisplay } from '@/ui/common/useBotDisplay'
  import { buildPromptCardLines } from './promptCardLines'
  import PromptCardSelector from './PromptCardSelector.vue'

  const props = defineProps<{ settings: PromptCardType }>()

  const appStore = useAppStore()

  // displaySeconds は初期化時に1度だけ読まれる。autoHide の切り替えは親(PromptCard.vue)の key で作り直して反映する
  // slots だけの投稿(本文が空)も受ける
  const { messages } = useFilteredBotMessages('promptCard', {
    displaySeconds: props.settings.autoHide ? 10 : 0,
    allowEmptyMessage: true,
  })
  const { displayedComments, start, stop } = useBotDisplay(messages)

  // 発表は最新の1件だけ出す(displayedComments は新しい順)
  const latest = computed(() => displayedComments.value.find((m) => m.display.visible) ?? null)

  const lines = computed(() => buildPromptCardLines(latest.value?.slots, latest.value?.bubble.message ?? ''))

  onMounted(start)
  onUnmounted(stop)
</script>
