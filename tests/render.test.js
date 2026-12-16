import test from 'node:test'
import assert from 'node:assert/strict'
import { Script } from 'node:vm'
import { bundle } from '../tools/build.mjs'
import { makeRenderer } from '../tools/render.mjs'
import { Run, STEP } from '../src/game.js'

test('offline page embeds all graphics, typefaces, licenses and script', async () => {
  const {html, licenses} = await bundle()
  assert.equal(html.match(/data:image\/webp;base64/g)?.length, 5)
  assert.equal(html.match(/data:font\/woff2;base64/g)?.length, 3)
  assert.ok(licenses.includes('SIL OPEN FONT LICENSE'))
  assert.ok(html.includes('data:image/svg+xml;base64'))
  assert.doesNotMatch(html,/<script[^>]+src=|<link[^>]+href=["']http|__BUNDLE__|__ICON__|__LICENSES__/i)
  const js = html.match(/<script>([\s\S]+?)<\/script>/)?.[1]
  assert.ok(js)
  assert.doesNotThrow(()=>new Script(js))
})

test('portrait, square, landscape and ultrawide layouts keep every button on screen', async () => {
  const renderer = await makeRenderer(390,844)
  const app = {screen:'title', reduced:false, best:123456, scores:[], muted:false, fullscreenAvailable:true}
  function check(name) {
    const actions = renderer.draw(app, 1)
    const shape = renderer.canvas.width + '×' + renderer.canvas.height + ' ' + name
    assert.ok(actions.length>0, shape)
    const ids = new Set()
    for(const a of actions){
      assert.ok(!ids.has(a.id),shape+' duplicate '+a.id)
      ids.add(a.id)
      assert.ok(a.x - a.w/2 >= 0 && a.x + a.w/2 <= renderer.w,shape+' horizontal '+a.id)
      assert.ok(a.y - a.h/2 >= 0 && a.y + a.h/2 <= renderer.h,shape+' vertical '+a.id)
    }
  }
  for(const [w,h] of [[320,568],[390,844],[768,768],[640,560],[960,540],[844,390],[1152,420]]){
    renderer.canvas.width=w
    renderer.canvas.height=h
    app.run = null
    for(const screen of ['title','settings','scores','help']){
      app.screen=screen
      check(screen)
    }
    app.run=new Run({pilots:2})
    app.screen='game'
    for(const stage of [0,5,10]) {app.run.stage=stage;check('story'+stage)}
    for(const phase of ['victory','over','upgrade']){
      app.run.phase = phase
      app.run.options=['speed','split','life']
      check(phase)
    }
    for(const stage of [0,4,7,9,13,14]){
      app.run.stage=stage
      app.run.startWave()
      for(let i=0;i<390;i++)app.run.tick(STEP)
      check('stage'+stage)
      assert.ok(Math.abs(renderer.field.cursor(renderer.field.X(604))-604)<.01)
    }
    for(const screen of ['pause','confirm']){
      app.screen=screen
      check(screen)
    }
  }
})
