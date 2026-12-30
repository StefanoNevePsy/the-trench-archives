const sharp=require('sharp'),fs=require('fs')
let sat=x=>Math.min(1,Math.max(0,x)),s=(x,a,b)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)}
;(async()=>{
let w=910,h=1560,clip=await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="910" height="1560" viewBox="0 0 700 1200"><path fill="white" stroke="black" stroke-width="8" d="M50 239 Q50 145 177 127 C260 115 289 80 350 80 C411 80 440 115 523 127 Q650 145 650 239V913 Q650 993 554 1007 Q350 1044 146 1007 Q50 993 50 913Z"/><circle cx="350" cy="61" r="67"/><circle cx="350" cy="1022" r="39"/></svg>')).flatten().greyscale().raw().toBuffer()
for(let i=0;i<24;i++){
let name=i<22?String(i).padStart(2,'0'):i===22?'Oro':'Rubino'
let read=d=>sharp('../VI/'+d+'/'+name+'.png').resize(w,h).removeAlpha()
let rgb=await read('PNG').raw().toBuffer(),foil=await read('Maschere').greyscale().raw().toBuffer(),out=Buffer.alloc(w*h*3),acc=Buffer.alloc(w*h),n=0
for(let j=0;j<w*h;j++){
let k=j*3,r=rgb[k],g=rgb[k+1],b=rgb[k+2],z=r+1
let red=s((r-g)/z,.37,.67)*s(r-b,32,115),yellow=s(g/z,.685,.81)*s((g-b)/z,.29,.55)*s(g-b,48,100)
let a=i<22?Math.max(red,yellow)*clip[j]:0
out[k]=foil[j];out[k+1]=acc[j]=Math.round(a);out[k+2]=Math.round(a*.8+foil[j]*.7)
if(a>100)n++}
console.log(name,(100*n/(w*h)).toFixed(2))
await sharp(out,{raw:{width:w,height:h,channels:3}}).webp({quality:93,smartSubsample:true}).toFile('packed/'+i+'.webp')
if(i<22)await sharp(acc,{raw:{width:w,height:h,channels:1}}).png({palette:true}).toFile('masks/'+name+'.png')
}})()
