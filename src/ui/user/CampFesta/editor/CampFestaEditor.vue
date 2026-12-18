<!-- products/src/ui/user/CampFesta/editor/CampFestaEditor.vue -->
<template>
  <HudPreview>
    <CampFestaSelector :lists="previewLists" :userLists="previewLists" :commentLists="previewCommentLists" :settings="campFesta" :fontFamily="fontFamily" editorPreview />
  </HudPreview>

  <DisplayStyleSelector
    :modelValue="campFesta.component"
    :options="componentOptions"
    @update:modelValue="updateComponent"
  />

  <SettingItem labelKey="uiSettings.campFesta.tagKey.label" descriptionKey="uiSettings.campFesta.tagKey.description">
    <input type="text" class="input w-40" :value="campFesta.tagKey" @input="(e) => update('tagKey', (e.target as HTMLInputElement).value)" />
  </SettingItem>

  <SettingItem v-if="isFesComments" labelKey="uiSettings.campFesta.groupCount.label" descriptionKey="uiSettings.campFesta.groupCount.description">
    <div class="join">
      <button v-for="n in [2, 3, 4]" :key="n" type="button" class="btn join-item" :class="campFesta.values.length === n ? 'btn-accent' : ''" @click="updateGroupCount(n)">{{ n }}</button>
    </div>
  </SettingItem>

  <SettingItem labelKey="uiSettings.campFesta.values.label" descriptionKey="uiSettings.campFesta.values.description">
    <div class="flex gap-2">
      <input v-for="(value, i) in campFesta.values" :key="i" type="text" class="input w-32" :value="value" @input="(e) => updateValue(i, (e.target as HTMLInputElement).value)" />
    </div>
  </SettingItem>

  <SettingItem v-if="!isFesComments" labelKey="uiSettings.campFesta.isCommentList.label" descriptionKey="uiSettings.campFesta.isCommentList.description">
    <input type="checkbox" class="toggle toggle-primary" :checked="campFesta.isCommentList" @change="(e) => update('isCommentList', (e.target as HTMLInputElement).checked)" />
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { CampFestaSchema, type CampFestaType } from '@product/types/ui'
  import { getCampFestaComponent, getCampFestaComponentSets } from '../CampFestaRegistry'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import DisplayStyleSelector from '@/ui/common/DisplayStyleSelector.vue'
  import CampFestaSelector from '@product/ui/user/CampFesta/CampFestaSelector.vue'
  import { buildPreviewCommentLists, buildPreviewLists } from '@product/ui/user/CampFesta/scripts/campLists'

  const { t } = useI18n()
  const omikujiStore = useOmikujiStore()
  const { data } = storeToRefs(omikujiStore)
  const { updateItemSettings } = omikujiStore
  const fontFamily = computed(() => data.value.ui.fontFamily)
  const campFesta = computed(() => CampFestaSchema.parse(data.value.ui.settings.campFesta ?? {}))
  const isFesComments = computed(() => campFesta.value.component === 'fesComments')
  const previewLists = computed(() => buildPreviewLists(campFesta.value.values.length))
  const previewCommentLists = computed(() => buildPreviewCommentLists(campFesta.value.values.length))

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
    // SantaHandsは2固定。FesCommentsで増やした分は戻すときに切り落とす
    if (component === 'santaHands' && campFesta.value.values.length > 2)
      updateItemSettings('campFesta', { component, values: campFesta.value.values.slice(0, 2) })
    else update('component', component)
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
