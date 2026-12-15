// products/src/ui/game/EternalDoor/scripts/eternalDoorText.ts
// 配信画面の表示文言。配信画面(Generator)は翻訳辞書を持たないので、ここにまとめる。
export const ETERNAL_DOOR_TEXT = {
  progress: 'ドアまで',
  cleared: '突破',
  best: '最高記録',
  unit: '枚',
  howTo: 'リアクションで正解レーンが光る! でも押すたびに下のレーンへ移動するよ',
  gameOver: 'GAME OVER',
  result: '結果',
  pass: (n: number) => `${n}枚通過！`,
} as const
