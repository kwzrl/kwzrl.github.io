window.FILM={
 source:'../avogram-site/mission/index.html',root:'../avogram-site/',scripts:false,perspective:2050,
 css:`html,body{background:#08090a!important}body{overflow:hidden}.sh,.ms-toc,.ms-tocbar{visibility:hidden!important}.page-in{animation:none!important}.ms{overflow:visible}.ms-vis{opacity:1!important;transform:none!important}.ms-amb{opacity:.25}.ms-anno.in .ms-anno-note{opacity:1}.film-word{display:inline-block;will-change:opacity,transform}.ms-cf-nav{visibility:hidden}.ms-statement{padding-bottom:300px}`,
 prepare(d,w){
  const selectors=['.ms-hero h1','#stories h2','#intro>p:first-child','#fire h2','#press h2','#principles li:first-child b','#anywhere h2','#statement p:first-child'];
  selectors.forEach(selector=>{
   const node=d.querySelector(selector),walker=d.createTreeWalker(node,NodeFilter.SHOW_TEXT),texts=[];
   while(walker.nextNode())if(!walker.currentNode.parentElement.closest('a'))texts.push(walker.currentNode);
   for(const text of texts)text.replaceWith(...text.textContent.split(/(\s+)/).map(word=>{if(!word.trim())return word;const span=d.createElement('span');span.className='film-word';span.textContent=word;return span}));
  });
  d.querySelectorAll('.ms-vis,.ms-anno').forEach(el=>el.classList.add('in'));
  d.querySelectorAll('video').forEach(v=>{v.pause();v.dataset.filmStill='1'});
 },
 shots:[
  {name:'The new way',duration:5.1,target:'.ms-hero h1',ink:true,reveal:true,from:[-38,-5,1.42,34,-10,-6,50],to:[8,0,1.28,23,-4,-2,51]},
  {name:'Fiction',duration:3.2,target:'.ms-hero h1 em',ink:true,from:[-40,1,3.8,43,11,6,51],to:[24,1,3.3,29,5,3,51]},
  {name:'The stories we never got to see',duration:4.5,target:'#stories h2',ink:true,reveal:true,from:[-52,4,3.45,35,-10,-6,49],to:[12,0,3.0,24,-4,-3,51]},
  {name:'Think of a film',duration:4.1,target:'#intro>p:first-child',ink:true,reveal:true,from:[-42,-8,1.94,30,8,4,48],to:[21,5,1.72,22,3,2,53]},
  {name:'Storytellers',duration:4.0,target:'#fire h2',ink:true,reveal:true,from:[-40,2,3.0,35,-11,-6,50],to:[20,1,2.7,23,-4,-2,51]},
  {name:'Around the fire',duration:2.6,target:'#fire .ms-frame',from:[-25,-8,1.78,31,9,5,50],to:[24,5,1.5,23,4,3,51]},
  {name:'Culture changes',duration:4.5,target:'#press h2',ink:true,reveal:true,from:[-35,3,3.1,34,10,5,50],to:[22,0,2.65,23,4,2,51]},
  {name:'The maker decides',duration:3.5,target:'#principles li:first-child b',ink:true,reveal:true,from:[-22,0,5.15,38,-11,-6,50],to:[18,1,4.6,26,-4,-3,51]},
  {name:'Studios anywhere',duration:4.8,target:'#anywhere h2',ink:true,reveal:true,from:[-25,-2,2.8,32,8,4,49],to:[26,2,2.45,21,3,2,52]},
  {name:'Every storyteller',duration:5.0,target:'#statement p:first-child',ink:true,reveal:true,from:[-14,0,1.5,29,-8,-4,50],to:[9,0,1.23,16,-2,-1,51]},
  {name:'Great films',duration:2.8,end:'<div class="kicker">Our mission</div><h1>Great films can<br>come from anywhere.</h1>'},
  {name:'Avo',duration:2.5,end:'<div class="brand">Avo</div><p>For the stories still to come.</p>'}
 ],
 enter(s,d){
  d.querySelectorAll('.film-word').forEach(el=>{el.style.opacity=1;el.style.filter='none';el.style.transform='none'});
  if(s.name==='Around the fire'){const v=d.querySelector('#fire video');if(v.readyState)v.currentTime=1.5}
 },
 act(s,t,d,w,{phase}){
  if(s.reveal){const words=[...d.querySelector(s.target).querySelectorAll('.film-word')];words.forEach((word,i)=>{const a=.025+i*.58/words.length;const p=phase(t,a,a+.12);word.style.opacity=.055+.945*p;word.style.filter=`blur(${1.8*(1-p)}px)`;word.style.transform=`translateY(${3*(1-p)}px)`})}
  if(s.name==='Around the fire'&&window.demo?.state().manual){const v=d.querySelector('#fire video');const time=1.5+t*2.6;if(v.readyState>1&&Math.abs(v.currentTime-time)>.15)v.currentTime=time}
 },
 activity(play,d,s){d.querySelectorAll('video').forEach(v=>{if(play&&s.name==='Around the fire'&&v.closest('#fire'))v.play().catch(()=>{});else v.pause()})}
};
