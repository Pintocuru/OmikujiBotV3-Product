<!-- products/src/console/control/DeadAir/components/setup/DeadAirSettings.vue -->
<!-- ルール設定 (残り時間・ライフ・ボーナス・表示するカウンター・自動ルール)。開始前だけ編集できる -->
<template>
  <div class="card flex flex-col gap-2 bg-base-200 p-3 shadow-sm">
    <div class="text-sm font-bold">{{ t('deadAir.settings.title') }}</div>
    <div v-if="!isReady" class="text-xs text-warning">{{ t('deadAir.settings.locked') }}</div>

    <fieldset class="flex flex-col gap-2" :disabled="!isReady">
      <label class="flex items-center justify-between gap-2 text-xs">
        <span>{{ t('deadAir.settings.initialMinutes') }}</span>
        <input
          v-model.number="draft.initialMinutes"
          type="number"
          :min="MINUTES_MIN"
          :max="MINUTES_MAX"
          step="1"
          class="input input-xs input-bordered w-20 text-center font-mono"
        />
      </label>

      <label class="flex items-center justify-between gap-2 text-xs">
        <span>{{ t('deadAir.settings.initialLives') }}</span>
        <input
          v-model.number="draft.initialLives"
          type="number"
          :min="LIVES_MIN"
          :max="LIVES_MAX"
          step="1"
          class="input input-xs input-bordered w-20 text-center font-mono"
        />
      </label>

      <label class="flex items-center justify-between gap-2 text-xs">
        <span :title="t('deadAir.settings.bonusHint')">{{ t('deadAir.settings.bonus') }}</span>
        <input v-model="draft.bonusEnabled" type="checkbox" class="toggle toggle-primary toggle-sm" />
      </label>

      <label class="flex items-center justify-between gap-2 text-xs">
        <span>{{ t('deadAir.settings.optionalCounter') }}</span>
        <select
          class="select select-bordered select-xs w-36"
          :value="draft.optionalCounterKey ?? ''"
          @change="onOptionalChange"
        >
          <option value="">{{ t('deadAir.settings.optionalNone') }}</option>
          <option v-for="key in DEAD_AIR_COUNTER_KEYS" :key="key" :value="key">
            {{ t(`deadAir.counters.${key}`) }}
          </option>
        </select>
      </label>

      <!-- 自動ルール -->
      <div class="flex flex-col gap-1.5 border-t border-base-300 pt-2">
        <div class="flex items-center justify-between text-xs">
          <span class="font-bold">{{ t('deadAir.settings.rules') }}</span>
          <button
            type="button"
            class="btn btn-ghost btn-xs text-primary"
            :disabled="draft.rules.length >= RULES_MAX"
            @click="addRule"
          >
            {{ t('deadAir.settings.addRule') }}
          </button>
        </div>
        <div class="text-[10px] opacity-60">{{ t('deadAir.settings.rulesHint') }}</div>
        <div v-if="draft.rules.length === 0" class="text-xs opacity-60">{{ t('deadAir.settings.noRules') }}</div>

        <div
          v-for="(rule, i) in draft.rules"
          :key="i"
          class="flex flex-wrap items-center gap-1 rounded bg-base-100 p-1.5 text-xs"
        >
          <select v-model="rule.counterKey" class="select select-bordered select-xs w-28">
            <option v-for="key in DEAD_AIR_COUNTER_KEYS" :key="key" :value="key">
              {{ t(`deadAir.counters.${key}`) }}
            </option>
          </select>
          <span>{{ t('deadAir.settings.every') }}</span>
          <input
            v-model.number="rule.threshold"
            type="number"
            min="1"
            step="1"
            class="input input-xs input-bordered w-16 text-center font-mono"
          />
          <span>{{ t('deadAir.settings.then') }}</span>
          <select v-model="rule.effect" class="select select-bordered select-xs">
            <option value="timer">{{ t('deadAir.settings.timer') }}</option>
            <option value="life">{{ t('deadAir.settings.life') }}</option>
          </select>
          <input
            v-model.number="rule.value"
            type="number"
            :min="RULE_VALUE_MIN"
            :max="RULE_VALUE_MAX"
            step="1"
            class="input input-xs input-bordered w-14 text-center font-mono"
          />
          <button
            type="button"
            class="btn btn-ghost btn-xs px-1 text-error"
            :title="t('deadAir.settings.removeRule')"
            @click="removeRule(i)"
          >
            ×
          </button>
        </div>
      </div>
    </fieldset>

    <div class="text-[10px] opacity-60">{{ t('deadAir.settings.saveNote') }}</div>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import {
    DEAD_AIR_COUNTER_KEYS,
    LIVES_MAX,
    LIVES_MIN,
    MINUTES_MAX,
    MINUTES_MIN,
    RULES_MAX,
    RULE_VALUE_MAX,
    RULE_VALUE_MIN,
    type DeadAirCounterKey,
  } from '../../scripts/deadAirConstants'
  import { useDeadAirContext } from '../../composables/useDeadAirContext'

  const { t } = useI18n()
  const { config, isReady } = useDeadAirContext()
  const draft = config.draft

  const onOptionalChange = (e: Event) => {
    const value = (e.target as HTMLSelectElement).value
    draft.optionalCounterKey = value === '' ? null : (value as DeadAirCounterKey)
  }

  const addRule = () => {
    if (draft.rules.length >= RULES_MAX) return
    draft.rules.push({ counterKey: 'viewer', effect: 'timer', value: 1, threshold: 10 })
  }
  const removeRule = (index: number) => {
    draft.rules.splice(index, 1)
  }
</script>
