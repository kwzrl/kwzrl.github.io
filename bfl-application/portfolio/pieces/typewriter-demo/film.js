export const mix=(a,b,t)=>a+(b-a)*t;
export const clamp=t=>Math.max(0,Math.min(1,t));
export const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
export const ramp=(t,a,b)=>smooth((t-a)/(b-a));

// Every film owns its runtime. There are no dependencies on another demo folder.
export function film({shots,render,onActive=()=>{}}){
  const screen=document.querySelector('#screen');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const fit=()=>screen.style.setProperty('--fit',Math.min(innerWidth/1440,innerHeight/900));
  fit();addEventListener('resize',fit);
  const total=shots.reduce((n,s)=>n+s.duration,0);
  let time=0,last=0,raf=0,index=-1,inView=false,held=false,lastDrawn=-1;
  const running=()=>inView&&!document.hidden&&!held;
  function draw(force=false){
    let offset=0,i=0;
    while(i<shots.length-1&&time>=offset+shots[i].duration)offset+=shots[i++].duration;
    if(index!==i){index=i;parent.postMessage({shots:{index:i,count:shots.length,name:shots[i].name}},'*')}
    if(reduced.matches&&lastDrawn===i&&!force)return;lastDrawn=i;
    render(shots[i],reduced.matches?(shots[i].still??.72):(time-offset)/shots[i].duration,{index:i,time,reduced:reduced.matches});
  }
  function tick(now){
    time=(time+Math.min(.1,(now-last)/1000))%total;last=now;draw();raf=requestAnimationFrame(tick);
  }
  function sync(){cancelAnimationFrame(raf);last=performance.now();draw(true);onActive(running()&&!reduced.matches);if(running())raf=requestAnimationFrame(tick)}
  const api=window.film={
    seek(t){time=((t%total)+total)%total;sync()},
    shot(i,p=.5){if(!shots[i])return;time=shots.slice(0,i).reduce((n,s)=>n+s.duration,0)+shots[i].duration*clamp(p);sync()},
    freeze(value=true){held=value;sync()},
    get state(){return {time,index,name:shots[index]?.name,duration:total,running:running(),reduced:reduced.matches,shots:shots.map(s=>({name:s.name,duration:s.duration}))}}
  };
  const query=new URLSearchParams(location.search);
  held=query.has('still');if(query.has('t'))time=Number(query.get('t'))%total;
  if(query.has('shot'))time=shots.slice(0,Number(query.get('shot'))).reduce((n,s)=>n+s.duration,0)+.5;
  document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
  addEventListener('message',e=>{if(e.source!==parent)return;if(Number.isInteger(e.data?.shots))api.shot(e.data.shots,0)});
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()}).observe(screen);
  sync();document.documentElement.dataset.ready='true';return api;
}

export function project(rig,point,from,to,t){
  // Fast arrival, long physical settle, then a short acceleration into the cut.
  const p=.22*t+.78*(1-Math.pow(1-t,3));
  const [dx,dy,scale,pitch,yaw,roll]=from.map((v,i)=>mix(v,to[i],p));
  rig.style.transform=`translate(720px,450px) perspective(1800px) rotateZ(${roll}deg) rotateX(${pitch}deg) rotateY(${yaw}deg) scale(${scale}) translate(${-point.x-dx}px,${-point.y-dy}px) scale(${1/(Number(rig.dataset.resolution)||1)})`;
  return {scale,pitch,yaw,roll};
}
