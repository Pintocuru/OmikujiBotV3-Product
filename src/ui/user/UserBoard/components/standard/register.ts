// products/src/ui/user/UserBoard/components/standard/register.ts
import type { BoardComponentOf } from '@product/types/ui'
import { registerUserBoardComponents, type UserBoardComponent } from '../../UserBoardRegistry'

/**
 * UserBoard 標準セット (個人ランキング)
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
} satisfies Record<BoardComponentOf<'standard'>, UserBoardComponent>

export const registerStandardBoardComponents = (select: ReadonlySet<string>) =>
  registerUserBoardComponents({ standard: standardComponents }, select)
