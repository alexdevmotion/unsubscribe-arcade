import { randomSequence } from './game.js'
import { SECTORS } from './content.js'
import { INK, PAPER, GOLD, MINT, rect, glow, disk, grad, oval, path, line, move, fade, halftone, star, paintSurface } from './ink.js'

const TAU = Math.PI * 2
function saturn(c) {
  move(c, 0, 0, 1, -0.33)
  oval(c, 0, 0, 194, 27, null, '#ffc8c2', 4)
  oval(c, 0, 0, 172, 20, null, '#ffb583', 11)
  const shape = 'M-94 0A94 94 0 1 1 94 0A94 94 0 1 1-94 0Z'
  line(c, shape, grad(c, -92, 96, '#ff9dbc', '#b356c7', '#422578'), INK, 4)
  c.save()
  c.clip(path(shape))
  line(c, 'M-95-26Q-1-8 94-30V-53Q4-27-95-49Z M-95-9Q3 10 95-15V-9Q0 21-95 0Z M-96 35Q0 51 98 32L98 58Q-2 76-96 55Z', '#6838a9', null)
  line(c, 'M-93-49Q-20-32 89-58 M-96-19Q-20 1 94-21 M-89 46Q-2 62 91 45', null, '#ffafbe', 3)
  line(c, 'M-86-45Q-38 80 96 24V104H-110Z', '#160c4a71', null)
  halftone(c, -95, -14, 190, 110, 5, '#14135b96')
  disk(c, 1, 0, 91, null, '#ffcfbd', 2)
  line(c, 'M-78-47A92 92 0 0 1 88 0', null, '#75fff7', 5)
  c.restore()
  c.save()
  c.beginPath()
  c.rect(-200, 0, 400, 40)
  c.clip()
  oval(c, 0, 0, 194, 27, null, '#ffe4b9', 4)
  oval(c, 0, 0, 172, 20, null, '#ffe4b9', 11)
  oval(c, 0, 0, 154, 15, null, '#ff899c', 3)
  c.restore()
  c.restore()
}

function horizon(c, act) {
  const colors = SECTORS[act].colors
  const ridge = 'M-960 550Q-870 5 0 3Q870 5 960 550Z'
  line(c, ridge, grad(c, 3, 250, colors[3], colors[2], colors[1], colors[0]), colors[3], 8)
  c.save()
  c.clip(path(ridge))
  halftone(c, -960, -30, 1920, 270, 7, colors[0] + '77')
  const rng = randomSequence(19371 + act)
  for (let n = 0; n < 128; n++) {
    const x = rng() * 1580 - 790
    const y = 30 + x * x * 0.00042 + rng() * 138
    const r = 9 + rng() * 62
    move(c, x, y, 1, x / 1200)
    oval(c, 0, 6, r, r * 0.3, colors[3] + '82')
    oval(c, 0, 0, r, r * 0.28, colors[1] + 'ae')
    oval(c, -2, r * 0.08, r * 0.78, r * 0.22, colors[2] + 'ad')
    c.restore()
  }
  line(c, 'M-950 547Q-865 14 0 9Q865 14 950 547', null, PAPER + 'a4', 8)
  c.restore()
}

function relay(c) {
  move(c, 0, 0, 1, .41)
  for (const i of [-1, 1]) {
    rect(c, 0, -3, i * 74, 6, 0, '#9eaff1')
    move(c, 66 * i, 0)
    rect(c, -33, -21, 66, 42, 4, '#715fa6', '#9d8bd9', 2)
    for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) rect(c, -30 + a * 16, -18 + b * 13, 13, 10, 0, '#312d79')
    c.restore()
  }
  rect(c, -19, -19, 38, 38, 8, '#b8afff', '#3c2876', 3)
  disk(c, 0, 0, 11, '#57578f')
  line(c, 'M-28-27Q0-7 29-27Z', '#d2ccff', '#685fb3', 4)
  line(c, 'M0-28V-42', null, '#b8afff', 3)
  disk(c, 0, -43, 4.5, '#85f8ff')
  c.restore()
}

function network(c) {
  const rng = randomSequence(191)
  const nodes = []
  for (let i = 0; i < 80; i++) nodes.push([rng() * 1340 - 70, rng() * 880 - 80])
  c.lineWidth = 1.4
  c.strokeStyle = '#66e2f585'
  c.beginPath()
  for (let i = 0; i < nodes.length; i++) {
    const [x,y] = nodes[i]
    for (let j = 0; j < i; j++) {
      const [u,v] = nodes[j]
      if ((x-u)**2 + (y-v)**2 < 185**2) {
        c.moveTo(x,y)
        c.lineTo(u,v)
      }
    }
  }
  c.stroke()
  for (const [x,y] of nodes) {
    disk(c, x,y,3,'#77f3ff')
    if (rng() > .58) disk(c,x,y,10,null,'#77f3ffae',1.7)
  }
  // An oversized, translucent data globe. Its arcs are meridians, not hazards.
  move(c, 197, 308, 1, -.28)
  glow(c, 0,0,350,'#5394f7')
  for (let i = 0; i < 8; i++) {
    oval(c,0,0,23 + i * 29,231,null,'#74f3ea',1.45)
    const k = (i - 3.5) * 55
    oval(c,0,k,Math.sqrt(231 ** 2 - k ** 2), 25, null, '#6dcaef', 1.6)
  }
  disk(c,0,0,236,null,'#9bfcff',4)
  oval(c,0,0,321,58,null,'#aaeafa',4)
  c.restore()
}

function office(c) {
  const rng = randomSequence(345)
  const x = 814, y = 357, r = 226
  glow(c, x,y,457,'#ffb04e')
  c.save()
  disk(c,x,y,r,grad(c,y-r,y+r,'#ffdd8a','#fb5763','#9a2184'))
  c.clip()
  for (let j = 0; j < 17; j++) rect(c, x-r, y-15+j*17, r*2, 1+j*.87, 0, '#561440')
  c.restore()
  for (let row = 0; row < 3; row++) {
    let x = -6
    while (x < 1210) {
      const w = 38 + rng() * 88
      const top = 291 + row * 109 + rng() * 184 - 46 * Math.cos(x/88)
      const col = ['#652348','#381641','#170926'][row]
      rect(c,x,top,w,795-top,0,col)
      if (rng() > .35) {
        const height = 28 + rng() * 94
        rect(c,x + w*.3,top-height,3,height,0,col)
        rect(c,x + w*.25,top-19,w*.4,19,0,col)
        disk(c,x + w*.3,top-height,3.8,'#fc5776')
      }
      rect(c,x,top, w,4,0,'#ff855e')
      rect(c,x + w-3,top, 3,56,0,'#c74360')
      for (let j=0;j<12;j++) for(let i=0;i<4;i++) if (rng() > .37) {
        rect(c,x+8+i*(w-13)/4, top+14+j*15, (w-15)*.17, 7,0, rng()>.83?'#ffc68b':'#9e3967')
      }
      x += w + 4
    }
  }
}

export class Sky {
  constructor(make, nebula) {
    this.make = make
    this.plate = nebula
    const rng = randomSequence(13172)
    this.stars = Array.from({ length: 490 }, (_, i) => ({
      u: rng(), v: rng(), a: rng() * TAU, r: i % 23 === 0 ? 3.4 + rng() * 6.3 : 0.5 + rng() * 1.8,
      speed: 4 + rng() * 20, tint: [PAPER, '#92d8ff', '#fff', '#a8a2ff', '#e7d0ff'][i % 5],
    }))
    this.saturn = paintSurface(make, 420, 270, c => { c.translate(210, 135); saturn(c) }, 1.55)
    this.horizons = []
    this.layers = []
  }

  draw(c, w, h, t, sector = 0, menu = false, reduce = false, playing = false) {
    const colors = SECTORS[sector].colors
    const k = Math.max(w / this.plate.width, h / this.plate.height)
    const plateW = this.plate.width * k, plateH = this.plate.height * k
    rect(c, 0, 0, w, h, 0, colors[0])
    fade(c, menu ? 1 : 0.30)
    c.drawImage(this.plate, (w - plateW) / 2, (h - plateH) / 2, plateW, plateH)
    c.restore()
    if (!menu) {
      glow(c, w * (sector === 2 ? .72 : .23), h * .41, w * .84, colors[2] + '48')
      rect(c, 0, 0, w, h, 0, grad(c, 0, h, '#060a2694', '#0705281a', colors[1] + '55'))
    }
    const time = reduce ? 0 : t
    if (playing) {
      const s = Math.max(w / 1200, h / 965)
      if (sector === 0) {
        move(c, w * .804 + Math.sin(time * .1) * 18, h * .38 + Math.sin(time * .13) * 18, s, -.05)
        glow(c,0,0,325,'#925ee84b')
        fade(c,.22)
        c.drawImage(this.saturn,-320,-208,640,416)
        c.restore()
        c.restore()
        move(c, w * (.12 + .056 * Math.sin(time * .12)), h * (.57 + .05 * Math.cos(time * .15)), s * .69, .1 * Math.sin(time * .29))
        fade(c,.28)
        relay(c)
        c.restore()
        c.restore()
      } else {
        const layer = this.layers[sector] ||= paintSurface(this.make, 1200, 800, sector === 1 ? network : office)
        const offset = (w - s*1200) * (sector === 1 ? .17 : .72)
        fade(c, sector === 1 ? .145 : .247)
        c.drawImage(layer,offset, h * .52 - 410*s + Math.sin(time * .085)*10, 1200*s, 800*s)
        c.restore()
      }
    }
    const num = w < h ? 245 : 490
    for (let i = 0; i < num; i++) {
      const p = this.stars[i]
      const x = p.u * w
      const y = (p.v * (h + 36) + time * p.speed * (menu ? 0.24 : 1.8)) % (h + 36) - 18
      c.globalAlpha = (menu ? 0.77 : 0.44) * (0.74 + 0.25 * Math.sin(p.a + time * 2.5))
      if (p.r > 3) {
        star(c, x, y, 4, p.r * (menu ? 1.25 : .69), p.r * 0.29, p.tint)
      } else {
        rect(c, x, y, p.r, p.r * (menu ? 1 : 1.9), 0, p.tint)
      }
    }
    c.globalAlpha = 1
    if (menu) {
      const r = w < h ? .48 : .76
      fade(c, 0.83)
      c.drawImage(this.saturn, w * .944 - 210 * r, h * 0.231 - 135 * r + 8 * Math.sin(time * .65), 420 * r, 270 * r)
      c.restore()
      for (let j = 0; j < 5; j++) {
        const f = (time * .17 + j * 0.21) % 1
        const x = (1.3 - f * 1.85) * w
        const y = ((j * 171.2 + h * f * 1.12) % (h + 144)) - 72
        const col = [MINT, GOLD, '#ff76cb'][j % 3]
        move(c, x, y, .58 + (j % 3) * .22, -0.45)
        glow(c, 0, 0, 28, col)
        line(c, 'M-5 0Q-5-7 12-6L217 0L10 6Q-5 5-5 0Z', col, null)
        line(c, 'M-2 0L139 0L2 4Z M18 10L78 11L57 12Z', PAPER, null)
        c.restore()
      }
    }
    if (playing && sector === 2) return
    if (!this.horizons[sector]) this.horizons[sector] = paintSurface(this.make, 1950, 370, cc => {
      cc.translate(975, 10)
      horizon(cc, sector)
    })
    const s = Math.max(0.94, w / 1530)
    const y = h - (menu ? (w < h ? 175 : 131) : playing ? h * .195 : 33)
    const x = w * 0.5 + (menu ? -0.13 : 0.04) * w
    fade(c, menu ? 1 : playing ? .27 : 0.52)
    glow(c, x, y + 100, w * .66, colors[2] + '9d', 0.39)
    c.drawImage(this.horizons[sector], x - 975 * s, y - 10 * s, 1950 * s, 370 * s)
    c.restore()
  }
}
