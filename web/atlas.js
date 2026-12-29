// Each garment wraps around its model, with the chest at u = 0.5.
export function atlas() {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 1024
  // Rasterize the tiny overlapping hair strokes consistently across GL resets.
  const c = canvas.getContext('2d',{willReadFrequently:true})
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

  function label(text, color, y, size, width) {
    c.fillStyle = color
    c.font = '900 ' + size + 'px sans-serif'
    c.fillText(text, 256, y, width)
  }

  // Gold flutes, peppermint, mirrored rainbow tiles and lacquer share one cell.
  for (let x = 0; x < 256; x += 32) {
    const flute = c.createLinearGradient(x,0,x+32,0)
    flute.addColorStop(0,'#a65313')
    flute.addColorStop(.32,'#ffcc44')
    flute.addColorStop(.58,'#fff2b4')
    flute.addColorStop(1,'#cf7815')
    rect(flute,x,0,32,256)
    rect('#cb1434',256+x,0,16,256)
    rect('#fff5d9',272+x,0,16,256)
    rect('#f5af66',272+x,0,2,256)
  }
  rect('#263843',0,256,256,256)
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 32; x++) {
      const light = 44 + (x*29 + y*17 + x*y*7)%32
      rect('hsl('+(213-y*18)+' 83% '+light+'%)',x*8,256+y*16,7.5,15)
    }
  }
  const gloss = c.createLinearGradient(0,256,0,512)
  gloss.addColorStop(0,'#fff')
  gloss.addColorStop(.46,'#fff')
  gloss.addColorStop(.58,'#9394b4')
  gloss.addColorStop(.83,'#eee')
  gloss.addColorStop(1,'#abb4ce')
  rect(gloss,256,256,128,256)
  c.save()
  c.translate(0,128)
  c.scale(1,.5)
  rect('#acc4b3',384,256,128,256)
  for (let x=392; x<512; x+=16) {
    for (let y=256; y<512; y+=9) {
      stroke('M'+x+' '+y+'l-7 -17m7 17l7 -17',y%2 ? '#f1ffde' : '#769d83',3)
    }
  }
  c.restore()
  // Mirrored panels wrap each bough. Paint overlapping sprays from the bottom up.
  c.save()
  c.beginPath()
  c.rect(384,384,128,128)
  c.clip()
  c.clearRect(384,384,128,128)
  rect('#173f39',384,384,128,83)
  for (let row=0; row<3; row++) {
    for (let i=-1; i<=3; i++) {
      c.save()
      c.translate(405+i*43+(row%2)*21,454-row*32+5*Math.cos(i*3+row))
      c.rotate(.22*Math.sin(i*7+row*4))
      const leaf=c.createLinearGradient(-21,0,21,0)
      leaf.addColorStop(0,'#245349')
      leaf.addColorStop(.55,['#67a991','#98c9b1','#659f85'][row])
      leaf.addColorStop(1,'#214c46')
      ellipse(0,5,21,43,leaf)
      stroke('M0 -18 Q2 7 0 34 M0 17 L-9 3 M0 22 L9 9','#c4e5c660',1.8)
      c.restore()
    }
  }
  const shade=c.createLinearGradient(0,391,0,440)
  shade.addColorStop(0,'#092139c9')
  shade.addColorStop(1,'#09213900')
  rect(shade,384,384,128,60)
  c.restore()
  // One atlas cell wraps a full torso. Taller stitches compensate for the short scarf.
  const stitch = document.createElement('canvas')
  stitch.width = 8
  function knit(height, light, dark) {
    stitch.height = height
    const thread = stitch.getContext('2d')
    thread.lineWidth = 2.3
    thread.lineCap = 'round'
    for (const side of [-1, 1]) {
      thread.strokeStyle = side < 0 ? light : dark
      thread.beginPath()
      thread.moveTo(4 + side * 3, 0)
      thread.quadraticCurveTo(4 + side * 3, height * .6, 4, height - 2)
      thread.stroke()
    }
    c.save()
    c.imageSmoothingEnabled = false
    rect(c.createPattern(stitch, 'repeat'), 0, 0, 512, 512)
    c.restore()
  }

  c.translate(512, 0)
  rect('#191921', 0, 0, 512, 512)
  rect('#101016', 205, 0, 102, 512)
  const flames = new Path2D('M211 361 Q206 306 216 200 Q216 272 229 293 Q234 233 226 146 Q248 219 244 307 Q260 266 256 170 Q275 214 263 304 Q278 278 292 123 Q303 209 287 260 Q300 241 302 220 L300 364 Z')
  c.fillStyle = '#bd493c'
  c.fill(flames)
  c.fillStyle = '#ecb653'
  c.fill(new Path2D('M214 359 L216 267 L236 336 L235 221 L248 334 L262 243 L260 330 L292 192 L277 335 L297 278 L296 359 Z'))
  for (const x of [202,307]) rect('#37343a', x, 0, 3, 512)
  knit(20, '#fff0da19', '#08081c45')
  c.translate(512, 0)
  rect('#242121', 0, 0, 512, 512)
  label('THE', '#bba688', 214, 39, 50)
  label('POETS', '#bba688', 261, 39, 80)
  knit(20, '#fff0da16', '#100a0a33')
  c.translate(512, 0)
  rect('#202022', 0, 0, 512, 512)
  knit(80, '#fff0da0c', '#100a0a22')
  c.translate(-1536, 512)
  rect('#f9e6cb', 0, 0, 512, 512)
  label('BUILD-A-BEAR', '#a27242', 240, 42, 156)
  label('EST. 1997', '#ae804f', 279, 29, 78)
  for (let x = 0; x < 512; x += 4) {
    rect('#ae86563b', x, 0, 2, 39)
    rect('#ae86563b', x, 459, 2, 53)
  }

  knit(40, '#fffdf54a', '#9c57221a')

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
  function shavedHead() {
    c.save()
    const scalp = new Path2D('M0 0 H512 V327 Q425 328 397 250 L371 219 C346 180 364 105 319 108 Q285 96 256 102 Q227 96 193 108 C148 105 166 180 141 219 L115 250 Q87 328 0 327 Z')
    c.clip(scalp)
    const fade = c.createLinearGradient(0,0,0,325)
    fade.addColorStop(0,'#665e5b')
    fade.addColorStop(.36,'#89776b')
    fade.addColorStop(.76,'#997666')
    fade.addColorStop(1,'#e8aa89')
    rect(fade,0,0,512,330)
    // Fixed grain keeps the shave identical after a graphics reset.
    let seed = 17
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
    for (let i=0; i<13000; i++)
      rect('#21191c44',random()*512,random()*330,1,1.7)
    c.restore()
  }
  for (const helen of [false, true]) {
    c.translate(512, 0)
    rect(helen ? '#f1b48e' : '#e8aa89', 0, 0, 512, 512)
    c.save()
    if (!helen) {
      shavedHead()
      c.translate(128,0)
      c.scale(.5,1)
      ellipse(256,342,34,8,'#d77e70')
    }
    for (const side of [-1, 1]) {
      c.save()
      c.translate(256 + side * (helen ? 68 : 76), helen ? 254 : 240)
      c.scale(side, 1)
      const blush = c.createRadialGradient(24,36,0,24,36,41)
      blush.addColorStop(0, helen ? '#ec696335' : '#df716625')
      blush.addColorStop(1, '#e6686700')
      ellipse(24,36,44,33,blush)
      if (helen) stroke('M-30 -40 Q-2 -54 29 -42','#673c2c',6)
      else {
        c.fillStyle = '#51342c'
        c.fill(new Path2D('M-34 -40 Q-28 -47 5 -49 Q30 -50 43 -37 Q23 -44 9 -42 L-31 -36 Z'))
        stroke('M-27 -10 Q0 -24 33 -10','#ad6b55',2)
      }
      c.beginPath()
      c.moveTo(-33,helen ? 4 : 2)
      c.quadraticCurveTo(-5,helen ? -34 : -24,34,helen ? -4 : -1)
      c.quadraticCurveTo(3,helen ? 26 : 20,-33,helen ? 4 : 2)
      c.save()
      c.clip()
      rect('#fff5e7',-38,-30,76,60)
      dot('#412522',-3,0,helen ? 23 : 17)
      dot(helen ? '#935031' : '#613928',-3,4,helen ? 18 : 13)
      dot('#23181a',-3,-3,helen ? 15 : 12)
      dot('#fff9ec',-3-side*7,helen ? -7 : -5,helen ? 5 : 4)
      dot('#ffc58d',-3+side*7,7,2)
      c.restore()
      stroke(helen ? 'M-33 3 Q-7 -32 34 -4 L38 -7' : 'M-32 2 Q-5 -24 35 -1','#351f21',5)
      c.restore()
    }
    c.restore()
  }
  c.translate(512,0)
  rect('#e8f8f0',0,0,512,512)
  for (const side of [-1,1]) {
    c.save()
    c.translate(256,256)
    c.scale(side,1)
    ellipse(63,-8,16,13,'#09090b')
    stroke('M0 12 Q23 27 36 10','#09090b',5)
    stroke('M91 23 L128 31 M94 33 L115 45','#09090b',7)
    c.restore()
  }
  c.fillStyle = '#09090b'
  c.fill(new Path2D('M247 258 Q247 254 256 254 Q265 254 265 258 Q264 266 256 270 Q248 266 247 258 Z'))
  return canvas
}
