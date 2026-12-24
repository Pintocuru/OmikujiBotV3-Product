# Product アーキテクチャ

このディレクトリでは、OmikujiBotV3-Product が担当する機能と、本家 OmikujiBotV3 との接続点を説明します。

Product は本家のエンジンや共通機能を複製するリポジトリではありません。本家の仕組みを利用しながら、商品固有の UI、ゲーム、Console 画面、API、プリセット、パッケージ定義などを保持します。

## 本家との境界

- **本家**: Generator / Editor の共通基盤、UI・ゲームスクリプト・Console の登録 API、共通 Server / API Router、OneSDK プラグイン、共通ビルド基盤など。
- **Product**: 商品固有の UI・レイアウト・ゲームスクリプト・Console 画面・翻訳・型やマップの追加定義、独自 API、プリセット、配布パッケージ定義。

Product は本家リポジトリ内の products/ にサブモジュールとして配置されます。本家の @/、@tools/、@server/ などのエイリアスを参照するため、Product リポジトリ単体ではビルド・起動できません。

## ドキュメント一覧

| 資料 | 内容 |
| --- | --- |
| [UI](./UI.md) | Product UI・レイアウトの構成 |
| [Console](./Console.md) | Product 専用 LiveConsole 画面 |
| [Games](./Games.md) | Product ゲームスクリプト |
| [Registration](./Registration.md) | Product 機能の登録と本家との接続 |
| [Manager](./Manager.md) | Product 独自 API クライアント |
| [Server](./Server.md) | Product 独自 API と保存処理 |
| [Packages](./Packages.md) | Product 配布パッケージの定義とビルド |

## 入口

| 用途 | ファイル |
| --- | --- |
| UI・ゲームスクリプト・Console・レイアウトの定義一覧 | src/register/devManifest.ts |
| 開発時の登録(翻訳を含む) | src/register/registerPrivate.ts |
| Product API の登録 | server/registerPrivateRoutes.ts |
| パッケージ一覧 | packages/index.ts |
| パッケージビルドの入口 | packages/build.ts |

## 開発時の読み込み

本家の開発用起動処理が Product の登録入口を読み込みます。Product の登録関数は本家の共通登録を呼び出した後、Product 側の定義を追加登録します。Product の API ルートも本家の共通 API Router に追加されます。

詳細な呼び出し元・登録順序・機能追加手順は [Registration](./Registration.md) を参照してください。

## 変更時の注意

- 本家に既にある共通処理を Product 側へ複製しないでください。
- 本家側の型・登録 API・Router の契約に依存する箇所は、変更前に本家側の実装も確認してください。
- Product の機能を追加した場合は、登録入口・必要なマップや翻訳・利用するパッケージ定義まで確認してください。
- Product の変更は、先に Product リポジトリへコミット・プッシュし、その後、本家側で products サブモジュールの参照コミットを更新します。
