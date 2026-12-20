<!-- products/src/ui/bot/LiveClock/LiveClockSelector.vue -->
<template>
  <div
    v-if="currentComponent"
    class="bg-base-100 transparent-bg overflow-hidden"
    :style="resolveFontFamilyStyle(fontFamily)"
  >
    <component
      :is="currentComponent"
      :settings="settings"
      :slot-message="slotMessage"
      :is-mounted="isMounted"
      :is-flipped="isFlipped"
      :current-msg="currentMsg"
    />
  </div>
  <div v-else-if="editorPreview && loadError" class="alert alert-error" role="alert">
    {{ $t(loadError.key, { id: loadError.id }) }}
  </div>
</template>

<script setup lang="ts">
  import { shallowRef, watch, type Component } from 'vue'
  import type { FontFamilyType } from '@/types/OmikujiData'
  import type { LiveClockType } from '@product/types/ui'
  import { resolveFontFamilyStyle } from '@/common/FontFamily/fontFamily'
  import { getLiveClockComponent } from './LiveClockRegistry'
  import { notifyLiveClockComponentIssue } from './notifyLiveClockComponentIssue'

  const props = withDefaults(
    defineProps<{
      settings: LiveClockType
      slotMessage: string
      isMounted: boolean
      isFlipped: boolean
      currentMsg: string
      fontFamily?: FontFamilyType
      editorPreview?: boolean
    }>(),
    { fontFamily: undefined, editorPreview: false }
  )

  // 未登録・読み込み失敗のときは null のまま(配信画面は無表示。わんコメへ一度だけ通知する)
  const currentComponent = shallowRef<Component | null>(null)
  const loadError = shallowRef<{ key: string; id: string } | null>(null)

  watch(
    () => props.settings.component,
    async (id) => {
      currentComponent.value = null
      loadError.value = null

      const definition = getLiveClockComponent(id)
      if (!definition) {
        loadError.value = { key: 'uiSettings.common.loadError.unregistered', id }
        if (!props.editorPreview) {
          notifyLiveClockComponentIssue(id, `ライブクロックの表示タイプ「${id}」は、このバージョンには含まれていません`)
        }
        return
      }

      try {
        const module = await definition.loader()
        if (props.settings.component === id) currentComponent.value = module.default
      } catch (error) {
        if (props.settings.component !== id) return
        console.error(`[LiveClock] Component load failed: ${id}`, error)
        loadError.value = { key: 'uiSettings.common.loadError.loadFailed', id }
        if (!props.editorPreview) {
          notifyLiveClockComponentIssue(id, `ライブクロックの表示タイプ「${id}」の読み込みに失敗しました`)
        }
      }
    },
    { immediate: true }
  )
</script>
