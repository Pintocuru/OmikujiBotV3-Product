<!-- products/src/console/control/DeadAir/components/DeadAirCounters.vue -->
<!-- カウンターの現在値と取得状態。配信者が見て、手動で操作するための表示 -->
<template>
  <div class="card flex flex-col gap-2 bg-base-200 p-3 shadow-sm">
    <div class="flex items-center justify-between">
      <span class="text-sm font-bold">{{ t('deadAir.counters.title') }}</span>
      <button
        v-if="metaStatus === 'error' || reactionStatus === 'error'"
        type="button"
        class="btn btn-ghost btn-xs"
        @click="reconnectCounters"
      >
        {{ t('deadAir.counters.retry') }}
      </button>
    </div>

    <div class="grid grid-cols-2 gap-2">
      <div v-for="key in DEAD_AIR_COUNTER_KEYS" :key="key" class="rounded bg-base-100 p-2">
        <div class="text-[10px] opacity-60">{{ t(`deadAir.counters.${key}`) }}</div>
        <div class="font-mono text-lg font-bold">{{ counters[key] ?? '—' }}</div>
      </div>
    </div>

    <div v-if="metaStatus === 'connecting' || reactionStatus === 'connecting'" class="text-xs opacity-70">
      {{ t('deadAir.counters.connecting') }}
    </div>
    <div v-if="metaStatus === 'error'" class="text-xs text-error">{{ t('deadAir.counters.metaError') }}</div>
    <div v-if="reactionStatus === 'error'" class="text-xs text-error">{{ t('deadAir.counters.reactionError') }}</div>
    <div class="text-[10px] opacity-60">{{ t('deadAir.counters.hint') }}</div>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { DEAD_AIR_COUNTER_KEYS } from '../scripts/deadAirConstants'
  import { useDeadAirContext } from '../composables/useDeadAirContext'

  const { t } = useI18n()
  const { counters, metaStatus, reactionStatus, reconnectCounters } = useDeadAirContext()
</script>
