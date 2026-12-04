# Product Console

## 役割

Product Console は、LiveConsole に追加する商品固有の操作画面・ブラウザゲームです。LiveConsole の起動、タブ管理、共通画面 Registry、共通 API クライアント基盤は本家が担当します。

## 構成

- src/console/control/: 配信中の操作画面
- src/console/game/: 別ウィンドウで開くブラウザゲーム
- src/console/game/common/: Product のゲーム画面間で共有する処理
- 各画面の definition.ts: キー、loader、表示名、アイコン、カテゴリ、起動方式などの定義
- src/register/registerPrivate.ts: Product Console 画面の登録入口

## 現在の画面

| カテゴリ | 画面 | 概要 |
| --- | --- | --- |
| control | BingoConsole | ビンゴの操作・状態管理 |
| control | Amidakuji | あみだくじの操作 |
| game | UserRace | ユーザーを対象にしたレースゲーム |
| game | OshikuraChain | コメント参加型のおしくらチェイン |
| game | WordAlchemy | 言葉を使った錬金ゲーム |

この一覧は登録入口の現状を示します。配布パッケージに含まれる画面は、各パッケージの登録内容によって異なります。

## 登録

各画面の definition.ts で、本家の defineConsoleView を使って画面定義を作ります。Product 側では registerPrivate.ts の consoleViewDefinitions 配列に定義を追加し、registerConsoleViewDefinitions に渡します。

配列の順序はタブの表示順に影響します。画面を追加した場合は、定義ファイルだけでなく登録配列も更新してください。

## 起動方式と通信

起動方式などの共通契約は本家の Console Registry に従います。Product の画面は、本家が提供する API クライアント・サーバー API を利用します。ビンゴのように Product 独自 API が必要な場合は、Product の Manager サービスと Server ハンドラーを追加します。

Console から OBS 側の UI へ、JSON を渡すだけでよい場合は、機能ごとの専用 API を足さず、共有ステート API (`liveStateApi`) を使います。Console が `key` と値を保存し、UI が `sinceRev` 付きで読みます。書き込みは Console のみ、保存はメモリのみです。詳細は [Server](./Server.md) を参照してください。

## 本家との責務分担

Product は画面本体と画面固有の処理を担当します。LiveConsole の共通シェル、タブ・ウィンドウ管理、共通通信基盤、共通データ API は本家側の責務です。
