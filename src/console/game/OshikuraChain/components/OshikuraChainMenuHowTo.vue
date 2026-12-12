<!-- products/src/console/game/OshikuraChain/components/OshikuraChainMenuHowTo.vue -->
<!-- メニューの「？」から開く、遊び方のダイアログ。表示するだけで、状態は持たない -->
<template>
  <div class="absolute inset-0 z-10 flex items-center justify-center bg-black/55 p-4" @click.self="emit('close')">
    <div class="rounded-box max-h-full w-full max-w-md overflow-y-auto bg-base-100 p-6 text-base-content shadow-2xl">
      <h3 class="text-center text-xl font-black">{{ t('oshikuraChain.menu.howToTitle') }}</h3>
      <ul class="mt-4 flex list-disc flex-col gap-2 pl-5 text-sm">
        <li v-for="key in HOW_TO_KEYS" :key="key">{{ t(`oshikuraChain.menu.${key}`) }}</li>
      </ul>
      <p class="mt-3 flex flex-wrap items-center gap-1 text-xs opacity-70">
        <kbd class="kbd kbd-sm">W</kbd>
        <kbd class="kbd kbd-sm">A</kbd>
        <kbd class="kbd kbd-sm">S</kbd>
        <kbd class="kbd kbd-sm">D</kbd>
      </p>
      <div class="mt-5 flex justify-center">
        <button type="button" class="btn btn-primary" @click="emit('close')">
          {{ t('oshikuraChain.menu.close') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'

  const emit = defineEmits<{ close: [] }>()
  const { t } = useI18n()

  /** 遊び方ダイアログの行 (i18n キー) */
  const HOW_TO_KEYS = [
    'howToOperation',
    'howToChain',
    'howToWords',
    'howToGift',
    'howToFirst',
    'howToBoss',
    'howToRecord',
  ] as const
</script>
