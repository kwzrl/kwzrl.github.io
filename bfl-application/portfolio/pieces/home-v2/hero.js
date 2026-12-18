(() => {
 'use strict';
 const base=new URL('.',document.currentScript.src),root=document.documentElement;
 const stage=document.querySelector('.home-stage'),space=document.querySelector('.home-stage-space'),anchor=document.querySelector('.signature-anchor'),name=document.querySelector('.home-name span'),copy=stage.querySelector('.stage-copy'),cue=stage.querySelector('.stage-cue'),video=stage.querySelector('video'),poster=stage.querySelector('.stage-poster');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),coarse=matchMedia('(pointer:coarse)'),review=new URLSearchParams(location.search).has('capture');
 const U=[[0,0],[.006,.004],[.012,.014],[.019,.032],[.027,.058],[.041,.114],[.085,.313],[.11,.417],[.124,.47],[.138,.519],[.152,.563],[.167,.607],[.183,.649],[.199,.686],[.216,.722],[.234,.755],[.252,.785],[.271,.812],[.291,.837],[.312,.86],[.334,.88],[.358,.899],[.383,.915],[.409,.93],[.437,.942],[.468,.954],[.501,.964],[.536,.972],[.614,.984],[.709,.992],[.83,.997],[1,1]];
 const T=[[0,0],[.01,.013],[.022,.051],[.098,.404],[.126,.51],[.155,.602],[.187,.683],[.222,.754],[.26,.813],[.302,.861],[.348,.9],[.4,.931],[.527,.972],[.702,.992],[1,1]];
 const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
 function table(points,t){t=clamp(t);for(let i=1;i<points.length;i++)if(t<=points[i][0])return mix(points[i-1][1],points[i][1],(t-points[i-1][0])/(points[i][0]-points[i-1][0]));return 1}
 const canvas=document.createElement('canvas');canvas.className='home-signature-canvas';canvas.setAttribute('aria-hidden','true');
 const ctx=canvas.getContext('2d',{alpha:true});
 let paths=[],bounds,total=0,W=0,H=0,dpr=1,distance=1,offset=0,canvasH=0,target,crop,controls=[],textMasks=[],copyRect,ink=[237,237,237];
 let motionReduced=reduced.matches;
 let ready=false,clock=review?9000:0,held=review,raf=0,previous=0,lastPaint=-1e9,progress=0,dirty=true,worker=null,workerReady=false,starting=false,videoStarted=false,videoCallback=0,bitmapBusy=false,wasActive=false;
 let frames=0,maxPaintMs=0,lastStageAlpha=1,lastGeometry=null,lastGap=7,firstReady=0,renderTimes=[];
 const pointer={x:0,y:0,tx:0,ty:0};
 const solidOnly=()=>W<=1100||W/H<1.45||H<=520;
 function hydrate(data){
  if(data.encoding!=='float32-le-base64-xy')throw Error('Unknown signature encoding');bounds=data.bounds;total=data.total;
  paths=data.paths.map(r=>{const bytes=Uint8Array.from(atob(r.points),c=>c.charCodeAt(0)),v=new DataView(bytes.buffer),[x,y]=r.translate,points=[];for(let i=0;i<bytes.length;i+=8)points.push([v.getFloat32(i,true)+x,v.getFloat32(i+4,true)+y]);return {...r,points,begin:r.begin*1100/1614,duration:r.duration*1100/1614}});
 }
 function transform(scale,rotation,pinX,pinY){const cos=Math.cos(rotation),sin=Math.sin(rotation);return {scale,rotation,cos,sin,pinX,pinY,x:pinX-(163*cos-868*sin)*scale,y:pinY-(163*sin+868*cos)*scale}}
 const project=(p,g)=>[(p[0]*g.cos-p[1]*g.sin)*g.scale+g.x,(p[0]*g.sin+p[1]*g.cos)*g.scale+g.y];
 function stageGeometry(t){
  const k=table(U,(t-500)/1600),bw=bounds.maxX-bounds.minX,bh=bounds.maxY-bounds.minY,small=Math.min(H*.5/bh,W*.7/bw),cx=(bounds.minX+bounds.maxX)/2,cy=(bounds.minY+bounds.maxY)/2;
  return transform(mix(small,crop.scale,k),crop.rotation*k,mix(W/2+(163-cx)*small,crop.pinX,k),mix(H/2+(868-cy)*small,crop.pinY,k));
 }
 function geometry(p,t){
  if(reduced.matches||p>=1)return transform(target.scale,0,target.pinX,target.pinY);
  // Early scrolling finishes the draw/expansion continuously instead of jumping
  // from an unfinished pen stroke to the giant crop.
  const complete=table(U,p/.12),intro=stageGeometry(mix(t,Math.max(t,2100),complete)),k=table(U,(p-.08)/.92);
  return transform(mix(intro.scale,target.scale,k),mix(intro.rotation,0,k),mix(intro.pinX,target.pinX,k),mix(intro.pinY+scrollY,target.pinY,k));
 }
 function pointAt(path,p){const n=path.points.length-1,i=Math.min(n-1,Math.floor(p*n)),f=p*n-i;return [mix(path.points[i][0],path.points[i+1][0],f),mix(path.points[i][1],path.points[i+1][1],f)]}
 function makeDashTimeline(){
  const g=transform(crop.scale,crop.rotation,crop.pinX,crop.pinY),segments=[],inside=p=>p[0]>=0&&p[0]<=W&&p[1]>=0&&p[1]<=H;let visible=0,offscreen=0,lifts=0;
  for(let j=0;j<paths.length;j++){
   const path=paths[j],split=clamp((total*.4-path.start)/path.length),n=path.points.length-1;path.split=split;path.dash=[];path.solidTime=table(path.progress.map((p,i)=>[p,path.times[i]]),split);path.solidCurve=path.times.map((x,i)=>[x,path.progress[i]]);
   if(split===1)continue;
   const gap=j?Math.max(0,path.begin-paths[j-1].begin-paths[j-1].duration):0;lifts+=gap;segments.push({path,from:split,to:split,gap});
   let from=split;for(let i=Math.floor(split*n)+1;i<=n;i++){const to=i/n,a=project(pointAt(path,from),g),b=project(path.points[i],g),length=(to-from)*path.length,shown=inside(a)||inside(b)||inside([(a[0]+b[0])/2,(a[1]+b[1])/2]);if(shown)visible+=length;else offscreen+=length;segments.push({path,from,to,length,shown});from=to}
  }
  const inverse=T.map(([x,y])=>[y,x]);let time=1100,seen=0;
  for(const {path,from,to,gap,length,shown} of segments){if(gap!==undefined){time+=gap;path.dash.push([from,time]);continue}if(shown&&visible){const next=seen+length;time+=(table(inverse,next/visible)-table(inverse,seen/visible))*4400;seen=next}else if(offscreen)time+=length/offscreen*Math.max(0,2400-lifts);path.dash.push([to,time])}
 }
 function dashProgress(path,t){const list=path.dash;if(!list.length||t<list[0][1])return path.split;let lo=0,hi=list.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(list[m][1]<=t)lo=m;else hi=m-1}return lo===list.length-1?list[lo][0]:mix(list[lo][0],list[lo+1][0],clamp((t-list[lo][1])/(list[lo+1][1]-list[lo][1])))}
 function stroke(path,from,to,g,gap,t){
  if(to<=from)return;const n=path.points.length-1;ctx.beginPath();ctx.moveTo(...project(pointAt(path,from),g));for(let i=Math.floor(from*n)+1;i<=Math.floor(to*n);i++)ctx.lineTo(...project(path.points[i],g));if(to*n%1)ctx.lineTo(...project(pointAt(path,to),g));ctx.setLineDash(gap>.02?[5,gap]:[]);ctx.lineDashOffset=gap>.02?-t*.012*(gap/7):0;ctx.stroke();
 }
 function parseColor(value){if(value.startsWith('#')){let s=value.slice(1);if(s.length===3)s=s.split('').map(c=>c+c).join('');return [0,2,4].map(i=>parseInt(s.slice(i,i+2),16))}return (value.match(/[\d.]+/g)||[]).slice(0,3).map(Number)}
 function colors(){ink=parseColor(getComputedStyle(root).getPropertyValue('--ink-bright').trim())}
 function mask(r,y){ctx.beginPath();ctx.rect(0,0,W,canvasH);ctx.rect(r.x-8,y-8,r.width+16,r.height+16);ctx.clip('evenodd')}
 function render(){
  if(!ready)return;if(motionReduced!==reduced.matches){updateMotion();return}const start=performance.now(),p=reduced.matches?1:clamp(scrollY/distance),background=1-table(T,(p-.10)/.72),words=1-table(T,p/.30),page=table(T,(p-.18)/.42),cueAlpha=1-table(T,p/.10),g=geometry(p,clock),close=table(T,(p-.08)/.57),gap=solidOnly()?0:7*(1-close);
  progress=p;lastStageAlpha=reduced.matches?0:background;lastGeometry=g;lastGap=gap;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,canvasH);ctx.save();
  for(const r of controls)mask(r,r.fixed?r.y+scrollY:r.y);
  if(words>.05)mask(copyRect,copyRect.y+scrollY);
  if(cueAlpha>.1&&cueRect)mask(cueRect,cueRect.y+scrollY);
  if(page>.05)for(const r of textMasks)mask(r,r.y);
  const inkMix=reduced.matches?1:table(T,(p-.15)/.10);ctx.strokeStyle=`rgb(${ink.map(v=>mix(237,v,inkMix)).join(',')})`;ctx.lineWidth=1;ctx.lineCap=ctx.lineJoin='round';
  const complete=table(T,p/.12);
  for(const path of paths){
   if(p>=1||reduced.matches){stroke(path,0,1,g,0,clock);continue}
   if(solidOnly()){const drawn=clock>=1100?1:table(path.solidCurve,(clock-path.begin)/path.duration);stroke(path,0,mix(drawn,1,complete),g,0,clock);continue}
   const solid=Math.min(path.split,table(path.solidCurve,clamp(clock/1100)*path.solidTime));stroke(path,0,mix(solid,path.split,complete),g,0,clock);stroke(path,path.split,mix(dashProgress(path,clock),1,complete),g,gap,clock);
  }
  ctx.setLineDash([]);ctx.restore();
  root.style.setProperty('--stage-alpha',String(lastStageAlpha));root.style.setProperty('--stage-copy',String(words));root.style.setProperty('--stage-cue',String(cueAlpha));root.style.setProperty('--page-alpha',String(reduced.matches?1:page));root.style.setProperty('--stage-controls',String(lastStageAlpha));
  const grid=table(U,(clock-400)/1100);stage.style.setProperty('--grid-x',`${mix(W/2,copyRect.x-24,grid)}px`);stage.style.setProperty('--grid-y',`${mix(H/2,copyRect.y-24,grid)}px`);stage.style.setProperty('--grid-alpha',String(1-table(T,p/.65)));
  const phase=p>=1?'settled':p>0?'transition':'stage';if(root.dataset.homePhase!==phase){root.dataset.homePhase=phase;stage.inert=p>=1;stage.setAttribute('aria-hidden',String(p>=1))}
  if(workerReady&&background>.002&&!document.hidden){const zoom=clock<=9000?mix(1,1.125,table(T,clock/9000)):clock<=49000?mix(1.125,1.06,table(T,(clock-9000)/40000)):1.06+Math.sin((clock-49000)/24000)*.004;worker.postMessage({type:'draw',zoom,x:pointer.x,y:pointer.y})}
  frames++;const duration=performance.now()-start;maxPaintMs=Math.max(maxPaintMs,duration);if(review&&renderTimes.length<3000)renderTimes.push(duration);
  const active=p<1&&!reduced.matches&&!document.hidden;
  if(active!==wasActive){wasActive=active;if(active)startMedia();else pauseMedia()}
 }
 let cueRect;
 function fit(){
  if(!ready)return;if(motionReduced!==reduced.matches){updateMotion();return}const priorW=W,priorH=H;W=root.clientWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,1.5);distance=Math.round(H*(W<=700?.92:1.10));offset=reduced.matches?0:space.getBoundingClientRect().height;
  const r=anchor.getBoundingClientRect(),bw=bounds.maxX-bounds.minX,bh=bounds.maxY-bounds.minY,scale=Math.min(r.width,name.getBoundingClientRect().width*.96)/bw,left=r.left,top=r.top+scrollY+r.height-bh*scale;
  target={scale,pinX:left+(163-bounds.minX)*scale,pinY:top+(868-bounds.minY)*scale};canvasH=Math.max(H,r.bottom+scrollY+64);canvas.width=Math.round(W*dpr);canvas.height=Math.round(canvasH*dpr);canvas.style.width=W+'px';canvas.style.height=canvasH+'px';
  crop=H<=520&&W>700?{scale:W/342,pinX:W*.15,pinY:H*1.3,rotation:0}:solidOnly()?{scale:Math.min(W,H)/145,pinX:W*(W>700&&W<H?-.43:-.19),pinY:H*.9,rotation:0}:{scale:Math.min(W,H)/237,pinX:W*.153,pinY:H*.889,rotation:Math.PI/15};
  copyRect=copy.getBoundingClientRect().toJSON();cueRect=cue.getBoundingClientRect().toJSON();
  controls=[...document.querySelectorAll('.tabs,.prefs')].map(e=>{const r=e.getBoundingClientRect(),fixed=getComputedStyle(e).position==='fixed';return {x:r.x,y:r.y+(fixed?0:scrollY),width:r.width,height:r.height,fixed}});
  textMasks=[...document.querySelectorAll('.home-heading,.home-intro')].map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y+scrollY,width:r.width,height:r.height}});
  colors();if(priorW!==W||priorH!==H)makeDashTimeline();if(workerReady)worker.postMessage({type:'resize',w:Math.round(W*dpr),h:Math.round(H*dpr)});dirty=true;render();schedule();
 }
 function pauseMedia(){video.pause();if(videoCallback&&video.cancelVideoFrameCallback)video.cancelVideoFrameCallback(videoCallback);videoCallback=0}
 async function sendVideoFrame(){
  if(!workerReady||bitmapBusy||video.readyState<2||document.hidden||progress>=1||reduced.matches)return;
  bitmapBusy=true;try{const image=await createImageBitmap(video,{imageOrientation:'flipY'});if(workerReady&&progress<1&&!reduced.matches)worker.postMessage({type:'frame',image,time:performance.now()},[image]);else image.close()}catch{}finally{bitmapBusy=false}
 }
 function watchVideo(){
  if(videoCallback||!video.requestVideoFrameCallback)return;
  videoCallback=video.requestVideoFrameCallback(()=>{videoCallback=0;sendVideoFrame();if(!video.paused&&progress<1&&!held)watchVideo()});
 }
 function startVideo(){
  if(reduced.matches||document.hidden||progress>=1)return;
  if(!videoStarted){videoStarted=true;video.src=new URL('media/journey-background.mp4',base).href;video.load()}
  if(!held){video.play().then(watchVideo).catch(()=>{})}else video.pause();
 }
 async function startMedia(){
  if(starting||reduced.matches||document.hidden||progress>=1)return;
  if(workerReady){startVideo();return}if(worker){startVideo();return}
  starting=true;
  // First render the poster, text and cue. Shader compilation happens in a worker.
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  if(reduced.matches||document.hidden||progress>=1){starting=false;return}
  startVideo();
  if('transferControlToOffscreen' in HTMLCanvasElement.prototype&&'Worker' in window){
   try{
    await poster.decode();const image=await createImageBitmap(poster,{imageOrientation:'flipY'}),surface=stage.querySelector('.stage-lens').transferControlToOffscreen();
    worker=new Worker(new URL('lens-worker.js?v=home5',base),{type:'module'});
    worker.onmessage=({data:d})=>{if(d.type==='ready'){workerReady=true;stage.dataset.optics='';sendVideoFrame();watchVideo();dirty=true;schedule()}else if(d.type==='fallback'){workerReady=false;stage.removeAttribute('data-optics');worker?.terminate();worker=null}};
    worker.onerror=event=>{event.preventDefault();workerReady=false;stage.removeAttribute('data-optics');worker?.terminate();worker=null};
    worker.postMessage({type:'init',canvas:surface,image,w:Math.round(W*dpr),h:Math.round(H*dpr)},[surface,image]);
   }catch{worker?.terminate();worker=null}
  }
  starting=false;
 }
 function schedule(){if(!raf&&ready&&!document.hidden)raf=requestAnimationFrame(tick)}
 function tick(now){
  raf=0;if(!ready||document.hidden)return;
  if(reduced.matches){dirty=false;render();previous=0;return}
  const p=clamp(scrollY/distance),changed=dirty||p!==progress;
  if(previous&&!held&&p<1)clock+=Math.min(100,now-previous);previous=now;
  if(changed||clock<7900||now-lastPaint>1000/30-1){const k=1-Math.exp(-Math.min(100,now-lastPaint)/400);pointer.x=mix(pointer.x,pointer.tx,k);pointer.y=mix(pointer.y,pointer.ty,k);render();lastPaint=now;dirty=false}
  if(p<1&&!held)schedule();else previous=0;
 }
 addEventListener('scroll',()=>{if(!ready)return;const p=reduced.matches?1:clamp(scrollY/distance);if(p===1&&progress===1)return;dirty=true;schedule()},{passive:true});
 addEventListener('resize',fit,{passive:true});
 addEventListener('pointermove',e=>{if(coarse.matches||reduced.matches)return;pointer.tx=(e.clientX/W-.5)*.015;pointer.ty=(.5-e.clientY/H)*.008},{passive:true});
 addEventListener('pointerleave',()=>{pointer.tx=pointer.ty=0});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;previous=0;pauseMedia()}else{wasActive=false;dirty=true;render();schedule()}});
 addEventListener('pagehide',()=>{if(raf)cancelAnimationFrame(raf);raf=0;pauseMedia()});addEventListener('pageshow',()=>{if(ready)fit()});
 cue.addEventListener('click',e=>{e.preventDefault();scrollTo({top:distance,behavior:reduced.matches?'instant':'smooth'})});
 function updateMotion(){
  if(motionReduced===reduced.matches)return;motionReduced=reduced.matches;
  const y=scrollY,oldOffset=offset;
  if(reduced.matches){root.classList.remove('home-stage-on');pauseMedia();video.removeAttribute('src');video.load();videoStarted=false;scrollTo({top:Math.max(0,y-oldOffset),behavior:'instant'})}
  else{root.classList.add('home-stage-on');scrollTo({top:y+innerHeight-24,behavior:'instant'})}
  wasActive=false;fit();
 }
 reduced.addEventListener('change',updateMotion);
 new MutationObserver(()=>{colors();dirty=true;schedule()}).observe(root,{attributes:true,attributeFilter:['data-theme']});
 video.addEventListener('loadeddata',()=>{stage.dataset.video='';sendVideoFrame()});video.addEventListener('playing',watchVideo);
 async function init(){
  try{
   if(!ctx)throw Error('Canvas unavailable');const response=await fetch(new URL('signature-samples.json',base));if(!response.ok)throw Error('Signature unavailable');hydrate(await response.json());
   document.body.prepend(canvas);root.dataset.homeCanvas='';ready=true;firstReady=performance.now();fit();new ResizeObserver(fit).observe(name);document.fonts.ready.then(fit);
   if(review)window.homeStage=Object.freeze({
    seek(ms){held=true;pauseMedia();clock=Math.max(0,Number(ms)||0);dirty=true;render();return this.state()},
    play(){held=false;previous=0;if(progress<1&&!reduced.matches)startVideo();schedule()},
    async scroll(p){scrollTo({top:clamp(p)*distance,behavior:'instant'});await new Promise(r=>requestAnimationFrame(r));dirty=true;render();return this.state()},
    state(){return {clock,progress,distance,offset,viewport:[W,H],dpr,frames,maxPaintMs,paintMs:renderTimes.slice(-400),geometry:lastGeometry,target,crop,bounds,dashGap:lastGap,solidOnly:solidOnly(),stageAlpha:lastStageAlpha,raf:!!raf,held,worker:workerReady,video:{src:video.getAttribute('src'),ready:video.readyState,time:video.currentTime,paused:video.paused},firstReady}},
    async media(time=0){if(!videoStarted)startVideo();if(video.readyState<2)await new Promise(r=>video.addEventListener('loadeddata',r,{once:true}));video.pause();video.currentTime=time;await new Promise(r=>video.seeking?video.addEventListener('seeked',r,{once:true}):r());await sendVideoFrame();return this.state()}
   });
   schedule();
  }catch(error){root.classList.remove('home-stage-on');root.removeAttribute('data-home-canvas');canvas.remove();pauseMedia();console.warn('Home uses its static signature:',error.message)}
 }
 init();
})();
