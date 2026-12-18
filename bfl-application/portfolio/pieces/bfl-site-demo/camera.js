// A real document in an iframe. Only its in-memory film state is changed.
const source = '../../../bfl-site/home.html';
const stage = document.querySelector('#screen'), rig = document.querySelector('#rig');
const frame = document.querySelector('#page'), optics = document.querySelector('.optics');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const localFont = new URL('../../../../kwzrl/paul/fonts/geist-latin-wght-normal.woff2', location.href).href;
const mix = (a,b,t) => a+(b-a)*t;
const clamp = x => Math.max(0,Math.min(1,x));
const ease = (x,a=0,b=1) => {const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
// Camera keys: offset x/y, scale, pitch, yaw, roll. Targets remain in page coordinates.
const shots = [
 {name:'Unified intelligence',duration:3.3,target:'.hero h1',from:[-85,-13,1.92,39,-10,-6],to:[15,13,1.24,29,-5,-3],reveal:true},
 {name:'One foundation',duration:2.5,target:'.hero .grid>p',from:[0,-16,3.8,37,11,5],to:[6,5,3.25,28,5,3]},
 {name:'Image to action',duration:2.5,target:'.htabs',from:[-90,0,4.1,43,-10,-6],to:[85,4,3.65,33,-4,-4],action:'tabs'},
 {name:'Reference composer',duration:3.5,target:'.pane:first-child .ask',from:[-9,0,3.8,35,9,5],to:[4,-4,4.1,27,5,2],action:'prompt'},
 {name:'Visual intelligence',duration:2.7,target:'.pane:first-child>img',from:[110,-45,1.96,34,-8,-5],to:[-55,0,1.77,25,-4,-3],action:'result'},
 {name:'The standard',duration:2.6,target:'.std .lead',from:[-50,-13,1.95,39,10,5],to:[10,9,1.7,28,5,2]},
 {name:'Independent rankings',duration:2.2,target:'.proof',from:[-180,-8,2.14,44,-10,-6],to:[85,4,1.77,33,-5,-3]},
 {name:'Build with FLUX',duration:2.4,target:'#developers h2',from:[-38,0,3.35,38,10,6],to:[22,8,2.8,28,5,3]},
 {name:'One request',duration:3.0,target:'#devcode',from:[-60,-65,2.7,41,-10,-5],to:[35,-8,2.22,29,-5,-2],action:'code'},
 {name:'An agent can make it',duration:2.5,target:'.chat .u',from:[-28,0,3.4,36,9,5],to:[28,0,3.1,27,4,2]},
 {name:'The physical world',duration:2.5,target:'#robotics h2',from:[-80,0,2.6,39,-10,-5],to:[50,5,2.15,29,-5,-3]},
 {name:'Built for production',duration:2.2,target:'#enterprise .head h2',from:[-12,0,3.1,40,9,6],to:[12,10,2.5,28,4,3]},
 {name:'Made in the Black Forest',duration:3.0,target:'.close',from:[-50,-15,1.65,25,-7,-4],to:[0,0,1.35,15,-3,-1]},
 {name:'Black Forest Labs',duration:4.1,end:true}
];
let doc, loaded=false, visible=false, index=0, elapsed=0, previous=0, raf=0, held=false;
const fit=()=>stage.style.setProperty('--fit',Math.min(innerWidth/1440,innerHeight/900));fit();addEventListener('resize',fit);

async function load(){
 const url=new URL(source,location.href);let html=await(await fetch(url)).text();
 // The source is remote-media-heavy. CSP prevents requests, and film-time HTML
 // replaces unavailable resource URLs before the parser or source scripts see them.
 html=html.replace(/<link\b[^>]*(?:fonts\.googleapis|preconnect)[^>]*>/g,'');
 html=html.replace(/https:\/\/(?=[a-z0-9])[^\s"'<>`]*\.(?:png|jpg|webp|svg)(?:\?[^\s"'<>`]*)?/g,'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=');
 html=html.replace(/https:\/\/(?=[a-z0-9])[^\s"'<>`]*\.mp4/g,'');
 const csp=`<meta http-equiv="Content-Security-Policy" content="default-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; form-action 'none'">`;
 const prelude=`<script>const ih=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');Object.defineProperty(Element.prototype,'innerHTML',{get:ih.get,set(v){ih.set.call(this,String(v).replace(/(src|poster)="https?:[^"]*"/g,'$1="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="'))}});window.__filmTimers=[];const st=window.setTimeout,si=window.setInterval;window.setTimeout=(f,t,...a)=>{const id=st(f,t,...a);__filmTimers.push(id);return id};window.setInterval=(f,t,...a)=>{const id=si(f,t,...a);__filmTimers.push(id);return id};<\/script>`;
 html=html.replace('<head>','<head>'+csp+`<base href="${url.href}">`+prelude);
 await new Promise(resolve=>{frame.onload=resolve;frame.srcdoc=html});doc=frame.contentDocument;
 await doc.fonts.ready;
 await new Promise(r=>setTimeout(r,300));
 frame.contentWindow.__filmTimers.forEach(id=>{frame.contentWindow.clearTimeout(id);frame.contentWindow.clearInterval(id)});
 const style=doc.createElement('style');style.textContent=`@font-face{font-family:'Instrument Sans';src:url('${localFont}');font-weight:100 900}html{scroll-behavior:auto!important;scrollbar-width:none}body{overflow:hidden!important}*{transition:none!important}video{display:none!important}.nav{position:relative!important}.marq{visibility:hidden}.htabs{width:max-content}.pane{transition:none!important}.hero h1 i{font-style:normal;display:inline-block}.close{min-height:820px}.chat .u{opacity:1!important;transform:none!important}html{zoom:2}`;doc.head.append(style);
 // Reuse the project's own local images for a coherent, offline reference example.
 const img=n=>new URL('img/'+n,url).href;
 const pane=doc.querySelector('.pane');pane.querySelector('.q').textContent='Render the mountain as a white point cloud on black.';
 pane.querySelector(':scope>img').src=img('94a537cbe3389ec3d11014769cbaf56b.jpg');
 pane.querySelector(':scope>img').alt='A mountain rendered as a white point cloud';
 pane.querySelectorAll('.files img').forEach((el,i)=>el.src=img(i?'94a537cbe3389ec3d11014769cbaf56b.jpg':'o_5f817960a0b70213d32ffb48a8a21813.jpg'));
 doc.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');v.load()});
 const heading=doc.querySelector('.hero h1');heading.innerHTML=heading.textContent.split(' ').map(w=>`<i>${w}</i>`).join(' ');
 document.querySelector('.end-logo').innerHTML=doc.querySelector('.nav .logo').innerHTML;
 const originalPath=doc.querySelector('#bfl-logo');if(originalPath){const end=document.querySelector('.end-logo svg');end.replaceChildren(originalPath.cloneNode(true))}
 for(const a of doc.querySelectorAll('a'))a.addEventListener('click',e=>e.preventDefault());
 doc.addEventListener('submit',e=>e.preventDefault(),true);
 await doc.fonts.ready;
 loaded=true;cut(index);sync();window.__film.ready=true;
}
function act(s,t){
 const first=doc.querySelector('.pane');
 if(s.reveal)doc.querySelectorAll('.hero h1 i').forEach((w,i)=>{const p=ease(t*12-i,0,2.5);w.style.opacity=.1+.9*p;w.style.transform=`translateY(${(1-p)*7}px)`});
 if(s.action==='tabs'){
  const selected=Math.min(3,Math.floor(t*4.4));
  doc.querySelectorAll('.htabs button').forEach((b,i)=>b.classList.toggle('on',i===selected));
  // Match cuts showcase the real tab component; the compositor stays on Image.
 }
 if(['prompt','result'].includes(s.action)){
  const text='Render the mountain as a white point cloud on black.';
  first.querySelector('.q').textContent=s.action==='result'?text:text.slice(0,Math.round(text.length*ease(t,.02,.84)))+'▏';
  doc.querySelectorAll('.pane').forEach((p,i)=>p.classList.toggle('on',i===0));
  doc.querySelectorAll('.htabs button').forEach((b,i)=>b.classList.toggle('on',i===0));
  first.querySelector('.go').style.transform=`scale(${1-.16*Math.sin(Math.PI*ease(t,.85,.98))})`;
 }
 if(s.action==='code'){
  const tab=doc.querySelectorAll('#devtabs span')[t>.5?1:0];if(!tab.classList.contains('on'))tab.click();
 }
}
function compose(s,t){
 stage.toggleAttribute('data-end',!!s.end);if(s.end)return;
 const p=reduced.matches?.57:t;act(s,reduced.matches?1:p);
 const e=.35*p+.65*ease(p);
 const key=s.from.map((v,i)=>mix(v,s.to[i],e));
 const [dx,dy,z,rx,ry,rz]=key;
 const target=doc.querySelector(s.target);if(!target)throw Error('Missing focal target '+s.target);
 const r=target.getBoundingClientRect();const wanted=r.top+frame.contentWindow.scrollY+r.height/2;
 const scroll=Math.max(0,Math.min(doc.documentElement.scrollHeight-2400,wanted-1120));
 if(Math.abs(frame.contentWindow.scrollY-scroll)>1)frame.contentWindow.scrollTo(0,scroll);
 const b=target.getBoundingClientRect();
 const x=b.left+b.width/2+dx*2,y=b.top+b.height/2+dy*2;
 rig.style.transform=`translate(720px,450px) perspective(1800px) rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg) scale(${z/2}) translate(${-x}px,${-y}px)`;
 optics.style.setProperty('--axis',`${180+rz-ry*.4}deg`);optics.style.setProperty('--focus','51%');
}
function cut(i){index=(i+shots.length)%shots.length;elapsed=0;previous=performance.now();compose(shots[index],0);parent.postMessage({shots:{index,count:shots.length,name:shots[index].name}},'*')}
function tick(now){const dt=Math.min(.1,(now-previous)/1000);previous=now;elapsed+=dt;if(elapsed>=shots[index].duration)cut(index+1);else if(!reduced.matches)compose(shots[index],elapsed/shots[index].duration);raf=requestAnimationFrame(tick)}
function sync(){cancelAnimationFrame(raf);if(!loaded)return;previous=performance.now();compose(shots[index],elapsed/shots[index].duration);if(visible&&!document.hidden&&!held)raf=requestAnimationFrame(tick)}
document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(stage);
// Nesting does not reliably propagate ancestor offscreen visibility into iframes.
// This same-origin walk complements our observer, without relying on the host.
setInterval(()=>{let w=window,ok=true;try{while(w!==w.parent){const el=w.frameElement;if(!el)break;const r=el.getBoundingClientRect(),p=w.parent;if(el.hidden||p.getComputedStyle(el).display==='none'||p.getComputedStyle(el).visibility==='hidden'||r.width===0||r.height===0||r.bottom<=0||r.top>=p.innerHeight||r.right<=0||r.left>=p.innerWidth){ok=false;break}w=p}}catch{}if(ok!==visible){visible=ok;sync()}},300);
addEventListener('message',e=>{if(e.source!==parent)return;if(Number.isInteger(e.data?.shots)&&shots[e.data.shots]&&loaded){cut(e.data.shots);sync()}if(typeof e.data?.pause==='boolean'){held=e.data.pause;sync()}});
window.__film={ready:false,shots:shots.map(({name,duration})=>({name,duration})),seek(i,t=.5){held=true;cancelAnimationFrame(raf);index=i;elapsed=shots[i].duration*t;compose(shots[i],t)},play(){held=false;sync()},pause(){held=true;sync()},get state(){return {index,elapsed,running:loaded&&visible&&!document.hidden&&!held,reduced:reduced.matches}}};
load().catch(error=>{console.error(error);stage.dataset.error=error.message});
