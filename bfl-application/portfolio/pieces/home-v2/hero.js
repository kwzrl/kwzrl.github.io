(() => {
 'use strict';
 const base=new URL('.',document.currentScript.src),root=document.documentElement;
 const stage=document.querySelector('.home-stage'),anchor=document.querySelector('.signature-anchor'),name=document.querySelector('.home-name span'),copy=stage.querySelector('.stage-copy'),video=stage.querySelector('video'),poster=stage.querySelector('.stage-poster');
 const boot=window.__homeIntro||{loader:false,started:performance.now()},reduced=matchMedia('(prefers-reduced-motion: reduce)'),coarse=matchMedia('(pointer:coarse)'),review=new URLSearchParams(location.search).has('capture');
 const U=[[0,0],[.006,.004],[.012,.014],[.019,.032],[.027,.058],[.041,.114],[.085,.313],[.11,.417],[.124,.47],[.138,.519],[.152,.563],[.167,.607],[.183,.649],[.199,.686],[.216,.722],[.234,.755],[.252,.785],[.271,.812],[.291,.837],[.312,.86],[.334,.88],[.358,.899],[.383,.915],[.409,.93],[.437,.942],[.468,.954],[.501,.964],[.536,.972],[.614,.984],[.709,.992],[.83,.997],[1,1]];
 const T=[[0,0],[.01,.013],[.022,.051],[.098,.404],[.126,.51],[.155,.602],[.187,.683],[.222,.754],[.26,.813],[.302,.861],[.348,.9],[.4,.931],[.527,.972],[.702,.992],[1,1]];
 const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
 function table(points,t){t=clamp(t);for(let i=1;i<points.length;i++)if(t<=points[i][0])return mix(points[i-1][1],points[i][1],(t-points[i-1][0])/(points[i][0]-points[i-1][0]));return 1}
 const stageCanvas=stage.querySelector('.stage-signature'),stageCtx=stageCanvas.getContext('2d',{alpha:true});
 const smallCanvas=document.createElement('canvas');smallCanvas.className='small-signature';smallCanvas.setAttribute('aria-hidden','true');anchor.append(smallCanvas);
 const smallCtx=smallCanvas.getContext('2d',{alpha:true}),lockedElements=[document.querySelector('.home-page'),document.querySelector('.tabs'),document.querySelector('.prefs')];
 const loader={enabled:!!boot.loader,fadeStart:2400,fadeDuration:600,skipAt:null,reason:null};
 let clock=review?0:Math.max(0,performance.now()-boot.started),held=review,previous=0,raf=0,dirty=true,ready=false,fallback=false,firstReady=0;
 let W=0,H=0,dpr=1,smallDpr=1,paths=[],bounds,total=0,crop,target,copyRect,ink='#ededed',smallStart=loader.enabled?3160:160,smallDuration=1614,smallProgress=[];
 let phase='',locked=null,loaderVisible=false,mediaActive=false,motionEnded=reduced.matches,lastReduced=reduced.matches;
 let worker=null,workerReady=false,starting=false,videoStarted=false,videoCallback=0,bitmapBusy=false,frames=0,maxPaintMs=0,paintTimes=[],lastGeometry=null,stageAlpha=0;
 const pointer={x:0,y:0,tx:0,ty:0},solidOnly=()=>W<=1100||W/H<1.45||H<=520;
 const loaderEnd=()=>loader.fadeStart+loader.fadeDuration;
 function sourceTime(){const t=Math.min(clock,loader.skipAt??Infinity);return t<=600?t*1100/600:t<=2100?1100+(t-600)*6800/1500:7900+t-2100}
 function hydrate(data){
  if(data.encoding!=='float32-le-base64-xy')throw Error('Unknown signature encoding');bounds=data.bounds;total=data.total;
  paths=data.paths.map(r=>{const bytes=Uint8Array.from(atob(r.points),c=>c.charCodeAt(0)),v=new DataView(bytes.buffer),[x,y]=r.translate,points=[];for(let i=0;i<bytes.length;i+=8)points.push([v.getFloat32(i,true)+x,v.getFloat32(i+4,true)+y]);return {...r,points,stageBegin:r.begin*1100/1614,stageDuration:r.duration*1100/1614,curve:r.times.map((t,i)=>[t,r.progress[i]])}});
  smallDuration=Math.max(...paths.map(p=>p.begin+p.duration));
 }
 function transform(scale,rotation,pinX,pinY){const cos=Math.cos(rotation),sin=Math.sin(rotation);return {scale,rotation,cos,sin,pinX,pinY,x:pinX-(163*cos-868*sin)*scale,y:pinY-(163*sin+868*cos)*scale}}
 const project=(p,g)=>[(p[0]*g.cos-p[1]*g.sin)*g.scale+g.x,(p[0]*g.sin+p[1]*g.cos)*g.scale+g.y];
 function stageGeometry(t){
  const k=table(U,(t-500)/1600),bw=bounds.maxX-bounds.minX,bh=bounds.maxY-bounds.minY,small=Math.min(H*.5/bh,W*.7/bw),cx=(bounds.minX+bounds.maxX)/2,cy=(bounds.minY+bounds.maxY)/2;
  return transform(mix(small,crop.scale,k),crop.rotation*k,mix(W/2+(163-cx)*small,crop.pinX,k),mix(H/2+(868-cy)*small,crop.pinY,k));
 }
 function pointAt(path,p){const n=path.points.length-1,i=Math.min(n-1,Math.floor(p*n)),f=p*n-i;return [mix(path.points[i][0],path.points[i+1][0],f),mix(path.points[i][1],path.points[i+1][1],f)]}
 function makeDashTimeline(){
  const g=transform(crop.scale,crop.rotation,crop.pinX,crop.pinY),segments=[],inside=p=>p[0]>=0&&p[0]<=W&&p[1]>=0&&p[1]<=H;let visible=0,offscreen=0,lifts=0;
  for(let j=0;j<paths.length;j++){
   const path=paths[j],split=clamp((total*.4-path.start)/path.length),n=path.points.length-1;path.split=split;path.dash=[];path.solidTime=table(path.progress.map((p,i)=>[p,path.times[i]]),split);
   if(split===1)continue;
   const gap=j?Math.max(0,path.stageBegin-paths[j-1].stageBegin-paths[j-1].stageDuration):0;lifts+=gap;segments.push({path,from:split,to:split,gap});
   let from=split;for(let i=Math.floor(split*n)+1;i<=n;i++){const to=i/n,a=project(pointAt(path,from),g),b=project(path.points[i],g),length=(to-from)*path.length,shown=inside(a)||inside(b)||inside([(a[0]+b[0])/2,(a[1]+b[1])/2]);if(shown)visible+=length;else offscreen+=length;segments.push({path,from,to,length,shown});from=to}
  }
  const inverse=T.map(([x,y])=>[y,x]);let time=1100,seen=0;
  for(const {path,from,to,gap,length,shown} of segments){if(gap!==undefined){time+=gap;path.dash.push([from,time]);continue}if(shown&&visible){const next=seen+length;time+=(table(inverse,next/visible)-table(inverse,seen/visible))*4400;seen=next}else if(offscreen)time+=length/offscreen*Math.max(0,2400-lifts);path.dash.push([to,time])}
 }
 function dashProgress(path,t){const list=path.dash;if(!list.length||t<list[0][1])return path.split;let lo=0,hi=list.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(list[m][1]<=t)lo=m;else hi=m-1}return lo===list.length-1?list[lo][0]:mix(list[lo][0],list[lo+1][0],clamp((t-list[lo][1])/(list[lo+1][1]-list[lo][1])))}
 function stroke(ctx,path,from,to,g,gap,t){
  if(to<=from)return;const n=path.points.length-1;ctx.beginPath();ctx.moveTo(...project(pointAt(path,from),g));for(let i=Math.floor(from*n)+1;i<=Math.floor(to*n);i++)ctx.lineTo(...project(path.points[i],g));if(to*n%1)ctx.lineTo(...project(pointAt(path,to),g));ctx.setLineDash(gap?[5,gap]:[]);ctx.lineDashOffset=gap?-t*.012:0;ctx.stroke();
 }
 function mask(r){stageCtx.beginPath();stageCtx.rect(0,0,W,H);stageCtx.rect(r.x-8,r.y-8,r.width+16,r.height+16);stageCtx.clip('evenodd')}
 function setLocked(value){
  if(locked===value)return;locked=value;root.classList.toggle('home-loading',value);
  for(const element of lockedElements)if(element)element.inert=value;
  stage.inert=!value;stage.setAttribute('aria-hidden',String(!value));
 }
 function phaseAt(){
  if(motionEnded||reduced.matches||fallback)return 'settled';
  if(loader.enabled&&clock<loaderEnd())return clock<loader.fadeStart?'loading':'handover';
  if(!ready||clock<smallStart)return 'page';
  return clock<smallStart+smallDuration?'signing':'settled';
 }
 function paintStage(copyAlpha){
  stageCtx.setTransform(dpr,0,0,dpr,0,0);stageCtx.clearRect(0,0,W,H);if(!ready||!loaderVisible)return;
  const t=sourceTime(),g=stageGeometry(t);lastGeometry=g;stageCtx.save();if(copyAlpha>.03)mask(copyRect);
  stageCtx.strokeStyle='#ededed';stageCtx.lineWidth=1;stageCtx.lineCap=stageCtx.lineJoin='round';
  for(const path of paths){
   if(solidOnly()){stroke(stageCtx,path,0,table(path.curve,(t-path.stageBegin)/path.stageDuration),g,0,clock);continue}
   const solid=Math.min(path.split,table(path.curve,clamp(t/1100)*path.solidTime));stroke(stageCtx,path,0,solid,g,0,clock);stroke(stageCtx,path,path.split,dashProgress(path,t),g,7,clock);
  }
  stageCtx.restore();const grid=table(U,(t-400)/1100);stage.style.setProperty('--grid-x',`${mix(W/2,copyRect.x-24,grid)}px`);stage.style.setProperty('--grid-y',`${mix(H/2,copyRect.y-24,grid)}px`);
 }
 function paintSmall(){
  if(!ready||!target)return;smallCtx.setTransform(smallDpr,0,0,smallDpr,0,0);smallCtx.clearRect(0,0,anchor.clientWidth,anchor.clientHeight);
  const time=motionEnded||reduced.matches?smallDuration:loaderVisible?-1:clock-smallStart;
  smallCtx.strokeStyle=ink;smallCtx.lineWidth=1;smallCtx.lineCap=smallCtx.lineJoin='round';
  smallProgress=paths.map(path=>{const p=table(path.curve,(time-path.begin)/path.duration);stroke(smallCtx,path,0,p,target,0,0);return p});
 }
 function render(){
  if(lastReduced!==reduced.matches){updateMotion();return}
  const start=performance.now();phase=phaseAt();loaderVisible=phase==='loading'||phase==='handover';
  const fade=table(T,clamp((clock-loader.fadeStart)/loader.fadeDuration)**2);stageAlpha=loaderVisible?1-fade:0;
  const copyAlpha=loader.skipAt===null?1-table(U,(clock-2200)/200):1-table(U,(clock-loader.skipAt)/120);
  root.dataset.homePhase=phase;root.classList.toggle('home-sequence',!motionEnded&&!reduced.matches&&!fallback&&phase!=='settled');setLocked(loaderVisible);
  stage.style.setProperty('--loader-alpha',String(stageAlpha));stage.style.setProperty('--loader-copy',String(copyAlpha));stage.style.setProperty('--loader-progress',String(clamp(clock/2400)));
  if(loaderVisible)paintStage(copyAlpha);paintSmall();
  if(workerReady&&loaderVisible&&!document.hidden){const zoom=mix(1,1.125,table(T,Math.min(9000,sourceTime())/9000));worker.postMessage({type:'draw',zoom,x:pointer.x,y:pointer.y})}
  if(loaderVisible&&!mediaActive){mediaActive=true;startMedia()}else if(!loaderVisible&&mediaActive){mediaActive=false;stopMedia(!review)}
  frames++;const duration=performance.now()-start;maxPaintMs=Math.max(maxPaintMs,duration);if(review&&paintTimes.length<3000)paintTimes.push(duration);dirty=false;
 }
 function fit(){
  if(lastReduced!==reduced.matches){updateMotion();return}const priorW=W,priorH=H;W=root.clientWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,1.5);smallDpr=Math.min(devicePixelRatio||1,3);
  stageCanvas.width=Math.round(W*dpr);stageCanvas.height=Math.round(H*dpr);stageCanvas.style.width=W+'px';stageCanvas.style.height=H+'px';copyRect=copy.getBoundingClientRect().toJSON();
  if(ready){
   const r=anchor.getBoundingClientRect(),bw=bounds.maxX-bounds.minX,scale=Math.min(r.width,name.getBoundingClientRect().width*.96)/bw;
   target=transform(scale,0,(163-bounds.minX)*scale,r.height+(868-bounds.maxY)*scale);smallCanvas.width=Math.round(r.width*smallDpr);smallCanvas.height=Math.round(r.height*smallDpr);smallCanvas.style.width=r.width+'px';smallCanvas.style.height=r.height+'px';
   crop=H<=520&&W>700?{scale:W/342,pinX:W*.15,pinY:H*1.3,rotation:0}:solidOnly()?{scale:Math.min(W,H)/145,pinX:W*(W>700&&W<H?-.43:-.19),pinY:H*.9,rotation:0}:{scale:Math.min(W,H)/237,pinX:W*.153,pinY:H*.889,rotation:Math.PI/15};
   if(priorW!==W||priorH!==H||!paths[0].dash)makeDashTimeline();
  }
  ink=getComputedStyle(root).getPropertyValue('--ink-bright').trim();if(workerReady)worker.postMessage({type:'resize',w:Math.round(W*dpr),h:Math.round(H*dpr)});dirty=true;render();schedule();
 }
 function pauseMedia(){video.pause();if(videoCallback&&video.cancelVideoFrameCallback)video.cancelVideoFrameCallback(videoCallback);videoCallback=0}
 function stopMedia(dispose=false){
  pauseMedia();if(dispose){worker?.terminate();worker=null;workerReady=false;video.removeAttribute('src');video.load();videoStarted=false;stage.removeAttribute('data-optics');stage.removeAttribute('data-video')}
 }
 async function sendVideoFrame(){
  if(!workerReady||bitmapBusy||video.readyState<2||document.hidden||!loaderVisible)return;
  bitmapBusy=true;try{const image=await createImageBitmap(video,{imageOrientation:'flipY'});if(workerReady&&loaderVisible)worker.postMessage({type:'frame',image,time:performance.now()},[image]);else image.close()}catch{}finally{bitmapBusy=false}
 }
 function watchVideo(){
  if(videoCallback||held||!video.requestVideoFrameCallback||!loaderVisible)return;
  videoCallback=video.requestVideoFrameCallback(()=>{videoCallback=0;sendVideoFrame();if(!video.paused&&loaderVisible&&!held)watchVideo()});
 }
 function startVideo(){
  if(reduced.matches||document.hidden||!loaderVisible)return;if(!videoStarted){videoStarted=true;video.src=new URL('media/journey-background.mp4',base).href;video.load()}
  if(!held)video.play().then(watchVideo).catch(()=>{});else video.pause();
 }
 async function startMedia(){
  if(starting||reduced.matches||document.hidden||!loaderVisible)return;if(worker){startVideo();return}starting=true;
  // Poster and loading text paint first; shader compilation stays in the worker.
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  if(reduced.matches||document.hidden||!loaderVisible){starting=false;return}startVideo();
  if('transferControlToOffscreen' in HTMLCanvasElement.prototype&&'Worker' in window){
   try{
    await poster.decode();const image=await createImageBitmap(poster,{imageOrientation:'flipY'});if(!loaderVisible){image.close();starting=false;return}
    const surface=stage.querySelector('.stage-lens').transferControlToOffscreen();worker=new Worker(new URL('lens-worker.js?v=home6',base),{type:'module'});
    worker.onmessage=({data:d})=>{if(d.type==='ready'){if(!loaderVisible&&!review){stopMedia(true);return}workerReady=true;stage.dataset.optics='';sendVideoFrame();watchVideo();dirty=true;schedule()}else if(d.type==='fallback'){workerReady=false;stage.removeAttribute('data-optics');worker?.terminate();worker=null}};
    worker.onerror=event=>{event.preventDefault();workerReady=false;stage.removeAttribute('data-optics');worker?.terminate();worker=null};
    worker.postMessage({type:'init',canvas:surface,image,w:Math.round(W*dpr),h:Math.round(H*dpr)},[surface,image]);
   }catch{worker?.terminate();worker=null}
  }
  starting=false;
 }
 function skip(reason){
  if(!loaderVisible||loader.skipAt!==null||clock>=loader.fadeStart)return;
  loader.skipAt=clock;loader.reason=reason;loader.fadeStart=clock;loader.fadeDuration=420;smallStart=loaderEnd()+160;dirty=true;render();schedule();
 }
 function skipInput(event){
  if(!loaderVisible)return;if(event.cancelable&&!(event.type==='keydown'&&(event.metaKey||event.ctrlKey)))event.preventDefault();event.stopImmediatePropagation();skip(event.type);
 }
 // These handlers only own input while the loader covers the inert page.
 for(const type of ['pointerdown','click','keydown','wheel','touchmove'])addEventListener(type,skipInput,{capture:true,passive:false});
 addEventListener('scroll',()=>{if(loaderVisible&&scrollY){scrollTo({top:0,behavior:'instant'});skip('scroll')}},{passive:true});
 function schedule(){if(!raf&&!document.hidden&&(dirty||phaseAt()!=='settled'))raf=requestAnimationFrame(tick)}
 function tick(now){
  raf=0;if(document.hidden)return;if(!held&&previous)clock+=Math.min(100,now-previous);previous=now;
  const k=1-Math.exp(-16.7/400);pointer.x=mix(pointer.x,pointer.tx,k);pointer.y=mix(pointer.y,pointer.ty,k);render();if(!held&&phase!=='settled')schedule();else previous=0;
 }
 function updateMotion(){
  lastReduced=reduced.matches;if(reduced.matches){motionEnded=true;loader.enabled=false;stopMedia(true);mediaActive=false}dirty=true;fit();
 }
 reduced.addEventListener('change',updateMotion);addEventListener('resize',fit,{passive:true});
 addEventListener('pointermove',e=>{if(!loaderVisible||coarse.matches||reduced.matches)return;pointer.tx=(e.clientX/W-.5)*.015;pointer.ty=(.5-e.clientY/H)*.008},{passive:true});
 addEventListener('pointerleave',()=>{pointer.tx=pointer.ty=0});
 new MutationObserver(()=>{ink=getComputedStyle(root).getPropertyValue('--ink-bright').trim();dirty=true;schedule()}).observe(root,{attributes:true,attributeFilter:['data-theme']});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;previous=0;pauseMedia()}else{if(loaderVisible)startVideo();dirty=true;schedule()}});
 addEventListener('pagehide',()=>{if(raf)cancelAnimationFrame(raf);raf=0;stopMedia(true)});
 addEventListener('pageshow',e=>{if(e.persisted){loader.enabled=false;smallStart=clock+160;dirty=true;fit()}});
 video.addEventListener('loadeddata',()=>{stage.dataset.video='';sendVideoFrame()});video.addEventListener('playing',watchVideo);
 function fail(){
  clearTimeout(boot.timer);fallback=true;loader.enabled=false;setLocked(false);root.classList.remove('home-sequence');root.removeAttribute('data-home-canvas');smallCanvas.remove();stopMedia(true);if(raf)cancelAnimationFrame(raf);raf=0;root.dataset.homePhase='settled';
 }
 boot.fail=fail;
 async function init(){
  try{
   if(!stageCtx||!smallCtx)throw Error('Canvas unavailable');fit();
   const response=await fetch(new URL('signature-samples.json',base),{signal:AbortSignal.timeout(3500)});if(!response.ok)throw Error('Signature unavailable');hydrate(await response.json());
   if(fallback)return;ready=true;firstReady=performance.now();clearTimeout(boot.timer);root.dataset.homeCanvas='';
   if(clock>smallStart&&!loaderVisible&&!held)smallStart=clock+160;fit();new ResizeObserver(fit).observe(name);
   document.fonts.ready.then(()=>{if(!held&&clock>smallStart&&document.fonts.status==='loaded'&&phase==='page')smallStart=clock+80;fit()});
   schedule();
  }catch{fail()}
 }
 if(review)window.homeIntro=Object.freeze({
  seek(ms){held=true;pauseMedia();clock=Math.max(0,Number(ms)||0);dirty=true;render();return this.state()},
  play(){held=false;previous=0;if(loaderVisible)startVideo();dirty=true;schedule()},
  pause(){held=true;pauseMedia()},
  skip(){skip('review');return this.state()},
  state(){return {clock,phase,loader:loader.enabled,loaderVisible,loaderEnd:loaderEnd(),fadeStart:loader.fadeStart,fadeDuration:loader.fadeDuration,skipAt:loader.skipAt,skipReason:loader.reason,smallStart,smallDuration,smallProgress,sourceTime:sourceTime(),stageAlpha,geometry:lastGeometry,target,viewport:[W,H],dpr,smallDpr,solidOnly:solidOnly(),ready,firstReady,locked,frames,maxPaintMs,paintMs:paintTimes.slice(-400),raf:!!raf,held,worker:workerReady,video:{src:video.getAttribute('src'),ready:video.readyState,time:video.currentTime,paused:video.paused},fallback}}
 });
 init();
})();
