import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const types={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',svg:'image/svg+xml',webp:'image/webp',woff2:'font/woff2'}
const port=Number(process.env.PORT||4288)
createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname
  const file=path==='/'?'index.html':path.slice(1)
  const type=types[file.split('.').pop()]
  if(type && /^(?:assets\/)?[\w-]+\.\w+$/.test(file)){
    try{
      const bytes=await readFile(new URL(file,import.meta.url))
      res.writeHead(200,{'content-type':type})
      return res.end(bytes)
    }catch{}
  }
  res.writeHead(404).end()
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
