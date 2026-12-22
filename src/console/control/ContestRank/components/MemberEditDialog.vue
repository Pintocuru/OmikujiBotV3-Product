<!-- products/src/console/control/ContestRank/components/MemberEditDialog.vue -->
<!-- リスナー 1 人のランクと回答の訂正(クリックですぐ反映する) -->
<template>
  <ModalDialog ref="modal" :title="t('contestRank.member.title')" size="lg" @close="emit('close')">
    <div v-if="user" class="my-3 flex flex-col gap-4">
      <p class="flex min-w-0 items-center gap-2 font-bold">
        <UserIcon :src="user.profileImage" :userName="user.userName" />
        <span class="truncate">{{ user.userName }}</span>
      </p>

      <ErrorAlert v-if="error">{{ t('contestRank.common.operationFailed', { message: error }) }}</ErrorAlert>

      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2">
          <span class="mr-auto text-sm opacity-70">{{
            t('contestRank.member.rank', { name: rankValue || t('contestRank.member.noRank') })
          }}</span>
          <button
            type="button"
            class="btn btn-sm btn-square"
            :title="t('contestRank.member.toLeft')"
            :aria-label="t('contestRank.member.toLeft')"
            :disabled="busy || rankIndex <= 0"
            @click="emit('rank', settings.ranks[rankIndex - 1]!.name)"
          >
            <ChevronLeft class="h-4 w-4" />
          </button>
          <button
            type="button"
            class="btn btn-sm btn-square"
            :title="t('contestRank.member.toRight')"
            :aria-label="t('contestRank.member.toRight')"
            :disabled="busy || rankIndex < 0 || rankIndex >= settings.ranks.length - 1"
            @click="emit('rank', settings.ranks[rankIndex + 1]!.name)"
          >
            <ChevronRight class="h-4 w-4" />
          </button>
        </div>
        <div class="flex flex-wrap gap-1">
          <button
            v-for="option in rankOptions"
            :key="option.value"
            type="button"
            class="btn btn-sm"
            :class="{ 'btn-primary': rankValue === option.value }"
            :aria-pressed="rankValue === option.value"
            :disabled="busy"
            @click="emit('rank', option.value)"
          >
            {{ option.label }}
          </button>
        </div>
      </div>

      <div class="flex flex-col gap-2">
        <span class="text-sm opacity-70">{{ t('contestRank.member.answer', { value: answerText }) }}</span>
        <div class="flex flex-wrap gap-1">
          <button
            v-for="option in answerOptions"
            :key="option.value"
            type="button"
            class="btn btn-sm min-w-10"
            :class="{ 'btn-primary': answer === option.condition }"
            :aria-pressed="answer === option.condition"
            :disabled="busy"
            @click="emit('answer', option.value)"
          >
            {{ option.label }}
          </button>
        </div>
      </div>
    </div>
    <template #actions>
      <button type="button" class="btn btn-sm" @click="modal?.close()">{{ t('contestRank.common.close') }}</button>
    </template>
  </ModalDialog>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed, ref } from 'vue'
  import { ChevronLeft, ChevronRight } from '@lucide/vue'
  import ErrorAlert from '@/console/common/components/ErrorAlert.vue'
  import ModalDialog from '@/console/common/components/ModalDialog.vue'
  import UserIcon from '@/console/common/components/UserIcon.vue'
  import type { UserListItemType } from '@/types/api'
  import { ANSWER_VALUES, parseAnswer, tagValueOf, type ContestRankSettings } from '../scripts/contestRank'

  const { t } = useI18n()
  const answerOptions = computed(() => [
    ...ANSWER_VALUES.map((n) => ({ condition: n, value: String(n), label: String(n) })),
    { condition: 'none' as const, value: '', label: t('contestRank.common.none') },
  ])

  const props = defineProps<{
    user: UserListItemType | null
    settings: ContestRankSettings
    busy: boolean
    error: string
  }>()
  const emit = defineEmits<{ rank: [name: string]; answer: [value: string]; close: [] }>()

  const rankValue = computed(() => (props.user ? (tagValueOf(props.user, props.settings.rankKey) ?? '') : ''))
  /** 未登録ランク・ランクなしは -1 */
  const rankIndex = computed(() => props.settings.ranks.findIndex((rank) => rank.name === rankValue.value))
  const rankOptions = computed(() => [
    ...props.settings.ranks.map((rank) => ({ value: rank.name, label: rank.name })),
    { value: '', label: t('contestRank.member.noRank') },
  ])

  const rawAnswer = computed(() => (props.user ? tagValueOf(props.user, props.settings.answerKey) : undefined))
  /** 範囲外・不正な値は null(どのボタンも強調しない) */
  const answer = computed(() => parseAnswer(rawAnswer.value))
  const answerText = computed(() => (answer.value === 'none' ? t('contestRank.common.none') : rawAnswer.value))

  const modal = ref<InstanceType<typeof ModalDialog> | null>(null)
  defineExpose({ open: () => modal.value?.open() })
</script>
