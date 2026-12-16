// products/src/i18n/editor/en/maps/ScenarioMapMessages.ts
export const scenarioMapMessages = {
  mapText: {
    gameMeta: {
      BomberSpin: {
        label: 'Bomber Spin',
        description: 'An omikuji inspired by APPLI - BOMBERSPIN2',
      },
      DwarfBomb: {
        label: 'Rabbit Slot',
        description: 'An omikuji inspired by Nolimit City - Fire in the Hole',
      },
      MultiplyBonanza: {
        label: 'Sakura Blizzard Slot',
        description: 'An omikuji inspired by Wing - FURAIJIN',
      },
      GoogolClover: {
        label: 'Googol Clover',
        description: 'An omikuji inspired by Future Friends Games - CloverPit',
      },
      HugEmAll: {
        label: 'Dungeon Slot',
        description: 'An omikuji inspired by Nolimit City - Kill Em All',
      },
      FortuneRanking: {
        label: 'Fortune Ranking',
        description: 'Extension script that creates a ranking of fruits and other items',
      },
      SnipeTimer: {
        label: 'SnipeTimer',
        description:
          'Extension script that starts a countdown at the time given in a comment (e.g. in 30 seconds, 21:30)',
      },
    },
    // Descriptions of game input fields and output variables (declared in src/games/scripts/**/meta.ts)
    gameParams: {
      BomberSpin: {
        symbol: {
          label: 'Symbol',
          description: 'The symbol to use. Leave blank for no preference',
          options: {
            cherry: 'Cherry',
            orange: 'Orange',
            plum: 'Plum',
            melon: 'Melon',
            bell: 'Bell',
            hat: 'Hat',
            coin: 'Coin',
            diamond: 'Diamond',
          },
        },
        spin: { label: 'Spins', description: '3 to 8. Leave blank for no preference' },
      },
      DwarfBomb: {
        mode: {
          label: 'Starting item',
          description: 'The item the first dwarf holds. Leave blank to start with none',
          options: { pickaxe: 'Pickaxe', tnt: 'TNT', both: 'Pickaxe + TNT' },
        },
      },
      MultiplyBonanza: {
        mode: {
          label: 'Mode',
          description: 'Leave blank for normal',
          options: { wind: 'Wind', thunder: 'Thunder', both: 'Wind + Thunder' },
        },
      },
      HugEmAll: {
        mode: {
          label: 'Mode',
          description:
            'Blank: normal / lucky: +1 initial HP and higher critical chance / berserker: double damage and double HP cost / shield: no HP cost and half damage',
          options: { lucky: 'Lucky', berserker: 'Berserker', shield: 'Shield' },
        },
      },
      FortuneRanking: {
        projectName: {
          label: 'Project name',
          description: 'Prefix added to variable names. Defaults to fortune if blank',
        },
        fruits: {
          label: 'Items',
          description:
            'Comma-separated "label:key" pairs (e.g. strawberry:strawberry,grape:grape). Defaults to the standard 10 if blank',
        },
      },
      SnipeTimer: {
        min: {
          label: 'Minimum seconds',
          description: 'Minimum seconds until the target time (times closer than this are pushed back)',
        },
        max: {
          label: 'Maximum seconds',
          description: 'Maximum seconds until the target time (times farther than this are pulled in. Up to 43200)',
        },
        adjust: { label: 'Rounding unit', description: 'Rounds the seconds of the target time up to this unit' },
      },
    },
    gameOutputs: {
      BomberSpin: {
        bomberspin_payout: 'Payout',
        bomberspin_symbol: 'Symbol (ranking mark)',
        bomberspin_message: 'Result message',
      },
      DwarfBomb: { dwarfbomb_payout: 'Payout', dwarfbomb_day: 'Days elapsed', dwarfbomb_message: 'Result message' },
      MultiplyBonanza: {
        multiplybonanza_payout: 'Payout',
        multiplybonanza_symbol: 'Symbols (ranking mark)',
        multiplybonanza_message: 'Result message',
      },
      HugEmAll: { hugemall_payout: 'Payout', hugemall_message: 'Result message' },
      GoogolClover: {
        googolclover_score: 'Score',
        googolclover_symbol: 'Success count (ranking mark)',
        googolclover_scoreText: 'Score display text',
        googolclover_rankingScore: 'Ranking score (no upper limit)',
        googolclover_message: 'Result message',
      },
    },
  },
} as const
