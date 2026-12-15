/* A small perspective renderer for the Arc frames. The final pose uses the same
   coordinate system as the square campaign photo, including the nose bridge. */
function createEyewear(canvas) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  const layer = canvas.parentElement
  const portrait = layer.querySelector('img')
  const clamp = v => Math.max(0,Math.min(1,v))
  const ease = v => (v=clamp(v), v*v*(3-2*v))
  const {sin,cos,PI} = Math
  let last = null

  // Cubic curves describe the right-hand rim in millimetre-like model units.
  // The left rim mirrors it. Depth increases towards the camera.
  function path(start,...curves) {
    const points=[start]
    for(const [a,b,end] of curves){
      const from=points.at(-1)
      for(let i=1;i<=16;i++){
        const t=i/16,u=1-t
        points.push(end.map((v,j)=>u*u*u*from[j]+3*u*u*t*a[j]+3*u*t*t*b[j]+t*t*t*v))
      }
    }
    return points
  }
  const contour=path([5,-30],[[54,-43],[163,-71],[205,-59]],
    [[235,-53],[239,-35],[218,2]],[[195,43],[103,72],[64,64]],
    [[31,60],[26,14],[5,4]],[[1,-4],[1,-23],[5,-30]])
  function lens(side,scale,z){
    return contour.map(([x,y])=>{
      x=115+(x-115)*scale
      return [side*x,y*scale,z-62*(x/230)**2]
    })
  }
  const parts=[]
  function piece(pts,kind,side=0) {parts.push({pts,kind,side})}
  for(const s of [-1,1]){
    const rim=lens(s,1,0),back=lens(s,1,-15)
    piece(back,'back',s)
    for(let i=1;i<rim.length;i++){
      piece([rim[i-1],rim[i],back[i],back[i-1]],'edge',s)
    }
    piece(rim,'rim',s)
    piece(lens(s,.916,2),'glass',s)
    // Two curved arms, with tapered ear pieces and silver hinge pins.
    const arm=path([-55,-49],[[-118,-52],[-256,-39],[-322,-36]],
      [[-371,-34],[-397,0],[-426,37]],[[-434,52],[-417,59],[-407,49]],
      [[-371,11],[-359,-9],[-316,-10]],[[-223,-9],[-133,-4],[-55,-9]])
    const temple=offset=>arm.map(([z,y])=>[s*(223-26*(z/426)**4+offset),y,z])
    const outer=temple(4),inner=temple(-8)
    piece(outer,'arm',s)
    piece(inner,'arm',s)
    for(let i=1;i<outer.length;i++)piece([outer[i-1],outer[i],inner[i],inner[i-1]],'edge',s)
    piece([[s*228,-41,-70],[s*228,-41,-84],[s*228,-37,-84],[s*228,-37,-70]],'silver',s)
  }
  const bridge=path([-58,-41],[[-12,-30],[12,-30],[58,-41]],
    [[42,-31],[30,-8],[24,19]],[[12,-1],[-12,-1],[-24,19]],
    [[-30,-8],[-42,-31],[-58,-41]])
  piece(bridge.map(([x,y])=>[x,y,4]),'bridge')

  function paint(progress){
    const t=clamp(progress)
    if(t===last)return
    last=t
    // The photographic finish takes over only once the glasses are seated.
    const seated=ease((t-.91)/.085)
    const start=ease(t/.1)
    layer.style.opacity=1-seated
    canvas.style.opacity=start
    if(seated===1||start===0)return

    const rotate=ease((t-.015)/.795),land=ease((t-.52)/.4)
    const yaw=(rotate-1)*PI*2
    const pitch=-(1-land)*.23-sin(rotate*PI)*.22
    const roll=(1-land)*(.12+.18*sin(rotate*2*PI))-.018*land
    const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll)
    const zoom=1.026+(1-land)*(.5-.22*sin(rotate*PI)**2)
    const x0=758-85*(1-land)-52*sin(rotate*PI)
    const y0=471+(1-land)*(255+54*sin(rotate*PI))
    function project([x,y,z]){
      const depth=z+180
      const rx=cy*x+sy*depth,rz=-sy*x+cy*depth
      const ry=cp*y-sp*rz
      const dz=sp*y+cp*rz-180
      const scale=zoom*2400/(2400-dz)
      return [x0+scale*(cr*rx-sr*ry),y0+scale*(sr*rx+cr*ry),dz]
    }
    ctx.clearRect(0,0,1254,1254)
    // A warm studio light separates the dark lacquer from the nylon below.
    const glow=ctx.createRadialGradient(x0,y0,8,x0,y0,490)
    glow.addColorStop(0,'rgba(255,150,67,'+(.28*(1-land))+')')
    glow.addColorStop(1,'rgba(255,112,23,0)')
    ctx.fillStyle=glow
    ctx.fillRect(0,0,1254,1254)
    const projected=parts.map(part=>{
      const pts=part.pts.map(project)
      const depth=pts.reduce((v,p)=>v+p[2],0)/pts.length
      return {...part,pts,depth}
    })
    projected.sort((a,b)=>a.depth-b.depth)
    const glint=.5+.47*sin(2*yaw+.6)
    ctx.lineJoin='round'
    for(const {pts,kind,side} of projected){
      if(kind==='arm'&&land>.98)continue
      ctx.beginPath()
      ctx.moveTo(pts[0][0],pts[0][1])
      for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1])
      ctx.closePath()
      let paint='#110e0c',border='#0b0807',weight=1.5
      if(kind==='rim'||kind==='back'||kind==='glass'||kind==='bridge'||kind==='arm'){
        const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
        const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys)
        const grad=ctx.createLinearGradient(left,top,left+(right-left)*.055,bottom)
        const bands=kind==='glass'
          ? [[0,'#0a0809'],[.06,'#2c1a11'],[.08,'#98602f'],[.105,'#321809'],[.16,'#110f11'],[.62,'#030304'],[1,'#24130c']]
          : [[0,'#34251c'],[.025,'#ffbc6e'],[.065,'#67503b'],[.14,'#100c0b'],[.42,'#282122'],[.55,'#090808'],[.9,'#080605'],[1,'#4a2c18']]
        for(const [stop,color] of bands)grad.addColorStop(stop,color)
        paint=grad
        border=kind==='glass'?'#070606':'#4a3020'
        weight=kind==='glass'?3:1.4
        ctx.fillStyle=paint
        ctx.fill()
        ctx.save()
        ctx.clip()
        const shine=left+(right-left)*(side===-1?1-glint:glint)
        const reflection=ctx.createLinearGradient(shine-80,top,shine+75,top+33)
        reflection.addColorStop(0,'#fff0')
        reflection.addColorStop(.44,'#ffe4be22')
        reflection.addColorStop(.48,kind==='glass'?'#ffe7cc25':'#ffe3c066')
        reflection.addColorStop(.53,'#fff7e80c')
        reflection.addColorStop(1,'#fff0')
        ctx.fillStyle=reflection
        ctx.fillRect(left,top,right-left,bottom-top)
        if(kind==='glass'){
          const highlight=ctx.createRadialGradient(shine,top+10,0,shine,top+10,40)
          highlight.addColorStop(0,'#fff5d7')
          highlight.addColorStop(.18,'#ffae2f')
          highlight.addColorStop(1,'#f6620000')
          ctx.fillStyle=highlight
          ctx.fillRect(left,top+8,right-left,4)
        }
        ctx.restore()
      } else {
        if(kind==='silver')paint=border='#d9c7a9'
        else {
          const shine=Math.max(0,Math.sin(yaw+side*1.5))**5
          paint=border='rgb('+(30+65*shine)+','+(22+34*shine)+','+(19+14*shine)+')'
        }
        ctx.fillStyle=paint
        ctx.fill()
      }
      ctx.strokeStyle=border
      ctx.lineWidth=weight
      ctx.stroke()
    }
  }
  // A late or missing second portrait must never uncover a blank background.
  let position=1
  portrait.addEventListener('load',()=>paint(position))
  return value=>{
    position=value
    if(portrait.naturalWidth)paint(value)
  }
}
