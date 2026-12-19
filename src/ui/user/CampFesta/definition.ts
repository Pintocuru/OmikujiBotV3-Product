// products/src/ui/user/CampFesta/definition.ts
import { defineUi } from '@/register/define/defineUi'
import { registerStandardCampFestaComponents } from '@product/ui/user/CampFesta/components/standard/register'
import { registerSeasonCampFestaComponents } from '@product/ui/user/CampFesta/components/season/register'

export const campFestaUi = defineUi({
  kind: 'campFesta',
  icon: 'Gift',
  loader: () => import('@product/ui/user/CampFesta/CampFesta.vue'),
  editor: () => import('@product/ui/user/CampFesta/editor/CampFestaEditor.vue'),
  messageSpec: { bubble: false, slots: [] },
  registerComponents: (select) => {
    registerStandardCampFestaComponents(select)
    registerSeasonCampFestaComponents(select)
  },
})
