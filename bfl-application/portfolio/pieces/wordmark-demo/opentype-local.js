// These are the exact Elsie outlines already exported by this lab. The film only
// needs getPaths at the lab's canonical size/origin, so no remote font parser is needed.
window.opentype={load(path,done){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.style.cssText='position:absolute;width:0;height:0';document.body.append(svg);
  const paths=window.MARK.smooth.glyphs.map(g=>{
    const p=document.createElementNS(ns,'path');p.setAttribute('d',g.d);svg.append(p);const b=p.getBBox();
    return {toPathData:()=>g.d,getBoundingBox:()=>({x1:b.x,y1:b.y,x2:b.x+b.width,y2:b.y+b.height})};
  });svg.remove();done(null,{getPaths:()=>paths});
}};
