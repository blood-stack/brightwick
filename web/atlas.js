// Each garment wraps around its model, with the chest at u = 0.5.
export function atlas() {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 1024
  const c = canvas.getContext('2d')
  c.textAlign = 'center'
  c.lineCap = 'round'

  function rect(color, x, y, w, h) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }

  function dot(color, x, y, r) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }

  function flakes(y, step, radius) {
    c.strokeStyle = '#fffbef'
    c.lineWidth = radius * 0.18
    for (let x = 0; x <= 512; x += step) {
      c.save()
      c.translate(x, y)
      c.scale(0.44, 1)
      c.beginPath()
      for (let arm = 0; arm < 6; arm++) {
        c.moveTo(0, 0)
        c.lineTo(0, radius)
        c.moveTo(-radius * .26, radius * .78)
        c.lineTo(0, radius * .54)
        c.lineTo(radius * .26, radius * .78)
        c.rotate(Math.PI / 3)
      }
      c.stroke()
      c.restore()
    }
  }

  function band(y, color) {
    rect(color, 0, y, 512, 4)
    rect(color, 0, y + 28, 512, 4)
    c.strokeStyle = color
    c.lineWidth = 4
    c.beginPath()
    for (let x = 0; x <= 512; x += 8)
      c.lineTo(x, y + (x % 16 ? 24 : 8))
    c.stroke()
  }

  function label(text, color, y, size, width) {
    c.fillStyle = color
    c.font = '900 ' + size + 'px sans-serif'
    c.fillText(text, 256, y, width)
  }

  rect('#fff', 0, 0, 1024, 1024)
  c.translate(512, 0)
  rect('#281e27', 0, 0, 512, 512)
  for (const y of [20, 158, 408, 470]) band(y, '#ac252d')
  flakes(222, 32, 28)
  flakes(302, 32, 28)
  flakes(376, 32, 24)
  label('HOLIDAY PARTY?', '#fff8ed', 148, 56, 190)
  c.save()
  c.translate(256, 274)
  c.scale(.44, 1)
  rect('#eebeb2', -169, -90, 338, 166)
  for (const x of [-73, 73]) {
    dot('#311d22', x, 0, 68)
    dot('#fffaf0', x, 0, 62)
    if (x < 0) {
      dot('#ffcfad', x, -4, 45)
      rect('#b51f30', x - 56, -58, 112, 26)
      rect('#fffaf0', x - 59, -34, 118, 12)
    } else {
      dot('#4a3730', x - 40, -47, 25)
      dot('#4a3730', x + 40, -47, 25)
    }
    dot('#392621', x - 21, -7, 7)
    dot('#392621', x + 21, -7, 7)
    dot('#8a4235', x, 10, 11)
  }
  c.restore()

  c.translate(512, 0)
  rect('#5989ba', 0, 0, 512, 512)
  for (const y of [70, 144, 348, 422]) band(y, '#c5e6f9')
  flakes(260, 64, 61)
  flakes(260, 32, 14)

  c.translate(512, 0)
  for (let x = 0; x < 512; x += 64) {
    rect('#951b2b', x, 0, 32, 512)
    rect('#eda337', x + 32, 0, 32, 512)
  }

  c.translate(-1536, 512)
  rect('#b52436', 0, 0, 512, 512)
  for (let i = 0; i < 512; i += 64) {
    rect('#152839bb', i + 6, 0, 19, 512)
    rect('#152839aa', 0, i + 6, 512, 19)
    rect('#e9b356aa', i + 37, 0, 2, 512)
    rect('#e9b356aa', 0, i + 37, 512, 2)
    rect('#1c534abb', i + 45, 0, 7, 512)
    rect('#1c534abb', 0, i + 45, 512, 7)
  }

  // Subtle vertical ribbing survives close inspection and filters away at distance.
  for (let x = 0; x < 1536; x += 4) {
    rect('#230e2018', x + 512, -512, 1, 512)
    rect('#ffffff18', x + 513, -512, 1, 512)
  }
  // Curves stay attached to the head at every camera angle.
  function stroke(path, color, width) {
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke(new Path2D(path))
  }
  function ellipse(x, y, w, h, color) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
    c.fill()
  }
  for (const helen of [false, true]) {
    c.translate(512, 0)
    rect(helen ? '#f1b48e' : '#eab18b', 0, 0, 512, 512)
    for (const side of [-1, 1]) {
      c.save()
      c.translate(256 + side * 68, 254)
      c.scale(side, 1)
      const blush = c.createRadialGradient(24,36,0,24,36,41)
      blush.addColorStop(0, helen ? '#ec696395' : '#df716655')
      blush.addColorStop(1, '#e6686700')
      ellipse(24,36,44,33,blush)
      stroke('M-30 -40 Q-2 -54 29 -42', helen ? '#673c2c' : '#3e2823', helen ? 6 : 9)
      c.beginPath()
      c.moveTo(-33,4)
      c.quadraticCurveTo(-5,helen ? -47 : -34,34,-4)
      c.quadraticCurveTo(3,helen ? 38 : 28,-33,4)
      c.save()
      c.clip()
      rect('#fff5e7',-38,-30,76,60)
      dot('#412522',-3,0,helen ? 23 : 19)
      dot('#935031',-3,4,helen ? 18 : 15)
      dot('#23181a',-3,-3,helen ? 15 : 13)
      dot('#fff9ec',-3-side*7,-7,5)
      dot('#ffc58d',-3+side*7,7,2)
      c.restore()
      stroke(helen ? 'M-33 3 Q-7 -40 34 -4 L41 -10' : 'M-32 3 Q-6 -30 33 -4','#351f21',5)
      c.restore()
    }
  }
  c.translate(512,0)
  rect('#fffaf1',0,0,512,512)
  for (const side of [-1,1]) {
    c.save()
    c.translate(256,256)
    c.scale(side,1)
    ellipse(63,-8,18,34,'#211c24')
    ellipse(60,-23,6,9,'#fffef5')
    stroke('M0 20 Q14 47 32 28 M87 25 L116 20 M88 36 L109 45','#221b23',6)
    c.restore()
  }
  ellipse(256,272,11,9,'#241d25')
  return canvas
}
