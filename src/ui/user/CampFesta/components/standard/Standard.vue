<!-- products/src/ui/user/CampFesta/components/standard/Standard.vue -->
<!-- 標準: グループごとに色分けした縦リスト。色は左から赤・緑・青・黄。見出しはOBS側で付け足す -->
<template>
  <div class="flex h-full items-stretch gap-4 p-4">
    <section
      v-for="(value, i) in settings.values"
      :key="i"
      class="std-panel flex min-w-0 flex-1 flex-col"
      :style="{ '--camp': getCampColor(i) }"
    >
      <div class="flex items-center justify-end px-3 pt-3">
        <span class="std-count">{{ lists[i]?.length ?? 0 }}</span>
      </div>

      <TransitionGroup tag="ul" name="std-list" class="relative flex min-h-0 flex-1 flex-col gap-1 overflow-hidden p-3">
        <li v-for="entry in lists[i]" :key="entry.key" class="std-row flex items-center gap-2">
          <img
            v-if="entry.profileImage"
            :src="entry.profileImage"
            alt=""
            class="std-icon h-8 w-8 shrink-0 rounded-full"
          />
          <div class="min-w-0 flex-1">
            <div class="truncate font-bold">{{ entry.userName }}</div>
            <div v-if="entry.comment" class="truncate text-sm opacity-85">{{ entry.comment }}</div>
          </div>
        </li>
      </TransitionGroup>
    </section>
  </div>
</template>

<script setup lang="ts">
  import type { CampEntry } from '../../scripts/campLists'
  import { getCampColor } from '../../scripts/campColors'
  import type { CampFestaType } from '@product/types/ui'

  defineProps<{ lists: CampEntry[][]; settings: CampFestaType }>()
</script>

<style scoped>
  .std-panel {
    overflow: hidden;
    color: #fff;
    text-shadow: 0 1px 2px rgb(0 0 0 / 0.5);
    border-radius: 1rem;
    border-top: 6px solid rgb(var(--camp));
    background: linear-gradient(180deg, rgb(var(--camp) / 0.55), rgb(var(--camp) / 0.3));
    box-shadow:
      0 6px 16px rgb(0 0 0 / 0.3),
      inset 0 0 0 1px rgb(255 255 255 / 0.25);
  }
  .std-count {
    border-radius: 9999px;
    padding: 0 0.7rem;
    font-weight: 700;
    line-height: 1.6rem;
    background: rgb(var(--camp));
    box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.5);
  }
  .std-row {
    padding: 0.25rem 0.6rem;
    border-radius: 9999px;
    background: rgb(0 0 0 / 0.25);
  }
  .std-icon {
    box-shadow: 0 0 0 2px rgb(var(--camp));
  }

  .std-list-enter-active {
    transition:
      transform 0.4s ease-out,
      opacity 0.3s ease-out;
  }
  .std-list-leave-active {
    position: absolute;
    left: 0.75rem;
    right: 0.75rem;
    transition: opacity 0.2s ease-in;
  }
  .std-list-move {
    transition: transform 0.35s ease;
  }
  .std-list-enter-from {
    opacity: 0;
    transform: translateY(-16px);
  }
  .std-list-leave-to {
    opacity: 0;
  }
</style>
