<!-- products/src/ui/bot/CommentBubble/components/messageBoard/ChalkBoard.vue -->
<!-- 黒板: 木枠の黒板にチョークで書く。名前はマグネット名札。キャラは黒板の横に立つ。枠は表示領域いっぱいに可変 -->
<template>
  <div class="absolute inset-0 flex items-stretch p-1">
    <!-- キャラ(いるときだけ。下揃え) -->
    <div v-if="shown && shown.layers.length > 0" class="flex shrink-0 items-end -mr-4">
      <ShownImage :shown="shown" :size="settings.characterSize" />
    </div>

    <!-- 黒板 + チョーク受け:残り幅・全高 -->
    <div class="flex min-h-0 min-w-0 flex-1 flex-col">
      <div class="chalk-board min-h-0 flex-1">
        <div class="h-full p-2">
          <BoardLines
            :displayed-comments="displayedComments"
            :remove-comment="removeComment"
            :motion="settings.enterMotion"
            :leave-motion="settings.leaveMotion"
          >
            <template #default="{ speaker, message, color }">
              <div class="flex flex-col">
                <div class="chalk-line flex items-start gap-3 pb-2">
                  <!-- マグネット名札: indicator でドットを角に配置 -->
                  <span v-if="speaker" class="indicator shrink-0">
                    <span class="indicator-item status" :style="{ backgroundColor: color.accent }" />
                    <span
                      class="rounded px-2 py-0.5 text-sm font-bold"
                      :style="{ backgroundColor: color.background, color: color.name }"
                    >
                      {{ speaker }}
                    </span>
                  </span>
                  <!-- 本文はチョークの白(黒板の上で読めるよう、キャラの文字色は使わない) -->
                  <div class="wrap-break-word text-lg text-white leading-snug" v-html="message" />
                </div>
                <!-- 行区切り: daisyUI divider -->
                <div class="divider chalk-divider my-0" />
              </div>
            </template>
          </BoardLines>
        </div>
      </div>

      <!-- チョーク受け -->
      <div class="chalk-tray shrink-0">
        <span class="chalk-piece chalk-piece-white" />
        <span class="chalk-piece chalk-piece-pink" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { CommentBubbleComponentProps } from '@/ui/bot/CommentBubble/CommentBubbleRegistry'
  import ShownImage from '@/ui/bot/CommentBubble/components/ShownImage.vue'
  import BoardLines from './BoardLines.vue'

  defineProps<CommentBubbleComponentProps>()
</script>

<style scoped>
  /* 黒板: 深緑の板面 + 消し跡のかすれ + 木枠 */
  .chalk-board {
    background-color: #26382f;
    background-image:
      radial-gradient(ellipse at 28% 22%, rgba(255, 255, 255, 0.08), transparent 55%),
      radial-gradient(ellipse at 82% 78%, rgba(255, 255, 255, 0.05), transparent 50%),
      repeating-linear-gradient(105deg, rgba(255, 255, 255, 0.015) 0 14px, transparent 14px 38px);
    border: 12px solid #9b6a38;
    border-radius: 4px;
    box-shadow:
      inset 0 0 0 2px rgba(0, 0, 0, 0.35),
      inset 0 0 44px rgba(0, 0, 0, 0.6),
      0 4px 0 #6f4a24;
  }

  /* daisyUI divider を黒板のチョーク破線に合わせる */
  .chalk-divider {
    --divider-color: rgba(255, 255, 255, 0.22);
    height: 0;
  }
  .chalk-divider::before,
  .chalk-divider::after {
    background-color: transparent;
    border-top: 1px dashed var(--divider-color);
    height: 0;
  }

  /* 黒板のチョーク */
  .chalk-tray {
    position: relative;
    height: 12px;
    margin: 0 8px;
    border-radius: 0 0 4px 4px;
    background: linear-gradient(180deg, #a97640, #6f4a24);
    box-shadow: 0 6px 10px rgba(0, 0, 0, 0.45);
  }
  .chalk-piece {
    position: absolute;
    bottom: 100%;
    height: 7px;
    border-radius: 2px;
  }
  .chalk-piece-white {
    left: 36px;
    width: 26px;
    background: #f4f1e6;
  }
  .chalk-piece-pink {
    left: 74px;
    width: 18px;
    background: #f1a7b8;
    transform: rotate(-4deg);
  }
</style>
