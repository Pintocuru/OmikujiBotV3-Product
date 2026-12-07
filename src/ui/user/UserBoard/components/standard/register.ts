// products/src/ui/user/UserBoard/components/standard/register.ts
import type { BoardComponentOf } from '@product/types/ui'
import { registerUserBoardComponents, type UserBoardComponent } from '../../UserBoardRegistry'

/**
 * UserBoard 標準セット
 */
const standardComponents = {
  ranking: {
    labelKey: 'uiComponents.userBoard.ranking.label',
    descriptionKey: 'uiComponents.userBoard.ranking.description',
    hasLimit: true,
    hasTeamCount: false,
    hasTeamCharacters: false,
    loader: () => import('./Ranking.vue'),
  },
  teamBar: {
    labelKey: 'uiComponents.userBoard.teamBar.label',
    descriptionKey: 'uiComponents.userBoard.teamBar.description',
    hasLimit: false,
    hasTeamCount: true,
    hasTeamCharacters: false,
    loader: () => import('./TeamBar.vue'),
  },
  teamScore: {
    labelKey: 'uiComponents.userBoard.teamScore.label',
    descriptionKey: 'uiComponents.userBoard.teamScore.description',
    hasLimit: false,
    hasTeamCount: true,
    hasTeamCharacters: false,
    loader: () => import('./TeamScore.vue'),
  },
} satisfies Record<BoardComponentOf<'standard'>, UserBoardComponent>

export const registerStandardBoardComponents = (select: ReadonlySet<string>) =>
  registerUserBoardComponents({ standard: standardComponents }, select)
