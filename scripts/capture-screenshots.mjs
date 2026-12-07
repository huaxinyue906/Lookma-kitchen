import { chromium } from 'playwright'
import http from 'node:http'
import fs from 'node:fs/promises'
import path from 'node:path'

const root=process.cwd()
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.wasm':'application/wasm'}
const server=http.createServer(async(req,res)=>{
  try {
    let file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname)
    if(file===root)file=path.join(root,'index.html')
    if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}
    const data=await fs.readFile(file)
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(data)
  }catch{res.writeHead(404);res.end()}
})
await new Promise(resolve=>server.listen(4173,'127.0.0.1',resolve))
const browser=await chromium.launch()
try {
  const page=await browser.newPage({viewport:{width:1280,height:900},deviceScaleFactor:1})
  await fs.mkdir('docs/screenshots',{recursive:true})
  await page.goto('http://127.0.0.1:4173/')
  await page.getByRole('button',{name:'胡萝卜',exact:true}).waitFor()
  await page.mouse.move(840,360)
  await page.waitForTimeout(500)
  await page.screenshot({path:'docs/screenshots/garden.png'})
  await page.getByRole('button',{name:'鸡蛋',exact:true}).click()
  await page.mouse.click(640,432)
  await page.waitForTimeout(1300)
  await page.getByRole('button',{name:'番茄',exact:true}).click()
  await page.getByText('水开啦！看锅在招手——把番茄拖进水里吧。',{exact:true}).waitFor()
  await page.mouse.move(810,360)
  await page.waitForTimeout(150)
  await page.screenshot({path:'docs/screenshots/blanching.png'})
  await page.mouse.move(345.6,405);await page.mouse.down()
  await page.mouse.move(896,471.15,{steps:30});await page.mouse.up()
  await page.getByText('焯好去皮啦！现在按住划过番茄，切成 2、4、8 块。',{exact:true}).waitFor()
  await page.mouse.move(130,405);await page.mouse.down()
  await page.mouse.move(560,405,{steps:30});await page.mouse.up()
  await page.waitForFunction(()=>document.getElementById('subtitle').textContent.includes('现在是 2 块'))
  await page.getByRole('button',{name:'煎锅',exact:true}).click()
  await page.waitForTimeout(300)
  // Tray slots are separate from the pan; drop each ingredient at the pan center.
  await page.mouse.move(294.4,324);await page.mouse.down()
  await page.mouse.move(896,471.15,{steps:30});await page.mouse.up()
  await page.waitForFunction(()=>document.getElementById('subtitle').textContent.includes('鸡蛋已下锅'))
  await page.mouse.move(294.4,513);await page.mouse.down()
  await page.mouse.move(896,471.15,{steps:30});await page.mouse.up()
  await page.getByText('番茄炒蛋出锅啦！一盘热乎乎的快乐。',{exact:true}).waitFor()
  await page.mouse.move(1000,520)
  await page.waitForTimeout(250)
  await page.screenshot({path:'docs/screenshots/tomato-eggs.png'})
  console.log('Captured three real application screenshots.')
} finally {await browser.close();server.close()}

