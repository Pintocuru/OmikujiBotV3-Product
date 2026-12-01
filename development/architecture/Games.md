# Product Games

## 役割

Product Games は、Product に属するゲームスクリプトとツール用スクリプトです。ゲームスクリプトの実行契約、Registry、実行管理、Generator からの呼び出しは本家が提供します。

## 構成

- src/games/scripts/game/: ゲーム系スクリプト
- src/games/scripts/tool/: ツール系スクリプト
- 各スクリプトの definition.ts: キー、loader、meta、アイコン、リンクなどの定義
- src/register/registerPrivate.ts: Product スクリプトの登録入口

## 現在の定義

registerPrivate.ts の gameScriptDefinitions には、現在次の定義が登録されています。

| 分類 | スクリプト |
| --- | --- |
| game | BomberSpin |
| game | DwarfBomb |
| game | MultiplyBonanza |
| game | GoogolClover |
| game | HugEmAll |
| tool | FortuneRanking |
| tool | SnipeTimer |

登録一覧は実装に合わせて更新してください。フォルダに存在することと、実際に登録・利用可能であることは同じではありません。

## 登録

各スクリプトの definition.ts で、本家の defineGameScript を使って定義します。定義を registerPrivate.ts の gameScriptDefinitions 配列へ追加し、registerGameScriptDefinitions に渡します。

入力・出力の宣言や実行契約などは本家の Games の仕組みに従います。Product 側では、個々のスクリプト実装と、その meta・翻訳などの追加定義を管理します。

## Console ゲーム画面との違い

ここでいうゲームスクリプトは、Generator のおみくじステップから呼び出される機能です。Product Console の別ウィンドウで動くゲーム画面（src/console/game/）とは別の仕組みです。

- ゲームスクリプト: src/games/scripts/
- Console ゲーム画面: src/console/game/

名前に「ゲーム」が含まれていても、登録先・実行環境・データ連携は異なります。
