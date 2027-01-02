// products/src/register/registerPrivate.test.ts
import { describe, it, expect, vi } from 'vitest'

// .vue の読み込みを避ける(登録の検証には不要)
vi.mock('@/common/buildValidation/guardedAsyncComponent', () => ({
  defineGuardedAsyncComponent: (loader: unknown) => loader,
}))

import { registerAllPrivate } from '@product/register/registerPrivate'
import { collectRegistrationProblems } from '@/register/checkRegistration'
import { getRegisteredUiKinds } from '@/ui/uiRegistry'
import { getUiComponentSets } from '@/ui/common/uiComponentRegistry'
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
        'babaCard',
        'cookieCounter',
        'deadAir',
        'eternalDoor',
        'flightSeat',
        'flashBanner',
        'labelMaker',
        'campFesta',
        'promptCard',
        'quizChoice',
        'lifeHourglass',
        'liveClock',
        'liverBingo',
        'amidakujiUi',
        'snipeTimer',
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
      'contestRank',
      'oshikuraChain',
      'wordAlchemy',
      'tagRogue',
      'rollPlay',
      'reactionRescue',
      'soundTest',
    ])
  })

  it('UserComment は本体の standard と Product の rpgWindow セットが登録されている', () => {
    const sets = getUiComponentSets('userComment')
    expect(Object.keys(sets).sort()).toEqual(['rpgWindow', 'standard'])
    expect(Object.keys(sets.standard ?? {})).toEqual(['standard'])
    expect(Object.keys(sets.rpgWindow ?? {})).toEqual(['rpgWindow'])
    expect((sets.rpgWindow?.rpgWindow as { source?: string } | undefined)?.source).toBe('allComments')
  })

  it('Product の messageBoard / special セットが登録されている', () => {
    const bubbleSets = getUiComponentSets('commentBubble')
    expect(Object.keys(bubbleSets)).toContain('mini')
    expect(Object.keys(bubbleSets.mini).sort()).toEqual(['miniLeft', 'miniRight'])
    expect(Object.keys(bubbleSets)).toContain('messageBoard')
    expect(Object.keys(bubbleSets.messageBoard).sort()).toEqual(['chalkBoard', 'rpgWindow', 'woodBoard'])
    expect(Object.keys(bubbleSets)).toContain('toast')
    expect(Object.keys(bubbleSets.toast).sort()).toEqual([
      'toastCardLeft',
      'toastCardRight',
      'toastSimpleLeft',
      'toastSimpleRight',
      'toastStandardLeft',
      'toastStandardRight',
    ])
    expect(Object.keys(bubbleSets)).not.toContain('prompt')
    const promptCardSets = getUiComponentSets('promptCard')
    expect(Object.keys(promptCardSets)).toEqual(['standard', 'season', 'slot'])
    expect(Object.keys(promptCardSets.standard)).toEqual(['standard'])
    expect(Object.keys(promptCardSets.season)).toEqual(['christmasCard'])
    expect(Object.keys(promptCardSets.slot)).toEqual(['slotReel'])

    const quizChoiceSets = getUiComponentSets('quizChoice')
    expect(Object.keys(quizChoiceSets)).toEqual(['standard', 'motif'])
    expect(Object.keys(quizChoiceSets.standard ?? {}).sort()).toEqual(['row', 'standard'])
    expect(Object.keys(quizChoiceSets.motif ?? {}).sort()).toEqual(['blackboard', 'dpad', 'flip', 'rpg'])
    const kujibikiSets = getUiComponentSets('kujibikiPanel')
    expect(Object.keys(kujibikiSets)).toContain('fortune')
    expect(Object.keys(kujibikiSets.fortune ?? {}).sort()).toEqual(['bigBang', 'flower'])
    expect(Object.keys(kujibikiSets)).toContain('special')
    expect(Object.keys(kujibikiSets.special)).toEqual(['faceCutout'])
  })

  it('Product の grid セットが登録されている', () => {
    const rankingSets = getUiComponentSets('gameRanking')
    expect(Object.keys(rankingSets)).toContain('grid')
    expect(Object.keys(rankingSets.grid)).toEqual(['iconGrid'])
  })

  it('UserBoard は本体 standard と Product teams / battle / motif セットを登録する', () => {
    const boardSets = getUiComponentSets('userBoard')
    expect(Object.keys(boardSets).sort()).toEqual(['battle', 'motif', 'standard', 'teams'])
    expect(Object.keys(boardSets.standard ?? {}).sort()).toEqual(['podium', 'ranking', 'rankingPlain', 'rankingStrip'])
    expect(Object.keys(boardSets.teams ?? {}).sort()).toEqual(['teamBar', 'teamRanking', 'teamScore'])
    expect(Object.keys(boardSets.battle ?? {}).sort()).toEqual(['battleBar', 'battleVersus'])
  })

  it('UserBoard の motif セットが登録されている', () => {
    const boardSets = getUiComponentSets('userBoard')
    expect(Object.keys(boardSets)).toContain('motif')
    expect(Object.keys(boardSets.motif ?? {}).sort()).toEqual(['ekiden', 'zabuton'])
  })

  it('CookieCounter は本体 standard と Product cookie / mini セットを合成して登録する', () => {
    const cookieSets = getUiComponentSets('cookieCounter')
    expect(Object.keys(cookieSets).sort()).toEqual(['cookie', 'mini', 'standard'])
    expect(Object.keys(cookieSets.standard).sort()).toEqual(['pixelBadge', 'puniBadge', 'sakura'])
    expect(Object.keys(cookieSets.cookie).sort()).toEqual(['block3d'])
    expect(Object.keys(cookieSets.mini).sort()).toEqual(['miniColumn', 'miniRow'])
  })
})
