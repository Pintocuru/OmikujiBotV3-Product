// products/src/console/game/UserRace/maps/UserRaceMessageMap.ts
import i18n from '@/i18n/consoleI18n'

const t = (key: string, values?: Record<string, string | number>) => i18n.global.t(key, values ?? {})

export const userRaceMessages = {
  get title() {
    return t('consoleViews.userRace.label')
  },
  controls: {
    get start() {
      return t('consoleViews.userRace.controls.start')
    },
    get again() {
      return t('consoleViews.userRace.controls.again')
    },
    get reset() {
      return t('consoleViews.userRace.controls.reset')
    },
    get hide() {
      return t('consoleViews.userRace.controls.hide')
    },
    get hint() {
      return t('consoleViews.userRace.controls.hint')
    },
    get loading() {
      return t('consoleViews.userRace.controls.loading')
    },
  },
  notEnough: (min: number) => t('consoleViews.userRace.notEnough', { min }),
  get idle() {
    return t('consoleViews.userRace.idle')
  },
  result: {
    get title() {
      return t('consoleViews.userRace.result.title')
    },
    points: (points: number) => t('consoleViews.userRace.result.points', { points }),
    get note() {
      return t('consoleViews.userRace.result.note')
    },
  },
  record: {
    get saving() {
      return t('consoleViews.userRace.record.saving')
    },
    saved: (streamId: string) => t('consoleViews.userRace.record.saved', { streamId }),
    error: (message: string) => t('consoleViews.userRace.record.error', { message }),
    get retry() {
      return t('consoleViews.userRace.record.retry')
    },
  },
} as const
