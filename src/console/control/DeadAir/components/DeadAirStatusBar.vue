<!-- products/src/console/control/DeadAir/components/DeadAirStatusBar.vue -->
<template>
  <div class="flex flex-wrap items-center justify-end gap-2 px-4 pt-3">
    <span class="badge text-xs" :class="phaseBadge">{{ t(`deadAir.phases.${phase}`) }}</span>
    <span v-if="!config.online.value" class="badge badge-warning max-w-80 truncate text-xs">
      {{ t('deadAir.statusBar.offline') }}
    </span>
    <span v-if="syncError" class="badge badge-error max-w-80 truncate text-xs" :title="syncError">
      {{ t('deadAir.statusBar.syncError') }}
    </span>
    <span
      v-if="config.loadError.value"
      class="badge badge-warning max-w-80 truncate text-xs"
      :title="config.loadError.value"
    >
      {{ config.loadError.value }}
    </span>
    <span
      v-if="config.saveError.value"
      class="badge badge-error max-w-80 truncate text-xs"
      :title="config.saveError.value"
    >
      {{ config.saveError.value }}
    </span>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useDeadAirContext } from '../composables/useDeadAirContext'

  const { t } = useI18n()
  const { phase, config, syncError } = useDeadAirContext()

  const phaseBadge = computed(
    () =>
      ({
        ready: 'badge-info',
        running: 'badge-success',
        paused: 'badge-warning',
        gameOver: 'badge-error',
      })[phase.value]
  )
</script>
