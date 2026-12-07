// products/src/ui/user/UserBoard/composables/teamCharacters.ts
// チームのキャラクター: 設定 (characters) を、チーム色ごとの表示用データに解決する
import type { InjectionKey, Ref } from 'vue'
import type { useCharacters } from '@/common/characters/useCharacters'
import { TEAM_COLOR_ORDER } from '@/types/api'
import type { DaisyUIColorType } from '@/types/core'
import type { ShownCharacter, UserBoardType } from '@product/types/ui'

type CharacterResolver = Pick<
  ReturnType<typeof useCharacters>,
  'hasImage' | 'resolveEmotion' | 'iconSrc' | 'getCharacter'
>

/** チーム色 → 表示するキャラクター。画像のないチームは含めない (色ドットで表示する) */
export type TeamCharacterMap = Partial<Record<DaisyUIColorType, ShownCharacter>>

/**
 * 設定のキャラクターを、チーム色の順 (TEAM_COLOR_ORDER) に割り当てて、表示用に解決する
 * 解決は component の外で行う (ジェネレーターは appStore、エディターのプレビューは omikujiStore のキャラクターを使うため)
 */
export function resolveTeamCharacters(
  characters: UserBoardType['characters'],
  resolver: CharacterResolver
): TeamCharacterMap {
  const map: TeamCharacterMap = {}
  TEAM_COLOR_ORDER.forEach((team, index) => {
    const setting = characters[index]
    if (!setting || !resolver.hasImage(setting.characterKey)) return
    const emotion = resolver.resolveEmotion(setting.characterKey, setting.iconKey)
    map[team] = {
      key: setting.characterKey,
      layers: resolver.iconSrc(setting.characterKey, emotion),
      animation: resolver.getCharacter(setting.characterKey)?.image[emotion]?.animation,
    }
  })
  return map
}

/** UserBoardSelector が提供し、TeamCharacter が受け取る (提供がなければ、全チームが色ドット) */
export const teamCharactersKey: InjectionKey<Ref<TeamCharacterMap>> = Symbol('userBoardTeamCharacters')
