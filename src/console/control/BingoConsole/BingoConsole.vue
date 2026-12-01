<!-- products/src/console/control/BingoConsole/BingoConsole.vue -->
<!-- ライバービンゴを操作する画面 -->
<template>
  <div class="flex flex-col">
    <div class="flex flex-wrap items-center justify-end gap-3 px-4 pt-3">
      <span class="badge" :class="obsActive ? 'badge-success' : 'badge-warning'">
        <template v-if="obsActive">{{ t('consoleViews.bingoConsole.status.connected') }}</template>
        <template v-else-if="snapshot">{{
          t('consoleViews.bingoConsole.status.stale', { seconds: obsAgeSeconds })
        }}</template>
        <template v-else>{{ t('consoleViews.bingoConsole.status.waiting') }}</template>
      </span>
      <button type="button" class="btn btn-sm" :disabled="!snapshot" @click="focusRandom">
        {{ t('consoleViews.bingoConsole.actions.randomFocus') }}
      </button>
      <button type="button" class="btn btn-sm" :disabled="!snapshot" @click="focus(null)">
        {{ t('consoleViews.bingoConsole.actions.clearFocus') }}
      </button>
      <button type="button" class="btn btn-error btn-sm" :disabled="!snapshot" @click="confirmReset">
        {{ t('consoleViews.bingoConsole.actions.reset') }}
      </button>
    </div>

    <StatusNotice :status="status" :errorMessage="errorMessage" />

    <main v-if="status !== 'offline' && status !== 'error'" class="mx-auto flex w-full max-w-5xl flex-col gap-3 p-4">
      <p v-if="!snapshot" class="text-center text-sm opacity-60">
        {{ t('consoleViews.bingoConsole.empty') }}
      </p>

      <div v-else class="grid gap-2" :style="{ gridTemplateColumns: `repeat(${snapshot.cardSize}, minmax(0, 1fr))` }">
        <div
          v-for="(cell, index) in snapshot.cells"
          :key="index"
          class="flex flex-col gap-1 rounded border p-2"
          :class="cellClass(cell, index)"
        >
          <input
            type="text"
            class="input input-bordered input-xs w-full"
            :value="cell.title"
            :aria-label="t('consoleViews.bingoConsole.cell.title', { index: index + 1 })"
            @change="commitTitle(index, $event)"
          />

          <span
            v-if="cell.auto"
            class="badge badge-info badge-xs self-start"
            :title="t('consoleViews.bingoConsole.cell.autoTitle')"
            >{{ t('consoleViews.bingoConsole.cell.auto') }}</span
          >

          <div class="flex items-center justify-between gap-1">
            <button
              type="button"
              class="btn btn-xs btn-square"
              :aria-label="t('consoleViews.bingoConsole.cell.decrement')"
              @click="decrement(index)"
            >
              −
            </button>
            <span class="text-center text-sm">
              <span class="text-lg font-bold">{{ formatValue(cell) }}</span>
              / {{ cell.target * cell.unit }}
            </span>
            <button
              type="button"
              class="btn btn-xs btn-square"
              :aria-label="t('consoleViews.bingoConsole.cell.increment')"
              @click="increment(index)"
            >
              +
            </button>
          </div>

          <div class="flex gap-1">
            <input
              type="number"
              min="0"
              class="input input-bordered input-xs w-full"
              :value="cell.target"
              :aria-label="t('consoleViews.bingoConsole.cell.target')"
              @change="commitTarget(index, cell.target, $event)"
            />
            <select
              class="select select-bordered select-xs"
              :value="cell.unit"
              :aria-label="t('consoleViews.bingoConsole.cell.unit')"
              @change="commitUnit(index, cell.unit, $event)"
            >
              <option v-for="unit in LIVER_BINGO_UNITS" :key="unit" :value="unit">{{ unit }}</option>
            </select>
          </div>

          <div class="flex gap-1">
            <button type="button" class="btn btn-xs flex-1" @click="focus(snapshot.focus === index ? null : index)">
              {{
                snapshot.focus === index
                  ? t('consoleViews.bingoConsole.cell.focused')
                  : t('consoleViews.bingoConsole.cell.focus')
              }}
            </button>
            <button type="button" class="btn btn-xs flex-1" :disabled="cell.fixed" @click="reroll(index)">
              {{ t('consoleViews.bingoConsole.cell.reroll') }}
            </button>
          </div>
        </div>
      </div>

      <p v-if="snapshot" class="text-center text-sm opacity-60">
        {{ t('consoleViews.bingoConsole.summary', { count: snapshot.lineCount }) }}
      </p>
    </main>
  </div>
</template>

<script setup lang="ts">
  import { LIVER_BINGO_UNITS, type LiverBingoUnit } from '@product/types/ui'
  import type { LiverBingoSnapshotType } from '@product/types/api'
  import StatusNotice from '@/console/common/components/StatusNotice.vue'
  import { useI18n } from 'vue-i18n'
  import { useBingoConsole } from './composables/useBingoConsole'

  const { t } = useI18n()
  const {
    snapshot,
    status,
    errorMessage,
    obsActive,
    obsAgeSeconds,
    increment,
    decrement,
    reroll,
    patchCell,
    focus,
    focusRandom,
    reset,
  } = useBingoConsole()

  type Cell = LiverBingoSnapshotType['cells'][number]

  const formatValue = (cell: Cell) => Math.floor(cell.progress * cell.unit + 1e-6)

  const cellClass = (cell: Cell, index: number) => {
    if (snapshot.value?.focus === index) return 'border-warning bg-warning/10'
    return cell.progress + 1e-9 >= cell.target ? 'border-success bg-success/10' : 'border-base-300'
  }

  const commitTitle = (index: number, event: Event) => {
    void patchCell(index, { title: (event.target as HTMLInputElement).value })
  }

  const commitTarget = (index: number, current: number, event: Event) => {
    const input = event.target as HTMLInputElement
    const value = input.valueAsNumber
    if (!Number.isFinite(value) || value < 0) {
      input.value = String(current)
      return
    }
    void patchCell(index, { target: value })
  }

  const commitUnit = (index: number, current: number, event: Event) => {
    const value = Number((event.target as HTMLSelectElement).value)
    const unit = LIVER_BINGO_UNITS.find((u) => u === value)
    if (!unit) return
    if (unit !== (current as LiverBingoUnit)) void patchCell(index, { unit })
  }

  const confirmReset = () => {
    if (window.confirm(t('consoleViews.bingoConsole.confirmReset'))) void reset()
  }
</script>
