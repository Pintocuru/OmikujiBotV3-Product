<!-- products/src/console/control/SoundTest/SoundTest.vue -->
<!-- 開発専用: 合成音を聞いて確かめるテスト画面。音の追加は soundCatalog.ts に 1 件足すだけ -->
<template>
  <main class="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4">
    <section class="card flex flex-col gap-3 bg-base-200 p-3 shadow-sm">
      <div class="flex flex-wrap items-center gap-3">
        <button type="button" class="btn btn-accent btn-sm font-bold text-white" @click="enableAudio">
          音を有効化
        </button>
        <span class="text-xs opacity-70">AudioContext: {{ audioState }}(ブラウザは操作の後でないと鳴りません)</span>
      </div>
      <label class="flex items-center gap-2 text-xs">
        <span class="w-16 opacity-70">音量 {{ volume.toFixed(2) }}</span>
        <input v-model.number="volume" type="range" min="0" max="1" step="0.01" class="range range-xs flex-1" />
      </label>
      <div class="flex flex-wrap items-center gap-2 text-xs">
        <span class="opacity-70">連打テスト</span>
        <label class="flex items-center gap-1">
          間隔
          <input
            v-model.number="burstIntervalMs"
            type="number"
            min="10"
            step="10"
            class="input input-bordered input-xs w-20"
          />
          ms
        </label>
        <label class="flex items-center gap-1">
          回数
          <input
            v-model.number="burstCount"
            type="number"
            min="1"
            max="50"
            class="input input-bordered input-xs w-16"
          />
        </label>
        <label class="flex items-center gap-1">
          <input v-model="useThrottle" type="checkbox" class="checkbox checkbox-xs" />
          canPlay で間引く
        </label>
      </div>
    </section>

    <section v-for="group in groups" :key="group.key" class="card flex flex-col gap-2 bg-base-200 p-3 shadow-sm">
      <div class="text-sm font-bold">{{ group.label }}</div>
      <p v-if="group.sounds.length === 0" class="text-xs opacity-60">まだ音がありません</p>
      <div v-for="sound in group.sounds" :key="sound.key" class="flex flex-wrap items-center gap-2">
        <button type="button" class="btn btn-sm min-w-56 justify-start" @click="play(sound)">
          ▶ {{ sound.label }}
        </button>
        <label v-if="sound.param" class="flex items-center gap-1 text-xs">
          {{ sound.param.label }} {{ params[sound.key] }}
          <input
            v-model.number="params[sound.key]"
            type="range"
            class="range range-xs w-32"
            :min="sound.param.min"
            :max="sound.param.max"
            :step="sound.param.step"
          />
        </label>
        <button type="button" class="btn btn-ghost btn-xs" @click="burst(sound)">連打</button>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, reactive, ref } from 'vue'
  import { canPlay, getAudioContext, resumeAudio } from '@product/common/sounds/synth/audioCore'
  import { SOUND_CATALOG, SOUND_GROUP_LABELS, type SoundEntry, type SoundGroup } from './soundCatalog'

  const volume = ref(0.18)
  const burstIntervalMs = ref(100)
  const burstCount = ref(10)
  const useThrottle = ref(false)
  const audioState = ref('未作成')
  const params = reactive<Record<string, number>>(
    Object.fromEntries(SOUND_CATALOG.filter((s) => s.param).map((s) => [s.key, s.param!.defaultValue]))
  )

  const groups = computed(() =>
    (Object.keys(SOUND_GROUP_LABELS) as SoundGroup[]).map((key) => ({
      key,
      label: SOUND_GROUP_LABELS[key],
      sounds: SOUND_CATALOG.filter((s) => s.group === key),
    }))
  )

  const refreshState = () => {
    audioState.value = getAudioContext()?.state ?? '使えません'
  }

  const enableAudio = () => {
    resumeAudio()
    refreshState()
  }

  const play = (sound: SoundEntry) => {
    sound.play({ volume: volume.value, param: params[sound.key] ?? 0 })
    refreshState()
  }

  // 連打: 音が重なってうるさくならないかを確かめる。canPlay にチェックを入れると間引き後の鳴り方になる
  const timers = new Set<ReturnType<typeof setTimeout>>()
  const burst = (sound: SoundEntry) => {
    const count = Math.min(50, Math.max(1, Math.floor(burstCount.value) || 1))
    const interval = Math.max(10, burstIntervalMs.value || 10)
    for (let i = 0; i < count; i++) {
      const timer = setTimeout(() => {
        timers.delete(timer)
        if (useThrottle.value && !canPlay(`soundTest:${sound.key}`, sound.minIntervalMs ?? 80)) return
        play(sound)
      }, i * interval)
      timers.add(timer)
    }
  }

  onBeforeUnmount(() => timers.forEach(clearTimeout))
</script>
