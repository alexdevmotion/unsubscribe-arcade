import test from 'node:test'
import assert from 'node:assert/strict'
import { Run, SHIP_Y, STEP, WIDTH } from '../src/game.js'
import { TREATS } from '../src/content.js'

function tick(run, seconds) {
  for (let frame = 0; frame < Math.round(seconds / STEP); frame++) run.tick(STEP)
}

function start({ stage = 0, ...options } = {}) {
  const g = new Run(options)
  g.stage = stage
  g.advance()
  tick(g, stage % 5 === 4 ? 2.8 : 1.55)
  assert.equal(g.phase, 'combat')
  return g
}

// Exercise the whole campaign by steering and pressing the special. The pilot
// reacts eight times per second. It never writes to the game or changes odds.
function steer(g, p) {
  if (!p.life) return
  let best = Infinity, target = 600
  for (let x = 45; x < WIDTH - 44; x += 16) {
    let cost = .25 * Math.abs(p.x - x) + .06 * Math.abs(x - 600)
    if (g.pilots === 2) cost += .1 * Math.abs(x - (p.id === 0 ? 300 : 900))
    if (p.invincible < .4) {
      for (const b of g.bad) {
        const eta = (SHIP_Y - b.y) / b.vy / g.slow
        if (eta > .82 || eta < -.08) continue
        if (Math.abs(b.x + b.vx * g.slow * eta - x) < b.r + 34) cost += 800 * (1 - eta)
      }
      for (const z of g.zones) if (z.age >= z.wait - .55 && Math.abs(z.x - x) < z.w / 2 + 40) cost += 500
      for (const e of g.enemies) if (e.dive && e.y > 425 && Math.abs(e.x - x) < 72) cost += 400
    }
    for (const d of g.drops) {
      const dy = SHIP_Y - d.y
      if (dy < 350 && dy > -20 && Math.abs(d.x - x) < 78) cost -= (dy < 180 ? 140 : 80) * (d.type === 'health' && p.life < p.max ? 2 : 1)
    }
    if (g.enemies.length) {
      const drift = 50 * Math.cos(g.elapsed * 1.22)
      let dist = Infinity
      for (const e of g.enemies) dist = Math.min(dist, Math.abs(x - e.x - drift) - e.y * .08)
      cost += dist * .6
    }
    if (g.boss) cost += .58 * Math.max(0, Math.abs(g.boss.x - x + 75 * Math.cos(g.elapsed * .71)) - 35)
    if (cost < best) { best = cost; target = x }
  }
  g.move(p, Math.abs(target - p.x) < 30 ? 0 : Math.sign(target - p.x))
  if (g.bad.length >= 8 || g.boss || g.enemies.length > 12 && g.elapsed > 1.5) g.silence()
}

for (const pilots of [1, 2]) {
  test('full playable ' + pilots + '-pilot campaign, credits and overtime', () => {
    const run = new Run({seed: 1, pilots})
    const visited = new Set(), bosses = new Set()
    const preference = ['shield','buddy','life','slow','speed','split','pull','charge','echo']
    for (let i = 0; i < 50000 && !['victory','over'].includes(run.phase); i++) {
      if (run.phase === 'story') run.advance()
      if (run.phase === 'upgrade') {
        const next = preference.find(key => run.options.includes(key))
        assert.ok(next, 'Every offered perk must be usable')
        run.choose(run.options.indexOf(next))
      }
      visited.add(run.wave)
      if (run.boss) bosses.add(run.boss.type)
      if (i % 15 === 0) {
        for (const p of run.ships) steer(run, p)
        assert.ok(run.charge >= 0 && run.charge <= 100)
        assert.ok([...run.good, ...run.bad, ...run.drops, ...run.enemies, ...run.ships].every(e => Number.isFinite(e.x + e.y)))
      }
      run.tick(STEP)
    }
    assert.equal(run.phase, 'victory')
    assert.equal(visited.size, 15)
    assert.deepEqual([...bosses], ['mail','eye','credit'])
    assert.equal(run.perks.size, 5)
    assert.ok(run.tier >= 5)
    assert.ok(run.score > 50000)
    const points = run.score
    run.advance()
    assert.equal(run.wave, 16)
    assert.equal(run.phase, 'entry')
    assert.equal(run.policy, 0)
    assert.ok(run.ships.every(p => p.life === p.max))
    assert.equal(run.score, points)
    tick(run, 5)
    assert.ok(run.bad.some(b => b.kind === 'popup'))
  })
}

test('holding still eventually loses, then simulation stops', () => {
  const run = start()
  tick(run, 70)
  assert.equal(run.phase, 'over')
  assert.equal(run.ships[0].life, 0)
  const before = run.time
  tick(run, 2)
  assert.equal(run.time, before)
})

test('co-op damage, temporary protection, revivals and separate inputs', () => {
  const run = start({pilots:2}), [a,b] = run.ships
  run.move(a, -1)
  run.move(b, 1)
  tick(run, .3)
  assert.ok(a.x < 330 && b.x > 870)
  run.collect(a, {type:'shield',x:a.x,y:a.y})
  run.hurtPilot(a)
  assert.equal(a.life, 3)
  assert.equal(a.shield, false)
  run.hurtPilot(a)
  assert.equal(a.life, 3, 'A cluster cannot remove multiple hearts in one hit')
  a.invincible = 0
  a.life = 1
  run.hurtPilot(a)
  assert.equal(a.life, 0)
  assert.equal(run.phase, 'combat')
  run.collect(b, {type:'health',x:b.x,y:b.y})
  assert.equal(a.life, 1)
  assert.ok(a.invincible > 0)
  a.life = 0
  run.nextWave()
  assert.equal(a.life, 1)
})

test('collecting treats evolves one volley from one to nine shots', () => {
  const run = start(), p = run.ships[0]
  for (const [i,n] of [1,2,3,5,7,9].entries()) {
    while (run.treats < TREATS[i]) run.collect(p, { type:'donut', x:p.x, y:p.y })
    run.good = []
    p.delay = 0
    run.updatePilot(p, STEP)
    assert.equal(run.tier, i+1)
    assert.equal(run.good.length, n)
  }
  run.perks.add('split')
  run.perks.add('buddy')
  run.good = []
  p.delay = 0
  run.updatePilot(p, STEP)
  assert.equal(run.good.length, 12)
})

test('a charged pulse clears incoming hazards and only spends one charge', () => {
  const run = start({stage:9})
  const hp = run.boss.hp
  run.incomingShot(400, 440)
  run.zones.push({x:500,w:120,wait:2,ttl:3,age:1})
  assert.equal(run.silence(), false)
  run.grow(100)
  assert.equal(run.silence(), true)
  assert.equal(run.bad.length + run.zones.length, 0)
  assert.ok(run.boss.hp < hp)
  assert.equal(run.silence(), false)
})

test('dodge sections disable auto-fire and put recovery items in the safe lane', () => {
  for (const stage of [2,7,12]) {
    const run = start({stage})
    tick(run, 1.5)
    assert.equal(run.ships[0].shots, 0)
    assert.ok(run.drops.length && run.bad.length)
    assert.equal(run.enemies.length, 0)
    assert.ok(run.drops.every(d => d.type === 'donut' || d.type === 'health'))
  }
})

test('overtime has rotating policies and never offers a duplicate perk', () => {
  const run = start()
  run.lap = 2
  run.incomingShot(10, 100, -90, 200)
  run.tick(STEP)
  const alert = run.bad.find(b => b.bounced)
  assert.equal(alert.vx, 90)
  run.lap = 3
  const score = run.score
  run.collect(run.ships[0], { type:'donut', x:0, y:0 })
  assert.equal(run.score - score, 450)
  assert.ok(run.slow > 1)
  for (let n = 0; n < 9; n++) {
    run.offerPerks()
    assert.ok(run.options.every(k => !run.perks.has(k)))
    assert.equal(new Set(run.options).size, run.options.length)
    run.choose(0)
  }
  run.offerPerks()
  assert.notEqual(run.phase,'upgrade')
})
