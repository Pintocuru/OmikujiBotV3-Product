<!-- products/src/ui/game/EternalDoor/components/EternalDoorProgress.vue -->
<!-- ドアまでの進捗バー。毎フレーム変わるので、このコンポーネントだけが描き直される(HUD・盤面は、変わったときだけ) -->
<template>
  <div class="absolute flex items-center" :style="progressStyle">
    <span class="ed-chip ed-stat" :style="chipStyle"><Footprints :size="iconSize" :stroke-width="3" /></span>
    <div class="ed-bar" :style="barStyle">
      <div class="ed-bar-fill" :style="{ width: `${Math.min(100, source.progress.value * 100)}%` }" />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { Footprints } from '@lucide/vue'
  import type { EternalDoorProgressSource } from '../composables/useEternalDoor'

  const props = defineProps<{
    /** 進捗(0〜1)。Ref をそのまま渡す(親で展開されず、このコンポーネントだけが追いかける) */
    source: EternalDoorProgressSource
    /** 内部解像度 1px あたりの、画面上の px */
    unit: number
  }>()

  const px = (internal: number) => `${(internal * props.unit).toFixed(2)}px`
  const iconSize = computed(() => Math.max(6, Math.round(9 * props.unit * 100) / 100))

  const progressStyle = computed(() => ({ left: px(6), right: px(6), top: px(5), gap: px(4) }))
  const chipStyle = computed(() => ({ fontSize: px(8), padding: `${px(1)} ${px(4)}`, borderRadius: px(2) }))
  const barStyle = computed(() => ({ height: px(7), flex: '1 1 0%', borderWidth: px(1) }))
</script>

<style scoped>
  .ed-chip {
    background: rgba(0, 0, 0, 0.6);
    color: #fff;
    line-height: 1.2;
    white-space: nowrap;
  }
  .ed-stat {
    display: inline-flex;
    align-items: center;
    gap: 0.25em;
  }
  .ed-bar {
    background: rgba(0, 0, 0, 0.55);
    border-style: solid;
    border-color: #fff;
    overflow: hidden;
  }
  .ed-bar-fill {
    height: 100%;
    background: #ffd34d;
  }
</style>
