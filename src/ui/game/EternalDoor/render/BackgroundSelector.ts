// products/src/ui/game/EternalDoor/render/BackgroundSelector.ts
// 背景の選択。エディターで選んだ開始背景と、ゲームオーバーからの再開ごとの背景変更(実行中だけの状態)を持つ。
import { ETERNAL_DOOR_BACKGROUNDS, type EternalDoorBackgroundType } from '@product/types/ui'
import { pickNextBackground } from '../scripts/eternalDoorBackground'
import { buildBackgroundTheme, type BackgroundTheme } from './backgrounds'

export class BackgroundSelector {
  /** 作った背景(使うときに 1 度だけ作る) */
  private readonly themes = new Map<EternalDoorBackgroundType, BackgroundTheme>()
  /** エディターで選んだ開始背景 */
  private start: EternalDoorBackgroundType = ETERNAL_DOOR_BACKGROUNDS[0]
  /** ゲームオーバーからの再開ごとに背景を変えるか */
  private changeOnGameOver = false
  /** ランダムに変わったあとの背景(実行中だけの状態。設定の開始背景は書き換えない)。null なら開始背景 */
  private runtime: EternalDoorBackgroundType | null = null

  /** 開始背景と、再開ごとの背景変更。どちらかが変わったら、ランダムに変わった背景は捨てて、開始背景からやり直す */
  set(start: EternalDoorBackgroundType, changeOnGameOver: boolean): void {
    if (start !== this.start || changeOnGameOver !== this.changeOnGameOver) this.runtime = null
    this.start = start
    this.changeOnGameOver = changeOnGameOver
  }

  /** ゲームオーバーからの再開。設定が ON なら、いまの背景以外へ変える(同じ背景は続かない) */
  onRestart(rng: () => number = Math.random): void {
    if (!this.changeOnGameOver) return
    this.runtime = pickNextBackground(this.runtime ?? this.start, ETERNAL_DOOR_BACKGROUNDS, rng)
  }

  get theme(): BackgroundTheme {
    const key = this.runtime ?? this.start
    let theme = this.themes.get(key)
    if (!theme) {
      theme = buildBackgroundTheme(key)
      this.themes.set(key, theme)
    }
    return theme
  }
}
