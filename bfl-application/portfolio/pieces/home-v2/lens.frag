precision highp float;
varying vec2 v_uv;
uniform sampler2D u_image;
uniform vec2 u_resolution;
uniform vec2 u_imageResolution;
uniform vec2 u_pointer;
uniform float u_zoom;
vec2 coverUV(vec2 uv){
 float screen=u_resolution.x/u_resolution.y, image=u_imageResolution.x/u_imageResolution.y;
 vec2 fit=screen<image?vec2(screen/image,1.):vec2(1.,image/screen);
 return (uv-.5)*fit+.5;
}
vec3 sampleScene(vec2 uv,vec2 offset){
 return vec3(texture2D(u_image,clamp(uv+offset,0.,1.)).r,texture2D(u_image,clamp(uv,0.,1.)).g,texture2D(u_image,clamp(uv-offset,0.,1.)).b);
}
void main(){
 vec2 dir=v_uv-.5;dir.x*=u_resolution.x/u_resolution.y;
 float r=length(dir);vec2 radial=normalize(dir+1.e-5);
 vec2 c=(coverUV(v_uv)-.5)/u_zoom;
 c*=1.-.1*r*r;
 vec2 uv=c+.5+u_pointer;
 float fringe=smoothstep(.45,1.,r);
 uv-=radial*fringe*fringe*.01;
 vec3 base=sampleScene(uv,radial*fringe*.008);
 // The footage is a source of light, with room in the highlights for the type.
 base=pow(base,vec3(1.08))*.88;
 float leak=1.-smoothstep(0.,.15,gl_FragCoord.y/u_resolution.y);
 vec3 light=vec3(1.,.85,.6)*leak*.55;
 vec3 color=min(base/max(1.-light,vec3(.0001)),vec3(1.));
 // A filmic shoulder holds bright clouds below the type without crushing blacks.
 float brightness=dot(color,vec3(.2126,.7152,.0722));
 color/=1.+max(0.,brightness-.25)*1.1;
 gl_FragColor=vec4(color,1.);
}
