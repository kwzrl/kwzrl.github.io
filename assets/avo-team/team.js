import { cursor } from './cursor.js';
// TeamStage from avogram-waitlist: colors and drift paths kept, stills dropped.
// The frames stay as empty placeholders: left, top, width, rotation.
const frames = [
  [4, 10, 40, -3],
  [50, 4, 42, 2],
  [55, 46, 38, -2],
  [6, 52, 36, 3],
];
const teammates = [
  {name:'Mara', color:'#FF6A5F', text:'#210b09', x:19, y:32, phase:0},
  {name:'Jonas', color:'#46C2A0', text:'#04140f', x:73, y:46, phase:2.4},
  {name:'Noor', color:'#9C8CFB', text:'#100b26', x:32, y:65, phase:4.1},
];
class AvoTeam extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({mode:'open'});
    const cursorMarkup = (person, visitor = false) => `<div class="cursor ${visitor ? 'visitor' : 'teammate'}" style="--color:${person.color};--text:${person.text}" aria-hidden="true"><div class="arrow">${cursor}</div><div class="pill">${person.name}</div></div>`;
    root.innerHTML = `<link rel="stylesheet" href="${new URL('./team.css?v=container-fix-2',import.meta.url).href}">
      <div class="stage" role="img" aria-label="A shared board with four empty frames and the cursors of Mara, Jonas and Noor. Move your mouse over the board to join as You.">
        <div class="canvas">
          ${frames.map(([x,y,w,rotation])=>`<div class="frame" style="left:${x}%;top:${y}%;width:${w}%;--rotation:${rotation}deg"></div>`).join('')}
        </div>
        ${teammates.map(person=>cursorMarkup(person)).join('')}
        ${cursorMarkup({name:'You',color:'var(--team-you, #1c1c1e)',text:'var(--team-you-text, #ffffff)'},true)}
      </div>`;
    const stage = root.querySelector('.stage');
    const visitor = root.querySelector('.visitor');
    const tracking = this.hasAttribute('track-container') ? this.closest('[data-cursor-showcase]') : stage;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    const states = [...root.querySelectorAll('.cursor')].map(el=>({el,arrow:el.querySelector('.arrow'),pill:el.querySelector('.pill'),x:0,y:0,lx:0,ly:0,ready:false}));
    let width=0,height=0,size=23,raf=0,last=0,time=0,visible=false,inside=false,pressed=false;
    const target={x:0,y:0};
    const place = (state,x,y,dt,scale=1,snap=false) => {
      const ax=snap||!state.ready?1:1-Math.exp(-dt*24);
      const lx=snap||!state.ready?1:1-Math.exp(-dt*12);
      const old=state.lx;
      state.x+=(x-state.x)*ax;state.y+=(y-state.y)*ax;
      state.lx+=(x-state.lx)*lx;state.ly+=(y-state.ly)*lx;
      const tilt=snap?0:Math.max(-16,Math.min(16,(state.lx-old)*2));
      state.arrow.style.transform=`translate(${state.x}px,${state.y}px) scale(${scale})`;
      state.pill.style.transform=`translate(${state.lx+size*.9}px,${state.ly+size*.2+6}px) rotate(${tilt}deg) scale(${scale})`;
      state.ready=true;
    };
    const paint = dt => {
      const travel=Math.min(1,width/1000);
      teammates.forEach((person,i)=>{
        const t=time+person.phase;
        const dx=motion.matches?0:(Math.sin(t*.42)*92+Math.sin(t*1.6+1)*20)*travel;
        const dy=motion.matches?0:(Math.cos(t*.35)*66+Math.sin(t*1.25)*16)*travel;
        const x=Math.max(8,Math.min(width-states[i].pill.offsetWidth-size-8,width*person.x/100+dx));
        const y=Math.max(8,Math.min(height-42,height*person.y/100+dy));
        const dip=!motion.matches&&t%6.3>3&&t%6.3<3.16 ? .9 : 1;
        place(states[i],x,y,dt,dip,motion.matches);
      });
      if(inside)place(states[3],target.x,target.y,dt,pressed ? .92 : 1);
    };
    const tick = now => {
      if (motion.matches || document.hidden) { sync(); return; }
      const dt=last?Math.min(.05,(now-last)/1000):1/60;last=now;time+=dt;
      paint(dt);raf=requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(raf);last=0;
      if(!fine.matches){inside=false;visitor.classList.remove('visible');}
      paint(1/60);
      if(visible&&!document.hidden&&!motion.matches)raf=requestAnimationFrame(tick);
    };
    this.resize = new ResizeObserver(()=>{
      width=stage.clientWidth;height=stage.clientHeight;
      size=parseFloat(getComputedStyle(stage).getPropertyValue('--cursor-size'))||23;
      paint(1/60);
    });
    this.resize.observe(stage);
    this.visibility = new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();});
    this.visibility.observe(this);
    tracking.addEventListener('pointermove',event=>{
      if (!this.getClientRects().length) return;
      if(event.pointerType==='touch'||!fine.matches)return;
      const rect=stage.getBoundingClientRect();
      target.x=event.clientX-rect.left;target.y=event.clientY-rect.top;
      if(!inside){states[3].ready=false;place(states[3],target.x,target.y,1/60,1,true);}
      if(motion.matches) place(states[3],target.x,target.y,1/60,1,true);
      inside=true;visitor.classList.add('visible');
    });
    tracking.addEventListener('pointerleave',()=>{inside=false;pressed=false;visitor.classList.remove('visible');});
    tracking.addEventListener('pointerdown',event=>{if(event.pointerType==='mouse')pressed=true;});
    const release=()=>{pressed=false;};
    window.addEventListener('pointerup',release);
    document.addEventListener('visibilitychange',sync);
    motion.addEventListener('change',sync);fine.addEventListener('change',sync);
    this.cleanup=()=>{cancelAnimationFrame(raf);window.removeEventListener('pointerup',release);document.removeEventListener('visibilitychange',sync);motion.removeEventListener('change',sync);fine.removeEventListener('change',sync);};
  }
  disconnectedCallback(){this.cleanup?.();this.resize?.disconnect();this.visibility?.disconnect();}
}
customElements.define('avo-team',AvoTeam);
