<!-- products/src/ui/bot/PromptCard/PromptCard.vue -->
<!-- カンペ: 投稿の slots line1 / line2 を2行で大きく表示する発表用UI -->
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
  import { PromptCardSchema } from '@product/types/ui'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import { useFilteredBotMessages } from '@/ui/common/useFilteredBotMessages'
  import { useBotDisplay } from '@/ui/common/useBotDisplay'
  import PromptCardSelector from './PromptCardSelector.vue'

  const appStore = useAppStore()
  const settings = computed(() => PromptCardSchema.parse(appStore.data.ui?.settings?.promptCard ?? {}))

  // slots だけの投稿(本文が空)も受ける
  const { messages } = useFilteredBotMessages('promptCard', {
    displaySeconds: settings.value.autoHide ? 10 : 0,
    allowEmptyMessage: true,
  })
  const { displayedComments, start, stop } = useBotDisplay(messages)

  // 発表は最新の1件だけ出す(displayedComments は新しい順)
  const latest = computed(() => displayedComments.value.find((m) => m.display.visible) ?? null)

  const slotText = (key: string): string => {
    const value = latest.value?.slots?.[key]
    return value === undefined || value === null ? '' : String(value)
  }

  // slots line1〜line8 をそのまま渡す。slots 未使用の投稿は message 本文を1行目として出す
  const lines = computed(() => {
    const values = Array.from({ length: 8 }, (_, i) => slotText(`line${i + 1}`))
    if (values.every((v) => !v)) values[0] = latest.value?.bubble.message ?? ''
    return values
  })

  onMounted(start)
  onUnmounted(stop)
</script>
