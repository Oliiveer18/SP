 if(s>0){
  const ink=crearTinta(T,catalogoTinta[0])
  const previous=ink
  previous.anisotropy=4
  const art={value:1}
  hand.userData.elegirTinta=original=>{art.value=original?0:1}
  ink.anisotropy=4
  const skinInk=material('skin').clone()
  skinInk.customProgramCacheKey=()=> 'tinta-13'
  skinInk.onBeforeCompile=shader=>{
   shader.uniforms.ink={value:ink};shader.uniforms.photoInk={value:previous};shader.uniforms.vectorArt=art
   shader.vertexShader='attribute vec3 tattoo; varying vec3 vTattoo;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTattoo=tattoo;')
   shader.fragmentShader='uniform sampler2D photoInk; uniform float vectorArt; uniform sampler2D ink; varying vec3 vTattoo;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 uv=vTattoo.xy;
    vec2 photo=texture2D(photoInk,uv).rg;
    vec2 st=vec2(1.-uv.x,uv.y);

    st.x+=.018*sin(st.y*13.)+.012*sin(st.x*14.+st.y*8.);
    st.y+=.018*sin(8.*st.x+st.y*9.)+.012*(st.x-.5);
    vec2 pen=texture2D(ink,st).rg;
    vec2 wash=texture2D(ink,st,2.35).rg;
    float base=texture2D(photoInk,uv,2.).r;
    float grain=photo.r-base;
    float face=(1.-smoothstep(.105,.18,abs(st.x-.5)))*smoothstep(.48,.62,st.y);
    float crown=smoothstep(.71,.81,st.y);
    float paper=1.-smoothstep(.12,.22,st.y);
    float skinDetail=mix(.43,.16,face)*(1.-.94*crown)+paper*.13;
    float roll=1.-smoothstep(.20,.32,st.y);
    float shade=mix(pen.r,wash.r,.32);
    float grey=clamp(shade*(.73+.16*grain)+skinDetail*base+grain*.19-.022,0.,.88);
    grey=mix(grey,.35*photo.r+.09*base+.49*shade,roll);
    float blood=max(photo.g*.86,pen.g*.85+wash.g*.14);
    vec2 pigment=mix(photo,vec2(grey,blood),vectorArt)*vTattoo.z;
    vec3 graphite=vec3(.023,.031,.034);
    diffuseColor.rgb=mix(diffuseColor.rgb,graphite,1.-pow(max(0.,1.-pigment.r),1.65));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.013,.017),pigment.g*.84);`)
  }
  {
   const layer=palmMesh
   const p=layer.geometry.attributes.position,coords=[]
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const h=y,palm=1-T.MathUtils.smoothstep(y,-.09,.105)
    const u=T.MathUtils.lerp(Math.atan2(z,x)/1.45,z/.229,palm)
    const v=h<0?.29+h*1.03:.29+h*.91
    const mask=T.MathUtils.smoothstep(x,-.012,.067)
    coords.push(.5+.5*u,v,mask)
   }
   layer.geometry.setAttribute('tattoo',new T.Float32BufferAttribute(coords,3))
   layer.material=skinInk
  }
 }
