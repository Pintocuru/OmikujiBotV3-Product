<!-- products/src/ui/user/UserBoard/parts/TeamCharacter.vue -->
<!-- チームのキャラクター (画像のないチームは、チーム色の丸) -->
<template>
  <LayerImage
    v-if="character"
    class="shrink-0"
    :layers="character.layers"
    :size="size"
    :animation="character.animation"
  />
  <span
    v-else
    class="inline-block shrink-0 rounded-full"
    :style="{
      width: `${dotSize}px`,
      height: `${dotSize}px`,
      margin: `${(size - dotSize) / 2}px`,
      backgroundColor: teamColor(team),
    }"
    aria-hidden="true"
  />
</template>

<script setup lang="ts">
  import { computed, inject } from 'vue'
  import LayerImage from '@/common/LayerImage/LayerImage.vue'
  import type { DaisyUIColorType } from '@/types/core'
  import { teamCharactersKey } from '../composables/teamCharacters'
  import { teamColor } from './boardStyle'

  const props = withDefaults(defineProps<{ team: DaisyUIColorType; size?: number }>(), { size: 28 })

  const teamCharacters = inject(teamCharactersKey, undefined)
  const character = computed(() => teamCharacters?.value[props.team])
  // 色ドットは、キャラクターと同じ枠 (size) の中央に置いて、見出しの高さを揃える
  const dotSize = computed(() => Math.round(props.size * 0.5))
</script>
