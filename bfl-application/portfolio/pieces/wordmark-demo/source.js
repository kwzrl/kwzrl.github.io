// Load the original page over a relative, same-origin URL. Remove remote font
// loaders before the live iframe parses it, preserving the original renderers.
export async function source(name){
  const url=new URL(`../../../../avo-wordmark-lab/${name}.html`,import.meta.url);
  let html=await(await fetch(url)).text();
  html=html.replace(/<link[^>]*(?:https:|preconnect)[^>]*>/g,'');
  if(name==='pixel-script'||name==='fusion'){
    html=html.replace(/const sheets = \[\.\.\.new Set[\s\S]*?\}\)\);/,'const sheets = [];');
    html=html.replace(/let P = Object.assign\([^;]+;/,'let P = Object.assign({}, DEF);');
    if(name==='pixel-script')html=html.replace('font: "Pinyon Script"','font: "Elsie Swash Caps"');
    else html=html.replace('fontA: "Grenze Gotisch Black"','fontA: "Elsie Swash Caps Black"').replace('inv: true','inv: false');
  }
  if(name==='avo-mark'){
    html=html.replace(/<script src="https:[^"]+"><\/script>/,`<script src="brand/mark-data.js"></script><script src="${new URL('opentype-local.js',import.meta.url)}"></script>`);
    html=html.replace('localStorage.getItem("avo-mark-2") || "smooth"','"smooth"');
  }
  const policy=`<meta http-equiv="Content-Security-Policy" content="default-src 'self' data: blob:;script-src 'self' 'unsafe-inline' 'unsafe-eval';style-src 'self' 'unsafe-inline';connect-src 'self';font-src 'self';img-src 'self' data: blob:">`;
  const setup=`<base href="${url}">${policy}<style>
  @font-face{font-family:'Elsie Swash Caps';src:url(fonts/ElsieSwashCaps-Black.ttf);font-weight:900}
  html{zoom:3;background:#000!important}body{background:#000!important;color:#f2f2ee!important}
  .top,nav,.panel,#presets,.vars,.small,.bh,.bsub,.note{display:none!important}.wrap{display:block!important}.stage{padding:0!important}main{padding:0!important}
  .lbl,.sub,h2,.exp,.hero>p,.heroLbl{visibility:hidden}.hero{grid-template-columns:1fr!important}
  .hero>.cell+ .cell{display:none}.stage>.lbl{display:none}
  .tile{background:#000!important}.bone{background:#f2f2ee!important}
  *{animation:none!important;transition:none!important}a{pointer-events:none}
  </style><script>
  {Object.defineProperty(window,'devicePixelRatio',{value:3});let id=0;const frames=new Map();window.requestAnimationFrame=fn=>{frames.set(++id,fn);return id};window.cancelAnimationFrame=id=>frames.delete(id);window.__frame=t=>{const batch=[...frames.values()];frames.clear();batch.forEach(fn=>fn(t))};}
  </script>`;
  html=html.replace(/<head>/i,'<head>'+setup);
  const rig=document.createElement('div');rig.className='rig';rig.dataset.resolution='3';
  const iframe=document.createElement('iframe');iframe.title=`Live ${name} lab`;iframe.tabIndex=-1;rig.append(iframe);document.querySelector('#planes').append(rig);
  await new Promise(resolve=>{iframe.onload=resolve;iframe.srcdoc=html});
  const win=iframe.contentWindow,doc=iframe.contentDocument;await doc.fonts.ready;
  if(name==='pixel-script'||name==='fusion')win.eval('renderAll();renderPresets()');
  win.__frame(1000);
  return {name,rig,iframe,win,doc,point(selector,u=.5,v=.5){const box=doc.querySelector(selector).getBoundingClientRect();return {x:(box.x+box.width*u)/3,y:(box.y+box.height*v)/3}}};
}
