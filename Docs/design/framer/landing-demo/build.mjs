// Bundles the live site's grain engine into one file that Framer can hold.
//   npx esbuild must be resolvable: ESBUILD=<path to esbuild/lib/main.js> node build.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { build } = (await import(process.env.ESBUILD ?? 'esbuild')).default;
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../../../..');

const swaps = {
  name: 'swaps',
  setup(b) {
    b.onResolve({ filter: /scenes\.film$/ }, ({ importer }) =>
      importer.endsWith('engine/pictures.ts') ? null : { path: join(here, 'engine/pictures.ts') },
    );
    b.onResolve({ filter: /^\.\/Demo\w+\.tsx$/ }, ({ path }) => ({ path, external: true }));
    b.onLoad({ filter: /film-player\.film\.ts$/ }, async ({ path }) => ({
      loader: 'ts',
      contents: (await readFile(path, 'utf8')).replace(
        /const PORTRAIT = .*/,
        "import { PORTRAIT } from './DemoPortrait.tsx';",
      ),
    }));
  },
};
await build({
  entryPoints: [join(here, 'engine/index.ts')],
  outfile: join(here, 'framer/DemoEngine.tsx'),
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minifySyntax: true,
  minifyWhitespace: true,
  banner: { js: '// @ts-nocheck\n// Built from the live site by build.mjs. Do not edit here.' },
  plugins: [swaps],
});
const image = await readFile(join(root, 'public/portrait-grain.webp'));
await writeFile(
  join(here, 'framer/DemoPortrait.tsx'),
  `// The live site's own portrait.\nexport const PORTRAIT = "data:image/webp;base64,${image.toString('base64')}"\n`,
);
