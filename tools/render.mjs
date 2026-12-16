import { createCanvas, GlobalFonts, Path2D, loadImage } from '@napi-rs/canvas'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { Renderer } from '../src/render.js'
import { Run, STEP } from '../src/game.js'

export async function makeRenderer(width, height) {
  globalThis.Path2D = Path2D
  for (const [file, weight, name] of [['bungee',400,'Bungee'],['space-mono',700,'Space Mono'],['nunito-sans',800,'Nunito Sans']]) {
    const local = new URL('../node_modules/@fontsource/' + file + '/files/' + file + '-latin-' + weight + '-normal.woff2', import.meta.url)
    GlobalFonts.registerFromPath(fileURLToPath(local), name)
  }
  const images = {}
  for (const key of ['nebula','express','cloud','billing','sunday']) {
    images[key] = await loadImage(fileURLToPath(new URL('../assets/' + key + '.webp', import.meta.url)))
  }
  return new Renderer(createCanvas(width, height), createCanvas, images)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  mkdirSync('.preview',{recursive:true})
  const width = Number(process.argv[2]) || 1366
  const height = Number(process.argv[3]) || 768
  const renderer = await makeRenderer(width, height)
  const app = { screen:'title', focus: null, best: 0, reduced:false, muted:false }
  const snap = (name, time = .95) => {
    renderer.draw(app,time)
    writeFileSync('.preview/'+name+'-'+width+'.png',renderer.canvas.toBuffer('image/png'))
  }
  snap('title')
  app.screen = 'game'
  for (const [stage, t, pilots, tier] of [[0, 4.1, 1, 1], [1, 5.3, 1, 2], [2, 5.9, 1, 3], [4, 9.4, 1, 4], [8, 3.28, 2, 4], [9, 8.67, 1, 4], [14, 8.05, 2, 5]]) {
    renderer.field.reset()
    const run = new Run({seed: 2, pilots, signal: (kind, data) => {
      if (!['phase', 'sound'].includes(kind)) renderer.field.effect(kind, data, run.time, false)
    }})
    app.run = run
    run.stage = stage
    run.tier = tier
    run.treats = [0, 0, 5, 17, 36, 68, 110][tier]
    run.startWave()
    for (let i=0; i<t/STEP; i++) run.tick(STEP)
    snap('wave-'+(stage+1),t)
  }

  app.run = new Run({seed: 3, pilots: 1})
  for (const [phase, shot] of [['story', 'story'],['victory','victory'],['upgrade','upgrade'],['over','over']]) {
    app.run.phase = phase
    app.run.options = ['split','slow','life']
    snap(shot)
  }
  app.run.startWave()
  for (let i=0;i<330;i++) app.run.tick(STEP)
  for(const name of ['pause','settings','help','confirm']) {
    app.screen = name
    snap(name)
  }
  app.run = null
  app.screen = 'scores'
  app.scores = [{score:111165,wave:15,pilots:2},{score:33165,wave:5,pilots:1}]
  snap('scores')
}
