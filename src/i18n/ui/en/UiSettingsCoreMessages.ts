// products/src/i18n/ui/en/UiSettingsCoreMessages.ts
// UI settings translations: common / characterStage / lifeHourglass / slots
export const uiSettingsCore = {
  uiSettings: {
    common: {
      emptyMessage: '(blank)',
    },
    lifeHourglass: {
      carryOver: {
        label: 'Carry over grains from previous sessions',
        descriptionOn: 'ON: shows the running total from previous sessions / OFF: shows only this stream',
        descriptionUnavailable: 'Currently unavailable because there is no server (resets to 0 on each launch)',
      },
      preview: {
        viewer: 'Viewers',
        time: 'Time',
        gift: 'Gift',
        reset: 'Reset',
        add10s: '+10s',
        add1m: '+1 min',
        add10m: '+10 min',
        add1h: '+1 hour',
      },
    },
    slots: {
      promptCard: {
        line1: {
          title: 'First line',
          description: 'First line of the prompt card',
        },
        line2: {
          title: 'Second line',
          description: 'Second line of the prompt card (add it on a second post for a delayed reveal)',
        },
        line3: {
          title: 'Third line',
          description: 'Third line of the prompt card (for components that use it)',
        },
        line4: {
          title: 'Fourth line',
          description: 'Fourth line of the prompt card (for components that use it)',
        },
        line5: {
          title: 'Fifth line',
          description: 'Fifth line of the prompt card (for components that use it)',
        },
        line6: {
          title: 'Sixth line',
          description: 'Sixth line of the prompt card (for components that use it)',
        },
        line7: {
          title: 'Seventh line',
          description: 'Seventh line of the prompt card (for components that use it)',
        },
        line8: {
          title: 'Eighth line',
          description: 'Eighth line of the prompt card (for components that use it)',
        },
      },
      liveClock: {
        caption: {
          title: 'Bottom message',
          description: 'Message kept below the clock until the next one arrives (blank = no update)',
        },
        message: {
          title: 'Flip display',
          description: 'Message shown temporarily when the clock flips',
        },
      },
      flashBanner: {
        message: {
          title: 'Display text',
          description: 'Text shown on the banner',
        },
        defaultMessage: {
          title: 'Text when there are no comments',
          description:
            'Text shown while no comments are arriving. Placeholders are available (uses the most recent one)',
        },
      },
      snipeTimer: {
        targetAt: {
          title: 'Target time',
          description: 'Epoch milliseconds. Normally determined from comments by the SnipeTimer game script',
        },
      },
      characterStage: {
        seconds: {
          description: '0 means no limit. Defaults if blank',
        },
        xMin: {
          title: 'Position X min',
          description:
            '0-100 (%). If min and max match, the position is fixed; otherwise it is random within the range',
        },
        xMax: {
          title: 'Position X max',
          description: '0-100 (%)',
        },
        yMin: {
          title: 'Position Y min',
          description: '0-100 (%). The top of the screen is 0',
        },
        yMax: {
          title: 'Position Y max',
          description: '0-100 (%)',
        },
        scale: {
          description: '1 is standard. Defaults to 1 if blank',
        },
        motion: {
          description: 'Motion key (e.g. fade, slideUp). Defaults if blank',
        },
        clearPrevious: {
          description: 'If true, clears previous displays before showing',
        },
        motionDuration: {
          description: 'Duration of the enter/exit motions in seconds. 0.4-5 (smaller is faster). Defaults to 1',
        },
        anchor: {
          description:
            'Which point of the character image position X/Y refers to (e.g. bottomRight). Defaults if blank',
        },
      },
    },
  },
} as const
