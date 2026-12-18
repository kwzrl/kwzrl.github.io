export async function source(iframe){
  const url=new URL('../../../../fluted-glass-lab/index.html',import.meta.url);
  let html=await(await fetch(url)).text();
  html=html.replace(/<link[^>]*https:[^>]*>/g,'');
  html=html.replace('<head>',`<head><base href="${url}"><style>
  html,body{background:#000!important}body{display:block!important}main{display:block!important;padding:0!important;height:100%!important}
  .stage-wrap{height:100%!important}.stage{border-radius:0!important;box-shadow:none!important}.reel,.panel{display:none!important}
  </style><script>Object.defineProperty(window,'devicePixelRatio',{value:2});</script>`);
  html=html.replace("const video = document.getElementById('vid');","let video = document.getElementById('vid');");
  html=html.replace("let P = { ...DEFAULTS, ...SIGNATURE };","let P = { ...DEFAULTS, ...SIGNATURE,dim:.05,width:1440,radius:0,format:'36:25',scale:'relative' };");
  html=html.replace('(performance.now() - t0) / 1000','(window.__filmTime || 0)');
  html=html.replace(/requestAnimationFrame\(frame\);/g,'');
  html=html.replace(/setVideo\(`videos\/\$\{VIDEOS\[0\]\[0\]\}\.mp4`, `videos\/\$\{VIDEOS\[0\]\[0\]\}\.jpg`, reel.querySelector\('button'\)\);/,'');
  html=html.replace(/<\/script>\s*<\/body>/,`window.demo={
    setVideo(v){video.pause();video=v},
    paint(p,t){Object.assign(P,p);window.__filmTime=t;frame()},
    get gl(){return gl},get canvas(){return canvas},get video(){return video},get props(){return {...P}}
  };</script></body>`);
  await new Promise(resolve=>{iframe.onload=resolve;iframe.srcdoc=html});
  const win=iframe.contentWindow,doc=iframe.contentDocument,players={};
  for(const name of ['golden-parade','violet-lightfall-hiker','samurai-hillside-clouds-bw','sailboat-amber-sunset']){
    const video=doc.createElement('video');video.muted=video.loop=video.playsInline=true;video.preload='auto';video.playbackRate=.6;doc.body.append(video);
    const ready=new Promise((resolve,reject)=>{video.onloadeddata=resolve;video.onerror=()=>reject(new Error('Local video could not load: '+name))});
    video.src=new URL(`videos/${name}.mp4`,url);await ready;
    await new Promise(resolve=>{video.onseeked=resolve;video.currentTime=1.5});
    players[name]=video;
  }
  return {win,doc,players,demo:win.demo};
}
