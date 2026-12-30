// products/src/console/game/TagRogue/composables/useTagRogueCodex.ts
// レシピ図鑑の読み込み・保存 (配信者単位)
import { onMounted, ref } from 'vue'
import { gameConfigApi } from '@/manager/services/gameConfigApi'
import { RECIPES, recipeKey, type Recipe } from '../scripts/tagRogueEngine'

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
      await gameConfigApi.saveConfig('tagRogueCodex', { dataVersion: 2, recipes: next })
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
          // 保存分は読みだけを使い、辞書にある料理を引き直す (旧い武器・薬などは外れる)
          const keys = new Set(
            recipes.map((value) => {
              const reading = (value as Partial<Recipe> | null)?.reading
              return typeof reading === 'string' ? recipeKey({ word: '', reading }) : ''
            })
          )
          discoveredRecipes.value = RECIPES.filter((recipe) => keys.has(recipeKey(recipe)))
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
