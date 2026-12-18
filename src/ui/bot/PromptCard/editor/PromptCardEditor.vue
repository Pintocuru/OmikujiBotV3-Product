<!-- products/src/ui/bot/PromptCard/editor/PromptCardEditor.vue -->
<template>
  <HudPreview>
    <div class="relative h-64">
      <PromptCardSelector
        editorPreview
        :settings="promptCard"
        :line1="t('uiSettings.promptCard.sampleLine1')"
        :line2="t('uiSettings.promptCard.sampleLine2')"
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
    labelKey="uiSettings.promptCard.displaySeconds.label"
    descriptionKey="uiSettings.promptCard.displaySeconds.description"
    :showReset="true"
    @reset="resetField('displaySeconds')"
  >
    <div class="flex items-center gap-4">
      <input
        type="range"
        min="0"
        max="60"
        step="1"
        class="range range-primary flex-1"
        :value="promptCard.displaySeconds"
        @input="(e) => update('displaySeconds', Number((e.target as HTMLInputElement).value))"
      />
      <div class="w-24 text-right">
        {{
          promptCard.displaySeconds === 0
            ? t('uiSettings.promptCard.displaySeconds.unlimited')
            : t('uiSettings.promptCard.displaySeconds.unit', { seconds: promptCard.displaySeconds })
        }}
      </div>
    </div>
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
  import PromptCardSelector from '../PromptCardSelector.vue'
  import { getPromptCardComponent, getPromptCardComponentSets } from '../PromptCardRegistry'

  const { t } = useI18n()
  const omikujiStore = useOmikujiStore()
  const { data } = storeToRefs(omikujiStore)
  const { updateItemSettings } = omikujiStore

  const fontFamily = computed(() => data.value.ui.fontFamily)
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
