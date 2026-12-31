const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8'),uri=(p,m)=>'data:'+m+';base64,'+fs.readFileSync(p).toString('base64')
const online=process.argv.includes('--web')
const descriptions=JSON.parse(read('entries.json'))
if(descriptions.length!==22||descriptions.length!==require('../data.json').length||
 descriptions.some(row=>row.length!==4||row.some(t=>typeof t!=='string'||!t.trim())))throw Error('Schede incomplete')
let a=require('../images.json').map(row=>row.map(p=>online?p:uri('../'+p,'image/webp')))
let wood=['diff.jpg','nor_gl.jpg','rough.jpg','studio.hdr'].map(n=>online?'lab/'+n:uri(n,n.endsWith('jpg')?'image/jpeg':'application/octet-stream'))
let s=read('../teca.html').split('let ax=')[0].replace(/<dialog>.*?<script>/s,()=>read('ui')+'<style>'+read('atlas.css')+'</style><script>/*'+read('LICENSE')+'*/\n'+read('engine.min.js').replaceAll('</script','<\\/script')+'</script><script>const WOOD='+JSON.stringify(wood)+';\n').replace('DECK',()=>read('../data.json')).replace('ASSETS',()=>JSON.stringify(a)).replace("card=$('#card'),stage=$('.stage'),","")
s=s.replace('function gallery(){','function oldGallery(){').replace('function doors(){','function oldDoors(){').replace('</style>',()=>read('cabinet.css')+'</style>')
let app=read('app.js').split("matchMedia('(max-width:720px)').onchange")[0].replace('alpha:false','alpha:true').replace('renderer.render(scene,cam);','if(dlg.open)renderer.render(scene,cam);').replace('let pair=await','box.prepend(renderer.domElement);let pair=await')
s+='const MAPS='+JSON.stringify(fs.readdirSync('maps').sort().map(f=>online?'lab/maps/'+f:uri('maps/'+f,'image/webp')))+';const DEMA='+JSON.stringify(online?'lab/dema.png':uri('dema.png','image/png'))+';'+app+read('cabinet.js')+ 'const entries='+read('entries.json')+';'+read('atlas.js')+read('play.js')+'</script><footer><small>Three.js r169 · Poly Haven CC0 · Wood Table 001 · Studio Small 08 · Walnut · Leather · ambientCG CC0</small></footer></html>'
fs.writeFileSync(online?'../index.html':(process.argv[2] || '../Trench-XIV.html'),s)
