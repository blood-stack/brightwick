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
  const travel=[
    ['#14151c','#19171b','#13131c'],['#1a2b50','#c81a39','#ffe5be'],
    ['#102a4d','#b51336','#141421'],['#fff3dd','#d7263f','#e3f6ff']
  ]
  box(look>=6?travel[actor][look-6]:colors[actor][look-1],0,0,512,512)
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
  if(look>=6){
    if(actor===0){
      if(look===6){
        type(cream,'BRIGHTWICK',0,-5,65,413)
        type('#d7b186','LAS VEGAS',0,51,34,215)
      }else if(look===7){
        path('#e75068','M-190 0L0 -118 190 0 0 118Z',11)
        type(cream,'DESERT',0,12,57,259)
        for(const x of [-205,205])dot(gold,x,0,12)
      }else{
        star(gold,0,-68)
        for(const s of [-1,1])for(let j=0;j<3;j++)
          path(gold,'M'+s*39+' '+(-60+j*25)+' l'+s*(144-22*j)+' -38',14)
        type(gold,'Las Vegas',0,89,57,332)
      }
    }else if(actor===1){
      if(look===6){
        for(let y=-230;y<256;y+=55)for(let x=-700;x<700;x+=64)
          dot('#f8ede0',x+(y%2?32:0),y,7)
        path('#adc4da','M-125 -256L0 -104 125 -256',9)
        for(const y of [-72,0,72,144])dot(gold,0,y,10)
      }else if(look===7){
        type(cream,'V E G A S',0,-11,60,353)
        path('#ffb7bf','M-157 36 Q0 58 157 36',6)
      }else{
        for(let j=0;j<8;j++)for(let i=-6;i<7;i++){
          const x=i*112+(j%2)*56,y=j*72-250
          path('#548471','M'+x+' '+y+' q40 2 42 32 q-27 -1 -42 -32')
          for(let k=0;k<6;k++)dot((i+j)%2?'#e58230':'#f7aa35',x+19*Math.cos(k*1.047),y+16*Math.sin(k*1.047),13)
          dot('#8d4920',x,y,10)
        }
      }
    }else if(actor===2){
      if(look===6){
        for(let i=0;i<4;i++)path(['#3ee6df','#3089df','#eaf3ff','#3ee6df'][i],
          'M-540 '+(90+i*36)+' l420 -196 222 55 510 -210',24)
      }else if(look===7){
        stripes(cream)
        type(cream,'04',0,76,266,464)
      }else{
        for(const x of [-190,0,190])star(gold,x,x===0?-87:-42)
        type(gold,'NIGHT RUN',0,100,81,580)
      }
    }else if(look===6){
      for(let i=0;i<12;i++){
        c.rotate(Math.PI/6)
        box('#f38d22',-10,-164,20,50)
      }
      dot(gold,0,0,100)
      for(const x of [-38,38])dot(ink,x,-18,9)
      path(ink,'M-36 23 Q0 61 36 23',9)
    }else if(look===7){
      stripes(cream)
      type(cream,'03',0,74,272,440)
    }else{
      for(let i=0;i<3;i++)path('#68b4ef','M-700 '+(130+i*40)+' q125 -45 240 0 t240 0 t240 0 t240 0 t240 0 t240 0',17)
      type('#234f90','BLUE SKY',0,19,86,550)
    }
    return canvas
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
