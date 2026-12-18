import * as THREE from 'three';
// A real depth buffer drives the circle of confusion. The focal subject stays crisp;
// the type basket, near key rims and distant paper fall away at their actual distances.
export class Lens {
  constructor(renderer){
    this.renderer=renderer;this.target=new THREE.WebGLRenderTarget(1,1,{depthBuffer:true,type:THREE.HalfFloatType});
    this.target.samples=4;
    this.target.depthTexture=new THREE.DepthTexture(1,1,THREE.UnsignedIntType);
    this.scene=new THREE.Scene();this.camera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
    this.material=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{
      image:{value:this.target.texture},depth:{value:this.target.depthTexture},resolution:{value:new THREE.Vector2(1,1)},near:{value:.1},far:{value:300},focus:{value:20},aperture:{value:12},mono:{value:0}},
      vertexShader:'varying vec2 uv0; void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`varying vec2 uv0;uniform sampler2D image,depth;uniform vec2 resolution;uniform float near,far,focus,aperture,mono;
      float distanceAt(vec2 uv){float d=texture2D(depth,uv).x;return near*far/(far-d*(far-near));}
      void main(){float z=distanceAt(uv0);float coc=clamp(abs(z-focus)/max(z,.01)*aperture,0.,8.);
        vec3 col=texture2D(image,uv0).rgb;float weight=1.;
        for(int i=0;i<16;i++){float a=float(i)*2.399963;float r=sqrt((float(i)+.5)/16.);vec2 p=uv0+vec2(cos(a),sin(a))*r*coc/resolution;
          float dz=distanceAt(p);float w=dz+1.<z?.35:1.;col+=texture2D(image,p).rgb*w;weight+=w;}
        col/=weight;col=mix(col,vec3(dot(col,vec3(.2126,.7152,.0722))),mono);
        float v=dot((uv0-.5)*vec2(1.,.85),(uv0-.5)*vec2(1.,.85));col*=1.-v*.48;
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
    this.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.material));
  }
  resize(w,h){this.target.setSize(w,h);this.material.uniforms.resolution.value.set(w,h)}
  render(scene,camera,focus,aperture=14,mono=false){
    const u=this.material.uniforms;u.near.value=camera.near;u.far.value=camera.far;u.focus.value=focus;u.aperture.value=aperture;u.mono.value=mono?1:0;
    this.renderer.setRenderTarget(this.target);this.renderer.render(scene,camera);this.stats={...this.renderer.info.render};this.renderer.setRenderTarget(null);this.renderer.render(this.scene,this.camera);
  }
}
