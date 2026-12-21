<!-- products/src/console/control/ContestRank/components/RankMigration.vue -->
<!-- ランク移行: 移動方向・段数・移行対象のランク・回答条件を選び、移行する / 直前の移行を戻す -->
<template>
  <section class="flex flex-col gap-3 rounded-box bg-base-200 p-3">
    <h2 class="flex items-center gap-2 font-bold"><ArrowLeftRight class="h-4 w-4" />ランク移行</h2>

    <p v-if="ranks.length === 0" class="text-sm opacity-60">移行できるランクがありません</p>
    <template v-else>
      <div class="flex flex-wrap items-end gap-4">
        <div class="flex flex-col gap-1">
          <span class="text-sm opacity-70">① 移動方向</span>
          <div class="join">
            <button
              type="button"
              class="btn btn-sm join-item"
              :class="direction === 'left' ? 'btn-primary' : 'btn-ghost bg-base-100'"
              :aria-pressed="direction === 'left'"
              @click="direction = 'left'"
            >
              <ChevronLeft class="h-4 w-4" />
              左
            </button>
            <button
              type="button"
              class="btn btn-sm join-item"
              :class="direction === 'right' ? 'btn-primary' : 'btn-ghost bg-base-100'"
              :aria-pressed="direction === 'right'"
              @click="direction = 'right'"
            >
              右
              <ChevronRight class="h-4 w-4" />
            </button>
          </div>
        </div>
        <label class="flex flex-col gap-1">
          <span class="text-sm opacity-70">② 移動段数</span>
          <input v-model.number="steps" type="number" min="1" :max="maxSteps" step="1" class="input input-sm w-24" />
        </label>
        <!-- 左右がどのランクの並びか分かるように、今の並びを見せる -->
        <p class="min-w-0 flex-1 text-xs opacity-60">
          ランクの並び(左 ← → 右): {{ ranks.map((rank) => rank.name).join(' → ') }}
        </p>
      </div>

      <!-- 移行対象(ランク単位) -->
      <fieldset class="flex flex-col gap-2">
        <legend class="mb-1 flex items-center gap-2 text-sm opacity-70">
          ③ 移行するランク
          <button type="button" class="btn btn-xs btn-ghost bg-base-100" @click="selectAllRanks">
            <ListChecks class="h-4 w-4" />
            すべて選ぶ
          </button>
          <button type="button" class="btn btn-xs btn-ghost bg-base-100" @click="selectedRanks = []">
            <ListX class="h-4 w-4" />
            すべて外す
          </button>
        </legend>
        <div class="flex flex-wrap gap-2">
          <label
            v-for="rank in ranks"
            :key="rank.name"
            class="label cursor-pointer gap-2 rounded-box bg-base-100 px-3 py-1 text-sm"
          >
            <input v-model="selectedRanks" type="checkbox" class="checkbox checkbox-sm" :value="rank.name" />
            <span class="max-w-40 truncate" :title="rank.name">{{ rank.name }}</span>
            <span class="tabular-nums opacity-60">{{ counts.get(rank.name) ?? 0 }}</span>
          </label>
        </div>
      </fieldset>

      <!-- 回答条件(使わなければ、回答では絞り込まない) -->
      <fieldset class="flex flex-col gap-2">
        <legend class="mb-1 text-sm opacity-70">④ 回答条件(使わなくてもよい)</legend>
        <div class="flex flex-wrap gap-2">
          <label
            v-for="condition in ANSWER_CONDITIONS"
            :key="condition"
            class="label cursor-pointer gap-2 rounded-box bg-base-100 px-3 py-1 text-sm"
          >
            <input v-model="answerConditions" type="checkbox" class="checkbox checkbox-sm" :value="condition" />
            {{ answerLabel(condition) }}
          </label>
        </div>
        <p class="text-xs opacity-60">
          何も選ばなければ、回答では絞り込みません。選ぶと、回答できるランクで、選んだ回答をしている人だけを移行します
        </p>
        <!-- 追加したランクは「回答不可」で始まるため、回答条件を使うと対象が 0 人になりやすい -->
        <p v-if="blockedRanks.length > 0" class="flex items-start gap-1 text-xs text-warning">
          <TriangleAlert class="mt-0.5 h-3 w-3 shrink-0" />
          <span>
            回答不可のランクは、回答条件では移行されません: {{ blockedRanks.join('、') }}
            (「ランク」タブで「回答可能」をオンにできます)
          </span>
        </p>
      </fieldset>

      <div class="flex flex-wrap items-center gap-3">
        <p class="text-sm">
          <span v-if="selected.size === 0" class="opacity-60">移行するランクを選んでください</span>
          <template v-else>
            選んだ {{ selected.size }} ランクの人を、{{ direction === 'left' ? '左' : '右' }}へ {{ options.steps }} 段階
            <span class="tabular-nums">(対象 {{ plan.matched }} 人 / ランクが変わる人 {{ plan.moves.length }} 人)</span>
          </template>
        </p>
        <div class="ml-auto flex items-center gap-2">
          <button class="btn btn-sm btn-ghost bg-base-100" :disabled="busy || undoCount === 0" @click="emit('undo')">
            <Undo2 class="h-4 w-4" />
            {{ undoCount > 0 ? `戻す(${undoCount}人)` : '戻す' }}
          </button>
          <button class="btn btn-sm btn-primary" :disabled="busy || selected.size === 0" @click="run">移行する</button>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { ArrowLeftRight, ChevronLeft, ChevronRight, ListChecks, ListX, TriangleAlert, Undo2 } from '@lucide/vue'
  import {
    ANSWER_CONDITIONS,
    normalizeSteps,
    planMigration,
    type AnswerCondition,
    type ContestRankSettings,
    type MigrationDirection,
    type MigrationOptions,
  } from '../scripts/contestRank'
  import type { UserListItemType } from '@/types/api'

  const props = defineProps<{
    settings: ContestRankSettings
    users: readonly UserListItemType[]
    counts: ReadonlyMap<string, number>
    /** 戻せる人数(0 は戻せない) */
    undoCount: number
    busy: boolean
  }>()
  const emit = defineEmits<{
    migrate: [options: MigrationOptions]
    undo: []
  }>()

  const ranks = computed(() => props.settings.ranks)

  const direction = ref<MigrationDirection>('right')
  const steps = ref(1)
  const selectedRanks = ref<string[]>([])
  const answerConditions = ref<AnswerCondition[]>([])

  const maxSteps = computed(() => Math.max(1, ranks.value.length - 1))
  // 削除・名称変更されたランクは、選択から外す
  const selected = computed(
    () => new Set(selectedRanks.value.filter((name) => ranks.value.some((r) => r.name === name)))
  )

  // 回答条件を使うのに、回答不可のランクを選んでいるとき、そのランク(対象が 0 人になって戸惑わないよう知らせる)
  const blockedRanks = computed(() =>
    answerConditions.value.length === 0
      ? []
      : ranks.value.filter((rank) => selected.value.has(rank.name) && !rank.answerable).map((rank) => rank.name)
  )

  const options = computed<MigrationOptions>(() => ({
    direction: direction.value,
    steps: normalizeSteps(steps.value),
    sourceRanks: selected.value,
    answerConditions: new Set(answerConditions.value),
  }))
  const plan = computed(() => planMigration(props.users, props.settings, options.value))

  const selectAllRanks = () => {
    selectedRanks.value = ranks.value.map((rank) => rank.name)
  }

  const answerLabel = (condition: AnswerCondition) => (condition === 'none' ? '無回答' : `回答${condition}`)

  const run = () => emit('migrate', options.value)
</script>
