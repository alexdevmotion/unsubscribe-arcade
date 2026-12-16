export const INK = '#1c0d34', PAPER = '#fff6db', GOLD = '#ffe36a', MINT = '#62ffed', PINK = '#ff6599'
export const TITLE = 'Bungee', MONO = 'Space Mono', BODY = 'Nunito Sans'
const paths = new Map()

export function path(d) {
  if (!paths.has(d)) paths.set(d, new Path2D(d))
  return paths.get(d)
}
function finish(c, p, fill, stroke, weight) {
  if (fill) { c.fillStyle = fill; p ? c.fill(p) : c.fill() }
  if (stroke && weight > 0) {
    c.strokeStyle = stroke
    c.lineWidth = weight
    p ? c.stroke(p) : c.stroke()
  }
}
export function line(c, d, fill = null, stroke = INK, weight = 3) {
  finish(c, path(d), fill, stroke, weight)
}
export function oval(c, x, y, rx, ry, fill, stroke = null, weight = 3, angle = 0) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2)
  finish(c, null, fill, stroke, weight)
}
export function disk(c, x, y, r, fill, stroke, weight) {
  oval(c, x, y, r, r, fill, stroke, weight)
}
export function rect(c, x, y, w, h, r, fill, stroke, weight = 3) {
  if (!r && !stroke) { c.fillStyle = fill; c.fillRect(x, y, w, h); return }
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  finish(c, null, fill, stroke, weight)
}
export function move(c, x = 0, y = 0, s = 1, angle = 0, sy = s) {
  c.save()
  c.translate(x, y)
  if (angle) c.rotate(angle)
  if (s !== 1 || sy !== 1) c.scale(s, sy)
}
export function symmetric(c, draw) {
  draw(1)
  move(c, 0, 0, -1, 0, 1)
  draw(-1)
  c.restore()
}
export function fade(c, value) {
  c.save()
  c.globalAlpha *= Math.max(0, Math.min(1, value))
}
function stops(ramp, colors) {
  colors.forEach((v, i) => Array.isArray(v) ? ramp.addColorStop(v[0], v[1]) : ramp.addColorStop(i / (colors.length - 1), v))
  return ramp
}
export function grad(c, y, end, ...colors) { return stops(c.createLinearGradient(0, y, 0, end), colors) }
export function diagonal(c, x, y, X, Y, ...colors) { return stops(c.createLinearGradient(x, y, X, Y), colors) }
export function radial(c, x, y, r, ...colors) { return stops(c.createRadialGradient(x, y, 0, x, y, r), colors) }
export function glow(c, x, y, r, color, aspect = 1) {
  move(c, x, y, 1, 0, aspect)
  rect(c, -r, -r, 2 * r, 2 * r, 0, radial(c, 0, 0, r, color, color.slice(0, 7) + '00'))
  c.restore()
}
export function text(c, str, x, y, size, fill = PAPER, family = TITLE, align = 'center', max = 5000, stroke, weight) {
  c.font = size + 'px "' + family + '"'
  c.textAlign = align
  c.textBaseline = 'middle'
  if (stroke && weight) {
    c.strokeStyle = stroke
    c.lineWidth = weight
    c.strokeText(str, x, y, max)
  }
  c.fillStyle = fill
  c.fillText(str, x, y, max)
}
export function wrap(c, str, x, y, max, size, step, fill = PAPER, family = BODY, align = 'left') {
  c.font = size + 'px "' + family + '"'
  let line = '', yy = y
  for (const word of str.split(' ')) {
    const next = line ? line + ' ' + word : word
    if (line && c.measureText(next).width > max) {
      text(c, line, x, yy, size, fill, family, align, max)
      line = word
      yy += step
    } else line = next
  }
  if (line) text(c, line, x, yy, size, fill, family, align, max)
  return yy + step
}
export function star(c, x, y, n, outer, inner, color, border, weight = 1, angle = -Math.PI / 2) {
  c.beginPath()
  for (let i = 0; i < 2 * n; i++) {
    const theta = angle + i * Math.PI / n
    const radius = i % 2 ? inner : outer
    c.lineTo(x + Math.cos(theta) * radius, y + Math.sin(theta) * radius)
  }
  c.closePath()
  finish(c, null, color, border, weight)
}
export function halftone(c, x, y, w, h, gap, color) {
  c.fillStyle = color
  c.beginPath()
  for (let i = 0; i < h / gap; i++) for (let j = 0; j < w / gap; j++) {
    const r = gap * 0.38 * (i * gap / h)
    const cx = x + (j + (i % 2) / 2) * gap
    c.moveTo(cx + r, y + i * gap)
    c.arc(cx, y + i * gap, r, 0, Math.PI * 2)
  }
  c.fill()
}
export function setInk(c) {
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.imageSmoothingEnabled = true
  return c
}

export function paintSurface(make, width, height, paint, scale = 1) {
  const panel = make(Math.round(width * scale), Math.round(height * scale))
  const c = setInk(panel.getContext('2d'))
  c.scale(panel.width / width, panel.height / height)
  paint(c)
  return panel
}

export const pad2 = n => String(n).padStart(2, '0')
export const number = n => String(Math.max(0, Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
