/* AMGlass: localized WebGL 2 optics over an explicitly supplied image plane.
   Geometry and offsets are in CSS pixels, with +Y down and +Z toward the eye. */
(() => {
 'use strict'
 const vertex=`#version 300 es
 out vec2 uv;
 void main(){
   vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
   uv=vec2(p.x,1.-p.y);
   gl_Position=vec4(2.*p-1.,0.,1.);
 }`
 const fragment=`#version 300 es
 precision highp float;
 in vec2 uv;
 out vec4 color;
 uniform sampler2D scene;
 uniform vec2 plane, origin, extent, center, halfSize, satellite, tilt;
 uniform float radius, bead, ior, depth, gap, dispersion, softness;
 float shape(vec2 p){
   vec2 q=abs(p-center)-halfSize+radius;
   float a=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
   if(bead<=0.)return a;
   float b=length(p-satellite)-bead;
   float k=bead*.84;
   float h=clamp(.5+.5*(b-a)/k,0.,1.);
   return mix(b,a,h)-k*h*(1.-h);
 }
 // A rounded shoulder joins a shallow crown. Thin edges have steep normals.
 float heightAt(vec2 p,float dist){
   float r=max(1.,min(halfSize.x,halfSize.y));
   float t=clamp(1.+dist/(r*.46),0.,1.);
   float shoulder=sqrt(max(0.,1.-t*t));
   vec2 q=(p-center)/halfSize;
   float crown=bead>0.?0.:max(0.,1.-dot(q,q)*.54);
   return depth*(.11+shoulder*(.67+.22*crown));
 }
 // Snell at the curved entrance, then at a planar glass/air exit.
 vec2 ray(vec2 p,vec3 n,float z,float index,out float internal){
   vec3 inside=refract(vec3(0.,0.,-1.),n,1./index);
   vec3 exitRay=refract(inside,vec3(0.,0.,1.),index);
   internal=step(-.0001,exitRay.z);
   vec2 bottom=p+inside.xy*(z/max(.001,-inside.z));
   return (bottom+exitRay.xy*(gap/max(.001,-exitRay.z)))/plane;
 }
 vec3 samplePlane(vec2 st){
   return textureLod(scene,clamp(st,vec2(0.),vec2(1.)),softness).rgb;
 }
 void main(){
   vec2 p=origin+uv*extent;
   float d=shape(p);
   float aa=max(.5,fwidth(d)*.65);
   float shadow=.29*exp(-max(0.,shape(p-vec2(0.,5.)))*.21);
   if(d>aa){color=vec4(.04,.026,.13,shadow);return;}
   float e=.58;
   vec2 dx=vec2(e,0.),dy=dx.yx;
   float z=heightAt(p,d);
   vec2 slope=vec2(
     heightAt(p+dx,shape(p+dx))-heightAt(p-dx,shape(p-dx)),
     heightAt(p+dy,shape(p+dy))-heightAt(p-dy,shape(p-dy)))/(2.*e);
   vec3 n=normalize(vec3(-slope+tilt,1.));
   float tir;
   vec2 green=ray(p,n,z,ior,tir);
   vec3 light=samplePlane(green);
   if(dispersion>0. && ior>1.02){
     float ignored;
     light.r=samplePlane(ray(p,n,z,ior-dispersion,ignored)).r;
     light.b=samplePlane(ray(p,n,z,ior+dispersion,ignored)).b;
   }
   float f0=(ior-1.)/(ior+1.);
   float F=f0*f0+(1.-f0*f0)*pow(1.-max(0.,n.z),5.);
   vec3 R=reflect(vec3(0.,0.,-1.),n);
   float strip=smoothstep(.74,1.,dot(R,normalize(vec3(-.37,-.82,.46))));
   float rim=1.-smoothstep(.2,2.1,abs(d));
   float gleam=pow(max(0.,dot(R,normalize(vec3(.61,.76,.24)))),12.);
   vec3 env=mix(vec3(.15,.17,.34),vec3(.97,.99,1.),.5-.5*R.y);
   // Studio lighting, not a captured reflection of the surrounding page.
   vec3 linearLight=mix(light*light,env*env,max(tir,F));
   linearLight+=vec3(.86,.93,1.)*(.74*strip+.36*gleam+rim*(.32-.23*n.y));
   vec3 glass=sqrt(max(vec3(0.),linearLight));
   float cover=1.-smoothstep(-aa,aa,d);
   color=vec4(mix(vec3(.04,.026,.13),glass,cover),mix(shadow,1.,cover));
 }`
 function compile(gl,type,source){
   const shader=gl.createShader(type)
   gl.shaderSource(shader,source)
   gl.compileShader(shader)
   return shader
 }
 class Lens {
   constructor(canvas,source,signal,notify){
     this.canvas=canvas
     this.source=source
     this.notify=notify
     this.ready=false
     this.frames=0
     this.uploads=0
     this.gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,
       preserveDrawingBuffer:false,premultipliedAlpha:false,powerPreference:'low-power'})
     if(!this.gl){notify('fallback');return}
     canvas.addEventListener('webglcontextlost',event=>{
       event.preventDefault()
       this.ready=false
       notify('lost')
     },{signal})
     canvas.addEventListener('webglcontextrestored',()=>this.init(),{signal})
     signal.addEventListener('abort',()=>this.destroy(),{once:true})
     this.init()
   }
   init(){
     const gl=this.gl
     try{
       const program=this.program=gl.createProgram()
       for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
         const shader=compile(gl,type,source)
         gl.attachShader(program,shader)
         gl.deleteShader(shader)
       }
       gl.linkProgram(program)
       if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
         throw Error(gl.getAttachedShaders(program).map(s=>gl.getShaderInfoLog(s)).join(' ')+gl.getProgramInfoLog(program))
       }
       gl.useProgram(program)
       this.uniform={}
       for(const key of 'plane origin extent center halfSize satellite tilt radius bead ior depth gap dispersion softness'.split(' ')){
         this.uniform[key]=gl.getUniformLocation(program,key)
       }
       this.textures=new Map()
       this.ready=true
       if(this.source)this.use(this.source)
       this.notify('webgl2')
     }catch(error){
       console.warn('AMGlass initialization failed',error)
       this.destroy()
       this.notify('fallback')
     }
   }
   // Share a program between controls. Each backing plane is uploaded only on change.
   use(source,revision=0){
     if(!this.ready)return
     const gl=this.gl
     let entry=this.textures.get(source)
     if(!entry){
       entry={texture:gl.createTexture(),revision:null}
       this.textures.set(source,entry)
       gl.bindTexture(gl.TEXTURE_2D,entry.texture)
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
     }
     this.tex=entry.texture
     this.source=source
     gl.bindTexture(gl.TEXTURE_2D,this.tex)
     if(entry.revision!==revision){
       this.upload()
       entry.revision=revision
     }
   }
   release(source){
     const entry=this.textures?.get(source)
     if(entry)this.gl.deleteTexture(entry.texture)
     this.textures?.delete(source)
     if(this.source===source)this.source=this.tex=null
   }
   upload(){
     if(!this.ready)return
     const gl=this.gl
     gl.bindTexture(gl.TEXTURE_2D,this.tex)
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,this.source)
     gl.generateMipmap(gl.TEXTURE_2D)
     this.uploads++
   }
   size(width,height,scale=1){
     const c=this.canvas
     this.width=Math.ceil(width)
     this.height=Math.ceil(height)
     const ratio=Math.min(devicePixelRatio,scale,Math.sqrt(240000/(this.width*this.height)))
     const w=Math.max(1,Math.floor(this.width*ratio)),h=Math.max(1,Math.floor(this.height*ratio))
     if(c.width!==w||c.height!==h){c.width=w;c.height=h}
     c.style.width=this.width+'px'
     c.style.height=this.height+'px'
   }
   draw({width,height,x,y,rx,ry,radius,ior=1.5,depth=22,gap=12,dispersion=.006,
       softness=0,tiltX=0,tiltY=0,bead=0,bx=x,by=y}){
     if(!this.ready)return
     const gl=this.gl,u=this.uniform,c=this.canvas
     const left=Math.round((bead?(bx+x)/2:x)-this.width/2)
     const top=Math.round((bead?(by+y)/2:y)-this.height/2)
     c.style.transform='translate3d('+left+'px,'+top+'px,0)'
     gl.viewport(0,0,c.width,c.height)
     gl.uniform2f(u.plane,width,height)
     gl.uniform2f(u.extent,this.width,this.height)
     gl.uniform2f(u.origin,left,top)
     gl.uniform2f(u.center,x,y)
     gl.uniform2f(u.halfSize,rx,ry)
     gl.uniform2f(u.satellite,bx,by)
     gl.uniform2f(u.tilt,tiltX,tiltY)
     gl.uniform1f(u.radius,Math.min(radius,rx,ry))
     gl.uniform1f(u.bead,bead)
     gl.uniform1f(u.ior,ior)
     gl.uniform1f(u.depth,depth)
     gl.uniform1f(u.gap,gap)
     gl.uniform1f(u.dispersion,dispersion)
     gl.uniform1f(u.softness,softness)
     gl.drawArrays(gl.TRIANGLES,0,3)
     this.frames++
   }
   destroy(){
     this.ready=false
     if(this.textures)for(const source of this.textures.keys())this.release(source)
     if(this.program)this.gl.deleteProgram(this.program)
     this.tex=this.program=null
   }
 }
 window.AMGlass=Object.freeze({Lens})
})()
