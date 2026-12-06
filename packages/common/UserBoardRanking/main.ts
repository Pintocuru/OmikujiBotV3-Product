// products/packages/common/UserBoardRanking/main.ts

import App from '@/generator/App.vue'

import { startGenerator } from '@/register/start/startGenerator'

import { manifest } from './manifest'

import '@assets/styles/DaisyUiObs.css'

startGenerator(manifest, App)
