/* Journey is defocused once in the small background rendition, rather than
   running the original 61-tap blur on the UI thread for every movie frame. */
let canvas, gl, lens, integrate, buffer, source, memories, active=0, width=480, height=270, lastFrame=0, initialized=false;
const vertex='attribute vec2 a_position;varying vec2 v_uv;void main(){v_uv=a_position*.5+.5;gl_Position=vec4(a_position,0.,1.);}';
function program(fragment){
 const p=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s);
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 return {id:p,a:gl.getAttribLocation(p,'a_position'),u:Object.fromEntries(['u_image','u_previous','u_blend','u_resolution','u_imageResolution','u_pointer','u_zoom'].map(n=>[n,gl.getUniformLocation(p,n)]))};
}
function texture(){
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);return t;
}
function target(){const t=texture(),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return {t,f}}
function use(p,input,target){
 gl.useProgram(p.id);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(p.a);gl.vertexAttribPointer(p.a,2,gl.FLOAT,false,0,0);
 gl.bindFramebuffer(gl.FRAMEBUFFER,target?.f||null);gl.viewport(0,0,target?width:canvas.width,target?height:canvas.height);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,input);gl.uniform1i(p.u.u_image,0);
}
function frame(image,now,first=false){
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,source);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);image.close();
 const output=memories[1-active];use(integrate,source,output);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,memories[active].t);gl.uniform1i(integrate.u.u_previous,1);gl.uniform1f(integrate.u.u_blend,first?1:1-Math.exp(-Math.max(16,now-lastFrame)/650));gl.drawArrays(gl.TRIANGLES,0,3);active=1-active;lastFrame=now;
}
function draw(params){
 if(!initialized)return;
 use(lens,memories[active].t);gl.uniform2f(lens.u.u_resolution,canvas.width,canvas.height);gl.uniform2f(lens.u.u_imageResolution,width,height);gl.uniform2f(lens.u.u_pointer,params.x||0,params.y||0);gl.uniform1f(lens.u.u_zoom,params.zoom||1);gl.drawArrays(gl.TRIANGLES,0,3);
}
onmessage=async({data:d})=>{
 try{
  if(d.type==='init'){
   canvas=d.canvas;canvas.width=d.w;canvas.height=d.h;
   gl=canvas.getContext('webgl',{alpha:false,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:false});if(!gl)throw Error('WebGL unavailable');
   lens=program(await(await fetch(new URL('./lens.frag',import.meta.url))).text());
   integrate=program('precision mediump float;varying vec2 v_uv;uniform sampler2D u_image;uniform sampler2D u_previous;uniform float u_blend;void main(){gl_FragColor=mix(texture2D(u_previous,v_uv),texture2D(u_image,v_uv),u_blend);}');
   buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   source=texture();memories=[target(),target()];frame(d.image,0,true);initialized=true;draw({zoom:1});postMessage({type:'ready'});
  }else if(d.type==='resize'){canvas.width=d.w;canvas.height=d.h;draw(d)}
  else if(d.type==='frame'){if(initialized)frame(d.image,d.time);else d.image.close()}
  else if(d.type==='draw')draw(d);
 }catch(error){d.image?.close();postMessage({type:'fallback',message:error.message});}
};
