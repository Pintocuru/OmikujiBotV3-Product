<!-- products/src/console/game/ReactionRescue/components/ReactionRescueMenu.vue -->
<!-- タイトル・遊び方・開始ボタン (配信のリアクションで遊ぶ / オートで遊ぶ) -->
<template>
  <div class="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-neutral/90 p-4 text-center">
    <h1 class="text-3xl font-black">{{ t('reactionRescue.title') }}</h1>
    <p class="max-w-md text-sm">{{ t('reactionRescue.howTo') }}</p>
    <p class="text-xs opacity-80">{{ t('reactionRescue.keys') }}</p>
    <p v-if="reactionStatus === 'error'" class="text-sm text-warning">{{ t('reactionRescue.liveWarning') }}</p>
    <div class="flex gap-2">
      <button class="btn btn-primary" @click="$emit('start', 'live')">{{ t('reactionRescue.startLive') }}</button>
      <button class="btn" @click="$emit('start', 'auto')">{{ t('reactionRescue.startAuto') }}</button>
    </div>
    <p class="text-xs opacity-70">{{ t('reactionRescue.autoNote') }}</p>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import type { ConnectionStatus, PlayMode } from '../composables/useReactionRescue'

  defineProps<{ reactionStatus: ConnectionStatus }>()
  defineEmits<{ start: [mode: PlayMode] }>()

  const { t } = useI18n()
</script>
