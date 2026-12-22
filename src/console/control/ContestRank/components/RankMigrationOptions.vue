<!-- 移行方向・段数・対象ランク・回答条件の入力 -->
<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap items-end gap-4">
      <div class="flex flex-col gap-1">
        <span class="text-sm opacity-70">① 移動方向</span>
        <div class="join">
          <button type="button" class="btn btn-sm join-item" :class="direction === 'left' ? 'btn-primary' : 'btn-ghost bg-base-100'"
            :aria-pressed="direction === 'left'" @click="direction = 'left'"><ChevronLeft class="h-4 w-4" />左</button>
          <button type="button" class="btn btn-sm join-item" :class="direction === 'right' ? 'btn-primary' : 'btn-ghost bg-base-100'"
            :aria-pressed="direction === 'right'" @click="direction = 'right'">右<ChevronRight class="h-4 w-4" /></button>
        </div>
      </div>
      <label class="flex flex-col gap-1">
        <span class="text-sm opacity-70">② 移動段数</span>
        <input v-model.number="steps" type="number" min="1" :max="maxSteps" step="1" class="input input-sm w-24" />
      </label>
      <p class="min-w-0 flex-1 text-xs opacity-60">ランクの並び(左 ← → 右): {{ ranks.map((rank) => rank.name).join(' → ') }}</p>
    </div>

    <fieldset class="flex flex-col gap-2">
      <legend class="mb-1 flex items-center gap-2 text-sm opacity-70">
        ③ 移行するランク
        <button type="button" class="btn btn-xs btn-ghost bg-base-100" @click="selectAllRanks"><ListChecks class="h-4 w-4" />すべて選ぶ</button>
        <button type="button" class="btn btn-xs btn-ghost bg-base-100" @click="selectedRanks = []"><ListX class="h-4 w-4" />すべて外す</button>
      </legend>
      <div class="flex flex-wrap gap-2">
        <label v-for="rank in ranks" :key="rank.name" class="label cursor-pointer gap-2 rounded-box bg-base-100 px-3 py-1 text-sm">
          <input v-model="selectedRanks" type="checkbox" class="checkbox checkbox-sm" :value="rank.name" />
          <span class="max-w-40 truncate" :title="rank.name">{{ rank.name }}</span>
          <span class="tabular-nums opacity-60">{{ counts.get(rank.name) ?? 0 }}</span>
        </label>
      </div>
    </fieldset>

    <fieldset class="flex flex-col gap-2">
      <legend class="mb-1 text-sm opacity-70">④ 回答条件(使わなくてもよい)</legend>
      <div class="flex flex-wrap gap-2">
        <label v-for="condition in ANSWER_CONDITIONS" :key="condition" class="label cursor-pointer gap-2 rounded-box bg-base-100 px-3 py-1 text-sm">
          <input v-model="answerConditions" type="checkbox" class="checkbox checkbox-sm" :value="condition" />
          {{ answerLabel(condition) }}
        </label>
      </div>
      <p class="text-xs opacity-60">何も選ばなければ、回答では絞り込みません。選ぶと、回答できるランクで、選んだ回答をしている人だけを移行します</p>
      <p v-if="blockedRanks.length > 0" class="flex items-start gap-1 text-xs text-warning">
        <TriangleAlert class="mt-0.5 h-3 w-3 shrink-0" />
        <span>回答不可のランクは、回答条件では移行されません: {{ blockedRanks.join('、') }} (「ランク」タブで「回答可能」をオンにできます)</span>
      </p>
    </fieldset>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { ChevronLeft, ChevronRight, ListChecks, ListX, TriangleAlert } from '@lucide/vue'
  import { ANSWER_CONDITIONS, normalizeSteps, type AnswerCondition, type MigrationDirection, type MigrationOptions, type RankDefinition } from '../scripts/contestRank'

  const props = defineProps<{ ranks: readonly RankDefinition[]; counts: ReadonlyMap<string, number> }>()
  const emit = defineEmits<{ change: [options: MigrationOptions] }>()

  const direction = ref<MigrationDirection>('right')
  const steps = ref(1)
  const selectedRanks = ref<string[]>([])
  const answerConditions = ref<AnswerCondition[]>([])
  const maxSteps = computed(() => Math.max(1, props.ranks.length - 1))
  const selected = computed(() => new Set(selectedRanks.value.filter((name) => props.ranks.some((rank) => rank.name === name))))
  const blockedRanks = computed(() => answerConditions.value.length === 0 ? [] :
    props.ranks.filter((rank) => selected.value.has(rank.name) && !rank.answerable).map((rank) => rank.name))
  const options = computed<MigrationOptions>(() => ({
    direction: direction.value,
    steps: normalizeSteps(steps.value),
    sourceRanks: selected.value,
    answerConditions: new Set(answerConditions.value),
  }))

  watch(options, (value) => emit('change', value), { immediate: true })
  const selectAllRanks = () => { selectedRanks.value = props.ranks.map((rank) => rank.name) }
  const answerLabel = (condition: AnswerCondition) => condition === 'none' ? '無回答' : `回答${condition}`
</script>
