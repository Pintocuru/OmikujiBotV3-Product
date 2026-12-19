<!-- products/src/ui/bot/PromptCard/PromptCard.vue -->
<!-- カンペ: 投稿の slots line1 / line2 を2行で大きく表示する発表用UI -->
<template>
  <PromptCardSelector
    :settings="settings"
    :line1="line1"
    :line2="line2"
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

  // slots 未使用の投稿は message 本文を1行目として出す(line2 だけのときは空のまま)
  const line2 = computed(() => slotText('line2'))
  const line1 = computed(() => slotText('line1') || (line2.value ? '' : (latest.value?.bubble.message ?? '')))

  onMounted(start)
  onUnmounted(stop)
</script>
