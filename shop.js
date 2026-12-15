'use strict'
const $ = (s, root=document) => root.querySelector(s)
const $$ = (s, root=document) => [...root.querySelectorAll(s)]
const paths = {
  replay:'M3 11a9 9 0 1 1 2.5 7M3 5v6h6',
  arrow:'M3 12h18m-7-7 7 7-7 7', left:'M21 12H3m7-7-7 7 7 7',
  up:'M12 21V3m-7 7 7-7 7 7', down:'M12 3v18m-7-7 7 7 7-7',
  diagonal:'M5 19 19 5M6 5h13v13', chevron:'m6 9 6 6 6-6',
  plus:'M5 12h14M12 5v14', minus:'M5 12h14', close:'M5 5l14 14M5 19 19 5',
  bag:'M4 7h16l1 13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1L4 7Zm4 2V6a4 4 0 1 1 8 0v3',
  heart:'M12 21C9 18 2 13.6 2 8.3 2 2.8 8.5 1 12 5.6 15.5 1 22 2.8 22 8.3 22 13.6 15 18 12 21Z',
  search:'M17.8 10.3a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2.1 5.4 5.5 5.5',
  menu:'M2 8h20M2 16h20',check:'m4 12 5 5L20 6'
}
const svg = name => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"/></svg>'
const icon = name => '<i>'+svg(name)+'</i>'
$$('[data-icon]').forEach(i=>i.innerHTML=svg(i.dataset.icon))

// Each row uses its index as the permanent product and image ID.
const products = [
  ['Summit Puffer',189,'Flame Orange','Unisex','Winter','Outerwear','A high collar and oversized hood frame this quilted jacket. Zip pockets keep your essentials close.'],
  ['Cloud Knit',89,'Ivory','Women','Winter Autumn','Knitwear','A relaxed ribbed sweater with a high neck, dropped shoulders and a cropped hem.'],
  ['Utility Cargo Pants',94,'Washed Black','Men','Autumn Winter Spring','Bottoms','Roomy through the leg with deep cargo pockets and a gathered ankle.'],
  ['Peak Cropped Puffer',169,'Onyx Black','Women','Winter','Outerwear','A shorter take on the puffer, with a glossy finish and a padded stand collar.'],
  ['Core Hoodie',78,'Heather Gray','Unisex','Autumn Spring Winter Essentials','Sweatshirts','A heavyweight pullover with a generous hood, a kangaroo pocket and ribbed cuffs.'],
  ['Ridge Beanie',32,'Flame Orange','Unisex','Winter Autumn Essentials','Accessories','A close rib knit and a deep fold-over cuff. Soft stretch for an easy fit.'],
  ['Air Linen Shirt',82,'White','Women','Summer Spring','Shirts','An airy button-up with a curved hem and an oversized cut. Wear it open over a tank or tucked into linen pants.'],
  ['Washed Box Tee',42,'Vintage Black','Unisex','Summer Spring Essentials','T-shirts','Washed cotton jersey with a wide, boxy silhouette and dropped sleeves.'],
  ['Trail Shorts',58,'Stone','Men','Summer Spring','Bottoms','Lightweight pull-on shorts with an adjustable drawstring waist and angled side pockets.'],
  ['Form Rib Tank',34,'Black','Women','Summer Spring Essentials','Tops','A close-fitting ribbed tank with a clean scoop neckline and a softly curved armhole.'],
  ['Open Knit Polo',74,'Cream','Men','Summer','Knitwear','An airy open knit with a spread collar and an easy, straight fit.'],
  ['Drift Linen Pants',86,'Sand','Women','Summer Spring','Bottoms','Relaxed linen pants with wide legs and an elastic waist.'],
  ['Storm Shell',149,'Black','Men','Spring Autumn','Outerwear','A lightweight hooded shell with a high collar, a chest pocket and adjustable cuffs.'],
  ['Field Jacket',118,'Sage','Women','Spring Autumn','Outerwear','Soft cotton twill with a straight collar and three patch pockets. Cut for easy layering.'],
  ['Wide Leg Jeans',98,'Vintage Blue','Women','Spring Autumn Essentials','Denim','Full-length wide-leg denim, washed to a soft blue with contrast stitching.'],
  ['Studio Zip Jacket',179,'Espresso','Men','Autumn Winter','Outerwear','A short collared jacket with a suede finish and a clean metal zip.'],
  ['Arc Midi Dress',92,'Black','Women','Spring Summer Essentials','Dresses','A sleeveless cotton dress with a fitted bodice and an A-line skirt.'],
  ['Loop Crewneck',68,'Rust','Unisex','Autumn Spring Essentials','Sweatshirts','An everyday crewneck with a relaxed shoulder, ribbed trim and a soft looped interior.'],
  ['Arc Sunglasses',65,'Gloss Black','Unisex','Summer Spring Autumn Winter Essentials','Accessories','Slim wraparound sunglasses with oval lenses and a curved, high-gloss frame.']
].map(([name,price,color,gender,seasons,category,details],id)=>({id,name,price,color,gender,seasons,category,details}))
const order = [0,1,2,3,6,12,14,5,4,7,8,9,10,11,13,15,16,17,18]
const slides = [
  ['Winter','Collection','Fall / Winter 2026','glacier',0,'Winter'],
  ['Summer','Collection','Spring / Summer 2026','breeze',6,'Summer'],
  ['Everyday','Essentials','Year-round staples','stone',4,'Essentials']
]
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const dialog = $('dialog')
function read(key){
  try {
    const data=JSON.parse(localStorage.getItem('rfu-'+key))
    return Array.isArray(data)?data:[]
  } catch {return []}
}
const sizesFor=id=>products[id].category==='Accessories'?['One size']:['XS','S','M','L','XL','XXL']
const validId=id=>Number.isInteger(id)&&id>=0&&id<products.length
let bag=read('bag').filter(line=>validId(line?.id)&&sizesFor(line.id).includes(line.size)&&Number.isSafeInteger(line.qty)&&line.qty>0)
let saved=read('wishlist').filter(validId)
function update(){
  try {
    localStorage.setItem('rfu-bag',JSON.stringify(bag))
    localStorage.setItem('rfu-wishlist',JSON.stringify(saved))
  } catch {}
  $('#count').textContent = bag.reduce((total,line)=>total+line.qty,0)
  $('.tools [data-panel=wishlist]').classList.toggle('saved',saved.length>0)
  $$('[data-save]').forEach(el=>{
    const on = saved.includes(+el.dataset.save)
    el.setAttribute('aria-pressed',on)
    el.setAttribute('aria-label',(on?'Unsave ':'Save ')+products[el.dataset.save].name)
  })
}
const wish = p => `<button class="wish" data-save="${p.id}" aria-pressed="${saved.includes(p.id)}" aria-label="${saved.includes(p.id)?'Unsave':'Save'} ${p.name}">${icon('heart')}</button>`
const image = p => `<img src="assets/${p.id}.webp" alt="${p.color} ${p.name}">`
const plus = '<span class="round">'+icon('plus')+'</span>'
let slide=0
function feature(){
  const p=products[slides[slide][4]]
  $('.feature').innerHTML = `<button class="product" data-product="${p.id}">${image(p)}
    <span class="info"><span>${p.name}<small>$${p.price}.00</small></span>${plus}</span></button>${wish(p)}`
}
function changeSlide(step){
  slide=(slide+step+slides.length)%slides.length
  const [a,b,label,file,id,filter]=slides[slide]
  $('.intro .eyebrow span').textContent=label
  $('h1').innerHTML=a+'<br>'+b
  $('.intro button').dataset.shop=filter
  const hero=$('.portrait img')
  hero.src='assets/'+file+'.webp'
  hero.alt='Model wearing the '+products[id].name
  $('#current').textContent='0'+(slide+1)
  $('.track div').style.transform='translateX('+slide*100+'%)'
  $('.hero').dataset.slide=slide
  feature()
  if (!motion.matches) {
    for (const node of [hero,$('.intro'),$('.feature')]) {
      node.animate([{opacity:0,translate:(node===hero?step*38+'px 0':'0 20px')},{opacity:1,translate:'0 0'}],{duration:600,easing:'cubic-bezier(.18,.72,.22,1)'})
    }
  }
}
feature()
function swipe(target,turn){
  let touch
  target.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true})
  target.addEventListener('touchend',e=>{
    if(!touch)return
    const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
    if(Math.abs(dx)>55&&Math.abs(dx)>2*Math.abs(dy))turn(dx<0?1:-1)
    touch=null
  },{passive:true})
}
swipe($('.hero'),changeSlide)

const book=$('.look-layout')
const runway=$('.look-run')
const bookEnd=$('#lookbook')
const fitGlasses=createEyewear($('.fitting canvas'))
const replay=$('.replay')
let replayStart=null
replay.onclick=()=>{
  if(motion.matches||replayStart!==null)return
  replayStart=performance.now()
  schedule()
}
function syncFit(progress){
  if(look!==0||motion.matches||progress<.98)replayStart=null
  if(replayStart!==null){
    const elapsed=performance.now()-replayStart
    if(elapsed<3400){
      progress=elapsed<250?1-.09*elapsed/250:(elapsed-250)/3150
      schedule()
    }else replayStart=null
  }
  if(look===0)fitGlasses(progress)
  const show=look!==0||progress>=.96
  $('.pins').inert=!show
  book.style.setProperty('--pin-opacity',look===0?Math.min(1,Math.max(0,(progress-.93)/.07)):1)
  replay.hidden=motion.matches||look!==0||progress<.98||replayStart!==null
}
const looks=[
  {title:'Above the <br>clouds',text:'A high collar, a close hood and black wraparound frames for the last stretch to the summit.',pins:[[18,81,47],[12,64,77]]},
  {title:'Along the <br>coast',text:'An open linen shirt over a ribbed tank, light enough for a long afternoon by the water.',pins:[[6,19,65],[9,56,79]]},
  {title:'After <br>hours',text:'An orange knit cuff against heather gray. Two soft layers for the walk home after sunset.',pins:[[5,65,17],[4,53,74]]}
]
let look=-1
function displayLook(next){
  next=(next+looks.length)%looks.length
  if(next===look)return
  const first=look===-1
  look=next
  const {title,text,pins}=looks[look]
  $$('.look-photos > *').forEach((photo,i)=>photo.setAttribute('aria-hidden',i!==look))
  if(!first)schedule()
  $$('[data-look]').forEach(button=>button.setAttribute('aria-pressed',+button.dataset.look===look))
  $('.look-copy h2').innerHTML=title
  $('.look-copy p').textContent=text
  $('.pins').innerHTML=pins.map(([id,x,y])=>{
    const p=products[id]
    return `<button class="pin" data-product="${id}" style="--x:${x}%;--y:${y}%" aria-label="View ${p.name}, $${p.price}"><b></b>${p.name}<span>$${p.price}</span></button>`
  }).join('')
  if(!first&&!motion.matches){
    for(const node of $$('.look-copy h2,.look-copy p,.pin')){
      node.animate([{opacity:0,transform:'translateY(14px)',filter:'blur(5px)'},{opacity:1,transform:'none',filter:'blur(0px)'}],
        {duration:490,easing:'cubic-bezier(.2,.75,.2,1)',delay:node.matches('.pin')?175:0,fill:'backwards'})
    }
  }
}
displayLook(0)
swipe(book,step=>displayLook(look+step))
book.addEventListener('keydown',event=>{
  if(['ArrowRight','ArrowLeft'].includes(event.key)){
    const target=event.target
    displayLook(look+(event.key==='ArrowRight'?1:-1))
    if(target.matches('[data-look],.pin'))$(`.scene[data-look="${look}"]`).focus({preventScroll:true})
  }
})
const gender=$('#gender'),season=$('#season'),sort=$('#sort')
let expanded=false
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){
    entry.target.classList.remove('waiting')
    observer.unobserve(entry.target)
  }
}),{rootMargin:'0px 0px 0px 0px'})
function watch(){
  if(!motion.matches) $$('.reveal:not([data-watched])').forEach(el=>{
    el.dataset.watched='true'
    el.classList.add('waiting')
    observer.observe(el)
  })
}
function catalog(){
  const g=gender.value,s=season.value
  const matches=order.map(id=>products[id]).filter(p=>
    (g==='All'||p.gender==='Unisex'||g===p.gender)&&(s==='All'||p.seasons.includes(s)||s===p.category))
  if(sort.value!=='new') matches.sort((a,b)=>(a.price-b.price)*(sort.value==='high'?-1:1))
  $('#shop-title').textContent=s!=='All' ? s+(s==='Essentials'||s==='Outerwear'?'':' collection') :
    g!=='All'?g+'’s collection':expanded?'All pieces':'New arrivals'
  for(const button of $$('nav > button')){
    button.classList.toggle('active',button.dataset.shop===(g==='All'?(s==='All'&&!expanded?'New':undefined):g))
  }
  $$('#grid .waiting').forEach(el=>observer.unobserve(el))
  $('#grid').innerHTML=matches.slice(0,expanded?undefined:8).map((p,i)=>`
    <article class="tile reveal" style="--delay:${i%4*45}ms">
      <button class="product" data-product="${p.id}"><span class="still">${image(p)}${plus}</span>
      <span class="price">$${p.price}</span>${p.name}<small>${p.color}</small></button>${wish(p)}
    </article>`).join('')
  $('#more').hidden=expanded||matches.length<=8
  watch()
}
function goToShop(filter){
  if(dialog.open)dialog.close()
  gender.value=['Men','Women'].includes(filter)?filter:'All'
  season.value=['New','All','Men','Women'].includes(filter)?'All':filter
  sort.value='new'
  expanded=filter!=='New'
  catalog()
  $('#shop-title').focus({preventScroll:true})
  $('#shop').scrollIntoView({block:'start'})
}
for(const el of [gender,season,sort])el.onchange=()=>{expanded=true;catalog()}
$('#more').onclick=()=>{expanded=true;catalog();$$('.tile .product')[8]?.focus({preventScroll:true})}
catalog()
update()
const hero=$('.hero'),collections=$('#collections'),rail=$('.rail'),header=$('header')
let ticking=false
function draw(){
  ticking=false
  header.classList.toggle('fixed',scrollY>40)
  const h=innerHeight
  const rect=runway.getBoundingClientRect()
  const viewingLook=rect.top<h*.4&&book.getBoundingClientRect().bottom>h*.4
  const link=$('nav a')
  if(viewingLook!==link.hasAttribute('aria-current')){
    if(viewingLook)link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  }
  if(motion.matches){
    syncFit(1)
    return
  }
  if(scrollY<=hero.offsetHeight+h){
    hero.style.setProperty('--shift',scrollY*.19+'px')
    hero.style.setProperty('--word-shift',scrollY*.39+'px')
    hero.style.setProperty('--zoom',1+Math.min(scrollY/hero.offsetHeight,1)*.09)
  }
  if(rect.top<h&&rect.bottom>0){
    const entry=Math.min(1,Math.max(0,(h-rect.top)/(h*.84)))
    book.style.setProperty('--arrival',(1-entry)**2)
    const travel=bookEnd.offsetTop
    const distance=travel+h*.48
    const progress=Math.min(1,Math.max(0,(h*.48-rect.top)/distance))
    syncFit(progress)
  }
  for(const node of [collections,rail]){
    const bounds=node.getBoundingClientRect()
    if(bounds.top<h&&bounds.bottom>0) node.style.setProperty('--scale',1+.12*Math.max(0,bounds.top/h))
  }
}
function schedule(){
  if(!ticking)requestAnimationFrame(draw)
  ticking=true
}
window.addEventListener('scroll',schedule,{passive:true})
window.addEventListener('resize',schedule)
draw()

// Pointer effects are limited to precision pointers and preserve the click targets.
const fine=matchMedia('(hover:hover) and (pointer:fine)')
let hoverTarget
function resetHover(){
  if(!hoverTarget)return
  for(const key of ['--px','--py','--shine-x','--shine-y'])hoverTarget.style.removeProperty(key)
  hoverTarget=null
}
document.addEventListener('pointermove',event=>{
  if(!fine.matches||motion.matches||event.pointerType==='touch')return
  const el=event.target.closest('.feature,.tile,.editorial,.scene,.cta,.look-stage,header,.hero')
  if(el!==hoverTarget)resetHover()
  if(!el)return
  hoverTarget=el
  const rect=el.getBoundingClientRect()
  const x=(event.clientX-rect.left)/rect.width,y=(event.clientY-rect.top)/rect.height
  el.style.setProperty('--px',x-.5)
  el.style.setProperty('--py',y-.5)
  el.style.setProperty('--shine-x',(x*100)+'%')
  el.style.setProperty('--shine-y',(y*100)+'%')
},{passive:true})
document.addEventListener('pointerleave',resetHover)
window.addEventListener('blur',resetHover)
motion.addEventListener('change',()=>{resetHover();schedule()})

let currentPanel='',query='',selected,chosen=''
function panel(title,content,type,back){
  currentPanel=type
  $('.panel').innerHTML=`<div class="panel-head">${back?'<button data-panel="'+back+'" aria-label="Back">'+icon('left')+'</button>':''}
    <h2 id="panel-title">${title}</h2><button aria-label="Close" data-close>${icon('close')}</button></div>
    <div class="panel-body">${content}</div>`
  if(!dialog.open) dialog.showModal()
  dialog.scrollTop=0
  $('[data-close]').focus({preventScroll:true})
}
function product(id){
  selected=products[id]
  const p=selected
  const sizes=sizesFor(id)
  chosen=sizes.length===1?sizes[0]:''
  panel('Product details',`<div class="preview">${image(p)}${wish(p)}</div>
    <div class="item-title"><h3>${p.name}</h3><span>$${p.price}.00</span></div>
    <p class="muted">${p.color} &nbsp; · &nbsp; ${p.gender}</p>
    <p class="details">${p.details}</p>
    <div class="size-title">Select size <span id="error" role="alert"></span></div>
    <div class="sizes">${sizes.map(size=>`<button data-size="${size}" aria-pressed="${chosen===size}">${size}</button>`).join('')}</div>
    <button class="cta full" data-add>Add to bag ${icon('bag')}</button>`,'product',dialog.open?currentPanel:null)
}
function add(){
  if(!chosen){$('#error').textContent='Please choose a size';return}
  const line=bag.find(l=>l.id===selected.id&&l.size===chosen)
  if(line)line.qty++
  else bag.push({id:selected.id,size:chosen,qty:1})
  update()
  showBag()
}
const total=()=>bag.reduce((acc,l)=>acc+products[l.id].price*l.qty,0)
const empty=(msg,art)=>`<div class="empty">${icon(art)}<p>${msg}</p><button class="cta" data-shop="All">Explore the range ${icon('diagonal')}</button></div>`
function showBag(review=false){
  const rows=bag.map((line,index)=>{
    const p=products[line.id]
    return `<div class="row">
      <div class="thumb">${image(p)}</div><div class="line"><strong>${p.name}</strong>
      <small>${p.color} / ${line.size}</small>
      ${review?'<small>Qty '+line.qty+'</small>':`<div class="qty"><button data-index="${index}" data-change="-1" aria-label="Decrease ${p.name}">${icon('minus')}</button>
      ${line.qty}<button data-index="${index}" data-change="1" aria-label="Increase ${p.name}">${icon('plus')}</button></div>`}</div>
      <div class="amount">$${p.price*line.qty}${review?'':`<button data-index="${index}" data-change="0">Remove</button>`}</div></div>`
  }).join('')
  panel(review?'Order review':'Shopping bag',!bag.length?empty('Your bag is empty','bag'):rows+
    `<div class="item-title"><h3>Subtotal</h3><span>$${total()}.00</span></div>
    <p class="muted">${review?'Demo checkout only. No payment will be taken and no order will be sent.':'Prices in USD'}</p>
    <button class="cta full" data-panel="${review?'complete':'review'}">${review?'Complete demo order':'Checkout'} ${icon('arrow')}</button>
    <button class="continue" ${review?'data-panel="bag"':'data-close'}>${review?'Edit bag':'Continue shopping'}</button>`,review?'review':'bag',review?'bag':null)
}
function resultRows(list){
  return list.map(p=>`<div class="row"><button class="match" data-product="${p.id}"><span class="thumb">${image(p)}</span>
    <span class="line"><strong>${p.name}</strong><small>${p.color}</small>$${p.price}</span></button>${wish(p)}</div>`).join('')
}
function searchResults(){
  const q=query.trim().toLowerCase()
  const found=products.filter(p=>q.split(/\s+/).every(term=>{
    const terms=[p.name,p.color,p.seasons,p.category,p.details,p.gender==='Unisex'?'Unisex Men Women':p.gender].join(' ').toLowerCase()
    return term==='men'||term==='women'?terms.split(' ').includes(term):terms.includes(term)
  }))
  $('.results').innerHTML=q?(found.length?resultRows(found):'<p class="muted">No pieces found. Try another style, season or color.</p>'):'<p class="muted">Featured pieces</p>'+resultRows(order.slice(0,5).map(id=>products[id]))
}
function openPanel(name){
  if(name==='look'){
    panel('Shop the look',resultRows(looks[look].pins.map(([id])=>products[id])),name)
  } else if(name==='search'){
    if(currentPanel!=='product'||!dialog.open)query=''
    panel('Search','<input type="search" aria-label="Search pieces" placeholder="Search by style, color or season"><div class="results" aria-live="polite"></div>',name)
    const input=$('input')
    input.value=query
    input.oninput=()=>{query=input.value;searchResults()}
    searchResults()
    input.focus()
  } else if(name==='wishlist'){
    panel('Wishlist',saved.length?resultRows(saved.map(id=>products[id])):empty('Your wishlist is empty','heart'),name)
  } else if(name==='mobile'){
    panel('Menu','<div class="mobile-menu"><button data-book>Lookbook '+icon('diagonal')+'</button>'+['New','Men','Women','All','Winter','Spring','Summer','Autumn','Essentials'].map(filter=>`<button data-shop="${filter}">${filter==='New'?'New In':filter==='All'?'Shop all':filter}${icon('diagonal')}</button>`).join('')+'<button data-panel="wishlist">Wishlist '+icon('heart')+'</button></div>',name)
  } else if(name==='complete'){
    bag=[]
    update()
    panel('Demo complete',empty('Checkout preview complete. No order was placed.','check'),name)
  } else showBag(name==='review')
}
function menu(open){
  $('#menu').hidden=!open
  $('#drop').setAttribute('aria-expanded',open)
}
document.addEventListener('keydown',event=>{
  if(event.key==='Escape')menu(false)
  if(!dialog.open&&!book.contains(event.target)&&scrollY<hero.offsetHeight*.5&&['ArrowLeft','ArrowRight'].includes(event.key))changeSlide(event.key==='ArrowLeft'?-1:1)
})
document.addEventListener('focusin',event=>{if(!event.target.closest('nav'))menu(false)})
document.addEventListener('click',event=>{
  const button=event.target.closest('button')
  if(button?.id==='drop')return menu($('#menu').hidden)
  menu(false)
  if(event.target===dialog)dialog.close()
  if(!button)return
  const d=button.dataset
  if('book' in d){dialog.close();bookEnd.scrollIntoView()}
  if(d.look)displayLook(+d.look)
  if(d.turn)displayLook(look+Number(d.turn))
  if(d.shop)goToShop(d.shop)
  if(d.step)changeSlide(+d.step)
  if(d.panel)openPanel(d.panel)
  if(d.product)product(+d.product)
  if('close' in d)dialog.close()
  if(d.save){
    const id=+d.save
    saved=saved.includes(id)?saved.filter(n=>n!==id):[id,...saved]
    update()
    if(dialog.open&&currentPanel==='wishlist')openPanel('wishlist')
  }
  if(d.size){
    chosen=d.size
    $('#error').textContent=''
    $$('[data-size]').forEach(el=>el.setAttribute('aria-pressed',el===button))
  }
  if('add' in d)add()
  if(d.change){
    const index=+d.index
    if(+d.change===0||(bag[index].qty+=+d.change)<1)bag.splice(index,1)
    update()
    const top=dialog.scrollTop
    showBag()
    dialog.scrollTop=top
    $(`[data-index="${index}"][data-change="${d.change}"]`)?.focus({preventScroll:true})
  }
})
