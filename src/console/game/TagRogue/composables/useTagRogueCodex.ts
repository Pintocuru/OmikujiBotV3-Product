// products/src/console/game/TagRogue/composables/useTagRogueCodex.ts
// レシピ図鑑の読み込み・保存 (配信者単位)
import { onMounted, ref } from 'vue'
import { gameConfigApi } from '@/manager/services/gameConfigApi'
import { RECIPES, recipeKey, type Recipe } from '../scripts/tagRogueEngine'

export function useTagRogueCodex() {
  const discoveredRecipes = ref<Recipe[]>([])
  let loaded = false
  let loading = false
  let pending: Recipe[] = []

  const persist = async (made: readonly Recipe[]) => {
    const recipes = new Map(discoveredRecipes.value.map((recipe) => [recipeKey(recipe), recipe]))
    made.forEach((recipe) => recipes.set(recipeKey(recipe), recipe))
    const next = [...recipes.values()]
    if (JSON.stringify(next) === JSON.stringify(discoveredRecipes.value)) return

    try {
      await gameConfigApi.saveConfig('tagRogueCodex', { dataVersion: 2, recipes: next })
      discoveredRecipes.value = next
    } catch (error) {
      // 保存に失敗した分は保持し、次回の保存要求時に再試行する
      pending = [...pending, ...made]
      console.error('[TagRogue] レシピ図鑑の保存に失敗しました:', error)
    }
  }

  const load = async () => {
    if (loaded || loading) return
    loading = true
    try {
      const raw = await gameConfigApi.loadConfig('tagRogueCodex')
      const recipes = raw?.recipes
      if (Array.isArray(recipes)) {
        // 保存分は読みだけを使い、辞書にある料理を引き直す (旧い武器・薬などは外れる)
        const keys = new Set(
          recipes.map((value) => {
            const reading = (value as Partial<Recipe> | null)?.reading
            return typeof reading === 'string' ? recipeKey({ reading }) : ''
          })
        )
        discoveredRecipes.value = RECIPES.filter((recipe) => keys.has(recipeKey(recipe)))
      }
      loaded = true
      if (pending.length) {
        const queued = pending
        pending = []
        await persist(queued)
      }
    } catch (error) {
      console.error('[TagRogue] レシピ図鑑の読み込みに失敗しました:', error)
    } finally {
      loading = false
    }
  }

  const saveDiscoveredRecipes = async (made: readonly Recipe[]) => {
    if (!loaded) {
      pending = [...pending, ...made]
      // 初回ロード失敗後も、次の保存要求で再読込を試みる
      await load()
      return
    }
    const queued = pending
    pending = []
    await persist([...queued, ...made])
  }

  onMounted(() => {
    void load()
  })

  return { discoveredRecipes, saveDiscoveredRecipes }
}
