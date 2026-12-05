import type { UserConfig } from 'tsdown'
import { clientBundle } from '../../scripts/client-plugin-config.ts'

export default [
  {
    entry: { index: 'src/index.ts' },
    outDir: 'lib',
    format: ['esm'],
    platform: 'node',
    target: 'es2024',
    fixedExtension: false,
    dts: false,
    clean: false,
    deps: { neverBundle: [/^@deepseek-ai\//, 'zod'] },
  },
  clientBundle('mino-brief', import.meta.url),
] satisfies UserConfig[]
