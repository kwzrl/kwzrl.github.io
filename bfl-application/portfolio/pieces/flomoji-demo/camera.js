/* The source is fetched by relative URL, rebased in memory, then run in a
   same-origin iframe. No source file is modified; CSP keeps the film local. */
(() => {
'use strict';
const C=window.FILM, resolution=C.resolution||2, screen=document.querySelector('#screen');
let frame=document.querySelector('#page');const planes=new Map();
const lens=document.querySelector('#lens'), caption=document.querySelector('#caption'), end=document.querySelector('#endcard');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mix=(a,b,t)=>a+(b-a)*t, clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const phase=(t,a,b)=>ease((t-a)/(b-a));
const all=(d,s)=>[...d.querySelectorAll(s)];
let doc, win, loaded=false, visible=false, index=0, elapsed=0, last=0, raf=0, manual=false, loops=0;
const source=new URL(C.source,location.href), base=new URL(C.root,location.href);
// Both source planes use the exact same GLB. Keep one network response while
// they initialize, then release the shared Blob after both models are parsed.
const modelDownloads=new Map();
window.__flomojiModelStats={downloads:0};
window.__flomojiModelBlob=url=>{
 if(!modelDownloads.has(url)){
  window.__flomojiModelStats.downloads++;
  const pending=fetch(url).then(r=>{if(!r.ok)throw Error('Missing Flomoji model '+r.status);return r.blob()}).catch(error=>{modelDownloads.delete(url);throw error});
  modelDownloads.set(url,pending);
 }
 return modelDownloads.get(url);
};
function asset(path,from=source){
  if(!path||path.startsWith('#')||/^(data:|blob:)/.test(path))return path;
  if(/^https?:\/\//.test(path)&&new URL(path).origin!==location.origin)return '';
  return new URL(path.startsWith('/')?path.slice(1):path,path.startsWith('/')?base:from).href;
}
function rebaseCSS(css,url){return css.replace(/url\(\s*(['"]?)([^)'"\s]+)\1\s*\)/g,(_,q,path)=>`url("${asset(path,url)}")`)}
function rebaseJS(js){return js.replace(/(["'`])\/(assets|media|fonts|_next)\//g,(_,q,dir)=>q+new URL(dir+'/',base).href)}
const bootstrap=`(() => {
 const originalFetch=window.fetch;
 window.fetch=function(input,init){
  const url=typeof input==='string'?input:input instanceof URL?input.href:input.url;
  if(/bot_lab[^/]*\\.glb(?:[?#]|$)/.test(url)&&parent.__flomojiModelBlob){
   return parent.__flomojiModelBlob(new URL(url,location.href).href).then(blob=>new Response(blob,{status:200,headers:{'Content-Type':'model/gltf-binary','Content-Length':String(blob.size)}}));
  }
  return originalFetch.call(this,input,init);
 };
 const timers=new Map(), frames=new Map();let sequence=0,clock=0,active=true;
 const NativeAudio=window.AudioContext;window.__filmAudio=[];if(NativeAudio)window.AudioContext=class extends NativeAudio{constructor(...args){super(...args);window.__filmAudio.push(this);this.suspend().catch(()=>{})}resume(){return this.suspend()}};
 window.setTimeout=(fn,ms=0,...args)=>{const id=++sequence;timers.set(id,{fn:()=>typeof fn==='function'?fn(...args):null,at:clock+Math.max(0,+ms)});return id};
 window.clearTimeout=id=>timers.delete(id);
 window.setInterval=(fn,ms=1,...args)=>{const id=++sequence;timers.set(id,{fn:()=>fn(...args),at:clock+Math.max(1,+ms),interval:Math.max(1,+ms)});return id};
 window.clearInterval=window.clearTimeout;
 window.requestAnimationFrame=fn=>{const id=++sequence;frames.set(id,fn);return id};window.cancelAnimationFrame=id=>frames.delete(id);
 window.__filmStep=(delta)=>{if(!active)return;clock+=Math.min(100,delta);const ready=[...timers].filter(([,t])=>t.at<=clock);for(const[id,t]of ready){if(t.interval)t.at=clock+t.interval;else timers.delete(id);try{t.fn()}catch(e){console.error(e)}}const batch=[...frames];frames.clear();for(const[,fn]of batch)try{fn(performance.now())}catch(e){console.error(e)}};
 window.__filmActivity=(value)=>{active=value;window.__filmAudio.forEach(a=>a.suspend().catch(()=>{}));document.documentElement.classList.toggle('film-paused',!value);document.getAnimations().forEach(a=>value?a.play():a.pause());document.querySelectorAll('video').forEach(v=>{v.muted=true;if(value&&!v.dataset.filmStill)v.play().catch(()=>{});else v.pause()})};
 document.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault()},true);
 document.addEventListener('submit',e=>e.preventDefault(),true);
 })();`;
async function load(){
 const response=await fetch(source);if(!response.ok)throw Error('Missing local source: '+source.pathname);
 const parsed=new DOMParser().parseFromString(await response.text(),'text/html');
 all(parsed,'base,meta[http-equiv="Content-Security-Policy"],link[rel=preconnect],link[rel=dns-prefetch]').forEach(n=>n.remove());
 for(const el of all(parsed,'link')){
   const href=asset(el.getAttribute('href'));
   if(!href){el.remove();continue}
   if(el.rel==='stylesheet'){
     const style=parsed.createElement('style');const r=await fetch(href);if(!r.ok)throw Error('Missing style: '+href);
     style.textContent=rebaseCSS(await r.text(),new URL(href));el.replaceWith(style);
   }else{el.href=href;if(el.rel==='preload'&&el.as==='script')el.remove()}
 }
 for(const el of all(parsed,'script')){
   if(C.scripts===false){el.remove();continue}
   const path=el.getAttribute('src');
   if(path&&C.moduleEntry){el.src=new URL(C.moduleEntry,location.href).href;continue}
   if(path){const url=asset(path);if(!url){el.remove();continue}const r=await fetch(url);if(!r.ok)throw Error('Missing script: '+url);el.removeAttribute('src');el.textContent=rebaseJS(await r.text());}
   else el.textContent=rebaseJS(el.textContent);
 }
 for(const el of all(parsed,'[src],[poster],[srcset],[style]')){
   for(const name of ['src','poster'])if(el.hasAttribute(name))el.setAttribute(name,asset(el.getAttribute(name)));
   if(el.hasAttribute('srcset'))el.setAttribute('srcset',el.getAttribute('srcset').split(',').map(p=>{const[a,...rest]=p.trim().split(/\s+/);return[asset(a),...rest].join(' ')}).join(','));
   if(el.hasAttribute('style'))el.setAttribute('style',rebaseCSS(el.getAttribute('style'),source));
   if(el.tagName==='IMG')el.removeAttribute('loading');
   if(el.tagName==='VIDEO'){el.muted=true;el.setAttribute('muted','');el.setAttribute('playsinline','');el.removeAttribute('autoplay');el.setAttribute('preload','metadata')}
 }
 const policy=parsed.createElement('meta');policy.httpEquiv='Content-Security-Policy';policy.content="default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; connect-src 'self' blob:; object-src 'none'; form-action 'none'";
 const baseTag=parsed.createElement('base');baseTag.href=base.href;
 const script=parsed.createElement('script');script.textContent=bootstrap+'window.__filmDirected=true;window.__filmVariant="conversation";';
 parsed.head.prepend(policy,baseTag,script);
 const style=parsed.createElement('style');style.textContent=`html{zoom:${resolution}}*,*::before,*::after{transition:none!important}`+'html{scroll-behavior:auto!important}html.film-paused *,html.film-paused *::before,html.film-paused *::after{animation-play-state:paused!important}'+(C.css||'');parsed.head.append(style);
 frame.style.width=(C.frameWidth||1440)*resolution+'px';frame.style.height=(C.frameHeight||1000)*resolution+'px';
 frame.dataset.source=C.source;
 await new Promise(resolve=>{frame.onload=resolve;frame.srcdoc='<!doctype html>'+parsed.documentElement.outerHTML});
 doc=frame.contentDocument;win=frame.contentWindow;
 // A cold 10 MB model needs more than seven seconds on the portfolio's 4G
 // profile. Keep the poster until the actual source is ready, not a short
 // loop budget that mistakes a normal download for a broken application.
 for(let i=0,start=performance.now();performance.now()-start<45000;i++){win.__filmStep(40);await new Promise(r=>setTimeout(r,40));if(i>=8&&(!C.ready||doc.querySelector(C.ready)))break}
 if(C.ready&&!doc.querySelector(C.ready))throw Error('Source did not become ready: '+C.ready);
 await doc.fonts.ready;
 await C.prepare?.(doc,win,{asset:p=>asset(p),all:s=>all(doc,s)});
 await Promise.all(all(doc,'img').filter(i=>i.complete).map(i=>i.decode?.().catch(()=>{})));
 planes.set('conversation',{frame,doc,win});
 if(C.dock)await loadDock();
 modelDownloads.clear();
 loaded=true;screen.classList.add('ready');seek(index,0,manual);sync();
}
async function loadDock(){
 const dock=document.createElement('iframe');dock.id='dock-page';dock.title='Live Flomoji expression lab';dock.setAttribute('sandbox','allow-scripts allow-same-origin');dock.setAttribute('inert','');dock.tabIndex=-1;screen.insertBefore(dock,lens);
 dock.style.width=(C.frameWidth||1440)*resolution+'px';dock.style.height=(C.frameHeight||1000)*resolution+'px';dock.style.visibility='hidden';
 const original=new URL('../flomoji-site/index.html',location.href);const r=await fetch(original);if(!r.ok)throw Error('Missing local expression lab');
 const parsed=new DOMParser().parseFromString(await r.text(),'text/html');
 parsed.querySelector('script[type=module]').src=new URL(C.moduleEntry,location.href).href;
 const policy=parsed.createElement('meta');policy.httpEquiv='Content-Security-Policy';policy.content="default-src 'self' data: blob:;script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:;style-src 'self' 'unsafe-inline';connect-src 'self' blob:;form-action 'none'";
 const boot=parsed.createElement('script');boot.textContent=bootstrap+'window.__filmVariant="dock";';
 const css=parsed.createElement('style');css.textContent=`html{zoom:${resolution}}*,*::before,*::after{transition:none!important}`+C.dockCss;
 parsed.head.prepend(policy,boot);parsed.head.append(css);
 await new Promise(resolve=>{dock.onload=resolve;dock.srcdoc='<!doctype html>'+parsed.documentElement.outerHTML});
 const d=dock.contentDocument,w=dock.contentWindow;
 for(let start=performance.now();performance.now()-start<45000;){w.__filmStep(40);await new Promise(r=>setTimeout(r,40));if(w.__flomojiModel?.stage.children.length&&d.querySelector('.dock'))break}
 if(!d.querySelector('.dock')||!w.__flomojiModel?.stage.children.length)throw Error('Expression lab did not render');
 await C.prepareDock(d,w);w.__filmActivity(false);planes.set('dock',{frame:dock,doc:d,win:w});
}
function aim(shot){
 if(shot.end)return;
 const node=doc.querySelector(shot.target);if(!node)throw Error('Missing focal point '+shot.target);
 const rect=node.getBoundingClientRect();const y=rect.top+win.scrollY+rect.height*(shot.anchor?.[1]??.5);
 win.scrollTo(0,Math.max(0,y-500*resolution));
 let box=node.getBoundingClientRect();
 if(shot.ink){const range=doc.createRange();range.selectNodeContents(node);box=range.getBoundingClientRect()}
 shot.x=box.left+box.width*(shot.anchor?.[0]??.5);shot.y=box.top+box.height*(shot.anchor?.[1]??.5);
}
function compose(progress){
 const shot=C.shots[index],t=reduced.matches?(shot.still??.72):clamp(progress);
 C.act?.(shot,t,doc,win,{mix,ease,phase,clamp});
 screen.classList.toggle('ending',!!shot.end);
 if(shot.end){end.innerHTML=shot.end;for(const plane of planes.values())plane.frame.style.visibility='hidden';return}
 const p=reduced.matches?.52:(.28*t+.72*ease(t));
 const [dx,dy,z,rx,ry,rz,focus=51]=shot.from.map((n,i)=>mix(n,shot.to[i],p));
 frame.style.transform=`translate(720px,450px) perspective(${C.perspective||1800}px) rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg) scale(${z/resolution}) translate(${-shot.x-dx*resolution}px,${-shot.y-dy*resolution}px)`;
 lens.style.setProperty('--focus',focus+'%');lens.style.setProperty('--axis',(180+rz-ry*.25)+'deg');
 caption.innerHTML=shot.caption||'';caption.style.opacity=shot.caption?(reduced.matches?1:phase(t,.06,.22)*(1-phase(t,.82,1))):0;
}
function activity(){
 if(!win)return;const play=visible&&!document.hidden&&!manual&&!reduced.matches&&!C.shots[index].end;
 win.__filmActivity(play);C.activity?.(play,doc,C.shots[index]);
}
function seek(next,progress=0,hold=true){
 if(!loaded){index=next;manual=hold;return}
 if(!C.shots[next])return;
 index=next;elapsed=clamp(progress)*C.shots[index].duration;manual=hold;
 const selected=planes.get(C.shots[index].page||'conversation');
 for(const plane of planes.values()){plane.frame.style.visibility=plane===selected?'visible':'hidden';if(plane!==selected)plane.win.__filmActivity(false)}
 if(selected){frame=selected.frame;doc=selected.doc;win=selected.win}
 C.enter?.(C.shots[index],doc,win);aim(C.shots[index]);compose(progress);last=performance.now();activity();
 setTimeout(()=>{if(index===next){compose(elapsed/C.shots[index].duration)}},70);
 parent.postMessage({shots:{index,count:C.shots.length,name:C.shots[index].name}},location.origin);
}
function tick(now){
 const delta=Math.min(100,Math.max(0,now-last));last=now;
 if(!manual){elapsed+=delta/1000;win.__filmStep(delta);
  if(elapsed>=C.shots[index].duration){const next=(index+1)%C.shots.length;if(!next)loops++;seek(next,0,false)}
  else if(!reduced.matches)compose(elapsed/C.shots[index].duration);
 }
 raf=requestAnimationFrame(tick);
}
function sync(){cancelAnimationFrame(raf);last=performance.now();if(!loaded)return;compose(elapsed/C.shots[index].duration);activity();if(visible&&!document.hidden)raf=requestAnimationFrame(tick)}
function fit(){screen.style.setProperty('--fit',Math.min(innerWidth/1440,innerHeight/900))}fit();addEventListener('resize',fit);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(screen);
document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
addEventListener('message',e=>{if(e.source!==parent||e.origin!==location.origin)return;if(Number.isInteger(e.data?.shots))seek(e.data.shots,0,false)});
window.demo={seek,resume(){manual=false;sync()},pause(){manual=true;activity()},state(){return{loaded,index,name:C.shots[index].name,elapsed,loops,manual,visible,reduced:reduced.matches,duration:C.shots.reduce((n,s)=>n+s.duration,0),source:C.source}},shots:C.shots.map(({name,duration})=>({name,duration}))};
const params=new URLSearchParams(location.search);if(params.has('shot')){index=+params.get('shot')||0;manual=true}
load().catch(error=>{console.error(error);screen.dataset.error=error.message});
})();
