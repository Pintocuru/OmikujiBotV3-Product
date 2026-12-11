// products/src/i18n/ui/en/UiSettingsLiverBingoMessages.ts
// UI settings translations: liverBingo
export const uiSettingsLiverBingo = {
  uiSettings: {
    liverBingo: {
      cardSize: {
        label: 'Card size',
        description: 'Number of cells per side of the bingo card',
      },
      color: {
        description:
          'Name: letters of cells in a completed line / Text: cell letters / Background: cell background / Accent: achievement and progress',
      },
      patterns: {
        label: 'Saved patterns',
        description:
          'Save the current card size, fixed items and random items under a name to call up later (colors are not included)',
        storage: {
          server: 'Saved on the server',
          browser:
            'Not connected to a server, so saved in this browser (switches to server-side saving once connected)',
        },
        namePlaceholder: 'Pattern name (e.g. singing stream, many first-timers)',
        save: 'Save current settings',
        empty: 'No saved patterns yet',
        summary: '{size}×{size} / {fixed} fixed / {random} random',
        apply: 'Load',
        overwrite: 'Overwrite',
        remove: 'Delete',
        applyConfirm:
          'Load "{name}"? The current card size, fixed items and random items will be replaced. Are you sure?',
        overwriteConfirm: 'Overwrite "{name}" with the current settings? Are you sure?',
        removeConfirm: 'Delete "{name}"? This cannot be undone. Are you sure?',
        result: {
          saved: 'Saved "{name}"',
          overwritten: 'Overwrote "{name}"',
          applied: 'Loaded "{name}"',
          removed: 'Deleted "{name}"',
        },
        error: {
          list: 'Could not load the list of saved patterns',
          save: 'Could not save (check the storage capacity and connection)',
          load: 'Could not load the pattern (it may have been deleted or be in a different format)',
          remove: 'Could not delete',
        },
      },
      packs: {
        label: 'Prompt packs',
        description:
          'Loads sets of prompts such as chat topics, games and singing streams (internet connection required)',
        load: 'Load pack list',
        loading: 'Loading…',
        indexError: 'Could not load the pack list. Check the connection and try again',
        packError: 'Could not load this pack. Try again',
        select: 'Select',
        back: 'Back to list',
        count: 'Contains {count} prompts',
        withFixed: 'Also import fixed items ({count})',
        withFixedNote:
          'Current fixed items will be replaced. They fill empty cells starting from those nearest the center',
        add: 'Add to random items',
        replace: 'Replace random items',
        replaceConfirm: 'Replace all current random items? Are you sure?',
        result: {
          added: 'Added {added} ({skipped} skipped because the same prompt already exists)',
          replaced: 'Replaced with {count} items',
          fixedSkipped: '{skipped} fixed items could not be placed because there were not enough cells',
        },
      },
      fixedItems: {
        label: 'Fixed items',
        description:
          'Add prompts for cells whose position is fixed, such as the central FREE. Non-fixed cells are chosen from the random items',
        empty: 'No fixed items (all cells are chosen from the random items)',
        add: '+ Add',
        remove: 'Delete',
        position: 'Position (click to change)',
        cell: 'Row {row}, column {col}',
      },
      randomItems: {
        label: 'Random items',
        description: 'Prompts assigned to non-fixed cells according to their appearance ratio',
        add: '+ Add',
        copy: 'Duplicate',
        remove: 'Delete',
      },
      item: {
        titlePlaceholder: 'Enter a prompt',
        weight: 'Appearance ratio ({percent}%)',
        target: 'Goal',
        unit: 'Unit',
        source: {
          label: 'How to progress',
          manual: 'Manual (click)',
          counterGroup: 'Auto from stream stats',
          variable: 'Auto from evaluation block variables',
          variablePlaceholder: 'Variable name (e.g. kawaii)',
          counter: {
            syoken: 'First-time viewers (first comment)',
            commenter: 'Number of commenters',
            totalComments: 'Number of comments',
            totalPrice: 'Gift amount',
            reaction: 'Number of reactions',
            follower: 'Follower increase',
            upVote: 'Like increase',
            viewer: 'Concurrent viewers (max)',
          },
          note: {
            auto: 'Progresses automatically as stream stats increase. Clicks and LiveConsole ± act as adjustments.',
            totalPrice: 'With the unit set to 100, every 100 yen advances it by 1.',
            viewer: 'Concurrent viewers progress by the maximum value since the prompt appeared.',
            variable:
              'Variables progress by the increase since the prompt appeared. If the variable is missing or non-numeric, it is 0.',
          },
        },
      },
    },
  },
} as const
