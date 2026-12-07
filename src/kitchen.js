import { Look } from './look.js'
import { pt } from './math.js'

export function sceneLayout(width,height,scene='garden') {
  if (scene === 'garden') return { x:width/2,y:height*.48,size:Math.max(.2,Math.min(width/520,(height-260)/400,1.35)) }
  return { x:width*.27,y:height*.45,size:Math.max(.2,Math.min(width/950,(height-300)/440,1.05)) }
}
export function potLayout(width,height) {
  const size=Math.max(.16,Math.min(width/1100,(height-300)/500,1.05))
  return { x:width*.70,y:height*.45-65*size,size }
}
function oval(ctx,x,y,rx,ry,color) {
  ctx.fillStyle=color; ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2); ctx.fill()
}
function path(ctx,d,color) { ctx.fillStyle=color; ctx.fill(new Path2D(d)) }

export class Kitchen {
  look = new Look()
  draw(ctx,scene,layer,view,now,mouse,faces,{boiling=false,inviting=false}={}) {
    if (scene === 'garden') return
    const t=now/1000, {x,y,size}=view, potY=y+128*size
    const face=faces[0], eyeY=potY+(scene==='boil'?77:39)*size
    const dx=mouse?mouse.x-x:0,dy=mouse?mouse.y-eyeY:0,k=Math.max(170*size,Math.hypot(dx,dy))
    const gaze=this.look.update(face?pt((.5-face.x)*3.2,(face.y-.5)*3.2):pt(dx/k,dy/k),t)
    ctx.save(); ctx.translate(x,potY); ctx.scale(size,size)
    if(layer==='back') {
      // Counter and little stove anchor both vessels in the same kitchen.
      oval(ctx,0,151,230,22,'#dedac9')
      path(ctx,'M -177 114 Q -177 103 -164 103 L 164 103 Q 177 103 177 114 L 177 140 Q 177 150 164 150 L -164 150 Q -177 150 -177 140 Z','#d5c8b3')
      oval(ctx,0,110,147,17,'#817766')
      oval(ctx,0,110,114,9,'#b8ab94')
      oval(ctx,140,129,6,6,'#736d5b')
      if(scene==='fry') {
        ctx.save(); ctx.translate(172,-4); ctx.rotate(-.22)
        path(ctx,'M 0 -17 L 103 -17 Q 117 -17 117 -4 Q 117 9 103 9 L 0 9 Z','#686d61')
        oval(ctx,99,-4,5,4,'#e3dfd0'); ctx.restore()
        oval(ctx,0,6,175,75,'#50594d')
        oval(ctx,0,-3,164,66,'#79816d')
        oval(ctx,0,-5,150,56,'#424e40')
        oval(ctx,-22,-12,104,30,'#59654d')
        ctx.strokeStyle='#aeb37c'; ctx.lineWidth=2
        ctx.beginPath(); ctx.ellipse(-25,-11,79,20,-.08,.1,2.8); ctx.stroke()
      } else {
        ctx.strokeStyle='#737f70'; ctx.lineWidth=15; ctx.lineCap='round'
        for(const side of [-1,1]) {
          ctx.beginPath(); ctx.moveTo(side*157,22); ctx.lineTo(side*203,22); ctx.quadraticCurveTo(side*222,43,side*188,51); ctx.lineTo(side*166,51); ctx.stroke()
        }
        oval(ctx,0,-1,171,64,'#a7b9a0')
        oval(ctx,0,-3,156,51,'#485e53')
        oval(ctx,0,0,148,45,'#9bcbd0')
        oval(ctx,-12,-5,117,30,'#b8dcdb')
        ctx.save(); ctx.beginPath(); ctx.ellipse(0,0,146,43,0,0,Math.PI*2); ctx.clip()
        ctx.strokeStyle='#e6f6eb'; ctx.lineWidth=2
        for(let i=0;i<6;i++) {
          const bx=-117+i*45, by=Math.sin(t*1.6+i)*13
          ctx.beginPath(); ctx.ellipse(bx,by,10+Math.sin(t+i)*3,4,0,0,Math.PI*2); ctx.stroke()
        }
        ctx.restore()
        if(boiling) {
          ctx.strokeStyle='#eafaf4';ctx.lineWidth=2
          for(let i=0;i<15;i++) {
            const phase=(t*.9+i*.173)%1,bx=Math.sin(i*8.1)*122,by=24-phase*53
            ctx.globalAlpha=.35+Math.sin(phase*Math.PI)*.6
            ctx.beginPath();ctx.arc(bx,by,3+phase*5,0,Math.PI*2);ctx.stroke()
          }
          ctx.globalAlpha=.5;ctx.lineWidth=5;ctx.lineCap='round'
          for(const sx of [-75,0,75]) {
            ctx.beginPath();ctx.moveTo(sx,-48);ctx.bezierCurveTo(sx-18,-72,sx+20+Math.sin(t*3)*8,-99,sx,-125);ctx.stroke()
          }
          ctx.globalAlpha=1
        }
      }
    } else {
      if(scene==='fry') {
        path(ctx,'M -172 7 Q -157 96 0 102 Q 157 96 172 7 Q 128 57 0 60 Q -128 57 -172 7 Z','#596550')
        ctx.strokeStyle='#899278'; ctx.lineWidth=5; ctx.beginPath(); ctx.ellipse(0,0,171,66,0,0,Math.PI); ctx.stroke()
      } else {
        path(ctx,'M -169 0 L -149 96 Q -144 129 0 132 Q 144 129 149 96 L 169 0 Q 128 50 0 53 Q -128 50 -169 0 Z','#839c7e')
        path(ctx,'M -145 40 L -132 93 Q -130 106 -107 108 L -118 48 Z','#a3b99a')
        ctx.strokeStyle='#cfdfbf'; ctx.lineWidth=5; ctx.beginPath(); ctx.ellipse(0,0,168,59,0,0,Math.PI); ctx.stroke()
      }
      if(inviting) {
        // A friendly beckoning hand and lifted brows invite the next action.
        ctx.save();ctx.translate(-185,1+Math.sin(t*5)*9);ctx.rotate(Math.sin(t*5)*.18)
        ctx.strokeStyle='#839c7e';ctx.lineWidth=13;ctx.lineCap='round'
        ctx.beginPath();ctx.moveTo(24,66);ctx.quadraticCurveTo(-15,42,-12,1);ctx.stroke()
        oval(ctx,-12,-3,17,19,'#a3b99a')
        ctx.strokeStyle='#d5e3c9';ctx.lineWidth=5
        ctx.beginPath();ctx.moveTo(-16,-5);ctx.quadraticCurveTo(-27,-38,-5,-34);ctx.stroke();ctx.restore()
      }
      ctx.translate(gaze.head.x*5,(scene==='boil'?81:44)+gaze.head.y*3-(inviting?Math.sin(t*4)*2:0))
      for(const eyeX of [-30,30]) {
        oval(ctx,eyeX,0,19,22,'#fffbed')
        oval(ctx,eyeX+gaze.look.x*7,gaze.look.y*8,8,11,'#30392e')
        oval(ctx,eyeX+gaze.look.x*7-2,gaze.look.y*8-4,3,3,'#fffbed')
      }
      oval(ctx,-58,16,10,5,'#d7ab8c'); oval(ctx,58,16,10,5,'#d7ab8c')
      ctx.strokeStyle='#354831'; ctx.lineWidth=3; ctx.lineCap='round'
      if(inviting) {
        ctx.lineWidth=5
        ctx.stroke(new Path2D('M -48 -31 Q -30 -43 -13 -32 M 13 -32 Q 30 -43 48 -31'))
        path(ctx,'M -14 15 Q 0 39 14 15 Z','#354831')
        oval(ctx,0,25,6,3,'#dca493')
      } else { ctx.beginPath(); ctx.arc(0,15,9,.12,Math.PI-.12); ctx.stroke() }
    }
    ctx.restore()
  }
}
