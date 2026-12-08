<!-- products/src/ui/game/DeadAir/editor/DeadAirPreviewControls.vue -->
<template>
  <div class="flex flex-col gap-1 p-1.5 rounded-box bg-base-200">
    <!-- 残り時間 (警告・危険の見た目の確認用) -->
    <label class="flex items-center gap-2">
      <span class="text-xs opacity-70 w-14">{{ $t('uiSettings.deadAir.preview.time') }}</span>
      <input
        v-model.number="remainSeconds"
        type="range"
        min="0"
        :max="DEAD_AIR_PREVIEW_MAX_SECONDS"
        step="1"
        class="range range-xs flex-1"
      />
    </label>

    <!-- ライフ (0 でゲームオーバー) -->
    <label class="flex items-center gap-2">
      <span class="text-xs opacity-70 w-14">{{ $t('uiSettings.deadAir.preview.lives') }}</span>
      <input
        v-model.number="lives"
        type="range"
        min="0"
        :max="DEAD_AIR_PREVIEW_MAX_LIVES"
        step="1"
        class="range range-xs flex-1"
      />
    </label>

    <!-- ボーナス -->
    <div class="flex items-center gap-2">
      <label class="flex items-center gap-1 w-14">
        <input v-model="bonusEnabled" type="checkbox" class="checkbox checkbox-xs" />
        <span class="text-xs opacity-70">{{ $t('uiSettings.deadAir.preview.bonus') }}</span>
      </label>
      <input
        v-model.number="bonusPercent"
        type="range"
        min="0"
        max="100"
        step="5"
        class="range range-xs flex-1"
        :disabled="!bonusEnabled"
      />
    </div>

    <!-- 表示するカウンター -->
    <label class="flex items-center gap-1">
      <input v-model="counterVisible" type="checkbox" class="checkbox checkbox-xs" />
      <span class="text-xs opacity-70">{{ $t('uiSettings.deadAir.preview.counter') }}</span>
    </label>

    <div class="flex justify-end">
      <button class="btn btn-xs btn-ghost" @click="emit('reset')">
        {{ $t('uiSettings.deadAir.preview.reset') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { DEAD_AIR_PREVIEW_MAX_LIVES, DEAD_AIR_PREVIEW_MAX_SECONDS } from './useDeadAirPreview'

  const remainSeconds = defineModel<number>('remainSeconds', { required: true })
  const lives = defineModel<number>('lives', { required: true })
  const bonusEnabled = defineModel<boolean>('bonusEnabled', { required: true })
  const bonusPercent = defineModel<number>('bonusPercent', { required: true })
  const counterVisible = defineModel<boolean>('counterVisible', { required: true })

  const emit = defineEmits<{ reset: [] }>()
</script>
