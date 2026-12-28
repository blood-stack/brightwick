// Each garment wraps around its model, with the chest at u = 0.5.
export function atlas() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 2048
  const c = canvas.getContext('2d')
  c.scale(1, 2)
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
  rect('#f9e6cb', 0, 0, 512, 512)
  label('HARRY PAWTER', '#69422c', 238, 45, 164)
  label('WINTER CLUB', '#825232', 280, 31, 118)

  // Subtle vertical ribbing survives close inspection and filters away at distance.
  for (let x = 0; x < 1536; x += 4) {
    rect('#230e2018', x + 512, -512, 1, 512)
    rect('#ffffff18', x + 513, -512, 1, 512)
  }
  return canvas
}
