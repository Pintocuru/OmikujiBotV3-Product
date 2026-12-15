// products/src/ui/game/EternalDoor/scripts/eternalDoorText.ts
// 配信画面の表示文言。配信画面(Generator)は翻訳辞書を持たないので、ここにまとめる。
// 説明はなるべくアイコン(Lucide。EternalDoorHud.vue)に任せ、文字は最小限にする。
export const ETERNAL_DOOR_TEXT = {
  /** 遊び方(ハートと吹き出しのアイコンの横。リアクションかコメントで動く) */
  howTo: 'リアクションかコメントしてね',
  gameOver: 'GAME OVER',
  /** 通過したときの大きな見出し(下に pass の数が続く) */
  breakthrough: '突破!!',
  newRecord: 'NEW RECORD!!',
  /** 通過した累計枚数の表示(数字のみ。アイコンは EternalDoorHud.vue) */
  pass: (n: number) => `${n}`,
} as const
