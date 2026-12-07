<!-- products/src/ui/common/CharacterSlotsDialog.vue -->
<!-- キャラクター枠: 1行表示(設定済み数+ボタン)、クリックでダイアログから全枠を選ぶ -->
<template>
  <SettingItem :label="title">
    <div class="flex items-center gap-2">
      <span class="badge badge-ghost">
        {{ t('uiSettings.common.characterSlots.summary', { count: configuredCount, total: characters.length }) }}
      </span>
      <button type="button" class="btn btn-sm" @click="dialogRef?.showModal()">
        {{ t('uiSettings.common.characterSlots.edit') }}
      </button>
    </div>
  </SettingItem>

  <dialog ref="dialogRef" class="modal">
    <div class="modal-box max-w-2xl">
      <h3 class="mb-4 text-lg font-bold">{{ title }}</h3>
      <div class="grid max-h-[60vh] grid-cols-1 gap-4 overflow-y-auto md:grid-cols-2">
        <SettingItem
          v-for="(character, index) in characters"
          :key="index"
          :label="slotLabel(index + 1)"
          layout="vertical"
        >
          <CharacterIconPicker
            :character-key="character.characterKey"
            :icon-key="character.iconKey"
            @select="(payload) => emit('select', index, payload)"
          />
        </SettingItem>
      </div>
      <div class="modal-action">
        <form method="dialog">
          <button class="btn">{{ t('uiSettings.common.characterSlots.close') }}</button>
        </form>
      </div>
    </div>
    <form method="dialog" class="modal-backdrop"><button>close</button></form>
  </dialog>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import CharacterIconPicker from '@/editor/parts/CharacterPicker/CharacterIconPicker.vue'
  import type { SelectPayload } from '@/editor/parts/CharacterPicker/types'

  const props = defineProps<{
    title: string
    /** 枠の数ぶん並べた設定(未設定の枠は空の設定を渡す) */
    characters: ReadonlyArray<{ characterKey: string; iconKey: string }>
    /** 枠のラベル(n は 1 始まり) */
    slotLabel: (n: number) => string
  }>()
  const emit = defineEmits<{ select: [index: number, payload: SelectPayload] }>()

  const { t } = useI18n()
  const dialogRef = ref<HTMLDialogElement | null>(null)
  const configuredCount = computed(() => props.characters.filter((c) => c.characterKey).length)
</script>
