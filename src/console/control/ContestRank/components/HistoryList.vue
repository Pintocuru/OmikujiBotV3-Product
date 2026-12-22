<!-- products/src/console/control/ContestRank/components/HistoryList.vue -->
<!-- 移行の履歴(新しい順) -->
<template>
  <section class="rounded-box bg-base-200 p-3">
    <p v-if="history.length === 0" class="text-sm opacity-60">{{ t('contestRank.history.empty') }}</p>
    <div v-else class="max-h-128 overflow-auto">
      <table class="table table-sm table-pin-rows">
        <thead>
          <tr>
            <th>{{ t('contestRank.history.time') }}</th>
            <th>{{ t('contestRank.history.name') }}</th>
            <th>{{ t('contestRank.history.rank') }}</th>
            <th>{{ t('contestRank.history.action') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="entry in history" :key="entry.id">
            <td class="tabular-nums">{{ new Date(entry.at).toLocaleTimeString(locale) }}</td>
            <td class="max-w-40 truncate" :title="entry.userName">{{ entry.userName }}</td>
            <td>
              {{ entry.from || t('contestRank.history.unset') }} → {{ entry.to || t('contestRank.history.unset') }}
            </td>
            <td>{{ entry.cause }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import type { RankHistoryEntry } from '../composables/useContestRank'

  const { t, locale } = useI18n()

  defineProps<{ history: readonly RankHistoryEntry[] }>()
</script>
