import{r as _n}from"./rolldown-runtime-1260.js";import{$ as Ln,$c as mr,$d as gr,$f as Cr,$o as oe,$p as vr,$u as $r,A as br,Ad as Rr,Af as yr,Bd as Sr,Bf as Tr,Bp as wr,Bu as Ir,Cd as Nr,Cm as Er,Cp as kr,D as Or,Df as Ar,Dp as Fr,Ep as Pr,Et as Dr,Fd as _r,Fp as Lr,G as Br,Gd as Vr,Gf as Ur,Gl as ft,Gu as Wr,Hd as Mr,Hf as Gr,Hp as zr,Ht as Hr,Hu as Xr,If as Kr,Ip as jr,Iu as qr,J as Yr,Jd as Qr,Jf as Zr,Jp as Jr,Ju as es,K as ts,Kd as ns,Kf as as,Ko as rs,Kp as H,Ku as ss,Ld as os,Lf as is,Lp as us,Mf as ls,Mn as Vt,Mp as cs,N as ds,Nf as ps,Np as hs,Nu as fs,O as xs,Od as ms,Of as gs,Op as Cs,Ot as vs,Pd as $s,Pf as bs,Pp as Rs,Pu as ys,Qc as Ut,Qd as Ss,Qf as Ts,Ql as ue,Qu as ws,Rd as Is,Rf as Ns,Rp as Es,Sd as ks,Sf as Os,Sp as As,St as Fs,Su as un,Tf as Ps,Tp as Ds,Ts as _s,Tt as Ls,U as Bs,Ud as Vs,Uf as Us,Ut as Ws,Uu as Ms,V as ln,Vd as Gs,Vf as zs,Vp as Hs,Vu as Xs,W as Ks,Wd as js,Wf as qs,Wp as $,Wt as Ys,Wu as Qs,X as Zs,Xd as Js,Xf as eo,Xu as to,Yd as no,Yf as ao,Yp as ro,Yu as so,Z as oo,Zc as de,Zd as io,Zf as uo,Zp as Oe,Zu as lo,_d as co,_f as po,_m as E,_p as ho,a as kt,ad as fo,af as xo,ap as mo,at as go,bd as Co,bm as vo,bp as $o,bt as bo,bu as Wt,c as Ro,cd as yo,cf as So,cm as To,dd as wo,df as Io,dp as No,du as Eo,ed as ko,ef as Oo,el as Ye,em as Bn,ep as Ao,es as pe,et as Vn,fd as Fo,fp as Po,fu as Un,gd as Do,gf as _o,gm as cn,gp as Lo,gt as Ee,hd as Bo,hf as Vo,hm as dn,hn as Uo,hp as Wo,ht as Mo,hu as ke,id as Go,if as zo,im as Ho,ip as Xo,is as Wn,j as Ko,jd as jo,jf as qo,ju as Ct,k as Yo,kf as Qo,ku as Zo,ld as Jo,lf as ei,lp as ti,ma as ni,md as ai,mf as ri,mm as j,mp as si,mu as Mt,n as C,nd as oi,nf as ii,nl as vt,np as ui,ns as ae,nt as li,nu as ci,od as di,of as pi,om as hi,op as fi,pf as xi,pm as Gt,pp as mi,q as gi,qd as Ci,qf as vi,qp as _,qu as $i,r as bi,rd as Ri,rf as yi,rl as Qe,rm as Si,rp as Ti,rs as re,rt as wi,s as Ii,sd as Ni,sp as Ei,st as zt,td as ki,tl as $t,tm as Oi,tp as Ai,ts as he,tt as Mn,tu as Fi,u as Pi,ud as Di,uf as _i,up as Li,vd as Bi,vf as Vi,vm as Ot,vp as Ui,wd as Wi,wf as Mi,wm as Gi,wp as zi,ws as Y,wt as Hi,wu as xe,xd as Xi,xf as Ki,xp as ji,xt as qi,xu as Yi,yd as Qi,yf as Zi,ym as be,yp as Ji,yt as eu,yu as Ze,zd as tu,zf as nu,zp as au,zu as ru}from"./dist_3-1260.js";import{t as su}from"./shared-1260.js";C();var ge={},rt={alpha:!1,antialias:!1,premultipliedAlpha:!1,preserveDrawingBuffer:!1,depth:!1,stencil:!1,failIfMajorPerformanceCaveat:!0};function ou(e,n){ge[e]=n}function ne(e,n){if(!(e in ge)||n!=null){const a=uu(e,n);if(a!==null)ge[e]=a;else return console.log("Could not get context for WebGL version",e),null}const t=ge[e];return t==null||t.isContextLost()?(delete ge[e],ne(e)):(t.disable(t.DEPTH_TEST),t.disable(t.STENCIL_TEST),t.disable(t.BLEND),t.disable(t.DITHER),t.disable(t.POLYGON_OFFSET_FILL),t.disable(t.SAMPLE_COVERAGE),t.enable(t.SCISSOR_TEST),t.enable(t.CULL_FACE),t.cullFace(t.BACK),ge[e])}function iu(e){if(!$().getBool("IS_SAFARI")&&typeof OffscreenCanvas<"u"&&e===2)return new OffscreenCanvas(300,150);if(typeof document<"u")return document.createElement("canvas");throw new Error("Cannot create a canvas in this context")}function uu(e,n){if(e!==1&&e!==2)throw new Error("Cannot get WebGL rendering context, WebGL is disabled.");const t=n??iu(e);return t.addEventListener("webglcontextlost",a=>{a.preventDefault(),delete ge[e]},!1),$().getBool("SOFTWARE_WEBGL_ENABLED")&&(rt.failIfMajorPerformanceCaveat=!1),e===1?t.getContext("webgl",rt)||t.getContext("experimental-webgl",rt):t.getContext("webgl2",rt)}C();var He;(function(e){e[e.DENSE=0]="DENSE",e[e.SHARED_BATCH=1]="SHARED_BATCH"})(He||(He={}));var Q;(function(e){e[e.RENDER=0]="RENDER",e[e.UPLOAD=1]="UPLOAD",e[e.PIXELS=2]="PIXELS",e[e.DOWNLOAD=3]="DOWNLOAD"})(Q||(Q={}));var B;(function(e){e[e.UNPACKED_FLOAT16=0]="UNPACKED_FLOAT16",e[e.UNPACKED_FLOAT32=1]="UNPACKED_FLOAT32",e[e.PACKED_4X1_UNSIGNED_BYTE=2]="PACKED_4X1_UNSIGNED_BYTE",e[e.PACKED_2X2_FLOAT32=3]="PACKED_2X2_FLOAT32",e[e.PACKED_2X2_FLOAT16=4]="PACKED_2X2_FLOAT16"})(B||(B={}));function Je(e,n){return[n,e]}function lu(e,n){return e*n}function st(e){const n=E(e),t=Math.ceil(n/4);return Ot(t)}function Ae(e,n){return[Math.max(1,Math.ceil(n/2)),Math.max(1,Math.ceil(e/2))]}function cu(e,n){const[t,a]=Ae(e,n);return t*a*4}function Ht(e,n){const t=e;let a,r,s,o,i,u,l,c,d,p;return $().getNumber("WEBGL_VERSION")===2?(a=t.R32F,r=t.R16F,s=t.RGBA16F,o=t.RGBA32F,i=t.RED,l=4,c=1,d=t.HALF_FLOAT,p=t.FLOAT,u=t.RGBA8):(a=e.RGBA,r=e.RGBA,s=e.RGBA,o=t.RGBA,i=e.RGBA,l=4,c=4,d=n!=null?n.HALF_FLOAT_OES:null,p=e.FLOAT,u=e.RGBA),{internalFormatFloat:a,internalFormatHalfFloat:r,internalFormatPackedHalfFloat:s,internalFormatPackedFloat:o,textureFormatFloat:i,downloadTextureFormat:u,downloadUnpackNumChannels:l,defaultNumChannels:c,textureTypeHalfFloat:d,textureTypeFloat:p}}var m$=_n({assertNotComplex:()=>Fe,bindCanvasToFramebuffer:()=>gu,bindColorTextureToFramebuffer:()=>ct,bindTextureToProgramUniformSampler:()=>aa,bindTextureUnit:()=>ea,bindVertexBufferToProgramAttribute:()=>At,callAndCheck:()=>T,canBeRepresented:()=>Gn,createFragmentShader:()=>Xn,createFramebuffer:()=>Jn,createProgram:()=>Kn,createStaticIndexBuffer:()=>Yn,createStaticVertexBuffer:()=>qn,createTexture:()=>Qn,createVertexShader:()=>Hn,getBatchDim:()=>Ce,getExtensionOrThrow:()=>We,getFramebufferErrorMessage:()=>ra,getMaxTexturesInShader:()=>ua,getNumChannels:()=>xu,getProgramUniformLocation:()=>na,getProgramUniformLocationOrThrow:()=>ta,getRowsCols:()=>ve,getShapeAs3D:()=>Ge,getTextureShapeFromLogicalShape:()=>oa,getWebGLDisjointQueryTimerVersion:()=>la,getWebGLErrorMessage:()=>zn,getWebGLMaxTextureSize:()=>ia,hasExtension:()=>Z,isCapableOfRenderingToFloatTexture:()=>ca,isDownloadFloatTextureEnabled:()=>da,isReshapeFree:()=>Xe,isWebGLFenceEnabled:()=>pa,isWebGLVersionEnabled:()=>Pt,linkProgram:()=>jn,logShaderSourceAndInfoLog:()=>Xt,resetMaxTextureSize:()=>Cu,resetMaxTexturesInShader:()=>vu,unbindColorTextureFromFramebuffer:()=>Ft,unbindTextureUnit:()=>mu,validateFramebuffer:()=>Me,validateProgram:()=>lt,validateTextureSize:()=>Zn});C();function T(e,n){const t=n();return $().getBool("DEBUG")&&du(e),t}function du(e){const n=e.getError();if(n!==e.NO_ERROR)throw new Error("WebGL Error: "+zn(e,n))}var pu=596e-10,hu=65504;function Gn(e){return!!($().getBool("WEBGL_RENDER_FLOAT32_ENABLED")||e===0||pu<Math.abs(e)&&Math.abs(e)<hu)}function zn(e,n){switch(n){case e.NO_ERROR:return"NO_ERROR";case e.INVALID_ENUM:return"INVALID_ENUM";case e.INVALID_VALUE:return"INVALID_VALUE";case e.INVALID_OPERATION:return"INVALID_OPERATION";case e.INVALID_FRAMEBUFFER_OPERATION:return"INVALID_FRAMEBUFFER_OPERATION";case e.OUT_OF_MEMORY:return"OUT_OF_MEMORY";case e.CONTEXT_LOST_WEBGL:return"CONTEXT_LOST_WEBGL";default:return`Unknown error code ${n}`}}function We(e,n){return ie(e,()=>e.getExtension(n),'Extension "'+n+'" not supported on this browser.')}function Hn(e,n){const t=ie(e,()=>e.createShader(e.VERTEX_SHADER),"Unable to create vertex WebGLShader.");if(T(e,()=>e.shaderSource(t,n)),T(e,()=>e.compileShader(t)),e.getShaderParameter(t,e.COMPILE_STATUS)===!1)throw console.log(e.getShaderInfoLog(t)),new Error("Failed to compile vertex shader.");return t}function Xn(e,n){const t=ie(e,()=>e.createShader(e.FRAGMENT_SHADER),"Unable to create fragment WebGLShader.");if(T(e,()=>e.shaderSource(t,n)),T(e,()=>e.compileShader(t)),$().get("ENGINE_COMPILE_ONLY"))return t;if(e.getShaderParameter(t,e.COMPILE_STATUS)===!1)throw Xt(n,e.getShaderInfoLog(t)),new Error("Failed to compile fragment shader.");return t}var fu=/ERROR: [0-9]+:([0-9]+):/g;function Xt(e,n){const t=fu.exec(n);if(t==null){console.log(`Couldn't parse line number in error: ${n}`),console.log(e);return}const a=+t[1],r=e.split(`
`),s=r.length.toString().length+2,o=r.map((d,p)=>cn((p+1).toString(),s)+d);let i=0;for(let d=0;d<o.length;d++)i=Math.max(o[d].length,i);const u=o.slice(0,a-1),l=o.slice(a-1,a),c=o.slice(a);console.log(u.join(`
`)),console.log(n.split(`
`)[0]),console.log(`%c ${cn(l[0],i)}`,"border:1px solid red; background-color:#e3d2d2; color:#a61717"),console.log(c.join(`
`))}function Kn(e){return ie(e,()=>e.createProgram(),"Unable to create WebGLProgram.")}function jn(e,n){if(T(e,()=>e.linkProgram(n)),!$().get("ENGINE_COMPILE_ONLY")&&e.getProgramParameter(n,e.LINK_STATUS)===!1)throw console.log(e.getProgramInfoLog(n)),new Error("Failed to link vertex and fragment shaders.")}function lt(e,n){if(T(e,()=>e.validateProgram(n)),e.getProgramParameter(n,e.VALIDATE_STATUS)===!1)throw console.log(e.getProgramInfoLog(n)),new Error("Shader program validation failed.")}function qn(e,n){const t=ie(e,()=>e.createBuffer(),"Unable to create WebGLBuffer");return T(e,()=>e.bindBuffer(e.ARRAY_BUFFER,t)),T(e,()=>e.bufferData(e.ARRAY_BUFFER,n,e.STATIC_DRAW)),t}function Yn(e,n){const t=ie(e,()=>e.createBuffer(),"Unable to create WebGLBuffer");return T(e,()=>e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t)),T(e,()=>e.bufferData(e.ELEMENT_ARRAY_BUFFER,n,e.STATIC_DRAW)),t}function xu(){return $().getNumber("WEBGL_VERSION")===2?1:4}function Qn(e){return ie(e,()=>e.createTexture(),"Unable to create WebGLTexture.")}function Zn(e,n){const t=$().getNumber("WEBGL_MAX_TEXTURE_SIZE");if(e<=0||n<=0){const a=`[${e}x${n}]`;throw new Error("Requested texture size "+a+" is invalid.")}if(e>t||n>t){const a=`[${e}x${n}]`,r=`[${t}x${t}]`;throw new Error("Requested texture size "+a+" greater than WebGL maximum on this browser / GPU "+r+".")}}function Jn(e){return ie(e,()=>e.createFramebuffer(),"Unable to create WebGLFramebuffer.")}function At(e,n,t,a,r,s,o){const i=e.getAttribLocation(n,t);return i===-1?!1:(T(e,()=>e.bindBuffer(e.ARRAY_BUFFER,a)),T(e,()=>e.vertexAttribPointer(i,r,e.FLOAT,!1,s,o)),T(e,()=>e.enableVertexAttribArray(i)),!0)}function ea(e,n,t){sa(e,t),T(e,()=>e.activeTexture(e.TEXTURE0+t)),T(e,()=>e.bindTexture(e.TEXTURE_2D,n))}function mu(e,n){sa(e,n),T(e,()=>e.activeTexture(e.TEXTURE0+n)),T(e,()=>e.bindTexture(e.TEXTURE_2D,null))}function ta(e,n,t){return ie(e,()=>e.getUniformLocation(n,t),'uniform "'+t+'" not present in program.')}function na(e,n,t){return e.getUniformLocation(n,t)}function aa(e,n,t,a){T(e,()=>ea(e,n,a)),T(e,()=>e.uniform1i(t,a))}function gu(e){T(e,()=>e.bindFramebuffer(e.FRAMEBUFFER,null)),T(e,()=>e.viewport(0,0,e.canvas.width,e.canvas.height)),T(e,()=>e.scissor(0,0,e.canvas.width,e.canvas.height))}function ct(e,n,t){T(e,()=>e.bindFramebuffer(e.FRAMEBUFFER,t)),T(e,()=>e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,n,0))}function Ft(e,n){T(e,()=>e.bindFramebuffer(e.FRAMEBUFFER,n)),T(e,()=>e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,null,0))}function Me(e){const n=e.checkFramebufferStatus(e.FRAMEBUFFER);if(n!==e.FRAMEBUFFER_COMPLETE)throw new Error("Error binding framebuffer: "+ra(e,n))}function ra(e,n){switch(n){case e.FRAMEBUFFER_INCOMPLETE_ATTACHMENT:return"FRAMEBUFFER_INCOMPLETE_ATTACHMENT";case e.FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT:return"FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT";case e.FRAMEBUFFER_INCOMPLETE_DIMENSIONS:return"FRAMEBUFFER_INCOMPLETE_DIMENSIONS";case e.FRAMEBUFFER_UNSUPPORTED:return"FRAMEBUFFER_UNSUPPORTED";default:return`unknown error ${n}`}}function ie(e,n,t){const a=T(e,()=>n());if(a==null)throw new Error(t);return a}function sa(e,n){const t=e.MAX_COMBINED_TEXTURE_IMAGE_UNITS-1,a=n+e.TEXTURE0;if(a<e.TEXTURE0||a>t){const r=`[gl.TEXTURE0, gl.TEXTURE${t}]`;throw new Error(`textureUnit must be in ${r}.`)}}function Ce(e,n=2){return E(e.slice(0,e.length-n))}function ve(e){if(e.length===0)throw Error("Cannot get rows and columns of an empty shape array.");return[e.length>1?e[e.length-2]:1,e[e.length-1]]}function Ge(e){let n=[1,1,1];return e.length===0||e.length===1&&e[0]===1||(n=[Ce(e),...ve(e)]),n}function oa(e,n=!1){let t=$().getNumber("WEBGL_MAX_TEXTURE_SIZE"),a=$().getNumber("WEBGL_MAX_SIZE_FOR_NARROW_TEXTURE");a===1/0&&$().getBool("WEBGL_AUTO_SQUARIFY_NARROW_TEXTURE_SHAPE")&&(a=t/2),n&&(t=t*2,a=a*2,e=e.map((i,u)=>u>=e.length-2?Gt(e[u]):e[u]),e.length===1&&(e=[2,e[0]])),e.length!==2&&(e=be(e).newShape);let r=E(e),s=null;e.length<=1&&r<=t?s=[1,r]:e.length===2&&e[0]<=t&&e[1]<=t?s=e:e.length===3&&e[0]*e[1]<=t&&e[2]<=t?s=[e[0]*e[1],e[2]]:e.length===3&&e[0]<=t&&e[1]*e[2]<=t?s=[e[0],e[1]*e[2]]:e.length===4&&e[0]*e[1]*e[2]<=t&&e[3]<=t?s=[e[0]*e[1]*e[2],e[3]]:e.length===4&&e[0]<=t&&e[1]*e[2]*e[3]<=t&&(s=[e[0],e[1]*e[2]*e[3]]);const o=s!=null&&Math.max(...s)>a&&Math.min(...s)<=(n?2:1)&&Math.min(...s)>0;if(s==null||o)if(n){const i=Ce(e);let u=2,l=2;e.length&&([u,l]=ve(e)),r=i*(u/2)*(l/2),s=Ot(r).map(c=>c*2)}else s=Ot(r);return s}function ot(e){return e%2===0}function Xe(e,n){if(e=e.slice(-2),n=n.slice(-2),H(e,n)||!e.length||!n.length||e[0]===0||e[1]===0||n[0]===0||n[1]===0)return!0;if(e.length!==n.length){const t=e[e.length-1],a=n[n.length-1];if(t===a||ot(t)&&ot(a)&&(e[0]===1||n[0]===1))return!0}return e[1]===n[1]&&ot(e[0])&&ot(n[0])}var dt,pt;function ia(e){if(dt==null){const n=ne(e);dt=n.getParameter(n.MAX_TEXTURE_SIZE)}return dt}function Cu(){dt=null}function vu(){pt=null}function ua(e){if(pt==null){const n=ne(e);pt=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS)}return Math.min(16,pt)}function la(e){if(e===0)return 0;let n;const t=ne(e);return Z(t,"EXT_disjoint_timer_query_webgl2")&&e===2?n=2:Z(t,"EXT_disjoint_timer_query")?n=1:n=0,n}function Z(e,n){return e.getExtension(n)!=null}function Pt(e){try{if(ne(e)!=null)return!0}catch(n){return console.log("Error when getting WebGL context: ",n),!1}return!1}function ca(e){if(e===0)return!1;const n=ne(e);if(e===1){if(!Z(n,"OES_texture_float"))return!1}else if(!Z(n,"EXT_color_buffer_float"))return!1;return Dt(n)}function da(e){if(e===0)return!1;const n=ne(e);if(e===1){if(!Z(n,"OES_texture_float")||!Z(n,"WEBGL_color_buffer_float"))return!1}else{if(Z(n,"EXT_color_buffer_float"))return Dt(n);const t="EXT_color_buffer_half_float";return Z(n,t)?$u(n,n.getExtension(t)):!1}return Dt(n)}function Dt(e){const n=Ht(e),t=e.createTexture();e.bindTexture(e.TEXTURE_2D,t),e.texImage2D(e.TEXTURE_2D,0,n.internalFormatFloat,1,1,0,n.textureFormatFloat,n.textureTypeFloat,null);const a=e.createFramebuffer();e.bindFramebuffer(e.FRAMEBUFFER,a),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0);const r=e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE;return e.bindTexture(e.TEXTURE_2D,null),e.bindFramebuffer(e.FRAMEBUFFER,null),e.deleteTexture(t),e.deleteFramebuffer(a),r}function $u(e,n){const t=Ht(e,n),a=e.createTexture();e.bindTexture(e.TEXTURE_2D,a),e.texImage2D(e.TEXTURE_2D,0,t.internalFormatHalfFloat,1,1,0,t.textureFormatFloat,t.textureTypeHalfFloat,null);const r=e.createFramebuffer();e.bindFramebuffer(e.FRAMEBUFFER,r),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,a,0);const s=e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE;return e.bindTexture(e.TEXTURE_2D,null),e.bindFramebuffer(e.FRAMEBUFFER,null),e.deleteTexture(a),e.deleteFramebuffer(r),s}function pa(e){return e!==2?!1:ne(e).fenceSync!=null}function Fe(e,n){Array.isArray(e)||(e=[e]),e.forEach(t=>{t!=null&&_(t.dtype!=="complex64",()=>`${n} does not support complex64 tensors in the WebGL backend.`)})}C();var w=$();w.registerFlag("HAS_WEBGL",()=>w.getNumber("WEBGL_VERSION")>0);w.registerFlag("WEBGL_VERSION",()=>Pt(2)?2:Pt(1)?1:0);w.registerFlag("WEBGL_CHECK_NUMERICAL_PROBLEMS",()=>!1);w.registerFlag("WEBGL_BUFFER_SUPPORTED",()=>w.get("WEBGL_VERSION")===2);w.registerFlag("WEBGL_CPU_FORWARD",()=>!0);w.registerFlag("WEBGL_FORCE_F16_TEXTURES",()=>!1);w.registerFlag("WEBGL_PACK",()=>w.getBool("HAS_WEBGL"));w.registerFlag("WEBGL_PACK_NORMALIZATION",()=>w.getBool("WEBGL_PACK"));w.registerFlag("WEBGL_PACK_CLIP",()=>w.getBool("WEBGL_PACK"));w.registerFlag("WEBGL_PACK_DEPTHWISECONV",()=>w.getBool("WEBGL_PACK"));w.registerFlag("WEBGL_PACK_BINARY_OPERATIONS",()=>w.getBool("WEBGL_PACK"));w.registerFlag("WEBGL_PACK_UNARY_OPERATIONS",()=>w.getBool("WEBGL_PACK"));w.registerFlag("WEBGL_PACK_ARRAY_OPERATIONS",()=>w.getBool("WEBGL_PACK"));w.registerFlag("WEBGL_PACK_IMAGE_OPERATIONS",()=>w.getBool("WEBGL_PACK"));w.registerFlag("WEBGL_PACK_REDUCE",()=>w.getBool("WEBGL_PACK"));w.registerFlag("WEBGL_LAZILY_UNPACK",()=>w.getBool("WEBGL_PACK"));w.registerFlag("WEBGL_CONV_IM2COL",()=>w.getBool("WEBGL_PACK"));w.registerFlag("WEBGL_PACK_CONV2DTRANSPOSE",()=>w.getBool("WEBGL_PACK"));w.registerFlag("WEBGL_MAX_TEXTURE_SIZE",()=>ia(w.getNumber("WEBGL_VERSION")));w.registerFlag("WEBGL_MAX_TEXTURES_IN_SHADER",()=>ua(w.getNumber("WEBGL_VERSION")));w.registerFlag("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION",()=>{const e=w.getNumber("WEBGL_VERSION");return e===0?0:la(e)});w.registerFlag("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE",()=>w.getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")>0&&!Un());w.registerFlag("WEBGL_RENDER_FLOAT32_CAPABLE",()=>ca(w.getNumber("WEBGL_VERSION")));w.registerFlag("WEBGL_RENDER_FLOAT32_ENABLED",()=>w.getBool("WEBGL_FORCE_F16_TEXTURES")?!1:w.getBool("WEBGL_RENDER_FLOAT32_CAPABLE"));w.registerFlag("WEBGL_DOWNLOAD_FLOAT_ENABLED",()=>da(w.getNumber("WEBGL_VERSION")));w.registerFlag("WEBGL_FENCE_API_ENABLED",()=>pa(w.getNumber("WEBGL_VERSION")));w.registerFlag("WEBGL_SIZE_UPLOAD_UNIFORM",()=>w.getBool("WEBGL_RENDER_FLOAT32_ENABLED")?4:0);w.registerFlag("WEBGL_DELETE_TEXTURE_THRESHOLD",()=>-1,e=>{if(typeof e!="number")throw new Error(`WEBGL_DELETE_TEXTURE_THRESHOLD must be a number but got ${e}.`);if(e<0&&e!==-1)throw new Error(`WEBGL_DELETE_TEXTURE_THRESHOLD must be -1 (indicating never delete) or at least 0, but got ${e}.`)});w.registerFlag("WEBGL_FLUSH_THRESHOLD",()=>Un()?1:-1,e=>{if(typeof e!="number")throw new Error(`WEBGL_FLUSH_THRESHOLD must be a number but got ${e}.`);if(e<0&&e!==-1)throw new Error(`WEBGL_FLUSH_THRESHOLD must be -1 (indicating never manual flush) or at least 0, but got ${e}.`)});w.registerFlag("CPU_HANDOFF_SIZE_THRESHOLD",()=>128);w.registerFlag("WEBGL_USE_SHAPES_UNIFORMS",()=>!1);w.registerFlag("TOPK_LAST_DIM_CPU_HANDOFF_SIZE_THRESHOLD",()=>1e5);w.registerFlag("TOPK_K_CPU_HANDOFF_THRESHOLD",()=>128);w.registerFlag("WEBGL_EXP_CONV",()=>!1);w.registerFlag("SOFTWARE_WEBGL_ENABLED",()=>w.getBool("IS_TEST"));w.registerFlag("WEBGL_MAX_SIZE_FOR_NARROW_TEXTURE",()=>1/0);w.registerFlag("WEBGL_AUTO_SQUARIFY_NARROW_TEXTURE_SHAPE",()=>!1);w.registerFlag("WEBGL2_ISNAN_CUSTOM",()=>!1);w.registerFlag("ENGINE_COMPILE_ONLY",()=>!1);C();function G(){let e,n,t,a,r,s,o,i,u,l;return $().getNumber("WEBGL_VERSION")===2?(e="#version 300 es",n="in",t="out",a="in",r="texture",s="outputColor",o="out vec4 outputColor;",i=$().getBool("WEBGL2_ISNAN_CUSTOM")?`
      bool isnan_custom(float val) {
        uint floatToUint = floatBitsToUint(val);
        return (floatToUint & 0x7fffffffu) > 0x7f800000u;
      }

      bvec4 isnan_custom(vec4 val) {
        return bvec4(isnan_custom(val.x),
          isnan_custom(val.y), isnan_custom(val.z), isnan_custom(val.w));
      }

      #define isnan(value) isnan_custom(value)
    `:"",u="",l=`
      #define round(value) newRound(value)
      int newRound(float value) {
        return int(floor(value + 0.5));
      }

      ivec4 newRound(vec4 value) {
        return ivec4(floor(value + vec4(0.5)));
      }
    `):(e="",n="attribute",t="varying",a="varying",r="texture2D",s="gl_FragColor",o="",i=`
      #define isnan(value) isnan_custom(value)
      bool isnan_custom(float val) {
        return (val > 0. || val < 1. || val == 0.) ? false : true;
      }
      bvec4 isnan_custom(vec4 val) {
        return bvec4(isnan(val.x), isnan(val.y), isnan(val.z), isnan(val.w));
      }
    `,u=`
      uniform float INFINITY;

      bool isinf(float val) {
        return abs(val) == INFINITY;
      }
      bvec4 isinf(vec4 val) {
        return equal(abs(val), vec4(INFINITY));
      }
    `,l=`
      int round(float value) {
        return int(floor(value + 0.5));
      }

      ivec4 round(vec4 value) {
        return ivec4(floor(value + vec4(0.5)));
      }
    `),{version:e,attribute:n,varyingVs:t,varyingFs:a,texture2D:r,output:s,defineOutput:o,defineSpecialNaN:i,defineSpecialInf:u,defineRound:l}}C();function Re(e,n,t="index"){const a=Oe(n);return a.map((r,s)=>`${`int ${e[s]} = ${t} / ${r}`}; ${s===a.length-1?`int ${e[s+1]} = ${t} - ${e[s]} * ${r}`:`index -= ${e[s]} * ${r}`};`).join("")}function bt(e,n,t="index"){const a=Oe(n);return a.map((r,s)=>`${`int ${e[s]} = ${t} / outShapeStrides[${s}]`}; ${s===a.length-1?`int ${e[s+1]} = ${t} - ${e[s]} * outShapeStrides[${s}]`:`index -= ${e[s]} * outShapeStrides[${s}]`};`).join("")}function bu(e,n){const t=e.length,a=e.map(s=>`${n}[${s}]`),r=new Array(t-1);r[t-2]=a[t-1];for(let s=t-3;s>=0;--s)r[s]=`(${r[s+1]} * ${a[s+1]})`;return r}function Ru(e,n,t="index"){const a=bu(e.map((r,s)=>s),n);return a.map((r,s)=>`${`int ${e[s]} = ${t} / ${a[s]}`}; ${s===a.length-1?`int ${e[s+1]} = ${t} - ${e[s]} * ${a[s]}`:`index -= ${e[s]} * ${a[s]}`};`).join("")}function Kt(e){const n=Oe(e).map(t=>t.toString());return`
  int getFlatIndex(ivec3 coords) {
    return coords.x * ${n[0]} + coords.y * ${n[1]} + coords.z;
  }
`}function jt(){return`
  int getFlatIndex(ivec3 coords) {
    return coords.x * outShapeStrides[0] + coords.y * outShapeStrides[1] + coords.z;
  }
`}var ha=`
  const float FLOAT_MAX = 1.70141184e38;
  const float FLOAT_MIN = 1.17549435e-38;

  lowp vec4 encode_float(highp float v) {
    if (isnan(v)) {
      return vec4(255, 255, 255, 255);
    }

    highp float av = abs(v);

    if(av < FLOAT_MIN) {
      return vec4(0.0, 0.0, 0.0, 0.0);
    } else if(v > FLOAT_MAX) {
      return vec4(0.0, 0.0, 128.0, 127.0) / 255.0;
    } else if(v < -FLOAT_MAX) {
      return vec4(0.0, 0.0,  128.0, 255.0) / 255.0;
    }

    highp vec4 c = vec4(0,0,0,0);

    highp float e = floor(log2(av));
    highp float m = exp2(fract(log2(av))) - 1.0;

    c[2] = floor(128.0 * m);
    m -= c[2] / 128.0;
    c[1] = floor(32768.0 * m);
    m -= c[1] / 32768.0;
    c[0] = floor(8388608.0 * m);

    highp float ebias = e + 127.0;
    c[3] = floor(ebias / 2.0);
    ebias -= c[3] * 2.0;
    c[2] += floor(ebias) * 128.0;

    c[3] += 128.0 * step(0.0, -v);

    return c / 255.0;
  }
`;C();var{getBroadcastDims:fa}=bi;function yu(e,n,t){const a=[];if(e.forEach(p=>{const h=E(p.shapeInfo.logicalShape);if(p.shapeInfo.isUniform?a.push(`uniform float ${p.name}${h>1?`[${h}]`:""};`):(a.push(`uniform sampler2D ${p.name};`),a.push(`uniform int offset${p.name};`)),t.enableShapeUniforms){const{uniformShape:f}=qt(t.packedInputs,p.shapeInfo.logicalShape,p.shapeInfo.texShape);switch(f.length){case 1:a.push(`uniform int ${p.name}Shape;`);break;case 2:a.push(`uniform ivec2 ${p.name}Shape;`);break;case 3:a.push(`uniform ivec3 ${p.name}Shape;`);break;case 4:a.push(`uniform ivec4 ${p.name}Shape;`)}a.push(`uniform ivec2 ${p.name}TexShape;`)}}),t.enableShapeUniforms){switch(n.logicalShape.length){case 1:a.push("uniform int outShape;");break;case 2:a.push("uniform ivec2 outShape;"),a.push("uniform int outShapeStrides;");break;case 3:a.push("uniform ivec3 outShape;"),a.push("uniform ivec2 outShapeStrides;");break;case 4:a.push("uniform ivec4 outShape;"),a.push("uniform ivec3 outShapeStrides;")}a.push("uniform ivec2 outTexShape;")}t.customUniforms&&t.customUniforms.forEach(p=>{a.push(`uniform ${p.type} ${p.name}${p.arrayIndex?`[${p.arrayIndex}]`:""};`)});const r=a.join(`
`),s=e.map(p=>Su(p,n,t.packedInputs,t.enableShapeUniforms)).join(`
`),o=n.texShape,i=G(),u=Iu(i);let l,c,d=ku(i);return n.isPacked?(l=Tu(n.logicalShape,o,t.enableShapeUniforms),c=Eu(i)):(l=wu(n.logicalShape,o,t.enableShapeUniforms),c=Nu(i)),t.packedInputs&&(d+=Pu),[d,u,c,r,l,s,t.userCode].join(`
`)}function Pe(e,n=!1){const t=e.shapeInfo.logicalShape;switch(t.length){case 0:return Xu(e,n);case 1:return ju(e,n);case 2:return Yu(e,n);case 3:return Zu(e,n);case 4:return el(e,n);case 5:return tl(e);case 6:return nl(e);default:throw new Error(`${t.length}-D input sampling is not yet supported`)}}function xa(e,n){switch(e.shapeInfo.logicalShape.length){case 0:return Hu(e);case 1:return Ku(e,n);case 2:return qu(e,n);case 3:return Qu(e,n);default:return Ju(e,n)}}function Su(e,n,t=!1,a){let r="";t?r+=xa(e,a):r+=Pe(e,a);const s=e.shapeInfo.logicalShape,o=n.logicalShape;return s.length<=o.length&&(t?r+=al(e,n):r+=rl(e,n)),r}function Tu(e,n,t){switch(e.length){case 0:return ma();case 1:return Du(e,n,t);case 2:return Gu(e,n,t);case 3:return Lu(e,n,t);default:return Vu(e,n,t)}}function wu(e,n,t){switch(e.length){case 0:return ma();case 1:return _u(e,n,t);case 2:return zu(e,n,t);case 3:return Bu(e,n,t);case 4:return Uu(e,n,t);case 5:return Wu(e,n);case 6:return Mu(e,n);default:throw new Error(`${e.length}-D output sampling is not yet supported`)}}function Iu(e){return`
    float sampleTexture(sampler2D textureSampler, vec2 uv) {
      return ${e.texture2D}(textureSampler, uv).r;
    }
  `}function Nu(e){return`
    void setOutput(float val) {
      ${e.output} = vec4(val, 0, 0, 0);
    }
  `}function Eu(e){return`
    void setOutput(vec4 val) {
      ${e.output} = val;
    }
  `}function ku(e){return`${e.version}
    precision highp float;
    precision highp int;
    precision highp sampler2D;
    ${e.varyingFs} vec2 resultUV;
    ${e.defineOutput}
    const vec2 halfCR = vec2(0.5, 0.5);

    struct ivec5
    {
      int x;
      int y;
      int z;
      int w;
      int u;
    };

    struct ivec6
    {
      int x;
      int y;
      int z;
      int w;
      int u;
      int v;
    };

    uniform float NAN;
    ${e.defineSpecialNaN}
    ${e.defineSpecialInf}
    ${e.defineRound}

    int imod(int x, int y) {
      return x - y * (x / y);
    }

    int idiv(int a, int b, float sign) {
      int res = a / b;
      int mod = imod(a, b);
      if (sign < 0. && mod != 0) {
        res -= 1;
      }
      return res;
    }

    //Based on the work of Dave Hoskins
    //https://www.shadertoy.com/view/4djSRW
    #define HASHSCALE1 443.8975
    float random(float seed){
      vec2 p = resultUV * seed;
      vec3 p3  = fract(vec3(p.xyx) * HASHSCALE1);
      p3 += dot(p3, p3.yzx + 19.19);
      return fract((p3.x + p3.y) * p3.z);
    }

    ${Ou}
    ${Au}
    ${Fu}
  `}var Ou=`
vec2 uvFromFlat(int texNumR, int texNumC, int index) {
  int texR = index / texNumC;
  int texC = index - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
vec2 packedUVfrom1D(int texNumR, int texNumC, int index) {
  int texelIndex = index / 2;
  int texR = texelIndex / texNumC;
  int texC = texelIndex - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
`,Au=`
vec2 packedUVfrom2D(int texelsInLogicalRow, int texNumR,
  int texNumC, int row, int col) {
  int texelIndex = (row / 2) * texelsInLogicalRow + (col / 2);
  int texR = texelIndex / texNumC;
  int texC = texelIndex - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
`,Fu=`
vec2 packedUVfrom3D(int texNumR, int texNumC,
    int texelsInBatch, int texelsInLogicalRow, int b,
    int row, int col) {
  int index = b * texelsInBatch + (row / 2) * texelsInLogicalRow + (col / 2);
  int texR = index / texNumC;
  int texC = index - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
`,Pu=`
  float getChannel(vec4 frag, vec2 innerDims) {
    vec2 modCoord = mod(innerDims, 2.);
    return modCoord.x == 0. ?
      (modCoord.y == 0. ? frag.r : frag.g) :
      (modCoord.y == 0. ? frag.b : frag.a);
  }
  float getChannel(vec4 frag, int dim) {
    float modCoord = mod(float(dim), 2.);
    return modCoord == 0. ? frag.r : frag.g;
  }
`;function ma(){return`
    int getOutputCoords() {
      return 0;
    }
  `}function Du(e,n,t){const a=[Math.ceil(n[0]/2),Math.ceil(n[1]/2)];return a[0]===1?t?`
      int getOutputCoords() {
        return 2 * int(resultUV.x * ceil(float(outTexShape[1]) / 2.0));
      }
    `:`
      int getOutputCoords() {
        return 2 * int(resultUV.x * ${a[1]}.0);
      }
    `:a[1]===1?t?`
      int getOutputCoords() {
        return 2 * int(resultUV.y * ceil(float(outTexShape[0]) / 2.0));
      }
    `:`
      int getOutputCoords() {
        return 2 * int(resultUV.y * ${a[0]}.0);
      }
    `:t?`
    int getOutputCoords() {
      ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(packedTexShape[0], packedTexShape[1]));
      return 2 * (resTexRC.x * packedTexShape[1] + resTexRC.y);
    }
  `:`
    int getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${a[0]}, ${a[1]}));
      return 2 * (resTexRC.x * ${a[1]} + resTexRC.y);
    }
  `}function _u(e,n,t){return n[0]===1?t?`
      int getOutputCoords() {
        return int(resultUV.x * float(outTexShape[1]));
      }
    `:`
      int getOutputCoords() {
        return int(resultUV.x * ${n[1]}.0);
      }
    `:n[1]===1?t?`
      int getOutputCoords() {
        return int(resultUV.y * float(outTexShape[0]));
      }
    `:`
      int getOutputCoords() {
        return int(resultUV.y * ${n[0]}.0);
      }
    `:t?`
    int getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(outTexShape[0], outTexShape[1]));
      return resTexRC.x * outTexShape[1] + resTexRC.y;
    }
  `:`
    int getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${n[0]}, ${n[1]}));
      return resTexRC.x * ${n[1]} + resTexRC.y;
    }
  `}function Lu(e,n,t){if(t)return`
    ivec3 getOutputCoords() {
      ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
      int texelsInLogicalRow = int(ceil(float(outShape[2]) / 2.0));
      int texelsInBatch = texelsInLogicalRow * int(ceil(float(outShape[1]) / 2.0));
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(packedTexShape[0], packedTexShape[1]));
      int index = resTexRC.x * packedTexShape[1] + resTexRC.y;

      int b = index / texelsInBatch;
      index -= b * texelsInBatch;

      int r = 2 * (index / texelsInLogicalRow);
      int c = imod(index, texelsInLogicalRow) * 2;

      return ivec3(b, r, c);
    }
  `;const a=[Math.ceil(n[0]/2),Math.ceil(n[1]/2)],r=Math.ceil(e[2]/2),s=r*Math.ceil(e[1]/2);return`
    ivec3 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${a[0]}, ${a[1]}));
      int index = resTexRC.x * ${a[1]} + resTexRC.y;

      int b = index / ${s};
      index -= b * ${s};

      int r = 2 * (index / ${r});
      int c = imod(index, ${r}) * 2;

      return ivec3(b, r, c);
    }
  `}function Bu(e,n,t){if(t)return`
  ivec3 getOutputCoords() {
    ivec2 resTexRC = ivec2(resultUV.yx *
                           vec2(outTexShape[0], outTexShape[1]));
    int index = resTexRC.x * outTexShape[1] + resTexRC.y;
    ${bt(["r","c","d"],e)}
    return ivec3(r, c, d);
  }
`;const a=Re(["r","c","d"],e);return`
    ivec3 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${n[0]}, ${n[1]}));
      int index = resTexRC.x * ${n[1]} + resTexRC.y;
      ${a}
      return ivec3(r, c, d);
    }
  `}function Vu(e,n,t){if(t)return`
    ivec4 getOutputCoords() {
      ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(packedTexShape[0], packedTexShape[1]));
      int index = resTexRC.x * packedTexShape[1] + resTexRC.y;

      int texelsInLogicalRow = int(ceil(float(outShape[3]) / 2.0));
      int texelsInBatch = texelsInLogicalRow * int(ceil(float(outShape[2]) / 2.0));
      int texelsInBatchN = texelsInBatch * outShape[1];

      int b2 = index / texelsInBatchN;
      index -= b2 * texelsInBatchN;

      int b = index / texelsInBatch;
      index -= b * texelsInBatch;

      int r = 2 * (index / texelsInLogicalRow);
      int c = imod(index, texelsInLogicalRow) * 2;

      return ivec4(b2, b, r, c);
    }
  `;const a=[Math.ceil(n[0]/2),Math.ceil(n[1]/2)],r=Math.ceil(e[e.length-1]/2),s=r*Math.ceil(e[e.length-2]/2);let o=s,i="",u="b, r, c";for(let l=2;l<e.length-1;l++)o*=e[e.length-l-1],i=`
      int b${l} = index / ${o};
      index -= b${l} * ${o};
    `+i,u=`b${l}, `+u;return`
    ivec${e.length} getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${a[0]}, ${a[1]}));
      int index = resTexRC.x * ${a[1]} + resTexRC.y;

      ${i}

      int b = index / ${s};
      index -= b * ${s};

      int r = 2 * (index / ${r});
      int c = imod(index, ${r}) * 2;

      return ivec${e.length}(${u});
    }
  `}function Uu(e,n,t){if(t)return`
    ivec4 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
        vec2(outTexShape[0], outTexShape[1]));
      int index = resTexRC.x * outTexShape[1] + resTexRC.y;
      ${bt(["r","c","d","d2"],e)}
      return ivec4(r, c, d, d2);
    }
  `;const a=Re(["r","c","d","d2"],e);return`
    ivec4 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
        vec2(${n[0]}, ${n[1]}));
      int index = resTexRC.x * ${n[1]} + resTexRC.y;
      ${a}
      return ivec4(r, c, d, d2);
    }
  `}function Wu(e,n){const t=Re(["r","c","d","d2","d3"],e);return`
    ivec5 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx * vec2(${n[0]},
                             ${n[1]}));

      int index = resTexRC.x * ${n[1]} + resTexRC.y;

      ${t}

      ivec5 outShape = ivec5(r, c, d, d2, d3);
      return outShape;
    }
  `}function Mu(e,n){const t=Re(["r","c","d","d2","d3","d4"],e);return`
    ivec6 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
        vec2(${n[0]}, ${n[1]}));
      int index = resTexRC.x * ${n[1]} + resTexRC.y;

      ${t}

      ivec6 result = ivec6(r, c, d, d2, d3, d4);
      return result;
    }
  `}function Gu(e,n,t){const a=[Math.ceil(n[0]/2),Math.ceil(n[1]/2)];if(H(e,n))return t?`
      ivec2 getOutputCoords() {
        ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
        return 2 * ivec2(resultUV.yx * vec2(packedTexShape[0], packedTexShape[1]));
      }
    `:`
      ivec2 getOutputCoords() {
        return 2 * ivec2(resultUV.yx * vec2(${a[0]}, ${a[1]}));
      }
    `;const r=Math.ceil(e[1]/2);return t?`
    ivec2 getOutputCoords() {
      ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
      int texelsInLogicalRow = int(ceil(float(outShape[1]) / 2.0));
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(packedTexShape[0], packedTexShape[1]));

      int index = resTexRC.x * packedTexShape[1] + resTexRC.y;
      int r = 2 * (index / texelsInLogicalRow);
      int c = imod(index, texelsInLogicalRow) * 2;

      return ivec2(r, c);
    }
  `:`
    ivec2 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${a[0]}, ${a[1]}));

      int index = resTexRC.x * ${a[1]} + resTexRC.y;
      int r = 2 * (index / ${r});
      int c = imod(index, ${r}) * 2;

      return ivec2(r, c);
    }
  `}function zu(e,n,t){return H(e,n)?t?`
      ivec2 getOutputCoords() {
        return ivec2(resultUV.yx * vec2(outTexShape[0], outTexShape[1]));
      }
    `:`
      ivec2 getOutputCoords() {
        return ivec2(resultUV.yx * vec2(${n[0]}, ${n[1]}));
      }
    `:e[1]===1?t?`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(outTexShape[0], outTexShape[1]));
        int index = resTexRC.x * outTexShape[1] + resTexRC.y;
        return ivec2(index, 0);
      }
    `:`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(${n[0]}, ${n[1]}));
        int index = resTexRC.x * ${n[1]} + resTexRC.y;
        return ivec2(index, 0);
      }
    `:e[0]===1?t?`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(outTexShape[0], outTexShape[1]));
        int index = resTexRC.x * outTexShape[1] + resTexRC.y;
        return ivec2(0, index);
      }
    `:`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(${n[0]}, ${n[1]}));
        int index = resTexRC.x * ${n[1]} + resTexRC.y;
        return ivec2(0, index);
      }
    `:t?`
    ivec2 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(outTexShape[0], outTexShape[1]));
      int index = resTexRC.x * outTexShape[1] + resTexRC.y;
      int r = index / outShape[1];
      int c = index - r * outShape[1];
      return ivec2(r, c);
    }
  `:`
    ivec2 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${n[0]}, ${n[1]}));
      int index = resTexRC.x * ${n[1]} + resTexRC.y;
      int r = index / ${e[1]};
      int c = index - r * ${e[1]};
      return ivec2(r, c);
    }
  `}function ye(e){return`offset${e}`}function Hu(e){const n=e.name;return`
    vec4 ${"get"+n.charAt(0).toUpperCase()+n.slice(1)}() {
      return ${G().texture2D}(${n}, halfCR);
    }
  `}function Xu(e,n){const t=e.name,a="get"+t.charAt(0).toUpperCase()+t.slice(1);if(e.shapeInfo.isUniform)return`float ${a}() {return ${t};}`;const[r,s]=e.shapeInfo.texShape;if(r===1&&s===1)return`
      float ${a}() {
        return sampleTexture(${t}, halfCR);
      }
    `;const o=ye(t);if(n)return`
    float ${a}() {
      vec2 uv = uvFromFlat(${t}TexShape[0], ${t}TexShape[1], ${o});
      return sampleTexture(${t}, uv);
    }
  `;const[i,u]=e.shapeInfo.texShape;return`
    float ${a}() {
      vec2 uv = uvFromFlat(${i}, ${u}, ${o});
      return sampleTexture(${t}, uv);
    }
  `}function Ku(e,n){const t=e.name,a="get"+t.charAt(0).toUpperCase()+t.slice(1),r=e.shapeInfo.texShape,s=G();if(n)return`
    vec4 ${a}(int index) {
      ivec2 packedTexShape = ivec2(ceil(float(${t}TexShape[0]) / 2.0), ceil(float(${t}TexShape[1]) / 2.0));
      vec2 uv = packedUVfrom1D(
        packedTexShape[0], packedTexShape[1], index);
      return ${s.texture2D}(${t}, uv);
    }
  `;const o=[Math.ceil(r[0]/2),Math.ceil(r[1]/2)];return`
    vec4 ${a}(int index) {
      vec2 uv = packedUVfrom1D(
        ${o[0]}, ${o[1]}, index);
      return ${s.texture2D}(${t}, uv);
    }
  `}function ju(e,n){const t=e.name,a="get"+t.charAt(0).toUpperCase()+t.slice(1);if(e.shapeInfo.isUniform)return`
      float ${a}(int index) {
        ${De(e)}
      }
    `;const r=e.shapeInfo.texShape,s=r[0],o=r[1];if(o===1&&s===1)return`
      float ${a}(int index) {
        return sampleTexture(${t}, halfCR);
      }
    `;const i=ye(t);return o===1?n?`
      float ${a}(int index) {
        vec2 uv = vec2(0.5, (float(index + ${i}) + 0.5) / float(${t}TexShape[0]));
        return sampleTexture(${t}, uv);
      }
    `:`
      float ${a}(int index) {
        vec2 uv = vec2(0.5, (float(index + ${i}) + 0.5) / ${s}.0);
        return sampleTexture(${t}, uv);
      }
    `:s===1?n?`
      float ${a}(int index) {
        vec2 uv = vec2((float(index + ${i}) + 0.5) / float(${t}TexShape[1]), 0.5);
        return sampleTexture(${t}, uv);
      }
    `:`
      float ${a}(int index) {
        vec2 uv = vec2((float(index + ${i}) + 0.5) / ${o}.0, 0.5);
        return sampleTexture(${t}, uv);
      }
    `:n?`
    float ${a}(int index) {
      vec2 uv = uvFromFlat(${t}TexShape[0], ${t}TexShape[1], index + ${i});
      return sampleTexture(${t}, uv);
    }
  `:`
    float ${a}(int index) {
      vec2 uv = uvFromFlat(${s}, ${o}, index + ${i});
      return sampleTexture(${t}, uv);
    }
  `}function qu(e,n){const t=e.shapeInfo.logicalShape,a=e.name,r="get"+a.charAt(0).toUpperCase()+a.slice(1),s=e.shapeInfo.texShape,o=s[0],i=s[1],u=G();if(s!=null&&H(t,s))return n?`
      vec4 ${r}(int row, int col) {
        vec2 uv = (vec2(col, row) + halfCR) / vec2(${a}TexShape[1], ${a}TexShape[0]);

        return ${u.texture2D}(${a}, uv);
      }
    `:`
      vec4 ${r}(int row, int col) {
        vec2 uv = (vec2(col, row) + halfCR) / vec2(${i}.0, ${o}.0);

        return ${u.texture2D}(${a}, uv);
      }
    `;if(n)return`
    vec4 ${r}(int row, int col) {
      ivec2 packedTexShape = ivec2(ceil(float(${a}TexShape[0]) / 2.0), ceil(float(${a}TexShape[1]) / 2.0));
      int valuesPerRow = int(ceil(float(${a}Shape[1]) / 2.0));
      vec2 uv = packedUVfrom2D(valuesPerRow, packedTexShape[0], packedTexShape[1], row, col);
      return ${u.texture2D}(${a}, uv);
    }
  `;const l=[Math.ceil(s[0]/2),Math.ceil(s[1]/2)];return`
    vec4 ${r}(int row, int col) {
      vec2 uv = packedUVfrom2D(${Math.ceil(t[1]/2)}, ${l[0]}, ${l[1]}, row, col);
      return ${u.texture2D}(${a}, uv);
    }
  `}function Yu(e,n){const t=e.shapeInfo.logicalShape,a=e.name,r="get"+a.charAt(0).toUpperCase()+a.slice(1),s=e.shapeInfo.texShape;if(s!=null&&H(t,s)){if(n)return`
      float ${r}(int row, int col) {
        vec2 uv = (vec2(col, row) + halfCR) / vec2(${a}TexShape[1], ${a}TexShape[0]);
        return sampleTexture(${a}, uv);
      }
    `;const p=s[0];return`
    float ${r}(int row, int col) {
      vec2 uv = (vec2(col, row) + halfCR) / vec2(${s[1]}.0, ${p}.0);
      return sampleTexture(${a}, uv);
    }
  `}const{newShape:o,keptDims:i}=be(t),u=o;if(u.length<t.length)return`
      ${Pe(_e(e,u),n)}
      float ${r}(int row, int col) {
        return ${r}(${Le(["row","col"],i)});
      }
    `;if(e.shapeInfo.isUniform)return`
      float ${r}(int row, int col) {
        int index = round(dot(vec2(row, col), vec2(${t[1]}, 1)));
        ${De(e)}
      }
    `;const l=s[0],c=s[1],d=ye(a);return c===1?n?`
      float ${r}(int row, int col) {
        float index = dot(vec3(row, col, ${d}), vec3(${a}Shape[1], 1, 1));
        vec2 uv = vec2(0.5, (index + 0.5) / float(${a}TexShape[0]));
        return sampleTexture(${a}, uv);
      }
    `:`
    float ${r}(int row, int col) {
      float index = dot(vec3(row, col, ${d}), vec3(${t[1]}, 1, 1));
      vec2 uv = vec2(0.5, (index + 0.5) / ${l}.0);
      return sampleTexture(${a}, uv);
    }
  `:l===1?n?`
      float ${r}(int row, int col) {
        float index = dot(vec3(row, col, ${d}), vec3(${a}Shape[1], 1, 1));
        vec2 uv = vec2((index + 0.5) / float(${a}TexShape[1]), 0.5);
        return sampleTexture(${a}, uv);
      }
    `:`
    float ${r}(int row, int col) {
      float index = dot(vec3(row, col, ${d}), vec3(${t[1]}, 1, 1));
      vec2 uv = vec2((index + 0.5) / ${c}.0, 0.5);
      return sampleTexture(${a}, uv);
    }
  `:n?`
      float ${r}(int row, int col) {
        // Explicitly use integer operations as dot() only works on floats.
        int index = row * ${a}Shape[1] + col + ${d};
        vec2 uv = uvFromFlat(${a}TexShape[0], ${a}TexShape[1], index);
        return sampleTexture(${a}, uv);
      }
    `:`
  float ${r}(int row, int col) {
    // Explicitly use integer operations as dot() only works on floats.
    int index = row * ${t[1]} + col + ${d};
    vec2 uv = uvFromFlat(${l}, ${c}, index);
    return sampleTexture(${a}, uv);
  }
`}function Qu(e,n){const t=e.shapeInfo.logicalShape,a=e.name,r="get"+a.charAt(0).toUpperCase()+a.slice(1),s=e.shapeInfo.texShape,o=[Math.ceil(s[0]/2),Math.ceil(s[1]/2)];if(t[0]===1)return`
        ${xa(_e(e,t.slice(1)),n)}
        vec4 ${r}(int b, int row, int col) {
          return ${r}(${Le(["b","row","col"],[1,2])});
        }
      `;const i=G();if(n)return`
    vec4 ${r}(int b, int row, int col) {
      ivec2 packedTexShape = ivec2(ceil(float(${a}TexShape[0]) / 2.0), ceil(float(${a}TexShape[1]) / 2.0));
      int valuesPerRow = int(ceil(float(${a}Shape[2]) / 2.0));
      int texelsInBatch = valuesPerRow * int(ceil(float(${a}Shape[1]) / 2.0));
      vec2 uv = packedUVfrom3D(
        packedTexShape[0], packedTexShape[1], texelsInBatch, valuesPerRow, b, row, col);
      return ${i.texture2D}(${a}, uv);
    }
  `;const u=o[0],l=o[1],c=Math.ceil(t[2]/2);return`
    vec4 ${r}(int b, int row, int col) {
      vec2 uv = packedUVfrom3D(
        ${u}, ${l}, ${c*Math.ceil(t[1]/2)}, ${c}, b, row, col);
      return ${i.texture2D}(${a}, uv);
    }
  `}function Zu(e,n){const t=e.shapeInfo.logicalShape,a=e.name,r="get"+a.charAt(0).toUpperCase()+a.slice(1),s=t[1]*t[2],o=t[2],{newShape:i,keptDims:u}=be(t),l=i;if(l.length<t.length)return`
        ${Pe(_e(e,l),n)}
        float ${r}(int row, int col, int depth) {
          return ${r}(${Le(["row","col","depth"],u)});
        }
      `;if(e.shapeInfo.isUniform)return`
      float ${r}(int row, int col, int depth) {
        int index = round(dot(vec3(row, col, depth),
                          vec3(${s}, ${o}, 1)));
        ${De(e)}
      }
    `;const c=e.shapeInfo.texShape,d=c[0],p=c[1],h=e.shapeInfo.flatOffset;if(p===s&&h==null)return n?`
      float ${r}(int row, int col, int depth) {
        int stride1 = ${a}Shape[2];
        float texR = float(row);
        float texC = dot(vec2(col, depth), vec2(stride1, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${a}TexShape[1], ${a}TexShape[0]);
        return sampleTexture(${a}, uv);
      }
    `:`
        float ${r}(int row, int col, int depth) {
          float texR = float(row);
          float texC = dot(vec2(col, depth), vec2(${o}, 1));
          vec2 uv = (vec2(texC, texR) + halfCR) /
                     vec2(${p}.0, ${d}.0);
          return sampleTexture(${a}, uv);
        }
      `;if(p===o&&h==null)return n?`
      float ${r}(int row, int col, int depth) {
        float texR = dot(vec2(row, col), vec2(${a}Shape[1], 1));
        float texC = float(depth);
        vec2 uv = (vec2(texC, texR) + halfCR) / vec2(${a}TexShape[1], ${a}TexShape[0]);
        return sampleTexture(${a}, uv);
      }
    `:`
    float ${r}(int row, int col, int depth) {
      float texR = dot(vec2(row, col), vec2(${t[1]}, 1));
      float texC = float(depth);
      vec2 uv = (vec2(texC, texR) + halfCR) / vec2(${p}.0, ${d}.0);
      return sampleTexture(${a}, uv);
    }
  `;const f=ye(a);return n?`
    float ${r}(int row, int col, int depth) {
      // Explicitly use integer operations as dot() only works on floats.
      int stride0 = ${a}Shape[1] * ${a}Shape[2];
      int stride1 = ${a}Shape[2];
      int index = row * stride0 + col * stride1 + depth + ${f};
      vec2 uv = uvFromFlat(${a}TexShape[0], ${a}TexShape[1], index);
      return sampleTexture(${a}, uv);
    }
    `:`
      float ${r}(int row, int col, int depth) {
        // Explicitly use integer operations as dot() only works on floats.
        int index = row * ${s} + col * ${o} + depth + ${f};
        vec2 uv = uvFromFlat(${d}, ${p}, index);
        return sampleTexture(${a}, uv);
      }
  `}function Ju(e,n){const t=e.name,a="get"+t.charAt(0).toUpperCase()+t.slice(1),r=G();if(n)return`
    vec4 ${a}(int b2, int b, int row, int col) {
      int valuesPerRow = int(ceil(float(${t}Shape[3]) / 2.0));
      int texelsInBatch = valuesPerRow * int(ceil(float(${t}Shape[2]) / 2.0));
      int index = b * texelsInBatch + (row / 2) * valuesPerRow + (col / 2);
      texelsInBatch *= ${t}Shape[1];
      index = b2 * texelsInBatch + index;
      ivec2 packedTexShape = ivec2(ceil(float(${t}TexShape[0]) / 2.0), ceil(float(${t}TexShape[1]) / 2.0));
      int texR = index / packedTexShape[1];
      int texC = index - texR * packedTexShape[1];
      vec2 uv = (vec2(texC, texR) + halfCR) / vec2(packedTexShape[1], packedTexShape[0]); return ${r.texture2D}(${t}, uv);
    }
  `;const s=e.shapeInfo.logicalShape,o=s.length,i=e.shapeInfo.texShape,u=[Math.ceil(i[0]/2),Math.ceil(i[1]/2)],l=u[0],c=u[1],d=Math.ceil(s[o-1]/2);let p=d*Math.ceil(s[o-2]/2),h="int b, int row, int col",f=`b * ${p} + (row / 2) * ${d} + (col / 2)`;for(let g=2;g<o-1;g++)h=`int b${g}, `+h,p*=s[o-g-1],f=`b${g} * ${p} + `+f;return`
    vec4 ${a}(${h}) {
      int index = ${f};
      int texR = index / ${c};
      int texC = index - texR * ${c};
      vec2 uv = (vec2(texC, texR) + halfCR) / vec2(${c}, ${l});
      return ${r.texture2D}(${t}, uv);
    }
  `}function el(e,n){const t=e.shapeInfo.logicalShape,a=e.name,r="get"+a.charAt(0).toUpperCase()+a.slice(1),s=t[3],o=t[2]*s,i=t[1]*o,{newShape:u,keptDims:l}=be(t);if(u.length<t.length)return`
      ${Pe(_e(e,u),n)}
      float ${r}(int row, int col, int depth, int depth2) {
        return ${r}(${Le(["row","col","depth","depth2"],l)});
      }
    `;if(e.shapeInfo.isUniform)return`
      float ${r}(int row, int col, int depth, int depth2) {
        int index = round(dot(vec4(row, col, depth, depth2),
                          vec4(${i}, ${o}, ${s}, 1)));
        ${De(e)}
      }
    `;const c=e.shapeInfo.flatOffset,d=e.shapeInfo.texShape,p=d[0],h=d[1],f=`int stride2 = ${a}Shape[3];`,g=`int stride1 = ${a}Shape[2] * stride2;`,x=`int stride0 = ${a}Shape[1] * stride1;`;if(h===i&&c==null)return n?`
      float ${r}(int row, int col, int depth, int depth2) {
        ${f}
        ${g}
        float texR = float(row);
        float texC =
            dot(vec3(col, depth, depth2),
                vec3(stride1, stride2, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${a}TexShape[1], ${a}TexShape[0]);
        return sampleTexture(${a}, uv);
      }
    `:`
      float ${r}(int row, int col, int depth, int depth2) {
        float texR = float(row);
        float texC =
            dot(vec3(col, depth, depth2),
                vec3(${o}, ${s}, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${h}.0, ${p}.0);
        return sampleTexture(${a}, uv);
      }
    `;if(h===s&&c==null)return n?`
      float ${r}(int row, int col, int depth, int depth2) {
        float texR = dot(vec3(row, col, depth),
                         vec3(${a}Shape[1] * ${a}Shape[2], ${a}Shape[2], 1));
        float texC = float(depth2);
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(${a}TexShape[1], ${a}TexShape[0]);
        return sampleTexture(${a}, uv);
      }
    `:`
      float ${r}(int row, int col, int depth, int depth2) {
        float texR = dot(vec3(row, col, depth),
                         vec3(${t[1]*t[2]}, ${t[2]}, 1));
        float texC = float(depth2);
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(${h}.0, ${p}.0);
        return sampleTexture(${a}, uv);
      }
    `;const m=ye(a);return n?`
    float ${r}(int row, int col, int depth, int depth2) {
      // Explicitly use integer operations as dot() only works on floats.
      ${f}
      ${g}
      ${x}
      int index = row * stride0 + col * stride1 +
          depth * stride2 + depth2;
      vec2 uv = uvFromFlat(${a}TexShape[0], ${a}TexShape[1], index + ${m});
      return sampleTexture(${a}, uv);
    }
  `:`
    float ${r}(int row, int col, int depth, int depth2) {
      // Explicitly use integer operations as dot() only works on floats.
      int index = row * ${i} + col * ${o} +
          depth * ${s} + depth2;
      vec2 uv = uvFromFlat(${p}, ${h}, index + ${m});
      return sampleTexture(${a}, uv);
    }
  `}function tl(e){const n=e.shapeInfo.logicalShape,t=e.name,a="get"+t.charAt(0).toUpperCase()+t.slice(1),r=n[4],s=n[3]*r,o=n[2]*s,i=n[1]*o,{newShape:u,keptDims:l}=be(n);if(u.length<n.length)return`
      ${Pe(_e(e,u))}
      float ${a}(int row, int col, int depth, int depth2, int depth3) {
        return ${a}(${Le(["row","col","depth","depth2","depth3"],l)});
      }
    `;if(e.shapeInfo.isUniform)return`
      float ${a}(int row, int col, int depth, int depth2, int depth3) {
        float index = dot(
          vec4(row, col, depth, depth2),
          vec4(${i}, ${o}, ${s}, ${r})) +
          depth3;
        ${De(e)}
      }
    `;const c=e.shapeInfo.flatOffset,d=e.shapeInfo.texShape,p=d[0],h=d[1];return h===i&&c==null?`
      float ${a}(int row, int col, int depth, int depth2, int depth3) {
        int texR = row;
        float texC = dot(vec4(col, depth, depth2, depth3),
                         vec4(${o}, ${s}, ${r}, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${h}.0, ${p}.0);
        return sampleTexture(${t}, uv);
      }
    `:h===r&&c==null?`
      float ${a}(int row, int col, int depth, int depth2, int depth3) {
        float texR = dot(
          vec4(row, col, depth, depth2),
          vec4(${n[1]*n[2]*n[3]},
               ${n[2]*n[3]}, ${n[3]}, 1));
        int texC = depth3;
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(${h}.0, ${p}.0);
        return sampleTexture(${t}, uv);
      }
    `:`
    float ${a}(int row, int col, int depth, int depth2, int depth3) {
      // Explicitly use integer operations as dot() only works on floats.
      int index = row * ${i} + col * ${o} + depth * ${s} +
          depth2 * ${r} + depth3 + ${ye(t)};
      vec2 uv = uvFromFlat(${p}, ${h}, index);
      return sampleTexture(${t}, uv);
    }
  `}function nl(e){const n=e.shapeInfo.logicalShape,t=e.name,a="get"+t.charAt(0).toUpperCase()+t.slice(1),{newShape:r,keptDims:s}=be(n);if(r.length<n.length)return`
      ${Pe(_e(e,r))}
      float ${a}(int row, int col, int depth,
                    int depth2, int depth3, int depth4) {
        return ${a}(${Le(["row","col","depth","depth2","depth3","depth4"],s)});
      }
    `;const o=n[5],i=n[4]*o,u=n[3]*i,l=n[2]*u,c=n[1]*l;if(e.shapeInfo.isUniform)return`
      float ${a}(int row, int col, int depth,
                  int depth2, int depth3, int depth4) {
        int index = round(dot(
          vec4(row, col, depth, depth2),
          vec4(${c}, ${l}, ${u}, ${i})) +
          dot(
            vec2(depth3, depth4),
            vec2(${o}, 1)));
        ${De(e)}
      }
    `;const d=e.shapeInfo.flatOffset,p=e.shapeInfo.texShape,h=p[0],f=p[1];return f===c&&d==null?`
      float ${a}(int row, int col, int depth,
                    int depth2, int depth3, int depth4) {
        int texR = row;
        float texC = dot(vec4(col, depth, depth2, depth3),
          vec4(${l}, ${u}, ${i}, ${o})) +
               float(depth4);
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${f}.0, ${h}.0);
        return sampleTexture(${t}, uv);
      }
    `:f===o&&d==null?`
      float ${a}(int row, int col, int depth,
                    int depth2, int depth3, int depth4) {
        float texR = dot(vec4(row, col, depth, depth2),
          vec4(${n[1]*n[2]*n[3]*n[4]},
               ${n[2]*n[3]*n[4]},
               ${n[3]*n[4]},
               ${n[4]})) + float(depth3);
        int texC = depth4;
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(${f}.0, ${h}.0);
        return sampleTexture(${t}, uv);
      }
    `:`
    float ${a}(int row, int col, int depth,
                  int depth2, int depth3, int depth4) {
      // Explicitly use integer operations as dot() only works on floats.
      int index = row * ${c} + col * ${l} + depth * ${u} +
          depth2 * ${i} + depth3 * ${o} + depth4 + ${ye(t)};
      vec2 uv = uvFromFlat(${h}, ${f}, index);
      return sampleTexture(${t}, uv);
    }
  `}function De(e){const n=e.name,t=E(e.shapeInfo.logicalShape);return t<2?`return ${n};`:`
    for (int i = 0; i < ${t}; i++) {
      if (i == index) {
        return ${n}[i];
      }
    }
  `}function al(e,n){const t=e.name,a=t.charAt(0).toUpperCase()+t.slice(1),r="get"+a+"AtOutCoords",s=e.shapeInfo.logicalShape.length,o=n.logicalShape.length,i=fa(e.shapeInfo.logicalShape,n.logicalShape),u=P(o),l=o-s;let c;const d=["x","y","z","w","u","v"];s===0?c="":o<2&&i.length>=1?c="coords = 0;":c=i.map(x=>`coords.${d[x+l]} = 0;`).join(`
`);let p="";o<2&&s>0?p="coords":p=e.shapeInfo.logicalShape.map((x,m)=>`coords.${d[m+l]}`).join(", ");let h="return outputValue;";const f=E(e.shapeInfo.logicalShape)===1,g=E(n.logicalShape)===1;if(s===1&&!f&&!g)h=`
      return vec4(outputValue.xy, outputValue.xy);
    `;else if(f&&!g)o===1?h=`
        return vec4(outputValue.x, outputValue.x, 0., 0.);
      `:h=`
        return vec4(outputValue.x);
      `;else if(i.length){const x=s-2,m=s-1;i.indexOf(x)>-1&&i.indexOf(m)>-1?h="return vec4(outputValue.x);":i.indexOf(x)>-1?h="return vec4(outputValue.x, outputValue.y, outputValue.x, outputValue.y);":i.indexOf(m)>-1&&(h="return vec4(outputValue.xx, outputValue.zz);")}return`
    vec4 ${r}() {
      ${u} coords = getOutputCoords();
      ${c}
      vec4 outputValue = get${a}(${p});
      ${h}
    }
  `}function rl(e,n){const t=e.name,a=t.charAt(0).toUpperCase()+t.slice(1),r="get"+a+"AtOutCoords",s=n.texShape,o=e.shapeInfo.texShape,i=e.shapeInfo.logicalShape.length,u=n.logicalShape.length;if(!e.shapeInfo.isUniform&&i===u&&e.shapeInfo.flatOffset==null&&H(o,s))return`
      float ${r}() {
        return sampleTexture(${t}, resultUV);
      }
    `;const l=P(u),c=fa(e.shapeInfo.logicalShape,n.logicalShape),d=u-i;let p;const h=["x","y","z","w","u","v"];i===0?p="":u<2&&c.length>=1?p="coords = 0;":p=c.map(g=>`coords.${h[g+d]} = 0;`).join(`
`);let f="";return u<2&&i>0?f="coords":f=e.shapeInfo.logicalShape.map((g,x)=>`coords.${h[x+d]}`).join(", "),`
    float ${r}() {
      ${l} coords = getOutputCoords();
      ${p}
      return get${a}(${f});
    }
  `}function P(e){if(e<=1)return"int";if(e===2)return"ivec2";if(e===3)return"ivec3";if(e===4)return"ivec4";if(e===5)return"ivec5";if(e===6)return"ivec6";throw Error(`GPU for rank ${e} is not yet supported`)}function qt(e,n,t){const{newShape:a,keptDims:r}=be(n),s=n.length,o=e&&s===3&&n[0]===1,i=o?n.slice(1):a,u=!e&&s>1&&!H(n,t)&&a.length<s||o;return{useSqueezeShape:u,uniformShape:u?i:n,keptDims:r}}function _e(e,n){const t=JSON.parse(JSON.stringify(e));return t.shapeInfo.logicalShape=n,t}function Le(e,n){return n.map(t=>e[t]).join(", ")}C();function sl(e,n,t,a){const r=t.map((c,d)=>{const p={logicalShape:c.shape,texShape:c.isUniform?null:c.texData.texShape,isUniform:c.isUniform,isPacked:c.isUniform?!1:c.texData.isPacked,flatOffset:null};return c.texData!=null&&c.texData.slice!=null&&c.texData.slice.flatOffset>0&&(p.flatOffset=c.texData.slice.flatOffset),{name:n.variableNames[d],shapeInfo:p}}),s=r.map(c=>c.shapeInfo),o={logicalShape:a.shape,texShape:a.texData.texShape,isUniform:!1,isPacked:a.texData.isPacked,flatOffset:null},i=yu(r,o,n),u=Xn(e.gl,i),l=e.createProgram(u);return $().get("ENGINE_COMPILE_ONLY")?{program:n,fragmentShader:u,source:i,webGLProgram:l,inShapeInfos:s,outShapeInfo:o,variablesLocations:null,customUniformLocations:null,infLoc:null,nanLoc:null,outShapeLocation:null,outShapeStridesLocation:null,outTexShapeLocation:null}:(e.buildVao(l),Object.assign({program:n,fragmentShader:u,source:i,webGLProgram:l,inShapeInfos:s,outShapeInfo:o},ga(e,n,l)))}function ga(e,n,t){const a=[],r=[];let s,o,i,u=null,l=null;l=e.getUniformLocation(t,"NAN",!1),$().getNumber("WEBGL_VERSION")===1&&(u=e.getUniformLocation(t,"INFINITY",!1));const c=!1;for(const d of n.variableNames){const p={name:d,uniform:e.getUniformLocation(t,d,c),offset:e.getUniformLocation(t,`offset${d}`,c)};n.enableShapeUniforms&&(p.shape=e.getUniformLocation(t,`${d}Shape`,c),p.texShape=e.getUniformLocation(t,`${d}TexShape`,c)),a.push(p)}if(n.enableShapeUniforms&&(s=e.getUniformLocation(t,"outShape",c),i=e.getUniformLocation(t,"outShapeStrides",c),o=e.getUniformLocation(t,"outTexShape",c)),n.customUniforms)for(const d of n.customUniforms)r.push(e.getUniformLocation(t,d.name,c));return{variablesLocations:a,customUniformLocations:r,infLoc:u,nanLoc:l,outShapeLocation:s,outShapeStridesLocation:i,outTexShapeLocation:o}}function pn(e,n){if(e.length!==n.length)throw Error(`Binary was compiled with ${e.length} inputs, but was executed with ${n.length} inputs`);e.forEach((t,a)=>{const r=t.logicalShape,s=n[a],o=s.shape;if(!H(r,o))throw Error(`Binary was compiled with different shapes than the current args. Shapes ${r} and ${o} must match`);if(t.isUniform&&s.isUniform)return;const i=t.texShape,u=s.isUniform?null:s.texData.texShape;if(!H(i,u))throw Error(`Binary was compiled with different texture shapes than the current args. Shape ${i} and ${u} must match`)})}function ol(e,n,t,a,r){n.program.enableShapeUniforms||(pn(n.inShapeInfos,t),pn([n.outShapeInfo],[a]));const s=a.texData.texture,o=a.texData.texShape;a.texData.isPacked?e.setOutputPackedMatrixTexture(s.texture,o[0],o[1]):e.setOutputMatrixTexture(s.texture,o[0],o[1]),e.setProgram(n.webGLProgram),e.bindVertexArray(n.webGLProgram.vao),$().getNumber("WEBGL_VERSION")===1&&n.infLoc!==null&&e.gl.uniform1f(n.infLoc,1/0),n.nanLoc!==null&&e.gl.uniform1f(n.nanLoc,NaN);for(let u=0;u<t.length;++u){const l=t[u],{uniform:c,offset:d,shape:p,texShape:h}=n.variablesLocations[u];if(p){const{uniformShape:f}=qt(n.program.packedInputs,l.shape,l.texData.texShape);switch(f.length){case 1:e.gl.uniform1iv(p,new Int32Array(f));break;case 2:e.gl.uniform2iv(p,new Int32Array(f));break;case 3:e.gl.uniform3iv(p,new Int32Array(f));break;case 4:e.gl.uniform4iv(p,new Int32Array(f))}}if(h&&e.gl.uniform2i(h,l.texData.texShape[0],l.texData.texShape[1]),c!=null){if(l.isUniform){if(E(l.shape)<2)e.gl.uniform1f(c,l.uniformValues[0]);else{let f=l.uniformValues;f instanceof Float32Array||(f=new Float32Array(f)),e.gl.uniform1fv(c,f)}continue}l.texData.slice!=null&&d!=null&&e.gl.uniform1i(d,l.texData.slice.flatOffset),e.setInputMatrixTexture(l.texData.texture.texture,c,u)}}const i=n.outShapeLocation;if(i)switch(a.shape.length){case 1:e.gl.uniform1iv(i,new Int32Array(a.shape));break;case 2:e.gl.uniform2iv(i,new Int32Array(a.shape));break;case 3:e.gl.uniform3iv(i,new Int32Array(a.shape));break;case 4:e.gl.uniform4iv(i,new Int32Array(a.shape))}if(n.outShapeStridesLocation){const u=Oe(a.shape);switch(a.shape.length){case 2:e.gl.uniform1iv(n.outShapeStridesLocation,new Int32Array(u));break;case 3:e.gl.uniform2iv(n.outShapeStridesLocation,new Int32Array(u));break;case 4:e.gl.uniform3iv(n.outShapeStridesLocation,new Int32Array(u))}}if(n.outTexShapeLocation&&e.gl.uniform2i(n.outTexShapeLocation,a.texData.texShape[0],a.texData.texShape[1]),n.program.customUniforms&&r)for(let u=0;u<n.program.customUniforms.length;++u){const l=n.program.customUniforms[u],c=n.customUniformLocations[u],d=r[u];if(l.type==="float")e.gl.uniform1fv(c,d);else if(l.type==="vec2")e.gl.uniform2fv(c,d);else if(l.type==="vec3")e.gl.uniform3fv(c,d);else if(l.type==="vec4")e.gl.uniform4fv(c,d);else if(l.type==="int")e.gl.uniform1iv(c,d);else if(l.type==="ivec2")e.gl.uniform2iv(c,d);else if(l.type==="ivec3")e.gl.uniform3iv(c,d);else if(l.type==="ivec4")e.gl.uniform4iv(c,d);else throw Error(`uniform type ${l.type} is not supported yet.`)}e.executeProgram()}function il(e,n,t){let a="";n.concat(t).forEach(o=>{const i=o.texData!=null&&o.texData.slice!=null&&o.texData.slice.flatOffset>0;if(e.enableShapeUniforms&&!o.isUniform){const u=o.texData.texShape,{useSqueezeShape:l,uniformShape:c,keptDims:d}=qt(e.packedInputs,o.shape,u);let p="",h="",f="";if(c.length===1&&e.packedInputs){const y=[Math.ceil(u[0]/2),Math.ceil(u[1]/2)];p=`${y[0]>1}_${y[1]>1}`}else if(c.length===2&&!e.packedInputs)h=`${c[0]>1}_${c[1]>1}`;else if(c.length>2&&!e.packedInputs){const y=Oe(c);f=`${y[0]===u[1]}_${y[y.length-1]===u[1]}`}const g=o.shape.length,x=c.length===2&&H(o.shape,u),m=E(o.shape)===1,v=_s(o.shape,t.shape),R=!e.packedInputs&&g===t.shape.length&&H(u,t.texData.texShape),b=e.packedInputs||c.length>2?"":`${u[0]>1}_${u[1]>1}`;a+=`${g}_${R}_${l?d:""}_${c.length}_${m}_${v}_${x}_${p}_${h}_${f}_${b}_${i}`}else{const u=o.isUniform?"uniform":o.texData.texShape;a+=`${o.shape}_${u}_${i}`}});const r=e.userCode;let s=e.constructor.name;return s+="_"+a+"_"+r+`${$().getNumber("WEBGL_VERSION")}`,s}function U(e){return $().getBool("WEBGL_USE_SHAPES_UNIFORMS")&&e<=4}var ul=class{constructor(e){this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0,this.outPackingScheme=He.DENSE,this.customUniforms=[{name:"texShape",type:"ivec2"}];const n=G();this.outputShape=e,this.enableShapeUniforms=U(this.outputShape.length),this.userCode=`
      ivec3 outCoordsFromFlatIndex(int index) {
        ${this.enableShapeUniforms?bt(["r","c","d"],e):Re(["r","c","d"],e)}
        return ivec3(r, c, d);
      }

      void main() {
        ivec2 resTexRC = ivec2(resultUV.yx * vec2(texShape[0], texShape[1]));
        int index = 4 * (resTexRC.x * texShape[1] + resTexRC.y);

        vec4 result = vec4(0.);

        for (int i=0; i<4; i++) {
          int flatIndex = index + i;
          ivec3 rc = outCoordsFromFlatIndex(flatIndex);
          result[i] = getA(rc.x, rc.y, rc.z);
        }

        ${n.output} = result;
      }
    `}},ll=class{constructor(e){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outPackingScheme=He.DENSE,this.customUniforms=[{name:"texShape",type:"ivec2"}];const n=G();this.outputShape=e,this.enableShapeUniforms=U(this.outputShape.length),this.userCode=`
      ivec3 outCoordsFromFlatIndex(int index) {
        ${this.enableShapeUniforms?bt(["r","c","d"],e):Re(["r","c","d"],e)}
        return ivec3(r, c, d);
      }

      void main() {
        ivec2 resTexRC = ivec2(resultUV.yx * vec2(texShape[0], texShape[1]));
        int index = 4 * (resTexRC.x * texShape[1] + resTexRC.y);

        vec4 result = vec4(0.);

        for (int i=0; i<4; i++) {
          int flatIndex = index + i;
          ivec3 rc = outCoordsFromFlatIndex(flatIndex);
          result[i] = getChannel(getA(rc.x, rc.y, rc.z), vec2(rc.y, rc.z));
        }

        ${n.output} = result;
      }
    `}},cl=class{constructor(e){this.variableNames=["A"],this.outTexUsage=Q.DOWNLOAD;const n=G();this.outputShape=e,this.userCode=`
      ${ha}

      void main() {
        float x = getAAtOutCoords();
        ${n.output} = encode_float(x);
      }
    `}},dl=class{constructor(e){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!1,this.outTexUsage=Q.DOWNLOAD;const n=G();this.outputShape=e,this.userCode=`
      ${ha}

      void main() {
        ivec3 coords = getOutputCoords();
        float x = getChannel(getAAtOutCoords(), vec2(coords.y, coords.z));
        ${n.output} = encode_float(x);
      }
    `}},pl={R:0,G:1,B:2,A:3},hn=class{constructor(e,n=!1,t="RGBA"){this.variableNames=["A"],this.customUniforms=[{name:"texShape",type:"ivec2"}];const a=G();this.outputShape=e,this.enableShapeUniforms=U(this.outputShape.length);let r="result";n&&(r="floor(result * 255. + 0.5)");let s="";for(let o=0;o<t.length;o++){const i=t[o];s+=`
          if(offset == ${o}) {
            result = values[${pl[i]}];
          }`}this.userCode=`
      ${this.enableShapeUniforms?jt():Kt(e)}

      void main() {
        ivec3 coords = getOutputCoords();
        int flatIndex = getFlatIndex(coords);
        float result = 0.;
        int offset = imod(flatIndex, ${t.length});

        flatIndex = idiv(flatIndex, ${t.length}, 1.);

        int r = flatIndex / texShape[1];
        if (r < texShape[0]) {
          int c = imod(flatIndex, texShape[1]);
          vec2 uv = (vec2(c, r) + halfCR) / vec2(texShape[1], texShape[0]);
          vec4 values = ${a.texture2D}(A, uv);
          ${s}
        }
        ${a.output} = vec4(${r}, 0., 0., 0.);
      }
    `}},hl=class{constructor(e,n=!1){this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0,this.customUniforms=[{name:"texShape",type:"ivec2"}];const t=G();this.outputShape=e,this.enableShapeUniforms=U(this.outputShape.length);let a="",r="result";n&&(r="floor(result * 255. + 0.5)");for(let s=0;s<=1;s++)for(let o=0;o<=1;o++){const i=s*2+o;a+=`
          localCoords = coords;
          if(localCoords[2] + ${o} < ${this.enableShapeUniforms?"outShape[2]":`${e[2]}`}) {
          localCoords[2] += ${o};
          if (localCoords[1] + ${s} < ${this.enableShapeUniforms?"outShape[1]":`${e[1]}`}) {
            localCoords[1] += ${s};

            flatIndex = getFlatIndex(localCoords);
            offset = imod(flatIndex, 4);

            flatIndex = idiv(flatIndex, 4, 1.);

            int r = flatIndex / texShape[1];
            int c = imod(flatIndex, texShape[1]);
            vec2 uv = (vec2(c, r) + halfCR) / vec2(texShape[1], texShape[0]);
            values = ${t.texture2D}(A, uv);

            if (offset == 0) {
              result[${i}] = values[0];
            } else if (offset == 1) {
              result[${i}] = values[1];
            } else if (offset == 2) {
              result[${i}] = values[2];
            } else {
              result[${i}] = values[3];
            }
          }
        }
        `}this.userCode=`
        ${this.enableShapeUniforms?jt():Kt(e)}

        void main() {
          ivec3 coords = getOutputCoords();

          vec4 result = vec4(0.);
          int flatIndex, r, c, offset;
          ivec3 localCoords;
          vec2 uv;
          vec4 values;

          ${a}

          ${t.output} = ${r};
        }
    `}},g$=_n({bindVertexProgramAttributeStreams:()=>wa,createBufferFromOutputTexture:()=>Ea,createFloat16MatrixTexture:()=>Ra,createFloat16PackedMatrixTexture:()=>Ta,createFloat32MatrixTexture:()=>ba,createIndexBuffer:()=>$a,createPackedMatrixTexture:()=>Sa,createUnsignedBytesMatrixTexture:()=>ya,createVertexBuffer:()=>va,createVertexShader:()=>Ca,downloadByteEncodedFloatMatrixFromOutputTexture:()=>Oa,downloadFloat32MatrixFromBuffer:()=>ka,downloadMatrixFromPackedOutputTexture:()=>Fa,downloadPackedMatrixFromBuffer:()=>Aa,getInternalFormatForFloat16MatrixTexture:()=>Qt,getInternalFormatForFloat16PackedMatrixTexture:()=>en,getInternalFormatForFloat32MatrixTexture:()=>Yt,getInternalFormatForPackedMatrixTexture:()=>Jt,getInternalFormatForUnsignedBytesMatrixTexture:()=>Zt,uploadDenseMatrixToTexture:()=>Ia,uploadPixelDataToTexture:()=>Na});C();function Ca(e){const n=G(),t=`${n.version}
    precision highp float;
    ${n.attribute} vec3 clipSpacePos;
    ${n.attribute} vec2 uv;
    ${n.varyingVs} vec2 resultUV;

    void main() {
      gl_Position = vec4(clipSpacePos, 1);
      resultUV = uv;
    }`;return Hn(e,t)}function va(e){const n=new Float32Array([-1,1,0,0,1,-1,-1,0,0,0,1,1,0,1,1,1,-1,0,1,0]);return qn(e,n)}function $a(e){const n=new Uint16Array([0,1,2,2,1,3]);return Yn(e,n)}function et(e,n,t,a,r,s){Zn(n,t);const o=Qn(e),i=e.TEXTURE_2D;return T(e,()=>e.bindTexture(i,o)),T(e,()=>e.texParameteri(i,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE)),T(e,()=>e.texParameteri(i,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)),T(e,()=>e.texParameteri(i,e.TEXTURE_MIN_FILTER,e.NEAREST)),T(e,()=>e.texParameteri(i,e.TEXTURE_MAG_FILTER,e.NEAREST)),$().getNumber("WEBGL_VERSION")===1?T(e,()=>e.texImage2D(i,0,a,n,t,0,r,s,null)):T(e,()=>e.texStorage2D(i,1,a,n,t)),T(e,()=>e.bindTexture(e.TEXTURE_2D,null)),{texture:o,texShape:[t,n]}}function Yt(e){return e.internalFormatFloat}function ba(e,n,t,a){const[r,s]=Je(n,t);return et(e,r,s,Yt(a),a.textureFormatFloat,e.FLOAT)}function Qt(e){return e.internalFormatHalfFloat}function Ra(e,n,t,a){const[r,s]=Je(n,t);return et(e,r,s,Qt(a),a.textureFormatFloat,a.textureTypeHalfFloat)}function Zt(e){return e.downloadTextureFormat}function ya(e,n,t,a){const[r,s]=Je(n,t);return et(e,r,s,Zt(a),e.RGBA,e.UNSIGNED_BYTE)}function Jt(e){return e.internalFormatPackedFloat}function Sa(e,n,t,a){const[r,s]=Ae(n,t);return et(e,r,s,Jt(a),e.RGBA,e.FLOAT)}function en(e){return e.internalFormatPackedHalfFloat}function Ta(e,n,t,a){const[r,s]=Ae(n,t);return et(e,r,s,en(a),e.RGBA,a.textureTypeHalfFloat)}function wa(e,n,t){return T(e,()=>e.bindBuffer(e.ARRAY_BUFFER,t)),At(e,n,"clipSpacePos",t,3,20,0)&&At(e,n,"uv",t,2,20,12)}function Ia(e,n,t,a,r,s){T(e,()=>e.bindTexture(e.TEXTURE_2D,n));let o,i,u;r instanceof Uint8Array?(o=new Uint8Array(t*a*4),i=e.UNSIGNED_BYTE,u=e.RGBA):(o=new Float32Array(t*a*4),i=e.FLOAT,u=s.internalFormatPackedFloat),o.set(r),$().getNumber("WEBGL_VERSION")===2?T(e,()=>e.texSubImage2D(e.TEXTURE_2D,0,0,0,t,a,e.RGBA,i,o)):T(e,()=>e.texImage2D(e.TEXTURE_2D,0,u,t,a,0,e.RGBA,i,o)),T(e,()=>e.bindTexture(e.TEXTURE_2D,null))}function Na(e,n,t){T(e,()=>e.bindTexture(e.TEXTURE_2D,n)),t.data instanceof Uint8Array?$().getNumber("WEBGL_VERSION")===2?T(e,()=>e.texSubImage2D(e.TEXTURE_2D,0,0,0,t.width,t.height,e.RGBA,e.UNSIGNED_BYTE,t.data)):T(e,()=>e.texImage2D(e.TEXTURE_2D,0,e.RGBA,t.width,t.height,0,e.RGBA,e.UNSIGNED_BYTE,t.data)):$().getNumber("WEBGL_VERSION")===2?T(e,()=>e.texSubImage2D(e.TEXTURE_2D,0,0,0,e.RGBA,e.UNSIGNED_BYTE,t)):T(e,()=>e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,t)),T(e,()=>e.bindTexture(e.TEXTURE_2D,null))}function Ea(e,n,t,a){const r=e.createBuffer();T(e,()=>e.bindBuffer(e.PIXEL_PACK_BUFFER,r));const s=16*n*t;return T(e,()=>e.bufferData(e.PIXEL_PACK_BUFFER,s,e.STREAM_READ)),T(e,()=>e.readPixels(0,0,t,n,e.RGBA,e.FLOAT,0)),T(e,()=>e.bindBuffer(e.PIXEL_PACK_BUFFER,null)),r}function ka(e,n,t){const a=e,r=new Float32Array(t);return a.bindBuffer(a.PIXEL_PACK_BUFFER,n),a.getBufferSubData(a.PIXEL_PACK_BUFFER,0,r),a.bindBuffer(a.PIXEL_PACK_BUFFER,null),r}function Oa(e,n,t,a){const[r,s]=Je(n,t),o=new Uint8Array(lu(n*t,4));return T(e,()=>e.readPixels(0,0,r,s,a.downloadTextureFormat,e.UNSIGNED_BYTE,o)),new Float32Array(o.buffer)}function Aa(e,n,t,a,r,s,o,i){const u=e,l=new Float32Array(cu(s,o));return u.bindBuffer(u.PIXEL_PACK_BUFFER,n),u.getBufferSubData(u.PIXEL_PACK_BUFFER,0,l),u.bindBuffer(u.PIXEL_PACK_BUFFER,null),l}function Fa(e,n,t){const a=new Float32Array(n*t*4);return T(e,()=>e.readPixels(0,0,t,n,e.RGBA,e.FLOAT,a)),a}C();var Nt=class{constructor(e){this.outputTexture=null,this.program=null,this.disposed=!1,this.itemsToPoll=[];const n=$().getNumber("WEBGL_VERSION");if(e!=null?(this.gl=e,ou(n,e)):this.gl=ne(n),e=this.gl,$().getNumber("WEBGL_VERSION")===2){const r=e;this.createVertexArray=()=>T(r,()=>r.createVertexArray()),this.bindVertexArray=s=>T(r,()=>r.bindVertexArray(s)),this.deleteVertexArray=s=>T(r,()=>r.deleteVertexArray(s)),this.getVertexArray=()=>T(r,()=>r.getParameter(r.VERTEX_ARRAY_BINDING))}else if(e!=null){const r=e.getExtension("OES_vertex_array_object");if(r==null)throw new Error("All WebGL1 implementations are expected to offer OES_vertex_array_object.");this.createVertexArray=()=>T(e,()=>r.createVertexArrayOES()),this.bindVertexArray=s=>T(e,()=>r.bindVertexArrayOES(s)),this.deleteVertexArray=s=>T(e,()=>r.deleteVertexArrayOES(s)),this.getVertexArray=()=>T(e,()=>e.getParameter(r.VERTEX_ARRAY_BINDING_OES))}let t="WEBGL_color_buffer_float";const a="EXT_color_buffer_half_float";if(this.parallelCompilationExtension=this.gl.getExtension("KHR_parallel_shader_compile"),$().getNumber("WEBGL_VERSION")===1){const r="OES_texture_float",s="OES_texture_half_float";if(this.textureFloatExtension=We(this.gl,r),Z(this.gl,s))this.textureHalfFloatExtension=We(this.gl,s);else if($().get("WEBGL_FORCE_F16_TEXTURES"))throw new Error("GL context does not support half float textures, yet the environment flag WEBGL_FORCE_F16_TEXTURES is set to true.");if(this.colorBufferFloatExtension=this.gl.getExtension(t),Z(this.gl,a))this.colorBufferHalfFloatExtension=We(this.gl,a);else if($().get("WEBGL_FORCE_F16_TEXTURES"))throw new Error("GL context does not support color renderable half floats, yet the environment flag WEBGL_FORCE_F16_TEXTURES is set to true.")}else if(t="EXT_color_buffer_float",Z(this.gl,t))this.colorBufferFloatExtension=this.gl.getExtension(t);else if(Z(this.gl,a))this.colorBufferHalfFloatExtension=this.gl.getExtension(a);else throw new Error("GL context does not support color renderable floats");this.vertexBuffer=va(this.gl),this.indexBuffer=$a(this.gl),this.framebuffer=Jn(this.gl),this.textureConfig=Ht(this.gl,this.textureHalfFloatExtension)}get debug(){return $().getBool("DEBUG")}dispose(){if(this.disposed)return;this.program!=null&&console.warn("Disposing a GPGPUContext that still has a bound WebGLProgram. This is probably a resource leak, delete the program with GPGPUContext.deleteProgram before disposing."),this.outputTexture!=null&&console.warn("Disposing a GPGPUContext that still has a bound output matrix texture.  This is probably a resource leak, delete the output matrix texture with GPGPUContext.deleteMatrixTexture before disposing.");const e=this.gl;T(e,()=>e.finish()),T(e,()=>e.bindFramebuffer(e.FRAMEBUFFER,null)),T(e,()=>e.deleteFramebuffer(this.framebuffer)),T(e,()=>e.bindBuffer(e.ARRAY_BUFFER,null)),T(e,()=>e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,null)),T(e,()=>e.deleteBuffer(this.indexBuffer)),this.disposed=!0}createFloat32MatrixTexture(e,n){return this.throwIfDisposed(),ba(this.gl,e,n,this.textureConfig)}createFloat16MatrixTexture(e,n){return this.throwIfDisposed(),Ra(this.gl,e,n,this.textureConfig)}createUnsignedBytesMatrixTexture(e,n){return this.throwIfDisposed(),ya(this.gl,e,n,this.textureConfig)}uploadPixelDataToTexture(e,n){this.throwIfDisposed(),Na(this.gl,e,n)}uploadDenseMatrixToTexture(e,n,t,a){this.throwIfDisposed(),Ia(this.gl,e,n,t,a,this.textureConfig)}createFloat16PackedMatrixTexture(e,n){return this.throwIfDisposed(),Ta(this.gl,e,n,this.textureConfig)}createPackedMatrixTexture(e,n){return this.throwIfDisposed(),Sa(this.gl,e,n,this.textureConfig)}deleteMatrixTexture(e){this.throwIfDisposed(),this.outputTexture===e&&(Ft(this.gl,this.framebuffer),this.outputTexture=null),T(this.gl,()=>this.gl.deleteTexture(e))}downloadByteEncodedFloatMatrixFromOutputTexture(e,n,t){return this.downloadMatrixDriver(e,()=>Oa(this.gl,n,t,this.textureConfig))}downloadPackedMatrixFromBuffer(e,n,t,a,r,s){return Aa(this.gl,e,n,t,a,r,s,this.textureConfig)}downloadFloat32MatrixFromBuffer(e,n){return ka(this.gl,e,n)}createBufferFromTexture(e,n,t){this.bindTextureToFrameBuffer(e);const a=Ea(this.gl,n,t,this.textureConfig);return this.unbindTextureToFrameBuffer(),a}createAndWaitForFence(){const e=this.createFence(this.gl);return this.pollFence(e)}createFence(e){let n,t;if($().getBool("WEBGL_FENCE_API_ENABLED")){const a=e,r=a.fenceSync(a.SYNC_GPU_COMMANDS_COMPLETE,0);e.flush(),t=()=>{const s=a.clientWaitSync(r,0,0);return s===a.ALREADY_SIGNALED||s===a.CONDITION_SATISFIED},n=r}else $().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")>0?(n=this.beginQuery(),this.endQuery(),t=()=>this.isQueryAvailable(n,$().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION"))):t=()=>!0;return{query:n,isFencePassed:t}}downloadMatrixFromPackedTexture(e,n,t){return this.downloadMatrixDriver(e,()=>Fa(this.gl,n,t))}createProgram(e){this.throwIfDisposed();const n=this.gl;this.vertexShader==null&&(this.vertexShader=Ca(n));const t=Kn(n);T(n,()=>n.attachShader(t,this.vertexShader)),T(n,()=>n.attachShader(t,e)),jn(n,t);const a=Object.assign(t,{vao:this.createVertexArray()});return this.debug&&lt(n,a),a}buildVao(e){this.setProgram(e),this.bindVertexArray(e.vao);const n=this.gl;T(n,()=>n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,this.indexBuffer)),wa(n,e,this.vertexBuffer)}deleteProgram(e){this.throwIfDisposed(),e===this.program&&(this.program=null),e!=null&&(T(this.gl,()=>this.gl.deleteProgram(e)),this.deleteVertexArray(e.vao))}setProgram(e){this.throwIfDisposed(),this.program=e,this.program!=null&&this.debug&&lt(this.gl,this.program),T(this.gl,()=>this.gl.useProgram(e))}getUniformLocation(e,n,t=!0){return this.throwIfDisposed(),t?ta(this.gl,e,n):na(this.gl,e,n)}getAttributeLocation(e,n){return this.throwIfDisposed(),T(this.gl,()=>this.gl.getAttribLocation(e,n))}getUniformLocationNoThrow(e,n){return this.throwIfDisposed(),this.gl.getUniformLocation(e,n)}setInputMatrixTexture(e,n,t){this.throwIfDisposed(),this.throwIfNoProgram(),aa(this.gl,e,n,t)}setOutputMatrixTexture(e,n,t){this.setOutputMatrixTextureDriver(e,t,n)}setOutputPackedMatrixTexture(e,n,t){this.throwIfDisposed();const[a,r]=Ae(n,t);this.setOutputMatrixTextureDriver(e,a,r)}setOutputMatrixWriteRegion(e,n,t,a){this.setOutputMatrixWriteRegionDriver(t,e,a,n)}setOutputPackedMatrixWriteRegion(e,n,t,a){throw new Error("setOutputPackedMatrixWriteRegion not implemented.")}debugValidate(){this.program!=null&&lt(this.gl,this.program),Me(this.gl)}executeProgram(){this.throwIfDisposed(),this.throwIfNoProgram();const e=this.gl;if(this.debug){const n=this.getVertexArray();console.assert(n===this.program.vao,"VAO changed between setProgram and executeProgram!"),this.debugValidate()}T(e,()=>e.drawElements(e.TRIANGLES,6,e.UNSIGNED_SHORT,0))}blockUntilAllProgramsCompleted(){this.throwIfDisposed(),T(this.gl,()=>this.gl.finish())}getQueryTimerExtension(){return this.disjointQueryTimerExtension==null&&(this.disjointQueryTimerExtension=We(this.gl,$().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")===2?"EXT_disjoint_timer_query_webgl2":"EXT_disjoint_timer_query")),this.disjointQueryTimerExtension}getQueryTimerExtensionWebGL2(){return this.getQueryTimerExtension()}getQueryTimerExtensionWebGL1(){return this.getQueryTimerExtension()}beginQuery(){if($().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")===2){const t=this.gl,a=this.getQueryTimerExtensionWebGL2(),r=t.createQuery();return t.beginQuery(a.TIME_ELAPSED_EXT,r),r}const e=this.getQueryTimerExtensionWebGL1(),n=e.createQueryEXT();return e.beginQueryEXT(e.TIME_ELAPSED_EXT,n),n}endQuery(){if($().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")===2){const n=this.gl,t=this.getQueryTimerExtensionWebGL2();n.endQuery(t.TIME_ELAPSED_EXT);return}const e=this.getQueryTimerExtensionWebGL1();e.endQueryEXT(e.TIME_ELAPSED_EXT)}async waitForQueryAndGetTime(e){return await dn(()=>this.disposed||this.isQueryAvailable(e,$().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION"))),this.getQueryTime(e,$().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION"))}getQueryTime(e,n){if(n===0)return null;if(n===2){const t=this.gl;return t.getQueryParameter(e,t.QUERY_RESULT)/1e6}else{const t=this.getQueryTimerExtensionWebGL1();return t.getQueryObjectEXT(e,t.QUERY_RESULT_EXT)/1e6}}isQueryAvailable(e,n){if(n===0)return!0;if(n===2){const t=this.gl,a=this.getQueryTimerExtensionWebGL2(),r=t.getQueryParameter(e,t.QUERY_RESULT_AVAILABLE);return this.disjoint==null&&(this.disjoint=this.gl.getParameter(a.GPU_DISJOINT_EXT)),r&&!this.disjoint}else{const t=this.getQueryTimerExtensionWebGL1(),a=t.getQueryObjectEXT(e,t.QUERY_RESULT_AVAILABLE_EXT);return this.disjoint==null&&(this.disjoint=this.gl.getParameter(t.GPU_DISJOINT_EXT)),a&&!this.disjoint}}pollFence(e){return new Promise(n=>{this.addItemToPoll(()=>e.isFencePassed(),()=>n())})}pollItems(){const e=fl(this.itemsToPoll.map(n=>n.isDoneFn));for(let n=0;n<=e;++n){const{resolveFn:t}=this.itemsToPoll[n];t()}this.itemsToPoll=this.itemsToPoll.slice(e+1)}addItemToPoll(e,n){if(this.itemsToPoll.push({isDoneFn:e,resolveFn:n}),this.itemsToPoll.length>1)return;let t;"setTimeoutCustom"in $().platform&&(t=$().platform.setTimeoutCustom.bind($().platform)),dn(()=>(this.pollItems(),this.itemsToPoll.length===0),()=>0,null,t)}bindTextureToFrameBuffer(e){this.throwIfDisposed(),ct(this.gl,e,this.framebuffer),this.debug&&Me(this.gl)}unbindTextureToFrameBuffer(){this.outputTexture!=null?(ct(this.gl,this.outputTexture,this.framebuffer),this.debug&&Me(this.gl)):Ft(this.gl,this.framebuffer)}downloadMatrixDriver(e,n){this.bindTextureToFrameBuffer(e);const t=n();return this.unbindTextureToFrameBuffer(),t}setOutputMatrixTextureDriver(e,n,t){this.throwIfDisposed();const a=this.gl;ct(a,e,this.framebuffer),this.debug&&Me(a),this.outputTexture=e,T(a,()=>a.viewport(0,0,n,t)),T(a,()=>a.scissor(0,0,n,t))}setOutputMatrixWriteRegionDriver(e,n,t,a){this.throwIfDisposed(),T(this.gl,()=>this.gl.scissor(e,n,t,a))}throwIfDisposed(){if(this.disposed)throw new Error("Attempted to use disposed GPGPUContext.")}throwIfNoProgram(){if(this.program==null)throw new Error("No GPU program is currently set.")}};function fl(e){let n=0;for(;n<e.length&&e[n]();++n);return n-1}var{addImpl:xl,bincountImpl:Pa,bincountReduceImpl:ml,bitwiseAndImpl:gl,castImpl:Cl,ceilImpl:vl,concatImpl:$l,equalImpl:bl,expImpl:Rl,expm1Impl:yl,floorImpl:Sl,gatherNdImpl:Tl,gatherV2Impl:wl,greaterImpl:Il,greaterEqualImpl:Nl,lessImpl:El,lessEqualImpl:kl,linSpaceImpl:Ol,logImpl:Al,maxImpl:Fl,maximumImpl:Pl,minimumImpl:Dl,multiplyImpl:_l,negImpl:Ll,notEqualImpl:Bl,prodImpl:Vl,raggedGatherImpl:Ul,raggedRangeImpl:Wl,raggedTensorToTensorImpl:Ml,rangeImpl:Gl,rsqrtImpl:zl,scatterImpl:Hl,sigmoidImpl:Xl,simpleAbsImpl:Da,sliceImpl:Kl,sparseFillEmptyRowsImpl:jl,sparseReshapeImpl:ql,sparseSegmentReductionImpl:_a,sqrtImpl:Yl,staticRegexReplaceImpl:Ql,stridedSliceImpl:Zl,stringNGramsImpl:Jl,stringSplitImpl:ec,stringToHashBucketFastImpl:tc,subImpl:nc,tileImpl:ac,topKImpl:rc,transposeImpl:tn,uniqueImpl:sc}=su;function La(e,n){return["x","y","z","w","u","v"].slice(0,n).map(t=>`${e}.${t}`)}function W(e,n){return n===1?[e]:La(e,n)}function oc(e,n){if(e===1)return"rc";let t="";for(let a=0;a<e;a++)t+=n[a],a<e-1&&(t+=",");return t}var ic=class{constructor(e){if(this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0,this.outputShape=e,this.rank=e.length,this.enableShapeUniforms=U(this.outputShape.length),this.rank===0)this.userCode=`
        void main() {
          setOutput(vec4(getA(), 0., 0., 0.));
        }
      `;else{const n=W("rc",this.rank),t=P(this.rank),a=this.getOutOfBoundsCondition(n),r=this.getSetup(n),s=this.getOutput(n);this.userCode=`
        void main() {
          ${t} rc = getOutputCoords();

          if(${a}) {
            setOutput(vec4(0));
          } else {
            ${r}

            setOutput(vec4(${s}));
          }
        }
      `}}getSourceCoordsArr(e){const n=[];for(let t=0;t<=1;t++)for(let a=0;a<=1;a++){let r=`${t===0?"r":"rp1"}, ${a===0?"c":"cp1"}`;for(let s=2;s<this.rank;s++)r=`${e[e.length-1-s]},`+r;n.push(r)}return n}getOutOfBoundsCondition(e){if(this.rank===1)return`rc > ${this.enableShapeUniforms?"outShape":this.outputShape[0]}`;let n="";for(let t=this.rank-2;t<this.rank;t++)n+=`${e[t]} >= ${this.enableShapeUniforms?`outShape[${t}]`:this.outputShape[t]}`,t<this.rank-1&&(n+="||");return n}getSetup(e){if(this.rank===1)return"";const n=e.slice(-2),t=this.enableShapeUniforms?`outShape[${this.rank} - 1]`:this.outputShape[this.rank-1],a=this.enableShapeUniforms?`outShape[${this.rank} - 2]`:this.outputShape[this.rank-2];return`
      int r = ${n[0]};
      int c = ${n[1]};
      int rp1 = r + 1;
      int cp1 = c + 1;

      bool cEdge = cp1 >= ${t};
      bool rEdge = rp1 >= ${a};
    `}getOutput(e){const n=this.getSourceCoordsArr(e);return this.rank===1?`getA(rc), (rc + 1 >= ${this.enableShapeUniforms?"outShape":this.outputShape[0]} ? 0. : getA(rc + 1)), 0, 0`:`getA(${n[0]}),
            cEdge ? 0. : getA(${n[1]}),
            rEdge ? 0. : getA(${n[2]}),
            rEdge || cEdge ? 0. : getA(${n[3]})`}},Ba=class{constructor(e,n){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"inputShape",type:"ivec3"}],this.outputShape=e,this.enableShapeUniforms=U(this.outputShape.length);let t="";for(let a=0;a<4;a++){let r="thisRC = rc;";a%2===1&&(r+="thisRC.z += 1;"),a>1&&(r+="thisRC.y += 1;"),t+=`
        ${r}
        ${a>0?"if(thisRC.y < rows && thisRC.z < cols){":""}
          int flatIndex = getFlatIndex(thisRC);

          ivec3 inputRC = inputCoordsFromReshapedOutCoords(flatIndex);
          vec2 inputRCInnerDims = vec2(float(inputRC.y),float(inputRC.z));

          result[${a}] =
            getChannel(getA(inputRC.x, inputRC.y, inputRC.z), inputRCInnerDims);
        ${a>0?"}":""}
      `}this.userCode=`
      ${uc(n,this.enableShapeUniforms)}
      ${this.enableShapeUniforms?jt():Kt(e)}

      void main() {
        ivec3 rc = getOutputCoords();

        vec4 result = vec4(0.);

        ivec3 thisRC;
        int rows = ${this.enableShapeUniforms?"outShape[1]":e[1]};
        int cols = ${this.enableShapeUniforms?"outShape[2]":e[2]};

        ${t}

        setOutput(result);
      }
    `}};function uc(e,n){return`
    ivec3 inputCoordsFromReshapedOutCoords(int index) {
      ${n?Ru(["r","c","d"],"inputShape"):Re(["r","c","d"],e)}
      return ivec3(r, c, d);
    }
  `}C();var lc=class{constructor(e){this.gpgpu=e,this.numUsedTextures=0,this.numFreeTextures=0,this._numBytesAllocated=0,this._numBytesFree=0,this.freeTextures={},this.usedTextures={},this.logEnabled=!1}acquireTexture(e,n,t){const a=xn(n,t),r=mn(e,a,t);r in this.freeTextures||(this.freeTextures[r]=[]),r in this.usedTextures||(this.usedTextures[r]=[]);const s=fn(e,a,this.gpgpu.gl,this.gpgpu.textureConfig,t);if(this.freeTextures[r].length>0){this.numFreeTextures--,this.numUsedTextures++,this._numBytesFree-=s,this.log();const i=this.freeTextures[r].pop();return this.usedTextures[r].push(i),i}let o;return a===B.PACKED_2X2_FLOAT32?o=this.gpgpu.createPackedMatrixTexture(e[0],e[1]):a===B.PACKED_2X2_FLOAT16?o=this.gpgpu.createFloat16PackedMatrixTexture(e[0],e[1]):a===B.UNPACKED_FLOAT32?o=this.gpgpu.createFloat32MatrixTexture(e[0],e[1]):a===B.UNPACKED_FLOAT16?o=this.gpgpu.createFloat16MatrixTexture(e[0],e[1]):a===B.PACKED_4X1_UNSIGNED_BYTE&&(o=this.gpgpu.createUnsignedBytesMatrixTexture(e[0],e[1])),this.usedTextures[r].push(o),this.numUsedTextures++,this._numBytesAllocated+=s,this.log(),o}releaseTexture(e,n,t,a){if(this.freeTextures==null)return;const r=xn(t,a),s=mn(n,r,a);s in this.freeTextures||(this.freeTextures[s]=[]);const o=fn(n,r,this.gpgpu.gl,this.gpgpu.textureConfig,a),i=$().getNumber("WEBGL_DELETE_TEXTURE_THRESHOLD");i!==-1&&this._numBytesAllocated>i?(this.gpgpu.deleteMatrixTexture(e.texture),this._numBytesAllocated-=o):(this.freeTextures[s].push(e),this.numFreeTextures++,this._numBytesFree+=o),this.numUsedTextures--;const u=this.usedTextures[s],l=u&&u.indexOf(e);if(l==null||l<0)throw new Error("Cannot release a texture that was never provided by this texture manager");u[l]=u[u.length-1],u.pop(),this.log()}log(){if(!this.logEnabled)return;const e=this.numFreeTextures+this.numUsedTextures;console.log("Free/Used",`${this.numFreeTextures} / ${this.numUsedTextures}`,`(${e})`);const n=this._numBytesFree/this._numBytesAllocated;console.log(`Bytes allocated: ${this._numBytesAllocated}`),console.log(`Bytes unused: ${this._numBytesFree} (${Math.round(100*n)}%)`)}get numBytesAllocated(){return this._numBytesAllocated}get numBytesFree(){return this._numBytesFree}getNumUsedTextures(){return this.numUsedTextures}getNumFreeTextures(){return this.numFreeTextures}dispose(){if(this.freeTextures!=null){for(const e in this.freeTextures)this.freeTextures[e].forEach(n=>{this.gpgpu.deleteMatrixTexture(n.texture)});for(const e in this.usedTextures)this.usedTextures[e].forEach(n=>{this.gpgpu.deleteMatrixTexture(n.texture)});this.freeTextures=null,this.usedTextures=null,this.numUsedTextures=0,this.numFreeTextures=0,this._numBytesAllocated=0,this._numBytesFree=0}}};function cc(e,n){const t=e;if(n===t.R32F)return 4;if(n===t.R16F)return 2;if(n===t.RGBA32F)return 16;if(n===e.RGBA)return 16;if(n===t.RGBA16F)return 8;if(n===t.RGBA8)return 4;throw new Error(`Unknown internal format ${n}`)}function fn(e,n,t,a,r){const s=dc(n,a);let o;if(r){const[u,l]=Ae(e[0],e[1]);o=u*l}else{const[u,l]=Je(e[0],e[1]);o=u*l}const i=cc(t,s);return o*i}function dc(e,n){switch(e){case B.PACKED_2X2_FLOAT32:return Jt(n);case B.PACKED_2X2_FLOAT16:return en(n);case B.UNPACKED_FLOAT32:return Yt(n);case B.UNPACKED_FLOAT16:return Qt(n);case B.PACKED_4X1_UNSIGNED_BYTE:return Zt(n);default:throw new Error(`Unknown physical texture type ${e}`)}}function pc(e){return $().getBool("WEBGL_RENDER_FLOAT32_ENABLED")?e?B.PACKED_2X2_FLOAT32:B.UNPACKED_FLOAT32:e?B.PACKED_2X2_FLOAT16:B.UNPACKED_FLOAT16}function xn(e,n){if(e===Q.UPLOAD)return B.PACKED_2X2_FLOAT32;if(e===Q.RENDER||e==null)return pc(n);if(e===Q.DOWNLOAD||e===Q.PIXELS)return B.PACKED_4X1_UNSIGNED_BYTE;throw new Error(`Unknown logical texture type ${e}`)}function mn(e,n,t){return`${e[0]}_${e[1]}_${n}_${t}`}var se=class{constructor(e,n){this.variableNames=["A"],this.outputShape=e,this.enableShapeUniforms=U(this.outputShape.length),this.userCode=`
      float unaryOperation(float x) {
        ${n}
      }

      void main() {
        float x = getAAtOutCoords();
        float y = unaryOperation(x);

        setOutput(y);
      }
    `}},ee="if (isnan(x)) return x;",hc="return x;",gn="return abs(x);",fc="return (x >= 0.0) ? x : (exp(x) - 1.0);",xc=ee+`
  return (x < 0.0) ? 0.0 : x;
`,mc=ee+`
  return (x < 0.0) ? 0.0 : min(6.0, x);
`,le="return x;",gc="return 1.0 / (1.0 + exp(-1.0 * x));",Cc="return x;",vc=`
  vec4 result;

  result.r = (x.r >= 0.0) ? x.r : (exp(x.r) - 1.0);
  result.g = (x.g >= 0.0) ? x.g : (exp(x.g) - 1.0);
  result.b = (x.b >= 0.0) ? x.b : (exp(x.b) - 1.0);
  result.a = (x.a >= 0.0) ? x.a : (exp(x.a) - 1.0);

  return result;
`,$c=`
  vec4 result = x * vec4(greaterThanEqual(x, vec4(0.0)));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,bc=`
  vec4 result = min(x, vec4(6.)) * vec4(greaterThanEqual(x, vec4(0.0)));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,Rc="return 1.0 / (1.0 + exp(-1.0 * x));",ce=class{constructor(e,n){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=e,this.enableShapeUniforms=U(this.outputShape.length),this.userCode=`
      vec4 unaryOperation(vec4 x) {
        ${n}
      }

      void main() {
        vec4 x = getAAtOutCoords();
        vec4 y = unaryOperation(x);

        setOutput(y);
      }
    `}},yc=class{constructor(e){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!1,this.outputShape=e,this.enableShapeUniforms=U(this.outputShape.length);const n=e.length,t=W("rc",n),a=P(n),r=oc(n,t),s=t.slice(-2),o=n<=1?"rc":`vec2(${s.join(",")})`;this.userCode=`
      void main() {
        ${a} rc = getOutputCoords();
        vec4 packedInput = getA(${r});

        setOutput(getChannel(packedInput, ${o}));
      }
    `}};C();var Sc=Uo,Tc=1e-7,wc=1e-4,it={};function Ic(e){return e in it||(it[e]={}),it[e]}var Nc=$().getNumber("CPU_HANDOFF_SIZE_THRESHOLD"),Ec=600;function kc(){return $().global.screen==null?1024:$().global.screen.height*$().global.screen.width*window.devicePixelRatio*Ec/1024/1024}var Va=class Ua extends Gi{nextDataId(){return Ua.nextDataId++}constructor(n){if(super(),this.pendingRead=new WeakMap,this.pendingDisposal=new WeakSet,this.dataRefCount=new WeakMap,this.numBytesInGPU=0,this.uploadWaitMs=0,this.downloadWaitMs=0,this.lastGlFlushTime=0,this.warnedAboutMemory=!1,this.pendingDeletes=0,this.disposed=!1,!$().getBool("HAS_WEBGL"))throw new Error("WebGL is not supported on this device");let t;if(n!=null){if(n instanceof Nt)t=n;else{const a=ne($().getNumber("WEBGL_VERSION"),n);t=new Nt(a)}this.binaryCache={},this.gpgpuCreatedLocally=!1}else{const a=ne($().getNumber("WEBGL_VERSION"));t=new Nt(a),this.binaryCache=Ic($().getNumber("WEBGL_VERSION")),this.gpgpuCreatedLocally=!0}this.gpgpu=t,this.canvas=this.gpgpu.gl.canvas,this.textureManager=new lc(this.gpgpu),this.numMBBeforeWarning=kc(),this.texData=new Er(this,ue())}numDataIds(){return this.texData.numDataIds()-this.pendingDeletes}writeTexture(n,t,a,r,s,o){const i=this.makeTensorInfo(t,a),u=this.texData.get(i.dataId);u.isPacked=!1,u.texture={texture:n,texShape:[r,s]},u.texShape=[r,s];const l=Ge(t),c=new hn(l,!1,o),d=this.runWebGLProgram(c,[i],a,[[r,s]]);return d.shape=t,u.texture=null,this.disposeIntermediateTensorInfo(i),d.dataId}write(n,t,a){if(($().getBool("WEBGL_CHECK_NUMERICAL_PROBLEMS")||$().getBool("DEBUG"))&&this.checkNumericalProblems(n),a==="complex64"&&n!=null)throw new Error("Cannot write to a complex64 dtype. Please use tf.complex(real, imag).");const r={id:this.nextDataId()};return this.texData.set(r,{shape:t,dtype:a,values:n,usage:Q.UPLOAD,refCount:1}),r}refCount(n){return this.texData.has(n)?this.texData.get(n).refCount:0}incRef(n){const t=this.texData.get(n);t.refCount++}decRef(n){if(this.texData.has(n)){const t=this.texData.get(n);t.refCount--}}move(n,t,a,r,s){if($().getBool("DEBUG")&&this.checkNumericalProblems(t),r==="complex64")throw new Error("Cannot write to a complex64 dtype. Please use tf.complex(real, imag).");this.texData.set(n,{shape:a,dtype:r,values:t,usage:Q.UPLOAD,refCount:s})}disposeIntermediateTensorInfo(n){this.disposeData(n.dataId)}readSync(n){const{values:t,dtype:a,complexTensorInfos:r,slice:s,shape:o,isPacked:i}=this.texData.get(n);if(s!=null){let d;i?d=new ce(o,le):d=new se(o,le);const p=this.runWebGLProgram(d,[{dataId:n,shape:o,dtype:a}],a),h=this.readSync(p.dataId);return this.disposeIntermediateTensorInfo(p),h}if(t!=null)return this.convertAndCacheOnCPU(n);if(a==="string")return t;const u=this.activeTimers!=null;let l;u&&(l=xe());let c;if(a==="complex64"){const d=this.readSync(r.real.dataId),p=this.readSync(r.imag.dataId);c=ln(d,p)}else c=this.getValuesFromTexture(n);return u&&(this.downloadWaitMs+=xe()-l),this.convertAndCacheOnCPU(n,c)}async read(n){if(this.pendingRead.has(n)){const h=this.pendingRead.get(n);return new Promise(f=>h.push(f))}const{values:t,shape:a,slice:r,dtype:s,complexTensorInfos:o,isPacked:i}=this.texData.get(n);if(r!=null){let h;i?h=new ce(a,le):h=new se(a,le);const f=this.runWebGLProgram(h,[{dataId:n,shape:a,dtype:s}],s),g=this.read(f.dataId);return this.disposeIntermediateTensorInfo(f),g}if(t!=null)return this.convertAndCacheOnCPU(n);if($().getBool("DEBUG")&&!$().getBool("WEBGL_DOWNLOAD_FLOAT_ENABLED")&&$().getNumber("WEBGL_VERSION")===2)throw new Error("tensor.data() with WEBGL_DOWNLOAD_FLOAT_ENABLED=false and WEBGL_VERSION=2 not yet supported.");let u=null,l;if(s!=="complex64"&&$().get("WEBGL_BUFFER_SUPPORTED")){l=this.decode(n);const h=this.texData.get(l.dataId);u=this.gpgpu.createBufferFromTexture(h.texture.texture,...st(a))}this.pendingRead.set(n,[]),s!=="complex64"&&await this.gpgpu.createAndWaitForFence();let c;if(s==="complex64"){const h=await Promise.all([this.read(o.real.dataId),this.read(o.imag.dataId)]),f=h[0],g=h[1];c=ln(f,g)}else if(u==null)c=this.getValuesFromTexture(n);else{const h=E(a);c=this.gpgpu.downloadFloat32MatrixFromBuffer(u,h)}if(l!=null&&this.disposeIntermediateTensorInfo(l),u!=null){const h=this.gpgpu.gl;T(h,()=>h.deleteBuffer(u))}const d=this.convertAndCacheOnCPU(n,c),p=this.pendingRead.get(n);return this.pendingRead.delete(n),p.forEach(h=>h(d)),this.pendingDisposal.has(n)&&(this.pendingDisposal.delete(n),this.disposeData(n)&&ue().removeDataId(n,this),this.pendingDeletes--),d}readToGPU(n,t={}){const{values:a,shape:r,slice:s,dtype:o,isPacked:i,texture:u}=this.texData.get(n);if(o==="complex64")throw new Error("Does not support reading texture for complex64 dtype.");if(s!=null){let p;i?p=new ce(r,le):p=new se(r,le);const h=this.runWebGLProgram(p,[{dataId:n,shape:r,dtype:o}],o),f=this.readToGPU(h,t);return this.disposeIntermediateTensorInfo(h),f}if(u==null)throw a!=null?new Error("Data is not on GPU but on CPU."):new Error("There is no data on GPU or CPU.");const l=this.decode(n,t.customTexShape),c=ue().makeTensorFromTensorInfo(l),d=this.texData.get(l.dataId);return Object.assign({tensorRef:c},d.texture)}bufferSync(n){const t=this.readSync(n.dataId);if(n.dtype==="string")try{const a=t.map(r=>Wt(r));return ft(n.shape,n.dtype,a)}catch{throw new Error("Failed to decode encoded string bytes into utf-8")}return ft(n.shape,n.dtype,t)}checkNumericalProblems(n){if(n!=null)for(let t=0;t<n.length;t++){const a=n[t];if(!Gn(a))throw $().getBool("WEBGL_RENDER_FLOAT32_CAPABLE")?Error(`The value ${a} cannot be represented with your current settings. Consider enabling float32 rendering: 'tf.env().set('WEBGL_RENDER_FLOAT32_ENABLED', true);'`):Error(`The value ${a} cannot be represented on this device.`)}}getValuesFromTexture(n){const{shape:t,dtype:a,isPacked:r}=this.texData.get(n),s=E(t);if($().getBool("WEBGL_DOWNLOAD_FLOAT_ENABLED")){const p=this.decode(n),h=this.texData.get(p.dataId),f=this.gpgpu.downloadMatrixFromPackedTexture(h.texture.texture,...st(t)).subarray(0,s);return this.disposeIntermediateTensorInfo(p),f}const o=$().getBool("WEBGL_PACK")&&r===!0,i=o?Ge(t):t,u=o?new dl(i):new cl(i),l=this.runWebGLProgram(u,[{shape:i,dtype:a,dataId:n}],"float32"),c=this.texData.get(l.dataId),d=this.gpgpu.downloadByteEncodedFloatMatrixFromOutputTexture(c.texture.texture,c.texShape[0],c.texShape[1]).subarray(0,s);return this.disposeIntermediateTensorInfo(l),d}timerAvailable(){return $().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0}time(n){const t=this.activeTimers,a=[];let r=!1;this.programTimersStack==null?(this.programTimersStack=a,r=!0):this.activeTimers.push(a),this.activeTimers=a,n();const s=un(this.activeTimers.map(u=>u.query)).filter(u=>u!=null),o=un(this.activeTimers.map(u=>u.name)).filter(u=>u!=null);this.activeTimers=t,r&&(this.programTimersStack=null);const i={uploadWaitMs:this.uploadWaitMs,downloadWaitMs:this.downloadWaitMs,kernelMs:null,wallMs:null};return(async()=>{if($().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0){const u=await Promise.all(s);i.kernelMs=vo(u),i.getExtraProfileInfo=()=>u.map((l,c)=>({name:o[c],ms:l})).map(l=>`${l.name}: ${l.ms}`).join(", ")}else i.kernelMs={error:"WebGL query timers are not supported in this environment."};return this.uploadWaitMs=0,this.downloadWaitMs=0,i})()}memory(){return{unreliable:!1,numBytesInGPU:this.numBytesInGPU,numBytesInGPUAllocated:this.textureManager.numBytesAllocated,numBytesInGPUFree:this.textureManager.numBytesFree}}startTimer(){return $().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0?this.gpgpu.beginQuery():{startMs:xe(),endMs:null}}endTimer(n){return $().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0?(this.gpgpu.endQuery(),n):(n.endMs=xe(),n)}async getQueryTime(n){if($().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0)return this.gpgpu.waitForQueryAndGetTime(n);const t=n;return t.endMs-t.startMs}disposeData(n,t=!1){if(this.pendingDisposal.has(n))return!1;if(!this.texData.has(n))return!0;if(t?this.texData.get(n).refCount=0:this.texData.get(n).refCount--,!t&&this.texData.get(n).refCount>0)return!1;if(this.pendingRead.has(n))return this.pendingDisposal.add(n),this.pendingDeletes++,!1;this.releaseGPUData(n);const{complexTensorInfos:a}=this.texData.get(n);return a!=null&&(this.disposeData(a.real.dataId,t),this.disposeData(a.imag.dataId,t)),this.texData.delete(n),!0}releaseGPUData(n){const{texture:t,dtype:a,texShape:r,usage:s,isPacked:o,slice:i}=this.texData.get(n),u=i&&i.origDataId||n,l=this.dataRefCount.get(u);l>1?this.dataRefCount.set(u,l-1):(this.dataRefCount.delete(u),t!=null&&(this.numBytesInGPU-=this.computeBytes(r,a),this.textureManager.releaseTexture(t,r,s,o)));const c=this.texData.get(n);c.texture=null,c.texShape=null,c.isPacked=!1,c.slice=null}getTexture(n){return this.uploadToGPU(n),this.texData.get(n).texture.texture}getDataInfo(n){return this.texData.get(n)}shouldExecuteOnCPU(n,t=Nc){return $().getBool("WEBGL_CPU_FORWARD")&&n.every(a=>this.texData.get(a.dataId).texture==null&&E(a.shape)<t)}getGPGPUContext(){return this.gpgpu}where(n){Ct("tf.where() in webgl locks the UI thread. Call tf.whereAsync() instead");const t=n.dataSync();return Sc(n.shape,t)}packedUnaryOp(n,t,a){const r=new ce(n.shape,t),s=this.compileAndRun(r,[n],a);return ue().makeTensorFromTensorInfo(s)}abs(n){if(this.shouldExecuteOnCPU([n])&&n.dtype!=="complex64"){const r=Da(this.texData.get(n.dataId).values);return this.makeOutput(n.shape,n.dtype,r)}if($().getBool("WEBGL_PACK_UNARY_OPERATIONS"))return this.packedUnaryOp(n,gn,n.dtype);const t=new se(n.shape,gn),a=this.compileAndRun(t,[n]);return ue().makeTensorFromTensorInfo(a)}makeTensorInfo(n,t,a){let r;if(t==="string"&&a!=null&&a.length>0&&To(a[0])){const s=a.map(o=>Yi(o));r=this.write(s,n,t)}else r=this.write(a,n,t);return this.texData.get(r).usage=null,{dataId:r,shape:n,dtype:t}}makeOutput(n,t,a){return ue().makeTensorFromTensorInfo(this.makeTensorInfo(n,t,a),this)}unpackTensor(n){const t=new yc(n.shape);return this.runWebGLProgram(t,[n],n.dtype)}packTensor(n){const t=new ic(n.shape);return this.runWebGLProgram(t,[n],n.dtype,null,!0)}packedReshape(n,t){const a=[Ce(n.shape),...ve(n.shape)],r={dtype:n.dtype,shape:a,dataId:n.dataId},s=[Ce(t),...ve(t)],o=new Ba(s,a),i=!0,u=[a],l=this.runWebGLProgram(o,[r],n.dtype,u,i);return{dataId:l.dataId,shape:t,dtype:l.dtype}}decode(n,t){const{isPacked:a,shape:r,dtype:s}=this.texData.get(n);if(t!=null){const c=E(r),d=t[0]*t[1]*4;_(c<=d,()=>"customTexShape is too small. Row * Column * 4 should be equal or larger than the size of the tensor data.")}const o=Ge(r);let i;a?i=new ll(o):i=new ul(o);const u=!0,l=[t??st(o)];return{dtype:s,shape:r,dataId:this.runWebGLProgram(i,[{shape:o,dtype:s,dataId:n}],s,l,u,t).dataId}}runWebGLProgram(n,t,a,r,s=!1,o){const i=this.makeTensorInfo(n.outputShape,a),u=this.texData.get(i.dataId);if(n.packedOutput&&(u.isPacked=!0),n.outPackingScheme===He.DENSE&&(u.texShape=(o??st(n.outputShape)).map(m=>m*2)),n.outTexUsage!=null&&(u.usage=n.outTexUsage),E(i.shape)===0)return u.values=Bn(i.dtype,0),i;const l=[],c=t.map(m=>{if(m.dtype==="complex64")throw new Error("GPGPUProgram does not support complex64 input. For complex64 dtypes, please separate the program into real and imaginary parts.");let v=this.texData.get(m.dataId);if(v.texture==null){if(!n.packedInputs&&E(m.shape)<=$().getNumber("WEBGL_SIZE_UPLOAD_UNIFORM"))return{shape:m.shape,texData:null,isUniform:!0,uniformValues:v.values};n.packedInputs&&(v.isPacked=!0,v.shape=m.shape)}if(this.uploadToGPU(m.dataId),!!v.isPacked!=!!n.packedInputs)m=v.isPacked?this.unpackTensor(m):this.packTensor(m),l.push(m),v=this.texData.get(m.dataId);else if(v.isPacked&&!Xe(v.shape,m.shape)){const R=m,b=m.shape;m.shape=v.shape,m=this.packedReshape(m,b),l.push(m),v=this.texData.get(m.dataId),R.shape=b}return{shape:m.shape,texData:v,isUniform:!1}});this.uploadToGPU(i.dataId);const d={shape:i.shape,texData:u,isUniform:!1},p=il(n,c,d),h=this.getAndSaveBinary(p,()=>sl(this.gpgpu,n,c,d)),f=this.activeTimers!=null;let g;f&&(g=this.startTimer()),$().get("ENGINE_COMPILE_ONLY")||ol(this.gpgpu,h,c,d,r),l.forEach(m=>this.disposeIntermediateTensorInfo(m)),f&&(g=this.endTimer(g),this.activeTimers.push({name:n.constructor.name,query:this.getQueryTime(g)}));const x=$().getNumber("WEBGL_FLUSH_THRESHOLD");if(x>0){const m=xe();m-this.lastGlFlushTime>x&&(this.gpgpu.gl.flush(),this.lastGlFlushTime=m)}if(!$().getBool("WEBGL_LAZILY_UNPACK")&&u.isPacked&&s===!1){const m=this.unpackTensor(i);return this.disposeIntermediateTensorInfo(i),m}return i}compileAndRun(n,t,a,r,s=!1){return a=a||t[0].dtype,this.runWebGLProgram(n,t,a,r,s)}getAndSaveBinary(n,t){return n in this.binaryCache||(this.binaryCache[n]=t()),this.binaryCache[n]}getTextureManager(){return this.textureManager}dispose(){this.disposed||($().getBool("IS_TEST")||Object.keys(this.binaryCache).forEach(n=>{this.gpgpu.deleteProgram(this.binaryCache[n].webGLProgram),delete this.binaryCache[n]}),this.textureManager.dispose(),this.canvas!=null&&typeof HTMLCanvasElement<"u"&&this.canvas instanceof HTMLCanvasElement?this.canvas.remove():this.canvas=null,this.gpgpuCreatedLocally&&(this.gpgpu.program=null,this.gpgpu.dispose()),this.disposed=!0)}floatPrecision(){return this.floatPrecisionValue==null&&(this.floatPrecisionValue=ci(()=>{if(!$().get("WEBGL_RENDER_FLOAT32_ENABLED")){const n=$().getBool("DEBUG");$().set("DEBUG",!1);const t=this.abs(rs(1e-8)).dataSync()[0];if($().set("DEBUG",n),t>0)return 32}return 16})),this.floatPrecisionValue}epsilon(){return this.floatPrecision()===32?Tc:wc}uploadToGPU(n){const t=this.texData.get(n),{shape:a,dtype:r,values:s,texture:o,usage:i,isPacked:u}=t;if(o!=null)return;const l=this.activeTimers!=null;let c;l&&(c=xe());let d=t.texShape;if(d==null&&(d=oa(a,u),t.texShape=d),s!=null){const p=Ge(a);let h,f=d[1],g=d[0];const x=s instanceof Uint8Array||s instanceof Uint8ClampedArray;(u||!x)&&([f,g]=Ae(d[0],d[1])),u?h=new hl(p,x):h=new hn(p,x);const m=x?[g,f]:d,v=this.makeTensorInfo(m,r),R=this.texData.get(v.dataId);x?R.usage=Q.PIXELS:R.usage=Q.UPLOAD,R.texShape=m,this.gpgpu.uploadDenseMatrixToTexture(this.getTexture(v.dataId),f,g,s);const b=[[g,f]],y=this.runWebGLProgram(h,[v],r,b,!0),I=this.texData.get(y.dataId);t.texShape=I.texShape,t.isPacked=I.isPacked,t.usage=I.usage,$().get("ENGINE_COMPILE_ONLY")?this.disposeData(y.dataId):(t.texture=I.texture,t.values=null,this.texData.delete(y.dataId)),this.disposeIntermediateTensorInfo(v),l&&(this.uploadWaitMs+=xe()-c)}else t.texture=this.acquireTexture(d,i,r,u)}convertAndCacheOnCPU(n,t){const a=this.texData.get(n),{dtype:r}=a;return t!=null&&(a.values=Oc(t,r)),a.values}acquireTexture(n,t,a,r){if(this.numBytesInGPU+=this.computeBytes(n,a),!this.warnedAboutMemory&&this.numBytesInGPU>this.numMBBeforeWarning*1024*1024){const s=(this.numBytesInGPU/1024/1024).toFixed(2);this.warnedAboutMemory=!0,console.warn(`High memory usage in GPU: ${s} MB, most likely due to a memory leak`)}return this.textureManager.acquireTexture(n,t,r)}computeBytes(n,t){return n[0]*n[1]*ro(t)}checkCompileCompletion(){for(const[,n]of Object.entries(this.binaryCache))this.checkCompletion_(n)}async checkCompileCompletionAsync(){const n=[];if(this.gpgpu.parallelCompilationExtension){for(const[,t]of Object.entries(this.binaryCache))n.push(this.checkCompletionAsync_(t));return Promise.all(n)}else{for(const[,t]of Object.entries(this.binaryCache)){const a=new Promise(r=>{try{this.checkCompletion_(t),r(!0)}catch(s){throw s}});n.push(a)}return Promise.all(n)}}async checkCompletionAsync_(n){return this.gpgpu.gl.getProgramParameter(n.webGLProgram,this.gpgpu.parallelCompilationExtension.COMPLETION_STATUS_KHR)?this.checkCompletion_(n):(await eu(),this.checkCompletionAsync_(n))}checkCompletion_(n){if(this.gpgpu.gl.getProgramParameter(n.webGLProgram,this.gpgpu.gl.LINK_STATUS)===!1)throw console.log(this.gpgpu.gl.getProgramInfoLog(n.webGLProgram)),this.gpgpu.gl.getShaderParameter(n.fragmentShader,this.gpgpu.gl.COMPILE_STATUS)===!1?(Xt(n.source,this.gpgpu.gl.getShaderInfoLog(n.fragmentShader)),new Error("Failed to compile fragment shader.")):new Error("Failed to link vertex and fragment shaders.");return!0}getUniformLocations(){for(const n of Object.values(this.binaryCache)){this.gpgpu.buildVao(n.webGLProgram);const{variablesLocations:t,customUniformLocations:a,infLoc:r,nanLoc:s,outShapeLocation:o,outShapeStridesLocation:i,outTexShapeLocation:u}=ga(this.gpgpu,n.program,n.webGLProgram);n.variablesLocations=t,n.customUniformLocations=a,n.infLoc=r,n.nanLoc=s,n.outShapeLocation=o,n.outShapeStridesLocation=i,n.outTexShapeLocation=u}}createTensorFromGPUData(n,t,a){n.channels=n.channels||"RGBA";const{texture:r,height:s,width:o,channels:i}=n,u=ue().backend;if(!u.gpgpu.gl.isTexture(r))throw new Error("The texture is invalid. Also, please make sure the texture and the TFJS WebGL backend are using the same canvas. If you want to use your own custom canvas, you have to create and use the custom TFJS WebGL backend created from the canvas through 'new tf.MathBackendWebGL(customCanvas)'.");const l=u.writeTexture(r,t,a,s,o,i);return ue().makeTensorFromDataId(l,t,a,u)}};Va.nextDataId=0;function Oc(e,n){if(n==="float32"||n==="complex64")return e;if(n==="int32"||n==="bool"){const t=n==="int32"?new Int32Array(e.length):new Uint8Array(e.length);for(let a=0;a<t.length;++a)t[a]=Math.round(e[a]);return t}else throw new Error(`Unknown dtype ${n}`)}var C$="4.22.0";C();function Ac(){$().set("WEBGL_FORCE_F16_TEXTURES",!0)}C();Eo()&&Fi("webgl",()=>new Va,2);var v$={forceHalfFloat:Ac};C();var nn=`
  if (isnan(a)) return a;
  if (isnan(b)) return b;
`,$e=class{constructor(e,n,t){this.variableNames=["A","B"],this.outputShape=Y(n,t),this.enableShapeUniforms=U(this.outputShape.length),this.userCode=`
      float binaryOperation(float a, float b) {
        ${e}
      }

      void main() {
        float a = getAAtOutCoords();
        float b = getBAtOutCoords();
        setOutput(binaryOperation(a, b));
      }
    `}};C();var Se=`
  result.r = isNaN.r ? NAN : result.r;
  result.g = isNaN.g ? NAN : result.g;
  result.b = isNaN.b ? NAN : result.b;
  result.a = isNaN.a ? NAN : result.a;
`,Be=class{constructor(e,n,t,a=!1){this.variableNames=["A","B"],this.supportsBroadcasting=!0,this.packedInputs=!0,this.packedOutput=!0,this.outputShape=Y(n,t);const r=this.outputShape.length;this.enableShapeUniforms=U(r);let s="";if(a)if(r===0||E(this.outputShape)===1)s=`
          result.y = 0.;
          result.z = 0.;
          result.w = 0.;
        `;else if(s=`
          ${P(r)} coords = getOutputCoords();
        `,r===1)this.enableShapeUniforms?s+=`
            result.y = (coords + 1) >= outShape ? 0. : result.y;
            result.z = 0.;
            result.w = 0.;
          `:s+=`
            result.y = (coords + 1) >= ${this.outputShape[0]} ? 0. : result.y;
            result.z = 0.;
            result.w = 0.;
          `;else{const o=W("coords",r);this.enableShapeUniforms?s+=`
            bool nextRowOutOfBounds =
              (${o[r-2]} + 1) >= outShape[${r} - 2];
            bool nextColOutOfBounds =
              (${o[r-1]} + 1) >= outShape[${r} - 1];
            result.y = nextColOutOfBounds ? 0. : result.y;
            result.z = nextRowOutOfBounds ? 0. : result.z;
            result.w = nextColOutOfBounds || nextRowOutOfBounds ? 0. : result.w;
          `:s+=`
            bool nextRowOutOfBounds =
              (${o[r-2]} + 1) >= ${this.outputShape[r-2]};
            bool nextColOutOfBounds =
              (${o[r-1]} + 1) >= ${this.outputShape[r-1]};
            result.y = nextColOutOfBounds ? 0. : result.y;
            result.z = nextRowOutOfBounds ? 0. : result.z;
            result.w = nextColOutOfBounds || nextRowOutOfBounds ? 0. : result.w;
          `}this.userCode=`
      vec4 binaryOperation(vec4 a, vec4 b) {
        ${e}
      }

      void main() {
        vec4 a = getAAtOutCoords();
        vec4 b = getBAtOutCoords();

        vec4 result = binaryOperation(a, b);
        ${s}

        setOutput(result);
      }
    `}};C();function K(e){const{inputs:n,backend:t}=e,{x:a}=n;return t.incRef(a.dataId),{dataId:a.dataId,shape:a.shape,dtype:a.dtype}}var Fc={kernelName:Js,backendName:"webgl",kernelFunc:K};C();function fe(e){const{inputs:n,backend:t}=e,{real:a,imag:r}=n,s=t.makeTensorInfo(a.shape,"complex64"),o=t.texData.get(s.dataId);return o.complexTensorInfos={real:K({inputs:{x:a},backend:t}),imag:K({inputs:{x:r},backend:t})},s}var Pc={kernelName:Go,backendName:"webgl",kernelFunc:fe};C();var Wa="return (a < 0.) ? b * a : a;",Ma=`
  vec4 aLessThanZero = vec4(lessThan(a, vec4(0.)));
  return (aLessThanZero * (b * a)) + ((vec4(1.0) - aLessThanZero) * a);
`;function Dc(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{alpha:s}=a,o=t.makeTensorInfo([],"float32",Ze(s,"float32")),i=$().getBool("WEBGL_PACK_BINARY_OPERATIONS")?new Be(Ma,r.shape,o.shape):new $e(Wa,r.shape,o.shape),u=t.runWebGLProgram(i,[r,o],"float32");return t.disposeIntermediateTensorInfo(o),u}var _c={kernelName:yi,backendName:"webgl",kernelFunc:Dc};C();var Ga="return (a < 0.) ? b * a : a;",za=`
  vec4 aLessThanZero = vec4(lessThan(a, vec4(0.)));
  return (aLessThanZero * (b * a)) + ((vec4(1.0) - aLessThanZero) * a);
`;function Lc(e){const{inputs:n,backend:t}=e,{x:a,alpha:r}=n,s=$().getBool("WEBGL_PACK_BINARY_OPERATIONS")?new Be(za,a.shape,r.shape):new $e(Ga,a.shape,r.shape);return t.runWebGLProgram(s,[a,r],"float32")}var Bc={kernelName:Kr,backendName:"webgl",kernelFunc:Lc};C();var Ve="if (isnan(x)) return x;";function F({opSnippet:e,packedOpSnippet:n,cpuKernelImpl:t,dtype:a}){return({inputs:r,backend:s})=>{const{x:o}=r,i=s,u=a||o.dtype;if(i.shouldExecuteOnCPU([o])&&t!=null){const d=t(i.texData.get(o.dataId).values,u);return i.makeTensorInfo(o.shape,u,d)}const l=$().getBool("WEBGL_PACK_UNARY_OPERATIONS")&&n!=null;let c;return l?c=new ce(o.shape,n):c=new se(o.shape,e),i.runWebGLProgram(c,[o],u)}}function V({opSnippet:e,packedOpSnippet:n,checkOutOfBounds:t=!1,supportsComplex:a=!1,cpuKernelImpl:r,dtype:s}){return({inputs:o,backend:i})=>{const{a:u,b:l}=o,c=i;if(a&&u.dtype==="complex64"){const f=c.texData.get(u.dataId),g=c.texData.get(l.dataId),[x,m]=[[f.complexTensorInfos.real,g.complexTensorInfos.real],[f.complexTensorInfos.imag,g.complexTensorInfos.imag]].map(R=>{const[b,y]=R,I={dataId:b.dataId,dtype:b.dtype,shape:u.shape},N={dataId:y.dataId,dtype:y.dtype,shape:l.shape},k=new $e(e,u.shape,l.shape);return c.runWebGLProgram(k,[I,N],ke(b.dtype,y.dtype))}),v=fe({inputs:{real:x,imag:m},backend:c});return c.disposeIntermediateTensorInfo(x),c.disposeIntermediateTensorInfo(m),v}const d=s||ke(u.dtype,l.dtype);if((u.dtype==="string"||l.dtype==="string"||c.shouldExecuteOnCPU([u,l]))&&r!=null){const f=c.texData.get(u.dataId).values,g=c.texData.get(l.dataId).values,x=u.dtype==="string"?kt(f):f,m=u.dtype==="string"?kt(g):g,[v,R]=r(u.shape,l.shape,x,m,d),b=c.makeTensorInfo(R,d),y=c.texData.get(b.dataId);return y.values=v,b}const p=$().getBool("WEBGL_PACK_BINARY_OPERATIONS")&&n!=null;let h;return p?h=new Be(n,u.shape,l.shape,t):h=new $e(e,u.shape,l.shape),c.runWebGLProgram(h,[u,l],d)}}function Ke(e,n=!1){if(e==="linear")return n?Cc:hc;if(e==="relu")return n?$c:xc;if(e==="elu")return n?vc:fc;if(e==="relu6")return n?bc:mc;if(e==="prelu")return n?za:Ga;if(e==="leakyrelu")return n?Ma:Wa;if(e==="sigmoid")return n?Rc:gc;throw new Error(`Activation ${e} has not been implemented for the WebGL backend.`)}var Ha=class{constructor(e,n,t,a=!1,r=!1,s=!1,o=null,i=!1,u=!1){this.variableNames=["matrixA","matrixB"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=t,this.enableShapeUniforms=U(this.outputShape.length);const l=a?e[1]:e[2],c=Math.ceil(l/2),d=a?"i * 2, rc.y":"rc.y, i * 2",p=r?"rc.z, i * 2":"i * 2, rc.z",h=a?["a.xxyy","a.zzww"]:["a.xxzz","a.yyww"],f=r?["b.xzxz","b.ywyw"]:["b.xyxy","b.zwzw"];let g="",x="";o&&(i?g=`vec4 activation(vec4 a) {
          vec4 b = getPreluActivationWeightsAtOutCoords();
          ${o}
        }`:u?g=`vec4 activation(vec4 a) {
          vec4 b = getLeakyreluAlphaAtOutCoords();
          ${o}
        }`:g=`vec4 activation(vec4 x) {
          ${o}
        }`,x="result = activation(result);");const m=s?"result += getBiasAtOutCoords();":"";s&&this.variableNames.push("bias"),i&&this.variableNames.push("preluActivationWeights"),u&&this.variableNames.push("leakyreluAlpha");let v="rc.x",R="rc.x";e[0]<n[0]?v=`imod(rc.x, ${e[0]})`:n[0]<e[0]&&(R=`imod(rc.x, ${n[0]})`),this.userCode=`
      ${g}
      // Don't use uniform for sharedDimensionPacked for performance.
      const float sharedDimension = ${c}.0;

      vec4 dot2x2ARowBCol(ivec3 rc) {
        vec4 result = vec4(0);
        int batchA = ${v};
        int batchB = ${R};
        for (int i = 0; i < ${c}; i++) {
          vec4 a = getMatrixA(batchA, ${d});
          vec4 b = getMatrixB(batchB, ${p});

          // These swizzled products need to be separately added.
          // See: https://github.com/tensorflow/tfjs/issues/1735
          result += (${h[0]} * ${f[0]});
          result += (${h[1]} * ${f[1]});
        }
        return result;
      }

      void main() {
        ivec3 rc = getOutputCoords();
        vec4 result = dot2x2ARowBCol(rc);

        ${m}

        ${x}

        setOutput(result);
      }
    `}};C();var Cn={REAL:"return areal * breal - aimag * bimag;",IMAG:"return areal * bimag + aimag * breal;"},vn=class{constructor(e,n,t){this.variableNames=["AReal","AImag","BReal","BImag"],this.outputShape=Y(n,t),this.userCode=`
      float binaryOpComplex(
          float areal, float aimag, float breal, float bimag) {
        ${e}
      }

      void main() {
        float areal = getARealAtOutCoords();
        float aimag = getAImagAtOutCoords();
        float breal = getBRealAtOutCoords();
        float bimag = getBImagAtOutCoords();
        setOutput(binaryOpComplex(areal, aimag, breal, bimag));
      }
    `}};C();var $n="return a * b;";function an(e){const{inputs:n,backend:t}=e,{a,b:r}=n,s=ke(a.dtype,r.dtype);if(a.dtype==="complex64"){const i=t.texData.get(a.dataId),u=t.texData.get(r.dataId),l=new vn(Cn.REAL,a.shape,r.shape),c=new vn(Cn.IMAG,a.shape,r.shape),d=[{dataId:i.complexTensorInfos.real.dataId,dtype:i.complexTensorInfos.real.dtype,shape:a.shape},{dataId:i.complexTensorInfos.imag.dataId,dtype:i.complexTensorInfos.imag.dtype,shape:a.shape},{dataId:u.complexTensorInfos.real.dataId,dtype:u.complexTensorInfos.real.dtype,shape:r.shape},{dataId:u.complexTensorInfos.imag.dataId,dtype:u.complexTensorInfos.imag.dtype,shape:r.shape}],p=t.runWebGLProgram(l,d,"float32"),h=t.runWebGLProgram(c,d,"float32"),f=fe({inputs:{real:p,imag:h},backend:t});return t.disposeIntermediateTensorInfo(p),t.disposeIntermediateTensorInfo(h),f}if(t.shouldExecuteOnCPU([a,r])){const i=t.texData.get(a.dataId),u=t.texData.get(r.dataId),[l,c]=_l(a.shape,r.shape,i.values,u.values,s),d=t.makeTensorInfo(c,s),p=t.texData.get(d.dataId);return p.values=l,d}let o;return $().getBool("WEBGL_PACK_BINARY_OPERATIONS")?o=new Be($n,a.shape,r.shape):o=new $e($n,a.shape,r.shape),t.runWebGLProgram(o,[a,r],s)}var Vc={kernelName:Ps,backendName:"webgl",kernelFunc:an};function Uc(e,n,t){const a=[Ce(e.shape),...ve(e.shape)],r={dtype:e.dtype,shape:a,dataId:e.dataId},s=[Ce(n),...ve(n)],o=new Ba(s,a),i=!0,u=[a],l=t.runWebGLProgram(o,[r],e.dtype,u,i);return{dataId:l.dataId,shape:n,dtype:l.dtype}}C();function S(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{shape:s}=a,o=t,i=E(r.shape),u=Ho(s,i),l=E(u);_(i===l,()=>`The new shape (${u}) has ${l} elements and the old shape (${r.shape}) has ${i} elements. The new shape and old shape must have the same number of elements.`);const c=o.texData.get(r.dataId);return c.isPacked&&!Xe(r.shape,u)&&!(c.texture!==null&&Xe(c.shape,u))?Uc(r,u,o):(o.incRef(r.dataId),{dataId:r.dataId,shape:u,dtype:r.dtype})}var Wc={kernelName:vi,backendName:"webgl",kernelFunc:S};C();var bn=class{constructor(e,n){this.variableNames=["x"];const{windowSize:t,batchSize:a,inSize:r,outSize:s}=e;this.outputShape=[a,s];const o=Math.floor(t/4)*4,i=t%4;let u="sumValue += dot(values, ones);";if(n!=null){const c=1/n;u=`sumValue += dot(values * ${hi(c)?c.toPrecision(2):c}, ones);`}let l="";r%t>0&&(l=`
        if (inIdx < 0 || inIdx >= ${r}) {
          return 0.0;
        }
      `),this.userCode=`
      const vec4 ones = vec4(1.0, 1.0, 1.0, 1.0);

      float getValue(int batch, int inIdx) {
        ${l}
        return getX(batch, inIdx);
      }

      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];
        int outIdx = coords[1];
        int inOffset = outIdx * ${t};

        float sumValue = 0.0;

        for (int i = 0; i < ${o}; i += 4) {
          int inIdx = inOffset + i;
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            getValue(batch, inIdx + 3)
          );

          ${u}
        }

        int inIdx = inOffset + ${o};
        if (${i===1}) {
          vec4 values = vec4(getValue(batch, inIdx), 0.0, 0.0, 0.0);

          ${u}
        } else if (${i===2}) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1), 0.0, 0.0);

          ${u}
        } else if (${i===3}) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2), 0.0);

          ${u}
        }
        setOutput(sumValue);
      }
    `}},Mc=class{constructor(e,n){this.variableNames=["x"];const{windowSize:t,batchSize:a,inSize:r,outSize:s}=e;this.outputShape=[a,s];let o="0.0",i="";n==="prod"?o="1.0":n==="min"?(o="1.0 / 1e-20",i="min"):n==="max"&&(o="-1.0 / 1e-20",i="max");let u=`${n}(${n}(${n}(minMaxValue[0], minMaxValue[1]), minMaxValue[2]), minMaxValue[3])`;n==="sum"?u="sumValue":n==="prod"?u="prodValue":n==="all"?u="allValue":n==="any"&&(u="anyValue");const l=Math.floor(t/4)*4,c=t%4;let d=`
      if (${n==="sum"}) {
        sumValue += dot(values, ones);
      } else if (${n==="prod"}) {
        vec2 tmp = vec2(values[0], values[1]) * vec2(values[2], values[3]);
        prodValue *= tmp[0] * tmp[1];
      } else {
        minMaxValue = ${i}(values, minMaxValue);
        if (${n==="min"} || ${n==="max"}) {
          minMaxValue = ${i}(values, minMaxValue);
          bvec4 isNaN = isnan(values);
          if (isNaN.r || isNaN.g || isNaN.b || isNaN.a) {
            minMaxValue = vec4(NAN);
          }
        }
      }
    `,p="vec4";n==="all"?(o="1.0",d=`
        bool reducedAllValue = all(values);
        float floatedReducedAllValue = float(reducedAllValue);
        allValue = float(allValue >= 1.0 && floatedReducedAllValue >= 1.0);
      `,p="bvec4"):n==="any"&&(o="0.0",d=`
        bool reducedAnyValue = any(values);
        float floatedReducedAnyValue = float(reducedAnyValue);
        anyValue = float(anyValue >= 1.0 || floatedReducedAnyValue >= 1.0);
      `,p="bvec4");let h="";r%t>0&&(h=`
        if (inIdx < 0 || inIdx >= ${r}) {
          return initializationValue;
        }
      `),this.userCode=`
      const float initializationValue = ${o};
      const vec4 ones = vec4(1.0, 1.0, 1.0, 1.0);

      float getValue(int batch, int inIdx) {
        ${h}
        return getX(batch, inIdx);
      }

      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];
        int outIdx = coords[1];
        int inOffset = outIdx * ${t};

        vec4 minMaxValue = vec4(${o});
        float prodValue = 1.0;
        float sumValue = 0.0;
        float allValue = 1.0;
        float anyValue = 0.0;

        for (int i = 0; i < ${l}; i += 4) {
          int inIdx = inOffset + i;
          ${p} values = ${p}(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            getValue(batch, inIdx + 3)
          );

          ${d}
        }

        int inIdx = inOffset + ${l};
        if (${c===1}) {
          ${p} values = ${p}(
            getValue(batch, inIdx),
            initializationValue,
            initializationValue,
            initializationValue
          );

          ${d}
        } else if (${c===2}) {
          ${p} values = ${p}(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            initializationValue,
            initializationValue
          );

          ${d}
        } else if (${c===3}) {
          ${p} values = ${p}(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            initializationValue
          );

          ${d}
        }
        setOutput(${u});
      }
    `}};C();function Gc(e){const n=[];for(;n.length===0||n[n.length-1].outSize!==1;){const t=n.length?n[n.length-1].outSize:e[1],a=zt(t);n.push({inSize:t,windowSize:a,outSize:Math.ceil(t/a)})}return n}function Te(e,n,t,a){const r=Gc(e.shape);let s=e;for(let o=0;o<r.length;o++){const{inSize:i,windowSize:u,outSize:l}=r[o];let c,d;t==="mean"?c=o===0?new bn({windowSize:u,inSize:i,batchSize:e.shape[0],outSize:l},i):new bn({windowSize:u,inSize:i,batchSize:e.shape[0],outSize:l}):c=new Mc({windowSize:u,inSize:i,batchSize:e.shape[0],outSize:l},t),d=s,s=a.runWebGLProgram(c,[s],n),d.dataId!==e.dataId&&a.disposeIntermediateTensorInfo(d)}return s}var zc=class{constructor(e,n){this.variableNames=["A"];const t=new Array(e.length);for(let s=0;s<t.length;s++)t[s]=e[n[s]];this.outputShape=t,this.rank=t.length;const a=P(this.rank),r=Hc(n);this.userCode=`
    void main() {
      ${a} resRC = getOutputCoords();
      setOutput(getA(${r}));
    }
    `}};function Hc(e){const n=e.length;if(n>6)throw Error(`Transpose for rank ${n} is not yet supported`);const t=["resRC.x","resRC.y","resRC.z","resRC.w","resRC.u","resRC.v"],a=new Array(n);for(let r=0;r<e.length;r++)a[e[r]]=t[r];return a.join()}var Xc=class{constructor(e,n){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0;const t=new Array(e.length);for(let l=0;l<t.length;l++)t[l]=e[n[l]];if(this.outputShape=t,this.rank=t.length,this.rank>6)throw Error(`Packed transpose for rank ${this.rank} is not yet supported.`);const a=P(this.rank),r=La("rc",this.rank),s=new Array(this.rank);for(let l=0;l<n.length;l++)s[n[l]]=r[l];const o=`vec2(${s.slice(-2).join()})`,i=`++${r[this.rank-1]} < ${t[this.rank-1]}`,u=`getChannel(getA(${s.join()}), ${o})`;this.userCode=`
    void main() {
      ${a} rc = getOutputCoords();
      vec4 result = vec4(0.);
      result[0] = ${u};
      if(${i}) {
        result[1] = ${u};
      }
      --${r[this.rank-1]};
      if(++${r[this.rank-2]} < ${t[this.rank-2]}) {
        result[2] = ${u};
        if(${i}) {
          result[3] = ${u};
        }
      }
      setOutput(result);
    }
    `}};C();function Rt(e,n,t){const a=$().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new Xc(e.shape,n):new zc(e.shape,n);return t.runWebGLProgram(a,[e],e.dtype)}C();function Kc(e,n,t,a){const r=n,s=e.shape.length,o=j(r,e.shape);let i=o;const u=ae(i,s),l=u!=null;let c=e;l&&(c=Rt(e,u,a),i=re(i.length,s)),oe("sum",i,s);const[d,p]=pe(c.shape,i);let h=d;t&&(h=he(d,o));const f=E(p),g=E(e.shape)/f,x=S({inputs:{x:c},attrs:{shape:[g,f]},backend:a}),m=Mt(e.dtype),v=Te(x,m,"sum",a),R=S({inputs:{x:v},attrs:{shape:h},backend:a});return a.disposeIntermediateTensorInfo(x),a.disposeIntermediateTensorInfo(v),l&&a.disposeIntermediateTensorInfo(c),R}C();function yt(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{axis:s,keepDims:o}=a;return Kc(r,s,o,t)}var jc={kernelName:"Sum",backendName:"webgl",kernelFunc:yt};C();function M(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{perm:s}=a,o=t,i=r.shape.length,u=new Array(i);for(let c=0;c<u.length;c++)u[c]=r.shape[s[c]];let l;if(o.shouldExecuteOnCPU([r])){const c=o.texData.get(r.dataId).values,d=tn(c,r.shape,r.dtype,s,u);l=o.makeTensorInfo(u,r.dtype);const p=o.texData.get(l.dataId);p.values=d}else l=Rt(r,s,o);return l}var qc={kernelName:us,backendName:"webgl",kernelFunc:M};C();function xt({a:e,b:n,transposeA:t,transposeB:a,backend:r,bias:s=null,preluActivationWeights:o=null,leakyreluAlpha:i=0,activation:u=null}){const l=e.shape.length,c=n.shape.length,d=t?e.shape[l-2]:e.shape[l-1],p=a?n.shape[c-1]:n.shape[c-2],h=t?e.shape[l-1]:e.shape[l-2],f=a?n.shape[c-2]:n.shape[c-1],g=e.shape.slice(0,-2),x=n.shape.slice(0,-2),m=E(g),v=E(x),R=Y(e.shape.slice(0,-2),n.shape.slice(0,-2)).concat([h,f]);_(d===p,()=>`Error in matMul: inner shapes (${d}) and (${p}) of Tensors with shapes ${e.shape} and ${n.shape} and transposeA=${t} and transposeB=${a} must match.`);const b=t?[m,d,h]:[m,h,d],y=a?[v,f,p]:[v,p,f],I=S({inputs:{x:e},backend:r,attrs:{shape:b}}),N=S({inputs:{x:n},backend:r,attrs:{shape:y}}),k=[I,N],A=Math.max(m,v),O=t?I.shape[1]:I.shape[2],D=s!=null,z=o!=null,X=u==="leakyrelu",J=u!=null?Ke(u,!0):null,q=D||z||X||J!=null;let te;if((h===1||f===1)&&O>1e3&&q===!1){let L=I,we=N;t&&(L=M({inputs:{x:I},backend:r,attrs:{perm:[0,2,1]}}),k.push(L)),a&&(we=M({inputs:{x:N},backend:r,attrs:{perm:[0,2,1]}}),k.push(we));const Ie=f!==1,at=f===1;let wt=L;Ie&&(wt=S({inputs:{x:L},backend:r,attrs:{shape:[A,O,1]}}),k.push(wt));const xr=f===1?2:1;let It=we;at&&(It=S({inputs:{x:we},backend:r,attrs:{shape:[A,1,O]}}),k.push(It));const on=an({inputs:{a:wt,b:It},backend:r});te=yt({inputs:{x:on},backend:r,attrs:{axis:xr,keepDims:!0}}),k.push(on)}else{const L=ke(e.dtype,n.dtype),we=new Ha(b,y,[A,h,f],t,a,D,J,z,X),Ie=[I,N];if(s!=null&&Ie.push(s),z&&Ie.push(o),X){const at=r.makeTensorInfo([],"float32",Ze(i,"float32"));Ie.push(at),k.push(at)}te=r.runWebGLProgram(we,Ie,L)}const Tt=S({inputs:{x:te},backend:r,attrs:{shape:R}});k.push(te);for(const L of k)r.disposeIntermediateTensorInfo(L);return Tt}C();function Yc(e){const{inputs:n,backend:t,attrs:a}=e,{a:r,b:s,bias:o,preluActivationWeights:i}=n,{transposeA:u,transposeB:l,activation:c,leakyreluAlpha:d}=a;return xt({a:r,b:s,transposeA:u,transposeB:l,backend:t,bias:o,preluActivationWeights:i,leakyreluAlpha:d,activation:c})}var Qc={kernelName:zr,backendName:"webgl",kernelFunc:Yc};C();var Rn="return abs(x);";function Zc(e){const{inputs:n,backend:t}=e,{x:a}=n;if(t.shouldExecuteOnCPU([a])&&a.dtype!=="complex64"){const s=t.texData.get(a.dataId),o=Da(s.values);return t.makeTensorInfo(a.shape,a.dtype,o)}let r;return $().getBool("WEBGL_PACK_UNARY_OPERATIONS")?r=new ce(a.shape,Rn):r=new se(a.shape,Rn),t.runWebGLProgram(r,[a],a.dtype)}var Jc={kernelName:"Abs",backendName:"webgl",kernelFunc:Zc};C();var ed=ee+`
  if (abs(x) > 1.) {
    return NAN;
  }
  return acos(x);
`,td=F({opSnippet:ed}),nd={kernelName:fs,backendName:"webgl",kernelFunc:td};C();var ad=ee+`
  if (x < 1.0) return NAN;
return log(x + sqrt(x * x - 1.0));`,rd=F({opSnippet:ad}),sd={kernelName:ys,backendName:"webgl",kernelFunc:rd};C();var yn="return a + b;",od=V({opSnippet:yn,packedOpSnippet:yn,supportsComplex:!0,cpuKernelImpl:xl}),id={kernelName:"Add",backendName:"webgl",kernelFunc:od},ud=class{constructor(e,n){this.outputShape=[],this.outputShape=e,this.variableNames=n.map((r,s)=>`T${s}`);const t=[];this.variableNames.forEach(r=>{t.push(`float v${r} = get${r}AtOutCoords();`)});const a=this.variableNames.map(r=>`v${r}`).join(" + ");this.userCode=`
      void main() {
        ${t.join(`
        `)}

        float result = ${a};
        setOutput(result);
      }
    `}},ld=class{constructor(e,n){this.outputShape=[],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=e,this.variableNames=n.map((r,s)=>`T${s}`);const t=[];this.variableNames.forEach(r=>{t.push(`vec4 v${r} = get${r}AtOutCoords();`)});const a=this.variableNames.map(r=>`v${r}`).join(" + ");this.userCode=`
      void main() {
        ${t.join(`
        `)}

        vec4 result = ${a};
        setOutput(result);
      }
    `}};C();function ht(e){const{inputs:n,backend:t}=e,a=n;if(a.length===1)return K({inputs:{x:a[0]},backend:t});if(a.length>$().getNumber("WEBGL_MAX_TEXTURES_IN_SHADER")){const i=Math.floor(a.length/2);return ht({inputs:[ht({inputs:a.slice(0,i),backend:t}),ht({inputs:a.slice(i),backend:t})],backend:t})}const r=a.map(i=>i.dtype).reduce((i,u)=>ke(i,u)),s=a.map(i=>i.shape),o=$().getBool("WEBGL_PACK")?new ld(a[0].shape,s):new ud(a[0].shape,s);return t.runWebGLProgram(o,a,r)}var cd={kernelName:qr,backendName:"webgl",kernelFunc:ht};C();function dd(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{axis:s,keepDims:o}=a,i=r.shape.length,u=j(s,r.shape);let l=u;const c=ae(l,i);let d=r;c!=null&&(d=M({inputs:{x:r},backend:t,attrs:{perm:c}}),l=re(l.length,i)),oe("all",l,i);const[p,h]=pe(d.shape,l),f=E(h),g=S({inputs:{x:d},backend:t,attrs:{shape:[-1,f]}}),x=Te(g,g.dtype,"all",t);let m;if(o){const v=he(p,u);m=S({inputs:{x},backend:t,attrs:{shape:v}})}else m=S({inputs:{x},backend:t,attrs:{shape:p}});return t.disposeIntermediateTensorInfo(g),t.disposeIntermediateTensorInfo(x),c!=null&&t.disposeIntermediateTensorInfo(d),m}var pd={kernelName:"All",backendName:"webgl",kernelFunc:dd};C();function hd(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{axis:s,keepDims:o}=a,i=r.shape.length,u=j(s,r.shape);let l=u;const c=ae(l,i);let d=r;c!=null&&(d=M({inputs:{x:r},backend:t,attrs:{perm:c}}),l=re(l.length,i)),oe("any",l,i);const[p,h]=pe(d.shape,l),f=E(h),g=S({inputs:{x:d},backend:t,attrs:{shape:[-1,f]}}),x=Te(g,g.dtype,"any",t);let m;if(o){const v=he(p,u);m=S({inputs:{x},backend:t,attrs:{shape:v}})}else m=S({inputs:{x},backend:t,attrs:{shape:p}});return t.disposeIntermediateTensorInfo(g),t.disposeIntermediateTensorInfo(x),c!=null&&t.disposeIntermediateTensorInfo(d),m}var fd={kernelName:"Any",backendName:"webgl",kernelFunc:hd},xd=class{constructor(e,n,t){this.variableNames=["A"];const{windowSize:a,batchSize:r,outSize:s}=e;t||this.variableNames.push("bestIndicesA"),this.outputShape=[r,s];const o=n==="max"?">":"<",i=t?"inOffset + i;":"round(getBestIndicesA(batch, inOffset + i));";this.userCode=`
      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];
        int outIdx = coords[1];
        int inOffset = outIdx * ${a};

        int bestIndex = inOffset;
        float bestValue = getA(batch, bestIndex);

        for (int i = 0; i < ${a}; i++) {
          int inIdx = ${i};
          float candidate = getA(batch, inIdx);
          if (candidate ${o} bestValue) {
            bestValue = candidate;
            bestIndex = inIdx;
          }
        }
        setOutput(float(bestIndex));
      }
    `}};C();var md=class{constructor(e,n,t,a){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,_(e.length>2,()=>`Packed arg${t.charAt(0).toUpperCase()+t.slice(1)} supports only inputs with rank above 2.`);const r=e[e.length-1],s=Math.ceil(r/n);this.outputShape=e.slice(0,-1),s>1&&this.outputShape.push(s),a||this.variableNames.push("bestIndicesA");const o=this.outputShape,i=o.length,u=P(i),l=W("coords",i);let c,d;if(s===1){d=i+1;const N=P(d);c=`
        ${N} sourceLocR = ${N}(${l.join()}, 0);
        ++${l[i-1]};
        ${N} sourceLocG = ${N}(${l.join()}, 0);
        ++${l[i-2]};
        ${N} sourceLocA = ${N}(${l.join()}, 0);
        --${l[i-1]};
        ${N} sourceLocB = ${N}(${l.join()}, 0);
        --${l[i-2]};`}else d=i,c=`
        ${u} sourceLocR = coords;
        ++${l[i-1]};
        ${u} sourceLocG = coords;
        ++${l[i-2]};
        ${u} sourceLocA = coords;
        --${l[i-1]};
        ${u} sourceLocB = coords;
        --${l[i-2]};`;const p=["x","y","z","w","u","v"].slice(0,d),h="."+p[d-1],f=p.map(N=>"int "+N),g=W("sourceLocR",d-1).concat("inIdx.r"),x=W("sourceLocG",d-1).concat("inIdx.g"),m=W("sourceLocB",d-1).concat("inIdx.b"),v=W("sourceLocA",d-1).concat("inIdx.a"),R=t==="max"?"greaterThan":"lessThan",b=a?"":`
          inIdx = round(vec4(getBestIndicesAChannel(${g.join()}),
                             getBestIndicesAChannel(${x.join()}),
                             getBestIndicesAChannel(${m.join()}),
                             getBestIndicesAChannel(${v.join()})));`,y=`vec4(
            getAChannel(${g.join()}),
            hasNextCol ? getAChannel(${x.join()}) : 0.,
            hasNextRow ? getAChannel(${m.join()}) : 0.,
            hasNextRow && hasNextCol ? getAChannel(${v.join()}) : 0.)`,I=a?"":`
      float getBestIndicesAChannel(${f.join()}) {
        return getChannel(getBestIndicesA(${p.join()}),
                                          vec2(${p.slice(-2).join()}));
      }`;this.userCode=`
      float getAChannel(${f.join()}) {
        return getChannel(getA(${p.join()}),
                               vec2(${p.slice(-2).join()}));
      }
      ${I}
      void main() {
        ${u} coords = getOutputCoords();
        bool hasNextCol = ${l[i-1]} < ${o[i-1]-1};
        bool hasNextRow = ${l[i-2]} < ${o[i-2]-1};
        ${c}
        ivec4 srcIdx = ivec4(sourceLocR${h}, sourceLocG${h},
          sourceLocB${h}, sourceLocA${h}) * ${n};
        ivec4 inIdx = srcIdx;
        vec4 bestIndex = vec4(inIdx);
        vec4 bestValue = ${y};

        for (int i = 0; i < ${n}; i++) {
          inIdx = srcIdx;
          ${b}
          vec4 candidate = ${y};
          bvec4 nan = isnan(candidate);
          bvec4 replace = bvec4(
            vec4(${R}(candidate, bestValue)) * (vec4(1.0) - vec4(nan)));

          bestValue = vec4(replace.x  ? candidate.x : bestValue.x,
                           replace.y  ? candidate.y : bestValue.y,
                           replace.z  ? candidate.z : bestValue.z,
                           replace.w  ? candidate.w : bestValue.w);
          bestIndex = mix(bestIndex, vec4(inIdx), vec4(replace));
          srcIdx++;
        }
        setOutput(bestIndex);
      }
    `}};C();function Xa(e,n,t,a=null){let r=n.shape[0],s=n.shape[1];a!=null&&(r=a.shape[0],s=a.shape[1]);const o=zt(s),i={windowSize:o,inSize:s,batchSize:r,outSize:Math.ceil(s/o)},u=new xd(i,t,a==null),l=[n];a!=null&&l.push(a);const c=e.runWebGLProgram(u,l,"int32");if(c.shape[1]===1)return c;const d=Xa(e,n,t,c);return e.disposeIntermediateTensorInfo(c),d}function Ka(e,n,t,a=null){const r=a!=null?a.shape:n.shape,s=r[r.length-1],o=zt(s),i=new md(r,o,t,a==null),u=a==null?[n]:[n,a],l=e.runWebGLProgram(i,u,"int32");if(l.shape.length===n.shape.length){const c=Ka(e,n,t,l);return e.disposeIntermediateTensorInfo(l),c}return l}function ja(e,n,t,a){const r=[t];if(oe("arg"+a.charAt(0).toUpperCase()+a.slice(1),r,n.shape.length),!$().getBool("WEBGL_PACK_REDUCE")||n.shape.length<=2){const s=[],o=e.texData.get(n.dataId),i=o!==null&&o.isPacked;let u=n;i&&(u=e.unpackTensor(n),s.push(u));const[l,c]=pe(u.shape,r),d=E(c),p=S({inputs:{x:u},backend:e,attrs:{shape:[-1,d]}});s.push(p);const h=Xa(e,p,a);s.push(h);const f=S({inputs:{x:h},backend:e,attrs:{shape:l}});return s.forEach(g=>e.disposeIntermediateTensorInfo(g)),f}return Ka(e,n,a)}C();function gd(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{axis:s}=a;let o=j(s,r.shape);const i=ae(o,r.shape.length);let u=r;const l=[];i!=null&&(u=M({inputs:{x:r},backend:t,attrs:{perm:i}}),l.push(u),o=re(o.length,u.shape.length)),oe("argMax",[o[0]],u.shape.length);const c=ja(t,u,o[0],"max");return l.forEach(d=>t.disposeIntermediateTensorInfo(d)),c}var Cd={kernelName:ru,backendName:"webgl",kernelFunc:gd};C();function vd(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{axis:s}=a;let o=j(s,r.shape);const i=ae(o,r.shape.length);let u=r;const l=[];i!=null&&(u=M({inputs:{x:r},backend:t,attrs:{perm:i}}),l.push(u),o=re(o.length,u.shape.length)),oe("argMin",[o[0]],u.shape.length);const c=ja(t,u,o[0],"min");return l.forEach(d=>t.disposeIntermediateTensorInfo(d)),c}var $d={kernelName:Ir,backendName:"webgl",kernelFunc:vd};C();var bd=ee+`
  if (abs(x) > 1.) {
    return NAN;
  }
  return asin(x);
`,Rd=F({opSnippet:bd}),yd={kernelName:Xs,backendName:"webgl",kernelFunc:Rd};C();var Sd=ee+"return log(x + sqrt(x * x + 1.0));",Td=F({opSnippet:Sd}),wd={kernelName:Xr,backendName:"webgl",kernelFunc:Td};C();var Id=ee+`
  return atan(x);
`,Nd=F({opSnippet:Id}),Ed={kernelName:Ms,backendName:"webgl",kernelFunc:Nd};C();var kd=nn+`
  return atan(a, b);
`,Od=`
  vec4 result = atan(a, b);
  bvec4 isNaNA = isnan(a);
  bvec4 isNaNB = isnan(b);
  bvec4 isNaN = bvec4(isNaNA.x || isNaNB.x, isNaNA.y || isNaNB.y, isNaNA.z || isNaNB.z, isNaNA.w || isNaNB.w);
  `+Se+`
  return result;
`,Ad=V({opSnippet:kd,packedOpSnippet:Od}),Fd={kernelName:Qs,backendName:"webgl",kernelFunc:Ad};C();var Pd=ee+`
  if ((x < -1.0) || (x > 1.0)) return NAN;
return (log(1.0 + x) - log(1.0 - x)) / 2.0;`,Dd=F({opSnippet:Pd}),_d={kernelName:Wr,backendName:"webgl",kernelFunc:Dd},je=class{constructor(e,n,t,a=!1,r=!1){if(this.variableNames=["x"],n==="avg"&&t)throw new Error("Cannot compute positions for average pool.");const s=e.filterWidth,o=e.strideHeight,i=e.strideWidth,u=e.dilationHeight,l=e.dilationWidth,c=e.effectiveFilterHeight,d=e.effectiveFilterWidth,p=e.padInfo.top,h=e.padInfo.left;this.outputShape=e.outShape;const f=n==="avg",g=`((batch  * ${e.inHeight} + xR) * ${e.inWidth} + xC) * ${e.inChannels} + d`,x=`(xR * ${e.inWidth} + xC) * ${e.inChannels} + d`;let m="0.0";if(f||(m="-1.0 / 1e-20"),t){this.userCode=`
        const ivec2 strides = ivec2(${o}, ${i});
        const ivec2 pads = ivec2(${p}, ${h});

        void main() {
          ivec4 coords = getOutputCoords();
          int batch = coords[0];
          int d = coords[3];

          ivec2 xRCCorner = coords.yz * strides - pads;
          int xRCorner = xRCCorner.x;
          int xCCorner = xRCCorner.y;

          // max/min x(?, ?, d) to get y(yR, yC, d).
          // ? = to be determined
          float minMaxValue = 0.0;
          float minMaxValueFound = 0.0;
          int minMaxPosition = 0;
          float avgValue = 0.0;

          for (int wR = 0; wR < ${c};
              wR += ${u}) {
            int xR = xRCorner + wR;

            if (xR < 0 || xR >= ${e.inHeight}) {
              continue;
            }

            for (int wC = 0; wC < ${d};
                wC += ${l}) {
              int xC = xCCorner + wC;

              if (xC < 0 || xC >= ${e.inWidth}) {
                continue;
              }

              float value = getX(batch, xR, xC, d);

              // If a min / max value has already been found, use it. If not,
              // use the current value.
              float currMinMaxValue = mix(
                  value, minMaxValue, minMaxValueFound);
              if (value >= currMinMaxValue) {
                minMaxValue = value;
                minMaxValueFound = 1.0;
                minMaxPosition = ${a?r?g:x:`wR * ${d} + wC`};
              }
            }
          }
          setOutput(float(minMaxPosition));
        }
      `;return}const v="max";let R=`${n}(${n}(${n}(minMaxValue[0], minMaxValue[1]), minMaxValue[2]), minMaxValue[3])`;n==="avg"&&(R="avgValue / max(count, 1.0)");const b=Math.floor(s/4)*4,y=s%4,I=`
      if (${f}) {
        avgValue += dot(values, ones);
      } else {
        minMaxValue = ${v}(values, minMaxValue);
      }
    `;this.userCode=`
      const ivec2 strides = ivec2(${o}, ${i});
      const ivec2 pads = ivec2(${p}, ${h});
      const float initializationValue = ${m};
      const vec4 ones = vec4(1.0, 1.0, 1.0, 1.0);

      float count = 0.0;

      float getValue(int batch, int xR, int xC, int d) {
        if (xC < 0 || xC >= ${e.inWidth}) {
          return initializationValue;
        }
        count += 1.0;
        return getX(batch, xR, xC, d);
      }

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d = coords[3];

        ivec2 xRCCorner = coords.yz * strides - pads;
        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        // max/min x(?, ?, d) to get y(yR, yC, d).
        // ? = to be determined
        vec4 minMaxValue = vec4(${m});
        float avgValue = 0.0;
        count = 0.0;

        for (int wR = 0; wR < ${c};
            wR += ${u}) {
          int xR = xRCorner + wR;

          if (xR < 0 || xR >= ${e.inHeight}) {
            continue;
          }

          for (int wC = 0; wC < ${b}; wC += 4) {
            int xC = xCCorner + wC * ${l};

            vec4 values = vec4(
              getValue(batch, xR, xC, d),
              getValue(batch, xR, xC + ${l}, d),
              getValue(batch, xR, xC + 2 * ${l}, d),
              getValue(batch, xR, xC + 3 * ${l}, d)
            );

            ${I}
          }

          int xC = xCCorner + ${b};
          if (${y===1}) {
            vec4 values = vec4(
              getValue(batch, xR, xC, d),
              initializationValue,
              initializationValue,
              initializationValue
            );

            ${I}
          } else if (${y===2}) {
            vec4 values = vec4(
              getValue(batch, xR, xC, d),
              getValue(batch, xR, xC + ${l}, d),
              initializationValue,
              initializationValue
            );

            ${I}
          } else if (${y===3}) {
            vec4 values = vec4(
              getValue(batch, xR, xC, d),
              getValue(batch, xR, xC + ${l}, d),
              getValue(batch, xR, xC + 2 * ${l}, d),
              initializationValue
            );

            ${I}
          }
        }
        setOutput(${R});
      }
    `}},rn=class{constructor(e,n,t,a=!1,r=!1){if(this.variableNames=["x"],n==="avg"&&t)throw new Error("Cannot compute positions for average pool.");const s=e.filterWidth,o=e.strideDepth,i=e.strideHeight,u=e.strideWidth,l=e.dilationDepth,c=e.dilationHeight,d=e.dilationWidth,p=e.effectiveFilterDepth,h=e.effectiveFilterHeight,f=e.effectiveFilterWidth,g=e.padInfo.front,x=e.padInfo.top,m=e.padInfo.left;this.outputShape=e.outShape;const v=n==="avg";let R="0.0";if(v||(R="-1.0 / 1e-20"),t){this.userCode=`
        const ivec3 strides =
            ivec3(${o}, ${i}, ${u});
        const ivec3 pads = ivec3(${g}, ${x}, ${m});

        void main() {
          ivec5 coords = getOutputCoords();
          int batch = coords.x;
          int ch = coords.u;

          ivec3 xCorner = ivec3(coords.y, coords.z, coords.w) * strides - pads;
          int xDCorner = xCorner.x;
          int xRCorner = xCorner.y;
          int xCCorner = xCorner.z;

          // max/min x(?, ?, ?, ch) to get y(yD, yR, yC, ch).
          // ? = to be determined
          float minMaxValue = 0.0;
          float minMaxValueFound = 0.0;
          int minMaxPosition = 0;

          for (int wD = 0; wD < ${p};
              wD += ${l}) {
            int xD = xDCorner + wD;

            if (xD < 0 || xD >= ${e.inDepth}) {
              continue;
            }

            for (int wR = 0; wR < ${h};
                wR += ${c}) {
              int xR = xRCorner + wR;

              if (xR < 0 || xR >= ${e.inHeight}) {
                continue;
              }

              for (int wC = 0; wC < ${f};
                  wC += ${d}) {
                int xC = xCCorner + wC;

                if (xC < 0 || xC >= ${e.inWidth}) {
                  continue;
                }

                float value = getX(batch, xD, xR, xC, ch);

                // If a min / max value has already been found, use it. If not,
                // use the current value.
                float currMinMaxValue = mix(
                    value, minMaxValue, minMaxValueFound);
                if (value >= currMinMaxValue) {
                  minMaxValue = value;
                  minMaxValueFound = 1.0;
                  minMaxPosition = ${a?r?`(((batch * ${e.inDepth} + xD) * ${e.inHeight} + xR) * ${e.inWidth} + xC) * ${e.inChannels} + ch`:`((xD * ${e.inHeight} + xR) * ${e.inWidth} + xC) * ${e.inChannels} + ch`:`wD * ${h} * ${f} +
                      wR * ${f} + wC`};
                }
              }
            }
          }
          setOutput(float(minMaxPosition));
        }
      `;return}const b="max";let y=`${n}(${n}(${n}(minMaxValue[0], minMaxValue[1]), minMaxValue[2]), minMaxValue[3])`;n==="avg"&&(y="avgValue / max(count, 1.0)");const I=Math.floor(s/4)*4,N=s%4,k=`
      if (${v}) {
        avgValue += dot(values, ones);
      } else {
        minMaxValue = ${b}(values, minMaxValue);
      }
    `;this.userCode=`
      const ivec3 strides =
        ivec3(${o}, ${i}, ${u});
      const ivec3 pads = ivec3(${g}, ${x}, ${m});
      const float initializationValue = ${R};
      const vec4 ones = vec4(1.0, 1.0, 1.0, 1.0);

      float count = 0.0;

      float getValue(int batch, int xD, int xR, int xC, int ch) {
        if (xC < 0 || xC >= ${e.inWidth}) {
          return initializationValue;
        }
        count += 1.0;
        return getX(batch, xD, xR, xC, ch);
      }

      void main() {
        ivec5 coords = getOutputCoords();
        int batch = coords.x;
        int ch = coords.u;

        ivec3 xCorner = ivec3(coords.y, coords.z, coords.w) * strides - pads;
        int xDCorner = xCorner.x;
        int xRCorner = xCorner.y;
        int xCCorner = xCorner.z;

        // max/min x(?, ?, ?, d) to get y(yD, yR, yC, ch).
        // ? = to be determined
        vec4 minMaxValue = vec4(${R});
        float avgValue = 0.0;
        count = 0.0;

        for (int wD = 0; wD < ${p};
            wD += ${l}) {
          int xD = xDCorner + wD;

          if (xD < 0 || xD >= ${e.inDepth}) {
            continue;
          }

          for (int wR = 0; wR < ${h};
            wR += ${c}) {
            int xR = xRCorner + wR;

            if (xR < 0 || xR >= ${e.inHeight}) {
              continue;
            }

            for (int wC = 0; wC < ${I}; wC += 4) {
              int xC = xCCorner + wC * ${d};

              vec4 values = vec4(
                getValue(batch, xD, xR, xC, ch),
                getValue(batch, xD, xR, xC + ${d}, ch),
                getValue(batch, xD, xR, xC + 2 * ${d}, ch),
                getValue(batch, xD, xR, xC + 3 * ${d}, ch)
              );

              ${k}
            }

            int xC = xCCorner + ${I};
            if (${N===1}) {
              vec4 values = vec4(
                getValue(batch, xD, xR, xC, ch),
                initializationValue,
                initializationValue,
                initializationValue
              );

              ${k}
            } else if (${N===2}) {
              vec4 values = vec4(
                getValue(batch, xD, xR, xC, ch),
                getValue(batch, xD, xR, xC + ${d}, ch),
                initializationValue,
                initializationValue
              );

              ${k}
            } else if (${N===3}) {
              vec4 values = vec4(
                getValue(batch, xD, xR, xC, ch),
                getValue(batch, xD, xR, xC + ${d}, ch),
                getValue(batch, xD, xR, xC + 2 * ${d}, ch),
                initializationValue
              );

              ${k}
            }
          }
        }
        setOutput(${y});
      }
    `}};C();function Ld(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n;Fe(r,"avgPool");const{filterSize:s,strides:o,pad:i,dimRoundingMode:u}=a,l=1;_(Qe(o,l),()=>`Error in avgPool: Either strides or dilations must be 1. Got strides ${o} and dilations '${l}'`);const c=Ye(r.shape,s,o,l,i,u);if(c.filterWidth===1&&c.filterHeight===1&&H(c.inShape,c.outShape))return K({inputs:{x:r},backend:t});const d=new je(c,"avg",!1);return t.runWebGLProgram(d,[r],"float32")}var Bd={kernelName:ss,backendName:"webgl",kernelFunc:Ld};C();function Vd(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{filterSize:s,strides:o,pad:i,dimRoundingMode:u,dataFormat:l}=a,c=$t(r.shape,s,o,[1,1,1],i,u,l),d=new rn(c,"avg",!1);return t.runWebGLProgram(d,[r],"float32")}var Ud={kernelName:$i,backendName:"webgl",kernelFunc:Vd},Wd=class{constructor(e){this.variableNames=["dy"],this.outputShape=e.inShape;const n=e.filterHeight,t=e.filterWidth,a=e.strideHeight,r=e.strideWidth,s=e.dilationHeight,o=e.dilationWidth,i=e.effectiveFilterHeight,u=e.effectiveFilterWidth,l=i-1-e.padInfo.top,c=u-1-e.padInfo.left,d=1/(n*t);this.userCode=`
      const ivec2 pads = ivec2(${l}, ${c});
      const float avgMultiplier = float(${d});

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];

        ivec2 dyRCCorner = coords.yz - pads;
        int dyRCorner = dyRCCorner.x;
        int dyCCorner = dyRCCorner.y;

        // Convolve dy(?, ?, d) with pos mask(:, :, d) to get dx(xR, xC, d).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        for (int wR = 0; wR < ${i};
            wR += ${s}) {
          float dyR = float(dyRCorner + wR) / ${a}.0;

          if (dyR < 0.0 || dyR >= ${e.outHeight}.0 || fract(dyR) > 0.0) {
            continue;
          }
          int idyR = int(dyR);

          for (int wC = 0; wC < ${u};
            wC+= ${o}) {
            float dyC = float(dyCCorner + wC) / ${r}.0;

            if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                fract(dyC) > 0.0) {
              continue;
            }
            int idyC = int(dyC);

            float dyValue = getDy(b, idyR, idyC, d);

            dotProd += dyValue * avgMultiplier;
          }
        }
        setOutput(dotProd);
      }
    `}},Md=class{constructor(e){this.variableNames=["dy"],this.outputShape=e.inShape;const n=e.filterDepth,t=e.filterHeight,a=e.filterWidth,r=e.strideDepth,s=e.strideHeight,o=e.strideWidth,i=e.dilationDepth,u=e.dilationHeight,l=e.dilationWidth,c=e.effectiveFilterDepth,d=e.effectiveFilterHeight,p=e.effectiveFilterWidth,h=c-1-e.padInfo.front,f=d-1-e.padInfo.top,g=p-1-e.padInfo.left,x=1/(n*t*a);this.userCode=`
      const ivec3 pads = ivec3(${h}, ${f}, ${g});
      const float avgMultiplier = float(${x});

      void main() {
        ivec5 coords = getOutputCoords();
        int batch = coords.x;
        int ch = coords.u;

        ivec3 dyCorner = ivec3(coords.y, coords.z, coords.w) - pads;
        int dyDCorner = dyCorner.x;
        int dyRCorner = dyCorner.y;
        int dyCCorner = dyCorner.z;

        // Convolve dy(?, ?, ?, d) with pos mask(:, :, :, ch) to get
        // dx(xD, xR, xC, ch).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;

        for (int wD = 0; wD < ${c};
            wD += ${i}) {
          float dyD = float(dyDCorner + wD) / ${r}.0;

          if (dyD < 0.0 || dyD >= ${e.outDepth}.0 || fract(dyD) > 0.0) {
            continue;
          }
          int idyD = int(dyD);

          for (int wR = 0; wR < ${d};
              wR += ${u}) {
            float dyR = float(dyRCorner + wR) / ${s}.0;

            if (dyR < 0.0 || dyR >= ${e.outHeight}.0 ||
                fract(dyR) > 0.0) {
              continue;
            }
            int idyR = int(dyR);

            for (int wC = 0; wC < ${p};
                wC += ${l}) {
              float dyC = float(dyCCorner + wC) / ${o}.0;

              if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                  fract(dyC) > 0.0) {
                continue;
              }
              int idyC = int(dyC);

              float dyValue = getDy(batch, idyD, idyR, idyC, ch);

              dotProd += dyValue * avgMultiplier;
            }
          }
        }
        setOutput(dotProd);
      }
    `}};C();function Gd(e){const{inputs:n,backend:t,attrs:a}=e,{dy:r,input:s}=n,o=s,{filterSize:i,strides:u,pad:l,dimRoundingMode:c}=a,d=$t(o.shape,i,u,[1,1,1],l,c),p=new Md(d);return t.runWebGLProgram(p,[r],o.dtype)}var zd={kernelName:es,backendName:"webgl",kernelFunc:Gd};C();function Hd(e){const{inputs:n,backend:t,attrs:a}=e,{dy:r,input:s}=n,o=s;Fe([r,s],"avgPoolGrad");const{filterSize:i,strides:u,pad:l}=a,c=Ye(o.shape,i,u,1,l),d=new Wd(c);return t.runWebGLProgram(d,[r],o.dtype)}var Xd={kernelName:so,backendName:"webgl",kernelFunc:Hd};C();function Kd(e){const{inputs:n,backend:t,attrs:a}=e,{a:r,b:s}=n,{transposeA:o,transposeB:i}=a;return xt({a:r,b:s,transposeA:o,transposeB:i,backend:t})}var jd={kernelName:to,backendName:"webgl",kernelFunc:Kd};C();var qd=class{constructor(e,n,t,a,r,s){this.outputShape=[],this.variableNames=["x","mean","variance"],Y(e,n),Y(e,t);let o="0.0";a!=null&&(Y(e,a),this.variableNames.push("offset"),o="getOffsetAtOutCoords()");let i="1.0";r!=null&&(Y(e,r),this.variableNames.push("scale"),i="getScaleAtOutCoords()"),this.outputShape=e,this.userCode=`
      void main() {
        float x = getXAtOutCoords();
        float mean = getMeanAtOutCoords();
        float variance = getVarianceAtOutCoords();
        float offset = ${o};
        float scale = ${i};
        float inv = scale * inversesqrt(variance + float(${s}));
        setOutput(dot(vec3(x, -mean, offset), vec3(inv, inv, 1)));
      }
    `}};C();var Yd=class{constructor(e,n,t,a,r,s){this.packedInputs=!0,this.packedOutput=!0,this.variableNames=["x","mean","variance"],Y(e,n),Y(e,t);let o="vec4(0.0)";a!=null&&(Y(e,a),this.variableNames.push("offset"),o="getOffsetAtOutCoords()");let i="vec4(1.0)";r!=null&&(Y(e,r),this.variableNames.push("scale"),i="getScaleAtOutCoords()"),this.outputShape=e,this.userCode=`
      void main() {
        vec4 offset = ${o};
        vec4 scale = ${i};

        vec4 x = getXAtOutCoords();
        vec4 mean = getMeanAtOutCoords();
        vec4 variance = getVarianceAtOutCoords();

        vec4 inv = scale * inversesqrt(variance + vec4(${s}));

        setOutput((x - mean) * inv + offset);
      }
    `}};C();var Qd=({inputs:e,backend:n,attrs:t})=>{const{x:a,mean:r,variance:s,offset:o,scale:i}=e;_(r.shape.length===s.shape.length,()=>"Batch normalization gradient requires mean and variance to have equal ranks."),_(o==null||r.shape.length===o.shape.length,()=>"Batch normalization gradient requires mean and offset to have equal ranks."),_(i==null||r.shape.length===i.shape.length,()=>"Batch normalization gradient requires mean and scale to have equal ranks.");let{varianceEpsilon:u}=t;u==null&&(u=.001);const l=[a,r,s];let c=null;o!=null&&(c=o.shape,l.push(o));let d=null;i!=null&&(d=i.shape,l.push(i));const p=$().getBool("WEBGL_PACK_NORMALIZATION")?new Yd(a.shape,r.shape,s.shape,c,d,u):new qd(a.shape,r.shape,s.shape,c,d,u);return n.runWebGLProgram(p,l,l[0].dtype)},Zd={kernelName:Mr,backendName:"webgl",kernelFunc:Qd},Jd=class{constructor(e){this.variableNames=["source"],this.outputShape=e,this.rank=e.length;const n=P(this.rank);this.customUniforms=[{name:"start",arrayIndex:this.rank,type:"int"}];const t=ep(this.rank);let a;a=`
        ${n} sourceLoc;
        ${n} coords = getOutputCoords();
        ${e.map((r,s)=>`sourceLoc.${_t[s]} = start[${s}] + coords.${_t[s]};`).join(`
`)}
      `,this.userCode=`
      void main() {
        ${a}
        setOutput(getSource(${t}));
      }
    `}},_t=["x","y","z","w","u","v"];function ep(e){if(e===1)return"sourceLoc";if(e<=6)return _t.slice(0,e).map(n=>"sourceLoc."+n).join(",");throw Error(`Slicing for rank ${e} is not yet supported`)}var tp=class{constructor(e){this.variableNames=["source"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=e,this.rank=e.length,this.customUniforms=[{name:"start",arrayIndex:this.rank,type:"int"}];const n=P(this.rank),t=W("coords",this.rank),a=W("sourceLoc",this.rank),r=this.rank===1?"sourceLoc":`vec2(${a.slice(-2).join()})`,s=`getChannel(getSource(${a.join()}), ${r})`,o=`
      result.x = ${s};
      if (++${t[this.rank-1]} < ${e[this.rank-1]}) {
        ++${a[this.rank-1]};
        result.y = ${s};
        --${a[this.rank-1]};
      }
    `,i=this.rank===1?"":`
      --${t[this.rank-1]};
      if (++${t[this.rank-2]} < ${e[this.rank-2]}) {
        ++${a[this.rank-2]};
        result.z = ${s};
        if (++${t[this.rank-1]} < ${e[this.rank-1]}) {
          ++${a[this.rank-1]};
          result.w = ${s};
        }
      }
    `,u=this.rank<=4?`sourceLoc = coords +
            ${n}(${e.map((l,c)=>`start[${c}]`).join()});`:e.map((l,c)=>`${a[c]} = ${t[c]} + start[${c}];`).join(`
`);this.userCode=`
      void main() {
        ${n} coords = getOutputCoords();
        ${n} sourceLoc;
        ${u}
        vec4 result = vec4(0.);
        ${o}
        ${i}
        setOutput(result);
      }
    `}};C();function np(e,n,t,a){const r=a.texData.get(e.dataId),s=a.makeTensorInfo(t,e.dtype),o=a.texData.get(s.dataId);Object.assign(o,r),o.refCount=1,o.shape=t,o.dtype=e.dtype;let i=qi(n,Oe(e.shape));r.slice&&(i+=r.slice.flatOffset),o.slice={flatOffset:i,origDataId:r.slice&&r.slice.origDataId||e.dataId};const u=a.dataRefCount.get(o.slice.origDataId)||1;return a.dataRefCount.set(o.slice.origDataId,u+1),s}function Ue(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{begin:s,size:o}=a,[i,u]=Ls(r,s,o);if(bo(r,i,u),E(u)===0)return t.makeTensorInfo(u,r.dtype,[]);if(t.shouldExecuteOnCPU([r])||r.dtype==="string"){const d=t.texData.get(r.dataId),p=Kl(d.values,i,u,r.shape,r.dtype);return t.makeTensorInfo(u,r.dtype,p)}const{isPacked:l}=t.texData.get(r.dataId),c=Hi(r.shape,i,u);if(l||!c){const d=$().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new tp(u):new Jd(u),p=[i];return t.runWebGLProgram(d,[r],r.dtype,p)}return t.uploadToGPU(r.dataId),np(r,i,u,t)}var ap={kernelName:Li,backendName:"webgl",kernelFunc:Ue};C();var rp=e=>{const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{blockShape:s,crops:o}=a;_(r.shape.length<=4,()=>"batchToSpaceND for rank > 4 with a WebGL backend not implemented yet");const i=s.reduce((v,R)=>v*R),u=Vn(r.shape,s,i),l=Ln(u.length,s.length),c=Mn(r.shape,s,i),d=li(o,s.length),p=wi(c,o,s.length),h=[],f=S({inputs:{x:r},backend:t,attrs:{shape:u}}),g=M({inputs:{x:f},backend:t,attrs:{perm:l}}),x=S({inputs:{x:g},backend:t,attrs:{shape:c}}),m=Ue({inputs:{x},backend:t,attrs:{begin:d,size:p}});return h.push(f),h.push(g),h.push(x),h.forEach(v=>t.disposeIntermediateTensorInfo(v)),m},sp={kernelName:lo,backendName:"webgl",kernelFunc:rp};C();function op(e){const{inputs:n,backend:t,attrs:a}=e,{x:r,weights:s}=n,{size:o}=a,i=t.readSync(r.dataId),u=t.readSync(s.dataId),l=Pa(i,u,s.dtype,s.shape,o);return t.makeTensorInfo([o],s.dtype,l)}var ip={kernelName:ws,backendName:"webgl",kernelFunc:op};C();var up=`
  int r = int(a.r) & int(b.r);
  int g = int(a.g) & int(b.g);
  int rb = int(a.b) & int(b.b);
  int ra = int(a.a) & int(b.a);
  return vec4(r, g, rb, ra);
`,lp=`
  return float(int(a.r) & int(b.r));
`;function cp(e){const{inputs:n,backend:t}=e,{a,b:r}=n,s=$().getBool("WEBGL_PACK_BINARY_OPERATIONS"),o=$().getNumber("WEBGL_VERSION");if(t.shouldExecuteOnCPU([a,r])||o===1){const u=t.texData.get(a.dataId).values,l=t.texData.get(r.dataId).values,[c,d]=gl(a.shape,r.shape,u,l,a.dtype),p=t.makeTensorInfo(d,a.dtype),h=t.texData.get(p.dataId);return h.values=c,p}let i;return s?i=new Be(up,a.shape,r.shape,!1):i=new $e(lp,a.shape,r.shape),t.runWebGLProgram(i,[a,r],a.dtype)}var dp={kernelName:$r,backendName:"webgl",kernelFunc:cp};C();function pp(e){const{inputs:n,backend:t}=e,{s0:a,s1:r}=n,s=t.readSync(a.dataId),o=t.readSync(r.dataId),i=Y(Array.from(s),Array.from(o));return t.makeTensorInfo([i.length],"int32",Int32Array.from(i))}var hp={kernelName:ko,backendName:"webgl",kernelFunc:pp};C();var fp="return float(a != b);",qa=V({opSnippet:fp,cpuKernelImpl:Bl,dtype:"bool"}),xp={kernelName:yr,backendName:"webgl",kernelFunc:qa};C();function tt(e){const{inputs:n,backend:t}=e,{input:a}=n,r=t.texData.get(a.dataId);return K({inputs:{x:r.complexTensorInfos.real},backend:t})}var mp={kernelName:Gr,backendName:"webgl",kernelFunc:tt},gp="return float(int(x));";function Cp(e,n){const t=new se(e.shape,gp),a=n.runWebGLProgram(t,[e],"int32");return{dataId:a.dataId,shape:a.shape,dtype:a.dtype}}C();function Lt(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{dtype:s}=a;if(s==="complex64"){if(r.dtype==="complex64")return K({inputs:{x:r},backend:t});const o=ni(r.shape),i=Lt({inputs:{x:r},backend:t,attrs:{dtype:"float32"}}),u=fe({inputs:{real:i,imag:o},backend:t});return o.dispose(),t.disposeIntermediateTensorInfo(i),u}if(r.dtype==="complex64"){const o=tt({inputs:{input:r},backend:t}),i=Lt({inputs:{x:o},backend:t,attrs:{dtype:s}});return t.disposeIntermediateTensorInfo(o),i}if(!Oi(r.dtype,s)){const o=K({inputs:{x:r},backend:t});return{dataId:o.dataId,shape:o.shape,dtype:s}}if(t.shouldExecuteOnCPU([r])){const o=t.texData.get(r.dataId).values,[i,u,l]=Cl(o,r.shape,r.dtype,s);return t.makeTensorInfo(i,u,l)}if(s==="int32")return Cp(r,t);if(s==="bool"){const o=t.makeTensorInfo([],"bool",Bn("bool",1)),i=qa({inputs:{a:r,b:o},backend:t});return t.disposeIntermediateTensorInfo(o),i}throw new Error(`Error in Cast: failed to cast ${r.dtype} to ${s}`)}var vp={kernelName:ki,backendName:"webgl",kernelFunc:Lt};C();var Sn="return ceil(x);",$p=F({opSnippet:Sn,packedOpSnippet:Sn,cpuKernelImpl:vl}),bp={kernelName:oi,backendName:"webgl",kernelFunc:$p},Rp=class{constructor(e){this.variableNames=["A"],this.customUniforms=[{name:"minVal",type:"float"},{name:"maxVal",type:"float"}],this.outputShape=e,this.userCode=`

      void main() {
        float value = getAAtOutCoords();
        if (isnan(value)) {
          setOutput(value);
          return;
        }

        setOutput(clamp(value, minVal, maxVal));
      }
    `}},yp=class{constructor(e){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"minVal",type:"float"},{name:"maxVal",type:"float"}],this.outputShape=e,this.userCode=`
      void main() {
        vec4 value = getAAtOutCoords();

        if (any(isnan(value))) {
          setOutput(value);
          return;
        }

        setOutput(clamp(value, vec4(minVal), vec4(maxVal)));
      }
    `}};C();function Sp(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{clipValueMin:s,clipValueMax:o}=a;let i;$().getBool("WEBGL_PACK_CLIP")?i=new yp(r.shape):i=new Rp(r.shape);const u=[[s],[o]];return t.runWebGLProgram(i,[r],r.dtype,u)}var Tp={kernelName:Ri,backendName:"webgl",kernelFunc:Sp},wp=class{constructor(e){this.variableNames=["real","imag"],this.outputShape=e,this.userCode=`
      void main() {
        float re = abs(getRealAtOutCoords());
        float im = abs(getImagAtOutCoords());
        float mx = max(re, im);

        // sadly the length function in glsl is not underflow-safe
        // (at least not on Intel GPUs). So the safe solution is
        // to ensure underflow-safety in all cases.
        setOutput(
          mx == 0.0 ? 0.0 : mx * length(vec2(1, min(re, im)/mx))
        );
      }
    `}};C();function Tn(e,n){return{dataId:n.dataId,dtype:n.dtype,shape:e.shape}}function Ip(e){const{inputs:n,backend:t}=e,{x:a}=n,r=t.texData.get(a.dataId),s=new wp(a.shape),o=[Tn(a,r.complexTensorInfos.real),Tn(a,r.complexTensorInfos.imag)];return t.runWebGLProgram(s,o,o[0].dtype)}var Np={kernelName:fo,backendName:"webgl",kernelFunc:Ip};C();var Ep=class{constructor(e){this.outputShape=[],this.outputShape=Ee(e,1),this.variableNames=e.map((s,o)=>`T${o}`);const n=new Array(e.length-1);n[0]=e[0][1];for(let s=1;s<n.length;s++)n[s]=n[s-1]+e[s][1];const t=[`if (yC < ${n[0]}) setOutput(getT0(yR, yC));`];for(let s=1;s<n.length;s++){const o=n[s-1];t.push(`else if (yC < ${n[s]}) setOutput(getT${s}(yR, yC-${o}));`)}const a=n.length,r=n[n.length-1];t.push(`else setOutput(getT${a}(yR, yC-${r}));`),this.userCode=`
      void main() {
        ivec2 coords = getOutputCoords();
        int yR = coords.x;
        int yC = coords.y;

        ${t.join(`
        `)}
      }
    `}};C();var kp=class{constructor(e,n){this.packedInputs=!0,this.packedOutput=!0,this.outputShape=[],this.outputShape=Ee(e,n);const t=this.outputShape,a=t.length,r=P(a),s=W("coords",a),o=["x","y","z","w","u","v"].slice(0,a);this.variableNames=e.map((f,g)=>`T${g}`);const i=new Array(e.length-1);i[0]=e[0][n];for(let f=1;f<i.length;f++)i[f]=i[f-1]+e[f][n];const u=o[n],l=o.slice(-2),c=o.join();let d=`if (${u} < ${i[0]}) {
        return getChannel(
            getT0(${c}), vec2(${l.join()}));
        }`;for(let f=1;f<i.length;f++){const g=i[f-1];d+=`
        if (${u} < ${i[f]}  && ${u} >= ${i[f-1]}) {
          return getChannel(
            getT${f}(${ut(o,u,g)}),
            vec2(${ut(l,u,g)}));
        }`}const p=i.length,h=i[i.length-1];d+=`
        return getChannel(
          getT${p}(${ut(o,u,h)}),
          vec2(${ut(l,u,h)}));`,this.userCode=`
      float getValue(${o.map(f=>"int "+f)}) {
        ${d}
      }

      void main() {
        ${r} coords = getOutputCoords();
        vec4 result = vec4(getValue(${s}), 0., 0., 0.);

        ${s[a-1]} = ${s[a-1]} + 1;
        if (${s[a-1]} < ${t[a-1]}) {
          result.g = getValue(${s});
        }

        ${s[a-2]} = ${s[a-2]} + 1;
        if (${s[a-2]} < ${t[a-2]}) {
          result.a = getValue(${s});
        }

        ${s[a-1]} = ${s[a-1]} - 1;
        if (${s[a-2]} < ${t[a-2]} &&
            ${s[a-1]} < ${t[a-1]}) {
          result.b = getValue(${s});
        }
        setOutput(result);
      }
    `}};function ut(e,n,t){const a=e.indexOf(n);return e.map((r,s)=>s===a?`${r} - ${t}`:r).join()}C();function St(e){const{inputs:n,backend:t}=e,{input:a}=n,r=t.texData.get(a.dataId);return K({inputs:{x:r.complexTensorInfos.imag},backend:t})}var Op={kernelName:io,backendName:"webgl",kernelFunc:St};C();function ze(e,n,t){const a=e[0].dtype;if(a==="complex64"){const h=e.map(v=>tt({inputs:{input:v},backend:t})),f=e.map(v=>St({inputs:{input:v},backend:t})),g=ze(h,n,t),x=ze(f,n,t),m=fe({inputs:{real:g,imag:x},backend:t});return h.forEach(v=>t.disposeIntermediateTensorInfo(v)),f.forEach(v=>t.disposeIntermediateTensorInfo(v)),t.disposeIntermediateTensorInfo(g),t.disposeIntermediateTensorInfo(x),m}let r=t.shouldExecuteOnCPU(e);if(a==="string"&&(r=!0),r){const h=e.map(b=>{const y=[-1,E(b.shape.slice(n))];return S({inputs:{x:b},backend:t,attrs:{shape:y}})}),f=h.map(b=>({vals:t.readSync(b.dataId),shape:b.shape})),g=Ee(h.map(b=>b.shape),1),x=h[0].shape[0]===1,m=$l(f,g,a,x),v=Ee(e.map(b=>b.shape),n),R=t.makeTensorInfo(v,a,m);return h.forEach(b=>t.disposeIntermediateTensorInfo(b)),R}const s=e.filter(h=>E(h.shape)>0),o=$().getBool("WEBGL_PACK_ARRAY_OPERATIONS")&&s[0].shape.length>1;if(s.length===1){const h=o?new se(e[0].shape,le):new ce(e[0].shape,le);return t.runWebGLProgram(h,e,a)}const i=$().getNumber("WEBGL_MAX_TEXTURES_IN_SHADER");if(s.length>i){const h=[];for(let g=0;g<s.length;g+=i){const x=s.slice(g,g+i);h.push(ze(x,n,t))}const f=ze(h,n,t);for(const g of h)t.disposeIntermediateTensorInfo(g);return f}if(o){const h=new kp(s.map(f=>f.shape),n);return t.runWebGLProgram(h,s,a)}const{tensors2D:u,outShape:l}=Ap(s,n,t),c=new Ep(u.map(h=>h.shape)),d=t.runWebGLProgram(c,u,a);u.forEach(h=>t.disposeIntermediateTensorInfo(h));const p=S({inputs:{x:d},attrs:{shape:l},backend:t});return t.disposeIntermediateTensorInfo(d),p}function Ap(e,n,t){const a=Ee(e.map(r=>r.shape),n);return{tensors2D:e.map(r=>S({inputs:{x:r},attrs:{shape:[-1,E(r.shape.slice(n))]},backend:t})),outShape:a}}C();function Ya(e){const{inputs:n,backend:t,attrs:a}=e,{axis:r}=a,s=j(r,n[0].shape)[0],o=n.map(l=>l.shape);Mo(o,s);const i=Ee(n.map(l=>l.shape),s);if(E(i)===0)return t.makeTensorInfo(i,n[0].dtype,[]);const u=n.filter(l=>E(l.shape)>0);return u.length===1?K({inputs:{x:u[0]},backend:t}):ze(u,s,t)}var Fp={kernelName:di,backendName:"webgl",kernelFunc:Ya},Qa=class{constructor(e,n=!1,t=null,a=!1,r=!1){this.variableNames=["x","W"],this.outputShape=e.outShape;const s=e.padInfo.top,o=e.padInfo.left,i=e.strideHeight,u=e.strideWidth,l=e.dilationHeight,c=e.dilationWidth,d=e.filterHeight,p=e.filterWidth,h=Math.floor(e.inChannels/4)*4,f=e.inChannels%4,g=e.dataFormat==="channelsLast",x=g?1:2,m=g?2:3,v=g?3:1;let R="",b="";t&&(a?R=`float activation(float a) {
          float b = getPreluActivationWeightsAtOutCoords();
          ${t}
        }`:r?R=`float activation(float a) {
          float b = getLeakyreluAlphaAtOutCoords();
          ${t}
        }`:R=`
          float activation(float x) {
            ${t}
          }
        `,b="result = activation(result);");const y=n?"result += getBiasAtOutCoords();":"";n&&this.variableNames.push("bias"),a&&this.variableNames.push("preluActivationWeights"),r&&this.variableNames.push("leakyreluAlpha"),this.userCode=`
      ${R}

      const ivec2 strides = ivec2(${i}, ${u});
      const ivec2 pads = ivec2(${s}, ${o});

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d2 = coords[${v}];

        ivec2 xRCCorner =
            ivec2(coords[${x}], coords[${m}]) * strides - pads;
        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        // Convolve x(?, ?, d1) with w(:, :, d1, d2) to get y(yR, yC, d2).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        for (int wR = 0; wR < ${d}; wR++) {
          int xR = xRCorner + wR * ${l};

          if (xR < 0 || xR >= ${e.inHeight}) {
            continue;
          }

          for (int wC = 0; wC < ${p}; wC++) {
            int xC = xCCorner + wC * ${c};

            if (xC < 0 || xC >= ${e.inWidth}) {
              continue;
            }

            for (int d1 = 0; d1 < ${h}; d1 += 4) {
              vec4 wValues = vec4(
                getW(wR, wC, d1, d2),
                getW(wR, wC, d1 + 1, d2),
                getW(wR, wC, d1 + 2, d2),
                getW(wR, wC, d1 + 3, d2)
              );

              if (${g}) {
                vec4 xValues = vec4(
                  getX(batch, xR, xC, d1),
                  getX(batch, xR, xC, d1 + 1),
                  getX(batch, xR, xC, d1 + 2),
                  getX(batch, xR, xC, d1 + 3)
                );
                dotProd += dot(xValues, wValues);
              } else {
                vec4 xValues = vec4(
                  getX(batch, d1, xR, xC),
                  getX(batch, d1 + 1, xR, xC),
                  getX(batch, d1 + 2, xR, xC),
                  getX(batch, d1 + 3, xR, xC)
                );
                dotProd += dot(xValues, wValues);
              }
            }

            if (${f===1}) {

              if (${g}) {
                dotProd +=
                    getX(batch, xR, xC, ${h}) *
                    getW(wR, wC, ${h}, d2);
              } else {
                dotProd +=
                    getX(batch, ${h}, xR, xC) *
                    getW(wR, wC, ${h}, d2);
              }

            } else if (${f===2}) {
              vec2 wValues = vec2(
                getW(wR, wC, ${h}, d2),
                getW(wR, wC, ${h} + 1, d2)
              );

              if (${g}) {
                vec2 xValues = vec2(
                  getX(batch, xR, xC, ${h}),
                  getX(batch, xR, xC, ${h} + 1)
                );
                dotProd += dot(xValues, wValues);
              } else {
                vec2 xValues = vec2(
                  getX(batch, ${h}, xR, xC),
                  getX(batch, ${h} + 1, xR, xC)
                );
                dotProd += dot(xValues, wValues);
              }

            } else if (${f===3}) {
              vec3 wValues = vec3(
                getW(wR, wC, ${h}, d2),
                getW(wR, wC, ${h} + 1, d2),
                getW(wR, wC, ${h} + 2, d2)
              );

              if (${g}) {
                vec3 xValues = vec3(
                  getX(batch, xR, xC, ${h}),
                  getX(batch, xR, xC, ${h} + 1),
                  getX(batch, xR, xC, ${h} + 2)
                );
                dotProd += dot(xValues, wValues);
              } else {
                vec3 xValues = vec3(
                  getX(batch, ${h}, xR, xC),
                  getX(batch, ${h} + 1, xR, xC),
                  getX(batch, ${h} + 2, xR, xC)
                );
                dotProd += dot(xValues, wValues);
              }

            }
          }
        }

        float result = dotProd;
        ${y}
        ${b}
        setOutput(result);
      }
    `}},Pp=class{constructor(e){this.variableNames=["x","W"],this.outputShape=e.outShape;const n=e.padInfo.front,t=e.padInfo.top,a=e.padInfo.left,r=e.strideDepth,s=e.strideHeight,o=e.strideWidth,i=e.dilationDepth,u=e.dilationHeight,l=e.dilationWidth,c=e.filterDepth,d=e.filterHeight,p=e.filterWidth,h=Math.floor(e.inChannels/4)*4,f=e.inChannels%4;this.userCode=`
      const ivec3 strides = ivec3(${r}, ${s}, ${o});
      const ivec3 pads = ivec3(${n}, ${t}, ${a});

      void main() {
        ivec5 coords = getOutputCoords();
        int batch = coords.x;
        int d2 = coords.u;

        ivec3 xFRCCorner = ivec3(coords.y, coords.z, coords.w) * strides - pads;
        int xFCorner = xFRCCorner.x;
        int xRCorner = xFRCCorner.y;
        int xCCorner = xFRCCorner.z;

        // Convolve x(?, ?, ?, d1) with w(:, :, :, d1, d2) to get
        // y(yF, yR, yC, d2). ? = to be determined. : = across all
        // values in that axis.
        float dotProd = 0.0;
        for (int wF = 0; wF < ${c}; wF++) {
          int xF = xFCorner + wF * ${i};

          if (xF < 0 || xF >= ${e.inDepth}) {
            continue;
          }

          for (int wR = 0; wR < ${d}; wR++) {
            int xR = xRCorner + wR * ${u};

            if (xR < 0 || xR >= ${e.inHeight}) {
              continue;
            }

            for (int wC = 0; wC < ${p}; wC++) {
              int xC = xCCorner + wC * ${l};

              if (xC < 0 || xC >= ${e.inWidth}) {
                continue;
              }

              for (int d1 = 0; d1 < ${h}; d1 += 4) {
                vec4 xValues = vec4(
                  getX(batch, xF, xR, xC, d1),
                  getX(batch, xF, xR, xC, d1 + 1),
                  getX(batch, xF, xR, xC, d1 + 2),
                  getX(batch, xF, xR, xC, d1 + 3)
                );
                vec4 wValues = vec4(
                  getW(wF, wR, wC, d1, d2),
                  getW(wF, wR, wC, d1 + 1, d2),
                  getW(wF, wR, wC, d1 + 2, d2),
                  getW(wF, wR, wC, d1 + 3, d2)
                );

                dotProd += dot(xValues, wValues);
              }

              if (${f===1}) {
                dotProd +=
                  getX(batch, xF, xR, xC, ${h}) *
                  getW(wF, wR, wC, ${h}, d2);
              } else if (${f===2}) {
                vec2 xValues = vec2(
                  getX(batch, xF, xR, xC, ${h}),
                  getX(batch, xF, xR, xC, ${h} + 1)
                );
                vec2 wValues = vec2(
                  getW(wF, wR, wC, ${h}, d2),
                  getW(wF, wR, wC, ${h} + 1, d2)
                );
                dotProd += dot(xValues, wValues);
              } else if (${f===3}) {
                vec3 xValues = vec3(
                  getX(batch, xF, xR, xC, ${h}),
                  getX(batch, xF, xR, xC, ${h} + 1),
                  getX(batch, xF, xR, xC, ${h} + 2)
                );
                vec3 wValues = vec3(
                  getW(wF, wR, wC, ${h}, d2),
                  getW(wF, wR, wC, ${h} + 1, d2),
                  getW(wF, wR, wC, ${h} + 2, d2)
                );
                dotProd += dot(xValues, wValues);
              }
            }
          }
        }
        setOutput(dotProd);
      }
    `}};C();var Za=class{constructor(e,n=!1,t=null,a=!1,r=!1){this.variableNames=["x","W"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"pads",type:"ivec2"},{name:"strides",type:"ivec2"},{name:"dilations",type:"ivec2"},{name:"inDims",type:"ivec2"}],this.outputShape=e.outShape,this.enableShapeUniforms=U(this.outputShape.length);const s=e.padInfo.left,o=e.strideWidth,i=e.dilationWidth,u=e.filterHeight,l=e.filterWidth,c=l;let d=`
       int xR; int xC; int xCOffset;
       vec4 wTexel; vec4 previous; vec4 final;`;for(let g=0;g<l;g++)d+=`
           vec4 xTexelC${g*2};
           int xTexelC${g*2}Ready;
           vec4 xTexelC${g*2+1};
           int xTexelC${g*2+1}Ready;
           vec4 xC${g};`;d+=`
     for (int r = 0; r < ${u}; r++) {
      for (int d1 = 0; d1 < ${e.inChannels}; d1 += 2) {
       `;for(let g=0;g<l;g++)d+=`
           xTexelC${g*2} = vec4(0.0);
           xTexelC${g*2}Ready = 0;
           xTexelC${g*2+1} = vec4(0.0);
           xTexelC${g*2+1}Ready = 0;
           xC${g} = vec4(0.0);`;d+=`
         xR = xRCorner + r * dilations[0];
         if (xR >=0 && xR < inDims[0]) {
       `;for(let g=0;g<(c+1)/2;g++){const x=g*2;if(d+=`
           xC = xCCorner + ${x*i};
           `,o===1){if(x<l&&(s%2===1?(d+=`
                 xCOffset = xC + 1;
                 if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${x}Ready == 0) {
                   xTexelC${x} = getX(batch, xR, xCOffset, d1);

                   // Need to manually clear unused channels in case
                   // we're reading from recycled texture.
                   if (xCOffset + 1 >= inDims[1]) {
                     xTexelC${x}.zw = vec2(0.0);
                   }
                   xTexelC${x}Ready = 1;
                 }
               `,i===1&&x>0?d+=`
                 xC${x} = vec4(xTexelC${x-2}.zw, xTexelC${x}.xy);
                 `:d+=`
                   xCOffset = xC + 1 - 2;

                   if (xCOffset >= 0 && xCOffset < inDims[1]) {
                     previous = getX(batch, xR, xCOffset, d1);

                     // Need to manually clear unused channels in case
                     // we're reading from recycled texture.
                     if (xCOffset + 1 >= inDims[1]) {
                       previous.zw = vec2(0.0);
                     }

                     xC${x} = vec4(previous.zw, xTexelC${x}.xy);
                   } else {
                     xC${x} = vec4(0.0, 0.0, xTexelC${x}.xy);
                   }
                   `):d+=`
                 if (xC >= 0 && xC < inDims[1] && xTexelC${x}Ready == 0) {
                   xTexelC${x} = getX(batch, xR, xC, d1);
                   if (xC + 1 >= inDims[1]) {
                     xTexelC${x}.zw = vec2(0.0);
                   }
                   xTexelC${x}Ready = 1;
                 }

                 xC${x} = xTexelC${x};
                 `,x+1<l)){const m=s%2===0?Gt(i):i;i%2===0&&s%2===1||i%2!==0&&s%2!==1?(d+=`
                   xCOffset = xC + imod(pads[1], 2) + ${m};

                   if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${x+1}Ready == 0) {
                     xTexelC${x+1} = getX(batch, xR, xCOffset, d1);

                     // Need to manually clear unused channels in case
                     // we're reading from recycled texture.
                     if (xCOffset + 1 >= inDims[1]) {
                       xTexelC${x+1}.zw = vec2(0.0);
                     }
                     xTexelC${x+1}Ready = 1;
                   }
                   `,i>1?d+=`
                     xCOffset -= 2;
                     if (xCOffset >= 0 && xCOffset < inDims[1]) {
                      previous = getX(batch, xR, xCOffset, d1);
                      xC${x+1} = vec4(previous.zw, xTexelC${x+1}.xy);
                     } else {
                      xC${x+1} = vec4(0.0, 0.0, xTexelC${x+1}.xy);
                     }
                     `:d+=`
                     xC${x+1} = vec4(xTexelC${x}.zw, xTexelC${x+1}.xy);
                     `):m===1?d+=`
                     xC${x+1} = xTexelC${x};
                     `:d+=`
                     xCOffset = xC + ${m};

                     if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${x+1}Ready == 0) {
                       xTexelC${x+1} = getX(batch, xR, xCOffset, d1);
                       if (xCOffset + 1 >= inDims[1]) {
                         xTexelC${x+1}.zw = vec2(0.0);
                       }
                       xTexelC${x+1}Ready = 1;
                     }

                     xC${x+1} = xTexelC${x+1};
                     `}}else x<l&&(s%2===1?(d+=`
                 xCOffset = xC + 1 - strides[1];
                 if(xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${x}Ready == 0) {
                   xTexelC${x} = getX(batch, xR, xCOffset, d1);
                   // Need to manually clear unused channels in case
                   // we're reading from recycled texture.
                   if (xCOffset + 1 >= inDims[1]) {
                     xTexelC${x}.zw = vec2(0.0);
                   }
                   xTexelC${x}Ready = 1;
                 }

                 if(xC + 1 >= 0 && xC + 1 < inDims[1] && xTexelC${x+1}Ready == 0) {
                   xTexelC${x+1} = getX(batch, xR, xC + 1, d1);
                   // Need to manually clear unused channels in case
                   // we're reading from recycled texture.
                   if (xC + 2 >= inDims[1]) {
                     xTexelC${x+1}.zw = vec2(0.0);
                   }
                   xTexelC${x+1}Ready = 1;
                 }

                 xC${x} = vec4(xTexelC${x}.zw, xTexelC${x+1}.zw);
               `,x+1<l&&(d+=`
                   final = vec4(0.0);
                   xCOffset = xC + 1 + strides[1];
                   if(xCOffset >= 0 && xCOffset < inDims[1]) {
                     final = getX(batch, xR, xCOffset, d1);
                   }
                   xC${x+1} = vec4(xTexelC${x+1}.xy, final.xy);
                 `)):(d+=`
                 if(xC >= 0 && xC < inDims[1] && xTexelC${x}Ready == 0) {
                   xTexelC${x} = getX(batch, xR, xC, d1);
                   if (xC + 1 >= inDims[1]) {
                     xTexelC${x}.zw = vec2(0.0);
                   }
                   xTexelC${x}Ready = 1;
                 }

                 xCOffset = xC + strides[1];
                 if(xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${x+1}Ready == 0) {
                   xTexelC${x+1} = getX(batch, xR, xCOffset, d1);
                   if (xCOffset + 1 >= inDims[1]) {
                     xTexelC${x+1}.zw = vec2(0.);
                   }
                   xTexelC${x+1}Ready = 1;
                 }

                 xC${x} = vec4(
                   xTexelC${x}.xy, xTexelC${x+1}.xy);
               `,x+1<l&&(d+=`
                   xC${x+1} = vec4(xTexelC${x}.zw, xTexelC${x+1}.zw);
                 `)));x<l&&(d+=`
             wTexel = getW(r, ${x}, d1, d2);
             dotProd += xC${x}.xxzz * vec4(wTexel.xy, wTexel.xy);
             if(d1 + 1 < ${e.inChannels}) {
               dotProd += xC${x}.yyww * vec4(wTexel.zw, wTexel.zw);
             }
           `,x+1<l&&(d+=`
               wTexel = getW(r, ${x+1}, d1, d2);
               dotProd += xC${x+1}.xxzz * vec4(wTexel.xy, wTexel.xy);
               if(d1 + 1 < ${e.inChannels}) {
                 dotProd += xC${x+1}.yyww * vec4(wTexel.zw, wTexel.zw);
               }
             `))}d+=`
     }
   `,d+=`
     }
   `,d+=`
     }
   `;let p="",h="";t&&(a?p=`vec4 activation(vec4 a) {
           vec4 b = getPreluActivationWeightsAtOutCoords();
           ${t}
         }`:r?p=`vec4 activation(vec4 a) {
           vec4 b = getLeakyreluAlphaAtOutCoords();
           ${t}
         }`:p=`vec4 activation(vec4 x) {
           ${t}
         }`,h="result = activation(result);");const f=n?"result += getBiasAtOutCoords();":"";n&&this.variableNames.push("bias"),a&&this.variableNames.push("preluActivationWeights"),r&&this.variableNames.push("leakyreluAlpha"),this.userCode=`
       ${p}

       void main() {
         ivec4 coords = getOutputCoords();
         int batch = coords.x;
         ivec2 xRCCorner = coords.yz * strides - pads;
         int d2 = coords.w;
         int xRCorner = xRCCorner.x;
         int xCCorner = xRCCorner.y;

         //intialize dotProd with a small epsilon seems to reduce GPU accuracy loss.
         vec4 dotProd = vec4(0.000000000000001);

         ${d}

         vec4 result = dotProd - vec4(0.000000000000001);
         ${f}
         ${h}
         setOutput(result);
       }
     `}},Dp=class{constructor(e,n){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"inputShape",type:"ivec4"},{name:"pad",type:"ivec2"},{name:"stride",type:"ivec2"},{name:"dilation",type:"ivec2"},{name:"inChannels",type:"int"},{name:"itemsPerBlockRow",type:"int"},{name:"outWidth",type:"int"}],this.outputShape=e,this.enableShapeUniforms=U(this.outputShape.length);const{dataFormat:t}=n,a=G(),r=t==="channelsLast",s=r?1:2,o=r?2:3,i=this.enableShapeUniforms?"if(blockIndex < outShape[2] && pos < outShape[1]) {":`if(blockIndex < ${e[2]} && pos < ${e[1]}) {`;let u="";for(let l=0;l<=1;l++)for(let c=0;c<=1;c++)u+=`
          blockIndex = rc.z + ${c};
          pos = rc.y + ${l};

          ${i}
            offsetY = int(blockIndex / outWidth) * stride[0] - pad[0];
            d0 = offsetY + dilation[0] * (pos / itemsPerBlockRow);

            if(d0 < inputShape[${s}] && d0 >= 0) {
              // Use custom imod instead mod. On Intel GPU, mod may generate
              // unexpected value.
              // https://github.com/tensorflow/tfjs/issues/5447
              offsetX = imod(blockIndex, outWidth) * stride[1] - pad[1];
              d1 = offsetX + dilation[1] * (imod(pos, itemsPerBlockRow) /
                  inChannels);

              if(d1 < inputShape[${o}] && d1 >= 0) {

                ch = imod(pos, inChannels);

                if (${r}) {
                  innerDims = vec2(d1, ch);
                  result[${l*2+c}] = getChannel(
                    getA(rc.x, d0, int(innerDims.x),
                    int(innerDims.y)), innerDims);
                } else {
                  innerDims = vec2(d0, d1);
                  result[${l*2+c}] = getChannel(
                    getA(rc.x, ch, int(innerDims.x),
                    int(innerDims.y)), innerDims);
                }
              }
            }
          }
        `;this.userCode=`
      void main() {
        ivec3 rc = getOutputCoords();

        vec4 result = vec4(0);

        int blockIndex, pos, offsetY, d0, offsetX, d1, ch;
        vec2 innerDims;

        ${u}

        ${a.output} = result;
      }
    `}};C();function mt(e,n){const t=e.length;return t>=3?n?[...e.slice(0,-3),e[t-3]*e[t-2],e[t-1]]:[...e.slice(0,-3),e[t-3],e[t-2]*e[t-1]]:!n&&t===1&&e[0]>1?[e[0],1]:null}function Ja({x:e,filter:n,convInfo:t,backend:a,bias:r=null,preluActivationWeights:s=null,leakyreluAlpha:o=0,activation:i=null}){const u=e.shape,l=a.texData.get(e.dataId),c=t.inChannels,d=u[0]*u[1]*u[2],p=t.outChannels,h=t.dataFormat==="channelsLast",f=!1,g=!1;let x;const m=[];if(s!=null){const v=mt(s.shape,h);v!=null&&(s=S({inputs:{x:s},backend:a,attrs:{shape:v}}),m.push(s))}if(r!=null){const v=mt(r.shape,h);v!=null&&(r=S({inputs:{x:r},backend:a,attrs:{shape:v}}),m.push(r))}if(!((d===1||p===1)&&c>1e3)&&l.isPacked&&h&&l.texture!=null&&u[2]%2!==0&&H(l.shape.slice(-3),u.slice(-3))){const v=u[0]*u[1]*(u[2]+1),R={dataId:e.dataId,shape:[1,v,t.inChannels],dtype:e.dtype},b=l.shape;l.shape=l.shape.slice(),l.shape[l.shape.length-2]++,_(Xe(l.shape,R.shape),()=>`packed reshape ${l.shape} to ${R.shape} isn't free`);const y=S({inputs:{x:n},backend:a,attrs:{shape:[1,t.inChannels,t.outChannels]}});m.push(y);const I=xt({a:R,b:y,backend:a,transposeA:f,transposeB:g,bias:r,activation:i,preluActivationWeights:s,leakyreluAlpha:o}),N=a.texData.get(I.dataId);_(N.isPacked,()=>"batchMatMul result is expected to be packed"),l.shape=b,N.shape=t.outShape,x=K({inputs:{x:I},backend:a}),x.shape=t.outShape,m.push(I)}else{const v=t.outHeight*t.outWidth,R=S({inputs:{x:e},backend:a,attrs:{shape:h?[t.batchSize,v,t.inChannels]:[t.batchSize,t.inChannels,v]}}),b=S({inputs:{x:n},backend:a,attrs:{shape:[1,t.inChannels,t.outChannels]}}),y=xt({a:h?R:b,b:h?b:R,transposeA:!h,transposeB:g,backend:a,bias:r,activation:i,preluActivationWeights:s,leakyreluAlpha:o});x=S({inputs:{x:y},backend:a,attrs:{shape:t.outShape}}),m.push(R),m.push(b),m.push(y)}for(const v of m)a.disposeIntermediateTensorInfo(v);return x}function er({x:e,filter:n,convInfo:t,backend:a,bias:r=null,preluActivationWeights:s=null,leakyreluAlpha:o=0,activation:i=null}){const{filterWidth:u,filterHeight:l,inChannels:c,outWidth:d,outHeight:p,dataFormat:h}=t,f=h==="channelsLast",g=u*l*c,x=p*d,m=[t.batchSize,g,x],v=!0,R=!1,b=[];if(s!=null){const L=mt(s.shape,f);L!=null&&(s=S({inputs:{x:s},backend:a,attrs:{shape:L}}),b.push(s))}if(r!=null){const L=mt(r.shape,f);L!=null&&(r=S({inputs:{x:r},backend:a,attrs:{shape:L}}),b.push(r))}const y=S({inputs:{x:n},backend:a,attrs:{shape:[1,g,E(n.shape)/g]}});b.push(y);const I=new Dp(m,t),N=[e.shape,[t.padInfo.top,t.padInfo.left],[t.strideHeight,t.strideWidth],[t.dilationHeight,t.dilationWidth],[t.inChannels],[t.filterWidth*t.inChannels],[t.outWidth]],k=a.runWebGLProgram(I,[e],"float32",N),A=S({inputs:{x:k},backend:a,attrs:{shape:m}});b.push(k),b.push(A);const O=r!=null,D=s!=null,z=i==="leakyrelu",X=i?Ke(i,!0):null,J=new Ha(f?A.shape:y.shape,f?y.shape:A.shape,f?[t.batchSize,x,t.outChannels]:[t.batchSize,t.outChannels,x],v,R,O,X,D,z),q=f?[A,y]:[y,A];if(r&&q.push(r),D&&q.push(s),z){const L=a.makeTensorInfo([],"float32",Ze(o,"float32"));q.push(L),b.push(L)}const te=a.runWebGLProgram(J,q,"float32"),Tt=S({inputs:{x:te},backend:a,attrs:{shape:t.outShape}});b.push(te);for(const L of b)a.disposeIntermediateTensorInfo(L);return Tt}C();function _p(e){const{inputs:n,backend:t,attrs:a}=e,{x:r,filter:s}=n,{strides:o,pad:i,dataFormat:u,dilations:l,dimRoundingMode:c}=a,d=vt(u),p=de(r.shape,s.shape,o,l,i,c,!1,d);let h;if(p.filterHeight===1&&p.filterWidth===1&&p.dilationHeight===1&&p.dilationWidth===1&&p.strideHeight===1&&p.strideWidth===1&&(p.padInfo.type==="SAME"||p.padInfo.type==="VALID"))h=Ja({x:r,filter:s,convInfo:p,backend:t});else if(p.strideWidth<=2&&d==="channelsLast"&&$().getBool("WEBGL_EXP_CONV")){const g=new Za(p),x=[[p.padInfo.top,p.padInfo.left],[p.strideHeight,p.strideWidth],[p.dilationHeight,p.dilationWidth],[p.inHeight,p.inWidth]];h=t.runWebGLProgram(g,[r,s],"float32",x)}else if($().getBool("WEBGL_CONV_IM2COL"))h=er({x:r,filter:s,convInfo:p,backend:t});else{const g=new Qa(p);h=t.runWebGLProgram(g,[r,s],"float32")}const f=S({inputs:{x:h},backend:t,attrs:{shape:p.outShape}});return t.disposeIntermediateTensorInfo(h),f}var Lp={kernelName:Ni,backendName:"webgl",kernelFunc:_p},Bp=class{constructor(e){this.variableNames=["x","dy"],this.outputShape=e.filterShape;const n=e.strideHeight,t=e.strideWidth,a=e.padInfo.top,r=e.padInfo.left,s=e.dataFormat==="channelsLast";this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int wR = coords.x;
        int wC = coords.y;
        int d1 = coords.z;
        int d2 = coords.w;

        // Convolve x(?, ?, d1) with dy(:, :, d2) to get dw(wR, wC, d1, d2).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;

        for (int b = 0; b < ${e.batchSize}; b++) {
          for (int yR = 0; yR < ${e.outHeight}; yR++) {
            int xR = wR + yR * ${n} - ${a};

            if (xR < 0 || xR >= ${e.inHeight}) {
              continue;
            }

            for (int yC = 0; yC < ${e.outWidth}; yC++) {
              int xC = wC + yC * ${t} - ${r};

              if (xC < 0 || xC >= ${e.inWidth}) {
                continue;
              }

              ${s?`float dyValue = getDy(b, yR, yC, d2);
              float xValue = getX(b, xR, xC, d1);
              dotProd += (xValue * dyValue);`:`float dyValue = getDy(b, d2, yR, yC);
              float xValue = getX(b, d1, xR, xC);
              dotProd += (xValue * dyValue);`}
            }
          }
        }
        setOutput(dotProd);
      }
    `}},Vp=class{constructor(e){this.variableNames=["dy","W"],this.outputShape=e.inShape;const n=e.filterHeight,t=e.filterWidth,a=e.strideHeight,r=e.strideWidth,s=e.dataFormat==="channelsLast",o=n-1-e.padInfo.top,i=t-1-e.padInfo.left,u=s?1:2,l=s?2:3,c=s?3:1;this.userCode=`
      const ivec2 pads = ivec2(${o}, ${i});

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d1 = coords[${c}];

        ivec2 dyCorner = ivec2(coords[${u}], coords[${l}]) - pads;
        int dyRCorner = dyCorner.x;
        int dyCCorner = dyCorner.y;

        // Convolve dy(?, ?, d2) with w(:, :, d1, d2) to compute dx(xR, xC, d1).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        for (int wR = 0; wR < ${n}; wR++) {
          float dyR = float(dyRCorner + wR) / ${a}.0;

          if (dyR < 0.0 || dyR >= ${e.outHeight}.0 || fract(dyR) > 0.0) {
            continue;
          }
          int idyR = int(dyR);

          int wRPerm = ${n} - 1 - wR;

          for (int wC = 0; wC < ${t}; wC++) {
            float dyC = float(dyCCorner + wC) / ${r}.0;

            if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                fract(dyC) > 0.0) {
              continue;
            }
            int idyC = int(dyC);

            int wCPerm = ${t} - 1 - wC;

            for (int d2 = 0; d2 < ${e.outChannels}; d2++) {

              if (${s}) {
                float xValue = getDy(batch, idyR, idyC, d2);
                float wValue = getW(wRPerm, wCPerm, d1, d2);
                dotProd += xValue * wValue;
              } else {
                float xValue = getDy(batch, d2, idyR, idyC);
                float wValue = getW(wRPerm, wCPerm, d1, d2);
                dotProd += xValue * wValue;
              }

            }
          }
        }
        setOutput(dotProd);
      }
    `}},Up=class{constructor(e){this.variableNames=["x","dy"],this.outputShape=e.filterShape;const n=e.strideDepth,t=e.strideHeight,a=e.strideWidth,r=e.padInfo.front,s=e.padInfo.top,o=e.padInfo.left;this.userCode=`
      void main() {
        ivec5 coords = getOutputCoords();
        int wF = coords.x;
        int wR = coords.y;
        int wC = coords.z;
        int d1 = coords.w;
        int d2 = coords.u;

        float dotProd = 0.0;

        for (int b = 0; b < ${e.batchSize}; b++) {
          for (int yF = 0; yF < ${e.outDepth}; yF++) {
            int xF = wF + yF * ${n} - ${r};

            if (xF < 0 || xF >= ${e.inDepth}) {
              continue;
            }

            for (int yR = 0; yR < ${e.outHeight}; yR++) {
              int xR = wR + yR * ${t} - ${s};

              if (xR < 0 || xR >= ${e.inHeight}) {
                continue;
              }

              for (int yC = 0; yC < ${e.outWidth}; yC++) {
                int xC = wC + yC * ${a} - ${o};

                if (xC < 0 || xC >= ${e.inWidth}) {
                  continue;
                }

                float dyValue = getDy(b, yF, yR, yC, d2);
                float xValue = getX(b, xF, xR, xC, d1);
                dotProd += (xValue * dyValue);
              }
            }
          }
        }
        setOutput(dotProd);
      }
    `}},Wp=class{constructor(e){this.variableNames=["dy","W"],this.outputShape=e.inShape;const n=e.filterDepth,t=e.filterHeight,a=e.filterWidth,r=e.strideDepth,s=e.strideHeight,o=e.strideWidth,i=n-1-e.padInfo.front,u=t-1-e.padInfo.top,l=a-1-e.padInfo.left;this.userCode=`
      const ivec3 pads = ivec3(${i}, ${u}, ${l});

      void main() {
        ivec5 coords = getOutputCoords();
        int batch = coords.x;
        int d1 = coords.u;


        ivec3 dyCorner = ivec3(coords.y, coords.z, coords.w) - pads;
        int dyFCorner = dyCorner.x;
        int dyRCorner = dyCorner.y;
        int dyCCorner = dyCorner.z;

        float dotProd = 0.0;
        for (int wF = 0; wF < ${n}; wF++) {
          float dyF = float(dyFCorner + wF) / ${r}.0;

          if (dyF < 0.0 || dyF >= ${e.outDepth}.0 || fract(dyF) > 0.0) {
            continue;
          }
          int idyF = int(dyF);

          int wFPerm = ${n} - 1 - wF;

          for (int wR = 0; wR < ${t}; wR++) {
            float dyR = float(dyRCorner + wR) / ${s}.0;

            if (dyR < 0.0 || dyR >= ${e.outHeight}.0 ||
              fract(dyR) > 0.0) {
              continue;
            }
            int idyR = int(dyR);

            int wRPerm = ${t} - 1 - wR;

            for (int wC = 0; wC < ${a}; wC++) {
              float dyC = float(dyCCorner + wC) / ${o}.0;

              if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                  fract(dyC) > 0.0) {
                continue;
              }
              int idyC = int(dyC);

              int wCPerm = ${a} - 1 - wC;

              for (int d2 = 0; d2 < ${e.outChannels}; d2++) {
                float xValue = getDy(batch, idyF, idyR, idyC, d2);
                float wValue = getW(wFPerm, wRPerm, wCPerm, d1, d2);
                dotProd += xValue * wValue;
              }
            }
          }
        }
        setOutput(dotProd);
      }
    `}};C();function Mp(e){const{inputs:n,backend:t,attrs:a}=e,{x:r,dy:s}=n,{strides:o,pad:i,dataFormat:u,dimRoundingMode:l,filterShape:c}=a,d=vt(u),p=de(r.shape,c,o,1,i,l,!1,d),h=new Bp(p);return t.runWebGLProgram(h,[r,s],"float32")}var Gp={kernelName:yo,backendName:"webgl",kernelFunc:Mp},zp=class{constructor(e){this.variableNames=["dy","W"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"strides",type:"vec2"}],this.outputShape=e.inShape,this.enableShapeUniforms=U(this.outputShape.length);const n=e.filterHeight,t=e.filterWidth,a=n-1-e.padInfo.top,r=t-1-e.padInfo.left;this.userCode=`
      const ivec2 pads = ivec2(${a}, ${r});

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d1 = coords[3];

        ivec2 dyCorner = ivec2(coords[1], coords[2]) - pads;
        int dyRCorner = dyCorner.x;
        int dyCCorner = dyCorner.y;

        vec4 result = vec4(0.);
        for (int wR = 0; wR < ${n}; wR++) {
          float dyR = float(dyRCorner + wR) / strides[0];
          if (dyR < 0.0 || dyR >= ${e.outHeight}.0 || fract(dyR) > 0.0) {
            continue;
          }
          int idyR = int(dyR);
          int wRPerm = ${n} - 1 - wR;

          for (int wC = 0; wC < ${t}; wC++) {
            int wCPerm = ${t} - 1 - wC;

            float dyC = float(dyCCorner + wC) / strides[1];
            bool idyCVal = (dyC >= 0.0) && (dyC < ${e.outWidth}.0)
              && (fract(dyC) == 0.0);
            int idyC = int(dyC);

            float dyC2 = float(dyCCorner + wC + 1) / strides[1];
            bool idyCVal2 = (dyC2 >= 0.0) && (dyC2 < ${e.outWidth}.0)
              && (fract(dyC2) == 0.0);
            int idyC2 = int(dyC2);

            if (idyCVal && idyCVal2) {
              for (int d2 = 0; d2 < ${e.outChannels}; d2 += 2) {
                vec4 wValue = getW(wRPerm, wCPerm, d1, d2);
                vec4 dySample = getDy(batch, idyR, idyC, d2);
                vec4 dySample2 = (idyC / 2 == idyC2 / 2) ?
                  dySample : getDy(batch, idyR, idyC2, d2);

                vec2 dyValue = mod(float(idyC), 2.) == 0. ?
                  dySample.xy : dySample.zw;
                result.xy += vec2(dot(dyValue, wValue.xy),
                  dot(dyValue, wValue.zw));

                dyValue = mod(float(idyC2), 2.) == 0. ?
                  dySample2.xy : dySample2.zw;
                result.zw += vec2(dot(dyValue, wValue.xy),
                  dot(dyValue, wValue.zw));
              }
            } else if (idyCVal) {
              for (int d2 = 0; d2 < ${e.outChannels}; d2 += 2) {
                vec4 wValue = getW(wRPerm, wCPerm, d1, d2);
                vec4 dySample = getDy(batch, idyR, idyC, d2);
                vec2 dyValue = mod(float(idyC), 2.) == 0. ?
                  dySample.xy : dySample.zw;
                result.xy += vec2(dot(dyValue, wValue.xy),
                  dot(dyValue, wValue.zw));
              }
            } else if (idyCVal2) {
              for (int d2 = 0; d2 < ${e.outChannels}; d2 += 2) {
                vec4 wValue = getW(wRPerm, wCPerm, d1, d2);
                vec4 dySample = getDy(batch, idyR, idyC2, d2);
                vec2 dyValue = mod(float(idyC2), 2.) == 0. ?
                  dySample.xy : dySample.zw;
                result.zw += vec2(dot(dyValue, wValue.xy),
                  dot(dyValue, wValue.zw));
              }
            }
          }
        }
        setOutput(result);
      }
    `}};C();function Hp(e){const{inputs:n,backend:t,attrs:a}=e,{dy:r,filter:s}=n,{inputShape:o,strides:i,pad:u,dataFormat:l,dimRoundingMode:c}=a,d=vt(l),p=de(o,s.shape,i,1,u,c,!1,d);if($().getBool("WEBGL_PACK_CONV2DTRANSPOSE")&&d==="channelsLast"){const h=[[p.strideHeight,p.strideWidth]],f=new zp(p);return t.runWebGLProgram(f,[r,s],"float32",h)}else{const h=new Vp(p);return t.runWebGLProgram(h,[r,s],"float32")}}var Xp={kernelName:Jo,backendName:"webgl",kernelFunc:Hp};C();function Kp(e){const{inputs:n,backend:t,attrs:a}=e,{x:r,filter:s}=n,{strides:o,pad:i,dilations:u}=a,l=Ut(r.shape,s.shape,o,u,i),c=new Pp(l);return t.runWebGLProgram(c,[r,s],"float32")}var jp={kernelName:Di,backendName:"webgl",kernelFunc:Kp};C();function qp(e){const{inputs:n,backend:t,attrs:a}=e,{x:r,dy:s}=n,{strides:o,pad:i,filterShape:u}=a,l=Ut(r.shape,u,o,1,i),c=new Up(l);return t.runWebGLProgram(c,[r,s],"float32")}var Yp={kernelName:wo,backendName:"webgl",kernelFunc:qp};C();function Qp(e){const{inputs:n,backend:t,attrs:a}=e,{dy:r,filter:s}=n,{pad:o,strides:i,inputShape:u}=a,l=Ut(u,s.shape,i,1,o),c=new Wp(l);return t.runWebGLProgram(c,[r,s],"float32")}var Zp={kernelName:Fo,backendName:"webgl",kernelFunc:Qp};C();var Jp=Ve+`
  return cos(x);
`,eh=`
  vec4 result = cos(x);
  bvec4 isNaN = isnan(x);
  ${Se}
  return result;
`,th=F({opSnippet:Jp,packedOpSnippet:eh}),nh={kernelName:"Cos",backendName:"webgl",kernelFunc:th};C();var ah=`
  float e2x = exp(-x);
  return (e2x + 1.0 / e2x) / 2.0;
`,rh=F({opSnippet:ah}),sh={kernelName:ai,backendName:"webgl",kernelFunc:rh},oh=class{constructor(e,n,t,a,r){this.variableNames=["Image","Boxes","BoxInd"],this.outputShape=[];const[s,o,i,u]=e,[l]=n,[c,d]=t;this.outputShape=[l,c,d,u];const p=a==="bilinear"?1:0,[h,f]=[`${o-1}.0`,`${i-1}.0`],[g,x,m]=c>1?[`${(o-1)/(c-1)}`,"(y2-y1) * height_ratio",`y1*${h} + float(y)*(height_scale)`]:["0.0","0.0",`0.5 * (y1+y2) * ${h}`],[v,R,b]=d>1?[`${(i-1)/(d-1)}`,"(x2-x1) * width_ratio",`x1*${f} + float(x)*(width_scale)`]:["0.0","0.0",`0.5 * (x1+x2) * ${f}`];this.userCode=`
      const float height_ratio = float(${g});
      const float width_ratio = float(${v});
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int y = coords[1];
        int x = coords[2];
        int d = coords[3];

        // get box vals
        float y1 = getBoxes(b,0);
        float x1 = getBoxes(b,1);
        float y2 = getBoxes(b,2);
        float x2 = getBoxes(b,3);

        // get image in batch index
        int bInd = round(getBoxInd(b));
        if(bInd < 0 || bInd >= ${s}) {
          return;
        }

        float height_scale = ${x};
        float width_scale = ${R};

        float in_y = ${m};
        if( in_y < 0.0 || in_y > ${h} ) {
          setOutput(float(${r}));
          return;
        }
        float in_x = ${b};
        if( in_x < 0.0 || in_x > ${f} ) {
          setOutput(float(${r}));
          return;
        }

        vec2 sourceFracIndexCR = vec2(in_x,in_y);
        if(${p} == 1) {
          // Compute the four integer indices.
          ivec2 sourceFloorCR = ivec2(sourceFracIndexCR);
          ivec2 sourceCeilCR = ivec2(ceil(sourceFracIndexCR));

          float topLeft = getImage(b, sourceFloorCR.y, sourceFloorCR.x, d);
          float bottomLeft = getImage(b, sourceCeilCR.y, sourceFloorCR.x, d);
          float topRight = getImage(b, sourceFloorCR.y, sourceCeilCR.x, d);
          float bottomRight = getImage(b, sourceCeilCR.y, sourceCeilCR.x, d);

          vec2 fracCR = sourceFracIndexCR - vec2(sourceFloorCR);

          float top = topLeft + (topRight - topLeft) * fracCR.x;
          float bottom = bottomLeft + (bottomRight - bottomLeft) * fracCR.x;
          float newValue = top + (bottom - top) * fracCR.y;
          setOutput(newValue);
        } else {
          // Compute the coordinators of nearest neighbor point.
          ivec2 sourceNearestCR = ivec2(floor(
            sourceFracIndexCR + vec2(0.5,0.5)));
          float newValue = getImage(b, sourceNearestCR.y, sourceNearestCR.x, d);
          setOutput(newValue);
        }
      }
    `}};C();var ih=e=>{const{inputs:n,backend:t,attrs:a}=e,{image:r,boxes:s,boxInd:o}=n,{cropSize:i,method:u,extrapolationValue:l}=a,c=new oh(r.shape,s.shape,i,u,l);return t.runWebGLProgram(c,[r,s,o],"float32")},uh={kernelName:Bo,backendName:"webgl",kernelFunc:ih},qe;(function(e){e.Prod="*",e.Sum="+"})(qe||(qe={}));var wn=class{constructor(e,n,t,a){this.op=e,this.outputShape=n,this.variableNames=["x"],this.customUniforms=[{name:"index",type:"float"}];const r=this.outputShape.length,s=this.op===qe.Prod?"1.0":"0.0",o=t?s:`getX(${In(r,"coords",this.op)})`,i=this.outputShape[this.outputShape.length-1];let u="",l="";t?(u=a?`end != ${i-1}`:"end != 0",l=a?"end + 1":"end - 1"):(u=a?`end + pow2 < ${i}`:"end >= pow2",l=a?"end + pow2":"end - pow2"),this.userCode=`
      void main() {
        ${P(r)} coords = getOutputCoords();
        int end = ${Nn(r,"coords",this.op)};
        float val = ${o};
        int pow2 = int(pow(2.0, index));
        if (${u}) {
          int idx = ${l};
          ${Nn(r,"coords",this.op)} = idx;
          val ${this.op}= getX(${In(r,"coords",this.op)});
        }
        setOutput(val);
      }
    `}};function In(e,n,t){if(e===1)return`${n}`;if(e===2)return`${n}.x, ${n}.y`;if(e===3)return`${n}.x, ${n}.y, ${n}.z`;if(e===4)return`${n}.x, ${n}.y, ${n}.z, ${n}.w`;throw new Error(`Cumulative ${t} for rank ${e} is not yet supported`)}function Nn(e,n,t){if(e===1)return`${n}`;if(e===2)return`${n}.y`;if(e===3)return`${n}.z`;if(e===4)return`${n}.w`;throw new Error(`Cumulative ${t} for rank ${e} is not yet supported`)}C();function tr(e,n,t,a,r,s){const o=n.shape.length,i=ae([a],o);let u=n;i!=null&&(u=M({inputs:{x:n},backend:t,attrs:{perm:i}}));const l=re(1,o)[0];if(l!==o-1)throw new Error(`WebGL cumprod shader expects an inner-most axis=${n.shape.length-1} but got axis=${a}`);const c=u.shape[l];let d=K({inputs:{x:u},backend:t});for(let p=0;p<=Math.ceil(Math.log2(c))-1;p++){const h=new wn(e,u.shape,!1,s),f=[[p]],g=d;d=t.runWebGLProgram(h,[d],d.dtype,f),t.disposeIntermediateTensorInfo(g)}if(r){const p=new wn(e,u.shape,r,s),h=d;d=t.runWebGLProgram(p,[d],d.dtype),t.disposeIntermediateTensorInfo(h)}if(i!=null){const p=Wn(i),h=M({inputs:{x:d},backend:t,attrs:{perm:p}});return t.disposeIntermediateTensorInfo(d),t.disposeIntermediateTensorInfo(u),h}return d}C();function lh(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{axis:s,exclusive:o,reverse:i}=a;return tr(qe.Prod,r,t,s,o,i)}var ch={kernelName:Do,backendName:"webgl",kernelFunc:lh};C();function dh(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{axis:s,exclusive:o,reverse:i}=a;return tr(qe.Sum,r,t,s,o,i)}var ph={kernelName:co,backendName:"webgl",kernelFunc:dh};C();function hh(e){const{inputs:n,backend:t,attrs:a}=e,{x:r,weights:s}=n,{size:o,binaryOutput:i}=a;if(r.shape.length===1){const u=t.readSync(r.dataId),l=t.readSync(s.dataId),c=Pa(u,l,s.dtype,s.shape,o);return t.makeTensorInfo([o],s.dtype,c)}else if(r.shape.length===2){const u=t.bufferSync(r),l=t.bufferSync(s),c=ml(u,l,o,i);return t.makeTensorInfo(c.shape,s.dtype,c.values)}throw new Error(`Error in denseBincount: input must be at most rank 2, but got rank${r.shape.length}.`)}var fh={kernelName:Bi,backendName:"webgl",kernelFunc:hh},xh=class{constructor(e,n,t){this.variableNames=["x"],this.outputShape=[],this.outputShape=e,this.blockSize=n,this.dataFormat=t,this.userCode=`
    void main() {
      ivec4 coords = getOutputCoords();
      int b = coords[0];
      int h = ${this.getHeightCoordString()};
      int w = ${this.getWidthCoordString()};
      int d = ${this.getDepthCoordString()};

      int in_h = h / ${n};
      int offset_h = imod(h, ${n});
      int in_w = w / ${n};
      int offset_w = imod(w, ${n});
      int offset_d = (offset_h * ${n} + offset_w) *
        ${this.getOutputDepthSize()};
      int in_d = d + offset_d;

      float result = ${this.getInputSamplingString()};
      setOutput(result);
    }
  `}getHeightCoordString(){return this.dataFormat==="NHWC"?"coords[1]":"coords[2]"}getWidthCoordString(){return this.dataFormat==="NHWC"?"coords[2]":"coords[3]"}getDepthCoordString(){return this.dataFormat==="NHWC"?"coords[3]":"coords[1]"}getOutputDepthSize(){return this.dataFormat==="NHWC"?this.outputShape[3]:this.outputShape[1]}getInputSamplingString(){return this.dataFormat==="NHWC"?"getX(b, in_h, in_w, in_d)":"getX(b, in_d, in_h, in_w)"}};C();function mh(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{blockSize:s,dataFormat:o}=a,i=r.shape[0],u=o==="NHWC"?r.shape[1]:r.shape[2],l=o==="NHWC"?r.shape[2]:r.shape[3],c=o==="NHWC"?r.shape[3]:r.shape[1],d=u*s,p=l*s,h=c/(s*s),f=new xh(o==="NHWC"?[i,d,p,h]:[i,h,d,p],s,o);return t.runWebGLProgram(f,[r],r.dtype)}var gh={kernelName:Qi,backendName:"webgl",kernelFunc:mh},nr=class{constructor(e,n=!1,t=null,a=!1,r=!1){this.variableNames=["x","W"],this.customUniforms=[{name:"pads",type:"ivec2"},{name:"strides",type:"ivec2"},{name:"dilations",type:"ivec2"},{name:"inDims",type:"ivec2"}],this.outputShape=e.outShape,this.enableShapeUniforms=U(this.outputShape.length);const s=e.filterHeight,o=e.filterWidth,i=e.outChannels/e.inChannels;let u="",l="";t&&(a?u=`float activation(float a) {
          float b = getPreluActivationWeightsAtOutCoords();
          ${t}
        }`:r?u=`float activation(float a) {
          float b = getLeakyreluAlphaAtOutCoords();
          ${t}
        }`:u=`
          float activation(float x) {
            ${t}
          }
        `,l="result = activation(result);");const c=n?"result += getBiasAtOutCoords();":"";n&&this.variableNames.push("bias"),a&&this.variableNames.push("preluActivationWeights"),r&&this.variableNames.push("leakyreluAlpha"),this.userCode=`
      ${u}

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords.x;
        ivec2 xRCCorner = coords.yz * strides - pads;
        int d2 = coords.w;
        int d1 = d2 / ${i};
        int q = d2 - d1 * ${i};

        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        // Convolve x(?, ?, d1) with w(:, :, d1, q) to get y(yR, yC, d2).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        // TO DO(dsmilkov): Flatten the two for loops and vec4 the operations.
        for (int wR = 0; wR < ${s}; wR++) {
          int xR = xRCorner + wR * dilations[0];

          if (xR < 0 || xR >= inDims[0]) {
            continue;
          }

          for (int wC = 0; wC < ${o}; wC++) {
            int xC = xCCorner + wC * dilations[1];

            if (xC < 0 || xC >= inDims[1]) {
              continue;
            }

            float xVal = getX(batch, xR, xC, d1);
            float wVal = getW(wR, wC, d1, q);
            dotProd += xVal * wVal;
          }
        }

        float result = dotProd;
        ${c}
        ${l}
        setOutput(result);
      }
    `}};C();var ar=class{constructor(e,n=!1,t=null,a=!1,r=!1){this.variableNames=["x","W"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"pads",type:"ivec2"},{name:"strides",type:"ivec2"},{name:"dilations",type:"ivec2"},{name:"inDims",type:"ivec2"}],this.outputShape=e.outShape,this.enableShapeUniforms=U(this.outputShape.length);const s=e.outChannels/e.inChannels,o=e.padInfo.left,i=e.strideWidth,u=e.dilationWidth,l=e.filterHeight,c=e.filterWidth,d=c;let p=`
      int xR; int xC; int xCOffset;
      vec4 wTexel; vec4 previous; vec4 final;`;for(let x=0;x<c;x++)p+=`
          vec4 xTexelC${x*2};
          int xTexelC${x*2}Ready;
          vec4 xTexelC${x*2+1};
          int xTexelC${x*2+1}Ready;
          vec4 xC${x};`;p+=`
    for (int r = 0; r < ${l}; r++) {
      `;for(let x=0;x<c;x++)p+=`
          xTexelC${x*2} = vec4(0.0);
          xTexelC${x*2}Ready = 0;
          xTexelC${x*2+1} = vec4(0.0);
          xTexelC${x*2+1}Ready = 0;
          xC${x} = vec4(0.0);`;p+=`
        xR = xRCorner + r * dilations[0];
        if (xR >=0 && xR < inDims[0]) {
      `;for(let x=0;x<(d+1)/2;x++){const m=x*2;if(p+=`
          xC = xCCorner + ${m*u};
          `,i===1){if(m<c&&(o%2===1?(p+=`
                xCOffset = xC + 1;
                if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${m}Ready == 0) {
                  xTexelC${m} = getX(batch, xR, xCOffset, d1);

                  // Need to manually clear unused channels in case
                  // we're reading from recycled texture.
                  if (xCOffset + 1 >= inDims[1]) {
                    xTexelC${m}.zw = vec2(0.0);
                  }
                  xTexelC${m}Ready = 1;
                }
              `,u===1&&m>0?p+=`
                xC${m} = vec4(xTexelC${m-2}.zw, xTexelC${m}.xy);
                `:p+=`
                  xCOffset = xC + 1 - 2;

                  if (xCOffset >= 0 && xCOffset < inDims[1]) {
                    previous = getX(batch, xR, xCOffset, d1);

                    // Need to manually clear unused channels in case
                    // we're reading from recycled texture.
                    if (xCOffset + 1 >= inDims[1]) {
                      previous.zw = vec2(0.0);
                    }

                    xC${m} = vec4(previous.zw, xTexelC${m}.xy);
                  } else {
                    xC${m} = vec4(0.0, 0.0, xTexelC${m}.xy);
                  }
                  `):p+=`
                if (xC >= 0 && xC < inDims[1] && xTexelC${m}Ready == 0) {
                  xTexelC${m} = getX(batch, xR, xC, d1);
                  if (xC + 1 >= inDims[1]) {
                    xTexelC${m}.zw = vec2(0.0);
                  }
                  xTexelC${m}Ready = 1;
                }

                xC${m} = xTexelC${m};
                `,m+1<c)){const v=o%2===0?Gt(u):u;u%2===0&&o%2===1||u%2!==0&&o%2!==1?(p+=`
                  xCOffset = xC + imod(pads[1], 2) + ${v};

                  if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${m+1}Ready == 0) {
                    xTexelC${m+1} = getX(batch, xR, xCOffset, d1);

                    // Need to manually clear unused channels in case
                    // we're reading from recycled texture.
                    if (xCOffset + 1 >= inDims[1]) {
                      xTexelC${m+1}.zw = vec2(0.0);
                    }
                    xTexelC${m+1}Ready = 1;
                  }
                  `,u>1?p+=`
                    xCOffset -= 2;
                    if (xCOffset >= 0 && xCOffset < inDims[1]) {
                     previous = getX(batch, xR, xCOffset, d1);
                     xC${m+1} = vec4(previous.zw, xTexelC${m+1}.xy);
                    } else {
                     xC${m+1} = vec4(0.0, 0.0, xTexelC${m+1}.xy);
                    }
                    `:p+=`
                    xC${m+1} = vec4(xTexelC${m}.zw, xTexelC${m+1}.xy);
                    `):v===1?p+=`
                    xC${m+1} = xTexelC${m};
                    `:p+=`
                    xCOffset = xC + ${v};

                    if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${m+1}Ready == 0) {
                      xTexelC${m+1} = getX(batch, xR, xCOffset, d1);
                      if (xCOffset + 1 >= inDims[1]) {
                        xTexelC${m+1}.zw = vec2(0.0);
                      }
                      xTexelC${m+1}Ready = 1;
                    }

                    xC${m+1} = xTexelC${m+1};
                    `}}else m<c&&(o%2===1?(p+=`
                xCOffset = xC + 1 - strides[1];
                if(xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${m}Ready == 0) {
                  xTexelC${m} = getX(batch, xR, xCOffset, d1);
                  // Need to manually clear unused channels in case
                  // we're reading from recycled texture.
                  if (xCOffset + 1 >= inDims[1]) {
                    xTexelC${m}.zw = vec2(0.0);
                  }
                  xTexelC${m}Ready = 1;
                }

                if(xC + 1 >= 0 && xC + 1 < inDims[1] && xTexelC${m+1}Ready == 0) {
                  xTexelC${m+1} = getX(batch, xR, xC + 1, d1);
                  // Need to manually clear unused channels in case
                  // we're reading from recycled texture.
                  if (xC + 2 >= inDims[1]) {
                    xTexelC${m+1}.zw = vec2(0.0);
                  }
                  xTexelC${m+1}Ready = 1;
                }

                xC${m} = vec4(xTexelC${m}.zw, xTexelC${m+1}.zw);
              `,m+1<c&&(p+=`
                  final = vec4(0.0);
                  xCOffset = xC + 1 + strides[1];
                  if(xCOffset >= 0 && xCOffset < inDims[1]) {
                    final = getX(batch, xR, xCOffset, d1);
                  }
                  xC${m+1} = vec4(xTexelC${m+1}.xy, final.xy);
                `)):(p+=`
                if(xC >= 0 && xC < inDims[1] && xTexelC${m}Ready == 0) {
                  xTexelC${m} = getX(batch, xR, xC, d1);
                  if (xC + 1 >= inDims[1]) {
                    xTexelC${m}.zw = vec2(0.0);
                  }
                  xTexelC${m}Ready = 1;
                }

                xCOffset = xC + strides[1];
                if(xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${m+1}Ready == 0) {
                  xTexelC${m+1} = getX(batch, xR, xCOffset, d1);
                  if (xCOffset + 1 >= inDims[1]) {
                    xTexelC${m+1}.zw = vec2(0.);
                  }
                  xTexelC${m+1}Ready = 1;
                }

                xC${m} = vec4(
                  xTexelC${m}.xy, xTexelC${m+1}.xy);
              `,m+1<c&&(p+=`
                  xC${m+1} = vec4(xTexelC${m}.zw, xTexelC${m+1}.zw);
                `)));m<c&&(p+=`
            wTexel = getW(r, ${m}, d1, q);
            dotProd += xC${m} * vec4(wTexel.xz, wTexel.xz);
          `,m+1<c&&(p+=`
              wTexel = getW(r, ${m+1}, d1, q);
              dotProd += xC${m+1} * vec4(wTexel.xz, wTexel.xz);
            `))}p+=`
    }
  `,p+=`
      }
    `;let h="",f="";t&&(a?h=`vec4 activation(vec4 a) {
          vec4 b = getPreluActivationWeightsAtOutCoords();
          ${t}
        }`:r?h=`vec4 activation(vec4 a) {
          vec4 b = getLeakyreluAlphaAtOutCoords();
          ${t}
        }`:h=`vec4 activation(vec4 x) {
          ${t}
        }`,f="result = activation(result);");const g=n?"result += getBiasAtOutCoords();":"";n&&this.variableNames.push("bias"),a&&this.variableNames.push("preluActivationWeights"),r&&this.variableNames.push("leakyreluAlpha"),this.userCode=`
      ${h}

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords.x;
        ivec2 xRCCorner = coords.yz * strides - pads;
        int d2 = coords.w;
        int d1 = d2 / ${s};
        int q = d2 - d1 * ${s};
        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        //intialize dotProd with a small epsilon seems to reduce GPU accuracy loss.
        vec4 dotProd = vec4(0.000000000000001);

        ${p}

        vec4 result = dotProd - vec4(0.000000000000001);
        ${g}
        ${f}
        setOutput(result);
      }
    `}};C();function Ch(e){const{inputs:n,backend:t,attrs:a}=e,{x:r,filter:s}=n,{strides:o,pad:i,dilations:u,dimRoundingMode:l}=a;let c=u;c==null&&(c=[1,1]),_(Qe(o,c),()=>`Error in depthwiseConv2d: Either strides or dilations must be 1. Got strides ${o} and dilations '${c}'`);const d=de(r.shape,s.shape,o,c,i,l,!0);let p;$().getBool("WEBGL_PACK_DEPTHWISECONV")&&d.strideWidth<=2&&d.outChannels/d.inChannels===1?p=new ar(d):p=new nr(d);const h=[[d.padInfo.top,d.padInfo.left],[d.strideHeight,d.strideWidth],[d.dilationHeight,d.dilationWidth],[d.inHeight,d.inWidth]];return t.runWebGLProgram(p,[r,s],"float32",h)}var vh={kernelName:Co,backendName:"webgl",kernelFunc:Ch},$h=class{constructor(e){this.variableNames=["x","dy"],this.outputShape=e.filterShape;const n=e.strideHeight,t=e.strideWidth,a=e.padInfo.top,r=e.padInfo.left,s=e.outChannels/e.inChannels;this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int wR = coords.x;
        int wC = coords.y;
        int d1 = coords.z;
        int dm = coords.w;
        int d2 = d1 * ${s} + dm;

        float dotProd = 0.0;

        // TO DO: Vec4 over the batch size
        for (int b = 0; b < ${e.batchSize}; b++) {
          for (int yR = 0; yR < ${e.outHeight}; yR++) {
            int xR = wR + yR * ${n} - ${a};

            if (xR < 0 || xR >= ${e.inHeight}) {
              continue;
            }

            for (int yC = 0; yC < ${e.outWidth}; yC++) {
              int xC = wC + yC * ${t} - ${r};

              if (xC < 0 || xC >= ${e.inWidth}) {
                continue;
              }

              float dyValue = getDy(b, yR, yC, d2);
              float xValue = getX(b, xR, xC, d1);
              dotProd += (xValue * dyValue);
            }
          }
        }
        setOutput(dotProd);
      }
    `}},bh=class{constructor(e){this.variableNames=["dy","W"],this.outputShape=e.inShape;const n=e.filterHeight,t=e.filterWidth,a=e.strideHeight,r=e.strideWidth,s=n-1-e.padInfo.top,o=t-1-e.padInfo.left,i=e.outChannels/e.inChannels;this.userCode=`
      const ivec2 pads = ivec2(${s}, ${o});

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d1 = coords[3];
        ivec2 dyCorner = coords.yz - pads;
        int dyRCorner = dyCorner.x;
        int dyCCorner = dyCorner.y;

        float dotProd = 0.0;

        for (int wR = 0; wR < ${n}; wR++) {
          float dyR = float(dyRCorner + wR) / ${a}.0;

          if (dyR < 0.0 || dyR >= ${e.outHeight}.0 || fract(dyR) > 0.0) {
            continue;
          }
          int idyR = int(dyR);

          int wRPerm = ${n} - 1 - wR;

          for (int wC = 0; wC < ${t}; wC++) {
            float dyC = float(dyCCorner + wC) / ${r}.0;

            if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                fract(dyC) > 0.0) {
              continue;
            }
            int idyC = int(dyC);

            int wCPerm = ${t} - 1 - wC;

            // TO DO: Vec4 over the channelMul
            for (int dm = 0; dm < ${i}; dm++) {
              int d2 = d1 * ${i} + dm;
              float xValue = getDy(batch, idyR, idyC, d2);
              float wValue = getW(wRPerm, wCPerm, d1, dm);
              dotProd += xValue * wValue;
            }
          }
        }
        setOutput(dotProd);
      }
    `}};C();function Rh(e){const{inputs:n,backend:t,attrs:a}=e,{x:r,dy:s}=n,{strides:o,dilations:i,pad:u,dimRoundingMode:l,filterShape:c}=a,d=de(r.shape,c,o,i,u,l,!0),p=new $h(d);return t.runWebGLProgram(p,[r,s],"float32")}var yh={kernelName:Xi,backendName:"webgl",kernelFunc:Rh};C();function Sh(e){const{inputs:n,backend:t,attrs:a}=e,{dy:r,filter:s}=n,{strides:o,dilations:i,pad:u,dimRoundingMode:l,inputShape:c}=a,d=de(c,s.shape,o,i,u,l,!0),p=new bh(d);return t.runWebGLProgram(p,[r,s],"float32")}var Th={kernelName:ks,backendName:"webgl",kernelFunc:Sh},wh=class{constructor(e){this.variableNames=["X"],this.outputShape=[e,e],this.userCode=`
      void main() {
          ivec2 coords = getOutputCoords();
          float val = coords[0] == coords[1] ? getX(coords[0]) : 0.0;
          setOutput(val);
      }
    `}};C();function Ih(e){const{inputs:n,backend:t}=e,{x:a}=n,r=[...a.shape,...a.shape],s=E(a.shape),o=S({inputs:{x:a},backend:t,attrs:{shape:[s]}}),i=new wh(s),u=t.runWebGLProgram(i,[o],o.dtype),l=S({inputs:{x:u},backend:t,attrs:{shape:r}});return t.disposeIntermediateTensorInfo(o),t.disposeIntermediateTensorInfo(u),l}var Nh={kernelName:Nr,backendName:"webgl",kernelFunc:Ih},Eh=class{constructor(e){this.variableNames=["x","W"],this.outputShape=e.outShape;const{inHeight:n,inWidth:t,padInfo:a,strideHeight:r,strideWidth:s,filterHeight:o,filterWidth:i,dilationHeight:u,dilationWidth:l}=e,{top:c,left:d}=a;this.userCode=`
      const ivec2 strides = ivec2(${r}, ${s});
      const ivec2 pads = ivec2(${c}, ${d});
      const float neg_infinity = -3.4e38;

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords.x;
        int d1 = coords.w;
        ivec2 outTopLeftCorner =
            coords.yz * strides - pads;
        int hBeg = outTopLeftCorner.x;
        int wBeg = outTopLeftCorner.y;

        float curVal = neg_infinity;
        for (int h = 0; h < ${o}; h++) {
          int hIn = hBeg + h * ${u};

          if (hIn >= 0 && hIn < ${n}) {
            for (int w = 0; w < ${i}; w++) {
              int wIn = wBeg + w * ${l};

              if (wIn >= 0 && wIn < ${t}) {
                float xVal = getX(batch, hIn, wIn, d1);
                float wVal = getW(h, w, d1);

                float val = xVal + wVal;
                if (val > curVal) {
                  curVal = val;
                }
              }
            }
          }
        }

        float result = curVal;
        setOutput(result);
      }
    `}};C();function kh(e){const{inputs:n,backend:t,attrs:a}=e,{x:r,filter:s}=n,{strides:o,pad:i,dilations:u}=a,l=mr(r.shape,s.shape,o,i,"NHWC",u);let c;const d=new Eh(l);c=t.runWebGLProgram(d,[r,s],"float32");const p=S({inputs:{x:c},backend:t,attrs:{shape:l.outShape}});return t.disposeIntermediateTensorInfo(c),p}var Oh={kernelName:Wi,backendName:"webgl",kernelFunc:kh};C();function Ah(e){const{inputs:n,backend:t,attrs:a}=e,{equation:r}=a,s=n,{allDims:o,summedDims:i,idDims:u}=Yo(r,s.length);xs(o.length,u,s);const{path:l,steps:c}=br(i,u),d=c.length;let p=null,h=o.length;const f=[];for(let g=0;g<d;++g){for(const x of c[g]){const{permutationIndices:m,expandDims:v}=Ko(h,u[x]);let R;ds(m)?R=s[x]:(R=M({inputs:{x:s[x]},backend:t,attrs:{perm:m}}),f.push(R));const b=R.shape.slice();for(let y=0;y<v.length;++y)b.splice(v[y],0,1);H(R.shape,b)||(R=S({inputs:{x:R},backend:t,attrs:{shape:b}}),f.push(R)),p===null?p=R:(p=an({inputs:{a:R,b:p},backend:t}),f.push(p))}g<d-1&&(l[g]>=0&&(p=yt({inputs:{x:p},backend:t,attrs:{axis:l[g]-(o.length-h),keepDims:!1}}),f.push(p)),h--)}for(const g of f)g!==p&&t.disposeIntermediateTensorInfo(g);return p}var Fh={kernelName:ms,backendName:"webgl",kernelFunc:Ah};C();var Ph=F({opSnippet:"return (x >= 0.0) ? x : (exp(x) - 1.0);",packedOpSnippet:`
  vec4 result;

  result.r = (x.r >= 0.0) ? x.r : (exp(x.r) - 1.0);
  result.g = (x.g >= 0.0) ? x.g : (exp(x.g) - 1.0);
  result.b = (x.b >= 0.0) ? x.b : (exp(x.b) - 1.0);
  result.a = (x.a >= 0.0) ? x.a : (exp(x.a) - 1.0);

  return result;
`}),Dh={kernelName:"Elu",backendName:"webgl",kernelFunc:Ph};C();var _h="return (b >= 0.0) ? a : a * (b + 1.0);",Lh=`
  vec4 bGTEZero = vec4(greaterThanEqual(b, vec4(0.)));
  return (bGTEZero * a) + ((vec4(1.0) - bGTEZero) * (a * (b + vec4(1.0))));
`,Bh=e=>{const{inputs:n,backend:t}=e,{dy:a,y:r}=n,s=$().getBool("WEBGL_PACK_BINARY_OPERATIONS")?new Be(Lh,a.shape,r.shape):new $e(_h,a.shape,r.shape);return t.runWebGLProgram(s,[a,r],a.dtype)},Vh={kernelName:Rr,backendName:"webgl",kernelFunc:Bh};C();var Uh=`
  return vec4(equal(a, b));
`,Wh="return float(a == b);",Mh=V({opSnippet:Wh,packedOpSnippet:Uh,dtype:"bool",cpuKernelImpl:bl}),Gh={kernelName:jo,backendName:"webgl",kernelFunc:Mh};C();var zh=`
  // Error function is calculated approximately with elementary function.
  // See "Handbook of Mathematical Functions with Formulas,
  // Graphs, and Mathematical Tables", Abramowitz and Stegun.
  float p = ${Yr};
  float a1 = ${Bs};
  float a2 = ${Ks};
  float a3 = ${Br};
  float a4 = ${ts};
  float a5 = ${gi};

  float sign = sign(x);
  x = abs(x);
  float t = 1.0 / (1.0 + p * x);
  return sign * (1.0 - (((((a5*t + a4)*t) + a3)*t + a2)*t + a1)*t*exp(-x*x));
`,Hh=F({opSnippet:zh}),Xh={kernelName:"Erf",backendName:"webgl",kernelFunc:Hh};C();var Kh=Ve+`
  return exp(x);
`,jh=`
  vec4 result = exp(x);
  bvec4 isNaN = isnan(x);
  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,rr=F({opSnippet:Kh,packedOpSnippet:jh,cpuKernelImpl:Rl,dtype:"float32"}),qh={kernelName:"Exp",backendName:"webgl",kernelFunc:rr};C();function Bt(e){const{inputs:n,attrs:t,backend:a}=e,{dim:r}=t,{input:s}=n,o=s.shape.length,i=s.shape.slice();let u=r;return r<0&&(_(-(o+1)<=r,()=>`Axis must be in the interval [${-(o+1)}, ${o}]`),u=o+r+1),i.splice(u,0,1),S({inputs:{x:s},backend:a,attrs:{shape:i}})}var Yh={kernelName:$s,backendName:"webgl",kernelFunc:Bt};C();var En="return exp(x) - 1.0;",Qh=F({opSnippet:En,packedOpSnippet:En,cpuKernelImpl:yl}),Zh={kernelName:_r,backendName:"webgl",kernelFunc:Qh},kn=class{constructor(e,n,t){this.variableNames=["real","imag"];const a=n[1];this.outputShape=n;const r=t?`2.0 * ${Math.PI}`:`-2.0 * ${Math.PI}`,s=t?`${a}.0`:"1.0";let o;if(e==="real")o="return real * expR - imag * expI;";else if(e==="imag")o="return real * expI + imag * expR;";else throw new Error(`FFT component must be either "real" or "imag", got ${e}.`);this.userCode=`
      const float exponentMultiplier = ${r};

      float unaryOpComplex(float real, float expR, float imag, float expI) {
        ${o}
      }

      float mulMatDFT(int batch, int index) {
        float indexRatio = float(index) / float(${a});
        float exponentMultiplierTimesIndexRatio =
            exponentMultiplier * indexRatio;

        float result = 0.0;

        for (int i = 0; i < ${a}; i++) {
          // x = (-2|2 * PI / N) * index * i;
          float x = exponentMultiplierTimesIndexRatio * float(i);
          float expR = cos(x);
          float expI = sin(x);
          float real = getReal(batch, i);
          float imag = getImag(batch, i);

          result +=
              unaryOpComplex(real, expR, imag, expI) / ${s};
        }

        return result;
      }

      void main() {
        ivec2 coords = getOutputCoords();
        setOutput(mulMatDFT(coords[0], coords[1]));
      }
    `}};C();function sr(e,n,t){const a=t.texData.get(e.dataId),r=E(e.shape),s=e.shape[e.shape.length-1],o=r/s,i=S({inputs:{x:e},backend:t,attrs:{shape:[o,s]}}),u=i.shape,l=new kn("real",u,n),c=new kn("imag",u,n),d=[{dataId:a.complexTensorInfos.real.dataId,dtype:a.complexTensorInfos.real.dtype,shape:u},{dataId:a.complexTensorInfos.imag.dataId,dtype:a.complexTensorInfos.imag.dtype,shape:u}],p=t.runWebGLProgram(l,d,"float32"),h=t.runWebGLProgram(c,d,"float32"),f=fe({inputs:{real:p,imag:h},backend:t});t.disposeIntermediateTensorInfo(p),t.disposeIntermediateTensorInfo(h);const g=S({inputs:{x:f},backend:t,attrs:{shape:e.shape}});return t.disposeIntermediateTensorInfo(i),t.disposeIntermediateTensorInfo(f),g}C();function Jh(e){const{inputs:n,backend:t}=e,{input:a}=n;return sr(a,!1,t)}var ef={kernelName:"FFT",backendName:"webgl",kernelFunc:Jh},tf=class{constructor(e,n){this.outputShape=[],this.customUniforms=[{name:"value",type:"float"}],this.variableNames=["x"],this.outputShape=e,this.userCode=`
      void main() {
        // Input can be obtained from uniform value.
        setOutput(value);
      }
    `}};C();function nt(e){const{backend:n,attrs:t}=e,{shape:a,value:r}=t;let{dtype:s}=t;if(s=s||Si(r),s==="string"){const o=vr(s,E(a));return o.fill(r),n.makeTensorInfo(a,s,o)}else{const o=new tf(a,r),i=[[r]];return n.runWebGLProgram(o,[],s,i)}}var nf={kernelName:os,backendName:"webgl",kernelFunc:nt},af=class{constructor(e){this.variableNames=["Image"],this.outputShape=[];const n=e[2];this.outputShape=e,this.userCode=`
        void main() {
          ivec4 coords = getOutputCoords();
          int x = coords[2];

          int coordX = ${n} - x - 1;
          float outputValue;
          if(coordX >= 0 && coordX < ${n}) {
            outputValue = getImage(coords[0], coords[1], coordX, coords[3]);
          } else {
            outputValue = getImage(coords[0], coords[1], coords[2], coords[3]);
          }
          setOutput(outputValue);
        }
    `}};C();var rf={kernelName:Is,backendName:"webgl",kernelFunc:({inputs:e,backend:n})=>{const{image:t}=e,a=n,r=new af(t.shape);return a.runWebGLProgram(r,[t],t.dtype)}};C();var On="return floor(x);",sf=F({opSnippet:On,packedOpSnippet:On,cpuKernelImpl:Sl}),of={kernelName:tu,backendName:"webgl",kernelFunc:sf};C();var uf=`
  float s = sign(a) * sign(b);
  int ia = round(a);
  int ib = round(b);
  if (ib != 0) {
    // Windows (D3D) wants guaranteed non-zero int division at compile-time.
    return float(idiv(ia, ib, s));
  } else {
    return NAN;
  }
`,lf=`
  ivec4 ia = round(a);
  ivec4 ib = round(b);
  bvec4 cond = notEqual(ib, ivec4(0));
  ivec4 result = ivec4(0);
  vec4 s = sign(a) * sign(b);

  // Windows (D3D) wants guaranteed non-zero int division at compile-time.
  if (cond[0]) {
    result[0] = idiv(ia[0], ib[0], s[0]);
  }
  if (cond[1]) {
    result[1] = idiv(ia[1], ib[1], s[1]);
  }
  if (cond[2]) {
    result[2] = idiv(ia[2], ib[2], s[2]);
  }
  if (cond[3]) {
    result[3] = idiv(ia[3], ib[3], s[3]);
  }
  return vec4(result);
`,cf=V({opSnippet:uf,packedOpSnippet:lf,dtype:"int32"}),df={kernelName:Sr,backendName:"webgl",kernelFunc:cf},pf=class{constructor(e){this.variableNames=["A"];const n=G(),[t,a]=e;this.outputShape=e,this.userCode=`
      void main() {
        ivec3 coords = getOutputCoords();
        int texR = coords[0];
        int texC = coords[1];
        int depth = coords[2];
        vec2 uv = (vec2(texC, texR) + halfCR) / vec2(${a}.0, ${t}.0);

        vec4 values = ${n.texture2D}(A, uv);
        float value;
        if (depth == 0) {
          value = values.r;
        } else if (depth == 1) {
          value = values.g;
        } else if (depth == 2) {
          value = values.b;
        } else if (depth == 3) {
          value = values.a;
        }

        setOutput(floor(value * 255.0 + 0.5));
      }
    `}},hf=class{constructor(e){this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0;const n=G(),[t,a]=e;this.outputShape=e,this.userCode=`
      void main() {
        ivec3 coords = getOutputCoords();
        int texR = coords[0];
        int texC = coords[1];
        int depth = coords[2];

        vec4 result = vec4(0.);

        for(int row=0; row<=1; row++) {
          for(int col=0; col<=1; col++) {
            texC = coords[1] + row;
            depth = coords[2] + col;

            vec2 uv = (vec2(texC, texR) + halfCR) /
                       vec2(${a}.0, ${t}.0);
            vec4 values = ${n.texture2D}(A, uv);
            float value;
            if (depth == 0) {
              value = values.r;
            } else if (depth == 1) {
              value = values.g;
            } else if (depth == 2) {
              value = values.b;
            } else if (depth == 3) {
              value = values.a;
            }

            result[row * 2 + col] = floor(value * 255.0 + 0.5);
          }
        }

        ${n.output} = result;
      }
    `}};C();var ff={kernelName:Gs,backendName:"webgl",kernelFunc:xf},Ne,Et=$().getBool("CANVAS2D_WILL_READ_FREQUENTLY_FOR_GPU");function xf(e){const{inputs:n,backend:t,attrs:a}=e;let{pixels:r}=n;const{numChannels:s}=a,o=typeof HTMLVideoElement<"u"&&r instanceof HTMLVideoElement,i=typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement,[u,l]=o?[r.videoWidth,r.videoHeight]:[r.width,r.height],c=[l,u],d=[l,u,s];if(i||o){const g=$().getBool("CANVAS2D_WILL_READ_FREQUENTLY_FOR_GPU");(Ne==null||g!==Et)&&(Et=g,Ne=document.createElement("canvas").getContext("2d",{willReadFrequently:Et})),Ne.canvas.width=u,Ne.canvas.height=l,Ne.drawImage(r,0,0,u,l),r=Ne.canvas}const p=t.makeTensorInfo(c,"int32");t.texData.get(p.dataId).usage=Q.PIXELS,t.gpgpu.uploadPixelDataToTexture(t.getTexture(p.dataId),r);const h=$().getBool("WEBGL_PACK")?new hf(d):new pf(d),f=t.runWebGLProgram(h,[p],"int32");return t.disposeData(p.dataId),f}C();function mf(e){const{inputs:n,backend:t,attrs:a}=e,{x:r,filter:s,bias:o,preluActivationWeights:i}=n,{strides:u,pad:l,dataFormat:c,dilations:d,dimRoundingMode:p,activation:h,leakyreluAlpha:f}=a,g=vt(c),x=de(r.shape,s.shape,u,d,l,p,!1,g);let m;const v=[],R=o!=null,b=i!=null,y=h==="leakyrelu",I=()=>{const k=[r,s],A=(O,D)=>{if(D==="NCHW"&&O.shape.length===1&&O.shape[0]!==1){const z=S({inputs:{x:O},backend:t,attrs:{shape:[O.shape[0],1,1]}});return v.push(z),z}return O};if(R&&k.push(A(o,c)),b&&k.push(A(i,c)),y){const O=t.makeTensorInfo([],"float32",Ze(f,"float32"));k.push(O),v.push(O)}return k};if(x.filterHeight===1&&x.filterWidth===1&&x.dilationHeight===1&&x.dilationWidth===1&&x.strideHeight===1&&x.strideWidth===1&&(x.padInfo.type==="SAME"||x.padInfo.type==="VALID"))m=Ja({x:r,filter:s,convInfo:x,backend:t,bias:o,activation:h,preluActivationWeights:i,leakyreluAlpha:f});else if(x.strideWidth<=2&&g==="channelsLast"&&$().getBool("WEBGL_EXP_CONV")){const k=h?Ke(h,!0):null,A=new Za(x,R,k,b,y),O=[[x.padInfo.top,x.padInfo.left],[x.strideHeight,x.strideWidth],[x.dilationHeight,x.dilationWidth],[x.inHeight,x.inWidth]],D=I();m=t.runWebGLProgram(A,D,"float32",O)}else if($().getBool("WEBGL_CONV_IM2COL"))m=er({x:r,filter:s,convInfo:x,backend:t,bias:o,activation:h,preluActivationWeights:i,leakyreluAlpha:f});else{const k=h?Ke(h,!1):null,A=new Qa(x,R,k,b,y),O=I();m=t.runWebGLProgram(A,O,"float32")}const N=S({inputs:{x:m},backend:t,attrs:{shape:x.outShape}});return v.push(m),v.forEach(k=>t.disposeIntermediateTensorInfo(k)),N}var gf={kernelName:Vs,backendName:"webgl",kernelFunc:mf};C();function Cf(e){const{inputs:n,backend:t,attrs:a}=e,{x:r,filter:s,bias:o,preluActivationWeights:i}=n,{strides:u,pad:l,dilations:c,dimRoundingMode:d,activation:p,leakyreluAlpha:h}=a,f=[];let g=c;g==null&&(g=[1,1]),_(Qe(u,g),()=>`Error in depthwiseConv2d: Either strides or dilations must be 1. Got strides ${u} and dilations '${g}'`);const x=de(r.shape,s.shape,u,g,l,d,!0),m=$().getBool("WEBGL_PACK_DEPTHWISECONV")&&x.strideWidth<=2&&x.outChannels/x.inChannels===1,v=p?Ke(p,m):null,R=[r,s],b=o!=null,y=i!=null,I=p==="leakyrelu";if(b&&R.push(o),y&&R.push(i),I){const O=t.makeTensorInfo([],"float32",Ze(h,"float32"));R.push(O),f.push(O)}let N;m?N=new ar(x,b,v,y,I):N=new nr(x,b,v,y,I);const k=[[x.padInfo.top,x.padInfo.left],[x.strideHeight,x.strideWidth],[x.dilationHeight,x.dilationWidth],[x.inHeight,x.inWidth]],A=t.runWebGLProgram(N,R,"float32",k);return f.forEach(O=>t.disposeIntermediateTensorInfo(O)),A}var vf={kernelName:js,backendName:"webgl",kernelFunc:Cf},$f=class{constructor(e,n,t,a){this.sliceDim=e,this.strides=n,this.paramsShape=a,this.variableNames=["x","indices"],this.outputShape=t;const r=P(t.length);let s=`
    int index;`;for(let o=0;o<this.sliceDim;o++)s+=`
          index = round(getIndices(coords[0], ${o}));
          out_of_bounds = out_of_bounds || index < 0;
          out_of_bounds = out_of_bounds || index >= ${this.paramsShape[o]};
          flattenIndex += index * ${this.strides[o]};`;this.userCode=`
         void main() {
          ${r} coords = getOutputCoords();
          int flattenIndex = 0;
          bool out_of_bounds = false;

          ${s}

          setOutput(out_of_bounds ? 0.0 : getX(flattenIndex, coords[1]));
        }
      `}};C();function bf(e){const{inputs:n,backend:t}=e,{params:a,indices:r}=n,s=r.shape,o=s[s.length-1],i=E(a.shape),[u,l,c,d]=vs(a,r),p=S({inputs:{x:r},backend:t,attrs:{shape:[l,o]}}),h=S({inputs:{x:a},backend:t,attrs:{shape:[E(a.shape)/c,c]}});if(t.shouldExecuteOnCPU([a,r])||a.dtype==="string"){const m=t.readSync(r.dataId),v=t.bufferSync(a),R=Tl(m,v,a.dtype,l,o,c,d,a.shape,i);return t.makeTensorInfo(u,a.dtype,R.values)}const f=new $f(o,d,[l,c],a.shape),g=t.runWebGLProgram(f,[h,p],h.dtype),x=S({inputs:{x:g},backend:t,attrs:{shape:u}});return t.disposeIntermediateTensorInfo(p),t.disposeIntermediateTensorInfo(h),t.disposeIntermediateTensorInfo(g),x}var Rf={kernelName:Vr,backendName:"webgl",kernelFunc:bf},yf=class{constructor(e,n){this.variableNames=["A","indices"],this.outputShape=n,this.rank=n.length;const t=P(this.rank),a=Sf(e,2);this.userCode=`
      void main() {
        ${t} resRC = getOutputCoords();
        int index = int(getIndices(resRC.x, resRC.z));
        float inBounds = (index >= 0) && (index < ${e[2]}) ? 1.0 : 0.0;
        setOutput(inBounds * getA(${a}));
      }
    `}};function Sf(e,n){const t=["resRC.x","resRC.y","resRC.z","resRC.w"],a=[];for(let r=0;r<e.length;r++)r===2?a.push("index"):a.push(`${t[r]}`);return a.join()}C();function or(e){const{inputs:n,backend:t,attrs:a}=e,{x:r,indices:s}=n,{axis:o,batchDims:i}=a,u=j(o,r.shape)[0];if($().get("DEBUG")){const v=t.readSync(s.dataId),R=r.shape[u];for(let b=0;b<v.length;++b){const y=v[b];_(y<=R-1&&y>=0,()=>`GatherV2: the index value ${y} is not in [0, ${R-1}]`)}}const l=Ii(r,s,u,i),c=E(s.shape),d=[],p=S({inputs:{x:r},backend:t,attrs:{shape:[l.batchSize,l.outerSize,l.dimSize,l.sliceSize]}}),h=S({inputs:{x:s},backend:t,attrs:{shape:[l.batchSize,c/l.batchSize]}});d.push(p),d.push(h);const f=[l.batchSize,l.outerSize,c/l.batchSize,l.sliceSize];if(t.shouldExecuteOnCPU([r,s])||r.dtype==="string"){const v=t.bufferSync(h),R=t.bufferSync(p),b=wl(R,v,f);return d.forEach(y=>t.disposeIntermediateTensorInfo(y)),t.makeTensorInfo(l.outputShape,b.dtype,b.values)}const g=new yf(p.shape,f),x=t.runWebGLProgram(g,[p,h],p.dtype);d.push(x);const m=S({inputs:{x},backend:t,attrs:{shape:l.outputShape}});return d.forEach(v=>t.disposeIntermediateTensorInfo(v)),m}var Tf={kernelName:ns,backendName:"webgl",kernelFunc:or};C();var wf="return float(a > b);",If=`
  return vec4(greaterThan(a, b));
`,Nf=V({opSnippet:wf,packedOpSnippet:If,cpuKernelImpl:Il,dtype:"bool"}),Ef={kernelName:Ci,backendName:"webgl",kernelFunc:Nf};C();var kf="return float(a >= b);",Of=`
  return vec4(greaterThanEqual(a, b));
`,Af=V({opSnippet:kf,packedOpSnippet:Of,dtype:"bool",cpuKernelImpl:Nl}),Ff={kernelName:Qr,backendName:"webgl",kernelFunc:Af};C();function Pf(e){const{inputs:n,backend:t}=e,{input:a}=n;return sr(a,!0,t)}var Df={kernelName:no,backendName:"webgl",kernelFunc:Pf};C();var _f="return float(!isnan(x) && !isinf(x));",Lf=F({opSnippet:_f,dtype:"bool"}),Bf={kernelName:Ss,backendName:"webgl",kernelFunc:Lf};C();var Vf="return float(isinf(x));",Uf=F({opSnippet:Vf,dtype:"bool"}),Wf={kernelName:gr,backendName:"webgl",kernelFunc:Uf};C();var Mf="return float(isnan(x));",Gf=F({opSnippet:Mf,dtype:"bool"}),zf={kernelName:Oo,backendName:"webgl",kernelFunc:Gf};C();var Hf="return float(a < b);",Xf=`
  return vec4(lessThan(a, b));
`,Kf=V({opSnippet:Hf,packedOpSnippet:Xf,cpuKernelImpl:El,dtype:"bool"}),jf={kernelName:zo,backendName:"webgl",kernelFunc:Kf};C();var qf="return float(a <= b);",Yf=`
  return vec4(lessThanEqual(a, b));
`,Qf=V({opSnippet:qf,packedOpSnippet:Yf,cpuKernelImpl:kl,dtype:"bool"}),Zf={kernelName:xo,backendName:"webgl",kernelFunc:Qf};C();function Jf(e){const{backend:n,attrs:t}=e,{start:a,stop:r,num:s}=t,o=Ol(a,r,s);return n.makeTensorInfo([o.length],"float32",o)}var ex={kernelName:pi,backendName:"webgl",kernelFunc:Jf};C();var tx=Ve+`
  return x < 0.0 ? 0./0. : log(x);
`,nx=`
  vec4 result = log(x);
  bvec4 isNaN = isnan(x);
  result.r = isNaN.r ? x.r : (x.r < 0.0 ? 0./0. : result.r);
  result.g = isNaN.g ? x.g : (x.g < 0.0 ? 0./0. : result.g);
  result.b = isNaN.b ? x.b : (x.b < 0.0 ? 0./0. : result.b);
  result.a = isNaN.a ? x.a : (x.a < 0.0 ? 0./0. : result.a);
  return result;
`,ax=F({opSnippet:tx,packedOpSnippet:nx,cpuKernelImpl:Al}),rx={kernelName:"Log",backendName:"webgl",kernelFunc:ax};C();var sx=Ve+`
  return log(1.0 + x);
`,ox=F({opSnippet:sx}),ix={kernelName:So,backendName:"webgl",kernelFunc:ox};C();var ux="return float(a >= 1.0 && b >= 1.0);",lx=`
  return vec4(
    vec4(greaterThanEqual(a, vec4(1.0))) *
    vec4(greaterThanEqual(b, vec4(1.0))));
`,cx=V({opSnippet:ux,packedOpSnippet:lx,dtype:"bool"}),dx={kernelName:ei,backendName:"webgl",kernelFunc:cx};C();var px="return float(!(x >= 1.0));",hx=F({opSnippet:px}),fx={kernelName:_i,backendName:"webgl",kernelFunc:hx};C();var xx="return float(a >= 1.0 || b >= 1.0);",mx=`
  return min(
    vec4(greaterThanEqual(a, vec4(1.0))) +
    vec4(greaterThanEqual(b, vec4(1.0))),
    vec4(1.0));
`,gx=V({opSnippet:xx,packedOpSnippet:mx,dtype:"bool"}),Cx={kernelName:Io,backendName:"webgl",kernelFunc:gx},vx=class{constructor(e,n,t,a,r){this.variableNames=["x"],this.outputShape=[];const s=n,o=e[3]-1;this.outputShape=e;let i;const u=`float(${t}) + float(${a}) * sum`;r===.5?i=`inversesqrt(${u})`:r===1?i=`1.0/(${u})`:i=`exp(log(${u}) * float(-${r}));`,this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int r = coords[1];
        int c = coords[2];
        int d = coords[3];
        float x = getX(b, r, c, d);
        float sum = 0.0;
        for (int j = -${s}; j <= ${s}; j++) {
          int idx = d + j;
          if (idx >= 0 && idx <=  ${o}) {
            float z = getX(b, r, c, idx);
            sum += z * z;
          }
        }
        float val = x * ${i};
        setOutput(val);
      }
    `}},$x=class{constructor(e,n,t,a,r){this.variableNames=["x"],this.outputShape=[],this.packedInputs=!0,this.packedOutput=!0;const s=n,o=e[3]-1;this.outputShape=e;let i;const u=`float(${t}) + float(${a}) * sum`;r===.5?i=`inversesqrt(${u})`:r===1?i=`1.0/(${u})`:i=`exp(log(${u}) * float(-${r}));`,this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords.x;
        int r = coords.y;
        int c = coords.z;
        int d = coords.w;

        bool hasNextCol = d < ${this.outputShape[3]};
        bool hasNextRow = c < ${this.outputShape[2]};

        vec4 sum = vec4(0.);
        vec4 xFragAtOutputCoords = getX(b, r, c, d);

        vec4 xAtOutputCoords = vec4(
          getChannel(xFragAtOutputCoords, vec2(c, d)),
          hasNextCol ?
            getChannel(xFragAtOutputCoords, vec2(c, d + 1)) : 0.0,
          hasNextRow ?
            getChannel(xFragAtOutputCoords , vec2(c + 1, d)) : 0.0,
          (hasNextRow && hasNextCol) ?
            getChannel(xFragAtOutputCoords, vec2(c + 1, d + 1)) : 0.0
        );

        int firstChannel = d - ${s};
        vec2 cache = vec2(0.);
        if(firstChannel >= 0){
          vec4 firstChannelFrag = getX(b, r, c, firstChannel);
          cache.x = getChannel(firstChannelFrag, vec2(c, firstChannel));
            if(hasNextRow){
              cache.y = getChannel(firstChannelFrag, vec2(c + 1, firstChannel));
            }
        }

        ivec2 depth = ivec2(d, d + 1);
        for (int j = - ${s}; j <= ${s}; j++) {
          ivec2 idx = depth + j;
          bvec2 aboveLowerBound = greaterThanEqual(idx, ivec2(0));
          bvec2 belowUpperBound = lessThanEqual(idx, ivec2(${o}));

          bool depthInRange = aboveLowerBound.x && belowUpperBound.x;
          bool depthPlusOneInRange = aboveLowerBound.y && belowUpperBound.y;

          if(depthInRange || depthPlusOneInRange){
            vec4 z = vec4(0.);
            vec4 xFragAtCurrentDepth;
            z.xz = cache.xy;
            if(depthPlusOneInRange && hasNextCol){
              xFragAtCurrentDepth = idx.y != d ?
                getX(b, r, c, idx.y) : xFragAtOutputCoords;
              z.y = getChannel(xFragAtCurrentDepth, vec2(c, idx.y));
              if(hasNextRow){
                z.w = getChannel(xFragAtCurrentDepth, vec2(c + 1, idx.y));
              }
            }
            cache.xy = z.yw;
            sum += z * z;
          }
        }
        vec4 result = xAtOutputCoords * ${i};
        setOutput(result);
      }
    `}};C();var bx=e=>{const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{depthRadius:s,bias:o,alpha:i,beta:u}=a,l=$().getBool("WEBGL_PACK_NORMALIZATION")?new $x(r.shape,s,o,i,u):new vx(r.shape,s,o,i,u);return t.runWebGLProgram(l,[r],r.dtype)},Rx={kernelName:"LRN",backendName:"webgl",kernelFunc:bx},yx=class{constructor(e,n,t,a,r){this.variableNames=["inputImage","outputImage","dy"],this.outputShape=[],this.outputShape=e,this.depth=e[3],this.depthRadius=n,this.bias=t,this.alpha=a,this.beta=r,this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int r = coords[1];
        int c = coords[2];

        float result = 0.0;
        for (int d = 0; d < ${this.depth}; ++d) {
          int depthBegin = int(max(0.0, float(d - ${n})));
          int depthEnd = int(min(float(${this.depth}),
              float(d + ${n} + 1)));

          const int MIN_DEPTH_BEGIN = 0;
          const int MAX_DEPTH_END = ${this.depth};

          float norm = 0.0;
          for (int k = MIN_DEPTH_BEGIN; k < MAX_DEPTH_END; ++k) {
            if (k < depthBegin){
              continue;
            }
            else if (k >= depthBegin && k < depthEnd) {
              norm += getInputImage(b, r, c, k) * getInputImage(b, r, c, k);
            }
            else {
              break;
            }
          }

          norm = float(${a}) * norm + float(${t});

          for(int k = MIN_DEPTH_BEGIN; k < MAX_DEPTH_END; ++k){
            if (k < depthBegin){
              continue;
            }
            else if (k >= depthBegin && k < depthEnd){
              float dyi = -2.0 * float(${a})
                * float(${r})
                * getInputImage(b, r, c, k) * getOutputImage(b, r, c, d)
                / norm;
              if (k == d) {
                dyi += pow(norm, -1.0 * ${r});
              }
              if (k == coords[3]) {
                dyi *= getDy(b, r, c, d);
                result += dyi;
              }
            }
            else {
              break;
            }
          }
      }
      setOutput(result);
      }
    `}};C();var Sx=e=>{const{inputs:n,backend:t,attrs:a}=e,{x:r,y:s,dy:o}=n,{depthRadius:i,bias:u,alpha:l,beta:c}=a,d=new yx(r.shape,i,u,l,c);return t.runWebGLProgram(d,[r,s,o],r.dtype)},Tx={kernelName:ii,backendName:"webgl",kernelFunc:Sx};C();function wx(e,n,t,a){const r=E(n),s=E(e.shape)/r,o=S({inputs:{x:e},attrs:{shape:[s,r]},backend:a}),i=Te(o,e.dtype,"max",a),u=S({inputs:{x:i},attrs:{shape:t},backend:a});return a.disposeIntermediateTensorInfo(o),a.disposeIntermediateTensorInfo(i),u}C();function ir(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{reductionIndices:s,keepDims:o}=a,i=r.shape.length,u=j(s,r.shape);let l=u;const c=ae(l,i),d=c!=null,p=t.shouldExecuteOnCPU([r]);let h=r;if(d){if(p){const v=t.texData.get(h.dataId).values,R=new Array(i);for(let I=0;I<R.length;I++)R[I]=r.shape[c[I]];const b=tn(v,r.shape,r.dtype,c,R);h=t.makeTensorInfo(R,r.dtype);const y=t.texData.get(h.dataId);y.values=b}else h=Rt(r,c,t);l=re(l.length,i)}oe("max",l,i);const[f,g]=pe(h.shape,l);let x=f;o&&(x=he(f,u));let m;if(p){const v=t.texData.get(h.dataId).values,R=Fl(v,E(g),x,r.dtype);m=t.makeTensorInfo(x,r.dtype);const b=t.texData.get(m.dataId);b.values=R}else m=wx(h,g,x,t);return d&&t.disposeIntermediateTensorInfo(h),m}var Ix={kernelName:"Max",backendName:"webgl",kernelFunc:ir};C();var Nx=nn+`
  return max(a, b);
`,Ex=`
  vec4 result = vec4(max(a, b));
  bvec4 isNaNA = isnan(a);
  bvec4 isNaNB = isnan(b);
  bvec4 isNaN = bvec4(isNaNA.x || isNaNB.x, isNaNA.y || isNaNB.y, isNaNA.z || isNaNB.z, isNaNA.w || isNaNB.w);
  `+Se+`
  return result;
`,kx=V({opSnippet:Nx,packedOpSnippet:Ex,cpuKernelImpl:Pl}),Ox={kernelName:Vi,backendName:"webgl",kernelFunc:kx};C();function Ax(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n;Fe(r,"maxPool");const{filterSize:s,strides:o,pad:i,dimRoundingMode:u}=a,l=1;_(Qe(o,l),()=>`Error in maxPool: Either strides or dilations must be 1. Got strides ${o} and dilations '${l}'`);const c=Ye(r.shape,s,o,l,i,u);if(c.filterWidth===1&&c.filterHeight===1&&H(c.inShape,c.outShape))return K({inputs:{x:r},backend:t});const d=new je(c,"max",!1);return t.runWebGLProgram(d,[r],r.dtype)}var Fx={kernelName:xi,backendName:"webgl",kernelFunc:Ax};C();function Px(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{filterSize:s,strides:o,pad:i,dataFormat:u,dimRoundingMode:l}=a,c=$t(r.shape,s,o,[1,1,1],i,l,u),d=new rn(c,"max",!1);return t.runWebGLProgram(d,[r],r.dtype)}var Dx={kernelName:ri,backendName:"webgl",kernelFunc:Px},_x=class{constructor(e){this.variableNames=["dy","maxPos"],this.outputShape=e.inShape;const n=e.strideHeight,t=e.strideWidth,a=e.dilationHeight,r=e.effectiveFilterHeight,s=e.effectiveFilterWidth,o=r-1-e.padInfo.top,i=s-1-e.padInfo.left,u=r*s-1;this.userCode=`
      const ivec2 pads = ivec2(${o}, ${i});

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];

        ivec2 dyRCCorner = coords.yz - pads;
        int dyRCorner = dyRCCorner.x;
        int dyCCorner = dyRCCorner.y;

        // Convolve dy(?, ?, d) with pos mask(:, :, d) to get dx(xR, xC, d).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        for (int wR = 0; wR < ${r};
          wR += ${a}) {
          float dyR = float(dyRCorner + wR) / ${n}.0;

          if (dyR < 0.0 || dyR >= ${e.outHeight}.0 || fract(dyR) > 0.0) {
            continue;
          }
          int idyR = int(dyR);

          for (int wC = 0; wC < ${s}; wC++) {
            float dyC = float(dyCCorner + wC) / ${t}.0;

            if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                fract(dyC) > 0.0) {
              continue;
            }
            int idyC = int(dyC);

            float dyValue = getDy(b, idyR, idyC, d);
            int maxPosValue = ${u} - int(getMaxPos(b, idyR, idyC, d));

            // Get the current value, check it against the value from the
            // position matrix.
            int curPosValue = wR * ${s} + wC;
            float mask = float(maxPosValue == curPosValue ? 1.0 : 0.0);

            dotProd += dyValue * mask;
          }
        }
        setOutput(dotProd);
      }
    `}},Lx=class{constructor(e){this.variableNames=["dy","maxPos"],this.outputShape=e.inShape;const n=e.strideDepth,t=e.strideHeight,a=e.strideWidth,r=e.dilationDepth,s=e.dilationHeight,o=e.dilationWidth,i=e.effectiveFilterDepth,u=e.effectiveFilterHeight,l=e.effectiveFilterWidth,c=i-1-e.padInfo.front,d=u-1-e.padInfo.top,p=l-1-e.padInfo.left,h=i*u*l-1;this.userCode=`
      const ivec3 pads = ivec3(${c}, ${d}, ${p});

      void main() {
        ivec5 coords = getOutputCoords();
        int batch = coords.x;
        int ch = coords.u;

        ivec3 dyCorner = ivec3(coords.y, coords.z, coords.w) - pads;
        int dyDCorner = dyCorner.x;
        int dyRCorner = dyCorner.y;
        int dyCCorner = dyCorner.z;

        // Convolve dy(?, ?, ?, ch) with pos mask(:, :, :, d) to get
        // dx(xD, xR, xC, ch).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;

        for (int wD = 0; wD < ${i};
           wD += ${r}) {
          float dyD = float(dyDCorner + wD) / ${n}.0;

          if (dyD < 0.0 || dyD >= ${e.outDepth}.0 || fract(dyD) > 0.0) {
            continue;
          }
          int idyD = int(dyD);

          for (int wR = 0; wR < ${u};
              wR += ${s}) {
            float dyR = float(dyRCorner + wR) / ${t}.0;

            if (dyR < 0.0 || dyR >= ${e.outHeight}.0 ||
                fract(dyR) > 0.0) {
              continue;
            }
            int idyR = int(dyR);

            for (int wC = 0; wC < ${l};
                wC += ${o}) {
              float dyC = float(dyCCorner + wC) / ${a}.0;

              if (dyC < 0.0 || dyC >= ${e.outWidth}.0 ||
                  fract(dyC) > 0.0) {
                continue;
              }
              int idyC = int(dyC);

              float dyValue = getDy(batch, idyD, idyR, idyC, ch);
              int maxPosValue = ${h} -
                  int(getMaxPos(batch, idyD, idyR, idyC, ch));

              // Get the current value, check it against the value from the
              // position matrix.
              int curPosValue =
                  wD * ${u} * ${l} +
                  wR * ${l} + wC;
              float mask = float(maxPosValue == curPosValue ? 1.0 : 0.0);

              dotProd += dyValue * mask;
            }
          }
        }
        setOutput(dotProd);
      }
    `}};C();function Bx(e){const{inputs:n,backend:t,attrs:a}=e,{dy:r,input:s}=n,o=s,{filterSize:i,strides:u,pad:l,dimRoundingMode:c}=a,d=$t(o.shape,i,u,[1,1,1],l,c),p=new rn(d,"max",!0),h=t.runWebGLProgram(p,[o],o.dtype),f=new Lx(d),g=t.runWebGLProgram(f,[r,h],o.dtype);return t.disposeIntermediateTensorInfo(h),g}var Vx={kernelName:Vo,backendName:"webgl",kernelFunc:Bx};C();function Ux(e){const{inputs:n,backend:t,attrs:a}=e,{dy:r,input:s,output:o}=n,i=s;Fe([s,o],"maxPoolGrad");const{filterSize:u,strides:l,pad:c,dimRoundingMode:d}=a,p=Ye(i.shape,u,l,1,c,d),h=new je(p,"max",!0),f=t.runWebGLProgram(h,[i],i.dtype),g=new _x(p),x=t.runWebGLProgram(g,[r,f],i.dtype);return t.disposeIntermediateTensorInfo(f),x}var Wx={kernelName:_o,backendName:"webgl",kernelFunc:Ux};function Mx(e,n,t,a){let r=new je(t,"max",!1);const s=a.runWebGLProgram(r,[e],"float32");return r=new je(t,"max",!0,!0,n),[s,a.runWebGLProgram(r,[e],"float32")]}C();var Gx={kernelName:po,backendName:"webgl",kernelFunc:({inputs:e,attrs:n,backend:t})=>{const{x:a}=e,{filterSize:r,strides:s,pad:o,includeBatchInIndex:i}=n,u=t;_(a.shape.length===4,()=>`Error in maxPool: input must be rank 4 but got rank ${a.shape.length}.`);const l=[1,1];_(Qe(s,l),()=>`Error in maxPool: Either strides or dilations must be 1. Got strides ${s} and dilations '${l}'`);const c=Ye(a.shape,r,s,l,o),[d,p]=Mx(a,i,c,u);return[d,p]}};C();function zx(e,n,t,a){const r=E(n),s=E(e.shape)/r,o=S({inputs:{x:e},attrs:{shape:[s,r]},backend:a}),i=Te(o,"float32","mean",a),u=S({inputs:{x:i},attrs:{shape:t},backend:a});return a.disposeIntermediateTensorInfo(o),a.disposeIntermediateTensorInfo(i),u}C();var Hx={kernelName:Zi,backendName:"webgl",kernelFunc:({inputs:e,attrs:n,backend:t})=>{const{x:a}=e,{keepDims:r,axis:s}=n,o=t,i=a.shape.length,u=j(s,a.shape);let l=u;const c=ae(l,i),d=c!=null,p=o.shouldExecuteOnCPU([a]),h=[];let f=a;if(d){if(p){const R=o.texData.get(f.dataId).values,b=new Array(i);for(let N=0;N<b.length;N++)b[N]=a.shape[c[N]];const y=tn(R,a.shape,a.dtype,c,b);f=o.makeTensorInfo(b,a.dtype);const I=o.texData.get(f.dataId);I.values=y}else f=Rt(a,c,o);h.push(f),l=re(l.length,i)}oe("sum",l,i);const[g,x]=pe(f.shape,l);let m=g;r&&(m=he(g,u));const v=zx(f,x,m,o);for(const R of h)o.disposeIntermediateTensorInfo(R);return v}};C();function Xx(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{axis:s,keepDims:o}=a,i=r.shape.length,u=j(s,r.shape);let l=u;const c=ae(l,i);let d=r;c!=null&&(d=M({inputs:{x:r},backend:t,attrs:{perm:c}}),l=re(l.length,r.shape.length)),oe("min",l,i);const[p,h]=pe(d.shape,l),f=E(h),g=S({inputs:{x:d},backend:t,attrs:{shape:[-1,f]}}),x=Te(g,g.dtype,"min",t);let m;if(o){const v=he(p,u);m=S({inputs:{x},backend:t,attrs:{shape:v}})}else m=S({inputs:{x},backend:t,attrs:{shape:p}});return t.disposeIntermediateTensorInfo(g),t.disposeIntermediateTensorInfo(x),c!=null&&t.disposeIntermediateTensorInfo(d),m}var Kx={kernelName:"Min",backendName:"webgl",kernelFunc:Xx};C();var jx=nn+`
  return min(a, b);
`,qx=`
  vec4 result = vec4(min(a, b));
  bvec4 isNaNA = isnan(a);
  bvec4 isNaNB = isnan(b);
  bvec4 isNaN = bvec4(isNaNA.x || isNaNB.x, isNaNA.y || isNaNB.y, isNaNA.z || isNaNB.z, isNaNA.w || isNaNB.w);
  `+Se+`
  return result;
`,Yx=V({opSnippet:jx,packedOpSnippet:qx,cpuKernelImpl:Dl}),Qx={kernelName:Ki,backendName:"webgl",kernelFunc:Yx},Zx=class{constructor(e,n,t){this.variableNames=["x"],this.outputShape=n.map((l,c)=>l[0]+e[c]+l[1]);const a=e.length,r=P(a),s=n.map(l=>l[0]).join(","),o=n.map((l,c)=>l[0]+e[c]).join(","),i=["coords[0]","coords[1]","coords[2]","coords[3]"].slice(0,a),u=t==="reflect"?0:1;if(a===1){this.userCode=`
        int start = ${s};
        int end = ${o};

        void main() {
          int outC = getOutputCoords();
          if (outC < start) {
            outC = start * 2 - outC - ${u};
          } else if(outC >= end) {
            outC = (end - 1) * 2 - outC + ${u};
          }
          setOutput(getX(outC - start));
        }
      `;return}this.userCode=`
      ${r} start = ${r}(${s});
      ${r} end = ${r}(${o});

      void main() {
        ${r} outC = getOutputCoords();
        for (int i = 0; i < ${a}; i++) {
          if (outC[i] < start[i]) {
            outC[i] = start[i] * 2 - outC[i] - ${u};
          } else if(outC[i] >= end[i]) {
            outC[i] = (end[i] - 1) * 2 - outC[i] + ${u};
          }
        }
        ${r} coords = outC - start;
        setOutput(getX(${i}));
      }
    `}},Jx=class{constructor(e,n,t){this.variableNames=["x"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=n.map((h,f)=>h[0]+e[f]+h[1]);const a=e.length,r=P(a),s=n.map(h=>h[0]).join(","),o=n.map((h,f)=>h[0]+e[f]).join(","),i=W("rc",a),u=W("source",a),l=`${i[a-1]} < ${this.outputShape[a-1]}`,c=a===1?"source":`vec2(${u.slice(-2).join()})`,d=t==="reflect"?0:1;let p="";if(a===1){const h=`
        ${r} source = rc;
        if (source < start) {
          source = start * 2 - source - ${d};
        } else if (source >= end) {
          source = (end - 1) * 2 - source + ${d};
        }
        source -= start;
      `;p=`
        ${r} rc = outputLoc;
        ${h}
        result[0] = getChannel(getX(${u.join()}), ${c});
        ${i[a-1]} += 1;
        if(${l}) {
          ${h}
          result[1] = getChannel(getX(${u.join()}), ${c});
        }
      `}else{const h=`
        ${r} source = rc;
        ${r} lt = ${r}(lessThan(source, start));
        ${r} gte = ${r}(greaterThanEqual(source, end));
        ${r} orig = 1 - (lt + gte);
        source = orig * source +
                lt * (start * 2 - source - ${d}) +
                gte * ((end - 1) * 2 - source + ${d});
        source -= start;
      `;p=`
        ${r} rc = outputLoc;
        ${h}
        result[0] = getChannel(getX(${u.join()}), ${c});
        ${i[a-1]} += 1;
        if(${l}) {
          ${h}
          result[1] = getChannel(getX(${u.join()}), ${c});
        }
        rc = outputLoc;
        ${i[a-2]} += 1;
        if(${i[a-2]} < ${this.outputShape[a-2]}) {
          ${h}
          result[2] = getChannel(getX(${u.join()}), ${c});
          ${i[a-1]} += 1;
          if(${l}) {
            ${h}
            result[3] = getChannel(getX(${u.join()}), ${c});
          }
        }
      `}this.userCode=`
      const ${r} start = ${r}(${s});
      const ${r} end = ${r}(${o});

      void main() {
        ${r} outputLoc = getOutputCoords();
        vec4 result = vec4(0.);
        ${p}
        setOutput(result);
      }
    `}};C();var em=({inputs:e,backend:n,attrs:t})=>{const{x:a}=e,{paddings:r,mode:s}=t,o=$().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new Jx(a.shape,r,s):new Zx(a.shape,r,s);return n.runWebGLProgram(o,[a],a.dtype)},tm={kernelName:Os,backendName:"webgl",kernelFunc:em};C();var nm=`if (b == 0.0) return NAN;
  return mod(a, b);`,am=`
  vec4 result = mod(a, b);
  bvec4 isNaN = equal(b, vec4(0.0));
  `+Se+`
  return result;
`,rm=V({opSnippet:nm,packedOpSnippet:am}),sm={kernelName:"Mod",backendName:"webgl",kernelFunc:rm},om=class{constructor(e,n,t){this.variableNames=["probs"],this.customUniforms=[{name:"seed",type:"float"}],this.outputShape=[e,t],this.userCode=`
      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];

        float r = random(seed);
        float cdf = 0.0;

        for (int i = 0; i < ${n-1}; i++) {
          cdf += getProbs(batch, i);

          if (r < cdf) {
            setOutput(float(i));
            return;
          }
        }

        // If no other event happened, last event happened.
        setOutput(float(${n-1}));
      }
    `}};C();var im=`
if (a == b) {
  return 1.0;
};
return a / b;`,um=`
  // vec4 one = vec4(equal(a, b));
  // return one + (vec4(1.0) - one) * a / b;
  vec4 result = a / b;
  if(a.x == b.x) {
    result.x = 1.;
  }
  if(a.y == b.y) {
    result.y = 1.;
  }
  if(a.z == b.z) {
    result.z = 1.;
  }
  if(a.w == b.w) {
    result.w = 1.;
  }

  return result;
`,ur=V({opSnippet:im,packedOpSnippet:um,checkOutOfBounds:!0}),lm={kernelName:Us,backendName:"webgl",kernelFunc:ur};C();var An="return a - b;",lr=V({opSnippet:An,packedOpSnippet:An,supportsComplex:!0,cpuKernelImpl:nc}),cm={kernelName:"Sub",backendName:"webgl",kernelFunc:lr};C();function cr(e){const{inputs:n,backend:t,attrs:a}=e,{logits:r}=n,{dim:s}=a,o=j([s],r.shape),i=ir({inputs:{x:r},backend:t,attrs:{reductionIndices:o,keepDims:!1}}),u=he(i.shape,o),l=S({inputs:{x:i},backend:t,attrs:{shape:u}}),c=lr({inputs:{a:r,b:l},backend:t}),d=rr({inputs:{x:c},backend:t}),p=yt({inputs:{x:d},backend:t,attrs:{axis:o,keepDims:!1}}),h=S({inputs:{x:p},backend:t,attrs:{shape:u}}),f=ur({inputs:{a:d,b:h},backend:t});return t.disposeIntermediateTensorInfo(i),t.disposeIntermediateTensorInfo(l),t.disposeIntermediateTensorInfo(c),t.disposeIntermediateTensorInfo(d),t.disposeIntermediateTensorInfo(p),t.disposeIntermediateTensorInfo(h),f}var dm={kernelName:No,backendName:"webgl",kernelFunc:cr};C();function pm(e){const{inputs:n,backend:t,attrs:a}=e,{logits:r}=n,{numSamples:s,seed:o,normalized:i}=a,u=i?r:cr({inputs:{logits:r},backend:t,attrs:{dim:r.shape.length-1}}),l=u.shape[0],c=u.shape[1],d=new om(l,c,s),p=[[o]],h=t.runWebGLProgram(d,[u],"int32",p);return i||t.disposeIntermediateTensorInfo(u),h}var hm={kernelName:Mi,backendName:"webgl",kernelFunc:pm};C();var fm=ee+`
  return -x;
`,xm=`
  vec4 result = -x;
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`;function mm(e){const{inputs:n,backend:t}=e,{x:a}=n;if(t.shouldExecuteOnCPU([a])){const s=t.texData.get(a.dataId),[o,i]=Ll(s.values,a.shape,a.dtype);return t.makeTensorInfo(i,a.dtype,o)}let r;return $().getBool("WEBGL_PACK_UNARY_OPERATIONS")?r=new ce(a.shape,xm):r=new se(a.shape,fm),t.runWebGLProgram(r,[a],a.dtype)}var gm={kernelName:"Neg",backendName:"webgl",kernelFunc:mm};C();var Cm=Hr;function vm(e){Ct("tf.nonMaxSuppression() in webgl locks the UI thread. Call tf.nonMaxSuppressionAsync() instead");const{inputs:n,backend:t,attrs:a}=e,{boxes:r,scores:s}=n,{maxOutputSize:o,iouThreshold:i,scoreThreshold:u}=a,l=t.readSync(r.dataId),c=t.readSync(s.dataId),{selectedIndices:d}=Cm(l,c,o,i,u);return t.makeTensorInfo([d.length],"int32",new Int32Array(d))}var $m={kernelName:Ar,backendName:"webgl",kernelFunc:vm};C();var bm=Ws;function Rm(e){Ct("tf.nonMaxSuppression() in webgl locks the UI thread. Call tf.nonMaxSuppressionAsync() instead");const{inputs:n,backend:t,attrs:a}=e,{boxes:r,scores:s}=n,{maxOutputSize:o,iouThreshold:i,scoreThreshold:u,padToMaxOutputSize:l}=a,c=t.readSync(r.dataId),d=t.readSync(s.dataId),{selectedIndices:p,validOutputs:h}=bm(c,d,o,i,u,l);return[t.makeTensorInfo([p.length],"int32",new Int32Array(p)),t.makeTensorInfo([],"int32",new Int32Array([h]))]}var ym={kernelName:gs,backendName:"webgl",kernelFunc:Rm};C();var Sm=Ys;function Tm(e){Ct("tf.nonMaxSuppression() in webgl locks the UI thread. Call tf.nonMaxSuppressionAsync() instead");const{inputs:n,backend:t,attrs:a}=e,{boxes:r,scores:s}=n,{maxOutputSize:o,iouThreshold:i,scoreThreshold:u,softNmsSigma:l}=a,c=t.readSync(r.dataId),d=t.readSync(s.dataId),{selectedIndices:p,selectedScores:h}=Sm(c,d,o,i,u,l);return[t.makeTensorInfo([p.length],"int32",new Int32Array(p)),t.makeTensorInfo([h.length],"float32",new Float32Array(h))]}var wm={kernelName:Qo,backendName:"webgl",kernelFunc:Tm},Im=class{constructor(e,n,t,a){this.variableNames=["indices"],this.outputShape=[e,n],this.userCode=`
      void main() {
        ivec2 coords = getOutputCoords();
        int index = round(getIndices(coords.x));
        setOutput(mix(float(${a}), float(${t}),
                      float(index == coords.y)));
      }
    `}};C();var Nm=e=>{const{inputs:n,backend:t,attrs:a}=e,{indices:r}=n,{dtype:s,depth:o,onValue:i,offValue:u}=a,l=E(r.shape),c=new Im(l,o,i,u),d=S({inputs:{x:r},backend:t,attrs:{shape:[l]}}),p=t.runWebGLProgram(c,[d],s);t.disposeIntermediateTensorInfo(d);const h=[...r.shape,o],f=S({inputs:{x:p},backend:t,attrs:{shape:h}});return t.disposeIntermediateTensorInfo(p),f},Em={kernelName:qo,backendName:"webgl",kernelFunc:Nm};C();function gt(e){const{inputs:n,backend:t}=e,{x:a}=n;if(a.dtype==="complex64"){const r=tt({inputs:{input:a},backend:t}),s=gt({inputs:{x:r},backend:t}),o=St({inputs:{input:a},backend:t}),i=gt({inputs:{x:o},backend:t}),u=fe({inputs:{real:s,imag:i},backend:t});return t.disposeIntermediateTensorInfo(r),t.disposeIntermediateTensorInfo(s),t.disposeIntermediateTensorInfo(o),t.disposeIntermediateTensorInfo(i),u}else return nt({attrs:{shape:a.shape,dtype:a.dtype,value:a.dtype==="string"?"":0},backend:t})}var km={kernelName:Hs,backendName:"webgl",kernelFunc:gt};C();function dr(e){const{inputs:n,backend:t}=e,{x:a}=n;if(a.dtype==="string")throw new Error("onesLike is not supported under string dtype");if(a.dtype==="complex64"){const r=tt({inputs:{input:a},backend:t}),s=dr({inputs:{x:r},backend:t}),o=St({inputs:{input:a},backend:t}),i=gt({inputs:{x:o},backend:t}),u=fe({inputs:{real:s,imag:i},backend:t});return t.disposeIntermediateTensorInfo(r),t.disposeIntermediateTensorInfo(s),t.disposeIntermediateTensorInfo(o),t.disposeIntermediateTensorInfo(i),u}else return nt({attrs:{shape:a.shape,dtype:a.dtype,value:1},backend:t})}var Om={kernelName:ls,backendName:"webgl",kernelFunc:dr};C();function Am(e){const{inputs:n,backend:t,attrs:a}=e,{axis:r}=a;if(n.length===1)return Bt({inputs:{input:n[0]},backend:t,attrs:{dim:r}});const s=n[0].shape,o=n[0].dtype;n.forEach(c=>{Jr(s,c.shape,"All tensors passed to stack must have matching shapes"),_(o===c.dtype,()=>"All tensors passed to stack must have matching dtypes")});const i=[],u=n.map(c=>{const d=Bt({inputs:{input:c},backend:t,attrs:{dim:r}});return i.push(d),d}),l=Ya({inputs:u,backend:t,attrs:{axis:r}});return i.forEach(c=>t.disposeIntermediateTensorInfo(c)),l}var Fm={kernelName:ps,backendName:"webgl",kernelFunc:Am},Pm=class{constructor(e,n,t){this.variableNames=["x"],this.customUniforms=[{name:"value",type:"float"}],this.outputShape=n.map((u,l)=>u[0]+e[l]+u[1]);const a=e.length,r=P(a),s=n.map(u=>u[0]).join(","),o=n.map((u,l)=>u[0]+e[l]).join(","),i=["coords[0]","coords[1]","coords[2]","coords[3]"].slice(0,a);if(a===1){this.userCode=`
        int start = ${s};
        int end = ${o};

        void main() {
          int outC = getOutputCoords();
          if (outC < start || outC >= end) {
            setOutput(value);
          } else {
            setOutput(getX(outC - start));
          }
        }
      `;return}this.userCode=`
      ${r} start = ${r}(${s});
      ${r} end = ${r}(${o});

      void main() {
        ${r} outC = getOutputCoords();
        if (any(lessThan(outC, start)) || any(greaterThanEqual(outC, end))) {
          setOutput(value);
        } else {
          ${r} coords = outC - start;
          setOutput(getX(${i}));
        }
      }
    `}},Dm=class{constructor(e,n,t){this.variableNames=["x"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"value",type:"float"}],this.outputShape=n.map((f,g)=>f[0]+e[g]+f[1]);const a=e.length,r=P(a),s=n.map(f=>f[0]).join(","),o=n.map((f,g)=>f[0]+e[g]).join(","),i=W("rc",a),u=W("source",a),l=`${i[a-1]} < ${this.outputShape[a-1]}`,c=a===1?"source":`vec2(${u.slice(-2).join()})`,d=[`${r} rc = outputLoc;`,`${i[a-1]} += 1;
       if(${l}) {
      `,a===1?"":`}
       rc = outputLoc;
       ${i[a-2]} += 1;
       if(${i[a-2]} < ${this.outputShape[a-2]}) {`,a===1?"":`  ${i[a-1]} += 1;
         if(${l}) {`],p=a===1?"rc < start || rc >= end":"any(lessThan(rc, start)) || any(greaterThanEqual(rc, end))";let h="";for(let f=0,g=a===1?2:4;f<g;f++)h+=`
        ${d[f]}
        if (${p}) {
          result[${f}] = float(value);
        } else {
          ${r} source = rc - start;
          result[${f}] = getChannel(getX(${u.join()}), ${c});
        }
      `;h+=a===1?"} ":"}}",this.userCode=`
      const ${r} start = ${r}(${s});
      const ${r} end = ${r}(${o});

      void main() {
        ${r} outputLoc = getOutputCoords();
        vec4 result = vec4(0.);
        ${h}
        setOutput(result);
      }
    `}};C();var pr=e=>{const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{paddings:s,constantValue:o}=a;if(E(r.shape)===0){const l=s.map((c,d)=>c[0]+r.shape[d]+c[1]);return nt({backend:t,attrs:{shape:l,value:o,dtype:r.dtype}})}const i=$().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new Dm(r.shape,s,o):new Pm(r.shape,s,o),u=[[o]];return t.runWebGLProgram(i,[r],r.dtype,u)},_m={kernelName:bs,backendName:"webgl",kernelFunc:pr};C();var Lm=`
  if(a < 0.0 && floor(b) < b){
    return NAN;
  }
  if (b == 0.0) {
    return 1.0;
  }
  return (round(mod(b, 2.0)) != 1) ?
      pow(abs(a), b) : sign(a) * pow(abs(a), b);
`,Bm=`
  // isModRound1 has 1 for components with round(mod(b, 2.0)) == 1, 0 otherwise.
  vec4 isModRound1 = vec4(equal(round(mod(b, 2.0)), ivec4(1)));
  vec4 multiplier = sign(a) * isModRound1 + (vec4(1.0) - isModRound1);
  vec4 result = multiplier * pow(abs(a), b);

  // Ensure that a^0 = 1, including 0^0 = 1 as this correspond to TF and JS
  bvec4 isExpZero = equal(b, vec4(0.0));
  result.r = isExpZero.r ? 1.0 : result.r;
  result.g = isExpZero.g ? 1.0 : result.g;
  result.b = isExpZero.b ? 1.0 : result.b;
  result.a = isExpZero.a ? 1.0 : result.a;

  bvec4 isNaN1 = lessThan(a, vec4(0.0));
  bvec4 isNaN2 = lessThan(floor(b), b);
  bvec4 isNaN = bvec4(isNaN1.x && isNaN2.x, isNaN1.y && isNaN2.y, isNaN1.z && isNaN2.z, isNaN1.w && isNaN2.w);
  `+Se+`
  return result;
`,Vm=V({opSnippet:Lm,packedOpSnippet:Bm}),Um={kernelName:"Pow",backendName:"webgl",kernelFunc:Vm};C();function Wm(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{axis:s,keepDims:o}=a,i=r.shape.length,u=[],l=j(s,r.shape);let c=l;const d=ae(c,i);let p=r;d!=null&&(p=M({inputs:{x:r},backend:t,attrs:{perm:d}}),c=re(c.length,i),u.push(p)),oe("prod",c,i);let h;if(t.shouldExecuteOnCPU([p])){const f=t.texData.get(p.dataId).values,{outVals:g,outShape:x,outDtype:m}=Vl(p.shape,p.dtype,f,c);h=t.makeTensorInfo(x,m,g)}else{const[f,g]=pe(p.shape,c),x=E(g),m=S({inputs:{x:p},backend:t,attrs:{shape:[-1,x]}}),v=Mt(r.dtype),R=Te(m,v,"prod",t);h=S({inputs:{x:R},backend:t,attrs:{shape:f}}),u.push(m),u.push(R)}if(o){u.push(h);const f=he(h.shape,l);h=S({inputs:{x:h},backend:t,attrs:{shape:f}})}return u.forEach(f=>t.disposeIntermediateTensorInfo(f)),h}var Mm={kernelName:is,backendName:"webgl",kernelFunc:Wm};C();function Gm(e){const{inputs:n,backend:t,attrs:a}=e,{paramsNestedSplits:r,paramsDenseValues:s,indices:o}=n,{outputRaggedRank:i}=a,u=r.map(m=>t.readSync(m.dataId)),l=r.map(m=>m.shape),c=t.readSync(s.dataId),d=t.readSync(o.dataId),[p,h,f]=Ul(u,l,c,s.shape,s.dtype,d,o.shape,i),g=p.map(m=>t.makeTensorInfo([m.length],"int32",m)),x=t.makeTensorInfo(f,s.dtype,h);return g.concat([x])}var zm={kernelName:Ns,backendName:"webgl",kernelFunc:Gm};C();function Hm(e){const{inputs:n,backend:t}=e,{starts:a,limits:r,deltas:s}=n,o=t.readSync(a.dataId),i=t.readSync(r.dataId),u=t.readSync(s.dataId),[l,c]=Wl(o,a.shape,a.dtype,i,r.shape,u,s.shape);return[t.makeTensorInfo([l.length],"int32",l),t.makeTensorInfo([c.length],a.dtype,c)]}var Xm={kernelName:nu,backendName:"webgl",kernelFunc:Hm};C();function Km(e){const{inputs:n,backend:t,attrs:a}=e,{shape:r,values:s,defaultValue:o,rowPartitionTensors:i}=n,{rowPartitionTypes:u}=a,l=t.readSync(r.dataId),c=t.readSync(s.dataId),d=t.readSync(o.dataId),p=i.map(x=>t.readSync(x.dataId)),h=i.map(x=>x.shape),[f,g]=Ml(l,r.shape,c,s.shape,s.dtype,d,o.shape,p,h,u);return t.makeTensorInfo(f,s.dtype,g)}var jm={kernelName:Tr,backendName:"webgl",kernelFunc:Km};C();var hr=e=>{const{backend:n,attrs:t}=e,{start:a,stop:r,step:s,dtype:o}=t,i=Gl(a,r,s,o);return n.makeTensorInfo([i.length],o,i)},qm={kernelName:zs,backendName:"webgl",kernelFunc:hr};C();var Ym="return 1.0 / x;",Qm=F({opSnippet:Ym}),Zm={kernelName:qs,backendName:"webgl",kernelFunc:Qm};C();var Jm=ee+`
  return (x < 0.0) ? 0.0 : x;
`,eg=`
  vec4 result = x * vec4(greaterThanEqual(x, vec4(0.0)));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,tg=F({opSnippet:Jm,packedOpSnippet:eg}),ng={kernelName:Ur,backendName:"webgl",kernelFunc:tg};C();var ag=ee+`
  return (x < 0.0) ? 0.0 : min(6.0, x);
`,rg=`
  vec4 result = min(x, vec4(6.)) * vec4(greaterThanEqual(x, vec4(0.0)));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,sg=F({opSnippet:ag,packedOpSnippet:rg}),og={kernelName:as,backendName:"webgl",kernelFunc:sg},ig=class{constructor(e,n,t,a,r){this.variableNames=["A"],this.outputShape=[];const[s,o,i,u]=e;this.outputShape=[s,n,t,u];const l=[a&&n>1?o-1:o,a&&t>1?i-1:i],c=[a&&n>1?n-1:n,a&&t>1?t-1:t];let d;r?d="(vec2(yRC) + vec2(0.5)) * effectiveInputOverOutputRatioRC - vec2(0.5)":d="vec2(yRC) * effectiveInputOverOutputRatioRC",this.userCode=`
      const vec2 effectiveInputOverOutputRatioRC = vec2(
          ${l[0]/c[0]},
          ${l[1]/c[1]});
      const vec2 inputShapeRC = vec2(${o}.0, ${i}.0);

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        ivec2 yRC = coords.yz;

        // Fractional source index.
        vec2 sourceFracIndexRC = ${d};

        // Compute the four integer indices.
        ivec2 sourceFloorRC = ivec2(max(sourceFracIndexRC, vec2(0.0)));
        ivec2 sourceCeilRC = ivec2(
          min(inputShapeRC - 1.0, ceil(sourceFracIndexRC)));

        float topLeft = getA(b, sourceFloorRC.x, sourceFloorRC.y, d);
        float bottomLeft = getA(b, sourceCeilRC.x, sourceFloorRC.y, d);
        float topRight = getA(b, sourceFloorRC.x, sourceCeilRC.y, d);
        float bottomRight = getA(b, sourceCeilRC.x, sourceCeilRC.y, d);

        vec2 fracRC = sourceFracIndexRC - vec2(sourceFloorRC);

        float top = topLeft + (topRight - topLeft) * fracRC.y;
        float bottom = bottomLeft + (bottomRight - bottomLeft) * fracRC.y;
        float newValue = top + (bottom - top) * fracRC.x;

        setOutput(newValue);
      }
    `}},ug=class{constructor(e,n,t,a,r){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=[];const[s,o,i,u]=e;this.outputShape=[s,n,t,u];const l=[a&&n>1?o-1:o,a&&t>1?i-1:i],c=[a&&n>1?n-1:n,a&&t>1?t-1:t];let d;r?d="(vec3(yRC) + vec3(0.5)) * effectiveInputOverOutputRatioRC - vec3(0.5)":d="vec3(yRC) * effectiveInputOverOutputRatioRC",this.userCode=`
      const vec3 effectiveInputOverOutputRatioRC = vec3(
          ${l[0]/c[0]},
          ${l[1]/c[1]},
          ${l[1]/c[1]});
      const vec3 inputShapeRC = vec3(${o}.0, ${i}.0,
                                     ${i}.0);

      float getAValue(int b, int r, int c, int d) {
        return getChannel(getA(b, r, c, d), vec2(c, d));
      }

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        // Calculate values for next column in yRC.z.
        ivec3 yRC = coords.yzz + ivec3(0, 0, 1);

        // Fractional source index.
        vec3 sourceFracIndexRC = ${d};

        // Compute the four integer indices.
        ivec3 sourceFloorRC = ivec3(max(sourceFracIndexRC, vec3(0.0)));
        ivec3 sourceCeilRC = ivec3(
          min(inputShapeRC - 1.0, ceil(sourceFracIndexRC)));

        // Should we calculate next column and row elements in 2x2 packed cell.
        bool hasNextCol = d < ${u-1};
        bool hasNextRow = coords.z < ${t-1};

        // In parallel, construct four corners for all four components in
        // packed 2x2 cell.
        vec4 topLeft = vec4(
          getAValue(b, sourceFloorRC.x, sourceFloorRC.y, d),
          hasNextCol ? getAValue(b, sourceFloorRC.x, sourceFloorRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceFloorRC.x, sourceFloorRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceFloorRC.x, sourceFloorRC.z, d + 1) : 0.0);

        vec4 bottomLeft = vec4(
          getAValue(b, sourceCeilRC.x, sourceFloorRC.y, d),
          hasNextCol ? getAValue(b, sourceCeilRC.x, sourceFloorRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceCeilRC.x, sourceFloorRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceCeilRC.x, sourceFloorRC.z, d + 1) : 0.0);

        vec4 topRight = vec4(
          getAValue(b, sourceFloorRC.x, sourceCeilRC.y, d),
          hasNextCol ? getAValue(b, sourceFloorRC.x, sourceCeilRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceFloorRC.x, sourceCeilRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceFloorRC.x, sourceCeilRC.z, d + 1) : 0.0);

        vec4 bottomRight = vec4(
          getAValue(b, sourceCeilRC.x, sourceCeilRC.y, d),
          hasNextCol ? getAValue(b, sourceCeilRC.x, sourceCeilRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceCeilRC.x, sourceCeilRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceCeilRC.x, sourceCeilRC.z, d + 1) : 0.0);

        vec3 fracRC = sourceFracIndexRC - vec3(sourceFloorRC);

        vec4 top = mix(topLeft, topRight, fracRC.yyzz);
        vec4 bottom = mix(bottomLeft, bottomRight, fracRC.yyzz);
        vec4 newValue = mix(top, bottom, fracRC.x);

        setOutput(newValue);
      }
    `}};C();function lg(e){const{inputs:n,backend:t,attrs:a}=e,{images:r}=n,{alignCorners:s,halfPixelCenters:o,size:i}=a,[u,l]=i,c=$().getBool("WEBGL_PACK_IMAGE_OPERATIONS")?new ug(r.shape,u,l,s,o):new ig(r.shape,u,l,s,o);return t.runWebGLProgram(c,[r],"float32")}var cg={kernelName:Zr,backendName:"webgl",kernelFunc:lg},dg=class{constructor(e,n,t){this.variableNames=["dy"],this.outputShape=[],this.outputShape=n;const[,a,r]=n,[,s,o]=e,i=[t&&s>1?a-1:a,t&&o>1?r-1:r],u=[t&&s>1?s-1:s,t&&o>1?o-1:o],l=i[0]/u[0],c=i[1]/u[1],d=1/l,p=1/c,h=Math.ceil(d)*2+2,f=Math.ceil(p)*2+2;this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        int r = coords[1];
        int c = coords[2];

        float accumulator = 0.0;

        const float heightScale = float(${l});
        const float widthScale = float(${c});

        const float invHeightScale = float(${d});
        const float invWidthScale = float(${p});

        const int winHeight = int(${h});
        const int winWidth = int(${f});

        // Compute bounds for where in dy we will look
        float startRLerp = floor(float(r) * invHeightScale);
        int startDyR = int(startRLerp - float(winHeight / 2));

        float startCLerp = floor(float(c) * invWidthScale);
        int startDyC = int(startCLerp - float(winWidth / 2));

        // Loop over dy
        for (int dyROffset = 0; dyROffset < winHeight; dyROffset++) {
          int dyR = dyROffset + startDyR;

          // Guard against the window exceeding the bounds of dy
          if (dyR < 0 || dyR >= ${s}) {
            continue;
          }

          for (int dyCOffset = 0; dyCOffset < winWidth; dyCOffset++) {
            int dyC = dyCOffset + startDyC;

            // Guard against the window exceeding the bounds of dy
            if (dyC < 0 || dyC >= ${o}) {
              continue;
            }

            float dxR = float(dyR) * heightScale;
            int topDxRIndex = int(floor(dxR));
            int bottomDxRIndex = int(min(ceil(dxR), ${a-1}.0));
            float dxRLerp = dxR - float(topDxRIndex);
            float inverseDxRLerp = 1.0 - dxRLerp;

            float dxC = float(dyC) * widthScale;
            int leftDxCIndex = int(floor(dxC));
            int rightDxCIndex = int(min(ceil(dxC), ${r-1}.0));
            float dxCLerp = dxC - float(leftDxCIndex);
            float inverseDxCLerp = 1.0 - dxCLerp;

            if (r == topDxRIndex && c == leftDxCIndex) {
              // topLeft
              accumulator +=
                getDy(b, dyR, dyC, d) * inverseDxRLerp * inverseDxCLerp;
            }

            if (r == topDxRIndex && c == rightDxCIndex) {
              // topRight
              accumulator += getDy(b, dyR, dyC, d) * inverseDxRLerp * dxCLerp;
            }

            if (r == bottomDxRIndex && c == leftDxCIndex) {
              // bottomLeft
              accumulator += getDy(b, dyR, dyC, d) * dxRLerp * inverseDxCLerp;
            }

            if (r == bottomDxRIndex && c == rightDxCIndex) {
              // bottomRight
              accumulator += getDy(b, dyR, dyC, d) * dxRLerp * dxCLerp;
            }
          }
        }
        // End loop over dy

        setOutput(accumulator);
      }
    `}};C();function pg(e){const{inputs:n,backend:t,attrs:a}=e,{images:r,dy:s}=n,{alignCorners:o}=a,i=new dg(s.shape,r.shape,o);return t.runWebGLProgram(i,[s],s.dtype)}var hg={kernelName:ao,backendName:"webgl",kernelFunc:pg},fg=class{constructor(e,n,t,a,r){this.variableNames=["A"],this.outputShape=[];const[s,o,i,u]=e;this.outputShape=[s,n,t,u];const l=[a&&n>1?o-1:o,a&&t>1?i-1:i],c=[a&&n>1?n-1:n,a&&t>1?t-1:t],d=a?"0.5":"0.0";let p;r?p="max((vec2(yRC) + vec2(0.5)) * effectiveInputOverOutputRatioRC, vec2(0.0))":p="vec2(yRC) * effectiveInputOverOutputRatioRC",this.userCode=`
      const vec2 effectiveInputOverOutputRatioRC = vec2(
          ${l[0]/c[0]},
          ${l[1]/c[1]});
      const vec2 inputShapeRC = vec2(${o}.0, ${i}.0);

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        ivec2 yRC = coords.yz;

        // Fractional source index.
        vec2 sourceFracIndexRC = ${p};

        // Compute the coordinators of nearest neighbor point.
        ivec2 sourceNearestRC = ivec2(
          min(inputShapeRC - 1.0, floor(sourceFracIndexRC + ${d})));
        float newValue = getA(b, sourceNearestRC.x, sourceNearestRC.y, d);

        setOutput(newValue);
      }
    `}},xg=class{constructor(e,n,t,a,r){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=[];const[s,o,i,u]=e;this.outputShape=[s,n,t,u];const l=[a&&n>1?o-1:o,a&&t>1?i-1:i],c=[a&&n>1?n-1:n,a&&t>1?t-1:t],d=a?"0.5":"0.0";let p;r?p="max((vec3(yRC) + vec3(0.5)) * effectiveInputOverOutputRatioRC, vec3(0.0))":p="vec3(yRC) * effectiveInputOverOutputRatioRC",this.userCode=`
      const vec3 effectiveInputOverOutputRatioRC = vec3(
          ${l[0]/c[0]},
          ${l[1]/c[1]},
          ${l[1]/c[1]});
      const vec3 inputShapeRC = vec3(${o}.0, ${i}.0,
                                     ${i}.0);

      float getAValue(int b, int r, int c, int d) {
        return getChannel(getA(b, r, c, d), vec2(c, d));
      }

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        // Calculate values for next column in yRC.z.
        ivec3 yRC = coords.yzz + ivec3(0, 0, 1);

        // Fractional source index.
        vec3 sourceFracIndexRC = ${p};

        // Compute the coordinators of nearest neighbor point.
        ivec3 sourceNearestRC = ivec3(
          min(inputShapeRC - 1.0, floor(sourceFracIndexRC + ${d})));

        // Should we calculate next column and row elements in 2x2 packed cell.
        bool hasNextCol = d < ${u-1};
        bool hasNextRow = coords.z < ${t-1};

        vec4 newValue = vec4(
          getAValue(b, sourceNearestRC.x, sourceNearestRC.y, d),
          hasNextCol ? getAValue(b, sourceNearestRC.x, sourceNearestRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceNearestRC.x, sourceNearestRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceNearestRC.x, sourceNearestRC.z, d + 1) : 0.0);

        setOutput(newValue);
      }
    `}};C();function mg(e){const{inputs:n,backend:t,attrs:a}=e,{images:r}=n,{alignCorners:s,halfPixelCenters:o,size:i}=a,[u,l]=i,c=$().getBool("WEBGL_PACK_IMAGE_OPERATIONS")?new xg(r.shape,u,l,s,o):new fg(r.shape,u,l,s,o);return t.runWebGLProgram(c,[r],r.dtype)}var gg={kernelName:eo,backendName:"webgl",kernelFunc:mg},Cg=class{constructor(e,n,t){this.variableNames=["dy"],this.outputShape=[],this.outputShape=n;const[,a,r]=n,[,s,o]=e,i=[t&&s>1?a-1:a,t&&o>1?r-1:r],u=[t&&s>1?s-1:s,t&&o>1?o-1:o],l=i[0]/u[0],c=i[1]/u[1],d=1/l,p=1/c,h=Math.ceil(d)*2+2,f=Math.ceil(p)*2+2;this.userCode=`
      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        int r = coords[1];
        int c = coords[2];

        float accumulator = 0.0;

        const float heightScale = float(${l});
        const float widthScale = float(${c});

        const float invHeightScale = float(${d});
        const float invWidthScale = float(${p});

        const int winHeight = int(${h});
        const int winWidth = int(${f});

        // Compute bounds for where in dy we will look
        float startRLerp = floor(float(r) * invHeightScale);
        int startDyR = int(floor(startRLerp - float(winHeight / 2)));

        float startCLerp = floor(float(c) * invWidthScale);
        int startDyC = int(floor(startCLerp - float(winWidth / 2)));

        // Loop over dy
        for (int dyROffset = 0; dyROffset < winHeight; dyROffset++) {
          int dyR = dyROffset + startDyR;

          // Guard against the window exceeding the bounds of dy
          if (dyR < 0 || dyR >= ${s}) {
            continue;
          }

          for (int dyCOffset = 0; dyCOffset < winWidth; dyCOffset++) {
            int dyC = dyCOffset + startDyC;

            // Guard against the window exceeding the bounds of dy
            if (dyC < 0 || dyC >= ${o}) {
              continue;
            }

            float sourceFracRow =
              float(${i[0]}) *
                (float(dyR) / float(${u[0]}));

            float sourceFracCol =
                float(${i[1]}) *
                  (float(dyC) / float(${u[1]}));

            int sourceNearestRow = int(min(
                float(int(${a}) - 1),
                ${t} ? float(round(sourceFracRow)) :
                                  float(floor(sourceFracRow))));

            int sourceNearestCol = int(min(
                float(int(${r}) - 1),
                ${t} ? float(round(sourceFracCol)) :
                                  float(floor(sourceFracCol))));

            if (r == sourceNearestRow && c == sourceNearestCol) {
              accumulator += getDy(b, dyR, dyC, d);
            }
          }
        }
        // End loop over dy

        setOutput(accumulator);
      }
    `}};C();function vg(e){const{inputs:n,backend:t,attrs:a}=e,{images:r,dy:s}=n,{alignCorners:o}=a,i=new Cg(s.shape,r.shape,o);return t.runWebGLProgram(i,[s],s.dtype)}var $g={kernelName:uo,backendName:"webgl",kernelFunc:vg},bg=class{constructor(e,n){this.variableNames=["x"];const t=e.length;if(t>4)throw new Error(`WebGL backend: Reverse of rank-${t} tensor is not yet supported`);if(this.outputShape=e,t===1){this.userCode=`
        void main() {
          int coord = getOutputCoords();
          setOutput(getX(${e[0]} - coord - 1));
        }
      `;return}const a=o=>n.indexOf(o)!==-1&&e[o]!==1?`${e[o]} - coords[${o}] - 1`:`coords[${o}]`,r=e.map((o,i)=>a(i)).join(","),s=P(t);this.userCode=`
      void main() {
        ${s} coords = getOutputCoords();
        setOutput(getX(${r}));
      }
    `}},Rg=class{constructor(e,n){this.variableNames=["x"],this.packedInputs=!0,this.packedOutput=!0;const t=e.length;if(t>4)throw new Error(`WebGL backend: Reverse of rank-${t} tensor is not yet supported`);this.outputShape=e;const a=W("rc",t),r=`${a[t-1]} + 1 < ${this.outputShape[t-1]}`,s=`${a[t-2]} + 1 < ${this.outputShape[t-2]}`,o=P(t);t===1?this.userCode=`
        void main(){
          int rc = getOutputCoords();
          vec4 result = vec4(0.);
          result.r = getChannel(getX(${e[0]} - rc - 1),
            ${e[0]} - rc - 1);
          if(${r}){
              result.g = getChannel(getX(${e[0]} - (rc  + 1) - 1),
                ${e[0]} - (rc  + 1) - 1);
          }
          setOutput(result);
        }
      `:this.userCode=`
        void main() {
          ${o} rc = getOutputCoords();
          vec4 result = vec4(0.);
          result.r = ${i(a.slice())};
          if(${r}){
            result.g = ${u(a.slice())};
          }
          if(${s}) {
            result.b = ${l(a.slice())};
            if(${r}) {
              result.a = ${c(a.slice())};
            }
          }
          setOutput(result);
        }
    `;function i(h){return d(h)}function u(h){return h[t-1]="("+h[t-1]+" + 1)",d(h)}function l(h){return h[t-2]="("+h[t-2]+" + 1)",d(h)}function c(h){return h[t-1]="("+h[t-1]+" + 1)",h[t-2]="("+h[t-2]+" + 1)",d(h)}function d(h){const f=e.map((g,x)=>p(x,h));return`getChannel(getX(${f.join(",")}), vec2(${f.slice(-2).join(",")}))`}function p(h,f){return n.indexOf(h)!==-1&&e[h]!==1?`${e[h]} - ${f[h]} - 1`:`${f[h]}`}}};C();function yg(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{dims:s}=a,o=r.shape.length,i=j(s,r.shape);if(o===0)return K({inputs:{x:r},backend:t});const u=$().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new Rg(r.shape,i):new bg(r.shape,i);return t.runWebGLProgram(u,[r],r.dtype)}var Sg={kernelName:Ts,backendName:"webgl",kernelFunc:yg},Tg=class{constructor(e,n){this.variableNames=["Image"],this.outputShape=[],this.customUniforms=[{name:"params",type:"vec4"}];const t=e[1],a=e[2];this.outputShape=e;let r="";typeof n=="number"?r=`float outputValue = ${n.toFixed(2)};`:r=`
        vec3 fill = vec3(${n.join(",")});
        float outputValue = fill[coords[3]];`,this.userCode=`
        void main() {
          ivec4 coords = getOutputCoords();
          int x = coords[2];
          int y = coords[1];
          float coordXFloat = (float(x) - params[0]) * params[3] -
            (float(y) - params[1]) * params[2];
          float coordYFloat = (float(x) - params[0]) * params[2] +
            (float(y) - params[1]) * params[3];
          int coordX = int(round(coordXFloat + params[0]));
          int coordY = int(round(coordYFloat + params[1]));
          ${r}
          if(coordX >= 0 && coordX < ${a} && coordY >= 0 && coordY < ${t}) {
            outputValue = getImage(coords[0], coordY, coordX, coords[3]);
          }
          setOutput(outputValue);
        }
    `}};C();var wg={kernelName:Cr,backendName:"webgl",kernelFunc:({inputs:e,attrs:n,backend:t})=>{const{image:a}=e,{radians:r,fillValue:s,center:o}=n,i=t,u=new Tg(a.shape,s),[l,c]=go(o,a.shape[1],a.shape[2]),d=[[l,c,Math.sin(r),Math.cos(r)]];return i.runWebGLProgram(u,[a],a.dtype,d)}};C();var Ig=`
  // OpenGL ES does not support round function.
  // The algorithm is based on banker's rounding.
  float base = floor(x);
  if ((x - base) < 0.5) {
    return floor(x);
  } else if ((x - base) > 0.5) {
    return ceil(x);
  } else {
    if (mod(base, 2.0) == 0.0) {
      return base;
    } else {
      return base + 1.0;
    }
  }
`,Ng=F({opSnippet:Ig}),Eg={kernelName:Ao,backendName:"webgl",kernelFunc:Ng};C();var kg="return inversesqrt(x);",Og=F({opSnippet:kg,cpuKernelImpl:zl}),Ag={kernelName:Ai,backendName:"webgl",kernelFunc:Og},sn=class{constructor(e,n,t,a,r,s,o=!0,i=!1){this.variableNames=["updates","indices","defaultValue"],this.outputShape=s;const u=P(r.length),l=P(s.length);let c="";t===1?c="i":t===2&&(c="i, j");const d=`getIndices(${c})`;let p="";a===1?p="i":a===2&&(p="i, coords[1]");const h=`getUpdates(${p})`;let f="";i&&(f="coords[0], coords[1]");const g=`getDefaultValue(${f})`,x=n>1?"strides[j]":"strides";this.userCode=`
        ${u} strides = ${u}(${r});

        void main() {
          ${l} coords = getOutputCoords();
          float sum = 0.0;
          bool found = false;
          for (int i = 0; i < ${e}; i++) {
            int flattenedIndex = 0;
            for (int j = 0; j < ${n}; j++) {
              int index = round(${d});
              flattenedIndex += index * ${x};
            }
            if (flattenedIndex == coords[0]) {
              sum += ${h};
              found = true;
            }
          }
          setOutput(mix(${g}, sum, float(found)));
        }
      `}},Fg=class{constructor(e,n,t,a,r,s,o=!0,i=!1){this.variableNames=["updates","indices","defaultValue"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=s;const u=P(r.length),l=P(s.length);let c="";t===1?c="i":t===2&&(c="i, j");const d=`getIndices(${c})`;let p="";a===1?p="i":a===2&&(p="i, coords[1]");const h=`getUpdates(${p})`;let f="";i&&(f="coords[0], coords[1]");const g=`getDefaultValue(${f})`,x=n>1?"strides[j]":"strides",m=n>1?"strides[j + 1]":"strides";this.userCode=`
        ${u} strides = ${u}(${r});

        void main() {
          ${l} coords = getOutputCoords();
          vec4 sum = vec4(0.);
          vec4 found = vec4(0.);
          for (int i = 0; i < ${e}; i+=2) {
            ivec2 flattenedIndex = ivec2(0);
            for (int j = 0; j < ${n}; j+=2) {
              ivec4 index = round(${d});
              flattenedIndex += index.xz * ${x};
              if (j + 1 < ${n}) {
                flattenedIndex += index.yw * ${m};
              }
            }
            if (flattenedIndex[0] == coords[0] || flattenedIndex[1] == coords[0] ||
                flattenedIndex[0] == coords[0] + 1 || flattenedIndex[1] == coords[0] + 1) {
              vec4 updVals = ${h};
              if (flattenedIndex[0] == coords[0]) {
                sum.xy += updVals.xy;
                found.xy = vec2(1.);
              } else if (flattenedIndex[0] == coords[0] + 1) {
                sum.zw += updVals.xy;
                found.zw = vec2(1.);
              }
              if (flattenedIndex[1] == coords[0]) {
                sum.xy += updVals.zw;
                found.xy = vec2(1.);
              } else if (flattenedIndex[1] == coords[0] + 1) {
                sum.zw += updVals.zw;
                found.zw = vec2(1.);
              }
            }
          }
          setOutput(mix(${g}, sum, found));
        }
      `}};C();function Pg(e){const{inputs:n,backend:t,attrs:a}=e,{indices:r,updates:s}=n,{shape:o}=a,{sliceRank:i,numUpdates:u,sliceSize:l,strides:c,outputSize:d}=Vt(s,r,o),p=[d/l,l];if(d===0)return t.makeTensorInfo(o,r.dtype);const h=S({inputs:{x:r},backend:t,attrs:{shape:[u,i]}}),f=S({inputs:{x:s},backend:t,attrs:{shape:[u,l]}}),g=t.makeTensorInfo([],"float32",new Float32Array([0]));let x;$().getBool("WEBGL_PACK")?x=new Fg(u,i,h.shape.length,f.shape.length,c,p):x=new sn(u,i,h.shape.length,f.shape.length,c,p);const m=t.runWebGLProgram(x,[f,h,g],f.dtype),v=S({inputs:{x:m},backend:t,attrs:{shape:o}});return t.disposeIntermediateTensorInfo(h),t.disposeIntermediateTensorInfo(f),t.disposeIntermediateTensorInfo(m),t.disposeIntermediateTensorInfo(g),v}var Dg={kernelName:ui,backendName:"webgl",kernelFunc:Pg};C();var _g=class{constructor(e,n,t,a){this.variableNames=["sortedSequence","values"],this.customUniforms=[{name:"numInputs",type:"int"}],this.outputShape=[e,t];const r="while (left < right) {",s=`for (int i = 0; i < ${Math.ceil(Math.log2(n+1))}; ++i) { if (left >= right) break;`,o=$().getNumber("WEBGL_VERSION")===2?r:s,i=a==="left"?"<":"<=";this.userCode=`
       int findBound(int batch, float value) {
         int left = 0;
         int right = numInputs;
         int mid;
         ${o}
           mid = (left + right) / 2;
           if (getSortedSequence(batch, mid) ${i} value) {
             left = mid + 1;
           } else {
             right = mid;
           }
         }
         return right;
       }

       void main() {
         ivec2 coords = getOutputCoords();
         int batch = coords[0];
         int valueIndex = coords[1];

         float value = getValues(batch, valueIndex);

         setOutput(float(findBound(batch, value)));
       }
     `}};C();function Lg(e){const{inputs:n,backend:t,attrs:a}=e,{sortedSequence:r,values:s}=n,{side:o}=a,i=new _g(r.shape[0],r.shape[1],s.shape[1],o),u=[[r.shape[1]]];return t.runWebGLProgram(i,[r,s],"int32",u)}var Bg={kernelName:Ti,backendName:"webgl",kernelFunc:Lg},Vg=class{constructor(e,n,t){this.variableNames=["c","a","b"],this.outputShape=n;let a,r;if(t>4)throw Error(`Where for rank ${t} is not yet supported`);if(t===1)r="resRC",a="resRC";else{const o=["resRC.x","resRC.y","resRC.z","resRC.w"],i=[],u=[];for(let l=0;l<n.length;l++)u.push(`${o[l]}`),l<e&&i.push(`${o[l]}`);a=i.join(),r=u.join()}const s=P(t);this.userCode=`
      void main() {
        ${s} resRC = getOutputCoords();
        float cVal = getC(${a});
        if (cVal >= 1.0) {
          setOutput(getA(${r}));
        } else {
          setOutput(getB(${r}));
        }
      }
    `}};C();function Ug(e){const{inputs:n,backend:t}=e,{condition:a,t:r,e:s}=n,o=new Vg(a.shape.length,r.shape,r.shape.length);return t.runWebGLProgram(o,[a,r,s],ke(r.dtype,s.dtype))}var Wg={kernelName:Xo,backendName:"webgl",kernelFunc:Ug};C();var Mg=`
  // Stable and Attracting Fixed Point (0, 1) for Normalized Weights.
  // see: https://arxiv.org/abs/1706.02515
  float scaleAlpha = ${oo};
  float scale = ${Zs};
  return (x >= 0.0) ? scale * x : scaleAlpha * (exp(x) - 1.0);
`,Gg=F({opSnippet:Mg}),zg={kernelName:mo,backendName:"webgl",kernelFunc:Gg};C();var Hg=Ve+`
  return 1.0 / (1.0 + exp(-1.0 * x));
`,Xg=`
  vec4 result = 1.0 / (1.0 + exp(-1.0 * x));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,Kg=F({opSnippet:Hg,packedOpSnippet:Xg,cpuKernelImpl:Xl}),jg={kernelName:fi,backendName:"webgl",kernelFunc:Kg};C();var qg=`
  if (isnan(x)) { return 0.0; }
  return sign(x);
`,Yg=F({opSnippet:qg}),Qg={kernelName:Ei,backendName:"webgl",kernelFunc:Yg};C();var Zg=Ve+`
  return sin(x);
`,Jg=`
  vec4 result = sin(x);
  bvec4 isNaN = isnan(x);
  ${Se}
  return result;
`,eC=F({opSnippet:Zg,packedOpSnippet:Jg}),tC={kernelName:"Sin",backendName:"webgl",kernelFunc:eC};C();var nC=`
  float e2x = exp(x);
  return (e2x - 1.0 / e2x) / 2.0;
`,aC=F({opSnippet:nC}),rC={kernelName:ti,backendName:"webgl",kernelFunc:aC};C();var sC=`
  float epsilon = 1.1920928955078125e-7;
  float threshold = log(epsilon) + 2.0;

  bool too_large = x > -threshold;
  bool too_small = x < threshold;

  float result;
  float exp_x = exp(x);

  if (too_large){
    result = x;
  }
  else if (too_small){
    result = exp_x;
  }
  else{
    result = log(exp_x + 1.0);
  }
  return result;
`,oC=F({opSnippet:sC}),iC={kernelName:Po,backendName:"webgl",kernelFunc:oC};C();var uC=e=>{const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{blockShape:s,paddings:o}=a;_(r.shape.length<=4,()=>"spaceToBatchND for rank > 4 with a WebGL backend not implemented yet");const i=s.reduce((m,v)=>m*v),u=[[0,0]];u.push(...o);for(let m=1+s.length;m<r.shape.length;++m)u.push([0,0]);const l=[],c=pr({inputs:{x:r},backend:t,attrs:{paddings:u,constantValue:0}}),d=Vn(c.shape,s,i,!1),p=Ln(d.length,s.length,!1),h=Mn(c.shape,s,i,!1),f=S({inputs:{x:c},backend:t,attrs:{shape:d}}),g=M({inputs:{x:f},backend:t,attrs:{perm:p}}),x=S({inputs:{x:g},backend:t,attrs:{shape:h}});return l.push(c),l.push(f),l.push(g),l.forEach(m=>t.disposeIntermediateTensorInfo(m)),x},lC={kernelName:mi,backendName:"webgl",kernelFunc:uC};C();function cC(e){const{inputs:n,backend:t}=e,{indices:a,values:r,denseShape:s,defaultValue:o}=n;if(s.shape.length!==1)throw new Error(`Dense shape must be a vector, saw:
         ${s.shape}`);if(a.shape.length!==2)throw new Error(`Indices must be a matrix, saw:
         ${a.shape}`);if(r.shape.length!==1)throw new Error(`Values must be a vector, saw:
         ${r.shape}`);if(o.shape.length!==0)throw new Error(`Default value must be a scalar, saw:
        ${o.shape}`);const i=t.readSync(a.dataId),u=t.readSync(r.dataId),l=t.readSync(s.dataId),c=t.readSync(o.dataId)[0],[d,p,h,f,g]=jl(i,a.shape,a.dtype,u,r.dtype,l,c);return[t.makeTensorInfo(p,a.dtype,d),t.makeTensorInfo([p[0]],r.dtype,h),t.makeTensorInfo([f.length],"bool",new Uint8Array(f.map(x=>Number(x)))),t.makeTensorInfo([g.length],a.dtype,new Int32Array(g))]}var dC={kernelName:si,backendName:"webgl",kernelFunc:cC};C();function pC(e){const{inputs:n,backend:t}=e,{inputIndices:a,inputShape:r,newShape:s}=n;if(a.shape.length!==2)throw new Error(`Input indices should be a matrix but received shape ${a.shape}`);if(r.shape.length!==1)throw new Error(`Input shape should be a vector but received shape ${r.shape}`);if(s.shape.length!==1)throw new Error(`Target shape should be a vector but received shape ${s.shape}`);const o=Array.from(t.readSync(r.dataId)),i=t.readSync(a.dataId),u=Array.from(t.readSync(s.dataId)),[l,c,d]=ql(i,a.shape,a.dtype,o,u);return[t.makeTensorInfo(c,a.dtype,l),t.makeTensorInfo([d.length],s.dtype,new Int32Array(d))]}var hC={kernelName:Wo,backendName:"webgl",kernelFunc:pC};C();function fC(e){const{inputs:n,backend:t}=e,{data:a,indices:r,segmentIds:s}=n;if(a.shape.length<1)throw new Error("Data should be at least 1 dimensional but received scalar");if(r.shape.length!==1)throw new Error(`Indices should be a vector but received shape
              ${r.shape}`);if(s.shape.length!==1)throw new Error(`Segment ids should be a vector but received shape
              ${s.shape}`);const o=t.readSync(a.dataId),i=t.readSync(r.dataId),u=t.readSync(s.dataId),[l,c]=_a(o,a.shape,a.dtype,i,u,!0);return t.makeTensorInfo(c,a.dtype,l)}var xC={kernelName:Lo,backendName:"webgl",kernelFunc:fC};C();function mC(e){const{inputs:n,backend:t}=e,{data:a,indices:r,segmentIds:s}=n;if(a.shape.length<1)throw new Error("Data should be at least 1 dimensional but received scalar");if(r.shape.length!==1)throw new Error(`Indices should be a vector but received shape
             ${r.shape}`);if(s.shape.length!==1)throw new Error(`Segment ids should be a vector but received shape
             ${s.shape}`);const o=t.readSync(a.dataId),i=t.readSync(r.dataId),u=t.readSync(s.dataId),[l,c]=_a(o,a.shape,a.dtype,i,u);return t.makeTensorInfo(c,a.dtype,l)}var gC={kernelName:ho,backendName:"webgl",kernelFunc:mC};C();function CC(e){const{inputs:n,backend:t,attrs:a}=e,{sparseIndices:r,sparseValues:s,defaultValue:o}=n,{outputShape:i}=a,{sliceRank:u,numUpdates:l,sliceSize:c,strides:d,outputSize:p}=Vt(s,r,i),h=!1;if(s.dtype==="string"){const m=t.bufferSync(r),v=t.bufferSync(s),R=Wt(t.readSync(o.dataId)[0]),b=Hl(m,v,i,p,c,l,u,d,R,h);return t.makeTensorInfo(i,b.dtype,b.values)}const f=new sn(l,u,r.shape.length,s.shape.length,d,[p,1],h),g=t.runWebGLProgram(f,[s,r,o],s.dtype),x=S({inputs:{x:g},backend:t,attrs:{shape:i}});return t.disposeIntermediateTensorInfo(g),x}var vC={kernelName:Ui,backendName:"webgl",kernelFunc:CC};C();function $C(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{numOrSizeSplits:s,axis:o}=a,i=j(o,r.shape)[0],u=Or(r,s,i),l=r.shape.length,c=new Array(l).fill(0),d=r.shape.slice();return u.map(p=>{const h=[...d];h[i]=p;const f=Ue({inputs:{x:r},backend:t,attrs:{begin:c,size:h}});return c[i]+=p,f})}var bC={kernelName:Ji,backendName:"webgl",kernelFunc:$C};C();var Fn="return sqrt(x);",RC=F({opSnippet:Fn,packedOpSnippet:Fn,cpuKernelImpl:Yl}),yC={kernelName:$o,backendName:"webgl",kernelFunc:RC};C();var SC="return x * x;",TC=F({opSnippet:SC}),wC={kernelName:ji,backendName:"webgl",kernelFunc:TC};C();var Pn="return (a - b) * (a - b);",IC=V({opSnippet:Pn,packedOpSnippet:Pn}),NC={kernelName:As,backendName:"webgl",kernelFunc:IC};C();function EC(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n;if(r.dtype!=="string")throw new Error("Input must be of datatype string");const s=t.readSync(r.dataId),o=kt(s),i=Ql(o,"string",a);return t.makeTensorInfo(r.shape,"string",i)}var kC={kernelName:kr,backendName:"webgl",kernelFunc:EC};C();function OC({inputs:e,attrs:n,backend:t}){const{x:a}=e,r=ee+`
    return x > 0.0 ? 1.0 : float(${n.alpha});
  `,s=new se(a.shape,r);return t.runWebGLProgram(s,[a],a.dtype)}var AC={kernelName:zi,backendName:"webgl",kernelFunc:OC},FC=class{constructor(e,n,t){this.variableNames=["x"],this.outputShape=t;const a=t.length,r=P(t.length),s=P(t.length);let o="";if(a===1)o="coords * strides + begin";else{let i=0;o=t.map((u,l)=>(i++,t.length===1?`coords * strides[${l}] + begin[${l}]`:`coords[${i-1}] * strides[${l}] + begin[${l}]`)).join(",")}this.userCode=`
      ${r} begin = ${r}(${e});
      ${r} strides = ${r}(${n});

      void main() {
        ${s} coords = getOutputCoords();
        setOutput(getX(${o}));
      }
    `}};C();function PC(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{begin:s,end:o,strides:i,beginMask:u,endMask:l,ellipsisMask:c,newAxisMask:d,shrinkAxisMask:p}=a,{finalShapeSparse:h,finalShape:f,isIdentity:g,sliceDim0:x,isSimpleSlice:m,begin:v,end:R,strides:b}=Dr(r.shape,s,o,i,u,l,c,d,p);let y;if(g)y=S({inputs:{x:r},backend:t,attrs:{shape:f}});else if(x||m){_(r.shape.length>=1,()=>`Input must have rank at least 1, got: ${r.shape.length}`);const N=Fs(v,R,b),k=Ue({inputs:{x:r},backend:t,attrs:{begin:v,size:N}});y=S({inputs:{x:k},backend:t,attrs:{shape:f}}),t.disposeIntermediateTensorInfo(k)}else if(t.shouldExecuteOnCPU([r])){const N=t.readSync(r.dataId),k=ft(r.shape,r.dtype,N),A=Zl(h,k,b,v);y=t.makeTensorInfo(f,r.dtype,A.values)}else{const N=new FC(v,b,h);y=t.runWebGLProgram(N,[r],r.dtype)}const I=S({inputs:{x:y},backend:t,attrs:{shape:f}});return t.disposeIntermediateTensorInfo(y),I}var DC={kernelName:Ds,backendName:"webgl",kernelFunc:PC};C();function _C(e){const{inputs:n,backend:t,attrs:a}=e,{separator:r,nGramWidths:s,leftPad:o,rightPad:i,padWidth:u,preserveShortSequences:l}=a,{data:c,dataSplits:d}=n,p=t.readSync(c.dataId),h=t.readSync(d.dataId),[f,g]=Jl(p,h,r,s,o,i,u,l);return[t.makeTensorInfo([f.length],"string",f),t.makeTensorInfo(d.shape,"int32",g)]}var LC={kernelName:Pr,backendName:"webgl",kernelFunc:_C};C();function BC(e){const{inputs:n,backend:t,attrs:a}=e,{skipEmpty:r}=a,{input:s,delimiter:o}=n;if(s.dtype!=="string")throw new Error("Input must be of datatype string");if(s.shape.length!==1)throw new Error(`Input must be a vector, got shape: ${s.shape}`);if(o.shape.length!==0)throw new Error(`Delimiter must be a scalar, got shape: ${o.shape}`);const i=t.readSync(s.dataId),u=t.readSync(o.dataId)[0],[l,c,d]=ec(i,u,r),p=c.length;return[t.makeTensorInfo([p,2],"int32",l),t.makeTensorInfo([p],"string",c),t.makeTensorInfo([2],"int32",new Int32Array(d))]}var VC={kernelName:Fr,backendName:"webgl",kernelFunc:BC};C();function UC(e){const{inputs:n,backend:t,attrs:a}=e,{numBuckets:r}=a,{input:s}=n;if(s.dtype!=="string")throw new Error("Input must be of datatype string");if(r<=0)throw new Error("Number of buckets must be at least 1");const o=t.readSync(s.dataId),i=tc(o,r);return t.makeTensorInfo(s.shape,"int32",i)}var WC={kernelName:Cs,backendName:"webgl",kernelFunc:UC};C();var MC="return tan(x);",GC=F({opSnippet:MC}),zC={kernelName:"Tan",backendName:"webgl",kernelFunc:GC};C();var HC=`
  float e2x = exp(-2.0 * abs(x));
  return sign(x) * (1.0 - e2x) / (1.0 + e2x);
`,XC=F({opSnippet:HC}),KC={kernelName:cs,backendName:"webgl",kernelFunc:XC};C();function jC(e){const{inputs:n,backend:t,attrs:a}=e,{tensor:r,indices:s,updates:o}=n,{}=a,{sliceRank:i,numUpdates:u,sliceSize:l,strides:c,outputSize:d}=Vt(o,s,r.shape),p=[d/l,l];if(d===0)return t.makeTensorInfo(r.shape,s.dtype);const h=S({inputs:{x:s},backend:t,attrs:{shape:[u,i]}}),f=S({inputs:{x:o},backend:t,attrs:{shape:[u,l]}}),g=S({inputs:{x:r},backend:t,attrs:{shape:p}}),x=new sn(u,i,h.shape.length,f.shape.length,c,p,!1,!0),m=t.runWebGLProgram(x,[f,h,g],g.dtype),v=S({inputs:{x:m},backend:t,attrs:{shape:r.shape}});return t.disposeIntermediateTensorInfo(h),t.disposeIntermediateTensorInfo(f),t.disposeIntermediateTensorInfo(g),t.disposeIntermediateTensorInfo(m),v}var qC={kernelName:hs,backendName:"webgl",kernelFunc:jC},YC=class{constructor(e,n){this.variableNames=["A"];const t=new Array(e.length);for(let s=0;s<t.length;s++)t[s]=e[s]*n[s];this.outputShape=t,this.rank=t.length;const a=P(this.rank),r=QC(e);this.userCode=`
      void main() {
        ${a} resRC = getOutputCoords();
        setOutput(getA(${r}));
      }
    `}};function QC(e){const n=e.length;if(n>5)throw Error(`Tile for rank ${n} is not yet supported`);if(n===1)return`imod(resRC, ${e[0]})`;const t=["resRC.x","resRC.y","resRC.z","resRC.w","resRC.u"],a=[];for(let r=0;r<e.length;r++)a.push(`imod(${t[r]}, ${e[r]})`);return a.join()}C();function fr(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{reps:s}=a;if(r.dtype==="string"||r.shape.length>5){const i=t.readSync(r.dataId),u=r.dtype==="string"?i.map(d=>Wt(d)):i,l=ft(r.shape,r.dtype,u),c=ac(l,s);return t.makeTensorInfo(c.shape,c.dtype,c.values)}const o=new YC(r.shape,s);return t.runWebGLProgram(o,[r],r.dtype)}var ZC={kernelName:Rs,backendName:"webgl",kernelFunc:fr},JC=class{constructor(e){this.variableNames=["x","indices"],this.customUniforms=[{name:"n",type:"int"},{name:"firstPass",type:"int"},{name:"negativeInf",type:"float"},{name:"dir",type:"int"},{name:"inc",type:"int"}],this.outputShape=e,this.userCode=`
       void main() {
         ivec2 coords = getOutputCoords();
         int batch = coords[0];
         int elemIdx = coords[1];

         // We compare elements pair-wise within a group of size 2 * inc.
         // The comparing rule for each group alternates between ascending
         // and descending. Within each group, we compare each pair at
         // positions i and i+inc. To decide whether an element at position i
         // is x0 or x1, we mod it by 2 * inc, if the result is smaller than
         // inc, it is in the first half of the group, we denote it as x0,
         // otherwise we denote it as x1.
         // For example, as shown in the Bitonic top K paper referenced above,
         // Figure5(a) shows that element[1] is in the
         // second half of the group when group size is 2, but it is in the
         // first half of the group when group size is 4.

         bool isFirstInPair = imod(elemIdx, 2 * inc) < inc;
         int i = isFirstInPair ? elemIdx : elemIdx - inc;

         int i0 = firstPass == 1 ? i : int(getIndices(batch, i));
         int i1 = firstPass == 1 ? i + inc : int(getIndices(batch, i + inc));
         float x0 = i0 < n ? getX(batch, i0) : negativeInf;
         float x1 = i1 < n ? getX(batch, i1) : negativeInf;

         // Denotes which direction indices are in (ascending or descending).
         bool reverse = imod(elemIdx, 2 * dir) >= dir;
         bool isGreater = x0 > x1 || (x0 == x1 && i1 > i0);
         if (reverse == isGreater) { // Elements in opposite order of direction
           int iTemp = i0;
           i0 = i1;
           i1 = iTemp;
         }
         if (isFirstInPair) {
            setOutput(float(i0));
         } else {
            setOutput(float(i1));
         }
       }
     `}},ev=class{constructor(e){this.variableNames=["x","indices"],this.customUniforms=[{name:"n",type:"int"},{name:"firstPass",type:"int"},{name:"k",type:"int"}],this.outputShape=e,this.userCode=`
    void main() {
         // Takes max of indices (0, k), (1, k + 1), (2, k + 2) ...
         ivec2 coords = getOutputCoords();
         int batch = coords[0];
         int elemIdx = coords[1];

         // The output size is half of the previous size.
         // If the previous sequence is | | | | _ _ _ _  | | | |  _ _ _ _ (k=4),
         // we only need to output the indices at positions |, the indices at
         // positions _ can be thrown away, see Figure5(b) After Phase 2
         // (Merge phase) in the Bitonic Top K paper referenced above.
         // For example, the paper shows we only need to output the orange bars.
         // The output sequence should look like this | | | | | | | |.
         // Because the sequence is halved, to map the output index back
         // to the previous sequence to find the corresponding value,
         // we need to double the index. When we double the index,
         // we basically interpolate a position, so 2i looks like
         // | _ | _ | _ | _ | _ | _ | _. We move the | to the first k position
         // of each 2k positions by - elemIdx % k. E.g. for output at
         // index 4,5,6,7, we want to get the corresponding element at
         // original index 8,9,10,11, for output at index 8,9,10,11,
         // we want to get the corresponding element at original index
         // 16,17,18,19, so on and so forth.

         int i = elemIdx < k ? elemIdx : (elemIdx * 2 - imod(elemIdx, k));
         int i0 = firstPass == 1 ? i : int(getIndices(batch, i));
         int i1 = firstPass == 1 ? i + k : int(getIndices(batch, i + k));

         float x0 = getX(batch, i0);
         float x1 = i1 < n ? getX(batch, i1) : x0;

         setOutput(x0 >= x1 ? float(i0) : float(i1));
       }
     `}};C();function me(e,n){n!==null&&e.disposeIntermediateTensorInfo(n)}function Dn(e){let n=1;for(;n<e;)n*=2;return n}function tv(e){const{inputs:n,backend:t,attrs:a}=e,{x:r}=n,{k:s,sorted:o}=a,i=$().getNumber("TOPK_LAST_DIM_CPU_HANDOFF_SIZE_THRESHOLD"),u=$().getNumber("TOPK_K_CPU_HANDOFF_THRESHOLD"),l=r.shape,c=l[l.length-1];if(t.shouldExecuteOnCPU([r])||c<i||s>u){const A=t.readSync(r.dataId),[O,D]=rc(A,l,r.dtype,s,o);return[t.makeTensorInfo(O.shape,O.dtype,O.values),t.makeTensorInfo(D.shape,D.dtype,D.values)]}if(s===0)return l[l.length-1]=0,[t.makeTensorInfo(l,r.dtype,[]),t.makeTensorInfo(l,"int32",[])];if(c===1)return[r,nt({attrs:{shape:l,dtype:"int32",value:0},backend:t})];const d=t.texData.get(r.dataId),p=d!==null&&d.isPacked,h=p?t.unpackTensor(r):r,f=E(l)/c,g=S({inputs:{x:h},attrs:{shape:[f,c]},backend:t});p&&me(t,h);const x=Dn(s),m=Dn(c);let v=null;const R=()=>v===null?[g,g]:[g,v],b=(A,O,D)=>{const z=R(),X=new JC(D),J=[[c],[v===null?1:0],[Number.NEGATIVE_INFINITY],[A],[O]],q=v;v=t.runWebGLProgram(X,z,"int32",J),me(t,q)};for(let A=1;A<x;A*=2){const O=A*2;for(let D=A;D>=1;D/=2)b(O,D,[f,m])}for(let A=m;A>x;A/=2){const O=R(),D=new ev([f,A/2]),z=[[c],[v===null?1:0],[x]],X=v;v=t.runWebGLProgram(D,O,"int32",z),me(t,X);const J=x/2,q=J*2;for(let te=J;te>=1;te/=2)b(q,te,v.shape)}let y=v;v=Ue({inputs:{x:v},backend:t,attrs:{begin:0,size:[f,s]}}),me(t,y);let I=or({inputs:{x:g,indices:v},backend:t,attrs:{axis:1,batchDims:1}});me(t,g);const N=l.slice(0,-1);N.push(s),y=v,v=S({inputs:{x:v},attrs:{shape:N},backend:t}),me(t,y);const k=I;return I=S({inputs:{x:I},attrs:{shape:N},backend:t}),me(t,k),[I,v]}var nv={kernelName:Lr,backendName:"webgl",kernelFunc:tv},av=class{constructor(e,n,t,a,r,s){this.variableNames=["Image","Transforms"],this.outputShape=s;const o=t==="nearest"?1:2;let i;switch(a){case"constant":i=1;break;case"reflect":i=2;break;case"wrap":i=3;break;case"nearest":i=4;break;default:i=1}this.userCode=`
            float mapCoord(float outCoord, float len) {
              float inCoord = outCoord;
              if(${i} == 2) {
                if (inCoord < 0.0) {
                  if (len <= 1.0) {
                    inCoord = 0.0;
                  } else {
                    float sz2 = 2.0 * len;
                    if (inCoord < sz2) {
                      inCoord = sz2 * float(int(float(-inCoord / sz2))) +
                      inCoord;
                    }
                    inCoord = inCoord < -len ? inCoord + sz2 : -inCoord - 1.0;
                  }
                } else if (inCoord > len - 1.0) {
                  if (len <= 1.0) {
                    inCoord = 0.0;
                  } else {
                    float sz2 = 2.0 * len;
                    inCoord -= sz2 * float(int(float(inCoord / sz2)));
                    if (inCoord >= len) {
                      inCoord = sz2 - inCoord - 1.0;
                    }
                  }
                }
                return clamp(inCoord, 0.0, len - 1.0);
              } else if (${i} == 3) {
                if (inCoord < 0.0) {
                  if (len <= 1.0) {
                    inCoord = 0.0;
                  } else {
                    float sz = len - 1.0;
                    inCoord += len * (float(int(float(-inCoord / sz))) + 1.0);
                  }
                } else if (inCoord > len - 1.0) {
                  if (len <= 1.0) {
                    inCoord = 0.0;
                  } else {
                    float sz = len - 1.0;
                    inCoord -= len * float(int(float(inCoord / sz)));
                  }
                }
                return clamp(inCoord, 0.0, len - 1.0);
              } else if (${i} == 4) {
                return clamp(outCoord, 0.0, len - 1.0);
              } else {
                return outCoord;
              }
            }

            float readWithFillValue(int batch, int coordY, int coordX,
              int channel) {
              float outputValue;
              if (0 <= coordY && coordY < ${e} && 0 <= coordX && coordX < ${n}) {
                  outputValue = getImage(batch, coordY, coordX, channel);
              } else {
                outputValue = float(${r});
              }
              return outputValue;
            }

            void main() {
              ivec4 coords = getOutputCoords();
              float outputValue;
              int batch = coords[0];
              int x = coords[2];
              int y = coords[1];
              int channel = coords[3];
              float xf = float(x);
              float yf = float(y);
              float a1 = getTransforms(batch, 0);
              float a2 = getTransforms(batch, 1);
              float a3 = getTransforms(batch, 2);
              float b1 = getTransforms(batch, 3);
              float b2 = getTransforms(batch, 4);
              float b3 = getTransforms(batch, 5);
              float c1 = getTransforms(batch, 6);
              float c2 = getTransforms(batch, 7);
              float projection = c1 * xf + c2 * yf + 1.0;
              if (projection == 0.0) {
                outputValue = float(${r});
              } else {
                float inX = (a1 * xf + a2 * yf + a3) / projection;
                float inY = (b1 * xf + b2 * yf + b3) / projection;
                float mapX = mapCoord(inX, float(${n}));
                float mapY = mapCoord(inY, float(${e}));

                if (${o} == 1) {
                  int coordY = int(round(mapY));
                  int coordX = int(round(mapX));
                  outputValue = readWithFillValue(batch, coordY, coordX,
                    channel);
                } else {
                  float yFloor = floor(mapY);
                  float xFloor = floor(mapX);
                  float yCeil = yFloor + 1.0;
                  float xCeil = xFloor + 1.0;
                  float valueYFloor = (xCeil - mapX) *
                  readWithFillValue(batch, int(yFloor), int(xFloor), channel) +
                  (mapX - xFloor) *
                  readWithFillValue(batch, int(yFloor), int(xCeil), channel);
                  float valueYCeil = (xCeil - mapX) *
                  readWithFillValue(batch, int(yCeil), int(xFloor), channel) +
                  (mapX - xFloor) *
                  readWithFillValue(batch, int(yCeil), int(xCeil), channel);
                  outputValue = (yCeil - mapY) * valueYFloor +
                  (mapY - yFloor) * valueYCeil;
                }
              }
              setOutput(outputValue);
            }
        `}};C();function rv(e){const{inputs:n,backend:t,attrs:a}=e,{image:r,transforms:s}=n,{interpolation:o,fillMode:i,fillValue:u,outputShape:l}=a,[c,d,p,h]=r.shape,[f,g]=l??[d,p],x=new av(d,p,o,i,u,[c,f,g,h]);return t.runWebGLProgram(x,[r,s],"float32")}var sv={kernelName:jr,backendName:"webgl",kernelFunc:rv};C();function ov(e){const{inputs:n,attrs:t,backend:a}=e,{axis:r}=t,{x:s}=n;Fe(s,"unique"),console.warn("WARNING: ","UI might be locked temporarily as data is being downloaded");const o=a.readSync(s.dataId),{outputValues:i,outputShape:u,indices:l}=sc(o,r,s.shape,s.dtype);return[a.makeTensorInfo(u,s.dtype,i),a.makeTensorInfo([l.length],"int32",l)]}var iv={kernelName:Es,backendName:"webgl",kernelFunc:ov};C();function uv(e){const{inputs:n,backend:t,attrs:a}=e,{value:r}=n;let{axis:s}=a;s<0&&(s+=r.shape.length);const o=r,i=o.shape.length,u=r.shape[s],l=new Array(i-1);let c=0;for(let g=0;g<i;g++)g!==s&&(l[c++]=o.shape[g]);const d=[],p=new Array(i).fill(0),h=o.shape.slice();h[s]=1;const f=new Array(u);for(let g=0;g<f.length;g++){p[s]=g;const x=Ue({inputs:{x:o},backend:t,attrs:{begin:p,size:h}}),m=S({inputs:{x},backend:t,attrs:{shape:l}});f[g]=m,d.push(x)}return d.forEach(g=>t.disposeIntermediateTensorInfo(g)),f}var lv={kernelName:au,backendName:"webgl",kernelFunc:uv},cv=class{constructor(e,n){this.variableNames=["x","segmentIds"];const t=e.windowSize,a=e.batchSize,r=e.inSize,s=e.numSegments,o=s*Math.ceil(r/t);this.outputShape=[a,o];const i="0.0",u="sumValue",l=Math.floor(t/4)*4,c=t%4,d=`
        sumValue += dot(values, segFilter);
    `;let p="";r%t>0&&(p=`
        if (inIdx < 0 || inIdx >= ${r}) {
          return initializationValue;
        }
      `);let h="";r%t>0&&(h=`
        if (inIdx < 0 || inIdx >= ${r}) {
          return -1.0;
        }
      `),this.userCode=`
      const float initializationValue = ${i};

      float getValue(int batch, int inIdx) {
        ${p}
        return getX(batch, inIdx);
      }

      float getSegmentIdAtIndex(int inIdx) {
        ${h}
        return getSegmentIds(inIdx);
      }

      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];
        int outIdx = coords[1];
        int inOffset = int(floor(float(outIdx) / float(
          ${s})) * float(${t}));
        int currentSeg = int(mod(float(outIdx), float(${s})));

        float sumValue = 0.0;

        for (int i = 0; i < ${l}; i += 4) {
          int inIdx = inOffset + i;
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            getValue(batch, inIdx + 3)
          );

          vec4 segFilter = vec4(
            int(getSegmentIdAtIndex(inIdx)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 1)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 2)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 3)) == currentSeg ? 1 : 0
          );

          ${d}
        }

        int inIdx = inOffset + ${l};
        if (${c===1}) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            initializationValue,
            initializationValue,
            initializationValue
          );

          int inIdxSeg = int(getSegmentIdAtIndex(inIdx));

          vec4 segFilter = vec4(
            int(getSegmentIdAtIndex(inIdx)) == currentSeg ? 1 : 0,
            0,
            0,
            0
          );

          ${d}
        } else if (${c===2}) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            initializationValue,
            initializationValue
          );

          vec4 segFilter = vec4(
            int(getSegmentIdAtIndex(inIdx)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 1)) == currentSeg ? 1 : 0,
              0,
              0
          );

          ${d}
        } else if (${c===3}) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            initializationValue
          );

          vec4 segFilter = vec4(
            int(getSegmentIdAtIndex(inIdx)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 1)) == currentSeg ? 1 : 0,
            int(getSegmentIdAtIndex(inIdx + 2)) == currentSeg ? 1 : 0,
            0
          );

          ${d}
        }
        setOutput(${u});
      }
    `}};C();function dv(e){const{inputs:n,backend:t,attrs:a}=e,{x:r,segmentIds:s}=n,{numSegments:o}=a,i=r.shape.length,u=[];let l=0;const c=ae([l],i);let d=r;c!=null&&(d=M({inputs:{x:r},backend:t,attrs:{perm:c}}),u.push(d),l=re(1,i)[0]);const p=Ro(d.shape,l,o),h=E([d.shape[l]]),f=S({inputs:{x:d},backend:t,attrs:{shape:[-1,h]}});u.push(f);const g=Mt(r.dtype),x=(b,y,I,N,k)=>{const A=b.shape[0],O=b.shape[1],D=Pi(O,k),z=new cv({windowSize:D,inSize:O,batchSize:A,numSegments:k},y),X=t.compileAndRun(z,[b,I],N);if(u.push(X),X.shape[1]===k)return X;const J=hr({backend:t,attrs:{start:0,stop:k,step:1,dtype:"float32"}}),q=fr({inputs:{x:J},backend:t,attrs:{reps:[O/D]}});return u.push(J),u.push(q),x(X,y,q,N,k)},m=x(f,"unsortedSegmentSum",s,g,o),v=S({inputs:{x:m},backend:t,attrs:{shape:p}});let R=v;if(c!=null){u.push(v);const b=Wn(c);R=M({inputs:{x:R},backend:t,attrs:{perm:b}})}return u.forEach(b=>t.disposeIntermediateTensorInfo(b)),R}var pv={kernelName:wr,backendName:"webgl",kernelFunc:dv};C();var hv=[Qc,Jc,nd,sd,id,cd,pd,fd,Cd,$d,yd,wd,Ed,Fd,_d,Bd,Ud,zd,Xd,jd,Zd,sp,ip,dp,hp,vp,bp,Tp,Pc,Np,Fp,Lp,Gp,Xp,jp,Yp,Zp,nh,sh,uh,ch,ph,fh,gh,vh,yh,Th,Nh,Oh,Fh,Dh,Vh,Gh,Xh,qh,Yh,Zh,ef,nf,rf,of,df,ff,gf,vf,Rf,Tf,Ef,Ff,Fc,Df,Op,Bf,Wf,zf,_c,jf,Zf,ex,rx,ix,dx,fx,Cx,Rx,Tx,Ix,Ox,Fx,Dx,Vx,Wx,Gx,Hx,Kx,Qx,tm,sm,hm,Vc,gm,$m,ym,wm,xp,Em,Om,Fm,_m,Um,Bc,Mm,zm,Xm,jm,qm,mp,lm,Zm,ng,og,Wc,cg,hg,gg,$g,Sg,wg,Eg,Ag,Dg,Bg,Wg,zg,jg,Qg,tC,rC,ap,dm,iC,lC,dC,hC,xC,gC,vC,bC,yC,wC,NC,kC,AC,DC,LC,VC,WC,cm,jc,zC,KC,qC,ZC,nv,sv,qc,iv,lv,pv,km];for(const e of hv)Zo(e);export{Nt as GPGPUContext,Va as MathBackendWebGL,Ac as forceHalfFloat,g$ as gpgpu_util,ou as setWebGLContext,C$ as version_webgl,v$ as webgl,m$ as webgl_util};
