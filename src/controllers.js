export function gamepads(app, getPads = () => navigator.getGamepads?.() || []) {
  const last = new Map()
  return () => {
    let list
    try { list = Array.from(getPads()).filter(p => p && p.connected && p.mapping === 'standard') }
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
      if (state.ok && !prev.ok) { app.audio.unlock(); app.select() }
      else if (state.pause && !prev.pause) {
        app.audio.unlock()
        if (app.active || app.screen === 'pause') app.back()
        else app.select()
      } else if (state.back && !prev.back) app.back()
      last.set(pad.index, state)
    }
  }
}
