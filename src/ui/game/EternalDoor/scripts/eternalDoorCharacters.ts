// products/src/ui/game/EternalDoor/scripts/eternalDoorCharacters.ts
// 設定の characters(最大 4 枠)を、表示用の画像レイヤーに解決する。
// 解決は component の外で行う(ジェネレーターは appStore、エディターのプレビューは omikujiStore のキャラクターを使うため)
import type { useCharacters } from '@/common/characters/useCharacters'
import type { EternalDoorType } from '@product/types/ui'
import { LANE_COUNT } from './eternalDoorConstants'

type CharacterResolver = Pick<ReturnType<typeof useCharacters>, 'hasImage' | 'resolveEmotion' | 'iconSrc'>

export type EternalDoorLayers = {
  /** 走るキャラクター(1 枠目)。画像がなければ空 */
  characterLayers: string[]
  /** ドアの画像(2〜4 枠目 = 3 枠)。画像がない枠は空(ドット絵のドア)。枠の使い分けは eternalDoorSlots.ts */
  doorLayers: string[][]
}

const layersOf = (resolver: CharacterResolver, ref: EternalDoorType['characters'][number] | undefined): string[] => {
  if (!ref || !ref.characterKey || !resolver.hasImage(ref.characterKey)) return []
  return resolver.iconSrc(ref.characterKey, resolver.resolveEmotion(ref.characterKey, ref.iconKey))
}

export const resolveEternalDoorLayers = (
  characters: EternalDoorType['characters'],
  resolver: CharacterResolver
): EternalDoorLayers => ({
  characterLayers: layersOf(resolver, characters[0]),
  doorLayers: Array.from({ length: LANE_COUNT }, (_, lane) => layersOf(resolver, characters[lane + 1])),
})
