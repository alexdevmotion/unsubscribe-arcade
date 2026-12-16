// Rebuild the static cloud plate. Baking the turbulence once keeps the first
// frame and subsequent resizes light on phones.
import { createCanvas } from '@napi-rs/canvas'
import { writeFileSync } from 'node:fs'
import { randomSequence, clamp } from '../src/game.js'

const W = 1800, H = 1200
const surface = createCanvas(W, H)
const ctx = surface.getContext('2d')
const rgba = ctx.createImageData(W, H)
const rng = randomSequence(924557)
const lattice = Float32Array.from({ length: 256 * 256 }, () => rng() * 2 - 1)
const at = (i, j) => lattice[(i & 255) + (j & 255) * 256]
const ease = t => t * t * (3 - 2 * t)
const lerp = (a, b, t) => a + (b - a) * t

function smooth(x, y) {
  const i = Math.floor(x), j = Math.floor(y)
  const tx = ease(x - i), ty = ease(y - j)
  return lerp(lerp(at(i, j), at(i + 1, j), tx), lerp(at(i, j + 1), at(i + 1, j + 1), tx), ty)
}

function turbulent(x, y, count) {
  let total = 0, amp = 0.53
  for (let i = 0; i < count; i++) {
    total += amp * smooth(x, y)
    const tmp = x
    x = 1.65 * x + 1.3 * y + 6.7
    y = -1.3 * tmp + 1.65 * y + 3.1
    amp *= 0.61
  }
  return total
}

for (let iy = 0; iy < H; iy++) for (let ix = 0; ix < W; ix++) {
  const i = (iy * W + ix) * 4
  const x = ix / W, y = iy / H
  const u = (x - 0.5) * 1.5, v = y - 0.5
  const q = 6.2 * u + 2.2 * v
  const r = 9.2 * v + 5.3 * u
  const f = turbulent(q, r, 7)
  const g = turbulent(1.63 * q - 8.33, 1.54 * r + 0.53 * f, 8)
  const swirl = turbulent(1.9 * q + 1.3 * f, 1.93 * r + 1.2 * g, 7)
  const haze = clamp(0.7 + f * 0.9 + g * 0.28 + 0.1 * swirl, 0, 1)
  const blue = Math.exp(-Math.abs(r - 1.5 * f + 1.3 * g + 0.7 * swirl + 2.45) * 1.18)
  const pink = Math.exp(-Math.abs(r - 2.6 * g + 1.4 * f + 0.62 * swirl - 3.65) * 1.4)
  const core = Math.exp(-10 * ((u + 0.1 * f) ** 2 + (v - 0.1 * (g - 0.5)) ** 2))
  const grit = (rng() - 0.5) * (8 + 14 * haze)
  const a = (0.32 + 0.37 * haze + 0.55 * Math.abs(swirl))
  const rim = (1 - 0.26 * (u * u + v * v))
  rgba.data[i] = (9 + 12 * haze + core * 59 + 196 * pink * a + grit) * rim
  rgba.data[i + 1] = (7 + 7 * haze + core * 15 + blue * 152 * a + pink * 27 * a + grit) * rim
  rgba.data[i + 2] = (39 + 38 * haze + 73 * core + 177 * blue * a + 124 * pink * a + grit) * rim
  rgba.data[i + 3] = 255
}
ctx.putImageData(rgba, 0, 0)
writeFileSync(new URL('../assets/nebula.webp', import.meta.url), surface.toBuffer('image/webp', 82))
