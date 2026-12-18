window.FILM={
 source:'../live-cursors/index.html',root:'../live-cursors/',frameWidth:2400,frameHeight:2000,perspective:1900,
 css:`html,body{background:#fafaf9!important;margin:0;overflow:hidden}.layout-agent{--ink:#4e95ff;--text:#071f44}.light-agent{--ink:#efb54d;--text:#3d2808}.cursor span{white-space:nowrap}.cursor.agent span{padding-left:17px}.cursor.agent span::before{content:'✦';font-size:.77em;margin-right:8px}.selection.agent-selection{--ink:#4e95ff}.selection.light-selection{--ink:#efb54d}.cursor svg{stroke:#fff;stroke-width:.7;paint-order:stroke fill}.note{outline-offset:3px}`,
 instrument(js){
  js=js.replace(/function fit\(\) \{[\s\S]*?\n\}/,`function fit(){scale=1;left=480;topEdge=450;board.style.transform='translate3d(480px,450px,0)';stage.style.backgroundSize='36px 36px';}`);
  js=js.replaceAll('animation = requestAnimationFrame(tick);','if(!window.__filmDirected) animation = requestAnimationFrame(tick);');
  return 'window.__filmDirected=true;\n'+js+'\nwindow.__boardFilm={Spring,cursor,people,mara,jonas,noor,you,warm,cool,drafts,copy,caret,paintCursor,place,board,stage};';
 },
 prepare(d,w){
  const B=this.B=w.__boardFilm;
  B.board.insertAdjacentHTML('beforeend',`<div id="layout-agent" class="cursor agent layout-agent"><svg aria-hidden="true"><use href="#pointer"/></svg><span>Layout agent</span></div><div id="light-agent" class="cursor agent light-agent"><svg aria-hidden="true"><use href="#pointer"/></svg><span>Light agent</span></div>`);
  d.querySelector('.presence').insertAdjacentHTML('beforeend','<span class="layout-agent">✦</span><span class="light-agent">✦</span>');
  B.layout=B.cursor('layout-agent',1240,670);B.light=B.cursor('light-agent',1110,740);B.people.push(B.layout,B.light);
  for(const [frame,style]of[[B.cool,'agent-selection'],[B.warm,'light-selection']]){const ring=frame.selection.cloneNode(true);ring.classList.add(style);frame.el.append(ring);this[style]=ring}
  this.paths={
   mara:[[0,144,460],[4.0,337,420],[6.5,418,422],[7.35,480,458],[8.65,470,450],[10.1,560,540],[23.9,508,476],[25.0,535,462],[26.3,526,469],[32.5,610,478]],
   jonas:[[0,1083,268],[14.5,1020,345],[15.4,1063,310],[16.4,1052,318],[17.6,1150,400],[24.0,1150,480],[32.0,1120,408]],
   noor:[[0,895,683],[9.85,860,626],[11.0,929,677],[14.4,986,720],[23.2,800,724],[31.0,969,684]],
   layout:[[0,1240,670],[17.8,1060,575],[19.1,902,462],[20.6,842,380],[23.6,858,383],[24.8,902,405],[26.3,892,400],[28.2,1092,590],[32.4,1000,522]],
   light:[[0,1110,740],[26.7,540,580],[27.9,410,550],[29.0,430,557],[30.4,435,558],[32.2,435,730]],
   you:[[0,580,750],[34.3,595,748],[35.0,705,687],[36.3,754,664],[37.4,765,670]]
  };
  this.metrics={};for(const id of ['mara','jonas','noor','layout','light','you'])this.metrics[id]=[B[id].name.offsetWidth,B[id].name.offsetHeight];
 },
 pose(id,T){
  const path=this.paths[id];let n=0;for(let i=1;i<path.length;i++)if(T>=path[i][0])n=i;
  if(!n)return path[0].slice(1);
  const previous=path[n-1],target=path[n],dt=Math.max(0,T-target[0]);
  return [1,2].map(axis=>{const spring=new this.B.Spring(previous[axis]);spring.target=target[axis];return spring.step(dt,11,.81)});
 },
 displacement(id,T,start,end){const a=this.pose(id,start),b=this.pose(id,Math.max(start,Math.min(end,T)));return b.map((n,i)=>n-a[i])},
 shots:[
  {name:'Everyone is here',duration:3.2,target:'.presence',from:[-28,0,3.9,42,-12,-7,51],to:[18,1,3.3,28,-5,-3,51]},
  {name:'Mara',duration:3.3,target:'#mara span',follow:'mara',from:[-25,-8,3.7,36,11,6,51],to:[15,1,3.25,26,5,3,51]},
  {name:'The first move',duration:3.8,target:'#warm',anchor:[.46,.40],from:[-42,-8,2.1,36,-12,-7,51],to:[32,12,1.8,25,-5,-3,51]},
  {name:'Noor writes',duration:4.2,target:'.note',still:.96,from:[-7,-17,2.7,34,11,6,50],to:[8,-8,2.35,24,4,3,51]},
  {name:'Jonas',duration:3.1,target:'#jonas span',follow:'jonas',from:[-17,-10,3.8,35,-11,-6,51],to:[15,0,3.25,24,-4,-3,51]},
  {name:'Make room',duration:3.0,target:'#cool',anchor:[.5,.62],from:[-45,24,2.0,34,10,5,51],to:[32,12,1.65,25,4,3,51]},
  {name:'Layout agent',duration:3.4,target:'#layout-agent span',follow:'layout',from:[-20,-6,3.2,36,-12,-6,50],to:[12,2,2.75,25,-4,-3,51]},
  {name:'Working together',duration:3.6,target:'#board',anchor:[.5,.56],wide:true,from:[-30,-4,1.30,35,10,5,50],to:[16,8,1.15,24,4,2,52]},
  {name:'Light agent',duration:3.1,target:'#light-agent span',follow:'light',from:[-18,-6,3.0,35,10,5,50],to:[12,2,2.65,24,4,3,51]},
  {name:'One board',duration:3.5,target:'#board',anchor:[.5,.56],wide:true,from:[-50,10,1.28,30,-9,-5,50],to:[8,2,1.13,18,-3,-1,51]},
  {name:'You, too.',duration:4.0,target:'#you span',follow:'you',wide:true,from:[-14,-5,3.3,34,9,5,51],to:[12,1,2.9,23,3,2,51]},
  {name:'Together, in real time.',duration:2.8,end:'<h1>Together,<br>in real time.</h1><p>People. Agents. One canvas.</p>'},
  {name:'Avo Team',duration:2.7,end:'<div class="collaborators"><i style="background:#ff6a5f"></i><i style="background:#46c2a0"></i><i style="background:#9c8cfb"></i><i style="background:#4e95ff"></i><i style="background:#efb54d"></i></div><div class="brand">Avo Team</div><p>Live cursors</p>'}
 ],
 act(s,t,d,w,{phase}){
  const B=this.B,T=s.at+t*s.duration;this.T=T;
  for(const id of ['mara','jonas','noor','layout','light','you']){
   const p=B[id],[x,y]=this.pose(id,T);p.x.snap(x);p.y.snap(y);p.label.snap(1);p.idleAt=1;
   const pressed=(id==='mara'&&T>6.9&&T<9.5)||(id==='jonas'&&T>15.1&&T<17.15)||(id==='layout'&&T>23.7&&T<26.8);
   p.size.snap(pressed?.88:1);B.paintCursor(p,0);
   const last=this.paths[id].filter(key=>key[0]<=T).at(-1)[0],idle=T-last;
   p.name.style.opacity=s.wide||s.follow===id||id==='noor'&&T>10&&T<14.5?1:1-.88*phase(idle,2.7,4.3);
  }
  B.you.el.style.opacity=T>=34.2?phase(T,34.2,34.5):0;
  const warm=this.displacement('mara',T,7.15,9.5),warm2=this.displacement('mara',T,24.7,26.8);
  const cool=this.displacement('jonas',T,15.2,17.1),cool2=this.displacement('layout',T,24.45,26.8);
  B.place(B.warm,warm[0]+warm2[0],warm[1]+warm2[1]);B.place(B.cool,cool[0]+cool2[0],cool[1]+cool2[1]);
  B.warm.selection.style.opacity=(phase(T,6.85,7.0)-phase(T,9.5,10.05))+(phase(T,24.4,24.7)-phase(T,27.0,27.35));
  B.cool.selection.style.opacity=phase(T,15.0,15.18)-phase(T,17.0,17.45);
  this['agent-selection'].style.opacity=phase(T,23.5,23.75)-phase(T,27.2,27.7);
  this['light-selection'].style.opacity=phase(T,28.0,28.2)-phase(T,30.4,31.0);
  B.warm.el.style.filter=`contrast(${1+.13*phase(T,28,30.3)}) saturate(${1+.12*phase(T,28,30.3)})`;
  for(const draft of B.drafts){draft.el.style.opacity=0;draft.el.classList.remove('selected')}
  const writing=T>=10.3&&T<14.5,replace=T>=10.9;
  const draft=B.drafts[replace?1:0];draft.el.style.opacity=1;
  if(writing&&!replace)draft.el.classList.add('selected');
  const progress=replace?(writing?phase(T,11,14.0):1):1;
  const count=Math.floor(draft.letters.length*progress);
  draft.letters.forEach(({glyph},i)=>glyph.style.opacity=i<count?1:0);
  B.caret.style.opacity=writing&&replace&&progress<1?(Math.floor(T*4)%2?1:.25):0;
  const letter=draft.letters[Math.max(0,count-1)];if(letter)B.caret.style.transform=`translate3d(${letter.x}px,${letter.y}px,0)`;
 },
 focus(s){
  if(!s.follow)return;const p=this.B[s.follow],[width,height]=this.metrics[s.follow];
  s.x=(480+p.x.value+32+width/2)*2;s.y=(450+p.y.value+43+height/2)*2;
 }
};
let filmTime=0;window.FILM.shots.forEach(shot=>{shot.at=filmTime;filmTime+=shot.duration});
