// products/src/ui/user/UserBoard/parts/teamIcons.ts
// チームのアイコン: TEAM_COLOR_ORDER の順に割り当てる (色に頼らず、チームを見分けるための目印)
import type { Component } from 'vue'
import { Circle, Droplets, Flame, Heart, Leaf, Moon, Sparkles, Star, Zap } from '@lucide/vue'
import { TEAM_COLOR_ORDER } from '@/types/api'
import type { DaisyUIColorType } from '@/types/core'

const TEAM_ICONS: readonly Component[] = [Flame, Droplets, Zap, Leaf, Star, Heart, Sparkles, Moon]

export const teamIcon = (team: DaisyUIColorType): Component => TEAM_ICONS[TEAM_COLOR_ORDER.indexOf(team)] ?? Circle
