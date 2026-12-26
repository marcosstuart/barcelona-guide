import sharp from 'sharp'
import fs from 'fs'
// Ícone da tela inicial: quarteirão do Eixample com a senyera (marca do site) sobre azul, com a palavra GUIA.
const svg = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" fill="#103748"/>
<g transform="translate(${256 - 130 * pad} ${78 * pad + (1 - pad) * 150}) scale(${(260 * pad) / 32})">
<clipPath id="c"><path d="M9 0h14l9 9v14l-9 9H9l-9-9V9z"/></clipPath>
<g clip-path="url(#c)"><path fill="#f6c443" d="M0 0h32v32H0z"/><path stroke="#c8321e" stroke-width="3.556" d="M0 5.333h32M0 12.444h32M0 19.556h32M0 26.667h32"/></g></g>
<text x="256" y="${418 * pad + (1 - pad) * 300}" text-anchor="middle" font-family="Didot, 'Bodoni 72', Georgia, serif" font-size="${78 * pad}" letter-spacing="${14 * pad}" fill="#fbf8f2">GUIA</text>
<text x="256" y="${468 * pad + (1 - pad) * 290}" text-anchor="middle" font-family="Helvetica Neue, Arial, sans-serif" font-size="${30 * pad}" letter-spacing="${9 * pad}" fill="#f0e6d5">BARCELONA</text>
</svg>`
const out = process.argv[2]
await sharp(Buffer.from(svg(1))).resize(180).png().toFile(out + '/apple-touch-icon.png')
await sharp(Buffer.from(svg(1))).resize(192).png().toFile(out + '/icon-192.png')
await sharp(Buffer.from(svg(1))).resize(512).png().toFile(out + '/icon-512.png')
await sharp(Buffer.from(svg(0.72))).resize(512).png().toFile(out + '/icon-maskable-512.png')
fs.writeFileSync(out + '/icon.svg', svg(1))
