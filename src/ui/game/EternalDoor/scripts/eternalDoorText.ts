// products/src/ui/game/EternalDoor/scripts/eternalDoorText.ts
// 配信画面の表示文言。配信画面(Generator)は翻訳辞書を持たないので、ここにまとめる。
// 説明はなるべくアイコン(Lucide。EternalDoorHud.vue)に任せ、文字は最小限にする。
export const ETERNAL_DOOR_TEXT = {
  /** 遊び方(ハートのアイコンの横。リアクションを押す) */
  howTo: 'リアクション押してね',
  gameOver: 'GAME OVER',
  pass: (n: number) => `${n}`,
} as const
