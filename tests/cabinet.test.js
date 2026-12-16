import test from 'node:test'
import assert from 'node:assert/strict'
import { Cabinet } from '../src/app.js'
import { gamepads } from '../src/controllers.js'

function app(storage) {
  const renderer = {field:{top:80,height:690,cursor:x => x, reset(){}, effect(){}}}
  const audio = { unlock(){}, music(){}, mute(){}, pause(){}, sfx(){} }
  return new Cabinet({renderer,audio,storage})
}
const push = (a,code) => { a.press(code); a.held.delete(code) }
const frames = (a,n) => {for (let i=0;i<n;i++) a.step(1/60)}

test('all three bosses start the intense track and the next formation restores the theme', () => {
  const a = app()
  const sounds = []
  a.audio.music = track => sounds.push(track)
  a.audio.sfx = effect => sounds.push(effect)
  a.start(1)
  for (const stage of [4,9,14]) {
    a.run.stage = stage
    a.run.startWave()
    assert.deepEqual(sounds.slice(-2), ['intense','boss'])
    a.run.stage = (stage + 1) % 15
    a.run.startWave()
    assert.equal(sounds.at(-1), 'game')
  }
})

test('keyboard navigation, automatic pause and recovery after focus returns', () => {
  const a = app()
  a.actions = [{id:'solo'},{id:'duo'},{id:'help'}]
  push(a,'ArrowDown')
  push(a,'ArrowDown')
  push(a,'Enter')
  assert.equal(a.run.pilots,2)
  assert.equal(a.run.phase,'story')
  a.actions = [{id:'advance'}]
  push(a,'Space')
  a.press('KeyA')
  a.press('ArrowRight')
  frames(a,10)
  assert.ok(a.run.ships[0].x < 390 && a.run.ships[1].x > 820)
  a.blur()
  const t = a.run.time
  assert.equal(a.screen,'pause')
  a.restore()
  frames(a,15)
  assert.equal(a.run.time,t)
  push(a,'KeyP')
  frames(a,10)
  assert.ok(a.run.time>t)
  assert.equal(a.held.size,0)
  push(a,'Escape')
  a.act('leave')
  assert.equal(a.screen,'confirm')
  a.act('back')
  assert.equal(a.screen,'game')
})

test('dragging controls the closest available pilot, with two fingers or mouse', () => {
  const a = app()
  a.start(2,true)
  a.pointerStart(5,350,630)
  a.pointerStart(9,780,635)
  a.pointerMove(5,1000,501)
  a.pointerMove(9,190,503)
  frames(a,50)
  assert.ok(a.run.ships[0].x>930 && a.run.ships[1].x<210)
  a.pointerEnd(5,950,630)
  a.pointerEnd(9,195,655,true)
  assert.equal(a.steering.size,0)
  a.start(1,true)
  a.pointerMove('mouse',970,450)
  frames(a,40)
  assert.ok(a.run.ships[0].x>925)
  a.press('ArrowLeft')
  frames(a,30)
  assert.ok(a.run.ships[0].x<710)
})

test('pointer controls use release-inside and support cancel', () => {
  const a = app()
  a.actions = [{id:'solo',x:200,y:300,w:120,h:48}]
  a.pointerStart(10,200,300)
  a.pointerEnd(10,200,400)
  assert.equal(a.screen,'title')
  a.pointerStart(10,200,300)
  a.pointerEnd(10,200,300,true)
  assert.equal(a.screen,'title')
  a.pointerStart(10,200,300)
  a.pointerEnd(10,200,300)
  assert.equal(a.screen,'game')
})

test('one controller complements keyboard co-op and two pads take separate pilots', () => {
  const a = app()
  const pad = (index,x) => ({
    connected:true, mapping:'standard', index, axes:[x,0], buttons:Array.from({length:16},()=>({pressed:false})),
  })
  let list = [pad(0,.84)]
  const poll = gamepads(a,()=>list)
  a.start(2,true)
  poll()
  assert.equal(a.pads[1],.84)
  assert.equal(a.pads[0],undefined)
  list = [pad(0,-1),null,pad(1,1)]
  poll()
  assert.deepEqual(a.pads,[-1,1])
  list[0].buttons[9].pressed = true
  poll()
  assert.equal(a.screen,'pause')
  poll()
  assert.equal(a.screen,'pause','A held Start does not immediately resume')
  list[0].buttons[9].pressed = false
  poll()
  list[0].buttons[9].pressed = true
  poll()
  assert.equal(a.screen,'game')
})

test('settings and high scores persist with a single entry per run', () => {
  let data
  const storage = {getItem:()=>data,setItem:(_,v)=>{data=v}}
  const a = app(storage)
  a.act('audio')
  a.act('reduced')
  for(let i=1;i<=7;i++){
    a.start(1,true)
    a.run.score = i*100
    a.bank()
    a.run.score++
    a.bank()
  }
  const b = app(storage)
  assert.equal(b.best,701)
  assert.deepEqual(b.scores.map(e=>e.score),[701,601,501,401,301])
  assert.equal(b.muted,true)
  assert.equal(b.reduced,true)
  assert.doesNotThrow(()=>app({getItem(){throw Error('disabled')}}).act('audio'))
  assert.equal(app({getItem(){return 'broken'}}).best,0)
})

test('fixed simulation ticks yield the same movement at 30 and 120 fps', () => {
  const a = app(), b = app()
  a.start(1,true)
  b.start(1,true)
  a.press('KeyD')
  b.press('KeyD')
  for(let i=0;i<20;i++) a.step(1/30)
  for(let i=0;i<80;i++) b.step(1/120)
  assert.equal(a.run.ships[0].x,b.run.ships[0].x)
})
