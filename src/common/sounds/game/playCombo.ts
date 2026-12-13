// products/src/common/sounds/synth/game/playCombo.ts
import { clampVolume, playTone, type SoundOptions } from '../audioCore'

/** 段階の上限(これ以上は同じ音程) */
export const COMBO_MAX_STEP = 24

/** コンボ・連鎖。step が 1 つ上がるごとに半音上がる短音(0〜24 に丸める。NaN は 0) */
export const playCombo = (step: number, options: SoundOptions = {}): void => {
  const safe = Number.isFinite(step) ? Math.min(COMBO_MAX_STEP, Math.max(0, Math.floor(step))) : 0
  playTone({ frequency: 523 * 2 ** (safe / 12), durationSeconds: 0.09, volume: clampVolume(options.volume), type: 'square' })
}
