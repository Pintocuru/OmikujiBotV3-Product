<!-- products/src/console/control/ContestRank/components/HistoryList.vue -->
<!-- 移行の履歴(新しい順) -->
<template>
  <section class="rounded-box bg-base-200 p-3">
    <p v-if="history.length === 0" class="text-sm opacity-60">まだ移行していません</p>
    <div v-else class="max-h-[32rem] overflow-auto">
      <table class="table table-sm table-pin-rows">
        <thead>
          <tr>
            <th>時刻</th>
            <th>名前</th>
            <th>ランク</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="entry in history" :key="entry.id">
            <td class="tabular-nums">{{ new Date(entry.at).toLocaleTimeString('ja-JP') }}</td>
            <td class="max-w-40 truncate" :title="entry.userName">{{ entry.userName }}</td>
            <td>{{ entry.from || '未設定' }} → {{ entry.to || '未設定' }}</td>
            <td>{{ entry.cause }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup lang="ts">
  import type { RankHistoryEntry } from '../composables/useContestRank'

  defineProps<{ history: readonly RankHistoryEntry[] }>()
</script>
