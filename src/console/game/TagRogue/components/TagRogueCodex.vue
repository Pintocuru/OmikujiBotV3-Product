<!-- products/src/console/game/TagRogue/components/TagRogueCodex.vue -->
<!-- 料理図鑑: 地域ごとに、作った料理と説明を表示する -->
<template>
  <div class="absolute inset-0 z-40 flex flex-col gap-3 overflow-y-auto bg-black/95 p-5 text-white">
    <div class="flex items-center gap-3">
      <h2 class="text-lg font-bold">料理図鑑（{{ recipes.length }}/{{ RECIPES.length }}）</h2>
      <button class="btn btn-sm ml-auto" @click="emit('close')">閉じる</button>
    </div>
    <div class="flex flex-wrap gap-1">
      <button
        v-for="r in regions"
        :key="r"
        class="btn btn-xs"
        :class="{ 'btn-warning': region === r }"
        @click="region = region === r ? null : r"
      >
        {{ r }}（{{ count(recipes, r) }}/{{ count(RECIPES, r) }}）
      </button>
    </div>
    <p v-if="!shown.length">まだ料理を作っていません。</p>
    <div v-for="recipe in shown" :key="recipeKey(recipe)" class="border-b border-white/20 py-1 text-sm">
      <div class="flex justify-between gap-2">
        <span>{{ recipe.word }}（{{ recipe.reading }}）</span>
        <span class="opacity-75">{{ recipe.region }}・{{ recipe.genre }}</span>
      </div>
      <p v-if="recipe.description" class="text-xs opacity-75">{{ recipe.description }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { RECIPES, recipeKey, type Recipe } from '../scripts/tagRogueEngine'

  const props = defineProps<{ recipes: Recipe[] }>()
  const emit = defineEmits<{ close: [] }>()

  const regions = [...new Set(RECIPES.map((r) => r.region))]
  const region = ref<string | null>(null)
  const shown = computed(() => props.recipes.filter((r) => !region.value || r.region === region.value))
  const count = (list: readonly Recipe[], name: string) => list.filter((r) => r.region === name).length
</script>
