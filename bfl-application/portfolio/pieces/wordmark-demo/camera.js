import{film,project,ramp,mix}from'./film.js';
import{source}from'./source.js';
const pages={};
for(const name of ['one-path','pixel-script','fusion','brand','avo-mark'])pages[name]=await source(name);
const p=pages['one-path'];
p.win.eval('S={...DEF,o:"flow",weight:"regular"};UI.pts=false;render()');
const shots=[
  {name:'One continuous path',duration:3.3,page:'one-path',sel:'.hero svg',uv:[.34,.5],draw:true,from:[-8,0,4.2,46,-15,-9],to:[18,0,3.8,34,-8,-5]},
  {name:'The first signature',duration:2.7,page:'one-path',sel:'.hero svg',from:[-24,0,2.4,32,12,6],to:[0,0,2.1,22,4,2]},
  {name:'A pixel in the script',duration:3.7,page:'pixel-script',sel:'#main',pixel:true,from:[-70,0,2.8,40,-13,-7],to:[55,0,2.4,28,-6,-3]},
  {name:'The edge of a curve',duration:2.9,page:'pixel-script',sel:'#main',uv:[.37,.5],from:[0,0,4.2,47,14,8],to:[20,0,3.5,32,7,4]},
  {name:'Two languages meet',duration:3.3,page:'fusion',sel:'#main',fusion:true,from:[-20,0,2.15,38,-13,-8],to:[15,0,1.9,28,-5,-3]},
  {name:'Drawn by hand',duration:3.0,page:'avo-mark',sel:'#hero',uv:[.36,.5],from:[-15,0,3.5,42,12,6],to:[18,0,2.9,29,5,3]},
  {name:'Built on a grid',duration:3.4,page:'brand',sel:'#construct',uv:[.65,.53],from:[-40,0,3.0,41,-14,-8],to:[15,0,2.5,28,-5,-3]},
  {name:'The hand. The machine.',duration:3.8,page:'brand',sel:'.statement',from:[0,0,1.16,29,8,4],to:[0,0,1.05,20,3,1]},
  {name:'Pixels find their place',duration:3.4,page:'brand',sel:'#build',build:true,from:[-80,-20,2.3,36,-11,-6],to:[40,-20,1.95,23,-4,-2]},
  {name:'Avo',duration:3.0,page:'avo-mark',sel:'#hero',from:[0,0,1.65,27,8,4],to:[0,0,1.42,12,2,0]},
  {name:'Craft, rendered',duration:3.5,end:true}
];
for(const s of shots)if(s.page)s.point=pages[s.page].point(s.sel,...(s.uv||[.5,.5]));
document.querySelector('#end-mark').append(pages.brand.doc.querySelector('#hero').cloneNode(true));
let previous=-1,step=-1;
film({shots,render(s,t,{index,time,reduced}){
  const end=document.querySelector('#end');end.style.visibility=s.end?'visible':'hidden';
  if(previous!==index){Object.values(pages).forEach(p=>p.rig.style.visibility=p.name===s.page?'visible':'hidden');previous=index;step=-1;if(s.page){const p=pages[s.page];p.win.scrollTo(0,0);const at=p.point(s.sel,...(s.uv||[.5,.5]));p.win.scrollTo(0,Math.max(0,(at.y-500)*3));s.point=p.point(s.sel,...(s.uv||[.5,.5]));}}
  if(s.end)return;
  const page=pages[s.page];
  if(s.draw){page.doc.querySelectorAll('.hero .p').forEach((el,i)=>{el.style.strokeDasharray='1';el.style.strokeDashoffset=reduced?'0':1-ramp(t,i*.14,.65+i*.1)})}
  if(s.pixel){const n=Math.round(mix(7,2.8,ramp(t,.08,.85))*5);if(n!==step){step=n;page.win.eval(`P.px=${n/5};renderAll()`);}}
  if(s.fusion){const n=Math.round(mix(7,3.8,ramp(t,.05,.8))*4);if(n!==step){step=n;page.win.eval(`P.px=${n/4};P.pix='thick';P.thick=.065;renderAll()`);}}
  if(s.build){const slider=page.doc.querySelector('#scrub');slider.value=reduced?1:ramp(t,.08,.87);slider.dispatchEvent(new Event('input',{bubbles:true}));}
  if(s.page==='brand')page.win.__frame(reduced?4200:time*1000);
  project(page.rig,s.point,s.from,s.to,t);
}});
