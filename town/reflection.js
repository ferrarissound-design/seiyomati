import * as T from "three";
import { lite } from "./quality.js";

// Static radiance probe photographed in the square at (0,4,0).
const probe = lite
  ? null
  : new T.CubeTextureLoader().load(
      Array.from(
        { length: 6 },
        (_, i) =>
          new URL(`../textures/reflection/${i}.webp`, import.meta.url).href,
      ),
    );
if (probe) probe.colorSpace = T.SRGBColorSpace;
const reflectionGLSL = `
 uniform samplerCube plaza;
 vec3 reflectionColor(vec3 position,vec3 dir,float mip) {
   // Intersect the ray with an approximate box around the square.
   vec3 bounds=vec3(22.5,26.,19.5);
   vec3 origin=position-vec3(0.,4.,0.);
   vec3 ray=(sign(dir)*bounds-origin)/(dir+vec3(.00001));
   float t=min(ray.x,ray.z);
   vec3 coord=origin+dir*max(t,.01);
   float edge=max(abs(position.x)/bounds.x,abs(position.z)/bounds.z);
   coord=mix(normalize(coord),dir,smoothstep(.98,1.2,edge));
   return textureCube(plaza,coord,mip).rgb;
 }
`;
const light = {
  glass: `
   float angle=1.-abs(dot(viewDir,N));
   float fresnel=.125+.62*pow(angle,4.);
   vec3 reflected=reflectionColor(pos,reflect(-viewDir,N),.45);
   outgoingLight=mix(outgoingLight,reflected*vec3(.88,1.,1.14),fresnel);
 `,
  pavement: `
   // Slick crowns of the setts reflect more sky than the rough joints.
   vec3 surface=normalize(mix(vec3(0,1,0),N,.25));
   float facing=clamp(dot(viewDir,surface),0.,1.);
   float gloss=smoothstep(.045,.25,diffuseColor.r);
   float wet=.35+.65*smoothstep(-.55,.6,sin(pos.x*1.23+pos.z*.67)+.56*sin(pos.z*2.4-pos.x*.56));
   float weight=(.034+.29*pow(1.-facing,4.))*gloss*wet;
   vec3 reflected=reflectionColor(pos,reflect(-viewDir,surface),2.);
   outgoingLight=mix(outgoingLight,reflected,weight);
 `,
  water: `
   float fresnel=pow(1.-clamp(dot(viewDir,N),0.,1.),3.);
   vec3 reflected=reflectionColor(pos,reflect(-viewDir,N),.25);
   outgoingLight=mix(outgoingLight,reflected,.32+.58*fresnel);
 `,
};
export function reflectTown(material, kind) {
  if (!probe) return;
  const previous = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    previous.call(material, shader, renderer);
    shader.uniforms.plaza = { value: probe };
    shader.fragmentShader =
      reflectionGLSL +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
     vec3 N=inverseTransformDirection(normal,viewMatrix);
     vec3 viewDir=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
     vec3 pos=cameraPosition-viewDir*length(vViewPosition);
     ${light[kind]}
     #include <opaque_fragment>
     `,
      );
  };
  material.customProgramCacheKey = () => "reflect-" + kind;
}
