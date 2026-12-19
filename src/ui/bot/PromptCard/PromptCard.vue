<!-- products/src/ui/bot/PromptCard/PromptCard.vue -->
<!-- カンペ: 投稿の slots(line1〜line8)を掲示板として書き換えながら表示する UI -->
<template>
  <!-- autoHide が変わったら作り直す(表示秒数は PromptCardBoard の初期化時に決まるため) -->
  <PromptCardBoard :key="String(settings.autoHide)" :settings="settings" />
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { PromptCardSchema } from '@product/types/ui'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import PromptCardBoard from './PromptCardBoard.vue'

  const appStore = useAppStore()
  const settings = computed(() => PromptCardSchema.parse(appStore.data.ui?.settings?.promptCard ?? {}))
</script>
