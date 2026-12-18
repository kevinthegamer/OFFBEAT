import * as T from 'three'
import {FullScreenQuad} from '../../../court/vendor/Pass.js'

// One offscreen scene, one composite. Keep the TV signal behind text and input.
export function signal(renderer,scene,camera){
 const size=new T.Vector2()
 const buffer=new T.WebGLRenderTarget(1,1,{colorSpace:T.SRGBColorSpace,samples:2,depthBuffer:true})
 const mat=new T.ShaderMaterial({
  uniforms:{frame:{value:buffer.texture},size:{value:size}},
  depthTest:false,depthWrite:false,
  vertexShader:`
   varying vec2 tex;
   void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
   uniform vec2 size;
   uniform sampler2D frame;
   varying vec2 tex;
   float grit(vec2 p){
    vec3 a=fract(vec3(p.xyx)*vec3(.11369,.13787,.09987));
    a+=dot(a,a.yzx+19.19);
    return fract((a.x+a.y)*a.z);
   }
   void main(){
    vec2 px=1./size;
    vec3 src=texture2D(frame,tex).rgb;
    vec3 blend=(texture2D(frame,tex+px*vec2(1.,.28)).rgb+
                texture2D(frame,tex-px*vec2(1.,.28)).rgb)*.5;
    vec3 color=sRGBTransferOETF(vec4(mix(src,blend,.26),1.)).rgb;
    // Warm shoulders and a touch of plum in the toe of the curve.
    float l=dot(color,vec3(.29,.57,.14));
    color=mix(vec3(l),color,1.008);
    color=(color-.4)*1.056+.399;
    color=color*vec3(1.018,.985,.939)+vec3(.019,.003,.036)*(1.-smoothstep(.0,.54,l));
    vec2 xy=gl_FragCoord.xy;
    float pitch=clamp(floor(size.y/250.+.5),3.,5.);
    float raster=cos(6.2831853*xy.y/pitch);
    float grain=grit(floor(xy))-.5;
    float weave=grit(floor(xy/vec2(pitch*1.15,pitch)))-.5;
    color*=1.+raster*.083+grain*.035+weave*.032;
    color+=grain*.010;
    vec2 nd=tex*2.-1.;
    color*=1.-.086*dot(nd,nd);
    gl_FragColor=vec4(color,1.);
   }`
 })
 const out=new FullScreenQuad(mat)
 return function present(){
  renderer.getDrawingBufferSize(size)
  if(buffer.width!==size.x||buffer.height!==size.y)buffer.setSize(size.x,size.y)
  renderer.setRenderTarget(buffer)
  renderer.render(scene,camera)
  renderer.setRenderTarget(null)
  out.render(renderer)
 }
}
