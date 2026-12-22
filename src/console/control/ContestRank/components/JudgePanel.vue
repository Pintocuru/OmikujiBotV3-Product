<!-- products/src/console/control/ContestRank/components/JudgePanel.vue -->
<!-- 判定: ルールを選び、正解の番号を押して移行する -->
<template>
  <section class="flex flex-col gap-3 rounded-box bg-base-200 p-3">
    <div class="flex flex-wrap items-center gap-2">
      <h2 class="flex items-center gap-2 font-bold"><Gavel class="h-4 w-4" />判定</h2>
      <select class="select select-sm w-auto" aria-label="判定ルール" :value="rule ?? ''" @change="onRuleChange">
        <option value="">ルールなし(手動)</option>
        <option value="kakuzuke">格付け(不正解は1段下がる)</option>
        <option value="survival">勝ち残り(不正解は敗退)</option>
      </select>
      <button
        class="btn btn-sm btn-ghost ml-auto bg-base-100"
        :disabled="busy || undoCount === 0"
        @click="emit('undo')"
      >
        <Undo2 class="h-4 w-4" />
        {{ undoCount > 0 ? `戻す(${undoCount}人)` : '戻す' }}
      </button>
    </div>

    <template v-if="rule">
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
      <p class="text-xs opacity-60">無回答は不正解です。実行すると、回答は自動でリセットされます</p>
    </template>
  </section>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { Gavel, Undo2 } from '@lucide/vue'
  import { ANSWER_VALUES, CONTEST_RULES, type AnswerValue, type ContestRule } from '../scripts/contestRank'
  import type { JudgeKind } from '../scripts/judge'

  const props = defineProps<{ rule: ContestRule | null; undoCount: number; busy: boolean }>()
  const emit = defineEmits<{
    'update:rule': [rule: ContestRule | null]
    judge: [kind: JudgeKind, correct: AnswerValue]
    undo: []
  }>()

  const rows = computed<{ kind: JudgeKind; label: string }[]>(() => [
    { kind: 'question', label: '正解の番号' },
    ...(props.rule === 'survival' ? [{ kind: 'revival' as const, label: '敗者復活の正解' }] : []),
  ])

  const onRuleChange = (event: Event) => {
    const { value } = event.target as HTMLSelectElement
    emit('update:rule', CONTEST_RULES.find((rule) => rule === value) ?? null)
  }
</script>
