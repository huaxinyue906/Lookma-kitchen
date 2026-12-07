import { sceneLayout, potLayout } from './kitchen.js'
import { vegetableBody } from './vegetables.js'

export class TomatoPrep {
  startedAt=0
  blanchAt=null
  peeled=false
  inPot=false
  dragging=false
  point=null
  offset=null
  activate(now) { if(!this.startedAt) this.startedAt=now }
  reset(now) {
    this.startedAt=now;this.blanchAt=null;this.peeled=false;this.inPot=false;this.cancel()
  }
  cancel() {this.dragging=false;this.point=null}
  begin(point) {
    if(this.peeled||this.inPot) return
    const g=sceneLayout(innerWidth,innerHeight,'boil')
    const ctx=document.createElement('canvas').getContext('2d')
    if(!ctx.isPointInPath(vegetableBody('tomato'),(point.x-g.x)/g.size,(point.y-g.y)/g.size)) return
    this.offset={x:point.x-g.x,y:point.y-g.y};this.point=point;this.dragging=true
  }
  move(point) {if(this.dragging) this.point=point}
  drop(point) {
    if(!this.dragging) return
    const p=potLayout(innerWidth,innerHeight),waterY=p.y+128*p.size
    const center={x:point.x-this.offset.x,y:point.y-this.offset.y}
    if(((center.x-p.x)/(175*p.size))**2+((center.y-waterY)/(110*p.size))**2<1) this.inPot=true
    this.cancel()
  }
  update(now,cut) {
    const boiling=now-this.startedAt>=3000
    if(this.inPot&&boiling&&this.blanchAt===null) this.blanchAt=now
    if(this.blanchAt!==null&&now-this.blanchAt>=3000) {
      this.peeled=true;this.inPot=false
    }
    cut.peeled=this.peeled
    cut.viewOverride=null
    if(!this.peeled) {
      const g=sceneLayout(innerWidth,innerHeight,'boil'),p=potLayout(innerWidth,innerHeight)
      if(this.dragging) cut.viewOverride={x:this.point.x-this.offset.x,y:this.point.y-this.offset.y,size:g.size}
      else if(this.inPot) cut.viewOverride={x:p.x,y:p.y+128*p.size-30*g.size,size:g.size*.75}
    }
    let text
    if(this.peeled) text='焯好去皮啦！现在按住划过番茄，切成 2、4、8 块。'
    else if(this.blanchAt!==null) text=`正在焯水… ${Math.min(3,Math.floor((now-this.blanchAt)/1000)+1)} / 3 秒，马上自动去皮`
    else if(this.inPot) text='番茄已入锅，等水沸腾就开始焯水。'
    else if(boiling) text='水开啦！看锅在招手——把番茄拖进水里吧。'
    else text=`锅正在看着你，等水烧开… ${Math.max(1,Math.ceil((3000-(now-this.startedAt))/1000))} 秒`
    return {boiling,inviting:boiling&&!this.inPot&&!this.peeled,text}
  }
}
