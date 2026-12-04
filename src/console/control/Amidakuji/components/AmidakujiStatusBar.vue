<!-- products/src/console/control/Amidakuji/components/AmidakujiStatusBar.vue -->
<template>
  <div class="flex flex-wrap items-center justify-end gap-3 px-4 pt-3">
    <span class="badge badge-neutral text-xs">
      {{ t('consoleViews.amidakuji.participants', { count: players.length }) }}
    </span>
    <span class="badge text-xs" :class="phase === 'drawn' ? 'badge-success' : 'badge-info'">
      {{ t(`consoleViews.amidakuji.phases.${phase}`) }}
    </span>
    <span v-if="syncError" class="badge badge-error max-w-80 truncate text-xs" :title="syncError">
      {{ t('consoleViews.amidakuji.syncError') }}
    </span>
    <button v-if="phase === 'drawn'" type="button" class="btn btn-warning btn-sm font-bold" @click="resetToRecruiting">
      {{ t('consoleViews.amidakuji.actions.again') }}
    </button>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { useAmidakujiContext } from '../composables/useAmidakujiContext'

  const { t } = useI18n()
  const { phase, players, syncError, resetToRecruiting } = useAmidakujiContext()
</script>
