// products/src/i18n/ui/en/UiSettingsFlightSeatMessages.ts
// UI settings translations: flightSeat
export const uiSettingsFlightSeat = {
  uiSettings: {
    flightSeat: {
      preset: {
        label: 'Preset',
      },
      customLayout: {
        label: 'Custom layout',
        description: 'Specify the number of seats per row as a JSON array (e.g. [12, 13, 12])',
        invalid: 'Invalid JSON format',
      },
      statKey: {
        label: 'Status at the bottom right',
        none: 'Hidden',
        userName: 'User name',
        tc: 'Chat count',
        giftPrice: 'Gift amount',
      },
      preview: {
        totalSeats: 'Current seats: {n}',
        addUser: '👤 Board',
        reset: '🔄 Reset',
      },
      presets: {
        grid3x3: '3×3 grid',
        row: 'Single row',
        column: 'Single column',
        standardCabin: 'Standard cabin',
        regionalJet: 'Regional jet',
        wideBody: 'Wide-body layout',
        fullLongHaul: 'Full long-haul flight',
        jumboCabin: 'Jumbo cabin',
        normalClass: 'Typical class',
        smallClass: 'Small class',
        twoClasses: 'Two classes combined',
        wholeGrade: 'Whole grade',
        friends100: 'Can we make 100 friends?',
        fill300: 'Fill 300 seats, VTuber!',
      },
    },
  },
} as const
