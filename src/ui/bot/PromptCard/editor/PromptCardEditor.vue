<!-- products/src/ui/bot/PromptCard/editor/PromptCardEditor.vue -->
<template>
  <HudPreview>
    <div class="relative h-64">
      <PromptCardSelector
        editorPreview
        :settings="promptCard"
        :lines="previewLines"
        messageId="preview"
        :fontFamily="fontFamily"
      />
    </div>
  </HudPreview>

  <DisplayStyleSelector
    :modelValue="promptCard.component"
    :options="componentOptions"
    @update:modelValue="(val) => update('component', val)"
  />

  <SettingItem
    labelKey="uiSettings.promptCard.autoHide.label"
    descriptionKey="uiSettings.promptCard.autoHide.description"
    :showReset="true"
    @reset="resetField('autoHide')"
  >
    <label class="flex items-center cursor-pointer">
      <input
        type="checkbox"
        class="toggle toggle-primary"
        :checked="promptCard.autoHide"
        @change="(e) => update('autoHide', (e.target as HTMLInputElement).checked)"
      />
      <span class="ml-2">
        {{ t(promptCard.autoHide ? 'uiSettings.promptCard.autoHide.on' : 'uiSettings.promptCard.autoHide.off') }}
      </span>
    </label>
  </SettingItem>

  <SettingItem labelKey="uiSettings.common.bubbleMotion.label" :showReset="true" @reset="resetField('motion')">
    <select
      :value="promptCard.motion"
      @change="(e) => update('motion', (e.target as HTMLSelectElement).value as EnterMotionType)"
      class="select w-full max-w-xs"
    >
      <option v-for="key in enterMotions" :key="key" :value="key">
        {{ t(`mapText.enterMotion.${key}.label`) }}
      </option>
    </select>
  </SettingItem>

  <SettingItem labelKey="uiSettings.common.color.label">
    <ColorPicker :modelValue="promptCard.color" @update:modelValue="(val) => update('color', val)" />
  </SettingItem>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { storeToRefs } from 'pinia'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { PromptCardSchema, type PromptCardType } from '@product/types/ui'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import DisplayStyleSelector from '@/ui/common/DisplayStyleSelector.vue'
  import ColorPicker from '@/editor/parts/ColorPicker/ColorPicker.vue'
  import { enterMotions, type EnterMotionType } from '@/types/OmikujiData'
  import PromptCardSelector from '../PromptCardSelector.vue'
  import { getPromptCardComponent, getPromptCardComponentSets } from '../PromptCardRegistry'

  const { t } = useI18n()
  const omikujiStore = useOmikujiStore()
  const { data } = storeToRefs(omikujiStore)
  const { updateItemSettings } = omikujiStore

  const fontFamily = computed(() => data.value.ui.fontFamily)
  // slotReel選択時はリールのサンプル絵柄、それ以外は2行発表のサンプル文言
  const previewLines = computed(() =>
    promptCard.value.component === 'slotReel'
      ? ['7', '🍒', 'BAR', '🔔', '7', '🍋', '💎', '🍒']
      : [t('uiSettings.promptCard.sampleLine1'), t('uiSettings.promptCard.sampleLine2')]
  )
  const promptCard = computed(() => PromptCardSchema.parse(data.value.ui.settings.promptCard ?? {}))

  const componentOptions = computed(() => {
    const options: Record<string, { label: string; invalid?: boolean }> = {}
    const currentId = promptCard.value.component
    if (!getPromptCardComponent(currentId))
      options[currentId] = { label: t('uiSettings.common.unregistered', { id: currentId }), invalid: true }
    for (const set of Object.values(getPromptCardComponentSets())) {
      for (const [id, definition] of Object.entries(set)) options[id] = { label: t(definition.labelKey) }
    }
    return options
  })

  const update = <K extends keyof PromptCardType>(field: K, value: PromptCardType[K]) => {
    updateItemSettings('promptCard', { [field]: value })
  }
  const resetField = (field: keyof PromptCardType) => update(field, PromptCardSchema.parse({})[field])
</script>
