// Garment UVs wrap the full circumference. Compress the chest artwork horizontally.
export function print(actor,look) {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const c=canvas.getContext('2d',{willReadFrequently:true})
  const ink='#16161e', cream='#fff4dd', gold='#efb947', red='#dc233d'
  const colors=[
    [ink,ink,ink,'#242631',ink],
    ['#8051a3','#f3e5cc','#f6dfcb','#f6a2c2','#ffd6d9'],
    ['#194991','#91dfdc','#e3a12a','#fb86b9','#5895cc'],
    ['#b66533','#236c4b','#bf1831','#743c2b','#cb3029']
  ]
  function box(color,x,y,w,h){
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  function path(color,d,width=0){
    const p=new Path2D(d)
    if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke(p)}
    else {c.fillStyle=color;c.fill(p)}
  }
  function dot(color,x,y,r){
    c.fillStyle=color
    c.beginPath()
    c.arc(x,y,r,0,Math.PI*2)
    c.fill()
  }
  function type(color,text,x,y,size,max){
    c.fillStyle=color
    c.font='900 '+size+'px sans-serif'
    c.fillText(text,x,y,max)
  }
  box(colors[actor][look-1],0,0,512,512)
  c.textAlign='center'
  c.lineCap='round'
  c.lineJoin='round'
  c.translate(256,256)
  c.scale(actor<2?.36:.22,1)
  function star(color,x,y){
    c.save()
    c.translate(x,y)
    path(color,'M0 -52 L14 -16 54 -16 23 8 34 48 0 24 -34 48 -23 8 -54 -16 -14 -16Z')
    c.restore()
  }
  function heart(color){
    path(color,'M0 157 C-326 -41 -103 -212 0 -86 C103 -212 326 -41 0 157')
  }
  function stripes(color){
    for(let i=-1;i<=1;i++) box(color,-1200,143+i*28,2400,13)
  }
  if(actor===0){
    if(look===1){
      // Gold owl with the flag inset into the wing.
      path(gold,'M-133 -182 Q0 -138 130 -182 L112 -68 Q179 24 88 140 L108 193 H-55 L-34 137 -171 185 Q-153 13 -90 -57Z')
      path(ink,'M-110 -153 Q0 -114 107 -153 L91 -60 Q145 32 73 125 L-38 123 -69 -53Z')
      for(const x of [-48,48]){dot(gold,x,-91,40);dot(ink,x,-91,23)}
      path(gold,'M-20 -64 H20 L0 -22Z')
      c.save()
      c.translate(-72,49)
      c.rotate(-.55)
      dot(gold,0,0,100)
      dot(red,0,0,90)
      box('#fff',-47,-77,94,154)
      path(red,'M0 -38 L10 -16 21 -23 17 -6 38 -10 30 1 36 8 6 22 3 38 -3 38 -6 22 -36 8 -30 1 -38 -10 -17 -6 -21 -23 -10 -16Z')
      c.restore()
    } else if(look===2){
      for(const [i,ch] of [...'オリジナルス'].entries()) type('#fff',ch,-93,-117+i*60,54,65)
      for(const y of [-116,0,116]){
        c.save()
        c.translate(67,y)
        path('#fff','M0 45 Q-75 33 -79 -35 Q-30 -30 -15 6 Q-28 -29 0 -63 Q28 -29 15 6 Q30 -30 79 -35 Q75 33 0 45')
        for(let i=0;i<3;i++) box(ink,-84,i*13,168,5)
        c.restore()
      }
    } else if(look===3){
      for(let i=0;i<12;i++){
        c.rotate(Math.PI/6)
        path('#b4ab9a','M0 -64 Q-87 -136 0 -142 T0 -190',18)
      }
      dot(cream,0,0,101)
      path(ink,'M-102 -47 L-12 -18 -37 5 -90 -6 M102 -47 L12 -18 37 5 90 -6 M-80 35 Q0 13 80 35 L0 121Z')
      for(let i=-10;i<=10;i++) dot(gold,i*17,-128-i*i*.95,11)
      type(gold,'CROOKS',0,210,60,303)
    } else if(look===4){
      box('#98989e',-8,-256,16,512)
      type(cream,'HOODRICH',-99,-110,33,158)
    } else {
      stripes(red)
      type(red,'23',0,102,294,340)
      type(red,'23',-692,85,255,338)
      type(red,'23',692,85,255,338)
    }
  } else if(actor===1){
    if(look<=3){
      const edge=['#ebc8ff','#37333b','#ae2038'][look-1]
      stripes(edge)
      for(const side of [-1,1]){
        c.save()
        c.scale(side,1)
        path(edge,'M139 -235 L0 -54 V256',32)
        path(edge,'M65 47 H177 V147 H65Z',10)
        star(edge,123,-40)
        c.restore()
      }
      if(look===3) type(red,'RED',-118,108,44,90)
    } else if(look===4){
      stripes('#bba8fa')
      heart('#ffebef')
      type('#b04074','Lover',0,27,72,215)
    } else {
      path('#397153','M-90 170 Q-17 82 0 -18 M-48 105 Q-168 125 -173 37 Q-80 31 -48 105 M-22 59 Q98 75 127 -11 Q24 -14 -22 59',16)
      dot('#df4268',0,-68,98)
      path('#ffb7c5','M-80 -97 Q33 -186 70 -62 Q0 51 -51 -57 Q-40 -126 30 -80 Q51 -50 0 -39',15)
    }
  } else if(actor===2){
    if(look===1){
      for(let i=0;i<3;i++) path('#fff','M'+(-245+i*137)+' 126 l-97 -'+(81+i*83)+' h104 l97 '+(81+i*83)+'Z')
    } else if(look===2){
      type('#245257','AIR',0,4,161,307)
      path('#245257','M-232 -18 Q-364 198 -119 119 L301 -49 -136 49 Q-261 76 -232 -18')
    } else if(look===3){
      dot('#543626',0,0,184)
      dot(cream,0,0,162)
      star('#e3a12a',0,-55)
      type('#543626','CLUB',0,96,99,263)
    } else if(look===4){
      for(let i=-4;i<=4;i++)dot(i%2?cream:'#ab3d7e',i*104,89+54*Math.sin(i*2),43)
    } else {
      for(let i=0;i<6;i++){
        c.rotate(Math.PI/3)
        path('#fff','M0 0 V177 M-51 87 L0 133 51 87',22)
      }
    }
  } else if(look===1){
    for(let i=-10;i<=10;i++)dot(cream,i*41,148+19*Math.sin(i*1.7),23)
    for(const [i,color] of [red,'#179173',red].entries())dot(color,0,-106+i*91,36)
  } else if(look===3){
    stripes(cream)
    type(cream,'23',0,99,299,413)
  } else if(look===4){
    path(cream,'M-144 -37 H99 V95 Q99 164 0 164 H-49 Q-144 164 -144 95Z')
    path(cream,'M98 -10 C249 -48 232 112 99 88',33)
    for(const x of [-85,-20,45])path(cream,'M'+x+' -85 q-26 -23 0 -46 t0 -46',15)
    c.scale(.36,.36)
    c.translate(-59,158)
    heart(red)
  } else {
    box(look===2?'#cf2630':cream,-26,-256,52,512)
    for(const y of [-114,0])dot(gold,0,y,32)
  }
  return canvas
}
