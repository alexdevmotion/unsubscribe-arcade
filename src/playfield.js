import { INK, PAPER, GOLD, PINK, MINT, MONO, TITLE, BODY, grad, disk, oval, move, fade, text, line, glow, rect, star, number, pad2 } from './ink.js'
import { glyph } from './art.js'
import { WIDTH, HEIGHT, SHIP_Y, randomSequence, clamp } from './game.js'
import { POLICIES, TREATS } from './content.js'

const TAU = Math.PI * 2
const sin = Math.sin, cos = Math.cos
const size = { b: .64, m: .5, t: .64, c: .67, p: .61, mail: 2.19, eye: 2.03, credit: 2.15 }
const hues = { b: GOLD, m: '#ff748d', t: '#60edff', c: '#ffad41', p: '#dc8aff', mail: PINK, eye: '#53edfd', credit: GOLD }
const colorOf = id => id ? '#f5adff' : MINT

export class Field {
  constructor(art) {
    this.art = art
    this.rng = randomSequence(130)
    this.reset()
  }
  reset() {
    this.bits = []
    this.labels = []
    this.blasts = []
    this.shake = 0
    this.notice = null
  }
  effect(kind, p, time, reduced) {
    if (kind === 'notice') { this.notice = { str: p, born: time }; return }
    if (kind === 'text') {
      this.labels.push({ ...p, born: time })
      return
    }
    const burst = kind === 'boom'
    const big = burst && p.size >= 2
    const n = reduced ? 2 : big ? 69 : burst ? 19 : kind === 'spark' ? 3 : 9
    const hue = hues[p.type] || (kind === 'collect' ? GOLD : kind === 'hurt' ? PINK : colorOf(p.id))
    if (burst || kind === 'hurt' || kind === 'pulse') {
      this.shake = Math.max(this.shake, time + (big ? .41 : burst ? .085 : .19))
    }
    if (burst || kind === 'collect' || kind === 'shield') this.blasts.push({ x: p.x, y: p.y, size: p.size || .62, hue, born: time })
    for (let i = 0; i < n; i++) {
      const angle = TAU * this.rng()
      const v = (0.25 + .75 * this.rng()) * (big ? 735 : burst ? 379 : 170)
      const span = (0.38 + .62 * this.rng()) * (big ? .96 : burst ? .7 : .36)
      const r = (0.46 + .54 * this.rng()) * (big ? 17 : burst ? 9 : 6)
      this.bits.push({ x: p.x, y: p.y, born: time, span, r, vx: v * cos(angle), vy: v * sin(angle), a: angle,
        color: i % 4 === 0 ? PAPER : i % 4 === 1 ? GOLD : hue, shape: i % 5 })
    }
    if (this.bits.length > 420) this.bits.splice(0, this.bits.length - 420)
  }
  size(w, h) {
    this.small = w / h < 1.12
    this.top = this.small ? 130 : 79
    this.bottom = this.small ? 96 : 67
    this.height = h - this.top - this.bottom
    this.width = Math.min(w - (this.small ? 20 : 54), this.height * 2.17)
    this.left = (w - this.width) / 2
    this.sx = this.width / WIDTH
    this.sy = this.height / HEIGHT
    this.u = Math.min(this.sx * 1.105, this.sy * 1.075)
    this.w = w
    this.h = h
  }
  X(x) { return this.left + this.sx * x }
  Y(y) { return this.top + this.sy * y }
  cursor(x) { return clamp((x - this.left) / this.sx, 44, WIDTH - 44) }

  draw(c, ui, app) {
    const g = app.run
    this.size(ui.w, ui.h)
    const { w, h, top, height, u } = this
    const t = app.reduced ? 0 : g.time
    if (this.left > 36) {
      for (let i of [-1, 1]) {
        const x = w / 2 + i * (this.width / 2 + 8)
        rect(c, x, top, 2, height, 0, grad(c, top, top + height, '#c6afff00', '#b9a2ff55', '#c6afff00'))
      }
    }
    move(c)
    c.beginPath()
    c.rect(0, top - 4, w, height + 10)
    c.clip()
    if (!app.reduced && this.shake > g.time) {
      const k = Math.min(7, 25 * (this.shake - t)) * u
      c.translate(k * sin(t * 175), k * cos(t * 133))
    }
    for (const z of g.zones) this.zone(c, z, t)
    for (const s of g.good) this.shot(c, s, g.tier)
    for (const e of g.enemies) this.enemy(c, e, t)
    if (g.boss?.hp > 0) this.boss(c, g.boss, t, g.sector)
    for (const d of g.drops) this.treat(c, d, t)
    for (const p of g.ships) if (p.life > 0) this.ship(c, p, g, t)
    for (const b of g.bad) this.spam(c, b, t)
    if (g.pulse > 0 && !app.reduced) {
      const a = g.pulse
      fade(c, a)
      const r = 1020 * (1 - a * a)
      oval(c, w / 2, this.Y(SHIP_Y), r * this.sx, r * this.sy, '#67fbff1d', MINT, 7 * a)
      oval(c, w / 2, this.Y(SHIP_Y), r * .93 * this.sx, r * .93 * this.sy, null, '#fdffe0', 2)
      c.restore()
    }
    this.particles(c, g.time, app.reduced)
    c.restore()
    if (g.hurt > 0 && !app.reduced) {
      fade(c, g.hurt * 2)
      rect(c, 0, 0, w, h, 0, grad(c, 0, h, '#ff546b97', '#ff546b00', '#ff546b00', '#ff335ab8'))
      c.restore()
    }
    this.status(c, ui, g, t)
    this.banner(c, ui, g)
  }

  zone(c, z, t) {
    const x = this.X(z.x), w = z.w * this.sx, h = this.height
    const on = z.age >= z.wait
    const col = on ? '#ff4051' : '#ff8751'
    move(c, x, this.top)
    rect(c, -w / 2, 0, w, h, 0, col + (on ? 'a7' : '28'))
    for (const i of [-1, 1]) rect(c, i * w / 2 - 1, 0, 2, h, 0, col)
    if (on) {
      rect(c, -w * .25, 0, w * .5, h, 0, '#fff6b8bf')
      rect(c, -w * .17, 0, w * .34, h, 0, '#fffeed')
    } else {
      fade(c, .67 + sin(t * 22) * .3)
      for (let j = 0; j < 5; j++) {
        const y = h * (.48 + j * .085)
        move(c, 0, y, Math.min(1, w / 63))
        line(c, 'M-17-9L0 6L17-9', null, col, 6)
        c.restore()
      }
      c.restore()
      const rx = 22 * this.u
      disk(c, 0, h * .38, rx, '#4d102f', col, 3)
      text(c, '!', 0, h * .38, 29 * this.u, GOLD)
      rect(c, -w / 2, h - 5, w * z.age / z.wait, 5, 0, GOLD)
    }
    c.restore()
  }

  shot(c, s, tier) {
    const x = this.X(s.x), y = this.Y(s.y)
    const col = colorOf(s.id)
    const k = this.u * (this.small ? 1.15 : 1)
    move(c, x, y, k, Math.atan2(s.vx * this.sx, -s.vy * this.sy))
    rect(c, -6.5, -12, 13, 38, 6.5, col + '48')
    rect(c, -4.5, -12, 9, 29, 4.5, col)
    rect(c, -2.6, -10, 5.2, 20, 2.6, '#fffde5')
    if (tier >= 4) rect(c, -1.5, 17, 3, 17, 1, col + 'bd')
    c.restore()
  }

  spam(c, b, t) {
    const x = this.X(b.x), y = this.Y(b.y), k = this.u
    if (b.kind === 'dot') {
      move(c, x, y, Math.max(k, this.small ? .64 : .93), Math.atan2(-b.vx * this.sx, b.vy * this.sy))
      line(c, 'M-10-2L-5-23L0-17L4-37L12 1Z', '#ff37567a', null)
      disk(c, 0, 0, 15, '#59103b', '#ff4b57', 3)
      disk(c, 0, 0, 12, '#ff3c56', '#ffe4ba', 2.4)
      rect(c, -2, -8, 4, 10, 2, '#fff9cf')
      disk(c, 0, 6, 2.2, '#ffface')
      c.restore()
    } else {
      this.art.draw(c, b.kind, x, y, k * (b.kind === 'rock' ? .76 : .88),
        b.kind === 'rock' ? .23 * sin(7 * t + x) : .15 * sin(x + t * 5))
    }
  }

  enemy(c, e, t) {
    if (e.y < -70 || e.y > HEIGHT + 75) return
    const x = this.X(e.x), y = this.Y(e.y), k = this.u
    if (e.warning > 0) {
      const r = (49 + e.warning * 51) * k
      disk(c, x, y, r, '#ff7d3644', '#ffb948', 3)
      text(c, '!', x, y - 51 * k, 28 * k, GOLD, TITLE, 'center', 100, INK, 4)
    }
    if (e.dive) glow(c, x, y, 65 * k, '#ff394aad')
    const bounce = 1 + .035 * sin(t * 4.7 + e.col * .5)
    this.art.draw(c, e.type, x, y, size[e.type] * k * bounce, e.tilt, e.flash * 10, t + e.col)
    if (e.hp < e.max && e.hp) {
      rect(c, x - 21 * k, y + 34 * k, 42 * k, 5 * k, 2, '#200f3a')
      rect(c, x - 21 * k, y + 34 * k, 42 * k * e.hp / e.max, 5 * k, 2, '#ffcb5b')
    }
  }

  boss(c, b, t, act) {
    const x = this.X(b.x), y = this.Y(b.y), k = this.u
    const col = b.angry ? '#ff436c' : hues[b.type]
    glow(c, x, y, 306 * k, col + '70')
    move(c, x, y, k, t * .24)
    if (act > 0 || b.angry) {
      const r = act === 1 ? 161 : 193
      disk(c, 0, 0, r, null, col + '7a', 2)
      disk(c, 0, 0, r - 7, null, col + '57', 4)
      for (let i = 0; i < 16; i++) {
        move(c, 0, 0, 1, TAU * i / 16)
        rect(c, -3, -r - (i % 4 ? 10 : 24), 6, i % 4 ? 8 : 18, 2, col + 'bf')
        if (i % 4 === 0) star(c, 0, -r - 45, 4, 12, 5, col)
        c.restore()
      }
    }
    c.restore()
    if (act === 1) {
      for (const i of [-1, 1]) {
        move(c, x + i * 174 * k, y + sin(t * 3) * 29 * k, k, -.26 * i)
        for (let j = 0; j < 3; j++) rect(c, -10 * i - j * 10, -27 - i * j * 5, 7, 54 + i * j * 10, 4, '#73edff99')
        c.restore()
      }
    }
    this.art.draw(c, b.type, x, y, k * size[b.type], sin(t * 2.8) * (b.angry ? .135 : .065), b.flash * 9, t)
  }

  treat(c, d, t) {
    const k = this.u * (d.type === 'donut' ? .68 : .81)
    const x = this.X(d.x), y = this.Y(d.y)
    const col = d.type === 'health' ? '#ffd4e4' : d.type === 'shield' ? MINT : GOLD
    glow(c, x, y, k * 76, col + '89')
    this.art.draw(c, d.type, x, y, k, d.type === 'donut' ? t * 1.55 + d.x : sin(t * 3) * .14)
    star(c, x + 34 * k, y - 36 * k, 4, (11 + sin(t * 6 + x) * 6) * k, k * 4, PAPER)
  }

  ship(c, p, g, t) {
    const x = this.X(p.x), y = this.Y(p.y) + p.kick * 3
    const col = colorOf(p.id), k = this.u * (this.small ? .73 : .65)
    move(c, x, y, k, clamp(p.vx * .00024, -.195, .195))
    if (p.shield || p.invincible > 0) {
      const a = p.shield ? .9 : .4 + .24 * sin(t * 21)
      fade(c, a)
      disk(c, 0, 0, 100 + sin(t * 6) * 4, col + '28', col, 4)
      line(c, 'M-87-23Q-76-67-36-80 M36 80Q74 66 86 23', null, '#fff7de', 4)
      c.restore()
    }
    for (let j of [-1,1]) {
      move(c, j * 73, 52, 1, 0, .66 + .11 * sin(t * 35 + j))
      line(c, 'M-12 0H12L10 36L5 30L0 86L-6 54L-10 62Z', col, null)
      line(c, 'M-8 0H8L0 55Z', PAPER, null)
      c.restore()
    }
    this.art.draw(c, p.id ? 'dot' : 'pip', 0, 0, 1, 0, p.invincible ? .18 + .16 * sin(t * 28) : 0)
    if (g.perks.has('buddy')) {
      const dx = (p.id ? -1 : 1) * 83
      glyph(c, 'drone', dx, -50 + sin(t * 6) * 8, 53, col)
    }
    c.restore()
    if (g.pilots === 2) {
      text(c, 'P' + (p.id + 1), x, y - k * 86, Math.max(17, 27 * k), col, TITLE, 'center', 65, INK, 4)
    }
  }

  particles(c, time, reduced) {
    const u = this.u
    this.blasts = this.blasts.filter(b => {
      const f = (time - b.born) / (b.size > 2 ? .77 : .32)
      if (f >= 1) return false
      const x = this.X(b.x), y = this.Y(b.y)
      fade(c, (1 - f) * (reduced ? .55 : 1))
      const r = Math.max(0, (25 + 64 * Math.sqrt(Math.max(f, 0))) * b.size * u)
      if (!reduced) {
        disk(c, x, y, r, null, b.hue, (8 - 7 * f) * u)
        star(c, x, y, 9, r * .92, r * .43, b.hue, INK, 2 * u, f * .38)
      }
      star(c, x, y, 7, r * .68, r * .28, PAPER, null, 0, -.2)
      c.restore()
      return true
    })
    this.bits = this.bits.filter(p => {
      const dt = time - p.born
      if (dt >= p.span) return false
      const f = 1 - dt / p.span
      const x = this.X(p.x + p.vx * dt), y = this.Y(p.y + p.vy * dt + 193 * dt * dt)
      const s = f * p.r * u
      if (p.shape === 0) star(c, x, y, 4, s * 1.6, s * .55, p.color)
      else if (p.shape === 1) disk(c, x, y, s, p.color)
      else {
        move(c, x, y, s, p.a + dt * 13)
        rect(c, -1.4, -.57, 2.8, 1.14, 0, p.color)
        c.restore()
      }
      return true
    })
    this.labels = this.labels.filter(p => {
      const f = (time - p.born) / .99
      if (f >= 1) return false
      const x = clamp(this.X(p.x), 69, this.w - 69)
      const y = clamp(this.Y(p.y) - f * 80 * u, this.top + 10, this.h - this.bottom)
      fade(c, Math.min(1, (1 - f) * 3))
      text(c, p.text.toUpperCase(), x, y, Math.max(17, 24 * u), p.color, TITLE, 'center', 205, INK, 5)
      c.restore()
      return true
    })
  }
  status(c, ui, g, t) {
    const { small, w, h, top, bottom } = this
    const x = w / 2
    const l = small ? 19 : Math.max(34, this.left - 10)
    const r = w - l
    rect(c, 0, 0, w, top, 0, grad(c, 0, top, '#0c092cf5', '#1d1240d6'))
    rect(c, 0, top - 4, w, 4, 0, '#7350b877')
    text(c, 'SCORE', l, 20, 16, '#b8afee', MONO, 'left')
    text(c, String(g.score).padStart(6, '0'), l, 50, small ? 31 : 35, PAPER, TITLE, 'left', small ? 149 : 208)
    const mx = l + (small ? 179 : 252)
    move(c, mx, 39, 1, -.09)
    rect(c, -31, -22, 62, 44, 9, g.mult > 1 ? GOLD : '#362468', INK, 3)
    text(c, 'x' + g.mult, 0, 2, 24, g.mult > 1 ? INK : '#dbd6ff')
    if (g.streak > 0) rect(c, -24, 24, g.chainTime / 2.85 * 48, 4, 2, GOLD)
    c.restore()
    const lives = (p, yy) => {
      const col = colorOf(p.id)
      const xx = r - (small ? 95 : 96)
      const size = small ? 30 : 35
      const x0 = xx - size * (p.max - 1)
      if (g.pilots === 2) text(c, 'P' + (p.id + 1), x0 - 26, yy, 18, col, TITLE, 'right')
      if (!p.life) {
        text(c, 'OFFLINE', (xx + x0) / 2, yy, 15, col, TITLE, 'center', 82)
      } else {
        for (let i = 0; i < p.max; i++) glyph(c, 'heart', x0 + i * size, yy, size, i < p.life ? '#ff527f' : '#513359')
        if (p.shield) glyph(c, 'shield', x0 - (g.pilots === 2 ? 80 : 36), yy, 28, MINT)
      }
    }
    for (const p of g.ships) lives(p, g.pilots === 1 ? 39 : 20 + p.id * 34)
    const barY = small ? 103 : 39
    const label = 'WAVE ' + pad2(g.wave) + (g.lap ? '' : ' / 15')
    const boss = g.boss
    const col = boss ? '#ff759b' : g.index === 2 ? GOLD : MINT
    const lx = small ? 23 : x
    if (small) {
      text(c, label, lx, barY, 20, col, MONO, 'left', 155)
      text(c, g.name.toUpperCase(), w - 24, barY, 23, PAPER, TITLE, 'right', w - 214)
    } else {
      text(c, label + '  /  ' + g.info.name.toUpperCase(), x, barY - 19, 17, col, MONO, 'center', 417)
      text(c, g.name.toUpperCase(), x, barY + 13, 26, PAPER, TITLE, 'center', 456)
    }
    if (boss || g.index === 2) {
      const frac = boss ? boss.hp / boss.max : g.phase === 'combat' ? clamp(1 - g.elapsed / g.rushTime, 0, 1) : g.phase === 'entry' ? 1 : 0
      rect(c, 0, top - 6, w, 7, 0, '#451846')
      rect(c, 0, top - 6, w * frac, 7, 0, col)
    }
    const by = h - bottom / 2
    rect(c, 0, h - bottom, w, bottom, 0, '#0f0b31e8')
    rect(c, 0, h - bottom, w, 3, 0, '#9070e691')
    const gX = l + 30
    this.art.draw(c, 'donut', gX, by, .56, t * .6)
    const next = TREATS[g.tier]
    text(c, 'GLAZE ' + g.tier, gX + 39, by - 10, 22, GOLD, TITLE, 'left')
    const progress = next ? clamp((g.treats - TREATS[g.tier - 1]) / (next - TREATS[g.tier - 1]), 0, 1) : 1
    rect(c, gX + 39, by + 10, 124, 9, 4, '#43325c')
    rect(c, gX + 39, by + 10, progress * 124, 9, 4, GOLD)
    if (!small) text(c, next ? g.treats + ' / ' + next : 'MAX', gX + 180, by, 16, PAPER, MONO, 'left')
    if (!small) {
      const streak = g.streak > 1
      text(c, streak ? 'STREAK' : 'BEST', r, by - 15, 17, '#c6b8eb', MONO, 'right')
      text(c, streak ? String(g.streak) : number(Math.max(g.score, ui.app.best)), r, by + 10, 26, streak ? GOLD : PAPER, TITLE, 'right', 240)
    }
    const ready = g.charge >= 100
    const bw = small ? Math.min(w * .52, 312) : 395
    const bx = small ? r - bw / 2 : x
    const bh = small ? 74 : 52
    const hover = ui.register('pulse', 'Do not disturb', bx, by, bw, bh + 10)
    const pulse = ready && (hover || sin(t * 7) > 0)
    move(c, bx, by)
    rect(c, -bw / 2, -bh / 2, bw, bh, 14, ready ? (pulse ? '#9affdc' : MINT) : '#2c1f55', ready ? PAPER : '#5a4891', 3)
    const fg = ready ? INK : PAPER
    glyph(c, 'moon', -bw / 2 + 33, 0, 35, ready ? INK : MINT, ready ? MINT : INK)
    if (ready) {
      text(c, small ? 'TAP TO CLEAR' : 'DO NOT DISTURB', small ? 21 : -21, 1, small ? 22 : 24, fg, TITLE, 'center', bw - (small ? 75 : 169))
    } else {
      text(c, 'DO NOT DISTURB', -bw / 2 + 58, -8, 17, fg, TITLE, 'left', bw - (small ? 139 : 213))
      rect(c, -bw / 2 + 58, 8, bw - (small ? 139 : 213), 7, 4, '#554185')
      rect(c, -bw / 2 + 58, 8, (bw - (small ? 139 : 213)) * g.charge / 100, 7, 4, MINT)
      text(c, Math.floor(g.charge) + '%', small ? bw / 2 - 40 : 76, 0, 18, MINT, MONO)
    }
    if (!small) {
      rect(c, bw / 2 - 92, -15, 78, 30, 7, INK)
      text(c, ui.app.pad ? 'A' : 'SPACE', bw / 2 - 53, 0, 16, PAPER, MONO)
    }
    c.restore()
    ui.round('pause', 'pause', 'Pause', r - 28, 39, small ? 65 : 56)
  }

  banner(c, ui, g) {
    const { w, top, height, small } = this
    const x = w / 2
    if (g.phase === 'combat') {
      if (this.notice && g.time - this.notice.born < 1.21) {
        const f = g.time - this.notice.born
        fade(c, Math.min(1, (1.21 - f) * 3.8))
        text(c, this.notice.str.toUpperCase(), x, this.Y(576) - f * 38, small ? 24 : 30, GOLD, TITLE, 'center', w * .78, INK, 7)
        c.restore()
      }
      return
    }
    if (g.phase === 'wreck') return
    const clear = g.phase === 'clear'
    if (clear && g.elapsed > 1.72) return
    const boss = g.boss && !clear
    const rush = g.index === 2 && !clear
    const duration = clear ? 1.72 : boss ? 2.75 : 1.52
    const f = Math.max(0, Math.min(1, g.elapsed / .22, (duration - g.elapsed) / .16))
    const y = top + height * (boss ? .625 : .435)
    const col = clear ? GOLD : boss ? PINK : rush ? GOLD : MINT
    const title = clear ? (g.losses ? 'Wave clear' : 'Flawless!') : g.name
    const label = clear ? '+' + number(g.bonus) + ' BONUS' : boss ? 'MANAGER DETECTED' : rush ? 'DODGE & COLLECT' : 'WAVE ' + pad2(g.wave)
    const scale = ui.app.reduced ? 1 : .79 + .21 * (1 - (1 - f) ** 3)
    const fs = small ? 47 : 69
    fade(c, f)
    move(c, x, y, scale, -.044)
    c.transform(1, 0, -.12, 1, 0, 0)
    const maxW = Math.min(w * .89, 839)
    text(c, title.toUpperCase(), 0, 7, fs, col, TITLE, 'center', maxW, INK, 16)
    text(c, title.toUpperCase(), 0, -1, fs, PAPER, TITLE, 'center', maxW, INK, 4)
    rect(c, -141, -fs * .69 - 48, 282, 41, 5, col, INK, 4)
    text(c, label, 0, -fs * .69 - 27, 21, INK, TITLE, 'center', 259)
    c.restore()
    if (!clear) {
      let sub = boss ? '“' + g.info.remark + '”' : rush ? 'Auto-fire off. Follow the donuts!' : null
      if (g.lap && !boss && !rush) sub = POLICIES[g.policy].join(' • ')
      if (g.stage === 0 && !g.lap) sub = g.pilots === 2 ? 'P1  A / D     P2  Left / Right' : small ? 'Drag to steer. Auto-fire is on.' : 'Steer with A / D, arrows or drag. Auto-fire is on.'
      if (sub) text(c, sub, x, y + fs * 1.12, small ? 22 : 27, PAPER, BODY, 'center', w * .92, INK, 6)
    }
    c.restore()
  }
}
