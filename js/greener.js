// The approval control demonstrates a sample event. It never sends an approval.
const progressImages = [...document.querySelectorAll('img[data-month]')]
const pointsScreens = {
  pending: {Week:progressImages[0].src,Month:progressImages[0].dataset.month},
  approved: {Week:'assets/greener/screen-0a7ec151691f.svg',Month:'assets/greener/screen-7d691e499974.svg'},
  read: {Week:'assets/greener/screen-cad3117f7f28.svg',Month:'assets/greener/screen-3dde9b438b14.svg'}
}
const activityViews = {pending:'assets/greener/screen-f11faf743b2b.webp', approved:'assets/greener/screen-3d9c374c450b.webp'}
const dialog=document.querySelector('dialog'), big=dialog.querySelector('img')
const bigScroll = big.parentElement
const expanded = document.createElement('div')
expanded.className='expanded-image'
big.replaceWith(expanded)
expanded.append(big)
const scale=document.querySelector('#scale')
const mapControls = document.getElementById('map-controls')
const mapScreen = document.getElementById('screen')
const mapApproval = document.getElementById('map-approval')
const approvalButtons = [...document.querySelectorAll('[data-approval-demo]'), mapApproval]
const balanceButtons = []
const sheet = document.createElement('div')
const detail = document.createElement('img')
const done = document.createElement('button')
sheet.className='activity-sheet'
sheet.hidden=true
sheet.setAttribute('role','group')
sheet.setAttribute('aria-label','Points activity')
detail.id='points-activity-detail'
detail.width=786
detail.height=752
done.type='button'
done.className='activity-done'
done.setAttribute('aria-label','Done')
done.setAttribute('aria-describedby',detail.id)
sheet.append(detail,done)
expanded.append(sheet)
let phase='pending', period='Week', sheetOrigin=null, savedZoom=null
function refreshProgress(){
  const waiting=phase==='pending', unread=phase==='approved'
  const value=waiting?540:560
  const status=waiting?'20 points pending.':unread?'20 new points from Kingston Park.':'20 points received from Kingston Park.'
  const periodNote=period==='Month'?'Monthly chart (sample data).':(waiting?'85':'105')+' points earned this week.'
  const alt='V2 · '+value+' points available. '+status+' '+periodNote
  const source=pointsScreens[phase][period]
  document.body.dataset.pointsState=phase
  for(const img of progressImages){
    if(img.src!==source && img.getAttribute('src')!==source)img.src=source
    img.alt=alt
    img.parentElement.setAttribute('aria-label','Enlarge image: '+alt)
  }
  // All three entry points read the same phase and chart period.
  if(!mapControls.hidden){
    const live=greenerArt.file(({pending:3,approved:7,read:9})[phase]+(period==='Month'?1:0))
    if(mapScreen.getAttribute('src')!==live)mapScreen.src=live
    mapScreen.alt=alt
  }
  if(expanded.classList.contains('has-chart')){
    if(big.src!==source && big.getAttribute('src')!==source)big.src=source
    big.alt=alt
  }
  for(const button of balanceButtons){
    button.setAttribute('aria-label','View points activity. '+value+' available. '+status)
  }
  for(const control of document.querySelectorAll('[data-chart-period]')){
    control.setAttribute('aria-pressed',String(control.dataset.chartPeriod===period))
  }
  document.querySelector('.period-caption').textContent=(waiting?'Points pending':'Points added')+' · '+(period==='Month'?'Month (sample)':'Week')
  for(const button of approvalButtons)button.textContent=waiting?'Simulate approval':'Reset demo'
  const hint=waiting?'Open the green card for details. Month uses sample data.':unread?'20 points added. Open the card to see why.':'The dot has cleared. All 560 points are available.'
  for(const line of document.querySelectorAll('[data-balance-hint]'))line.textContent=hint
}
function showPeriod(name){
  period=name
  refreshProgress()
}
function addBalance(container){
  const b=document.createElement('button')
  b.type='button'
  b.className='balance-trigger'
  b.setAttribute('aria-haspopup',container===expanded || container===mapControls?'false':'dialog')
  b.setAttribute('aria-expanded','false')
  b.setAttribute('aria-controls','points-activity')
  b.addEventListener('click',()=>openActivity(b))
  const clearRipple=event=>{if(event.animationName==='points-in')b.classList.remove('arriving')}
  b.addEventListener('animationend',clearRipple)
  b.addEventListener('animationcancel',clearRipple)
  container.append(b)
  balanceButtons.push(b)
}
function showZoom(img){
  expanded.classList.toggle('has-chart',Boolean(img.dataset.month))
  big.src=img.src
  big.alt=img.alt
  dialog.showModal()
  bigScroll.scrollTo(0,0)
}
function magnify(full){
  big.classList.toggle('actual',full)
  scale.textContent=full?'Fit image −':'Zoom in +'
  bigScroll.scrollTo(0,0)
}
function openActivity(sender){
  if(sheetOrigin)return
  const inMap=document.getElementById('phone').contains(sender)
  const direct=!inMap && !dialog.open
  if(phase==='approved'){phase='read';refreshProgress()}
  document.querySelectorAll('.balance-trigger').forEach(el=>el.classList.remove('arriving'))
  sheetOrigin={sender,direct,inMap}
  if(inMap){
    document.getElementById('phone').append(sheet)
    mapControls.inert=true
    document.getElementById('hits').inert=true
    mapApproval.disabled=true
  }
  if(direct)showZoom(progressImages[0])
  if(!inMap && big.classList.contains('actual')){
    savedZoom={x:bigScroll.scrollLeft,y:bigScroll.scrollTop}
    magnify(false)
  }
  const waiting=phase==='pending'
  detail.src=inMap?greenerArt.file(waiting?11:12):(waiting?activityViews.pending:activityViews.approved)
  detail.alt=waiting?'Pick up litter at Kingston Park. 20 points pending. 540 available now, 560 if approved.':'Pick up litter at Kingston Park. 20 points approved. Previous balance 540, now 560.'
  sender.setAttribute('aria-expanded','true')
  sheet.hidden=false
  scale.disabled=true
  expanded.querySelector('.chart-switch').inert=true
  expanded.querySelector('.balance-trigger').inert=true
  dialog.setAttribute('aria-label','Points activity')
  done.focus({preventScroll:true})
  done.scrollIntoView({block:'nearest',inline:'nearest'})
}
function closeActivity(leaving=false){
  if(!sheetOrigin)return
  const {sender,direct,inMap}=sheetOrigin
  sheetOrigin=null
  sender.setAttribute('aria-expanded','false')
  sheet.hidden=true
  if(inMap){
    expanded.append(sheet)
    mapControls.inert=false
    document.getElementById('hits').inert=false
    mapApproval.disabled=false
  }
  scale.disabled=false
  expanded.querySelector('.chart-switch').inert=false
  expanded.querySelector('.balance-trigger').inert=false
  dialog.setAttribute('aria-label','Enlarged screen')
  if(!leaving && direct)dialog.close()
  if(savedZoom && !leaving){
    magnify(true)
    bigScroll.scrollTo(savedZoom.x,savedZoom.y)
  }
  savedZoom=null
  if(!leaving)sender.focus({preventScroll:true})
}
sheet.id='points-activity'
done.addEventListener('click',()=>closeActivity())
sheet.addEventListener('click',ev=>{if(ev.target===sheet)closeActivity()})
dialog.addEventListener('cancel',ev=>{
  if(sheetOrigin && !sheetOrigin.direct){ev.preventDefault();closeActivity()}
})
dialog.addEventListener('close',()=>{if(!sheetOrigin?.inMap)closeActivity(true);magnify(false)})
scale.addEventListener('click',()=>magnify(!big.classList.contains('actual')))
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
for(const ctl of approvalButtons){
  ctl.addEventListener('click',()=>{
    phase=phase==='pending'?'approved':'pending'
    refreshProgress()
    for(const b of balanceButtons){
      b.classList.remove('arriving')
      if(phase==='approved' && !matchMedia('(prefers-reduced-motion: reduce)').matches && b.offsetWidth>0 && b.parentElement!==expanded){
        b.classList.add('arriving')
      }
    }
  })
}

function addPeriodControls(container) {
  const picker = document.createElement('div')
  picker.className='chart-switch'
  picker.setAttribute('role','group')
  picker.setAttribute('aria-label','Points earned, sample data')
  const options=['Week','Month']
  for (const name of options) {
    const item = document.createElement('button')
    item.type='button'
    item.dataset.chartPeriod=name
    item.setAttribute('aria-label',name)
    item.setAttribute('aria-pressed',String(name===period))
    item.addEventListener('click',()=>showPeriod(name))
    item.addEventListener('keydown',event=>{
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return
      event.preventDefault()
      const index=event.key==='Home'?0:event.key==='End'?1:1-options.indexOf(name)
      showPeriod(options[index])
      picker.children[index].focus({preventScroll:true})
    })
    picker.append(item)
  }
  container.append(picker)
}

addPeriodControls(expanded)
addBalance(expanded)
addBalance(mapControls)
addPeriodControls(mapControls)
document.querySelectorAll('main img').forEach(img=>{
 const button=document.createElement('button')
 button.type='button'
 button.className='zoom'
 button.setAttribute('aria-label','Enlarge image: '+img.alt)
 img.replaceWith(button)
 button.append(img)
 if(img.dataset.month){
   const device=document.createElement('div')
   device.className='chart-device'
   button.replaceWith(device)
   device.append(button)
   addBalance(device)
   addPeriodControls(device)
 }
 button.addEventListener('click',()=>showZoom(img))
})
refreshProgress()
// Each group controls its own panels, retaining the last selected screen per section.
for (const group of document.querySelectorAll('.test-picker,.subpicker,.switch')) {
  const buttons = [...group.querySelectorAll('button[aria-controls]')]
  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const option of buttons) {
        option.setAttribute('aria-pressed', String(option === button))
        document.getElementById(option.getAttribute('aria-controls')).hidden = option !== button
      }
    })
  }
}
const siteNav = document.querySelector('.nav')
const syncNav = () => siteNav.classList.toggle('is-scrolled', window.scrollY > 0)
syncNav()
window.addEventListener('scroll', syncNav, {passive:true})
const notes = document.querySelector('.notes-toggle')
notes.addEventListener('click', () => {
  const show = notes.getAttribute('aria-expanded') !== 'true'
  notes.setAttribute('aria-expanded', String(show))
  notes.querySelector('span').textContent = show ? 'Hide notes' : 'Show notes'
  document.getElementById('testing').classList.toggle('notes-off', !show)
})
const flow = document.querySelector('#app-screens')
const versions = [...flow.querySelectorAll('[data-version]')]
for (const selected of versions) {
  selected.addEventListener('click', () => {
    const version = selected.dataset.version
    versions.forEach(button => button.setAttribute('aria-pressed', String(button === selected)))
    flow.querySelectorAll('[data-view]').forEach(view => { view.hidden = view.dataset.view !== version })
    flow.querySelectorAll('.extra-revision').forEach(label => { label.textContent = version.toUpperCase() })
  })
}


// The map uses the same place cards and task artwork as the comparison.
;(() => {
  const el = id => document.getElementById(id)
  const modal=el('map-explorer'), img=mapScreen, hits=el('hits')
  const note=el('map-note'), searchBox=el('map-search')
  const query = el('query'), results = el('results'), shade = el('shade')
  const frameNumbers={kingston:13,done:14,town:15,canbury:16,gate:17,litter:18,recycle:19,planting:20,ov:21,home:22,detail:23,beforeInk:6,stamp:5,submit:0,ready:1,receipt:2}
  const assets={}
  for(const [key,id] of Object.entries(frameNumbers))Object.defineProperty(assets,key,{get:()=>greenerArt.file(id)})
  // Keep the review demo's balance when moving between the four main tabs.
  // Looking at a reward does not mark the activity on Dashboard as read.
  const profileView={get pending(){return greenerArt.file(24)},get approved(){return greenerArt.file(25)}}
  const rewardViews={
    rewards:{name:'All',area:[20,241,60,44],get pending(){return greenerArt.file(26)},get approved(){return greenerArt.file(27)}},
    eco:{name:'Eco goods',area:[88,241,102,44],get pending(){return greenerArt.file(28)},get approved(){return greenerArt.file(29)}},
    vouchers:{name:'Vouchers',area:[198,241,98,44],get pending(){return greenerArt.file(30)},get approved(){return greenerArt.file(31)}}
  }
  const tabs=[['home','Tasks'],['dashboard','Dashboard'],['ov','Map'],['profile','Profile']]
  const geo = {"kingston":{"spots":[[2,27,376,176,56],[1,31,226,44,44]],"top":465,"rows":[["Pick up litter","Litter · 5 mins","+20 pts"]],"name":"Kingston Park","meta":"300 m away · 1 task"},"done":{"spots":[[1,27,268,180,56],[0,124,172,44,44],[2,31,430,44,44]],"top":533,"rows":[],"name":"Latchmere Rec","meta":"200 m away · 3 of 3 done"},"town":{"spots":[[3,166,339,163,56],[2,31,242,44,44]],"top":465,"rows":[["Recycle at Boots","Recycle · 5 mins","+15 pts"]],"name":"Town Centre","meta":"400 m away · 1 task"},"canbury":{"spots":[[0,120,151,199,56],[1,31,259,44,44]],"top":397,"rows":[["Water the young trees","Planting · 5 mins","+25 pts"],["Weed the community bed","Planting · 5 mins","+30 pts"]],"name":"Canbury Gardens","meta":"700 m away · 2 tasks"},"gate":{"spots":[[4,47,398,234,56],[2,31,218,44,44],[3,170,321,44,44]],"top":465,"rows":[["Clear leaves from the path","Litter · 5 mins","+10 pts"]],"name":"Kingston Gate Garden","meta":"800 m away · 1 task left"},"litter":{"spots":[[2,27,424,176,56],[4,47,610,234,56]]},"recycle":{"spots":[[3,166,527,163,56]]},"planting":{"spots":[[0,120,166,199,56]]},"ov":{"spots":[[0,120,166,199,56],[1,27,268,180,56],[2,27,424,176,56],[3,166,527,163,56],[4,47,610,234,56]]}}
  // Pre-filtered place views preserve the category, including on return.
  const filteredDetail={
    kingston:{filter:"litter",spots:[[2,27,376,176,56]],get artwork(){return greenerArt.file(32)}},
    gate:{filter:"litter",spots:[[4,47,398,234,56],[2,31,218,44,44]],get artwork(){return greenerArt.file(33)}},
    town:{filter:"recycle",spots:[[3,166,339,163,56]],get artwork(){return greenerArt.file(34)}},
    canbury:{filter:"planting",spots:[[0,120,151,199,56]],get artwork(){return greenerArt.file(35)}}
  }
  // This portfolio uses the position shown in the artwork. It never asks for GPS data.
  const here=el('sample-location')
  let hereTimer
  function hideLocation(){
    clearTimeout(hereTimer)
    here.hidden=true
  }
  function locate(filter){
    pick(filter)
    const live=el('map-state')
    live.textContent='Sample location · '+(filter==='ov'?'All tasks':labels[filter])
    here.hidden=false
    if(keyboard)hits.querySelector('[data-go="locate"]')?.focus({preventScroll:true})
    hereTimer=setTimeout(()=>{
      here.hidden=true
      if(state===filter)live.textContent=labels[state]
    },2400)
  }
  const parks = ['canbury','done','kingston','town','gate']
  const filters = ['ov','litter','recycle','planting']
  const labels = {ov:'Nearby places',litter:'Litter',recycle:'Recycle',planting:'Planting',detail:'Pick up litter',home:'Tasks',dashboard:'Dashboard',profile:'Profile',stamp:'Park completed',
    submit:'Submit · Sample photo',ready:'Photo attached',receipt:'At submission'}
  let state='ov',returnTo='ov',detailBack='kingston',rewardsBack='home',lastFocus=null
  let keyboard=false
  modal.addEventListener('keydown',()=>{keyboard=true},true)
  modal.addEventListener('pointerdown',()=>{keyboard=false},true)
  const homeArt={get ov(){return assets.home},
    get litter(){return greenerArt.file(36)},
    get recycle(){return greenerArt.file(37)},
    get planting(){return greenerArt.file(38)},
  }

  let taskScroll=0
  // Tasks and Map share a single category. Only the list scrolls inside the phone.
  const categories=['All tasks','Litter','Recycle','Planting']
  const taskAreas=[[20,243,64,44],[92,243,65,44],[165,243,79,44],[252,243,80,44]]
  function filterButtons(onList){
    const areas=taskAreas
    filters.forEach((key,i)=>{
      const b=add(key,areas[i],categories[i],onList?'':'map-category',()=>{
        if(key===returnTo && (onList||state===key))return
        if(onList){returnTo=key;pick('home')}else pick(key)
      })
      b.setAttribute('aria-pressed', String(returnTo===key))
      if(onList&&returnTo===key){
        const chip=document.createElement('span')
        chip.style.cssText='position:absolute;inset:5% 0;background:#393226;color:#fffef9;border-radius:99px;display:grid;place-items:center;font:600 clamp(10px,1.45vh,14px) Archivo,sans-serif'
        chip.textContent=i?categories[i]:'All'
        b.append(chip)
      }
      b.addEventListener('keydown',ev=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key))return
        ev.preventDefault()
        const idx=ev.key==='Home'?0:ev.key==='End'?filters.length-1:(i+(ev.key==='ArrowLeft'?-1:1)+filters.length)%filters.length
        hits.querySelectorAll('button[aria-pressed]')[idx]?.click()
      })
    })
  }
  function taskList(){
    const all=returnTo==='ov'
    const present=geo[returnTo].spots.map(s=>parks[s[0]])
    const placeKeys=['kingston','town','canbury','gate','done'].filter(key=>present.includes(key))
    const count=placeKeys.reduce((s,key)=>s+geo[key].rows.length,0)
    img.src=homeArt[returnTo]
    img.alt='Tasks near you. '+categories[filters.indexOf(returnTo)]+'. '+count+(count===1?' task.':' tasks.')
    el('map-state').textContent=all?'Tasks':'Tasks · '+labels[returnTo]
    const pins=all?{kingston:[12,122,133,44],town:[245,90,128,44],canbury:[228,36,44,44],done:[65,53,44,44]}
      :returnTo==='litter'?{kingston:[12,122,133,44]}:returnTo==='recycle'?{town:[245,90,128,44]}:{canbury:[213,38,158,44]}
    for(const [key,area] of Object.entries(pins)){
      const b=add(key,area,'Show '+geo[key].name+' on map')
      b.title=geo[key].name
    }
    add('rewards',[269,191,104,44],'Rewards')
    filterButtons(true)
    // The same transparent controls sit over the native Figma artwork in every state.
    const list=document.createElement('div')
    list.className=all?'task-results has-scroll':'task-results'
    list.setAttribute('role','group')
    list.setAttribute('aria-label','Nearby tasks by distance')
    const body=document.createElement('div')
    const h=all?664:466
    body.style.height=(h/466*100)+'%'
    if(all)body.style.backgroundImage='url("'+greenerArt.file(39)+'")'
    list.append(body);hits.append(list)
    function row(key,y,height,name,where){
      const button=add(key,[0,0,393,1],name,'row')
      button.style.top=(100*y/h)+'%'
      button.style.height=(100*height/h)+'%'
      button.title=where
      body.append(button)
    }
    let top=0
    for(const key of placeKeys){
      const place=geo[key]
      const caption=place.name+' · '+place.meta
      if(!place.rows.length){
        row(key,top-4,44,place.name+' · Stamp collected','Open '+place.name)
        continue
      }
      row(key,top,50,caption,'Show '+place.name+' on map')
      top+=52
      for(const info of place.rows){
        row(key==='kingston'?'detail':key,top,68,key==='kingston'?info[0]:info.join(' · '),key==='kingston'?info[0]:'Show '+place.name+' on map')
        top+=68
      }
      top+=16
    }
    if(all){
      list.scrollTop=taskScroll
      list.addEventListener('scroll',()=>{if(list.isConnected)taskScroll=list.scrollTop},{passive:true})
    }
  }

  // Use the same 393 × 852 coordinate system as the artwork and hit areas.
  // Keep one live set of controls. Only temporary, inert pieces move over it.
  const phone=el('phone')
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  const easeOut='cubic-bezier(.2,.76,.23,1)'
  const settle='cubic-bezier(.18,.77,.24,1)'
  const travel='cubic-bezier(.35,.04,.15,1)'
  let activeScene=null,stampBack='home'
  const camera={kingston:48,done:0,canbury:15,town:188,gate:212}
  const warm=new Map()
  function prepare(sources){
    if(navigator.connection?.saveData)return
    for(const src of sources){
      if(!src || warm.has(src)||(!src.startsWith("blob:")&&src!==assets.beforeInk))continue
      const asset=new Image()
      asset.decoding='async'
      asset.fetchPriority='low'
      asset.src=src
      warm.set(src,asset)
      if(warm.size>7)warm.delete(warm.keys().next().value)
    }
  }
  function warmNext(k){
    const path={ov:[13,23],home:[13,23],kingston:[23,0],detail:[0],submit:[1],ready:[2],receipt:[3,11],done:[5],stamp:[24],planting:[35],recycle:[34],litter:[32]}
    if(path[k])greenerArt.warm(path[k])
    if(k==='ov'||k==='home')prepare([assets.kingston,assets.detail,assets.done,assets.beforeInk])
    if(k==='kingston'||k==='detail')prepare([assets.detail,assets.submit])
    if(k==='submit')prepare([assets.ready])
    if(k==='ready')prepare([assets.receipt])
    if(k==='receipt')prepare([pointsScreens[phase][period]])
    if(k==='dashboard')prepare([pointsScreens.approved[period],activityViews.approved])
    if(k==='done'||k==='profile')prepare([assets.stamp,assets.beforeInk,profileView.pending])
    if(k==='stamp')prepare([assets.beforeInk,profileView.pending,profileView[phase==='pending'?'pending':'approved']])
  }
  function stopScene(){
    if(!activeScene)return
    const {layer,animations,dock}=activeScene
    if(dock)dock.style.removeProperty('visibility')
    activeScene=null
    for(const motion of animations)motion.cancel()
    layer.remove()
  }
  still.addEventListener?.('change',stopScene)
  // A second tap on a departing button must not hit a different action underneath.
  let lastPress=null
  hits.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(!b||!e.detail||b.classList.contains('dock-tab'))return
    const now=performance.now()
    if(lastPress&&now-lastPress.when<270&&lastPress.dest===state&&
        Math.hypot(lastPress.x-e.clientX,lastPress.y-e.clientY)<16&&
        (b.classList.contains('blank')||['receipt','ready','submit','profile','stamp'].includes(state))){
      e.preventDefault()
      e.stopImmediatePropagation()
      return
    }
    lastPress={x:e.clientX,y:e.clientY,when:now,dest:b.dataset.go}
  },true)
  let pendingArt=null
  mapApproval.addEventListener('click',()=>{
    pendingArt=phase==='pending'?img.getAttribute('src'):null
    stopScene()
  },true)
  mapApproval.addEventListener('click',()=>{
    if(modal.open&&state==='dashboard'&&pendingArt&&phase==='approved')transition('pending','awarded',pendingArt)
    pendingArt=null
  })
  mapControls.addEventListener('click',stopScene,true)
  function stampBackdrop(k,source,dock,priorButton){
    phone.querySelector('.park-backdrop')?.remove()
    if(k!=='stamp')return
    const base=document.createElement('div')
    base.className='park-backdrop'
    base.setAttribute('aria-hidden','true')
    const art=new Image()
    art.src=source||assets.home
    art.alt=''
    base.append(art)
    if(dock){
      dock.style.cssText='position:absolute;inset:0'
      base.append(dock)
    }
    if(priorButton){
      const visual=document.createElement('div')
      visual.className=priorButton.className
      visual.style.cssText='position:absolute;'+priorButton.style.cssText
      visual.innerHTML=priorButton.innerHTML
      base.append(visual)
    }
    img.before(base)
  }
  function transition(from,to,oldSrc,previousDock,stampExit,listCopy){
    stopScene()
    if(still.matches || !phone.animate || (!oldSrc&&to!=='stamp'))return
    const startY=releaseDistance
    const src=img.getAttribute('src')
    if(!src || src===oldSrc)return
    const layer=document.createElement('div')
    layer.className='scene-motion'
    layer.setAttribute('aria-hidden','true')
    layer.inert=true
    img.after(layer)
    const scene=activeScene={layer,animations:[]}
    const pendingDock=hits.querySelector('[data-active-tab]')?.ownerSVGElement
    if(pendingDock&&!previousDock){
      scene.dock=pendingDock
      pendingDock.style.visibility='hidden'
    }
    function move(node,frames,duration,delay=0,easing=easeOut){
      if(!node)return
      const a=node.animate(frames,{duration,delay,easing,fill:'both'})
      scene.animations.push(a)
      a.finished.catch(()=>{})
      return a
    }
    // Clip independent regions without resampling, stretching or editing the source files.
    function tile(source,x=0,y=0,w=393,h=852,r=0){
      const box=document.createElement('div')
      box.className='motion-piece'
      Object.assign(box.style,{left:x/393*100+'%',top:y/852*100+'%',width:w/393*100+'%',height:h/852*100+'%',borderRadius:r/393*100+'cqw'})
      if(source){
        const art=new Image()
        art.alt=''
        Object.assign(art.style,{left:-x/w*100+'%',top:-y/h*100+'%',width:393/w*100+'%',height:852/h*100+'%'})
        art.src=source
        box.append(art)
      }
      layer.append(box)
      return box
    }
    const out=[{opacity:1},{opacity:0}],into=[{opacity:0},{opacity:1}]
    const px=n=>(n/393*100)+'cqw'
    const y=n=>'translateY('+px(n)+')'
    const inset=(top,right,bottom,left,r=0)=>'inset('+[top,right,bottom,left].map(px).join(' ')+' round '+px(r)+')'
    const reveal=(node,ms,delay,distance=8)=>move(node,[{opacity:0,transform:y(distance)},{opacity:1,transform:'none'}],ms,delay)
    function screen(source,dock,copy){
      const panel=tile(source)
      if(dock){
        const clone=dock.cloneNode(true)
        clone.style.cssText='position:absolute;inset:0'
        panel.append(clone)
      }
      if(copy){
        panel.append(copy)
        copy.scrollTop=Number(copy.dataset.scroll)||0
      }
      return panel
    }
    function restoreStamp(){
      const back=tile(null)
      back.style.background='#17150f'
      if(stampExit)back.append(stampExit.cloneNode(true))
      const card=tile(oldSrc,24,250,345,358,24)
      return {back,card}
    }
    function press(){
      const base=phone.querySelector('.park-backdrop')
      const frame=tile(null)
      frame.style.overflow='visible'
      const card=tile(src,24,250,345,358,24)
      card.style.boxShadow='0 3cqw 9cqw #17241436,0 .3cqw .65cqw #17241414'
      // These two original views use the same photograph. The unsullied left
      // half of the first print hides the second print until ink touches paper.
      const clean=tile(assets.beforeInk,28,251,172,168)
      clean.style.borderRadius='50%'
      clean.style.maskImage='radial-gradient(ellipse closest-side,#000 98%,transparent)'
      frame.append(card,clean)
      move(img,[{opacity:0},{opacity:0}],775)
      move(base,[{opacity:1,filter:'blur(0)'},{opacity:.51,filter:'blur('+px(3)+')'}],335)
      const origin=from==='done'?88:from==='profile'?-20:18
      move(frame,[
        {opacity:0,transform:y(origin)+' scale(.93)',offset:0},
        {opacity:1,offset:.46},
        {opacity:1,transform:'none'}
      ],340,0,settle)
      move(frame,[
        {transform:'scale(1)'},{transform:'scale(.987)',offset:.27},
        {transform:'scale(1.002)',offset:.76},{transform:'scale(1)'}
      ],265,350,'cubic-bezier(.26,.03,.36,1)').effect.updateTiming({fill:'forwards'})
      // The print travels a few millimetres from one edge of the die to the other.
      move(clean,[
        {opacity:1,clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)'},
        {opacity:.76,clipPath:'polygon(55% 0,100% 0,100% 100%,19% 100%)',offset:.44},
        {opacity:0,clipPath:'polygon(100% 0,100% 0,100% 100%,100% 100%)'}
      ],145,350,'cubic-bezier(.3,0,.3,1)')
    }
    function collect(){
      const {back,card}=restoreStamp()
      const returning=to!=='profile'||stampBack==='profile'
      if(returning){
        move(back,out,235)
        move(card,[{opacity:1,transform:'none'},{opacity:0,transform:y(18)+' scale(.96)'}],195)
        return
      }
      // Keep the slot empty until the impression reaches the collection.
      const slot=tile(null,44,341,59,59)
      slot.style.background='#fcfbf8'
      layer.insertBefore(slot,back)
      const surface=tile(src)
      surface.append(slot)
      layer.insertBefore(surface,back)
      move(surface,[{opacity:1},{opacity:1}],540)
      const dock=hits.querySelector('[data-active-tab]')?.ownerSVGElement
      if(dock){
        const copy=dock.cloneNode(true)
        copy.style.cssText='position:absolute;inset:0'
        surface.append(copy)
        move(dock,[{opacity:0},{opacity:0}],600)
      }
      // Extract only pigment, keeping the real chips and lettering. The aligned
      // photo pair cancels the trees; the mask never contains an enlarged sticker.
      const pigment=tile(null,31,252,168,168)
      pigment.style.cssText+=';isolation:isolate;border-radius:50%;filter:url(#park-ink)'
      for(const source of [oldSrc,assets.beforeInk]){
        const sheet=tile(source,31,252,168,168)
        Object.assign(sheet.style,{left:0,top:0,width:'100%',height:'100%'})
        if(source===assets.beforeInk)sheet.style.mixBlendMode='difference'
        pigment.append(sheet)
      }
      const cover=tile(assets.beforeInk,31,252,168,168)
      cover.style.borderRadius='50%'
      layer.insertBefore(cover,pigment)
      const veil=tile(null)
      veil.style.background='#f1f0ec'
      layer.insertBefore(veil,pigment)
      move(veil,[{opacity:0},{opacity:.97,offset:.29},{opacity:.85,offset:.42},{opacity:0}],328,0,'linear')
      move(back,out,39,83,'linear')
      move(card,out,103,0,'linear')
      move(cover,out,85,18,'linear')
      const halo=tile(null,31,252,168,168)
      halo.style.cssText+=';border-radius:50%;background:radial-gradient(closest-side,#fdfcf9 65%,#fdfcf9df 88%,transparent 100%)'
      layer.insertBefore(halo,pigment)
      move(halo,[{opacity:0},{opacity:.95,offset:.38},{opacity:.95,offset:.75},{opacity:0}],468,0,'linear')
      move(pigment,[{opacity:0},{opacity:1,offset:.205},{opacity:1,offset:.88},{opacity:0}],540,0,'linear')
      for(const node of [pigment,halo])move(node,[
        {transform:'none'},
        {transform:y(-7)+' rotate(-3deg) scale(.91)',offset:.19},
        {transform:'translate('+px(-41.5)+','+px(34.5)+') scale(.325)',offset:.85},
        {transform:'translate('+px(-41.5)+','+px(34.5)+') scale(.34)'}
      ],475,75,travel)
      move(slot,out,85,458)
    }
    function mapChange(){
      const before=geo[from].top,after=geo[to].top
      const delta=(camera[from]||0)-(camera[to]||0)
      const duration=Math.abs(delta)>120?420:332
      const viewport=tile(null)
      const fixed=102
      viewport.style.clipPath=inset(fixed,0,93,0)
      function within(node){viewport.append(node);return node}
      const map=within(tile(oldSrc,0,fixed,393,759-fixed))
      if(before&&!after&&startY>0){
        map.remove()
        const falling=within(tile(oldSrc,20,before,353,724-before,20))
        move(falling,[{transform:y(startY),opacity:1},{transform:y(startY+112),opacity:0}],212,0,'ease-out')
        return
      }
      if(before&&!after){
        // Never let the departing card or its shadow ride the map itself.
        map.style.clipPath='inset(0 0 '+px(765-before)+' 0)'
        const streets=within(tile(src,0,fixed,393,759-fixed))
        move(streets,[{transform:y(-delta),opacity:0},{opacity:1,offset:.6},{transform:'none',opacity:1}],duration)
        move(map,[{transform:'none',opacity:1},{transform:y(delta),opacity:0}],duration)
        const leaving=within(tile(oldSrc,20,before,353,724-before,20))
        move(leaving,[{transform:'none',opacity:1},{transform:y(46),opacity:0}],204,0,'cubic-bezier(.34,0,.54,.72)')
        return
      }
      if(!after){
        move(map,out,174)
        return
      }
      // Two views of the same street grid share a single camera path. The
      // category row, map attribution and tab bar stay pinned to the phone.
      const streets=within(tile(src,0,fixed,393,after-fixed))
      move(map,[{transform:'none'},{transform:y(delta)}],duration,0,settle)
      move(map,out,duration*.38,duration*.62,'linear')
      move(streets,[{transform:y(-delta)},{transform:'none'}],duration,0,settle)
      move(streets,into,142,0,'linear')
      const foot=within(tile(src,0,724,393,35))
      move(foot,into,105)
      const card=within(tile(src,20,after,353,724-after,20))
      card.style.boxShadow='0 1.3cqw 4cqw #30261724,0 .2cqw .65cqw #30261712'
      const start=before?12:22
      move(card,[
        {transform:y(start)+' scale(.989)',opacity:0},
        {opacity:1,offset:.38},
        {transform:'none',opacity:1}
      ],duration,0,settle)
      const view=hits.querySelector('.stamp-trigger span')
      if(view)reveal(view,184,148,6)
    }
    function parkToTask(reverse){
      const place=reverse?src:oldSrc
      const artwork=assets.detail
      const dock=reverse?hits.querySelector('[data-active-tab]')?.ownerSVGElement:previousDock
      const park=screen(place,dock)
      if(reverse&&dock)move(dock,[{opacity:0},{opacity:0}],440)
      const veil=tile(null)
      veil.style.background='#202214'
      const page=tile(null)
      page.style.background='#585439'
      const hero=tile(artwork,0,39,393,244)
      const paper=tile(null,0,226,393,630)
      paper.style.cssText+=';border-radius:8cqw 8cqw 0 0;background:#fdfcfa'
      const content=tile(artwork,0,226,393,482)
      const cta=tile(artwork,0,709,393,115)
      const header=tile(artwork,0,226,393,112)
      content.style.clipPath=inset(112,0,0,0)
      const thumb=tile(place,20,465,353,116)
      const intro=tile(place,20,581,353,143)
      page.append(hero,thumb,paper,content,header,intro,cta)
      const title=tile(artwork,0,0,393,48)
      const home=tile(artwork,0,824,393,28)
      // The two Figma photographs share a centre at (196.5,123.5) and (196.5,523).
      // Grow the frame, revealing the extra height without stretching the photo.
      const span=reverse?370:435
      function joint(node,keys,dur=span,delay=0,easing=travel){
        const ordered=reverse?keys.slice().reverse():keys
        return move(node,ordered,dur,reverse?Math.max(0,span-delay-dur):delay,easing)
      }
      joint(veil,[{opacity:0},{opacity:.2}])
      const navPaper=tile(null,0,759,393,68)
      navPaper.style.background='#fff'
      layer.insertBefore(navPaper,veil)
      joint(navPaper,into,97,157,'linear')
      joint(page,[{clipPath:inset(465,20,128,20,20)},{clipPath:inset(39,0,28,0,0)}])
      hero.style.transformOrigin='50% '+px(84.5)
      joint(hero,[{transform:y(399.5)+' scale(.903)'},{transform:'none'}])
      joint(thumb,[{transform:'scale(1.029)'},{transform:y(-399.5)+' scale(1.165)'}])
      joint(thumb,out,86,70,'linear')
      joint(paper,[{transform:y(355)},{transform:'none'}])
      joint(content,[{transform:y(355)},{transform:'none'}])
      joint(content,into,130,72,easeOut)
      joint(header,[{transform:y(355)},{transform:'none'}])
      joint(header,into,138,69,easeOut)
      joint(intro,[{transform:'none'},{transform:y(-355)}])
      joint(intro,out,71,0,'linear')
      joint(cta,into,127,span-150,easeOut)
      joint(title,into,69,span-115,'linear')
      joint(home,into,125,span-154,'linear')
      if(!reverse)move(park,[{opacity:1},{opacity:1}],span)
    }
    function photoChange(){
      const attach=to==='ready'
      const pad=[24,216,345,300,19]
      const former=tile(oldSrc,...pad)
      if(attach){
        const image=tile(src,...pad)
        move(image,[
          {clipPath:inset(72,75,72,75,38),opacity:0},
          {opacity:1,offset:.45},
          {clipPath:inset(0,0,0,0,19),opacity:1}
        ],338,0,'cubic-bezier(.21,.65,.16,1)')
        move(image.firstChild,[{transform:'scale(1.05)'},{transform:'none'}],440,0,settle)
      }else move(former,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(.974)'}],172)
      move(tile(oldSrc,291,164,87,41),out,156,attach?114:0)
      // Swap messages at rest, leaving the note's text and insertion point untouched.
      const base=tile(null,24,641,345,50)
      base.style.background='#fdfcfa'
      const label=tile(oldSrc,24,641,345,50)
      move(label,out,115)
      move(base,out,140,113)
      const button=tile(oldSrc,145,743,224,56,28)
      move(button,out,196,attach?108:0)
    }
    function send(){
      const paper=tile(null)
      paper.style.background='#fdfcfa'
      tile(src,0,0,393,42)
      tile(src,0,824,393,28)
      move(tile(oldSrc,0,42,393,174),out,135)
      move(tile(oldSrc,0,516,393,307),out,150)
      reveal(tile(src,66,42,326,68),219,164,6)
      reveal(tile(src,0,418,393,103),258,137,14)
      reveal(tile(src,0,521,393,152),250,191,12)
      reveal(tile(src,0,680,393,144),232,221,8)
      const photo=tile(src,24,116,345,299,20)
      move(photo,[{transform:y(100)},{transform:'none'}],395,0,travel)
      const check=tile(null,24,54,36,36,18)
      check.style.background='#3c5536'
      check.innerHTML='<svg class="approval-check" viewBox="0 0 36 36"><path d="M11.5 18.3l4.2 4.2 8.8-9" fill="none" stroke="white" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" pathLength="1" stroke-dasharray="1"/></svg>'
      move(check,[{opacity:0,transform:'scale(.56)'},{opacity:1,transform:'scale(1.04)',offset:.78},{opacity:1,transform:'none'}],235,176)
      move(check.firstChild.firstChild,[{strokeDashoffset:1},{strokeDashoffset:0}],193,238)
      move(check,out,75,475).effect.updateTiming({fill:'forwards'})
      move(tile(src,24,54,36,36,18),into,70,472)
    }
    function toDashboard(){
      const dock=hits.querySelector('[data-active-tab]')?.ownerSVGElement
      const sheet=tile(null,0,38,393,788)
      sheet.style.background='#fdfcfa'
      move(tile(oldSrc,0,38,393,78),out,146,14,'linear')
      move(tile(oldSrc,0,415,393,408),out,88,7,'linear')
      const heading=tile(src,0,38,393,164)
      const target=tile(src,0,202,393,81)
      const chart=tile(src,0,283,393,476)
      reveal(chart,244,96,8)
      move(heading,into,184,159)
      const empty=tile(null,19,205,65,67)
      empty.style.background='#fdfcfa'
      move(empty,out,45,398)
      move(target,into,162,233)
      reveal(dock,210,145,7)
      // The attached photo becomes the entry in the activity log.
      const photo=tile(oldSrc,24,116,345,299,20)
      photo.style.transformOrigin='center'
      move(photo,[
        {transform:'none',clipPath:inset(0,0,0,0,20)},
        {transform:'translate('+px(-145.5)+','+px(-27.5)+') scale(.2074)',clipPath:inset(0,23,0,23,63)}
      ],422,0,travel)
      move(photo,out,65,396)
    }
    function earned(){
      // Roll the actual balance glyphs, with the labels and green card held still.
      const replace=(x,top,w,h,delay=0)=>{
        const cover=tile(null,x,top,w,h)
        cover.style.background='#fdfcfa'
        const prior=tile(oldSrc,x,top,w,h)
        move(prior,out,90,delay)
        move(cover,out,125,delay+72)
      }
      replace(295,202,83,74)
      // Only the middle digit changes 540 → 560.
      const number=tile(null,62,133,25,41)
      for(const [i,source] of [oldSrc,src].entries()){
        const item=tile(source,62,133,25,41)
        Object.assign(item.style,{inset:0,width:'100%',height:'100%'})
        number.append(item)
        move(item,[{transform:y(i?41:0)},{transform:y(i?0:-41)}],279,59,travel)
      }
      replace(272,477,105,38,100)
      replace(340,591,33,33,170)
      replace(347,629,30,31,191)
      move(tile(oldSrc,140,630,198,28),out,167,167)
      if(period==='Week'){
        replace(18,373,57,20,100)
        move(tile(oldSrc,18,393,308,42),out,175,108)
        const mask=tile(null,328,331,46,105)
        mask.style.background='#fdfcfa'
        const oldBar=tile(oldSrc,328,331,46,105)
        const newBar=tile(src,328,331,46,105)
        move(oldBar,out,88,82)
        const column=tile(null,328,331,46,105)
        Object.assign(newBar.style,{inset:0,width:'100%',height:'100%'})
        column.append(newBar)
        move(newBar,[{transform:y(15),opacity:0},{opacity:1,offset:.34},{transform:'none',opacity:1}],316,131,settle)
        move(mask,out,92,357)
      }else replace(14,335,364,120,108)
    }
    function changeTab(a,b){
      const direction=Math.sign(b-a)
      if(!direction){
        move(tile(oldSrc,0,to==='home'?241:80,393,to==='home'?518:679),out,164)
        return
      }
      const board=tile(null)
      board.style.clipPath=inset(38,0,93,0)
      if(geo[from]||geo[to])move(tile(oldSrc,0,0,393,38),out,160,15)
      const prior=screen(oldSrc,null,listCopy)
      const list=hits.querySelector('.task-results')
      const newList=list?.cloneNode(true)
      if(newList)newList.dataset.scroll=list.scrollTop
      const incoming=screen(src,null,newList)
      board.append(prior,incoming)
      if(list)move(list,[{opacity:0},{opacity:0}],309)
      incoming.style.boxShadow='0 0 5cqw #302a2118'
      move(prior,[{transform:'none'},{transform:'translateX('+(-23*direction)+'%)'}],307,0,travel)
      move(incoming,[{transform:'translateX('+(100*direction)+'%)'},{transform:'none'}],307,0,travel)
      const highlight=hits.querySelector('[data-active-tab]')
      if(highlight)move(highlight,[{clipPath:tabWindow(a)},{clipPath:tabWindow(b)}],300,0,travel)

    }
    function stack(back){
      const dock=hits.querySelector('[data-active-tab]')?.ownerSVGElement
      const first=screen(oldSrc,previousDock,listCopy)
      const second=screen(src,dock)
      const lower=back?second:first,upper=back?first:second
      layer.append(upper)
      if(dock)move(dock,[{opacity:0},{opacity:0}],331)
      // Only the content pans, never a second status bar or home indicator.
      const body=tile(null)
      body.style.clipPath=inset(39,0,28,0)
      body.append(lower,upper)
      const bottom=tile(oldSrc,0,824,393,28)
      const top=tile(oldSrc,0,0,393,39)
      move(top,out,103,8)
      move(bottom,out,128,48)
      upper.style.boxShadow='-1.6cqw 0 7cqw #302a211a'
      const pan=[{transform:'none'},{transform:'translateX(-10%)'}]
      const push=[{transform:'translateX(100%)'},{transform:'none'}]
      move(lower,back?pan.reverse():pan,332,0,settle)
      move(upper,back?push.reverse():push,332,0,settle)
      if(!note.hidden)move(note,into,103,216)
      const list=hits.querySelector('.task-results')
      if(list)move(list,into,105,225)
    }
    function paint(){
      if(activeScene!==scene || !modal.open || still.matches)return
      layer.replaceChildren()
      if(scene.dock)scene.dock.style.removeProperty('visibility')
      const tab=k=>tabs.findIndex(([id])=>id===(geo[k]?'ov':k))
      const prevTab=tab(from),nextTab=tab(to)
      if(to==='stamp')press()
      else if(from==='stamp')collect()
      else if(geo[from]&&geo[to])mapChange()
      else if((from==='kingston'&&to==='detail')||(from==='detail'&&to==='kingston'))parkToTask(to==='kingston')
      else if((from==='submit'&&to==='ready')||(from==='ready'&&to==='submit'))photoChange()
      else if(from==='ready'&&to==='receipt')send()
      else if(from==='receipt'&&to==='dashboard')toDashboard()
      else if(to==='awarded')earned()
      else if(prevTab>=0&&nextTab>=0)changeTab(prevTab,nextTab)
      else if(rewardViews[from]&&rewardViews[to])move(tile(oldSrc,0,239,393,562),out,170)
      else stack((from==='detail'&&to!=='submit')||(['ready','submit'].includes(from)&&to==='detail')||(rewardViews[from]&&!rewardViews[to]))
      Promise.allSettled(scene.animations.map(a=>a.finished)).then(()=>{
        if(activeScene===scene)stopScene()
      })
    }
    if(to==='stamp'&&oldSrc)screen(oldSrc,previousDock)
    else if(from==='stamp')restoreStamp()
    else if(oldSrc&&to!=='stamp'&&!startY)screen(oldSrc,previousDock,listCopy?.cloneNode(true))
    const layers=[img]
    if(to==='stamp'||from==='stamp'){
      const backing=new Image()
      backing.src=assets.beforeInk
      layers.push(backing)
    }
    // Keep slow decodes from reviving a scene the visitor has already left.
    const ready=Promise.all(layers.map(asset=>{
      if(!asset.decode)return Promise.resolve()
      const decoding=asset.decode()
      return asset===img?decoding:decoding.catch(()=>{})
    }))
    ready.then(()=>{
      if(activeScene===scene&&modal.open&&img.getAttribute('src')===src)paint()
      else if(activeScene===scene)stopScene()
    }).catch(()=>{if(activeScene===scene)stopScene()})
  }
  function tabWindow(index){
    const start=64.5+88*index-41.5
    return 'inset(767px '+(393-start-83)+'px 33px '+start+'px round 26px)'
  }
  // A card can be pulled down with mouse, touch or pen. The same close control
  // remains available to keyboard and reduced-motion users.
  let pull=null,releaseDistance=0
  const canPull='.card-photo,.stamp-trigger'
  hits.addEventListener('pointerdown',event=>{
    const source=event.target.closest(canPull)
    if(!event.isPrimary||event.button!==0||!source||!geo[state]?.top)return
    pull={pointer:event.pointerId,source,origin:event.clientY,key:state,travel:0}
  })
  hits.addEventListener('pointermove',event=>{
    if(!pull||event.pointerId!==pull.pointer||pull.key!==state)return
    const d=(event.clientY-pull.origin)*393/phone.getBoundingClientRect().width
    if(!pull.live&&d<7)return
    if(!pull.live){
      pull.live=true
      pull.source.setPointerCapture(event.pointerId)
      stopScene()
      const frame=document.createElement('div')
      frame.setAttribute('aria-hidden','true')
      frame.inert=true
      frame.className='drag-window'
      const top=geo[state].top
      const art=new Image(),card=new Image()
      art.src=assets[returnTo]
      card.src=img.getAttribute('src')
      card.style.clipPath='inset('+top/852*100+'% 5.08906% 15.02347% round 5.1cqw)'
      card.style.filter='drop-shadow(0 1cqw 1.4cqw #251f1929)'
      frame.append(art,card)
      phone.append(frame)
      Object.assign(pull,{frame,art,card,action:hits.querySelector('.stamp-trigger')})
    }
    const v=pull.travel=Math.min(216,Math.max(0,d))
    const alpha=Math.min(1,v/90)
    if(!still.matches){
      pull.art.style.clipPath='inset(15.258216% 0 10.91549% 0)'
      pull.art.style.transform='translateY('+(-camera[state]*(1-alpha)/393*100)+'cqw)'
      pull.card.style.transform='translateY('+v*.8/393*100+'cqw)'
      if(pull.action)pull.action.style.transform=pull.card.style.transform
    }else pull.frame.style.display='none'
  })
  function endPull(event){
    if(!pull||pull.pointer!==event.pointerId)return
    const drag=pull
    pull=null
    if(!drag.live)return
    drag.action?.style.removeProperty('transform')
    const accepted=event.type==='pointerup'&&drag.travel>=58&&drag.key===state
    // Suppress only the click generated by this drag.
    drag.source.addEventListener('click',block,{once:true,capture:true})
    function block(e){if(e.detail){e.preventDefault();e.stopImmediatePropagation()}}
    setTimeout(()=>drag.source.removeEventListener('click',block,true),200)
    if(accepted){
      releaseDistance=drag.travel*.8
      pick(returnTo)
      releaseDistance=0
    }
    if(!accepted&&!still.matches&&drag.frame.animate){
      const settle=drag.frame.animate([{opacity:1},{opacity:0}],{duration:172,easing:easeOut})
      drag.card.animate([{transform:drag.card.style.transform},{transform:'none'}],{duration:163,easing:easeOut})
      drag.art.animate([{transform:drag.art.style.transform},{transform:'translateY('+(-camera[state]/393*100)+'cqw)'}],{duration:163,easing:easeOut})
      settle.finished.then(()=>drag.frame.remove(),()=>drag.frame.remove())
    }else drag.frame.remove()
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])hits.addEventListener(name,endPull)
  function clearPull(){
    pull?.frame?.remove()
    pull=null
    phone.querySelectorAll('.drag-window').forEach(node=>node.remove())
  }

  const routes={
    ov:[21], litter:[18], recycle:[19], planting:[20],
    kingston:[13],done:[14],town:[15],canbury:[16],gate:[17],
    detail:[23],submit:[0],ready:[1],receipt:[2],stamp:[5],profile:[24,25],
    dashboard:[3,4,7,8,9,10,11,12],
    rewards:[26,27],eco:[28,29],vouchers:[30,31]
  }
  const taskPages={ov:[22,39],litter:[36],recycle:[37],planting:[38]}
  const filteredPages={kingston:32,gate:33,town:34,canbury:35}
  function need(key,filter=returnTo){
    if(key==='home')return taskPages[filter]
    if(filteredDetail[key]?.filter===filter)return [filteredPages[key]]
    if(key==='stamp'&&!img.hasAttribute('src'))return [5,22]
    return routes[key]||[]
  }
  const message=el('greener-wait')
  const retry=el('greener-retry')
  let attempt=0,starting=false
  function waitForArt(loading){
    hits.inert=loading
    phone.setAttribute('aria-busy',String(loading))
    message.hidden=!loading
    retry.hidden=true
  }
  function pick(k) {
    const ticket=++attempt
    const ids=need(k)
    if(greenerArt.ready(ids)){
      if(!message.hidden)waitForArt(false)
      moveTo(k)
      return
    }
    waitForArt(true)
    message.firstElementChild.textContent='Loading…'
    greenerArt.ensure(ids).then(()=>{
      if(ticket!==attempt||!modal.open)return
      waitForArt(false)
      moveTo(k)
    },()=>{
      if(ticket!==attempt||!modal.open)return
      phone.setAttribute('aria-busy','false')
      message.firstElementChild.textContent='Couldn’t load this screen.'
      retry.hidden=false
      retry.onclick=()=>pick(k)
    })
  }
  function moveTo(k){
    const oldSrc=modal.open&&!starting?img.getAttribute('src'):null
    clearPull()
    const previousDock=hits.querySelector('[data-active-tab]')?.ownerSVGElement?.cloneNode(true)
    if(k==='stamp')stampBack=modal.open&&!starting?state:'home'
    const stampExit=state==='stamp'?phone.querySelector('.park-backdrop')?.cloneNode(true):null
    const priorButton=hits.querySelector('.stamp-trigger')?.cloneNode(true)
    const previousList=hits.querySelector('.task-results')
    const listCopy=previousList?.cloneNode(true)
    if(listCopy)listCopy.dataset.scroll=previousList.scrollTop
    stopScene()
    stampBackdrop(k,oldSrc,previousDock,priorButton)
    const previous=state
    if(rewardViews[k]&&!rewardViews[previous])rewardsBack=previous==='profile'?'profile':'home'
    if(k==='detail' && state!=='submit' && state!=='ready')detailBack=state==='home'?'home':'kingston'
    if(filters.includes(k))returnTo=k
    if(parks.includes(k)&&filters.includes(state))returnTo=state
    if(parks.includes(k)&&!geo[returnTo].spots.some(s=>parks[s[0]]===k))returnTo='ov'
    state=k
    render()
    transition(oldSrc?previous:null,k,oldSrc,previousDock,stampExit,listCopy)
    starting=false
    warmNext(k)
    // Preserve a logical focus position after replacing the phone's controls.
    if(!modal.open || !keyboard)return
    const primary={detail:'submit',submit:'ready',ready:'receipt',receipt:'dashboard',home:'detail',profile:'rewards',stamp:'profile'}
    const buttonFor=dest=>[...hits.querySelectorAll('button')].find(b=>b.dataset.go===dest && b.tabIndex!==-1)
    let next
    if(rewardViews[k])next=buttonFor(rewardViews[previous]?k:rewardsBack)
    else if(rewardViews[previous]&&k===rewardsBack)next=buttonFor('rewards')
    else if(k==='home')next=previous==='detail'?buttonFor('detail'):buttonFor(returnTo)
    else if(k==='dashboard')next=phase==='pending'?mapApproval:mapControls.querySelector('.balance-trigger')
    else if(k==='profile'&&previous==='stamp')next=buttonFor('stamp')
    else if(parks.includes(k))next=buttonFor(k==='kingston'?'detail':k==='done'?'stamp':'summary')||buttonFor(returnTo)
    else if(filters.includes(k))next=(parks.includes(previous)&&buttonFor(previous))||buttonFor(k)
    else next=buttonFor(primary[k])
    if(next)next.focus({preventScroll:true})
  }
  let searchTrigger=null
  function closeSearch(){
    results.hidden=true
    results.replaceChildren()
    searchBox.hidden=true
    searchTrigger?.setAttribute('aria-expanded','false')
    hits.inert=false
  }
  function openSearch(){
    dismissCategory()
    hideLocation()
    searchBox.hidden=false
    searchTrigger.setAttribute('aria-expanded','true')
    search()
    query.focus({preventScroll:true})
  }
function add(dest,area,description,kind='',act=null){
 const b=document.createElement('button');b.type='button';b.dataset.go=dest;b.className=kind;b.setAttribute('aria-label',description);
 const [x,y,w,h]=area;
 Object.assign(b.style,{left:x/393*100+'%',top:y/852*100+'%',width:w/393*100+'%',height:h/852*100+'%'});
 if(kind==='blank')b.tabIndex=-1;
 if(kind==='card-photo'||kind==='stamp-trigger')b.addEventListener('touchmove',event=>{
   if(pull?.live&&event.cancelable)event.preventDefault()
 },{passive:false})
 b.addEventListener('click',()=>{if(act)act(b);else pick(dest)});
 hits.append(b);return b
}
function quick(b,row){
 lastFocus=b;const a=geo[state];el('where').textContent=a.name+' · '+a.meta.split(' · ')[0];el('what').textContent=row[0];el('when').textContent=row[1];el('points').textContent=row[2];
 closeSearch();shade.hidden=false;hits.inert=true;query.inert=true;el('back').focus()
}
function unquick(){
 shade.hidden=true;hits.inert=false;query.inert=false;if(lastFocus&&hits.contains(lastFocus))lastFocus.focus();lastFocus=null
}

  // The player previews one existing task. Replaying it must not award points twice.
  const taskDescriptions={
    detail:'Pick up litter in Kingston Park. 300 metres away. Bring a bag and gloves. Pick up litter by the pond for five minutes, then photograph what you collected. Your bag doesn’t need to be full. 20 points after approval.',
    submit:'Kingston Park. Location confirmed. Add a sample photo of what you collected to continue. No camera access or upload.',
    ready:'Kingston Park. Sample photo attached. Review within 24 hours. 20 points after approval.',
    receipt:'At submission, 540 points were available and 20 were pending for Kingston Park. View progress for the current balance.'
  }
  function showTask(k){
    if(k==='detail'){
      add(detailBack,[19,45,48,48],detailBack==='home'?'Back to Tasks':'Back to Kingston Park')
      add('submit',[145,743,224,56],'Start task','main-action')
    }else if(k==='receipt'){
      add('dashboard',[24,693,345,56],'View progress')
      add('home',[90,760,213,44],'Find another task')
    }else{
      add('detail',[20,50,44,44],'Back to Pick up litter')
      if(k==='submit'){
        add('ready',[104,293,185,52],'Take a photo (use sample)')
        add('ready',[112,355,169,44],'Choose from library (use sample)')
      }else{
        add('submit',[302,163,76,44],'Remove photo')
        add('receipt',[145,743,224,56],'Submit for review')
      }
    }
  }
  function showRewards(k,balance){
    const target=rewardsBack==='profile'?'Profile':'Tasks'
    const goods='Tree sapling, reusable cup and tote bag are available.'
    const voucher='You need '+(600-balance)+' more points for the £5 café voucher.'
    const items=k==='eco'?goods:k==='vouchers'?voucher:goods+' '+voucher
    img.alt='Rewards. '+balance+' points available. '+items+' Preview only. No redemption.'
    add(rewardsBack,[20,50,44,44],'Back to '+target)
    const choices=Object.keys(rewardViews)
    choices.forEach((key,index)=>{
      const {area,name}=rewardViews[key]
      const option=add(key,area,name)
      option.setAttribute('aria-pressed',String(k===key))
      option.addEventListener('keydown',event=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return
        event.preventDefault()
        const n=choices.length
        const next=event.key==='Home'?0:event.key==='End'?n-1:(index+(event.key==='ArrowLeft'?-1:1)+n)%n
        pick(choices[next])
      })
    })
  }
  function render(){
    dismissCategory()
    closeSearch()
    query.value=''
    query.blur()
    hits.replaceChildren()
    shade.hidden=true
    query.inert=false
    hideLocation()
    const k=state
    const filteredPlace=filteredDetail[k]?.filter===returnTo?filteredDetail[k]:null
    const a=filteredPlace?{...geo[k],spots:filteredPlace.spots}:geo[k]
    note.hidden=k!=='submit' && k!=='ready'
    mapControls.hidden=mapApproval.hidden=k!=='dashboard'
    const filter=a?.top?returnTo:k
    const rewards=rewardViews[k], balance=phase==='pending'?540:560
    el('map-state').textContent=rewards?'Rewards · Preview only':labels[k] || a.name
    if(k==='stamp'){
      img.src=assets.stamp
      img.alt='Latchmere Rec. All three tasks complete. Your new stamp is in Profile.'
      add('profile',[44,532,305,56],'See your stamps')
      add(stampBack,[0,0,393,247],'Dismiss stamp','blank')
      add(stampBack,[0,612,393,240],'Dismiss stamp','blank')
      return
    }
    if(rewards || k==='profile'){
      const view=rewards || profileView
      img.src=phase==='pending'?view.pending:view.approved
      if(rewards){
        showRewards(k,balance)
        return
      }
      img.alt='Profile. Latchmere is the newest park stamp. '+balance+' points available.'
      add('rewards',[251,206,115,44],'Rewards · '+balance+' points available')
      add('stamp',[46,341,58,70],'View Latchmere Rec stamp','stamp-slot')
    }else if(k==='dashboard'){
      refreshProgress()
      const recent=add('activity',[20,208,353,74],'View Kingston Park points activity','row',openActivity)
      recent.setAttribute('aria-controls','points-activity')
      recent.setAttribute('aria-expanded','false')
    }else{
      if(k!=='home')img.src=filteredPlace?.artwork||assets[k]
      img.alt=taskDescriptions[k] || (a?.name?a.name+' · '+a.meta+' · '+(a.rows.length?a.rows.map(r=>r.join(' ')).join(', '):'60 pts earned'):labels[k])
    }
    if(taskDescriptions[k]){
      showTask(k)
      return
    }
    if(a){
  img.alt='Kingston upon Thames · '+img.alt
  const boundary=262
  searchTrigger=add('search',[15,47,boundary-15,52],'Find a task or place','place-search',openSearch)
  searchTrigger.setAttribute('aria-controls','map-search')
  searchTrigger.setAttribute('aria-expanded','false')
  if(a.top)add(returnTo,[0,147,393,a.top-147],'Dismiss place card','blank');
  {
    const trigger=add('choose-category',[boundary,47,378-boundary,52],'Filter tasks, '+categories[filters.indexOf(returnTo)],'category-trigger',toggleCategory)
    trigger.setAttribute('aria-expanded','false')
    trigger.setAttribute('aria-controls','map-options')
  }
  for(const [i,x,y,w,h] of a.spots){
   if(a.top && !geo[filter].spots.some(s=>s[0]===i))continue
   const name=parks[i],c=geo[name];add(k===name?returnTo:name,[x,y,w+(k===name?4:0),h],(k===name?'Close ':'Open ')+c.name+' · '+c.meta)
  }
  if(a.top){
   const cardAction=k==='kingston'?'detail':k==='done'?'stamp':'summary'
   const surface=add(cardAction,[20,a.top,353,190],a.rows.length>1?'Show tasks at '+a.name:'Open task card for '+a.name,'card-photo',
     k==='kingston'||k==='done'?null:b=>{
       if(a.rows.length===1)return quick(b,a.rows[0])
       // Multiple offers share a place. Leave the choice of task to the visitor.
       const choices=[...hits.querySelectorAll('button[data-go="summary"].row')]
       if(keyboard)choices[0]?.focus({preventScroll:true})
       if(!still.matches&&phone.animate)choices.forEach((row,i)=>row.animate(
         [{backgroundColor:'transparent'},{backgroundColor:'#435f3417'},{backgroundColor:'transparent'}],
         {duration:405,delay:i*68,easing:'ease-out'}))
     })
   surface.tabIndex=-1
   add(returnTo,[325,a.top+4,44,44],'Close '+a.name+' card');
    if(k==='done'){
      const see=add('stamp',[20,a.top+46,353,70],'View Latchmere Rec stamp','stamp-trigger')
      see.innerHTML='<span>View stamp<svg viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="M3 8h10m-5-5 5 5-5 5"/></svg></span>'
    }
   a.rows.forEach((row,i)=>add(k==='kingston'?'detail':'summary',[20,a.top+191+i*68,353,68],row.join(' · '),'row',k==='kingston'?null:b=>quick(b,row)))
  }
  const locateButton=add('locate',[329,a.top?a.top-56:700,44,44],'Centre map on my location','',()=>locate(filter))
  locateButton.title='My location'
 }
    if(k==='home')taskList()
    const current=a?'ov':k
    const active=tabs.findIndex(([dest])=>dest===current)
    const icons=[
      '<rect x="3" y="4" width="18" height="18" rx="3"/><rect x="8" y="2" width="8" height="5" rx="2"/><path d="M8 12h.1M12 12h4M8 17h.1M12 17h4"/>',
      '<path d="M2 21h20M4 21v-8h5M9 21V8h6M15 21V3h5v18"/>',
      '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
      '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/>'
    ]
    if(active>=0){
      const bar=document.createElement('div')
      bar.setAttribute('aria-hidden','true')
      bar.style.cssText='position:absolute;inset:0;pointer-events:none'
      let svg='<svg width="100%" height="100%" viewBox="0 0 393 852" font-family="Archivo,sans-serif" font-size="12"><rect y="759" width="393" height="68" fill="#f8f7f2"/><rect x="18" y="762" width="357" height="62" rx="31" fill="#393226"/>'
      // Fixed targets. One moving mask reveals the dark version of each icon.
      function glyphs(color){
        let contents=''
        tabs.forEach(([,label],j)=>{
          const x=64.5+88*j
          contents+='<g transform="translate('+x+' 784) scale(.83) translate(-12 -12)" stroke="'+color+'" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" fill="none">'+icons[j]+'</g>'
          contents+='<text x="'+x+'" y="809" text-anchor="middle" font-weight="500" fill="'+color+'">'+label+'</text>'
        })
        return contents
      }
      const cap='<g data-active-tab="'+active+'" style="clip-path:'+tabWindow(active)+'"><rect width="393" height="852" fill="transparent"/><rect x="18" y="762" width="357" height="62" rx="31" fill="#fffdf7"/>'+glyphs('#332e23')+'</g>'
      bar.innerHTML=svg+glyphs('#fbf9f2')+cap+'</svg>'
      hits.append(bar)
    }
    tabs.forEach(([dest,name],i)=>{
      const tab=add(dest,[20.5+88*i,762,88,62],name,'row dock-tab',dest==='ov'?()=>pick(returnTo):null)
      if(dest===current)tab.setAttribute('aria-current','page')
    })
}

  function search(){
 const s=query.value.trim().toLowerCase();results.replaceChildren();
 for(const k of ['done','kingston','town','canbury','gate']){
  const a=geo[k],match=a.rows.find(r=>r.join(' ').toLowerCase().includes(s));
  if(s&&!a.name.toLowerCase().includes(s)&&!match)continue;
  const b=document.createElement('button');b.dataset.go=k;b.textContent=a.name;
  const sub=document.createElement('span');sub.textContent=s&&match?match[0]+' · '+match[2]:a.meta;b.append(sub);b.addEventListener('click',()=>{pick(k)});results.append(b)
 }
 if(!results.children.length){const p=document.createElement('p');p.textContent='No matches. Try a place or task name.';results.append(p)}
 results.hidden=false;hits.inert=true
}
function closeInput(restore=false){
 query.value='';closeSearch();query.blur()
 if(restore)searchTrigger?.focus({preventScroll:true})
}
el('query-close').addEventListener('click',()=>closeInput(true))
query.addEventListener('input',search)
el('phone').addEventListener('keydown',e=>{
 if(results.hidden)return;const list=Array.from(results.querySelectorAll('button'));
 if(!list.length)return;const pos=list.indexOf(document.activeElement);
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const idx=e.key==='ArrowDown'?(pos+1)%list.length:pos<=0?list.length-1:pos-1;list[idx].focus()}
 if(e.key==='Enter'&&!e.isComposing&&e.target===query){e.preventDefault();list[0].click()}
});
modal.addEventListener('pointerdown',e=>{if(!searchBox.hidden&&!searchBox.contains(e.target))closeInput()});
modal.addEventListener('focusin',e=>{if(!searchBox.hidden&&!searchBox.contains(e.target))closeInput()});

  function goBack(){
    if(!panel.hidden)dismissCategory(true)
    else if(sheetOrigin?.inMap)closeActivity()
    else if(!shade.hidden)unquick()
    else if(!searchBox.hidden)closeInput(true)
    else if(state==='stamp')pick(stampBack)
    else if(state==='ready')pick('submit')
    else if(state==='submit')pick('detail')
    else if(state==='receipt')pick('dashboard')
    else if(state==='detail')pick(detailBack)
    else if(rewardViews[state])pick(rewardsBack)
    else if(geo[state]?.top)pick(returnTo)
    else if(!filters.includes(state))pick(returnTo)
    else if(state!=='ov')pick('ov')
    else return false
    return true
  }
  modal.addEventListener('keydown', e=>{
    if(sheetOrigin?.inMap && e.key==='Tab'){e.preventDefault();done.focus();return}
    if(!shade.hidden && e.key==='Tab'){e.preventDefault();el('back').focus();return}
    if(e.key==='Escape'&&!e.isComposing&&goBack())e.preventDefault()
  })
  el('back').addEventListener('click',unquick)
  shade.addEventListener('click',e=>{if(e.target===shade)unquick()})

  // A dialog close event can arrive after a second entry point has reopened it.
  modal.addEventListener('close',()=>{if(!modal.open)resetPlayer()})
  function resetPlayer(){
    ++attempt
    starting=false
    waitForArt(false)
    dismissCategory()
    img.removeAttribute('src')
    if(location.hash==='#prototype')history.replaceState(history.state,'',location.pathname+location.search)
    stopScene()
    clearPull()
    phone.querySelector('.park-backdrop')?.remove()
    keyboard=false
    hideLocation()
    if(sheetOrigin?.inMap)closeActivity(true)
    mapControls.hidden=mapApproval.hidden=true
    note.value=''
    closeInput()
    hits.replaceChildren()
    lastFocus=null
    shade.hidden=true
    query.inert=false
  }

  const panel=document.createElement('section')
  panel.id='map-options'
  panel.hidden=true
  panel.setAttribute('role','group')
  panel.setAttribute('aria-label','Task category')
  panel.innerHTML='<div class="category-popover"></div>'
  phone.append(panel)
  const pop=panel.firstElementChild
  function dismissCategory(recover=false){
    if(panel.hidden)return
    panel.hidden=true
    hits.inert=false
    const el=hits.querySelector('.category-trigger')
    el?.setAttribute('aria-expanded','false')
    if(recover)el?.focus({preventScroll:true})
  }
  function toggleCategory(opener){
    if(!panel.hidden){dismissCategory(true);return}
    hideLocation()
    closeSearch()
    pop.replaceChildren()
    filters.forEach((key,n)=>{
      const b=document.createElement('button')
      b.type='button'
      b.dataset.go=key
      b.setAttribute('aria-pressed',String(key===returnTo))
      b.innerHTML='<span>'+categories[n]+'</span>'+(key===returnTo?'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m3.5 10.5 4.3 4.2 8.6-9.2" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/></svg>':'')
      b.addEventListener('click',()=>{
        dismissCategory()
        if(state!==key)pick(key)
        if(keyboard)hits.querySelector('.category-trigger')?.focus({preventScroll:true})
      })
      pop.append(b)
    })
    panel.hidden=false
    opener.setAttribute('aria-expanded','true')
    hits.inert=true
    pop.querySelector('[aria-pressed=true]').focus({preventScroll:true})
    if(!still.matches&&pop.animate)pop.animate([{opacity:0,transform:'translateY(-.9cqw) scale(.975)'},{opacity:1,transform:'none'}],{duration:164,easing:'cubic-bezier(.22,.68,.25,1)'})
  }
  panel.addEventListener('click',e=>{if(e.target===panel)dismissCategory(keyboard)})
  panel.addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp','Home','End','Tab'].includes(e.key))return
    e.preventDefault()
    let index=[...pop.children].indexOf(document.activeElement)
    index=e.key==='Home'?0:e.key==='End'?3:(index+(e.key==='ArrowUp'||e.shiftKey?-1:1)+4)%4
    pop.children[index].focus()
  })
  document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target))dismissCategory()})
  function launch(key){
    if(modal.open)return
    if(img.hasAttribute('src')||!message.hidden)resetPlayer()
    starting=true
    returnTo='ov'
    taskScroll=0
    state='ov'
    el('map-state').textContent='Greener'
    modal.showModal()
    el('map-close').focus({preventScroll:true})
    pick(key)
  }
  for(const button of document.querySelectorAll('[data-map-open]')){
    const key=button.dataset.mapOpen
    const preload=()=>greenerArt.warm(need(key,'ov'))
    button.addEventListener('pointerenter',preload,{once:true})
    button.addEventListener('focus',preload,{once:true})
    button.addEventListener('click',()=>launch(key))
  }
  function openDirect(){
    if(location.hash==='#prototype')launch('ov')
  }
  window.addEventListener('hashchange',openDirect)
  openDirect()

})()

// A link may point to a screen or to one of its subviews.
function openComparison() {
  const target = document.getElementById(location.hash.slice(1))
  const group = target?.closest('#testing .test-example')
  if (!group) return
  const activate = panel => document.querySelector('#testing [aria-controls="' + panel.id + '"]')?.click()
  activate(group)
  const pair = target.closest('.comparison') || group.querySelector('.comparison')
  if (pair) activate(pair)
  const scroll = () => document.getElementById('testing').scrollIntoView({block:'start'})
  scroll()
  document.fonts.ready.then(() => { if (location.hash === '#' + target.id) scroll() })
}
window.addEventListener('hashchange', openComparison)
openComparison()
