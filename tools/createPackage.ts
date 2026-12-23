// products/tools/createPackage.ts
import fs from 'node:fs'
import path from 'node:path'
import readline from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'

const rl = readline.createInterface({
  input,
  output,
})

try {
  // createPackage.ts:
  // C:\_root\_nodejs\OmikujiBotV3\products\tools
  const toolsDir = import.meta.dirname

  // C:\_root\_nodejs\OmikujiBotV3\products
  const productsDir = path.resolve(toolsDir, '..')

  // C:\_root\_nodejs\OmikujiBotV3
  const omikujiBotV3Dir = path.resolve(productsDir, '..')

  // C:\_root\_nodejs\OmikujiBotV3-Docs
  const docsDir = path.resolve(omikujiBotV3Dir, '..', 'OmikujiBotV3-Docs')

  // テンプレート原本
  // C:\_root\_nodejs\OmikujiBotV3-Docs\assets\package
  const templateDir = path.join(docsDir, 'assets', 'package')

  console.log('')
  console.log('=== OmikujiBotV3 Product Package 作成 ===')
  console.log('')

  // Docsの存在確認
  if (!fs.existsSync(docsDir)) {
    throw new Error(`Docsが見つかりません。\n${docsDir}`)
  }

  // テンプレートの存在確認
  if (!fs.existsSync(templateDir)) {
    throw new Error(`パッケージテンプレートが見つかりません。\n${templateDir}`)
  }

  // 四半期
  const quarter = (await rl.question('作成する四半期を入力してください（例: 2027-Q1）: ')).trim()

  if (!quarter) {
    throw new Error('四半期が入力されていません。')
  }

  // パッケージ名
  const packageName = (await rl.question('パッケージ名を入力してください: ')).trim()

  if (!packageName) {
    throw new Error('パッケージ名が入力されていません。')
  }

  // パスとして不正な入力を防止
  if (quarter.includes('/') || quarter.includes('\\') || quarter === '.' || quarter === '..') {
    throw new Error('四半期にフォルダ区切り文字は使用できません。')
  }

  if (packageName.includes('/') || packageName.includes('\\') || packageName === '.' || packageName === '..') {
    throw new Error('パッケージ名にフォルダ区切り文字は使用できません。')
  }

  // 作成先
  const targetQuarterDir = path.join(docsDir, quarter)

  const targetDir = path.join(targetQuarterDir, packageName)

  console.log('')
  console.log('作成先:')
  console.log(targetDir)
  console.log('')

  // 既存パッケージを上書きしない
  if (fs.existsSync(targetDir)) {
    throw new Error(`すでに存在するパッケージです。\n${targetDir}`)
  }

  // 四半期フォルダを作成
  fs.mkdirSync(targetQuarterDir, {
    recursive: true,
  })

  // テンプレート一式をコピー
  fs.cpSync(templateDir, targetDir, {
    recursive: true,
    errorOnExist: true,
  })

  console.log('パッケージを作成しました。')
  console.log('')
  console.log(targetDir)
  console.log('')
} catch (error) {
  console.error('')
  console.error(error instanceof Error ? error.message : error)
  console.error('')

  process.exitCode = 1
} finally {
  rl.close()
}
