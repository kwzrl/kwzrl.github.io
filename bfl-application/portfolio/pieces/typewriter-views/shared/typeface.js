import * as THREE from 'three';
// Trace the already-loaded local font into closed contours. The result is actual
// raised printing type: dark ink on the face, bare metal down the sidewalls.
// This keeps the original letterforms without a second font/parser dependency.
export function raisedType(ch,materials){
  const w=192,h=288,c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='700 136px "Courier Prime"';ctx.fillText(ch.toUpperCase(),w/2,124);ctx.fillText(ch,w/2,260);
  const rgba=ctx.getImageData(0,0,w,h).data,solid=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&rgba[(y*w+x)*4+3]>100;
  const edges=new Map(),stride=w+1,point=(x,y)=>y*stride+x;
  function edge(x,y,u,v){const k=point(x,y);if(!edges.has(k))edges.set(k,[]);edges.get(k).push(point(u,v));}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(solid(x,y)){
    if(!solid(x,y-1))edge(x,y,x+1,y);if(!solid(x+1,y))edge(x+1,y,x+1,y+1);
    if(!solid(x,y+1))edge(x+1,y+1,x,y+1);if(!solid(x-1,y))edge(x,y+1,x,y);
  }
  const path=new THREE.ShapePath();
  while(edges.size){
    const first=edges.keys().next().value,loop=[];let current=first,guard=0;
    do{loop.push([current%stride,Math.floor(current/stride)]);const list=edges.get(current);if(!list?.length)break;const next=list.pop();if(!list.length)edges.delete(current);current=next;}while(current!==first&&guard++<10000);
    if(loop.length<4)continue;
    // Remove the collinear raster runs. At this scale the remaining contour
    // is finer than the pixels in a full-size macro, including small counters.
    const simple=loop.filter((p,i)=>{const a=loop[(i+loop.length-1)%loop.length],b=loop[(i+1)%loop.length];return(p[0]-a[0])*(b[1]-p[1])!==(p[1]-a[1])*(b[0]-p[0]);});
    simple.forEach(([x,y],i)=>{const xx=(x/w-.5)*.31,yy=(.5-y/h)*.47;i?path.lineTo(xx,yy):path.moveTo(xx,yy)});path.currentPath.closePath();
  }
  const shape=path.toShapes(true),geometry=new THREE.ExtrudeGeometry(shape,{depth:.027,bevelEnabled:true,bevelSize:.0025,bevelThickness:.003,bevelSegments:1,curveSegments:2});
  const mesh=new THREE.Mesh(geometry,materials);mesh.scale.x=-1;mesh.castShadow=true;return mesh;
}
