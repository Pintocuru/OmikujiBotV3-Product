// products/src/ui/bot/PromptCard/components/season/register.ts
import type { PromptCardComponentOf } from '@product/types/ui'
import { registerPromptCardComponents, type PromptCardComponentDefinition } from '../../PromptCardRegistry'

const seasonComponents = {
  christmasCard: {
    labelKey: 'uiComponents.promptCard.christmasCard.label',
    loader: () => import('./christmasCard.vue'),
  },
} satisfies Record<PromptCardComponentOf<'season'>, PromptCardComponentDefinition>

export const registerSeasonPromptCardComponents = (select: ReadonlySet<string>) =>
  registerPromptCardComponents({ season: seasonComponents }, select)
