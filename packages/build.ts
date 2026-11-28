// products/packages/build.ts
import { buildPackages } from '@tools/viteBuild'
import packages from './index'
import { syncPresetMeta } from '@tools/presetMeta/syncPresetMeta'

syncPresetMeta(packages)

buildPackages(packages).catch((error) => {
  console.error('Private package build failed:', error)
  process.exit(1)
})
