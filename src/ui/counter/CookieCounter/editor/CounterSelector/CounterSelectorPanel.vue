<!-- products/src/ui/counter/CookieCounter/editor/CounterSelector/CounterSelectorPanel.vue -->
<template>
  <!-- 標準カウンター -->
  <SettingItem
    labelKey="uiSettings.counterSelector.default.label"
    descriptionKey="uiSettings.counterSelector.default.description"
    :showReset="true"
    @reset="emit('reset', 'default')"
  >
    <div class="flex flex-wrap gap-2">
      <div
        v-for="key in streamDefaultKeyLabels"
        :key="key"
        class="badge cursor-pointer"
        :class="isSelected('default', key) ? 'badge-primary' : 'badge-outline'"
        @click="toggleDefault(key)"
      >
        {{ t(`uiSettings.counterSelector.default.options.${key}`) }}
      </div>
    </div>
  </SettingItem>

  <!-- 評価ブロックカウンター -->
  <CounterVariableSection
    :counters="counters"
    :addDisabled="counterCount >= maxCounters"
    @add="emit('add', $event)"
    @remove="emit('remove', $event)"
    @update="emit('update', $event)"
  />

  <!-- 表示順 -->
  <CounterOrderSection
    :counters="counters"
    :maxCounters="maxCounters"
    @remove="emit('remove', $event)"
    @reorder="emit('reorder', $event)"
  />
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { streamDefaultKeyLabels, StreamDefaultKey } from '@product/types/ui'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import CounterVariableSection from './CounterVariableSection.vue'
  import CounterOrderSection from './CounterOrderSection.vue'
  import type { CounterItem } from './counterTypes'

  const { t } = useI18n()

  const props = defineProps<{
    counters: CounterItem[]
    maxCounters: number
  }>()

  const emit = defineEmits<{
    add: [item: Omit<CounterItem, 'id'>]
    remove: [id: string]
    reset: [type: 'default' | 'event']
    reorder: [items: CounterItem[]]
    update: [payload: { id: string; patch: { target: string; label: string } }]
  }>()

  const counterCount = computed(() => props.counters.length)

  const isSelected = (type: CounterItem['type'], target: string) =>
    props.counters.some((c) => c.type === type && c.target === target)

  const isDisabled = (type: CounterItem['type'], target: string) =>
    !isSelected(type, target) && counterCount.value >= props.maxCounters

  const toggleDefault = (target: StreamDefaultKey) => {
    const found = props.counters.find((c) => c.type === 'default' && c.target === target)
    if (found) {
      emit('remove', found.id)
    } else if (!isDisabled('default', target)) {
      emit('add', { type: 'default', target, label: t(`uiSettings.counterSelector.default.options.${target}`) })
    }
  }
</script>
