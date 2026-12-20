<!-- products/src/ui/counter/LifeHourglass/LifeHourglassSelector.vue -->
<template>
  <div class="relative" :style="resolveFontFamilyStyle(props.fontFamily)">
    <component
      :is="currentComponent"
      v-if="currentComponent"
      :grains="grains"
      :color="settings.color"
      :giftPulse="giftPulse"
      :viewer="viewer"
      :giftTotal="giftTotal"
      :streamSeconds="streamSeconds"
      :fontFamily="fontFamily"
    />
    <div v-else-if="editorPreview && loadError" class="alert alert-error" role="alert">
      {{ $t(loadError.key, { id: loadError.id }) }}
    </div>
  </div>
</template>

<script setup lang="ts">
  import { shallowRef, watch, type Component } from 'vue'
  import type { LifeHourglassType } from '@product/types/ui'
  import { getLifeHourglassComponent } from './LifeHourglassRegistry'
  import { notifyLifeHourglassComponentIssue } from './notifyLifeHourglassComponentIssue'
  import { resolveFontFamilyStyle } from '@/common/FontFamily/fontFamily'
  import { FontFamilyType } from '@/types/OmikujiData'

  const props = withDefaults(
    defineProps<{
      settings: LifeHourglassType
      grains: number // 表示する砂粒
      giftPulse?: number // ギフトで砂粒が増えた回数(落ちる演出用)
      viewer?: number // 現在の同時接続数
      giftTotal?: number // ギフト合計(円)
      streamSeconds?: number // 配信時間(秒)
      editorPreview?: boolean
      fontFamily?: FontFamilyType
    }>(),
    { giftPulse: 0, viewer: 0, giftTotal: 0, streamSeconds: 0, editorPreview: false }
  )

  // 未登録・読み込み失敗のときは null のまま(配信画面は無表示。わんコメへ一度だけ通知する)
  const currentComponent = shallowRef<Component | null>(null)
  const loadError = shallowRef<{ key: string; id: string } | null>(null)

  watch(
    () => props.settings.component,
    async (id) => {
      currentComponent.value = null
      loadError.value = null

      const definition = getLifeHourglassComponent(id)
      if (!definition) {
        loadError.value = { key: 'uiSettings.common.loadError.unregistered', id }
        if (!props.editorPreview) {
          notifyLifeHourglassComponentIssue(id, `命の砂時計の表示タイプ「${id}」は、このバージョンには含まれていません`)
        }
        return
      }

      try {
        const module = await definition.loader()
        if (props.settings.component === id) currentComponent.value = module.default
      } catch (error) {
        if (props.settings.component !== id) return
        console.error(`[LifeHourglass] Component load failed: ${id}`, error)
        loadError.value = { key: 'uiSettings.common.loadError.loadFailed', id }
        if (!props.editorPreview) {
          notifyLifeHourglassComponentIssue(id, `命の砂時計の表示タイプ「${id}」の読み込みに失敗しました`)
        }
      }
    },
    { immediate: true }
  )
</script>
