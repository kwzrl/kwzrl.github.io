// The opening: night in the Kalahari, where the first story on this page is told. A flat horizon, one umbrella thorn
// tree, and above it half the screen of sky with the Milky Way rising from its bright, dusty core. As the page scrolls,
// the camera tilts slowly up, the land sinks out of view and more and more stars come out; then the night dims and
// the river appears beneath it. Everything is drawn here, no pictures: land and tree as silhouettes, stars at infinity.
// night(canvas, still) -> frame(ms, p) -> how far along it is, 0..1; p 0..1 scrolled.
function night(cv, still) {
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl) { cv.remove(); return () => 1 }
  const compile = (vs, fs) => {
    const p = gl.createProgram()
    for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, src); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h) }
    gl.linkProgram(p); return p
  }
  const F = 1.7                                                           // focal length in half screen heights: about 61 degrees top to bottom

  // vectors
  const add = (a, b) => a.map((x, i) => x + b[i]), mul = (a, k) => a.map(x => x * k)
  const norm = a => mul(a, 1 / Math.hypot(...a))
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
  const sm = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t) }
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random())
  const dir = (az, el) => [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)]   // azimuth from straight ahead, elevation

  // the Milky Way: its core low over the horizon left of the tree, its band arching up overhead
  const CORE = dir(-0.32, 0.13), NB = norm(cross(CORE, dir(0.55, 1.3))), E2 = cross(NB, CORE)
  const v3 = a => `vec3(${a.map(x => x.toFixed(4)).join(',')})`

  const land = compile(`#version 300 es
  void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`, `#version 300 es
  precision highp float;
  uniform vec2 uR; uniform float uD,uPitch,uOut,uFade,uTree;
  out vec4 o;
  const float F=${F.toFixed(2)};
  const vec3 CORE=${v3(CORE)}, NB=${v3(NB)};
  float h1(float x){return fract(sin(x*127.1)*43758.5);}
  float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
  float fb1(float x){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n1(x);x*=2.03;a*=.5;}return s;}
  float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
  float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
    return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
  float fb3(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n3(p);p*=2.02;a*=.5;}return s;}
  // an umbrella thorn: a leaning trunk, a few limbs, a flat wide crown with ragged edges; p in radians from its foot
  float tree(vec2 p,float px){
    float x=p.x+p.y*.06;
    float s=(1.-smoothstep(0.,px,abs(x)-(.0042-p.y*.012)))*step(-.03,p.y)*step(p.y,.085);
    for(int i=0;i<5;i++){float fi=float(i), ax=(fi-2.)*.05+sin(fi*3.1)*.012, t=clamp((p.y-.06)/(.1),0.,1.);
      s=max(s,(1.-smoothstep(0.,px,abs(x-mix(0.,ax,t))-(.0022-.0012*t)))*step(.06,p.y)*step(p.y,.16));}
    vec2 c=vec2(x-.005,p.y-.165)/vec2(.16,.03);
    float edge=.82+.3*fb1(atan(c.y,c.x)*5.+3.)-.12*fb1(x*60.);
    float e=length(c)-edge, aa=fwidth(e), crown=(1.-smoothstep(-aa,aa,e))*step(-.95,c.y*1.6+abs(c.x)*.4);
    return max(s,crown*(1.-step(.7,fb1(x*140.+9.))*.6*smoothstep(.75,1.,length(c)/edge)));   // a few gaps near the rim
  }
  void main(){
    vec2 px=vec2(gl_FragCoord.x/uD,uR.y-gl_FragCoord.y/uD);
    vec2 q=vec2(px.x-uR.x*.5,uR.y*.5-px.y)/(uR.y*.5);
    vec3 f=normalize(vec3(q,-F)); float c=cos(uPitch),s=sin(uPitch);
    vec3 d=vec3(f.x,f.y*c-f.z*s,f.y*s+f.z*c);                            // tilted up by the pitch
    float el=asin(clamp(d.y,-1.,1.)), az=atan(d.x,-d.z), pxr=1./(F*uR.y*.5);
    // the sky: deep blue overhead, a pale band of dust over the horizon, the last warmth of dusk far to the west
    vec3 sky=mix(vec3(.003,.005,.012),vec3(.0002,.0003,.0009),smoothstep(0.,.7,el));
    sky+=vec3(.012,.011,.01)*exp(-max(el,0.)/.035)+vec3(.03,.012,.004)*exp(-max(el,0.)/.05)*exp(-pow((az+1.)/.45,2.));
    sky+=vec3(.002,.005,.003)*exp(-pow((el-.1)/.05,2.));                  // a trace of green airglow
    // the Milky Way: a soft band, brighter and wider at the core, cut by dark lanes of dust
    float bd=dot(d,NB), core=exp(-pow(acos(clamp(dot(d,CORE),-1.,1.))/.45,2.));
    float w=.1+.12*core, band=exp(-bd*bd/(w*w));
    float cloud=fb3(d*7.)*.7+fb3(d*19.)*.3, lane=exp(-pow((bd+.012+.03*(fb3(d*5.)-.5))/(.018+.02*core),2.));
    float mw=band*(.35+.9*cloud)*(1.-.85*lane*smoothstep(.3,.6,cloud+core*.3))*(.5+1.6*core);
    sky+=mix(vec3(.55,.62,.8),vec3(1.,.82,.6),core)*mw*.06*uOut;
    // the land: low distant hills, a dark plain, the tree
    float hz=.006+.018*fb1(az*4.+1.)+.01*fb1(az*13.);
    float ground=smoothstep(-pxr,pxr,hz-el);
    float t=tree(vec2(az-uTree,el+.004),pxr);
    float solid=max(ground,t);
    vec3 dirt=mix(vec3(.0003,.0003,.0004),vec3(.003,.0028,.003),exp(-max(hz-el,0.)/.02));   // haze lifts the far plain a little
    vec3 col=mix(sky,mix(dirt,vec3(.0002,.0002,.0003),t),solid);
    col=1.-exp(-col*1.6); col=sqrt(col);
    o=vec4(col*uFade, max(solid,max(col.r,max(col.g,col.b)))*uFade);      // valid premultiplied colour; the land hides the stars behind it
  }`)

  const stars = compile(`#version 300 es
  precision highp float;
  layout(location=0) in vec4 a; // direction in the sky, seed
  layout(location=1) in vec3 m; // brightness, unused, delay
  uniform vec2 uR; uniform float uD,uP,uOut,uPitch;
  out vec4 c;
  void main(){
    float cp=cos(uPitch),sp=sin(uPitch);
    vec3 v=vec3(a.x,a.y*cp+a.z*sp,-a.y*sp+a.z*cp);                         // into the camera; stars are at infinity
    vec2 from=vec2(uR.x*.5+${F.toFixed(2)}*v.x/-v.z*uR.y*.5, uR.y*.5-${F.toFixed(2)}*v.y/-v.z*uR.y*.5);
    float seen=step(v.z,0.)*step(-20.,from.x)*step(from.x,uR.x+20.)*step(-20.,from.y)*step(from.y,uR.y+20.);
    float out_=smoothstep(fract(a.w*3.7),fract(a.w*3.7)+.08,uOut);       // more come out the longer you look up
    float low=smoothstep(0.,.18,a.y);                                    // dimmed by the thick air near the horizon
    float b=m.x*out_*seen*low*(1.-smoothstep(.46+m.z*.08,.56+m.z*.1,uP));    // then they go out with the night, a few at a time
    float hue=fract(a.w*29.);                                            // blue-white, white, a few yellow and orange suns
    vec3 tint=hue<.15?vec3(.75,.85,1.):hue>.88?vec3(1.,.78,.55):hue>.7?vec3(1.,.93,.8):vec3(.92,.95,1.);
    c=vec4(tint*b,b);
    gl_PointSize=(.9+m.x*2.4)*uD;
    gl_Position=seen>0.?vec4(from.x/uR.x*2.-1.,1.-from.y/uR.y*2.,0.,1.):vec4(2.,2.,0.,1.);
  }`, `#version 300 es
  precision mediump float; in vec4 c; out vec4 o;
  void main(){float d=length(gl_PointCoord-.5);o=c*(1.-smoothstep(0.,.5,d));}`)
  const U = (p, n) => (p.u ??= {})[n] ??= gl.getUniformLocation(p, n)          // looked up once

  // stars: the whole sky, and half again along the Milky Way, crowding towards its core
  const N = innerWidth <= 820 ? 20000 : 50000, A = new Float32Array(N * 4), B = new Float32Array(N * 3)
  for (let i = 0; i < N; i++) {
    let v = [0, -1, 0]
    while (v[1] < 0) {                                                   // only the sky above the ground
      if (i % 2) v = norm([gauss(), gauss(), gauss()])
      else {
        const th = i % 4 ? gauss() * 0.7 : Math.random() * Math.PI * 2, wide = 0.05 + 0.1 * Math.exp(-th * th / 0.25)
        v = norm(add(add(mul(CORE, Math.cos(th)), mul(E2, Math.sin(th))), mul(NB, gauss() * wide)))
      }
    }
    A.set([...v, Math.random()], i * 4); B.set([Math.min(1, 0.08 + Math.pow(Math.random(), 7) * 1.6), Math.random(), Math.random()], i * 3)
  }
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao)
  for (const [loc, n, d] of [[0, 4, A], [1, 3, B]]) { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0) }
  const size = () => { const d = Math.min(1.5, devicePixelRatio); cv.width = innerWidth * d; cv.height = innerHeight * d }
  let drawn = -1                                                         // nothing moves unless the camera does: draw only then
  size(); addEventListener('resize', () => { size(); drawn = -1 })

  let gone = false, cur = 0, vel = 0, last = 0
  return function frame(ms, p) {
    // the camera has some weight: scrolling sets where it should look, it follows smoothly
    const dt = Math.min(0.05, Math.max(0, (ms - last) / 1000)), first = !last; last = ms
    if (still || first) cur = p                                       // a page that opens scrolled down starts where it is
    else { vel += (6 * (p - cur) - 4.9 * vel) * dt; cur += vel * dt }
    const away = p >= 1 && cur > 0.995
    cv.style.visibility = away ? 'hidden' : 'visible'
    if (away && gone) return cur
    gone = away
    if (Math.abs(cur - drawn) < 1e-5 && Math.abs(p - cur) < 1e-5) return cur
    drawn = cur
    const d = cv.width / innerWidth
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    if (away) return cur
    const look = sm(0, 0.52, cur), pitch = 0.12 + 1.05 * look, out = 0.35 + 0.8 * look   // slowly up, from the horizon to high overhead
    gl.enable(gl.BLEND)
    gl.useProgram(stars); gl.bindVertexArray(vao); gl.blendFunc(gl.ONE, gl.ONE)
    gl.uniform2f(U(stars, 'uR'), innerWidth, innerHeight); gl.uniform1f(U(stars, 'uD'), d); gl.uniform1f(U(stars, 'uP'), cur)
    gl.uniform1f(U(stars, 'uPitch'), pitch); gl.uniform1f(U(stars, 'uOut'), out)
    gl.drawArrays(gl.POINTS, 0, N)
    gl.useProgram(land); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.uniform2f(U(land, 'uR'), innerWidth, innerHeight); gl.uniform1f(U(land, 'uD'), d); gl.uniform1f(U(land, 'uPitch'), pitch); gl.uniform1f(U(land, 'uOut'), out); gl.uniform1f(U(land, 'uTree'), Math.max(0.05, Math.min(0.42, Math.atan(innerWidth / innerHeight / F) - 0.17)))   // right of centre, crown inside the screen
    gl.uniform1f(U(land, 'uFade'), 1 - sm(0.48, 0.66, cur))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    return cur
  }
}
