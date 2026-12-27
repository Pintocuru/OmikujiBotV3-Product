// products/packages/2026-Q4/RatingCheck/console.ts
// LiveConsole 用のアクセスポイント。build.ts の getProjects で withConsole を true にしたときだけ同梱される
import LiveConsole from '@/console/App.vue'
import { startConsole } from '@/register/start/startConsole'
import { usersConsoleView } from '@/console/control/UsersConsole/definition'
import { contestRankView } from '@product/console/control/ContestRank/definition'
import { addConsoleMessages } from '@/i18n/consoleI18n'
import { privateConsoleMessages } from '@product/i18n'
import '@assets/styles/DaisyUi.css'

// このパッケージに同梱する画面。使わない画面は、ここから消すと配布物から外れる
// Product 側 console 画面の文言 (contestRank 等) を登録する。無いと生キー表示になる
addConsoleMessages(privateConsoleMessages)
startConsole([contestRankView, usersConsoleView], LiveConsole)
