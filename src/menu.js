import { INK, PAPER, GOLD, PINK, MINT, TITLE, MONO, BODY,
  grad, rect, glow, line, move, fade, text, wrap, star, disk, pad2, number, paintSurface } from './ink.js'
import { STORY, PERKS, POLICIES } from './content.js'
import { glyph } from './art.js'

function logo(make) {
  return paintSurface(make, 1400, 378, c => {
    move(c, 700, 171, 1, -0.061)
    c.transform(1, 0, -.16, 1.21, 0, 0)
    const word = 'UNSUBSCRIBE!'
    function layer(d, col, stroke, weight) {
      text(c, word, -0.18 * d, d, 165, col, TITLE, 'center', 1208, stroke, weight)
    }
    layer(21, INK, INK, 47)
    layer(13, INK, '#73fbfc', 42)
    layer(13, INK, INK, 35)
    layer(0, INK, INK, 35)
    for (let d = 17; d > 0; d -= 2) layer(d, '#b43a69', '#57153f', 6)
    layer(10, '#ff695e', '#e84350', 2)
    layer(5, '#ff893c', '#FFAB45', 2)
    layer(1, PAPER, INK, 4)
    layer(-4, grad(c, -66, 65, '#fffdf5', [0.47, '#fff0bd'], [0.49, '#ffe86e'], '#ffb940'), '#fff9d8', 3)
    c.restore()
    move(c, 746, 291, 1, -0.06)
    c.transform(1, 0, -.17, 1, 0, 0)
    rect(c, -347, -29, 694, 64, 10, INK)
    rect(c, -336, -30, 672, 57, 9, PINK, INK, 6)
    text(c, 'The battle for Sunday'.toUpperCase(), 0, 1, 35, INK, TITLE, 'center', 596)
    for (const i of [-1, 1]) star(c, i * 307, 0, 4, 15, 5, PAPER)
    c.restore()
  }, 1.74)
}

export class Menus {
  constructor(make, art, images) {
    this.art = art
    this.logo = logo(make)
    this.images = images
  }
  begin(c, w, h, app, time) {
    this.c = c
    this.w = w
    this.h = h
    this.x = w / 2
    this.y = h / 2
    this.portrait = w / h < 1.12
    this.app = app
    this.t = app.reduced ? 0 : time
    this.actions = []
  }
  register(id, label, x, y, w, h) {
    this.actions.push({ id, label, x, y, w, h })
    return this.app.focus === id
  }
  button(id, label, x, y, w, h, color = MINT, icon, font = 0) {
    const c = this.c
    const hot = this.register(id, label, x, y, w, h)
    const fill = hot ? GOLD : color
    const edge = fill === MINT ? '#099cbd' : fill === GOLD ? '#ef7955' : fill === PINK ? '#b02166' : '#765dc7'
    move(c, x, y + (hot ? -3 : 0), hot ? 1.045 : 1)
    c.transform(1, 0, -.12, 1, 0, 0)
    rect(c, -w / 2 - 2, -h / 2 + 11, w + 4, h, 14, INK, INK, 5)
    rect(c, -w / 2, -h / 2 + 7, w, h, 14, edge, INK, 5)
    rect(c, -w / 2, -h / 2, w, h, 14, fill, INK, 5)
    rect(c, -w / 2 + 9, -h / 2 + 5, w - 18, h / 2 - 4, [9,9,3,3], '#ffffff44')
    rect(c, -w / 2 + 20, -h / 2 + 5, w * .17, 3.8, 2, '#fffceeaa')
    if (icon) glyph(c, icon, -w * .36, 0, h * 0.51, INK, fill)
    const fs = font || Math.min(h * 0.52, w / (label.length * 0.97))
    text(c, label.toUpperCase(), icon ? w * .055 : 0, 1, fs, INK, TITLE, 'center', w * (icon ? .64 : .84))
    c.restore()
    if (hot) {
      const dx = w / 2 + 29 + Math.sin(this.t * 6) * 4
      glyph(c, 'play', x - dx, y, 35, GOLD)
    }
  }
  plain(id, label, x, y, w, h, icon = null, size = 25) {
    const c = this.c, hot = this.register(id, label, x, y, w, h)
    const col = hot ? GOLD : PAPER
    move(c, x, y, hot ? 1.08 : 1)
    if (icon) glyph(c, icon, -w / 2 + 23, 0, size * 1.22, col)
    text(c, label.toUpperCase(), icon ? 11 : 0, 0, size, col, TITLE, 'center', w - (icon ? 55 : 5), INK, 6)
    c.restore()
  }
  round(id, icon, label, x, y, size = 62) {
    const c = this.c, hot = this.register(id, label, x, y, size * 1.15, size * 1.15)
    move(c, x, y, hot ? 1.095 : 1)
    disk(c, 0, 4, size / 2, INK, INK, 3)
    disk(c, 0, 0, size / 2, hot ? GOLD : '#2c1f55', INK, 4)
    disk(c, 0, 0, size / 2 - 4, null, hot ? '#fff399' : '#7362b6', 2.4)
    glyph(c, icon, 0, 0, size * .5, hot ? INK : PAPER, hot ? GOLD : INK)
    c.restore()
  }
  hint(str, y, max = 725) {
    const c = this.c
    text(c, str, this.x, y, this.portrait ? 18 : 19, '#dfdbff', BODY, 'center', Math.min(max, this.w - 42), INK, 4)
  }
  heading(title, y, maxW, size = 54) {
    const c = this.c
    move(c, this.x, y, 1, -.035)
    c.transform(1, 0, -.12, 1, 0, 0)
    text(c, title.toUpperCase(), 0, 6, size, PINK, TITLE, 'center', maxW, INK, 10)
    text(c, title.toUpperCase(), 0, 0, size, PAPER, TITLE, 'center', maxW, INK, 4)
    c.restore()
  }

  title() {
    const { c, w, h, x, t, portrait: small, app } = this
    const top = small ? 59 : 56
    const logoY = h * (small ? .373 : .417)
    const s = small ? Math.min(w / 1315, h / 1320) : Math.min(w / 1460, h / 870)
    const bossY = logoY - (small ? Math.min(h * .142, 172) : 180 * s)
    const r = small ? Math.min(w / 674, h / 1136) : s * 1.33
    const bob = Math.sin(t * 2.7)
    const wing = Math.sin(t * 2)
    glow(c, x, logoY - 47 * s, 728 * s, '#ff599957', .54)
    glow(c, x, bossY, 295 * r, '#ff5e7b80')
    // The title is staged like an arcade attract screen with independently
    // animated character layers, front-lit by the lettering.
    this.art.draw(c, 'mail', x, bossY + 9 * bob, 1.67 * r, -.087 + wing * .046, 0, t)
    for (const [type, dx, dy, sc, angle] of [
      ['b', -382, -97, 1.26, -.44], ['c', 356, -149, 1.14, .41],
      ['p', -535, -128, .81, .22], ['t', 520, -189, .83, -.26],
    ]) {
      const m = small ? s * .966 : s
      this.art.draw(c, type, x + dx * m + Math.sin(t + dx) * 5, bossY + (dy + 148) * m + 10 * Math.cos(t * 2 + dx), m * sc * (small ? 1.27 : 1), angle + bob * .09)
    }
    const shipY = small ? logoY + Math.min(h * .193, 230) : h * .755
    const shipSize = small ? Math.min(w / 547, h / 1055) * 1.07 : 1.62 * s
    for (const i of [-1, 1]) {
      const shipX = x + i * (small ? w * .245 : 457 * s) + Math.cos(t * 1.3 + i) * 7
      const yy = shipY + Math.sin(t * 2.93 + i) * 9 + i * (small ? -5 : 17)
      const col = i < 0 ? MINT : '#f880ff'
      move(c, shipX, yy, shipSize, -.36 * i + .04 * Math.sin(t * 2.7))
      glow(c, 0, 22, 163, col + '60')
      for (const j of [-1, 1]) {
        move(c, 73 * j, 57, .81 + Math.sin(t * 22 + i + j) * .1)
        line(c, 'M-12 0H12L10 36L5 30L0 117L-6 69L-10 75Z', col, null)
        line(c, 'M-8 0H8L0 85Z', '#fffbd4', null)
        c.restore()
      }
      this.art.draw(c, i < 0 ? 'pip' : 'dot', 0, 0)
      c.restore()
    }
    const deck = small ? Math.min(h * .737, shipY + 212) : h * .697
    const sprinkles = small
      ? [[-.39 * w, deck + 71, .58], [.395 * w, deck + 165, .62]]
      : [[-643 * s, shipY - 74, .85], [600 * s, shipY - 134, .72], [269 * s, shipY + 71, .6]]
    for (const [dx, y, scale] of sprinkles) {
      this.art.draw(c, 'donut', x + dx, y + Math.sin(t * 2 + dx) * 9, scale, t * .63 * Math.sign(dx))
    }
    c.drawImage(this.logo, x - 700 * s, logoY - 171 * s + 3 * wing, 1400 * s, 378 * s)
    for (const [dx,dy] of [[-594,-32],[-240,102],[510,-86],[157,-75]]) {
      const q = Math.max(0, Math.sin(t * 1.8 + dx) - .55) * s
      if (q > 0) star(c, x + dx * s, logoY + dy * s, 4, 78 * q, 16 * q, '#ffffff')
    }
    const bh = small ? 77 : 74
    this.button('solo', '1 Player', x, deck, small ? 320 : 362, bh, MINT, 'play', 39)
    this.button('duo', '2 Players', x, deck + 98, small ? 320 : 362, bh, '#c6a9ff', 'duo', 35)
    this.plain('help', 'How to play', x, deck + 184, 223, 55, null, 24)
    const bx = small ? 119 : 141
    const highlight = this.register('scores', 'High scores', bx, top, small ? 197 : 224, 67)
    move(c, bx, top, highlight ? 1.05 : 1)
    glyph(c, 'cup', -69, 0, 42, GOLD)
    text(c, 'BEST', -37, -14, 17, '#ffc35d', MONO, 'left')
    text(c, String(app.best || 0).padStart(6, '0'), -37, 10, 25, highlight ? GOLD : PAPER, TITLE, 'left', 143)
    c.restore()
    this.round('audio', app.muted ? 'mute' : 'sound', app.muted ? 'Enable audio' : 'Mute', w - 132, top)
    this.round('settings', 'settings', 'Settings', w - 55, top)
  }
  shade(alpha = .7) {
    fade(this.c, alpha)
    rect(this.c, 0, 0, this.w, this.h, 0, '#0c092b')
    this.c.restore()
  }
  page(title, subtitle) {
    const { c, w, h, x, y, portrait: small } = this
    const width = Math.min(w - 40, 1000)
    this.heading(title, y - (small ? 342 : 318), width, small ? 53 : 64)
    if (subtitle) this.hint(subtitle, y - (small ? 277 : 249), width - 18)
  }
  story() {
    const { c, w, h, x, y, portrait: small, app } = this
    const g = app.run
    const end = g.phase === 'victory'
    const i = end ? 3 : g.sector
    const story = STORY[i]
    const img = this.images[['express', 'cloud', 'billing', 'sunday'][i]]
    const wide = Math.min(w, 1510)
    const ww = small ? Math.min(w - 68, h * .585) : wide * .49
    const hh = ww * img.height / img.width
    const frameX = small ? x : x - wide * .208
    const floor = small ? Math.min(h * .88, y + 379) : y + 220
    const frameY = small ? Math.max(hh / 2 + 64, y - 238) : y - 11
    const textX = small ? x : x + wide * .279
    const textW = small ? Math.min(w - 70, 647) : wide * .355
    const textY = small ? frameY + hh / 2 + 58 : y - 174
    const body = small ? (h < 960 ? 20 : 22) : 25
    const step = small ? (h < 960 ? 26 : 29) : 33
    const align = small ? 'center' : 'left'
    move(c, frameX, frameY, 1, -.033)
    rect(c, -ww / 2, -hh / 2 + 12, ww, hh, 11, INK, INK, 22)
    rect(c, -ww / 2, -hh / 2, ww, hh, 5, PAPER, PAPER, 15)
    c.drawImage(img, -ww / 2, -hh / 2, ww, hh)
    const stickerW = Math.min(ww * .87, story.kicker.length * 14 + 58)
    move(c, -ww / 2 + stickerW / 2 - 7, -hh / 2, 1, -.019)
    c.transform(1, 0, -.13, 1, 0, 0)
    rect(c, -stickerW / 2, -23, stickerW, 46, 6, GOLD, INK, 4)
    text(c, story.kicker.toUpperCase(), 0, 1, 21, INK, TITLE, 'center', stickerW - 25)
    c.restore()
    if (end) {
      move(c, ww / 2 - 119, hh / 2, 1, -.016)
      rect(c, -131, -23, 262, 46, 7, MINT, INK, 4)
      text(c, number(g.score) + ' POINTS', 0, 1, 21, INK, TITLE, 'center', 240)
      c.restore()
    }
    c.restore()
    move(c, textX, textY, 1, -.042)
    c.transform(1, 0, -.12, 1, 0, 0)
    text(c, story.heading.toUpperCase(), 0, 6, small ? 43 : 56, PINK, TITLE, 'center', textW, INK, 10)
    text(c, story.heading.toUpperCase(), 0, 0, small ? 43 : 56, PAPER, TITLE, 'center', textW, INK, 3)
    c.restore()
    let yy = textY + (small ? 53 : 70)
    for (const str of story.lines) {
      yy = wrap(c, str, small ? textX : textX - textW / 2, yy, textW, body, step, PAPER, BODY, align) + (small ? 8 : 13)
    }
    const cy = small ? Math.min(h - (end ? 110 : 75), Math.max(floor - (end ? 36 : 21), yy + 40)) : floor - (end ? 30 : 0)
    if (end) {
      this.button('again', 'Next cycle', textX, cy, 332, 64, MINT, 'play', 28)
      this.plain('bank', 'Bank score', textX, cy + 74, 221, 55, 'cup', 22)
    } else {
      this.button('advance', i ? 'Continue' : 'Blast off!', textX, cy, 332, 68, MINT, 'play', 30)
      if (!small) text(c, app.pad ? 'A  /  Continue' : 'Enter  /  Continue', textX, cy + 78, 17, '#c2baf3', MONO)
      if (!small || w - ww > 190 || frameY - hh / 2 > 134) this.round('audio', app.muted ? 'mute' : 'sound', app.muted ? 'Enable audio' : 'Mute', w - 51, 53)
    }
  }

  help() {
    const { c, w, x, y, portrait: small, app } = this
    this.page('How to play', 'Save the weekend in 15 waves. Your ship fires automatically.')
    const list = [
      ['pip', 'Steer', 'Use A and D, the arrow keys, or drag across the screen.'],
      ['rock', 'Dodge spam', 'Avoid red alerts, diving apps and glowing lanes.'],
      ['donut', 'Catch donuts', 'Level up your glaze for a wider volley. Chain hits for bonus points.'],
      ['moon', 'Do not disturb', 'When charged, press Space or tap the meter to clear spam.'],
      ['dot', 'Local co-op', 'Pip uses A / D. Dot uses arrows. Drag both ships with two fingers.'],
    ]
    const m = Math.min(w - (small ? 42 : 124), 900)
    const dy = small ? 100 : 87
    const left = x - m / 2
    for (let i = 0; i < list.length; i++) {
      const [art, head, body] = list[i]
      const yy = y - (small ? 194 : 170) + i * dy
      if (art === 'moon') glyph(c, art, left + 47, yy, 63, MINT)
      else this.art.draw(c, art, left + 47, yy, art === 'pip' || art === 'dot' ? .42 : .64, -.09)
      text(c, head.toUpperCase(), left + 107, yy - 23, small ? 20 : 23, i % 2 ? GOLD : MINT, TITLE, 'left')
      wrap(c, body, left + 107, yy + 6, m - 113, small ? 18 : 20, small ? 22 : 25)
    }
    this.button('back', 'Got it!', x, y + (small ? 339 : 302), 264, 63, MINT, 'play', 27)
  }

  settings() {
    const { x, y, app, portrait: small } = this
    this.page('Settings', 'No tracking. No ads. No weekly email about these settings.')
    this.button('audio', app.muted ? 'Sound off' : 'Sound on', x, y - 131, 402, 74, app.muted ? '#cebaf5' : MINT, app.muted ? 'mute' : 'sound', 30)
    this.button('reduced', app.reduced ? 'Motion reduced' : 'Full motion', x, y - 15, 402, 74, '#cebaf5', 'bolt', 27)
    this.hint(app.reduced ? 'Camera shake off, fewer particles and calmer menus.' : 'Includes screen shake and extra particles.', y + 68)
    if (app.fullscreenAvailable) this.button('fullscreen', app.fullscreen ? 'Windowed' : 'Full screen', x, y + 152, 402, 67, GOLD, 'play', 28)
    this.button('back', 'Back', x, y + (small ? 315 : 286), 239, 62, MINT, null, 27)
  }

  scores() {
    const { c, x, w, y, portrait: small, app } = this
    this.page('High scores', 'Top five runs on this device')
    const m = Math.min(w - 60, 780)
    const left = x - m / 2, right = x + m / 2
    const fs = small ? 23 : 29
    if (!app.scores.length) {
      this.art.draw(c, 'pip', x - 115, y - 67, 1.06, .23)
      this.art.draw(c, 'dot', x + 115, y - 67, 1.06, -.23)
      text(c, 'NO SCORES YET', x, y + 78, 36, GOLD)
      this.hint('Start a run and put a number up here.', y + 139)
    } else {
      text(c, 'PILOTS', left + 57, y - 163, 19, '#c1abff', MONO, 'left')
      text(c, 'WAVE', x, y - 163, 19, '#c1abff', MONO)
      text(c, 'SCORE', right, y - 163, 19, '#c1abff', MONO, 'right')
      app.scores.slice(0,5).forEach(({score, wave, pilots}, i) => {
        const yy = y - 96 + 71 * i, color = i ? PAPER : GOLD
        rect(c, left, yy - 36, m, 2, 0, '#8476c255')
        if (i === 0) glyph(c, 'cup', left + 19, yy, 34, GOLD)
        else text(c, String(i + 1), left + 19, yy, 21, '#d2bcfe')
        text(c, pilots === 2 ? 'DUO' : 'SOLO', left + 57, yy, fs, color, TITLE, 'left')
        text(c, pad2(wave), x, yy, fs, color)
        text(c, number(score), right, yy, fs, color, TITLE, 'right', m * .34)
      })
    }
    this.button('back', 'Back', x, y + 302, 252, 67)
  }

  upgrade() {
    const { c, w, x, y, app, portrait: small } = this
    const g = app.run
    this.page('Pick a perk', 'No trial period. Yours for the rest of the run.')
    const count = g.options.length
    const colors = [MINT, GOLD, '#ccadff']
    const bh = small ? 153 : 370
    const bw = small ? Math.min(w - 66, 666) : 333
    const slots = ['1', '2', '3']
    g.options.forEach((key, i) => {
      const [title, body, icon] = PERKS[key]
      const cx = small ? x : x + (i - (count - 1) / 2) * (bw + 44)
      const cy = small ? y + 46 + (i - (count - 1) / 2) * (bh + 29) : y + 10
      const hot = this.register('perk' + i, title + '. ' + body, cx, cy, bw, bh)
      const col = colors[i]
      move(c, cx, cy - (hot ? 6 : 0), hot ? 1.045 : 1, small ? 0 : (i - 1) * .026)
      rect(c, -bw / 2, -bh / 2 + 10, bw, bh, 23, '#472f71', INK, 6)
      rect(c, -bw / 2, -bh / 2, bw, bh, 23, hot ? PAPER : '#261746', hot ? PAPER : col, 5)
      const fg = hot ? INK : PAPER
      if (small) {
        disk(c, -bw / 2 + 69, 0, 46, col, INK, 4)
        glyph(c, icon, -bw / 2 + 69, 0, 56, INK, col)
        text(c, title.toUpperCase(), -bw / 2 + 139, -29, 24, hot ? INK : col, TITLE, 'left', bw - 159)
        wrap(c, body, -bw / 2 + 139, 10, bw - 164, 20, 25, fg)
      } else {
        disk(c, 0, -89, 61, col, INK, 4)
        glyph(c, icon, 0, -89, 77, INK, col)
        text(c, title.toUpperCase(), 0, 18, 30, hot ? INK : col, TITLE, 'center', bw - 31)
        wrap(c, body, 0, 70, bw - 59, 22, 27, fg, BODY, 'center')
        text(c, slots[i], 0, 148, 18, fg, MONO)
      }
      c.restore()
    })
    const keys = ['','1','1 or 2','1, 2 or 3'][count]
    this.hint(small ? 'Tap a perk to continue' : app.pad ? 'Use the D-pad and A to choose' : 'Press ' + keys + ', or click a perk', y + (small ? 364 : 298))
  }

  pause() {
    const { x, y, w, c, app, portrait: small } = this
    this.shade(.84)
    const g = app.run
    this.page('On hold', 'Wave ' + pad2(g.wave) + '  /  ' + g.name + '  /  ' + number(g.score) + ' points')
    if (g.lap) this.hint(POLICIES[g.policy].join(' • '), y - 205)
    this.button('resume', 'Resume', x, y - 137, 344, 71, MINT, 'play', 31)
    this.button('help', 'How to play', x, y - 34, 344, 71, '#c8adff', 'help', 26)
    this.button('settings', 'Settings', x, y + 69, 344, 71, '#c8adff', 'settings', 27)
    this.plain('leave', 'End run', x, y + 170, 212, 58, null, 23)
    if (g.perks.size) {
      const count = g.perks.size
      const step = Math.min(64, (w - 48) / count)
      for (const [i,key] of Array.from(g.perks).entries()) {
        const px = x + (i - (count - 1) * .5) * step
        disk(c, px, y + 258, step * .405, GOLD)
        glyph(c, PERKS[key][2], px, y + 258, step * .53, INK, GOLD)
      }
    }
    this.hint(g.pilots === 1 ? 'A / D or arrows steer. Space clears spam. M toggles audio.' : 'P1  A / D   •   P2  Left / Right   •   Space or Enter clears spam.', y + (small ? 336 : 324))
  }

  confirm() {
    this.shade(.83)
    const { x, y, w, c } = this
    this.heading('End this run?', y - 159, w - 60, 55)
    this.hint('Your score will be saved. You’ll start again on wave 1.', y - 76)
    this.button('back', 'Keep playing', x, y + 21, 390, 72, MINT, 'play', 29)
    this.button('bank', 'End run', x, y + 135, 390, 72, PINK, null, 31)
  }

  over() {
    const { c, x, y, w, app, portrait: small } = this
    const g = app.run
    const high = app.newBest
    this.art.draw(c, 'mail', x, y - 228 + Math.cos(this.t * 3) * 9, 1.28, .076, 0, this.t)
    this.heading('Trial expired!', y - 115, Math.min(w - 68, 759), small ? 51 : 63)
    text(c, high ? 'NEW HIGH SCORE' : 'FINAL SCORE', x, y - 30, 21, high ? GOLD : MINT, MONO)
    text(c, number(g.score), x, y + 38, 67, PAPER, TITLE, 'center', w - 118)
    this.hint('Wave ' + g.wave + '   /   ' + g.treats + ' donuts   /   ' + g.longest + ' best streak', y + 110)
    this.button('retry', 'Play again', x, y + 216, 331, 73, MINT, 'play', 30)
    this.plain('bank', 'Main menu', x, y + 309, 256, 60, null, 24)
  }
}
