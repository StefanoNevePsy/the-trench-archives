const {chromium}=require('playwright'),assert=require('node:assert')
;(async()=>{
let b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
p.setDefaultTimeout(75000)
await p.goto(process.argv[2]||'http://127.0.0.1:8080/')
await p.tap('nav button:last-child');await p.tap('.entry')
await p.waitForFunction(()=>front&&!flat&&$('#note').textContent.startsWith('Fronte'))
let c=await p.context().newCDPSession(p)
const touch=(type,...pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))})
let wait=n=>p.waitForTimeout(n)
async function face(v){await p.waitForFunction(v=>rev===v&&Math.abs(coords.f-target.f)<.01&&Math.cos(obj.rotation.y)*(v?-1:1)>.95,v);console.log('face',v)}
const swipe=async(x,y,dx,dy)=>{await touch('touchStart',[x,y]);for(let k=1;k<=6;k++)await touch('touchMove',[x+dx*k/6,y+dy*k/6]);await touch('touchEnd')}
await p.touchscreen.tap(188,216);await face(true)

await p.tap('#bar .turnCard');await face(false)
await swipe(294,216,-166,6);await face(true)
await swipe(106,216,166,2);await face(false)
await p.tap('#focusCard');await wait(400)
await p.touchscreen.tap(180,420);await face(true)

await p.tap('#soloFlip');await face(false)
await p.touchscreen.tap(180,420);await wait(65);await p.touchscreen.tap(180,420);await wait(500)
console.log('double',await p.evaluate(()=>[rev,num('zoom')]))
assert(await p.evaluate(()=>!rev&&num('zoom')>1.5))
await touch('touchStart',[100,420],[300,420]);await touch('touchMove',[120,420],[280,420]);await touch('touchEnd');await wait(500)
assert(await p.evaluate(()=>!rev&&num('zoom')<1.9))
await swipe(195,350,18,5);await wait(450);assert(await p.evaluate(()=>!rev&&target.y>0))
await swipe(290,420,-160,4);await face(true)
await p.tap('#focusCard');await p.tap('#lamp');await swipe(90,216,180,4);await wait(500);assert(await p.evaluate(()=>rev&&target.a>0))
assert.deepEqual(errors,[]); console.log('PASS')
}finally{await b.close()}
})()
