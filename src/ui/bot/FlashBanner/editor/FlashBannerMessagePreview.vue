<!-- products/src/ui/bot/FlashBanner/editor/FlashBannerMessagePreview.vue -->
<template>
  <HudPreview>
    <div :style="fontFamilyStyle">
      <FlashBannerSelector
        :key="`${settings.component}-${isSlotOnly}`"
        editorPreview
        :settings="settings"
        :message="displayMessage"
        :character-layers="characterLayers"
        :color="color"
      />
    </div>
  </HudPreview>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import { FlashBannerSchema } from '@product/types/ui'
  import { type BotMessageSlotsType } from '@product/types/generator'
  import { resolveFontFamilyStyle } from '@/common/FontFamily/fontFamily'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { useAppCharacters } from '@/ui/common/useAppCharacters'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import FlashBannerSelector from '../FlashBannerSelector.vue'

  // UI プレビュー共通の props。flashBanner は slots.message(表示文言)と slots.defaultMessage(コメントがないときの文言)を使う
  const props = defineProps<{
    message?: string
    characterKey?: string
    iconKey?: string
    slots?: BotMessageSlotsType
  }>()

  const { t } = useI18n()
  const { data } = storeToRefs(useOmikujiStore())
  const { iconSrc, getCharacterColor, isValidCharacter } = useAppCharacters()
  const fontFamilyStyle = computed(() => resolveFontFamilyStyle(data.value.ui.fontFamily ?? 'default'))
  const settings = computed(() => FlashBannerSchema.parse(data.value.ui.settings.flashBanner ?? {}))

  // slots.message があれば表示文言、なければ slots.defaultMessage の文言(プレースホルダーは解決しないまま見せる)
  const slotText = (key: string) => {
    const value = props.slots?.[key]
    return typeof value === 'string' ? value : ''
  }
  const isSlotOnly = computed(() => !slotText('message').trim() && !!slotText('defaultMessage').trim())

  const displayMessage = computed(() => {
    if (slotText('message').trim()) return slotText('message')
    if (slotText('defaultMessage').trim()) return slotText('defaultMessage')
    return t('uiSettings.common.emptyMessage')
  })

  // キャラクター(コメント表示のときだけ)
  const hasCharacter = computed(() => !isSlotOnly.value && !!props.characterKey && isValidCharacter(props.characterKey))
  const characterLayers = computed(() =>
    hasCharacter.value ? iconSrc(props.characterKey ?? '', props.iconKey || 'default') : []
  )
  const color = computed(() =>
    hasCharacter.value ? getCharacterColor(props.characterKey ?? '') : settings.value.color
  )
</script>
