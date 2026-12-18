const source='../../../../polyfere-website/dist/index.html';
const stage=document.querySelector('#screen'),rig=document.querySelector('#rig'),frame=document.querySelector('#page'),optics=document.querySelector('.optics');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mix=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.max(0,Math.min(1,x));
const ease=(x,a=0,b=1)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
// Follow the production homepage's order. Each key is [x,y,scale,pitch,yaw,roll].
const shots=[
 {name:'The new header',duration:1.8,target:'.hd__logo',from:[90,22,4.0,41,-10,-6],to:[120,25,3.2,29,-5,-3],top:true},
 {name:'Just let your agent do the marketing',duration:3.3,target:'.hc__h1',from:[-80,6,1.3,36,9,5],to:[12,12,1.13,25,4,2],top:true},
 {name:'The agent crew',duration:2.4,target:'.spw__svg',from:[-385,211,4.1,38,-10,-6],to:[-365,211,3.65,28,-5,-3]},
 {name:'The arm at work',duration:3.1,target:'.spw__svg',from:[-8,20,1.27,34,10,5],to:[8,20,1.12,24,4,2]},
 {name:'Watch the launch',duration:2.0,target:'.lv__frame',from:[-180,150,2.1,32,-9,-5],to:[-130,135,1.75,22,-4,-2],poster:true},
 {name:'The real launch video',duration:4.8,target:'.lv__frame',from:[0,0,1.24,15,6,3],to:[0,0,1.32,10,3,1],video:[3.0,7.8],blur:.5},
 {name:'64 tools, one suit',duration:2.8,target:'.lv__frame',from:[-115,0,1.9,24,-8,-4],to:[-90,0,1.72,16,-3,-2],video:[7.8,10.6],blur:1},
 {name:'Take over your market',duration:2.6,target:'.bn__punch',from:[-65,4,1.37,36,9,5],to:[15,5,1.19,25,4,2]},
 {name:'A globe of customers',duration:3.3,target:'.gl',from:[-30,15,1.18,30,-9,-4],to:[12,20,1.03,20,-4,-2]},
 {name:'Your product, worldwide',duration:2.2,target:'.gl',from:[-170,-100,2.35,37,9,5],to:[-130,-75,2.03,27,4,2]},
 {name:'It all snaps together',duration:5.0,target:'.stk-stage',from:[15,0,1.12,26,-7,-4],to:[15,0,1.05,18,-3,-2],stack:[.03,.99]},
 {name:'One connection',duration:2.5,target:'.stk-art',from:[-25,-100,2.1,35,10,5],to:[-5,-90,1.85,25,4,2],stack:[.99,.99]},
 {name:'One line in your terminal',duration:2.8,target:'.hs__term',from:[-22,-3,3.1,36,-9,-5],to:[15,0,2.65,26,-4,-2],action:'terminal'},
 {name:'Make your plan',duration:3.3,target:'.hs__ask',from:[-14,-8,2.75,38,10,5],to:[10,8,2.4,27,4,2],action:'plan'},
 {name:'Your apps, connected',duration:2.2,target:'.hs__board',from:[-5,-10,3.5,36,-9,-5],to:[5,8,3.0,25,-4,-2]},
 {name:'Your agent does the work',duration:2.5,target:'.hs__log',from:[-25,0,3.1,36,9,5],to:[15,4,2.7,26,4,2],action:'log'},
 {name:'Your agent starts first',duration:2.4,target:'.wl__h',from:[-15,0,2.2,35,-9,-5],to:[10,8,1.95,25,-4,-2]},
 {name:'Get on the list',duration:2.8,target:'.wl .wl-form',from:[-12,-2,2.75,36,9,5],to:[8,4,3.0,26,4,2],action:'join'},
 {name:'Polyfere',duration:3.5,end:true}
];
let doc,video,loaded=false,visible=false,index=0,elapsed=0,previous=0,raf=0,held=false;
let videoRequested=false,videoReady,videoObjectURL;
function prepareVideo(){
 if(videoRequested)return videoReady;
 videoRequested=true;video.preload='auto';
 videoReady=(async()=>{
  const src=new URL('media/launch-720.mp4',location.href).href;
  // Production can decode progressively. Preview servers without byte ranges
  // need a seekable Blob, now only the 7.6 seconds used by these two shots.
  const head=await fetch(src,{method:'HEAD'});
  let url=src;
  if(head.headers.get('Accept-Ranges')!=='bytes'){
   const response=await fetch(src);if(!response.ok)throw Error('Missing Polyfere launch video');
   url=videoObjectURL=URL.createObjectURL(await response.blob());
  }
  await new Promise((resolve,reject)=>{
   video.addEventListener('loadeddata',resolve,{once:true});
   video.addEventListener('error',()=>reject(Error('Polyfere launch video could not load')),{once:true});
   video.src=url;video.load();
  });
 })().catch(error=>{videoRequested=false;throw error});
 return videoReady;
}
addEventListener('pagehide',()=>{if(videoObjectURL)URL.revokeObjectURL(videoObjectURL)},{once:true});
const warmSteps=async count=>{for(let n=0;n<count;n++){sourceStep(16.667);if(n%12===11)await new Promise(r=>setTimeout(r,0))}};
const fit=()=>stage.style.setProperty('--fit',Math.min(innerWidth/1440,innerHeight/900));fit();addEventListener('resize',fit);
const running=()=>loaded&&visible&&!document.hidden&&!held;
const sourceStep=(dt=0)=>{doc.defaultView.__sourceClock.step(dt);for(const a of doc.getAnimations()){a.pause();a.currentTime=doc.defaultView.__sourceClock.time}};
async function load(){
 const url=new URL(source,location.href);let html=await(await fetch(url)).text();
 const clock=new URL('source-clock.js',location.href).href;
 const csp=`<meta http-equiv="Content-Security-Policy" content="default-src 'self' data: blob:;script-src 'self' 'unsafe-inline';style-src 'self' 'unsafe-inline';font-src 'self' data:;connect-src 'self';frame-src 'self';form-action 'none'">`;
 html=html.replace(/<head>/i,'<head>'+csp+`<base href="${url.href}"><style>html{scroll-behavior:auto!important;scrollbar-width:none}body{overflow:hidden!important}*{transition:none!important}</style><script src="${clock}"><\/script>`);
 await new Promise(resolve=>{frame.onload=resolve;frame.srcdoc=html});doc=frame.contentDocument;
 for(let n=0;n<100&&!doc.querySelector('.hc__h1');n++)await new Promise(r=>setTimeout(r,50));
 await doc.fonts.ready;
 const style=doc.createElement('style');style.textContent=`.hs__typed>span,.hs__ok,.hs__plan li,.hs__log li{animation:none!important;opacity:1;transform:none!important}.hs__caret{animation:none!important}.wl-form input{caret-color:transparent}`;doc.head.append(style);
 document.querySelector('#brand-mark').innerHTML=doc.querySelector('.hd__logo svg').outerHTML;
 video=doc.querySelector('.lv__video');video.muted=true;
 doc.querySelector('.lv__frame').style.background=`#0f0f0f url("${video.poster}") center/cover`;
 // The first shots need no movie. Keep the original poster and start one
 // fast-start progressive rendition shortly before its first moving shot.
 video.pause();video.removeAttribute('src');video.preload='none';video.load();
 doc.querySelectorAll('audio').forEach(v=>{v.pause();v.muted=true});
 // Warm the actual arm and load the globe's local geography before the film starts.
 frame.contentWindow.scrollTo(0,2200);sourceStep();
 await new Promise(r=>setTimeout(r,200));
 await warmSteps(180);
 frame.contentWindow.scrollTo(0,650);sourceStep();
 await warmSteps(210);
 loaded=true;cut(index);sync();window.__film.ready=true;
}
function act(s,t){
 if(s.action==='terminal'){
  const spans=[...doc.querySelectorAll('.hs__term .hs__typed>span')];spans.forEach((v,i)=>v.style.opacity=i<spans.length*ease(t,.04,.68)?1:0);
  doc.querySelector('.hs__ok').style.opacity=ease(t,.75,.9);
 }
 if(s.action==='plan'){
  const spans=[...doc.querySelectorAll('.hs__ask .hs__typed>span')];spans.forEach((v,i)=>v.style.opacity=i<spans.length*ease(t,.02,.56)?1:0);
  doc.querySelectorAll('.hs__plan li').forEach((v,i)=>v.style.opacity=ease(t,.54+i*.1,.69+i*.1));
 }
 if(s.action==='log')doc.querySelectorAll('.hs__log li').forEach((v,i)=>v.style.opacity=ease(t,.03+i*.23,.2+i*.23));
 if(s.action==='join'){
  const input=doc.querySelector('.wl input[type=email]'),text='hi@you.io';input.value=text.slice(0,Math.round(text.length*ease(t,.04,.8)));
  doc.querySelector('.wl button[type=submit]').style.transform=`scale(${1-.06*Math.sin(Math.PI*ease(t,.84,1))})`;
 }
}
function media(s,t){
 const play=doc.querySelector('.lv__play');
 if(index>=3&&index<=6&&running())prepareVideo().catch(error=>console.warn(error));
 if(s.poster){
  play.style.visibility='visible';video.style.visibility='hidden';video.pause();
 }else if(s.video){
  prepareVideo().catch(error=>console.warn(error));
  play.style.visibility='hidden';video.style.visibility=video.readyState>=2?'visible':'hidden';
  // The rendition contains the exact source window 3.0–10.6 seconds.
  const time=mix(...s.video,reduced.matches?.55:t)-3;
  if(video.readyState>=1&&Math.abs(video.currentTime-time)>.18)video.currentTime=time;
  if(running()&&!reduced.matches){if(video.paused)video.play().catch(()=>{})}else video.pause();
 }else video.pause();
}
function compose(s,t){
 stage.toggleAttribute('data-end',!!s.end);if(s.end){video.pause();return}
 const p=reduced.matches?.57:t;act(s,reduced.matches?1:p);
 const e=.24*p+.76*ease(p),key=s.from.map((v,i)=>mix(v,s.to[i],e));
 const [dx,dy,z,rx,ry,rz]=key;
 const target=doc.querySelector(s.target);if(!target)throw Error('Missing focal target '+s.target);
 let scroll;
 if(s.top)scroll=0;
 else if(s.stack){const story=doc.querySelector('.stk-story'),r=story.getBoundingClientRect();scroll=r.top+frame.contentWindow.scrollY+mix(...s.stack,e)*(r.height-900)}
 else {const r=target.getBoundingClientRect();scroll=Math.max(0,Math.min(doc.documentElement.scrollHeight-900,r.top+frame.contentWindow.scrollY+r.height/2-450))}
 if(Math.abs(frame.contentWindow.scrollY-scroll)>1)frame.contentWindow.scrollTo(0,scroll);
 const b=target.getBoundingClientRect(),x=b.left+b.width/2+dx,y=b.top+b.height/2+dy;
 rig.style.transform=`translate(720px,450px) perspective(1800px) rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg) scale(${z}) translate(${-x}px,${-y}px)`;
 rig.style.setProperty('--grid-y',`${-frame.contentWindow.scrollY-1}px`);
 optics.style.setProperty('--axis',`${180+rz-ry*.4}deg`);optics.style.setProperty('--focus','51%');optics.style.setProperty('--blur',`${s.blur??2}px`);
 media(s,p);
}
function cut(i){index=(i+shots.length)%shots.length;elapsed=0;previous=performance.now();if(index===0){doc.querySelectorAll('input[type=email]').forEach(v=>v.value='');doc.querySelector('.wl button[type=submit]').style.transform=''}compose(shots[index],0);sourceStep();if(reduced.matches)for(let n=0;n<60;n++)sourceStep();parent.postMessage({shots:{index,count:shots.length,name:shots[index].name}},'*')}
function tick(now){const dt=Math.min(.1,(now-previous)/1000);previous=now;elapsed+=dt;if(elapsed>=shots[index].duration)cut(index+1);else if(!reduced.matches)compose(shots[index],elapsed/shots[index].duration);if(!reduced.matches&&!shots[index].end)sourceStep(dt*1000);raf=requestAnimationFrame(tick)}
function sync(){cancelAnimationFrame(raf);if(!loaded)return;previous=performance.now();compose(shots[index],elapsed/shots[index].duration);sourceStep();if(running())raf=requestAnimationFrame(tick);else video.pause()}
document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(stage);
// An ancestor can leave the host viewport without this iframe receiving a signal.
setInterval(()=>{let w=window,ok=true;try{while(w!==w.parent){const el=w.frameElement;if(!el)break;const r=el.getBoundingClientRect(),p=w.parent;if(el.hidden||p.getComputedStyle(el).display==='none'||p.getComputedStyle(el).visibility==='hidden'||r.width===0||r.height===0||r.bottom<=0||r.top>=p.innerHeight||r.right<=0||r.left>=p.innerWidth){ok=false;break}w=p}}catch{}if(ok!==visible){visible=ok;sync()}},300);
addEventListener('message',e=>{if(e.source!==parent)return;if(Number.isInteger(e.data?.shots)&&shots[e.data.shots]&&loaded){cut(e.data.shots);sync()}if(typeof e.data?.pause==='boolean'){held=e.data.pause;sync()}});
window.__film={ready:false,shots:shots.map(({name,duration})=>({name,duration})),async seek(i,t=.5){held=true;cancelAnimationFrame(raf);index=i;elapsed=shots[i].duration*t;compose(shots[i],t);for(let n=0;n<36;n++)sourceStep(reduced.matches?0:16.667);await new Promise(r=>setTimeout(r,150))},play(){held=false;sync()},pause(){held=true;sync()},get state(){return {index,elapsed,running:running(),reduced:reduced.matches}}};
load().catch(error=>{console.error(error);stage.dataset.error=error.message});
