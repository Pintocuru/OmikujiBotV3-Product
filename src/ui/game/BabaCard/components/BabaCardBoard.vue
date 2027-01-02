<!-- products/src/ui/game/BabaCard/components/BabaCardBoard.vue -->
<template>
  <div class="flex h-full w-full gap-3 p-3 text-white" :style="{ fontFamily }">
    <section class="flex min-w-0 flex-1 flex-col gap-2 rounded-2xl bg-emerald-900/95 p-4">
      <h1 class="text-center text-2xl font-black">ババ抜き敗北王決定戦</h1>

      <ul class="flex flex-wrap justify-center gap-3">
        <li
          v-for="(player, i) in view.players"
          :key="player.userId"
          class="flex w-20 flex-col items-center rounded-lg p-1"
          :class="{ 'bg-amber-400/30': i === view.turn || i === view.target, 'opacity-60': player.finished !== null }"
        >
          <PlayerIcon :name="player.userName" :image="player.profileImage" class="h-10 w-10" />
          <span class="w-full truncate text-center text-xs">{{ player.userName }}</span>
          <span v-if="player.finished !== null" class="text-xs font-bold">{{ player.finished }}番上がり</span>
          <span v-else-if="view.phase === 'playing'" class="text-xs">{{ player.hand.length }}枚</span>
        </li>
      </ul>

      <div class="flex flex-1 flex-col items-center justify-center gap-4">
        <template v-if="view.phase === 'playing'">
          <div v-for="seat in duel" :key="seat.role" class="flex w-full flex-col items-center gap-2">
            <p class="font-bold">{{ seat.role }}: {{ seat.player.userName }}</p>
            <TransitionGroup name="baba" tag="div" class="flex min-h-24 flex-wrap items-end justify-center gap-1">
              <PlayingCard
                v-for="(card, i) in seat.player.hand"
                :key="card"
                :card="card"
                :highlight="seat.role === '渡す人' && view.picked === i"
              />
            </TransitionGroup>
          </div>
          <div class="flex h-24 items-center gap-1">
            <template v-if="view.lastPair">
              <PlayingCard v-for="card in view.lastPair" :key="card" :card="card" />
              <span class="ml-2 font-bold">ペア！</span>
            </template>
          </div>
        </template>

        <template v-else-if="view.phase === 'result' && loser">
          <PlayerIcon :name="loser.userName" :image="loser.profileImage" class="h-32 w-32 text-5xl" />
          <p class="text-3xl font-black">{{ loser.userName }} の負け！</p>
          <PlayingCard :card="JOKER" />
        </template>

        <template v-else-if="view.phase === 'countdown'">
          <p class="text-7xl font-black">{{ view.countdown }}</p>
          <p>コメントで参加できます({{ view.players.length }}/{{ MAX_PLAYERS }})</p>
        </template>

        <p v-else class="text-xl font-bold">コメントで参加！ あと{{ MIN_PLAYERS - view.players.length }}人で開始</p>
      </div>

      <p v-if="view.queueLength" class="text-right text-sm">次戦以降の待ち: {{ view.queueLength }}人</p>
    </section>

    <aside class="w-56 shrink-0 overflow-hidden rounded-2xl bg-slate-900/95 p-3">
      <h2 class="mb-2 text-center font-black">👑 敗北ランキング</h2>
      <ol class="flex flex-col gap-2">
        <li v-for="(row, i) in ranking.slice(0, 10)" :key="row.userId" class="flex items-center gap-2 text-sm">
          <span class="w-5 text-right font-bold">{{ i + 1 }}</span>
          <PlayerIcon :name="row.userName" :image="row.profileImage" class="h-8 w-8" />
          <span class="min-w-0 flex-1 truncate">{{ row.userName }}</span>
          <span class="font-bold">{{ row.losses }}敗</span>
        </li>
      </ol>
    </aside>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import PlayingCard from '@product/ui/common/cards/PlayingCard.vue'
  import { JOKER } from '@product/ui/common/cards/cards'
  import PlayerIcon from './PlayerIcon.vue'
  import { MAX_PLAYERS, MIN_PLAYERS } from '../scripts/babaGame'
  import type { useBabaCard } from '../composables/useBabaCard'

  type State = ReturnType<typeof useBabaCard>
  const props = defineProps<{ view: State['view']['value']; ranking: State['ranking']['value']; fontFamily?: string }>()

  // 上が渡す人、下が引く人
  const duel = computed(() =>
    [
      { role: '渡す人', player: props.view.players[props.view.target] },
      { role: '引く人', player: props.view.players[props.view.turn] },
    ].filter((seat) => seat.player)
  )
  const loser = computed(() => props.view.players.find((p) => p.userId === props.view.loserId))
</script>

<style scoped>
  .baba-move,
  .baba-enter-active {
    transition: all 0.4s ease;
  }
  .baba-enter-from {
    opacity: 0;
    transform: translateY(-40px);
  }
</style>
