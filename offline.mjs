import { readFileSync,writeFileSync } from 'node:fs'
const read=(file,encoding='utf8')=>readFileSync(new URL(file,import.meta.url),encoding)
const embed=file=>{
  const format=file.endsWith('svg')?'image/svg+xml':file.endsWith('woff2')?'font/woff2':'image/webp'
  return 'data:'+format+';base64,'+read('assets/'+file,'base64')
}
const campaigns=Object.fromEntries(['glacier','breeze','stone'].map(file=>[file,embed(file+'.webp')]))
const garments=Array.from({length:19},(_,id)=>embed(id+'.webp'))
const css=read('style.css').replace(/url\(assets\/([\w.-]+)\)/g,(_,file)=>'url('+embed(file)+')')
const js=read('shop.js')
 .replace('src="assets/${p.id}.webp"', 'src="${garments[p.id]}"')
 .replace("'assets/'+file+'.webp'", "campaigns[file]")
const html=read('index.html')
 .replace(/<link rel="preload".+?>/g,'')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
 .replace('<script defer src="eyewear.js"></script>',()=>'<script>'+read('eyewear.js')+'</script>')
 .replace('<script defer src="shop.js"></script>','')
 .replace(/assets\/(storm-open|storm|haze|ridge)\.webp/g,(_,name)=>embed(name+'.webp'))
 .replace('assets/rail.webp',embed('rail.webp'))
 .replace('assets/glacier.webp',campaigns.glacier)
 .replace('</body>',()=>'<script>const garments='+JSON.stringify(garments)+',campaigns='+JSON.stringify(campaigns)+';\n'+js+'</script></body>')
if(html.includes('assets/'))throw Error('Missing embedded asset')
writeFileSync(new URL('../Range-For-U-Offline.html',import.meta.url),html)
