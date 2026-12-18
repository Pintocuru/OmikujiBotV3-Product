// products/src/ui/user/CampFesta/scripts/campColors.ts
// 陣営カラー(赤・緑・青・黄)。values の並び順に左から割り当てる
// 値は「R G B」の空白区切り。CSS では rgb(var(--camp) / 0.5) のように使う
export const CAMP_COLORS = ['239 68 68', '34 197 94', '59 130 246', '250 204 21'] as const

export const getCampColor = (index: number): string => CAMP_COLORS[index % CAMP_COLORS.length]
