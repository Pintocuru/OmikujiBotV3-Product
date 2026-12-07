<!-- products/src/ui/user/UserBoard/editor/UserBoardEditor.vue -->
<template>
  <!-- プレビュー (ダミーのユーザーで表示) -->
  <HudPreview>
    <UserBoardSelector
      :users="previewUsers"
      :teamScores="previewTeamScores"
      :teamCount="previewTeamCount"
      :settings="board"
      :teamCharacters="teamCharacters"
      :fontFamily="fontFamily"
      editorPreview
    />
  </HudPreview>

  <p class="text-sm opacity-70">{{ t('uiSettings.userBoard.liveConsoleNote') }}</p>

  <!-- コンポーネント選択 -->
  <DisplayStyleSelector
    :modelValue="board.component"
    :options="componentOptions"
    @update:modelValue="(val) => update('component', val)"
  />

  <!-- カラー設定 -->
  <SettingItem labelKey="uiSettings.userBoard.color.label" descriptionKey="uiSettings.userBoard.color.description">
    <ColorPicker :modelValue="board.color" @update:modelValue="(val) => update('color', val)" />
  </SettingItem>

  <!-- プレビュー用チーム数 (保存しない。本番のチーム数はコンソールのチーム設定が決める) -->
  <SettingItem
    v-if="currentDefinition?.teamMode === 'server'"
    labelKey="uiSettings.userBoard.previewTeamCount.label"
    descriptionKey="uiSettings.userBoard.previewTeamCount.description"
  >
    <div class="flex items-center gap-2">
      <input
        type="range"
        min="1"
        max="8"
        step="1"
        class="range range-primary w-48"
        :value="previewTeamCount"
        @input="(e) => (previewTeamCountOverride = Number((e.target as HTMLInputElement).value))"
      />
      <input
        type="number"
        min="1"
        max="8"
        step="1"
        class="input input-bordered w-16"
        :value="previewTeamCount"
        @input="(e) => (previewTeamCountOverride = Number((e.target as HTMLInputElement).value))"
      />
    </div>
    <p v-if="teamSettingsReady && serverTeamCount === 0" class="mt-1 text-sm opacity-70">
      {{ t('uiSettings.userBoard.previewTeamCount.zeroNote') }}
    </p>
  </SettingItem>

  <!-- チームのキャラクター(チーム色の順に割り当て。未設定のチームは色ドット) -->
  <div v-if="currentDefinition?.hasTeamCharacters" class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
    <SettingItem
      v-for="index in characterSlots"
      :key="index"
      :label="t('uiSettings.userBoard.character.label', { n: index + 1 })"
      layout="vertical"
    >
      <CharacterIconPicker
        :character-key="characterAt(index).characterKey"
        :icon-key="characterAt(index).iconKey"
        @select="(payload) => setCharacter(index, payload)"
      />
    </SettingItem>
  </div>

  <!-- 表示件数 -->
  <SettingItem
    v-if="currentDefinition?.hasLimit"
    labelKey="uiSettings.userBoard.limit.label"
    descriptionKey="uiSettings.userBoard.limit.description"
    :showReset="true"
    @reset="resetField('limit')"
  >
    <input
      type="number"
      min="1"
      max="30"
      class="input input-bordered w-24"
      :value="board.limit"
      @input="(e) => update('limit', Number((e.target as HTMLInputElement).value))"
    />
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed, ref } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { UserBoardCharacterSchema, UserBoardSchema, type UserBoardType } from '@product/types/ui'
  import { getUserBoardComponent, getUserBoardComponentSets } from '../UserBoardRegistry'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import ColorPicker from '@/editor/parts/ColorPicker/ColorPicker.vue'
  import CharacterIconPicker from '@/editor/parts/CharacterPicker/CharacterIconPicker.vue'
  import type { SelectPayload } from '@/editor/parts/CharacterPicker/types'
  import { useCharacterLookup } from '@/editor/helpers/CharacterChanger/composables/useCharacterLookup'
  import DisplayStyleSelector from '@/ui/common/DisplayStyleSelector.vue'
  import UserBoardSelector from '@product/ui/user/UserBoard/UserBoardSelector.vue'
  import { buildPreviewUsers } from '@product/ui/user/UserBoard/scripts/boardData'
  import { buildPreviewTeamScores } from '@product/ui/user/UserBoard/scripts/battleData'
  import { resolveTeamCharacters } from '@product/ui/user/UserBoard/composables/teamCharacters'
  import { useTeamSettings } from '@product/ui/user/UserBoard/composables/useTeamNames'

  const { t } = useI18n()

  const omikujiStore = useOmikujiStore()
  const { data } = storeToRefs(omikujiStore)
  const { updateItemSettings } = omikujiStore
  const fontFamily = computed(() => data.value.ui.fontFamily)

  const board = computed(() => UserBoardSchema.parse(data.value.ui.settings.userBoard ?? {}))
  const currentDefinition = computed(() => getUserBoardComponent(board.value.component))

  // チーム数はコンソールのチーム設定 (サーバー) が正。プレビューは、サーバー値を初期値にした保存しない数で見え方を確認する
  const { teamCount: serverTeamCount, ready: teamSettingsReady } = useTeamSettings()
  const previewTeamCountOverride = ref<number | null>(null)
  const previewTeamCount = computed(() => {
    if (currentDefinition.value?.teamMode === 'fixed2') return 2
    if (currentDefinition.value?.teamMode !== 'server') return 8
    if (previewTeamCountOverride.value !== null) return previewTeamCountOverride.value
    return teamSettingsReady.value && serverTeamCount.value > 0 ? serverTeamCount.value : 2
  })
  const previewUsers = computed(() => buildPreviewUsers(previewTeamCount.value))
  const previewTeamScores = computed(() =>
    currentDefinition.value?.teamMode === 'fixed2' ? buildPreviewTeamScores() : {}
  )

  // エディターでは、編集中のデータのキャラクターを使う
  const characterLookup = useCharacterLookup()
  const teamCharacters = computed(() => resolveTeamCharacters(board.value.characters, characterLookup))

  // 登録済みコンポーネントの選択肢(選択中の ID が未登録なら、その旨を先頭に出す)
  const componentOptions = computed(() => {
    const options: Record<string, { label: string; invalid?: boolean }> = {}
    const currentId = board.value.component
    if (!currentDefinition.value)
      options[currentId] = { label: t('uiSettings.common.unregistered', { id: currentId }), invalid: true }
    for (const set of Object.values(getUserBoardComponentSets())) {
      for (const [id, definition] of Object.entries(set)) options[id] = { label: t(definition.labelKey) }
    }
    return options
  })

  // ---- characters 更新 ----
  // 枠数はサーバーのチーム数に合わせる (読み込み前は出さない。2 チーム固定の表示は 2 枠)
  const characterSlotCount = computed(() => {
    if (!teamSettingsReady.value) return 0
    return currentDefinition.value?.teamMode === 'fixed2' ? 2 : serverTeamCount.value
  })
  const characterSlots = computed(() => Array.from({ length: characterSlotCount.value }, (_, index) => index))
  const characterAt = (index: number) => board.value.characters[index] ?? UserBoardCharacterSchema.parse({})

  // 指定の番号まで空で埋めて、その番号だけ差し替える
  const setCharacter = (index: number, payload: SelectPayload) => {
    const next = [...board.value.characters]
    while (next.length <= index) next.push(UserBoardCharacterSchema.parse({}))
    next[index] = UserBoardCharacterSchema.parse(payload)
    update('characters', next)
  }

  // 更新関数
  const update = <K extends keyof UserBoardType>(field: K, value: UserBoardType[K]) => {
    updateItemSettings('userBoard', { [field]: value })
  }

  // リセット関数
  const resetField = (field: keyof UserBoardType) => {
    update(field, UserBoardSchema.parse({})[field])
  }
</script>
