import * as T from "three";
import { lite } from "./quality.js";

// Draw the city once. The finishing pass uses that same depth buffer to
// darken small recesses around the mouldings and where objects meet the road.
export function compositor(renderer, scene, camera) {
  if (lite) return () => renderer.render(scene, camera);
  const depth = new T.DepthTexture(1, 1);
  const image = new T.WebGLRenderTarget(1, 1, {
    depthTexture: depth,
    colorSpace: T.SRGBColorSpace,
  });
  const size = new T.Vector2();
  const screen = new T.Scene();
  const ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const material = new T.ShaderMaterial({
    uniforms: {
      photo: { value: image.texture },
      depth: { value: depth },
      size: { value: size },
      clip: { value: new T.Vector2(camera.near, camera.far) },
      focal: { value: 1 },
    },
    vertexShader: `
      varying vec2 tex;
      void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader: `
      uniform sampler2D photo,depth;
      uniform vec2 size,clip;
      uniform float focal;
      varying vec2 tex;
      float metres(vec2 uv) {
        float d=texture2D(depth,uv).x;
        return clip.x*clip.y/(clip.y-d*(clip.y-clip.x));
      }
      float slope(vec2 delta,float z,float run){
        float rise=z-metres(tex+delta);
        return rise*inversesqrt(run*run+rise*rise) * (1.-smoothstep(.08,.74,abs(rise)));
      }
      float contact(float z){
        if(z>68.)return 1.;
        float footprint=z/focal;
        float radius=clamp(.34/footprint,3.,28.);
        float a=0.;
        vec2 dir=vec2(1.,0.);
        // Opposite samples cancel on inclined surfaces.
        for(int i=0;i<7;i++){
          float r=1.+radius*pow((float(i)+.25)/7.,1.6);
          vec2 delta=dir*r/size;
          float k=slope(delta,z,r*footprint)+slope(-delta,z,r*footprint);
          a+=max(k-.12,0.);
          dir=mat2(.36236,.93204,-.93204,.36236)*dir;
        }
        return 1.-min(.48,a*.092);
      }
      void main(){
        vec3 col=texture2D(photo,tex).rgb;
        vec2 px=.67/size;
        vec3 a=texture2D(photo,tex+px).rgb;
        vec3 b=texture2D(photo,tex-px).rgb;
        vec3 c=texture2D(photo,tex+vec2(px.x,-px.y)).rgb;
        vec3 d=texture2D(photo,tex+vec2(-px.x,px.y)).rgb;
        vec3 avg=(a+b+c+d)*.25;
        col=mix(col,avg,.29*smoothstep(.09,.34,length(col-avg)));
        col*=contact(metres(tex));
        col=pow(max(col,vec3(0.)),vec3(1.045))*1.065;
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }
    `,
  });
  screen.add(new T.Mesh(new T.PlaneGeometry(2, 2), material));
  return () => {
    renderer.getDrawingBufferSize(size);
    image.setSize(size.x, size.y);
    material.uniforms.focal.value =
      camera.projectionMatrix.elements[5] * 0.5 * size.y;
    renderer.setRenderTarget(image);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(screen, ortho);
  };
}
