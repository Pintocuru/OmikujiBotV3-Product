// products/src/i18n/ui/en/UiSettingsSnipeTimerMessages.ts
// UI settings translations: snipeTimer
export const uiSettingsSnipeTimer = {
  uiSettings: {
    snipeTimer: {
      previewHint: 'Left click: start/stop / Right click: reset',
      animation: {
        label: 'Animation',
      },
      initialSeconds: {
        label: 'Initial seconds',
        description: 'Countdown seconds used when starting by click',
        unit: 'seconds',
      },
      secondAdjust: {
        label: 'Second rounding unit',
        description: 'When starting by click, rounds the seconds of the target time up to this unit',
        option: '{seconds}s',
      },
      alwaysVisible: {
        label: 'Always visible',
        description: 'When off, shown only while counting and after it ends (turn on to operate by click)',
      },
      afterShowSeconds: {
        label: 'Seconds shown after it ends',
      },
    },
  },
} as const
