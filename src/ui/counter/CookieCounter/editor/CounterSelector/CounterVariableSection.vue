<!-- products/src/ui/counter/CookieCounter/editor/CounterSelector/CounterVariableSection.vue -->
<template>
  <SettingItem
    labelKey="uiSettings.counterSelector.variable.label"
    descriptionKey="uiSettings.counterSelector.variable.description"
  >
    <div class="flex flex-col gap-3">
      <!-- 追加フォーム -->
      <div class="flex flex-wrap gap-2 items-end">
        <div class="form-control">
          <label class="label"
            ><span class="label-text-alt">{{ $t('uiSettings.counterSelector.form.variableName') }}</span></label
          >
          <input
            v-model="variableInput.target"
            type="text"
            :placeholder="$t('uiSettings.counterSelector.form.variablePlaceholder')"
            class="input input-bordered input-sm w-32"
          />
        </div>
        <div class="form-control">
          <label class="label"
            ><span class="label-text-alt">{{ $t('uiSettings.counterSelector.form.displayName') }}</span></label
          >
          <input
            v-model="variableInput.label"
            type="text"
            :placeholder="$t('uiSettings.counterSelector.form.displayPlaceholder')"
            class="input input-bordered input-sm w-32"
          />
        </div>
        <button
          class="btn btn-sm btn-primary"
          :disabled="!variableInput.target || !variableInput.label || addDisabled"
          @click="addVariable"
        >
          {{ $t('uiSettings.counterSelector.form.add') }}
        </button>
      </div>

      <!-- 登録済み一覧 -->
      <div class="flex flex-col gap-2">
        <template v-for="c in variableItems" :key="c.id">
          <!-- 編集モード -->
          <div v-if="editingId === c.id" class="flex flex-wrap gap-2 items-end">
            <div class="form-control">
              <label class="label"
                ><span class="label-text-alt">{{ $t('uiSettings.counterSelector.form.variableName') }}</span></label
              >
              <input
                v-model="editingInput.target"
                type="text"
                class="input input-bordered input-sm w-32"
                @keyup.enter="commitEdit"
                @keyup.esc="cancelEdit"
              />
            </div>
            <div class="form-control">
              <label class="label"
                ><span class="label-text-alt">{{ $t('uiSettings.counterSelector.form.displayName') }}</span></label
              >
              <input
                v-model="editingInput.label"
                type="text"
                class="input input-bordered input-sm w-32"
                @keyup.enter="commitEdit"
                @keyup.esc="cancelEdit"
              />
            </div>
            <button class="btn btn-sm btn-success" @click="commitEdit">
              {{ $t('uiSettings.counterSelector.form.save') }}
            </button>
            <button class="btn btn-sm btn-ghost" @click="cancelEdit">
              {{ $t('uiSettings.counterSelector.form.cancel') }}
            </button>
          </div>

          <!-- 表示モード -->
          <div v-else class="badge badge-accent gap-2">
            <button class="btn btn-ghost btn-xs px-0 min-h-0 h-auto" @click="startEdit(c)">
              <Pencil class="w-3 h-3" />
            </button>
            {{ c.label }} ({{ c.target }})
            <button class="btn btn-ghost btn-xs px-0 min-h-0 h-auto" @click="emit('remove', c.id)">
              <X class="w-3 h-3" />
            </button>
          </div>
        </template>
      </div>
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { reactive, ref, computed } from 'vue'
  import { Pencil, X } from '@lucide/vue'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import type { CounterItem } from './counterTypes'

  const props = defineProps<{
    counters: CounterItem[]
    addDisabled: boolean // maxCounters 到達時
  }>()

  const emit = defineEmits<{
    add: [item: Omit<CounterItem, 'id'>]
    remove: [id: string]
    update: [payload: { id: string; patch: { target: string; label: string } }]
  }>()

  const variableInput = reactive({ target: '', label: '' })
  const editingId = ref<string | null>(null)
  const editingInput = reactive({ target: '', label: '' })

  const variableItems = computed(() => props.counters.filter((c) => c.type === 'variable'))

  const addVariable = () => {
    if (!variableInput.target || !variableInput.label || props.addDisabled) return
    emit('add', { type: 'variable', target: variableInput.target, label: variableInput.label })
    variableInput.target = ''
    variableInput.label = ''
  }

  const startEdit = (c: CounterItem) => {
    editingId.value = c.id
    editingInput.target = c.target
    editingInput.label = c.label ?? ''
  }

  const commitEdit = () => {
    if (!editingId.value || !editingInput.target || !editingInput.label) return
    emit('update', { id: editingId.value, patch: { target: editingInput.target, label: editingInput.label } })
    editingId.value = null
  }

  const cancelEdit = () => {
    editingId.value = null
  }
</script>
