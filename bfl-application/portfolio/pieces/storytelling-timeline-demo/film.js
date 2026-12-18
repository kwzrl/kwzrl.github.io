/* All imagery, words, shaders and gameplay come from the local source page.
   Keys: [focal x, focal y, scale, pitch, yaw, roll, sharp focal line %]. */
window.FILM={
 source:'../storytelling-timeline/timeline/index.html',
 shots:[
  {name:'A night in the Kalahari',duration:5.8,scroll:['vh',0,.055],still:.25,optics:.12,
   from:[727,448,1.22,2,-1,-.8,51],to:[733,440,1.26,3,-.4,-.4,51]},
  {name:'Look up',duration:5.2,scroll:['vh',.055,1.13],still:.66,optics:.08,
   from:[733,440,1.26,3,-.4,-.4,51],to:[720,432,1.31,5,1.2,.7,51]},
  {name:'A river of stories',duration:5.5,scroll:['vh',1.13,2.14],still:.72,optics:.72,
   from:[494,498,1.75,20,-7,-5,53],to:[468,532,2.02,29,-10,-7,54]},
  {name:'67,800 years ago',duration:5.3,event:'hands',scroll:['event','hands',-42,28],still:.58,optics:1,
   from:[903,505,1.83,31,-10,-5.5,61],to:[921,515,1.95,25,-5,-3,61]},
  {name:'One story, many forms',duration:4.3,scroll:['between','lascaux','tablet'],still:.48,optics:1,
   from:[351,493,2.72,37,11,7,51],to:[357,508,2.5,31,6,4,53]},
  {name:'The Lumière workers',duration:5.4,event:'lumiere',video:'lumiere',start:3,scroll:['event','lumiere',-25,35],still:.62,optics:1,
   from:[914,455,1.98,29,9,5,60],to:[921,474,2.14,24,5,2.8,60]},
  {name:'Strands split',duration:4.5,scroll:['between','brownie','tv'],still:.55,optics:1,
   from:[346,488,2.7,36,-12,-8,52],to:[357,514,2.42,29,-6,-4,52]},
  {name:'The audience acts',duration:5.1,event:'spacewar',game:true,scroll:['event','spacewar',-10,15],still:.5,optics:.82,
   from:[916,475,1.83,28,-7,-4.5,59],to:[902,485,1.97,22,-3,-2,59]},
  {name:'Me at the zoo',duration:5,event:'zoo',video:'zoo',start:1.6,scroll:['event','zoo',-22,27],still:.6,optics:.88,
   from:[907,460,2.03,29,8,4.8,60],to:[921,472,2.22,22,3,2,60]},
  {name:'More ways to tell it',duration:4.5,scroll:['between','netflix','gamers'],still:.53,optics:.82,
   from:[353,490,2.17,30,-9,-5,52],to:[347,510,1.89,24,-4,-2,53]},
  {name:'Today',duration:4.2,scroll:['today',0,1],still:.4,optics:.38,
   from:[343,480,1.82,24,-4,-2,53],to:[470,490,1.53,12,-2,-1,53]},
  {name:'What comes next?',duration:5.6,scroll:['question',0,1],still:.6,optics:.12,
   from:[720,480,1.24,3,0,-.5,52],to:[720,480,1.29,0,0,0,52]}
 ],
 css:`
 html{scroll-behavior:auto!important;scrollbar-width:none}::-webkit-scrollbar{display:none}
 *,*::before,*::after{animation:none!important;transition:none!important}
 #hear,#year,#tip{display:none!important}
 .ev{opacity:1}.ev>.spot,.ev>p,.ev figure>*{transform:none!important}
 #river polyline{stroke-dashoffset:0}#river rect{opacity:1}
 #title h1{font-size:29px;font-weight:450;letter-spacing:-.025em}
 #title p{max-width:49ch;font-size:15px;line-height:1.55;color:#aaa9a5}
 #ask p{font-size:62px;font-weight:450;letter-spacing:-.045em;line-height:1.12;visibility:hidden}
 body.film-question #ask p{visibility:visible}
 .ref{visibility:hidden}button.act{display:none}.ev canvas{outline:none!important}
 html.film-paused *,html.film-paused *::before,html.film-paused *::after{animation-play-state:paused!important}
 `
};
