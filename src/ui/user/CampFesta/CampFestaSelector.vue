<!-- products/src/ui/user/CampFesta/CampFestaSelector.vue -->
<template>
  <div class="relative h-full" :style="resolveFontFamilyStyle(fontFamily)">
    <component
      :is="currentComponent"
      v-if="currentComponent"
      :lists="lists"
      :userLists="userLists"
      :commentLists="commentLists"
      :settings="settings"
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
  import type { CampFestaType } from '@product/types/ui'
  import { getCampFestaComponent } from './CampFestaRegistry'
  import type { CampEntry } from './scripts/campLists'

  const props = withDefaults(
    defineProps<{
      lists: CampEntry[][]
      userLists?: CampEntry[][]
      commentLists?: CampEntry[][]
      settings: CampFestaType
      fontFamily?: FontFamilyType
      editorPreview?: boolean
    }>(),
    { editorPreview: false, userLists: undefined, commentLists: undefined }
  )

  const currentComponent = shallowRef<Component | null>(null)
  const loadError = shallowRef<{ key: string; id: string } | null>(null)

  watch(
    () => props.settings.component,
    async (id) => {
      currentComponent.value = null
      loadError.value = null
      const definition = getCampFestaComponent(id)
      if (!definition) {
        loadError.value = { key: 'uiSettings.common.loadError.unregistered', id }
        return
      }
      try {
        const module = await definition.loader()
        if (props.settings.component === id) currentComponent.value = module.default
      } catch (error) {
        if (props.settings.component !== id) return
        console.error(`[CampFesta] Component load failed: ${id}`, error)
        loadError.value = { key: 'uiSettings.common.loadError.loadFailed', id }
      }
    },
    { immediate: true }
  )
</script>
