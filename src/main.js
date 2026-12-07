import { Camera } from './camera.js'
import { layout } from './eyes.js'
import { Look } from './look.js'
import { pt } from './math.js'
import { vegetables } from './vegetables.js'
import { VegetableCut } from './slicing.js'
import { Kitchen, sceneLayout, potLayout } from './kitchen.js'
import { Egg } from './egg.js'
import { TomatoPrep } from './tomato-prep.js'
import { Recipe } from './recipe.js'

const canvas = document.getElementById('stage')
const ctx = canvas.getContext('2d')
const cameraButton = document.getElementById('camera')
const previewButton = document.getElementById('preview')
const status = document.getElementById('status')

const camera = new Camera()
const look = new Look()
const mouse = { point: null }
let showPreview = false
let selected = vegetables[0]
let scene = 'garden'
const kitchen = new Kitchen()
const egg = new Egg()
const tomatoPrep = new TomatoPrep()
const recipe = new Recipe()
const recipeActive=()=>scene==='fry'&&egg.crackedAt!==null
const tomatoReady=()=>tomatoPrep.peeled&&cuts.get('tomato').pieces>=2
const cuts = new Map(vegetables.map(vegetable => [vegetable.id,new VegetableCut(vegetable.id)]))
let cutting = cuts.get(selected.id)
canvas.style.cursor = 'crosshair'
const subtitle = document.getElementById('subtitle')
const sceneChoices = document.getElementById('scenes')
function changeScene(id) {
  recipe.drag=null;tomatoPrep.cancel()
  cutting.end(); scene=id
  for(const cut of cuts.values()) cut.scene=scene
  egg.scene=scene
  for(const button of sceneChoices.children) button.setAttribute('aria-pressed',String(button.dataset.scene===scene))
  document.getElementById('scene-description').textContent=id==='garden'?'菜园里，陪你待一会儿':id==='fry'?'煎锅也在偷偷看着你':'一锅清水，轻轻荡漾'
}
for (const [id,name] of [['garden','菜园'],['fry','煎锅'],['boil','清水煮锅']]) {
  const button = document.createElement('button')
  button.textContent = name
  button.dataset.scene=id
  button.setAttribute('aria-pressed',String(id === scene))
  button.addEventListener('click', () => {
    changeScene(id)
  })
  sceneChoices.append(button)
}
const resetButton = document.createElement('button')
const dishReset=document.createElement('button')
dishReset.textContent='再做一盘';dishReset.hidden=true
dishReset.addEventListener('click',()=>{
  recipe.reset();egg.reset();tomatoPrep.reset(performance.now());cuts.get('tomato').reset()
  changeScene(selected.id==='tomato'?'boil':'garden');document.getElementById('name').textContent=selected.name
})
document.getElementById('controls').prepend(dishReset)
resetButton.textContent = '重新长成一颗'
resetButton.hidden = true
resetButton.addEventListener('click', () => {
  if(selected.id==='egg'||selected.id==='tomato') recipe.reset()
  if(selected.id==='tomato') {
    cutting.reset();tomatoPrep.reset(performance.now());changeScene('boil')
    return
  }
  if(selected.id==='egg') {
    egg.reset(); resetButton.hidden=true
    subtitle.textContent='点一下鸡蛋 · 敲开后让蛋黄蛋清落进碗里'
    return
  }
  cutting.reset(); resetButton.hidden = true
  subtitle.textContent = '按住鼠标划过我 · 靠近时我会害怕哦'
})
document.getElementById('controls').prepend(resetButton)
const choices = document.getElementById('characters')
for (const vegetable of vegetables) {
  const button = document.createElement('button')
  button.textContent = vegetable.name
  button.style.setProperty('--accent', vegetable.color)
  button.setAttribute('aria-pressed', String(vegetable === selected))
  button.addEventListener('click', () => {
    selected = vegetable
    cutting.end()
    cutting = cuts.get(vegetable.id)
    tomatoPrep.cancel()
    if(vegetable.id==='tomato') {
      tomatoPrep.activate(performance.now());changeScene('boil')
    }
    resetButton.hidden = vegetable.id==='egg' ? egg.crackedAt===null : cutting.splitAt === null
    resetButton.textContent=vegetable.id==='egg'?'换一颗完整鸡蛋':'重新长成一颗'
    if(vegetable.id==='tomato') resetButton.textContent='重新焯一颗番茄'
    canvas.style.cursor=vegetable.id==='egg'?'pointer':'crosshair'
    document.querySelector('.hint').textContent=vegetable.id==='egg'?'点击鸡蛋敲开 · 蛋黄眼睛会跟随你':'移动鼠标看看 · 按住拖动切开蔬菜'
    for (const other of choices.children) other.setAttribute('aria-pressed', String(other === button))
    document.getElementById('name').textContent = vegetable.name
    subtitle.textContent = cutting.splitAt === null ? '按住鼠标划过我 · 靠近时我会害怕哦' : '一半一半，各自眨眨眼看着你。'
  })
  choices.append(button)
}
canvas.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return
  mouse.point = pt(e.clientX,e.clientY)
  if(recipeActive()) {
    canvas.setPointerCapture(e.pointerId)
    recipe.begin(mouse.point,true,tomatoReady());return
  }
  if(selected.id==='tomato'&&!tomatoPrep.peeled) {
    canvas.setPointerCapture(e.pointerId);tomatoPrep.begin(mouse.point);return
  }
  if(selected.id==='egg') {
    if(egg.crack(mouse.point,performance.now())) resetButton.hidden=false
    return
  }
  canvas.setPointerCapture(e.pointerId)
  cutting.start(mouse.point,performance.now())
})
const endCut = () => {cutting.end();tomatoPrep.cancel();recipe.drag=null}
canvas.addEventListener('pointerup',(e)=>{
  if(recipeActive()) {recipe.drop(pt(e.clientX,e.clientY),performance.now());return}
  if(selected.id==='tomato'&&!tomatoPrep.peeled) tomatoPrep.drop(pt(e.clientX,e.clientY))
  cutting.end()
})
canvas.addEventListener('pointercancel',endCut)
canvas.addEventListener('lostpointercapture',endCut)
addEventListener('blur',endCut)

// ———— 输入 ————

canvas.addEventListener('pointermove', (e) => {
  mouse.point = pt(e.clientX,e.clientY)
  if(recipeActive()) {recipe.move(mouse.point);return}
  if(selected.id==='tomato'&&!tomatoPrep.peeled) {tomatoPrep.move(mouse.point);return}
  if (selected.id!=='egg' && cutting.move(mouse.point,performance.now())) {
    resetButton.hidden = false
    subtitle.textContent = '一半一半，各自眨眨眼看着你。'
  }
})
canvas.addEventListener('pointerleave', () => (mouse.point = null))

cameraButton.addEventListener('click', async () => {
  if (camera.running) {
    camera.stop()
    cameraButton.textContent = '开启摄像头'
    previewButton.hidden = true
    status.textContent = ''
    return
  }
  cameraButton.disabled = true
  status.textContent = '正在启动摄像头…'
  try {
    await camera.start()
    cameraButton.textContent = '关闭摄像头'
    previewButton.hidden = false
    status.textContent = ''
  } catch (error) {
    const messages = {
      NotAllowedError: '摄像头权限被阻止：请允许浏览器访问摄像头；若提示系统拒绝，请在 Windows「设置 → 隐私和安全性 → 相机」中开启摄像头访问及桌面应用访问。内置预览无法使用时，请用 Edge 或 Chrome 打开本页。',
      NotFoundError: '没有找到摄像头，请检查摄像头是否已连接。',
      NotReadableError: '摄像头无法读取，可能被其他应用占用，请关闭视频会议或相机应用后重试。',
      SecurityError: '浏览器限制了摄像头访问，请用 Edge 或 Chrome 打开本地网页。'
    }
    status.textContent = messages[error.name] || `摄像头没有启动：${error.message}`
  }
  cameraButton.disabled = false
})

previewButton.addEventListener('click', () => {
  showPreview = !showPreview
  previewButton.textContent = showPreview ? '隐藏画面' : '显示画面'
})

// ———— 看向哪里 ————
// 这里是唯一的“决策”：有人脸就看人脸，没有就看鼠标，都没有就看正前方。
// 工作坊里设计的机制（规则、状态机、分类模型、大模型……）从这里接入：
// 根据 inputs 决定 target，也可以改 style 或 pupilSize 来表达状态。

function decide(inputs) {
  const face = inputs.faces[0]
  if (face) {
    // 画面未镜像：人在画面左边，其实站在屏幕的右边。
    const gain = 1.6
    return pt((0.5 - face.x) * 2 * gain, (face.y - 0.5) * 2 * gain)
  }
  if (inputs.mouse) {
    const dx = inputs.mouse.x - inputs.center.x,
      dy = inputs.mouse.y - inputs.center.y
    const k = 0.95 / Math.max(Math.hypot(dx, dy), 260 * inputs.scale)
    return pt(dx * k, dy * k)
  }
  return pt()
}

// ———— 每帧 ————

function resize() {
  const dpr = window.devicePixelRatio || 1
  canvas.width = Math.round(innerWidth * dpr)
  canvas.height = Math.round(innerHeight * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}
addEventListener('resize', resize)
resize()

function frame(now) {
  const t = now / 1000
  const w = innerWidth,
    h = innerHeight
  const stage = layout(w, h)

  const inputs = {
    time: t,
    faces: camera.detect(now),
    mouse: mouse.point,
    center: pt(sceneLayout(w,h,scene).x,sceneLayout(w,h,scene).y),
    scale: stage.a
  }
  const gaze = look.update(decide(inputs), t)

  ctx.fillStyle = '#f4f1e7'
  ctx.fillRect(0, 0, w, h)
  const view = sceneLayout(w,h,scene)
  const size = view.size
  const potView=potLayout(w,h)
  const cooking=recipeActive()
  recipe.update(now)
  const prep=selected.id==='tomato'?tomatoPrep.update(now,cutting):{}
  if(cooking) {prep.inviting=!recipe.done&&recipe.startedAt===null;prep.boiling=false}
  for(const button of sceneChoices.children) button.disabled=selected.id==='tomato'&&!tomatoPrep.peeled&&button.dataset.scene!=='boil'
  if(selected.id==='tomato') {
    resetButton.hidden=false
    canvas.style.cursor=tomatoPrep.peeled?'crosshair':tomatoPrep.dragging?'grabbing':'grab'
    document.querySelector('.hint').textContent=tomatoPrep.peeled?'去皮番茄 · 按住拖动继续切块':'先焯水再切 · 按住番茄拖进锅里'
  }
  if(!(cooking&&recipe.done)) {
    kitchen.draw(ctx,scene,'back',potView,now,mouse.point,inputs.faces,prep)
    if(!(selected.id==='tomato'&&tomatoPrep.inPot)) kitchen.draw(ctx,scene,'front',potView,now,mouse.point,inputs.faces,prep)
  }
  dishReset.hidden=!cooking||!recipe.done
  document.getElementById('name').textContent=cooking?(recipe.done?'番茄炒蛋':'今天做一道番茄炒蛋'):selected.name
  if(cooking) {
    resetButton.hidden=true
    canvas.style.cursor=recipe.drag?'grabbing':'grab'
    document.querySelector('.hint').textContent=recipe.done?'开饭啦 · 点击「再做一盘」重新开始':'拖动左边的食材入锅 · 两样齐了自动翻炒'
    recipe.draw(ctx,now,gaze,egg,tomatoReady(),cuts.get('tomato').pieces)
    subtitle.textContent=recipe.message(tomatoReady())
  } else {
  ctx.save()
  ctx.translate(view.x, view.y + 162 * size)
  ctx.scale(size, size * .2)
  ctx.beginPath(); ctx.arc(0, 0, 94, 0, Math.PI * 2)
  ctx.fillStyle = '#dce0cf'; ctx.fill()
  ctx.restore()
  if(selected.id==='egg') {
    resetButton.hidden=egg.crackedAt===null
    egg.draw(ctx,gaze,now)
    subtitle.textContent=egg.crackedAt===null?'点一下鸡蛋 · 敲开后让蛋黄蛋清落进碗里':'蛋壳敲开啦，碗里是生蛋黄和蛋清。'
  } else {
    const fear = cutting.draw(ctx,gaze,now,mouse.point,inputs.faces)
    if (cutting.splitAt === null) subtitle.textContent = fear > .2 ? '呜…刀刀靠近了，瑟瑟发抖！' : '按住鼠标划过我 · 靠近时我会害怕哦'
    if(selected.id==='tomato' && cutting.pieces>1) subtitle.textContent = (cutting.pieces<8 ? `现在是 ${cutting.pieces} 块 · 再划一刀，切成 ${cutting.pieces*2} 块` : '切成 8 块啦！每一块都在看着你。')+(egg.crackedAt!==null?' · 也可以点「煎锅」和鸡蛋一起炒。':'')
    if(selected.id==='tomato'&&cutting.pieces===1) subtitle.textContent=prep.text
  }
  if(selected.id==='tomato'&&tomatoPrep.inPot) kitchen.draw(ctx,scene,'front',potView,now,mouse.point,inputs.faces,prep)
  }
  if (showPreview && camera.running) drawPreview(inputs.faces, w, h)

  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

// 右下角的摄像头画面和人脸框，用来检查检测结果。画面镜像显示，方便对照自己。
function drawPreview(faces, w, h) {
  const vw = 200,
    vh = 150,
    x = w - vw - 16,
    y = h - vh - 16
  ctx.save()
  ctx.translate(x + vw, y)
  ctx.scale(-1, 1)
  ctx.drawImage(camera.video, 0, 0, vw, vh)
  ctx.strokeStyle = '#7CFFB2'
  ctx.lineWidth = 2
  for (const f of faces)
    ctx.strokeRect((f.x - f.width / 2) * vw, (f.y - f.height / 2) * vh, f.width * vw, f.height * vh)
  ctx.restore()
}
