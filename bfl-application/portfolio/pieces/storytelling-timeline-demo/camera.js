/* The copied page is read, instrumented in memory and played in a same-origin
   iframe. Scroll remains the input to its original night and river renderers. */
(()=>{
'use strict';
const C=window.FILM,screen=document.querySelector('#screen'),frame=document.querySelector('#page'),lens=document.querySelector('#lens');
const source=new URL(C.source,location.href),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=t=>Math.max(0,Math.min(1,t)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const glide=t=>.22*t+.78*ease(t),all=(d,s)=>[...d.querySelectorAll(s)];
let doc,win,T,loaded=false,index=0,elapsed=0,loops=0,manual=false,visible=false,last=0,raf=0,filmTime=0;
const bootstrap=`(()=>{
 const frames=new Map();let sequence=0,clock=0;
 window.requestAnimationFrame=fn=>{const id=++sequence;frames.set(id,fn);return id};
 window.cancelAnimationFrame=id=>frames.delete(id);
 window.__filmStep=delta=>{clock+=delta;const batch=[...frames];frames.clear();for(const[,fn]of batch)fn(clock)};
 Object.defineProperty(window,'devicePixelRatio',{configurable:true,get:()=>2});
 const play=HTMLMediaElement.prototype.play;
 HTMLMediaElement.prototype.play=function(){this.muted=true;return this.tagName==='VIDEO'&&window.__filmPlaying&&window.__filmAllowedVideo===this?play.call(this):Promise.resolve()};
 document.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault()},true);
 document.addEventListener('submit',e=>e.preventDefault(),true);
})();`;
function instrument(js,path){
 if(path.endsWith('sound.js'))return 'function ambience(){return ()=>{}}';
 if(path.endsWith('night.js'))return js.replace('if (still || first) cur = p','if (still || first || window.__filmSnap) {cur = p;vel = 0}');
 if(!js.includes('const { strands: ST }'))return js;
 // The parent owns reduced-motion snapshots, including preference changes.
 js=js.replace("const still = matchMedia('(prefers-reduced-motion: reduce)').matches",'const still = false');
 js=js.replaceAll('requestAnimationFrame(frame)','void 0');
 // Keep the original shaders at full clarity; the director controls frame work.
 js=js.replace('if (dt < 250 && ++seenFrames > 60)','if (false && dt < 250 && ++seenFrames > 60)');
 return js+`\nwindow.__timeline={events:evs, get height(){return RH}, get pinned(){return pinned},
  render(ms,snap=false){window.__filmSnap=snap;if(snap){const f=sky(ms,Math.min(1,Math.max(0,scrollY/(innerHeight*2.4))));form=Math.min(1,Math.max(0,(f-.5)/.2));for(const e of evs)e.grow=1}frame(ms);window.__filmSnap=false},
  layout};`;
}
async function load(){
 const response=await fetch(source);if(!response.ok)throw Error('Missing local timeline');
 const parsed=new DOMParser().parseFromString(await response.text(),'text/html');
 // The night opening does not use the historical photographs or films.
 // Preserve their real sources, but let the browser fetch nearby cards only.
 all(parsed,'img').forEach(img=>img.loading='lazy');
 all(parsed,'video').forEach(video=>{video.removeAttribute('autoplay');video.preload='none'});
 all(parsed,'base,meta[http-equiv="Content-Security-Policy"]').forEach(n=>n.remove());
 for(const script of all(parsed,'script')){
  const path=script.getAttribute('src');let text=script.textContent;
  if(path){const r=await fetch(new URL(path,source));if(!r.ok)throw Error('Missing source script '+path);text=await r.text();script.removeAttribute('src')}
  script.textContent=instrument(text,path||'page');
 }
 const base=parsed.createElement('base');base.href=new URL('./',source).href;
 const policy=parsed.createElement('meta');policy.httpEquiv='Content-Security-Policy';policy.content="default-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; form-action 'none'";
 const boot=parsed.createElement('script');boot.textContent=bootstrap;parsed.head.prepend(policy,base,boot);
 const style=parsed.createElement('style');style.textContent=C.css;parsed.head.append(style);
 await new Promise(resolve=>{frame.onload=resolve;frame.srcdoc='<!doctype html>'+parsed.documentElement.outerHTML});
 doc=frame.contentDocument;win=frame.contentWindow;T=win.__timeline;if(!T)throw Error('Timeline director did not load');
 await doc.fonts.ready;
 for(const e of T.events){e.d.classList.add('on');e.g.forEach(n=>n.classList.add('on'));const img=e.d.querySelector('img');if(img)img.loading='lazy'}
 for(const v of all(doc,'video')){v.controls=false;v.removeAttribute('controls');v.muted=true}
 T.layout();T.render(0,true);
 C.events=new Map(T.events.map(e=>{const pic=e.d.querySelector('img,video');const id=pic?.getAttribute('src')?.split('/').pop().split('.')[0];return[id,e]}));
 for(const e of T.events)e.top=e.d.getBoundingClientRect().top+win.scrollY+T.pinned;
 loaded=true;screen.classList.add('ready');seek(index,0,manual);sync();
}
function eventScroll(id){
 const e=C.events.get(id);if(!e)throw Error('Missing original event '+id);
 return e.top-225;
}
function scrollFor(shot,t){
 const [kind,a,b,c]=shot.scroll,p=glide(t);
 if(kind==='vh')return mix(a,b,p)*1000;
 if(kind==='event')return eventScroll(a)+mix(b,c,p);
 if(kind==='between')return mix(eventScroll(a),eventScroll(b),p);
 if(kind==='today')return T.height-970+mix(0,990,p);
 return T.height+55;
}
function resetGame(){
 const e=C.events.get('spacewar'),old=e.d.querySelector('canvas');
 if(old)old.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
 const paragraph=e.d.querySelector('p'),copy=paragraph.innerHTML;
 e.d.querySelector('[data-do="play"]').click();paragraph.innerHTML=copy;
 const canvas=e.d.querySelector('canvas');
 for(const key of ['ArrowUp',' '])canvas.dispatchEvent(new win.KeyboardEvent('keydown',{key,bubbles:true}));
 return canvas;
}
function compose(progress,snap=false){
 const shot=C.shots[index],t=reduced.matches?(shot.still??.6):clamp(progress),p=glide(t);
 win.scrollTo(0,scrollFor(shot,t));
 doc.body.classList.toggle('film-question',index===C.shots.length-1);
 if(shot.game&&snap){for(let i=0,n=Math.round(t*shot.duration*60);i<n;i++)win.__filmStep(1000/60)}
 if(shot.video&&snap){const v=C.events.get(shot.video).d.querySelector('video');v.currentTime=Math.min((v.duration||100)-.1,(shot.start||0)+t*shot.duration)}
 T.render((filmTime+t*shot.duration)*1000,snap);
 const [x,y,z,rx,ry,rz,focus=52]=shot.from.map((v,i)=>mix(v,shot.to[i],p));
 frame.style.transform=`translate(720px,450px) perspective(1900px) rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg) scale(${z}) translate(${-x}px,${-y}px)`;
 lens.style.setProperty('--axis',(180+rz-ry*.25)+'deg');lens.style.setProperty('--focus',focus+'%');lens.style.setProperty('--optics',shot.optics??1);
}
function activity(){
 if(!loaded)return;
 const shot=C.shots[index],play=visible&&!document.hidden&&!manual&&!reduced.matches;
 doc.documentElement.classList.toggle('film-paused',!play);win.__filmPlaying=play;
 win.__filmAllowedVideo=shot.video?C.events.get(shot.video).d.querySelector('video'):null;
 for(const v of all(doc,'video,audio')){v.muted=true;if(play&&v===win.__filmAllowedVideo)v.play().catch(()=>{});else v.pause()}
}
function seek(next,progress=0,hold=true){
 if(!C.shots[next])return;
 if(!loaded){index=next;manual=hold;return}
 index=next;elapsed=clamp(progress)*C.shots[index].duration;manual=hold;
 for(const shot of [C.shots[index],C.shots[index+1]].filter(Boolean)){
  const event=C.events.get(shot.event||shot.video),img=event?.d.querySelector('img'),video=event?.d.querySelector('video');
  if(img)img.loading='eager';
  if(video&&video.preload==='none'){video.preload='auto';video.load()}
 }
 filmTime=C.shots.slice(0,index).reduce((n,s)=>n+s.duration,0);
 if(C.shots[index].game)resetGame();
 compose(progress,true);last=performance.now();activity();
 parent.postMessage({shots:{index,count:C.shots.length,name:C.shots[index].name}},location.origin);
}
function tick(now){
 const delta=Math.min(100,Math.max(0,now-last));last=now;
 if(!manual){elapsed+=delta/1000;
  if(elapsed>=C.shots[index].duration){const next=(index+1)%C.shots.length;if(!next)loops++;seek(next,0,false)}
  else if(!reduced.matches){if(C.shots[index].game)win.__filmStep(delta);compose(elapsed/C.shots[index].duration)}
 }
 raf=requestAnimationFrame(tick);
}
function sync(){cancelAnimationFrame(raf);last=performance.now();if(!loaded)return;activity();if(visible&&!document.hidden)raf=requestAnimationFrame(tick)}
function fit(){screen.style.setProperty('--fit',Math.min(innerWidth/1440,innerHeight/900))}fit();addEventListener('resize',fit);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(screen);
document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',()=>{if(loaded)seek(index,elapsed/C.shots[index].duration,manual);sync()});
addEventListener('message',e=>{if(e.source===parent&&e.origin===location.origin&&Number.isInteger(e.data?.shots))seek(e.data.shots,0,false)});
window.demo={seek,resume(){manual=false;sync()},pause(){manual=true;activity()},
 state(){return{loaded,index,name:C.shots[index].name,elapsed,loops,manual,visible,reduced:reduced.matches,duration:C.shots.reduce((n,s)=>n+s.duration,0),source:C.source}},
 shots:C.shots.map(({name,duration})=>({name,duration}))};
const params=new URLSearchParams(location.search);if(params.has('shot')){index=+params.get('shot')||0;manual=true}
load().catch(error=>{console.error(error);screen.dataset.error=error.message});
})();
