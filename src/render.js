import { setInk } from './ink.js'
import { Art } from './art.js'
import { Menus } from './menu.js'
import { Field } from './playfield.js'
import { Sky } from './sky.js'

export class Renderer {
  constructor(canvas, make, images) {
    this.canvas = canvas
    this.c = setInk(canvas.getContext('2d', { alpha: false }))
    this.art = new Art(make)
    this.sky = new Sky(make, images.nebula)
    this.field = new Field(this.art)
    this.ui = new Menus(make, this.art, images)
  }
  draw(app, t) {
    const { c, canvas, ui } = this
    const ratio = canvas.width / canvas.height
    const scale = ratio < 1.12 ? Math.min(canvas.width / 572, canvas.height / 875)
      : Math.min(canvas.width / 1330, canvas.height / 805)
    this.w = canvas.width / scale
    this.h = canvas.height / scale
    c.setTransform(scale, 0, 0, scale, 0, 0)
    setInk(c)
    ui.begin(c, this.w, this.h, app, t)
    this.sky.draw(c, this.w, this.h, t, app.run?.sector ?? 0, app.screen === 'title', app.reduced, app.run?.playing)
    const board = app.run && (app.run.playing || app.screen === 'pause' || app.screen === 'confirm')
    if (board) this.field.draw(c, ui, app)
    if (app.screen === 'game') {
      if (!board) {
        if (app.run.phase === 'story' || app.run.phase === 'victory') ui.story()
        else if (app.run.phase === 'upgrade') ui.upgrade()
        else if (app.run.phase === 'over') ui.over()
      }
    } else {
      ui.actions = []
      if (board && !['pause', 'confirm'].includes(app.screen)) ui.shade(.9)
      ui[app.screen]()
    }
    return ui.actions
  }
}
