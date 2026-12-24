// Keep the original SitAware URL. All times describe one of two alternative afternoons.
function renderMarginBell(root, next) {
  const select = s => root.querySelector(s);
  const all = s => Array.from(root.querySelectorAll(s));
  const pad = n => String(n).padStart(2, '0');
  const clock = m => pad(Math.floor(m/60)) + ':' + pad(m % 60);
  document.body.classList.add('theme-bell');
  root.classList.add('mb');
  document.title = 'Margin Bell · MinJun Huang';
  document.querySelector('meta[name="description"]').content =
    'A mobile break timer inspired by the margin bell on a typewriter. An independent UX/UI project by MinJun Huang.';
  const links = document.querySelector('.nav__links');
  if (links && !links.querySelector('.nav__cv')) links.insertAdjacentHTML('beforeend',
    '<a class="label nav__link nav__cv" href="assets/cv.pdf" target="_blank" rel="noopener" aria-label="CV (PDF, opens in a new tab)">CV<svg viewBox="0 0 18 18" width="12" height="12" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M2 16 16 2M3 2h13v13"/></svg></a>');

  const chapters = [
    ['research','What changed'], ['exploration','Three ideas'], ['inspiration','Inspiration'], ['reminders','Walk or stay'], ['break','The break'], ['system','Design & testing']
  ];
  const rule = n => `<div class="section-rule label"><span>${pad(n)} / ${chapters[n-1][1]}</span><a href="#contents">Contents ↑</a></div>`;
  const note = (content, detail) => `<span class="mb-note" aria-hidden="true"><svg viewBox="0 0 300 58" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7 Q28 29 80 29 M17 7 L6 5 L9 17 M218 29 Q275 28 294 5 M281 5 L295 4 L291 17"/></svg><span>${content}<br>${detail}</span></span>`;

  // Use the exported process boards as sprites. Each screen is separately
  // focusable and can be magnified, including labels and corrections.
  const crop = (name, dims, label, shape='mb-phone') => {
    const [iw,ih,x,y,w,h] = dims;
    return `<span class="mb-crop ${shape}" style="aspect-ratio:${w}/${h}" role="img" aria-label="${label}">
      <img src="assets/sitaware/${name}.webp" alt="" loading="lazy" width="${iw}" height="${ih}"
        style="width:${100*iw/w}%;left:${-100*x/w}%;top:${-100*y/h}%"></span>`;
  };
  const zoom = (content, label, shape='phone') => `<button type="button" class="mb-enlarge mb-${shape}-btn" data-caption="${label}" aria-haspopup="dialog" aria-label="Enlarge. ${label}">${content}</button>`;
  // Each key is a separate control. The wells stay put while the caps move.
  const rowsBySize = {30:[10,10,10],45:[11,12,11,11],60:[12,12,12,12,12]};
  const icon = (d,sz=18) => '<svg aria-hidden="true" viewBox="0 0 24 24" width="'+sz+'" height="'+sz+'" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+d+'"/></svg>';
  const playIcon = '<svg viewBox="0 0 18 18" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M4 2.8a1 1 0 0 1 1.5-.88L16 8.14a1 1 0 0 1 0 1.72L5.5 16.08a1 1 0 0 1-1.5-.88Z"/></svg>';
  const lastKey = icon('M20 5v9H4m5-5-5 5 5 5');
  // Both displays use the same timer. Only the view preference survives a reload.
  const displayKey='marginbell.display.v1';
  const validMode=m=>m==='digits'||m==='typewriter';
  let mode='typewriter';
  try{const pref=localStorage.getItem(displayKey);if(validMode(pref))mode=pref}catch{}
  const requested=location.hash.slice(1);
  if(validMode(requested))mode=requested;
  const typeIcon=`<svg viewBox="0 0 24 20" width="21" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><rect x="1.5" y="2.75" width="21" height="14.5" rx="3"/><path stroke-width="2" d="M6 7h.1M10 7h.1M14 7h.1M18 7h.1M8 10.3h.1M12 10.3h.1M16 10.3h.1M8 13.6h8"/></svg>`;
  const digitIcon=icon('M4 5h11v3M4 8V5m5.5 0v14M6 19h7M15 11h6m-3 0v8m-2 0h4',19);
  function displaySwitch(selected=mode){
    return `<div class="d-switch" role="group" aria-label="Timer display">
      <button type="button" data-mode="typewriter" aria-pressed="${selected==='typewriter'}">${typeIcon}Typewriter</button>
      <button type="button" data-mode="digits" aria-pressed="${selected==='digits'}">${digitIcon}Big digits</button>
    </div>`;
  }
  function sheetMarkup({length=45,elapsed=38,sage=false,active=false,space='BREAK',number=length-elapsed,unit,progress=elapsed/length}={}){
    const tag=active?'button':'span';
    const caption=unit||(number===0?'Break time':'Min left');
    const action={STOP:['cancel-walk','Stop walking'],HOME:['home','Back to today'],BREAK:['start','Start a break']}[space];
    return `<span class="press mb-digits${sage?' sage':''}">
      <span class="p-inside">
        <span class="p-paper">
          <span class="d-margin" aria-hidden="true"></span>
          <span class="d-print" role="timer" aria-live="off">
            <span class="d-number">${pad(number)}</span>
            <span class="d-unit">${caption}</span>
          </span>
        </span>
        <span class="p-roll" aria-hidden="true"><i></i><i></i><u></u><span class="p-rule"><i class="p-guide" style="left:${progress*100}%"></i></span></span>
        <span class="p-case">
          <${tag} class="p-space" ${active?'type="button" data-run="'+action[0]+'" aria-label="'+action[1]+'"':''}>${space}${lastKey}</${tag}>
          <span aria-hidden="true" class="p-screw"></span><span aria-hidden="true" class="p-screw"></span>
        </span>
      </span>
    </span>`;
  }
  function setSheet(press,n,caption,progress){
    const num=press.querySelector('.d-number');
    if(num.textContent!==pad(n)){
      num.textContent=pad(n);
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        num.animate?.([{opacity:.36,translate:'0 -0.055em'},{opacity:1,translate:'0 0'}],{duration:155,easing:'ease-out'});
      }
    }
    press.querySelector('.d-unit').textContent=caption;
    press.querySelector('.p-guide').style.left=100*progress+'%';
  }
  function setMode(next,save=true){
    if(!validMode(next))return;
    mode=next;
    if(save){
      try{localStorage.setItem(displayKey,mode)}catch{}
      if(app.open&&validMode(location.hash.slice(1))){
        try{history.replaceState(history.state,'','#prototype')}catch{}
      }
    }
    const big=mode==='digits';
    const preview=select('.mb-hero .mb-machine');
    const length=+range.max,elapsed=+range.value;
    if(machineRoot.classList.contains('mb-digits')!==big){
      const content=(big?sheetMarkup:pressMarkup)({length,elapsed,sage:green,active:true});
      machineRoot.outerHTML=content;
      machineRoot=preview.querySelector('.press');
    }
    select('.mb-choose label').textContent='Interval';
    updateTimer();
    if(app.open && view==='home'){
      // The clock and the controls stay mounted, including keyboard focus.
      const device=a('.a-home .a-device');
      device.innerHTML=miniature({active:true,keys:false});
      refreshTime();
    }
    if(app.open && view==='settings'){
      a('.a-switches button span').lastChild.textContent=big?'When the timer reaches zero':'When the last key drops';
      a('.a-choice b').textContent=finishLabel();
    }
    all('.mb-hero [data-mode],.app-view [data-mode]').forEach(button=>{
      button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
    });
  }
  const finishLabel=()=>mode==='digits'?(state.sage?'Sage':'Red'):(state.sage?'Sage · Square keys':'Red · Round keys');

  function keyboard(length,elapsed,active) {
    let number=0;
    return rowsBySize[length].map((size,row) => {
      let keys='';
      for (let n=0;n<size;n++){
        number++;
        keys+='<span class="p-key'+(number<=elapsed?' down':'')+'" '+(active?'data-minute="'+number+'"':'')+'><i></i></span>';
      }
      return '<span class="p-line" style="animation-delay:'+row*24+'ms">'+keys+'</span>';
    }).join('');
  }
  const keySize = n=>'--cap:'+({30:6.48,45:5.08,60:3.98})[n]+'cqw;--pitch:'+(n===30?7.8:6.54)+'cqw';
  const textLine = (hhmm,e)=>hhmm+'  ELAPSED       '+pad(e)+' MIN';
  const display = (n,e)=>e===n?'STAND UP NOW_':'STAND UP IN '+pad(n-e)+' MIN_';
  function pressMarkup({length=45,elapsed=38,sage=false,active=false,time='14:02',log,read,space='BREAK',recent,ring=false,keys=active}={}) {
    const entries=recent||['09:15  NECK ROLLS      2 MIN','10:31  WALK TO WINDOW  5 MIN','11:48  SIDE STRETCH    3 MIN'];
    const tag=active?'button':'span';
    return `<span class="press${sage?' sage':''}${ring?' is-ringing':''}">
      <span class="p-inside">
        <span class="p-paper"><span class="p-lines">${entries.join('\n')}<span class="p-last">${log||textLine(time,elapsed)}</span></span></span>
        <span class="p-roll"><i></i><i></i><u></u><span class="p-rule" aria-hidden="true"><i class="p-guide" style="left:${100*elapsed/length}%"></i></span></span>
        <span class="p-case">
          <span class="p-head"><span class="p-label"><span class="p-lamp"></span>LINE</span><span class="p-badge">MARGIN BELL MB-${length}</span><span class="p-label">BELL<span class="p-bell"></span></span></span>
          <span class="p-dial"><span class="p-read">${read||display(length,elapsed)}</span></span>
          <span class="p-grid" aria-hidden="true" style="${keySize(length)}" data-length="${length}">${keyboard(length,elapsed,keys)}</span>
          <${tag} class="p-space" ${active?'type="button" data-run="start" aria-label="Start a break"':''}>${space}${lastKey}</${tag}>
          <span class="p-screw"></span><span class="p-screw"></span>
        </span>
      </span>
    </span>`;
  }
  function keyChange(el,length,elapsed,keys=true){
    const grid=el.querySelector('.p-grid');
    if(+grid.dataset.length!==length){
      grid.innerHTML=keyboard(length,elapsed,keys);
      grid.dataset.length=length;
      grid.style.cssText=keySize(length);
      grid.classList.add('p-rebuild');
      setTimeout(()=>grid.classList.remove('p-rebuild'),420);
      el.querySelector('.p-badge').textContent='MARGIN BELL MB-'+length;
    }else grid.querySelectorAll('.p-key').forEach((key,index)=>key.classList.toggle('down',index<elapsed));
    el.classList.toggle('is-ringing',length===elapsed);
    el.querySelector('.p-guide').style.left=100*elapsed/length+'%';
    el.querySelector('.p-read').textContent=display(length,elapsed);
    el.querySelector('.p-last').textContent=textLine(clock(849-length+elapsed),elapsed);
  }

  const paletteControl=(name,green)=>`<div class="mb-finishes" role="group" aria-label="${name}"><button type="button" aria-label="Vermilion red" title="Vermilion red" data-finish="red" aria-pressed="${!green}"></button><button type="button" aria-label="Sage green" title="Sage green" data-finish="sage" aria-pressed="${green}"></button></div>`;
  const protoTrigger=(text='Try the prototype')=>`<button class="mb-launch" type="button" data-open-app aria-haspopup="dialog">${playIcon}${text}</button>`;
  const still=(scene,alt)=>`<span class="mb-still mb-phone" role="img" aria-label="${alt}" data-pose="${scene}"></span>`;
  const home=n=>still('walk'+(n-1),['14:02. Seven minutes left.','14:03. One minute into a simulated walk.','14:04. One walk logged and all 45 keys reset.'][n-1]);
  const oldHome = crop('mb2-old',[478,932,44,24,390,844],'SitAware at 14:02, showing 38 minutes elapsed and 7 minutes left.');
  const setup=still('settings','Settings. Change the interval and switch individual reminders on or off.');
  const settings=still('plan','The Plan screen with an option to quiet bells for a meeting.');
  const plan=still('plan','Plan. Move the 14:30 break to 14:09 or leave it in place.');
  const record=still('record','Before the break. Three breaks today and 147 in total.');
  const done=still('done','After a guided break. Four breaks today and 148 in total.');
  const moves = [['Side bend',45], ['Overhead reach',40], ['Neck rolls',48], ['Walk to window',60]];
  const duration = s => Math.floor(s/60) + ':' + pad(s%60);
  const total = duration(moves.reduce((sum,[,s])=>sum+s,0));
  const breakShot=i=>still('move'+i,moves[i][0]+' · '+duration(moves[i][1]));
  const lockScreen=n=>still('ring'+n,['14:07. Two minutes left.','14:09. First reminder.','14:14. Second reminder.','14:19. Third reminder. Press BREAK or snooze for ten minutes.'][n]);
  const flows = [
    [
      ['14:02','Seven minutes left','I’ve worked for 38 minutes since my last break.',home(1)],
      ['14:03','One minute walking','The timer pauses while I walk. The prototype simulates movement for two minutes.',home(2)],
      ['14:04','A fresh line','The timer logs a two-minute walk on the paper. All 45 keys light up again and the 14:09 reminder is cancelled.',home(3)]
    ],[
      ['14:07','Two minutes left','Two keys are still up. The first reminder is due at 14:09.',lockScreen(0)],
      ['14:09','First ring','The last key drops. I can take a break, snooze or keep working for five more minutes.',lockScreen(1)],
      ['14:14','Second ring','Five minutes later, the second reminder appears. With sound on, the chime gets louder.',lockScreen(2)],
      ['14:19','Third ring','I press BREAK to start moving, or Snooze to get ten more minutes.',lockScreen(3)]
    ]
  ];
  const figure = (art, label, caption, cls='') => `<figure class="${cls}">${zoom(art,label)}<figcaption>${caption}</figcaption></figure>`;
  const controls = (name, options, active) => `<div class="mb-switch" role="group" aria-label="${name}">${options.map((t,i)=>`<button type="button" aria-pressed="${i===active}">${t}</button>`).join('')}</div>`;
  // A 20 × 20 average from each material study, mapped to the component it informs.
  const samples = [
    [190,483,'Red casing','CB2719','Vermilion','C23B2C','The shell','I darkened the red so the rounded edges could catch the light without losing their shape.',76,34,210],
    [99,349,'Ribbon spool','E76603','Signal','F26A2E','The break key','I saved the brightest orange for the one key you use to take a break. Its shape comes from the space bar.',50,80,164],
    [921,182,'Paper grain','DDCDBB','Paper','FAFAF9','The printed log','I lightened the paper to keep the small time stamps legible and let the grain show through.',50,13,164],
    [895,832,'Black roller','212120','Ink','161616','The roller','The darkest tone separates the paper from the case. I used it again for the type and the keys that have dropped.',34,25,200],
    [1184,169,'Green casing','848467','Sage','667055','The second finish','A darker green gives the ivory keys more contrast. Square caps make this version recognisable even without colour.',72,70,175],
    [1430,616,'Keycap','D8C4A6','Ivory','F9F0DA','The raised keys','Light falls across the top of the key. A shadow along the lower edge makes it look ready to press.',68,69,252]
  ];
  function inspiration() {
    const refs=['Red shell and orange ribbon spools','Paper, rubber and polished metal','Sage shell and ivory keys'];
    return `<div class="mb-heading mb-material-title"><h2>From the desk to the screen.</h2><p>A typewriter rings just before the end of a line. I turned that warning into a break reminder and used the paper to keep a record of the day.</p></div>
      <div class="mb-lab">
        <div class="mb-studies" role="group" aria-label="Pick a material">
          ${refs.map((alt,i)=>`<div class="mb-study"><div class="mb-window"><div class="mb-negative">
            <img alt="${alt}" src="assets/sitaware/mb3-materials.webp" width="1536" height="1024" loading="lazy" style="left:-${i*100}%">
            ${samples.slice(2*i,2*i+2).map(([x,y,t,hex],j)=>`<button type="button" class="mb-pick" data-sample="${i*2+j}" aria-label="Inspect ${t.toLowerCase()}" aria-pressed="${i+j===0}" style="left:${(x-512*i)/512*100}%;top:${y/1024*100}%;--sample:#${hex}"><span></span></button>`).join('')}
          </div></div><div class="mb-study-label">${['Shell & spool','Paper & roller','Keys & finish'][i]}</div></div>`).join('')}
          <span class="mb-instr">Tap a dot to see it on the machine</span>
        </div>
        <div class="mb-specimen">
          <div class="mb-detail-window" aria-hidden="true"><div class="mb-part-lens">${pressMarkup()}</div></div>
          <div class="mb-compare" aria-live="polite" aria-atomic="true"></div>
        </div>
      </div>
      <details class="mb-sources"><summary>Visual references</summary>
        <p>The Olivetti Valentine and the Hermes 3000 were visual references for this revision. The three images above are AI-generated material studies. Each sample averages a 20 × 20 pixel area of a study. The second colour is the one used in the interface.</p>
        <ul><li><a href="https://www.mplus.org.hk/en/collection/objects/olivetti-valentine-portable-typewriter-2015398/" target="_blank" rel="noopener">Olivetti Valentine, 1969 · M+</a></li>
        <li><a href="https://www.typewritergazette.com/NewTypewriters/hermes/hermes-3000" target="_blank" rel="noopener">Hermes 3000, 1963 · The Typewriter Gazette</a></li>
        <li><a href="https://site.xavier.edu/polt/typewriters/Remington1040.pdf#page=2" target="_blank" rel="noopener">Remington 1040 · Operating instructions (PDF)</a></li></ul>
      </details>`;
  }
  function initPalette() {
    const picks=all('[data-sample]');
    const chip=(label,hex)=>`<div class="mb-chip"><i style="background:#${hex}"></i><span><b>${label}</b><small>#${hex}</small></span></div>`;
    function show(i){
      const [,,from,raw,to,hex,element,explain,x,y,scale]=samples[i];
      pressed(picks,i);
      const lens=select('.mb-part-lens');
      lens.style.setProperty('--focus-x',-x+'%');
      lens.style.setProperty('--focus-y',(-y/.94)+'%');
      lens.style.width=scale+'%';
      lens.firstElementChild.classList.toggle('sage',i>=4);
      select('.mb-compare').innerHTML=`<div class="mb-chips">${chip(from,raw)}${icon('M2 12h20M15 5l7 7-7 7',21)}${chip(to,hex)}</div><div class="mb-explain"><b>${element}</b><p>${explain}</p></div>`;
    }
    picks.forEach((p,i)=>p.addEventListener('click',()=>show(i)));
    all('.mb-negative').forEach((art,i)=>art.addEventListener('click',e=>{
      if(e.target.closest('button'))return;
      const rect=art.getBoundingClientRect();
      const x=(e.clientX-rect.left)/rect.width*512+i*512,y=(e.clientY-rect.top)/rect.height*1024;
      const distance=([tx,ty])=>Math.hypot(x-tx,y-ty);
      const n=i*2;show(n+(distance(samples[n+1])<distance(samples[n])?1:0));
    }));
    show(0);
  }

  // Articulated movement plates. All joints use the same local coordinate
  // system, with a fixed floor and limb lengths in illustration units.
  function movementArt(i){
    const rad=Math.PI/180, sin=Math.sin, cos=Math.cos, sides=[-1,1];
    const key=[3.15,2.72,1.27,1.49][i];
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const start=(reduced.matches||posing)?key:[2.25,1.92,1.01,.58][i];
    const label=['Side bend, alternating sides','Overhead reach, arms rising together','Neck rolls, a gentle ear-to-shoulder tilt','Walk to a window and look out'][i];
    const clamp=x=>Math.min(1,Math.max(0,x));
    const ease=x=>.5-.5*cos(Math.PI*clamp(x));
    const pulse=(t,a,b,c,d)=>ease((t-a)/(b-a))-ease((t-c)/(d-c));
    const n=x=>Math.round(x*100)/100;
    const pt=(x,y)=>n(x)+' '+n(y);
    const position=([x,y],angle,len)=>[x+sin(angle*rad)*len,y+cos(angle*rad)*len];
    const place=([x,y],deg=0,s=1)=>'translate('+pt(x,y)+') rotate('+n(deg)+') scale('+n(s)+')';
    const group=(tr,inside)=>'<g transform="'+tr+'">'+inside+'</g>';
    const shape=d=>'<path d="'+d+'"/>';
    // Tapered sections overlap only at their rounded joints. The widest
    // part sits higher on the forearm or calf than on the upper limb.
    function section([x,y],[u,v],r,s,w,h=.4){
      const dx=u-x,dy=v-y,l=Math.hypot(dx,dy),ax=dy/l,ay=-dx/l;
      const p=(a,b)=>pt(x+dx*a+ax*b,y+dy*a+ay*b);
      return 'M'+p(0,r)+' C'+p(h*.6,w)+' '+p(h,w)+' '+p(1,s)+' a'+pt(s,s)+' 0 0 1 '+pt(-2*ax*s,-2*ay*s)+' C'+p(h,-w)+' '+p(h*.6,-w)+' '+p(0,-r)+' a'+pt(r,r)+' 0 0 1 '+pt(2*ax*r,2*ay*r)+'Z';
    }
    const hand=(p,a)=>group(place(p,-a),shape('M-2 -1 Q0 -2.6 2 -1 L2.75 3 Q2.8 5.3 1.9 5 L1.35 8.2 Q.8 10 -1 9.1 Q-2.9 7.7 -2.55 3Z'));
    function arm(shoulder,a,b,c=b){
      const elbow=position(shoulder,a,27.4),wrist=position(elbow,b,23.5);
      return shape(section(shoulder,elbow,5.2,3.5,4.6)+section(elbow,wrist,3.5,2.1,3.95,.32))+hand(wrist,c);
    }
    const frontalHead='M0 -11.8 C6.3 -11.8 9 -7.85 8.45 -2.1 Q9.9 -2 8.65 1.95 L7.4 3.3 Q6.1 8.9 2.55 10.3 Q0 11.6 -2.55 10.3 Q-6.1 8.9 -7.4 3.3 L-8.65 1.95 Q-9.9 -2 -8.45 -2.1 C-9 -7.85 -6.3 -11.8 0 -11.8Z';
    const pelvis='M-12 119 Q0 112 12 119 Q18 123.5 16 132 L15 136 L5 141 Q0 134 -5 141 L-15 136 L-16 132 Q-18 123.5 -12 119Z';
    const torso='M-4 -56 H4 C4 -54 6 -55 13.5 -53 Q21 -51 18 -43 Q15 -32 12 -25 Q9 -15 14 1 Q0 10 -14 1 Q-9 -15 -12 -25 Q-15 -32 -18 -43 Q-21 -51 -13.5 -53 C-6 -55 -4 -54 -4 -56Z';
    const shoe=shape('M-3 -1 Q0 -4 3 -1.5 Q3.6 1 9.2 3 C13 4 13 7.8 10.5 8 H-2 Q-5 8 -3 -1Z');
    function leg(hip,knee,ankle,d,heel=0){
      return shape(section(hip,knee,7.45,4.3,6.95,.47)+section(knee,ankle,4.3,2.9,6.1,.33))
        +group(place(ankle,heel)+' scale('+d+' 1)',shoe);
    }
    const legs=i===2?'':shape(pelvis)+sides.map(d=>leg([d*9,128],[d*15.5,168],[d*23.5,209.5],d)).join('');
    function standing(lean,lift,tilt=0,side=1,breath=0,headOnly=false){
      const neck=group(place([0,-56],tilt),shape('M-4 0 V-10 H4 V0 A4 4 0 0 1 -4 0Z')+group(place([0,-12]),shape(frontalHead)));
      let arms='';
      if(!headOnly)for(const d of sides){
        const amount=i===1||side===-d?lift:0;
        const idle=i===0?24:9,fold=i===0?-45:8;
        const upper=idle+((i===1?174:168)-idle)*amount;
        const fore=fold+(i===1?213-fold:205-fold)*amount+((i===1?0:20)*sin(amount*Math.PI));
        arms+=arm([14.6*d,-48-1.5*amount],d*upper,d*fore,d*(fore-amount*8));
      }
      return (headOnly?'':legs)+group(place([0,122-breath],lean),neck+(headOnly?'':shape(torso)+arms));
    }
    function profile(x,t){
      const cycle=Math.min(t/1.5,1.5);
      const settle=clamp((cycle-1)*2);
      const lift=ease((t-2.25)/1.4),breath=lift*.55*sin((t-2.25)*1.48);
      const pelvisY=127.5+2.8*cos(Math.PI*2*cycle)**2*(1-settle);
      const hip=[0,pelvisY];
      let limbs='',arms='';
      for(const d of sides){
        // Hold the planted foot in world space and swing the other one
        // around it. The last half-stride shortens as the walker stops.
        const u=(cycle+(d>0?0:.5))%1;
        const swing=clamp(2*u-1),sweep=sin(Math.PI*swing);
        const travel=cycle>1?settle*(2-settle)*14:0;
        const ankleX=cycle>1?(d>0?16:-16+28*ease(settle))-travel:(.25-u+ease(swing))*64;
        const ankleY=209.5-(8-4*settle)*sweep;
        const ankle=[ankleX,ankleY],dy=ankleY-pelvisY,l=Math.hypot(ankleX,dy);
        // Solve the knee from fixed thigh and shin lengths.
        const reach=(41*41-41.5*41.5+l*l)/(2*l),offset=Math.sqrt(Math.max(0,41*41-reach*reach));
        const knee=[(reach*ankleX+offset*dy)/l,pelvisY+(reach*dy-offset*ankleX)/l];
        limbs+=leg(hip,knee,ankle,1,19*sweep*(1-settle));
        const pendulum=d*cos(cycle*2*Math.PI)*(1-settle);
        arms+=arm([1,pelvisY-54-breath],-8-19*pendulum,12-26*pendulum-9*settle);
      }
      const head=group(place([4,-63],-10*lift),shape('M-3 9 C-3 5 -10 5 -10 -4 C-10 -16 6 -18 8 -8 L8 -5 L10.3 -1.9 Q11 -.5 8.5 -.4 L8.4 1 Q8.3 2 7.4 2.3 L7.9 3 Q8.1 6 5.5 6 L2.2 6.2 L2.5 10Z'));
      const trunk=group(place([0,pelvisY-breath]),shape('M0 -62 H7 L6 -56 Q10 -53 11 -43 C13 -33 8 -27 8 -19 L10 1 Q7 12 -8 8 Q-14 3 -11 -9 Q-8 -17 -10 -35 Q-11 -54 0 -56Z')+head);
      return group(place([x,0]),limbs+trunk+arms);
    }
    const pane='<g stroke="#c37b52" stroke-width="1.3" opacity=".55" fill="none" stroke-linecap="round"><path d="M58 149V41h46v108M53 149h56M58 76h46"/><circle cx="89" cy="57" r="6" fill="#f69f6a" stroke="none"/><path d="M59 117q15 -14 31 1 M74 125q20 -18 29 -12"/></g>';
    const ghost=(opacity,figure)=>'<g fill="#e87b49" opacity="'+n(opacity)+'">'+figure+'</g>';
    // A trail uses two real poses from the same movement.
    const trail=i===0?sides.map(side=>[standing(0,1,0,side),standing(15*side,1,0,side)]):
      i===1?ghost(.2,standing(0,0))+ghost(.39,standing(0,.71)):
      i===2?ghost(.24,standing(0,0,-30,1,0,true))+ghost(.32,standing(0,0,30,1,0,true)):
      [profile(-34,.15),profile(-17,.36)];
    function draw(t){
      const breath=.52*sin(t*1.56);
      if(i===0){
        const u=t%6.7,side=t%13.4<6.7?1:-1;
        const bend=pulse(u,1.22,2.89,3.82,5.49),up=pulse(u,0,1.55,5.15,6.7);
        const [first,second]=trail[side>0?1:0];
        return ghost(.19*bend,first)+ghost(.37*up,second)+standing(30*side*bend,up,3*side*bend,side,.9*up+breath);
      }
      if(i===1){
        const amount=pulse(t%6.4,0,2.55,3.85,6.4);
        return trail+standing(0,amount,0,1,1.2*amount+breath);
      }
      if(i===2){
        const a=31*sin(t*Math.PI/3.35),b=1.05*sin(t*Math.PI/2.7);
        return group(place([0,-123],0,3.39),trail+standing(0,0,a,1,b));
      }
      const u=t%8.8,alpha=pulse(u,0,.42,8.26,8.8),settle=clamp((u-1.5)/.75);
      const x=-47+64*Math.min(u/1.5,1)+14*settle*(2-settle);
      const fade=1-.73*ease((u-2.2)/1.5);
      const afterimage=group(place([x,0]),ghost(.20*fade,trail[0])+ghost(.34*fade,trail[1]));
      return pane+'<g opacity="'+n(alpha)+'">'+afterimage+profile(x,u)+'</g>';
    }
    // The original app mounts the HTML synchronously in its exercise sheet.
    // Stop scheduling work when that sheet is replaced or the dialog closes.
    if(!posing)requestAnimationFrame(()=>{
      const el=app.querySelector('.a-motion[data-move="'+i+'"]');
      if(!el||el.dataset.playing)return;
      el.dataset.playing='yes';
      const sheet=el.closest('.a-sheet');
      let t=start,last=0,painted=t,previous=draw(start),raf;
      const paint=time=>{
        const frame=draw(time);
        if(frame!==previous)el.innerHTML=previous=frame;
      };
      function tick(now){
        if(!el.isConnected)return sync();
        t+=Math.min(.08,Math.max(0,now-last)/1000);
        last=now;
        if(t-painted>=.03){paint(t);painted=t}
        raf=requestAnimationFrame(tick);
      }
      function sync(){
        cancelAnimationFrame(raf);
        if(!el.isConnected){
          observer.disconnect();
          reduced.removeEventListener('change',sync);
          document.removeEventListener('visibilitychange',sync);
          return;
        }
        if(document.hidden||sheet.classList.contains('is-paused'))return;
        if(reduced.matches){paint(key);return}
        last=performance.now();
        raf=requestAnimationFrame(tick);
      }
      const observer=new MutationObserver(sync);
      observer.observe(sheet,{attributes:true,attributeFilter:['class']});
      for(let parent=sheet.parentElement;parent;parent=parent.parentElement){
        observer.observe(parent,{childList:true});
        if(parent===app)break;
      }
      reduced.addEventListener('change',sync);
      document.addEventListener('visibilitychange',sync);
      sync();
    });
    return '<svg class="a-motion" data-move="'+i+'" role="img" aria-label="'+label+'" viewBox="-114 0 228 228" fill="currentColor" xmlns="http://www.w3.org/2000/svg">'+draw(start)+'</svg>';
  }

  function exploreMarkup(){
    return `<div class="mb-heading mb-ex-head"><h2>Why a keyboard?</h2><p>I made three studies for this revision. Each shows the same moment in a 45-minute session. I wanted to see how much a glance could tell me.</p></div>
      <div class="ex-tools"><span>Time left</span>${controls('Time left in all three studies',['32 min','18 min','7 min'],2)}</div>
      <div class="ex-gallery">
        <figure>
          <div class="ex-photo ex-a" aria-hidden="true"><div class="ex-read"><b>07</b><small>min left</small></div></div>
          <figcaption><b><i>A</i> Number</b>Precise, but I have to read the digits each time.</figcaption>
        </figure>
        <figure>
          <div class="ex-photo ex-b" aria-hidden="true"><div class="ex-ring"><svg viewBox="0 0 100 100" fill="none" stroke-width="6"><circle cx="50" cy="50" r="46" stroke="#d4d1c9"/><circle class="ex-arc" cx="50" cy="50" r="46" stroke="#b73826" pathLength="45" stroke-linecap="round" stroke-dasharray="7 45" transform="rotate(-90 50 50)"/></svg><div class="ex-read"><b>07</b><small>min left</small></div></div></div>
          <figcaption><b><i>B</i> Ring</b>A shrinking arc shows the fraction of the session left.</figcaption>
        </figure>
        <figure>
          <div class="ex-photo ex-c" aria-hidden="true"><div class="ex-machine">${pressMarkup()}</div></div>
          <figcaption><b><i>C</i> Keys</b>Each key stands for a minute. I can see whole rows disappear as I work.</figcaption>
        </figure>
      </div>
      <div class="ex-take"><span class="ex-hand">Why A + C?</span><p>A gives me an exact number. C makes progress visible as the keys drop. The ring repeats a cue the keys already give, so I kept two views and put the switch on the timer.</p></div>
      <div class="d-try"><button type="button" data-open-app data-view="digits" aria-haspopup="dialog">${playIcon} Try Big digits</button><button type="button" data-open-app data-view="typewriter" aria-haspopup="dialog">${typeIcon} Try Typewriter</button></div>
      <span class="ex-status" role="status"></span>`;
  }
  function initExplore(){
    const options=all('.ex-tools button');
    options.forEach((button,i)=>button.addEventListener('click',()=>{
      const left=[32,18,7][i];
      pressed(options,i);
      all('.ex-read b').forEach(el=>el.textContent=pad(left));
      select('.ex-arc').setAttribute('stroke-dasharray',left+' 45');
      keyChange(select('.ex-machine .press'),45,45-left,false);
      select('.ex-status').textContent='All three displays now show '+left+' minutes left.';
    }));
  }


  const tokens = crop('mb2-system',[1400,880,32,98,856,726],'Five base colours, red and sage, Geist, Courier Prime, VT323, two key shapes and bell states.','mb-tokens');

  root.innerHTML = `
    <header class="mb-hero" id="timer">
      <div class="mb-intro">
        <div class="mb-kicker label"><a href="index.html#work">← Work</a><span>02 / Break timer</span></div>
        <h1>Margin Bell<span>.</span></h1>
        <p class="mb-lead">A break timer for long stretches at a desk. Read the minutes or watch the keys drop.</p>
      </div>
      <div class="mb-machine">
        ${(mode==='digits'?sheetMarkup:pressMarkup)({active:true})}
        <button class="mb-expand" type="button" aria-label="Enlarge timer" aria-haspopup="dialog"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 8V2H8M12 2H18V8M18 12V18H12M8 18H2V12"/></svg></button>
      </div>
      <div class="mb-demo">
        <div class="d-row"><b>Display</b>${displaySwitch()}</div>
        <div class="mb-choose"><label for="mb-minutes">Interval</label>${controls('Break interval',['30 min','45 min','60 min'],1)}</div>
        <div class="mb-slider">
          <input type="range" id="mb-minutes" min="0" max="45" value="38" aria-label="Minutes since the last break">
        </div>
        <div class="mb-status" aria-live="polite" aria-atomic="true"><span></span><strong></strong></div>
        <div class="mb-actions">${protoTrigger()}<div class="mb-finish-box"><span>Finish</span>${paletteControl("Case colour",false)}</div></div>
        <div class="mb-credit">Solo UX/UI design <i></i> Figma<br>Kingston University MSc project, revisited in 2026</div>
      </div>
    </header>
    <nav id="contents" class="mb-index" aria-label="Case study contents">${chapters.map(([id,title],i)=>`<a href="#${id}"><span>${pad(i+1)}</span>${title}</a>`).join('')}</nav>
    <section id="research">${rule(1)}
      <div class="mb-split">
        <div class="mb-copy">
          <h2>How long have I been here?</h2>
          <blockquote>“I sit almost 10 hours a day without realising it. I usually only get up when I feel stiff or hungry.”<cite class="label">SitAware interview participant</cite></blockquote>
          <p>SitAware already showed seven minutes left inside the ring. I wondered if I could notice a break coming up without stopping to read a number.</p>
          <p>In Typewriter view, one key drops each minute. The last one rings the bell. In Big digits, the same paper shows how many minutes are left.</p>
        </div>
        <div class="mb-pair mb-annotated">
          ${figure(oldHome,'Earlier SitAware design at 14:02','<b>SitAware</b>7 minutes left')}
          ${figure(home(1),'Margin Bell at 14:02','<b>Margin Bell</b>7 keys still lit')}
          ${note('Same time,','different cue')}
        </div>
      </div>
      <div class="mb-split mb-reverse">
        <div class="mb-copy">
          <h3>One choice to start.</h3>
          <p>I interviewed three people and tested SitAware with five. All five completed the four tasks, but switching reminder modes made them hesitate.</p>
          <p>I moved the choice of reminder style out of setup. Pick a work interval first. Each bell can be switched off later, and a meeting can put all three on hold.</p>
          <p class="mb-clarify">That finding informed setup. The new timer still needs testing.</p>
          <button type="button" data-open-app data-page="settings" class="mb-live-cta" aria-haspopup="dialog">${playIcon}Try the settings</button>
        </div>
        <div class="mb-pair mb-annotated">
          ${figure(setup,'Choose an interval and adjust each reminder','<b>Settings</b>30, 45 or 60 minutes')}
          ${figure(settings,'Plan a break or pause reminders for a meeting','<b>Plan</b>Quiet time for a meeting')}
          ${note('Set it once,','adjust later')}
        </div>
      </div>
    </section>
    <section id="exploration">${rule(2)}${exploreMarkup()}</section>
    <section id="inspiration">${rule(3)}${inspiration()}</section>
    <section id="reminders">${rule(4)}
      <div class="mb-flow">
        <div class="mb-copy">
          <h2>Seven minutes to go.</h2>
          <p>It’s 14:02. I’m 38 minutes into a 45-minute session. If I take a walk, I won’t need the bell at 14:09.</p>
          ${controls('Choose a scenario',['Take a walk','Keep working'],1)}
          <button type="button" class="mb-live-cta" data-open-app data-scenario aria-haspopup="dialog"></button>
        </div>
        <div class="mb-stage" aria-live="polite" aria-atomic="true"></div>
        <div class="mb-steps" role="group" aria-label="Choose a time to view"></div><div class="mb-step-text" aria-live="polite"></div>
      </div>
      <details class="mb-plan">
        <summary>What if a meeting runs over?</summary>
        <div><div><p>In Plan, I can hold the next reminder for 15 minutes. The timer keeps counting. If the line ends in the meantime, the bell waits until the meeting is over.</p><button type="button" class="mb-live-cta" data-open-app data-page="plan" aria-haspopup="dialog">${playIcon}Try quiet time</button></div>${zoom(plan,'Plan the next break or quiet reminders for a meeting')}</div>
      </details>
      <details class="mb-plan">
        <summary>What if I leave my phone on the desk?</summary>
        <div><div><p>The walk in this demo is simulated. Automatic detection would need motion access and a phone that moves with me. If I leave it behind, I can log the last two minutes by hand in Record.</p><button type="button" class="mb-live-cta" data-open-app data-page="record" aria-haspopup="dialog">${playIcon}Log a missed walk</button></div>${zoom(record,'Add a walk to today’s record')}</div>
      </details>
    </section>
    <section id="break">${rule(5)}
      <div class="mb-heading"><h2>Four moves in ${total}.</h2><div><p>At 14:19 I press BREAK. I can follow the movement on the paper, pause it with the timer or skip to the next one.</p><div class="mb-move-cta">${protoTrigger("Try the four moves")}</div></div></div>
      <div class="mb-moves">${moves.map(([m,s],i)=>figure(breakShot(i),m+' · '+duration(s),`<b>${m}</b>${duration(s)}`)).join('')}</div>
      <div class="mb-split mb-tally">
        <div class="mb-copy">
          <h3>A record of breaks.</h3>
          <p>People had mixed feelings about collecting points in SitAware. I removed the shop and kept a running total. Missing a day doesn’t erase the breaks you’ve taken.</p>
          <p>At 14:22 the total goes from 147 to 148. The next line starts with all 45 keys lit.</p>
        </div>
        <div class="mb-pair">
          ${figure(record,'Before the break, 147 recorded','<b>14:02</b>147 breaks')}
          ${figure(done,'After the break, 148 recorded','<b>14:22</b>148 breaks')}
        </div>
      </div>
    </section>
    <section id="system">${rule(6)}
      <div class="mb-heading"><h2>38 or 7 minutes?</h2><div><p>My first layout put “38 MIN” on the paper and “07 MIN” on the dial. Both were correct, but only one answered “How long until my break?”</p>
      <p>I labelled the 38 minutes as elapsed. For a quick check, Big digits gives the remaining time the whole sheet. The roller and orange BREAK key stay in place.</p></div></div>
      <div class="mb-models">
        <figure>${zoom(pressMarkup(),'Typewriter · 38 minutes elapsed, 7 left','model')}<figcaption>Typewriter · 7 keys up</figcaption></figure>
        <figure>${zoom(sheetMarkup(),'Big digits · 7 minutes left on paper','model')}<figcaption>Big digits · 7 min left</figcaption></figure>
      </div>
      <div class="d-compare"><b>Compare finishes</b>${paletteControl('Compare finishes',false)}</div>
      <details class="mb-palette"><summary>Colour, type and components</summary>${zoom(tokens,'Margin Bell design system','system')}</details>
      <div class="mb-heading mb-next" id="testing"><h3>What I could check</h3><div><p>I used eight AI personas to explore possible points of confusion. I checked one thing directly in the prototype. Switching views mid-session preserves the remaining time, even when the timer is paused.</p><p>Do larger digits help? I’d show both views in alternating order, vary the time left and record the first answer and how long it takes. I’d also ask when someone would switch.</p><p class="mb-clarify">Human testing of Margin Bell is still to come. The five earlier sessions covered SitAware.</p></div></div>
    </section>
    <dialog class="app-view" aria-label="Margin Bell interactive prototype"></dialog>
    <dialog class="mb-dialog" aria-label="Image viewer">
      <div class="mb-bar"><span class="mb-caption"></span><div>
        <button type="button" data-zoom="-1" aria-label="Zoom out">−</button>
        <button type="button" data-zoom="0" aria-label="Reset zoom" title="Reset zoom">Reset</button>
        <button type="button" data-zoom="1" aria-label="Zoom in">+</button>
        <button type="button" class="mb-close" autofocus>Close ×</button>
      </div></div>
      <div class="mb-scroll" tabindex="0" role="region" aria-label="Enlarged image. Scroll to pan."><div class="mb-full"></div></div>
    </dialog>`;
  if (next) root.append(next);

  const range = select('#mb-minutes');
  let green=false;
  let machineRoot=select('.mb-hero .press');
  const intervalButtons = all('.mb-demo .mb-switch button');
  const pressed = (items,index) => items.forEach((b,j)=>b.setAttribute('aria-pressed',j===index));
  function updateTimer() {
    const length = Number(range.max), elapsed = Number(range.value);
    const remaining = length - elapsed;
    const big=mode==='digits';
    if(big)setSheet(machineRoot,remaining,remaining?'Min left':'Break time',elapsed/length);
    else keyChange(machineRoot,length,elapsed);
    select('.mb-status span').textContent = elapsed + ' min elapsed';
    select('.mb-status strong').textContent = big ? (remaining?remaining+' min left':'Time for a break') : remaining ?
      `${remaining} ${remaining===1?'key':'keys'} lit · ${remaining} min left` : 'All keys down · First ring';
    range.style.setProperty('--progress', elapsed / length * 100 + '%');
    const description = `${elapsed} of ${length} minutes elapsed. ${remaining ? remaining + (remaining===1?" minute":" minutes")+" to the bell." : "First ring."}`;
    range.setAttribute('aria-valuetext',description);
    select('.mb-machine').dataset.caption = description;
  }
  range.addEventListener('input',updateTimer);
  intervalButtons.forEach((button,i)=>button.addEventListener('click',()=>{
    pressed(intervalButtons,i);
    range.max = [30,45,60][i];
    range.value = Number(range.max)-7;
    updateTimer();
  }));
  updateTimer();

  select('.mb-hero .mb-machine').addEventListener('click',event=>{
    const k=event.target.closest('[data-minute]');
    if(k){ range.value=+k.dataset.minute===+range.value ? +range.value-1 : +k.dataset.minute;updateTimer(); }
  });
  const finishes=all('.mb-demo [data-finish]');
  function setFinish(g){
    green=g;
    pressed(finishes,+g);
    machineRoot.classList.toggle('sage',g);
  }
  finishes.forEach((f,i)=>f.addEventListener('click',()=>setFinish(!!i)));
  root.addEventListener('click',event=>{
    const button=event.target.closest('.mb-hero [data-mode]');
    if(button)setMode(button.dataset.mode);
  });
  const compareButtons=all('.d-compare [data-finish]');
  compareButtons.forEach((option,i)=>option.addEventListener('click',()=>{
    pressed(compareButtons,i);
    all('.mb-models .press').forEach(el=>el.classList.toggle('sage',!!i));
  }));
  initPalette();
  initExplore();
  const choices = all('.mb-flow .mb-switch button');
  const steps = select('.mb-steps');
  function showFlow(index) {
    pressed(choices,index);
    const path = flows[index];
    steps.innerHTML = path.map(([time,title,copy],i)=>`
      <button type="button" class="mb-step" aria-label="${time} · ${title}. ${copy}" aria-pressed="${!i}">
        <time>${time}</time><span><b>${title}</b>${copy}</span><span class="mb-arrow" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 14 14 2M3 2h11v11"/></svg></span>
      </button>`).join('');
    const options = all('.mb-step');
    const choose = i => {
      pressed(options,i);
      const [time,title,description,image] = path[i];
      select('.mb-step-text').innerHTML = `<b>${title}</b>${description}`;
      const entry=select('[data-scenario]');
      entry.dataset.scenario=index+'-'+i;
      entry.innerHTML=playIcon+(index?'Try from '+time:['Try the walk','Join the walk at 14:03','See the new line'][i]);
      const previous=select('.mb-stage [data-pose]');
      if(previous)fitObserver.unobserve(previous);
      select('.mb-stage').innerHTML = zoom(image, time+' · '+title);
      if(select('.mb-stage [data-pose]')&&select('.mb-stage').dataset.ready)placeStill(select('.mb-stage [data-pose]'));
    };
    options.forEach((button,i)=>button.addEventListener('click',()=>choose(i)));
    choose(0);
  }
  choices.forEach((button,i)=>button.addEventListener('click',()=>showFlow(i)));
  showFlow(1);

  // The viewer enlarges the whole composition. No new tab and no click-to-dismiss
  // on the image. Escape, Close and backdrop dismissal all return to the origin.
  const dialog = select('.mb-dialog'), scroll = select('.mb-scroll'), full = select('.mb-full');
  let level=0, target, aspect=1;
  const magnifications = [1,1.22,1.5,2,3,4];
  function setZoom(n) {
    const scale = magnifications[n];
    const x=(scroll.scrollLeft+scroll.clientWidth/2)/Math.max(1,scroll.scrollWidth);
    const y=(scroll.scrollTop+scroll.clientHeight/2)/Math.max(1,scroll.scrollHeight);
    level = n;
    full.style.width = Math.min(scroll.clientWidth-32,(scroll.clientHeight-32)*aspect)*scale + 'px';
    scroll.scrollLeft = scroll.scrollWidth*x-scroll.clientWidth/2;
    scroll.scrollTop = scroll.scrollHeight*y-scroll.clientHeight/2;
    select('[data-zoom="-1"]').disabled = n===0;
    select('[data-zoom="1"]').disabled = n===magnifications.length-1;
    select('[data-zoom="0"]').textContent = n ? 'Reset' : '100%';
  }
  root.addEventListener('click',event=>{
    const button = event.target.closest('.mb-enlarge, .mb-expand');
    if (!button) return;
    target = button;
    const machine = button.classList.contains('mb-expand');
    const source = machine ? select('.mb-machine') : button.firstElementChild;
    const copy = source.cloneNode(true);
    if (machine) {
      copy.querySelector('.mb-expand').remove();
      copy.querySelectorAll('button').forEach(b=>{ const span=document.createElement('span');span.className=b.className;span.innerHTML=b.innerHTML;b.replaceWith(span); });
    }
    const box = source.getBoundingClientRect();
    aspect = box.width/box.height;
    full.replaceChildren(copy);
    if(copy.matches('[data-pose]'))placeStill(copy);
    full.querySelectorAll('img').forEach(img=>img.loading='eager');
    select('.mb-caption').textContent = machine ? source.dataset.caption : button.dataset.caption;
    dialog.showModal();
    document.documentElement.classList.add('mb-viewing');
    setZoom(0);
    if (machine && full.clientWidth <= box.width) setZoom(1);
  });
  all('[data-zoom]').forEach(b=>b.addEventListener('click',()=>{
    const dir=Number(b.dataset.zoom);
    setZoom(dir===0 ? 0 : level+dir);
  }));
  select('.mb-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{
    if (event.target===dialog || event.target===scroll) dialog.close();
  });
  dialog.addEventListener('close',()=>{
    document.documentElement.classList.remove('mb-viewing');
    full.querySelectorAll('[data-pose]').forEach(el=>fitObserver.unobserve(el));
    full.replaceChildren();
    target?.focus({preventScroll:true});
  });
  window.addEventListener('resize',()=>{ if(dialog.open) setZoom(level); });

  // A local simulated clock. Only the prototype advances. It never sends notifications.
  const app=select('.app-view');
  const ringTitles=['First ring','Second ring','Third ring'];
  const appTabs=[
    ['home','Home','M3 11 12 3l9 8v10h-6v-7H9v7H3V11Z'],
    ['plan','Plan','M3 6h18v15H3zM7 3v6m10-6v6M3 11h18M7 15h3m4 0h3'],
    ['record','Record','M5 20V10m7 10V4m7 16v-7'],
    ['settings','Settings','M4 7h7m4 0h5M4 17h3m4 0h9M11 5h4v4h-4zM7 15h4v4H7z']
  ];
  const btn=(cmd,content,cls='')=>`<button type="button" data-run="${cmd}" class="a-btn ${cls}">${content}</button>`;
  const digits=n=>String(n).padStart(4,'0').split('').map(x=>'<i>'+x+'</i>').join('');
  const routineDuration=moves.reduce((n,m)=>m[1]+n,0);
  const introMoves=[
    'Reach over your head and lean gently to one side. Switch sides when you’re ready.',
    'Lift both arms out to the sides and slowly reach up, as far as feels comfortable.',
    'Let one ear move towards your shoulder. Move gently from side to side.',
    'Walk to a window. Rest your eyes on something in the distance for a moment.'
  ];
  const moveOffset=i=>moves.slice(0,i).reduce((t,m)=>t+m[1],0);
  let state,appTarget,auto,context,sounds=false,view='home';
  let posing=false;
  let savedSession,fromExample=false,initialHero;
  const heroConfig=()=>[+range.max,+range.value,green];
  function brand(){
    a('.a-brand time').textContent=modelClock();
    const ticker=state.playing&&view!=='home';
    a('.a-brand b').textContent=ticker?(state.snooze?(state.period===5?'Extra · ':'Snoozed · '):'')+(state.snooze||(waiting()?quietLeft():state.length-state.elapsed))+' min left':'Margin Bell';
    a('.a-brand').classList.toggle('active',ticker);
  }
  const a=s=>app.querySelector(s);
  const halt=()=>{clearInterval(auto);auto=null;};
  const modelClock=()=>clock(state.now%1440);
  const dueTime=()=>clock((state.now+Math.max(0,state.length-state.elapsed)+state.snooze)%1440);
  function sound(kind=0){
    // Soft mechanical click and short inharmonic bell partials, opt-in only.
    if(posing||!sounds||!context||document.hidden||quietLeft())return;
    let click=kind<0;
    const t=context.currentTime;
    const frequencies=click?[170,680,1260]:[802,1290,2140,3350];
    frequencies.forEach((hz,j)=>{
      const o=context.createOscillator(),gain=context.createGain();
      o.type=click?'triangle':'sine';
      o.frequency.value=hz;
      if(click)o.frequency.exponentialRampToValueAtTime(hz*.5,t+.036);
      const end=t+(click?.06:1.26-j*.18);
      gain.gain.setValueAtTime(.00001,t);
      gain.gain.exponentialRampToValueAtTime((click?.038:.056+kind*.018)/(1+j),t+.004);
      gain.gain.exponentialRampToValueAtTime(.00001,end);
      o.connect(gain).connect(context.destination);o.start(t);o.stop(end+.01);
    });
  }
  function initialise(reset=false){
    halt();
    const length=reset?45:+range.max,elapsed=reset?38:+range.value;
    state={length,elapsed,now:849-length+elapsed,sage:reset?false:green,snooze:0,period:10,quietUntil:0,rings:[2,1,1],lastBell:null,stage:0,playing:false,extra:[],alerts:[true,true,true],plan:null,step:0,seconds:0,paused:false};
  }
  function appShell(){
    app.innerHTML=`<div class="a-shell">
      <div class="a-toolbar"><button type="button" data-run="exit" aria-label="Close prototype">${icon('M6 6l12 12M6 18 18 6')} Close</button><span>PROTOTYPE</span><button type="button" data-run="reset">${icon('M4 4v6h6M4 10a8 8 0 1 1 1 7',16)} Reset</button></div>
      <div class="a-phone">
        <div class="a-brand"><time></time><b>MARGIN BELL</b><button type="button" data-run="sound" aria-label="Bell sound" aria-pressed="false"></button></div>
        <div class="a-body" tabindex="-1"></div>
        <div class="a-nav"></div>
      </div></div>`;
    drawSound();
  }
  function drawSound(){
    const b=a('[data-run="sound"]');
    b.innerHTML=icon('M3 9h4l5-5v16l-5-5H3z'+(sounds?'M16 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6'),19);
    b.setAttribute('aria-pressed',sounds);
    b.title=sounds?'Mute sound':'Enable sound';
  }
  const counter=()=>147+state.extra.length;
  const daily=()=>3+state.extra.length;
  const tabTitle=(over,heading)=>`<div class="a-eyebrow">${over}</div><h2>${heading}</h2>`;
  const oldRecords=[['09:15','Neck rolls','2:00'],['10:31','Walk to window','5:00'],['11:48','Side stretch','3:00']];
  const recentLines=()=>[...oldRecords,...state.extra].slice(-3).map(([time,what,len])=>time+'  '+what.toUpperCase().slice(0,14).padEnd(16)+(len.endsWith(':00')?len.split(':')[0]+' MIN':len));
  function miniature(opts={}){
    if(!posing&&mode==='digits')return sheetMarkup({length:state.length,elapsed:state.elapsed,sage:state.sage,...opts});
    return pressMarkup({length:state.length,elapsed:state.elapsed,sage:state.sage,time:modelClock(),recent:recentLines(),...opts});
  }
  function showApp(page,body,tabs=true,animate=true){
    const was=view;view=page;
    const panel=a('.a-body'),nav=a('.a-nav');
    brand();
    panel.className='a-body a-'+page;
    panel.innerHTML='<div class="a-pane'+(animate?' a-enter':'')+'">'+body+'</div>';
    nav.hidden=!tabs;
    if(!tabs)nav.replaceChildren();
    if(tabs)nav.innerHTML=appTabs.map(([id,label,path])=>`<button type="button" data-run="${id}" ${id===page?'aria-current="page"':''}>${icon(path,20)}${label}</button>`).join('');
    if(was!==page||animate)panel.scrollTop=0;
    if(app.open&&was!==page)panel.focus({preventScroll:true});
  }
  const quietLeft=()=>Math.max(0,state.quietUntil-state.now);
  const waiting=()=>state.elapsed===state.length&&!state.snooze&&quietLeft()>0&&state.alerts.includes(true);
  const nextBell=()=>{
    const ring=state.alerts.indexOf(true,state.snooze?state.stage:0);
    const lineEnd=state.now+Math.max(0,state.length-state.elapsed)+state.snooze;
    return clock((ring<0?lineEnd:Math.max(state.quietUntil,lineEnd)+5*(ring-(state.snooze?state.stage:0)))%1440);
  };
  function dayStrip(){
    const start=state.now<1200?480:state.now-719;
    const pct=t=>Math.max(0,Math.min(100,(t-start)/7.2));
    const marks=[...oldRecords,...state.extra].map(([time,name,span])=>{
      const [hh,mm]=time.split(':').map(Number),minute=60*hh+mm;
      if(minute<start||minute>start+720)return '';
      return `<i style="left:${pct(minute)}%" title="${name} · ${time}"></i>`;
    }).join('');
    return `<button type="button" class="a-today" data-run="record" aria-label="Open record. ${daily()} breaks today, ${counter()} total. ${state.rings.join(', ')} first, second and third reminders respectively.">
      <span class="today-head"><b>${daily()} breaks</b><span>Today · ${counter()} total</span>${icon('M9 5l7 7-7 7',15)}</span>
      <span class="today-line" aria-hidden="true"><span class="today-gone"></span>${marks}<em></em></span>
      <span class="today-footer"><span>${clock(start%1440)} – ${clock((start+720)%1440)}</span>${icon('M5 16h14l-2-3V9a5 5 0 0 0-10 0v4zM10 20h4M12 3v1',15)}${state.rings.map((count,i)=>`<span>${['1st','2nd','3rd'][i]} <strong>${count}×</strong></span>`).join('')}</span>
    </button>`;
  }
  function updateDay(){
    const el=a('.today-line');
    if(el)el.style.setProperty('--progress',Math.min(99.8,(state.now-480)/7.2)+'%');
  }
  function logWalk(){
    const recent=state.extra.at(-1);
    if(recent&&state.elapsed<2)return;
    stopWatch();
    state.now-=2;finish(true);
  }
  function resumeLine(){
    state.quietUntil=0;
    if(state.elapsed===state.length&&!state.snooze)return reachBell(state.stage);
    homePage();
  }
  function holdBells(){
    stopWatch();state.quietUntil=state.now+15;
    homePage();runClock();
  }
  function missedWalkMarkup(){
    if(state.extra.length&&state.elapsed<2)return '<p>Your latest break is already on the paper.</p>';
    return `<details class="a-missed"><summary>Left your phone behind?</summary><p>Log a walk from ${clock((state.now-2)%1440)} to ${modelClock()} and start a fresh line.</p>${btn('log-walk','Log 2 min walk','a-black')}</details>`;
  }

  function timeText(){
    let left=state.length-state.elapsed;
    if(waiting())return 'Quiet · '+quietLeft()+' min';
    if(state.snooze)return (state.period===5?'Extra · ':'Snoozed · ')+state.snooze+' min left';
    if(!left)return 'Time for a break';
    return left+' min left';
  }
  function runText(){
    if(state.playing)return icon('M8 5v14M16 5v14')+'Pause';
    if(state.elapsed===state.length&&!state.snooze&&!waiting())return 'Check reminder';
    return playIcon+'Run timer';
  }
  function refreshTime(){
    brand();
    if(view!=='home'){
      if(view==='plan'&&a('.a-hold')&&state.quietUntil&&quietLeft()===0){state.quietUntil=0;planPage()}
      if(view==='record'&&a('.a-missed p'))a('.a-missed p').textContent='Log a walk from '+clock((state.now-2)%1440)+' to '+modelClock()+' and start a fresh line.';
      return;
    }
    updateDay();
    const press=a('.a-home .press');
    const numeric=press.classList.contains('mb-digits');
    const progress=state.snooze?1-state.snooze/state.period:state.elapsed/state.length;
    if(numeric){
      const value=state.snooze||(waiting()?quietLeft():state.length-state.elapsed);
      setSheet(press,value,waiting()?'Min quiet':value?'Min left':'Break time',progress);
    }else{
      keyChange(press,state.length,state.elapsed,false);
      if(waiting()){
        press.classList.remove('is-ringing');
        press.querySelector('.p-read').textContent='QUIET TO '+clock(state.quietUntil%1440)+'_';
        press.querySelector('.p-last').textContent=modelClock()+'  REMINDER ON HOLD';
      }else if(state.snooze){
        press.classList.remove('is-ringing');
        press.querySelector('.p-read').textContent=(state.period===5?'EXTRA ':'SNOOZE ')+pad(state.snooze)+' MIN_';
        press.querySelector('.p-last').textContent=modelClock()+(state.period===5?'  EXTRA TO ':'  SNOOZED TO ')+dueTime();
      }else if(!state.elapsed)press.querySelector('.p-last').textContent=modelClock()+'  NEW LINE ...';
      else press.querySelector('.p-last').textContent=textLine(modelClock(),state.elapsed);
    }
    a('.a-home [data-run="play"]').innerHTML=runText();
    const paused=!state.playing;
    const status=waiting()?'Quiet time':state.snooze?(state.period===5?'Extra time':'Snoozed'):state.elapsed===state.length?'Break time':paused?(state.elapsed?'Paused':'Ready'):'In progress';
    a('.a-home .a-rem').textContent=numeric?status:timeText();
    a('.a-home .a-due').textContent=!state.alerts.includes(true)?'Bells off':quietLeft()?'Quiet to '+clock(state.quietUntil%1440):paused&&state.elapsed<state.length&&!posing?state.length+' min session':'Bell at '+nextBell();
    a('.a-home .a-meter i').style.width=(100*progress)+'%';
    a('.a-home .a-meter').classList.toggle('running',state.playing);
  }
  function homePage(animate=true){
    showApp('home',`${displaySwitch(posing?'typewriter':mode)}<div class="a-device">${miniature({active:true,keys:false})}</div>
      <div class="a-strip"><b class="a-rem"></b><span class="a-due"></span></div>
      <div class="a-meter"><i></i></div>
      <div class="a-pair">${btn('play',runText(),'a-black')}${btn('walk','Walk 2 min')}</div>
      <div class="a-helper">Demo speed · 1 second = 1 minute</div>
      ${dayStrip()}`,true,animate);
    refreshTime();
    if(state.extra.length)a('.p-paper').classList.add('feed');
  }
  function stopWatch(){halt();state.playing=false}
  function reachBell(n){
    const snoozed=state.period===10&&state.wasSnoozed;
    stopWatch();state.snooze=0;state.wasSnoozed=false;
    const first=n;
    while(n<3&&!state.alerts[n])n++;
    if(n<3)state.now+=5*(n-first);
    state.stage=n;
    if(n===3){
      showApp('quiet',miniature({number:0,unit:'Complete',read:'LINE COMPLETE_',log:modelClock()+'  REMINDERS OFF',active:true,keys:false})+tabTitle('Quiet session','Line complete.')+'<p>Your remaining reminders are off.</p>'+btn('start','Start break','a-black')+btn('fresh','Start a new line'),false);
      return;
    }
    const bellKey=state.now+'-'+n;
    if(state.lastBell!==bellKey){state.rings[n]++;state.lastBell=bellKey}
    const copy=[!posing&&mode==='digits'?'Time to get up and move?':'The last key has dropped. Time to move?','Five minutes over. The second chime is louder.','Ten minutes over. Start your break or snooze for ten minutes.'][n];
    showApp('alert',miniature({log:modelClock()+'  END OF LINE  +'+(n*5)+' MIN',ring:true,active:true,keys:false,space:'BREAK'})+
      tabTitle('Ring 0'+(n+1)+' / 03',snoozed?'Snooze over.':ringTitles[n]+'.')+'<p>'+copy+'</p><div class="a-pair">'+btn('snooze','Snooze 10 min')+btn('start','Start break','a-black')+'</div>'+(n<2?btn('wait','Keep working · +5 min','a-plain'):''),false);
    sound(n);
    if(n===2&&sounds)auto=setInterval(()=>sound(n),3800);
  }
  function runClock(){
    if(state.playing){stopWatch();refreshTime();return;}
    if(state.elapsed>=state.length&&!state.snooze&&!waiting())return reachBell(0);
    halt();state.playing=true;refreshTime();
    auto=setInterval(()=>{
      if(document.hidden||!app.open)return;
      state.now++;
      if(state.snooze)state.snooze--;else if(state.elapsed<state.length)state.elapsed++;
      refreshTime();
      if(state.elapsed>=state.length&&!state.snooze&&!waiting())reachBell(state.stage);
      else sound(-1);
    },1000);
  }
  function walk(minute=0){
    stopWatch();
    showApp('walk',miniature({read:'WALK 0 OF 2_',log:modelClock()+'  TIMER PAUSED',space:'STOP',active:true,keys:false})+
      tabTitle('Simulated walk','Keep walking.')+'<p>The keys stay in place for two minutes. A full walk starts a fresh line.</p>'+btn('cancel-walk','Stop walking'),false);
    function showWalk(){
      const now=clock((state.now+minute)%1440);
      if(a('.mb-digits'))setSheet(a('.mb-digits'),2-minute,'Min to walk',minute/2);
      else{
        a('.p-read').textContent='WALK '+minute+' OF 2_';
        a('.p-last').textContent=now+'  TIMER PAUSED';
      }
      a('.a-brand time').textContent=now;
    }
    showWalk();
    const stopKey=a('.a-walk .p-space');stopKey.dataset.run='cancel-walk';stopKey.setAttribute('aria-label','Stop walking');
    if(posing)return;
    auto=setInterval(()=>{
      if(document.hidden)return;
      minute++;showWalk();
      if(minute===2)finish(true);
    },1000);
  }
  function recordPage(){
    const entries=[...oldRecords,...state.extra].reverse();
    showApp('record',tabTitle('The count','Record')+`<div class="a-count"><span>Breaks taken</span><div>${digits(counter())}</div></div>
    <div class="a-section">Today · ${daily()} breaks</div>
    <ul class="a-list">${entries.map(([t,m,d])=>'<li><time>'+t+'</time><b>'+m+'</b><span>'+d+'</span></li>').join('')}</ul>
    ${missedWalkMarkup()}
    <div class="a-section">3 days in a row</div><div class="a-week">${Array.from({length:7},(_,i)=>'<i class="'+(i<3?'a-on':'')+'"></i>').join('')}</div>
    <p>Four more days to unlock sage. You can preview both finishes in Settings.</p>`);
  }
  function booking(){
    if(state.plan)return state.plan;
    if(state.now<870)return '14:30';
    if(!state.suggested)state.suggested=clock((state.now+30)%1440);
    return state.suggested;
  }
  function planPage(){
    const first=state.alerts.indexOf(true);
    const due=nextBell();
    const booked=booking();
    const paired=booked===due;
    showApp('plan',tabTitle('Today','Plan')+`<div class="a-slip"><span>${first<0?'End of line':'Next bell'}</span><b>${due}</b><div class="a-divider"></div><span>Planned stretch</span><b>${booked}</b></div>
      <h3>${paired?'Both set for '+due+'.':'Two times for one break?'}</h3>
      <p>${paired?'Your stretch is set for '+due+'.':first<0?'Reminders are off. You can still plan a stretch for the end of this line.':'Move the stretch to the bell or keep your plan as it is.'}</p>
      ${btn(paired?'home':'align',paired?'Back to timer':'Move to '+due,'a-black')}
      ${!paired?btn('home','Keep '+booked,'a-plain'):state.plan?btn('undo-plan','Undo change','a-plain'):''}
      <div class="a-hold"><span>${quietLeft()?'Quiet until '+clock(state.quietUntil%1440):'In a meeting?'}</span>${quietLeft()?btn('unhold','End quiet time'):btn('hold','Quiet for 15 min')}</div>
      <div class="a-helper">Demo plan · Your calendar stays unchanged</div>`);
  }
  function settingsPage(){
    showApp('settings',tabTitle('Machine MB-'+state.length,'Settings')+
      '<div class="a-section">Timer display</div>'+displaySwitch(posing?'typewriter':mode)+
      '<div class="a-section">Session length</div><div class="a-options">'+[30,45,60].map(n=>`<button type="button" data-run="size:${n}" aria-pressed="${n===state.length}">${n} min</button>`).join('')+'</div><p>Changing the interval starts a fresh line.</p>'+
      '<div class="a-section">Reminders</div><div class="a-switches">'+ringTitles.map((t,i)=>`<button type="button" data-run="ring:${i}" role="switch" aria-checked="${state.alerts[i]}"><span><b>${t}</b>${[!posing&&mode==='digits'?'When the timer reaches zero':'When the last key drops','After another five minutes','After ten minutes'][i]}</span><i></i></button>`).join('')+'</div>'+
      '<div class="a-section">Machine finish</div><div class="a-choice"><b>'+(posing?'Red · Round keys':finishLabel())+'</b>'+paletteControl('Machine finish',state.sage)+'</div>'+btn('home','Back to timer','a-black'));
  }
  function updateMove(){
    const [name,secs]=moves[state.step];
    const played=moveOffset(state.step)+state.seconds;
    a('.a-brand time').textContent=clock((state.now+Math.floor(played/60))%1440);
    a('.a-countdown').textContent=duration(secs-state.seconds);
    a('.a-total').textContent=duration(played)+' / '+total;
    a('.a-track .current i').style.width=100*state.seconds/secs+'%';
    a('[data-run="pause"]').textContent=state.paused?'Resume':'Pause';
    a('.a-sheet').classList.toggle('is-paused',state.paused);
  }
  function playMove(){
    halt();
    if(state.paused||posing)return;
    auto=setInterval(()=>{
      if(document.hidden||state.paused)return;
      state.seconds++;
      if(state.seconds>=moves[state.step][1])nextMove();else updateMove();
    },1000);
  }
  function exercise(i){
    stopWatch();
    state.paused=view==='exercise'&&state.paused;
    state.step=i;state.seconds=0;
    const [name,secs]=moves[i];
    const art=movementArt(i);
    showApp('exercise',`<div class="a-headrow">${btn('end','× End','a-plain')}<span class="a-total"></span></div>
    <div class="a-sheet"><div class="a-strip"><b>Move ${i+1} of 4</b><strong class="a-countdown"></strong></div>
    <div class="a-track">${moves.map((m,j)=>'<span class="'+(j===i?'current':'')+'"><i style="width:'+(j<i?'100':'0')+'%"></i></span>').join('')}</div>
    ${art}<h2>${name}</h2><p>${introMoves[i]}</p><div class="a-next">${i===3?'Last move':'Next  ·  '+moves[i+1][0]+'  '+duration(moves[i+1][1])}</div></div>
    <div class="a-transport">${btn('back',i?'Back':'Restart')}${btn('next',i===3?'Finish':'Next move','a-keycap')}${btn('pause','Pause')}</div>
    <div class="a-helper">Next and Finish fast-forward the demo.</div>`,false);
    updateMove();playMove();
  }
  function nextMove(){if(state.step===3)finish(false);else exercise(state.step+1)}
  function fresh(){
    state.elapsed=0;state.snooze=0;state.period=10;state.wasSnoozed=false;state.stage=0;state.lastBell=null;
  }
  function finish(walked){
    stopWatch();
    const position=state.elapsed/state.length;
    const span=walked?'2:00':total;
    const start=modelClock();
    state.extra.push([start,walked?'Walk':'Guided break',span]);
    state.now+=walked?2:Math.floor(routineDuration/60);state.plan=null;state.suggested=null;
    fresh();
    const markup=miniature({unit:'Min session',read:'NEXT BELL IN '+pad(state.length)+'_',log:modelClock()+'  NEW LINE ...',active:true,keys:false,space:'HOME'});
    showApp('done',markup+tabTitle('Break logged  ·  '+modelClock(),walked?'Walk logged.':'Break done.')+`<div class="a-results">
      <span><b>${span}</b>Duration</span><span><b>${daily()}</b>Today</span><span><b>${counter()}</b>Total</span>
    </div>${btn('home','Back to today','a-black')}${btn('record','View record','a-plain')}`,false);
    a('.p-paper').classList.add('feed');
    a('.a-done .p-rule').style.setProperty('--old-point',100*position+'%');
    const key=a('.a-done .p-space');key.dataset.run='home';key.setAttribute('aria-label','Back to today');
    sound(-1);
  }
  // Linked examples replay a fixed scene without altering someone's own timer.
  function launchApp(target){
    if(app.open)return;
    if(target.dataset.view)setMode(target.dataset.view);
    const scenario=target.dataset.scenario;
    const directMove=!!target.closest('.mb-move-cta');
    fromExample=!!scenario||directMove||!!target.dataset.page;
    appTarget=target;
    initialise(fromExample);
    const cfg=heroConfig();
    if(!fromExample&&savedSession){
      const [n,e,colour]=initialHero;
      if(cfg[0]===n&&cfg[1]===e)state=savedSession;
      else {
        state.extra=savedSession.extra;state.rings=savedSession.rings;
        state.alerts=savedSession.alerts;
        state.now=Math.max(state.now,savedSession.now);
        state.sage=savedSession.sage;
      }
      if(cfg[2]!==colour)state.sage=cfg[2];
    }
    if(!fromExample)initialHero=cfg;
    appShell();view='';
    app.showModal();
    document.documentElement.classList.add('mb-viewing');
    if(target.dataset.page==='settings')return settingsPage();
    if(target.dataset.page==='plan')return planPage();
    if(target.dataset.page==='record'){
      recordPage();
      const option=a('.a-missed');if(option)option.open=true;
      return;
    }
    if(directMove){
      state.now=859;state.elapsed=45;state.stage=2;state.rings=[3,2,2];state.lastBell='859-2';
      return exercise(0);
    }
    if(scenario){
      const [path,i]=scenario.split('-').map(Number);
      if(!path){
        if(i===2)return finish(true);
        return walk(i);
      }
      state.now=i?849+5*(i-1):847;state.elapsed=i?45:43;
      if(i){state.rings=state.rings.map((n,k)=>n+(k<i-1));return reachBell(i-1)}
      homePage();return runClock();
    }
    if(target.matches('.p-space'))exercise(0);
    else if(state.elapsed===state.length&&!state.snooze&&!waiting())reachBell(state.stage);
    else homePage();
  }
  root.addEventListener('click',ev=>{
    if(app.open)return;
    const enter=ev.target.closest('[data-open-app],.mb-hero .p-space');
    if(enter)launchApp(enter);
  });
  app.addEventListener('click',ev=>{
    const hit=ev.target.closest('button');
    if(!hit){
      if(ev.target===app)app.close();
      return;
    }
    if(hit.dataset.mode){setMode(hit.dataset.mode);return}
    const [cmd,arg]=(hit.dataset.run||'').split(':');
    if(hit.dataset.finish){
      state.sage=hit.dataset.finish==='sage';
      pressed([...app.querySelectorAll('[data-finish]')],+state.sage);
      a('.a-choice b').textContent=finishLabel();return;
    }
    if(cmd==='sound'){
      try{
        if(!context)context=new (window.AudioContext||window.webkitAudioContext)();
        context.resume();sounds=!sounds;drawSound();if(sounds)sound(0);
      }catch{hit.disabled=true;hit.title='Audio unavailable';hit.textContent='Muted';}
      return;
    }
    if(cmd==='play'){runClock();return;}
    if(cmd==='pause'){state.paused=!state.paused;updateMove();playMove();return;}
    if(cmd==='ring'){
      state.alerts[+arg]=!state.alerts[+arg];
      hit.setAttribute('aria-checked',state.alerts[+arg]);return;
    }
    // Reading another tab does not pause a running session.
    if(cmd==='size'&&state.length===+arg)return;
    if(!['home','record','plan','settings','align','undo-plan','unhold'].includes(cmd))stopWatch();
    switch(cmd){
      case 'exit':app.close();break;
      case 'reset':initialise(true);homePage();break;
      case 'hold':holdBells();break;
      case 'unhold':resumeLine();break;
      case 'log-walk':logWalk();break;
      case 'walk':walk();break;
      case 'end':if(state.elapsed===state.length&&!state.snooze&&!waiting())reachBell(state.stage);else homePage();break;
      case 'home':case 'cancel-walk':homePage();break;
      case 'plan':planPage();break;
      case 'record':recordPage();break;
      case 'settings':settingsPage();break;
      case 'align':state.plan=a('.a-slip b').textContent;planPage();break;
      case 'undo-plan':state.plan=null;planPage();break;
      case 'size':if(state.length!==+arg){state.length=+arg;fresh();settingsPage();a('[data-run="size:'+arg+'"]').focus({preventScroll:true})}break;
      case 'fresh':fresh();homePage();break;
      case 'snooze':state.period=state.snooze=10;state.wasSnoozed=true;state.stage=0;homePage();runClock();break;
      case 'wait':state.period=state.snooze=5;state.stage++;homePage();runClock();break;
      case 'start':exercise(0);break;
      case 'next':nextMove();break;
      case 'back':exercise(Math.max(0,state.step-1));break;
    }
  });
  app.addEventListener('close',()=>{
    if(app.open)return;
    stopWatch();sounds=false;
    if(!fromExample)savedSession=state;
    if(['#prototype','#digits','#typewriter'].includes(location.hash)){
      try{history.replaceState(history.state,'',location.href.split('#')[0]);}catch{}
    }
    document.documentElement.classList.remove('mb-viewing');
    app.replaceChildren();appTarget?.focus({preventScroll:true});
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&app.open&&view==='exercise'&&!state.paused){
      state.paused=true;updateMove();playMove();
    }
  });
  // Make the illustrations from the very same screens as the running app.
  // Only the dialog owns a clock. Stills are inert and support the case viewer.
  const sceneLibrary=new Map();
  const fitObserver=new ResizeObserver(entries=>{
    for(const {target,contentRect:r} of entries){
      if(r.width>0)target.style.setProperty('--fit',r.width/390);
    }
  });
  function placeStill(el){
    const phone=sceneLibrary.get(el.dataset.pose);
    if(!phone)return;
    el.replaceChildren(phone.cloneNode(true));
    if(el.clientWidth)el.style.setProperty('--fit',el.clientWidth/390);
    fitObserver.observe(el);
  }
  function renderScenes(){
    posing=true;
    appShell();
    function register(label,page,at=842,elapsed=38){
      initialise(true);
      state.now=at;state.elapsed=elapsed;
      page();
      const phone=a('.a-phone').cloneNode(true);
      phone.setAttribute('inert','');phone.setAttribute('aria-hidden','true');
      phone.querySelectorAll('[data-run],[data-finish]').forEach(button=>{
        button.removeAttribute('data-run');button.removeAttribute('data-finish');button.tabIndex=-1;
      });
      phone.querySelectorAll('.a-enter,.feed').forEach(el=>el.classList.remove('a-enter','feed'));
      sceneLibrary.set(label,phone);
    }
    register('walk0',homePage);
    register('walk1',()=>walk(1));
    register('walk2',()=>finish(true));
    register('ring0',()=>{state.playing=true;homePage()},847,43);
    [0,1,2].forEach(i=>register('ring'+(i+1),()=>{state.rings=state.rings.map((n,k)=>n+(k<i));reachBell(i)},849+5*i,45));
    register('plan',planPage);register('settings',settingsPage);register('record',recordPage);
    register('done',()=>finish(false),859,45);
    moves.forEach((_,i)=>register('move'+i,()=>exercise(i),859,45));
    app.replaceChildren();view='';posing=false;state=undefined;
    all('[data-pose]').forEach(placeStill);
    select('.mb-stage').dataset.ready='1';
  }
  renderScenes();

  function onHash(){
    const hash=location.hash.slice(1);
    if(dialog.open || !(validMode(hash)||hash==='prototype'))return;
    if(validMode(hash)&&hash!==mode)setMode(hash,false);
    launchApp(select('.mb-hero [data-open-app]'));
  }
  window.addEventListener('hashchange',onHash);
  onHash();


  if (location.hash) requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
}
