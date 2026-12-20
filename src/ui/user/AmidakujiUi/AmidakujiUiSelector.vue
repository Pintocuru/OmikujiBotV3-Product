<!-- products/src/ui/user/AmidakujiUi/AmidakujiUiSelector.vue -->
<!-- 表示専用。募集中は参加者の顔ぶれ、確定後は、Console が選んだコンポーネントで当選者を発表する -->
<template>
  <div class="relative inline-block min-w-80 select-none" :style="resolveFontFamilyStyle(props.fontFamily)">
    <MotionWrapper :visible="view.kind !== 'none'" :motion="settings.animation" :leave-motion="settings.animation">
      <RecruitingBoard
        v-if="view.kind === 'recruiting'"
        :participants="view.participants"
        :participantCount="view.participantCount"
        :label="settings.label"
        :color="settings.color"
      />
      <component
        :is="currentComponent"
        v-else-if="view.kind === 'drawn' && currentComponent"
        :users="users"
        :prizes="prizes"
        :label="settings.label"
        :color="settings.color"
        :drawKey="view.drawKey"
        :waiting="view.waiting"
      />
    </MotionWrapper>
    <div v-if="editorPreview && loadError" class="alert alert-error" role="alert">
      {{ $t(loadError.key, { id: loadError.id }) }}
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, shallowRef, watch, type Component } from 'vue'
  import type { AmidakujiUiType } from '@product/types/ui'
  import type { UserNameType } from '@/types/OmikenComment'
  import type { FontFamilyType } from '@/types/OmikujiData'
  import { resolveFontFamilyStyle } from '@/common/FontFamily/fontFamily'
  import MotionWrapper from '@/ui/common/MotionVariants/MotionWrapper.vue'
  import RecruitingBoard from './components/RecruitingBoard.vue'
  import { getAmidakujiUiComponent } from './AmidakujiUiRegistry'
  import { notifyAmidakujiUiComponentIssue } from './notifyAmidakujiUiComponentIssue'
  import type { AmidakujiRevealView } from './composables/useAmidakujiReveal'

  const props = withDefaults(
    defineProps<{
      settings: AmidakujiUiType
      view: AmidakujiRevealView
      editorPreview?: boolean // エディターのプレビュー(読み込みエラーも出す)
      fontFamily?: FontFamilyType
    }>(),
    { editorPreview: false }
  )

  // 表示コンポーネントの props の形に合わせる (users と prizes は、同じ並び)
  const users = computed<UserNameType[]>(() =>
    props.view.kind === 'drawn'
      ? props.view.winners.map((w) => ({
          userName: w.name,
          userId: w.userId,
          profileImage: w.iconUrl ?? '',
          timestamp: 0,
        }))
      : []
  )
  const prizes = computed(() => (props.view.kind === 'drawn' ? props.view.winners.map((w) => w.prize) : []))

  // Console が選んだコンポーネントの ID (確定後だけ)
  const componentId = computed(() => (props.view.kind === 'drawn' ? props.view.componentId : null))

  // 未登録・読み込み失敗のときは null のまま(配信画面は無表示。わんコメへ一度だけ通知する)
  const currentComponent = shallowRef<Component | null>(null)
  const loadError = shallowRef<{ key: string; id: string } | null>(null)

  watch(
    componentId,
    async (id) => {
      currentComponent.value = null
      loadError.value = null
      if (id === null) return

      const definition = getAmidakujiUiComponent(id)
      if (!definition) {
        loadError.value = { key: 'uiSettings.common.loadError.unregistered', id }
        if (!props.editorPreview) {
          notifyAmidakujiUiComponentIssue(id, `あみだくじの表示タイプ「${id}」は、このバージョンには含まれていません`)
        }
        return
      }

      try {
        const module = await definition.loader()
        if (componentId.value === id) currentComponent.value = module.default
      } catch (error) {
        if (componentId.value !== id) return
        console.error(`[AmidakujiUi] Component load failed: ${id}`, error)
        loadError.value = { key: 'uiSettings.common.loadError.loadFailed', id }
        if (!props.editorPreview) {
          notifyAmidakujiUiComponentIssue(id, `あみだくじの表示タイプ「${id}」の読み込みに失敗しました`)
        }
      }
    },
    { immediate: true }
  )
</script>
