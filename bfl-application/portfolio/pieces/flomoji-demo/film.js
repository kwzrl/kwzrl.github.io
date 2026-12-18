window.FILM={
 source:'../flomoji-site/v3/index.html',root:'../flomoji-site/',moduleEntry:'runtime/index-i5kE4h0X.js',ready:'.v3.asleep',dock:true,
 frameWidth:2400,frameHeight:2000,
 css:`html,body{background:#cecdca;margin:0;overflow:hidden;width:100%;height:100%}body{background:radial-gradient(ellipse at 58% 45%,#ecebe8,#cecdca 75%)}.v3{position:absolute!important;inset:auto!important;left:480px!important;top:450px!important;width:1440px!important;height:1000px!important;background:transparent!important}.v3 .top,.v3 .back,.v3 .sound,.v3 .progress{display:none!important}.v3 .dialog{left:84px;top:45%;width:510px;height:300px;--dialog:34px}.v3 .current,.v3 .prev,.v3 .choices,.v3 .choices button{animation:none!important}.v3 .prev{opacity:.55}.film-face{position:absolute;left:68%;top:35%;width:1px;height:1px}.film-body{position:absolute;left:68%;top:68%;width:1px;height:1px}.film-pointer{position:absolute;width:18px;height:25px;z-index:90;pointer-events:none;fill:#fff;stroke:#141416;stroke-width:1.6;filter:drop-shadow(0 3px 4px #0006)}`,
 dockCss:`html,body{background:#0b0b0e;margin:0;overflow:hidden}.v2{position:absolute!important;inset:auto!important;left:480px!important;top:450px!important;width:1440px!important;height:1000px!important}.v2 .brand,.v2 .corner{display:none}.v2 .dock-wrap{max-width:1340px;bottom:70px}.v2 .faces{animation:none}.v2 .ink-pop{display:none!important}.film-dock-face{position:absolute;left:50%;top:45%;width:1px;height:1px}.film-pointer{position:absolute;width:18px;height:25px;z-index:90;pointer-events:none;fill:#fff;stroke:#141416;stroke-width:1.6;filter:drop-shadow(0 3px 4px #0006)}`,
 async prepare(d,w){
  d.querySelector('.v3').insertAdjacentHTML('beforeend','<div class="film-face"></div><div class="film-body"></div>');
  w.__filmWake('hub');
  for(let i=0;i<40;i++){w.__filmStep(40);await new Promise(r=>setTimeout(r,20))}
  this.step='hub';w.__flomojiEyes.setExpression('curious');w.__flomojiEyes.snap();
  w.__flomojiModel.renderer.setPixelRatio(2);w.__flomojiModel.resize();
  w.__flomojiModel.render(w.__flomojiEyes.update(16),w.__flomojiEyes.lib.style);
 },
 async prepareDock(d,w){
  w.__flomojiModel.scene.background=null;w.__flomojiModel.renderer.setClearColor('#0b0b0e',1);
  d.querySelector('.v2').insertAdjacentHTML('beforeend','<div class="film-dock-face"></div><svg class="film-pointer" viewBox="0 0 18 25"><path d="M2 1.5v20l5.2-5 3.8 7 3.5-1.8-3.8-7 7-1z"/></svg>');
  w.__flomojiModel.renderer.setPixelRatio(2);w.__flomojiModel.resize();
  d.querySelector('.ink')?.click();
  for(let i=0;i<4;i++){w.__filmStep(40);await new Promise(r=>setTimeout(r,20))}
  const purple=[...d.querySelectorAll('.swatch')].find(el=>el.getAttribute('aria-label')?.toLowerCase().includes('#cf6ffb'));
  purple?.click();d.querySelector('.stage')?.click();
  w.__filmStep(40);
 },
 shots:[
  {name:'A face for every feeling',duration:3.5,page:'dock',target:'.dock .faces',from:[-220,0,3.8,43,-12,-7,51],to:[-110,0,3.0,30,-5,-4,51]},
  {name:'Pick a mood',duration:3.4,page:'dock',target:'.dock .faces',from:[-90,0,3.4,34,10,5,50],to:[90,0,3.3,27,5,3,51]},
  {name:'Hello, Flomoji',duration:3.5,page:'dock',target:'.film-dock-face',from:[-15,-22,2.25,28,-10,-6,51],to:[10,-12,1.9,19,-4,-3,51]},
  {name:'Meet the character',duration:3.8,target:'.film-face',from:[-6,-30,2.45,29,9,5,51],to:[12,-12,2.05,19,4,2,51]},
  {name:'Two eyes',duration:3.1,target:'.film-face',from:[-15,-68,3.3,28,-10,-6,51],to:[13,-52,3.65,19,-4,-3,51]},
  {name:'A conversation',duration:5.0,target:'.dialog',anchor:[.5,.25],step:'hub',from:[-30,0,2.1,28,8,4,49],to:[12,3,1.87,18,3,2,52]},
  {name:'What can you do?',duration:3.0,target:'.choices button:first-child',step:'hub',from:[-10,0,3.0,32,-10,-6,50],to:[8,0,3.45,23,-4,-3,51]},
  {name:'More than a face',duration:4.7,target:'.dialog',anchor:[.5,.25],step:'kann',from:[-20,-2,2.0,28,9,5,50],to:[15,3,1.8,18,3,2,51]},
  {name:'Happy',duration:2.6,target:'.film-face',expression:'happy',from:[-8,-34,2.8,27,-10,-6,51],to:[12,-25,2.4,18,-4,-2,51]},
  {name:'Surprised',duration:2.1,target:'.film-face',expression:'surprised',from:[5,-29,2.5,26,10,5,51],to:[-7,-39,2.95,19,4,2,51]},
  {name:'A little personality',duration:3.0,target:'.film-face',expression:'curious',from:[-4,-28,2.35,25,-8,-4,51],to:[14,-8,2.05,17,-3,-1,51]},
  {name:'KI braucht ein Gesicht.',duration:2.6,end:'<h1>KI braucht<br>ein Gesicht.</h1><p>Und ein bisschen Persönlichkeit.</p>'},
  {name:'flomoji',duration:2.7,end:'<div class="eyes"><i></i><i></i></div><div class="brand">flomoji</div><p>Ein kleiner Charakter. Ganz bei dir.</p>'}
 ],
 enter(s,d,w){
  if(s.name==='A face for every feeling'){d.querySelector('.faces .face')?.click();this.lastFace=0;w.__flomojiEyes.snap()}
  if(s.name==='Hello, Flomoji'){d.querySelectorAll('.faces .face')[1]?.click();w.__flomojiEyes.snap()}
  if(s.step&&this.step!==s.step){if(s.step==='hub')w.__filmReset(s.step);else w.__filmChoose(s.step);this.step=s.step}
  if(s.expression){w.__flomojiEyes.stop();w.__flomojiEyes.setExpression(s.expression);w.__flomojiEyes.snap()}
 },
 act(s,t,d,w,{mix,phase}){
  const eyes=w.__flomojiEyes,model=w.__flomojiModel;
  if(s.page==='dock'){
   const faces=[...d.querySelectorAll('.faces .face')],pointer=d.querySelector('.film-pointer');pointer.style.display='none';
   if(s.name==='Pick a mood'){
    const n=t<.33?1:t<.68?3:5;const selected=faces[Math.min(n,faces.length-1)];
    if(this.lastFace!==n){selected?.click();eyes.snap();this.lastFace=n}
    if(selected){const b=selected.getBoundingClientRect(),origin=d.querySelector('.v2').getBoundingClientRect();pointer.style.display='block';pointer.style.left=(b.left+b.width*.7-origin.left)/2+'px';pointer.style.top=(b.bottom-origin.top)/2-5+'px'}
   }
  }else{
   if(s.step){
    const text=w.__filmStory[s.step].say,leaf=d.querySelector('.now>span>span:first-child');
    const p=s.name==='What can you do?'?1:phase(t,.03,.77);
    if(leaf)leaf.textContent=text.slice(0,Math.round(text.length*p));
    const choices=d.querySelector('.choices');if(choices)choices.style.opacity=p>.985?1:0;
    const scramble=d.querySelector('.now .scramble');if(scramble)scramble.textContent='';
    const cursor=d.querySelector('.now .cursor');if(cursor)cursor.style.opacity=p<1?(Math.floor(t*22)%2?1:.2):0;
    if(s.name==='What can you do?'){const button=d.querySelector('.choices button');if(button){const press=Math.sin(Math.PI*phase(t,.55,.78));button.style.transform=`scale(${1-.065*press})`;button.style.background=t>.58?'#141416':'#fff';button.style.color=t>.58?'#fff':'#141416'}}
   }
   eyes.setUserLook(mix(-8,9,t),mix(-3,1,t));
  }
  // Render the actual source WebGL character also when a review seek holds time.
  const library=eyes.library||eyes.lib||{};
  if(window.demo?.state().manual||window.demo?.state().reduced)model.render(eyes.update(16),library.style);
 },
 activity(play,d){if(!play)d.querySelectorAll('audio,video').forEach(el=>el.pause())}
};
