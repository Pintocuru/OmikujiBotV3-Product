// products/src/i18n/console/en/reactionRescue.ts
export const reactionRescue = {
  label: 'Reaction Rescue',
  title: 'Reaction Rescue',
  howTo:
    'Stick figures carrying reactions fall from above. Catch them below and bounce them back up to score. Miss one and it explodes, costing you life.',
  keys: 'A / D: move left and right   S: speed up the filter',
  startLive: 'Play with live reactions',
  startAuto: 'Play on auto',
  autoNote: 'Auto mode uses simulated reactions and is not recorded',
  liveWarning: 'Reactions are not connected. You can still play on auto',
  hp: 'Life',
  score: 'Score',
  time: 'Time',
  abort: 'Quit',
  over: 'Game over',
  again: 'Play again',
  toMenu: 'Menu',
  playerName: 'Streamer',
  status: {
    connecting: 'Connecting',
    ready: 'Reactions connected',
    retry: 'Reconnect',
  },
  record: {
    saving: 'Saving…',
    saved: 'Saved',
    retry: 'Retry',
    connectionError: 'Could not connect to the server',
    autoSkipped: 'Auto mode is not recorded',
  },
} as const
