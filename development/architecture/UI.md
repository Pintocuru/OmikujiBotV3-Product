# Product UI

## 役割

Product UI は、配信画面に表示する商品固有の UI と、UI を組み合わせるレイアウトを提供します。UI の描画・編集・登録を支える共通基盤は本家が担当し、Product は個々の UI 定義と実装を保持します。

## 構成

- src/ui/<category>/<Name>/: UI 本体、編集画面、プレビュー、内部コンポーネントなど
- src/layout/: 複数 UI を組み合わせる Product レイアウト
- src/register/devManifest.ts: 開発用の Product UI・レイアウト定義
- src/i18n/: Product UI に必要な翻訳
- src/types/、src/maps/: 本家の型・マップへ追加する Product 側の定義

## UI の分類

| カテゴリ | 用途 |
| --- | --- |
| bot/ | BOT 演出・通知 |
| comment/ | コメント表示 |
| counter/ | 時間・数値カウンター |
| game/ | ゲーム表示 |
| user/ | ユーザー表示・操作に関連する UI |
| common/ | UI 間で共有する Product 内部の部品 |

カテゴリは配置上の分類です。UI ごとの実装詳細は各 UI フォルダを参照してください。

## UI の登録

各 UI の definition.ts で、本家が提供する `defineUi()` を使って定義します。定義には UI 種別、動的 loader、エディター、アイコン、メッセージ仕様、UI 内部コンポーネントの登録関数などをまとめます。配布 Generator に Editor を同梱しない場合は `defineUiRuntime()` / `withUiEditor()` で分離します。

各パッケージの Manifest がレイアウトを通じて Runtime 定義を指定します。Editor 定義は `startEditor()` に渡し、Manifest が使う UI と過不足なく一致させます。登録の仕組みは [Registration](./Registration.md) を参照してください。

## レイアウト

Product のレイアウトは `src/layout/` に配置し、`defineLayout()` で `key`・loader・使用する UI Runtime 定義をまとめます。使用するレイアウトは各パッケージの Manifest に列挙します。

実行時の UI 対応表は Manifest のレイアウトから導出されます。Product 側で別の UI・レイアウト対応表を重複管理しません。

## 本家との責務分担

本家が提供する UI Registry、UI 定義 API、Editor の登録機構、Generator の表示機構を利用します。Product 側でこれらの共通基盤を再実装しません。

Product 固有の UI・レイアウト・翻訳・追加型だけをこのリポジトリで管理します。
