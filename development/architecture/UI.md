# Product UI

## 役割

Product UI は、配信画面に表示する商品固有の UI と、UI を組み合わせるレイアウトを提供します。UI の描画・編集・登録を支える共通基盤は本家が担当し、Product は個々の UI 定義と実装を保持します。

## 構成

- src/ui/<category>/<Name>/: UI 本体、編集画面、プレビュー、内部コンポーネントなど
- src/ui/uiLayoutMap.ts: Product UI とレイアウトの対応情報
- src/layout/: 複数 UI を組み合わせる Product レイアウト
- src/register/registerPrivate.ts: Product UI 定義・レイアウトの登録入口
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

各 UI の definition.ts で、本家が提供する defineUi を使って定義します。定義には UI 種別、動的 loader、エディター、アイコン、メッセージ仕様、UI 内部コンポーネントの登録関数などをまとめます。

Product の定義は src/register/registerPrivate.ts の uiDefinitions 配列に集め、registerUiDefinitions(uiDefinitions) で登録します。登録の仕組みは [Registration](./Registration.md) を参照してください。

## レイアウト

Product のレイアウトは src/layout/ に配置します。レイアウトを追加・変更した場合は、次の両方を確認します。

1. registerPrivate.ts の privateLayoutLoaders に loader を登録する。
2. src/ui/uiLayoutMap.ts の対応情報を更新し、registerUiLayoutMap で登録する。

UI の登録だけではレイアウトが利用可能にならないため、両者を同期させます。

## 本家との責務分担

本家が提供する UI Registry、UI 定義 API、Editor の登録機構、Generator の表示機構を利用します。Product 側でこれらの共通基盤を再実装しません。

Product 固有の UI・レイアウト・翻訳・追加型だけをこのリポジトリで管理します。
