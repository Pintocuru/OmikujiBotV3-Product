<!-- products/src/ui/game/BabaCard/components/PlayerIcon.vue -->
<template>
  <img v-if="image && !broken" :src="image" alt="" class="shrink-0 rounded-full object-cover" @error="broken = true" />
  <div v-else class="flex shrink-0 items-center justify-center rounded-full bg-sky-600 font-bold">
    {{ name.slice(0, 1) }}
  </div>
</template>

<script setup lang="ts">
  import { ref, watch } from 'vue'

  const props = defineProps<{ name: string; image: string }>()
  const broken = ref(false)
  watch(
    () => props.image,
    () => (broken.value = false)
  )
</script>
