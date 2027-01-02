<template>
  <main class="app-shell">
    <header class="topbar">
      <div><p class="eyebrow">WEB EDITION</p><h1>OshikuraChain</h1></div>
      <button v-if="game && !isOver" class="secondary-button" type="button" @click="finish">終了</button>
    </header>
    <section v-if="!game" class="menu-panel">
      <h2>ゲーム開始</h2><p>自動コメントで遊ぶWeb版です。</p>
      <label for="difficulty">配信スタイル</label>
      <select id="difficulty" v-model.number="difficulty">
        <option :value="1">まったり</option><option :value="2">人気</option><option :value="3">炎上</option>
      </select>
      <button class="primary-button" type="button" @click="start">スタート</button>
    </section>
    <template v-else>
      <section class="game-panel">
        <div class="game-status"><span>経過 {{ elapsedLabel }}</span><span>連鎖 {{ currentChain }}</span><span>最大 {{ bestChain }}</span></div>
        <OshikuraWebBoard :source="game" />
        <p class="controls-hint">移動：W A S D</p>
      </section>
      <section v-if="isOver" class="result-panel">
        <h2>ゲーム終了</h2><p>生存時間：{{ elapsedLabel }}</p><p>最大連鎖：{{ bestChain }}</p><p>押し出し：{{ removedCount }}</p>
        <button class="primary-button" type="button" @click="reset">メニューへ戻る</button>
      </section>
    </template>
  </main>
</template>
<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef } from 'vue'
import OshikuraWebBoard from './OshikuraWebBoard.vue'
import { WebGameController } from './webGameController'
const difficulty = ref(2)
const game = shallowRef<WebGameController | null>(null)
const uiTick = ref(0)
let uiTimer: number | undefined
const state = computed(() => { uiTick.value; return game.value?.getState() ?? null })
const elapsedLabel = computed(() => {
  const seconds = Math.floor(state.value?.elapsed ?? 0)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
})
const currentChain = computed(() => state.value?.chain ?? 0)
const bestChain = computed(() => state.value?.bestChain ?? 0)
const removedCount = computed(() => state.value?.removedCount ?? 0)
const isOver = computed(() => state.value?.over ?? false)
const start = (): void => {
  const next = new WebGameController(difficulty.value)
  game.value = next
  next.start()
  uiTimer = window.setInterval(() => { uiTick.value++ }, 200)
}
const finish = (): void => { game.value?.finish(); uiTick.value++ }
const reset = (): void => {
  game.value?.stop()
  game.value = null
  if (uiTimer !== undefined) window.clearInterval(uiTimer)
  uiTimer = undefined
}
onBeforeUnmount(() => {
  game.value?.stop()
  if (uiTimer !== undefined) window.clearInterval(uiTimer)
})
</script>
