<!-- products/src/ui/user/CampFesta/editor/CampFestaEditor.vue -->
<template>
  <HudPreview>
    <CampFestaSelector
      :lists="previewLists"
      :userLists="previewUserLists"
      :commentLists="previewCommentLists"
      :settings="campFesta"
      :fontFamily="fontFamily"
      editorPreview
    />

    <!-- 右下HUD: プレビューへユーザー/コメントを追加する -->
    <template #hud>
      <div class="flex gap-2">
        <button
          type="button"
          class="btn btn-square btn-xs btn-primary"
          :title="t('uiSettings.campFesta.preview.addUser')"
          :aria-label="t('uiSettings.campFesta.preview.addUser')"
          @click="addPreviewUser"
        >
          <UserPlus class="h-4 w-4" />
        </button>
        <button
          type="button"
          class="btn btn-square btn-xs btn-secondary"
          :title="t('uiSettings.campFesta.preview.addComment')"
          :aria-label="t('uiSettings.campFesta.preview.addComment')"
          @click="addPreviewComment"
        >
          <MessageSquarePlus class="h-4 w-4" />
        </button>
        <button
          type="button"
          class="btn btn-square btn-xs btn-warning"
          :title="t('uiSettings.campFesta.preview.reset')"
          :aria-label="t('uiSettings.campFesta.preview.reset')"
          @click="resetPreview"
        >
          <RotateCcw class="h-4 w-4" />
        </button>
      </div>
    </template>
  </HudPreview>

  <!-- コンポーネント -->
  <DisplayStyleSelector
    :modelValue="campFesta.component"
    :options="componentOptions"
    @update:modelValue="updateComponent"
  />

  <!-- コメントリストにするか -->
  <SettingItem
    v-if="!isFesComments"
    labelKey="uiSettings.campFesta.isCommentList.label"
    descriptionKey="uiSettings.campFesta.isCommentList.description"
  >
    <input
      type="checkbox"
      class="toggle toggle-primary"
      :checked="campFesta.isCommentList"
      @change="(e) => update('isCommentList', (e.target as HTMLInputElement).checked)"
    />
  </SettingItem>

  <!-- タグキー -->
  <SettingItem labelKey="uiSettings.campFesta.tagKey.label" descriptionKey="uiSettings.campFesta.tagKey.description">
    <input
      type="text"
      class="input w-40"
      :value="campFesta.tagKey"
      @input="(e) => update('tagKey', (e.target as HTMLInputElement).value)"
    />
  </SettingItem>

  <!-- 追加情報のタグキー -->
  <SettingItem
    labelKey="uiSettings.campFesta.itemTagKey.label"
    descriptionKey="uiSettings.campFesta.itemTagKey.description"
  >
    <input
      type="text"
      class="input w-40"
      :value="campFesta.itemTagKey"
      @input="(e) => update('itemTagKey', (e.target as HTMLInputElement).value)"
    />
  </SettingItem>

  <!-- グループ数 -->
  <SettingItem
    labelKey="uiSettings.campFesta.groupCount.label"
    descriptionKey="uiSettings.campFesta.groupCount.description"
  >
    <div class="join">
      <button
        v-for="n in [1, 2, 3, 4]"
        :key="n"
        type="button"
        class="btn join-item"
        :class="campFesta.values.length === n ? 'btn-accent' : ''"
        @click="updateGroupCount(n)"
      >
        {{ n }}
      </button>
    </div>
  </SettingItem>

  <!-- リストごとのタグ -->
  <SettingItem labelKey="uiSettings.campFesta.values.label" descriptionKey="uiSettings.campFesta.values.description">
    <div class="flex gap-2">
      <input
        v-for="(value, i) in campFesta.values"
        :key="i"
        type="text"
        class="input w-32"
        :value="value"
        @input="(e) => updateValue(i, (e.target as HTMLInputElement).value)"
      />
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed, ref } from 'vue'
  import { storeToRefs } from 'pinia'
  import { MessageSquarePlus, RotateCcw, UserPlus } from '@lucide/vue'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { CampFestaSchema, type CampFestaType } from '@product/types/ui'
  import { getCampFestaComponent, getCampFestaComponentSets } from '../CampFestaRegistry'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import DisplayStyleSelector from '@/ui/common/DisplayStyleSelector.vue'
  import CampFestaSelector from '@product/ui/user/CampFesta/CampFestaSelector.vue'
  import {
    buildCampCommentLists,
    buildCampLists,
    buildCampUserLists,
  } from '@product/ui/user/CampFesta/scripts/campLists'
  import { getAvatarUrl } from '@/common/DiceBear/getAvatarUrl'
  import { generateDummyUserStats, pickTestComment } from '@/common/MockUser'
  import type { UserStatsRecord } from '@/types/api'
  import type { OmikenCommentType } from '@/types/OmikenComment'

  const { t, locale } = useI18n()
  const omikujiStore = useOmikujiStore()
  const { data } = storeToRefs(omikujiStore)
  const { updateItemSettings } = omikujiStore
  const fontFamily = computed(() => data.value.ui.fontFamily)
  const campFesta = computed(() => CampFestaSchema.parse(data.value.ui.settings.campFesta ?? {}))
  const isFesComments = computed(() => campFesta.value.component === 'fesComments')
  // プレビュー: MockUserのダミーユーザーにDiceBearアバターを付け、valuesへ順番に割り当てる
  type PreviewUser = { user: UserStatsRecord; groupIndex: number }
  const previewUsers = ref<PreviewUser[]>([])
  const previewComments = ref<OmikenCommentType[]>([])
  let previewSeq = 0
  const previewLocale = () => (locale.value === 'en' ? 'en' : 'ja')

  const makePreviewUser = (): PreviewUser => {
    const groupIndex = previewSeq % campFesta.value.values.length
    const dummy = generateDummyUserStats(1, previewLocale())[0]
    previewSeq++
    return {
      groupIndex,
      user: {
        ...dummy,
        userId: `preview-${previewSeq}`,
        profileImage: getAvatarUrl(dummy.userName),
        lastVisit: Date.now() + previewSeq,
      },
    }
  }
  const makePreviewComment = (entry: PreviewUser): OmikenCommentType => {
    previewSeq++
    return {
      id: `preview-comment-${previewSeq}`,
      userId: entry.user.userId,
      userName: entry.user.userName,
      profileImage: entry.user.profileImage,
      timestamp: Date.now(),
      comment: pickTestComment('all', undefined, previewLocale()),
    } as OmikenCommentType
  }
  const seedPreview = () => {
    previewUsers.value = []
    previewComments.value = []
    // 各グループに2人ずつ入り、最新コメントも見える状態から始める
    const seeded: PreviewUser[] = []
    for (let i = 0; i < campFesta.value.values.length * 2; i++) seeded.push(makePreviewUser())
    previewUsers.value = seeded
    previewComments.value = seeded.filter((_, i) => i % 2 === 0).map(makePreviewComment)
  }
  seedPreview()

  const addPreviewUser = () => {
    previewUsers.value = [...previewUsers.value, makePreviewUser()]
  }
  const addPreviewComment = () => {
    // 既存のプレビューユーザーからランダムに選んでコメントさせる(いなければ1人追加)
    if (previewUsers.value.length === 0) addPreviewUser()
    const entry = previewUsers.value[Math.floor(Math.random() * previewUsers.value.length)]
    previewComments.value = [...previewComments.value, makePreviewComment(entry)]
  }
  const resetPreview = () => seedPreview()

  // グループ数が変わっても振り分けが追随するよう、タグは現在のvaluesから組み立てる
  const previewUserRecords = computed<UserStatsRecord[]>(() =>
    previewUsers.value.map(({ user, groupIndex }) => ({
      ...user,
      tags: { [campFesta.value.tagKey]: campFesta.value.values[groupIndex % campFesta.value.values.length] },
    }))
  )
  const previewUserLists = computed(() => buildCampUserLists(previewUserRecords.value, campFesta.value))
  const previewCommentLists = computed(() =>
    buildCampCommentLists(previewComments.value, previewUserRecords.value, campFesta.value)
  )
  const previewLists = computed(() => buildCampLists(previewUserRecords.value, previewComments.value, campFesta.value))

  const currentDefinition = computed(() => getCampFestaComponent(campFesta.value.component))
  const componentOptions = computed(() => {
    const options: Record<string, { label: string; invalid?: boolean }> = {}
    const currentId = campFesta.value.component
    if (!currentDefinition.value)
      options[currentId] = { label: t('uiSettings.common.unregistered', { id: currentId }), invalid: true }
    for (const set of Object.values(getCampFestaComponentSets())) {
      for (const [id, definition] of Object.entries(set)) options[id] = { label: t(definition.labelKey) }
    }
    return options
  })

  const update = <K extends keyof CampFestaType>(field: K, value: CampFestaType[K]) => {
    updateItemSettings('campFesta', { [field]: value })
  }
  const updateComponent = (component: string) => {
    // 両コンポーネントとも1〜4グループ。切り替えてもvaluesはそのまま
    update('component', component)
  }
  const updateGroupCount = (count: number) => {
    const values = [...campFesta.value.values]
    while (values.length < count) values.push(`value${values.length + 1}`)
    update('values', values.slice(0, count))
  }
  const updateValue = (index: number, value: string) => {
    const values = [...campFesta.value.values]
    values[index] = value
    update('values', values)
  }
</script>
