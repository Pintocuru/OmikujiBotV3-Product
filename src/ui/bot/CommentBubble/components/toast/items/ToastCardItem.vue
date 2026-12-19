<!-- products/src/ui/bot/CommentBubble/components/toast/items/ToastCardItem.vue -->
<template>
  <div class="my-1 flex items-center gap-3">
    <div
      class="flex max-w-xs items-center gap-3 rounded-lg px-3 py-2 shadow-lg"
      :class="side === 'right' ? 'flex-row-reverse border-r-4' : 'flex-row border-l-4'"
      :style="{ backgroundColor: color.background, color: color.text, borderColor: color.accent }"
    >
      <!-- アイコン -->
      <div v-if="iconLayers.length" class="h-10 w-10 shrink-0">
        <CharacterLayerImage :layers="iconLayers" :size="40" :color="color" />
      </div>

      <!-- メッセージ -->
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
