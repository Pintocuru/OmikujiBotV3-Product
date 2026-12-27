<!-- products/src/console/control/ContestRank/components/JudgePanel.vue -->
<!-- 判定: ルールを選び、正解の番号を押して移行する -->
<template>
  <section class="flex flex-col gap-3 rounded-box bg-base-200 p-3">
    <div class="flex flex-wrap items-center gap-2">
      <h2 class="flex items-center gap-2 font-bold"><Gavel class="h-4 w-4" />{{ t('contestRank.judge.title') }}</h2>
      <select
        class="select select-sm w-auto"
        :aria-label="t('contestRank.judge.ruleLabel')"
        :value="rule ?? ''"
        :disabled="busy"
        @change="onRuleChange"
      >
        <option value="">{{ t('contestRank.judge.ruleNone') }}</option>
        <option value="kakuzuke">{{ t('contestRank.judge.ruleKakuzuke') }}</option>
        <option value="survival">{{ t('contestRank.judge.ruleSurvival') }}</option>
      </select>
      <button
        class="btn btn-sm btn-ghost ml-auto bg-base-100"
        :disabled="busy || undoCount === 0"
        @click="emit('undo')"
      >
        <Undo2 class="h-4 w-4" />
        {{ undoCount > 0 ? t('contestRank.undo.buttonCount', { count: undoCount }) : t('contestRank.undo.button') }}
      </button>
    </div>

    <template v-if="rule">
      <!-- 開始: 「参加」の人を開始先のランクへ移す(通常の移行として確認・戻すに乗る) -->
      <div v-if="start" class="flex flex-wrap items-center gap-2">
        <span class="w-36 text-sm opacity-70">{{ t('contestRank.judge.start') }}</span>
        <button type="button" class="btn btn-accent" :disabled="busy || start.count === 0" @click="emit('start')">
          <Play class="h-4 w-4" />
          {{ t('contestRank.judge.startButton', { from: start.from, to: start.to, count: start.count }) }}
        </button>
      </div>
      <div v-for="row in rows" :key="row.kind" class="flex flex-wrap items-center gap-2">
        <span class="w-36 text-sm opacity-70">{{ row.label }}</span>
        <button
          v-for="value in ANSWER_VALUES"
          :key="value"
          type="button"
          class="btn w-16"
          :class="row.kind === 'question' ? 'btn-primary' : 'btn-secondary'"
          :disabled="busy"
          :aria-label="`${row.label} ${value}`"
          @click="emit('judge', row.kind, value)"
        >
          {{ value }}
        </button>
      </div>
      <p class="text-xs opacity-60">{{ t('contestRank.judge.hint') }}</p>
    </template>
  </section>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { Gavel, Play, Undo2 } from '@lucide/vue'
  import { ANSWER_VALUES, CONTEST_RULES, type AnswerValue, type ContestRule } from '../scripts/contestRank'
  import type { JudgeKind } from '../scripts/judge'

  const { t } = useI18n()
  const props = defineProps<{
    rule: ContestRule | null
    undoCount: number
    busy: boolean
    /** 開始移行(格付け: 参加 → 一流、勝ち残り: 参加 → 予選)。対象ランクが無い構成では null で出さない */
    start: { from: string; to: string; count: number } | null
  }>()
  const emit = defineEmits<{
    'update:rule': [rule: ContestRule | null]
    judge: [kind: JudgeKind, correct: AnswerValue]
    start: []
    undo: []
  }>()

  const rows = computed<{ kind: JudgeKind; label: string }[]>(() => [
    { kind: 'question', label: t('contestRank.judge.question') },
    ...(props.rule === 'survival' ? [{ kind: 'revival' as const, label: t('contestRank.judge.revival') }] : []),
  ])

  const onRuleChange = (event: Event) => {
    const { value } = event.target as HTMLSelectElement
    emit('update:rule', CONTEST_RULES.find((rule) => rule === value) ?? null)
  }
</script>
