import { FORMS, PERKS, POLICIES, SECTORS, TREATS } from './content.js'

export const WIDTH = 1200
export const HEIGHT = 800
export const SHIP_Y = 735
export const STEP = 1 / 120
export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
const TAU = Math.PI * 2
const sin = Math.sin, cos = Math.cos
const radius = { b: 34, m: 38, t: 35, c: 37, p: 40 }
const baseHp = { b: 1, m: 2, t: 3, c: 2, p: 4 }
const between = (x, y, rx, ry) => (x / rx) ** 2 + (y / ry) ** 2 <= 1

export function randomSequence(seed) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

// All simulation coordinates live on the same board. Resizing or rotating the
// display does not rewind the action or change the trajectory of a single drop.
export class Run {
  constructor({ pilots = 1, seed = 1, signal = () => {} } = {}) {
    this.random = randomSequence(seed)
    this.signal = signal
    this.pilots = pilots
    this.ships = Array.from({ length: pilots }, (_, i) => ({
      id: i, x: pilots === 1 ? 600 : 395 + i * 410, y: SHIP_Y,
      vx: 0, life: pilots === 1 ? 4 : 3, max: pilots === 1 ? 4 : 3, shield: false,
      invincible: 0, delay: 0, shots: 0, kick: 0, target: null, axis: 0,
    }))
    this.time = 0
    this.stage = 0
    this.lap = 0
    this.score = 0
    this.streak = 0
    this.longest = 0
    this.chainTime = 0
    this.count = 0
    this.perfect = 0
    this.treats = 0
    this.tier = 1
    this.charge = 50
    this.perks = new Set()
    this.options = []
    this.phase = 'story'
    this.elapsed = 0
    this.bad = []
    this.good = []
    this.drops = []
    this.enemies = []
    this.zones = []
    this.boss = null
    this.pulse = 0
    this.hurt = 0
    this.ending = false
  }

  get sector() { return Math.floor(this.stage / 5) }
  get index() { return this.stage % 5 }
  get info() { return SECTORS[this.sector] }
  get name() { return this.info.waves[this.index] }
  get wave() { return this.lap * 15 + this.stage + 1 }
  get mult() { return 1 + [4, 9, 15, 25].filter(x => x <= this.streak).length }
  get playing() { return ['entry', 'combat', 'clear', 'wreck'].includes(this.phase) }
  get policy() { return this.lap ? (this.lap - 1) % POLICIES.length : -1 }
  get slow() { return (this.perks.has('slow') ? .78 : 1) * (this.policy === 2 ? 1.24 : 1) }
  get rushTime() { return 10 + this.sector * 1.6 }
  get level() { return this.lap * 3 + this.sector }

  sound(name, volume = 1) { this.signal('sound', { name, volume }) }
  effect(kind, x, y, extra = {}) { this.signal(kind, { x, y, ...extra }) }
  say(text, x, y, color) { this.effect('text', x, y, { text, color }) }

  enter(phase) {
    this.phase = phase
    this.elapsed = 0
    this.signal('phase', phase)
  }

  advance() {
    if (this.phase !== 'story' && this.phase !== 'victory') return
    if (this.phase === 'victory') {
      this.lap++
      this.stage = 0
      this.ending = false
      for (const p of this.ships) p.life = p.max
    }
    this.startWave()
  }

  startWave() {
    this.bad = []
    this.good = []
    this.drops = []
    this.zones = []
    this.enemies = []
    this.boss = null
    this.losses = 0
    this.pulse = 0
    this.incoming = 0
    this.hurt = 0
    this.salvo = 0
    this.adTime = 3.2
    this.nextDrop = 2 + Math.floor(this.random() * 2)
    this.hurry = 0
    this.attackTime = 1.65
    this.diveTime = 3.8
    for (const p of this.ships) {
      p.invincible = 0
      p.delay = 0
      p.shield ||= this.perks.has('shield')
      if (p.life === 0) p.life = 1
    }
    if (this.index === 4) {
      const hp = Math.round(([255, 585, 1120][this.sector] + 290 * Math.min(this.lap, 4)) * (this.pilots === 2 ? 1.62 : 1) * (1 + .21 * this.lap))
      this.boss = { type: this.info.face, x: 600, y: -200, hp, max: hp, flash: 0, alert: 0, angry: false, cooldown: 0 }
      this.bossBeam = 4.2
      this.bossSupply = 3.8
    }
    // Phase listeners choose the soundtrack from the newly assembled wave.
    this.enter('entry')
    if (this.boss) this.sound('boss')
  }

  formation() {
    if (this.index === 2 || this.index === 4) return
    const rows = FORMS[this.sector * 3 + [0, 1, -1, 2][this.index]]
    rows.forEach((row, i) => {
      for (let j = 0; j < row.length; j++) {
        const type = row[j]
        if (type === '.') continue
        const baseX = (j - (row.length - 1) / 2) * 108
        const baseY = 90 + i * 81
        const hp = baseHp[type] + 2 * this.sector + Math.min(this.lap * 3, 15) + (this.pilots - 1)
        this.enemies.push({
          type, hp, max: hp, x: 600 + baseX, y: -140, baseX, baseY,
          r: radius[type], row: i, col: j, delay: i * 0.1 + (i % 2 ? j : row.length - j) * 0.052,
          tilt: 0, flash: 0, dive: 0, warning: 0,
        })
      }
    })
  }

  move(p, axis, target = null) {
    p.axis = clamp(axis, -1, 1)
    p.target = target
  }

  updatePilot(p, dt) {
    p.invincible = Math.max(0, p.invincible - dt)
    p.kick = Math.max(0, p.kick - dt * 13)
    if (!p.life) return
    const desired = p.target == null ? p.axis * 650 : clamp((p.target - p.x) * 20, -1100, 1100)
    p.vx += (desired - p.vx) * (1 - Math.exp(-dt * 26))
    p.x = clamp(p.x + p.vx * dt, 44, WIDTH - 44)
    p.delay -= dt
    if (this.phase !== 'combat' || this.index === 2 || p.delay > 0) return
    const shoot = (offset, vx, dmg = 1) => {
      this.good.push({ x: p.x + offset, y: p.y - 36, vx, vy: -970, id: p.id, dmg, last: null })
    }
    if (this.tier === 1) shoot(0, 0)
    else { shoot(-13, 0); shoot(13, 0) }
    if (this.tier >= 3) {
      shoot(0, 0)
      if (this.tier >= 4) { shoot(-24, -120); shoot(24, 120) }
    }
    if (this.tier >= 5) { shoot(-28, -235); shoot(28, 235) }
    if (this.perks.has('split')) { shoot(-21, -356); shoot(21, 356) }
    if (this.tier >= 6) { shoot(-5, -43); shoot(5, 43) }
    if (this.perks.has('buddy')) shoot(54 * (p.id ? -1 : 1), 0)
    p.shots++
    p.kick = 1
    p.delay = (0.157 - this.tier * 0.003) / (this.perks.has('speed') ? 1.25 : 1)
    if (!p.id || !this.ships[0].life) this.sound('zap', 0.42)
  }

  randomPilot() {
    const alive = this.ships.filter(p => p.life)
    return alive[Math.floor(this.random() * alive.length)] || this.ships[0]
  }

  grow(n) {
    const last = this.charge
    this.charge = Math.min(100, this.charge + n * (this.perks.has('charge') ? 1.6 : 1))
    if (last < 100 && this.charge >= 100) {
      this.sound('ready')
      this.signal('notice', 'Do not disturb ready')
    }
  }

  silence() {
    if (this.phase !== 'combat' || this.charge < 100) return false
    this.sound('pulse')
    this.charge = 0
    this.pulse = 1
    this.effect('pulse', 600, SHIP_Y)
    this.score += this.bad.length * 25 * this.mult
    this.bad = []
    this.zones = []
    for (const p of this.ships) if (p.life) p.invincible = Math.max(p.invincible, 1.25)
    for (const e of this.enemies) this.damage(e, 2 + this.sector)
    if (this.boss) this.damage(this.boss, 11 + this.tier * 2)
    return true
  }

  hurtPilot(p) {
    if (p.invincible > 0 || p.life <= 0) return
    if (p.shield) {
      p.shield = false
      p.invincible = 1.15
      this.say('Blocked!', p.x, p.y - 38, '#73fff2')
      this.effect('shield', p.x, p.y)
      this.sound('power', 0.55)
      return
    }
    p.life--
    this.losses++
    this.streak = 0
    this.chainTime = 0
    this.hurt = 0.28
    p.invincible = 2
    this.grow(17)
    this.sound('ouch')
    this.effect('hurt', p.x, p.y)
    if (p.life > 0) return
    this.effect('boom', p.x, p.y, { size: 2 })
    if (!this.ships.some(s => s.life)) {
      this.sound('boom')
      this.enter('wreck')
    } else {
      this.say('Back next wave', p.x, p.y - 45, '#ffe697')
    }
  }

  scoreKill(e) {
    const before = this.mult
    this.streak++
    this.longest = Math.max(this.longest, this.streak)
    this.chainTime = 2.85
    this.count++
    this.score += (e === this.boss ? 2500 : 70 + 30 * e.max) * this.mult
    if (this.mult > before) {
      this.sound('combo', 0.65)
      this.say('x' + this.mult + ' streak!', e.x, e.y, '#ffe239')
    }
  }

  damage(e, amount) {
    if (e.hp <= 0) return
    e.hp = Math.max(0, e.hp - amount)
    e.flash = 0.072
    const boss = e === this.boss
    if (e.hp > 0) {
      if (this.time > (this.hitAt ?? 0)) { this.sound('hit', 0.45); this.hitAt = this.time + 0.11 }
      if (boss) {
        this.grow(0.35 / (this.pilots * Math.sqrt(this.tier)))
        if (e.hp <= e.max * 0.5 && !e.angry) {
          e.angry = true
          this.signal('notice', ['RE: RE: RE: RE:', 'Private mode disabled', 'New terms apply'][this.sector])
          this.sound('warn')
          this.effect('boom', e.x, e.y, { size: 1.3 })
          this.attackTime = this.elapsed + 0.82
          for (let j = -1; j <= 1; j++) this.drop(e.x + j * 110, e.y, j === 0 ? 'health' : 'donut', j * 68)
        }
      }
      return
    }
    this.scoreKill(e)
    this.grow(boss ? 11 : 1.65)
    this.effect('boom', e.x, e.y, { size: boss ? 4 : 1, type: e.type })
    if (boss) {
      this.sound('boom')
      this.bad = []
      this.zones = []
      this.enemies = []
      for (let i = -2; i <= 2; i++) this.drop(e.x + i * 75, e.y, 'donut', i * 75)
    } else {
      this.sound('pop', 0.77)
      if (--this.nextDrop <= 0) {
        this.nextDrop = 2 + Math.floor(this.random() * 3)
        const n = this.random()
        const type = n < 0.085 && this.ships.some(s => s.life < s.max) ? 'health' : n < 0.16 ? 'shield' : 'donut'
        this.drop(e.x, e.y, type)
        if (type === 'donut' && this.random() < 0.18) {
          this.drop(e.x + 42, e.y + 32, 'donut', 22)
          this.drop(e.x - 42, e.y + 32, 'donut', -22)
        }
      }
    }
  }

  drop(x, y, type, vx = 0) {
    this.drops.push({ x: clamp(x, 32, WIDTH - 32), y, type, vx, vy: 150 + this.random() * 42, age: 0 })
  }

  collect(p, d) {
    const price = (d.type === 'donut' ? (this.policy === 2 ? 450 : 225) : 125) * this.mult
    this.score += price
    this.grow(4.5)
    this.effect('collect', d.x, d.y, { type: d.type })
    if (d.type === 'health') {
      const mate = this.ships.find(s => !s.life)
      const target = mate || p
      target.life = Math.min(target.max, target.life + 1)
      if (mate) mate.invincible = 2
      this.sound('heart')
      this.say(mate ? 'Reconnected!' : '+1 HP', target.x, target.y - 48, '#ff91b3')
    } else if (d.type === 'shield') {
      p.shield = true
      this.sound('power')
      this.say('Shield', p.x, p.y - 48, '#75fff0')
    } else {
      this.treats++
      if (this.treats >= TREATS[this.tier]) {
        this.tier++
        this.sound('power')
        this.signal('notice', 'Glaze level ' + this.tier + '!')
      } else {
        this.sound('pickup')
        this.say('+' + price, p.x, p.y - 48, '#ffe574')
      }
    }
  }

  updateDrops(dt) {
    this.drops = this.drops.filter(d => {
      d.age += dt
      d.x = clamp(d.x + d.vx * dt, 30, WIDTH - 30)
      d.y += d.vy * dt
      d.vx *= 1 - 0.64 * dt
      let nearest = null, dist = Infinity
      for (const p of this.ships) {
        if (!p.life) continue
        const dx = Math.abs(d.x - p.x)
        if (dx < dist) { nearest = p; dist = dx }
      }
      if (nearest && Math.abs(nearest.y - d.y) < 185 && dist < (this.perks.has('pull') ? 275 : 91)) {
        d.x += (nearest.x - d.x) * Math.min(1, dt * 6)
      }
      if (nearest && between(d.x - nearest.x, d.y - nearest.y, 65, 48)) {
        this.collect(nearest, d)
        return false
      }
      return d.y < HEIGHT + 26
    })
  }

  incomingShot(x, y, vx = 0, vy = 225, kind = 'dot', extra = {}) {
    this.bad.push({ x, y, vx, vy, r: kind === 'rock' ? 29 : kind === 'popup' ? 41 : 14, kind, age: 0, ...extra })
  }

  aim(x, y, speed, spread = 0, count = 1, kind = 'dot') {
    const p = this.randomPilot()
    const angle = clamp(Math.atan2(p.x - x, Math.max(120, SHIP_Y - y)), -0.78, 0.78)
    for (let i = 0; i < count; i++) {
      const a = angle + spread * (i - (count - 1) / 2)
      this.incomingShot(x, y, sin(a) * speed, cos(a) * speed, kind)
    }
  }

  updateSwarm(dt) {
    const t = this.elapsed
    const style = this.sector * 3 + [0, 1, -1, 2][this.index]
    const end = this.enemies.length < 5
    for (const e of this.enemies) {
      const u = t - e.delay
      e.flash = Math.max(0, e.flash - dt)
      const wave = u * (1.2 + 0.06 * style)
      const p = t + e.col * 0.5 + e.row * 0.3
      const follow = end ? clamp(this.hurry / 3, 0, 1) : 0
      const sweep = 600 + 312 * sin(1.05 * t + e.row * 0.5)
      let x = 600 + e.baseX + (112 - style * 3) * sin(t * 1.22 + 0.28 * e.row)
      let y = e.baseY + 45 + 24 * cos(t * 1.48 + 0.48 * e.col)
      if (style % 3 === 1) {
        x = 600 + e.baseX * (0.87 + 0.14 * cos(t * 1.2)) + 125 * sin(t * 1.38 + e.row * 0.9)
        y += 14 * sin(2 * p)
      } else if (style % 3 === 2) {
        x = 600 + e.baseX + 122 * sin(t * 1.18 + e.row * Math.PI)
        y += 17 * sin(t + e.col * 0.6)
      }
      // Later departments put their own spin on the marching formation.
      if (style === 3) {
        y += e.baseX * .115 * sin(t * 1.15)
        x += 24 * cos(t * 2.4 + e.row * .55)
      } else if (style === 4) {
        x = 600 + e.baseX + 151 * sin(t * 1.31 + e.row * .6)
        y = e.baseY + 45 + 58 * sin(t * 1.73 - e.col * .53)
      } else if (style === 5) {
        x = 600 + e.baseX * (.81 + .19 * sin(t * 2.07)) + 77 * sin(t * 1.24)
        y = e.baseY + 73 + 47 * sin(t * 1.41 + e.col * .51)
      } else if (style === 6) {
        x += 42 * cos(t * 1.71 + e.row * 2.2)
        y += (e.col % 2 ? 36 : -36) * sin(t * 1.54)
      } else if (style === 7) {
        x = 600 + e.baseX * (.99 + .13 * sin(t * 1.47)) + 98 * sin(t * .93 + e.row * .4)
        y = e.baseY + 41 + (e.col > 3 ? 70 : -70) * cos(t * 1.23)
      } else if (style === 8) {
        x = 600 + e.baseX + 88 * sin(t * 1.55)
        y = e.baseY + 50 + 79 * sin(t * 2.23 - e.col * .53)
      }
      x = x * (1 - follow) + sweep * follow + e.baseX * follow * 0.41
      y += follow * 52
      e.tilt = 0.12 * sin(p * 1.6)
      if (u < 0.78) {
        const f = clamp(u / 0.78, 0, 1)
        const from = (e.row % 2 ? -1 : 1) * (style % 2 ? 900 : 220)
        x += from * ((1 - f) ** 3)
        y = -100 + (y + 100) * (1 - (1 - f) ** 3) + sin(f * Math.PI) * 52
        e.tilt += 0.44 * sin(wave + u) * (1 - f)
      }
      if (e.warning > 0) {
        e.warning -= dt
        if (e.warning <= 0) {
          e.dive = 0.001
          e.aim = this.randomPilot().x
          e.origin = { x, y }
        }
      }
      if (e.dive > 0) {
        e.dive += dt * (0.42 + Math.min(0.15, 0.035 * this.level))
        const f = Math.min(e.dive, 1)
        if (f < 0.72) {
          const g = f / 0.72
          x = e.origin.x + (e.aim - e.origin.x) * sin(g * Math.PI * 0.5)
          y = e.origin.y + (912 - e.origin.y) * g * g
          e.tilt = sin(g * Math.PI) * (x > e.origin.x ? 0.73 : -0.73)
        } else {
          y = -103 + (y + 103) * (f - 0.72) / 0.28
        }
        if (f >= 1) e.dive = 0
      }
      e.x = clamp(x, -200, WIDTH + 200)
      e.y = y
      if (e.dive && e.y > 650) for (const p of this.ships) {
        if (p.life && between(e.x - p.x, e.y - p.y, e.r + 18, e.r + 12)) this.hurtPilot(p)
      }
    }
    if (end) this.hurry += dt
    if (t >= this.diveTime && this.stage !== 0) {
      this.diveTime = t + Math.max(2.5, 5.3 - this.level * 0.7)
      const candidates = this.enemies.filter(e => !e.dive && e.y > 200 && e.type !== 'p')
      if (candidates.length) {
        candidates[Math.floor(this.random() * candidates.length)].warning = 0.64
        this.sound('warn', 0.4)
      }
    }
    if (t < this.attackTime || !this.enemies.length) return
    const beat = Math.max(0.61, 1.32 - 0.13 * this.level - this.index * 0.055)
    this.attackTime = t + beat * (end ? 1.23 : 1)
    const n = Math.min(this.enemies.length, end ? 1 : 2 + (this.stage > 0 ? 1 : 0) + Math.min(2, this.level))
    const pool = this.enemies.filter(e => e.y > 20 && e.y < 480 && !e.dive)
    for (let i = 0; i < n && pool.length; i++) {
      const e = pool.splice(Math.floor(this.random() * pool.length), 1)[0]
      const speed = Math.min(338, 213 + this.level * 27 + this.index * 5)
      if (e.type === 't' || (i === 0 && this.salvo % 2)) this.aim(e.x, e.y + 27, speed)
      else if (e.type === 'p') this.incomingShot(e.x, e.y + 27, 0, speed * 0.79, 'rock')
      else this.incomingShot(e.x, e.y + 27, e.type === 'c' ? (this.random() - 0.5) * 182 : 0, speed)
    }
    this.salvo++
  }

  updateRush() {
    if (this.elapsed >= this.rushTime || this.elapsed < this.incoming) return
    this.incoming = this.elapsed + Math.max(0.42, 0.83 - this.level * 0.105)
    const lane = .5 + .365 * sin(this.salvo * [.78, .65, .88][this.sector] + this.sector)
    const safe = 76 + 1048 * lane
    const rockSpeed = 295 + Math.min(155, this.level * 52)
    const drift = this.sector === 1 ? 41 * cos(this.salvo * .48) : 0
    for (let j = 0; j < 11; j++) {
      const x = 64 + j * 107 + 31 * (this.random() - 0.5)
      if (Math.abs(x - safe) < 143 || this.random() < 0.43) continue
      const kind = this.random() < [.24, .12, .62][this.sector] ? 'popup' : 'rock'
      this.incomingShot(x, -60 - this.random() * 48, drift, rockSpeed, kind)
    }
    if (this.salvo % 2 === 0) {
      for (let i = -1; i <= 1; i++) {
        this.drop(safe + i * 53, -32 - (i + 1) * 40, 'donut', drift * 1.42)
        this.drops.at(-1).vy = rockSpeed * this.slow
      }
    }
    if (this.salvo === 5 || this.salvo === 11) {
      this.drop(safe, -68, 'health')
      this.drops.at(-1).vy = rockSpeed * this.slow
    }
    this.salvo++
  }

  updateBoss(dt) {
    const b = this.boss, t = this.elapsed, act = this.sector
    if (b.hp <= 0) return
    b.flash = Math.max(0, b.flash - dt)
    b.x = 600 + 327 * sin(t * (0.65 + 0.09 * act)) + (b.angry ? 46 * sin(t * 2.2) : 0)
    b.y = 191 + (act === 2 ? 56 : 0) + 46 * sin(t * 1.86) + (b.angry ? 21 : 0)
    const speed = Math.min(390, 235 + this.level * 19 + (b.angry ? 31 : 0))
    if (t >= this.bossSupply) {
      this.bossSupply = t + 4.6
      this.drop(b.x, b.y + 57, 'donut', sin(t) * 72)
    }
    if (t >= this.attackTime) {
      this.attackTime = t + Math.max(0.62, 1.27 - 0.096 * this.level - (b.angry ? 0.2 : 0))
      if (this.salvo % 3 === 0) {
        this.aim(b.x, b.y + 52, speed, 0.34 - 0.025 * act, b.angry || act === 2 ? 5 : 3)
      } else if (act === 0) {
        // Copy everyone on the thread.
        for (let i = -2; i <= 2; i++) this.incomingShot(b.x + i * 42, b.y + 66, i * 65, speed * 0.88)
      } else if (act === 1) {
        for (const side of [-1, 1]) this.aim(b.x + side * 115, b.y + 58, speed, 0.38, b.angry ? 3 : 2)
        this.incomingShot(b.x, b.y + 64, 0, speed * 0.86, 'rock')
      } else {
        const n = b.angry ? 11 : 9
        for (let i = 0; i < n; i++) {
          const a = -1.31 + 2.62 * i / (n - 1) + 0.18 * sin(t)
          this.incomingShot(b.x, b.y + 64, sin(a) * speed * 1.14, cos(a) * speed)
        }
      }
      this.salvo++
    }
    if (t >= this.bossBeam) {
      this.bossBeam = t + (b.angry ? 4 : 5.5) - 0.35 * act
      this.sound('warn', 0.68)
      const center = this.randomPilot().x
      if (act === 0) {
        for (let j = -2; j <= 2; j++) {
          const x = 600 + j * 258 + 76 * cos(t)
          this.incomingShot(x, -74 - 54 * Math.abs(j), 0, speed * 1.16, 'popup')
        }
      } else {
        const zone = (x, w, wait) => this.zones.push({ x, w, wait, ttl: wait + 0.54, age: 0 })
        zone(clamp(center, 75, WIDTH - 75), act === 1 ? 150 : 127, 1.4)
        if (act === 2) {
          const side = center < 600 ? 1 : -1
          zone(center + side * 270, 120, 1.52)
          if (b.angry) zone(center + side * 500, 94, 1.65)
        }
      }
    }
  }

  updateContacts(dt) {
    this.good = this.good.filter(s => {
      s.x += s.vx * dt
      s.y += s.vy * dt
      if (s.y < -15 || s.x < -18 || s.x > WIDTH + 18) return false
      if (this.boss && between(s.x - this.boss.x, s.y - this.boss.y, 164, 100)) {
        this.damage(this.boss, s.dmg)
        this.effect('spark', s.x, s.y, { id: s.id })
        return false
      }
      for (const e of this.enemies) {
        if (e === s.last || e.hp <= 0 || e.y < 0 || !between(s.x - e.x, s.y - e.y, e.r + 5, e.r + 4)) continue
        this.damage(e, s.dmg)
        this.effect('spark', s.x, s.y, { id: s.id })
        if (s.last || !this.perks.has('echo')) return false
        s.last = e
      }
      return true
    })
    this.enemies = this.enemies.filter(e => e.hp > 0)
    if (this.boss?.hp === 0) return
    this.bad = this.bad.filter(b => {
      b.age += dt
      b.x += b.vx * dt * this.slow
      b.y += b.vy * dt * this.slow
      if (this.policy === 1 && !b.bounced && b.kind === 'dot' && (b.x < b.r || b.x > WIDTH - b.r)) {
        b.x = clamp(b.x, b.r, WIDTH - b.r)
        b.vx = -b.vx
        b.bounced = true
      }
      if (b.y > HEIGHT + 65 || b.x < -70 || b.x > WIDTH + 70) return false
      if (b.y < 645) return true
      for (const p of this.ships) {
        if (p.life && between(b.x - p.x, b.y - p.y, b.r + 18, b.r + 14)) {
          this.hurtPilot(p)
          return false
        }
      }
      return true
    })
    this.zones = this.zones.filter(z => {
      z.age += dt
      if (z.age > z.wait) {
        for (const p of this.ships) if (Math.abs(p.x - z.x) < z.w / 2 + 11) this.hurtPilot(p)
      }
      return z.age < z.ttl
    })
  }

  clear() {
    const flawless = this.losses === 0
    if (flawless) this.perfect++
    this.bonus = flawless ? 1000 + this.stage * 100 : 350
    this.score += this.bonus
    this.good = []
    this.bad = []
    this.zones = []
    this.sound('clear')
    this.enter('clear')
  }

  offerPerks() {
    const pool = Object.keys(PERKS).filter(key => !this.perks.has(key))
    if (!pool.length) return this.nextWave()
    this.options = []
    while (this.options.length < 3 && pool.length) this.options.push(pool.splice(Math.floor(this.random() * pool.length), 1)[0])
    this.enter('upgrade')
  }

  choose(i) {
    if (this.phase !== 'upgrade' || !this.options[i]) return
    const key = this.options[i]
    this.perks.add(key)
    this.options = []
    if (key === 'life') for (const p of this.ships) { p.max++; p.life = p.max }
    this.sound('power')
    this.nextWave()
  }

  nextWave() {
    if (this.index === 4) {
      this.score += 3000 * (1 + this.lap)
      for (const p of this.ships) p.life = Math.min(p.max, p.life + 1)
      if (this.stage === 14) {
        this.ending = true
        this.enter('victory')
        return
      }
    }
    this.stage++
    if (this.index === 0 && this.lap === 0) this.enter('story')
    else this.startWave()
  }

  tick(dt) {
    if (!this.playing) return
    this.time += dt
    this.elapsed += dt
    this.hurt = Math.max(0, this.hurt - dt)
    this.pulse = Math.max(0, this.pulse - dt)
    if (this.phase === 'wreck') {
      if (this.elapsed > 1.05) this.enter('over')
      return
    }
    for (const p of this.ships) this.updatePilot(p, dt)
    if (this.phase === 'entry') {
      if (this.boss) {
        const q = clamp(this.elapsed / 1.6, 0, 1)
        const rest = this.sector === 2 ? 247 : 191
        this.boss.y = rest - (1 - q) ** 3 * (rest + 200) + 57 * sin(q * Math.PI)
      }
      if (this.elapsed > (this.boss ? 2.75 : 1.52)) {
        this.formation()
        this.enter('combat')
      }
      return
    }
    this.updateDrops(dt)
    if (this.phase === 'clear') {
      // Let the player sweep up any remaining treats before the next formation.
      if (this.elapsed > 1.82 && (this.drops.length === 0 || this.elapsed > 3.7)) {
        if (this.index === 2 || (this.index === 4 && this.stage < 14)) this.offerPerks()
        else this.nextWave()
      }
      return
    }
    this.grow(dt * 1.08)
    this.chainTime = Math.max(0, this.chainTime - dt)
    if (this.chainTime <= 0) this.streak = 0
    if (this.boss) this.updateBoss(dt)
    else if (this.index === 2) this.updateRush()
    else this.updateSwarm(dt)
    if (this.phase === 'wreck') return
    if (this.policy === 0 && this.elapsed >= this.adTime && (this.index !== 2 || this.elapsed < this.rushTime)) {
      this.adTime += 3.7
      const x = 120 + 420 * this.random()
      this.incomingShot(x, -52, 48, 302, 'popup')
      this.incomingShot(WIDTH - x, -52, -48, 302, 'popup')
    }
    this.updateContacts(dt)
    if (this.phase === 'wreck') return
    const finished = this.boss ? this.boss.hp <= 0 : this.index === 2
      ? this.elapsed > this.rushTime && this.bad.length === 0
      : this.enemies.length === 0
    if (finished) this.clear()
  }
}
