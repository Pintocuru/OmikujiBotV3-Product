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
  // このスクリプトは本体リポジトリの products/tools から実行する。
  const toolsDir = import.meta.dirname
  const productsDir = path.resolve(toolsDir, '..')
  const omikujiBotV3Dir = path.resolve(productsDir, '..')
  const docsDir = path.resolve(omikujiBotV3Dir, '..', 'OmikujiBotV3-Docs')

  const docsTemplateDir = path.join(docsDir, 'assets', 'package')
  const productTemplateDir = path.join(productsDir, 'assets', 'package')

  console.log('')
  console.log('=== OmikujiBotV3 Product Package 作成 ===')
  console.log('')

  if (!fs.existsSync(docsDir)) {
    throw new Error(`Docsが見つかりません。\n${docsDir}`)
  }

  if (!fs.existsSync(docsTemplateDir)) {
    throw new Error(`Docs用パッケージテンプレートが見つかりません。\n${docsTemplateDir}`)
  }

  if (!fs.existsSync(productTemplateDir)) {
    throw new Error(`Product用パッケージテンプレートが見つかりません。\n${productTemplateDir}`)
  }

  // 現在の日付が属する四半期を初期値にする。
  const now = new Date()
  const currentQuarter = `${now.getFullYear()}-Q${Math.floor(now.getMonth() / 3) + 1}`

  const confirmation = (await rl.question(`作成する四半期は ${currentQuarter} でいいですか？ (Y/n): `))
    .trim()
    .toLowerCase()

  let quarter = currentQuarter

  if (confirmation === 'n') {
    quarter = (await rl.question('作成する四半期を入力してください（例: 2027-Q1）: ')).trim()
  } else if (confirmation !== '' && confirmation !== 'y') {
    throw new Error('Y または n を入力してください。')
  }

  if (!/^\d{4}-Q[1-4]$/.test(quarter)) {
    throw new Error('四半期は YYYY-Q1 ～ YYYY-Q4 の形式で入力してください。')
  }

  const packageName = (await rl.question('パッケージ名を入力してください: ')).trim()
  if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(packageName)) {
    throw new Error('パッケージ名は英字で始まる英数字・ハイフン・アンダースコアのみ使用できます。')
  }

  const docsTargetDir = path.join(docsDir, quarter, packageName)
  const productTargetDir = path.join(productsDir, 'packages', quarter, packageName)

  console.log('')
  console.log('Docs 作成先:')
  console.log(docsTargetDir)
  console.log('')
  console.log('Product 作成先:')
  console.log(productTargetDir)
  console.log('')

  // どちらか一方でも存在する場合は、両方とも作成しない。
  const existingTargets = [docsTargetDir, productTargetDir].filter((target) => fs.existsSync(target))
  if (existingTargets.length > 0) {
    throw new Error(`すでに存在するパッケージです。\n${existingTargets.join('\n')}`)
  }

  const createdTargets: string[] = []

  try {
    fs.mkdirSync(path.dirname(docsTargetDir), { recursive: true })
    fs.mkdirSync(path.dirname(productTargetDir), { recursive: true })

    createdTargets.push(docsTargetDir)
    fs.cpSync(docsTemplateDir, docsTargetDir, {
      recursive: true,
      errorOnExist: true,
    })

    createdTargets.push(productTargetDir)
    fs.cpSync(productTemplateDir, productTargetDir, {
      recursive: true,
      errorOnExist: true,
    })

    // テンプレート内の置換用トークンを入力値で埋める。
    const createdDate = new Date().toLocaleDateString('sv-SE')
    for (const fileName of ['build.ts', 'README.md']) {
      const filePath = path.join(productTargetDir, fileName)
      if (!fs.existsSync(filePath)) continue

      const source = fs.readFileSync(filePath, 'utf8')
      const replaced = source.replaceAll('{{PACKAGE_NAME}}', packageName).replaceAll('{{CREATED_DATE}}', createdDate)
      fs.writeFileSync(filePath, replaced, 'utf8')
    }
  } catch (error) {
    // 今回作成したディレクトリだけを取り消し、既存データには触れない。
    for (const target of createdTargets.reverse()) {
      fs.rmSync(target, { recursive: true, force: true })
    }
    throw error
  }

  console.log('パッケージを作成しました。')
  console.log('')
  console.log('Docs:')
  console.log(docsTargetDir)
  console.log('')
  console.log('Product:')
  console.log(productTargetDir)
  console.log('')
} catch (error) {
  console.error('')
  console.error(error instanceof Error ? error.message : error)
  console.error('')
  process.exitCode = 1
} finally {
  rl.close()
}
