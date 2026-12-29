<!-- products/src/ui/user/QuizChoice/editor/QuizChoiceEditor.vue -->
<template>
  <!-- プレビュー -->
  <QuizChoiceMessagePreview />

  <!-- 表示バリエーション -->
  <DisplayStyleSelector
    :modelValue="quizChoice.component"
    :options="componentOptions"
    @update:modelValue="(val) => update('component', val)"
  />

  <!-- カラー設定 -->
  <SettingItem labelKey="uiSettings.common.color.label">
    <ColorPicker
      :modelValue="quizChoice.color ?? getQuizChoiceDefaultColor(quizChoice.component)"
      @update:modelValue="(val) => update('color', val)"
    />
  </SettingItem>

  <!-- 回答人数 -->
  <SettingItem
    labelKey="uiSettings.quizChoice.showAnswerCount.label"
    descriptionKey="uiSettings.quizChoice.showAnswerCount.description"
  >
    <input
      type="checkbox"
      class="toggle toggle-primary"
      :checked="quizChoice.showAnswerCount"
      @change="(e) => update('showAnswerCount', (e.target as HTMLInputElement).checked)"
    />
  </SettingItem>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { storeToRefs } from 'pinia'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { getQuizChoiceDefaultColor, QuizChoiceSchema, type QuizChoiceType } from '@product/types/ui'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import DisplayStyleSelector from '@/ui/common/DisplayStyleSelector.vue'
  import ColorPicker from '@/editor/parts/ColorPicker/ColorPicker.vue'
  import QuizChoiceMessagePreview from './QuizChoiceMessagePreview.vue'
  import { getQuizChoiceComponent, getQuizChoiceComponentSets } from '../QuizChoiceRegistry'

  const { t } = useI18n()
  const omikujiStore = useOmikujiStore()
  const { data } = storeToRefs(omikujiStore)
  const { updateItemSettings } = omikujiStore

  const quizChoice = computed(() => QuizChoiceSchema.parse(data.value.ui.settings.quizChoice ?? {}))

  const componentOptions = computed(() => {
    const options: Record<string, { label: string; invalid?: boolean }> = {}
    const currentId = quizChoice.value.component
    if (!getQuizChoiceComponent(currentId))
      options[currentId] = { label: t('uiSettings.common.unregistered', { id: currentId }), invalid: true }
    for (const set of Object.values(getQuizChoiceComponentSets())) {
      for (const [id, definition] of Object.entries(set)) options[id] = { label: t(definition.labelKey) }
    }
    return options
  })

  const update = <K extends keyof QuizChoiceType>(field: K, value: QuizChoiceType[K]) => {
    updateItemSettings('quizChoice', { [field]: value })
  }
</script>
