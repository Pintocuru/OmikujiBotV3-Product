// products/src/ui/bot/PromptCard/components/standard/register.ts
import type { PromptCardComponentOf } from '@product/types/ui'
import { registerPromptCardComponents, type PromptCardComponentDefinition } from '../../PromptCardRegistry'

const standardComponents = {
  standard: {
    labelKey: 'uiComponents.promptCard.standard.label',
    loader: () => import('./Standard.vue'),
  },
} satisfies Record<PromptCardComponentOf<'standard'>, PromptCardComponentDefinition>

export const registerStandardPromptCardComponents = (select: ReadonlySet<string>) =>
  registerPromptCardComponents({ standard: standardComponents }, select)
