<!-- products/src/ui/comment/UserComment/UserCommentSelector.vue -->
<template>
  <div :class="useFontFamily(fontFamily)">
    <component :is="currentComponent" v-if="currentComponent" :entries="entries" />
    <div v-else-if="editorPreview && loadError" class="alert alert-error" role="alert">
      {{ $t(loadError.key, { id: loadError.id }) }}
    </div>
  </div>
</template>

<script setup lang="ts">
  import { shallowRef, watch, type Component } from 'vue'
  import type { FontFamilyType } from '@/types/OmikujiData'
  import { useFontFamily } from '@/common/FontFamily/fontFamily'
  import type { UserCommentType } from '@product/types/ui'
  import { getUserCommentComponent } from './UserCommentRegistry'
  import { notifyUserCommentComponentIssue } from './notifyUserCommentComponentIssue'
  import type { UserCommentEntry } from './scripts/userCommentEntries'

  const props = withDefaults(
    defineProps<{
      settings: UserCommentType
      entries: UserCommentEntry[]
      fontFamily?: FontFamilyType
      editorPreview?: boolean
    }>(),
    { editorPreview: false }
  )

  // 未登録・読み込み失敗のときは null のまま(配信画面は無表示。わんコメへ一度だけ通知する)
  const currentComponent = shallowRef<Component | null>(null)
  const loadError = shallowRef<{ key: string; id: string } | null>(null)

  watch(
    () => props.settings.component,
    async (id) => {
      currentComponent.value = null
      loadError.value = null

      const definition = getUserCommentComponent(id)
      if (!definition) {
        loadError.value = { key: 'uiSettings.common.loadError.unregistered', id }
        if (!props.editorPreview) {
          notifyUserCommentComponentIssue(
            id,
            `ユーザーコメントの表示タイプ「${id}」は、このバージョンには含まれていません`
          )
        }
        return
      }

      try {
        const module = await definition.loader()
        if (props.settings.component === id) currentComponent.value = module.default
      } catch (error) {
        if (props.settings.component !== id) return
        console.error(`[UserComment] Component load failed: ${id}`, error)
        loadError.value = { key: 'uiSettings.common.loadError.loadFailed', id }
        if (!props.editorPreview) {
          notifyUserCommentComponentIssue(id, `ユーザーコメントの表示タイプ「${id}」の読み込みに失敗しました`)
        }
      }
    },
    { immediate: true }
  )
</script>
