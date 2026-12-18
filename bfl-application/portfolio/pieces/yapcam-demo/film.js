window.FILM={
 source:'../yapcam-site/index.html',root:'../yapcam-site/',
 css:`:root{--sans:InterDisplay,system-ui,sans-serif}body{overflow:hidden}.nav,.k-dock,.skip{display:none!important}.rv{opacity:1!important;transform:none!important}.rock{overflow:visible}.hero__icon yapcam-icon img{width:100%;height:100%;object-fit:contain}.rock__ui .rb{--k:1.1!important}.tb__slot{transition:none!important}.film-pointer{position:absolute;width:18px;height:25px;z-index:100;fill:white;stroke:#141416;stroke-width:1.8;filter:drop-shadow(0 3px 4px #0008);transform-origin:2px 2px;pointer-events:none}.film-timer{color:#fad52a;font:500 15px/1 monospace;padding:0 15px;letter-spacing:-.04em}.rb.is-recording .tb{box-shadow:inset 0 1px #fff3,0 0 25px #ff453b19}.rb.is-recording .tb__rec i{border-radius:4px;box-shadow:0 0 22px #ff453b88}.film-ring{position:absolute;inset:-10px;border:1px solid #ff453b99;border-radius:22px;opacity:0}.sv__stage{--p:1!important}.sv__card{transform:none!important}.kin__p{opacity:1!important}`,
 prepare(d,w,{asset}){
  d.querySelectorAll('yapcam-icon').forEach(el=>{el.innerHTML=`<img src="${asset('/assets/icon/yapcam-icon-1024.png')}" alt="Yapcam icon">`});
  const rb=d.querySelector('.rb');rb.insertAdjacentHTML('beforeend','<span class="film-timer" hidden>00:00</span>');
  const rec=rb.querySelector('.tb__rec');rec.style.position='relative';rec.insertAdjacentHTML('beforeend','<span class="film-ring"></span>');
  d.body.insertAdjacentHTML('beforeend','<svg class="film-pointer" viewBox="0 0 18 25"><path d="M2 1.5v20l5.2-5 3.8 7 3.5-1.8-3.8-7 7-1z"/></svg>');
  this.pointer=d.querySelector('.film-pointer');
  d.querySelectorAll('video').forEach(v=>{v.pause();v.dataset.filmStill='1'});
 },
 shots:[
  {name:'Lens / icon',duration:3.3,target:'.hero__icon',from:[-14,4,4.2,46,-18,-12,49],to:[12,-1,3.55,32,-8,-7,51]},
  {name:'One bar',duration:3.5,target:'.rb .tb',from:[-164,-4,3.5,43,-12,-7,49],to:[-80,1,2.7,30,-5,-4,52]},
  {name:'Every source',duration:3.0,target:'.rb .tb__slot:nth-of-type(3)',from:[-67,0,4.2,31,9,5,50],to:[58,0,4.0,29,6,3,51]},
  {name:'Hit record',duration:3.5,target:'.tb__rec',from:[-13,-3,6.1,42,-14,-8,51],to:[-3,0,6.8,27,-6,-3,51]},
  {name:'Recording',duration:2.7,target:'.film-timer',from:[-38,1,4.5,32,12,5,52],to:[-12,0,4.9,26,6,3,51]},
  {name:'Made with Yapcam',duration:4.2,target:'.sv__media',from:[90,-60,1.63,30,-10,-6,50],to:[-45,-8,1.32,22,-4,-3,53]},
  {name:'The click',duration:3.0,target:'.kin__chip--zoom',from:[0,0,4.3,36,13,7,51],to:[-12,0,4.85,26,6,3,50]},
  {name:'The cursor',duration:2.4,target:'.kin__chip--cursor',from:[-4,0,5.2,38,-13,-7,50],to:[10,0,4.6,27,-6,-3,51]},
  {name:'Your face',duration:2.3,target:'.kin__chip--cam',from:[-6,0,5.7,34,11,6,51],to:[1,0,5.1,24,5,3,51]},
  {name:'Free',duration:2.1,target:'.kin__chip--price',from:[-3,0,5.3,37,-12,-6,51],to:[1,0,6.25,25,-5,-3,51]},
  {name:'Screen recorder for Mac',duration:3.2,target:'#hero-title',from:[-35,3,1.7,25,7,3,51],to:[10,2,1.42,14,2,0,51]},
  {name:'Hit record.',duration:2.6,end:'<h1>Hit record.</h1><p>Beautiful screen recordings. Zero friction.</p>'},
  {name:'Yapcam',duration:2.7,end:'<div class="brand"><img src="../yapcam-site/assets/icon/yapcam-icon-256.png" alt="">Yapcam</div><p>Free. Open source. For Mac.</p>'}
 ],
 enter(s,d){
  d.querySelector('.rb').classList.toggle('is-recording',s.name==='Recording');
  d.querySelector('.film-timer').hidden=s.name!=='Recording';
  d.querySelectorAll('.tb__slot').forEach((el,i)=>el.classList.toggle('on',i===0));
  if(s.name==='Made with Yapcam'){const v=d.querySelector('.sv__media');if(v.readyState)v.currentTime=1}
 },
 act(s,t,d,w,{mix,phase}){
  const pointer=this.pointer;pointer.style.display='none';
  const rec=d.querySelector('.tb__rec');rec.style.transform='';d.querySelector('.film-ring').style.opacity=0;
  if(s.name==='Every source'){
   const slots=[...d.querySelectorAll('.rb .tb__slot')];const selected=t<.35?0:t<.7?1:2;slots.forEach((el,i)=>el.classList.toggle('on',i===selected));
   const b=slots[selected].getBoundingClientRect();pointer.style.display='block';pointer.style.left=(b.left+b.width*.66)/2+'px';pointer.style.top=(b.bottom+w.scrollY)/2-6+'px';
  }
  if(s.name==='Hit record'){
   const b=rec.getBoundingClientRect(),p=phase(t,.05,.5),press=Math.sin(Math.PI*phase(t,.58,.76));
   pointer.style.display='block';pointer.style.left=(b.left+b.width*.58)/2+mix(50,0,p)+'px';pointer.style.top=(b.top+w.scrollY+b.height*.6)/2+mix(34,0,p)+'px';pointer.style.transform=`scale(${1-.12*press})`;
   rec.style.transform=`scale(${1-.075*press})`;const ring=d.querySelector('.film-ring');ring.style.opacity=(phase(t,.68,.74)-phase(t,.76,1))*.8;ring.style.transform=`scale(${1+phase(t,.7,1)*.7})`;
   rec.querySelector('i').style.borderRadius=t>.7?'4px':'50%';
  }else rec.querySelector('i').style.borderRadius=s.name==='Recording'?'4px':'50%';
  if(s.name==='Recording')d.querySelector('.film-timer').textContent='00:0'+Math.floor(1+t*5);
  if(s.name==='Made with Yapcam'){
   const v=d.querySelector('.sv__media');if(window.demo?.state().manual&&v.readyState>1&&Math.abs(v.currentTime-(1+t*5.4))>.15)v.currentTime=1+t*5.4;
  }
 },
 activity(play,d,s){d.querySelectorAll('video').forEach(v=>{if(play&&((s.name==='Your face'&&v.closest('.kin__chip--cam'))||(s.name==='Made with Yapcam'&&v.matches('.sv__media'))))v.play().catch(()=>{});else v.pause()})}
};
