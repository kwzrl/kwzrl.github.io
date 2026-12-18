import * as THREE from 'three';
import {buildMachine,keyFor,PP,M} from '../v2-maschine/model.js?v=final-r6';
import {buildSheet,PXCM,SHEET} from '../v2-maschine/sheet.js?v=final-r6';
import {dress} from './details.js?v=final-r6';
import {batch} from './batch.js?v=final-r6';
import {Lens} from './lens.js?v=final-r6';
import {Ink,loadFonts} from './ink.js?v=final-r6';
import {Typist,parseInline,wrap} from './typist.js?v=final-r6';
import {TypewriterSound} from './sound.js?v=final-r6';
import {Carriage} from './motion.js?v=final-r6';
import {PAGE,HERO,plain} from './text.js?v=final-r6';

const mix=(a,b,t)=>a+(b-a)*t,clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>{t=clamp(t);return t*t*(3-2*t)};
export const CAMERAS={
  machine:{pos:[44,32,64],look:[0,11.8,-1],fov:38,aperture:8},
  macro:{pos:[2.0,14.4,1.8],look:[-.1,12.65,-4.76],fov:31,aperture:60,mono:true},
  typist:{pos:[0,34,31],look:[0,17,-4],fov:36,aperture:7},
  letter:{pos:[7,32,33],look:[1,15,-3],fov:35,aperture:11},
  keys:{pos:[8,14,24],look:[1,5.4,10.2],fov:32,aperture:26},
  side:{pos:[-36,24,38],look:[0,11,-2],fov:36,aperture:13},
  paper:{pos:[0,30,30],look:[0,22,-6],fov:32,aperture:4}
};
const COLS=64,PITCH=.254,LINE=.4233,TOP=2.2,MARGIN=(21-COLS*PITCH)/2;
const DATE=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric'}).format(new Date());
const LETTER=[{align:'right',text:'Kilian Weinzierl'},{align:'right',text:'Regensburg, Germany'},{align:'right',text:DATE},
 {gap:2,text:'Dear visitor,'},{gap:1,text:"I'm Kilian. I craft the surface: the part people see, hear, and interact with."},
 {gap:1,text:'This letter is being typed for you, one key at a time.'},{gap:1,text:'May I ask your name?'},{text:'Name: '}];
const LINE_BLOCKS=[...PAGE.slice(0,3),{gap:1,text:'I craft the surface.'}];
function compile(blocks){
  const marks=[],chars=[];let line=0;
  blocks.forEach((b,bi)=>{if(!b.text)return;if(bi)line+=1+(b.gap||0);
    const rows=wrap(parseInline(b.text),COLS);
    rows.forEach((row,ri)=>{if(ri)line++;let col=b.align==='center'?Math.floor((COLS-row.length)/2):b.align==='right'?COLS-row.length:0;
      for(const c of row){chars.push({...c,col,line});if(c.ch!==' ')marks.push({...c,col,line});col++}
    });
  });return{marks,chars,line,plain:plain(blocks)};
}
export async function createTypewriter({view='machine'}={}){
  const q=new URLSearchParams(location.search),driver=q.has('driver'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  await loadFonts();
  const canvas=document.querySelector('#gl');
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false});
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=view==='letter'?1.12:1.04;renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x080c0b);scene.fog=new THREE.Fog(0x080c0b,85,155);
  const camera=new THREE.PerspectiveCamera(36,1,.12,240);
  const studio=new THREE.Scene();studio.background=new THREE.Color(0x030605);
  const panel=(w,h,p,target,color)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));m.position.set(...p);m.lookAt(...target);studio.add(m)};
  panel(25,19,[-16,34,9],[0,8,0],new THREE.Color(3.2,3.0,2.7));
  panel(4,30,[28,20,12],[0,9,0],new THREE.Color(2.4,2.8,3.0));
  panel(28,5,[0,24,-22],[0,10,0],new THREE.Color(1.7,2.0,2.0));
  panel(5,20,[-27,11,-4],[0,10,0],new THREE.Color(.8,.9,.85));
  panel(15,13,[3,15,30],[0,12,-5],new THREE.Color(1.7,1.8,1.8));
  const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(studio,.035).texture;scene.environmentIntensity=.85;pmrem.dispose();
  const key=new THREE.SpotLight(view==='letter'?0xffdfb5:0xfff0d7,3.9,0,.62,.55,0);key.position.set(-25,45,24);key.target.position.set(0,11,-2);
  key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=3;key.shadow.bias=-.00015;key.shadow.normalBias=.018;key.shadow.camera.near=8;key.shadow.camera.far=100;key.shadow.focus=.9;scene.add(key,key.target);
  const rim=new THREE.DirectionalLight(0xc9dce6,1.15);rim.position.set(24,22,-24);scene.add(rim);
  const fill=new THREE.DirectionalLight(0xf8e8d1,.26);fill.position.set(-5,18,35);scene.add(fill);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(300,300),new THREE.MeshStandardMaterial({color:view==='letter'?0x191510:0x101715,roughness:.7,metalness:.05}));floor.rotation.x=-Math.PI/2;floor.position.y=-.35;floor.receiveShadow=false;scene.add(floor);
  const shadowFloor=new THREE.Mesh(new THREE.PlaneGeometry(300,300),new THREE.ShadowMaterial({opacity:.55}));shadowFloor.rotation.x=-Math.PI/2;shadowFloor.position.y=-.34;shadowFloor.receiveShadow=true;scene.add(shadowFloor);
  const machine=buildMachine(scene);dress(machine);
  const sheet=buildSheet(machine.platenGroup);const syncInstances=batch(machine.root,scene);
  const lens=new Lens(renderer);
  const ink=new Ink({font:'Courier Prime',size:PITCH*PXCM/.6,seed:23,wear:.29,ribbon:.98,color:[18,19,17],look:{spread:.38,thresh:.32,rough:.19,weave:.12,grain:.11}});
  const atlas=new Map();
  function stamp(ch,col,line,bold=false){
    if(ch===' ')return;const key=ch+'|'+bold+'|'+((col*13+line*7)%3);
    if(!atlas.has(key)){
      const c=document.createElement('canvas');c.width=100;c.height=100;
      ink.stamp(c.getContext('2d'),ch,15,68,{force:bold?1.27:1.1,jitter:.24});
      if(bold)ink.stamp(c.getContext('2d'),ch,15.2,68.12,{force:.9,jitter:.1});atlas.set(key,c);
    }
    sheet.ctx.globalCompositeOperation='multiply';sheet.ctx.drawImage(atlas.get(key),(MARGIN+col*PITCH)*PXCM-15,(TOP+line*LINE)*PXCM-68);sheet.ctx.globalCompositeOperation='source-over';
  }
  const documents={page:compile(PAGE),line:compile(LINE_BLOCKS),letter:compile(LETTER)};
  let documentKey='',printed=0;
  function documentInk(name='page',count=Infinity){
    const d=documents[name];count=Math.min(d.marks.length,Math.max(0,Math.floor(count)));
    if(name!==documentKey||count<printed){sheet.paint();printed=0;documentKey=name}
    if(count!==printed){for(let i=printed;i<count;i++){const m=d.marks[i];stamp(m.ch,m.col,m.line,m.b)}printed=count;sheet.tex.needsUpdate=true;if(transcript&&!driver){lines=[];for(const m of d.chars)(lines[m.line]||=[])[m.col]=m.ch;updateTranscript();}}
    return d;
  }
  const carriage=new Carriage({pitch:PITCH,lineH:LINE});
  const sound=new TypewriterSound({room:view==='letter'?.15:.1,volume:.64});sound.setMuted(true);
  let inView=false,raf=0,keepUntil=0,typist,started=false,poseCam={...CAMERAS[view]},bar=null,bellAt=-1000,returnAt=-1000,returnDuration=600,extractAt=0;
  let mode='typing',nameBuffer='',messageBuffer='',emptyEnter=false,flat=0,currentFeed=TOP,currentCol=0,currentLine=0,quality=1,geometryFlat=-1;
  let frozen=false,viewTime=0,frameCount=0,frameDurations=[],lastPose=null;
  const keysRest=new Map([...machine.keys].map(([k,g])=>[k,g.position.y]));
  const transcript=document.querySelector('#transcript');
  function resize(){
    const ratio=Math.min(devicePixelRatio||1,1.35)*quality;renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false);
    lens.resize(Math.round(innerWidth*ratio),Math.round(innerHeight*ratio));camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();if(lastPose)render(lastPose);wake();
  }
  function render({cam=poseCam,col=currentCol,line=currentLine,feed=TOP+line*LINE,bar:lift=0,ch='e',keyDown=0,ribbon=lift>.25?ease((lift-.25)/.55):0,bell=0,lever=0,flat:flatness=flat,mono=cam.mono,jolt=0}={}){
    lastPose={cam,col,line,feed,bar:lift,ch,keyDown,ribbon,bell,lever,flat:flatness,mono,jolt};
    const t0=performance.now();currentCol=col;currentLine=line;machine.root.position.y=-Math.abs(jolt)*.008;
    machine.carriage.position.x=SHEET.w/2-MARGIN-PITCH/2-col*PITCH;
    if(Math.abs(feed-currentFeed)>.0001||flatness!==geometryFlat){sheet.setFeed(feed,0,flatness);currentFeed=feed;geometryFlat=flatness;flat=flatness}
    for(const [key,g]of machine.keys)g.position.y=keysRest.get(key)-(key===keyFor(ch)?keyDown*.42:0);
    for(const g of machine.typebars.values())g.quaternion.copy(g.userData.qRest);
    const moving=machine.typebars.get(keyFor(ch));if(moving)moving.quaternion.slerpQuaternions(moving.userData.qRest,moving.userData.qStrike,lift);
    machine.vibrator.position.y=PP.y-.67+ribbon*.59;
    machine.bell.rotation.z=Math.sin(bell*42)*Math.exp(-bell*5)*.11;
    machine.lever.rotation.z=.35+lever*.29;
    machine.platen.quaternion.copy(machine.platen.userData.rest).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),feed/1.55));for(const knob of machine.knobs)knob.rotation.x=feed/1.55;
    machine.clapper.position.x=-.83+Math.sin(bell*42)*Math.exp(-bell*5)*.16;
    const cp=cam.pos,look=cam.look;camera.position.set(...cp);camera.fov=cam.fov||34;camera.lookAt(...look);camera.rotateZ(cam.roll||0);camera.updateProjectionMatrix();
    const focus=cam.focus?new THREE.Vector3(...cam.focus):new THREE.Vector3(...look);const distance=camera.position.distanceTo(focus);
    syncInstances();renderer.shadowMap.needsUpdate=true;lens.render(scene,camera,distance,cam.aperture??12,mono??false);
    frameCount++;frameDurations.push(performance.now()-t0);if(frameDurations.length>120)frameDurations.shift();
  }
  function wake(){keepUntil=performance.now()+1200;if(!driver&&!frozen&&inView&&!document.hidden&&!raf)raf=requestAnimationFrame(frame)}
  function frame(now){
    raf=0;if(!inView||document.hidden||frozen)return;
    const p=carriage.update(now);let lift=0,ch='e',keyDown=0;
    if(bar){const age=now-bar.t0;ch=bar.ch;
      if(age<bar.flight){lift=Math.pow(age/bar.flight,1.8);keyDown=ease(age/20)}
      else if(age<bar.flight+14){lift=1;keyDown=1}
      else if(age<bar.flight+170){const k=(age-bar.flight-14)/156;lift=(1-k)*(1-k);keyDown=Math.max(0,1-k*2)}
      else bar=null;
    }
    let cam=poseCam;
    if(extractAt){const k=ease((now-extractAt)/2400);flat=k;const target={pos:[0,49,56],look:[0,.1,31],fov:36,aperture:2};cam={...target,pos:poseCam.pos.map((v,i)=>mix(v,target.pos[i],k)),look:poseCam.look.map((v,i)=>mix(v,target.look[i],k))};if(k<1)keepUntil=now+100}
    currentLine=p.y/LINE;
    render({cam,col:p.x/PITCH,line:currentLine,feed:TOP+p.y,bar:lift,ch,keyDown,bell:Math.max(0,(now-bellAt)/1000),jolt:p.shake,lever:(now-returnAt<returnDuration)?Math.sin(Math.PI*clamp((now-returnAt)/returnDuration)):0,flat});
    if(!reduced.matches&&(typist?.busy||bar||now<keepUntil||carriage.slide))raf=requestAnimationFrame(frame);
  }
  function soundEvent(method,...args){if(sound.running)sound[method](...args)}
  function updateTranscript(){if(transcript)transcript.textContent=Array.from({length:lines.length},(_,j)=>Array.from({length:lines[j]?.length||0},(_,i)=>lines[j][i]??' ').join('')).join('\n')}
  let lines=[];
  function makeTypist(){const t=new Typist({cols:COLS,wpm:Number(q.get('wpm')||76),seed:9,on:{
    press(ch,s){if(!s.instant){bar={ch,t0:performance.now(),flight:s.flight};wake()}},
    impact(ch,s){stamp(ch,s.col,s.line,s.bold);sheet.tex.needsUpdate=true;(lines[s.line]||=[])[s.col]=ch;updateTranscript();if(!s.instant){carriage.hit(.35);soundEvent('strike',ch,{force:s.force});wake()}},
    advance(s){s.instant?carriage.setCol(s.col):carriage.step(s.col);wake()},space(s){s.instant?carriage.setCol(s.col):carriage.step(s.col);if(!s.instant)soundEvent('space');wake()},backspace(s){s.instant?carriage.setCol(s.col):carriage.step(s.col);soundEvent('backspace');wake()},
    shift(down,s){if(!s.instant)soundEvent('shift',{down})},
    bell(s){if(!s.instant){bellAt=performance.now();soundEvent('bell');wake()}},
    tab(s){if(s.instant)carriage.setCol(s.col);else carriage.glide(s.col,230);wake();return s.instant?0:250},
    ret(s){if(s.instant){carriage.setCol(0);carriage.setLine(s.line);return 0}returnAt=performance.now();returnDuration=560;carriage.ret(0,s.lines,540);soundEvent('carriageReturn',{distance:s.from/COLS});wake();return 650},
    done(){wake()}
  }});t.instant=reduced.matches;return t}
  function status(text){const el=document.querySelector('#status');if(el)el.textContent=text}
  async function run(){
    frozen=false;started=true;document.querySelector('#start')?.remove();typist?.stop();sheet.paint();sheet.tex.needsUpdate=true;printed=0;documentKey='';lines=[];if(transcript)transcript.textContent='';carriage.setCol(0);carriage.setLine(0);extractAt=0;flat=0;bar=null;mode='typing';
    typist=makeTypist();typist.speed=Number(document.querySelector('#speed')?.dataset.speed||1);typist.pause(!inView||document.hidden);
    status(view==='letter'?'A letter, one key at a time.':'Type anywhere to take over.');wake();
    const playing=typist;await playing.play(view==='letter'?LETTER:view==='macro'?HERO:PAGE,{startDelay:250});if(typist!==playing)return;
    if(view==='letter'){await typist.moveTo(6);mode='name';nameBuffer='';status('Your name, then Enter.');document.querySelector('#mobile')?.focus({preventScroll:true})}
    else{carriage.glide(COLS/2,720);status(view==='typist'?'Scroll to turn the platen. Or start typing.':'Your turn. Enter returns the carriage.');wake()}
  }
  async function onKey(e){
    if(driver||e.metaKey||e.ctrlKey||e.altKey||e.repeat||(view==='letter'&&mode==='done')||e.target?.closest?.('button,a,select,textarea,[contenteditable=true]'))return;frozen=false;
    if(e.key.length!==1&&!['Enter','Backspace'].includes(e.key))return;e.preventDefault();
    if(!started){started=true;document.querySelector('#start')?.remove();run();return}
    if(!typist)typist=makeTypist();
    if(view==='letter'&&mode==='typing')return;
    if(view==='letter'&&e.key==='Enter'){
      if(mode==='name'){
        mode='typing';await typist.idle();await typist.ret();const name=nameBuffer.trim().slice(0,40)||'friend';
        await typist.play([{gap:1,text:`Thank you, ${name}.`},{text:"What's on your mind? Write it on this sheet."}],{startDelay:120});await typist.ret();mode='message';messageBuffer='';emptyEnter=false;status('Write your reply. Two Enters finish it. This stays here.');wake();return;
      }
      if(mode==='message'&&emptyEnter){mode='typing';await typist.idle();await typist.play([{gap:1,text:'Thank you for leaving a mark.'},{text:'This letter stays on this sheet.'},{gap:1,text:'Yours,'},{text:'Kilian'}],{startDelay:100});mode='done';document.querySelector('#take')?.removeAttribute('hidden');status('A letter to keep.');wake();return}
      emptyEnter=true;
    }else if(view==='letter'&&mode==='name'){if(e.key==='Backspace')nameBuffer=nameBuffer.slice(0,-1);else nameBuffer+=e.key}
    else if(view==='letter'&&mode==='message'){emptyEnter=false;messageBuffer+=e.key}
    if(typist.busy){const previous=typist;previous.stop();typist=makeTypist();typist.col=previous.col;typist.line=previous.line;}typist.live(e.key==='Enter'?'\n':e.key==='Backspace'?'\b':e.key);wake();
  }
  const api=window.typewriter={
    scene,machine,sheet,camera,renderer,sound,documents,
    get metrics(){return{frames:frameCount,meanRenderMs:frameDurations.reduce((a,b)=>a+b,0)/Math.max(1,frameDurations.length),drawCalls:lens.stats.calls,triangles:lens.stats.triangles,quality,mode,printed,col:currentCol,line:currentLine,active:inView&&!document.hidden}},
    pose(options={}){if(options.document)documentInk(options.document,options.count??Infinity);render(options)},
    ink:documentInk,
    setQuality(value){quality=Math.max(.5,Math.min(1,value));resize()},
    setCamera(name){poseCam={...CAMERAS[name]};wake();render()},
    freeze(value=true){frozen=value;cancelAnimationFrame(raf);raf=0;if(!value)wake()},
    async restart(){started=true;document.querySelector('#start')?.remove();await run()},
    extract(){if(reduced.matches){carriage.setCol(COLS/2);flat=1;frozen=true;render({cam:{pos:[0,49,56],look:[0,.1,31],fov:36,aperture:2},col:32,flat:1})}else{extractAt=performance.now();carriage.glide(COLS/2,500);wake()}},
    get constants(){return{pitch:PITCH,lineHeight:LINE,top:TOP,margin:MARGIN,print:[PP.x,PP.y,PP.z]}}
  };
  let inactiveAt=0,startDelayTimer=0;
  function sync(){const active=inView&&!document.hidden,now=performance.now();if(!active){clearTimeout(startDelayTimer);startDelayTimer=0;}else if(!driver&&!started&&!q.has('still')&&!reduced.matches&&!startDelayTimer){startDelayTimer=setTimeout(()=>{if(!started)run()},1800);}if(!active&&!inactiveAt)inactiveAt=now;else if(active&&inactiveAt){const dt=now-inactiveAt;if(bar)bar.t0+=dt;bellAt+=dt;returnAt+=dt;if(extractAt)extractAt+=dt;if(carriage.slide)carriage.slide.t0+=dt;carriage.last=now;keepUntil+=dt;inactiveAt=0;}typist?.pause(!active);if(!active){cancelAnimationFrame(raf);raf=0;if(sound.ctx?.state==='running')sound.ctx.suspend()}else{if(sound.ctx?.state==='suspended'&&!sound.muted)sound.ctx.resume();wake()}}
  addEventListener('resize',resize);document.addEventListener('visibilitychange',sync);new IntersectionObserver(([e])=>{inView=e.isIntersecting;sync()}).observe(canvas);
  reduced.addEventListener('change',()=>{if(driver)return;frozen=false;if(typist)typist.instant=reduced.matches;bar=null;wake();render()});
  if(!driver){
    addEventListener('keydown',onKey);
    document.querySelector('#mobile')?.addEventListener('input',e=>{const value=e.target.value;e.target.value='';for(const key of value)onKey({key,preventDefault(){}})});
    canvas.addEventListener('pointerdown',()=>document.querySelector('#mobile')?.focus({preventScroll:true}));
    document.querySelector('#restart')?.addEventListener('click',run);
    document.querySelector('#take')?.addEventListener('click',()=>api.extract());
    document.querySelector('#sound')?.addEventListener('click',async e=>{if(sound.muted){await sound.unlock();sound.setMuted(false);e.target.textContent='Sound on'}else{sound.setMuted(true);e.target.textContent='Sound off'}});
    document.querySelector('#speed')?.addEventListener('click',e=>{const v=Number(e.target.dataset.speed||1)===1?2:1;e.target.dataset.speed=v;e.target.textContent=v+'×';if(typist)typist.speed=v});
    document.querySelectorAll('[data-camera]').forEach(b=>b.addEventListener('click',()=>api.setCamera(b.dataset.camera)));
    document.querySelector('#start')?.addEventListener('click',async e=>{await sound.unlock();sound.setMuted(false);document.querySelector('#sound').textContent='Sound on';started=true;e.currentTarget.remove();run()});
    addEventListener('wheel',e=>{if(view!=='typist')return;frozen=false;e.preventDefault();if(typist?.busy)return;if(reduced.matches)carriage.setLine(currentLine+Math.sign(e.deltaY));else carriage.feed(Math.sign(e.deltaY));wake()},{passive:false});
  }
  resize();sheet.setFeed(TOP);currentFeed=TOP;
  if(driver){document.documentElement.classList.add('embedded');documentInk('line',0);render({line:6,col:0});started=true}
  else if(q.has('still')||reduced.matches){
    frozen=true;
    document.querySelector('#start')?.remove();started=true;
    if(view==='macro'){
      const d=documents.line,base=d.marks.findIndex(m=>m.line===d.line);documentInk('line',base+9);render({col:11,line:d.line,bar:.16,ch:'e',keyDown:.05,ribbon:0});carriage.setCol(11);carriage.setLine(d.line);
    }else{const name=view==='letter'?'letter':'page',d=documentInk(name);carriage.setCol(COLS/2);carriage.setLine(d.line);render({col:COLS/2,line:d.line});if(view==='letter'){mode='name';status('Your name, then Enter.');typist=makeTypist();typist.col=6;typist.line=d.line}}
  }else if(q.has('auto')){document.querySelector('#start')?.remove();started=true;queueMicrotask(run)}
  else{const name=view==='letter'?'letter':'page',d=documentInk(name);carriage.setCol(COLS/2);carriage.setLine(d.line);render({col:COLS/2,line:d.line});}
  document.documentElement.dataset.ready='true';return api;
}
