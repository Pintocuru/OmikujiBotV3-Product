<!-- products/src/console/control/Amidakuji/components/setup/DisplaySection.vue -->
<!-- 発表の表示コンポーネントの選択と、抽選の確定 -->
<template>
  <div class="card flex flex-col gap-2 bg-base-200 p-3 shadow-sm">
    <div class="text-sm font-bold">{{ t('consoleViews.amidakuji.display.title') }}</div>

    <div class="flex items-center justify-between gap-2 text-xs">
      <span>{{ t('consoleViews.amidakuji.display.component') }}</span>
      <select v-model="componentId" class="select select-bordered select-xs max-w-56">
        <option v-for="id in amidakujiComponentIds" :key="id" :value="id">
          {{ t(`uiComponents.amidakujiUi.${id}.label`) }}
        </option>
      </select>
    </div>
    <div class="text-[10px] opacity-60">{{ t('consoleViews.amidakuji.display.requirement') }}</div>

    <div v-if="validationMessage" class="text-xs text-error">{{ validationMessage }}</div>

    <button type="button" class="btn btn-accent btn-sm mt-2 font-bold text-white" :disabled="!canDraw" @click="draw">
      {{ t('consoleViews.amidakuji.display.draw') }}
    </button>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { amidakujiComponentIds } from '../../scripts/requirements'
  import { useAmidakujiContext } from '../../composables/useAmidakujiContext'

  const { t } = useI18n()
  const { componentId, validationMessage, canDraw, draw } = useAmidakujiContext()
</script>
