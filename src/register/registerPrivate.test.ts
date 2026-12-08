// products/src/register/registerPrivate.test.ts
import { describe, it, expect, vi } from 'vitest'

// .vue の読み込みを避ける(登録の検証には不要)
vi.mock('@/common/buildValidation/guardedAsyncComponent', () => ({
  defineGuardedAsyncComponent: (loader: unknown) => loader,
}))

import { registerAllPrivate } from '@product/register/registerPrivate'
import { collectRegistrationProblems } from '@/register/checkRegistration'
import { getRegisteredUiKinds } from '@/ui/uiRegistry'
import { getRegisteredGameScriptKeys } from '@/games/gameScriptRegistry'
import { getConsoleViewKeys } from '@/console/consoleRegistry'

describe('registerAllPrivate(Product の全部入り登録)', () => {
  registerAllPrivate()

  it('登録情報に同期漏れがない', () => {
    expect(collectRegistrationProblems()).toEqual([])
  })

  it('Product の UI・ゲームスクリプト・コンソール画面がそろっている', () => {
    expect(getRegisteredUiKinds()).toEqual(
      expect.arrayContaining([
        'cookieCounter',
        'deadAir',
        'flightSeat',
        'flashBanner',
        'labelMaker',
        'lifeHourglass',
        'liveClock',
        'liverBingo',
        'amidakujiUi',
        'snipeTimer',
        'toastWidgets',
        'userBoard',
        'userComment',
      ])
    )
    expect(getRegisteredGameScriptKeys()).toEqual(
      expect.arrayContaining([
        'BomberSpin',
        'DwarfBomb',
        'MultiplyBonanza',
        'GoogolClover',
        'HugEmAll',
        'FortuneRanking',
        'SnipeTimer',
      ])
    )
    expect(getConsoleViewKeys()).toEqual([
      'eventPads',
      'usersConsole',
      'gameLog',
      'scoreRecords',
      'bingoConsole',
      'amidakuji',
      'deadAir',
      'oshikuraChain',
      'wordAlchemy',
      'rollPlay',
    ])
  })
})
