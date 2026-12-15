// products/src/ui/game/EternalDoor/render/screenShake.ts
// 画面揺れ。揺らす要素(盤面の canvas とキャラクターをまとめた層)の transform を直接書き換える。
import { STAGE_HEIGHT } from '../scripts/eternalDoorConstants'

/** ドアを通過した瞬間の画面揺れ(成功・失敗とも同じ)。振れ幅(内部解像度 px)と、収まる速さ(1 秒あたり) */
const SHAKE_AMPLITUDE = 6
const SHAKE_DECAY = 2.2

export class ScreenShake {
  private power = 0
  private target: HTMLElement | null = null

  /** 揺らす要素。揺れは盤面の大きさに比例させる */
  setTarget(el: HTMLElement | null): void {
    this.target = el
  }

  /** 揺らす(1 が最大) */
  trigger(): void {
    this.power = 1
  }

  /** 収めながら、揺れを DOM に反映(振れ幅は内部解像度 px。少し拡大して、端の隙間を隠す) */
  update(dt: number): void {
    this.power = Math.max(0, this.power - dt * SHAKE_DECAY)
    const el = this.target
    if (!el) return
    if (this.power <= 0) {
      el.style.transform = ''
      return
    }
    const unit = el.clientHeight / STAGE_HEIGHT
    const amp = this.power * SHAKE_AMPLITUDE * unit
    const dx = (Math.random() - 0.5) * 2 * amp
    const dy = (Math.random() - 0.5) * 2 * amp
    el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1.04)`
  }

  dispose(): void {
    if (this.target) this.target.style.transform = ''
    this.target = null
  }
}
