<!-- products/src/console/game/ReactionRescue/components/ReactionRescueResult.vue -->
<!-- リザルト: スコアと記録の状態 -->
<template>
  <div class="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-neutral/90 p-4 text-center">
    <h2 class="text-3xl font-black text-error">{{ t('reactionRescue.over') }}</h2>
    <p class="text-2xl font-bold tabular-nums">{{ t('reactionRescue.score') }} {{ score }}</p>
    <p class="text-sm tabular-nums">{{ t('reactionRescue.time') }} {{ formatClock(elapsed) }}</p>
    <template v-if="mode === 'live'">
      <p v-if="recordStatus === 'saving'" class="text-xs">{{ t('reactionRescue.record.saving') }}</p>
      <p v-else-if="recordStatus === 'saved'" class="text-xs text-success">{{ t('reactionRescue.record.saved') }}</p>
      <div v-else-if="recordStatus === 'error'" class="flex items-center gap-2 text-xs text-warning">
        <span>{{ recordError }}</span>
        <button class="btn btn-xs" @click="$emit('retryRecord')">{{ t('reactionRescue.record.retry') }}</button>
      </div>
    </template>
    <p v-else class="text-xs opacity-70">{{ t('reactionRescue.record.autoSkipped') }}</p>
    <div class="flex gap-2">
      <button class="btn btn-primary" @click="$emit('again')">{{ t('reactionRescue.again') }}</button>
      <button class="btn" @click="$emit('toMenu')">{{ t('reactionRescue.toMenu') }}</button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { formatClock } from '../scripts/reactionRescueRecord'
  import type { PlayMode, RecordStatus } from '../composables/useReactionRescue'

  defineProps<{
    score: number
    elapsed: number
    mode: PlayMode
    recordStatus: RecordStatus
    recordError: string
  }>()
  defineEmits<{ again: []; toMenu: []; retryRecord: [] }>()

  const { t } = useI18n()
</script>
