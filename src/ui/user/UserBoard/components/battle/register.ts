// products/src/ui/user/UserBoard/components/battle/register.ts
import type { BoardComponentOf } from '@product/types/ui'
import { registerUserBoardComponents, type UserBoardComponent } from '../../UserBoardRegistry'

/**
 * UserBoard チーム対戦セット (1 vs 1)
 */
const battleComponents = {
  battleBar: {
    labelKey: 'uiComponents.userBoard.battleBar.label',
    descriptionKey: 'uiComponents.userBoard.battleBar.description',
    hasLimit: false,
    hasTeamCount: false, // 2 チーム固定
    hasTeamCharacters: true,
    loader: () => import('./BattleBar.vue'),
  },
  battleVersus: {
    labelKey: 'uiComponents.userBoard.battleVersus.label',
    descriptionKey: 'uiComponents.userBoard.battleVersus.description',
    hasLimit: false,
    hasTeamCount: false, // 2 チーム固定
    hasTeamCharacters: true,
    loader: () => import('./BattleVersus.vue'),
  },
} satisfies Record<BoardComponentOf<'battle'>, UserBoardComponent>

export const registerBattleBoardComponents = (select: ReadonlySet<string>) =>
  registerUserBoardComponents({ battle: battleComponents }, select)
