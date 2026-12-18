const stage=document.querySelector('#screen'),optics=document.querySelector('.optics');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mix=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.max(0,Math.min(1,x));
const ease=(x,a=0,b=1)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const pages={},nested=[];
const shots=[
 {name:'About',page:'index',duration:1.8,target:'.tabs',from:[-40,0,4.7,43,-11,-7],to:[18,0,4.0,33,-5,-4]},
 {name:'Kilian Weinzierl',page:'index',duration:2.8,target:'.home-title-row',from:[-45,0,2.7,37,10,5],to:[10,7,2.3,27,5,2],action:'intro'},
 {name:'Tools for making films',page:'index',duration:3.1,target:'[data-film-first-sentence]',from:[-22,-5,3.25,39,-10,-6],to:[12,5,2.85,28,-5,-3],action:'tools'},
 {name:'Work',page:'work',duration:1.6,target:'.tabs',from:[20,0,4.7,42,11,6],to:[-12,0,4.0,31,5,3]},
 {name:'Black Forest Labs',page:'work',duration:2.8,target:'[data-film-project="2"]',from:[-38,15,1.52,34,-9,-5],to:[20,5,1.32,25,-4,-2],media:'bfl'},
 {name:'Avo Studio',page:'work',duration:3.0,target:'[data-film-project="4"]',from:[40,0,1.69,35,10,5],to:[-25,10,1.45,25,4,2],media:'avo'},
 {name:'Films, in motion',page:'work',duration:2.6,target:'[data-film-project="5"] .pm',from:[-50,0,2.25,37,-10,-6],to:[35,7,1.9,27,-4,-3],media:'samurai'},
 {name:'Components',page:'design',duration:1.6,target:'.tabs',from:[-10,0,4.8,43,-11,-7],to:[10,0,4.15,31,-5,-3]},
 {name:'Every detail',page:'design',duration:3.1,target:'#dock avo-dock >>> .dock',from:[-45,0,3.7,43,10,6],to:[22,0,3.25,31,5,3],action:'dock'},
 {name:'From a prompt',page:'design',duration:3.5,target:'#palette avo-palette >>> .panel',from:[-8,-5,2.4,35,-9,-5],to:[10,5,2.15,26,-4,-2],action:'palette'},
 {name:'People and agents',page:'design',duration:2.7,target:'#team .pm',from:[-30,7,1.85,34,10,5],to:[20,8,1.59,25,4,2],media:'team'},
 {name:'Light, through glass',page:'design',duration:2.6,target:'#fluted .pm',from:[70,-15,2.2,38,-11,-6],to:[-25,10,1.8,27,-5,-3],media:'glass'},
 {name:'Character, in bloom',page:'design',duration:2.5,target:'#ascii .pm',from:[-40,0,2.1,35,10,5],to:[25,8,1.75,25,4,2],media:'flower'},
 {name:'Images',page:'images',duration:1.6,target:'.tabs',from:[-10,0,4.7,43,-11,-7],to:[12,0,4.05,31,-5,-3]},
 {name:'Imagined worlds',page:'images',duration:2.6,target:'.stills .col:first-child img:first-child',from:[20,-60,1.7,33,10,5],to:[-10,30,1.4,23,4,2]},
 {name:'An eye for light',page:'images',duration:2.4,target:'.stills img[src*="cyan-beams-mountain"]',from:[-20,-45,2.5,37,-10,-6],to:[10,30,2.05,26,-4,-3]},
 {name:'A signature',page:'index',duration:2.5,target:'.signature-anchor',from:[-6,0,3.5,39,10,6],to:[6,5,3.05,27,4,2],action:'signature'},
 {name:'kwzrl.com',page:'index',duration:3.8,end:true}
];
let loaded=false,visible=false,index=0,elapsed=0,previous=0,raf=0,held=false;
const fit=()=>stage.style.setProperty('--fit',Math.min(innerWidth/1440,innerHeight/900));fit();addEventListener('resize',fit);
const csp=`<meta http-equiv="Content-Security-Policy" content="default-src 'self' data: blob:;script-src 'self' 'unsafe-inline';style-src 'self' 'unsafe-inline';font-src 'self' data:;connect-src 'self';frame-src 'self' about: blob:;media-src 'self' data: blob:;form-action 'none'">`;
const clock=new URL('source-clock.js',location.href).href;
const get=(root,selector)=>selector.split(' >>> ').reduce((node,part,i)=>i?node.shadowRoot.querySelector(part):node.querySelector(part),root);
function wrap(html,url,extra=''){
 html=html.replace(/<link\b[^>]*(?:fonts\.googleapis|preconnect)[^>]*>/g,'');
 return html.replace('<head>','<head>'+csp+`<base href="${url.href}"><script src="${clock}"><\/script><style>${extra}</style>`);
}
async function loadPage(name,map){
 stage.dataset.loading='page:'+name;
 const url=new URL(`../../../../kwzrl/${name}-next.html`,location.href);let html=await(await fetch(url)).text();
 for(const [old,path]of Object.entries(map))html=html.split(old).join(path.startsWith('data:')?path:new URL(path,location.href).href);
 html=html.replace(/\bdata-src=/g,'data-film-src=');
 // A source page's highlights reel is not one of this film's shots.
 html=html.replace(/<video\b[^>]*>/g,tag=>tag.replace(/\sautoplay\b/g,'').replace(/\spreload="[^"]*"/g,' preload="none"').replace(/\ssrc=/g,' data-film-src='));
 const rig=document.createElement('div');rig.className='rig';const frame=document.createElement('iframe');frame.className='source-page';frame.title=`Live kwzrl.com · ${name==='index'?'About':name}`;frame.tabIndex=-1;frame.setAttribute('sandbox','allow-scripts allow-same-origin');rig.append(frame);stage.prepend(rig);
 const extra=`html{zoom:2;scroll-behavior:auto!important;scrollbar-width:none}body{overflow:hidden!important}.intro-col{animation:none!important;opacity:1!important;transform:none!important}.prefs,.still-label{visibility:hidden!important}.work,.stills{width:976px!important;margin-left:544px!important}.stills{padding-left:32px!important;padding-right:32px!important;column-gap:128px!important}.stills .col+.col{margin-top:460px!important}.tabs{position:absolute!important}.intro-col i{display:inline-block;font-style:normal}`;
 await new Promise(resolve=>{frame.onload=resolve;frame.srcdoc=wrap(html,url,extra)});
 const doc=frame.contentDocument;doc.documentElement.dataset.theme='dark';
 doc.querySelectorAll('.board').forEach(el=>el.classList.add('dark'));
 doc.querySelectorAll('[data-shadow]').forEach(el=>{el.setTheme?.(true);el.classList.add('dark')});
 doc.querySelectorAll('.proj').forEach((el,i)=>el.dataset.filmProject=i);
 doc.querySelectorAll('img').forEach(img=>img.removeAttribute('loading'));
 for(const el of doc.querySelectorAll('.home-name span,.home-intro>span')){el.innerHTML=el.textContent.split(' ').map(w=>`<i>${w}</i>`).join(' ')}
 if(name==='index'){const p=doc.querySelector('.home-intro>span:first-child'),wrap=doc.createElement('span');wrap.dataset.filmFirstSentence='';for(let n=0;n<16&&p.firstChild;n++)wrap.append(p.firstChild);p.prepend(wrap)}
 if(name==='design'){const r=doc.querySelector('#palette avo-palette').shadowRoot,st=doc.createElement('style');st.textContent='.panel{width:560px!important;max-width:560px!important}.dock{align-items:center!important}';r.append(st)}
 await doc.fonts.ready;
 pages[name]={doc,frame,rig};
 for(const a of doc.getAnimations())a.pause();
 return pages[name];
}
async function loadNested(page,selector,path,key,{film=false}={}){
 stage.dataset.loading='nested:'+key;
 const doc=pages[page].doc,el=doc.querySelector(selector);if(!el)throw Error('Missing media mount '+selector);
 // Film planes start outside the viewport. Native lazy loading would prevent
 // their load event, so opt in before assigning the selected source.
 el.removeAttribute('loading');
 const url=new URL(path,location.href),direct=['bfl','avo'].includes(key);
 if(direct){await new Promise(resolve=>{el.onload=resolve;el.src=url.href})}
 else{let html=await(await fetch(url)).text();if(key==='flower')html=html.replace("const EMBED = new URLSearchParams(location.search).has('embed');",'const EMBED = true;');await new Promise(resolve=>{el.onload=resolve;el.srcdoc=wrap(html,url,`html,body{overflow:hidden!important;scroll-behavior:auto!important}@font-face{font-family:'Inter Tight';src:url('${new URL('../../../../kwzrl/fern/assets/fonts/6936bc85618aec2cd1791e7c_InterTight-Regular.woff2',location.href).href}')}@font-face{font-family:'JetBrains Mono';src:url('${new URL('../../../../kwzrl/paul/fonts/geist-mono-latin-wght-normal.woff2',location.href).href}')}`)})}
 el.removeAttribute('loading');el.contentWindow.dispatchEvent(new Event('resize'));
 const item={key,el,page,film,direct,paused:true};nested.push(item);if(direct){Object.defineProperty(el.contentDocument,'hidden',{configurable:true,get:()=>item.paused});el.contentDocument.dispatchEvent(new Event('visibilitychange'))}
 // Allow font/layout observers to settle before the first projected frame.
 await el.contentDocument.fonts.ready;
 return item;
}
async function load(){
 const map={...await(await fetch('asset-map.json')).json(),...await(await fetch('missing-assets.json')).json()};
 // The four original documents are prepared in order; inactive planes stay hidden.
 for(const name of ['index','work','design','images'])await loadPage(name,map);
 await new Promise(r=>setTimeout(r,150));
 await loadNested('work','[data-film-project="2"] iframe','../bfl-site-demo/index.html','bfl',{film:true});
 await loadNested('work','[data-film-project="4"] iframe','../avogram-shots/index.html','avo');
 await loadNested('design','#team iframe','../live-cursors/index.html','team');
 await loadNested('design','#fluted iframe','../../../../fluted-glass-lab/index.html','glass');
 await loadNested('design','#ascii iframe','../../../../ascii-flower-lab/reel.html?embed=1','flower');
 const video=pages.work.doc.querySelector('[data-film-project="5"] video');
 video.removeAttribute('data-src');video.src=new URL('../../../../fluted-glass-lab/videos/samurai-hillside-clouds-bw.mp4',location.href).href;video.poster=new URL('../../../../fluted-glass-lab/videos/samurai-hillside-clouds-bw.jpg',location.href).href;video.muted=video.loop=video.playsInline=true;video.preload='auto';nested.push({key:'samurai',page:'work',video});
 const sig=pages.index.doc.querySelector('.signature-anchor svg');document.querySelector('.end-signature').innerHTML=sig.outerHTML;
 const endSig=document.querySelector('.end-signature svg');endSig.id='end-signature';endSig.querySelectorAll('path').forEach(p=>{p.style.stroke='currentColor';p.style.strokeDasharray='none';p.style.strokeDashoffset=0});
 for(const p of Object.values(pages))p.doc.defaultView.__sourceClock.step(16.667);
 for(const n of nested)if(n.el)for(let k=0;k<12;k++)n.el.contentWindow.__sourceClock?.step(16.667);
 const bfl=nested.find(n=>n.key==='bfl');
 for(let k=0;k<60&&!bfl.el.contentWindow.__film?.ready;k++){bfl.el.contentWindow.__sourceClock?.step(20);await new Promise(r=>setTimeout(r,20))}
 if(bfl.el.contentWindow.__film?.ready)bfl.el.contentWindow.__film.seek(4,.6);
 const flower=nested.find(n=>n.key==='flower');for(let k=0;k<120;k++)flower.el.contentWindow.__sourceClock.step(16.667);
 const avo=nested.find(n=>n.key==='avo');avo.el.contentWindow.postMessage({shots:2},location.origin);
 loaded=true;cut(index);sync();window.__film.ready=true;delete stage.dataset.loading;
}
function act(s,t){
 const d=pages[s.page].doc;
 if(['intro','tools'].includes(s.action)){
  const sel=s.action==='intro'?'.home-name i':'[data-film-first-sentence] i';
  const words=[...d.querySelectorAll(sel)];words.forEach((w,i)=>{const p=ease(t*(words.length+4)-i,0,3);w.style.opacity=.13+.87*p;w.style.transform=`translateY(${(1-p)*6}px)`});
 }
 if(s.action==='dock'){
  const root=d.querySelector('#dock avo-dock').shadowRoot;
  const buttons=[...root.querySelectorAll('.tool')];const selected=Math.min(buttons.length-1,Math.floor(t*buttons.length));
  if(buttons[selected].getAttribute('aria-pressed')!=='true')buttons[selected].click();
  root.querySelector('.selection').style.transition='none';
 }
 if(s.action==='palette'){
  const root=d.querySelector('#palette avo-palette').shadowRoot;
  const input=root.querySelector('textarea');const text='Fog settling over a pine forest. Golden light.';
  const val=text.slice(0,Math.round(text.length*ease(t,.02,.88)));if(input.value!==val){input.value=val;input.dispatchEvent(new Event('input',{bubbles:true}))}
 }
 if(s.action==='signature'){
  d.querySelectorAll('.signature-anchor path').forEach(p=>{const len=p.getTotalLength();p.style.strokeDasharray=len;p.style.strokeDashoffset=len*(1-ease(t,.04,.86));p.style.transition='none'});
 }
 for(const a of d.getAnimations()){a.pause();a.currentTime=d.defaultView.__sourceClock.time}
}
function compose(s,t){
 stage.toggleAttribute('data-end',!!s.end);
 if(s.end)return;
 const {doc,rig,frame}=pages[s.page];
 const p=reduced.matches?.72:t;act(s,reduced.matches?1:p);const e=.35*p+.65*ease(p);
 const [dx,dy,z,rx,ry,rz]=s.from.map((v,i)=>mix(v,s.to[i],e));
 const target=get(doc,s.target);if(!target)throw Error('Missing focal target '+s.target);
 const r=target.getBoundingClientRect(),wanted=r.top+frame.contentWindow.scrollY+r.height/2;
 const scroll=Math.max(0,Math.min(doc.documentElement.scrollHeight-2400,wanted-1120));
 if(Math.abs(frame.contentWindow.scrollY-scroll)>1)frame.contentWindow.scrollTo(0,scroll);
 const b=target.getBoundingClientRect(),x=b.left+b.width/2+dx*2,y=b.top+b.height/2+dy*2;
 rig.style.transform=`translate(720px,450px) perspective(1800px) rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg) scale(${z/2}) translate(${-x}px,${-y}px)`;
 optics.style.setProperty('--axis',`${180+rz-ry*.4}deg`);optics.style.setProperty('--focus','51%');
}
function media(){
 const s=shots[index],running=visible&&!document.hidden&&!held&&!reduced.matches;
 for(const n of nested){if(n.video){if(running&&s.media===n.key)n.video.play().catch(()=>{});else n.video.pause()}
  if(n.el){const pause=!(running&&s.media===n.key);if(n.direct&&n.paused!==pause){n.paused=pause;n.el.contentDocument.dispatchEvent(new Event('visibilitychange'))}if(!n.direct)for(const v of n.el.contentDocument.querySelectorAll('video')){v.muted=true;if(running&&s.media===n.key)v.play().catch(()=>{});else v.pause()}for(const a of n.el.contentDocument.getAnimations())a.pause()}
 }
}
function show(){for(const [name,p]of Object.entries(pages))p.rig.classList.toggle('live',name===shots[index].page&&!shots[index].end)}
function cut(i){index=(i+shots.length)%shots.length;elapsed=0;previous=performance.now();show();compose(shots[index],0);if(shots[index].media==='flower'){const f=nested.find(n=>n.key==='flower');f.el.contentWindow.dispatchEvent(new MessageEvent('message',{data:{reelGo:0}}));for(let k=0;k<120;k++)f.el.contentWindow.__sourceClock.step(16.667)}media();parent.postMessage({shots:{index,count:shots.length,name:shots[index].name}},'*')}
function tick(now){const dt=Math.min(.1,(now-previous)/1000);previous=now;elapsed+=dt;
 if(!reduced.matches){const s=shots[index];pages[s.page].doc.defaultView.__sourceClock.step(dt*1000);for(const n of nested)if(n.el&&n.key===s.media){n.el.contentWindow.__sourceClock?.step(dt*1000);for(const a of n.el.contentDocument.getAnimations()){a.pause();a.currentTime=n.el.contentWindow.__sourceClock?.time||0}}}
 if(elapsed>=shots[index].duration)cut(index+1);else if(!reduced.matches)compose(shots[index],elapsed/shots[index].duration);raf=requestAnimationFrame(tick)
}
function sync(){cancelAnimationFrame(raf);if(!loaded)return;previous=performance.now();show();compose(shots[index],elapsed/shots[index].duration);media();if(visible&&!document.hidden&&!held)raf=requestAnimationFrame(tick)}
document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(stage);
setInterval(()=>{let w=window,ok=true;try{while(w!==w.parent){const el=w.frameElement;if(!el)break;const r=el.getBoundingClientRect(),p=w.parent;if(el.hidden||p.getComputedStyle(el).display==='none'||p.getComputedStyle(el).visibility==='hidden'||r.width===0||r.height===0||r.bottom<=0||r.top>=p.innerHeight||r.right<=0||r.left>=p.innerWidth){ok=false;break}w=p}}catch{}if(ok!==visible){visible=ok;sync()}},300);
addEventListener('message',e=>{if(e.source!==parent)return;if(Number.isInteger(e.data?.shots)&&shots[e.data.shots]&&loaded){cut(e.data.shots);sync()}if(typeof e.data?.pause==='boolean'){held=e.data.pause;sync()}});
window.__film={ready:false,shots:shots.map(({name,duration})=>({name,duration})),seek(i,t=.5){held=true;cancelAnimationFrame(raf);index=i;elapsed=shots[i].duration*t;show();compose(shots[i],t);media()},play(){held=false;sync()},pause(){held=true;sync()},get state(){return {index,elapsed,running:loaded&&visible&&!document.hidden&&!held,reduced:reduced.matches}}};
load().catch(error=>{console.error(error);stage.dataset.error=error.message});
