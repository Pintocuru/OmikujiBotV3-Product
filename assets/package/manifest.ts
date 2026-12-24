// products/assets/package/manifest.ts
// このパッケージが登録・同梱するレイアウトやUIを定義する。
//
// 注意:
// - layouts は1件以上必要。
// - componentSets は必須。セットを使わない場合も {} を指定する。
// - 実際に利用するレイアウト・UI・componentSetsは、既存実装を調査してから定義する。
// - このファイルは未設計の初期雛形。実装前に具体的な定義へ置き換えること。
//
// 記述例:
// import { defineManifest } from '@/register/manifest/defineManifest'
// import { ... } from '...'
//
// export const manifest = defineManifest({
//   layouts: [/* 具体的な LayoutDefinition を1件以上 */],
//   componentSets: {},
// })
