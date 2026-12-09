// products/src/ui/user/UserBoard/components/teams/register.ts
import { registerUserBoardComponents, type UserBoardComponent } from '@/ui/user/UserBoard/UserBoardRegistry'

/**
 * UserBoard チームセット (チームの得点・チーム別ランキング)
 */
const teamsComponents = {
  teamBar: {
    labelKey: 'uiComponents.userBoard.teamBar.label',
    descriptionKey: 'uiComponents.userBoard.teamBar.description',
    hasLimit: false,
    teamMode: 'server',
    hasTeamCharacters: false,
    loader: () => import('./TeamBar.vue'),
  },
  teamScore: {
    labelKey: 'uiComponents.userBoard.teamScore.label',
    descriptionKey: 'uiComponents.userBoard.teamScore.description',
    hasLimit: false,
    teamMode: 'server',
    hasTeamCharacters: false,
    loader: () => import('./TeamScore.vue'),
  },
  teamRanking: {
    labelKey: 'uiComponents.userBoard.teamRanking.label',
    descriptionKey: 'uiComponents.userBoard.teamRanking.description',
    hasLimit: true,
    teamMode: 'server',
    hasTeamCharacters: true,
    loader: () => import('./TeamRanking.vue'),
  },
} satisfies Record<string, UserBoardComponent>

export const registerTeamsBoardComponents = (select: ReadonlySet<string>) =>
  registerUserBoardComponents({ teams: teamsComponents }, select)
