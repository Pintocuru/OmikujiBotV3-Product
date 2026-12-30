// products/src/console/game/TagRogue/composables/useTagRogueKeys.ts
// WASD の移動と、押し売りへの返事 (Z / X)
import { onMounted, onUnmounted } from 'vue'
import { isMoveKey } from '../../common/heroInput'

export function useTagRogueKeys(active: () => boolean, hasQueue: () => boolean, answer: (accept: boolean) => void) {
  const held: string[] = []

  const onKeyDown = (e: KeyboardEvent) => {
    if (!active()) return
    if (hasQueue() && (e.code === 'KeyZ' || e.code === 'KeyX')) {
      e.preventDefault()
      answer(e.code === 'KeyZ')
      return
    }
    if (!isMoveKey(e.code)) return
    e.preventDefault()
    if (!held.includes(e.code)) held.push(e.code)
  }
  const onKeyUp = (e: KeyboardEvent) => {
    const i = held.indexOf(e.code)
    if (i >= 0) held.splice(i, 1)
  }
  const onBlur = () => held.splice(0)

  onMounted(() => {
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
  })
  onUnmounted(() => {
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
    window.removeEventListener('blur', onBlur)
  })

  return { held }
}
