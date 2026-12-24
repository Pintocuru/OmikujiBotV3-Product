# Product Games

## 役割

Product Games は、Product に属するゲームスクリプトとツール用スクリプトです。ゲームスクリプトの実行契約、Registry、実行管理、Generator からの呼び出しは本家が提供します。

## 構成

- src/games/scripts/game/: ゲーム系スクリプト
- src/games/scripts/tool/: ツール系スクリプト
- 各スクリプトの definition.ts: キー、loader、meta、アイコン、リンクなどの定義
- src/register/devManifest.ts: Product スクリプトの登録一覧

## 定義と登録

一覧は `src/register/devManifest.ts` の `privateGames` を正とします。フォルダがあっても、そこに無いスクリプトは未登録です。

各スクリプトは `definition.ts` で本家の `defineGameScript` を使って定義します。追加手順は [add-feature.md](../conventions/add-feature.md) を参照してください。

## Console ゲーム画面との違い

ここでいうゲームスクリプトは、Generator のおみくじステップから呼び出される機能です。Product Console の別ウィンドウで動くゲーム画面（src/console/game/）とは別の仕組みです。

- ゲームスクリプト: src/games/scripts/
- Console ゲーム画面: src/console/game/

名前に「ゲーム」が含まれていても、登録先・実行環境・データ連携は異なります。
