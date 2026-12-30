<!-- products/src/console/game/TagRogue/components/TagRogueCodex.vue -->
<!-- レシピ図鑑 -->
<template>
  <div class="absolute inset-0 z-40 flex flex-col gap-3 overflow-y-auto bg-black/95 p-5 text-white">
    <div class="flex items-center gap-3">
      <h2 class="text-lg font-bold">レシピ図鑑（{{ recipes.length }}）</h2>
      <button class="btn btn-sm ml-auto" @click="emit('close')">閉じる</button>
    </div>
    <p v-if="!recipes.length">まだレシピを発見していません。</p>
    <div
      v-for="recipe in recipes"
      :key="recipeKey(recipe)"
      class="flex justify-between border-b border-white/20 py-1 text-sm"
    >
      <span>{{ recipe.word }}（{{ recipe.reading }}）</span>
      <span>{{ RECIPE_KIND_LABEL[recipe.kind] }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { recipeKey } from '../composables/useTagRogueCodex'
  import { RECIPE_KIND_LABEL, type Recipe } from '../scripts/tagRogueEngine'

  defineProps<{ recipes: Recipe[] }>()
  const emit = defineEmits<{ close: [] }>()
</script>
