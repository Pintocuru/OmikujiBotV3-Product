// products/src/ui/user/UserBoard/components/motif/register.ts
import type { BoardComponentOf } from '@product/types/ui'
import { registerUserBoardComponents, type UserBoardComponent } from '../../UserBoardRegistry'

/**
 * UserBoard 見立てセット (個人の得点を、物や動きに見立てて見せる。アニメーション重視)
 */
const motifComponents = {
  ekiden: {
    labelKey: 'uiComponents.userBoard.ekiden.label',
    descriptionKey: 'uiComponents.userBoard.ekiden.description',
    hasLimit: true,
    teamMode: 'none',
    hasTeamCharacters: false,
    loader: () => import('./Ekiden.vue'),
  },
  zabuton: {
    labelKey: 'uiComponents.userBoard.zabuton.label',
    descriptionKey: 'uiComponents.userBoard.zabuton.description',
    hasLimit: true,
    teamMode: 'none',
    hasTeamCharacters: false,
    loader: () => import('./Zabuton.vue'),
  },
} satisfies Record<BoardComponentOf<'motif'>, UserBoardComponent>

export const registerMotifBoardComponents = (select: ReadonlySet<string>) =>
  registerUserBoardComponents({ motif: motifComponents }, select)
