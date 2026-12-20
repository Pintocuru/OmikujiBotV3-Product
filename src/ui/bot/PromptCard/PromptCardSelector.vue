<!-- products/src/ui/bot/PromptCard/PromptCardSelector.vue -->
<template>
  <div class="relative h-full w-full" :style="resolveFontFamilyStyle(fontFamily)">
    <component
      :is="currentComponent"
      v-if="currentComponent"
      :settings="settings"
      :lines="lines"
      :messageId="messageId"
    />
    <div v-else-if="editorPreview && loadError" class="alert alert-error" role="alert">
      {{ $t(loadError.key, { id: loadError.id }) }}
    </div>
  </div>
</template>

<script setup lang="ts">
  import { shallowRef, watch, type Component } from 'vue'
  import { FontFamilyType } from '@/types/OmikujiData'
  import { resolveFontFamilyStyle } from '@/common/FontFamily/fontFamily'
  import type { PromptCardType } from '@product/types/ui'
  import { getPromptCardComponent } from './PromptCardRegistry'

  const props = withDefaults(
    defineProps<{
      settings: PromptCardType
      lines: string[]
      messageId: string
      fontFamily?: FontFamilyType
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
      const definition = getPromptCardComponent(id)
      if (!definition) {
        console.warn(`[PromptCard] Component not registered: ${id}`)
        loadError.value = { key: 'uiSettings.common.loadError.unregistered', id }
        return
      }
      try {
        const module = await definition.loader()
        if (props.settings.component === id) currentComponent.value = module.default
      } catch (error) {
        if (props.settings.component !== id) return
        console.error(`[PromptCard] Component load failed: ${id}`, error)
        loadError.value = { key: 'uiSettings.common.loadError.loadFailed', id }
      }
    },
    { immediate: true }
  )
</script>
