// products/src/ui/uiLayoutMap.ts
import type { UiKind, UiLayoutType } from '@/types/OmikujiData'

export const privateUiLayoutMap: Partial<Record<NonNullable<UiLayoutType>, UiKind[]>> = {
  lifeHourglass: ['lifeHourglass'],
  liverBingo: ['liverBingo'],
  sesupinTest: [
    'characterStage',
    'commentBubble',
    'cookieCounter',
    'deadAir',
    'flightSeat',
    'flashBanner',
    'gameRanking',
    'kujibikiPanel',
    'labelMaker',
    'lifeHourglass',
    'liveClock',
    'liverBingo',
    'luckyDraw',
    'snipeTimer',
    'toastWidgets',
    'userBoard',
    'userComment',
  ],
}
