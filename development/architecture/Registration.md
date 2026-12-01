# Product 登録の仕組み

## 役割

Product の UI、ゲームスクリプト、Console 画面、レイアウト、翻訳などを、本家の共通基盤へ接続する登録処理を説明します。

Product は本家の登録 API を利用し、Product 固有の定義を追加します。共通 Registry や登録関数そのものは本家側にあります。

## 登録入口

src/register/registerPrivate.ts の registerAllPrivate() が Product の登録入口です。現在の処理順は次のとおりです。

1. 本家の registerAll() を呼ぶ。
2. 本家の registerAllConsoleViews() を呼ぶ。
3. Product の Editor 向け翻訳と Console 向け翻訳を追加する。
4. Product の UI レイアウト対応表を登録する。
5. Product の UI 定義を登録する。
6. Product のゲームスクリプト定義を登録する。
7. Product の Console 画面定義を登録する。
8. Product のレイアウト loader を登録する。

登録対象は同ファイル内の配列・オブジェクトに集約されています。

## UI

- 定義関数: 本家の defineUi
- 定義一覧: uiDefinitions
- 登録関数: 本家の registerUiDefinitions
- レイアウト対応表: src/ui/uiLayoutMap.ts
- レイアウト loader: privateLayoutLoaders

UI を追加するときは、UI フォルダ内の definition.ts を作成し、uiDefinitions に追加します。レイアウトを使う場合は対応表と loader も更新します。

## ゲームスクリプト

- 定義関数: 本家の defineGameScript
- 定義一覧: gameScriptDefinitions
- 登録関数: 本家の registerGameScriptDefinitions

スクリプトの実装・meta と定義を作成し、gameScriptDefinitions に追加します。

## Console 画面

- 定義関数: 本家の defineConsoleView
- 定義一覧: consoleViewDefinitions
- 登録関数: 本家の registerConsoleViewDefinitions

画面の実装と definition.ts を作成し、consoleViewDefinitions に追加します。配列順がタブの並び順に関係するため、追加位置にも注意します。

## Server API

Product の Server API は別の入口 server/registerPrivateRoutes.ts から登録します。本家の registerApiRoutes を利用し、Product の API アクションとハンドラーを共通 Router に追加します。詳細は [Server](./Server.md) を参照してください。

## 本家側との接続

本家の開発用 Editor / Console 起動処理が Product の登録入口を読み込みます。また、本家の開発用 API 起動処理が Product の Server 登録関数を呼び出します。

このため、Product リポジトリだけを clone しても、登録・起動の全体像は確認できません。本家側の呼び出し元と alias 設定も併せて確認してください。

## 登録漏れの確認

本家側には登録の整合性を確認するテストがあります。Product の登録内容を変更した場合は、本家側の Product 登録テストも含めて実行してください。

~~~bash
npx vitest run products/src/register
~~~

実行場所は本家リポジトリのルートです。テスト対象のパスは、本家内に Product サブモジュールが products/ として配置されていることを前提とします。
