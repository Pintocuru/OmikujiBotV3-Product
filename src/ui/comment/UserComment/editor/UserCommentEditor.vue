<!-- products/src/ui/comment/UserComment/editor/UserCommentEditor.vue -->
<template>
  <!-- サンプル表示 -->
  <HudPreview>
    <UserCommentSelector
      :settings="userComment"
      :entries="previewEntries"
      :fontFamily="data.ui.fontFamily"
      editorPreview
    />
  </HudPreview>

  <!-- コンポーネント選択 -->
  <DisplayStyleSelector
    :modelValue="userComment.component"
    :options="componentOptions"
    @update:modelValue="(val) => update('component', val)"
  />

  <!-- 名前の表示 -->
  <SettingItem
    labelKey="uiSettings.userComment.nameMode.label"
    descriptionKey="uiSettings.userComment.nameMode.description"
  >
    <div class="flex flex-wrap gap-2">
      <div
        v-for="mode in userCommentNameModes"
        :key="mode"
        class="badge badge-lg cursor-pointer whitespace-nowrap"
        :class="userComment.nameMode === mode ? 'badge-primary' : 'badge-outline'"
        @click="update('nameMode', mode)"
      >
        {{ t(`uiSettings.userComment.nameMode.options.${mode}`) }}
      </div>
    </div>
  </SettingItem>

  <!-- 表示件数 -->
  <SettingItem
    labelKey="uiSettings.userComment.maxItems.label"
    descriptionKey="uiSettings.userComment.maxItems.description"
    :showReset="true"
    @reset="resetField('maxItems')"
  >
    <input
      type="number"
      min="1"
      :max="USER_COMMENT_MAX_ITEMS"
      class="input input-bordered w-24"
      :value="userComment.maxItems"
      @input="(e) => update('maxItems', Number((e.target as HTMLInputElement).value))"
    />
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import {
    USER_COMMENT_MAX_ITEMS,
    UserCommentSchema,
    userCommentNameModes,
    type UserCommentType,
  } from '@product/types/ui'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import DisplayStyleSelector from '@/ui/common/DisplayStyleSelector.vue'
  import UserCommentSelector from '../UserCommentSelector.vue'
  import { getUserCommentComponent, getUserCommentComponentSets } from '../UserCommentRegistry'
  import { resolveCommentName, resolveCommentTitle } from '../scripts/userCommentName'

  const { t } = useI18n()

  const omikujiStore = useOmikujiStore()
  const { data } = storeToRefs(omikujiStore)
  const { updateItemSettings } = omikujiStore

  const userComment = computed(() => UserCommentSchema.parse(data.value.ui.settings.userComment ?? {}))

  // 登録済みコンポーネントの選択肢(選択中の ID が未登録なら、その旨を先頭に出す)
  const currentDefinition = computed(() => getUserCommentComponent(userComment.value.component))
  const componentOptions = computed(() => {
    const options: Record<string, { label: string; invalid?: boolean }> = {}
    const currentId = userComment.value.component
    if (!currentDefinition.value)
      options[currentId] = { label: t('uiSettings.common.unregistered', { id: currentId }), invalid: true }
    for (const set of Object.values(getUserCommentComponentSets())) {
      for (const [id, definition] of Object.entries(set)) options[id] = { label: t(definition.labelKey) }
    }
    return options
  })

  // 更新・リセット
  const update = <K extends keyof UserCommentType>(field: K, value: UserCommentType[K]) => {
    updateItemSettings('userComment', { [field]: value })
  }
  const resetField = (field: keyof UserCommentType) => {
    update(field, UserCommentSchema.parse({})[field])
  }

  // --- プレビュー用のサンプル(表示件数・名前の設定に合わせて変わる) ---
  const samples: {
    userName: string
    userId: string
    title: string
    comment: string
    reply: string
  }[] = [
    {
      userName: 'たろう',
      userId: 'sample-1',
      title: '隊長',
      comment: 'おみくじ',
      reply: 'たろうさんの運勢は【大吉】',
    },
    {
      userName: 'はなこ',
      userId: 'sample-2',
      title: '',
      comment: 'おみくじ',
      reply: 'はなこさんの運勢は【中吉】',
    },
    {
      userName: 'ゆうた',
      userId: 'sample-3',
      title: '新人',
      comment: '運勢おねがいします',
      reply: 'ゆうたさんの運勢は【吉】',
    },
    {
      userName: 'たろう',
      userId: 'sample-1',
      title: '隊長',
      comment: 'もう一回',
      reply: 'たろうさんの運勢は【凶】',
    },
  ]
  const previewEntries = computed(() =>
    samples
      .map((s, i) => ({
        id: `preview-${i}`,
        name: resolveCommentName(s, userComment.value.nameMode),
        title: resolveCommentTitle(s.title),
        comment: s.comment,
        reply: s.reply,
      }))
      .slice(-userComment.value.maxItems)
  )
</script>
