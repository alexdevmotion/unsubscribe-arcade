import { audio } from '../audio.js'
import { Cabinet, gameKeys } from './app.js'
import { Renderer } from './render.js'
import { STORY } from './content.js'
import nebula from '../assets/nebula.webp'
import express from '../assets/express.webp'
import cloud from '../assets/cloud.webp'
import billing from '../assets/billing.webp'
import sunday from '../assets/sunday.webp'
import title from '@fontsource/bungee/files/bungee-latin-400-normal.woff2'
import copy from '@fontsource/nunito-sans/files/nunito-sans-latin-800-normal.woff2'
import mono from '@fontsource/space-mono/files/space-mono-latin-700-normal.woff2'

const canvas = document.querySelector('canvas')
const loading = document.querySelector('#loading')
const controls = document.querySelector('#controls')
const status = document.querySelector('#status')

function make(w,h) {
  const panel = document.createElement('canvas')
  panel.width = w
  panel.height = h
  return panel
}

async function assets() {
  const images = {}
  const jobs = Object.entries({nebula,express,cloud,billing,sunday}).map(async ([name,src]) => {
    const image = new Image()
    image.src = src
    await image.decode()
    images[name] = image
  })
  for (const [family, url] of [['Bungee',title],['Nunito Sans',copy],['Space Mono',mono]]) {
    jobs.push(new FontFace(family, 'url(' + url + ')').load().then(font => document.fonts.add(font)))
  }
  await Promise.all(jobs)
  return images
}

function accessible(app) {
  const buttons = new Map()
  let previousStatus = ''
  return () => {
    const g = app.run
    const id = [app.screen, g?.phase, g?.wave, g?.ships.map(p => p.life).join('/'), app.muted].join('-')
    if (previousStatus === id) return
    previousStatus = id
    let reading = app.screen === 'title' ? 'Unsubscribe! The Battle for Sunday' : app.screen
    if (app.screen === 'game') {
      if (['story', 'victory'].includes(g.phase)) {
        const panel = STORY[g.phase === 'victory' ? 3 : g.sector]
        reading = [panel.heading,...panel.lines].join(' ')
      } else {
        reading = 'Wave ' + g.wave + '. ' + g.name + '. ' + g.score + ' points. '
          + g.ships.map(p => 'Player ' + (p.id+1) + ', ' + p.life + ' hearts.').join(' ')
      }
    }
    status.textContent = reading
    for (const [key, element] of buttons) {
      if (!app.actions.some(a => a.id === key)) { element.remove(); buttons.delete(key) }
    }
    for (const action of app.actions) {
      if (!buttons.has(action.id)) {
        const button = document.createElement('button')
        button.addEventListener('focus', () => app.highlight(action.id))
        button.addEventListener('click', () => { audio.unlock(); app.act(action.id) })
        controls.append(button)
        buttons.set(action.id,button)
      }
      buttons.get(action.id).textContent = action.label
    }
  }
}

function gamepads(app) {
  const last = new Map()
  return () => {
    let list
    try { list = Array.from(navigator.getGamepads?.() || []).filter(p => p && p.connected && p.mapping === 'standard') }
    catch { return }
    app.pads = []
    const connected = new Set(list.map(p => p.index))
    for (const idx of last.keys()) if (!connected.has(idx)) last.delete(idx)
    for (const [i, pad] of list.slice(0, 2).entries()) {
      const down = n => !!pad.buttons[n]?.pressed
      const x = down(14) ? -1 : down(15) ? 1 : pad.axes[0] ?? 0
      const y = down(12) ? -1 : down(13) ? 1 : pad.axes[1] ?? 0
      const pilot = app.run?.pilots === 2 ? (list.length === 1 ? 1 : i) : 0
      if (Math.abs(x) > .2) app.pads[pilot] = x
      const axis = Math.abs(y) > .55 ? Math.sign(y) : Math.abs(x) > .55 ? Math.sign(x) : 0
      const state = { axis, ok: down(0), back: down(1), pause: down(9) }
      const prev = last.get(pad.index) || {}
      if (state.axis || state.ok || state.pause || state.back) app.pad = true
      if (state.axis && !prev.axis) app.navigate(axis)
      if (state.ok && !prev.ok) { audio.unlock(); app.select() }
      else if (state.pause && !prev.pause) {
        audio.unlock()
        if (app.active || app.screen === 'pause') app.back()
        else app.select()
      } else if (state.back && !prev.back) app.back()
      last.set(pad.index, state)
    }
  }
}

async function main() {
  const renderer = new Renderer(canvas, make, await assets())
  let storage
  try { storage = window.localStorage } catch { /* Optional. */ }
  const fullscreen = document.fullscreenEnabled ? async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch { /* The embedding page can restrict full screen. */ }
  } : null
  const app = new Cabinet({renderer,audio,storage,fullscreen,preferReduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches})
  const mirror = accessible(app)
  const poll = gamepads(app)
  function resize() {
    const box = canvas.getBoundingClientRect()
    if (!box.width || !box.height) return
    const scale = Math.min(window.devicePixelRatio || 1, 2.5, Math.sqrt(3900000 / (box.width * box.height)))
    canvas.width = Math.max(1, Math.round(box.width * scale))
    canvas.height = Math.max(1, Math.round(box.height * scale))
    app.draw()
  }
  resize()
  loading.remove()
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  window.addEventListener('resize',resize)
  document.addEventListener('fullscreenchange', () => { app.fullscreen = !!document.fullscreenElement })
  function point(event) {
    const box = canvas.getBoundingClientRect()
    return [event.pointerType === 'mouse' ? 'mouse' : event.pointerId, (event.clientX - box.left) * renderer.w / box.width, (event.clientY - box.top) * renderer.h / box.height]
  }
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0) return
    event.preventDefault()
    if (app.hidden) app.restore()
    app.pad = false
    audio.unlock()
    canvas.setPointerCapture(event.pointerId)
    app.pointerStart(...point(event))
  })
  canvas.addEventListener('pointermove', event => {
    const [id,x,y] = point(event)
    app.pointerMove(id,x,y)
    canvas.style.cursor = app.hit(x,y) ? 'pointer' : app.active ? 'crosshair' : 'default'
  })
  canvas.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && !event.buttons) {
      app.highlight(null)
      app.steering.delete('mouse')
    }
  })
  canvas.addEventListener('pointerup', event => app.pointerEnd(...point(event)))
  canvas.addEventListener('pointercancel', event => app.pointerEnd(...point(event),true))
  canvas.addEventListener('contextmenu', event => event.preventDefault())

  window.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || !gameKeys.has(event.code)) return
    event.preventDefault()
    if (event.repeat) return
    if (app.hidden) app.restore()
    app.pad = false
    audio.unlock()
    app.press(event.code)
  })
  window.addEventListener('keyup', event => app.held.delete(event.code))
  window.addEventListener('blur', () => app.blur())
  window.addEventListener('focus', () => app.restore())
  window.addEventListener('gamepaddisconnected', () => { app.pad = false; if (app.active) app.act('pause') })
  document.addEventListener('visibilitychange', () => document.hidden ? app.blur() : app.restore())
  window.addEventListener('pagehide', () => { app.blur(); app.bank() })

  let last = performance.now()
  function frame(now) {
    const dt = (now - last) / 1000
    last = now
    if (!app.hidden) poll()
    app.step(dt)
    app.draw()
    mirror()
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
main().catch(error => {
  loading.textContent = 'The arcade could not open. Try reloading this file in a current browser.'
  console.error(error)
})
