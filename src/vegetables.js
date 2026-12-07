export const vegetables = [
  { id: 'carrot', name: '胡萝卜', color: '#ef883c', subtitle: '把今天过得有滋有味。' },
  { id: 'tomato', name: '番茄', color: '#e15c4e', subtitle: '给你一颗红彤彤的好心情。' },
  { id: 'broccoli', name: '西兰花', color: '#458c60', subtitle: '慢慢长大，也慢慢陪着你。' },
  { id: 'eggplant', name: '茄子', color: '#8870ad', subtitle: '发一会儿呆，也很可爱。' },
  { id: 'radish', name: '白萝卜', color: '#a5b797', subtitle: '在这里，陪你松一口气。' },
  { id: 'egg', name: '鸡蛋', color: '#ddba81', subtitle: '圆滚滚的今天，也要陪着你。' }
]

export const cutProfiles = {
  egg: { top:-132, bottom:135, faceX:42, faceScale:.46, cut:'#fff5d6' },
  carrot: { top:-126, bottom:156, faceX:34, faceScale:.43, cut:'#ffc783' },
  tomato: { top:-90, bottom:121, faceX:65, faceScale:.57, cut:'#ffb390' },
  broccoli: { top:-151, bottom:140, faceX:67, faceScale:.57, cut:'#c8d9a5' },
  eggplant: { top:-95, bottom:142, faceX:47, faceScale:.49, cut:'#e3dcb5' },
  radish: { top:-114, bottom:150, faceX:36, faceScale:.44, cut:'#d5ddbc' }
}

// Share body silhouettes between cut-surface clipping and pointer hit detection.
export function vegetableBody(id) {
  if (id === 'egg') return new Path2D('M 0 -132 C 60 -132 102 -28 102 35 C 102 167 -102 167 -102 35 C -102 -28 -60 -132 0 -132 Z')
  if (id === 'carrot') return new Path2D('M -76 -96 Q -95 -130 0 -126 Q 95 -130 76 -96 Q 54 63 10 149 Q 0 166 -10 149 Q -54 63 -76 -96 Z')
  if (id === 'radish') return new Path2D('M -83 -64 Q -92 -120 0 -114 Q 92 -120 83 -64 Q 73 80 12 142 L 17 162 Q -4 160 -11 141 Q -73 80 -83 -64 Z')
  if (id === 'eggplant') return new Path2D('M 18 -111 Q 96 -64 98 32 Q 102 139 -9 143 Q -119 139 -99 51 Q -83 1 -34 -49 Q -12 -73 18 -111 Z')
  const body = new Path2D()
  if (id === 'tomato') {
    for (const [x,rotation] of [[-43,-.15],[43,.15]]) {
      const lobe = new Path2D(); lobe.ellipse(x,10,91,112,rotation,0,Math.PI*2); body.addPath(lobe)
    }
  } else {
    body.addPath(new Path2D('M -34 -4 L -47 130 Q 0 151 47 130 L 34 -4 Z'))
    for (const [x,y,r] of [[-81,-39,60],[80,-39,60],[-45,-92,65],[43,-92,65],[0,-57,81]]) {
      const floret = new Path2D(); floret.arc(x,y,r,0,Math.PI*2); body.addPath(floret)
    }
  }
  return body
}

function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2)
  ctx.fillStyle = fill; ctx.fill()
}
function shape(ctx, data, fill) { ctx.fillStyle = fill; ctx.fill(new Path2D(data)) }
function leaves(ctx, y) {
  for (const [x, angle] of [[-30, -.65], [0, 0], [30, .65]]) {
    ctx.save(); ctx.translate(0, y); ctx.rotate(angle)
    ellipse(ctx, 0, -37, 17, 49, x === 0 ? '#38774a' : '#569559')
    ctx.restore()
  }
}

// Local coordinates allow the body, face and gaze to share one responsive scale.
export function tomatoSector(index,count) {
  const start=Math.PI/2+index*Math.PI*2/count,end=start+Math.PI*2/count
  const path=new Path2D();path.moveTo(0,10);path.arc(0,10,300,start,end);path.closePath()
  return {path,start,end,angle:(start+end)/2}
}

export function drawVegetable(ctx, id, gaze, time, happy, { scared = 0, half = 0, faceProgress = 1, wedge = null, peeled = false } = {}) {
  const tilt = wedge ? 0 : gaze.head.x * .055 + Math.sin(time * 1.4) * .015
  ctx.rotate(tilt)
  ctx.save()
  if(wedge) ctx.clip(tomatoSector(wedge.index,wedge.count).path)
  if (half) {
    ctx.beginPath(); ctx.rect(half < 0 ? -250 : 0, -250, 250, 500); ctx.clip()
  }
  if (id === 'carrot') {
    leaves(ctx, -105)
    shape(ctx, 'M -76 -96 Q -95 -130 0 -126 Q 95 -130 76 -96 Q 54 63 10 149 Q 0 166 -10 149 Q -54 63 -76 -96 Z', '#ef883c')
    ctx.strokeStyle = '#d36b2f'; ctx.lineWidth = 5; ctx.lineCap = 'round'
    for (const [x,y,l] of [[-61,-64,25],[39,-27,23],[-39,38,19],[12,92,16]]) {
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+l,y-4); ctx.stroke()
    }
  } else if (id === 'tomato') {
    ellipse(ctx, -43, 10, 91, 112, peeled?'#f18b70':'#df594b', -.15)
    ellipse(ctx, 43, 10, 91, 112, peeled?'#f5a088':'#e96b56', .15)
    if(!peeled) shape(ctx, 'M 0 -84 L -52 -112 L -23 -112 L -29 -145 L 3 -119 L 36 -143 L 30 -112 L 66 -104 L 20 -88 L 0 -64 Z', '#47774a')
    ellipse(ctx, -79, -30, 12, 30, peeled?'#ffd0aa':'#ef8b70', .4)
    if(peeled) {
      ctx.strokeStyle='#ffccb0';ctx.lineWidth=3;ctx.lineCap='round'
      ctx.stroke(new Path2D('M -49 -72 Q -70 -34 -65 -8 M 58 59 Q 71 30 67 7 M -24 92 Q 0 102 24 92'))
    }
  } else if (id === 'broccoli') {
    shape(ctx, 'M -34 -4 L -47 130 Q 0 151 47 130 L 34 -4 Z', '#9dbb70')
    for (const [x,y,r,c] of [[-81,-39,60,'#44835a'],[80,-39,60,'#44835a'],[-45,-92,65,'#529768'],[43,-92,65,'#529768'],[0,-57,81,'#61a574']]) ellipse(ctx,x,y,r,r,c)
    ctx.strokeStyle = '#80a45d'; ctx.lineWidth = 4
    ctx.beginPath(); ctx.moveTo(-13,112); ctx.lineTo(-9,72); ctx.moveTo(15,116); ctx.lineTo(11,75); ctx.stroke()
  } else if (id === 'eggplant') {
    shape(ctx, 'M 18 -111 Q 96 -64 98 32 Q 102 139 -9 143 Q -119 139 -99 51 Q -83 1 -34 -49 Q -12 -73 18 -111 Z', '#7e65a2')
    shape(ctx, 'M 13 -106 Q 23 -142 48 -155 Q 62 -154 58 -143 Q 34 -129 34 -109 L 68 -81 L 24 -87 L -2 -61 L -8 -97 L -31 -112 Z', '#57905a')
    ellipse(ctx, -60, 57, 13, 37, '#a28aba', .4)
  } else if (id === 'egg') {
    ctx.fillStyle = '#e9c995'; ctx.fill(vegetableBody(id))
    ellipse(ctx,-37,-55,12,27,'#f6dfb4',.35)
    for (const [x,y] of [[-64,40],[68,18],[-32,90],[43,78],[-15,-98]]) ellipse(ctx,x,y,2,3,'#d5b17a')
  } else {
    leaves(ctx, -101)
    shape(ctx, 'M -83 -64 Q -92 -120 0 -114 Q 92 -120 83 -64 Q 73 80 12 142 L 17 162 Q -4 160 -11 141 Q -73 80 -83 -64 Z', '#f3eedb')
    ctx.strokeStyle = '#d8d6bc'; ctx.lineWidth = 4; ctx.lineCap = 'round'
    for (const y of [58,81,104]) { ctx.beginPath(); ctx.moveTo(-10,y); ctx.lineTo(10,y); ctx.stroke() }
  }
  ctx.restore()
  if(wedge) {
    const sector=tomatoSector(wedge.index,wedge.count)
    ctx.save();ctx.clip(sector.path);ctx.clip(vegetableBody('tomato'))
    ctx.strokeStyle='#ffb390';ctx.lineWidth=8;ctx.lineJoin='round'
    ctx.stroke(sector.path)
    const mid=sector.angle
    for(const angle of [sector.start+.15,sector.end-.15]) {
      for(const radius of [46,91]) ellipse(ctx,Math.cos(angle)*radius,10+Math.sin(angle)*radius,3,5,'#ffe4ac',angle)
    }
    ctx.restore()
    const radius=wedge.count===2?65:wedge.count===4?75:88
    ctx.translate(Math.cos(mid)*radius,10+Math.sin(mid)*radius)
    const scale=wedge.count===2?.57:wedge.count===4?.36:.25
    ctx.scale(scale,scale)
  }
  if (half) {
    const profile = cutProfiles[id]
    ctx.save()
    ctx.beginPath(); ctx.rect(half < 0 ? -250 : 0, -250, 250, 500); ctx.clip()
    ctx.clip(vegetableBody(id))
    ctx.strokeStyle = profile.cut; ctx.lineWidth = 14
    ctx.beginPath(); ctx.moveTo(0,profile.top); ctx.lineTo(0,profile.bottom); ctx.stroke()
    if (id === 'egg') {
      ellipse(ctx,half*7,33,25,43,'#f4b83f')
      ellipse(ctx,half*9,22,10,19,'#ffd56c')
    } else if (id === 'broccoli') {
      ctx.lineWidth = 5; ctx.lineCap = 'round'
      for (const y of [-100,-65,-30]) {
        ctx.beginPath(); ctx.moveTo(half*3,y+45); ctx.quadraticCurveTo(half*17,y+10,half*40,y); ctx.stroke()
      }
    } else if (id === 'tomato' || id === 'eggplant') {
      for (const y of [-62,-38,55,78]) {
        ellipse(ctx,half*(id === 'tomato'?19:14),y,3,6,id === 'tomato'?'#ffe4ac':'#b9b78c',half*.4)
      }
    } else {
      ctx.lineWidth = 2
      for (const y of [-75,45,75,105]) {
        ctx.beginPath(); ctx.moveTo(half*3,y); ctx.lineTo(half*15,y+7); ctx.stroke()
      }
    }
    ctx.restore()
    ctx.translate(half * profile.faceX * faceProgress, 0)
    const faceScale = 1 - (1-profile.faceScale)*faceProgress
    ctx.scale(faceScale,faceScale)
  }
  const faceY = id === 'broccoli' ? -37 : id === 'eggplant' ? 22 : -14
  ctx.translate(gaze.head.x * 8, faceY + gaze.head.y * 5)
  ellipse(ctx,-52,25,16,8,'#eea08a'); ellipse(ctx,52,25,16,8,'#eea08a')
  const blink = !scared && (happy || Math.sin(time * .85) > .996)
  for (const x of [-32,32]) {
    if (blink) {
      ctx.strokeStyle = '#323d31'; ctx.lineWidth = 5; ctx.lineCap = 'round'
      ctx.beginPath(); ctx.arc(x,5,12,Math.PI * 1.15,Math.PI * 1.85); ctx.stroke()
    } else {
      ellipse(ctx,x,0,24,30,'#fffbed')
      ellipse(ctx,x+gaze.look.x*11,gaze.look.y*12,11,15,'#30392e')
      ellipse(ctx,x+gaze.look.x*11-3,gaze.look.y*12-5,4,4,'#fffbed')
    }
  }
  ctx.strokeStyle = '#35412f'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'
  if (scared > .15) {
    ellipse(ctx,0,29,6,8,'#35412f')
    ctx.beginPath(); ctx.moveTo(-49,-39); ctx.lineTo(-25,-44); ctx.moveTo(25,-44); ctx.lineTo(49,-39); ctx.stroke()
  } else {
    ctx.beginPath(); ctx.arc(0,22,10,.15,Math.PI-.15); ctx.stroke()
  }
}
