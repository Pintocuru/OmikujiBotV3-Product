<!-- products/src/ui/counter/SnipeTimer/SnipeTimerSelector.vue -->
<template>
  <!-- 左クリック: 開始・一時停止・再開 / 右クリック: リセット(停止中のみ) -->
  <div
    class="inline-block cursor-pointer select-none"
    :style="resolveFontFamilyStyle(props.fontFamily)"
    @click="emit('toggle')"
    @contextmenu.prevent="emit('reset')"
  >
    <MotionWrapper
      :visible="editorPreview || state.isVisible"
      :motion="settings.animation"
      :leave-motion="settings.animation"
    >
      <component
        :is="currentComponent"
        v-if="currentComponent"
        :state="state"
        :digits="digits"
        :color="settings.color"
      />
    </MotionWrapper>
    <div v-if="editorPreview && loadError" class="alert alert-error" role="alert">
      {{ $t(loadError.key, { id: loadError.id }) }}
    </div>
  </div>
</template>

<script setup lang="ts">
  import { shallowRef, watch, type Component } from 'vue'
  import type { SnipeTimerType } from '@product/types/ui'
  import type { FontFamilyType } from '@/types/OmikujiData'
  import { resolveFontFamilyStyle } from '@/common/FontFamily/fontFamily'
  import MotionWrapper from '@/ui/common/MotionVariants/MotionWrapper.vue'
  import { getSnipeTimerComponent } from './SnipeTimerRegistry'
  import { notifySnipeTimerComponentIssue } from './notifySnipeTimerComponentIssue'
  import type { SnipeTimerState } from './types'

  const props = withDefaults(
    defineProps<{
      settings: SnipeTimerType
      state: SnipeTimerState
      digits: number[]
      editorPreview?: boolean // エディターのプレビュー(常に表示し、読み込みエラーも出す)
      fontFamily?: FontFamilyType
    }>(),
    { editorPreview: false }
  )

  const emit = defineEmits<{ toggle: []; reset: [] }>()

  // 未登録・読み込み失敗のときは null のまま(配信画面は無表示。わんコメへ一度だけ通知する)
  const currentComponent = shallowRef<Component | null>(null)
  const loadError = shallowRef<{ key: string; id: string } | null>(null)

  watch(
    () => props.settings.component,
    async (id) => {
      currentComponent.value = null
      loadError.value = null

      const definition = getSnipeTimerComponent(id)
      if (!definition) {
        loadError.value = { key: 'uiSettings.common.loadError.unregistered', id }
        if (!props.editorPreview) {
          notifySnipeTimerComponentIssue(
            id,
            `スナイプタイマーの表示タイプ「${id}」は、このバージョンには含まれていません`
          )
        }
        return
      }

      try {
        const module = await definition.loader()
        if (props.settings.component === id) currentComponent.value = module.default
      } catch (error) {
        if (props.settings.component !== id) return
        console.error(`[SnipeTimer] Component load failed: ${id}`, error)
        loadError.value = { key: 'uiSettings.common.loadError.loadFailed', id }
        if (!props.editorPreview) {
          notifySnipeTimerComponentIssue(id, `スナイプタイマーの表示タイプ「${id}」の読み込みに失敗しました`)
        }
      }
    },
    { immediate: true }
  )
</script>
