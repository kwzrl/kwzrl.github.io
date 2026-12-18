import{film,project,ramp,mix}from'./film.js';
const iframe=document.querySelector('iframe'),rig=document.querySelector('#rig');
const url=new URL('../../../../ascii-flower-lab/reel.html?embed=1',import.meta.url);
let html=await(await fetch(url)).text();
html=html.replace('<head>',`<head><base href="${url}"><script>
{let seed=2409;Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};Object.defineProperty(window,'devicePixelRatio',{value:4});}
</script>`);
html=html.replace("const EMBED = new URLSearchParams(location.search).has('embed');",'const EMBED = true;');
html=html.replace('Math.min(2, devicePixelRatio || 1)','Math.min(4, devicePixelRatio || 1)');
html=html.replace(/setTimeout\(\(\) => prepare\(\(i \+ 1\) % V.length\), T_IN \+ 200\);/,'');
html=html.replace(/setTimeout\(\(\) => \{ go\(0\); requestAnimationFrame\(frame\); \}, 30\);/,`window.demo={
  use(i){go(i)},
  paint(phase,p){draw(cur,phase,p)},
  point(u,v){return {x:ox+aw*u,y:oy+cur.res.rows*fs*v}},
  get name(){return V[idx].de},
  get count(){return V.length}
};go(0);draw(cur,'hold',0);`);
await new Promise(r=>{iframe.onload=r;iframe.srcdoc=html});
const source=iframe.contentWindow.demo;
const shots=[
  {name:'An alphabet of seeds',duration:3.3,flower:0,uv:[.5,.283],from:[-14,0,11,45,-15,-9],to:[15,0,8.5,31,-7,-4]},
  {name:'Ink becomes a petal',duration:3.3,flower:0,uv:[.66,.25],from:[-25,0,5.9,42,13,7],to:[15,0,5.1,29,6,3]},
  {name:'A flower forms',duration:4.6,flower:0,uv:[.5,.48],form:true,from:[0,-30,1.55,34,-12,-6],to:[0,0,1.21,21,-4,-2]},
  {name:'A leaf, line by line',duration:3.1,flower:0,uv:[.72,.49],from:[-20,0,6.1,43,12,7],to:[22,0,5.2,29,5,3]},
  {name:'Helianthus annuus',duration:3.8,flower:0,uv:[.5,.48],from:[-22,0,1.38,29,-9,-5],to:[12,0,1.14,16,-3,-1]},
  {name:'Rosa',duration:3.2,flower:1,uv:[.48,.24],from:[-28,0,4.3,43,13,7],to:[16,0,3.8,29,6,3]},
  {name:'Papaver',duration:2.7,flower:2,uv:[.48,.28],from:[-18,0,4.5,41,-14,-8],to:[20,0,3.9,27,-6,-3]},
  {name:'Tulipa · blume',duration:3,flower:5,uv:[.5,.28],from:[-18,0,4.1,40,12,6],to:[18,0,3.5,25,5,2]},
  {name:'The printed rose',duration:4.2,flower:1,uv:[.5,.48],from:[-14,0,1.4,28,-9,-4],to:[8,0,1.16,15,-3,-1]},
  {name:'Character, in bloom',duration:4,end:true}
];
let current=-1,lastPhase=-1;
film({shots,render(s,t,{index,reduced}){
  const end=document.querySelector('#end');end.style.visibility=s.end?'visible':'hidden';rig.style.visibility=s.end?'hidden':'visible';document.querySelector('.optics').hidden=!!s.end;
  if(s.end)return;
  if(current!==index){source.use(s.flower);s.point=source.point(...s.uv);current=index;lastPhase=-1}
  const phase=s.form&&!reduced?'in':'hold',p=s.form?ramp(t,.04,.89):0;
  const frame=Math.round(p*80);
  if(lastPhase!==frame){source.paint(phase,p);lastPhase=frame}
  project(rig,s.point,s.from,s.to,t);
}});
