import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js?v=final-r6';
import {raisedType} from './typeface.js?v=final-r6';
import {M,PP,PLATEN} from '../v2-maschine/model.js?v=final-r6';
export function surfaceTexture(kind,size=256){
  const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d'),im=g.createImageData(size,size);let seed=17;
  const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=(y*size+x)*4;let v=128+(random()-.5)*28;
    if(kind==='ribbon')v=85+Math.sin(x*Math.PI)*18+Math.sin(y*Math.PI*.5)*22+(random()-.5)*26;
    if(kind==='steel')v=128+Math.sin(y*.34)*9+(random()-.5)*9;
    if(kind==='rubber')v=128+(random()-.5)*48;
    im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;
  }g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(kind==='steel'?1:4,kind==='steel'?5:4);return t;
}
export function dress(machine){
  const {root,carriage,platenGroup}=machine;
  const peel=surfaceTexture('paint'),rubber=surfaceTexture('rubber'),steel=surfaceTexture('steel'),weave=surfaceTexture('ribbon');
  Object.assign(M.lacquer,{color:new THREE.Color(0x101715),roughness:.27,clearcoat:1,clearcoatRoughness:.14,bumpMap:peel,bumpScale:.006,envMapIntensity:1});
  Object.assign(M.chrome,{roughness:.19,bumpMap:steel,bumpScale:.0018,envMapIntensity:1.05});
  Object.assign(M.steel,{roughness:.32,bumpMap:steel,bumpScale:.003,envMapIntensity:.85});
  Object.assign(M.darkSteel,{color:new THREE.Color(0x353c3a),roughness:.38});
  Object.assign(M.rubber,{bumpMap:rubber,bumpScale:.018,roughness:.92});
  M.felt.bumpMap=weave;M.felt.bumpScale=.035;
  const screw=(x,y,z,parent=root)=>{
    const g=new THREE.Group(),head=new THREE.Mesh(new THREE.CylinderGeometry(.16,.18,.08,20),M.steel);
    const slot=new THREE.Mesh(new THREE.BoxGeometry(.23,.012,.035),new THREE.MeshStandardMaterial({color:0x101212,roughness:.9}));slot.position.y=.045;slot.rotation.y=.35;g.add(head,slot);g.position.set(x,y,z);parent.add(g);return g;
  };
  for(const sx of [-1,1]){
    for(const z of [-8,11]){const foot=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.2,.7,24),M.rubber);foot.position.set(sx*14,.05,z);root.add(foot)}
    for(const z of [-8.7,-1])screw(sx*14,10.65,z);
    const inset=new THREE.Mesh(new THREE.TorusGeometry(1.78,.035,6,64),M.darkSteel);inset.rotation.x=Math.PI/2;inset.position.set(sx*13.4,11.31,-5.6);root.add(inset);
    const boss=new THREE.Mesh(new THREE.CylinderGeometry(.42,.46,.12,32),M.chrome);boss.position.set(sx*13.4,11.36,-5.6);root.add(boss);screw(sx*13.4,11.46,-5.6);
    // Fine seams break up the large shoulders without painting noise onto them.
    const seam=new THREE.Mesh(new THREE.BoxGeometry(.035,.035,8),M.well);seam.position.set(sx*10.15,10.6,-5);root.add(seam);
  }
  // Replace the solid illustrative guide with a real open fork: ink and paper are
  // visible through its throat, and each cheek has a highlight, bevel and fastener.
  for(const child of [...root.children])if(child.userData.printGuide)root.remove(child);
  const guideMetal=new THREE.MeshStandardMaterial({color:0xb8c1bc,metalness:.72,roughness:.27,envMapIntensity:1.15,bumpMap:steel,bumpScale:.001});
  const fork=new THREE.Group();fork.position.set(0,PP.y-.52,PP.z+.21);
  for(const sx of [-1,1]){
    const cheek=new THREE.Mesh(new RoundedBoxGeometry(.15,.83,.14,3,.035),guideMetal);cheek.position.set(sx*.49,0,0);cheek.rotation.z=-sx*.11;fork.add(cheek);
    const shoe=new THREE.Mesh(new RoundedBoxGeometry(.34,.1,.2,3,.025),guideMetal);shoe.position.set(sx*.43,-.38,0);fork.add(shoe);
    const pin=new THREE.Mesh(new THREE.CylinderGeometry(.095,.095,.07,20),M.steel);pin.rotation.x=Math.PI/2;pin.position.set(sx*.49,-.23,.11);fork.add(pin);
  }
  const bridge=new THREE.Mesh(new RoundedBoxGeometry(1.1,.12,.19,3,.025),guideMetal);bridge.position.y=-.44;fork.add(bridge);root.add(fork);
  const vibrator=new THREE.Group();vibrator.position.set(0,PP.y-.67,PP.z+.09);
  const band=new THREE.Mesh(new THREE.PlaneGeometry(4,.51,16,2),new THREE.MeshStandardMaterial({color:0x101116,roughness:.96,bumpMap:weave,bumpScale:.015,side:THREE.DoubleSide}));band.castShadow=true;vibrator.add(band);
  for(const sx of [-1,1]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.1,.8,.07),M.steel);leg.position.set(sx*1.28,-.35,.025);vibrator.add(leg)}root.add(vibrator);
  const bell=new THREE.Group();bell.position.set(16.2,14,-7.2);
  const brass=new THREE.MeshStandardMaterial({color:0x9d7951,metalness:.88,roughness:.24});
  const cup=new THREE.Mesh(new THREE.SphereGeometry(.67,40,20,0,Math.PI*2,0,Math.PI*.52),brass);cup.castShadow=true;bell.add(cup);
  const lip=new THREE.Mesh(new THREE.TorusGeometry(.67,.025,8,48),brass);lip.rotation.x=Math.PI/2;bell.add(lip);
  const pin=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.45,10),M.steel);pin.position.y=.65;bell.add(pin);
  const clapper=new THREE.Mesh(new THREE.SphereGeometry(.16,12,10),M.steel);clapper.position.set(-.83,.12,.12);bell.add(clapper);
  const post=new THREE.Mesh(new THREE.CylinderGeometry(.13,.22,2.4,16),M.darkSteel);post.position.y=-1.2;bell.add(post);
  const mount=new THREE.Mesh(new THREE.CylinderGeometry(.43,.48,.12,24),M.steel);mount.position.y=-2.43;bell.add(mount);
  const clapperArm=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,2.2,8),M.steel);clapperArm.position.set(-.68,-1,.12);clapperArm.rotation.z=-.12;bell.add(clapperArm);root.add(bell);
  // Machined glyphs on each metal slug, as raised dark faces. No photo textures.
  const slugMetal=new THREE.MeshStandardMaterial({color:0x626e67,metalness:.88,roughness:.32,envMapIntensity:.7,bumpMap:steel,bumpScale:.0018});
  const typeFace=new THREE.MeshStandardMaterial({color:0x19231c,metalness:.6,roughness:.44}),typeSide=new THREE.MeshStandardMaterial({color:0x9ca99e,metalness:.95,roughness:.26});
  for(const [ch,g]of machine.typebars){
    const slug=g.children[1];slug.material=slugMetal;
    const face=raisedType(ch,[typeFace,typeSide]);face.position.set(0,0,slug.position.z+.18);g.add(face);
  }
  machine.vibrator=vibrator;machine.bell=bell;machine.clapper=clapper;machine.fork=fork;
  return {vibrator,bell,fork};
}
