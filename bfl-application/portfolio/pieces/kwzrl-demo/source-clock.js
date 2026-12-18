// The document's own animation callbacks run on the camera clock. Nothing runs
// forward while the film is hidden, paused, reduced-motion, or outside the host.
(() => {
 let time=0,id=0;const frames=new Map(),timers=new Map();
 const nativeTimeout=window.setTimeout.bind(window);
 window.requestAnimationFrame=fn=>{frames.set(++id,fn);return id};
 window.cancelAnimationFrame=n=>frames.delete(n);
 window.setTimeout=(fn,ms=0,...args)=>{timers.set(++id,{fn,args,at:time+Number(ms),interval:0});return id};
 window.clearTimeout=n=>timers.delete(n);
 window.setInterval=(fn,ms=0,...args)=>{timers.set(++id,{fn,args,at:time+Number(ms),interval:Math.max(1,Number(ms))});return id};
 window.clearInterval=n=>timers.delete(n);
 Object.defineProperty(performance,'now',{value:()=>time});
 window.__sourceClock={get time(){return time},step(ms=16.667){
  time+=ms;
  for(const [key,t] of [...timers])if(t.at<=time){if(t.interval)t.at=time+t.interval;else timers.delete(key);if(typeof t.fn==='function')t.fn(...t.args)}
  const pending=[...frames];frames.clear();for(const [,fn]of pending)fn(time);
 }};
 const originalFetch=window.fetch.bind(window);window.fetch=(u,o={})=>{const target=new URL(typeof u==='string'?u:u.url,document.baseURI);return target.origin===new URL(document.baseURI).origin&&(!o.method||['GET','HEAD'].includes(o.method.toUpperCase()))?originalFetch(u,o):Promise.reject(new Error('External or write requests are disabled in this film.'))};
 navigator.sendBeacon=()=>false;
 document.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation()},true);
 document.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault()},true);
})();
