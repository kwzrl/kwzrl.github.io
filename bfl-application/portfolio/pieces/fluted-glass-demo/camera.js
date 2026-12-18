import{film,project,mix,ramp}from'./film.js';
import{source}from'./source.js';
const iframe=document.querySelector('iframe'),rig=document.querySelector('#rig');
const page=await source(iframe);
const signature={shape:'bars',angle:0,frequency:28,softness:0,waveAmplitude:.155,waveFrequency:1.5,speed:0,refraction:.9,aberration:.1,edges:'mirror',lightAngle:84,highlight:.23,highlightSoftness:1,highlightColor:'#ffffff',dim:.05};
const shots=[
  {name:'A line of light',duration:3.6,video:'violet-lightfall-hiker',uv:[.48,.36],start:1.5,props:{frequency:24,highlight:.32},from:[-30,0,4.2,45,-16,-9],to:[35,0,3.3,31,-7,-4]},
  {name:'Violet refraction',duration:3.6,video:'violet-lightfall-hiker',uv:[.5,.5],start:2.2,props:{frequency:28},from:[-45,0,1.9,37,13,7],to:[35,0,1.58,25,5,3]},
  {name:'The glass comes into focus',duration:4.2,video:'golden-parade',uv:[.49,.47],start:2.1,refract:true,props:{frequency:20,highlight:.29},from:[-55,0,2.1,39,-13,-7],to:[35,0,1.65,26,-5,-3]},
  {name:'A golden edge',duration:3.2,video:'golden-parade',uv:[.44,.45],start:3.8,props:{frequency:14,aberration:.6,refraction:1.7,highlight:.36,lightAngle:67},from:[-18,0,3.3,44,13,8],to:[26,0,2.8,29,6,3]},
  {name:'Silver flutes',duration:3.4,video:'samurai-hillside-clouds-bw',uv:[.5,.4],start:2,props:{frequency:24,refraction:1.25,highlight:.34,lightAngle:70},from:[-45,0,2.1,40,-14,-8],to:[38,0,1.75,27,-6,-3]},
  {name:'The surface bends',duration:3.9,video:'violet-lightfall-hiker',uv:[.49,.47],start:3.1,waves:true,props:{shape:'waves',frequency:13,softness:.55,waveAmplitude:.09,waveFrequency:1.2,speed:.11,refraction:1.6,aberration:.32,highlight:.26,lightAngle:50},from:[-35,0,2.3,38,12,6],to:[30,0,1.85,24,5,2]},
  {name:'Amber, divided',duration:3.2,video:'sailboat-amber-sunset',uv:[.5,.43],start:1.5,props:{frequency:15,refraction:1.3,highlight:.28,lightAngle:72},from:[-45,0,1.8,34,-12,-6],to:[35,0,1.5,22,-4,-2]},
  {name:'The signature',duration:4,video:'golden-parade',uv:[.5,.48],start:5,props:{frequency:28,highlight:.19},from:[-18,0,1.5,30,9,4],to:[15,0,1.3,15,3,1]},
  {name:'Light, through glass',duration:4,end:true}
];
let index=-1,active=false,currentVideo,lastProps,lastTime=0;
Object.values(page.players).forEach(v=>v.addEventListener('seeked',()=>{if(v===currentVideo&&lastProps)page.demo.paint(lastProps,lastTime)}));
function play(value){active=value;Object.values(page.players).forEach(v=>{if(value&&v===currentVideo){v.playbackRate=.6;v.play().catch(()=>{});}else v.pause()})}
film({shots,onActive:play,render(s,t,{index:i,time,reduced}){
  document.querySelector('#end').style.visibility=s.end?'visible':'hidden';rig.style.visibility=s.end?'hidden':'visible';document.querySelector('.optics').hidden=!!s.end;
  if(i!==index){
    index=i;Object.values(page.players).forEach(v=>v.pause());
    if(!s.end){currentVideo=page.players[s.video];currentVideo.currentTime=s.start;page.demo.setVideo(currentVideo);if(active&&!reduced){currentVideo.playbackRate=.6;currentVideo.play().catch(()=>{});}}else currentVideo=null;
  }
  if(s.end)return;
  const props={...signature,...s.props};
  if(s.refract)props.refraction=mix(.02,1.3,ramp(t,.1,.84));
  if(s.waves)props.waveAmplitude=mix(.025,.12,ramp(t,.05,.9));
  lastProps=props;lastTime=reduced?4:time;page.demo.paint(props,lastTime);
  project(rig,{x:s.uv[0]*1440,y:s.uv[1]*1000},s.from,s.to,t);
}});
