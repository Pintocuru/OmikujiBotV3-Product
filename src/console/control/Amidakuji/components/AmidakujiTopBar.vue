<!-- products/src/console/control/Amidakuji/components/AmidakujiTopBar.vue -->
<template>
  <ToolTopBar :title="t('consoleViews.amidakuji.label')">
    <div class="badge badge-neutral text-xs gap-1">
      {{ t('consoleViews.amidakuji.participants', { count: players.length }) }}
    </div>
    <div class="badge text-xs" :class="phaseBadgeClass">{{ phaseLabel }}</div>

    <template #actions>
      <div class="join">
        <button
          type="button"
          class="btn btn-xs join-item"
          :title="t('consoleViews.amidakuji.zoom.out')"
          @click="zoomOut"
        >
          －
        </button>
        <button
          type="button"
          class="btn btn-xs join-item font-mono"
          :title="t('consoleViews.amidakuji.zoom.reset')"
          @click="resetView"
        >
          {{ zoomPercent }}%
        </button>
        <button type="button" class="btn btn-xs join-item" :title="t('consoleViews.amidakuji.zoom.in')" @click="zoomIn">
          ＋
        </button>
      </div>

      <button v-if="phase === 'setup'" type="button" class="btn btn-xs btn-outline" @click="showSetup = !showSetup">
        {{ showSetup ? t('consoleViews.amidakuji.actions.hideSetup') : t('consoleViews.amidakuji.actions.showSetup') }}
      </button>

      <button
        v-if="phase === 'revealing' && revealMode === 'individual'"
        type="button"
        class="btn btn-xs btn-primary font-bold"
        :disabled="busy"
        @click="nextPlayerReveal"
      >
        {{ t('consoleViews.amidakuji.actions.next') }}
      </button>

      <button
        v-if="phase === 'completed' && !showResult"
        type="button"
        class="btn btn-xs btn-success font-bold"
        @click="showResult = true"
      >
        {{ t('consoleViews.amidakuji.actions.results') }}
      </button>

      <button v-if="phase !== 'setup'" type="button" class="btn btn-xs btn-warning font-bold" @click="resetToSetup">
        {{ t('consoleViews.amidakuji.actions.again') }}
      </button>
    </template>
  </ToolTopBar>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import ToolTopBar from '@/console/parts/ToolTopBar.vue'
  import { useAmidakujiContext } from '../composables/useAmidakujiContext'

  const { t } = useI18n()
  const ctx = useAmidakujiContext()
  const { phase, players, revealMode, showSetup, showResult, nextPlayerReveal, resetToSetup } = ctx
  const { busy } = ctx.anim
  const { zoomPercent, zoomIn, zoomOut, resetView } = ctx.view

  const phaseLabel = computed(() => t(`consoleViews.amidakuji.phases.${phase.value}`))

  const phaseBadgeClass = computed(() => {
    switch (phase.value) {
      case 'setup':
        return 'badge-info'
      case 'revealing':
        return 'badge-warning animate-pulse'
      case 'completed':
        return 'badge-success'
    }
  })
</script>
