<!-- products/src/console/game/OshikuraChain/components/OshikuraChainMenuHowTo.vue -->
<!-- メニューの「？」から開く、遊び方のダイアログ。動かし方だけを載せ、詳しい説明は Docs へ案内する。表示するだけで、状態は持たない -->
<template>
  <div class="absolute inset-0 z-10 flex items-center justify-center bg-black/55 p-4" @click.self="emit('close')">
    <div class="rounded-box w-full max-w-sm bg-base-100 p-6 text-base-content shadow-2xl">
      <h3 class="text-center text-xl font-black">{{ t('oshikuraChain.menu.howToTitle') }}</h3>

      <!-- WASD (W を上、A S D を下に並べる) -->
      <div class="mt-5 flex flex-col items-center gap-1" aria-hidden="true">
        <kbd class="kbd kbd-lg cursor-pointer" @click="emit('secret')">W</kbd>
        <div class="flex gap-1">
          <kbd class="kbd kbd-lg">A</kbd>
          <kbd class="kbd kbd-lg">S</kbd>
          <kbd class="kbd kbd-lg">D</kbd>
        </div>
      </div>

      <p class="mt-5 text-center text-sm">{{ t('oshikuraChain.menu.howToMove') }}</p>
      <p class="mt-1 text-center text-sm">{{ t('oshikuraChain.menu.howToGoal') }}</p>

      <div class="mt-5 flex flex-col items-center gap-3">
        <a :href="HOW_TO_PLAY_URL" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
          <ExternalLink :size="16" />
          {{ t('oshikuraChain.menu.howToDetail') }}
        </a>
        <button type="button" class="btn btn-primary" @click="emit('close')">
          {{ t('oshikuraChain.menu.close') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useGameI18n } from '../i18n'
  import { ExternalLink } from '@lucide/vue'
  import { HOW_TO_PLAY_URL } from '../scripts/oshikuraChainConstants'

  const emit = defineEmits<{ close: []; secret: [] }>()
  const { t } = useGameI18n()
</script>
