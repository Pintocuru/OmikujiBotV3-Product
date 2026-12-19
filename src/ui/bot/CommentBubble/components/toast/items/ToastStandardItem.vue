<!-- products/src/ui/bot/CommentBubble/components/toast/items/ToastStandardItem.vue -->
<template>
  <div class="my-1 flex items-end gap-2" :class="side === 'right' ? 'flex-row-reverse' : 'flex-row'">
    <!-- アイコン -->
    <div v-if="iconLayers.length" class="relative h-10 w-10 shrink-0">
      <CharacterLayerImage :layers="iconLayers" :size="40" :color="color" />
    </div>

    <!-- メッセージ -->
    <div
      class="max-w-xs rounded-lg px-3 py-2 shadow-md"
      :style="{ backgroundColor: color.background, color: color.text }"
    >
      <div class="text-base leading-tight" v-html="message" />
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { CharacterColorType } from '@/types/OmikujiData'
  import CharacterLayerImage from '@/common/LayerImage/CharacterLayerImage.vue'

  defineProps<{
    message: string
    color: CharacterColorType
    iconLayers: string[]
    side: 'left' | 'right'
  }>()
</script>
