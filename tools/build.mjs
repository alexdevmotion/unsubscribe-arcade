import { build } from 'esbuild'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = new URL('../', import.meta.url)
const read = p => readFile(new URL(p, root), 'utf8')

export async function bundle() {
  const pack = await build({
    absWorkingDir: fileURLToPath(root),
    entryPoints: ['src/browser.js'], bundle: true, minify: true,
    format: 'iife', target: 'es2022', write: false,
    loader: { '.woff2': 'dataurl', '.webp': 'dataurl' },
  })
  const fonts = ['bungee','nunito-sans','space-mono']
  const licenses = (await Promise.all(fonts.map(async name =>
    name + '\n' + await read('node_modules/@fontsource/' + name + '/LICENSE')))).join('\n\n')
  const icon = Buffer.from(await read('assets/icon.svg')).toString('base64')
  const html = (await read('src/shell.html'))
    .replace('__ICON__', () => icon)
    .replace('__LICENSES__', () => licenses.replace(/<\/script/gi,'<\\/script'))
    .replace('__BUNDLE__', () => pack.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
  return { html, licenses }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { html, licenses } = await bundle()
  const out = new URL('dist/', root)
  await mkdir(out,{recursive:true})
  await Promise.all([
    writeFile(new URL('index.html',out), html),
    writeFile(new URL('FONT-LICENSES.txt',out), licenses),
  ])
  console.log('Offline game ready in dist/index.html (' + (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MiB)')
}
