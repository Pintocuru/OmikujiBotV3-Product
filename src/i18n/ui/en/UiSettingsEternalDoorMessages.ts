// products/src/i18n/ui/en/UiSettingsEternalDoorMessages.ts
export const uiSettingsEternalDoor = {
  uiSettings: {
    eternalDoor: {
      slots: {
        title: 'Character & doors',
        player: 'Running character',
        door: 'Door {n} image',
        doorSafe: 'Safe door image {n}',
        doorTrap: 'Trap door image (trap only)',
      },
      size: {
        label: 'Size',
        description: 'Shared size for the player and the doors',
      },
      revealByDesign: {
        label: 'Tell doors apart by design',
        description: 'When on, the two safe doors and the trap door look different. When off, they look the same',
      },
      successSound: {
        label: 'Extra success sound (mp3)',
        description:
          'Played in addition to the default sound when a door is broken. Leave empty for the default sound only',
      },
      failureSound: {
        label: 'Extra failure sound (mp3)',
        description:
          'Played in addition to the default sound when the trap door is hit. Leave empty for the default sound only',
      },
      soundPlaceholder: 'e.g. sounds/custom/success.mp3',
      background: {
        label: 'Background',
        description: 'Background at the start of the game',
      },
      backgrounds: {
        stadium: 'Stadium',
        schoolSportsDay: 'School sports day',
        shoppingStreet: 'Shopping street',
        stationConcourse: 'Station concourse',
        shrineApproach: 'Shrine approach',
        spaceStation: 'Space station',
      },
      changeBackground: {
        label: 'Change background on game over',
        description:
          'When on, the background changes to a different one each time the game restarts after a game over (the chosen start background is not changed)',
      },
    },
  },
}
