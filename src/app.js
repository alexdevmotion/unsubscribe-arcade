import { Run, STEP, clamp } from './game.js'

const STORAGE = 'unsubscribe.arcade.v1'
const accepts = ['Enter', 'NumpadEnter', 'Space']
const directions = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS']
export const gameKeys = new Set([...directions, ...accepts, 'Escape', 'KeyP', 'KeyM', 'Digit1', 'Digit2', 'Digit3', 'ShiftLeft', 'ShiftRight'])

function load(storage) {
  try {
    const data = JSON.parse(storage.getItem(STORAGE))
    if (data && typeof data === 'object') return data
  } catch { /* Private windows may disable persistent storage. */ }
  return {}
}
function validEntry(e) {
  return e && Number.isSafeInteger(e.score) && e.score >= 0 && Number.isSafeInteger(e.wave)
    && e.wave > 0 && (e.pilots === 1 || e.pilots === 2)
}

export class Cabinet {
  constructor({ renderer, audio, storage, preferReduced = false, fullscreen, onChange = () => {} }) {
    this.renderer = renderer
    this.audio = audio
    this.storage = storage
    this.onChange = onChange
    this.toggleFull = fullscreen
    const saved = load(storage)
    this.muted = saved.muted === true
    this.reduced = typeof saved.reduced === 'boolean' ? saved.reduced : preferReduced
    this.scores = Array.isArray(saved.scores) ? saved.scores.filter(validEntry).sort((a,b) => b.score - a.score).slice(0, 5) : []
    this.screen = 'title'
    this.focus = null
    this.actions = []
    this.run = null
    this.held = new Set()
    this.steering = new Map()
    this.clicked = new Map()
    this.pads = []
    this.pad = false
    this.fullscreenAvailable = Boolean(fullscreen)
    this.fullscreen = false
    this.time = 0
    this.acc = 0
    this.hidden = false
    audio.mute(this.muted)
    audio.music('menu')
  }

  get best() { return this.scores[0]?.score || 0 }
  get active() { return this.screen === 'game' && this.run?.playing && this.run.phase !== 'wreck' }

  save() {
    try {
      this.storage.setItem(STORAGE, JSON.stringify({ muted: this.muted, reduced: this.reduced, scores: this.scores }))
    } catch { /* Play and scores still work in memory. */ }
  }

  bank() {
    const g = this.run
    if (!g || !g.score) return
    this.newBest = g.score > this.previousBest
    this.scores = this.scores.filter(row => row.id !== this.runID)
    this.scores.push({ id: this.runID, wave: g.wave, score: g.score, pilots: g.pilots })
    this.scores.sort((a,b) => b.score - a.score)
    this.scores.length = Math.min(5, this.scores.length)
    this.save()
  }

  release() {
    this.held.clear()
    this.steering.clear()
    this.clicked.clear()
    this.pads = []
    if (this.run) for (const p of this.run.ships) this.run.move(p, 0)
  }

  open(screen) {
    this.release()
    this.focus = null
    this.actions = []
    this.screen = screen
    if (screen === 'title') {
      this.run = null
      this.renderer.field.reset()
      this.audio.music('menu')
    }
    this.audio.pause(this.hidden || (!!this.run && screen !== 'game'))
    this.onChange()
  }

  start(pilots, skip = false) {
    this.renderer.field.reset()
    this.previousBest = this.best
    this.newBest = false
    const seed = Math.floor(Math.random() * 0x100000000)
    this.runID = Date.now().toString(36) + '-' + seed.toString(36)
    this.run = new Run({ pilots, seed, signal: (kind, data) => this.receive(kind, data) })
    this.open('game')
    if (skip) this.run.advance()
  }

  receive(kind, data) {
    if (kind === 'sound') { this.audio.sfx(data.name, data.volume); return }
    const g = this.run
    if (kind === 'phase') {
      this.focus = null
      this.actions = []
      if (!g.playing) this.release()
      if (data === 'entry') {
        this.audio.music(g.boss ? 'intense' : 'game')
        this.renderer.field.reset()
      }
      if (data === 'story') this.audio.music('menu')
      if (data === 'victory' || data === 'over') {
        this.bank()
        this.audio.music(data === 'victory' ? 'win' : 'lose')
      }
      this.onChange()
    } else this.renderer.field.effect(kind, data, g.time, this.reduced)
  }

  act(id) {
    if (!id) return
    switch (id) {
      case 'solo': case 'duo':
        this.audio.sfx('accept')
        this.start(id === 'duo' ? 2 : 1)
        return
      case 'advance': case 'again':
        this.audio.sfx('start')
        this.run.advance()
        return
      case 'retry':
        this.audio.sfx('start')
        this.start(this.run.pilots, true)
        return
      case 'pulse':
        if (!this.run.silence() && this.run.phase === 'combat') {
          this.renderer.field.effect('notice', 'Charging · ' + Math.floor(this.run.charge) + '%', this.run.time, this.reduced)
        }
        return
      case 'pause':
        if (this.active) this.open('pause')
        return
      case 'resume':
        this.open('game')
        this.audio.sfx('accept')
        return
      case 'leave':
        this.open('confirm')
        return
      case 'bank':
        this.bank()
        this.open('title')
        this.audio.sfx('back')
        return
      case 'settings': case 'scores': case 'help':
        this.audio.sfx('accept')
        this.open(id)
        return
      case 'back':
        if (this.screen === 'confirm') this.open('game')
        else this.open(this.run ? 'pause' : 'title')
        this.audio.sfx('back')
        return
      case 'audio':
        this.muted = !this.muted
        this.audio.mute(this.muted)
        this.audio.sfx('accept')
        this.save()
        return
      case 'reduced':
        this.reduced = !this.reduced
        this.audio.sfx('accept')
        this.save()
        return
      case 'fullscreen':
        this.toggleFull?.()
        return
      default:
        if (id.startsWith('perk')) this.run.choose(Number(id.slice(4)))
    }
  }

  back() {
    if (this.active) this.act('pause')
    else if (this.screen === 'pause') this.act('resume')
    else if (this.screen === 'confirm') this.open('pause')
    else if (this.screen === 'game') {
      if (['victory','over'].includes(this.run.phase) || (this.run.phase === 'story' && this.run.stage === 0)) this.act('bank')
      else if (this.run.phase !== 'wreck') this.open('pause')
    } else if (this.screen !== 'title') this.act('back')
  }

  highlight(id) {
    if (this.focus === id) return
    if (id && !this.active) this.audio.sfx('hover', .65)
    this.focus = id
  }
  navigate(delta) {
    const all = this.actions
    if (!all.length || this.active) return
    const i = all.findIndex(b => b.id === this.focus)
    const next = i < 0 ? (delta > 0 ? 0 : all.length - 1) : (i + delta + all.length) % all.length
    this.highlight(all[next].id)
  }
  select() {
    if (this.active) this.act('pulse')
    else if (this.run?.phase !== 'wreck') this.act(this.focus ?? this.actions[0]?.id)
  }
  press(key) {
    if (this.held.has(key)) return
    this.held.add(key)
    if (key === 'KeyM') { this.act('audio'); return }
    if (key === 'Escape' || key === 'KeyP') { this.back(); return }
    if (accepts.includes(key)) { this.select(); return }
    if (this.active) {
      if (directions.includes(key)) this.steering.delete('mouse')
      return
    }
    if (key.startsWith('Digit')) {
      const n = Number(key.slice(5)) - 1
      if (this.screen === 'title' && n < 2) this.act(n ? 'duo' : 'solo')
      if (this.screen === 'game' && this.run.phase === 'upgrade') this.act('perk' + n)
      return
    }
    if (directions.includes(key)) this.navigate(['ArrowLeft','ArrowUp','KeyA','KeyW'].includes(key) ? -1 : 1)
  }

  hit(x, y) {
    return this.actions.find(b => Math.abs(x - b.x) <= b.w / 2 && Math.abs(y - b.y) <= b.h / 2)
  }
  pointerStart(id, x, y) {
    const hit = this.hit(x, y)
    if (hit) {
      if (hit.id === 'pulse') this.act('pulse')
      else {
        this.clicked.set(id, hit.id)
        this.highlight(hit.id)
      }
      return
    }
    if (!this.active) return
    const target = this.renderer.field.cursor(x)
    const taken = new Set([...this.steering.values()].map(s => s.id))
    const choices = this.run.ships.filter(p => p.life && !taken.has(p.id))
    const p = choices.sort((a,b) => Math.abs(a.x - target) - Math.abs(b.x - target))[0]
    if (p) this.steering.set(id, { id: p.id, target })
  }
  pointerMove(id, x, y) {
    if (id === 'mouse') {
      const field = this.renderer.field
      if (this.active && (y <= field.top || y >= field.top + field.height)) this.steering.delete(id)
      if (this.clicked.has(id)) return
    }
    if (this.steering.has(id)) {
      this.steering.get(id).target = this.renderer.field.cursor(x)
      return
    }
    const hit = this.hit(x, y)
    if (id === 'mouse') {
      this.highlight(hit?.id || null)
      if (!hit && this.active && !this.clicked.has(id) && this.run.pilots === 1 && y > this.renderer.field.top && y < this.renderer.field.top + this.renderer.field.height) {
        this.steering.set(id, { id: 0, target: this.renderer.field.cursor(x) })
      }
    }
  }
  pointerEnd(id, x, y, canceled = false) {
    this.steering.delete(id)
    const button = this.clicked.get(id)
    this.clicked.delete(id)
    if (!canceled && button && this.hit(x, y)?.id === button) this.act(button)
  }

  blur() {
    this.hidden = true
    this.release()
    if (this.active) this.open('pause')
    this.audio.pause(true)
  }
  restore() {
    this.hidden = false
    this.audio.pause(!!this.run && this.screen !== 'game')
  }
  step(dt) {
    if (this.hidden) return
    const delta = clamp(dt, 0, .08)
    if (this.screen === 'game' || !this.run) this.time += delta
    if (this.screen !== 'game' || !this.run.playing) { this.acc = 0; return }
    const g = this.run
    const down = key => this.held.has(key) ? 1 : 0
    const letters = down('KeyD') - down('KeyA')
    const arrows = down('ArrowRight') - down('ArrowLeft')
    for (const p of g.ships) {
      let axis = g.pilots === 1 ? letters + arrows : p.id ? arrows : letters
      axis ||= this.pads[p.id] || 0
      if (this.held.has(p.id ? 'ShiftRight' : 'ShiftLeft')) axis *= .48
      let target = null
      for (const control of this.steering.values()) if (control.id === p.id) target = control.target
      g.move(p, axis, axis ? null : target)
    }
    this.acc += delta
    while (this.acc >= STEP && g.playing) {
      g.tick(STEP)
      this.acc -= STEP
    }
  }
  draw() { this.actions = this.renderer.draw(this, this.time) }
}
