// products/src/ui/bot/PromptCard/components/slot/register.ts
import type { PromptCardComponentOf } from '@product/types/ui'
import { registerPromptCardComponents, type PromptCardComponentDefinition } from '../../PromptCardRegistry'

const slotComponents = {
  slotReel: {
    labelKey: 'uiComponents.promptCard.slotReel.label',
    loader: () => import('./SlotReel.vue'),
  },
} satisfies Record<PromptCardComponentOf<'slot'>, PromptCardComponentDefinition>

export const registerSlotPromptCardComponents = (select: ReadonlySet<string>) =>
  registerPromptCardComponents({ slot: slotComponents }, select)
