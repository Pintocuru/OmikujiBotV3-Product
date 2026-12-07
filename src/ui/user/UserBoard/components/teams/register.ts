// products/src/ui/user/UserBoard/components/teams/register.ts
import type { BoardComponentOf } from '@product/types/ui'
import { registerUserBoardComponents, type UserBoardComponent } from '../../UserBoardRegistry'

/**
 * UserBoard チーム別ランキングセット
 */
const teamsComponents = {
  teamRanking: {
    labelKey: 'uiComponents.userBoard.teamRanking.label',
    descriptionKey: 'uiComponents.userBoard.teamRanking.description',
    hasLimit: true,
    hasTeamCount: true,
    hasTeamCharacters: true,
    loader: () => import('./TeamRanking.vue'),
  },
} satisfies Record<BoardComponentOf<'teams'>, UserBoardComponent>

export const registerTeamsBoardComponents = (select: ReadonlySet<string>) =>
  registerUserBoardComponents({ teams: teamsComponents }, select)
