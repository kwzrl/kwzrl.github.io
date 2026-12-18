// The unmodified production app runs on the film's clock. Its observers use the
// page viewport, so a camera crop cannot switch off a drawing it is filming.
(() => {
 let time=0,id=0;const frames=new Map(),timers=new Map(),observers=new Set();
 const nativeFetch=window.fetch.bind(window),NativeResizeObserver=window.ResizeObserver;
 // A display:none host reports zero-sized canvases. Keep the last drawing
 // intact until the page has a real viewport again.
 window.ResizeObserver=class extends NativeResizeObserver{
  constructor(fn){super((entries,observer)=>{const sized=entries.filter(e=>e.contentRect.width>0&&e.contentRect.height>0);if(sized.length)fn(sized,observer)})}
 };
 Object.defineProperty(window,'devicePixelRatio',{get:()=>2});
 window.requestAnimationFrame=fn=>{frames.set(++id,fn);return id};
 window.cancelAnimationFrame=n=>frames.delete(n);
 window.setTimeout=(fn,ms=0,...args)=>{timers.set(++id,{fn,args,at:time+Number(ms),interval:0});return id};
 window.clearTimeout=n=>timers.delete(n);
 window.setInterval=(fn,ms=0,...args)=>{timers.set(++id,{fn,args,at:time+Number(ms),interval:Math.max(1,Number(ms))});return id};
 window.clearInterval=n=>timers.delete(n);
 Object.defineProperty(performance,'now',{value:()=>time});
 window.IntersectionObserver=class {
  constructor(fn,options={}){this.fn=fn;this.options=options;this.targets=new Map();observers.add(this)}
  observe(el){this.targets.set(el,undefined)}
  unobserve(el){this.targets.delete(el)}
  disconnect(){this.targets.clear()}
  takeRecords(){return []}
  update(){const entries=[];for(const [el,old] of this.targets){
   const r=el.getBoundingClientRect(),margin=parseFloat(this.options.rootMargin)||0;
   const on=r.bottom>-margin&&r.top<innerHeight+margin&&r.right>0&&r.left<innerWidth;
   if(on!==old){this.targets.set(el,on);entries.push({target:el,isIntersecting:on,intersectionRatio:on?1:0,boundingClientRect:r,time})}
  }if(entries.length)this.fn(entries,this)}
 };
 window.__sourceClock={get time(){return time},step(ms=16.667){
  time+=ms;for(const o of observers)o.update();
  for(const [key,t] of [...timers])if(t.at<=time){if(t.interval)t.at=time+t.interval;else timers.delete(key);if(typeof t.fn==='function')t.fn(...t.args)}
  const pending=[...frames];frames.clear();for(const [,fn]of pending)fn(time);
 }};
 // Only the globe's bundled geography may use fetch. Forms cannot send data.
 window.fetch=(input,init={})=>{
  const url=new URL(typeof input==='string'?input:input.url,document.baseURI);
  const base=new URL(document.baseURI),method=init.method||input?.method||'GET';
  if(method==='GET'&&url.origin===base.origin&&url.pathname===new URL('./globe/globe-data.json',base).pathname)return nativeFetch(url,init);
  return Promise.reject(new Error('Network actions are disabled in this film.'));
 };
 navigator.sendBeacon=()=>false;
 document.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation()},true);
 document.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault()},true);
})();
