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
    // clean stays off: the build script removes lib/ wholesale before tsc, so
    // a tsdown clean here would wipe the lib/types declarations tsc just emitted.
    clean: false,
  },
  clientBundle('mino-voice-notes', import.meta.url),
] satisfies UserConfig[]
