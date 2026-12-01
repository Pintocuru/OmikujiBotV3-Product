# Product Packages

## 役割

Product Packages は、Product に属する配布パッケージの定義と、ビルド対象の一覧を管理します。実際のビルド処理・Vite 設定・成果物の組み立ては本家の共通ビルド基盤を利用します。

## 構成

- packages/index.ts: ビルド対象パッケージの一覧
- packages/build.ts: Product パッケージビルドの入口
- packages/<series>/<Name>/: シリーズ・製品ごとのパッケージ定義
- packages/common/: 共通カテゴリのパッケージ定義
- packages/wip/: 開発中パッケージの定義

## パッケージ定義

各パッケージの build.ts が、本家のパッケージ定義 API を使って製品情報・バリエーション・ビルド設定を定義します。必要に応じて editor.ts、main.ts などのエントリーポイントや、同梱ファイルを指定します。

Product 側の packages/index.ts が、実際にビルドする定義を選びます。フォルダや build.ts が存在することと、ビルド対象として有効であることは異なります。コメントアウトされた定義は一覧に含まれません。

## ビルド

本家リポジトリのルートから実行します。

~~~bash
npm run build:private
~~~

このコマンドは Product 側の packages/build.ts を起点に、Product のパッケージ一覧を本家の共通ビルド処理へ渡します。プリセット meta の同期など、ビルド前処理も入口の実装を確認してください。

## エントリーポイント

| ファイル | 用途 |
| --- | --- |
| main.ts | Generator / OBS 側 |
| editor.ts | Editor 側 |
| console.ts | LiveConsole 側 |

どのエントリーポイントを含めるかは、各パッケージ定義の設定に従います。Product のすべての画面・UI・スクリプトが、すべての配布パッケージに含まれるわけではありません。

## 本家との責務分担

Product は「何を、どの構成で配布するか」を定義します。本家はビルド実行・Vite 設定・共通パッケージ処理を担当します。ビルド仕様を変更するときは、本家のビルド基盤も確認してください。
