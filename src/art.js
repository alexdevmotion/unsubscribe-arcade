import { INK, PAPER, GOLD, MINT, PINK, line, oval, disk, rect, move, fade, symmetric, grad, radial, diagonal, star, text, halftone, path, paintSurface, TITLE } from './ink.js'

// Vehicle, character and prop drawings are made once in local coordinates.
// The atlas keeps individual moving parts separate for banking, recoil and flapping.
function eyePair(c, anger = 0, glow = false) {
  symmetric(c, () => {
    move(c, 21, 0, 1, -0.07 * anger)
    if (anger) {
      line(c, 'M-16 5 Q-16 22 2 17 Q18 13 14-9 Q5-4-16 5Z', glow ? '#fffa85' : PAPER, INK, 2.8)
      oval(c, -6.5, 10, 3.2, 6, glow ? '#b93436' : INK)
      line(c, 'M-17 4 Q3-3 17-11', null, INK, 3)
    } else {
      oval(c, 0, 0, 7.3, 10, INK)
      disk(c, -1.6, -4.1, 2.9, PAPER)
    }
    c.restore()
  })
}

function grin(c) {
  line(c, 'M-25 -5 Q-1 6 25-5 Q22 22 1 22 Q-20 21-25-5Z', '#54153a', INK, 2.8)
  line(c, 'M-13 16 Q-1 6 13 16 Q1 26-13 16Z', '#ff658d', INK, 1.5)
  symmetric(c, () => line(c, 'M11 0 L15 9 L21-3Z', PAPER, INK, 1.6))
}

function batWing(c) {
  const shape = 'M-4 9 Q17-50 85-31 Q64-25 64-5 Q42-13 39 13 Q24 4 14 29 Z'
  line(c, shape, '#52e7e2', INK, 4)
  line(c, 'M-4 9 Q24-41 85-31 Q64-25 64-5 Q42-13 39 13 Q24 4 14 29Z', grad(c, -28, 19, '#ff8095', '#fa387f', '#b61662'), INK, 2.3)
  line(c, 'M64-5Q49-17 7 11 M39 13Q34 4 6 13', null, INK, 2)
  line(c, 'M13-7Q36-31 63-28', null, '#ffc0ba', 3)
  line(c, shape, null, INK, 3.5)
}
function mail(c) {
  const exterior = 'M-76-43 Q-75-52-64-52 L60-52 Q73-52 75-42 L78 40 Q79 51 68 52 L-64 52 Q-77 52-77 42Z'
  line(c, exterior, diagonal(c, -70, -68, 23, 68, '#ffd49d', '#ff7489', '#ec3f79'), INK, 4.3)
  c.save()
  c.clip(path(exterior))
  halftone(c, -69, 3, 150, 54, 4.1, '#a2216649')
  line(c, 'M-77-34L-40 5L-81 41 M77-36L40 6L79 39', null, INK, 1.8)
  line(c, 'M-75-19L-12 26Q-1 32 12 26L77-19L24 42H-24Z', '#cc2c63', null)
  line(c, 'M-78-29L-16 14Q-1 25 14 15L77-28', null, '#812054', 2)
  line(c, 'M-69-27 Q0 30 68-28 L25 39 Q0 28-28 39Z', grad(c, -15, 36, INK, '#681138', '#bf255b'), INK, 2.6)
  line(c, 'M-28 38Q-20 16 0 23 Q24 12 25 38Q-1 28-28 38Z', '#ff7793', INK, 1.7)
  line(c, 'M0 23Q-4 25-6 28', null, INK, 1.5)
  symmetric(c, () => {
    line(c, 'M25 -3 Q35 -7 43 -11 L34 12Z', '#fffad6', INK, 1.8)
    line(c, 'M37-7L34 7L42-10Z', '#ecacbb', null)
  })
  line(c, 'M-74 35L-74-37Q-75-49-62-49L60-49Q71-49 72-37', null, '#ffcfad', 3)
  line(c, 'M-72-38Q-72-49-60-49L-28-49 M-21-49H-15', null, 'white', 2.6)
  line(c, 'M-75 43Q-74 50-61 50L60 50Q74 50 75 40', null, '#82ffff', 2.6)
  c.restore()
  line(c, exterior, null, INK, 4.1)
  move(c, 0, -30, 1.14)
  eyePair(c, 1, true)
  c.restore()
  line(c, 'M-4-35Q-8-43-14-45 M4-35Q8-43 14-45', null, '#c7345c', 1.7)
}
function bell(c) {
  disk(c, 0, -50, 11.6, '#fc9639', INK, 4)
  disk(c, -2, -54, 4.4, '#fffdd5')
  oval(c, 1, 40, 16, 16, '#ee5e39', INK, 4)
  const shape = 'M-47 -4 C-46-69 45-66 48-5 Q48 21 59 26 Q75 45 45 45H-46Q-75 44-60 26Q-47 15-47-4Z'
  line(c, shape, diagonal(c, -52, -35, 18, 54, '#ffffa1', '#ffcf39', '#ff8b23', '#fa4b38'), INK, 4)
  c.save()
  c.clip(path(shape))
  halftone(c, -50, -9, 104, 51, 4, '#ab005c59')
  line(c, 'M22 -45Q42-27 37 8L47 28H60L50-40Z', '#ea5d2359', null)
  line(c, 'M-53 27Q1 19 54 27L62 36L-62 36Z', '#ffdc56', null)
  line(c, 'M-52 27Q2 19 53 27', null, '#af4028', 2)
  line(c, 'M-42-9Q-41-34-18-39 M-42-2L-42 2 M-56 33L-33 30', null, '#ffffeb', 5)
  line(c, 'M42-26Q55-9 47 7 M63 32Q65 41 45 42L24 42', null, MINT, 3.4)
  c.restore()
  move(c, -3, -13, 0.96)
  eyePair(c)
  c.restore()
  symmetric(c, () => oval(c, 31, 0, 8, 4.1, '#fb6a61'))
  move(c, -3, 4, 0.71)
  grin(c)
  c.restore()
  disk(c, 42, -39, 21.6, '#ff2352', INK, 4)
  disk(c, 36, -51, 3.9, '#ffa591')
  text(c, '1', 42, -37, 24, '#fffceb')
}
function cookie(c) {
  const d = 'M-55-23Q-45-57-14-57Q-5-38 12-47Q5-24 34-27Q37-8 56-13Q66 9 51 33Q26 71-21 56Q-63 45-55-23Z'
  move(c, 1, 4)
  line(c, d, '#cb6739', INK, 4)
  c.restore()
  line(c, d, diagonal(c, -38, -41, 28, 37, '#ffdb84', '#ffa447', '#e2793c'), INK, 3)
  c.save()
  c.clip(path(d))
  halftone(c, -60, 2, 119, 58, 4, '#a438535e')
  line(c, 'M-51-7Q-49-37-23-50 M-49 18L-50 12', null, '#ffefa9', 5)
  for (const [x, y, r] of [[-26,-32,7],[-42,12,6],[-18,40,7],[37,25,8],[41,2,4],[12,47,3],[-38,-18,3],[-1,-23,4]]) {
    move(c, x, y, r, x * 0.14)
    line(c, 'M-1 0Q-1-1 0-1Q1-1 1 0Q1 1 0 1L-1 1Z', '#65304a', '#4b1f37', 0.35)
    c.restore()
  }
  c.restore()
  move(c, -1, -3, 0.88, 0.19)
  eyePair(c)
  move(c, 0, 17, 0.92)
  grin(c)
  c.restore()
  c.restore()
  disk(c, 32, -49, 7, '#ffb840', INK, 3)
  disk(c, 52, -30, 4.7, '#ffb840', INK, 2.6)
}
function lens(c) {
  symmetric(c, () => {
    line(c, 'M35-20L67-36L54-2L73 3L52 20L47 34L19 19Z', '#65e6fc', INK, 4)
    line(c, 'M55-13L69-36M56-10L66-12', null, '#f4ffa6', 3)
  })
  disk(c, 0, 0, 57, grad(c, -50, 57, '#89f7ff', '#589bfc', '#5945a5'), INK, 4)
  disk(c, 0, 0, 47, '#2e2557', INK, 3)
  for (let i = 0; i < 12; i++) {
    move(c, 0, 0, 1, i / 12 * Math.PI * 2)
    rect(c, -2.3, -54, 4.6, 5, 1.7, i % 3 === 0 ? GOLD : '#eefeff')
    c.restore()
  }
  disk(c, 0, 1, 39, grad(c, -34, 30, '#1e1953', '#0d0f36', '#4f268d'), '#a7f4ff', 2.5)
  disk(c, 1, 4, 29, radial(c, 2, 4, 28, '#ffef86', '#fa3688', '#7d1ca9'), INK, 2)
  disk(c, 1, 4, 17, '#2a1047', '#ff99ab', 2.3)
  disk(c, -13, -10, 9.5, '#fff9ef')
  disk(c, -24, 1, 3.7, '#fff9ef')
  line(c, 'M-24-25Q-6-44 20-30', null, '#73fff2', 4)
  line(c, 'M25 35Q-6 47-22 35', null, '#56e6f4', 2)
}
function popup(c) {
  symmetric(c, () => line(c, 'M18-32Q53-38 50-63Q72-47 54-17Z', '#ff6b92', INK, 4))
  rect(c, -62, -37, 124, 92, 12, '#5b3acd', INK, 5)
  rect(c, -62, -43, 124, 91, 12, grad(c, -27, 46, '#e1beff', '#b380fc', '#885ae6'), INK, 3.5)
  rect(c, -57, -38, 114, 20, 6, '#382769')
  disk(c, -47, -28, 4.7, '#ff6389')
  disk(c, -33, -28, 4.7, GOLD)
  disk(c, -19, -28, 4.7, MINT)
  line(c, 'M39-33L49-23 M49-33L39-23', null, PAPER, 3.2)
  move(c, 0, -3, 1.1)
  eyePair(c, 1)
  c.restore()
  rect(c, -19, 24, 38, 11, 5, PAPER, INK, 2.8)
  line(c, 'M-10 24V34 M0 24V34 M10 24V34', null, INK, 1.5)
  line(c, 'M-57-9V20 M-57 28V31', null, '#fff6ff', 3)
}
function card(c) {
  const body = 'M-65-51H65Q80-51 80-35V35Q80 52 65 52H-65Q-80 52-80 35V-35Q-80-51-65-51Z'
  line(c, body, diagonal(c, -73, -55, 62, 42, '#fff6aa', '#ffc646', '#f28236', '#ffcf48'), INK, 4)
  c.save()
  c.clip(path(body))
  halftone(c, -75, 4, 151, 53, 3.5, '#a21b604d')
  line(c, 'M-37-54L-77 54H-59L-19-54Z M-12-54L-52 54H-44L-2-54Z M34-54L-9 54H17L60-54Z', '#fffce34d', null)
  rect(c, -80, 31, 160, 23, 0, '#b0474d')
  rect(c, -80, 31, 160, 3, 0, '#fffdb4')
  line(c, 'M-76-18V-36Q-76-47-65-47H-19 M-10-47H1', null, PAPER, 3)
  c.restore()
  rect(c, -70, -10, 22, 18, 4, '#abebfd', INK, 1.8)
  line(c, 'M-70-2H-48 M-62-10V8 M-56-10V8', null, '#576b91', 1.4)
  for (let i = 0; i < 4; i++) rect(c, -68 + 12 * i, 39, 8, 4, 1.8, PAPER)
  disk(c, 56, 38, 8, '#eb3f59')
  disk(c, 66, 38, 8, '#ffe478d1')
  move(c, 9, -18, 1.17)
  eyePair(c, 1, true)
  c.restore()
  move(c, 9, 9, 0.88)
  grin(c)
  c.restore()
  move(c, 34, -56, 0.76, 0.12)
  line(c, 'M-35-23L-12-12L0-35L15-12L38-27L30 7H-29Z', grad(c, -32, 11, '#fff792', '#ffb322'), INK, 3)
  for (const [x,y] of [[-35,-23],[0,-35],[38,-27]]) disk(c, x, y, 4, '#ff638c', INK, 2)
  line(c, 'M0-15L7-7L0 2L-7-7Z', '#32effd', INK, 1.8)
  c.restore()
}
function pilot(c, id) {
  const cat = !id
  const pelt = cat ? '#ffae4f' : '#81edd8', shade = cat ? '#e8743c' : '#43c1c2'
  symmetric(c, () => {
    if (cat) {
      line(c, 'M12-24Q24-43 37-45Q41-28 35-6Z', pelt, INK, 3.4)
      line(c, 'M21-23L33-37Q34-25 31-15Z', '#ff96a2', '#8e464e', 1.5)
    } else {
      line(c, 'M7-18Q12-61 34-65Q58-60 26-9Z', pelt, INK, 3.6)
      line(c, 'M16-21Q22-53 34-58Q44-51 24-19Z', '#ffadbb', null)
    }
  })
  const head = 'M-37-4Q-35-32 0-32Q35-31 38-3L43 10Q38 33 0 34Q-37 34-42 9Z'
  line(c, head, grad(c, -31, 33, pelt, pelt, shade), INK, 3)
  line(c, 'M-34 20Q-21-5 0 8Q25-5 35 20Q28 32 0 32Q-26 32-34 20Z', '#fff2d6', null)
  if (cat) {
    symmetric(c, () => {
      line(c, 'M30-6L39-10L39-2Z M29 1L41 1L40 6Z', '#b94f35', null)
      line(c, 'M32 11L48 7 M32 15L47 18', null, INK, 1.6)
    })
    line(c, 'M-12-29L-8-18L-6-30 M-3-31L1-16L5-31 M9-30L10-21L15-28', '#ad4434', null)
  }
  symmetric(c, () => {
    oval(c, 17, -2, 6.5, 9.5, INK)
    disk(c, 15, -6.5, 2.8, PAPER)
    oval(c, 25, 10, 7.5, 4.2, '#fa848e')
    line(c, 'M6-12L24-19', null, INK, 2.8)
  })
  line(c, 'M-4 5Q0 3 4 5L0 9Z', INK, INK, 1)
  line(c, 'M-8 12Q-5 16 0 10Q4 16 8 12', null, INK, 2.2)
}
function ship(c, id) {
  const shell = !id ? '#39e1dd' : '#ca91ff'
  const dark = !id ? '#1c8cc2' : '#735cde'
  const soft = !id ? '#bcfff5' : '#ffcff7'
  symmetric(c, () => {
    line(c, 'M39-5L75-24Q83-29 86-17L95 23Q97 38 84 39L41 34Z', grad(c, -20, 33, '#ffb9be', '#ff5793', '#d33272'), INK, 4)
    line(c, 'M50 0L82-16L90 12L55 20Z', '#ffdfc8', INK, 2)
    rect(c, 58, 18, 30, 43, 9, dark, INK, 3.6)
    rect(c, 59, 36, 28, 16, 5, '#574574', INK, 2.7)
    rect(c, 62, 53, 22, 8, 3, MINT, INK, 2.2)
    line(c, 'M63 40H82 M63 45H82', null, '#ddc3ed', 2)
  })
  rect(c, -53, 10, 106, 52, 23, dark, INK, 4)
  oval(c, 0, -6, 59, 56, grad(c, -57, 14, '#6dd3ed', '#29305c', '#2f1741'), INK, 4)
  move(c, 0, -11, 0.95)
  pilot(c, id)
  c.restore()
  line(c, 'M-54-13Q-47-57 2-59Q35-57 47-34Q-2-45-54 9Z', '#c4e7ff29', null)
  line(c, 'M-53-20Q-44-44-25-49 M-47-16Q-43-28-39-29 M35-46Q50-38 54-22', null, '#f4ffff', 4)
  oval(c, -36, -36, 9, 3.6, '#fffaf475', null, 0, -0.81)
  const d = 'M-58-3Q-51-9-44 1Q-34 23 0 23Q33 23 45 1Q52-10 58-4L67 28Q67 54 42 57Q0 68-43 57Q-70 51-66 26Z'
  line(c, d, grad(c, 11, 62, '#fffdf0', '#ffe3d4', '#a990c4'), INK, 3.4)
  line(c, 'M-63 25Q-45 47 0 28Q41 46 63 25Q69 53 40 56Q0 66-42 56Q-64 53-63 25Z', grad(c, 29, 61, shell, dark), INK, 2.3)
  line(c, 'M-54 43Q-37 56 0 48Q40 57 54 43', null, soft, 2.6)
  symmetric(c, () => {
    disk(c, 44, 28, 12, '#ffc94d', INK, 2.7)
    disk(c, 44, 27, 8.3, '#fffbc9')
    disk(c, 41, 24, 4.4, 'white')
  })
  disk(c, 0, 37, 12.5, '#ffe494', INK, 2.7)
  line(c, 'M-6 34L0 40L6 34', null, INK, 3)
}
function donut(c) {
  disk(c, 0, 4, 41, '#ff9b43', INK, 4)
  disk(c, 0, -1, 41, '#ffc062', INK, 3)
  const glaze = 'M-36 8Q-45-3-36-16Q-29-39-7-40Q13-45 29-29Q42-17 37-4Q33 7 28 9Q22 12 23 22Q22 35 10 32Q3 30 1 36Q-12 44-18 33Q-26 25-32 26Q-41 22-36 8Z'
  line(c, glaze, grad(c, -43, 36, '#ffbcc1', '#ff789b', '#fc498f'), '#81234c', 2.5)
  disk(c, 0, -2, 13, '#ae4543', INK, 2.6)
  disk(c, 0, 1, 10, INK)
  line(c, 'M-32-12L-27-19 M-20 1L-27 4 M7 18L11 24 M20-26L26-20', null, PAPER, 4)
  line(c, 'M-12-32L-6-26 M17 12L25 14 M-20 23L-14 17', null, MINT, 4)
  line(c, 'M6-30L10-23 M-31 12L-25 15 M30-8L24-3', null, GOLD, 4)
}
function spicy(c) {
  star(c, 0, 0, 9, 51, 36, '#ff4b37', INK, 4)
  disk(c, 0, 0, 32, grad(c, -35, 29, '#ff9840', '#ff3543', '#bd143f'), '#ffcb69', 3)
  line(c, 'M-7-21H7L4 5H-4Z', '#ffffca', INK, 2.2)
  disk(c, 0, 15, 5.8, '#fff7b5', INK, 2)
}
function spam(c) {
  rect(c, -58, -37, 116, 79, 10, '#f3395b', INK, 4)
  rect(c, -53, -32, 106, 68, 6, '#ffba6b', INK, 2)
  rect(c, -50, -28, 100, 17, 5, '#f34540')
  disk(c, -39, -19, 4, '#fffedf')
  disk(c, -27, -19, 4, '#fffedf')
  line(c, 'M36-24L45-15M45-24L36-15', null, PAPER, 3)
  text(c, 'AD', 0, 12, 38, INK)
}

export function glyph(c, name, x, y, size, color = PAPER, back = INK) {
  move(c, x, y, size / 48)
  switch (name) {
    case 'heart':
      line(c, 'M0 19L-17 2Q-27-11-16-18Q-6-23 0-13Q7-24 17-17Q27-9 17 2Z', color, back, 3)
      line(c, 'M-14-10Q-11-14-8-12', null, '#fff8dd', 3)
      break
    case 'shield':
      line(c, 'M0-22Q9-16 19-16L17 4Q13 17 0 22Q-16 15-17 3L-19-16Q-9-16 0-22Z', color, back, 3)
      line(c, 'M0-13L10-10L9 2Q8 9 0 13Z', back, null)
      break
    case 'moon':
      line(c, 'M3-20A20 20 0 1 0 20 4Q12 11 2 4Q-6-3 3-20Z', color, back, 2)
      star(c, 13, -11, 4, 8, 3.3, color)
      break
    case 'bolt':
      line(c, 'M2-22L-17 4H-3L-9 22L17-6H3L10-22Z', color, back, 2)
      break
    case 'play':
      line(c, 'M-12-19L19 0L-12 19Z', color, color, 3)
      break
    case 'sound':
    case 'mute':
      line(c, 'M-20-7H-11L0-17V17L-11 7H-20Z', color, color, 3)
      line(c, name === 'sound' ? 'M8-9Q16 0 8 9 M14-16Q29 0 14 16' : 'M9-7L22 7 M9 7L22-7', null, color, 4)
      break
    case 'pause':
      rect(c, -15, -17, 11, 34, 2, color)
      rect(c, 4, -17, 11, 34, 2, color)
      break
    case 'close':
      line(c, 'M-14-14L14 14M-14 14L14-14', null, color, 7)
      break
    case 'arrow':
      line(c, 'M-17 0H15M3-14L18 0L3 14', null, color, 6)
      break
    case 'cup':
      line(c, 'M-11 0Q-21 0-22-13H22Q21 0 11 0M0 5V17M-9 19H9', null, color, 4)
      line(c, 'M-14-18H14Q13 6 0 8Q-14 5-14-18Z', color, color, 2)
      star(c, 0, -7, 5, 7, 3.5, back)
      break
    case 'duo':
      for (let i of [1,-1]) {
        move(c, 8*i, 2*i, .83)
        disk(c, 0,-9,10,color,back,2)
        line(c,'M-16 15Q-16 0 0 1Q16 0 16 15Z',color,back,2)
        c.restore()
      }
      break
    case 'wifi':
      line(c, 'M-20-7Q0-25 20-7M-13 1Q0-11 13 1M-6 9Q0 3 6 9', null, color, 5)
      disk(c, 0, 16, 3, color)
      break
    case 'burst':
      symmetric(c, () => line(c, 'M4 13L16-8M9-7L18-12L19-2', null, color, 4))
      line(c, 'M0 11V-19M-5-14L0-20L5-14', null, color, 4)
      break
    case 'drone':
      rect(c, -18,-11,36,25,9,color,back,2)
      disk(c, -7,0,3.8,back); disk(c,7,0,3.8,back)
      line(c, 'M0-10V-18',null,color,3)
      disk(c,0,-18,4,color)
      break
    case 'help':
      text(c, '?', 0, 1, 39, color)
      break
    case 'mail':
      rect(c, -20,-14,40,28,5,color)
      line(c, 'M-18-9L0 3L18-9',null,back,4)
      break
    case 'donut':
      move(c,0,0,.49)
      donut(c)
      c.restore()
      break
    case 'settings':
      star(c,0,0,8,22,17,color,color,2)
      disk(c,0,0,10,back)
      break
  }
  c.restore()
}

const drawings = {
  b: bell, m: mail, t: lens, c: cookie, p: popup, wing: batWing,
  mail, eye: lens, credit: card, donut, rock: spicy, popup: spam,
  pip: c => ship(c, 0), dot: c => ship(c, 1),
  health: c => glyph(c, 'heart', 0, 0, 86, '#ff4c74'),
  shield: c => glyph(c, 'shield', 0, 0, 86, MINT),
}
export class Art {
  constructor(make) { this.make = make; this.cache = new Map() }

  get(name, white = false) {
    const key = name + (white ? '-flash' : '')
    if (!this.cache.has(key)) {
      const sharp = ['mail', 'eye', 'credit', 'wing', 'pip', 'dot'].includes(name)
      const sprite = paintSurface(this.make, 208, 184, c => {
        c.translate(104, 92)
        if (white) {
          c.drawImage(this.get(name), -104, -92, 208, 184)
          c.globalCompositeOperation = 'source-atop'
          rect(c, -104, -92, 208, 184, 0, '#fff8dc')
        } else drawings[name](c)
      }, sharp ? 3.4 : 2)
      this.cache.set(key, sprite)
    }
    return this.cache.get(key)
  }

  draw(c, name, x, y, scale = 1, angle = 0, flash = 0, t = 0) {
    move(c, x, y, scale, angle)
    if (name === 'mail' || name === 'm') {
      symmetric(c, () => {
        move(c, 59, -23, name === 'mail' ? .92 : .53, Math.sin(t * (name === 'm' ? 11 : 7)) * .24)
        c.drawImage(this.get('wing'), -104, -92, 208, 184)
        c.restore()
      })
    }
    c.drawImage(this.get(name), -104, -92, 208, 184)
    if (flash > 0) {
      fade(c, Math.min(1, flash))
      c.drawImage(this.get(name, true), -104, -92, 208, 184)
      c.restore()
    }
    c.restore()
  }
}
