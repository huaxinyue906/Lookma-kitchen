import { drawVegetable, vegetableBody } from './vegetables.js'
import { sceneLayout } from './kitchen.js'

function oval(ctx,x,y,rx,ry,color) {
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()
}
function fill(ctx,d,color) {ctx.fillStyle=color;ctx.fill(new Path2D(d))}

export class Egg {
  crackedAt=null
  scene='garden'
  reset() {this.crackedAt=null}
  crack(point,now) {
    if(this.crackedAt!==null) return false
    const g=sceneLayout(innerWidth,innerHeight,this.scene)
    const x=(point.x-g.x)/g.size,y=(point.y-g.y)/g.size
    const ctx=document.createElement('canvas').getContext('2d')
    if(!ctx.isPointInPath(vegetableBody('egg'),x,y)) return false
    this.crackedAt=now;return true
  }
  draw(ctx,gaze,now,override=null) {
    const view=override||sceneLayout(innerWidth,innerHeight,this.scene)
    const t=now/1000
    ctx.save();ctx.translate(view.x,view.y);ctx.scale(view.size,view.size)
    if(this.crackedAt===null) {
      ctx.translate(0,Math.sin(t*1.8)*3)
      drawVegetable(ctx,'egg',gaze,t,false)
    } else {
      const age=(now-this.crackedAt)/1000
      if(age<.28) {
        ctx.save();ctx.translate(Math.sin(age*90)*3,0)
        drawVegetable(ctx,'egg',gaze,t,false);ctx.restore()
        ctx.strokeStyle='#a8865e';ctx.lineWidth=4;ctx.lineJoin='round'
        ctx.stroke(new Path2D('M -92 12 L -64 -3 L -46 15 L -21 -5 L 0 14 L 25 -5 L 46 16 L 72 -2 L 96 14'))
      } else {
        const p=Math.min(1,(age-.28)/.85),ease=1-(1-p)**3
        // A shallow ceramic bowl appears to receive the raw egg.
        ctx.save();ctx.globalAlpha=Math.min(1,p*4)
        oval(ctx,0,158,149,14,'#dedbcb')
        fill(ctx,'M -171 48 Q -155 152 0 157 Q 155 152 171 48 Z','#aac8c0')
        oval(ctx,0,47,172,60,'#e0eae0')
        oval(ctx,0,47,156,48,'#90b6ab')
        // Translucent albumen with a glossy edge stays distinct from the yolk.
        ctx.save();ctx.globalAlpha=.83
        oval(ctx,0,47,140,39,'#f4edcd')
        oval(ctx,-31,38,93,24,'#fff9df');ctx.restore()
        ctx.strokeStyle='#fffbed';ctx.lineWidth=3
        ctx.beginPath();ctx.ellipse(-16,44,117,29,0,.2,2.8);ctx.stroke()
        const drop=-65*(1-ease)
        ctx.save();ctx.translate(gaze.head.x*3,drop)
        oval(ctx,0,33,48+Math.sin(p*Math.PI)*7,41,'#edb333')
        oval(ctx,-14,16,12,6,'#ffda75')
        ctx.save();ctx.translate(0,29);ctx.scale(.45,.45)
        for(const x of [-32,32]) {
          oval(ctx,x,0,22,27,'#fffbed')
          oval(ctx,x+gaze.look.x*9,gaze.look.y*10,10,13,'#35402d')
          oval(ctx,x+gaze.look.x*9-3,gaze.look.y*10-4,3,3,'#fffbed')
        }
        ctx.strokeStyle='#735428';ctx.lineWidth=3;ctx.lineCap='round'
        ctx.beginPath();ctx.arc(0,24,9,.1,Math.PI-.1);ctx.stroke()
        ctx.restore();ctx.restore()
        // Front rim is drawn last to contain the egg white inside the bowl.
        ctx.strokeStyle='#dce8dc';ctx.lineWidth=7
        ctx.beginPath();ctx.ellipse(0,47,168,58,0,0,Math.PI);ctx.stroke()
        ctx.strokeStyle='#c7dbcf';ctx.lineWidth=3
        ctx.beginPath();ctx.moveTo(-110,113);ctx.quadraticCurveTo(0,155,110,113);ctx.stroke()
        ctx.restore()
        // Two empty shells separate above the bowl, with a jagged broken edge.
        for(const side of [-1,1]) {
          ctx.save();ctx.translate(side*112*ease,-40-65*ease)
          ctx.rotate(side*.45*ease);ctx.scale(1-.52*ease,1-.52*ease)
          ctx.beginPath();ctx.rect(side<0?-230:0,-180,230,350);ctx.clip()
          ctx.fillStyle='#e9c995';ctx.fill(vegetableBody('egg'))
          ctx.strokeStyle='#fff0ce';ctx.lineWidth=7
          ctx.stroke(new Path2D('M 0 -132 L -4 -105 L 5 -82 L -5 -59 L 5 -34 L -5 -10 L 4 16 L -4 42 L 5 68 L -4 94 L 0 135'))
          ctx.restore()
        }
      }
    }
    ctx.restore()
  }
}
