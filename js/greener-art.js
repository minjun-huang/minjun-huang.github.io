// Render the prototype from the same exported screens as the case study.
// A route only loads the art it needs. The portfolio and V1 stay independent.
const greenerArt = (() => {
'use strict'
const files=[
  "screen-14a96af3abc3.webp",
  "screen-8e3404920997.webp",
  "screen-ea9543ce9575.webp",
  "screen-dc821c39dacc.svg",
  "screen-192f9a8cd78e.svg",
  "screen-cdcd38efd59d.svg",
  "screen-15b157710889.webp",
  "screen-0a7ec151691f.svg",
  "screen-7d691e499974.svg",
  "screen-cad3117f7f28.svg",
  "screen-3dde9b438b14.svg",
  "screen-f11faf743b2b.webp",
  "screen-3d9c374c450b.webp",
  "map-kingston-4e0951d66747.svg",
  "map-done-c19c9e0cf029.svg",
  "map-town-f0ea708b793a.svg",
  "map-canbury-05b2094dbaa4.svg",
  "map-gate-ca17c9fa43a0.svg",
  "map-litter-4d70cd6c844e.svg",
  "map-recycle-044229e8ab81.svg",
  "map-planting-f9c0395884ba.svg",
  "map-ov-27f13c98fec3.svg",
  "screen-59a0ab27bd8e.svg",
  "screen-4946cd55914a.webp",
  "screen-2972ca648d79.svg",
  "screen-88291b54d01d.svg",
  "screen-21c0a3493b45.webp",
  "screen-0e41883860fc.webp",
  "screen-1c1230c6f32f.webp",
  "screen-3aa249bd6908.webp",
  "screen-958fd093f24f.webp",
  "screen-63427a744f6a.webp",
  "map-kingston-filtered-3a7a5dc891ff.svg",
  "map-gate-filtered-07c08e148db7.svg",
  "map-town-filtered-f4219393b7d0.svg",
  "map-canbury-filtered-09b7a261bd68.svg",
  "screen-2befc52a2962.svg",
  "screen-3d7674d57f9c.svg",
  "screen-b7013a7990f8.svg",
  "screen-1f7fc92ce032.webp"
].map(name=>'assets/greener/'+name)
const frames=new Map(), sourceCache=new Map(), rendered=new Map()
const base=[]
let fontCode='', fontTask
async function request(path){
 const r=await fetch(path)
 if(!r.ok)throw new Error('Unable to load '+path+' ('+r.status+')')
 return r
}
function dataURL(blob){
 return new Promise((resolve,reject)=>{
   const reader=new FileReader()
   reader.onload=()=>resolve(reader.result)
   reader.onerror=()=>reject(reader.error)
   reader.readAsDataURL(blob)
 })
}
function fonts(){
 if(!fontTask)fontTask=Promise.all([400,500,600,700].map(async weight=>{
   const url=await dataURL(await (await request('assets/greener/plex-'+weight+'.woff2')).blob())
   return '@font-face{font-family:Plex;font-weight:'+weight+';font-style:normal;src:url('+url+') format("woff2");}'
 })).then(styles=>{fontCode=styles.join('')}).catch(e=>{fontTask=null;throw e})
 return fontTask
}
function getBase(i){
 if(!sourceCache.has(i)){
   const task=request(files[i]).then(async response=>{
     if(files[i].endsWith('.svg')){
       const svg=await response.text()
       const match=svg.match(/xlink:href="(data:image\/[^"]+)"/)
       if(!match)throw new Error('Unexpected map source')
       base[i]={svg,uri:match[1]}
     }else base[i]={uri:await dataURL(await response.blob())}
   }).catch(e=>{sourceCache.delete(i);throw e})
   sourceCache.set(i,task)
 }
 return sourceCache.get(i)
}
function load(i){
 if(!frames.has(i)){
   const map=(i>=13&&i<=21)||(i>=32&&i<=35)
   const needs=map?[getBase(19),getBase(20)]:[]
   const task=Promise.all([fonts(),getBase(i),...needs]).then(async()=>{
     const src=render(i)
     const art=new Image()
     art.src=src
     try{await art.decode()}catch(e){if(!art.naturalWidth){URL.revokeObjectURL(src);throw e}}
     rendered.set(i,src)
   }).catch(e=>{frames.delete(i);throw e})
   frames.set(i,task)
 }
 return frames.get(i)
}
const masterMap={"kingston": {"spots": [[2, 27, 376, 176, 56], [1, 31, 226, 44, 44]], "top": 465, "rows": [["Pick up litter", "Litter · 5 mins", "+20 pts"]], "name": "Kingston Park", "meta": "300 m away · 1 task"}, "done": {"spots": [[1, 27, 268, 180, 56], [0, 124, 172, 44, 44], [2, 31, 430, 44, 44]], "top": 533, "rows": [], "name": "Latchmere Rec", "meta": "200 m away · 3 of 3 done"}, "town": {"spots": [[3, 166, 339, 163, 56], [2, 31, 242, 44, 44]], "top": 465, "rows": [["Recycle at Boots", "Recycle · 5 mins", "+15 pts"]], "name": "Town Centre", "meta": "400 m away · 1 task"}, "canbury": {"spots": [[0, 120, 151, 199, 56], [1, 31, 259, 44, 44]], "top": 397, "rows": [["Water the young trees", "Planting · 5 mins", "+25 pts"], ["Weed the community bed", "Planting · 5 mins", "+30 pts"]], "name": "Canbury Gardens", "meta": "700 m away · 2 tasks"}, "gate": {"spots": [[4, 47, 398, 234, 56], [2, 31, 218, 44, 44], [3, 170, 321, 44, 44]], "top": 465, "rows": [["Clear leaves from the path", "Litter · 5 mins", "+10 pts"]], "name": "Kingston Gate Garden", "meta": "800 m away · 1 task left"}, "litter": {"spots": [[2, 27, 424, 176, 56], [4, 47, 610, 234, 56]]}, "recycle": {"spots": [[3, 166, 527, 163, 56]]}, "planting": {"spots": [[0, 120, 166, 199, 56]]}, "ov": {"spots": [[0, 120, 166, 199, 56], [1, 27, 268, 180, 56], [2, 27, 424, 176, 56], [3, 166, 527, 163, 56], [4, 47, 610, 234, 56]]}}
// Light basemap theme. Apply only to light, neutral terrain and roads.
// Landmarks, green spaces, water, the position indicator and park cards retain their colour.
function whiteMap(svg,cardTop,small=false) {
  const h=small?198:760
  const defs='<defs>'+
    '<filter id="snow" color-interpolation-filters="sRGB" x="0" y="0" width="393" height="'+h+'" filterUnits="userSpaceOnUse">'+
    '<feColorMatrix in="SourceGraphic" result="terrain" values="0 1.55 0 0 -.47706  0 1.48 0 0 -.41035  0 1.40 0 0 -.33412  0 0 0 1 0"/>'+
    '<feColorMatrix in="SourceGraphic" result="neutral" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  36 -36 0 0 1.03"/>'+
    '<feColorMatrix in="SourceGraphic" result="light" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 7.5 0 0 -5.5"/>'+
    '<feComposite in="neutral" in2="light" operator="in" result="terrainMask"/>'+
    '<feComposite in="terrain" in2="terrainMask" operator="in" />'+
    '</filter>'+
    '<clipPath id="land"><path clip-rule="evenodd" d="M0 0H393V'+h+'H0Z'+(cardTop?' M40 '+cardTop+'H353q20 0 20 20V704q0 20-20 20H40q-20 0-20-20V'+(cardTop+20)+'q0-20 20-20Z':'')+'"/></clipPath>'+
    (small?'<linearGradient id="wash" x2="0" y2="1"><stop offset=".64" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><mask id="limit"><rect width="393" height="'+h+'" fill="url(#wash)"/></mask>':'')+
    '</defs>'
  const first=svg.indexOf('<image '),last=svg.indexOf('/>',first)+2
  const image=svg.slice(first,last).replace('<image ','<image id="ground" ')
  return svg.slice(0,first)+defs+image+'<g clip-path="url(#land)"'+(small?' mask="url(#limit)"':'')+'><use xlink:href="#ground" filter="url(#snow)"/></g>'+svg.slice(last)
}


const ink='#292e25',muted='#54574d', green='#335533', pts='#ad451b', card='#fdfcf9',white='#fffcf5', forest='#3c5636'
 const photo=(url,x,y,w,h)=>'<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="none" xlink:href="'+url+'"/>'
 const box=(x,y,w,h,color,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+color+'"/>'
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const textNode=(font,x,y,s,size,weight,fill,align,ls)=>'<text text-anchor="'+align+'" x="'+x+'" y="'+y+'" fill="'+fill+'" font-family="'+font+'" font-size="'+size+'" font-weight="'+weight+'" letter-spacing="'+ls+'">'+esc(s)+'</text>'
 const txt=(x,y,s,size,weight=400,fill=ink,align='start',ls=0)=>textNode('Plex',x,y,s,size,weight===700&&size<36?600:weight,fill,align,ls)
 const title=(x,y,s,size,align='start',fill=ink)=>textNode('Plex',x,y,s,size,600,fill,align,'-.022em')
 const ctr=(x,y,s,size,color=white,w=700)=>txt(x,y,s,size,w,color,'middle','-.012em')
 const end=(x,y,s,size,color=muted,w=400)=>txt(x,y,s,size,w,color,'end','-.012em')
 const hair=(x,y,ex,ey,c=green,weight=1.4)=>'<path d="M'+x+' '+y+'L'+ex+' '+ey+'" fill="none" stroke="'+c+'" stroke-width="'+weight+'"/>'
 const arrow=(x,y,c=white)=>'<path d="M'+x+' '+y+'h14m-6-6 6 6-6 6" fill="none" stroke="'+c+'" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'

 const isMap=i=>i>=13&&i<=21||i>=32&&i<=35
 // Continue the visible road edges underneath the controls, independent of the label layer.
 function districtEdge(offset,idx){
   
   const clip='<defs><clipPath id="north"><path clip-rule="evenodd" d="M0 0H393V156H0Z'+(idx===16||idx===35?' M114 156Q146 133 178 156Z':'')+'"/></clipPath><clipPath id="rim"><rect width="393" height="156"/></clipPath></defs>'
   const g1='<g clip-path="url(#rim)">'+box(0,0,393,156,'#ffffff')+
    '<path fill="#a3be95" d="M193 114L168 94 221 33 250 9 279 -3H400V156H387L379 114 353 120 350 156H236Z"/>'+
    '<path fill="#afc6a3" d="M332 156L344 80 322 47 350 37 375 83 383 117 370 128 364 156Z M377 156L378 149 382 149 379 156Z"/>'+
    '<path fill="#fafbfb" d="M0 86L68 100 64 115 0 102Z M126 0L177 10 163 56 143 51 151 32 113 23Z"/>'+
    '<g fill="none" stroke="#e0e1e3" stroke-width="2.75" stroke-linejoin="round" stroke-linecap="round">'+
    '<path d="M-6 150.8Q20 151 32 153.8T77 167" stroke-width="5.6"/>'+
    '<path d="M28 153L35 122L59 51 74 0 M-6 111L70 132Q90 136 102 146L130 169 M71 132L86 93 52 70M86 93L119 57 141 5 M-5 38L49 55 59 51 104 68 M49 55L29 101 M0 18L67 28 M90 22L155 48 211 93 226 52 M0 73L39 82 M332 38L395 16 M375 69L397 65"/>'+
    '<path d="M-6 7L52 36 107 78 129 123 137 125 170 162 M115 106L89 126 M112 163L165 141 M84 97L118 115 M82 102L99 112 M187 145L181 139 187 129 199 122 M180 139L175 142 M139 103L191 72 M201 162L207 162 217 158 226 148 M144 27L172 0 M103 27L116 -1 M42 104L57 109 68 76 M154 48L172 -1"/>'+
    '<path d="M240 161L168 90 222 32 267 -4 M294 163L318 123 321 103 306 77 284 20 M321 103L378 80M379 114L388 159 M308 83L248 106 208 108M260 101L251 57 271 51M306 77L326 55 316 20L358 -4"/>'+
    '</g></g>'
   let seam=''
   if(offset){
     seam+='<defs><clipPath id="match"><rect x="0" y="'+Math.max(0,156-offset)+'" width="393" height="157"/></clipPath></defs><g clip-path="url(#match)">'+photo(base[19].uri,0,-offset,393,852).replace('<image ','<image id="untitled" ')+'<use xlink:href="#untitled" filter="url(#snow)"/></g>'
   }
   return clip+'<g clip-path="url(#north)"><g transform="translate(0 -'+offset+')">'+g1+'</g>'+seam+'</g>'
 }
 function mapTools(opt,active,dy,idx){
   const labels=['All tasks','Litter','Recycle','Planting']
   const paper='#fff', deep='#244834',textColor='#202b24',muted='#505951'
   let h=districtEdge(dy,idx)
   const magnify=(x,y,d,stroke)=>'<g transform="translate('+x+' '+y+') scale('+d/24+')" stroke="'+stroke+'" stroke-width="1.9" stroke-linecap="round" fill="none"><circle cx="10.25" cy="10.25" r="7.6"/><path d="m16 16 5.5 5.5"/></g>'
   const narrow=(x,y,colour)=>'<g transform="translate('+x+' '+y+')" fill="none" stroke="'+colour+'" stroke-width="1.55" stroke-linecap="round"><path d="M1.5 5.5h4M10.5 5.5h8M1.5 14.5h8M14.5 14.5h4"/><circle cx="8" cy="5.5" r="2.35"/><circle cx="12" cy="14.5" r="2.35"/></g>'
   const status='<defs><clipPath id="os"><rect x="26" y="12" width="47" height="21"/><rect x="305" y="12" width="77" height="21"/></clipPath><filter id="blackOnly" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 -1.04 0 0 1"/></filter><filter id="whiteOnly" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 -1.04 0 0 1"/></filter></defs><g clip-path="url(#os)"><use xlink:href="#ground" filter="url(#'+(opt===3?'whiteOnly':'blackOnly')+')"/></g>'
   const floatDef='<defs><filter id="raised" filterUnits="userSpaceOnUse" x="-8" y="0" width="409" height="178" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="3" stdDeviation="6" flood-color="#172d1e" flood-opacity=".14"/><feDropShadow dx="0" dy="1" stdDeviation="1.2" flood-color="#172d1e" flood-opacity=".10"/></filter></defs>'
     h+='<defs><linearGradient id="safe" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".88"/><stop offset=".57" stop-color="#fff" stop-opacity=".76"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'+box(0,0,393,64,'url(#safe)')+status
     h+=floatDef+'<g filter="url(#raised)">'+box(15,47,363,52,paper,16)+'</g>'
     h+=magnify(31,62.5,21,'#35443a')+txt(62,78.75,'Kingston upon Thames',16.5,500,textColor,'start','-.018em')
     const bound=262
     h+=hair(bound,60,bound,86,'#dbe0da',1)
     const words=['All tasks','Litter','Recycle','Planting'],x=[277.5,289,281,279][active]
     h+=narrow(x,63,deep)+txt(x+28,78.5,words[active],15,600,deep,'start','-.01em')
   return h
 }


 function mapFace(i){
   const key=({13:'kingston',14:'done',15:'town',16:'canbury',17:'gate',18:'litter',19:'recycle',20:'planting',21:'ov',32:'kingston',33:'gate',34:'town',35:'canbury'})[i]
   const loc=masterMap[key],top=loc.top
   const offset=({kingston:48,done:0,town:188,canbury:15,gate:212})[key]||0
   const placeNames=['canbury','done','kingston','town','gate']
   const where=top?[placeNames.indexOf(key)]:loc.spots.map(a=>a[0])
   const category=({18:1,19:2,20:3,32:1,33:1,34:2,35:3})[i]||0
   let scene=mapTools(2,category,offset,i)
   // Use the same map at the same coordinates, with a different category visible.
   const clips={19:'',20:''}
   let labels=''
   for(const j of where){
     const [_,left,pinTop]=masterMap.ov.spots[j]
     const expanded=loc.top?4:0
     const x=left+59+expanded,y=pinTop+28-offset
     const width=[146,131,124,112,180][j]
     clips[j===3?20:19]+=box(x-2.5-expanded,y-22,width+expanded,45,'#000')
     const name=masterMap[placeNames[j]].name
     labels+=txt(x,y-3.5,name,17,600,'#253223','start','-.01em')
     const start=x+(j===1?16:0)
     if(j===1)labels+='<path d="M'+(x+1)+' '+(y+11)+'l3 3 6.5-7" stroke="'+green+'" fill="none" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>'
     labels+=txt(start,y+15.25,['2 tasks','Done','1 task','1 task','1 task'][j],14,500,green)
     const ex=start+[51,40,44,44,44][j]
     labels+='<path d="M'+ex+' '+(y+7.5)+'l3.25 3.25 -3.25 3.25" stroke="'+green+'" fill="none" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/>'
   }
   for(const id of [19,20])if(clips[id])scene+='<defs><clipPath id="roads'+id+'">'+clips[id]+'</clipPath></defs><g clip-path="url(#roads'+id+')">'+photo(base[id].uri,0,-offset,393,852).replace('<image ','<image id="clean'+id+'" ')+'<use xlink:href="#clean'+id+'" filter="url(#snow)"/></g>'
   // A narrow paper-coloured halo keeps road lines from passing through the letters.
   scene+='<g stroke="#ffffff" stroke-width="3.8" stroke-linejoin="round" paint-order="stroke fill"><g>'+labels+'</g></g>'
   if(!top)return scene
   scene+=box(30,top+123,331,56,card)+title(36,top+149,loc.name,22.5)
   scene+=txt(36,top+171,loc.meta,14.6,400,muted)
   if(key==='done')scene+=end(357,top+171,'60 pts earned',15.25,green,700)
   for(const [n,row] of loc.rows.entries()){
     let base=top+191+n*68
     scene+=box(30,base+7,316,51,card)+txt(36,base+28,row[0],17.2,500,ink,'start','-.012em')
     scene+=txt(36,base+50,row[1],14,400,muted)+end(339,base+39,row[2],14.5,pts,700)
   }
   return scene
 }
 function taskFace(i){
    const bg=i===0?card:'#fefcfb'
    const blank=(x,y,w,h)=>box(x,y,w,h,bg)
    const clear=(x,y,w,h,c=forest)=>box(x,y,w,h,c)
    const score=blank(20,737,117,59)+txt(24,766,'+20 pts',22,700,pts,'start','-.025em')+txt(24,786,'After approval',13.75,400,muted)
    if(i===23){
       let pane=blank(20,241,348,50)+title(24,278,'Pick up litter',32.5)
       pane+=blank(40,291,199,28)+txt(43,307.5,'Kingston Park · 300 m away',14.4,400,muted)
       pane+=blank(262,291,93,28)+txt(265,307.5,'5 mins',14.4,400,muted)
       ;['Bring a bag and gloves','Pick up litter by the pond for 5 mins','Take a photo of what you collected'].forEach((s,j)=>{
         const base=[376,428,663][j]
         pane+=blank(59,base-19,312,27)+txt(65,base,s,17.5,400,ink,'start','-.008em')
       })
       pane+=blank(60,672,277,23)+txt(65,685,'Your bag doesn’t need to be full.',14,400,muted)
       return pane+score+clear(177,752,162,37)+ctr(241,777,'Start task',17)+arrow(296,771)
    }
    if(i===5){
       return blank(35,433,323,79)+title(44,469,'Latchmere Rec',28.5)+txt(44,496,'All 3 tasks done. Stamp added to your profile.',14.2,400,muted,'start','-.01em')+clear(89,544,212,33)+ctr(196.5,566,'See your stamps',17)
    }
    if(i===2){
      return blank(67,42,292,57)+title(72,82,'Sent for review',30)
        +blank(19,424,358,43)+txt(24,455,'Pick up litter',20,700,ink,'start','-.018em')+end(369,455,'20 pts',20,pts,700)
        +blank(43,467,331,34)+txt(46,483,'Kingston Park · Just now',14.5,400,muted)+end(369,483,'Pending',14.5)
        +blank(50,533,324,120)+txt(55,566,'Review within 24 hours',17.5,700,ink,'start','-.01em')
        +txt(55,600,'You can spend 540 pts now. We’ll add',16.6,400,muted)+txt(55,623,'20 pts if your photo is approved.',16.6,400,muted)
        +clear(104,706,184,29)+ctr(181,727,'View progress',17)+arrow(254,721)
        +blank(83,766,226,36)+ctr(196.5,788,'Find another task',16,green)
    }
    let pane=blank(70,44,294,56)+title(75,82,'Pick up litter',29.5)
    pane+=blank(45,106,159,35)+txt(48,130,'Kingston Park',15.75)
    pane+=blank(244,105,131,34)+end(369,129,'Location confirmed',13.7,green)
    pane+=blank(20,162,355,44)+txt(24,191,'Photo of what you collected',18.4,700,ink,'start','-.014em')
    if(i===1){
      pane+=end(369,190,'Remove',15)+hair(315,192.5,369,192.5,muted,1)
      pane+=blank(68,645,308,42)+txt(71,672,'We’ll review your photo within 24 hours.',15,400,muted,'start','-.01em')
    }else{
      const wash='#f0f3eb'
      pane+=clear(155,304,111,30,'#3c5536')+ctr(212,324,'Take a photo',16.2)
      pane+=clear(72,354,249,98,wash)+ctr(196.5,381,'Choose from library',15.4,green)+hair(131,384,262,384,green,1)
      pane+=ctr(196.5,429,'JPG or PNG, up to 10 MB',13.6,muted,400)
      pane+=blank(63,644,264,46)+ctr(196.5,672,'Add a photo to submit.',15.5,muted,400)
    }
    pane+=clear(36,551,277,35,i===1?'#f3f1ed':'#f2f1ec')+txt(40,571,'Add a note (optional)',15.25,400,muted)
    return pane+score+clear(169,755,175,32,i===1?forest:'#e5e3dd')+ctr(257,777,'Submit for review',16.5,i===1?white:'#5c5b53')
 }


 function progress(i){
   const pending=i===3||i===4, month=i===3||i===8||i===10
   const paper=(x,y,w,h)=>box(x,y,w,h,card)
   const bold=(x,y,s,size)=>txt(x,y,s,size,700,ink,'start','-.015em')
   let frame=paper(15,39,320,49)+title(20,74,'Your progress',30)
   frame+='<defs><linearGradient id="bal" x1="0" y1="1" x2="1" y2=".62"><stop stop-color="#253f2b"/><stop offset="1" stop-color="#345034"/></linearGradient><linearGradient id="fade"><stop offset=".14" stop-color="white" stop-opacity="0"/><stop offset=".205" stop-color="white"/><stop offset=".92" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><mask id="face"><rect x="0" y="98" width="180" height="92" fill="url(#fade)"/></mask></defs><g mask="url(#face)">'+box(21,97,161,94,'url(#bal)',16)+'</g>'
   frame+=txt(40,123,'Available to spend',14.3,400,'#f1f5e8')
   frame+=ctr(50,169,'5',42)+ctr(74.5,169,pending?'4':'6',42)+ctr(99,169,'0',42)+txt(120,167,'pts',17,400,'#f0f4ea')
   frame+=paper(88,207,289,62)+bold(96,230,'Pick up litter',17.5)+txt(96,256,'Kingston Park',14.5,400,muted)
   frame+=end(373,230,pending?'20 pts':'+20 pts',16.5,pts,700)+end(373,256,pending?'Pending':'Approved',14.5,pending?muted:green,pending?400:700)
   frame+=paper(15,289,194,40)+bold(20,316,'Points earned',19.5)
   frame+=box(238,299,50,21,month?'#ebebe5':'#fff')+ctr(262,314,'Week',14.4,month?muted:green,month?400:700)
   frame+=box(310,299,51,21,month?'#fff':'#ebebe5')+ctr(335.5,314,'Month',14.4,month?green:muted,month?700:400)
   const score=pending?(month?125:85):(month?145:105)
   const nowY=pending?(month?375:362):(month?367:346)
   const avgY=month?(pending?390:389):(pending?388:386)
   frame+=paper(327,nowY-15,48,18)+ctr(350,nowY,'+'+score,14,green)
   frame+=paper(16,avgY-14,52,18)+txt(20,avgY,'Avg '+(month?(pending?90:93):(pending?52:55)),12.6,400,green)
   frame+=paper(15,438,362,22)
   ;(month?['Jul','Aug','Sep','Oct','Nov','Dec']:['W1','W2','W3','W4','W5','Now']).forEach((w,n)=>{
      frame+=ctr(43+61.4*n,452,w,13,n===5?green:muted,n===5?700:400)
   })
   frame+=paper(14,477,363,34)+bold(20,502,'5-day streak',19.5)+end(373,501,(pending?'85':'105')+' pts this week',14.3)
   frame+=paper(19,551,360,24)
   ;['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].forEach((w,n)=>frame+=ctr(39.5+52.2*n,567,w,12.8,muted,400))
   frame+=paper(15,588,362,39)+bold(20,615,'Tasks completed',19.5)+end(373,616,pending?'18':'19',20,ink,700)
   ;['Litter','Recycle','Planting'].forEach((s,n)=>{
     let base=652+n*38
     frame+=paper(53,base-18,86,28)+txt(60,base,s,15.3)+paper(340,base-18,37,28)+end(373,base,[pending?'9':'10','6','3'][n],15.8,ink,700)
   })
   return frame
 }
 function secondary(i){
  const ink='#292e25', sub='#54574d', accent='#ad451b', pale='#f1f0ec', leaf='#335533', white='#fff'
  const total=i%2===1?'560':'540'
  let out=''
  if (i===22 || (i>=36 && i<=39)) {
    const list=i===39, mode=i===22||list?0:i-35
    if (!list) {
      // Carry the map's original paper fade up behind the header, keeping the map and control intact.
      out+='<defs><linearGradient id="sFade" x2="0" y2="1"><stop stop-color="'+pale+'" stop-opacity="0"/><stop offset=".54" stop-color="'+pale+'"/></linearGradient><linearGradient id="sEdge"><stop offset=".81" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><mask id="sMask"><rect width="266" height="248" fill="url(#sEdge)"/></mask></defs><rect y="155" width="266" height="92" mask="url(#sMask)" fill="url(#sFade)"/>'
      out+=title(20,223,'Tasks near you',29)
      out+=box(278,202,65,22,'#3c5536')+txt(310.5,218,'Rewards',14,700,white,'middle',-.12)
      if(mode===0 || mode===1)out+=box(45,134,89,20,white)+txt(90,148,'Kingston Park',13.35,400,ink,'middle',-.09)
      if(mode===0 || mode===2)out+=box(279,102,83,20,white)+txt(320.5,116.5,'Town Centre',13.35,400,ink,'middle',-.09)
      if(mode===3)out+=box(246,50,115,20,white)+txt(304,64.5,'Canbury Gardens',13.35,400,ink,'middle',-.09)
      ;[['All',52,46],['Litter',124.5,45],['Recycle',204.5,61],['Planting',292,62]].forEach(([s,x,w],k)=>{
        const on=k===mode
        out+=box(x-w/2,254,w,21,on?'#3a3228':white)+txt(x,269,s,14,on?700:400,on?white:ink,'middle',-.08)
      })
    }
    const places=[
      ['Kingston Park','300 m away · 1 task',[['Pick up litter','Litter',20]]],
      ['Town Centre','400 m away · 1 task',[['Recycle at Boots','Recycle',15]]],
      ['Canbury Gardens','700 m away · 2 tasks',[['Water the young trees','Planting',25],['Weed the community bed','Planting',30]]],
      ['Kingston Gate Garden','800 m away · 1 task left',[['Clear leaves from the path','Litter',10]]]
    ]
    const x=list?0:20
    let y=list?0:294
    for(const pk of [list?[0,1,2,3]:[0,1,2],[0,3],[1],[2]][mode]){
      const [name,distance,items]=places[pk]
      out+=box(x+48,y+1,290,48,pale)+txt(x+52,y+21,name,20,700,ink,'start',-.35)+txt(x+52,y+42,distance,14,400,sub)
      y+=52
      for(const [action,kind,value] of items){
        out+=box(x+11,y+9,312,50,white)
        out+=txt(x+16,y+28,action,17,400,ink,'start',-.17)
        out+=txt(x+16,y+51,kind+' · 5 mins',14,400,sub)
        out+=txt(x+319,y+39,'+'+value+' pts',14,700,accent,'end',-.08)
        y+=68
      }
      y+=16
    }
    if(list){
      out+=box(34,615,319,32,pale)+txt(38,635,'Latchmere Rec',15.5,400,ink)+txt(352,635,'Stamp collected',14,700,leaf,'end',-.1)
    }
  } else if(i===24 || i===25) {
    const paper='#fdfcf9'
    out+=box(15,41,229,43,pale)+title(20,74,'Profile',32)
    out+=box(50,125,28,28,'#e5e3dd')+txt(64,146,'A',19,400,ink,'middle')
    out+=box(103,111,210,58,paper)+txt(108,135,'Alex',19,700,ink,'start',-.25)+txt(108,158,'Kingston, London',14,400,sub)
    out+=box(32,211,193,35,paper)+txt(36,234,'Park stamps',19,700,ink,'start',-.27)
    out+=box(268,217,64,23,'#e3ecdb')+txt(271,234,total,17,700,accent,'start',-.22)+txt(307,234,'pts',14,400,ink)
    out+=box(108,251,238,72,paper)+txt(112,269,'Next stamp',13,400,sub)+txt(112,292,'Fairfield Park',16,700,ink,'start',-.1)+txt(112,314,'2 of 3 tasks · 1 to go',14,400,sub)
    out+=box(35,398,322,23,paper)
    ;['Latchmere','Canbury','Hogsmill','Richmond'].forEach((s,k)=>{out+=txt(73.5+k*82,413,s,13,400,ink,'middle',-.14)})
    ;['Notifications','Location access','Privacy','Help'].forEach((s,k)=>{
      const pos=[488,544,601,658][k]
      out+=box(63,pos-22,198,32,paper)+txt(68,pos,s,16,400,ink)
    })
    out+=box(182,714,63,19,pale)+txt(185,728,'Log out',14,400,ink)
  } else if(i>=26 && i<=31){
    const paper=i===26?'#fefcfb':'#fdfcf9', fg=i===26?'#3c5636':'#3c5536', chosen=Math.floor((i-26)/2)
    out+=box(70,50,210,48,paper)+title(76,82,'Rewards',29)
    out+=box(316,61,56,23,paper)+txt(319,77,'History',14,400,leaf)
    out+=box(34,126,142,79,fg)+txt(40,145,'Available to spend',14.5,400,'#f3f7ec')
    out+=txt(38,195,total,42,700,white,'start',-1)+txt(117,194,'pts',17,400,white)
    ;[['All',50,39],['Eco goods',139,83],['Vouchers',247,79]].forEach(([s,x,w],k)=>{
      const on=chosen===k
      out+=box(x-w/2,252,w,22,on?(i===26?'#362e26':'#362f26'):pale)+txt(x,268,s,14.5,on?700:400,on?white:ink,'middle',-.12)
    })
    if(chosen!==2){
      ;['Tree sapling','Reusable cup','Tote bag'].forEach((s,k)=>{
        const base=349+123*k
        out+=box(115,base-22,158,62,paper)
        out+=txt(120,base,s,17.25,700,ink,'start',-.2)+txt(120,base+29,(150+150*k)+' pts',16.5,400,accent)
        out+=box(292,base-3,70,26,fg)+txt(327,base+15,'Redeem',14.5,700,white,'middle',-.1)
      })
    }
    if(chosen!==1){
      const base=chosen===2?343:712
      out+=box(115,base-20,262,53,paper)+txt(120,base,'£5 café voucher',17.25,700,ink,'start',-.2)
      out+=txt(120,base+25,'600 pts',16.5,400,accent)+txt(372,base+25,(i%2?'40':'60')+' pts to go',14.5,400,sub,'end')
    }
  } else if(i===11 || i===12){
    const paper='#fcfbf8', pending=i===11
    out+=box(18,23,320,48,paper)+title(24,55,'Points activity',26.5)
    out+=box(85,81,289,60,paper)+txt(92,105,'Pick up litter',17,700,ink,'start',-.18)+txt(92,127,'Kingston Park',14.5,400,sub)
    out+=txt(369,105,pending?'20 pts':'+20 pts',17,700,accent,'end')+txt(369,127,pending?'Pending':'Approved',14.5,400,pending?sub:leaf,'end')
    out+=box(19,172,355,81,paper)
    const cash=pending?197:235, hint=pending?235:196
    out+=txt(24,cash,'Available now',17.5,700,ink,'start',-.2)+txt(369,cash,pending?'540 pts':'560 pts',19.5,700,leaf,'end',-.2)
    out+=txt(24,hint,pending?'If approved':'Previous balance',15.5,400,sub)+txt(369,hint,pending?'560 pts':'540 pts',16,400,sub,'end')
    out+=box(149,279,95,30,'#3c5536')+txt(196.5,301,'Done',17,700,white,'middle')
  }
  return out
}

 function render(i){
    const {uri,svg}=base[i]
    let content=''
    if([0,1,2,5,23].includes(i))content=taskFace(i)
    else if([3,4,7,8,9,10].includes(i))content=progress(i)
    else if((i>=13&&i<=21)||(i>=32&&i<=35))content=mapFace(i)
    else if(i!==6)content=secondary(i)
    if(!content)return files[i]
    const w=i===39?353:393,h=i===39?664:i===11||i===12?376:852
    const root=svg?svg.substring(0,svg.lastIndexOf('</svg>')):'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 '+w+' '+h+'" width="'+w*2+'" height="'+h*2+'">'+photo(uri,0,0,w,h)
    const usedFonts=fontCode.split('}').filter(rule=>{
      if(!rule.length)return false
      const [,name,weight]=rule.match(/font-family:(\w+);font-weight:(\d+)/)
      return content.includes('font-family="'+name+'"')&&content.includes('font-weight="'+weight+'"')
    }).map(f=>f+'}').join('')
    let page=root
    if(i>=13&&i<=21||i>=32&&i<=35){
       const head=({13:465,14:533,15:465,16:397,17:465,32:465,33:465,34:465,35:397})[i]
       page=whiteMap(root,head)
    }else if(i===22||(i>=36&&i<=38))page=whiteMap(root,0,true)
    const vectors=page+'<style>'+usedFonts+'</style>'+content+'</svg>'
    return URL.createObjectURL(new Blob([vectors],{type:'image/svg+xml'}))
}

return {
 file:i=>rendered.get(i)||files[i],
 ready:ids=>ids.every(i=>rendered.has(i)),
 ensure:ids=>Promise.all(ids.map(load)),
 warm(ids){if(!navigator.connection?.saveData)for(const i of ids)load(i).catch(()=>{})}
}
})()
