import { potLayout } from './kitchen.js'
import { drawVegetable, tomatoSector } from './vegetables.js'

function oval(ctx,x,y,rx,ry,color) {ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()}
function text(ctx,label,x,y) {ctx.font='12px "Segoe UI","Microsoft YaHei",sans-serif';ctx.textAlign='center';ctx.fillStyle='#71806a';ctx.fillText(label,x,y)}

export class Recipe {
  eggIn=false;tomatoIn=false;startedAt=null;done=false;drag=null
  reset() {this.eggIn=false;this.tomatoIn=false;this.startedAt=null;this.done=false;this.drag=null}
  slots() {
    const size=Math.max(.18,Math.min(innerWidth/1150,(innerHeight-300)/620,.8))
    return {egg:{x:innerWidth*.23,y:innerHeight*.36,size},tomato:{x:innerWidth*.23,y:innerHeight*.57,size}}
  }
  begin(point,eggReady,tomatoReady) {
    if(this.startedAt!==null||this.done) return
    for(const [id,g] of Object.entries(this.slots())) {
      if((id==='egg'&&(!eggReady||this.eggIn))||(id==='tomato'&&(!tomatoReady||this.tomatoIn))) continue
      const dx=(point.x-g.x)/g.size,dy=(point.y-g.y)/g.size
      if((dx/175)**2+(dy/(id==='egg'?165:150))**2<1) {
        this.drag={id,point,offset:{x:point.x-g.x,y:point.y-g.y}};return
      }
    }
  }
  move(point) {if(this.drag) this.drag.point=point}
  drop(point,now) {
    if(!this.drag) return
    const p=potLayout(innerWidth,innerHeight),x=point.x-this.drag.offset.x,y=point.y-this.drag.offset.y
    if(((x-p.x)/(185*p.size))**2+((y-(p.y+128*p.size))/(125*p.size))**2<1) {
      if(this.drag.id==='egg') this.eggIn=true
      else this.tomatoIn=true
      if(this.eggIn&&this.tomatoIn) this.startedAt=now
    }
    this.drag=null
  }
  update(now) {if(this.startedAt!==null&&now-this.startedAt>=5000) this.done=true}
  message(tomatoReady) {
    if(this.done) return '番茄炒蛋出锅啦！一盘热乎乎的快乐。'
    if(this.startedAt!==null) return '滋啦滋啦，正在翻炒…马上就能装盘啦！'
    if(!tomatoReady&&!this.tomatoIn) return this.eggIn?'鸡蛋已下锅 · 选择番茄，先焯水去皮再切块。':'锅在招手！先把蛋液拖进锅里，再准备去皮番茄块。'
    if(this.eggIn) return '鸡蛋已下锅！再把番茄块拖进煎锅，一起炒。'
    if(this.tomatoIn) return '番茄已下锅！再把左边碗里的鸡蛋拖进去。'
    return '锅挑眉啦！把左边的蛋液和番茄块，分别拖进锅里。'
  }
  food(ctx,x,y,scale,now,cooking,gaze) {
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale)
    for(let i=0;i<14;i++) {
      const angle=i*2.4,r=23+Math.sqrt(i)*22
      const hop=cooking?Math.max(0,Math.sin(now*.005+i))*(i%3===0?34:9):0
      const px=Math.cos(angle)*r,py=Math.sin(angle)*r*.37-hop
      ctx.save();ctx.translate(px,py);ctx.rotate(Math.sin(angle)*.4+(cooking?Math.sin(now*.003+i)*.15:0))
      if(i%2===0) {
        ctx.fillStyle=i%4===0?'#ed6e4b':'#dc543c'
        ctx.fill(new Path2D('M -22 9 L -14 -16 Q 6 -22 25 7 Q 7 21 -22 9 Z'))
        ctx.strokeStyle='#ffb381';ctx.lineWidth=3;ctx.stroke(new Path2D('M -14 6 Q 2 15 18 6'))
      } else {
        ctx.fillStyle=i%3===0?'#f9d36a':'#edbb46'
        ctx.fill(new Path2D('M -25 0 Q -29 -18 -9 -14 Q 0 -27 13 -13 Q 32 -12 24 5 Q 29 23 8 17 Q -14 28 -19 11 Q -31 9 -25 0 Z'))
      }
      ctx.restore()
    }
    if(!cooking) {
      for(let i=0;i<8;i++) {ctx.save();ctx.translate(Math.cos(i*3)*85,Math.sin(i*3)*27);ctx.rotate(i);ctx.fillStyle='#6e9455';ctx.fillRect(-4,-2,8,4);ctx.restore()}
      for(const x of [-14,14]) {
        oval(ctx,x,-4,10,12,'#fffbed');oval(ctx,x+gaze.look.x*3,-4+gaze.look.y*3,4,6,'#35402d')
      }
      ctx.strokeStyle='#735428';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,10,7,.1,Math.PI-.1);ctx.stroke()
    }
    ctx.restore()
  }
  draw(ctx,now,gaze,egg,tomatoReady,tomatoPieces=2) {
    const p=potLayout(innerWidth,innerHeight),potY=p.y+128*p.size
    if(this.done) {
      const size=Math.min(innerWidth/540,(innerHeight-300)/360,1.6)
      const x=innerWidth/2,y=innerHeight*.45
      ctx.save();ctx.translate(x,y);ctx.scale(size,size)
      oval(ctx,0,37,190,56,'#dfe1d0');oval(ctx,0,10,190,70,'#fffdf1');oval(ctx,0,7,161,51,'#dfe9d8');oval(ctx,0,4,149,45,'#f4f4df')
      ctx.restore();this.food(ctx,x,y,size,now,false,gaze)
      ctx.save();ctx.strokeStyle='#c6cfc0';ctx.lineWidth=3;ctx.lineCap='round'
      for(const dx of [-50,0,50]) {ctx.beginPath();ctx.moveTo(x+dx*size,y-50*size);ctx.bezierCurveTo(x+(dx-12)*size,y-68*size,x+(dx+12)*size,y-85*size,x+dx*size,y-102*size);ctx.stroke()}
      ctx.restore();return
    }
    const slots=this.slots()
    for(const [id,g] of Object.entries(slots)) {
      const added=id==='egg'?this.eggIn:this.tomatoIn
      const ready=id==='egg'||tomatoReady
      let view=g
      if(this.drag?.id===id) view={...g,x:this.drag.point.x-this.drag.offset.x,y:this.drag.point.y-this.drag.offset.y}
      if(added) {text(ctx,id==='egg'?'✓ 鸡蛋已下锅':'✓ 番茄已下锅',g.x,g.y+15);continue}
      ctx.save();ctx.globalAlpha=ready?1:.4
      if(id==='egg') egg.draw(ctx,gaze,now,view)
      else {
        ctx.translate(view.x,view.y);ctx.scale(view.size,view.size)
        if(tomatoReady) for(let i=0;i<tomatoPieces;i++) {
          const sector=tomatoSector(i,tomatoPieces)
          ctx.save();ctx.translate(Math.cos(sector.angle)*30,Math.sin(sector.angle)*30)
          drawVegetable(ctx,'tomato',gaze,now/1000,false,{wedge:{index:i,count:tomatoPieces},peeled:true});ctx.restore()
        } else drawVegetable(ctx,'tomato',gaze,now/1000,false)
      }
      ctx.restore()
      if(!this.drag||this.drag.id!==id) text(ctx,id==='egg'?'把碗里的蛋液拖进锅':'番茄块'+(ready?' · 拖进锅':' · 先焯水去皮切块'),g.x,g.y+175*g.size)
    }
    if(this.startedAt!==null) {
      this.food(ctx,p.x,potY-7*p.size,p.size*.9,now,true,gaze)
      ctx.save();ctx.translate(p.x+75*p.size,potY-36*p.size);ctx.rotate(-.65+Math.sin(now*.005)*.3);ctx.scale(p.size,p.size)
      ctx.fillStyle='#af9165';ctx.fillRect(-7,-112,14,110);ctx.fillStyle='#cfb585';ctx.fill(new Path2D('M -26 -5 Q 0 -18 26 -5 L 20 34 Q 0 46 -20 34 Z'));ctx.restore()
    } else {
      if(this.eggIn) {oval(ctx,p.x-30*p.size,potY,67*p.size,25*p.size,'#f6d16b');oval(ctx,p.x-34*p.size,potY-5*p.size,19*p.size,15*p.size,'#eeb633')}
      if(this.tomatoIn) for(let i=0;i<4;i++) {oval(ctx,p.x+(i-1.5)*32*p.size,potY+(i%2?-15:10)*p.size,22*p.size,12*p.size,'#e96b4c')}
    }
  }
}
