/**
 * Script untuk membuat icon PNG dari SVG.
 * Jalankan: node scripts/generate-icons.mjs
 * Membutuhkan: npm install -D sharp
 */
import sharp from 'sharp'
import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dir = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dir, '..')

const svg = readFileSync(resolve(root, 'public/icon-512.svg'))

await sharp(svg).resize(192, 192).toFile(resolve(root, 'public/icon-192.png'))
await sharp(svg).resize(512, 512).toFile(resolve(root, 'public/icon-512.png'))
await sharp(svg).resize(180, 180).toFile(resolve(root, 'public/apple-touch-icon.png'))

// favicon 32x32
await sharp(svg).resize(32, 32).toFile(resolve(root, 'public/favicon.ico'))

console.log('Icons generated successfully')
