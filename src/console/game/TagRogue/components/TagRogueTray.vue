<!-- products/src/console/game/TagRogue/components/TagRogueTray.vue -->
<!-- 客の注文ヒントと、持っている料理 (食べる / 出す) -->
<template>
  <div class="pointer-events-none absolute right-2 top-12 z-20 flex max-w-56 flex-col gap-1 text-xs">
    <div class="rounded bg-black/75 p-2">
      <p class="font-bold">客（この階 {{ game.floorServed }}/{{ CUSTOMERS_PER_FLOOR }}）</p>
      <p
        v-for="c in game.customers.filter((customer) => customer.leaveIn !== undefined || game.customerHint(customer))"
        :key="c.id"
      >
        {{ c.userName }}：{{ c.leaveIn !== undefined ? '満足' : game.customerHint(c) }}
      </p>
    </div>
    <div v-if="game.dishes.length" class="rounded bg-black/75 p-2">
      <p class="font-bold">料理 {{ game.dishes.length }}/{{ game.dishCapacity }}</p>
      <div v-for="(dish, i) in game.dishes" :key="dish.reading" class="mt-1 flex items-center gap-1">
        <span class="mr-auto">{{ dish.word }}</span>
        <button v-if="!game.nearCustomer" class="btn btn-xs pointer-events-auto" @click="game.eatDish(i)">
          食べる
        </button>
        <button
          class="btn btn-xs btn-warning pointer-events-auto"
          :disabled="!game.nearCustomer"
          @click="game.serve(i)"
        >
          出す
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { CUSTOMERS_PER_FLOOR, type TagRogue } from '../scripts/tagRogueEngine'

  defineProps<{ game: TagRogue }>()
</script>
