<!-- products/src/console/game/ReactionRescue/components/ReactionRescueTopBar.vue -->
<!-- 上部バー: ライフ・スコア・経過時間・リアクションの接続状態 -->
<template>
  <header class="flex h-10 shrink-0 items-center gap-3 bg-base-300 px-3 text-sm text-base-content">
    <div class="flex w-48 items-center gap-2">
      <span class="font-bold">{{ t('reactionRescue.hp') }}</span>
      <progress
        class="progress w-full"
        :class="hp <= 30 ? 'progress-error' : 'progress-success'"
        :value="hp"
        :max="maxHp"
      />
      <span class="w-8 text-right tabular-nums">{{ hp }}</span>
    </div>
    <span class="tabular-nums">{{ t('reactionRescue.score') }} {{ score }}</span>
    <span class="tabular-nums">{{ formatClock(elapsed) }}</span>
    <span class="grow" />
    <span v-if="reactionStatus === 'connecting'" class="badge badge-ghost">{{
      t('reactionRescue.status.connecting')
    }}</span>
    <span v-else-if="reactionStatus === 'ready'" class="badge badge-success">{{
      t('reactionRescue.status.ready')
    }}</span>
    <button v-else class="btn btn-xs btn-warning" @click="$emit('reconnect')">
      {{ t('reactionRescue.status.retry') }}
    </button>
    <button v-if="running" class="btn btn-xs" @click="$emit('abort')">{{ t('reactionRescue.abort') }}</button>
  </header>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { MAX_HP } from '../scripts/reactionRescueConstants'
  import { formatClock } from '../scripts/reactionRescueRecord'
  import type { ConnectionStatus } from '../composables/useReactionRescue'

  defineProps<{
    hp: number
    score: number
    elapsed: number
    running: boolean
    reactionStatus: ConnectionStatus
  }>()
  defineEmits<{ abort: []; reconnect: [] }>()

  const { t } = useI18n()
  const maxHp = MAX_HP
</script>
