// Generates public/favicon.svg from the Uicons "wrench-alt" glyph (bold rounded).
import { readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { Blob, Face, Font } from 'harfbuzzjs'
import subsetFont from 'subset-font'

const require = createRequire(import.meta.url)
const pkgDir = path.dirname(require.resolve('@flaticon/flaticon-uicons/package.json'))
const css = await readFile(path.join(pkgDir, 'css/bold/rounded.css'), 'utf8')
const fontFile = css.match(/url\(\.\.\/(uicons-bold-rounded-[A-Z0-9]+\.woff2)\)/)?.[1]
const code = css.match(/\.fi-br-wrench-alt:+before\{content:"\\([0-9a-f]+)"/)?.[1]
if (!fontFile || !code) throw new Error('wrench-alt glyph not found')

// HarfBuzz reads plain sfnt, so subset the woff2 down to the wrench as TrueType first.
const woff2 = await readFile(path.join(pkgDir, 'css', fontFile))
const data = await subsetFont(woff2, String.fromCodePoint(parseInt(code, 16)), {
  targetFormat: 'truetype',
})
const face = new Face(new Blob(data))
const font = new Font(face)
const glyph = font.nominalGlyph(parseInt(code, 16))
if (glyph === undefined) throw new Error('glyph missing in font')

const upem = face.upem
const d = font.glyphToPath(glyph)
const pad = upem * 0.22
const size = upem + pad * 2
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">
  <!-- Wrench: Uicons by Flaticon (https://www.flaticon.com/uicons) -->
  <rect width="${size}" height="${size}" rx="${size * 0.22}" fill="#3b5bdb" />
  <path transform="translate(${pad} ${pad + upem}) scale(1 -1)" fill="#ffffff" d="${d}" />
</svg>
`
await writeFile('public/favicon.svg', svg)
console.log('favicon written', d.length, 'path chars')
