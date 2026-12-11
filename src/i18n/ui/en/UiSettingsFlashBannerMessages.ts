// products/src/i18n/ui/en/UiSettingsFlashBannerMessages.ts
// UI settings translations: flashBanner
export const uiSettingsFlashBanner = {
  uiSettings: {
    flashBanner: {
      previewHint: 'Click: toggle short/long text',
      sampleShort: 'This is a breaking news test message!',
      sampleLong:
        'This is a breaking news test message! Long text does not fit in the frame, so it scrolls slowly so you can read it to the end.',
      color: {
        label: 'Default color',
        description: 'Color used when there is no character',
      },
      label: {
        label: 'Label',
        description: 'Heading shown at the edge of the banner (e.g. BREAKING). Hidden when blank',
      },
      showItemOnRight: {
        label: 'Label position',
      },
      left: 'Show on the left',
      right: 'Show on the right',
      iconSize: {
        label: 'Icon size',
        description: 'Size of the character icon (0 to hide)',
      },
      scrollSpeed: {
        label: 'Scroll speed',
        unit: '{speed}px/s',
      },
      scrollReturnMode: {
        label: 'Scroll wrap',
        description: 'How the banner returns after a long text finishes scrolling',
        loop: {
          label: 'Loop',
          description: 'Immediately returns to the start at the edge',
        },
        fade: {
          label: 'Fade',
          description: 'Fades out and returns to the start',
        },
      },
    },
  },
} as const
