// products/src/console/game/TagRogue/composables/useTagRogueCodex.ts
// レシピ図鑑の読み込み・保存 (配信者単位)
import { onMounted, ref } from 'vue'
import { gameConfigApi } from '@/manager/services/gameConfigApi'
import type { Recipe } from '../scripts/tagRogueEngine'

export const recipeKey = (recipe: Recipe) => recipe.kind + ':' + [...recipe.reading].sort().join('')

export function useTagRogueCodex() {
  const discoveredRecipes = ref<Recipe[]>([])
  // 読み込みが終わる前・失敗した後に保存すると、既存の図鑑を今回の分だけで上書きしてしまう
  let loaded = false
  let pending: Recipe[] = []

  const saveDiscoveredRecipes = async (made: readonly Recipe[]) => {
    if (!loaded) {
      pending = [...pending, ...made]
      return
    }
    const recipes = new Map(discoveredRecipes.value.map((recipe) => [recipeKey(recipe), recipe]))
    made.forEach((recipe) => recipes.set(recipeKey(recipe), recipe))
    const next = [...recipes.values()]
    if (next.length === discoveredRecipes.value.length) return
    discoveredRecipes.value = next
    try {
      await gameConfigApi.saveConfig('tagRogueCodex', { dataVersion: 1, recipes: next })
    } catch (error) {
      console.error('[TagRogue] レシピ図鑑の保存に失敗しました:', error)
    }
  }

  onMounted(() => {
    void gameConfigApi
      .loadConfig('tagRogueCodex')
      .then(async (raw) => {
        const recipes = raw?.recipes
        if (Array.isArray(recipes)) {
          discoveredRecipes.value = recipes.filter(
            (value): value is Recipe =>
              typeof value === 'object' &&
              value !== null &&
              typeof (value as Record<string, unknown>).word === 'string' &&
              typeof (value as Record<string, unknown>).reading === 'string' &&
              ['weapon', 'recovery', 'hint'].includes(String((value as Record<string, unknown>).kind))
          )
        }
        loaded = true
        if (pending.length) {
          const queued = pending
          pending = []
          await saveDiscoveredRecipes(queued)
        }
      })
      .catch((error) => console.error('[TagRogue] レシピ図鑑の読み込みに失敗しました:', error))
  })

  return { discoveredRecipes, saveDiscoveredRecipes }
}
