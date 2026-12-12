<!-- products/src/console/game/OshikuraChain/components/OshikuraChainMenuToggle.vue -->
<!-- メニューの二択 (モード・コメント)。アイコン付きのボタンが横に並び、ボタンごとの説明をホバー (フォーカス) で出す -->
<template>
  <div class="flex flex-col gap-1">
    <span class="text-sm font-bold">{{ label }}</span>
    <div class="flex w-full gap-2">
      <!-- 左右のボタンは、ツールチップを内側へ伸ばす (スクロール領域の端で切れないように) -->
      <div
        v-for="(option, index) in options"
        :key="option.value"
        class="tooltip tooltip-bottom flex-1"
        :class="index === 0 ? 'tooltip-start' : index === options.length - 1 ? 'tooltip-end' : ''"
      >
        <div :id="`${idPrefix}-${option.value}`" role="tooltip" class="tooltip-content">{{ option.hint }}</div>
        <button
          type="button"
          class="btn btn-sm w-full"
          :class="selected === option.value ? 'btn-primary' : ''"
          :aria-pressed="selected === option.value"
          :aria-describedby="`${idPrefix}-${option.value}`"
          @click="emit('select', option.value)"
        >
          <component :is="option.icon" :size="16" />
          {{ option.label }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts" generic="T extends string">
  import type { Component } from 'vue'

  defineProps<{
    label: string
    selected: T
    /** hint: そのボタンの説明 (ホバーのツールチップ) */
    options: readonly { value: T; icon: Component; label: string; hint: string }[]
    /** aria-describedby 用の id の接頭辞 (画面内で重ならない名前) */
    idPrefix: string
  }>()
  const emit = defineEmits<{ select: [value: T] }>()
</script>
