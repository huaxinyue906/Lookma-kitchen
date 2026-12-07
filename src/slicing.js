import { drawVegetable, vegetableBody, cutProfiles, tomatoSector } from './vegetables.js'
import { Look } from './look.js'
import { pt } from './math.js'
import { sceneLayout } from './kitchen.js'

export class VegetableCut {
  viewOverride=null
  peeled=false
  scene = 'garden'
  constructor(id) {
    this.id = id
    this.body = vegetableBody(id)
    this.hitContext = document.createElement('canvas').getContext('2d')
  }
  splitAt = null
  pieces = 1
  dragging = false
  trail = []
  stroke = null
  looks = Array.from({length:8},()=>new Look())
  reset() {
    this.splitAt = null; this.dragging = false; this.trail = []; this.stroke = null
    this.pieces = 1
  }
  geometry() {
    if(this.viewOverride) return this.viewOverride
    return sceneLayout(innerWidth,innerHeight,this.scene)
  }
  local(point) {
    const g = this.geometry()
    return pt((point.x - g.x) / g.size, (point.y - g.y) / g.size)
  }
  inside(p) {
    if(this.id==='tomato' && this.pieces>1) {
      for(let i=0;i<this.pieces;i++) {
        const sector=tomatoSector(i,this.pieces), gap=this.pieces===2?38:32
        const x=p.x-Math.cos(sector.angle)*gap,y=p.y-Math.sin(sector.angle)*gap
        if(this.hitContext.isPointInPath(this.body,x,y) && this.hitContext.isPointInPath(sector.path,x,y)) return true
      }
      return false
    }
    return this.hitContext.isPointInPath(this.body,p.x,p.y)
  }
  start(point, now) {
    if (this.splitAt !== null && (this.id!=='tomato' || this.pieces>=8 || now-this.splitAt<800)) return
    this.dragging = true; this.trail = [{...point, time:now}]
    this.stroke = { last:point, entered:false, distance:0, inner:false }
  }
  move(point, now) {
    if (!this.dragging || !this.stroke) return false
    const stroke = this.stroke, a = this.local(stroke.last), b = this.local(point)
    const distance = Math.hypot(b.x-a.x,b.y-a.y)
    const steps = Math.max(1, Math.ceil(distance / 3))
    for (let i=1;i<=steps;i++) {
      const p = pt(a.x+(b.x-a.x)*i/steps, a.y+(b.y-a.y)*i/steps)
      if (this.inside(p)) {
        stroke.entered = true; stroke.distance += distance/steps
        if ((this.id==='tomato' && this.pieces>1) || (Math.abs(p.x)<60 && p.y>-110 && p.y<95)) stroke.inner = true
      } else if (stroke.entered) {
        if (stroke.distance>(this.id==='tomato'&&this.pieces>1?28:55) && stroke.inner) {
          this.pieces=Math.min(8,this.pieces*2)
          this.splitAt = now; this.dragging = false; this.stroke = null
          this.trail.push({...point,time:now}); return true
        }
        stroke.entered = false; stroke.distance = 0; stroke.inner = false
      }
    }
    stroke.last = point
    this.trail.push({...point,time:now})
    this.trail = this.trail.slice(-80)
    return false
  }
  end() { this.dragging = false; this.stroke = null }
  draw(ctx, gaze, now, mouse, faces) {
    const g = this.geometry(), t = now/1000
    const split = this.splitAt !== null
    const age = split ? (now-this.splitAt)/1000 : 0
    const p = Math.min(1,age/.8), ease = 1-(1-p)**3
    let fear = 0
    if (mouse && this.dragging) {
      const q = this.local(mouse)
      fear = Math.max(0,1-Math.max(0,Math.hypot(q.x,q.y+25)-100)/100)
    }
    const draw = (x,y,scale,rotation,look,options={}) => {
      ctx.save(); ctx.translate(x,y); ctx.rotate(rotation); ctx.scale(scale,scale)
      drawVegetable(ctx,this.id,look,t,false,{...options,peeled:this.peeled}); ctx.restore()
    }
    if (!split) {
      draw(g.x+Math.sin(now*.09)*fear*5*g.size,g.y+Math.sin(t*1.8)*4,g.size,
        Math.sin(now*.065)*fear*.035,gaze,{scared:fear})
    } else if(this.id==='tomato') {
      for(let i=0;i<this.pieces;i++) {
        const sector=tomatoSector(i,this.pieces),gap=(this.pieces===2?38:32)*ease
        const x=g.x+Math.cos(sector.angle)*gap*g.size,y=g.y+Math.sin(sector.angle)*gap*g.size
        const radius=this.pieces===2?65:this.pieces===4?75:88
        const eyeX=x+Math.cos(sector.angle)*radius*g.size,eyeY=y+(10+Math.sin(sector.angle)*radius)*g.size
        const dx=mouse?mouse.x-eyeX:0,dy=mouse?mouse.y-eyeY:0,k=Math.max(180*g.size,Math.hypot(dx,dy))
        const face=faces[0]
        const target=face?pt((.5-face.x)*3.2,(face.y-.5)*3.2):pt(dx/k,dy/k)
        draw(x+Math.sin(now*.09+i)*fear*3*g.size,y,g.size,0,this.looks[i].update(target,t),
          {wedge:{index:i,count:this.pieces},scared:fear})
      }
    } else {
      for (let i=0;i<2;i++) {
        const side = i===0 ? -1 : 1
        const x=g.x+side*38*g.size*ease, y=g.y+Math.sin(t*1.8+i)*4- Math.sin(p*Math.PI)*18*g.size
        const size=g.size
        const eyeX=x+side*cutProfiles[this.id].faceX*size
        const face=faces[0]
        const target=face ? pt((.5-face.x)*3.2,(face.y-.5)*3.2) : mouse ?
          pt((mouse.x-eyeX)/Math.max(180*g.size,Math.hypot(mouse.x-eyeX,mouse.y-y)),
            (mouse.y-y)/Math.max(180*g.size,Math.hypot(mouse.x-eyeX,mouse.y-y))) : pt()
        const childGaze = this.looks[i].update(target,t)
        draw(x,y,size,side*.035*ease,childGaze,{half:side,faceProgress:ease})
      }
    }
    this.trail=this.trail.filter(point=>now-point.time<350)
    if (this.trail.length>1) {
      ctx.save(); ctx.lineWidth=4; ctx.lineCap='round'; ctx.lineJoin='round'
      ctx.strokeStyle='#b3c59d'; ctx.shadowColor='#fff'; ctx.shadowBlur=9
      ctx.beginPath(); this.trail.forEach((point,i)=>i?ctx.lineTo(point.x,point.y):ctx.moveTo(point.x,point.y))
      ctx.stroke(); ctx.restore()
    }
    if (this.dragging && mouse) {
      ctx.save(); ctx.translate(mouse.x,mouse.y); ctx.rotate(-.6)
      ctx.fillStyle='#fcfdf7'; ctx.strokeStyle='#829376'; ctx.lineWidth=2
      ctx.beginPath(); ctx.moveTo(0,-37); ctx.quadraticCurveTo(20,-16,8,10); ctx.lineTo(-4,10); ctx.closePath(); ctx.fill(); ctx.stroke()
      ctx.fillStyle='#77664f'; ctx.fillRect(-4,10,12,23); ctx.restore()
    }
    return fear
  }
}
