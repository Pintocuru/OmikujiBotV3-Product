# Product パッケージの作成・開発方針

## 目的

Product のパッケージを、既存実装との整合性を保ちながら生成 AI で開発する。作成ツールは機械的な雛形生成を担当し、仕様判断・調査・設計・実装は生成 AI と開発者が段階的に行う。

## 配置

- Product パッケージのテンプレート原本は、このリポジトリの `assets/package/` に置く。
- Product パッケージの生成先は `packages/YYYY-QN/<PackageName>/` とする。
- Docs の資料テンプレート原本は Docs リポジトリの `assets/package/` に置く。
- Product と Docs のテンプレートは、それぞれの用途に合わせて独立して管理する。無理に共通化しない。
- この規約は OmikujiBotV3 本体リポジトリには配置しない。

## 作成ツールの責務

`tools/createPackage.ts` は、入力された四半期とパッケージ名を使い、Docs と Product の両方に雛形を作成する。

- Docs 側には Docs 用テンプレートをコピーする。
- Product 側には Product 用テンプレートをコピーする。
- Product 側の初期ファイルは `build.ts`、`manifest.ts`、`README.md` とする。
- `register.test.ts` は一律のテンプレートに含めず、調査・設計内容に応じて生成 AI が作成する。
- 既存のパッケージを上書きしない。入力値と作成先を検証し、作成先が存在する場合は処理を中止する。
- 作成先の片方だけに生成された場合に、もう片方の既存データを上書きしたり削除したりしない。

### 実行方法

`products/` で実行する(初回は `npm install`)。Docs は本体の隣(`../OmikujiBotV3-Docs`)に必要。

```bash
npm run create-package
```

対話で四半期とパッケージ名を入力する。作れるのは `YYYY-QN/` だけなので、`common/` `wip/` は手で作る。
雛形の `manifest.ts` は未定義で、`main.ts` `editor.ts` などは含まれない。[package-creation-request.md](./package-creation-request.md) に沿って追加する。依頼書の例は [package-creation-example.md](./package-creation-example.md)。

## Docs 側の作業

パッケージの追加は Docs とセットで行う。作成先は `OmikujiBotV3-Docs/<四半期またはcommon>/<PackageName>/`。

| ファイル | 扱い |
| --- | --- |
| `README.template.ja.md` | 利用者向け説明。`{{ }}` を埋める。末尾の Templater タグは残す |
| `BOOTH.md` | 商品ページの下書き |
| `SPEC.md` | 商品の仕様(コンセプト、ルール、商品化) |
| `CHARACTER.md` | キャラクターがある場合だけ残す |
| `README.ja.md` / `README.md` | 書かない。開発者が Obsidian で生成する |

- 書く前に、Docs の `development/conventions/readme-template-rules.md` と `booth-md-rules.md` を読む。
- 共有部品(`template/`)は変更しない。英語版は依頼があるときだけ扱う。
- 説明する機能は、実装で確認する。価格・BOOTH ID・クレジットは推測しない。
- Docs の `SPEC.md` は商品の仕様を書く。Product の機能の仕様は機能フォルダの `SPEC.md` に書き、重複させない。

## 生成 AI による開発フロー

1. 要件整理
2. 既存実装・API調査
3. 設計案の作成
4. 開発者による確認・承認
5. 承認された設計に基づく実装
6. テスト・検証と README 更新

Product と本体の両方に関係する場合は、両方のリポジトリを確認する。既存 API・既存機能を優先し、API の追加を安易に行わない。

実在を確認していないファイル・関数・APIを前提にしない。設計変更が必要になった場合は、実装を続ける前に開発者へ確認する。実行していない検証を実施済みと記録しない。

## README の管理

各パッケージの `README.md` は、利用者向け説明だけでなく、設計・開発記録として扱う。

作成ツールが自動入力する項目は、パッケージ名、作成日、開発状態の初期値 `設計前` とする。目的・仕様・調査結果などは、生成 AI が確認できた事実と承認内容に基づいて記入する。

開発状態は次の4段階とする。

1. `設計前`
2. `設計中`
3. `実装中`
4. `完了`

README には少なくとも、基本情報、目的・概要、要件・仕様、調査結果、承認済み設計、未決事項、実装状況、残課題・今後の予定を記録する。未承認の案を承認済み設計として記載しない。
