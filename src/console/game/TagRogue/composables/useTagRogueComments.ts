// products/src/console/game/TagRogue/composables/useTagRogueComments.ts
// コメントの購読。発言者は次のゲームの救出対象に使う
import { onMounted, onUnmounted } from 'vue'
import { createOmikenHistory } from '@/common/OmikenHistory'
import { POST_SETTINGS } from '@/sdk/PostSettings'
import { GetOmikenComments, unsubscribeOmikenComments } from '@/sdk/subscribe/OmikenComment/GetOmikenComments'
import type { OmikenCommentType } from '@/types/OmikenComment'
import type { Speaker } from '../scripts/tagRogueEngine'

export function useTagRogueComments(onComment: (speaker: Speaker, text: string) => void) {
  const speakers = new Map<string, Speaker>()
  const history = createOmikenHistory()
  const onComments = (omikens: OmikenCommentType[], isReset: boolean, isFirstLoad: boolean) => {
    if (isReset) return history.clearOmikens()
    const added = history.addOmikens(omikens)
    if (isFirstLoad || document.hidden) return
    for (const omiken of added) {
      if (omiken.userId === POST_SETTINGS.botUserId) continue
      const speaker = {
        userId: omiken.userId,
        userName: omiken.userName,
        profileImage: omiken.profileImage,
      }
      speakers.set(speaker.userId, speaker)
      onComment(speaker, omiken.comment)
    }
  }

  onMounted(() => {
    GetOmikenComments(onComments).catch((error) => console.error('[TagRogue] コメントの購読に失敗しました:', error))
  })
  onUnmounted(() => unsubscribeOmikenComments())

  return { speakers }
}
