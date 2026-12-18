import {film,mix,clamp,smooth,ramp} from './film.js?v=final-r6';
const frame=document.querySelector('iframe'),caption=document.querySelector('#caption'),opening=document.querySelector('#opening'),end=document.querySelector('#end');
while(!frame.contentWindow?.typewriter||frame.contentDocument?.documentElement.dataset.ready!=='true')await new Promise(r=>setTimeout(r,40));
const type=frame.contentWindow.typewriter;
type.setQuality(innerWidth<1000?.75:1);
const C=(pos,look,fov=34,aperture=20,extra={})=>({pos,look,fov,aperture,...extra});
const move=(a,b,t)=>({...a,pos:a.pos.map((v,i)=>mix(v,b.pos[i],t)),look:a.look.map((v,i)=>mix(v,b.look[i],t)),fov:mix(a.fov,b.fov,t),aperture:mix(a.aperture,b.aperture,t),roll:mix(a.roll||0,b.roll||0,t)});
const cameras={
  wide:[C([44,29,63],[0,12,-1],38,9),C([35,26,54],[0,12.5,-1],38,12)],
  key:[C([-12,13,22],[-4.8,5.7,8.5],31,45),C([-10,12,19],[-5.375,5.7,7.9],31,52)],
  basket:[C([-13,17,14],[-1,10,-1],32,35),C([-9,16,10],[0,11,-2.8],32,40)],
  slug:[C([.5,14.4,3.8],[-.6254,12.4204,1.6498],30,38,{mono:true}),C([.3,14.1,3.4],[-.6254,12.4204,1.6498],30,38,{mono:true})],
  contact:[C([2.0,13.8,-.4],[0,12.6,-4.76],32,38),C([1.5,13.6,-.9],[-.2,12.6,-4.76],32,28)],
  ink:[C([1.3,14.4,.7],[-.3,12.6,-4.76],32,30),C([1.7,14.1,.2],[-.55,12.6,-4.76],32,35)],
  margin:[C([21,23,29],[-1,13,-4],35,16),C([17,21,25],[-3,13,-4],35,20)],
  bell:[C([20.2,17.1,-.8],[16.15,14.2,-7.2],30,42),C([19.4,16.8,-1.7],[16.15,14.2,-7.2],30,42)],
  ret:[C([-37,22,29],[-9,12.5,-4],39,15),C([-32,23,31],[-5,12.5,-4],39,15)],
  feed:[C([24,17,2],[20.7,12.5,-6.4],32,30),C([23,17,-.2],[20.6,12.8,-6.3],32,30)],
  reveal:[C([12,23,26],[0,14,-4],37,12),C([33,29,55],[0,14,-2],37,9)],
  page:[C([8,31,26],[0,20.3,-5],32,13),C([6,30,24],[0,20.3,-5],32,12)]
};
const shots=[
 {name:'A machine for making marks',duration:4.2,id:'wide',label:'01 / Lacquer, glass, steel'},
 {name:'The key',duration:3,id:'key',label:'02 / The key'},
 {name:'The typebar',duration:3.4,still:.9,id:'basket',label:'03 / The typebar'},
 {name:'Raised printing type',duration:2.4,id:'slug',label:'04 / Raised type'},
 {name:'Slug meets ribbon',duration:4.8,still:.32,id:'contact',label:'05 / Contact'},
 {name:'Ink and escapement',duration:4.2,id:'ink',label:'06 / Every impression is different'},
 {name:'The carriage',duration:3,id:'margin',label:'07 / One tooth at a time'},
 {name:'The margin bell',duration:2.2,id:'bell',label:'08 / The margin'},
 {name:'The return',duration:3.5,id:'ret',label:'09 / Return'},
 {name:'The line feed',duration:3,id:'feed',label:'10 / A new line'},
 {name:'The page takes shape',duration:5,id:'reveal',label:'11 / A website, made by hand'},
 {name:'kwzrl.com',duration:2.7,id:'page',label:'12 / kwzrl.com'},
 {name:'Every letter leaves a mark',duration:3.2,id:'end',label:''}
];
const base=type.documents.line.marks.findIndex(m=>m.line===6),start=base+8;
let lastEvent='',lastIndex=-1,lastTime=0;
function event(key,method,...args){if(key!==lastEvent){lastEvent=key;if(type.sound.running)type.sound[method](...args)}}
function settle(t){t=clamp(t);return t===0?0:t===1?1:1-Math.exp(-8*t)*Math.cos(12*t)}
function tooth(phase){return settle((phase-.2)/.35)}
function cycle(phase){return phase<.16?Math.pow(phase/.16,1.7):phase<.22?1:Math.pow(1-clamp((phase-.22)/.61),2)}
film({shots,render(shot,p,state){
  const id=shot.id,k=smooth(p),cam=id==='end'?cameras.wide[1]:move(...cameras[id],.22*p+.78*k);
  caption.textContent=shot.label;caption.style.color='#c3ccbd';
  opening.style.visibility=id==='wide'?'visible':'hidden';opening.style.opacity=String(1-ramp(p,.52,.9));
  end.style.visibility=id==='end'?'visible':'hidden';
  if(id==='end'){lastIndex=state.index;return}
  let pose={cam,document:'line',count:start,col:10,line:6,bar:0,ch:'e',keyDown:0,ribbon:0,bell:9,lever:0,flat:0};
  const canSound=!state.reduced&&state.time>lastTime&&state.time-lastTime<.15;
  if(state.index!==lastIndex)lastEvent='';
  if(id==='key')pose.keyDown=ramp(p,.2,.62);
  if(id==='basket'){pose.keyDown=1;pose.bar=.55*Math.pow(k,1.5);pose.ribbon=ramp(p,.5,.95)*.7}
  if(id==='slug'){pose.bar=.55;pose.keyDown=1;pose.ribbon=.6;}
  if(id==='contact'){
    const lift=p<.28?mix(.72,1,smooth(p/.28)):p<.34?1:Math.pow(1-ramp(p,.34,.72),2);
    pose.bar=lift;pose.keyDown=1-ramp(p,.36,.78);pose.ribbon=p<.3?mix(.7,1,ramp(p,0,.24)):1-ramp(p,.43,.75);
    pose.count=start+(p>=.3?1:0);pose.col=10+settle((p-.4)/.15);pose.cam.mono=true;
    if(p>=.3&&canSound)event('contact','strike','e',{force:1.05});
  }
  if(id==='ink'){
    const marks=type.documents.line.marks.slice(start+1),n=Math.min(marks.length-1,Math.floor(p*marks.length)),phase=(p*marks.length)%1,m=marks[n];
    pose.count=start+1+n+(phase>=.16?1:0);pose.col=m.col+tooth(phase);pose.ch=m.ch;pose.bar=cycle(phase);pose.keyDown=1-ramp(phase,.22,.65);pose.ribbon=cycle(phase)*.98;pose.cam.mono=true;
    if(phase>=.16&&canSound)event('ink'+n,'strike',m.ch,{force:.8+(n%3)*.1});
  }
  if(id==='margin'){
    const first=78,total=111-first,at=Math.min(total-.001,p*total),n=Math.floor(at),phase=at%1,m=type.documents.page.marks[first+n];
    Object.assign(pose,{document:'page',count:first+n+(phase>=.16?1:0),col:m.col+tooth(phase),ch:m.ch,bar:cycle(phase),ribbon:cycle(phase),keyDown:1-ramp(phase,.2,.65)});
    if(phase>=.16&&canSound)event('margin'+n,'strike',m.ch,{force:.9});
  }
  if(id==='bell'){
    Object.assign(pose,{document:'page',count:111,col:60,bell:Math.max(0,p*shot.duration-.3)});
    if(p>=.3/shot.duration&&canSound)event('bell','bell');
  }
  if(id==='ret'){
    const glide=ramp(p,.16,.82),settle=p>.82?Math.sin((p-.82)*45)*Math.exp(-(p-.82)*25)*.35:0;
    Object.assign(pose,{document:'page',count:111,col:60*(1-glide)+settle,lever:ramp(p,0,.2)*.86});
    if(p>.16&&canSound)event('ret','carriageReturn',{distance:1});
  }
  if(id==='feed'){
    Object.assign(pose,{document:'page',count:111,col:0,line:6+ramp(p,.22,.65),lever:.86*(1-ramp(p,.54,.85))});
    if(p>.22&&canSound)event('feed','paper');
  }
  if(id==='reveal'){
    const total=type.documents.page.marks.length-111,at=Math.min(total-.001,p*total),n=Math.floor(at),phase=at%1,m=type.documents.page.marks[111+n];
    Object.assign(pose,{document:'page',count:111+n+(phase>=.16?1:0),col:m.col+tooth(phase),line:m.line,ch:m.ch,bar:cycle(phase),ribbon:cycle(phase),keyDown:1-ramp(phase,.2,.65)});
    if(phase>=.16&&canSound)event('reveal'+n,'strike',m.ch,{force:.65});
  }
  if(id==='page')Object.assign(pose,{document:'page',count:Infinity,col:32,line:25});
  pose.jolt=pose.bar>.85?Math.sin(p*260)*.18:0;type.pose(pose);lastIndex=state.index;lastTime=state.time;
},onActive(active){if(type.sound.ctx){if(active&&!type.sound.muted)type.sound.ctx.resume();else type.sound.ctx.suspend()}}});
document.addEventListener('pointerdown',async()=>{await type.sound.unlock();type.sound.setMuted(false)},{once:true});
