<!-- products/src/ui/user/QuizChoice/QuizChoiceSelector.vue -->
<template>
  <div class="relative h-full w-full">
    <component
      :is="currentComponent"
      v-if="currentComponent"
      :settings="settings"
      :data="data"
      :counts="settings.showAnswerCount ? counts : undefined"
    />
    <div v-else-if="editorPreview && loadError" class="alert alert-error" role="alert">
      {{ $t(loadError.key, { id: loadError.id }) }}
    </div>
  </div>
</template>

<script setup lang="ts">
  import { shallowRef, watch, type Component } from 'vue'
  import type { QuizChoiceData, QuizChoiceType } from '@product/types/ui'
  import { getQuizChoiceComponent } from './QuizChoiceRegistry'

  const props = withDefaults(
    defineProps<{
      data: QuizChoiceData
      settings: QuizChoiceType
      counts?: number[]
      editorPreview?: boolean
    }>(),
    { editorPreview: false }
  )

  const currentComponent = shallowRef<Component | null>(null)
  const loadError = shallowRef<{ key: string; id: string } | null>(null)

  watch(
    () => props.settings.component,
    async (id) => {
      currentComponent.value = null
      loadError.value = null
      const definition = getQuizChoiceComponent(id)
      if (!definition) {
        console.warn(`[QuizChoice] Component not registered: ${id}`)
        loadError.value = { key: 'uiSettings.common.loadError.unregistered', id }
        return
      }
      try {
        const module = await definition.loader()
        if (props.settings.component === id) currentComponent.value = module.default
      } catch (error) {
        if (props.settings.component !== id) return
        console.error(`[QuizChoice] Component load failed: ${id}`, error)
        loadError.value = { key: 'uiSettings.common.loadError.loadFailed', id }
      }
    },
    { immediate: true }
  )
</script>
