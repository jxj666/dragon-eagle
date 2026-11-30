(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&n(o)}).observe(document,{childList:!0,subtree:!0});function e(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=e(s);fetch(s.href,r)}})();/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Wa="170",ku=0,Tl=1,Hu=2,mh=1,gh=2,Tn=3,ti=0,Oe=1,fn=2,Ln=0,Zi=1,Go=2,Al=3,Rl=4,Vu=5,mi=100,Gu=101,Wu=102,Xu=103,qu=104,$u=200,Yu=201,Zu=202,Ju=203,Wo=204,Xo=205,ju=206,Ku=207,Qu=208,td=209,ed=210,nd=211,id=212,sd=213,rd=214,qo=0,$o=1,Yo=2,es=3,Zo=4,Jo=5,jo=6,Ko=7,vh=0,od=1,ad=2,Kn=0,ld=1,cd=2,hd=3,ud=4,dd=5,fd=6,pd=7,_h=300,ns=301,is=302,Qo=303,ta=304,Hr=306,ea=1e3,_i=1001,na=1002,Xe=1003,md=1004,$s=1005,Le=1006,eo=1007,jn=1008,Un=1009,xh=1010,yh=1011,Us=1012,Xa=1013,Mi=1014,Cn=1015,Hs=1016,qa=1017,$a=1018,ss=1020,Mh=35902,Sh=1021,bh=1022,cn=1023,Eh=1024,wh=1025,Ji=1026,rs=1027,Th=1028,Ya=1029,Ah=1030,Za=1031,Ja=1033,br=33776,Er=33777,wr=33778,Tr=33779,ia=35840,sa=35841,ra=35842,oa=35843,aa=36196,la=37492,ca=37496,ha=37808,ua=37809,da=37810,fa=37811,pa=37812,ma=37813,ga=37814,va=37815,_a=37816,xa=37817,ya=37818,Ma=37819,Sa=37820,ba=37821,Ar=36492,Ea=36494,wa=36495,Rh=36283,Ta=36284,Aa=36285,Ra=36286,gd=3200,vd=3201,Ch=0,_d=1,Zn="",Ge="srgb",as="srgb-linear",Vr="linear",se="srgb",Ri=7680,Cl=519,xd=512,yd=513,Md=514,Ph=515,Sd=516,bd=517,Ed=518,wd=519,Ca=35044,Pl=35048,Ll="300 es",Pn=2e3,Pr=2001;class ls{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const s=this._listeners[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}}const Ee=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Dl=1234567;const As=Math.PI/180,Ns=180/Math.PI;function mn(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ee[i&255]+Ee[i>>8&255]+Ee[i>>16&255]+Ee[i>>24&255]+"-"+Ee[t&255]+Ee[t>>8&255]+"-"+Ee[t>>16&15|64]+Ee[t>>24&255]+"-"+Ee[e&63|128]+Ee[e>>8&255]+"-"+Ee[e>>16&255]+Ee[e>>24&255]+Ee[n&255]+Ee[n>>8&255]+Ee[n>>16&255]+Ee[n>>24&255]).toLowerCase()}function ye(i,t,e){return Math.max(t,Math.min(e,i))}function ja(i,t){return(i%t+t)%t}function Td(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function Ad(i,t,e){return i!==t?(e-i)/(t-i):0}function Rs(i,t,e){return(1-e)*i+e*t}function Rd(i,t,e,n){return Rs(i,t,1-Math.exp(-e*n))}function Cd(i,t=1){return t-Math.abs(ja(i,t*2)-t)}function Pd(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function Ld(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function Dd(i,t){return i+Math.floor(Math.random()*(t-i+1))}function Id(i,t){return i+Math.random()*(t-i)}function Ud(i){return i*(.5-Math.random())}function Nd(i){i!==void 0&&(Dl=i);let t=Dl+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Od(i){return i*As}function Fd(i){return i*Ns}function Bd(i){return(i&i-1)===0&&i!==0}function zd(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function kd(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Hd(i,t,e,n,s){const r=Math.cos,o=Math.sin,a=r(e/2),l=o(e/2),c=r((t+n)/2),h=o((t+n)/2),u=r((t-n)/2),f=o((t-n)/2),d=r((n-t)/2),g=o((n-t)/2);switch(s){case"XYX":i.set(a*h,l*u,l*f,a*c);break;case"YZY":i.set(l*f,a*h,l*u,a*c);break;case"ZXZ":i.set(l*u,l*f,a*h,a*c);break;case"XZX":i.set(a*h,l*g,l*d,a*c);break;case"YXY":i.set(l*d,a*h,l*g,a*c);break;case"ZYZ":i.set(l*g,l*d,a*h,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function ln(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function ee(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const xi={DEG2RAD:As,RAD2DEG:Ns,generateUUID:mn,clamp:ye,euclideanModulo:ja,mapLinear:Td,inverseLerp:Ad,lerp:Rs,damp:Rd,pingpong:Cd,smoothstep:Pd,smootherstep:Ld,randInt:Dd,randFloat:Id,randFloatSpread:Ud,seededRandom:Nd,degToRad:Od,radToDeg:Fd,isPowerOfTwo:Bd,ceilPowerOfTwo:zd,floorPowerOfTwo:kd,setQuaternionFromProperEuler:Hd,normalize:ee,denormalize:ln};class tt{constructor(t=0,e=0){tt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(ye(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class kt{constructor(t,e,n,s,r,o,a,l,c){kt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c)}set(t,e,n,s,r,o,a,l,c){const h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],d=n[5],g=n[8],v=s[0],m=s[3],p=s[6],y=s[1],_=s[4],x=s[7],P=s[2],A=s[5],w=s[8];return r[0]=o*v+a*y+l*P,r[3]=o*m+a*_+l*A,r[6]=o*p+a*x+l*w,r[1]=c*v+h*y+u*P,r[4]=c*m+h*_+u*A,r[7]=c*p+h*x+u*w,r[2]=f*v+d*y+g*P,r[5]=f*m+d*_+g*A,r[8]=f*p+d*x+g*w,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=h*o-a*c,f=a*l-h*r,d=c*r-o*l,g=e*u+n*f+s*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return t[0]=u*v,t[1]=(s*c-h*n)*v,t[2]=(a*n-s*o)*v,t[3]=f*v,t[4]=(h*e-s*l)*v,t[5]=(s*r-a*e)*v,t[6]=d*v,t[7]=(n*l-c*e)*v,t[8]=(o*e-n*r)*v,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(no.makeScale(t,e)),this}rotate(t){return this.premultiply(no.makeRotation(-t)),this}translate(t,e){return this.premultiply(no.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const no=new kt;function Lh(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Lr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Vd(){const i=Lr("canvas");return i.style.display="block",i}const Il={};function Es(i){i in Il||(Il[i]=!0,console.warn(i))}function Gd(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function Wd(i){const t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Xd(i){const t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const $t={enabled:!0,workingColorSpace:as,spaces:{},convert:function(i,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===se&&(i.r=Dn(i.r),i.g=Dn(i.g),i.b=Dn(i.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(i.applyMatrix3(this.spaces[t].toXYZ),i.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===se&&(i.r=ji(i.r),i.g=ji(i.g),i.b=ji(i.b))),i},fromWorkingColorSpace:function(i,t){return this.convert(i,this.workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Zn?Vr:this.spaces[i].transfer},getLuminanceCoefficients:function(i,t=this.workingColorSpace){return i.fromArray(this.spaces[t].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,t,e){return i.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function Dn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ji(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}const Ul=[.64,.33,.3,.6,.15,.06],Nl=[.2126,.7152,.0722],Ol=[.3127,.329],Fl=new kt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Bl=new kt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);$t.define({[as]:{primaries:Ul,whitePoint:Ol,transfer:Vr,toXYZ:Fl,fromXYZ:Bl,luminanceCoefficients:Nl,workingColorSpaceConfig:{unpackColorSpace:Ge},outputColorSpaceConfig:{drawingBufferColorSpace:Ge}},[Ge]:{primaries:Ul,whitePoint:Ol,transfer:se,toXYZ:Fl,fromXYZ:Bl,luminanceCoefficients:Nl,outputColorSpaceConfig:{drawingBufferColorSpace:Ge}}});let Ci;class qd{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Ci===void 0&&(Ci=Lr("canvas")),Ci.width=t.width,Ci.height=t.height;const n=Ci.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Ci}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Lr("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Dn(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Dn(e[n]/255)*255):e[n]=Dn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let $d=0;class Dh{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:$d++}),this.uuid=mn(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(io(s[o].image)):r.push(io(s[o]))}else r=io(s);n.url=r}return e||(t.images[this.uuid]=n),n}}function io(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?qd.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Yd=0;class Ae extends ls{constructor(t=Ae.DEFAULT_IMAGE,e=Ae.DEFAULT_MAPPING,n=_i,s=_i,r=Le,o=jn,a=cn,l=Un,c=Ae.DEFAULT_ANISOTROPY,h=Zn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Yd++}),this.uuid=mn(),this.name="",this.source=new Dh(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new tt(0,0),this.repeat=new tt(1,1),this.center=new tt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new kt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==_h)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ea:t.x=t.x-Math.floor(t.x);break;case _i:t.x=t.x<0?0:1;break;case na:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ea:t.y=t.y-Math.floor(t.y);break;case _i:t.y=t.y<0?0:1;break;case na:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Ae.DEFAULT_IMAGE=null;Ae.DEFAULT_MAPPING=_h;Ae.DEFAULT_ANISOTROPY=1;class fe{constructor(t=0,e=0,n=0,s=1){fe.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r;const l=t.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],g=l[9],v=l[2],m=l[6],p=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-v)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+v)<.1&&Math.abs(g+m)<.1&&Math.abs(c+d+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const _=(c+1)/2,x=(d+1)/2,P=(p+1)/2,A=(h+f)/4,w=(u+v)/4,R=(g+m)/4;return _>x&&_>P?_<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(_),s=A/n,r=w/n):x>P?x<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),n=A/s,r=R/s):P<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(P),n=w/r,s=R/r),this.set(n,s,r,e),this}let y=Math.sqrt((m-g)*(m-g)+(u-v)*(u-v)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(m-g)/y,this.y=(u-v)/y,this.z=(f-h)/y,this.w=Math.acos((c+d+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Zd extends ls{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new fe(0,0,t,e),this.scissorTest=!1,this.viewport=new fe(0,0,t,e);const s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Le,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new Ae(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new Dh(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ei extends Zd{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Ih extends Ae{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Xe,this.minFilter=Xe,this.wrapR=_i,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Jd extends Ae{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Xe,this.minFilter=Xe,this.wrapR=_i,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class cs{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3];const f=r[o+0],d=r[o+1],g=r[o+2],v=r[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=f,t[e+1]=d,t[e+2]=g,t[e+3]=v;return}if(u!==v||l!==f||c!==d||h!==g){let m=1-a;const p=l*f+c*d+h*g+u*v,y=p>=0?1:-1,_=1-p*p;if(_>Number.EPSILON){const P=Math.sqrt(_),A=Math.atan2(P,p*y);m=Math.sin(m*A)/P,a=Math.sin(a*A)/P}const x=a*y;if(l=l*m+f*x,c=c*m+d*x,h=h*m+g*x,u=u*m+v*x,m===1-a){const P=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=P,c*=P,h*=P,u*=P}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,o){const a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[o],f=r[o+1],d=r[o+2],g=r[o+3];return t[e]=a*g+h*u+l*d-c*f,t[e+1]=l*g+h*f+c*u-a*d,t[e+2]=c*g+h*d+a*f-l*u,t[e+3]=h*g-a*u-l*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),u=a(r/2),f=l(n/2),d=l(s/2),g=l(r/2);switch(o){case"XYZ":this._x=f*h*u+c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u-f*d*g;break;case"YXZ":this._x=f*h*u+c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u+f*d*g;break;case"ZXY":this._x=f*h*u-c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u-f*d*g;break;case"ZYX":this._x=f*h*u-c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u+f*d*g;break;case"YZX":this._x=f*h*u+c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u-f*d*g;break;case"XZY":this._x=f*h*u-c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u+f*d*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],u=e[10],f=n+a+u;if(f>0){const d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(o-s)*d}else if(n>a&&n>u){const d=2*Math.sqrt(1+n-a-u);this._w=(h-l)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+c)/d}else if(a>u){const d=2*Math.sqrt(1+a-n-u);this._w=(r-c)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(l+h)/d}else{const d=2*Math.sqrt(1+u-n-a);this._w=(o-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ye(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,s=this._y,r=this._z,o=this._w;let a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;const l=1-a*a;if(l<=Number.EPSILON){const d=1-e;return this._w=d*o+e*this._w,this._x=d*n+e*this._x,this._y=d*s+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,a),u=Math.sin((1-e)*h)/c,f=Math.sin(e*h)/c;return this._w=o*u+this._w*f,this._x=n*u+this._x*f,this._y=s*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class L{constructor(t=0,e=0,n=0){L.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(zl.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(zl.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*n),h=2*(a*e-r*s),u=2*(r*n-o*e);return this.x=e+l*c+o*u-a*h,this.y=n+l*h+a*c-r*u,this.z=s+l*u+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return so.copy(this).projectOnVector(t),this.sub(so)}reflect(t){return this.sub(so.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(ye(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const so=new L,zl=new cs;class wi{constructor(t=new L(1/0,1/0,1/0),e=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(sn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(sn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=sn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,sn):sn.fromBufferAttribute(r,o),sn.applyMatrix4(t.matrixWorld),this.expandByPoint(sn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ys.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ys.copy(n.boundingBox)),Ys.applyMatrix4(t.matrixWorld),this.union(Ys)}const s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,sn),sn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ps),Zs.subVectors(this.max,ps),Pi.subVectors(t.a,ps),Li.subVectors(t.b,ps),Di.subVectors(t.c,ps),Hn.subVectors(Li,Pi),Vn.subVectors(Di,Li),oi.subVectors(Pi,Di);let e=[0,-Hn.z,Hn.y,0,-Vn.z,Vn.y,0,-oi.z,oi.y,Hn.z,0,-Hn.x,Vn.z,0,-Vn.x,oi.z,0,-oi.x,-Hn.y,Hn.x,0,-Vn.y,Vn.x,0,-oi.y,oi.x,0];return!ro(e,Pi,Li,Di,Zs)||(e=[1,0,0,0,1,0,0,0,1],!ro(e,Pi,Li,Di,Zs))?!1:(Js.crossVectors(Hn,Vn),e=[Js.x,Js.y,Js.z],ro(e,Pi,Li,Di,Zs))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,sn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(sn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Mn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Mn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Mn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Mn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Mn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Mn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Mn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Mn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Mn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Mn=[new L,new L,new L,new L,new L,new L,new L,new L],sn=new L,Ys=new wi,Pi=new L,Li=new L,Di=new L,Hn=new L,Vn=new L,oi=new L,ps=new L,Zs=new L,Js=new L,ai=new L;function ro(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){ai.fromArray(i,r);const a=s.x*Math.abs(ai.x)+s.y*Math.abs(ai.y)+s.z*Math.abs(ai.z),l=t.dot(ai),c=e.dot(ai),h=n.dot(ai);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}const jd=new wi,ms=new L,oo=new L;class Gr{constructor(t=new L,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):jd.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ms.subVectors(t,this.center);const e=ms.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(ms,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(oo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ms.copy(t.center).add(oo)),this.expandByPoint(ms.copy(t.center).sub(oo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Sn=new L,ao=new L,js=new L,Gn=new L,lo=new L,Ks=new L,co=new L;class Ka{constructor(t=new L,e=new L(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Sn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Sn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Sn.copy(this.origin).addScaledVector(this.direction,e),Sn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){ao.copy(t).add(e).multiplyScalar(.5),js.copy(e).sub(t).normalize(),Gn.copy(this.origin).sub(ao);const r=t.distanceTo(e)*.5,o=-this.direction.dot(js),a=Gn.dot(this.direction),l=-Gn.dot(js),c=Gn.lengthSq(),h=Math.abs(1-o*o);let u,f,d,g;if(h>0)if(u=o*l-a,f=o*a-l,g=r*h,u>=0)if(f>=-g)if(f<=g){const v=1/h;u*=v,f*=v,d=u*(u+o*f+2*a)+f*(o*u+f+2*l)+c}else f=r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f<=-g?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=g?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(ao).addScaledVector(js,f),d}intersectSphere(t,e){Sn.subVectors(t.center,this.origin);const n=Sn.dot(this.direction),s=Sn.dot(Sn)-n*n,r=t.radius*t.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,s=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,s=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,o=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,o=(t.min.y-f.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(t.min.z-f.z)*u,l=(t.max.z-f.z)*u):(a=(t.max.z-f.z)*u,l=(t.min.z-f.z)*u),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Sn)!==null}intersectTriangle(t,e,n,s,r){lo.subVectors(e,t),Ks.subVectors(n,t),co.crossVectors(lo,Ks);let o=this.direction.dot(co),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Gn.subVectors(this.origin,t);const l=a*this.direction.dot(Ks.crossVectors(Gn,Ks));if(l<0)return null;const c=a*this.direction.dot(lo.cross(Gn));if(c<0||l+c>o)return null;const h=-a*Gn.dot(co);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ne{constructor(t,e,n,s,r,o,a,l,c,h,u,f,d,g,v,m){ne.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c,h,u,f,d,g,v,m)}set(t,e,n,s,r,o,a,l,c,h,u,f,d,g,v,m){const p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=f,p[3]=d,p[7]=g,p[11]=v,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ne().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,s=1/Ii.setFromMatrixColumn(t,0).length(),r=1/Ii.setFromMatrixColumn(t,1).length(),o=1/Ii.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const f=o*h,d=o*u,g=a*h,v=a*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=d+g*c,e[5]=f-v*c,e[9]=-a*l,e[2]=v-f*c,e[6]=g+d*c,e[10]=o*l}else if(t.order==="YXZ"){const f=l*h,d=l*u,g=c*h,v=c*u;e[0]=f+v*a,e[4]=g*a-d,e[8]=o*c,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=d*a-g,e[6]=v+f*a,e[10]=o*l}else if(t.order==="ZXY"){const f=l*h,d=l*u,g=c*h,v=c*u;e[0]=f-v*a,e[4]=-o*u,e[8]=g+d*a,e[1]=d+g*a,e[5]=o*h,e[9]=v-f*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){const f=o*h,d=o*u,g=a*h,v=a*u;e[0]=l*h,e[4]=g*c-d,e[8]=f*c+v,e[1]=l*u,e[5]=v*c+f,e[9]=d*c-g,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){const f=o*l,d=o*c,g=a*l,v=a*c;e[0]=l*h,e[4]=v-f*u,e[8]=g*u+d,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=d*u+g,e[10]=f-v*u}else if(t.order==="XZY"){const f=o*l,d=o*c,g=a*l,v=a*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=f*u+v,e[5]=o*h,e[9]=d*u-g,e[2]=g*u-d,e[6]=a*h,e[10]=v*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Kd,t,Qd)}lookAt(t,e,n){const s=this.elements;return ke.subVectors(t,e),ke.lengthSq()===0&&(ke.z=1),ke.normalize(),Wn.crossVectors(n,ke),Wn.lengthSq()===0&&(Math.abs(n.z)===1?ke.x+=1e-4:ke.z+=1e-4,ke.normalize(),Wn.crossVectors(n,ke)),Wn.normalize(),Qs.crossVectors(ke,Wn),s[0]=Wn.x,s[4]=Qs.x,s[8]=ke.x,s[1]=Wn.y,s[5]=Qs.y,s[9]=ke.y,s[2]=Wn.z,s[6]=Qs.z,s[10]=ke.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],d=n[13],g=n[2],v=n[6],m=n[10],p=n[14],y=n[3],_=n[7],x=n[11],P=n[15],A=s[0],w=s[4],R=s[8],b=s[12],S=s[1],D=s[5],k=s[9],F=s[13],W=s[2],Y=s[6],G=s[10],K=s[14],H=s[3],lt=s[7],mt=s[11],Mt=s[15];return r[0]=o*A+a*S+l*W+c*H,r[4]=o*w+a*D+l*Y+c*lt,r[8]=o*R+a*k+l*G+c*mt,r[12]=o*b+a*F+l*K+c*Mt,r[1]=h*A+u*S+f*W+d*H,r[5]=h*w+u*D+f*Y+d*lt,r[9]=h*R+u*k+f*G+d*mt,r[13]=h*b+u*F+f*K+d*Mt,r[2]=g*A+v*S+m*W+p*H,r[6]=g*w+v*D+m*Y+p*lt,r[10]=g*R+v*k+m*G+p*mt,r[14]=g*b+v*F+m*K+p*Mt,r[3]=y*A+_*S+x*W+P*H,r[7]=y*w+_*D+x*Y+P*lt,r[11]=y*R+_*k+x*G+P*mt,r[15]=y*b+_*F+x*K+P*Mt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],u=t[6],f=t[10],d=t[14],g=t[3],v=t[7],m=t[11],p=t[15];return g*(+r*l*u-s*c*u-r*a*f+n*c*f+s*a*d-n*l*d)+v*(+e*l*d-e*c*f+r*o*f-s*o*d+s*c*h-r*l*h)+m*(+e*c*u-e*a*d-r*o*u+n*o*d+r*a*h-n*c*h)+p*(-s*a*h-e*l*u+e*a*f+s*o*u-n*o*f+n*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=t[9],f=t[10],d=t[11],g=t[12],v=t[13],m=t[14],p=t[15],y=u*m*c-v*f*c+v*l*d-a*m*d-u*l*p+a*f*p,_=g*f*c-h*m*c-g*l*d+o*m*d+h*l*p-o*f*p,x=h*v*c-g*u*c+g*a*d-o*v*d-h*a*p+o*u*p,P=g*u*l-h*v*l-g*a*f+o*v*f+h*a*m-o*u*m,A=e*y+n*_+s*x+r*P;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const w=1/A;return t[0]=y*w,t[1]=(v*f*r-u*m*r-v*s*d+n*m*d+u*s*p-n*f*p)*w,t[2]=(a*m*r-v*l*r+v*s*c-n*m*c-a*s*p+n*l*p)*w,t[3]=(u*l*r-a*f*r-u*s*c+n*f*c+a*s*d-n*l*d)*w,t[4]=_*w,t[5]=(h*m*r-g*f*r+g*s*d-e*m*d-h*s*p+e*f*p)*w,t[6]=(g*l*r-o*m*r-g*s*c+e*m*c+o*s*p-e*l*p)*w,t[7]=(o*f*r-h*l*r+h*s*c-e*f*c-o*s*d+e*l*d)*w,t[8]=x*w,t[9]=(g*u*r-h*v*r-g*n*d+e*v*d+h*n*p-e*u*p)*w,t[10]=(o*v*r-g*a*r+g*n*c-e*v*c-o*n*p+e*a*p)*w,t[11]=(h*a*r-o*u*r-h*n*c+e*u*c+o*n*d-e*a*d)*w,t[12]=P*w,t[13]=(h*v*s-g*u*s+g*n*f-e*v*f-h*n*m+e*u*m)*w,t[14]=(g*a*s-o*v*s-g*n*l+e*v*l+o*n*m-e*a*m)*w,t[15]=(o*u*s-h*a*s+h*n*l-e*u*l-o*n*f+e*a*f)*w,this}scale(t){const e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,u=a+a,f=r*c,d=r*h,g=r*u,v=o*h,m=o*u,p=a*u,y=l*c,_=l*h,x=l*u,P=n.x,A=n.y,w=n.z;return s[0]=(1-(v+p))*P,s[1]=(d+x)*P,s[2]=(g-_)*P,s[3]=0,s[4]=(d-x)*A,s[5]=(1-(f+p))*A,s[6]=(m+y)*A,s[7]=0,s[8]=(g+_)*w,s[9]=(m-y)*w,s[10]=(1-(f+v))*w,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;let r=Ii.set(s[0],s[1],s[2]).length();const o=Ii.set(s[4],s[5],s[6]).length(),a=Ii.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],rn.copy(this);const c=1/r,h=1/o,u=1/a;return rn.elements[0]*=c,rn.elements[1]*=c,rn.elements[2]*=c,rn.elements[4]*=h,rn.elements[5]*=h,rn.elements[6]*=h,rn.elements[8]*=u,rn.elements[9]*=u,rn.elements[10]*=u,e.setFromRotationMatrix(rn),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=Pn){const l=this.elements,c=2*r/(e-t),h=2*r/(n-s),u=(e+t)/(e-t),f=(n+s)/(n-s);let d,g;if(a===Pn)d=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===Pr)d=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=d,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=Pn){const l=this.elements,c=1/(e-t),h=1/(n-s),u=1/(o-r),f=(e+t)*c,d=(n+s)*h;let g,v;if(a===Pn)g=(o+r)*u,v=-2*u;else if(a===Pr)g=r*u,v=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-d,l[2]=0,l[6]=0,l[10]=v,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Ii=new L,rn=new ne,Kd=new L(0,0,0),Qd=new L(1,1,1),Wn=new L,Qs=new L,ke=new L,kl=new ne,Hl=new cs;class gn{constructor(t=0,e=0,n=0,s=gn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(ye(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ye(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ye(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ye(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(ye(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-ye(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return kl.makeRotationFromQuaternion(t),this.setFromRotationMatrix(kl,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Hl.setFromEuler(this),this.setFromQuaternion(Hl,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}gn.DEFAULT_ORDER="XYZ";class Qa{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let tf=0;const Vl=new L,Ui=new cs,bn=new ne,tr=new L,gs=new L,ef=new L,nf=new cs,Gl=new L(1,0,0),Wl=new L(0,1,0),Xl=new L(0,0,1),ql={type:"added"},sf={type:"removed"},Ni={type:"childadded",child:null},ho={type:"childremoved",child:null};class ge extends ls{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:tf++}),this.uuid=mn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=ge.DEFAULT_UP.clone();const t=new L,e=new gn,n=new cs,s=new L(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ne},normalMatrix:{value:new kt}}),this.matrix=new ne,this.matrixWorld=new ne,this.matrixAutoUpdate=ge.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=ge.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Qa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ui.setFromAxisAngle(t,e),this.quaternion.multiply(Ui),this}rotateOnWorldAxis(t,e){return Ui.setFromAxisAngle(t,e),this.quaternion.premultiply(Ui),this}rotateX(t){return this.rotateOnAxis(Gl,t)}rotateY(t){return this.rotateOnAxis(Wl,t)}rotateZ(t){return this.rotateOnAxis(Xl,t)}translateOnAxis(t,e){return Vl.copy(t).applyQuaternion(this.quaternion),this.position.add(Vl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Gl,t)}translateY(t){return this.translateOnAxis(Wl,t)}translateZ(t){return this.translateOnAxis(Xl,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(bn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?tr.copy(t):tr.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),gs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?bn.lookAt(gs,tr,this.up):bn.lookAt(tr,gs,this.up),this.quaternion.setFromRotationMatrix(bn),s&&(bn.extractRotation(s.matrixWorld),Ui.setFromRotationMatrix(bn),this.quaternion.premultiply(Ui.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(ql),Ni.child=t,this.dispatchEvent(Ni),Ni.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(sf),ho.child=t,this.dispatchEvent(ho),ho.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),bn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),bn.multiply(t.parent.matrixWorld)),t.applyMatrix4(bn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(ql),Ni.child=t,this.dispatchEvent(Ni),Ni.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(gs,t,ef),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(gs,nf,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){const a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),u=o(t.shapes),f=o(t.skeletons),d=o(t.animations),g=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){const l=[];for(const c in a){const h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}}ge.DEFAULT_UP=new L(0,1,0);ge.DEFAULT_MATRIX_AUTO_UPDATE=!0;ge.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const on=new L,En=new L,uo=new L,wn=new L,Oi=new L,Fi=new L,$l=new L,fo=new L,po=new L,mo=new L,go=new fe,vo=new fe,_o=new fe;class Ke{constructor(t=new L,e=new L,n=new L){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),on.subVectors(t,e),s.cross(on);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){on.subVectors(s,e),En.subVectors(n,e),uo.subVectors(t,e);const o=on.dot(on),a=on.dot(En),l=on.dot(uo),c=En.dot(En),h=En.dot(uo),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;const f=1/u,d=(c*l-a*h)*f,g=(o*h-a*l)*f;return r.set(1-d-g,g,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,wn)===null?!1:wn.x>=0&&wn.y>=0&&wn.x+wn.y<=1}static getInterpolation(t,e,n,s,r,o,a,l){return this.getBarycoord(t,e,n,s,wn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,wn.x),l.addScaledVector(o,wn.y),l.addScaledVector(a,wn.z),l)}static getInterpolatedAttribute(t,e,n,s,r,o){return go.setScalar(0),vo.setScalar(0),_o.setScalar(0),go.fromBufferAttribute(t,e),vo.fromBufferAttribute(t,n),_o.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(go,r.x),o.addScaledVector(vo,r.y),o.addScaledVector(_o,r.z),o}static isFrontFacing(t,e,n,s){return on.subVectors(n,e),En.subVectors(t,e),on.cross(En).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return on.subVectors(this.c,this.b),En.subVectors(this.a,this.b),on.cross(En).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Ke.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Ke.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return Ke.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return Ke.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Ke.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,r=this.c;let o,a;Oi.subVectors(s,n),Fi.subVectors(r,n),fo.subVectors(t,n);const l=Oi.dot(fo),c=Fi.dot(fo);if(l<=0&&c<=0)return e.copy(n);po.subVectors(t,s);const h=Oi.dot(po),u=Fi.dot(po);if(h>=0&&u<=h)return e.copy(s);const f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return o=l/(l-h),e.copy(n).addScaledVector(Oi,o);mo.subVectors(t,r);const d=Oi.dot(mo),g=Fi.dot(mo);if(g>=0&&d<=g)return e.copy(r);const v=d*c-l*g;if(v<=0&&c>=0&&g<=0)return a=c/(c-g),e.copy(n).addScaledVector(Fi,a);const m=h*g-d*u;if(m<=0&&u-h>=0&&d-g>=0)return $l.subVectors(r,s),a=(u-h)/(u-h+(d-g)),e.copy(s).addScaledVector($l,a);const p=1/(m+v+f);return o=v*p,a=f*p,e.copy(n).addScaledVector(Oi,o).addScaledVector(Fi,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const Uh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Xn={h:0,s:0,l:0},er={h:0,s:0,l:0};function xo(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class Ot{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ge){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,$t.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=$t.workingColorSpace){return this.r=t,this.g=e,this.b=n,$t.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=$t.workingColorSpace){if(t=ja(t,1),e=ye(e,0,1),n=ye(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=xo(o,r,t+1/3),this.g=xo(o,r,t),this.b=xo(o,r,t-1/3)}return $t.toWorkingColorSpace(this,s),this}setStyle(t,e=Ge){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ge){const n=Uh[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Dn(t.r),this.g=Dn(t.g),this.b=Dn(t.b),this}copyLinearToSRGB(t){return this.r=ji(t.r),this.g=ji(t.g),this.b=ji(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ge){return $t.fromWorkingColorSpace(we.copy(this),t),Math.round(ye(we.r*255,0,255))*65536+Math.round(ye(we.g*255,0,255))*256+Math.round(ye(we.b*255,0,255))}getHexString(t=Ge){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=$t.workingColorSpace){$t.fromWorkingColorSpace(we.copy(this),e);const n=we.r,s=we.g,r=we.b,o=Math.max(n,s,r),a=Math.min(n,s,r);let l,c;const h=(a+o)/2;if(a===o)l=0,c=0;else{const u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=$t.workingColorSpace){return $t.fromWorkingColorSpace(we.copy(this),e),t.r=we.r,t.g=we.g,t.b=we.b,t}getStyle(t=Ge){$t.fromWorkingColorSpace(we.copy(this),t);const e=we.r,n=we.g,s=we.b;return t!==Ge?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Xn),this.setHSL(Xn.h+t,Xn.s+e,Xn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Xn),t.getHSL(er);const n=Rs(Xn.h,er.h,e),s=Rs(Xn.s,er.s,e),r=Rs(Xn.l,er.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const we=new Ot;Ot.NAMES=Uh;let rf=0;class si extends ls{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:rf++}),this.uuid=mn(),this.name="",this.blending=Zi,this.side=ti,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Wo,this.blendDst=Xo,this.blendEquation=mi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ot(0,0,0),this.blendAlpha=0,this.depthFunc=es,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Cl,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ri,this.stencilZFail=Ri,this.stencilZPass=Ri,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Zi&&(n.blending=this.blending),this.side!==ti&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Wo&&(n.blendSrc=this.blendSrc),this.blendDst!==Xo&&(n.blendDst=this.blendDst),this.blendEquation!==mi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==es&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Cl&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ri&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ri&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ri&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const o=[];for(const a in r){const l=r[a];delete l.metadata,o.push(l)}return o}if(e){const r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Wr extends si{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Ot(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gn,this.combine=vh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const me=new L,nr=new tt;class Qe{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Ca,this.updateRanges=[],this.gpuType=Cn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)nr.fromBufferAttribute(this,e),nr.applyMatrix3(t),this.setXY(e,nr.x,nr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)me.fromBufferAttribute(this,e),me.applyMatrix3(t),this.setXYZ(e,me.x,me.y,me.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)me.fromBufferAttribute(this,e),me.applyMatrix4(t),this.setXYZ(e,me.x,me.y,me.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)me.fromBufferAttribute(this,e),me.applyNormalMatrix(t),this.setXYZ(e,me.x,me.y,me.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)me.fromBufferAttribute(this,e),me.transformDirection(t),this.setXYZ(e,me.x,me.y,me.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=ln(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ee(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=ln(e,this.array)),e}setX(t,e){return this.normalized&&(e=ee(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=ln(e,this.array)),e}setY(t,e){return this.normalized&&(e=ee(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=ln(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ee(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=ln(e,this.array)),e}setW(t,e){return this.normalized&&(e=ee(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=ee(e,this.array),n=ee(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=ee(e,this.array),n=ee(n,this.array),s=ee(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=ee(e,this.array),n=ee(n,this.array),s=ee(s,this.array),r=ee(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Ca&&(t.usage=this.usage),t}}class Nh extends Qe{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Oh extends Qe{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class ie extends Qe{constructor(t,e,n){super(new Float32Array(t),e,n)}}let of=0;const Ye=new ne,yo=new ge,Bi=new L,He=new wi,vs=new wi,xe=new L;class Me extends ls{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:of++}),this.uuid=mn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Lh(t)?Oh:Nh)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new kt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Ye.makeRotationFromQuaternion(t),this.applyMatrix4(Ye),this}rotateX(t){return Ye.makeRotationX(t),this.applyMatrix4(Ye),this}rotateY(t){return Ye.makeRotationY(t),this.applyMatrix4(Ye),this}rotateZ(t){return Ye.makeRotationZ(t),this.applyMatrix4(Ye),this}translate(t,e,n){return Ye.makeTranslation(t,e,n),this.applyMatrix4(Ye),this}scale(t,e,n){return Ye.makeScale(t,e,n),this.applyMatrix4(Ye),this}lookAt(t){return yo.lookAt(t),yo.updateMatrix(),this.applyMatrix4(yo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Bi).negate(),this.translate(Bi.x,Bi.y,Bi.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let s=0,r=t.length;s<r;s++){const o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ie(n,3))}else{for(let n=0,s=e.count;n<s;n++){const r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new wi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const r=e[n];He.setFromBufferAttribute(r),this.morphTargetsRelative?(xe.addVectors(this.boundingBox.min,He.min),this.boundingBox.expandByPoint(xe),xe.addVectors(this.boundingBox.max,He.max),this.boundingBox.expandByPoint(xe)):(this.boundingBox.expandByPoint(He.min),this.boundingBox.expandByPoint(He.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Gr);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(t){const n=this.boundingSphere.center;if(He.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];vs.setFromBufferAttribute(a),this.morphTargetsRelative?(xe.addVectors(He.min,vs.min),He.expandByPoint(xe),xe.addVectors(He.max,vs.max),He.expandByPoint(xe)):(He.expandByPoint(vs.min),He.expandByPoint(vs.max))}He.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)xe.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(xe));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)xe.fromBufferAttribute(a,c),l&&(Bi.fromBufferAttribute(t,c),xe.add(Bi)),s=Math.max(s,n.distanceToSquared(xe))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Qe(new Float32Array(4*n.count),4));const o=this.getAttribute("tangent"),a=[],l=[];for(let R=0;R<n.count;R++)a[R]=new L,l[R]=new L;const c=new L,h=new L,u=new L,f=new tt,d=new tt,g=new tt,v=new L,m=new L;function p(R,b,S){c.fromBufferAttribute(n,R),h.fromBufferAttribute(n,b),u.fromBufferAttribute(n,S),f.fromBufferAttribute(r,R),d.fromBufferAttribute(r,b),g.fromBufferAttribute(r,S),h.sub(c),u.sub(c),d.sub(f),g.sub(f);const D=1/(d.x*g.y-g.x*d.y);isFinite(D)&&(v.copy(h).multiplyScalar(g.y).addScaledVector(u,-d.y).multiplyScalar(D),m.copy(u).multiplyScalar(d.x).addScaledVector(h,-g.x).multiplyScalar(D),a[R].add(v),a[b].add(v),a[S].add(v),l[R].add(m),l[b].add(m),l[S].add(m))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let R=0,b=y.length;R<b;++R){const S=y[R],D=S.start,k=S.count;for(let F=D,W=D+k;F<W;F+=3)p(t.getX(F+0),t.getX(F+1),t.getX(F+2))}const _=new L,x=new L,P=new L,A=new L;function w(R){P.fromBufferAttribute(s,R),A.copy(P);const b=a[R];_.copy(b),_.sub(P.multiplyScalar(P.dot(b))).normalize(),x.crossVectors(A,b);const D=x.dot(l[R])<0?-1:1;o.setXYZW(R,_.x,_.y,_.z,D)}for(let R=0,b=y.length;R<b;++R){const S=y[R],D=S.start,k=S.count;for(let F=D,W=D+k;F<W;F+=3)w(t.getX(F+0)),w(t.getX(F+1)),w(t.getX(F+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Qe(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);const s=new L,r=new L,o=new L,a=new L,l=new L,c=new L,h=new L,u=new L;if(t)for(let f=0,d=t.count;f<d;f+=3){const g=t.getX(f+0),v=t.getX(f+1),m=t.getX(f+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,v),o.fromBufferAttribute(e,m),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,m),a.add(h),l.add(h),c.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)xe.fromBufferAttribute(t,e),xe.normalize(),t.setXYZ(e,xe.x,xe.y,xe.z)}toNonIndexed(){function t(a,l){const c=a.array,h=a.itemSize,u=a.normalized,f=new c.constructor(l.length*h);let d=0,g=0;for(let v=0,m=l.length;v<m;v++){a.isInterleavedBufferAttribute?d=l[v]*a.data.stride+a.offset:d=l[v]*h;for(let p=0;p<h;p++)f[g++]=c[d++]}return new Qe(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Me,n=this.index.array,s=this.attributes;for(const a in s){const l=s[a],c=t(l,n);e.setAttribute(a,c)}const r=this.morphAttributes;for(const a in r){const l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){const f=c[h],d=t(f,n);l.push(d)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,l=o.length;a<l;a++){const c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){const d=c[u];h.push(d.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const s=t.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let c=0,h=o.length;c<h;c++){const u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Yl=new ne,li=new Ka,ir=new Gr,Zl=new L,sr=new L,rr=new L,or=new L,Mo=new L,ar=new L,Jl=new L,lr=new L;class he extends ge{constructor(t=new Me,e=new Wr){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(r&&a){ar.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=a[l],u=r[l];h!==0&&(Mo.fromBufferAttribute(u,t),o?ar.addScaledVector(Mo,h):ar.addScaledVector(Mo.sub(e),h))}e.add(ar)}return e}raycast(t,e){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ir.copy(n.boundingSphere),ir.applyMatrix4(r),li.copy(t.ray).recast(t.near),!(ir.containsPoint(li.origin)===!1&&(li.intersectSphere(ir,Zl)===null||li.origin.distanceToSquared(Zl)>(t.far-t.near)**2))&&(Yl.copy(r).invert(),li.copy(t.ray).applyMatrix4(Yl),!(n.boundingBox!==null&&li.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,li)))}_computeIntersections(t,e,n){let s;const r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,v=f.length;g<v;g++){const m=f[g],p=o[m.materialIndex],y=Math.max(m.start,d.start),_=Math.min(a.count,Math.min(m.start+m.count,d.start+d.count));for(let x=y,P=_;x<P;x+=3){const A=a.getX(x),w=a.getX(x+1),R=a.getX(x+2);s=cr(this,p,t,n,c,h,u,A,w,R),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,d.start),v=Math.min(a.count,d.start+d.count);for(let m=g,p=v;m<p;m+=3){const y=a.getX(m),_=a.getX(m+1),x=a.getX(m+2);s=cr(this,o,t,n,c,h,u,y,_,x),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,v=f.length;g<v;g++){const m=f[g],p=o[m.materialIndex],y=Math.max(m.start,d.start),_=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let x=y,P=_;x<P;x+=3){const A=x,w=x+1,R=x+2;s=cr(this,p,t,n,c,h,u,A,w,R),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,d.start),v=Math.min(l.count,d.start+d.count);for(let m=g,p=v;m<p;m+=3){const y=m,_=m+1,x=m+2;s=cr(this,o,t,n,c,h,u,y,_,x),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}}function af(i,t,e,n,s,r,o,a){let l;if(t.side===Oe?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,t.side===ti,a),l===null)return null;lr.copy(a),lr.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(lr);return c<e.near||c>e.far?null:{distance:c,point:lr.clone(),object:i}}function cr(i,t,e,n,s,r,o,a,l,c){i.getVertexPosition(a,sr),i.getVertexPosition(l,rr),i.getVertexPosition(c,or);const h=af(i,t,e,n,sr,rr,or,Jl);if(h){const u=new L;Ke.getBarycoord(Jl,sr,rr,or,u),s&&(h.uv=Ke.getInterpolatedAttribute(s,a,l,c,u,new tt)),r&&(h.uv1=Ke.getInterpolatedAttribute(r,a,l,c,u,new tt)),o&&(h.normal=Ke.getInterpolatedAttribute(o,a,l,c,u,new L),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const f={a,b:l,c,normal:new L,materialIndex:0};Ke.getNormal(sr,rr,or,f.normal),h.face=f,h.barycoord=u}return h}class Fe extends Me{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const l=[],c=[],h=[],u=[];let f=0,d=0;g("z","y","x",-1,-1,n,e,t,o,r,0),g("z","y","x",1,-1,n,e,-t,o,r,1),g("x","z","y",1,1,t,n,e,s,o,2),g("x","z","y",1,-1,t,n,-e,s,o,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new ie(c,3)),this.setAttribute("normal",new ie(h,3)),this.setAttribute("uv",new ie(u,2));function g(v,m,p,y,_,x,P,A,w,R,b){const S=x/w,D=P/R,k=x/2,F=P/2,W=A/2,Y=w+1,G=R+1;let K=0,H=0;const lt=new L;for(let mt=0;mt<G;mt++){const Mt=mt*D-F;for(let Ft=0;Ft<Y;Ft++){const Zt=Ft*S-k;lt[v]=Zt*y,lt[m]=Mt*_,lt[p]=W,c.push(lt.x,lt.y,lt.z),lt[v]=0,lt[m]=0,lt[p]=A>0?1:-1,h.push(lt.x,lt.y,lt.z),u.push(Ft/w),u.push(1-mt/R),K+=1}}for(let mt=0;mt<R;mt++)for(let Mt=0;Mt<w;Mt++){const Ft=f+Mt+Y*mt,Zt=f+Mt+Y*(mt+1),$=f+(Mt+1)+Y*(mt+1),st=f+(Mt+1)+Y*mt;l.push(Ft,Zt,st),l.push(Zt,$,st),H+=6}a.addGroup(d,H,b),d+=H,f+=K}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Fe(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function os(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function Ce(i){const t={};for(let e=0;e<i.length;e++){const n=os(i[e]);for(const s in n)t[s]=n[s]}return t}function lf(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Fh(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:$t.workingColorSpace}const cf={clone:os,merge:Ce};var hf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,uf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Nn extends si{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=hf,this.fragmentShader=uf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=os(t.uniforms),this.uniformsGroups=lf(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class Bh extends ge{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ne,this.projectionMatrix=new ne,this.projectionMatrixInverse=new ne,this.coordinateSystem=Pn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const qn=new L,jl=new tt,Kl=new tt;class je extends Bh{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Ns*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(As*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ns*2*Math.atan(Math.tan(As*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){qn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(qn.x,qn.y).multiplyScalar(-t/qn.z),qn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(qn.x,qn.y).multiplyScalar(-t/qn.z)}getViewSize(t,e){return this.getViewBounds(t,jl,Kl),e.subVectors(Kl,jl)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(As*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const zi=-90,ki=1;class df extends ge{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new je(zi,ki,t,e);s.layers=this.layers,this.add(s);const r=new je(zi,ki,t,e);r.layers=this.layers,this.add(r);const o=new je(zi,ki,t,e);o.layers=this.layers,this.add(o);const a=new je(zi,ki,t,e);a.layers=this.layers,this.add(a);const l=new je(zi,ki,t,e);l.layers=this.layers,this.add(l);const c=new je(zi,ki,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,l]=e;for(const c of e)this.remove(c);if(t===Pn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Pr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,l,c,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=v,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class zh extends Ae{constructor(t,e,n,s,r,o,a,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:ns,super(t,e,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class ff extends ei{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new zh(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Le}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Fe(5,5,5),r=new Nn({name:"CubemapFromEquirect",uniforms:os(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Oe,blending:Ln});r.uniforms.tEquirect.value=e;const o=new he(s,r),a=e.minFilter;return e.minFilter===jn&&(e.minFilter=Le),new df(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,s){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}}const So=new L,pf=new L,mf=new kt;class Yn{constructor(t=new L(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=So.subVectors(n,e).cross(pf.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(So),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||mf.getNormalMatrix(t),s=this.coplanarPoint(So).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const ci=new Gr,hr=new L;class tl{constructor(t=new Yn,e=new Yn,n=new Yn,s=new Yn,r=new Yn,o=new Yn){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Pn){const n=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],l=s[3],c=s[4],h=s[5],u=s[6],f=s[7],d=s[8],g=s[9],v=s[10],m=s[11],p=s[12],y=s[13],_=s[14],x=s[15];if(n[0].setComponents(l-r,f-c,m-d,x-p).normalize(),n[1].setComponents(l+r,f+c,m+d,x+p).normalize(),n[2].setComponents(l+o,f+h,m+g,x+y).normalize(),n[3].setComponents(l-o,f-h,m-g,x-y).normalize(),n[4].setComponents(l-a,f-u,m-v,x-_).normalize(),e===Pn)n[5].setComponents(l+a,f+u,m+v,x+_).normalize();else if(e===Pr)n[5].setComponents(a,u,v,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ci.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ci.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ci)}intersectsSprite(t){return ci.center.set(0,0,0),ci.radius=.7071067811865476,ci.applyMatrix4(t.matrixWorld),this.intersectsSphere(ci)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(hr.x=s.normal.x>0?t.max.x:t.min.x,hr.y=s.normal.y>0?t.max.y:t.min.y,hr.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(hr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function kh(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function gf(i){const t=new WeakMap;function e(a,l){const c=a.array,h=a.usage,u=c.byteLength,f=i.createBuffer();i.bindBuffer(l,f),i.bufferData(l,c,h),a.onUploadCallback();let d;if(c instanceof Float32Array)d=i.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=i.SHORT;else if(c instanceof Uint32Array)d=i.UNSIGNED_INT;else if(c instanceof Int32Array)d=i.INT;else if(c instanceof Int8Array)d=i.BYTE;else if(c instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){const h=l.array,u=l.updateRanges;if(i.bindBuffer(c,a),u.length===0)i.bufferSubData(c,0,h);else{u.sort((d,g)=>d.start-g.start);let f=0;for(let d=1;d<u.length;d++){const g=u[f],v=u[d];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++f,u[f]=v)}u.length=f+1;for(let d=0,g=u.length;d<g;d++){const v=u[d];i.bufferSubData(c,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const l=t.get(a);l&&(i.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}class Bn extends Me{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,u=t/a,f=e/l,d=[],g=[],v=[],m=[];for(let p=0;p<h;p++){const y=p*f-o;for(let _=0;_<c;_++){const x=_*u-r;g.push(x,-y,0),v.push(0,0,1),m.push(_/a),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let y=0;y<a;y++){const _=y+c*p,x=y+c*(p+1),P=y+1+c*(p+1),A=y+1+c*p;d.push(_,x,A),d.push(x,P,A)}this.setIndex(d),this.setAttribute("position",new ie(g,3)),this.setAttribute("normal",new ie(v,3)),this.setAttribute("uv",new ie(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Bn(t.width,t.height,t.widthSegments,t.heightSegments)}}var vf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,_f=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,xf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,yf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Mf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Sf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,bf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Ef=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,wf=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Tf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Af=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Rf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Cf=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Pf=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Lf=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Df=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,If=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Uf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Nf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Of=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Ff=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Bf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,zf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,kf=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Hf=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Vf=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Gf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Wf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Xf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,qf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,$f="gl_FragColor = linearToOutputTexel( gl_FragColor );",Yf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Zf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Jf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,jf=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Kf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Qf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,tp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,ep=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,np=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ip=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,sp=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,rp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,op=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,ap=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lp=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,cp=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,hp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,up=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,dp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,fp=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,pp=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,mp=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,gp=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,vp=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,_p=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,xp=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,yp=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Mp=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Sp=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,bp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Ep=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,wp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Tp=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ap=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Rp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Cp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Pp=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Lp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Dp=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Ip=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Up=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Np=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Op=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Fp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Bp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,zp=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,kp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Hp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Vp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Gp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Wp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Xp=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,qp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,$p=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Yp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Zp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Jp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,jp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Kp=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Qp=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,t0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,e0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,n0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,i0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,s0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,r0=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,o0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,a0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,l0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,c0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,h0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,u0=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,d0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,f0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,p0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,m0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const g0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,v0=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,_0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,x0=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,y0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,M0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,S0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,b0=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,E0=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,w0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,T0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,A0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,R0=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,C0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,P0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,L0=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,D0=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,I0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,U0=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,N0=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,O0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,F0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,B0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,z0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,k0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,H0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,V0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,G0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,W0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,X0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,q0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,$0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Y0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Z0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Vt={alphahash_fragment:vf,alphahash_pars_fragment:_f,alphamap_fragment:xf,alphamap_pars_fragment:yf,alphatest_fragment:Mf,alphatest_pars_fragment:Sf,aomap_fragment:bf,aomap_pars_fragment:Ef,batching_pars_vertex:wf,batching_vertex:Tf,begin_vertex:Af,beginnormal_vertex:Rf,bsdfs:Cf,iridescence_fragment:Pf,bumpmap_pars_fragment:Lf,clipping_planes_fragment:Df,clipping_planes_pars_fragment:If,clipping_planes_pars_vertex:Uf,clipping_planes_vertex:Nf,color_fragment:Of,color_pars_fragment:Ff,color_pars_vertex:Bf,color_vertex:zf,common:kf,cube_uv_reflection_fragment:Hf,defaultnormal_vertex:Vf,displacementmap_pars_vertex:Gf,displacementmap_vertex:Wf,emissivemap_fragment:Xf,emissivemap_pars_fragment:qf,colorspace_fragment:$f,colorspace_pars_fragment:Yf,envmap_fragment:Zf,envmap_common_pars_fragment:Jf,envmap_pars_fragment:jf,envmap_pars_vertex:Kf,envmap_physical_pars_fragment:cp,envmap_vertex:Qf,fog_vertex:tp,fog_pars_vertex:ep,fog_fragment:np,fog_pars_fragment:ip,gradientmap_pars_fragment:sp,lightmap_pars_fragment:rp,lights_lambert_fragment:op,lights_lambert_pars_fragment:ap,lights_pars_begin:lp,lights_toon_fragment:hp,lights_toon_pars_fragment:up,lights_phong_fragment:dp,lights_phong_pars_fragment:fp,lights_physical_fragment:pp,lights_physical_pars_fragment:mp,lights_fragment_begin:gp,lights_fragment_maps:vp,lights_fragment_end:_p,logdepthbuf_fragment:xp,logdepthbuf_pars_fragment:yp,logdepthbuf_pars_vertex:Mp,logdepthbuf_vertex:Sp,map_fragment:bp,map_pars_fragment:Ep,map_particle_fragment:wp,map_particle_pars_fragment:Tp,metalnessmap_fragment:Ap,metalnessmap_pars_fragment:Rp,morphinstance_vertex:Cp,morphcolor_vertex:Pp,morphnormal_vertex:Lp,morphtarget_pars_vertex:Dp,morphtarget_vertex:Ip,normal_fragment_begin:Up,normal_fragment_maps:Np,normal_pars_fragment:Op,normal_pars_vertex:Fp,normal_vertex:Bp,normalmap_pars_fragment:zp,clearcoat_normal_fragment_begin:kp,clearcoat_normal_fragment_maps:Hp,clearcoat_pars_fragment:Vp,iridescence_pars_fragment:Gp,opaque_fragment:Wp,packing:Xp,premultiplied_alpha_fragment:qp,project_vertex:$p,dithering_fragment:Yp,dithering_pars_fragment:Zp,roughnessmap_fragment:Jp,roughnessmap_pars_fragment:jp,shadowmap_pars_fragment:Kp,shadowmap_pars_vertex:Qp,shadowmap_vertex:t0,shadowmask_pars_fragment:e0,skinbase_vertex:n0,skinning_pars_vertex:i0,skinning_vertex:s0,skinnormal_vertex:r0,specularmap_fragment:o0,specularmap_pars_fragment:a0,tonemapping_fragment:l0,tonemapping_pars_fragment:c0,transmission_fragment:h0,transmission_pars_fragment:u0,uv_pars_fragment:d0,uv_pars_vertex:f0,uv_vertex:p0,worldpos_vertex:m0,background_vert:g0,background_frag:v0,backgroundCube_vert:_0,backgroundCube_frag:x0,cube_vert:y0,cube_frag:M0,depth_vert:S0,depth_frag:b0,distanceRGBA_vert:E0,distanceRGBA_frag:w0,equirect_vert:T0,equirect_frag:A0,linedashed_vert:R0,linedashed_frag:C0,meshbasic_vert:P0,meshbasic_frag:L0,meshlambert_vert:D0,meshlambert_frag:I0,meshmatcap_vert:U0,meshmatcap_frag:N0,meshnormal_vert:O0,meshnormal_frag:F0,meshphong_vert:B0,meshphong_frag:z0,meshphysical_vert:k0,meshphysical_frag:H0,meshtoon_vert:V0,meshtoon_frag:G0,points_vert:W0,points_frag:X0,shadow_vert:q0,shadow_frag:$0,sprite_vert:Y0,sprite_frag:Z0},ct={common:{diffuse:{value:new Ot(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new kt},alphaMap:{value:null},alphaMapTransform:{value:new kt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new kt}},envmap:{envMap:{value:null},envMapRotation:{value:new kt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new kt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new kt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new kt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new kt},normalScale:{value:new tt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new kt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new kt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new kt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new kt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ot(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ot(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new kt},alphaTest:{value:0},uvTransform:{value:new kt}},sprite:{diffuse:{value:new Ot(16777215)},opacity:{value:1},center:{value:new tt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new kt},alphaMap:{value:null},alphaMapTransform:{value:new kt},alphaTest:{value:0}}},dn={basic:{uniforms:Ce([ct.common,ct.specularmap,ct.envmap,ct.aomap,ct.lightmap,ct.fog]),vertexShader:Vt.meshbasic_vert,fragmentShader:Vt.meshbasic_frag},lambert:{uniforms:Ce([ct.common,ct.specularmap,ct.envmap,ct.aomap,ct.lightmap,ct.emissivemap,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.fog,ct.lights,{emissive:{value:new Ot(0)}}]),vertexShader:Vt.meshlambert_vert,fragmentShader:Vt.meshlambert_frag},phong:{uniforms:Ce([ct.common,ct.specularmap,ct.envmap,ct.aomap,ct.lightmap,ct.emissivemap,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.fog,ct.lights,{emissive:{value:new Ot(0)},specular:{value:new Ot(1118481)},shininess:{value:30}}]),vertexShader:Vt.meshphong_vert,fragmentShader:Vt.meshphong_frag},standard:{uniforms:Ce([ct.common,ct.envmap,ct.aomap,ct.lightmap,ct.emissivemap,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.roughnessmap,ct.metalnessmap,ct.fog,ct.lights,{emissive:{value:new Ot(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Vt.meshphysical_vert,fragmentShader:Vt.meshphysical_frag},toon:{uniforms:Ce([ct.common,ct.aomap,ct.lightmap,ct.emissivemap,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.gradientmap,ct.fog,ct.lights,{emissive:{value:new Ot(0)}}]),vertexShader:Vt.meshtoon_vert,fragmentShader:Vt.meshtoon_frag},matcap:{uniforms:Ce([ct.common,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.fog,{matcap:{value:null}}]),vertexShader:Vt.meshmatcap_vert,fragmentShader:Vt.meshmatcap_frag},points:{uniforms:Ce([ct.points,ct.fog]),vertexShader:Vt.points_vert,fragmentShader:Vt.points_frag},dashed:{uniforms:Ce([ct.common,ct.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Vt.linedashed_vert,fragmentShader:Vt.linedashed_frag},depth:{uniforms:Ce([ct.common,ct.displacementmap]),vertexShader:Vt.depth_vert,fragmentShader:Vt.depth_frag},normal:{uniforms:Ce([ct.common,ct.bumpmap,ct.normalmap,ct.displacementmap,{opacity:{value:1}}]),vertexShader:Vt.meshnormal_vert,fragmentShader:Vt.meshnormal_frag},sprite:{uniforms:Ce([ct.sprite,ct.fog]),vertexShader:Vt.sprite_vert,fragmentShader:Vt.sprite_frag},background:{uniforms:{uvTransform:{value:new kt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Vt.background_vert,fragmentShader:Vt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new kt}},vertexShader:Vt.backgroundCube_vert,fragmentShader:Vt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Vt.cube_vert,fragmentShader:Vt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Vt.equirect_vert,fragmentShader:Vt.equirect_frag},distanceRGBA:{uniforms:Ce([ct.common,ct.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Vt.distanceRGBA_vert,fragmentShader:Vt.distanceRGBA_frag},shadow:{uniforms:Ce([ct.lights,ct.fog,{color:{value:new Ot(0)},opacity:{value:1}}]),vertexShader:Vt.shadow_vert,fragmentShader:Vt.shadow_frag}};dn.physical={uniforms:Ce([dn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new kt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new kt},clearcoatNormalScale:{value:new tt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new kt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new kt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new kt},sheen:{value:0},sheenColor:{value:new Ot(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new kt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new kt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new kt},transmissionSamplerSize:{value:new tt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new kt},attenuationDistance:{value:0},attenuationColor:{value:new Ot(0)},specularColor:{value:new Ot(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new kt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new kt},anisotropyVector:{value:new tt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new kt}}]),vertexShader:Vt.meshphysical_vert,fragmentShader:Vt.meshphysical_frag};const ur={r:0,b:0,g:0},hi=new gn,J0=new ne;function j0(i,t,e,n,s,r,o){const a=new Ot(0);let l=r===!0?0:1,c,h,u=null,f=0,d=null;function g(y){let _=y.isScene===!0?y.background:null;return _&&_.isTexture&&(_=(y.backgroundBlurriness>0?e:t).get(_)),_}function v(y){let _=!1;const x=g(y);x===null?p(a,l):x&&x.isColor&&(p(x,1),_=!0);const P=i.xr.getEnvironmentBlendMode();P==="additive"?n.buffers.color.setClear(0,0,0,1,o):P==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||_)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(y,_){const x=g(_);x&&(x.isCubeTexture||x.mapping===Hr)?(h===void 0&&(h=new he(new Fe(1,1,1),new Nn({name:"BackgroundCubeMaterial",uniforms:os(dn.backgroundCube.uniforms),vertexShader:dn.backgroundCube.vertexShader,fragmentShader:dn.backgroundCube.fragmentShader,side:Oe,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(P,A,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),hi.copy(_.backgroundRotation),hi.x*=-1,hi.y*=-1,hi.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(hi.y*=-1,hi.z*=-1),h.material.uniforms.envMap.value=x,h.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(J0.makeRotationFromEuler(hi)),h.material.toneMapped=$t.getTransfer(x.colorSpace)!==se,(u!==x||f!==x.version||d!==i.toneMapping)&&(h.material.needsUpdate=!0,u=x,f=x.version,d=i.toneMapping),h.layers.enableAll(),y.unshift(h,h.geometry,h.material,0,0,null)):x&&x.isTexture&&(c===void 0&&(c=new he(new Bn(2,2),new Nn({name:"BackgroundMaterial",uniforms:os(dn.background.uniforms),vertexShader:dn.background.vertexShader,fragmentShader:dn.background.fragmentShader,side:ti,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=x,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.toneMapped=$t.getTransfer(x.colorSpace)!==se,x.matrixAutoUpdate===!0&&x.updateMatrix(),c.material.uniforms.uvTransform.value.copy(x.matrix),(u!==x||f!==x.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,u=x,f=x.version,d=i.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function p(y,_){y.getRGB(ur,Fh(i)),n.buffers.color.setClear(ur.r,ur.g,ur.b,_,o)}return{getClearColor:function(){return a},setClearColor:function(y,_=1){a.set(y),l=_,p(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,p(a,l)},render:v,addToRenderList:m}}function K0(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null);let r=s,o=!1;function a(S,D,k,F,W){let Y=!1;const G=u(F,k,D);r!==G&&(r=G,c(r.object)),Y=d(S,F,k,W),Y&&g(S,F,k,W),W!==null&&t.update(W,i.ELEMENT_ARRAY_BUFFER),(Y||o)&&(o=!1,x(S,D,k,F),W!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(W).buffer))}function l(){return i.createVertexArray()}function c(S){return i.bindVertexArray(S)}function h(S){return i.deleteVertexArray(S)}function u(S,D,k){const F=k.wireframe===!0;let W=n[S.id];W===void 0&&(W={},n[S.id]=W);let Y=W[D.id];Y===void 0&&(Y={},W[D.id]=Y);let G=Y[F];return G===void 0&&(G=f(l()),Y[F]=G),G}function f(S){const D=[],k=[],F=[];for(let W=0;W<e;W++)D[W]=0,k[W]=0,F[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:k,attributeDivisors:F,object:S,attributes:{},index:null}}function d(S,D,k,F){const W=r.attributes,Y=D.attributes;let G=0;const K=k.getAttributes();for(const H in K)if(K[H].location>=0){const mt=W[H];let Mt=Y[H];if(Mt===void 0&&(H==="instanceMatrix"&&S.instanceMatrix&&(Mt=S.instanceMatrix),H==="instanceColor"&&S.instanceColor&&(Mt=S.instanceColor)),mt===void 0||mt.attribute!==Mt||Mt&&mt.data!==Mt.data)return!0;G++}return r.attributesNum!==G||r.index!==F}function g(S,D,k,F){const W={},Y=D.attributes;let G=0;const K=k.getAttributes();for(const H in K)if(K[H].location>=0){let mt=Y[H];mt===void 0&&(H==="instanceMatrix"&&S.instanceMatrix&&(mt=S.instanceMatrix),H==="instanceColor"&&S.instanceColor&&(mt=S.instanceColor));const Mt={};Mt.attribute=mt,mt&&mt.data&&(Mt.data=mt.data),W[H]=Mt,G++}r.attributes=W,r.attributesNum=G,r.index=F}function v(){const S=r.newAttributes;for(let D=0,k=S.length;D<k;D++)S[D]=0}function m(S){p(S,0)}function p(S,D){const k=r.newAttributes,F=r.enabledAttributes,W=r.attributeDivisors;k[S]=1,F[S]===0&&(i.enableVertexAttribArray(S),F[S]=1),W[S]!==D&&(i.vertexAttribDivisor(S,D),W[S]=D)}function y(){const S=r.newAttributes,D=r.enabledAttributes;for(let k=0,F=D.length;k<F;k++)D[k]!==S[k]&&(i.disableVertexAttribArray(k),D[k]=0)}function _(S,D,k,F,W,Y,G){G===!0?i.vertexAttribIPointer(S,D,k,W,Y):i.vertexAttribPointer(S,D,k,F,W,Y)}function x(S,D,k,F){v();const W=F.attributes,Y=k.getAttributes(),G=D.defaultAttributeValues;for(const K in Y){const H=Y[K];if(H.location>=0){let lt=W[K];if(lt===void 0&&(K==="instanceMatrix"&&S.instanceMatrix&&(lt=S.instanceMatrix),K==="instanceColor"&&S.instanceColor&&(lt=S.instanceColor)),lt!==void 0){const mt=lt.normalized,Mt=lt.itemSize,Ft=t.get(lt);if(Ft===void 0)continue;const Zt=Ft.buffer,$=Ft.type,st=Ft.bytesPerElement,St=$===i.INT||$===i.UNSIGNED_INT||lt.gpuType===Xa;if(lt.isInterleavedBufferAttribute){const ot=lt.data,Ct=ot.stride,Ut=lt.offset;if(ot.isInstancedInterleavedBuffer){for(let Dt=0;Dt<H.locationSize;Dt++)p(H.location+Dt,ot.meshPerAttribute);S.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=ot.meshPerAttribute*ot.count)}else for(let Dt=0;Dt<H.locationSize;Dt++)m(H.location+Dt);i.bindBuffer(i.ARRAY_BUFFER,Zt);for(let Dt=0;Dt<H.locationSize;Dt++)_(H.location+Dt,Mt/H.locationSize,$,mt,Ct*st,(Ut+Mt/H.locationSize*Dt)*st,St)}else{if(lt.isInstancedBufferAttribute){for(let ot=0;ot<H.locationSize;ot++)p(H.location+ot,lt.meshPerAttribute);S.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=lt.meshPerAttribute*lt.count)}else for(let ot=0;ot<H.locationSize;ot++)m(H.location+ot);i.bindBuffer(i.ARRAY_BUFFER,Zt);for(let ot=0;ot<H.locationSize;ot++)_(H.location+ot,Mt/H.locationSize,$,mt,Mt*st,Mt/H.locationSize*ot*st,St)}}else if(G!==void 0){const mt=G[K];if(mt!==void 0)switch(mt.length){case 2:i.vertexAttrib2fv(H.location,mt);break;case 3:i.vertexAttrib3fv(H.location,mt);break;case 4:i.vertexAttrib4fv(H.location,mt);break;default:i.vertexAttrib1fv(H.location,mt)}}}}y()}function P(){R();for(const S in n){const D=n[S];for(const k in D){const F=D[k];for(const W in F)h(F[W].object),delete F[W];delete D[k]}delete n[S]}}function A(S){if(n[S.id]===void 0)return;const D=n[S.id];for(const k in D){const F=D[k];for(const W in F)h(F[W].object),delete F[W];delete D[k]}delete n[S.id]}function w(S){for(const D in n){const k=n[D];if(k[S.id]===void 0)continue;const F=k[S.id];for(const W in F)h(F[W].object),delete F[W];delete k[S.id]}}function R(){b(),o=!0,r!==s&&(r=s,c(r.object))}function b(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:R,resetDefaultState:b,dispose:P,releaseStatesOfGeometry:A,releaseStatesOfProgram:w,initAttributes:v,enableAttribute:m,disableUnusedAttributes:y}}function Q0(i,t,e){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),e.update(h,n,1)}function o(c,h,u){u!==0&&(i.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function a(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let d=0;for(let g=0;g<u;g++)d+=h[g];e.update(d,n,1)}function l(c,h,u,f){if(u===0)return;const d=t.get("WEBGL_multi_draw");if(d===null)for(let g=0;g<c.length;g++)o(c[g],h[g],f[g]);else{d.multiDrawArraysInstancedWEBGL(n,c,0,h,0,f,0,u);let g=0;for(let v=0;v<u;v++)g+=h[v]*f[v];e.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function tm(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const w=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(w){return!(w!==cn&&n.convert(w)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(w){const R=w===Hs&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(w!==Un&&n.convert(w)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&w!==Cn&&!R)}function l(w){if(w==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";w="mediump"}return w==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.logarithmicDepthBuffer===!0,f=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),_=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),P=g>0,A=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:f,maxTextures:d,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:y,maxVaryings:_,maxFragmentUniforms:x,vertexTextures:P,maxSamples:A}}function em(i){const t=this;let e=null,n=0,s=!1,r=!1;const o=new Yn,a=new kt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){const d=u.length!==0||f||n!==0||s;return s=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){const g=u.clippingPlanes,v=u.clipIntersection,m=u.clipShadows,p=i.get(u);if(!s||g===null||g.length===0||r&&!m)r?h(null):c();else{const y=r?0:n,_=y*4;let x=p.clippingState||null;l.value=x,x=h(g,f,_,d);for(let P=0;P!==_;++P)x[P]=e[P];p.clippingState=x,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,f,d,g){const v=u!==null?u.length:0;let m=null;if(v!==0){if(m=l.value,g!==!0||m===null){const p=d+v*4,y=f.matrixWorldInverse;a.getNormalMatrix(y),(m===null||m.length<p)&&(m=new Float32Array(p));for(let _=0,x=d;_!==v;++_,x+=4)o.copy(u[_]).applyMatrix4(y,a),o.normal.toArray(m,x),m[x+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,m}}function nm(i){let t=new WeakMap;function e(o,a){return a===Qo?o.mapping=ns:a===ta&&(o.mapping=is),o}function n(o){if(o&&o.isTexture){const a=o.mapping;if(a===Qo||a===ta)if(t.has(o)){const l=t.get(o).texture;return e(l,o.mapping)}else{const l=o.image;if(l&&l.height>0){const c=new ff(l.height);return c.fromEquirectangularTexture(i,o),t.set(o,c),o.addEventListener("dispose",s),e(c.texture,o.mapping)}else return null}}return o}function s(o){const a=o.target;a.removeEventListener("dispose",s);const l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}class Xr extends Bh{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-t,o=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const $i=4,Ql=[.125,.215,.35,.446,.526,.582],gi=20,bo=new Xr,tc=new Ot;let Eo=null,wo=0,To=0,Ao=!1;const pi=(1+Math.sqrt(5))/2,Hi=1/pi,ec=[new L(-pi,Hi,0),new L(pi,Hi,0),new L(-Hi,0,pi),new L(Hi,0,pi),new L(0,pi,-Hi),new L(0,pi,Hi),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)];class nc{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){Eo=this._renderer.getRenderTarget(),wo=this._renderer.getActiveCubeFace(),To=this._renderer.getActiveMipmapLevel(),Ao=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=rc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=sc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Eo,wo,To),this._renderer.xr.enabled=Ao,t.scissorTest=!1,dr(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ns||t.mapping===is?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Eo=this._renderer.getRenderTarget(),wo=this._renderer.getActiveCubeFace(),To=this._renderer.getActiveMipmapLevel(),Ao=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Le,minFilter:Le,generateMipmaps:!1,type:Hs,format:cn,colorSpace:as,depthBuffer:!1},s=ic(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=ic(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=im(r)),this._blurMaterial=sm(r,t,e)}return s}_compileMaterial(t){const e=new he(this._lodPlanes[0],t);this._renderer.compile(e,bo)}_sceneToCubeUV(t,e,n,s){const a=new je(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,f=h.toneMapping;h.getClearColor(tc),h.toneMapping=Kn,h.autoClear=!1;const d=new Wr({name:"PMREM.Background",side:Oe,depthWrite:!1,depthTest:!1}),g=new he(new Fe,d);let v=!1;const m=t.background;m?m.isColor&&(d.color.copy(m),t.background=null,v=!0):(d.color.copy(tc),v=!0);for(let p=0;p<6;p++){const y=p%3;y===0?(a.up.set(0,l[p],0),a.lookAt(c[p],0,0)):y===1?(a.up.set(0,0,l[p]),a.lookAt(0,c[p],0)):(a.up.set(0,l[p],0),a.lookAt(0,0,c[p]));const _=this._cubeSize;dr(s,y*_,p>2?_:0,_,_),h.setRenderTarget(s),v&&h.render(g,a),h.render(t,a)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=f,h.autoClear=u,t.background=m}_textureToCubeUV(t,e){const n=this._renderer,s=t.mapping===ns||t.mapping===is;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=rc()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=sc());const r=s?this._cubemapMaterial:this._equirectMaterial,o=new he(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;const l=this._cubeSize;dr(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(o,bo)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=ec[(s-r-1)%ec.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,s,r){const o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){const l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new he(this._lodPlanes[s],c),f=c.uniforms,d=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*gi-1),v=r/g,m=isFinite(r)?1+Math.floor(h*v):gi;m>gi&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${gi}`);const p=[];let y=0;for(let w=0;w<gi;++w){const R=w/v,b=Math.exp(-R*R/2);p.push(b),w===0?y+=b:w<m&&(y+=2*b)}for(let w=0;w<p.length;w++)p[w]=p[w]/y;f.envMap.value=t.texture,f.samples.value=m,f.weights.value=p,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);const{_lodMax:_}=this;f.dTheta.value=g,f.mipInt.value=_-n;const x=this._sizeLods[s],P=3*x*(s>_-$i?s-_+$i:0),A=4*(this._cubeSize-x);dr(e,P,A,3*x,2*x),l.setRenderTarget(e),l.render(u,bo)}}function im(i){const t=[],e=[],n=[];let s=i;const r=i-$i+1+Ql.length;for(let o=0;o<r;o++){const a=Math.pow(2,s);e.push(a);let l=1/a;o>i-$i?l=Ql[o-i+$i-1]:o===0&&(l=0),n.push(l);const c=1/(a-2),h=-c,u=1+c,f=[h,h,u,h,u,u,h,h,u,u,h,u],d=6,g=6,v=3,m=2,p=1,y=new Float32Array(v*g*d),_=new Float32Array(m*g*d),x=new Float32Array(p*g*d);for(let A=0;A<d;A++){const w=A%3*2/3-1,R=A>2?0:-1,b=[w,R,0,w+2/3,R,0,w+2/3,R+1,0,w,R,0,w+2/3,R+1,0,w,R+1,0];y.set(b,v*g*A),_.set(f,m*g*A);const S=[A,A,A,A,A,A];x.set(S,p*g*A)}const P=new Me;P.setAttribute("position",new Qe(y,v)),P.setAttribute("uv",new Qe(_,m)),P.setAttribute("faceIndex",new Qe(x,p)),t.push(P),s>$i&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function ic(i,t,e){const n=new ei(i,t,e);return n.texture.mapping=Hr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function dr(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function sm(i,t,e){const n=new Float32Array(gi),s=new L(0,1,0);return new Nn({name:"SphericalGaussianBlur",defines:{n:gi,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:el(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Ln,depthTest:!1,depthWrite:!1})}function sc(){return new Nn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:el(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Ln,depthTest:!1,depthWrite:!1})}function rc(){return new Nn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:el(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Ln,depthTest:!1,depthWrite:!1})}function el(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function rm(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const l=a.mapping,c=l===Qo||l===ta,h=l===ns||l===is;if(c||h){let u=t.get(a);const f=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return e===null&&(e=new nc(i)),u=c?e.fromEquirectangular(a,u):e.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),u.texture;if(u!==void 0)return u.texture;{const d=a.image;return c&&d&&d.height>0||h&&d&&s(d)?(e===null&&(e=new nc(i)),u=c?e.fromEquirectangular(a):e.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function s(a){let l=0;const c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){const l=a.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function om(i){const t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const s=e(n);return s===null&&Es("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function am(i,t,e,n){const s={},r=new WeakMap;function o(u){const f=u.target;f.index!==null&&t.remove(f.index);for(const g in f.attributes)t.remove(f.attributes[g]);for(const g in f.morphAttributes){const v=f.morphAttributes[g];for(let m=0,p=v.length;m<p;m++)t.remove(v[m])}f.removeEventListener("dispose",o),delete s[f.id];const d=r.get(f);d&&(t.remove(d),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function a(u,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,e.memory.geometries++),f}function l(u){const f=u.attributes;for(const g in f)t.update(f[g],i.ARRAY_BUFFER);const d=u.morphAttributes;for(const g in d){const v=d[g];for(let m=0,p=v.length;m<p;m++)t.update(v[m],i.ARRAY_BUFFER)}}function c(u){const f=[],d=u.index,g=u.attributes.position;let v=0;if(d!==null){const y=d.array;v=d.version;for(let _=0,x=y.length;_<x;_+=3){const P=y[_+0],A=y[_+1],w=y[_+2];f.push(P,A,A,w,w,P)}}else if(g!==void 0){const y=g.array;v=g.version;for(let _=0,x=y.length/3-1;_<x;_+=3){const P=_+0,A=_+1,w=_+2;f.push(P,A,A,w,w,P)}}else return;const m=new(Lh(f)?Oh:Nh)(f,1);m.version=v;const p=r.get(u);p&&t.remove(p),r.set(u,m)}function h(u){const f=r.get(u);if(f){const d=u.index;d!==null&&f.version<d.version&&c(u)}else c(u);return r.get(u)}return{get:a,update:l,getWireframeAttribute:h}}function lm(i,t,e){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function l(f,d){i.drawElements(n,d,r,f*o),e.update(d,n,1)}function c(f,d,g){g!==0&&(i.drawElementsInstanced(n,d,r,f*o,g),e.update(d,n,g))}function h(f,d,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,f,0,g);let m=0;for(let p=0;p<g;p++)m+=d[p];e.update(m,n,1)}function u(f,d,g,v){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<f.length;p++)c(f[p]/o,d[p],v[p]);else{m.multiDrawElementsInstancedWEBGL(n,d,0,r,f,0,v,0,g);let p=0;for(let y=0;y<g;y++)p+=d[y]*v[y];e.update(p,n,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function cm(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function hm(i,t,e){const n=new WeakMap,s=new fe;function r(o,a,l){const c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0;let f=n.get(a);if(f===void 0||f.count!==u){let S=function(){R.dispose(),n.delete(a),a.removeEventListener("dispose",S)};var d=S;f!==void 0&&f.texture.dispose();const g=a.morphAttributes.position!==void 0,v=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],y=a.morphAttributes.normal||[],_=a.morphAttributes.color||[];let x=0;g===!0&&(x=1),v===!0&&(x=2),m===!0&&(x=3);let P=a.attributes.position.count*x,A=1;P>t.maxTextureSize&&(A=Math.ceil(P/t.maxTextureSize),P=t.maxTextureSize);const w=new Float32Array(P*A*4*u),R=new Ih(w,P,A,u);R.type=Cn,R.needsUpdate=!0;const b=x*4;for(let D=0;D<u;D++){const k=p[D],F=y[D],W=_[D],Y=P*A*4*D;for(let G=0;G<k.count;G++){const K=G*b;g===!0&&(s.fromBufferAttribute(k,G),w[Y+K+0]=s.x,w[Y+K+1]=s.y,w[Y+K+2]=s.z,w[Y+K+3]=0),v===!0&&(s.fromBufferAttribute(F,G),w[Y+K+4]=s.x,w[Y+K+5]=s.y,w[Y+K+6]=s.z,w[Y+K+7]=0),m===!0&&(s.fromBufferAttribute(W,G),w[Y+K+8]=s.x,w[Y+K+9]=s.y,w[Y+K+10]=s.z,w[Y+K+11]=W.itemSize===4?s.w:1)}}f={count:u,texture:R,size:new tt(P,A)},n.set(a,f),a.addEventListener("dispose",S)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let g=0;for(let m=0;m<c.length;m++)g+=c[m];const v=a.morphTargetsRelative?1:1-g;l.getUniforms().setValue(i,"morphTargetBaseInfluence",v),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function um(i,t,e,n){let s=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,u=t.get(l,h);if(s.get(u)!==c&&(t.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return u}function o(){s=new WeakMap}function a(l){const c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:o}}class Hh extends Ae{constructor(t,e,n,s,r,o,a,l,c,h=Ji){if(h!==Ji&&h!==rs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Ji&&(n=Mi),n===void 0&&h===rs&&(n=ss),super(null,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:Xe,this.minFilter=l!==void 0?l:Xe,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const Vh=new Ae,oc=new Hh(1,1),Gh=new Ih,Wh=new Jd,Xh=new zh,ac=[],lc=[],cc=new Float32Array(16),hc=new Float32Array(9),uc=new Float32Array(4);function hs(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let r=ac[s];if(r===void 0&&(r=new Float32Array(s),ac[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function ve(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function _e(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function qr(i,t){let e=lc[t];e===void 0&&(e=new Int32Array(t),lc[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function dm(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function fm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ve(e,t))return;i.uniform2fv(this.addr,t),_e(e,t)}}function pm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(ve(e,t))return;i.uniform3fv(this.addr,t),_e(e,t)}}function mm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ve(e,t))return;i.uniform4fv(this.addr,t),_e(e,t)}}function gm(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(ve(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),_e(e,t)}else{if(ve(e,n))return;uc.set(n),i.uniformMatrix2fv(this.addr,!1,uc),_e(e,n)}}function vm(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(ve(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),_e(e,t)}else{if(ve(e,n))return;hc.set(n),i.uniformMatrix3fv(this.addr,!1,hc),_e(e,n)}}function _m(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(ve(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),_e(e,t)}else{if(ve(e,n))return;cc.set(n),i.uniformMatrix4fv(this.addr,!1,cc),_e(e,n)}}function xm(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function ym(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ve(e,t))return;i.uniform2iv(this.addr,t),_e(e,t)}}function Mm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ve(e,t))return;i.uniform3iv(this.addr,t),_e(e,t)}}function Sm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ve(e,t))return;i.uniform4iv(this.addr,t),_e(e,t)}}function bm(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Em(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ve(e,t))return;i.uniform2uiv(this.addr,t),_e(e,t)}}function wm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ve(e,t))return;i.uniform3uiv(this.addr,t),_e(e,t)}}function Tm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ve(e,t))return;i.uniform4uiv(this.addr,t),_e(e,t)}}function Am(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(oc.compareFunction=Ph,r=oc):r=Vh,e.setTexture2D(t||r,s)}function Rm(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Wh,s)}function Cm(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Xh,s)}function Pm(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Gh,s)}function Lm(i){switch(i){case 5126:return dm;case 35664:return fm;case 35665:return pm;case 35666:return mm;case 35674:return gm;case 35675:return vm;case 35676:return _m;case 5124:case 35670:return xm;case 35667:case 35671:return ym;case 35668:case 35672:return Mm;case 35669:case 35673:return Sm;case 5125:return bm;case 36294:return Em;case 36295:return wm;case 36296:return Tm;case 35678:case 36198:case 36298:case 36306:case 35682:return Am;case 35679:case 36299:case 36307:return Rm;case 35680:case 36300:case 36308:case 36293:return Cm;case 36289:case 36303:case 36311:case 36292:return Pm}}function Dm(i,t){i.uniform1fv(this.addr,t)}function Im(i,t){const e=hs(t,this.size,2);i.uniform2fv(this.addr,e)}function Um(i,t){const e=hs(t,this.size,3);i.uniform3fv(this.addr,e)}function Nm(i,t){const e=hs(t,this.size,4);i.uniform4fv(this.addr,e)}function Om(i,t){const e=hs(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Fm(i,t){const e=hs(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Bm(i,t){const e=hs(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function zm(i,t){i.uniform1iv(this.addr,t)}function km(i,t){i.uniform2iv(this.addr,t)}function Hm(i,t){i.uniform3iv(this.addr,t)}function Vm(i,t){i.uniform4iv(this.addr,t)}function Gm(i,t){i.uniform1uiv(this.addr,t)}function Wm(i,t){i.uniform2uiv(this.addr,t)}function Xm(i,t){i.uniform3uiv(this.addr,t)}function qm(i,t){i.uniform4uiv(this.addr,t)}function $m(i,t,e){const n=this.cache,s=t.length,r=qr(e,s);ve(n,r)||(i.uniform1iv(this.addr,r),_e(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||Vh,r[o])}function Ym(i,t,e){const n=this.cache,s=t.length,r=qr(e,s);ve(n,r)||(i.uniform1iv(this.addr,r),_e(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Wh,r[o])}function Zm(i,t,e){const n=this.cache,s=t.length,r=qr(e,s);ve(n,r)||(i.uniform1iv(this.addr,r),_e(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||Xh,r[o])}function Jm(i,t,e){const n=this.cache,s=t.length,r=qr(e,s);ve(n,r)||(i.uniform1iv(this.addr,r),_e(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Gh,r[o])}function jm(i){switch(i){case 5126:return Dm;case 35664:return Im;case 35665:return Um;case 35666:return Nm;case 35674:return Om;case 35675:return Fm;case 35676:return Bm;case 5124:case 35670:return zm;case 35667:case 35671:return km;case 35668:case 35672:return Hm;case 35669:case 35673:return Vm;case 5125:return Gm;case 36294:return Wm;case 36295:return Xm;case 36296:return qm;case 35678:case 36198:case 36298:case 36306:case 35682:return $m;case 35679:case 36299:case 36307:return Ym;case 35680:case 36300:case 36308:case 36293:return Zm;case 36289:case 36303:case 36311:case 36292:return Jm}}class Km{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Lm(e.type)}}class Qm{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=jm(e.type)}}class tg{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(t,e[a.id],n)}}}const Ro=/(\w+)(\])?(\[|\.)?/g;function dc(i,t){i.seq.push(t),i.map[t.id]=t}function eg(i,t,e){const n=i.name,s=n.length;for(Ro.lastIndex=0;;){const r=Ro.exec(n),o=Ro.lastIndex;let a=r[1];const l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){dc(e,c===void 0?new Km(a,i,t):new Qm(a,i,t));break}else{let u=e.map[a];u===void 0&&(u=new tg(a),dc(e,u)),e=u}}}class Rr{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);eg(r,o,this)}}setValue(t,e,n,s){const r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){const a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,r=t.length;s!==r;++s){const o=t[s];o.id in e&&n.push(o)}return n}}function fc(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const ng=37297;let ig=0;function sg(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){const a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}const pc=new kt;function rg(i){$t._getMatrix(pc,$t.workingColorSpace,i);const t=`mat3( ${pc.elements.map(e=>e.toFixed(4))} )`;switch($t.getTransfer(i)){case Vr:return[t,"LinearTransferOETF"];case se:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function mc(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+sg(i.getShaderSource(t),o)}else return s}function og(i,t){const e=rg(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function ag(i,t){let e;switch(t){case ld:e="Linear";break;case cd:e="Reinhard";break;case hd:e="Cineon";break;case ud:e="ACESFilmic";break;case fd:e="AgX";break;case pd:e="Neutral";break;case dd:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const fr=new L;function lg(){$t.getLuminanceCoefficients(fr);const i=fr.x.toFixed(4),t=fr.y.toFixed(4),e=fr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function cg(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ws).join(`
`)}function hg(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function ug(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(t,s),o=r.name;let a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function ws(i){return i!==""}function gc(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function vc(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const dg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Pa(i){return i.replace(dg,pg)}const fg=new Map;function pg(i,t){let e=Vt[t];if(e===void 0){const n=fg.get(t);if(n!==void 0)e=Vt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Pa(e)}const mg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function _c(i){return i.replace(mg,gg)}function gg(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function xc(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function vg(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===mh?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===gh?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Tn&&(t="SHADOWMAP_TYPE_VSM"),t}function _g(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case ns:case is:t="ENVMAP_TYPE_CUBE";break;case Hr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function xg(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case is:t="ENVMAP_MODE_REFRACTION";break}return t}function yg(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case vh:t="ENVMAP_BLENDING_MULTIPLY";break;case od:t="ENVMAP_BLENDING_MIX";break;case ad:t="ENVMAP_BLENDING_ADD";break}return t}function Mg(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function Sg(i,t,e,n){const s=i.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const l=vg(e),c=_g(e),h=xg(e),u=yg(e),f=Mg(e),d=cg(e),g=hg(r),v=s.createProgram();let m,p,y=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ws).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ws).join(`
`),p.length>0&&(p+=`
`)):(m=[xc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ws).join(`
`),p=[xc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Kn?"#define TONE_MAPPING":"",e.toneMapping!==Kn?Vt.tonemapping_pars_fragment:"",e.toneMapping!==Kn?ag("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Vt.colorspace_pars_fragment,og("linearToOutputTexel",e.outputColorSpace),lg(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ws).join(`
`)),o=Pa(o),o=gc(o,e),o=vc(o,e),a=Pa(a),a=gc(a,e),a=vc(a,e),o=_c(o),a=_c(a),e.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,m=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===Ll?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Ll?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const _=y+m+o,x=y+p+a,P=fc(s,s.VERTEX_SHADER,_),A=fc(s,s.FRAGMENT_SHADER,x);s.attachShader(v,P),s.attachShader(v,A),e.index0AttributeName!==void 0?s.bindAttribLocation(v,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(v,0,"position"),s.linkProgram(v);function w(D){if(i.debug.checkShaderErrors){const k=s.getProgramInfoLog(v).trim(),F=s.getShaderInfoLog(P).trim(),W=s.getShaderInfoLog(A).trim();let Y=!0,G=!0;if(s.getProgramParameter(v,s.LINK_STATUS)===!1)if(Y=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,v,P,A);else{const K=mc(s,P,"vertex"),H=mc(s,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(v,s.VALIDATE_STATUS)+`

Material Name: `+D.name+`
Material Type: `+D.type+`

Program Info Log: `+k+`
`+K+`
`+H)}else k!==""?console.warn("THREE.WebGLProgram: Program Info Log:",k):(F===""||W==="")&&(G=!1);G&&(D.diagnostics={runnable:Y,programLog:k,vertexShader:{log:F,prefix:m},fragmentShader:{log:W,prefix:p}})}s.deleteShader(P),s.deleteShader(A),R=new Rr(s,v),b=ug(s,v)}let R;this.getUniforms=function(){return R===void 0&&w(this),R};let b;this.getAttributes=function(){return b===void 0&&w(this),b};let S=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=s.getProgramParameter(v,ng)),S},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(v),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=ig++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=P,this.fragmentShader=A,this}let bg=0;class Eg{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new wg(t),e.set(t,n)),n}}class wg{constructor(t){this.id=bg++,this.code=t,this.usedTimes=0}}function Tg(i,t,e,n,s,r,o){const a=new Qa,l=new Eg,c=new Set,h=[],u=s.logarithmicDepthBuffer,f=s.vertexTextures;let d=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(b){return c.add(b),b===0?"uv":`uv${b}`}function m(b,S,D,k,F){const W=k.fog,Y=F.geometry,G=b.isMeshStandardMaterial?k.environment:null,K=(b.isMeshStandardMaterial?e:t).get(b.envMap||G),H=K&&K.mapping===Hr?K.image.height:null,lt=g[b.type];b.precision!==null&&(d=s.getMaxPrecision(b.precision),d!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",d,"instead."));const mt=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,Mt=mt!==void 0?mt.length:0;let Ft=0;Y.morphAttributes.position!==void 0&&(Ft=1),Y.morphAttributes.normal!==void 0&&(Ft=2),Y.morphAttributes.color!==void 0&&(Ft=3);let Zt,$,st,St;if(lt){const Qt=dn[lt];Zt=Qt.vertexShader,$=Qt.fragmentShader}else Zt=b.vertexShader,$=b.fragmentShader,l.update(b),st=l.getVertexShaderID(b),St=l.getFragmentShaderID(b);const ot=i.getRenderTarget(),Ct=i.state.buffers.depth.getReversed(),Ut=F.isInstancedMesh===!0,Dt=F.isBatchedMesh===!0,Xt=!!b.map,j=!!b.matcap,it=!!K,C=!!b.aoMap,At=!!b.lightMap,et=!!b.bumpMap,_t=!!b.normalMap,at=!!b.displacementMap,Pt=!!b.emissiveMap,gt=!!b.metalnessMap,T=!!b.roughnessMap,M=b.anisotropy>0,O=b.clearcoat>0,X=b.dispersion>0,Q=b.iridescence>0,q=b.sheen>0,bt=b.transmission>0,ht=M&&!!b.anisotropyMap,vt=O&&!!b.clearcoatMap,Gt=O&&!!b.clearcoatNormalMap,nt=O&&!!b.clearcoatRoughnessMap,xt=Q&&!!b.iridescenceMap,Lt=Q&&!!b.iridescenceThicknessMap,It=q&&!!b.sheenColorMap,yt=q&&!!b.sheenRoughnessMap,Wt=!!b.specularMap,Ht=!!b.specularColorMap,re=!!b.specularIntensityMap,I=bt&&!!b.transmissionMap,ut=bt&&!!b.thicknessMap,V=!!b.gradientMap,J=!!b.alphaMap,pt=b.alphaTest>0,dt=!!b.alphaHash,Bt=!!b.extensions;let de=Kn;b.toneMapped&&(ot===null||ot.isXRRenderTarget===!0)&&(de=i.toneMapping);const be={shaderID:lt,shaderType:b.type,shaderName:b.name,vertexShader:Zt,fragmentShader:$,defines:b.defines,customVertexShaderID:st,customFragmentShaderID:St,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:d,batching:Dt,batchingColor:Dt&&F._colorsTexture!==null,instancing:Ut,instancingColor:Ut&&F.instanceColor!==null,instancingMorph:Ut&&F.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:ot===null?i.outputColorSpace:ot.isXRRenderTarget===!0?ot.texture.colorSpace:as,alphaToCoverage:!!b.alphaToCoverage,map:Xt,matcap:j,envMap:it,envMapMode:it&&K.mapping,envMapCubeUVHeight:H,aoMap:C,lightMap:At,bumpMap:et,normalMap:_t,displacementMap:f&&at,emissiveMap:Pt,normalMapObjectSpace:_t&&b.normalMapType===_d,normalMapTangentSpace:_t&&b.normalMapType===Ch,metalnessMap:gt,roughnessMap:T,anisotropy:M,anisotropyMap:ht,clearcoat:O,clearcoatMap:vt,clearcoatNormalMap:Gt,clearcoatRoughnessMap:nt,dispersion:X,iridescence:Q,iridescenceMap:xt,iridescenceThicknessMap:Lt,sheen:q,sheenColorMap:It,sheenRoughnessMap:yt,specularMap:Wt,specularColorMap:Ht,specularIntensityMap:re,transmission:bt,transmissionMap:I,thicknessMap:ut,gradientMap:V,opaque:b.transparent===!1&&b.blending===Zi&&b.alphaToCoverage===!1,alphaMap:J,alphaTest:pt,alphaHash:dt,combine:b.combine,mapUv:Xt&&v(b.map.channel),aoMapUv:C&&v(b.aoMap.channel),lightMapUv:At&&v(b.lightMap.channel),bumpMapUv:et&&v(b.bumpMap.channel),normalMapUv:_t&&v(b.normalMap.channel),displacementMapUv:at&&v(b.displacementMap.channel),emissiveMapUv:Pt&&v(b.emissiveMap.channel),metalnessMapUv:gt&&v(b.metalnessMap.channel),roughnessMapUv:T&&v(b.roughnessMap.channel),anisotropyMapUv:ht&&v(b.anisotropyMap.channel),clearcoatMapUv:vt&&v(b.clearcoatMap.channel),clearcoatNormalMapUv:Gt&&v(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:nt&&v(b.clearcoatRoughnessMap.channel),iridescenceMapUv:xt&&v(b.iridescenceMap.channel),iridescenceThicknessMapUv:Lt&&v(b.iridescenceThicknessMap.channel),sheenColorMapUv:It&&v(b.sheenColorMap.channel),sheenRoughnessMapUv:yt&&v(b.sheenRoughnessMap.channel),specularMapUv:Wt&&v(b.specularMap.channel),specularColorMapUv:Ht&&v(b.specularColorMap.channel),specularIntensityMapUv:re&&v(b.specularIntensityMap.channel),transmissionMapUv:I&&v(b.transmissionMap.channel),thicknessMapUv:ut&&v(b.thicknessMap.channel),alphaMapUv:J&&v(b.alphaMap.channel),vertexTangents:!!Y.attributes.tangent&&(_t||M),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,pointsUvs:F.isPoints===!0&&!!Y.attributes.uv&&(Xt||J),fog:!!W,useFog:b.fog===!0,fogExp2:!!W&&W.isFogExp2,flatShading:b.flatShading===!0,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:Ct,skinning:F.isSkinnedMesh===!0,morphTargets:Y.morphAttributes.position!==void 0,morphNormals:Y.morphAttributes.normal!==void 0,morphColors:Y.morphAttributes.color!==void 0,morphTargetsCount:Mt,morphTextureStride:Ft,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:b.dithering,shadowMapEnabled:i.shadowMap.enabled&&D.length>0,shadowMapType:i.shadowMap.type,toneMapping:de,decodeVideoTexture:Xt&&b.map.isVideoTexture===!0&&$t.getTransfer(b.map.colorSpace)===se,decodeVideoTextureEmissive:Pt&&b.emissiveMap.isVideoTexture===!0&&$t.getTransfer(b.emissiveMap.colorSpace)===se,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===fn,flipSided:b.side===Oe,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:Bt&&b.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Bt&&b.extensions.multiDraw===!0||Dt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return be.vertexUv1s=c.has(1),be.vertexUv2s=c.has(2),be.vertexUv3s=c.has(3),c.clear(),be}function p(b){const S=[];if(b.shaderID?S.push(b.shaderID):(S.push(b.customVertexShaderID),S.push(b.customFragmentShaderID)),b.defines!==void 0)for(const D in b.defines)S.push(D),S.push(b.defines[D]);return b.isRawShaderMaterial===!1&&(y(S,b),_(S,b),S.push(i.outputColorSpace)),S.push(b.customProgramCacheKey),S.join()}function y(b,S){b.push(S.precision),b.push(S.outputColorSpace),b.push(S.envMapMode),b.push(S.envMapCubeUVHeight),b.push(S.mapUv),b.push(S.alphaMapUv),b.push(S.lightMapUv),b.push(S.aoMapUv),b.push(S.bumpMapUv),b.push(S.normalMapUv),b.push(S.displacementMapUv),b.push(S.emissiveMapUv),b.push(S.metalnessMapUv),b.push(S.roughnessMapUv),b.push(S.anisotropyMapUv),b.push(S.clearcoatMapUv),b.push(S.clearcoatNormalMapUv),b.push(S.clearcoatRoughnessMapUv),b.push(S.iridescenceMapUv),b.push(S.iridescenceThicknessMapUv),b.push(S.sheenColorMapUv),b.push(S.sheenRoughnessMapUv),b.push(S.specularMapUv),b.push(S.specularColorMapUv),b.push(S.specularIntensityMapUv),b.push(S.transmissionMapUv),b.push(S.thicknessMapUv),b.push(S.combine),b.push(S.fogExp2),b.push(S.sizeAttenuation),b.push(S.morphTargetsCount),b.push(S.morphAttributeCount),b.push(S.numDirLights),b.push(S.numPointLights),b.push(S.numSpotLights),b.push(S.numSpotLightMaps),b.push(S.numHemiLights),b.push(S.numRectAreaLights),b.push(S.numDirLightShadows),b.push(S.numPointLightShadows),b.push(S.numSpotLightShadows),b.push(S.numSpotLightShadowsWithMaps),b.push(S.numLightProbes),b.push(S.shadowMapType),b.push(S.toneMapping),b.push(S.numClippingPlanes),b.push(S.numClipIntersection),b.push(S.depthPacking)}function _(b,S){a.disableAll(),S.supportsVertexTextures&&a.enable(0),S.instancing&&a.enable(1),S.instancingColor&&a.enable(2),S.instancingMorph&&a.enable(3),S.matcap&&a.enable(4),S.envMap&&a.enable(5),S.normalMapObjectSpace&&a.enable(6),S.normalMapTangentSpace&&a.enable(7),S.clearcoat&&a.enable(8),S.iridescence&&a.enable(9),S.alphaTest&&a.enable(10),S.vertexColors&&a.enable(11),S.vertexAlphas&&a.enable(12),S.vertexUv1s&&a.enable(13),S.vertexUv2s&&a.enable(14),S.vertexUv3s&&a.enable(15),S.vertexTangents&&a.enable(16),S.anisotropy&&a.enable(17),S.alphaHash&&a.enable(18),S.batching&&a.enable(19),S.dispersion&&a.enable(20),S.batchingColor&&a.enable(21),b.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reverseDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),b.push(a.mask)}function x(b){const S=g[b.type];let D;if(S){const k=dn[S];D=cf.clone(k.uniforms)}else D=b.uniforms;return D}function P(b,S){let D;for(let k=0,F=h.length;k<F;k++){const W=h[k];if(W.cacheKey===S){D=W,++D.usedTimes;break}}return D===void 0&&(D=new Sg(i,S,b,r),h.push(D)),D}function A(b){if(--b.usedTimes===0){const S=h.indexOf(b);h[S]=h[h.length-1],h.pop(),b.destroy()}}function w(b){l.remove(b)}function R(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:x,acquireProgram:P,releaseProgram:A,releaseShaderCache:w,programs:h,dispose:R}}function Ag(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Rg(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function yc(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Mc(){const i=[];let t=0;const e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(u,f,d,g,v,m){let p=i[t];return p===void 0?(p={id:u.id,object:u,geometry:f,material:d,groupOrder:g,renderOrder:u.renderOrder,z:v,group:m},i[t]=p):(p.id=u.id,p.object=u,p.geometry=f,p.material=d,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=v,p.group=m),t++,p}function a(u,f,d,g,v,m){const p=o(u,f,d,g,v,m);d.transmission>0?n.push(p):d.transparent===!0?s.push(p):e.push(p)}function l(u,f,d,g,v,m){const p=o(u,f,d,g,v,m);d.transmission>0?n.unshift(p):d.transparent===!0?s.unshift(p):e.unshift(p)}function c(u,f){e.length>1&&e.sort(u||Rg),n.length>1&&n.sort(f||yc),s.length>1&&s.sort(f||yc)}function h(){for(let u=t,f=i.length;u<f;u++){const d=i[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:l,finish:h,sort:c}}function Cg(){let i=new WeakMap;function t(n,s){const r=i.get(n);let o;return r===void 0?(o=new Mc,i.set(n,[o])):s>=r.length?(o=new Mc,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function Pg(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new L,color:new Ot};break;case"SpotLight":e={position:new L,direction:new L,color:new Ot,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new L,color:new Ot,distance:0,decay:0};break;case"HemisphereLight":e={direction:new L,skyColor:new Ot,groundColor:new Ot};break;case"RectAreaLight":e={color:new Ot,position:new L,halfWidth:new L,halfHeight:new L};break}return i[t.id]=e,e}}}function Lg(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new tt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new tt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new tt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let Dg=0;function Ig(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Ug(i){const t=new Pg,e=Lg(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new L);const s=new L,r=new ne,o=new ne;function a(c){let h=0,u=0,f=0;for(let b=0;b<9;b++)n.probe[b].set(0,0,0);let d=0,g=0,v=0,m=0,p=0,y=0,_=0,x=0,P=0,A=0,w=0;c.sort(Ig);for(let b=0,S=c.length;b<S;b++){const D=c[b],k=D.color,F=D.intensity,W=D.distance,Y=D.shadow&&D.shadow.map?D.shadow.map.texture:null;if(D.isAmbientLight)h+=k.r*F,u+=k.g*F,f+=k.b*F;else if(D.isLightProbe){for(let G=0;G<9;G++)n.probe[G].addScaledVector(D.sh.coefficients[G],F);w++}else if(D.isDirectionalLight){const G=t.get(D);if(G.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const K=D.shadow,H=e.get(D);H.shadowIntensity=K.intensity,H.shadowBias=K.bias,H.shadowNormalBias=K.normalBias,H.shadowRadius=K.radius,H.shadowMapSize=K.mapSize,n.directionalShadow[d]=H,n.directionalShadowMap[d]=Y,n.directionalShadowMatrix[d]=D.shadow.matrix,y++}n.directional[d]=G,d++}else if(D.isSpotLight){const G=t.get(D);G.position.setFromMatrixPosition(D.matrixWorld),G.color.copy(k).multiplyScalar(F),G.distance=W,G.coneCos=Math.cos(D.angle),G.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),G.decay=D.decay,n.spot[v]=G;const K=D.shadow;if(D.map&&(n.spotLightMap[P]=D.map,P++,K.updateMatrices(D),D.castShadow&&A++),n.spotLightMatrix[v]=K.matrix,D.castShadow){const H=e.get(D);H.shadowIntensity=K.intensity,H.shadowBias=K.bias,H.shadowNormalBias=K.normalBias,H.shadowRadius=K.radius,H.shadowMapSize=K.mapSize,n.spotShadow[v]=H,n.spotShadowMap[v]=Y,x++}v++}else if(D.isRectAreaLight){const G=t.get(D);G.color.copy(k).multiplyScalar(F),G.halfWidth.set(D.width*.5,0,0),G.halfHeight.set(0,D.height*.5,0),n.rectArea[m]=G,m++}else if(D.isPointLight){const G=t.get(D);if(G.color.copy(D.color).multiplyScalar(D.intensity),G.distance=D.distance,G.decay=D.decay,D.castShadow){const K=D.shadow,H=e.get(D);H.shadowIntensity=K.intensity,H.shadowBias=K.bias,H.shadowNormalBias=K.normalBias,H.shadowRadius=K.radius,H.shadowMapSize=K.mapSize,H.shadowCameraNear=K.camera.near,H.shadowCameraFar=K.camera.far,n.pointShadow[g]=H,n.pointShadowMap[g]=Y,n.pointShadowMatrix[g]=D.shadow.matrix,_++}n.point[g]=G,g++}else if(D.isHemisphereLight){const G=t.get(D);G.skyColor.copy(D.color).multiplyScalar(F),G.groundColor.copy(D.groundColor).multiplyScalar(F),n.hemi[p]=G,p++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ct.LTC_FLOAT_1,n.rectAreaLTC2=ct.LTC_FLOAT_2):(n.rectAreaLTC1=ct.LTC_HALF_1,n.rectAreaLTC2=ct.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;const R=n.hash;(R.directionalLength!==d||R.pointLength!==g||R.spotLength!==v||R.rectAreaLength!==m||R.hemiLength!==p||R.numDirectionalShadows!==y||R.numPointShadows!==_||R.numSpotShadows!==x||R.numSpotMaps!==P||R.numLightProbes!==w)&&(n.directional.length=d,n.spot.length=v,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=y,n.directionalShadowMap.length=y,n.pointShadow.length=_,n.pointShadowMap.length=_,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=y,n.pointShadowMatrix.length=_,n.spotLightMatrix.length=x+P-A,n.spotLightMap.length=P,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=w,R.directionalLength=d,R.pointLength=g,R.spotLength=v,R.rectAreaLength=m,R.hemiLength=p,R.numDirectionalShadows=y,R.numPointShadows=_,R.numSpotShadows=x,R.numSpotMaps=P,R.numLightProbes=w,n.version=Dg++)}function l(c,h){let u=0,f=0,d=0,g=0,v=0;const m=h.matrixWorldInverse;for(let p=0,y=c.length;p<y;p++){const _=c[p];if(_.isDirectionalLight){const x=n.directional[u];x.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),u++}else if(_.isSpotLight){const x=n.spot[d];x.position.setFromMatrixPosition(_.matrixWorld),x.position.applyMatrix4(m),x.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),d++}else if(_.isRectAreaLight){const x=n.rectArea[g];x.position.setFromMatrixPosition(_.matrixWorld),x.position.applyMatrix4(m),o.identity(),r.copy(_.matrixWorld),r.premultiply(m),o.extractRotation(r),x.halfWidth.set(_.width*.5,0,0),x.halfHeight.set(0,_.height*.5,0),x.halfWidth.applyMatrix4(o),x.halfHeight.applyMatrix4(o),g++}else if(_.isPointLight){const x=n.point[f];x.position.setFromMatrixPosition(_.matrixWorld),x.position.applyMatrix4(m),f++}else if(_.isHemisphereLight){const x=n.hemi[v];x.direction.setFromMatrixPosition(_.matrixWorld),x.direction.transformDirection(m),v++}}}return{setup:a,setupView:l,state:n}}function Sc(i){const t=new Ug(i),e=[],n=[];function s(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function o(h){n.push(h)}function a(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function Ng(i){let t=new WeakMap;function e(s,r=0){const o=t.get(s);let a;return o===void 0?(a=new Sc(i),t.set(s,[a])):r>=o.length?(a=new Sc(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}class Og extends si{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=gd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Fg extends si{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const Bg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,zg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function kg(i,t,e){let n=new tl;const s=new tt,r=new tt,o=new fe,a=new Og({depthPacking:vd}),l=new Fg,c={},h=e.maxTextureSize,u={[ti]:Oe,[Oe]:ti,[fn]:fn},f=new Nn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new tt},radius:{value:4}},vertexShader:Bg,fragmentShader:zg}),d=f.clone();d.defines.HORIZONTAL_PASS=1;const g=new Me;g.setAttribute("position",new Qe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new he(g,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=mh;let p=this.type;this.render=function(A,w,R){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||A.length===0)return;const b=i.getRenderTarget(),S=i.getActiveCubeFace(),D=i.getActiveMipmapLevel(),k=i.state;k.setBlending(Ln),k.buffers.color.setClear(1,1,1,1),k.buffers.depth.setTest(!0),k.setScissorTest(!1);const F=p!==Tn&&this.type===Tn,W=p===Tn&&this.type!==Tn;for(let Y=0,G=A.length;Y<G;Y++){const K=A[Y],H=K.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",K,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);const lt=H.getFrameExtents();if(s.multiply(lt),r.copy(H.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/lt.x),s.x=r.x*lt.x,H.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/lt.y),s.y=r.y*lt.y,H.mapSize.y=r.y)),H.map===null||F===!0||W===!0){const Mt=this.type!==Tn?{minFilter:Xe,magFilter:Xe}:{};H.map!==null&&H.map.dispose(),H.map=new ei(s.x,s.y,Mt),H.map.texture.name=K.name+".shadowMap",H.camera.updateProjectionMatrix()}i.setRenderTarget(H.map),i.clear();const mt=H.getViewportCount();for(let Mt=0;Mt<mt;Mt++){const Ft=H.getViewport(Mt);o.set(r.x*Ft.x,r.y*Ft.y,r.x*Ft.z,r.y*Ft.w),k.viewport(o),H.updateMatrices(K,Mt),n=H.getFrustum(),x(w,R,H.camera,K,this.type)}H.isPointLightShadow!==!0&&this.type===Tn&&y(H,R),H.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(b,S,D)};function y(A,w){const R=t.update(v);f.defines.VSM_SAMPLES!==A.blurSamples&&(f.defines.VSM_SAMPLES=A.blurSamples,d.defines.VSM_SAMPLES=A.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new ei(s.x,s.y)),f.uniforms.shadow_pass.value=A.map.texture,f.uniforms.resolution.value=A.mapSize,f.uniforms.radius.value=A.radius,i.setRenderTarget(A.mapPass),i.clear(),i.renderBufferDirect(w,null,R,f,v,null),d.uniforms.shadow_pass.value=A.mapPass.texture,d.uniforms.resolution.value=A.mapSize,d.uniforms.radius.value=A.radius,i.setRenderTarget(A.map),i.clear(),i.renderBufferDirect(w,null,R,d,v,null)}function _(A,w,R,b){let S=null;const D=R.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(D!==void 0)S=D;else if(S=R.isPointLight===!0?l:a,i.localClippingEnabled&&w.clipShadows===!0&&Array.isArray(w.clippingPlanes)&&w.clippingPlanes.length!==0||w.displacementMap&&w.displacementScale!==0||w.alphaMap&&w.alphaTest>0||w.map&&w.alphaTest>0){const k=S.uuid,F=w.uuid;let W=c[k];W===void 0&&(W={},c[k]=W);let Y=W[F];Y===void 0&&(Y=S.clone(),W[F]=Y,w.addEventListener("dispose",P)),S=Y}if(S.visible=w.visible,S.wireframe=w.wireframe,b===Tn?S.side=w.shadowSide!==null?w.shadowSide:w.side:S.side=w.shadowSide!==null?w.shadowSide:u[w.side],S.alphaMap=w.alphaMap,S.alphaTest=w.alphaTest,S.map=w.map,S.clipShadows=w.clipShadows,S.clippingPlanes=w.clippingPlanes,S.clipIntersection=w.clipIntersection,S.displacementMap=w.displacementMap,S.displacementScale=w.displacementScale,S.displacementBias=w.displacementBias,S.wireframeLinewidth=w.wireframeLinewidth,S.linewidth=w.linewidth,R.isPointLight===!0&&S.isMeshDistanceMaterial===!0){const k=i.properties.get(S);k.light=R}return S}function x(A,w,R,b,S){if(A.visible===!1)return;if(A.layers.test(w.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&S===Tn)&&(!A.frustumCulled||n.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,A.matrixWorld);const F=t.update(A),W=A.material;if(Array.isArray(W)){const Y=F.groups;for(let G=0,K=Y.length;G<K;G++){const H=Y[G],lt=W[H.materialIndex];if(lt&&lt.visible){const mt=_(A,lt,b,S);A.onBeforeShadow(i,A,w,R,F,mt,H),i.renderBufferDirect(R,null,F,mt,A,H),A.onAfterShadow(i,A,w,R,F,mt,H)}}}else if(W.visible){const Y=_(A,W,b,S);A.onBeforeShadow(i,A,w,R,F,Y,null),i.renderBufferDirect(R,null,F,Y,A,null),A.onAfterShadow(i,A,w,R,F,Y,null)}}const k=A.children;for(let F=0,W=k.length;F<W;F++)x(k[F],w,R,b,S)}function P(A){A.target.removeEventListener("dispose",P);for(const R in c){const b=c[R],S=A.target.uuid;S in b&&(b[S].dispose(),delete b[S])}}}const Hg={[qo]:$o,[Yo]:jo,[Zo]:Ko,[es]:Jo,[$o]:qo,[jo]:Yo,[Ko]:Zo,[Jo]:es};function Vg(i,t){function e(){let I=!1;const ut=new fe;let V=null;const J=new fe(0,0,0,0);return{setMask:function(pt){V!==pt&&!I&&(i.colorMask(pt,pt,pt,pt),V=pt)},setLocked:function(pt){I=pt},setClear:function(pt,dt,Bt,de,be){be===!0&&(pt*=de,dt*=de,Bt*=de),ut.set(pt,dt,Bt,de),J.equals(ut)===!1&&(i.clearColor(pt,dt,Bt,de),J.copy(ut))},reset:function(){I=!1,V=null,J.set(-1,0,0,0)}}}function n(){let I=!1,ut=!1,V=null,J=null,pt=null;return{setReversed:function(dt){if(ut!==dt){const Bt=t.get("EXT_clip_control");ut?Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.ZERO_TO_ONE_EXT):Bt.clipControlEXT(Bt.LOWER_LEFT_EXT,Bt.NEGATIVE_ONE_TO_ONE_EXT);const de=pt;pt=null,this.setClear(de)}ut=dt},getReversed:function(){return ut},setTest:function(dt){dt?ot(i.DEPTH_TEST):Ct(i.DEPTH_TEST)},setMask:function(dt){V!==dt&&!I&&(i.depthMask(dt),V=dt)},setFunc:function(dt){if(ut&&(dt=Hg[dt]),J!==dt){switch(dt){case qo:i.depthFunc(i.NEVER);break;case $o:i.depthFunc(i.ALWAYS);break;case Yo:i.depthFunc(i.LESS);break;case es:i.depthFunc(i.LEQUAL);break;case Zo:i.depthFunc(i.EQUAL);break;case Jo:i.depthFunc(i.GEQUAL);break;case jo:i.depthFunc(i.GREATER);break;case Ko:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}J=dt}},setLocked:function(dt){I=dt},setClear:function(dt){pt!==dt&&(ut&&(dt=1-dt),i.clearDepth(dt),pt=dt)},reset:function(){I=!1,V=null,J=null,pt=null,ut=!1}}}function s(){let I=!1,ut=null,V=null,J=null,pt=null,dt=null,Bt=null,de=null,be=null;return{setTest:function(Qt){I||(Qt?ot(i.STENCIL_TEST):Ct(i.STENCIL_TEST))},setMask:function(Qt){ut!==Qt&&!I&&(i.stencilMask(Qt),ut=Qt)},setFunc:function(Qt,en,xn){(V!==Qt||J!==en||pt!==xn)&&(i.stencilFunc(Qt,en,xn),V=Qt,J=en,pt=xn)},setOp:function(Qt,en,xn){(dt!==Qt||Bt!==en||de!==xn)&&(i.stencilOp(Qt,en,xn),dt=Qt,Bt=en,de=xn)},setLocked:function(Qt){I=Qt},setClear:function(Qt){be!==Qt&&(i.clearStencil(Qt),be=Qt)},reset:function(){I=!1,ut=null,V=null,J=null,pt=null,dt=null,Bt=null,de=null,be=null}}}const r=new e,o=new n,a=new s,l=new WeakMap,c=new WeakMap;let h={},u={},f=new WeakMap,d=[],g=null,v=!1,m=null,p=null,y=null,_=null,x=null,P=null,A=null,w=new Ot(0,0,0),R=0,b=!1,S=null,D=null,k=null,F=null,W=null;const Y=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let G=!1,K=0;const H=i.getParameter(i.VERSION);H.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(H)[1]),G=K>=1):H.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),G=K>=2);let lt=null,mt={};const Mt=i.getParameter(i.SCISSOR_BOX),Ft=i.getParameter(i.VIEWPORT),Zt=new fe().fromArray(Mt),$=new fe().fromArray(Ft);function st(I,ut,V,J){const pt=new Uint8Array(4),dt=i.createTexture();i.bindTexture(I,dt),i.texParameteri(I,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(I,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Bt=0;Bt<V;Bt++)I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY?i.texImage3D(ut,0,i.RGBA,1,1,J,0,i.RGBA,i.UNSIGNED_BYTE,pt):i.texImage2D(ut+Bt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,pt);return dt}const St={};St[i.TEXTURE_2D]=st(i.TEXTURE_2D,i.TEXTURE_2D,1),St[i.TEXTURE_CUBE_MAP]=st(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),St[i.TEXTURE_2D_ARRAY]=st(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),St[i.TEXTURE_3D]=st(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),ot(i.DEPTH_TEST),o.setFunc(es),et(!1),_t(Tl),ot(i.CULL_FACE),C(Ln);function ot(I){h[I]!==!0&&(i.enable(I),h[I]=!0)}function Ct(I){h[I]!==!1&&(i.disable(I),h[I]=!1)}function Ut(I,ut){return u[I]!==ut?(i.bindFramebuffer(I,ut),u[I]=ut,I===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=ut),I===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=ut),!0):!1}function Dt(I,ut){let V=d,J=!1;if(I){V=f.get(ut),V===void 0&&(V=[],f.set(ut,V));const pt=I.textures;if(V.length!==pt.length||V[0]!==i.COLOR_ATTACHMENT0){for(let dt=0,Bt=pt.length;dt<Bt;dt++)V[dt]=i.COLOR_ATTACHMENT0+dt;V.length=pt.length,J=!0}}else V[0]!==i.BACK&&(V[0]=i.BACK,J=!0);J&&i.drawBuffers(V)}function Xt(I){return g!==I?(i.useProgram(I),g=I,!0):!1}const j={[mi]:i.FUNC_ADD,[Gu]:i.FUNC_SUBTRACT,[Wu]:i.FUNC_REVERSE_SUBTRACT};j[Xu]=i.MIN,j[qu]=i.MAX;const it={[$u]:i.ZERO,[Yu]:i.ONE,[Zu]:i.SRC_COLOR,[Wo]:i.SRC_ALPHA,[ed]:i.SRC_ALPHA_SATURATE,[Qu]:i.DST_COLOR,[ju]:i.DST_ALPHA,[Ju]:i.ONE_MINUS_SRC_COLOR,[Xo]:i.ONE_MINUS_SRC_ALPHA,[td]:i.ONE_MINUS_DST_COLOR,[Ku]:i.ONE_MINUS_DST_ALPHA,[nd]:i.CONSTANT_COLOR,[id]:i.ONE_MINUS_CONSTANT_COLOR,[sd]:i.CONSTANT_ALPHA,[rd]:i.ONE_MINUS_CONSTANT_ALPHA};function C(I,ut,V,J,pt,dt,Bt,de,be,Qt){if(I===Ln){v===!0&&(Ct(i.BLEND),v=!1);return}if(v===!1&&(ot(i.BLEND),v=!0),I!==Vu){if(I!==m||Qt!==b){if((p!==mi||x!==mi)&&(i.blendEquation(i.FUNC_ADD),p=mi,x=mi),Qt)switch(I){case Zi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Go:i.blendFunc(i.ONE,i.ONE);break;case Al:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Rl:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",I);break}else switch(I){case Zi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Go:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Al:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Rl:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",I);break}y=null,_=null,P=null,A=null,w.set(0,0,0),R=0,m=I,b=Qt}return}pt=pt||ut,dt=dt||V,Bt=Bt||J,(ut!==p||pt!==x)&&(i.blendEquationSeparate(j[ut],j[pt]),p=ut,x=pt),(V!==y||J!==_||dt!==P||Bt!==A)&&(i.blendFuncSeparate(it[V],it[J],it[dt],it[Bt]),y=V,_=J,P=dt,A=Bt),(de.equals(w)===!1||be!==R)&&(i.blendColor(de.r,de.g,de.b,be),w.copy(de),R=be),m=I,b=!1}function At(I,ut){I.side===fn?Ct(i.CULL_FACE):ot(i.CULL_FACE);let V=I.side===Oe;ut&&(V=!V),et(V),I.blending===Zi&&I.transparent===!1?C(Ln):C(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),o.setFunc(I.depthFunc),o.setTest(I.depthTest),o.setMask(I.depthWrite),r.setMask(I.colorWrite);const J=I.stencilWrite;a.setTest(J),J&&(a.setMask(I.stencilWriteMask),a.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),a.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),Pt(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?ot(i.SAMPLE_ALPHA_TO_COVERAGE):Ct(i.SAMPLE_ALPHA_TO_COVERAGE)}function et(I){S!==I&&(I?i.frontFace(i.CW):i.frontFace(i.CCW),S=I)}function _t(I){I!==ku?(ot(i.CULL_FACE),I!==D&&(I===Tl?i.cullFace(i.BACK):I===Hu?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ct(i.CULL_FACE),D=I}function at(I){I!==k&&(G&&i.lineWidth(I),k=I)}function Pt(I,ut,V){I?(ot(i.POLYGON_OFFSET_FILL),(F!==ut||W!==V)&&(i.polygonOffset(ut,V),F=ut,W=V)):Ct(i.POLYGON_OFFSET_FILL)}function gt(I){I?ot(i.SCISSOR_TEST):Ct(i.SCISSOR_TEST)}function T(I){I===void 0&&(I=i.TEXTURE0+Y-1),lt!==I&&(i.activeTexture(I),lt=I)}function M(I,ut,V){V===void 0&&(lt===null?V=i.TEXTURE0+Y-1:V=lt);let J=mt[V];J===void 0&&(J={type:void 0,texture:void 0},mt[V]=J),(J.type!==I||J.texture!==ut)&&(lt!==V&&(i.activeTexture(V),lt=V),i.bindTexture(I,ut||St[I]),J.type=I,J.texture=ut)}function O(){const I=mt[lt];I!==void 0&&I.type!==void 0&&(i.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function X(){try{i.compressedTexImage2D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Q(){try{i.compressedTexImage3D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function q(){try{i.texSubImage2D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function bt(){try{i.texSubImage3D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function ht(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function vt(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Gt(){try{i.texStorage2D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function nt(){try{i.texStorage3D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function xt(){try{i.texImage2D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Lt(){try{i.texImage3D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function It(I){Zt.equals(I)===!1&&(i.scissor(I.x,I.y,I.z,I.w),Zt.copy(I))}function yt(I){$.equals(I)===!1&&(i.viewport(I.x,I.y,I.z,I.w),$.copy(I))}function Wt(I,ut){let V=c.get(ut);V===void 0&&(V=new WeakMap,c.set(ut,V));let J=V.get(I);J===void 0&&(J=i.getUniformBlockIndex(ut,I.name),V.set(I,J))}function Ht(I,ut){const J=c.get(ut).get(I);l.get(ut)!==J&&(i.uniformBlockBinding(ut,J,I.__bindingPointIndex),l.set(ut,J))}function re(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},lt=null,mt={},u={},f=new WeakMap,d=[],g=null,v=!1,m=null,p=null,y=null,_=null,x=null,P=null,A=null,w=new Ot(0,0,0),R=0,b=!1,S=null,D=null,k=null,F=null,W=null,Zt.set(0,0,i.canvas.width,i.canvas.height),$.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:ot,disable:Ct,bindFramebuffer:Ut,drawBuffers:Dt,useProgram:Xt,setBlending:C,setMaterial:At,setFlipSided:et,setCullFace:_t,setLineWidth:at,setPolygonOffset:Pt,setScissorTest:gt,activeTexture:T,bindTexture:M,unbindTexture:O,compressedTexImage2D:X,compressedTexImage3D:Q,texImage2D:xt,texImage3D:Lt,updateUBOMapping:Wt,uniformBlockBinding:Ht,texStorage2D:Gt,texStorage3D:nt,texSubImage2D:q,texSubImage3D:bt,compressedTexSubImage2D:ht,compressedTexSubImage3D:vt,scissor:It,viewport:yt,reset:re}}function bc(i,t,e,n){const s=Gg(n);switch(e){case Sh:return i*t;case Eh:return i*t;case wh:return i*t*2;case Th:return i*t/s.components*s.byteLength;case Ya:return i*t/s.components*s.byteLength;case Ah:return i*t*2/s.components*s.byteLength;case Za:return i*t*2/s.components*s.byteLength;case bh:return i*t*3/s.components*s.byteLength;case cn:return i*t*4/s.components*s.byteLength;case Ja:return i*t*4/s.components*s.byteLength;case br:case Er:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case wr:case Tr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case sa:case oa:return Math.max(i,16)*Math.max(t,8)/4;case ia:case ra:return Math.max(i,8)*Math.max(t,8)/2;case aa:case la:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case ca:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ha:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ua:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case da:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case fa:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case pa:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case ma:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case ga:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case va:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case _a:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case xa:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case ya:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Ma:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Sa:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case ba:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Ar:case Ea:case wa:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Rh:case Ta:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Aa:case Ra:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Gg(i){switch(i){case Un:case xh:return{byteLength:1,components:1};case Us:case yh:case Hs:return{byteLength:2,components:1};case qa:case $a:return{byteLength:2,components:4};case Mi:case Xa:case Cn:return{byteLength:4,components:1};case Mh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function Wg(i,t,e,n,s,r,o){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new tt,h=new WeakMap;let u;const f=new WeakMap;let d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(T,M){return d?new OffscreenCanvas(T,M):Lr("canvas")}function v(T,M,O){let X=1;const Q=gt(T);if((Q.width>O||Q.height>O)&&(X=O/Math.max(Q.width,Q.height)),X<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){const q=Math.floor(X*Q.width),bt=Math.floor(X*Q.height);u===void 0&&(u=g(q,bt));const ht=M?g(q,bt):u;return ht.width=q,ht.height=bt,ht.getContext("2d").drawImage(T,0,0,q,bt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+q+"x"+bt+")."),ht}else return"data"in T&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),T;return T}function m(T){return T.generateMipmaps}function p(T){i.generateMipmap(T)}function y(T){return T.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?i.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function _(T,M,O,X,Q=!1){if(T!==null){if(i[T]!==void 0)return i[T];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let q=M;if(M===i.RED&&(O===i.FLOAT&&(q=i.R32F),O===i.HALF_FLOAT&&(q=i.R16F),O===i.UNSIGNED_BYTE&&(q=i.R8)),M===i.RED_INTEGER&&(O===i.UNSIGNED_BYTE&&(q=i.R8UI),O===i.UNSIGNED_SHORT&&(q=i.R16UI),O===i.UNSIGNED_INT&&(q=i.R32UI),O===i.BYTE&&(q=i.R8I),O===i.SHORT&&(q=i.R16I),O===i.INT&&(q=i.R32I)),M===i.RG&&(O===i.FLOAT&&(q=i.RG32F),O===i.HALF_FLOAT&&(q=i.RG16F),O===i.UNSIGNED_BYTE&&(q=i.RG8)),M===i.RG_INTEGER&&(O===i.UNSIGNED_BYTE&&(q=i.RG8UI),O===i.UNSIGNED_SHORT&&(q=i.RG16UI),O===i.UNSIGNED_INT&&(q=i.RG32UI),O===i.BYTE&&(q=i.RG8I),O===i.SHORT&&(q=i.RG16I),O===i.INT&&(q=i.RG32I)),M===i.RGB_INTEGER&&(O===i.UNSIGNED_BYTE&&(q=i.RGB8UI),O===i.UNSIGNED_SHORT&&(q=i.RGB16UI),O===i.UNSIGNED_INT&&(q=i.RGB32UI),O===i.BYTE&&(q=i.RGB8I),O===i.SHORT&&(q=i.RGB16I),O===i.INT&&(q=i.RGB32I)),M===i.RGBA_INTEGER&&(O===i.UNSIGNED_BYTE&&(q=i.RGBA8UI),O===i.UNSIGNED_SHORT&&(q=i.RGBA16UI),O===i.UNSIGNED_INT&&(q=i.RGBA32UI),O===i.BYTE&&(q=i.RGBA8I),O===i.SHORT&&(q=i.RGBA16I),O===i.INT&&(q=i.RGBA32I)),M===i.RGB&&O===i.UNSIGNED_INT_5_9_9_9_REV&&(q=i.RGB9_E5),M===i.RGBA){const bt=Q?Vr:$t.getTransfer(X);O===i.FLOAT&&(q=i.RGBA32F),O===i.HALF_FLOAT&&(q=i.RGBA16F),O===i.UNSIGNED_BYTE&&(q=bt===se?i.SRGB8_ALPHA8:i.RGBA8),O===i.UNSIGNED_SHORT_4_4_4_4&&(q=i.RGBA4),O===i.UNSIGNED_SHORT_5_5_5_1&&(q=i.RGB5_A1)}return(q===i.R16F||q===i.R32F||q===i.RG16F||q===i.RG32F||q===i.RGBA16F||q===i.RGBA32F)&&t.get("EXT_color_buffer_float"),q}function x(T,M){let O;return T?M===null||M===Mi||M===ss?O=i.DEPTH24_STENCIL8:M===Cn?O=i.DEPTH32F_STENCIL8:M===Us&&(O=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):M===null||M===Mi||M===ss?O=i.DEPTH_COMPONENT24:M===Cn?O=i.DEPTH_COMPONENT32F:M===Us&&(O=i.DEPTH_COMPONENT16),O}function P(T,M){return m(T)===!0||T.isFramebufferTexture&&T.minFilter!==Xe&&T.minFilter!==Le?Math.log2(Math.max(M.width,M.height))+1:T.mipmaps!==void 0&&T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?M.mipmaps.length:1}function A(T){const M=T.target;M.removeEventListener("dispose",A),R(M),M.isVideoTexture&&h.delete(M)}function w(T){const M=T.target;M.removeEventListener("dispose",w),S(M)}function R(T){const M=n.get(T);if(M.__webglInit===void 0)return;const O=T.source,X=f.get(O);if(X){const Q=X[M.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&b(T),Object.keys(X).length===0&&f.delete(O)}n.remove(T)}function b(T){const M=n.get(T);i.deleteTexture(M.__webglTexture);const O=T.source,X=f.get(O);delete X[M.__cacheKey],o.memory.textures--}function S(T){const M=n.get(T);if(T.depthTexture&&(T.depthTexture.dispose(),n.remove(T.depthTexture)),T.isWebGLCubeRenderTarget)for(let X=0;X<6;X++){if(Array.isArray(M.__webglFramebuffer[X]))for(let Q=0;Q<M.__webglFramebuffer[X].length;Q++)i.deleteFramebuffer(M.__webglFramebuffer[X][Q]);else i.deleteFramebuffer(M.__webglFramebuffer[X]);M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer[X])}else{if(Array.isArray(M.__webglFramebuffer))for(let X=0;X<M.__webglFramebuffer.length;X++)i.deleteFramebuffer(M.__webglFramebuffer[X]);else i.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer),M.__webglMultisampledFramebuffer&&i.deleteFramebuffer(M.__webglMultisampledFramebuffer),M.__webglColorRenderbuffer)for(let X=0;X<M.__webglColorRenderbuffer.length;X++)M.__webglColorRenderbuffer[X]&&i.deleteRenderbuffer(M.__webglColorRenderbuffer[X]);M.__webglDepthRenderbuffer&&i.deleteRenderbuffer(M.__webglDepthRenderbuffer)}const O=T.textures;for(let X=0,Q=O.length;X<Q;X++){const q=n.get(O[X]);q.__webglTexture&&(i.deleteTexture(q.__webglTexture),o.memory.textures--),n.remove(O[X])}n.remove(T)}let D=0;function k(){D=0}function F(){const T=D;return T>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+T+" texture units while this GPU supports only "+s.maxTextures),D+=1,T}function W(T){const M=[];return M.push(T.wrapS),M.push(T.wrapT),M.push(T.wrapR||0),M.push(T.magFilter),M.push(T.minFilter),M.push(T.anisotropy),M.push(T.internalFormat),M.push(T.format),M.push(T.type),M.push(T.generateMipmaps),M.push(T.premultiplyAlpha),M.push(T.flipY),M.push(T.unpackAlignment),M.push(T.colorSpace),M.join()}function Y(T,M){const O=n.get(T);if(T.isVideoTexture&&at(T),T.isRenderTargetTexture===!1&&T.version>0&&O.__version!==T.version){const X=T.image;if(X===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(X.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{$(O,T,M);return}}e.bindTexture(i.TEXTURE_2D,O.__webglTexture,i.TEXTURE0+M)}function G(T,M){const O=n.get(T);if(T.version>0&&O.__version!==T.version){$(O,T,M);return}e.bindTexture(i.TEXTURE_2D_ARRAY,O.__webglTexture,i.TEXTURE0+M)}function K(T,M){const O=n.get(T);if(T.version>0&&O.__version!==T.version){$(O,T,M);return}e.bindTexture(i.TEXTURE_3D,O.__webglTexture,i.TEXTURE0+M)}function H(T,M){const O=n.get(T);if(T.version>0&&O.__version!==T.version){st(O,T,M);return}e.bindTexture(i.TEXTURE_CUBE_MAP,O.__webglTexture,i.TEXTURE0+M)}const lt={[ea]:i.REPEAT,[_i]:i.CLAMP_TO_EDGE,[na]:i.MIRRORED_REPEAT},mt={[Xe]:i.NEAREST,[md]:i.NEAREST_MIPMAP_NEAREST,[$s]:i.NEAREST_MIPMAP_LINEAR,[Le]:i.LINEAR,[eo]:i.LINEAR_MIPMAP_NEAREST,[jn]:i.LINEAR_MIPMAP_LINEAR},Mt={[xd]:i.NEVER,[wd]:i.ALWAYS,[yd]:i.LESS,[Ph]:i.LEQUAL,[Md]:i.EQUAL,[Ed]:i.GEQUAL,[Sd]:i.GREATER,[bd]:i.NOTEQUAL};function Ft(T,M){if(M.type===Cn&&t.has("OES_texture_float_linear")===!1&&(M.magFilter===Le||M.magFilter===eo||M.magFilter===$s||M.magFilter===jn||M.minFilter===Le||M.minFilter===eo||M.minFilter===$s||M.minFilter===jn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(T,i.TEXTURE_WRAP_S,lt[M.wrapS]),i.texParameteri(T,i.TEXTURE_WRAP_T,lt[M.wrapT]),(T===i.TEXTURE_3D||T===i.TEXTURE_2D_ARRAY)&&i.texParameteri(T,i.TEXTURE_WRAP_R,lt[M.wrapR]),i.texParameteri(T,i.TEXTURE_MAG_FILTER,mt[M.magFilter]),i.texParameteri(T,i.TEXTURE_MIN_FILTER,mt[M.minFilter]),M.compareFunction&&(i.texParameteri(T,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(T,i.TEXTURE_COMPARE_FUNC,Mt[M.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===Xe||M.minFilter!==$s&&M.minFilter!==jn||M.type===Cn&&t.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||n.get(M).__currentAnisotropy){const O=t.get("EXT_texture_filter_anisotropic");i.texParameterf(T,O.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy}}}function Zt(T,M){let O=!1;T.__webglInit===void 0&&(T.__webglInit=!0,M.addEventListener("dispose",A));const X=M.source;let Q=f.get(X);Q===void 0&&(Q={},f.set(X,Q));const q=W(M);if(q!==T.__cacheKey){Q[q]===void 0&&(Q[q]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,O=!0),Q[q].usedTimes++;const bt=Q[T.__cacheKey];bt!==void 0&&(Q[T.__cacheKey].usedTimes--,bt.usedTimes===0&&b(M)),T.__cacheKey=q,T.__webglTexture=Q[q].texture}return O}function $(T,M,O){let X=i.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(X=i.TEXTURE_2D_ARRAY),M.isData3DTexture&&(X=i.TEXTURE_3D);const Q=Zt(T,M),q=M.source;e.bindTexture(X,T.__webglTexture,i.TEXTURE0+O);const bt=n.get(q);if(q.version!==bt.__version||Q===!0){e.activeTexture(i.TEXTURE0+O);const ht=$t.getPrimaries($t.workingColorSpace),vt=M.colorSpace===Zn?null:$t.getPrimaries(M.colorSpace),Gt=M.colorSpace===Zn||ht===vt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Gt);let nt=v(M.image,!1,s.maxTextureSize);nt=Pt(M,nt);const xt=r.convert(M.format,M.colorSpace),Lt=r.convert(M.type);let It=_(M.internalFormat,xt,Lt,M.colorSpace,M.isVideoTexture);Ft(X,M);let yt;const Wt=M.mipmaps,Ht=M.isVideoTexture!==!0,re=bt.__version===void 0||Q===!0,I=q.dataReady,ut=P(M,nt);if(M.isDepthTexture)It=x(M.format===rs,M.type),re&&(Ht?e.texStorage2D(i.TEXTURE_2D,1,It,nt.width,nt.height):e.texImage2D(i.TEXTURE_2D,0,It,nt.width,nt.height,0,xt,Lt,null));else if(M.isDataTexture)if(Wt.length>0){Ht&&re&&e.texStorage2D(i.TEXTURE_2D,ut,It,Wt[0].width,Wt[0].height);for(let V=0,J=Wt.length;V<J;V++)yt=Wt[V],Ht?I&&e.texSubImage2D(i.TEXTURE_2D,V,0,0,yt.width,yt.height,xt,Lt,yt.data):e.texImage2D(i.TEXTURE_2D,V,It,yt.width,yt.height,0,xt,Lt,yt.data);M.generateMipmaps=!1}else Ht?(re&&e.texStorage2D(i.TEXTURE_2D,ut,It,nt.width,nt.height),I&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,nt.width,nt.height,xt,Lt,nt.data)):e.texImage2D(i.TEXTURE_2D,0,It,nt.width,nt.height,0,xt,Lt,nt.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){Ht&&re&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ut,It,Wt[0].width,Wt[0].height,nt.depth);for(let V=0,J=Wt.length;V<J;V++)if(yt=Wt[V],M.format!==cn)if(xt!==null)if(Ht){if(I)if(M.layerUpdates.size>0){const pt=bc(yt.width,yt.height,M.format,M.type);for(const dt of M.layerUpdates){const Bt=yt.data.subarray(dt*pt/yt.data.BYTES_PER_ELEMENT,(dt+1)*pt/yt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,V,0,0,dt,yt.width,yt.height,1,xt,Bt)}M.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,V,0,0,0,yt.width,yt.height,nt.depth,xt,yt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,V,It,yt.width,yt.height,nt.depth,0,yt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ht?I&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,V,0,0,0,yt.width,yt.height,nt.depth,xt,Lt,yt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,V,It,yt.width,yt.height,nt.depth,0,xt,Lt,yt.data)}else{Ht&&re&&e.texStorage2D(i.TEXTURE_2D,ut,It,Wt[0].width,Wt[0].height);for(let V=0,J=Wt.length;V<J;V++)yt=Wt[V],M.format!==cn?xt!==null?Ht?I&&e.compressedTexSubImage2D(i.TEXTURE_2D,V,0,0,yt.width,yt.height,xt,yt.data):e.compressedTexImage2D(i.TEXTURE_2D,V,It,yt.width,yt.height,0,yt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ht?I&&e.texSubImage2D(i.TEXTURE_2D,V,0,0,yt.width,yt.height,xt,Lt,yt.data):e.texImage2D(i.TEXTURE_2D,V,It,yt.width,yt.height,0,xt,Lt,yt.data)}else if(M.isDataArrayTexture)if(Ht){if(re&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ut,It,nt.width,nt.height,nt.depth),I)if(M.layerUpdates.size>0){const V=bc(nt.width,nt.height,M.format,M.type);for(const J of M.layerUpdates){const pt=nt.data.subarray(J*V/nt.data.BYTES_PER_ELEMENT,(J+1)*V/nt.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,J,nt.width,nt.height,1,xt,Lt,pt)}M.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,nt.width,nt.height,nt.depth,xt,Lt,nt.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,It,nt.width,nt.height,nt.depth,0,xt,Lt,nt.data);else if(M.isData3DTexture)Ht?(re&&e.texStorage3D(i.TEXTURE_3D,ut,It,nt.width,nt.height,nt.depth),I&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,nt.width,nt.height,nt.depth,xt,Lt,nt.data)):e.texImage3D(i.TEXTURE_3D,0,It,nt.width,nt.height,nt.depth,0,xt,Lt,nt.data);else if(M.isFramebufferTexture){if(re)if(Ht)e.texStorage2D(i.TEXTURE_2D,ut,It,nt.width,nt.height);else{let V=nt.width,J=nt.height;for(let pt=0;pt<ut;pt++)e.texImage2D(i.TEXTURE_2D,pt,It,V,J,0,xt,Lt,null),V>>=1,J>>=1}}else if(Wt.length>0){if(Ht&&re){const V=gt(Wt[0]);e.texStorage2D(i.TEXTURE_2D,ut,It,V.width,V.height)}for(let V=0,J=Wt.length;V<J;V++)yt=Wt[V],Ht?I&&e.texSubImage2D(i.TEXTURE_2D,V,0,0,xt,Lt,yt):e.texImage2D(i.TEXTURE_2D,V,It,xt,Lt,yt);M.generateMipmaps=!1}else if(Ht){if(re){const V=gt(nt);e.texStorage2D(i.TEXTURE_2D,ut,It,V.width,V.height)}I&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,xt,Lt,nt)}else e.texImage2D(i.TEXTURE_2D,0,It,xt,Lt,nt);m(M)&&p(X),bt.__version=q.version,M.onUpdate&&M.onUpdate(M)}T.__version=M.version}function st(T,M,O){if(M.image.length!==6)return;const X=Zt(T,M),Q=M.source;e.bindTexture(i.TEXTURE_CUBE_MAP,T.__webglTexture,i.TEXTURE0+O);const q=n.get(Q);if(Q.version!==q.__version||X===!0){e.activeTexture(i.TEXTURE0+O);const bt=$t.getPrimaries($t.workingColorSpace),ht=M.colorSpace===Zn?null:$t.getPrimaries(M.colorSpace),vt=M.colorSpace===Zn||bt===ht?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,vt);const Gt=M.isCompressedTexture||M.image[0].isCompressedTexture,nt=M.image[0]&&M.image[0].isDataTexture,xt=[];for(let J=0;J<6;J++)!Gt&&!nt?xt[J]=v(M.image[J],!0,s.maxCubemapSize):xt[J]=nt?M.image[J].image:M.image[J],xt[J]=Pt(M,xt[J]);const Lt=xt[0],It=r.convert(M.format,M.colorSpace),yt=r.convert(M.type),Wt=_(M.internalFormat,It,yt,M.colorSpace),Ht=M.isVideoTexture!==!0,re=q.__version===void 0||X===!0,I=Q.dataReady;let ut=P(M,Lt);Ft(i.TEXTURE_CUBE_MAP,M);let V;if(Gt){Ht&&re&&e.texStorage2D(i.TEXTURE_CUBE_MAP,ut,Wt,Lt.width,Lt.height);for(let J=0;J<6;J++){V=xt[J].mipmaps;for(let pt=0;pt<V.length;pt++){const dt=V[pt];M.format!==cn?It!==null?Ht?I&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,pt,0,0,dt.width,dt.height,It,dt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,pt,Wt,dt.width,dt.height,0,dt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ht?I&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,pt,0,0,dt.width,dt.height,It,yt,dt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,pt,Wt,dt.width,dt.height,0,It,yt,dt.data)}}}else{if(V=M.mipmaps,Ht&&re){V.length>0&&ut++;const J=gt(xt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,ut,Wt,J.width,J.height)}for(let J=0;J<6;J++)if(nt){Ht?I&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,xt[J].width,xt[J].height,It,yt,xt[J].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Wt,xt[J].width,xt[J].height,0,It,yt,xt[J].data);for(let pt=0;pt<V.length;pt++){const Bt=V[pt].image[J].image;Ht?I&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,pt+1,0,0,Bt.width,Bt.height,It,yt,Bt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,pt+1,Wt,Bt.width,Bt.height,0,It,yt,Bt.data)}}else{Ht?I&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,It,yt,xt[J]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Wt,It,yt,xt[J]);for(let pt=0;pt<V.length;pt++){const dt=V[pt];Ht?I&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,pt+1,0,0,It,yt,dt.image[J]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,pt+1,Wt,It,yt,dt.image[J])}}}m(M)&&p(i.TEXTURE_CUBE_MAP),q.__version=Q.version,M.onUpdate&&M.onUpdate(M)}T.__version=M.version}function St(T,M,O,X,Q,q){const bt=r.convert(O.format,O.colorSpace),ht=r.convert(O.type),vt=_(O.internalFormat,bt,ht,O.colorSpace),Gt=n.get(M),nt=n.get(O);if(nt.__renderTarget=M,!Gt.__hasExternalTextures){const xt=Math.max(1,M.width>>q),Lt=Math.max(1,M.height>>q);Q===i.TEXTURE_3D||Q===i.TEXTURE_2D_ARRAY?e.texImage3D(Q,q,vt,xt,Lt,M.depth,0,bt,ht,null):e.texImage2D(Q,q,vt,xt,Lt,0,bt,ht,null)}e.bindFramebuffer(i.FRAMEBUFFER,T),_t(M)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,X,Q,nt.__webglTexture,0,et(M)):(Q===i.TEXTURE_2D||Q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,X,Q,nt.__webglTexture,q),e.bindFramebuffer(i.FRAMEBUFFER,null)}function ot(T,M,O){if(i.bindRenderbuffer(i.RENDERBUFFER,T),M.depthBuffer){const X=M.depthTexture,Q=X&&X.isDepthTexture?X.type:null,q=x(M.stencilBuffer,Q),bt=M.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ht=et(M);_t(M)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ht,q,M.width,M.height):O?i.renderbufferStorageMultisample(i.RENDERBUFFER,ht,q,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,q,M.width,M.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,bt,i.RENDERBUFFER,T)}else{const X=M.textures;for(let Q=0;Q<X.length;Q++){const q=X[Q],bt=r.convert(q.format,q.colorSpace),ht=r.convert(q.type),vt=_(q.internalFormat,bt,ht,q.colorSpace),Gt=et(M);O&&_t(M)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Gt,vt,M.width,M.height):_t(M)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Gt,vt,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,vt,M.width,M.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ct(T,M){if(M&&M.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,T),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const X=n.get(M.depthTexture);X.__renderTarget=M,(!X.__webglTexture||M.depthTexture.image.width!==M.width||M.depthTexture.image.height!==M.height)&&(M.depthTexture.image.width=M.width,M.depthTexture.image.height=M.height,M.depthTexture.needsUpdate=!0),Y(M.depthTexture,0);const Q=X.__webglTexture,q=et(M);if(M.depthTexture.format===Ji)_t(M)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Q,0,q):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Q,0);else if(M.depthTexture.format===rs)_t(M)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Q,0,q):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Q,0);else throw new Error("Unknown depthTexture format")}function Ut(T){const M=n.get(T),O=T.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==T.depthTexture){const X=T.depthTexture;if(M.__depthDisposeCallback&&M.__depthDisposeCallback(),X){const Q=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,X.removeEventListener("dispose",Q)};X.addEventListener("dispose",Q),M.__depthDisposeCallback=Q}M.__boundDepthTexture=X}if(T.depthTexture&&!M.__autoAllocateDepthBuffer){if(O)throw new Error("target.depthTexture not supported in Cube render targets");Ct(M.__webglFramebuffer,T)}else if(O){M.__webglDepthbuffer=[];for(let X=0;X<6;X++)if(e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[X]),M.__webglDepthbuffer[X]===void 0)M.__webglDepthbuffer[X]=i.createRenderbuffer(),ot(M.__webglDepthbuffer[X],T,!1);else{const Q=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,q=M.__webglDepthbuffer[X];i.bindRenderbuffer(i.RENDERBUFFER,q),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,q)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=i.createRenderbuffer(),ot(M.__webglDepthbuffer,T,!1);else{const X=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Q=M.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Q),i.framebufferRenderbuffer(i.FRAMEBUFFER,X,i.RENDERBUFFER,Q)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Dt(T,M,O){const X=n.get(T);M!==void 0&&St(X.__webglFramebuffer,T,T.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),O!==void 0&&Ut(T)}function Xt(T){const M=T.texture,O=n.get(T),X=n.get(M);T.addEventListener("dispose",w);const Q=T.textures,q=T.isWebGLCubeRenderTarget===!0,bt=Q.length>1;if(bt||(X.__webglTexture===void 0&&(X.__webglTexture=i.createTexture()),X.__version=M.version,o.memory.textures++),q){O.__webglFramebuffer=[];for(let ht=0;ht<6;ht++)if(M.mipmaps&&M.mipmaps.length>0){O.__webglFramebuffer[ht]=[];for(let vt=0;vt<M.mipmaps.length;vt++)O.__webglFramebuffer[ht][vt]=i.createFramebuffer()}else O.__webglFramebuffer[ht]=i.createFramebuffer()}else{if(M.mipmaps&&M.mipmaps.length>0){O.__webglFramebuffer=[];for(let ht=0;ht<M.mipmaps.length;ht++)O.__webglFramebuffer[ht]=i.createFramebuffer()}else O.__webglFramebuffer=i.createFramebuffer();if(bt)for(let ht=0,vt=Q.length;ht<vt;ht++){const Gt=n.get(Q[ht]);Gt.__webglTexture===void 0&&(Gt.__webglTexture=i.createTexture(),o.memory.textures++)}if(T.samples>0&&_t(T)===!1){O.__webglMultisampledFramebuffer=i.createFramebuffer(),O.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let ht=0;ht<Q.length;ht++){const vt=Q[ht];O.__webglColorRenderbuffer[ht]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,O.__webglColorRenderbuffer[ht]);const Gt=r.convert(vt.format,vt.colorSpace),nt=r.convert(vt.type),xt=_(vt.internalFormat,Gt,nt,vt.colorSpace,T.isXRRenderTarget===!0),Lt=et(T);i.renderbufferStorageMultisample(i.RENDERBUFFER,Lt,xt,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ht,i.RENDERBUFFER,O.__webglColorRenderbuffer[ht])}i.bindRenderbuffer(i.RENDERBUFFER,null),T.depthBuffer&&(O.__webglDepthRenderbuffer=i.createRenderbuffer(),ot(O.__webglDepthRenderbuffer,T,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(q){e.bindTexture(i.TEXTURE_CUBE_MAP,X.__webglTexture),Ft(i.TEXTURE_CUBE_MAP,M);for(let ht=0;ht<6;ht++)if(M.mipmaps&&M.mipmaps.length>0)for(let vt=0;vt<M.mipmaps.length;vt++)St(O.__webglFramebuffer[ht][vt],T,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ht,vt);else St(O.__webglFramebuffer[ht],T,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ht,0);m(M)&&p(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(bt){for(let ht=0,vt=Q.length;ht<vt;ht++){const Gt=Q[ht],nt=n.get(Gt);e.bindTexture(i.TEXTURE_2D,nt.__webglTexture),Ft(i.TEXTURE_2D,Gt),St(O.__webglFramebuffer,T,Gt,i.COLOR_ATTACHMENT0+ht,i.TEXTURE_2D,0),m(Gt)&&p(i.TEXTURE_2D)}e.unbindTexture()}else{let ht=i.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(ht=T.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ht,X.__webglTexture),Ft(ht,M),M.mipmaps&&M.mipmaps.length>0)for(let vt=0;vt<M.mipmaps.length;vt++)St(O.__webglFramebuffer[vt],T,M,i.COLOR_ATTACHMENT0,ht,vt);else St(O.__webglFramebuffer,T,M,i.COLOR_ATTACHMENT0,ht,0);m(M)&&p(ht),e.unbindTexture()}T.depthBuffer&&Ut(T)}function j(T){const M=T.textures;for(let O=0,X=M.length;O<X;O++){const Q=M[O];if(m(Q)){const q=y(T),bt=n.get(Q).__webglTexture;e.bindTexture(q,bt),p(q),e.unbindTexture()}}}const it=[],C=[];function At(T){if(T.samples>0){if(_t(T)===!1){const M=T.textures,O=T.width,X=T.height;let Q=i.COLOR_BUFFER_BIT;const q=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,bt=n.get(T),ht=M.length>1;if(ht)for(let vt=0;vt<M.length;vt++)e.bindFramebuffer(i.FRAMEBUFFER,bt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+vt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,bt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+vt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,bt.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,bt.__webglFramebuffer);for(let vt=0;vt<M.length;vt++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(Q|=i.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(Q|=i.STENCIL_BUFFER_BIT)),ht){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,bt.__webglColorRenderbuffer[vt]);const Gt=n.get(M[vt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Gt,0)}i.blitFramebuffer(0,0,O,X,0,0,O,X,Q,i.NEAREST),l===!0&&(it.length=0,C.length=0,it.push(i.COLOR_ATTACHMENT0+vt),T.depthBuffer&&T.resolveDepthBuffer===!1&&(it.push(q),C.push(q),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,C)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,it))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ht)for(let vt=0;vt<M.length;vt++){e.bindFramebuffer(i.FRAMEBUFFER,bt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+vt,i.RENDERBUFFER,bt.__webglColorRenderbuffer[vt]);const Gt=n.get(M[vt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,bt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+vt,i.TEXTURE_2D,Gt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,bt.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.resolveDepthBuffer===!1&&l){const M=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[M])}}}function et(T){return Math.min(s.maxSamples,T.samples)}function _t(T){const M=n.get(T);return T.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function at(T){const M=o.render.frame;h.get(T)!==M&&(h.set(T,M),T.update())}function Pt(T,M){const O=T.colorSpace,X=T.format,Q=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||O!==as&&O!==Zn&&($t.getTransfer(O)===se?(X!==cn||Q!==Un)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",O)),M}function gt(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(c.width=T.naturalWidth||T.width,c.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(c.width=T.displayWidth,c.height=T.displayHeight):(c.width=T.width,c.height=T.height),c}this.allocateTextureUnit=F,this.resetTextureUnits=k,this.setTexture2D=Y,this.setTexture2DArray=G,this.setTexture3D=K,this.setTextureCube=H,this.rebindTextures=Dt,this.setupRenderTarget=Xt,this.updateRenderTargetMipmap=j,this.updateMultisampleRenderTarget=At,this.setupDepthRenderbuffer=Ut,this.setupFrameBufferTexture=St,this.useMultisampledRTT=_t}function Xg(i,t){function e(n,s=Zn){let r;const o=$t.getTransfer(s);if(n===Un)return i.UNSIGNED_BYTE;if(n===qa)return i.UNSIGNED_SHORT_4_4_4_4;if(n===$a)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Mh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===xh)return i.BYTE;if(n===yh)return i.SHORT;if(n===Us)return i.UNSIGNED_SHORT;if(n===Xa)return i.INT;if(n===Mi)return i.UNSIGNED_INT;if(n===Cn)return i.FLOAT;if(n===Hs)return i.HALF_FLOAT;if(n===Sh)return i.ALPHA;if(n===bh)return i.RGB;if(n===cn)return i.RGBA;if(n===Eh)return i.LUMINANCE;if(n===wh)return i.LUMINANCE_ALPHA;if(n===Ji)return i.DEPTH_COMPONENT;if(n===rs)return i.DEPTH_STENCIL;if(n===Th)return i.RED;if(n===Ya)return i.RED_INTEGER;if(n===Ah)return i.RG;if(n===Za)return i.RG_INTEGER;if(n===Ja)return i.RGBA_INTEGER;if(n===br||n===Er||n===wr||n===Tr)if(o===se)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===br)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Er)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===wr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Tr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===br)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Er)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===wr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Tr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ia||n===sa||n===ra||n===oa)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ia)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===sa)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ra)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===oa)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===aa||n===la||n===ca)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===aa||n===la)return o===se?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===ca)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===ha||n===ua||n===da||n===fa||n===pa||n===ma||n===ga||n===va||n===_a||n===xa||n===ya||n===Ma||n===Sa||n===ba)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ha)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ua)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===da)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===fa)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===pa)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ma)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ga)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===va)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===_a)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===xa)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ya)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ma)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Sa)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ba)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ar||n===Ea||n===wa)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Ar)return o===se?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ea)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===wa)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Rh||n===Ta||n===Aa||n===Ra)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Ar)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ta)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Aa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ra)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ss?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}class qg extends je{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class De extends ge{constructor(){super(),this.isGroup=!0,this.type="Group"}}const $g={type:"move"};class Co{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new De,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new De,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new De,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null;const a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(const v of t.hand.values()){const m=e.getJointPose(v,n),p=this._getHandJoint(c,v);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,g=.005;c.inputState.pinching&&f>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent($g)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new De;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const Yg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Zg=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class Jg{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const s=new Ae,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Nn({vertexShader:Yg,fragmentShader:Zg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new he(new Bn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class jg extends ls{constructor(t,e){super();const n=this;let s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,g=null;const v=new Jg,m=e.getContextAttributes();let p=null,y=null;const _=[],x=[],P=new tt;let A=null;const w=new je;w.viewport=new fe;const R=new je;R.viewport=new fe;const b=[w,R],S=new qg;let D=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let st=_[$];return st===void 0&&(st=new Co,_[$]=st),st.getTargetRaySpace()},this.getControllerGrip=function($){let st=_[$];return st===void 0&&(st=new Co,_[$]=st),st.getGripSpace()},this.getHand=function($){let st=_[$];return st===void 0&&(st=new Co,_[$]=st),st.getHandSpace()};function F($){const st=x.indexOf($.inputSource);if(st===-1)return;const St=_[st];St!==void 0&&(St.update($.inputSource,$.frame,c||o),St.dispatchEvent({type:$.type,data:$.inputSource}))}function W(){s.removeEventListener("select",F),s.removeEventListener("selectstart",F),s.removeEventListener("selectend",F),s.removeEventListener("squeeze",F),s.removeEventListener("squeezestart",F),s.removeEventListener("squeezeend",F),s.removeEventListener("end",W),s.removeEventListener("inputsourceschange",Y);for(let $=0;$<_.length;$++){const st=x[$];st!==null&&(x[$]=null,_[$].disconnect(st))}D=null,k=null,v.reset(),t.setRenderTarget(p),d=null,f=null,u=null,s=null,y=null,Zt.stop(),n.isPresenting=!1,t.setPixelRatio(A),t.setSize(P.width,P.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){a=$,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function($){if(s=$,s!==null){if(p=t.getRenderTarget(),s.addEventListener("select",F),s.addEventListener("selectstart",F),s.addEventListener("selectend",F),s.addEventListener("squeeze",F),s.addEventListener("squeezestart",F),s.addEventListener("squeezeend",F),s.addEventListener("end",W),s.addEventListener("inputsourceschange",Y),m.xrCompatible!==!0&&await e.makeXRCompatible(),A=t.getPixelRatio(),t.getSize(P),s.renderState.layers===void 0){const st={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,st),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new ei(d.framebufferWidth,d.framebufferHeight,{format:cn,type:Un,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil})}else{let st=null,St=null,ot=null;m.depth&&(ot=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,st=m.stencil?rs:Ji,St=m.stencil?ss:Mi);const Ct={colorFormat:e.RGBA8,depthFormat:ot,scaleFactor:r};u=new XRWebGLBinding(s,e),f=u.createProjectionLayer(Ct),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),y=new ei(f.textureWidth,f.textureHeight,{format:cn,type:Un,depthTexture:new Hh(f.textureWidth,f.textureHeight,St,void 0,void 0,void 0,void 0,void 0,void 0,st),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),Zt.setContext(s),Zt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function Y($){for(let st=0;st<$.removed.length;st++){const St=$.removed[st],ot=x.indexOf(St);ot>=0&&(x[ot]=null,_[ot].disconnect(St))}for(let st=0;st<$.added.length;st++){const St=$.added[st];let ot=x.indexOf(St);if(ot===-1){for(let Ut=0;Ut<_.length;Ut++)if(Ut>=x.length){x.push(St),ot=Ut;break}else if(x[Ut]===null){x[Ut]=St,ot=Ut;break}if(ot===-1)break}const Ct=_[ot];Ct&&Ct.connect(St)}}const G=new L,K=new L;function H($,st,St){G.setFromMatrixPosition(st.matrixWorld),K.setFromMatrixPosition(St.matrixWorld);const ot=G.distanceTo(K),Ct=st.projectionMatrix.elements,Ut=St.projectionMatrix.elements,Dt=Ct[14]/(Ct[10]-1),Xt=Ct[14]/(Ct[10]+1),j=(Ct[9]+1)/Ct[5],it=(Ct[9]-1)/Ct[5],C=(Ct[8]-1)/Ct[0],At=(Ut[8]+1)/Ut[0],et=Dt*C,_t=Dt*At,at=ot/(-C+At),Pt=at*-C;if(st.matrixWorld.decompose($.position,$.quaternion,$.scale),$.translateX(Pt),$.translateZ(at),$.matrixWorld.compose($.position,$.quaternion,$.scale),$.matrixWorldInverse.copy($.matrixWorld).invert(),Ct[10]===-1)$.projectionMatrix.copy(st.projectionMatrix),$.projectionMatrixInverse.copy(st.projectionMatrixInverse);else{const gt=Dt+at,T=Xt+at,M=et-Pt,O=_t+(ot-Pt),X=j*Xt/T*gt,Q=it*Xt/T*gt;$.projectionMatrix.makePerspective(M,O,X,Q,gt,T),$.projectionMatrixInverse.copy($.projectionMatrix).invert()}}function lt($,st){st===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(st.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(s===null)return;let st=$.near,St=$.far;v.texture!==null&&(v.depthNear>0&&(st=v.depthNear),v.depthFar>0&&(St=v.depthFar)),S.near=R.near=w.near=st,S.far=R.far=w.far=St,(D!==S.near||k!==S.far)&&(s.updateRenderState({depthNear:S.near,depthFar:S.far}),D=S.near,k=S.far),w.layers.mask=$.layers.mask|2,R.layers.mask=$.layers.mask|4,S.layers.mask=w.layers.mask|R.layers.mask;const ot=$.parent,Ct=S.cameras;lt(S,ot);for(let Ut=0;Ut<Ct.length;Ut++)lt(Ct[Ut],ot);Ct.length===2?H(S,w,R):S.projectionMatrix.copy(w.projectionMatrix),mt($,S,ot)};function mt($,st,St){St===null?$.matrix.copy(st.matrixWorld):($.matrix.copy(St.matrixWorld),$.matrix.invert(),$.matrix.multiply(st.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(st.projectionMatrix),$.projectionMatrixInverse.copy(st.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=Ns*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return S},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function($){l=$,f!==null&&(f.fixedFoveation=$),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=$)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(S)};let Mt=null;function Ft($,st){if(h=st.getViewerPose(c||o),g=st,h!==null){const St=h.views;d!==null&&(t.setRenderTargetFramebuffer(y,d.framebuffer),t.setRenderTarget(y));let ot=!1;St.length!==S.cameras.length&&(S.cameras.length=0,ot=!0);for(let Ut=0;Ut<St.length;Ut++){const Dt=St[Ut];let Xt=null;if(d!==null)Xt=d.getViewport(Dt);else{const it=u.getViewSubImage(f,Dt);Xt=it.viewport,Ut===0&&(t.setRenderTargetTextures(y,it.colorTexture,f.ignoreDepthValues?void 0:it.depthStencilTexture),t.setRenderTarget(y))}let j=b[Ut];j===void 0&&(j=new je,j.layers.enable(Ut),j.viewport=new fe,b[Ut]=j),j.matrix.fromArray(Dt.transform.matrix),j.matrix.decompose(j.position,j.quaternion,j.scale),j.projectionMatrix.fromArray(Dt.projectionMatrix),j.projectionMatrixInverse.copy(j.projectionMatrix).invert(),j.viewport.set(Xt.x,Xt.y,Xt.width,Xt.height),Ut===0&&(S.matrix.copy(j.matrix),S.matrix.decompose(S.position,S.quaternion,S.scale)),ot===!0&&S.cameras.push(j)}const Ct=s.enabledFeatures;if(Ct&&Ct.includes("depth-sensing")){const Ut=u.getDepthInformation(St[0]);Ut&&Ut.isValid&&Ut.texture&&v.init(t,Ut,s.renderState)}}for(let St=0;St<_.length;St++){const ot=x[St],Ct=_[St];ot!==null&&Ct!==void 0&&Ct.update(ot,st,c||o)}Mt&&Mt($,st),st.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:st}),g=null}const Zt=new kh;Zt.setAnimationLoop(Ft),this.setAnimationLoop=function($){Mt=$},this.dispose=function(){}}}const ui=new gn,Kg=new ne;function Qg(i,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,Fh(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,y,_,x){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),f(m,p),p.isMeshPhysicalMaterial&&d(m,p,x)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),v(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?l(m,p,y,_):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Oe&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Oe&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const y=t.get(p),_=y.envMap,x=y.envMapRotation;_&&(m.envMap.value=_,ui.copy(x),ui.x*=-1,ui.y*=-1,ui.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(ui.y*=-1,ui.z*=-1),m.envMapRotation.value.setFromMatrix4(Kg.makeRotationFromEuler(ui)),m.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,y,_){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*y,m.scale.value=_*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function f(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function d(m,p,y){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Oe&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function v(m,p){const y=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function tv(i,t,e,n){let s={},r={},o=[];const a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,_){const x=_.program;n.uniformBlockBinding(y,x)}function c(y,_){let x=s[y.id];x===void 0&&(g(y),x=h(y),s[y.id]=x,y.addEventListener("dispose",m));const P=_.program;n.updateUBOMapping(y,P);const A=t.render.frame;r[y.id]!==A&&(f(y),r[y.id]=A)}function h(y){const _=u();y.__bindingPointIndex=_;const x=i.createBuffer(),P=y.__size,A=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,x),i.bufferData(i.UNIFORM_BUFFER,P,A),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,_,x),x}function u(){for(let y=0;y<a;y++)if(o.indexOf(y)===-1)return o.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(y){const _=s[y.id],x=y.uniforms,P=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,_);for(let A=0,w=x.length;A<w;A++){const R=Array.isArray(x[A])?x[A]:[x[A]];for(let b=0,S=R.length;b<S;b++){const D=R[b];if(d(D,A,b,P)===!0){const k=D.__offset,F=Array.isArray(D.value)?D.value:[D.value];let W=0;for(let Y=0;Y<F.length;Y++){const G=F[Y],K=v(G);typeof G=="number"||typeof G=="boolean"?(D.__data[0]=G,i.bufferSubData(i.UNIFORM_BUFFER,k+W,D.__data)):G.isMatrix3?(D.__data[0]=G.elements[0],D.__data[1]=G.elements[1],D.__data[2]=G.elements[2],D.__data[3]=0,D.__data[4]=G.elements[3],D.__data[5]=G.elements[4],D.__data[6]=G.elements[5],D.__data[7]=0,D.__data[8]=G.elements[6],D.__data[9]=G.elements[7],D.__data[10]=G.elements[8],D.__data[11]=0):(G.toArray(D.__data,W),W+=K.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,k,D.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(y,_,x,P){const A=y.value,w=_+"_"+x;if(P[w]===void 0)return typeof A=="number"||typeof A=="boolean"?P[w]=A:P[w]=A.clone(),!0;{const R=P[w];if(typeof A=="number"||typeof A=="boolean"){if(R!==A)return P[w]=A,!0}else if(R.equals(A)===!1)return R.copy(A),!0}return!1}function g(y){const _=y.uniforms;let x=0;const P=16;for(let w=0,R=_.length;w<R;w++){const b=Array.isArray(_[w])?_[w]:[_[w]];for(let S=0,D=b.length;S<D;S++){const k=b[S],F=Array.isArray(k.value)?k.value:[k.value];for(let W=0,Y=F.length;W<Y;W++){const G=F[W],K=v(G),H=x%P,lt=H%K.boundary,mt=H+lt;x+=lt,mt!==0&&P-mt<K.storage&&(x+=P-mt),k.__data=new Float32Array(K.storage/Float32Array.BYTES_PER_ELEMENT),k.__offset=x,x+=K.storage}}}const A=x%P;return A>0&&(x+=P-A),y.__size=x,y.__cache={},this}function v(y){const _={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(_.boundary=4,_.storage=4):y.isVector2?(_.boundary=8,_.storage=8):y.isVector3||y.isColor?(_.boundary=16,_.storage=12):y.isVector4?(_.boundary=16,_.storage=16):y.isMatrix3?(_.boundary=48,_.storage=48):y.isMatrix4?(_.boundary=64,_.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),_}function m(y){const _=y.target;_.removeEventListener("dispose",m);const x=o.indexOf(_.__bindingPointIndex);o.splice(x,1),i.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function p(){for(const y in s)i.deleteBuffer(s[y]);o=[],s={},r={}}return{bind:l,update:c,dispose:p}}class qh{constructor(t={}){const{canvas:e=Vd(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=o;const g=new Uint32Array(4),v=new Int32Array(4);let m=null,p=null;const y=[],_=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ge,this.toneMapping=Kn,this.toneMappingExposure=1;const x=this;let P=!1,A=0,w=0,R=null,b=-1,S=null;const D=new fe,k=new fe;let F=null;const W=new Ot(0);let Y=0,G=e.width,K=e.height,H=1,lt=null,mt=null;const Mt=new fe(0,0,G,K),Ft=new fe(0,0,G,K);let Zt=!1;const $=new tl;let st=!1,St=!1;const ot=new ne,Ct=new ne,Ut=new L,Dt=new fe,Xt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let j=!1;function it(){return R===null?H:1}let C=n;function At(E,U){return e.getContext(E,U)}try{const E={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Wa}`),e.addEventListener("webglcontextlost",J,!1),e.addEventListener("webglcontextrestored",pt,!1),e.addEventListener("webglcontextcreationerror",dt,!1),C===null){const U="webgl2";if(C=At(U,E),C===null)throw At(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw console.error("THREE.WebGLRenderer: "+E.message),E}let et,_t,at,Pt,gt,T,M,O,X,Q,q,bt,ht,vt,Gt,nt,xt,Lt,It,yt,Wt,Ht,re,I;function ut(){et=new om(C),et.init(),Ht=new Xg(C,et),_t=new tm(C,et,t,Ht),at=new Vg(C,et),_t.reverseDepthBuffer&&f&&at.buffers.depth.setReversed(!0),Pt=new cm(C),gt=new Ag,T=new Wg(C,et,at,gt,_t,Ht,Pt),M=new nm(x),O=new rm(x),X=new gf(C),re=new K0(C,X),Q=new am(C,X,Pt,re),q=new um(C,Q,X,Pt),It=new hm(C,_t,T),nt=new em(gt),bt=new Tg(x,M,O,et,_t,re,nt),ht=new Qg(x,gt),vt=new Cg,Gt=new Ng(et),Lt=new j0(x,M,O,at,q,d,l),xt=new kg(x,q,_t),I=new tv(C,Pt,_t,at),yt=new Q0(C,et,Pt),Wt=new lm(C,et,Pt),Pt.programs=bt.programs,x.capabilities=_t,x.extensions=et,x.properties=gt,x.renderLists=vt,x.shadowMap=xt,x.state=at,x.info=Pt}ut();const V=new jg(x,C);this.xr=V,this.getContext=function(){return C},this.getContextAttributes=function(){return C.getContextAttributes()},this.forceContextLoss=function(){const E=et.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){const E=et.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(E){E!==void 0&&(H=E,this.setSize(G,K,!1))},this.getSize=function(E){return E.set(G,K)},this.setSize=function(E,U,B=!0){if(V.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}G=E,K=U,e.width=Math.floor(E*H),e.height=Math.floor(U*H),B===!0&&(e.style.width=E+"px",e.style.height=U+"px"),this.setViewport(0,0,E,U)},this.getDrawingBufferSize=function(E){return E.set(G*H,K*H).floor()},this.setDrawingBufferSize=function(E,U,B){G=E,K=U,H=B,e.width=Math.floor(E*B),e.height=Math.floor(U*B),this.setViewport(0,0,E,U)},this.getCurrentViewport=function(E){return E.copy(D)},this.getViewport=function(E){return E.copy(Mt)},this.setViewport=function(E,U,B,z){E.isVector4?Mt.set(E.x,E.y,E.z,E.w):Mt.set(E,U,B,z),at.viewport(D.copy(Mt).multiplyScalar(H).round())},this.getScissor=function(E){return E.copy(Ft)},this.setScissor=function(E,U,B,z){E.isVector4?Ft.set(E.x,E.y,E.z,E.w):Ft.set(E,U,B,z),at.scissor(k.copy(Ft).multiplyScalar(H).round())},this.getScissorTest=function(){return Zt},this.setScissorTest=function(E){at.setScissorTest(Zt=E)},this.setOpaqueSort=function(E){lt=E},this.setTransparentSort=function(E){mt=E},this.getClearColor=function(E){return E.copy(Lt.getClearColor())},this.setClearColor=function(){Lt.setClearColor.apply(Lt,arguments)},this.getClearAlpha=function(){return Lt.getClearAlpha()},this.setClearAlpha=function(){Lt.setClearAlpha.apply(Lt,arguments)},this.clear=function(E=!0,U=!0,B=!0){let z=0;if(E){let N=!1;if(R!==null){const rt=R.texture.format;N=rt===Ja||rt===Za||rt===Ya}if(N){const rt=R.texture.type,ft=rt===Un||rt===Mi||rt===Us||rt===ss||rt===qa||rt===$a,Et=Lt.getClearColor(),wt=Lt.getClearAlpha(),Nt=Et.r,zt=Et.g,Tt=Et.b;ft?(g[0]=Nt,g[1]=zt,g[2]=Tt,g[3]=wt,C.clearBufferuiv(C.COLOR,0,g)):(v[0]=Nt,v[1]=zt,v[2]=Tt,v[3]=wt,C.clearBufferiv(C.COLOR,0,v))}else z|=C.COLOR_BUFFER_BIT}U&&(z|=C.DEPTH_BUFFER_BIT),B&&(z|=C.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),C.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",J,!1),e.removeEventListener("webglcontextrestored",pt,!1),e.removeEventListener("webglcontextcreationerror",dt,!1),vt.dispose(),Gt.dispose(),gt.dispose(),M.dispose(),O.dispose(),q.dispose(),re.dispose(),I.dispose(),bt.dispose(),V.dispose(),V.removeEventListener("sessionstart",_l),V.removeEventListener("sessionend",xl),ri.stop()};function J(E){E.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),P=!0}function pt(){console.log("THREE.WebGLRenderer: Context Restored."),P=!1;const E=Pt.autoReset,U=xt.enabled,B=xt.autoUpdate,z=xt.needsUpdate,N=xt.type;ut(),Pt.autoReset=E,xt.enabled=U,xt.autoUpdate=B,xt.needsUpdate=z,xt.type=N}function dt(E){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function Bt(E){const U=E.target;U.removeEventListener("dispose",Bt),de(U)}function de(E){be(E),gt.remove(E)}function be(E){const U=gt.get(E).programs;U!==void 0&&(U.forEach(function(B){bt.releaseProgram(B)}),E.isShaderMaterial&&bt.releaseShaderCache(E))}this.renderBufferDirect=function(E,U,B,z,N,rt){U===null&&(U=Xt);const ft=N.isMesh&&N.matrixWorld.determinant()<0,Et=Fu(E,U,B,z,N);at.setMaterial(z,ft);let wt=B.index,Nt=1;if(z.wireframe===!0){if(wt=Q.getWireframeAttribute(B),wt===void 0)return;Nt=2}const zt=B.drawRange,Tt=B.attributes.position;let Yt=zt.start*Nt,oe=(zt.start+zt.count)*Nt;rt!==null&&(Yt=Math.max(Yt,rt.start*Nt),oe=Math.min(oe,(rt.start+rt.count)*Nt)),wt!==null?(Yt=Math.max(Yt,0),oe=Math.min(oe,wt.count)):Tt!=null&&(Yt=Math.max(Yt,0),oe=Math.min(oe,Tt.count));const le=oe-Yt;if(le<0||le===1/0)return;re.setup(N,z,Et,B,wt);let Ie,Jt=yt;if(wt!==null&&(Ie=X.get(wt),Jt=Wt,Jt.setIndex(Ie)),N.isMesh)z.wireframe===!0?(at.setLineWidth(z.wireframeLinewidth*it()),Jt.setMode(C.LINES)):Jt.setMode(C.TRIANGLES);else if(N.isLine){let Rt=z.linewidth;Rt===void 0&&(Rt=1),at.setLineWidth(Rt*it()),N.isLineSegments?Jt.setMode(C.LINES):N.isLineLoop?Jt.setMode(C.LINE_LOOP):Jt.setMode(C.LINE_STRIP)}else N.isPoints?Jt.setMode(C.POINTS):N.isSprite&&Jt.setMode(C.TRIANGLES);if(N.isBatchedMesh)if(N._multiDrawInstances!==null)Jt.renderMultiDrawInstances(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount,N._multiDrawInstances);else if(et.get("WEBGL_multi_draw"))Jt.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else{const Rt=N._multiDrawStarts,yn=N._multiDrawCounts,jt=N._multiDrawCount,nn=wt?X.get(wt).bytesPerElement:1,Ai=gt.get(z).currentProgram.getUniforms();for(let ze=0;ze<jt;ze++)Ai.setValue(C,"_gl_DrawID",ze),Jt.render(Rt[ze]/nn,yn[ze])}else if(N.isInstancedMesh)Jt.renderInstances(Yt,le,N.count);else if(B.isInstancedBufferGeometry){const Rt=B._maxInstanceCount!==void 0?B._maxInstanceCount:1/0,yn=Math.min(B.instanceCount,Rt);Jt.renderInstances(Yt,le,yn)}else Jt.render(Yt,le)};function Qt(E,U,B){E.transparent===!0&&E.side===fn&&E.forceSinglePass===!1?(E.side=Oe,E.needsUpdate=!0,qs(E,U,B),E.side=ti,E.needsUpdate=!0,qs(E,U,B),E.side=fn):qs(E,U,B)}this.compile=function(E,U,B=null){B===null&&(B=E),p=Gt.get(B),p.init(U),_.push(p),B.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),E!==B&&E.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),p.setupLights();const z=new Set;return E.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;const rt=N.material;if(rt)if(Array.isArray(rt))for(let ft=0;ft<rt.length;ft++){const Et=rt[ft];Qt(Et,B,N),z.add(Et)}else Qt(rt,B,N),z.add(rt)}),_.pop(),p=null,z},this.compileAsync=function(E,U,B=null){const z=this.compile(E,U,B);return new Promise(N=>{function rt(){if(z.forEach(function(ft){gt.get(ft).currentProgram.isReady()&&z.delete(ft)}),z.size===0){N(E);return}setTimeout(rt,10)}et.get("KHR_parallel_shader_compile")!==null?rt():setTimeout(rt,10)})};let en=null;function xn(E){en&&en(E)}function _l(){ri.stop()}function xl(){ri.start()}const ri=new kh;ri.setAnimationLoop(xn),typeof self<"u"&&ri.setContext(self),this.setAnimationLoop=function(E){en=E,V.setAnimationLoop(E),E===null?ri.stop():ri.start()},V.addEventListener("sessionstart",_l),V.addEventListener("sessionend",xl),this.render=function(E,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),V.enabled===!0&&V.isPresenting===!0&&(V.cameraAutoUpdate===!0&&V.updateCamera(U),U=V.getCamera()),E.isScene===!0&&E.onBeforeRender(x,E,U,R),p=Gt.get(E,_.length),p.init(U),_.push(p),Ct.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),$.setFromProjectionMatrix(Ct),St=this.localClippingEnabled,st=nt.init(this.clippingPlanes,St),m=vt.get(E,y.length),m.init(),y.push(m),V.enabled===!0&&V.isPresenting===!0){const rt=x.xr.getDepthSensingMesh();rt!==null&&to(rt,U,-1/0,x.sortObjects)}to(E,U,0,x.sortObjects),m.finish(),x.sortObjects===!0&&m.sort(lt,mt),j=V.enabled===!1||V.isPresenting===!1||V.hasDepthSensing()===!1,j&&Lt.addToRenderList(m,E),this.info.render.frame++,st===!0&&nt.beginShadows();const B=p.state.shadowsArray;xt.render(B,E,U),st===!0&&nt.endShadows(),this.info.autoReset===!0&&this.info.reset();const z=m.opaque,N=m.transmissive;if(p.setupLights(),U.isArrayCamera){const rt=U.cameras;if(N.length>0)for(let ft=0,Et=rt.length;ft<Et;ft++){const wt=rt[ft];Ml(z,N,E,wt)}j&&Lt.render(E);for(let ft=0,Et=rt.length;ft<Et;ft++){const wt=rt[ft];yl(m,E,wt,wt.viewport)}}else N.length>0&&Ml(z,N,E,U),j&&Lt.render(E),yl(m,E,U);R!==null&&(T.updateMultisampleRenderTarget(R),T.updateRenderTargetMipmap(R)),E.isScene===!0&&E.onAfterRender(x,E,U),re.resetDefaultState(),b=-1,S=null,_.pop(),_.length>0?(p=_[_.length-1],st===!0&&nt.setGlobalState(x.clippingPlanes,p.state.camera)):p=null,y.pop(),y.length>0?m=y[y.length-1]:m=null};function to(E,U,B,z){if(E.visible===!1)return;if(E.layers.test(U.layers)){if(E.isGroup)B=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(U);else if(E.isLight)p.pushLight(E),E.castShadow&&p.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||$.intersectsSprite(E)){z&&Dt.setFromMatrixPosition(E.matrixWorld).applyMatrix4(Ct);const ft=q.update(E),Et=E.material;Et.visible&&m.push(E,ft,Et,B,Dt.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||$.intersectsObject(E))){const ft=q.update(E),Et=E.material;if(z&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Dt.copy(E.boundingSphere.center)):(ft.boundingSphere===null&&ft.computeBoundingSphere(),Dt.copy(ft.boundingSphere.center)),Dt.applyMatrix4(E.matrixWorld).applyMatrix4(Ct)),Array.isArray(Et)){const wt=ft.groups;for(let Nt=0,zt=wt.length;Nt<zt;Nt++){const Tt=wt[Nt],Yt=Et[Tt.materialIndex];Yt&&Yt.visible&&m.push(E,ft,Yt,B,Dt.z,Tt)}}else Et.visible&&m.push(E,ft,Et,B,Dt.z,null)}}const rt=E.children;for(let ft=0,Et=rt.length;ft<Et;ft++)to(rt[ft],U,B,z)}function yl(E,U,B,z){const N=E.opaque,rt=E.transmissive,ft=E.transparent;p.setupLightsView(B),st===!0&&nt.setGlobalState(x.clippingPlanes,B),z&&at.viewport(D.copy(z)),N.length>0&&Xs(N,U,B),rt.length>0&&Xs(rt,U,B),ft.length>0&&Xs(ft,U,B),at.buffers.depth.setTest(!0),at.buffers.depth.setMask(!0),at.buffers.color.setMask(!0),at.setPolygonOffset(!1)}function Ml(E,U,B,z){if((B.isScene===!0?B.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[z.id]===void 0&&(p.state.transmissionRenderTarget[z.id]=new ei(1,1,{generateMipmaps:!0,type:et.has("EXT_color_buffer_half_float")||et.has("EXT_color_buffer_float")?Hs:Un,minFilter:jn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:$t.workingColorSpace}));const rt=p.state.transmissionRenderTarget[z.id],ft=z.viewport||D;rt.setSize(ft.z,ft.w);const Et=x.getRenderTarget();x.setRenderTarget(rt),x.getClearColor(W),Y=x.getClearAlpha(),Y<1&&x.setClearColor(16777215,.5),x.clear(),j&&Lt.render(B);const wt=x.toneMapping;x.toneMapping=Kn;const Nt=z.viewport;if(z.viewport!==void 0&&(z.viewport=void 0),p.setupLightsView(z),st===!0&&nt.setGlobalState(x.clippingPlanes,z),Xs(E,B,z),T.updateMultisampleRenderTarget(rt),T.updateRenderTargetMipmap(rt),et.has("WEBGL_multisampled_render_to_texture")===!1){let zt=!1;for(let Tt=0,Yt=U.length;Tt<Yt;Tt++){const oe=U[Tt],le=oe.object,Ie=oe.geometry,Jt=oe.material,Rt=oe.group;if(Jt.side===fn&&le.layers.test(z.layers)){const yn=Jt.side;Jt.side=Oe,Jt.needsUpdate=!0,Sl(le,B,z,Ie,Jt,Rt),Jt.side=yn,Jt.needsUpdate=!0,zt=!0}}zt===!0&&(T.updateMultisampleRenderTarget(rt),T.updateRenderTargetMipmap(rt))}x.setRenderTarget(Et),x.setClearColor(W,Y),Nt!==void 0&&(z.viewport=Nt),x.toneMapping=wt}function Xs(E,U,B){const z=U.isScene===!0?U.overrideMaterial:null;for(let N=0,rt=E.length;N<rt;N++){const ft=E[N],Et=ft.object,wt=ft.geometry,Nt=z===null?ft.material:z,zt=ft.group;Et.layers.test(B.layers)&&Sl(Et,U,B,wt,Nt,zt)}}function Sl(E,U,B,z,N,rt){E.onBeforeRender(x,U,B,z,N,rt),E.modelViewMatrix.multiplyMatrices(B.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),N.onBeforeRender(x,U,B,z,E,rt),N.transparent===!0&&N.side===fn&&N.forceSinglePass===!1?(N.side=Oe,N.needsUpdate=!0,x.renderBufferDirect(B,U,z,N,E,rt),N.side=ti,N.needsUpdate=!0,x.renderBufferDirect(B,U,z,N,E,rt),N.side=fn):x.renderBufferDirect(B,U,z,N,E,rt),E.onAfterRender(x,U,B,z,N,rt)}function qs(E,U,B){U.isScene!==!0&&(U=Xt);const z=gt.get(E),N=p.state.lights,rt=p.state.shadowsArray,ft=N.state.version,Et=bt.getParameters(E,N.state,rt,U,B),wt=bt.getProgramCacheKey(Et);let Nt=z.programs;z.environment=E.isMeshStandardMaterial?U.environment:null,z.fog=U.fog,z.envMap=(E.isMeshStandardMaterial?O:M).get(E.envMap||z.environment),z.envMapRotation=z.environment!==null&&E.envMap===null?U.environmentRotation:E.envMapRotation,Nt===void 0&&(E.addEventListener("dispose",Bt),Nt=new Map,z.programs=Nt);let zt=Nt.get(wt);if(zt!==void 0){if(z.currentProgram===zt&&z.lightsStateVersion===ft)return El(E,Et),zt}else Et.uniforms=bt.getUniforms(E),E.onBeforeCompile(Et,x),zt=bt.acquireProgram(Et,wt),Nt.set(wt,zt),z.uniforms=Et.uniforms;const Tt=z.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Tt.clippingPlanes=nt.uniform),El(E,Et),z.needsLights=zu(E),z.lightsStateVersion=ft,z.needsLights&&(Tt.ambientLightColor.value=N.state.ambient,Tt.lightProbe.value=N.state.probe,Tt.directionalLights.value=N.state.directional,Tt.directionalLightShadows.value=N.state.directionalShadow,Tt.spotLights.value=N.state.spot,Tt.spotLightShadows.value=N.state.spotShadow,Tt.rectAreaLights.value=N.state.rectArea,Tt.ltc_1.value=N.state.rectAreaLTC1,Tt.ltc_2.value=N.state.rectAreaLTC2,Tt.pointLights.value=N.state.point,Tt.pointLightShadows.value=N.state.pointShadow,Tt.hemisphereLights.value=N.state.hemi,Tt.directionalShadowMap.value=N.state.directionalShadowMap,Tt.directionalShadowMatrix.value=N.state.directionalShadowMatrix,Tt.spotShadowMap.value=N.state.spotShadowMap,Tt.spotLightMatrix.value=N.state.spotLightMatrix,Tt.spotLightMap.value=N.state.spotLightMap,Tt.pointShadowMap.value=N.state.pointShadowMap,Tt.pointShadowMatrix.value=N.state.pointShadowMatrix),z.currentProgram=zt,z.uniformsList=null,zt}function bl(E){if(E.uniformsList===null){const U=E.currentProgram.getUniforms();E.uniformsList=Rr.seqWithValue(U.seq,E.uniforms)}return E.uniformsList}function El(E,U){const B=gt.get(E);B.outputColorSpace=U.outputColorSpace,B.batching=U.batching,B.batchingColor=U.batchingColor,B.instancing=U.instancing,B.instancingColor=U.instancingColor,B.instancingMorph=U.instancingMorph,B.skinning=U.skinning,B.morphTargets=U.morphTargets,B.morphNormals=U.morphNormals,B.morphColors=U.morphColors,B.morphTargetsCount=U.morphTargetsCount,B.numClippingPlanes=U.numClippingPlanes,B.numIntersection=U.numClipIntersection,B.vertexAlphas=U.vertexAlphas,B.vertexTangents=U.vertexTangents,B.toneMapping=U.toneMapping}function Fu(E,U,B,z,N){U.isScene!==!0&&(U=Xt),T.resetTextureUnits();const rt=U.fog,ft=z.isMeshStandardMaterial?U.environment:null,Et=R===null?x.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:as,wt=(z.isMeshStandardMaterial?O:M).get(z.envMap||ft),Nt=z.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,zt=!!B.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),Tt=!!B.morphAttributes.position,Yt=!!B.morphAttributes.normal,oe=!!B.morphAttributes.color;let le=Kn;z.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(le=x.toneMapping);const Ie=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,Jt=Ie!==void 0?Ie.length:0,Rt=gt.get(z),yn=p.state.lights;if(st===!0&&(St===!0||E!==S)){const $e=E===S&&z.id===b;nt.setState(z,E,$e)}let jt=!1;z.version===Rt.__version?(Rt.needsLights&&Rt.lightsStateVersion!==yn.state.version||Rt.outputColorSpace!==Et||N.isBatchedMesh&&Rt.batching===!1||!N.isBatchedMesh&&Rt.batching===!0||N.isBatchedMesh&&Rt.batchingColor===!0&&N.colorTexture===null||N.isBatchedMesh&&Rt.batchingColor===!1&&N.colorTexture!==null||N.isInstancedMesh&&Rt.instancing===!1||!N.isInstancedMesh&&Rt.instancing===!0||N.isSkinnedMesh&&Rt.skinning===!1||!N.isSkinnedMesh&&Rt.skinning===!0||N.isInstancedMesh&&Rt.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&Rt.instancingColor===!1&&N.instanceColor!==null||N.isInstancedMesh&&Rt.instancingMorph===!0&&N.morphTexture===null||N.isInstancedMesh&&Rt.instancingMorph===!1&&N.morphTexture!==null||Rt.envMap!==wt||z.fog===!0&&Rt.fog!==rt||Rt.numClippingPlanes!==void 0&&(Rt.numClippingPlanes!==nt.numPlanes||Rt.numIntersection!==nt.numIntersection)||Rt.vertexAlphas!==Nt||Rt.vertexTangents!==zt||Rt.morphTargets!==Tt||Rt.morphNormals!==Yt||Rt.morphColors!==oe||Rt.toneMapping!==le||Rt.morphTargetsCount!==Jt)&&(jt=!0):(jt=!0,Rt.__version=z.version);let nn=Rt.currentProgram;jt===!0&&(nn=qs(z,U,N));let Ai=!1,ze=!1,ds=!1;const ce=nn.getUniforms(),hn=Rt.uniforms;if(at.useProgram(nn.program)&&(Ai=!0,ze=!0,ds=!0),z.id!==b&&(b=z.id,ze=!0),Ai||S!==E){at.buffers.depth.getReversed()?(ot.copy(E.projectionMatrix),Wd(ot),Xd(ot),ce.setValue(C,"projectionMatrix",ot)):ce.setValue(C,"projectionMatrix",E.projectionMatrix),ce.setValue(C,"viewMatrix",E.matrixWorldInverse);const zn=ce.map.cameraPosition;zn!==void 0&&zn.setValue(C,Ut.setFromMatrixPosition(E.matrixWorld)),_t.logarithmicDepthBuffer&&ce.setValue(C,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&ce.setValue(C,"isOrthographic",E.isOrthographicCamera===!0),S!==E&&(S=E,ze=!0,ds=!0)}if(N.isSkinnedMesh){ce.setOptional(C,N,"bindMatrix"),ce.setOptional(C,N,"bindMatrixInverse");const $e=N.skeleton;$e&&($e.boneTexture===null&&$e.computeBoneTexture(),ce.setValue(C,"boneTexture",$e.boneTexture,T))}N.isBatchedMesh&&(ce.setOptional(C,N,"batchingTexture"),ce.setValue(C,"batchingTexture",N._matricesTexture,T),ce.setOptional(C,N,"batchingIdTexture"),ce.setValue(C,"batchingIdTexture",N._indirectTexture,T),ce.setOptional(C,N,"batchingColorTexture"),N._colorsTexture!==null&&ce.setValue(C,"batchingColorTexture",N._colorsTexture,T));const fs=B.morphAttributes;if((fs.position!==void 0||fs.normal!==void 0||fs.color!==void 0)&&It.update(N,B,nn),(ze||Rt.receiveShadow!==N.receiveShadow)&&(Rt.receiveShadow=N.receiveShadow,ce.setValue(C,"receiveShadow",N.receiveShadow)),z.isMeshGouraudMaterial&&z.envMap!==null&&(hn.envMap.value=wt,hn.flipEnvMap.value=wt.isCubeTexture&&wt.isRenderTargetTexture===!1?-1:1),z.isMeshStandardMaterial&&z.envMap===null&&U.environment!==null&&(hn.envMapIntensity.value=U.environmentIntensity),ze&&(ce.setValue(C,"toneMappingExposure",x.toneMappingExposure),Rt.needsLights&&Bu(hn,ds),rt&&z.fog===!0&&ht.refreshFogUniforms(hn,rt),ht.refreshMaterialUniforms(hn,z,H,K,p.state.transmissionRenderTarget[E.id]),Rr.upload(C,bl(Rt),hn,T)),z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(Rr.upload(C,bl(Rt),hn,T),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&ce.setValue(C,"center",N.center),ce.setValue(C,"modelViewMatrix",N.modelViewMatrix),ce.setValue(C,"normalMatrix",N.normalMatrix),ce.setValue(C,"modelMatrix",N.matrixWorld),z.isShaderMaterial||z.isRawShaderMaterial){const $e=z.uniformsGroups;for(let zn=0,kn=$e.length;zn<kn;zn++){const wl=$e[zn];I.update(wl,nn),I.bind(wl,nn)}}return nn}function Bu(E,U){E.ambientLightColor.needsUpdate=U,E.lightProbe.needsUpdate=U,E.directionalLights.needsUpdate=U,E.directionalLightShadows.needsUpdate=U,E.pointLights.needsUpdate=U,E.pointLightShadows.needsUpdate=U,E.spotLights.needsUpdate=U,E.spotLightShadows.needsUpdate=U,E.rectAreaLights.needsUpdate=U,E.hemisphereLights.needsUpdate=U}function zu(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return w},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(E,U,B){gt.get(E.texture).__webglTexture=U,gt.get(E.depthTexture).__webglTexture=B;const z=gt.get(E);z.__hasExternalTextures=!0,z.__autoAllocateDepthBuffer=B===void 0,z.__autoAllocateDepthBuffer||et.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),z.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(E,U){const B=gt.get(E);B.__webglFramebuffer=U,B.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(E,U=0,B=0){R=E,A=U,w=B;let z=!0,N=null,rt=!1,ft=!1;if(E){const wt=gt.get(E);if(wt.__useDefaultFramebuffer!==void 0)at.bindFramebuffer(C.FRAMEBUFFER,null),z=!1;else if(wt.__webglFramebuffer===void 0)T.setupRenderTarget(E);else if(wt.__hasExternalTextures)T.rebindTextures(E,gt.get(E.texture).__webglTexture,gt.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){const Tt=E.depthTexture;if(wt.__boundDepthTexture!==Tt){if(Tt!==null&&gt.has(Tt)&&(E.width!==Tt.image.width||E.height!==Tt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");T.setupDepthRenderbuffer(E)}}const Nt=E.texture;(Nt.isData3DTexture||Nt.isDataArrayTexture||Nt.isCompressedArrayTexture)&&(ft=!0);const zt=gt.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(zt[U])?N=zt[U][B]:N=zt[U],rt=!0):E.samples>0&&T.useMultisampledRTT(E)===!1?N=gt.get(E).__webglMultisampledFramebuffer:Array.isArray(zt)?N=zt[B]:N=zt,D.copy(E.viewport),k.copy(E.scissor),F=E.scissorTest}else D.copy(Mt).multiplyScalar(H).floor(),k.copy(Ft).multiplyScalar(H).floor(),F=Zt;if(at.bindFramebuffer(C.FRAMEBUFFER,N)&&z&&at.drawBuffers(E,N),at.viewport(D),at.scissor(k),at.setScissorTest(F),rt){const wt=gt.get(E.texture);C.framebufferTexture2D(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_CUBE_MAP_POSITIVE_X+U,wt.__webglTexture,B)}else if(ft){const wt=gt.get(E.texture),Nt=U||0;C.framebufferTextureLayer(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,wt.__webglTexture,B||0,Nt)}b=-1},this.readRenderTargetPixels=function(E,U,B,z,N,rt,ft){if(!(E&&E.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Et=gt.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&ft!==void 0&&(Et=Et[ft]),Et){at.bindFramebuffer(C.FRAMEBUFFER,Et);try{const wt=E.texture,Nt=wt.format,zt=wt.type;if(!_t.textureFormatReadable(Nt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!_t.textureTypeReadable(zt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=E.width-z&&B>=0&&B<=E.height-N&&C.readPixels(U,B,z,N,Ht.convert(Nt),Ht.convert(zt),rt)}finally{const wt=R!==null?gt.get(R).__webglFramebuffer:null;at.bindFramebuffer(C.FRAMEBUFFER,wt)}}},this.readRenderTargetPixelsAsync=async function(E,U,B,z,N,rt,ft){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Et=gt.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&ft!==void 0&&(Et=Et[ft]),Et){const wt=E.texture,Nt=wt.format,zt=wt.type;if(!_t.textureFormatReadable(Nt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!_t.textureTypeReadable(zt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(U>=0&&U<=E.width-z&&B>=0&&B<=E.height-N){at.bindFramebuffer(C.FRAMEBUFFER,Et);const Tt=C.createBuffer();C.bindBuffer(C.PIXEL_PACK_BUFFER,Tt),C.bufferData(C.PIXEL_PACK_BUFFER,rt.byteLength,C.STREAM_READ),C.readPixels(U,B,z,N,Ht.convert(Nt),Ht.convert(zt),0);const Yt=R!==null?gt.get(R).__webglFramebuffer:null;at.bindFramebuffer(C.FRAMEBUFFER,Yt);const oe=C.fenceSync(C.SYNC_GPU_COMMANDS_COMPLETE,0);return C.flush(),await Gd(C,oe,4),C.bindBuffer(C.PIXEL_PACK_BUFFER,Tt),C.getBufferSubData(C.PIXEL_PACK_BUFFER,0,rt),C.deleteBuffer(Tt),C.deleteSync(oe),rt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(E,U=null,B=0){E.isTexture!==!0&&(Es("WebGLRenderer: copyFramebufferToTexture function signature has changed."),U=arguments[0]||null,E=arguments[1]);const z=Math.pow(2,-B),N=Math.floor(E.image.width*z),rt=Math.floor(E.image.height*z),ft=U!==null?U.x:0,Et=U!==null?U.y:0;T.setTexture2D(E,0),C.copyTexSubImage2D(C.TEXTURE_2D,B,0,0,ft,Et,N,rt),at.unbindTexture()},this.copyTextureToTexture=function(E,U,B=null,z=null,N=0){E.isTexture!==!0&&(Es("WebGLRenderer: copyTextureToTexture function signature has changed."),z=arguments[0]||null,E=arguments[1],U=arguments[2],N=arguments[3]||0,B=null);let rt,ft,Et,wt,Nt,zt,Tt,Yt,oe;const le=E.isCompressedTexture?E.mipmaps[N]:E.image;B!==null?(rt=B.max.x-B.min.x,ft=B.max.y-B.min.y,Et=B.isBox3?B.max.z-B.min.z:1,wt=B.min.x,Nt=B.min.y,zt=B.isBox3?B.min.z:0):(rt=le.width,ft=le.height,Et=le.depth||1,wt=0,Nt=0,zt=0),z!==null?(Tt=z.x,Yt=z.y,oe=z.z):(Tt=0,Yt=0,oe=0);const Ie=Ht.convert(U.format),Jt=Ht.convert(U.type);let Rt;U.isData3DTexture?(T.setTexture3D(U,0),Rt=C.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(T.setTexture2DArray(U,0),Rt=C.TEXTURE_2D_ARRAY):(T.setTexture2D(U,0),Rt=C.TEXTURE_2D),C.pixelStorei(C.UNPACK_FLIP_Y_WEBGL,U.flipY),C.pixelStorei(C.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),C.pixelStorei(C.UNPACK_ALIGNMENT,U.unpackAlignment);const yn=C.getParameter(C.UNPACK_ROW_LENGTH),jt=C.getParameter(C.UNPACK_IMAGE_HEIGHT),nn=C.getParameter(C.UNPACK_SKIP_PIXELS),Ai=C.getParameter(C.UNPACK_SKIP_ROWS),ze=C.getParameter(C.UNPACK_SKIP_IMAGES);C.pixelStorei(C.UNPACK_ROW_LENGTH,le.width),C.pixelStorei(C.UNPACK_IMAGE_HEIGHT,le.height),C.pixelStorei(C.UNPACK_SKIP_PIXELS,wt),C.pixelStorei(C.UNPACK_SKIP_ROWS,Nt),C.pixelStorei(C.UNPACK_SKIP_IMAGES,zt);const ds=E.isDataArrayTexture||E.isData3DTexture,ce=U.isDataArrayTexture||U.isData3DTexture;if(E.isRenderTargetTexture||E.isDepthTexture){const hn=gt.get(E),fs=gt.get(U),$e=gt.get(hn.__renderTarget),zn=gt.get(fs.__renderTarget);at.bindFramebuffer(C.READ_FRAMEBUFFER,$e.__webglFramebuffer),at.bindFramebuffer(C.DRAW_FRAMEBUFFER,zn.__webglFramebuffer);for(let kn=0;kn<Et;kn++)ds&&C.framebufferTextureLayer(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,gt.get(E).__webglTexture,N,zt+kn),E.isDepthTexture?(ce&&C.framebufferTextureLayer(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,gt.get(U).__webglTexture,N,oe+kn),C.blitFramebuffer(wt,Nt,rt,ft,Tt,Yt,rt,ft,C.DEPTH_BUFFER_BIT,C.NEAREST)):ce?C.copyTexSubImage3D(Rt,N,Tt,Yt,oe+kn,wt,Nt,rt,ft):C.copyTexSubImage2D(Rt,N,Tt,Yt,oe+kn,wt,Nt,rt,ft);at.bindFramebuffer(C.READ_FRAMEBUFFER,null),at.bindFramebuffer(C.DRAW_FRAMEBUFFER,null)}else ce?E.isDataTexture||E.isData3DTexture?C.texSubImage3D(Rt,N,Tt,Yt,oe,rt,ft,Et,Ie,Jt,le.data):U.isCompressedArrayTexture?C.compressedTexSubImage3D(Rt,N,Tt,Yt,oe,rt,ft,Et,Ie,le.data):C.texSubImage3D(Rt,N,Tt,Yt,oe,rt,ft,Et,Ie,Jt,le):E.isDataTexture?C.texSubImage2D(C.TEXTURE_2D,N,Tt,Yt,rt,ft,Ie,Jt,le.data):E.isCompressedTexture?C.compressedTexSubImage2D(C.TEXTURE_2D,N,Tt,Yt,le.width,le.height,Ie,le.data):C.texSubImage2D(C.TEXTURE_2D,N,Tt,Yt,rt,ft,Ie,Jt,le);C.pixelStorei(C.UNPACK_ROW_LENGTH,yn),C.pixelStorei(C.UNPACK_IMAGE_HEIGHT,jt),C.pixelStorei(C.UNPACK_SKIP_PIXELS,nn),C.pixelStorei(C.UNPACK_SKIP_ROWS,Ai),C.pixelStorei(C.UNPACK_SKIP_IMAGES,ze),N===0&&U.generateMipmaps&&C.generateMipmap(Rt),at.unbindTexture()},this.copyTextureToTexture3D=function(E,U,B=null,z=null,N=0){return E.isTexture!==!0&&(Es("WebGLRenderer: copyTextureToTexture3D function signature has changed."),B=arguments[0]||null,z=arguments[1]||null,E=arguments[2],U=arguments[3],N=arguments[4]||0),Es('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(E,U,B,z,N)},this.initRenderTarget=function(E){gt.get(E).__webglFramebuffer===void 0&&T.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?T.setTextureCube(E,0):E.isData3DTexture?T.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?T.setTexture2DArray(E,0):T.setTexture2D(E,0),at.unbindTexture()},this.resetState=function(){A=0,w=0,R=null,at.reset(),re.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Pn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=$t._getDrawingBufferColorSpace(t),e.unpackColorSpace=$t._getUnpackColorSpace()}}class nl extends ge{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new gn,this.environmentIntensity=1,this.environmentRotation=new gn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class ev{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Ca,this.updateRanges=[],this.version=0,this.uuid=mn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=mn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=mn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Re=new L;class Dr{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.applyMatrix4(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.applyNormalMatrix(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.transformDirection(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=ln(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ee(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=ee(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=ee(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=ee(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=ee(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=ln(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=ln(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=ln(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=ln(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=ee(e,this.array),n=ee(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=ee(e,this.array),n=ee(n,this.array),s=ee(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=ee(e,this.array),n=ee(n,this.array),s=ee(s,this.array),r=ee(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new Qe(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new Dr(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class $h extends si{static get type(){return"SpriteMaterial"}constructor(t){super(),this.isSpriteMaterial=!0,this.color=new Ot(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let Vi;const _s=new L,Gi=new L,Wi=new L,Xi=new tt,xs=new tt,Yh=new ne,pr=new L,ys=new L,mr=new L,Ec=new tt,Po=new tt,wc=new tt;class nv extends ge{constructor(t=new $h){if(super(),this.isSprite=!0,this.type="Sprite",Vi===void 0){Vi=new Me;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new ev(e,5);Vi.setIndex([0,1,2,0,2,3]),Vi.setAttribute("position",new Dr(n,3,0,!1)),Vi.setAttribute("uv",new Dr(n,2,3,!1))}this.geometry=Vi,this.material=t,this.center=new tt(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Gi.setFromMatrixScale(this.matrixWorld),Yh.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Wi.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Gi.multiplyScalar(-Wi.z);const n=this.material.rotation;let s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));const o=this.center;gr(pr.set(-.5,-.5,0),Wi,o,Gi,s,r),gr(ys.set(.5,-.5,0),Wi,o,Gi,s,r),gr(mr.set(.5,.5,0),Wi,o,Gi,s,r),Ec.set(0,0),Po.set(1,0),wc.set(1,1);let a=t.ray.intersectTriangle(pr,ys,mr,!1,_s);if(a===null&&(gr(ys.set(-.5,.5,0),Wi,o,Gi,s,r),Po.set(0,1),a=t.ray.intersectTriangle(pr,mr,ys,!1,_s),a===null))return;const l=t.ray.origin.distanceTo(_s);l<t.near||l>t.far||e.push({distance:l,point:_s.clone(),uv:Ke.getInterpolation(_s,pr,ys,mr,Ec,Po,wc,new tt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}}function gr(i,t,e,n,s,r){Xi.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(xs.x=r*Xi.x-s*Xi.y,xs.y=s*Xi.x+r*Xi.y):xs.copy(Xi),i.copy(t),i.x+=xs.x,i.y+=xs.y,i.applyMatrix4(Yh)}class Zh extends Ae{constructor(t=null,e=1,n=1,s,r,o,a,l,c=Xe,h=Xe,u,f){super(null,o,a,l,c,h,s,r,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Jh extends si{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new Ot(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const Ir=new L,Ur=new L,Tc=new ne,Ms=new Ka,vr=new Gr,Lo=new L,Ac=new L;class iv extends ge{constructor(t=new Me,e=new Jh){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)Ir.fromBufferAttribute(e,s-1),Ur.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=Ir.distanceTo(Ur);t.setAttribute("lineDistance",new ie(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),vr.copy(n.boundingSphere),vr.applyMatrix4(s),vr.radius+=r,t.ray.intersectsSphere(vr)===!1)return;Tc.copy(s).invert(),Ms.copy(t.ray).applyMatrix4(Tc);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){const d=Math.max(0,o.start),g=Math.min(h.count,o.start+o.count);for(let v=d,m=g-1;v<m;v+=c){const p=h.getX(v),y=h.getX(v+1),_=_r(this,t,Ms,l,p,y);_&&e.push(_)}if(this.isLineLoop){const v=h.getX(g-1),m=h.getX(d),p=_r(this,t,Ms,l,v,m);p&&e.push(p)}}else{const d=Math.max(0,o.start),g=Math.min(f.count,o.start+o.count);for(let v=d,m=g-1;v<m;v+=c){const p=_r(this,t,Ms,l,v,v+1);p&&e.push(p)}if(this.isLineLoop){const v=_r(this,t,Ms,l,g-1,d);v&&e.push(v)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function _r(i,t,e,n,s,r){const o=i.geometry.attributes.position;if(Ir.fromBufferAttribute(o,s),Ur.fromBufferAttribute(o,r),e.distanceSqToSegment(Ir,Ur,Lo,Ac)>n)return;Lo.applyMatrix4(i.matrixWorld);const l=t.ray.origin.distanceTo(Lo);if(!(l<t.near||l>t.far))return{distance:l,point:Ac.clone().applyMatrix4(i.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:i}}class sv extends iv{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}}class jh extends Ae{constructor(t,e,n,s,r,o,a,l,c){super(t,e,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class _n{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const n=this.getLengths();let s=0;const r=n.length;let o;e?o=e:o=t*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=n[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===o)return s/(r-1);const h=n[s],f=n[s+1]-h,d=(o-h)/f;return(s+d)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const o=this.getPoint(s),a=this.getPoint(r),l=e||(o.isVector2?new tt:new L);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){const n=new L,s=[],r=[],o=[],a=new L,l=new ne;for(let d=0;d<=t;d++){const g=d/t;s[d]=this.getTangentAt(g,new L)}r[0]=new L,o[0]=new L;let c=Number.MAX_VALUE;const h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(s[d-1],s[d]),a.length()>Number.EPSILON){a.normalize();const g=Math.acos(ye(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(a,g))}o[d].crossVectors(s[d],r[d])}if(e===!0){let d=Math.acos(ye(r[0].dot(r[t]),-1,1));d/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(d=-d);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],d*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class il extends _n{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(t,e=new tt){const n=e,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);const a=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*h-d*u+this.aX,c=f*u+d*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class rv extends il{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}}function sl(){let i=0,t=0,e=0,n=0;function s(r,o,a,l){i=r,t=a,e=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let f=(o-r)/c-(a-r)/(c+h)+(a-o)/h,d=(a-o)/h-(l-o)/(h+u)+(l-a)/u;f*=h,d*=h,s(o,a,f,d)},calc:function(r){const o=r*r,a=o*r;return i+t*r+e*o+n*a}}}const xr=new L,Do=new sl,Io=new sl,Uo=new sl;class ov extends _n{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new L){const n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t;let a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=s[(a-1)%r]:(xr.subVectors(s[0],s[1]).add(s[0]),c=xr);const u=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(xr.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=xr),this.curveType==="centripetal"||this.curveType==="chordal"){const d=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(u),d),v=Math.pow(u.distanceToSquared(f),d),m=Math.pow(f.distanceToSquared(h),d);v<1e-4&&(v=1),g<1e-4&&(g=v),m<1e-4&&(m=v),Do.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,g,v,m),Io.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,g,v,m),Uo.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,g,v,m)}else this.curveType==="catmullrom"&&(Do.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),Io.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),Uo.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(Do.calc(l),Io.calc(l),Uo.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new L().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Rc(i,t,e,n,s){const r=(n-t)*.5,o=(s-e)*.5,a=i*i,l=i*a;return(2*e-2*n+r+o)*l+(-3*e+3*n-2*r-o)*a+r*i+e}function av(i,t){const e=1-i;return e*e*t}function lv(i,t){return 2*(1-i)*i*t}function cv(i,t){return i*i*t}function Cs(i,t,e,n){return av(i,t)+lv(i,e)+cv(i,n)}function hv(i,t){const e=1-i;return e*e*e*t}function uv(i,t){const e=1-i;return 3*e*e*i*t}function dv(i,t){return 3*(1-i)*i*i*t}function fv(i,t){return i*i*i*t}function Ps(i,t,e,n,s){return hv(i,t)+uv(i,e)+dv(i,n)+fv(i,s)}class Kh extends _n{constructor(t=new tt,e=new tt,n=new tt,s=new tt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new tt){const n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ps(t,s.x,r.x,o.x,a.x),Ps(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class pv extends _n{constructor(t=new L,e=new L,n=new L,s=new L){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new L){const n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ps(t,s.x,r.x,o.x,a.x),Ps(t,s.y,r.y,o.y,a.y),Ps(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Qh extends _n{constructor(t=new tt,e=new tt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new tt){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new tt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class mv extends _n{constructor(t=new L,e=new L){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new L){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new L){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class tu extends _n{constructor(t=new tt,e=new tt,n=new tt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new tt){const n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(Cs(t,s.x,r.x,o.x),Cs(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class gv extends _n{constructor(t=new L,e=new L,n=new L){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new L){const n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(Cs(t,s.x,r.x,o.x),Cs(t,s.y,r.y,o.y),Cs(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class eu extends _n{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new tt){const n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return n.set(Rc(a,l.x,c.x,h.x,u.x),Rc(a,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new tt().fromArray(s))}return this}}var La=Object.freeze({__proto__:null,ArcCurve:rv,CatmullRomCurve3:ov,CubicBezierCurve:Kh,CubicBezierCurve3:pv,EllipseCurve:il,LineCurve:Qh,LineCurve3:mv,QuadraticBezierCurve:tu,QuadraticBezierCurve3:gv,SplineCurve:eu});class vv extends _n{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new La[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=n){const o=s[r]-n,a=this.curves[r],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let s=0,r=this.curves;s<r.length;s++){const o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,l=o.getPoints(a);for(let c=0;c<l.length;c++){const h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(new La[s.type]().fromJSON(s))}return this}}class Cc extends vv{constructor(t){super(),this.type="Path",this.currentPoint=new tt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new Qh(this.currentPoint.clone(),new tt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){const r=new tu(this.currentPoint.clone(),new tt(t,e),new tt(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,o){const a=new Kh(this.currentPoint.clone(),new tt(t,e),new tt(n,s),new tt(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new eu(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,o){const a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+a,e+l,n,s,r,o),this}absarc(t,e,n,s,r,o){return this.absellipse(t,e,n,n,s,r,o),this}ellipse(t,e,n,s,r,o,a,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,s,r,o,a,l),this}absellipse(t,e,n,s,r,o,a,l){const c=new il(t,e,n,s,r,o,a,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class rl extends Me{constructor(t=[new tt(0,-.5),new tt(.5,0),new tt(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=ye(s,0,Math.PI*2);const r=[],o=[],a=[],l=[],c=[],h=1/e,u=new L,f=new tt,d=new L,g=new L,v=new L;let m=0,p=0;for(let y=0;y<=t.length-1;y++)switch(y){case 0:m=t[y+1].x-t[y].x,p=t[y+1].y-t[y].y,d.x=p*1,d.y=-m,d.z=p*0,v.copy(d),d.normalize(),l.push(d.x,d.y,d.z);break;case t.length-1:l.push(v.x,v.y,v.z);break;default:m=t[y+1].x-t[y].x,p=t[y+1].y-t[y].y,d.x=p*1,d.y=-m,d.z=p*0,g.copy(d),d.x+=v.x,d.y+=v.y,d.z+=v.z,d.normalize(),l.push(d.x,d.y,d.z),v.copy(g)}for(let y=0;y<=e;y++){const _=n+y*h*s,x=Math.sin(_),P=Math.cos(_);for(let A=0;A<=t.length-1;A++){u.x=t[A].x*x,u.y=t[A].y,u.z=t[A].x*P,o.push(u.x,u.y,u.z),f.x=y/e,f.y=A/(t.length-1),a.push(f.x,f.y);const w=l[3*A+0]*x,R=l[3*A+1],b=l[3*A+0]*P;c.push(w,R,b)}}for(let y=0;y<e;y++)for(let _=0;_<t.length-1;_++){const x=_+y*t.length,P=x,A=x+t.length,w=x+t.length+1,R=x+1;r.push(P,A,R),r.push(w,R,A)}this.setIndex(r),this.setAttribute("position",new ie(o,3)),this.setAttribute("uv",new ie(a,2)),this.setAttribute("normal",new ie(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new rl(t.points,t.segments,t.phiStart,t.phiLength)}}class An extends Me{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const h=[],u=[],f=[],d=[];let g=0;const v=[],m=n/2;let p=0;y(),o===!1&&(t>0&&_(!0),e>0&&_(!1)),this.setIndex(h),this.setAttribute("position",new ie(u,3)),this.setAttribute("normal",new ie(f,3)),this.setAttribute("uv",new ie(d,2));function y(){const x=new L,P=new L;let A=0;const w=(e-t)/n;for(let R=0;R<=r;R++){const b=[],S=R/r,D=S*(e-t)+t;for(let k=0;k<=s;k++){const F=k/s,W=F*l+a,Y=Math.sin(W),G=Math.cos(W);P.x=D*Y,P.y=-S*n+m,P.z=D*G,u.push(P.x,P.y,P.z),x.set(Y,w,G).normalize(),f.push(x.x,x.y,x.z),d.push(F,1-S),b.push(g++)}v.push(b)}for(let R=0;R<s;R++)for(let b=0;b<r;b++){const S=v[b][R],D=v[b+1][R],k=v[b+1][R+1],F=v[b][R+1];(t>0||b!==0)&&(h.push(S,D,F),A+=3),(e>0||b!==r-1)&&(h.push(D,k,F),A+=3)}c.addGroup(p,A,0),p+=A}function _(x){const P=g,A=new tt,w=new L;let R=0;const b=x===!0?t:e,S=x===!0?1:-1;for(let k=1;k<=s;k++)u.push(0,m*S,0),f.push(0,S,0),d.push(.5,.5),g++;const D=g;for(let k=0;k<=s;k++){const W=k/s*l+a,Y=Math.cos(W),G=Math.sin(W);w.x=b*G,w.y=m*S,w.z=b*Y,u.push(w.x,w.y,w.z),f.push(0,S,0),A.x=Y*.5+.5,A.y=G*.5*S+.5,d.push(A.x,A.y),g++}for(let k=0;k<s;k++){const F=P+k,W=D+k;x===!0?h.push(W,W+1,F):h.push(W+1,W,F),R+=3}c.addGroup(p,R,x===!0?1:2),p+=R}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new An(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class $r extends Me{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};const r=[],o=[];a(s),c(n),h(),this.setAttribute("position",new ie(r,3)),this.setAttribute("normal",new ie(r.slice(),3)),this.setAttribute("uv",new ie(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(y){const _=new L,x=new L,P=new L;for(let A=0;A<e.length;A+=3)d(e[A+0],_),d(e[A+1],x),d(e[A+2],P),l(_,x,P,y)}function l(y,_,x,P){const A=P+1,w=[];for(let R=0;R<=A;R++){w[R]=[];const b=y.clone().lerp(x,R/A),S=_.clone().lerp(x,R/A),D=A-R;for(let k=0;k<=D;k++)k===0&&R===A?w[R][k]=b:w[R][k]=b.clone().lerp(S,k/D)}for(let R=0;R<A;R++)for(let b=0;b<2*(A-R)-1;b++){const S=Math.floor(b/2);b%2===0?(f(w[R][S+1]),f(w[R+1][S]),f(w[R][S])):(f(w[R][S+1]),f(w[R+1][S+1]),f(w[R+1][S]))}}function c(y){const _=new L;for(let x=0;x<r.length;x+=3)_.x=r[x+0],_.y=r[x+1],_.z=r[x+2],_.normalize().multiplyScalar(y),r[x+0]=_.x,r[x+1]=_.y,r[x+2]=_.z}function h(){const y=new L;for(let _=0;_<r.length;_+=3){y.x=r[_+0],y.y=r[_+1],y.z=r[_+2];const x=m(y)/2/Math.PI+.5,P=p(y)/Math.PI+.5;o.push(x,1-P)}g(),u()}function u(){for(let y=0;y<o.length;y+=6){const _=o[y+0],x=o[y+2],P=o[y+4],A=Math.max(_,x,P),w=Math.min(_,x,P);A>.9&&w<.1&&(_<.2&&(o[y+0]+=1),x<.2&&(o[y+2]+=1),P<.2&&(o[y+4]+=1))}}function f(y){r.push(y.x,y.y,y.z)}function d(y,_){const x=y*3;_.x=t[x+0],_.y=t[x+1],_.z=t[x+2]}function g(){const y=new L,_=new L,x=new L,P=new L,A=new tt,w=new tt,R=new tt;for(let b=0,S=0;b<r.length;b+=9,S+=6){y.set(r[b+0],r[b+1],r[b+2]),_.set(r[b+3],r[b+4],r[b+5]),x.set(r[b+6],r[b+7],r[b+8]),A.set(o[S+0],o[S+1]),w.set(o[S+2],o[S+3]),R.set(o[S+4],o[S+5]),P.copy(y).add(_).add(x).divideScalar(3);const D=m(P);v(A,S+0,y,D),v(w,S+2,_,D),v(R,S+4,x,D)}}function v(y,_,x,P){P<0&&y.x===1&&(o[_]=y.x-1),x.x===0&&x.z===0&&(o[_]=P/2/Math.PI+.5)}function m(y){return Math.atan2(y.z,-y.x)}function p(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new $r(t.vertices,t.indices,t.radius,t.details)}}class ol extends $r{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,s=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,o,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new ol(t.radius,t.detail)}}class Ki extends Cc{constructor(t){super(t),this.uuid=mn(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const s=t.holes[e];this.holes.push(new Cc().fromJSON(s))}return this}}const _v={triangulate:function(i,t,e=2){const n=t&&t.length,s=n?t[0]*e:i.length;let r=nu(i,0,s,e,!0);const o=[];if(!r||r.next===r.prev)return o;let a,l,c,h,u,f,d;if(n&&(r=bv(i,t,r,e)),i.length>80*e){a=c=i[0],l=h=i[1];for(let g=e;g<s;g+=e)u=i[g],f=i[g+1],u<a&&(a=u),f<l&&(l=f),u>c&&(c=u),f>h&&(h=f);d=Math.max(c-a,h-l),d=d!==0?32767/d:0}return Os(r,o,e,a,l,d,0),o}};function nu(i,t,e,n,s){let r,o;if(s===Uv(i,t,e,n)>0)for(r=t;r<e;r+=n)o=Pc(r,i[r],i[r+1],o);else for(r=e-n;r>=t;r-=n)o=Pc(r,i[r],i[r+1],o);return o&&Yr(o,o.next)&&(Bs(o),o=o.next),o}function Si(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(Yr(e,e.next)||ue(e.prev,e,e.next)===0)){if(Bs(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Os(i,t,e,n,s,r,o){if(!i)return;!o&&r&&Rv(i,n,s,r);let a=i,l,c;for(;i.prev!==i.next;){if(l=i.prev,c=i.next,r?yv(i,n,s,r):xv(i)){t.push(l.i/e|0),t.push(i.i/e|0),t.push(c.i/e|0),Bs(i),i=c.next,a=c.next;continue}if(i=c,i===a){o?o===1?(i=Mv(Si(i),t,e),Os(i,t,e,n,s,r,2)):o===2&&Sv(i,t,e,n,s,r):Os(Si(i),t,e,n,s,r,1);break}}}function xv(i){const t=i.prev,e=i,n=i.next;if(ue(t,e,n)>=0)return!1;const s=t.x,r=e.x,o=n.x,a=t.y,l=e.y,c=n.y,h=s<r?s<o?s:o:r<o?r:o,u=a<l?a<c?a:c:l<c?l:c,f=s>r?s>o?s:o:r>o?r:o,d=a>l?a>c?a:c:l>c?l:c;let g=n.next;for(;g!==t;){if(g.x>=h&&g.x<=f&&g.y>=u&&g.y<=d&&Yi(s,a,r,l,o,c,g.x,g.y)&&ue(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function yv(i,t,e,n){const s=i.prev,r=i,o=i.next;if(ue(s,r,o)>=0)return!1;const a=s.x,l=r.x,c=o.x,h=s.y,u=r.y,f=o.y,d=a<l?a<c?a:c:l<c?l:c,g=h<u?h<f?h:f:u<f?u:f,v=a>l?a>c?a:c:l>c?l:c,m=h>u?h>f?h:f:u>f?u:f,p=Da(d,g,t,e,n),y=Da(v,m,t,e,n);let _=i.prevZ,x=i.nextZ;for(;_&&_.z>=p&&x&&x.z<=y;){if(_.x>=d&&_.x<=v&&_.y>=g&&_.y<=m&&_!==s&&_!==o&&Yi(a,h,l,u,c,f,_.x,_.y)&&ue(_.prev,_,_.next)>=0||(_=_.prevZ,x.x>=d&&x.x<=v&&x.y>=g&&x.y<=m&&x!==s&&x!==o&&Yi(a,h,l,u,c,f,x.x,x.y)&&ue(x.prev,x,x.next)>=0))return!1;x=x.nextZ}for(;_&&_.z>=p;){if(_.x>=d&&_.x<=v&&_.y>=g&&_.y<=m&&_!==s&&_!==o&&Yi(a,h,l,u,c,f,_.x,_.y)&&ue(_.prev,_,_.next)>=0)return!1;_=_.prevZ}for(;x&&x.z<=y;){if(x.x>=d&&x.x<=v&&x.y>=g&&x.y<=m&&x!==s&&x!==o&&Yi(a,h,l,u,c,f,x.x,x.y)&&ue(x.prev,x,x.next)>=0)return!1;x=x.nextZ}return!0}function Mv(i,t,e){let n=i;do{const s=n.prev,r=n.next.next;!Yr(s,r)&&iu(s,n,n.next,r)&&Fs(s,r)&&Fs(r,s)&&(t.push(s.i/e|0),t.push(n.i/e|0),t.push(r.i/e|0),Bs(n),Bs(n.next),n=i=r),n=n.next}while(n!==i);return Si(n)}function Sv(i,t,e,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Lv(o,a)){let l=su(o,a);o=Si(o,o.next),l=Si(l,l.next),Os(o,t,e,n,s,r,0),Os(l,t,e,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function bv(i,t,e,n){const s=[];let r,o,a,l,c;for(r=0,o=t.length;r<o;r++)a=t[r]*n,l=r<o-1?t[r+1]*n:i.length,c=nu(i,a,l,n,!1),c===c.next&&(c.steiner=!0),s.push(Pv(c));for(s.sort(Ev),r=0;r<s.length;r++)e=wv(s[r],e);return e}function Ev(i,t){return i.x-t.x}function wv(i,t){const e=Tv(i,t);if(!e)return t;const n=su(e,i);return Si(n,n.next),Si(e,e.next)}function Tv(i,t){let e=t,n=-1/0,s;const r=i.x,o=i.y;do{if(o<=e.y&&o>=e.next.y&&e.next.y!==e.y){const f=e.x+(o-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(f<=r&&f>n&&(n=f,s=e.x<e.next.x?e:e.next,f===r))return s}e=e.next}while(e!==t);if(!s)return null;const a=s,l=s.x,c=s.y;let h=1/0,u;e=s;do r>=e.x&&e.x>=l&&r!==e.x&&Yi(o<c?r:n,o,l,c,o<c?n:r,o,e.x,e.y)&&(u=Math.abs(o-e.y)/(r-e.x),Fs(e,i)&&(u<h||u===h&&(e.x>s.x||e.x===s.x&&Av(s,e)))&&(s=e,h=u)),e=e.next;while(e!==a);return s}function Av(i,t){return ue(i.prev,i,t.prev)<0&&ue(t.next,i,i.next)<0}function Rv(i,t,e,n){let s=i;do s.z===0&&(s.z=Da(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Cv(s)}function Cv(i){let t,e,n,s,r,o,a,l,c=1;do{for(e=i,i=null,r=null,o=0;e;){for(o++,n=e,a=0,t=0;t<c&&(a++,n=n.nextZ,!!n);t++);for(l=c;a>0||l>0&&n;)a!==0&&(l===0||!n||e.z<=n.z)?(s=e,e=e.nextZ,a--):(s=n,n=n.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;e=n}r.nextZ=null,c*=2}while(o>1);return i}function Da(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function Pv(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Yi(i,t,e,n,s,r,o,a){return(s-o)*(t-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(n-a)}function Lv(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!Dv(i,t)&&(Fs(i,t)&&Fs(t,i)&&Iv(i,t)&&(ue(i.prev,i,t.prev)||ue(i,t.prev,t))||Yr(i,t)&&ue(i.prev,i,i.next)>0&&ue(t.prev,t,t.next)>0)}function ue(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Yr(i,t){return i.x===t.x&&i.y===t.y}function iu(i,t,e,n){const s=Mr(ue(i,t,e)),r=Mr(ue(i,t,n)),o=Mr(ue(e,n,i)),a=Mr(ue(e,n,t));return!!(s!==r&&o!==a||s===0&&yr(i,e,t)||r===0&&yr(i,n,t)||o===0&&yr(e,i,n)||a===0&&yr(e,t,n))}function yr(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function Mr(i){return i>0?1:i<0?-1:0}function Dv(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&iu(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function Fs(i,t){return ue(i.prev,i,i.next)<0?ue(i,t,i.next)>=0&&ue(i,i.prev,t)>=0:ue(i,t,i.prev)<0||ue(i,i.next,t)<0}function Iv(i,t){let e=i,n=!1;const s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function su(i,t){const e=new Ia(i.i,i.x,i.y),n=new Ia(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Pc(i,t,e,n){const s=new Ia(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Bs(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Ia(i,t,e){this.i=i,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function Uv(i,t,e,n){let s=0;for(let r=t,o=e-n;r<e;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}class Qn{static area(t){const e=t.length;let n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return Qn.area(t)<0}static triangulateShape(t,e){const n=[],s=[],r=[];Lc(t),Dc(n,t);let o=t.length;e.forEach(Lc);for(let l=0;l<e.length;l++)s.push(o),o+=e[l].length,Dc(n,e[l]);const a=_v.triangulate(n,s);for(let l=0;l<a.length;l+=3)r.push(a.slice(l,l+3));return r}}function Lc(i){const t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function Dc(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}class al extends Me{constructor(t=new Ki([new tt(.5,.5),new tt(-.5,.5),new tt(-.5,-.5),new tt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const n=this,s=[],r=[];for(let a=0,l=t.length;a<l;a++){const c=t[a];o(c)}this.setAttribute("position",new ie(s,3)),this.setAttribute("uv",new ie(r,2)),this.computeVertexNormals();function o(a){const l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1;let f=e.bevelEnabled!==void 0?e.bevelEnabled:!0,d=e.bevelThickness!==void 0?e.bevelThickness:.2,g=e.bevelSize!==void 0?e.bevelSize:d-.1,v=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3;const p=e.extrudePath,y=e.UVGenerator!==void 0?e.UVGenerator:Nv;let _,x=!1,P,A,w,R;p&&(_=p.getSpacedPoints(h),x=!0,f=!1,P=p.computeFrenetFrames(h,!1),A=new L,w=new L,R=new L),f||(m=0,d=0,g=0,v=0);const b=a.extractPoints(c);let S=b.shape;const D=b.holes;if(!Qn.isClockWise(S)){S=S.reverse();for(let j=0,it=D.length;j<it;j++){const C=D[j];Qn.isClockWise(C)&&(D[j]=C.reverse())}}const F=Qn.triangulateShape(S,D),W=S;for(let j=0,it=D.length;j<it;j++){const C=D[j];S=S.concat(C)}function Y(j,it,C){return it||console.error("THREE.ExtrudeGeometry: vec does not exist"),j.clone().addScaledVector(it,C)}const G=S.length,K=F.length;function H(j,it,C){let At,et,_t;const at=j.x-it.x,Pt=j.y-it.y,gt=C.x-j.x,T=C.y-j.y,M=at*at+Pt*Pt,O=at*T-Pt*gt;if(Math.abs(O)>Number.EPSILON){const X=Math.sqrt(M),Q=Math.sqrt(gt*gt+T*T),q=it.x-Pt/X,bt=it.y+at/X,ht=C.x-T/Q,vt=C.y+gt/Q,Gt=((ht-q)*T-(vt-bt)*gt)/(at*T-Pt*gt);At=q+at*Gt-j.x,et=bt+Pt*Gt-j.y;const nt=At*At+et*et;if(nt<=2)return new tt(At,et);_t=Math.sqrt(nt/2)}else{let X=!1;at>Number.EPSILON?gt>Number.EPSILON&&(X=!0):at<-Number.EPSILON?gt<-Number.EPSILON&&(X=!0):Math.sign(Pt)===Math.sign(T)&&(X=!0),X?(At=-Pt,et=at,_t=Math.sqrt(M)):(At=at,et=Pt,_t=Math.sqrt(M/2))}return new tt(At/_t,et/_t)}const lt=[];for(let j=0,it=W.length,C=it-1,At=j+1;j<it;j++,C++,At++)C===it&&(C=0),At===it&&(At=0),lt[j]=H(W[j],W[C],W[At]);const mt=[];let Mt,Ft=lt.concat();for(let j=0,it=D.length;j<it;j++){const C=D[j];Mt=[];for(let At=0,et=C.length,_t=et-1,at=At+1;At<et;At++,_t++,at++)_t===et&&(_t=0),at===et&&(at=0),Mt[At]=H(C[At],C[_t],C[at]);mt.push(Mt),Ft=Ft.concat(Mt)}for(let j=0;j<m;j++){const it=j/m,C=d*Math.cos(it*Math.PI/2),At=g*Math.sin(it*Math.PI/2)+v;for(let et=0,_t=W.length;et<_t;et++){const at=Y(W[et],lt[et],At);ot(at.x,at.y,-C)}for(let et=0,_t=D.length;et<_t;et++){const at=D[et];Mt=mt[et];for(let Pt=0,gt=at.length;Pt<gt;Pt++){const T=Y(at[Pt],Mt[Pt],At);ot(T.x,T.y,-C)}}}const Zt=g+v;for(let j=0;j<G;j++){const it=f?Y(S[j],Ft[j],Zt):S[j];x?(w.copy(P.normals[0]).multiplyScalar(it.x),A.copy(P.binormals[0]).multiplyScalar(it.y),R.copy(_[0]).add(w).add(A),ot(R.x,R.y,R.z)):ot(it.x,it.y,0)}for(let j=1;j<=h;j++)for(let it=0;it<G;it++){const C=f?Y(S[it],Ft[it],Zt):S[it];x?(w.copy(P.normals[j]).multiplyScalar(C.x),A.copy(P.binormals[j]).multiplyScalar(C.y),R.copy(_[j]).add(w).add(A),ot(R.x,R.y,R.z)):ot(C.x,C.y,u/h*j)}for(let j=m-1;j>=0;j--){const it=j/m,C=d*Math.cos(it*Math.PI/2),At=g*Math.sin(it*Math.PI/2)+v;for(let et=0,_t=W.length;et<_t;et++){const at=Y(W[et],lt[et],At);ot(at.x,at.y,u+C)}for(let et=0,_t=D.length;et<_t;et++){const at=D[et];Mt=mt[et];for(let Pt=0,gt=at.length;Pt<gt;Pt++){const T=Y(at[Pt],Mt[Pt],At);x?ot(T.x,T.y+_[h-1].y,_[h-1].x+C):ot(T.x,T.y,u+C)}}}$(),st();function $(){const j=s.length/3;if(f){let it=0,C=G*it;for(let At=0;At<K;At++){const et=F[At];Ct(et[2]+C,et[1]+C,et[0]+C)}it=h+m*2,C=G*it;for(let At=0;At<K;At++){const et=F[At];Ct(et[0]+C,et[1]+C,et[2]+C)}}else{for(let it=0;it<K;it++){const C=F[it];Ct(C[2],C[1],C[0])}for(let it=0;it<K;it++){const C=F[it];Ct(C[0]+G*h,C[1]+G*h,C[2]+G*h)}}n.addGroup(j,s.length/3-j,0)}function st(){const j=s.length/3;let it=0;St(W,it),it+=W.length;for(let C=0,At=D.length;C<At;C++){const et=D[C];St(et,it),it+=et.length}n.addGroup(j,s.length/3-j,1)}function St(j,it){let C=j.length;for(;--C>=0;){const At=C;let et=C-1;et<0&&(et=j.length-1);for(let _t=0,at=h+m*2;_t<at;_t++){const Pt=G*_t,gt=G*(_t+1),T=it+At+Pt,M=it+et+Pt,O=it+et+gt,X=it+At+gt;Ut(T,M,O,X)}}}function ot(j,it,C){l.push(j),l.push(it),l.push(C)}function Ct(j,it,C){Dt(j),Dt(it),Dt(C);const At=s.length/3,et=y.generateTopUV(n,s,At-3,At-2,At-1);Xt(et[0]),Xt(et[1]),Xt(et[2])}function Ut(j,it,C,At){Dt(j),Dt(it),Dt(At),Dt(it),Dt(C),Dt(At);const et=s.length/3,_t=y.generateSideWallUV(n,s,et-6,et-3,et-2,et-1);Xt(_t[0]),Xt(_t[1]),Xt(_t[3]),Xt(_t[1]),Xt(_t[2]),Xt(_t[3])}function Dt(j){s.push(l[j*3+0]),s.push(l[j*3+1]),s.push(l[j*3+2])}function Xt(j){r.push(j.x),r.push(j.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return Ov(e,n,t)}static fromJSON(t,e){const n=[];for(let r=0,o=t.shapes.length;r<o;r++){const a=e[t.shapes[r]];n.push(a)}const s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new La[s.type]().fromJSON(s)),new al(n,t.options)}}const Nv={generateTopUV:function(i,t,e,n,s){const r=t[e*3],o=t[e*3+1],a=t[n*3],l=t[n*3+1],c=t[s*3],h=t[s*3+1];return[new tt(r,o),new tt(a,l),new tt(c,h)]},generateSideWallUV:function(i,t,e,n,s,r){const o=t[e*3],a=t[e*3+1],l=t[e*3+2],c=t[n*3],h=t[n*3+1],u=t[n*3+2],f=t[s*3],d=t[s*3+1],g=t[s*3+2],v=t[r*3],m=t[r*3+1],p=t[r*3+2];return Math.abs(a-h)<Math.abs(o-c)?[new tt(o,1-l),new tt(c,1-u),new tt(f,1-g),new tt(v,1-p)]:[new tt(a,1-l),new tt(h,1-u),new tt(d,1-g),new tt(m,1-p)]}};function Ov(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){const r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class ll extends $r{constructor(t=1,e=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new ll(t.radius,t.detail)}}class Qi extends Me{constructor(t=new Ki([new tt(0,.5),new tt(-.5,-.5),new tt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const n=[],s=[],r=[],o=[];let a=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(a,l,h),a+=l,l=0;this.setIndex(n),this.setAttribute("position",new ie(s,3)),this.setAttribute("normal",new ie(r,3)),this.setAttribute("uv",new ie(o,2));function c(h){const u=s.length/3,f=h.extractPoints(e);let d=f.shape;const g=f.holes;Qn.isClockWise(d)===!1&&(d=d.reverse());for(let m=0,p=g.length;m<p;m++){const y=g[m];Qn.isClockWise(y)===!0&&(g[m]=y.reverse())}const v=Qn.triangulateShape(d,g);for(let m=0,p=g.length;m<p;m++){const y=g[m];d=d.concat(y)}for(let m=0,p=d.length;m<p;m++){const y=d[m];s.push(y.x,y.y,0),r.push(0,0,1),o.push(y.x,y.y)}for(let m=0,p=v.length;m<p;m++){const y=v[m],_=y[0]+u,x=y[1]+u,P=y[2]+u;n.push(_,x,P),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return Fv(e,t)}static fromJSON(t,e){const n=[];for(let s=0,r=t.shapes.length;s<r;s++){const o=e[t.shapes[s]];n.push(o)}return new Qi(n,t.curveSegments)}}function Fv(i,t){if(t.shapes=[],Array.isArray(i))for(let e=0,n=i.length;e<n;e++){const s=i[e];t.shapes.push(s.uuid)}else t.shapes.push(i.uuid);return t}class ni extends Me{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(o+a,Math.PI);let c=0;const h=[],u=new L,f=new L,d=[],g=[],v=[],m=[];for(let p=0;p<=n;p++){const y=[],_=p/n;let x=0;p===0&&o===0?x=.5/e:p===n&&l===Math.PI&&(x=-.5/e);for(let P=0;P<=e;P++){const A=P/e;u.x=-t*Math.cos(s+A*r)*Math.sin(o+_*a),u.y=t*Math.cos(o+_*a),u.z=t*Math.sin(s+A*r)*Math.sin(o+_*a),g.push(u.x,u.y,u.z),f.copy(u).normalize(),v.push(f.x,f.y,f.z),m.push(A+x,1-_),y.push(c++)}h.push(y)}for(let p=0;p<n;p++)for(let y=0;y<e;y++){const _=h[p][y+1],x=h[p][y],P=h[p+1][y],A=h[p+1][y+1];(p!==0||o>0)&&d.push(_,x,A),(p!==n-1||l<Math.PI)&&d.push(x,P,A)}this.setIndex(d),this.setAttribute("position",new ie(g,3)),this.setAttribute("normal",new ie(v,3)),this.setAttribute("uv",new ie(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ni(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Vs extends Me{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);const o=[],a=[],l=[],c=[],h=new L,u=new L,f=new L;for(let d=0;d<=n;d++)for(let g=0;g<=s;g++){const v=g/s*r,m=d/n*Math.PI*2;u.x=(t+e*Math.cos(m))*Math.cos(v),u.y=(t+e*Math.cos(m))*Math.sin(v),u.z=e*Math.sin(m),a.push(u.x,u.y,u.z),h.x=t*Math.cos(v),h.y=t*Math.sin(v),f.subVectors(u,h).normalize(),l.push(f.x,f.y,f.z),c.push(g/s),c.push(d/n)}for(let d=1;d<=n;d++)for(let g=1;g<=s;g++){const v=(s+1)*d+g-1,m=(s+1)*(d-1)+g-1,p=(s+1)*(d-1)+g,y=(s+1)*d+g;o.push(v,m,y),o.push(m,p,y)}this.setIndex(o),this.setAttribute("position",new ie(a,3)),this.setAttribute("normal",new ie(l,3)),this.setAttribute("uv",new ie(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Vs(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class Bv extends si{static get type(){return"ShadowMaterial"}constructor(t){super(),this.isShadowMaterial=!0,this.color=new Ot(0),this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.fog=t.fog,this}}class We extends si{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new Ot(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ot(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ch,this.normalScale=new tt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class ru extends ge{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Ot(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class cl extends ru{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ge.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ot(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const No=new ne,Ic=new L,Uc=new L;class zv{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new tt(512,512),this.map=null,this.mapPass=null,this.matrix=new ne,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new tl,this._frameExtents=new tt(1,1),this._viewportCount=1,this._viewports=[new fe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;Ic.setFromMatrixPosition(t.matrixWorld),e.position.copy(Ic),Uc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Uc),e.updateMatrixWorld(),No.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(No),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(No)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class kv extends zv{constructor(){super(new Xr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class zs extends ru{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ge.DEFAULT_UP),this.updateMatrix(),this.target=new ge,this.shadow=new kv}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class Hv{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=Nc(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const e=Nc();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}}function Nc(){return performance.now()}const Oc=new ne;class Vv{constructor(t,e,n=0,s=1/0){this.ray=new Ka(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new Qa,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Oc.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Oc),this}intersectObject(t,e=!0,n=[]){return Ua(t,this,n,e),n.sort(Fc),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)Ua(t[s],this,n,e);return n.sort(Fc),n}}function Fc(i,t){return i.distance-t.distance}function Ua(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){const r=i.children;for(let o=0,a=r.length;o<a;o++)Ua(r[o],t,e,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Wa}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Wa);const Gv={rifleman:"infantry",infantry:"infantry",type59:"tank",type15:"tank",type96:"tank",type99:"tank",booker:"tank",abrams:"tank",zbd04a:"ifv",bradley:"ifv",zbl08:"ifv",lav3:"ifv",stryker:"ifv",pcl181:"artillery",plz05:"artillery",m777:"artillery",m109:"artillery",z9w:"helicopter",z10:"helicopter",z19:"helicopter",apache:"helicopter",viper:"helicopter",littleBird:"helicopter",type625:"airDefense",hq17:"airDefense",pgz09:"airDefense",mshorad:"airDefense",avenger:"airDefense",m163:"airDefense",artillery:"artillery",tank:"tank",ifv:"ifv"};function qe(i){return Gv[i]}function vi(i){const t=i.normalize("NFKC").toLowerCase().replace(/[\s_-]+/g,"");return/^(?:plb|type)?625e?(?!\d)/.test(t)?"type625":/^(?:hq|红旗)17(?!\d)/.test(t)?"hq17":/^(?:pgz|gz)0?9(?!\d)/.test(t)?"pgz09":/mshorad|sgt\.?stout|斯托特/.test(t)?"mshorad":/^(?:an\/?twq1(?!\d)|复仇者)|avenger/.test(t)?"avenger":/^m163(?!\d)/.test(t)?"m163":/^(?:z|wz|直|武直)9w(?!\d)/.test(t)?"z9w":/^(?:z|wz|直|武直)10(?!\d)/.test(t)?"z10":/^(?:z|wz|直|武直)19(?!\d)/.test(t)?"z19":/^ah64(?!\d)|apache|阿帕奇/.test(t)?"apache":/^ah1z(?!\d)|viper|蝰蛇/.test(t)?"viper":/^ah6(?!\d)|littlebird|小鸟/.test(t)?"littleBird":/59式|ztz59|type59/.test(t)?"type59":/15式|ztq15|type15/.test(t)?"type15":/96式|96主战坦克|ztz96|type96/.test(t)?"type96":/99式|ztz99|type99/.test(t)?"type99":/^m10(?!\d)|booker|布克/.test(t)?"booker":/^m1(?:a\d)?(?:sep|主战坦克|tank|$)|abrams|艾布拉姆斯/.test(t)?"abrams":/04a式|zbd04a|^04a$/.test(t)?"zbd04a":/^m2(?:a\d|步兵战车|步战车|ifv|$)|bradley|布拉德利/.test(t)?"bradley":/zbl0?8|08式轮式/.test(t)?"zbl08":/stryker|斯特赖克|^m1126(?!\d)/.test(t)?"stryker":/lav(?:3|iii)/.test(t)?"lav3":/pcl181|181型车载/.test(t)?"pcl181":/plz0?5/.test(t)?"plz05":/^m777(?!\d)/.test(t)?"m777":/m109/.test(t)?"m109":/榴弹炮|自行火炮|howitzer|artillery/.test(t)?"artillery":/坦克|tank/.test(t)?"tank":/步战车|步兵战车|装甲车|战车|ifv/.test(t)?"ifv":t==="步兵"||t==="新兵"||t==="infantry"||t.startsWith("m4a1")?"infantry":"rifleman"}const Wv=["95式步枪列兵","M4A1卡宾枪步兵","59式中型坦克","15式轻型坦克","96主战坦克","99式主战坦克","M10“布克”战车","M1主战坦克","04A式履带步战车","M2步兵战车","PCL-181型车载加榴炮","PLZ-05自行榴弹炮","M777榴弹炮","M109自行榴弹炮","ZBL-08式轮式步兵战车","“斯特赖克”装甲车","直-9W","AH-6 小鸟","直-19","AH-1Z 蝰蛇","直-10","AH-64 阿帕奇","PGZ-09式双管35mm自行高炮","M163 火神防空车","红旗-17防空导弹","AN/TWQ-1 复仇者","625型弹炮结合近程防空系统","M-SHORAD 近程防空系统"],Xv=["阵营","星级","生命","攻击","装甲","射程","飞行高度","射高","防空","攻速","费用","破甲","视野","移动速度","类型","优先攻击","部署时间","备注"],qv=[[0,1,0,0,0,0,1,1,0,1,0,0,1,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1],[1,1,2,3,4,5,3,5,2,2,3,4,2,4,1,1,1,1,3,4,5,5,4,2,5,3,2,4],[20,20,30,33,42,50,31,50,31,31,15,22,14,22,20,20,22,18,26,29,35,36,26,23,28,25,24,28],[3,3,7,8,10,10,8,10,5,5,10,10,8,10,5,5,4,4,6,7,10,11,45,36,52,41,37,45],[2,2,6,6,8,10,6,10,5,5,1,3,1,3,3,3,2,1,3,4,5,6,8,7,9,6,7,8],[2,2,5,5,5,5,5,5,4,4,15,15,12,15,4,4,5,4.5,8,7.5,6.5,7,13,10,15,14,11,13],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,10,10,10,10,10,10,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,10,10,10,10,10,10,10,10,10,10,10,10],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1],[1,1,.5,.5,.5,.5,.5,.5,1,1,.5,.5,.5,.5,1,1,1.15,1.4,.9,.75,.65,.6,1.6,2,1.8,.9,1.3,1.35],[1,1,3,3,4,5,3,5,3,3,3,5,2,5,3,3,3,3,4,4,5,5,4,3,5,4,3,5],[2,2,7,8,10,10,8,10,5,5,8,8,7,8,5,5,4,3,5,6,9,10,16,14,18,16,14,18],[4,4,5,5,5,5,5,5,5,5,4,4,4,4,5,5,7,6.5,9.5,8,7,7.5,13,10,15,14,11,13],[1,1,2.1,2.4,2.1,1.9,2.25,1.9,2.2,2.2,1.35,1.2,1.1,1.2,3.2,3.2,4.2,4.9,4,3.8,3.6,3.3,2.6,2.55,1.9,2.65,1.95,2.3],["兵","兵","甲","甲","甲","甲","甲","甲","甲","甲","甲","甲","甲","甲","甲","甲","空","空","空","空","空","空","甲","甲","甲","甲","甲","甲"],["兵","兵","甲","甲","甲","甲","甲","甲","兵","兵","兵","兵","兵","兵","兵","兵","兵","兵","空","空","甲","甲","空","空","空","空","空","空"],[0,0,0,0,0,0,0,0,0,0,4.5,3,9,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],Be={columns:Wv,rows:Xv,cells:qv},Na="long-eagle-editor-v11",Bc="long-eagle-editor-v10",zc="long-eagle-editor-v9",Oo="long-eagle-editor-v8",Fo="long-eagle-editor-v7",kc="long-eagle-editor-v6",$v="long-eagle-editor-v5",Hc="long-eagle-editor-v4",Vc="long-eagle-editor-v3",Bo="long-eagle-editor-v2",ou="“斯特赖克”装甲车",hl="PGZ-09式双管35mm自行高炮",Gc=["PLZ-05自行榴弹炮","M109自行榴弹炮"],Wc=["ZBL-08式轮式步兵战车",ou],Oa=["59式中型坦克","15式轻型坦克","96主战坦克","M10“布克”战车"],Yv=["PCL-181型车载加榴炮","M777榴弹炮"],Zv=["直-9W","AH-6 小鸟","直-19","AH-1Z 蝰蛇","直-10","AH-64 阿帕奇"],au={[hl]:{hp:100,damage:19},"M163 火神防空车":{hp:96,damage:18},"红旗-17防空导弹":{hp:112,damage:38},"AN/TWQ-1 复仇者":{hp:106,damage:37},"625型弹炮结合近程防空系统":{hp:126,damage:40},"M-SHORAD 近程防空系统":{hp:122,damage:39}},Jv=Object.keys(au),jv={"625型弹炮结合近程防空系统":{stars:4,cost:5,hp:29,damage:46,armor:9,range:13,armorPen:18,visionRange:13},[hl]:{stars:2,cost:3,hp:24,damage:37,armor:7,range:10,attackSpeed:1.8,armorPen:14,visionRange:10},"红旗-17防空导弹":{stars:3,cost:4,hp:26,damage:42,armor:8,range:14.5,attackSpeed:.85,armorPen:16,visionRange:14.5}},Kv={"59式中型坦克":{speed:2},"15式轻型坦克":{hp:35,speed:2},"96主战坦克":{hp:40,speed:2},"99式主战坦克":{speed:2},"M10“布克”战车":{hp:30,speed:2},M1主战坦克:{speed:2},"04A式履带步战车":{hp:30,speed:2},M2步兵战车:{hp:30,speed:2},"PCL-181型车载加榴炮":{speed:1,deploymentTime:5},"PLZ-05自行榴弹炮":{hp:20,speed:1},M777榴弹炮:{stars:3,hp:15,speed:1},M109自行榴弹炮:{hp:20,speed:1},"ZBL-08式轮式步兵战车":{speed:3},"“斯特赖克”装甲车":{speed:3},"AH-6 小鸟":{speed:4.8},"直-19":{visionRange:9},"AH-1Z 蝰蛇":{stars:3,hp:28},"直-10":{hp:34},"AH-64 阿帕奇":{damage:10},"M163 火神防空车":{speed:2.85},"AN/TWQ-1 复仇者":{armor:7,speed:2.35},"M-SHORAD 近程防空系统":{speed:2.15}},lu=new Map([["列兵","95式步枪列兵"],["新兵","M4A1卡宾枪步兵"]]),Nr=5,Zr=5,Ls="星级",ul="飞行高度",Or="射高",dl="防空",bi="类型",Ei="优先攻击",Fr="部署时间";function Fa(i){const t=qe(i);return t==="helicopter"?{pieceType:"空",attackPriority:"兵"}:t==="airDefense"?{pieceType:"甲",attackPriority:"空"}:{pieceType:t==="infantry"?"兵":"甲",attackPriority:t==="tank"?"甲":"兵"}}function cu(i){return qe(i)==="helicopter"?10:0}function fl(i){return Number.isFinite(i)?Math.max(0,Math.min(Nr,i)):0}function pl(i){return Number.isFinite(i)?Math.max(1,Math.min(Zr,Math.trunc(i))):1}function Ba(i){return On(i)==="cost"}const Qv=["阵营","所属阵营","阵营归属","team"];function us(i){return Qv.includes(String(i).trim())}const t_=["移动","移动方向","方向","move"];function hu(i){return t_.includes(String(i).trim())}function e_(){return structuredClone(Be)}function n_(i){for(const[o,a]of[["LAV3装甲车",ou],["GZ-09式双管35mm",hl]]){const l=i.columns.indexOf(o);l>=0&&!i.columns.includes(a)&&(i.columns[l]=a)}const t=i.rows.findIndex(us);if(t>0){const o=i.rows.splice(t,1)[0],a=i.cells.splice(t,1)[0];i.rows.unshift(o),i.cells.unshift(a)}i.rows.some(o=>o.trim()===bi)||(i.rows.push(bi),i.cells.push(i.columns.map(o=>Fa(vi(o)).pieceType))),i.rows.some(o=>o.trim()===Ei)||(i.rows.push(Ei),i.cells.push(i.columns.map(o=>Fa(vi(o)).attackPriority))),i.rows.some(o=>o.trim()===Fr)||(i.rows.push(Fr),i.cells.push(i.columns.map(()=>0)));const e=i.rows.findIndex(o=>On(o)==="stars"),n=i.columns.map((o,a)=>{const l=i.cells[e]?.[a];return l===void 0||l===""?fu(vi(o)):pl(Number(l))});e<0?(i.rows.splice(t>=0?1:0,0,Ls),i.cells.splice(t>=0?1:0,0,n)):i.cells[e]=n;const s=i.rows.findIndex(o=>On(o)==="airDefense"),r=i.columns.map((o,a)=>{const l=i.cells[s]?.[a];return l===void 0||l===""?+(qe(vi(o))==="airDefense"):+(Number(l)===1)});s<0?(i.rows.push(dl),i.cells.push(r)):i.cells[s]=r;for(const o of[ul,Or])i.rows.some(a=>a.trim()===o)||(i.rows.push(o),i.cells.push(i.columns.map((a,l)=>o===Or&&r[l]?10:cu(vi(a)))));for(const[o,a]of i.rows.entries())Ba(a)&&(i.cells[o]=i.cells[o].map(l=>fl(Number(l))));return i}function uu(){for(const i of[Na,Bc,zc,Oo,Fo,kc,$v,Hc,Vc,Bo])try{const t=localStorage.getItem(i);if(!t)continue;const e=JSON.parse(t);if(i_(e)){const n=n_(e);if(i===Na)return n;i===zc||i===Oo?s_(n,i===Oo):i!==Bc&&(a_(n),i===Hc&&Ds(n,Oa),(i===Vc||i===Bo)&&c_(n,i===Bo),i!==Fo&&i!==kc&&l_(n),i!==Fo&&Ds(n,Zv),Ds(n,Jv));for(const[s,r]of Object.entries(Kv))du(n,s,r);return n}}catch{}return e_()}function di(i){try{localStorage.setItem(Na,JSON.stringify(i))}catch{}}function i_(i){if(!i||typeof i!="object")return!1;const t=i;return!Array.isArray(t.columns)||!Array.isArray(t.rows)||!Array.isArray(t.cells)?!1:t.cells.length===t.rows.length}const Br={[Ls]:"stars",生命:"hp",生命值:"hp",血量:"hp",攻击:"damage",攻击力:"damage",装甲:"armor",护甲:"armor",射程:"range",[ul]:"flightAltitude",[Or]:"maxTargetAltitude",[dl]:"airDefense",攻速:"attackSpeed",[Fr]:"deploymentTime",费用:"cost",点数:"cost",行动点:"cost",破甲:"armorPen",穿甲:"armorPen",视野:"visionRange",移动速度:"speed",速度:"speed"};function On(i){const t=i.trim();return us(t)?"team":Br[t]??t}const Gs=new Map(Be.rows.map((i,t)=>[On(i),t]));function s_(i,t){for(const[e,n]of Object.entries(au)){const s=jv[e],r=t?{...s,...n}:s;r&&du(i,e,r)}}function du(i,t,e){const n=i.columns.indexOf(t),s=Be.columns.indexOf(t);if(!(n<0||s<0))for(const[r,o]of Object.entries(e)){const a=Gs.get(r),l=i.rows.findIndex(c=>On(c)===r);l<0||a===void 0||Number(i.cells[l]?.[n])!==o||(i.cells[l][n]=Be.cells[a][s])}}const r_=Be.cells[Gs.get("stars")],o_=new Map(Be.columns.map((i,t)=>[vi(i),Number(r_[t])]));function fu(i){return o_.get(i)??1}function a_(i){const t=new Set(i.rows.map(On));t.has("team")||(i.rows.unshift("阵营"),i.cells.unshift(i.columns.map(()=>0)));const e=Be.rows.filter(s=>Br[s]&&!t.has(On(s)));if(e.length===0)return;const n=i.columns.map((s,r)=>pu(i,r));for(const s of e){const r=Br[s];i.rows.push(s),i.cells.push(n.map(o=>{const a=o[r];return typeof a=="boolean"?Number(a):a??0}))}}function Ds(i,t){const e=i.rows.map(On);for(const[n,s]of Be.columns.entries()){if(!t.includes(s)||i.columns.includes(s))continue;const r=Be.columns.slice(n+1).find(a=>i.columns.includes(a)),o=r===void 0?i.columns.length:i.columns.indexOf(r);i.columns.splice(o,0,s);for(const[a,l]of i.cells.entries()){const c=e[a],h=Gs.get(c),u=c===bi||c===Ei?"":0;for(;l.length<o;)l.push(u);l.splice(o,0,h===void 0?u:Be.cells[h][n])}}}function l_(i){for(const[n,s]of i.columns.entries()){const r=lu.get(s);r&&!i.columns.includes(r)&&(i.columns[n]=r)}const t="15式轻型坦克",e=i.columns.indexOf(t);if(e>=0){const n=Be.columns.indexOf(t);for(const s of[bi,Ei]){const r=i.rows.findIndex(a=>a.trim()===s),o=Gs.get(s);r>=0&&o!==void 0&&i.cells[r][e]===""&&(i.cells[r][e]=Be.cells[o][n])}}Ds(i,Yv),i.rows.some(n=>n.trim()==="备注")||(i.rows.push("备注"),i.cells.push(i.columns.map(()=>0)))}function c_(i,t){const e=["列兵",t?"步兵":"新兵","99式主战坦克","M1主战坦克","04A式履带步战车","M2步兵战车"];t||e.push(...Gc);const n=t?{hp:[10,10,50,50,30,30],damage:[3,3,9,9,5,5],armor:[0,0,10,10,5,5],armorPen:[0,0,11,11,6,6]}:{armor:[0,0,10,10,5,5,3,3],armorPen:[0,0,10,10,5,5,5,5]},s=i.rows.findIndex(us),r=t?i.columns.findIndex((a,l)=>a==="步兵"&&Number(i.cells[s]?.[l])===1):-1;i.columns.forEach((a,l)=>{const c=e.indexOf(a),h=l===r&&!i.columns.includes("新兵")?"新兵":a,u=Be.columns.indexOf(lu.get(h)??h);c<0||u<0||(i.columns[l]=h,i.rows.forEach((f,d)=>{const g=On(f),v=Gs.get(g),m=n[g]?.[c];v!==void 0&&m!==void 0&&String(i.cells[d][l])===String(m)&&(i.cells[d][l]=Be.cells[v][u])}))});const o=t?[...Gc,...Wc,...Oa]:[...Wc,...Oa];Ds(i,o)}function h_(i){const t=i.rows.findIndex(us),e={ally:[],enemy:[]};return i.columns.forEach((n,s)=>{const r=pu(i,s);(t>=0?Number(i.cells[t]?.[s]??0):0)===0?e.ally.push(r):e.enemy.push(r)}),e}function pu(i,t){const e={};i.rows.forEach((g,v)=>{if(us(g))return;const m=Br[String(g).trim()];if(m){const p=i.cells[v]?.[t];if((m==="flightAltitude"||m==="maxTargetAltitude"||m==="stars"||m==="airDefense")&&(p===void 0||p===""))return;const y=Number(p??0);e[m]=Number.isFinite(y)?y:0}});const n=i.rows.findIndex(hu),s=n>=0?Number(i.cells[n]?.[t]??0):void 0,r=i.columns[t]??"兵种",o=vi(r),a=qe(o)!=="infantry",l=cu(o),c=Math.max(0,e.flightAltitude??l),h=e.airDefense===void 0?qe(o)==="airDefense":e.airDefense===1,u=Fa(o),f=i.rows.findIndex(g=>g.trim()===bi),d=i.rows.findIndex(g=>g.trim()===Ei);return{id:r,name:r,cost:fl(e.cost??1),stars:e.stars===void 0?fu(o):pl(e.stars),hp:Math.max(1,e.hp??10),damage:Math.max(0,e.damage??1),armor:Math.max(0,e.armor??0),armorPen:Math.max(0,e.armorPen??0),range:Math.max(.5,e.range??1.5),flightAltitude:c,maxTargetAltitude:Math.max(0,e.maxTargetAltitude??(h?10:l)),airDefense:h,attackSpeed:Math.max(.1,e.attackSpeed??1),deploymentTime:Math.max(0,e.deploymentTime??0),visionRange:Math.max(1,e.visionRange??5),pieceType:f<0?u.pieceType:String(i.cells[f]?.[t]??"").trim(),attackPriority:d<0?u.attackPriority:String(i.cells[d]?.[t]??"").trim(),model:o,scale:(a?1:.95)*.7,speed:Math.max(.2,e.speed??(a?1.8:2.6)),flying:c>0,moveDir:s}}function u_(i){return JSON.stringify(i,null,2)}const d_={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function Ze(i){return i.replace(/[&<>"']/g,t=>d_[t]??t)}const ml=1e3,tn={startLevel:1,maxLevel:Zr,upgradeCost:5},Te=2,mu=32,gu=36,Rn={small:{name:"小型",width:mu*Te,depth:gu*Te,townRows:1,townColumns:3,siteVision:10,elixirCap:10},medium:{name:"中型",width:48*Te,depth:54*Te,townRows:2,townColumns:3,siteVision:15,elixirCap:20},large:{name:"大型",width:72*Te,depth:80*Te,townRows:3,townColumns:4,siteVision:20,elixirCap:30}};function zr({width:i,depth:t}){return Math.max(i/mu,t/gu)}const In={start:5,regenPerSec:.2,bonusPerTown:.1};function vu(i,t,e,n){const s=In.regenPerSec*(1+e);return Math.min(n,i+s*t)}const f_={ally:15087942,enemy:3835647},ts={siteRadius:2.25,townEngageDistance:5,townStageTime:10},yi={maxChase:10,spawnProtection:1,minPenetrationMultiplier:.5,maxPenetrationMultiplier:2},_u=8,qi=2;let xu=[],yu=[];function Mu(){const i=uu(),t=h_(i);xu=t.ally,yu=t.enemy}Mu();function p_(){Mu()}function Jr(i){return i==="ally"?xu:yu}function za(i,t){return Jr(i).find(e=>e.id===t)}const Jn=24e3,te=(i,t,e,n,s=0)=>({pitch:[i,t],duration:e,volume:n,delay:s}),Ve=(i,t,e,n,s=0)=>({band:[i,t],duration:e,volume:n,delay:s}),m_={ui:[te(630,470,.055,.21),Ve(900,3500,.025,.1)],deploy:[te(330,250,.13,.32),te(495,510,.18,.21,.07),Ve(230,1700,.075,.22)],start:[te(294,294,.19,.27),te(392,392,.22,.25,.08),te(587,588,.31,.2,.18)],infantryShot:[Ve(520,7200,.085,.85),te(190,105,.06,.24)],vehicleShot:[Ve(160,5e3,.15,.72),te(146,49,.18,.53),Ve(210,2200,.095,.18,.043)],tankShot:[Ve(80,4e3,.24,.71),te(98,38,.28,.62),Ve(100,1700,.13,.26,.062)],artilleryShot:[te(88,29,.43,.62),Ve(52,3300,.39,.77),Ve(80,800,.24,.28,.11)],infantryImpact:[Ve(760,4700,.09,.45),te(660,410,.068,.14)],vehicleImpact:[Ve(290,2900,.13,.48),te(190,92,.12,.32)],heavyImpact:[Ve(190,2700,.22,.55),te(120,39,.25,.56),Ve(300,4400,.1,.24,.047)],neutral:[te(392,380,.17,.23),te(294,284,.23,.2,.1)],capture:[te(392,400,.2,.24),te(494,494,.24,.24,.07),te(659,668,.34,.2,.14)],loseSite:[te(360,325,.2,.23),te(249,220,.3,.25,.09)],victory:[te(330,330,.22,.23),te(392,392,.24,.23,.12),te(523,523,.51,.26,.25),te(659,659,.42,.19,.29),te(784,784,.36,.16,.34)],defeat:[te(392,385,.24,.26),te(294,292,.27,.24,.13),te(233,220,.51,.27,.26),te(165,155,.46,.19,.3)]};function g_(i){const t=m_[i],e=Math.max(...t.map(({delay:r,duration:o})=>Math.round(r*Jn)+Math.ceil(o*Jn))),n=new Float32Array(e);t.forEach((r,o)=>{const a=Math.round(r.delay*Jn),l=Math.ceil(r.duration*Jn),c=("pitch"in r?.006:.002)*Jn,h=v_(r,o);for(let u=0;u<l;u++){const f=u/(l-1),d=Math.min(1,u/c)*(1-f)**2*r.volume;n[a+u]+=h()*d}});let s=0;for(const r of n)s=Math.max(s,Math.abs(r));if(s>.94)for(let r=0;r<n.length;r++)n[r]*=.94/s;return n}function v_(i,t){const e=2*Math.PI/Jn;if("pitch"in i){const[l,c]=i.pitch,h=(c/l)**(1/(i.duration*Jn));let u=l*e,f=0;return()=>(f+=u,u*=h,.82*Math.sin(f)+.14*Math.sin(f*2)+.04*Math.sin(f*3))}const n=1-Math.exp(-i.band[1]*e),s=1-Math.exp(-i.band[0]*e);let r=6803767^Math.imul(t+1,2777983),o=0,a=0;return()=>{r^=r<<13,r^=r>>>17,r^=r<<5;const l=(r>>>0)/2147483648-1;return o+=(l-o)*n,a+=(l-a)*s,o-a}}const Xc=.48,Su="dragon-eagle-audio-muted",__={ui:.038,signal:0,shot:.082,impact:.09},x_={infantry:"infantryShot",ifv:"vehicleShot",tank:"tankShot",artillery:"artilleryShot",helicopter:"vehicleShot",airDefense:"vehicleShot"},y_={infantry:"infantryImpact",ifv:"vehicleImpact",tank:"heavyImpact",artillery:"heavyImpact",helicopter:"vehicleImpact",airDefense:"heavyImpact"};function M_(){try{return localStorage.getItem(Su)==="1"}catch{return!1}}class S_{mutedState=M_();context;mixer;master;resuming=!1;pending;buffers=new Map;last={ui:-1/0,signal:-1/0,shot:-1/0,impact:-1/0};combatVoices=0;get muted(){return this.mutedState}setMuted(t){this.mutedState=t,t&&(this.pending=void 0);try{localStorage.setItem(Su,t?"1":"0")}catch{}this.context&&this.master&&this.master.gain.setTargetAtTime(t?0:Xc,this.context.currentTime,.012),t||this.unlock()}unlock(){if(!this.mutedState)try{if(!this.context){const e=window.AudioContext??window.webkitAudioContext;if(!e)return;const n=new e,s=n.createDynamicsCompressor(),r=n.createGain();s.threshold.value=-15,s.ratio.value=6,r.gain.value=Xc,s.connect(r),r.connect(n.destination),this.context=n,this.mixer=s,this.master=r}const t=this.context;if(t.state==="running"||t.state==="closed"||this.resuming)return;this.resuming=!0,t.resume().then(()=>{const e=this.pending;this.pending=void 0,this.resuming=!1,e&&this.play(e.effect,e.channel)},()=>{this.pending=void 0,this.resuming=!1})}catch{this.resuming=!1}}shot(t){this.play(x_[t],"shot")}impact(t){this.play(y_[t],"impact")}play(t,e="signal"){const n=this.context;if(this.mutedState||!n||!this.mixer)return;const s=e==="shot"||e==="impact";if(n.state!=="running"){this.resuming&&!s&&(this.pending={effect:t,channel:e});return}const r=n.currentTime;if(r-this.last[e]<__[e]||s&&this.combatVoices>=7)return;let o=this.buffers.get(t);if(!o){const l=g_(t);o=n.createBuffer(1,l.length,Jn),o.copyToChannel(l,0),this.buffers.set(t,o)}const a=n.createBufferSource();a.buffer=o,s&&(a.playbackRate.value=.94+Math.random()*.12,this.combatVoices++),a.connect(this.mixer),a.onended=()=>{a.disconnect(),s&&this.combatVoices--},this.last[e]=r,a.start()}}class b_{map=new Map;on(t,e){return this.map.has(t)||this.map.set(t,new Set),this.map.get(t).add(e),()=>this.map.get(t)?.delete(e)}emit(t,e){this.map.get(t)?.forEach(n=>n(e))}}const qc=4,$c=8,E_=500,Yc=50,w_=Math.PI/4;function zo(i){return i.shiftKey||i.ctrlKey||i.altKey||i.metaKey}class T_{camera;target=new L;distance=49;azimuth=Math.PI;teamAzimuth=Math.PI;elevation=1.05;minDistance=12;maxDistance=60;minElevation=.35;maxElevation=1.45;coarsePointer;lastPointerWasTouch=!1;mouse=null;touches=new Map;touchTap=null;touchPair=null;multiTouchGesture=!1;constructor(t,e){this.camera=new je(Yc,1,.1,200),this.coarsePointer=t.ownerDocument.defaultView.matchMedia("(pointer: coarse)"),t.ownerDocument.addEventListener("pointerdown",s=>{s.pointerType==="touch"&&!s.isPrimary&&this.touches.size>0&&(this.touchTap=null,this.multiTouchGesture=!0)},{capture:!0}),t.addEventListener("pointerdown",s=>{if(s.pointerType!=="touch"&&s.button!==0&&s.button!==2)return;t.setPointerCapture(s.pointerId);const r={x:s.clientX,y:s.clientY},o=this.touchView;this.lastPointerWasTouch=s.pointerType==="touch",o!==this.touchView&&(this.update(),this.camera.updateMatrixWorld()),s.pointerType==="touch"?(this.touchTap=this.touches.size===0&&s.isPrimary?{...r,id:s.pointerId,startedAt:s.timeStamp}:null,this.touches.set(s.pointerId,r),(!s.isPrimary||this.touches.size>1)&&(this.multiTouchGesture=!0),this.touches.size===2&&this.updatePinch()):(s.button===0||s.button===2)&&(this.mouse={...r,id:s.pointerId,button:s.button,dragging:!1,canDeploy:s.button===0&&!zo(s)})}),t.addEventListener("pointermove",s=>{if(s.pointerType==="touch"){this.moveTouch(s.pointerId,{x:s.clientX,y:s.clientY});return}const r=this.mouse;if(r?.id!==s.pointerId)return;const o=r.button===0?1:2;if((zo(s)||s.buttons!==o)&&(r.canDeploy=!1),s.buttons!==o)return;const a=s.clientX-r.x,l=s.clientY-r.y;!r.dragging&&Math.hypot(a,l)<=qc||(r.dragging=!0,r.canDeploy=!1,r.x=s.clientX,r.y=s.clientY,r.button===0&&s.shiftKey&&!this.touchView?this.rotate(a,l):this.pan(r.button===0?-a:a,l))});const n=s=>{const r=this.mouse;if(r?.id===s.pointerId){this.mouse=null,s.type==="pointerup"&&s.button===0&&r.canDeploy&&!zo(s)&&Math.hypot(s.clientX-r.x,s.clientY-r.y)<=qc&&e(r.x,r.y);return}if(!this.touches.has(s.pointerId))return;this.updatePinch(),this.touches.delete(s.pointerId),this.touches.size===0&&(this.multiTouchGesture=!1),this.touchPair=null,this.updatePinch();const o=this.touchTap;this.touchTap=null,s.type==="pointerup"&&o?.id===s.pointerId&&s.timeStamp-o.startedAt<=E_&&Math.hypot(s.clientX-o.x,s.clientY-o.y)<=$c&&e(o.x,o.y)};t.addEventListener("pointerup",n),t.addEventListener("pointercancel",n),t.addEventListener("lostpointercapture",n),t.addEventListener("wheel",s=>{s.preventDefault(),this.mouse&&(this.mouse.canDeploy=!1),this.zoom(1+s.deltaY*42e-5)},{passive:!1}),t.addEventListener("contextmenu",s=>s.preventDefault())}get touchView(){return this.coarsePointer.matches||this.lastPointerWasTouch}get viewAzimuth(){return this.touchView?this.teamAzimuth:this.azimuth}moveTouch(t,e){const n=this.touches.get(t);if(n){if(this.touches.size===1&&!this.multiTouchGesture){if(this.touchTap&&Math.hypot(e.x-this.touchTap.x,e.y-this.touchTap.y)<=$c)return;this.touchTap=null,this.pan(n.x-e.x,e.y-n.y)}this.touches.set(t,e)}}updatePinch(){const[t,e]=this.touches.values();if(!t||!e)return;const[n,s]=this.touchPair??[t,e];if(this.touchPair=[t,e],t===n&&e===s)return;const r=Math.hypot(t.x-e.x,t.y-e.y),o=Math.hypot(n.x-s.x,n.y-s.y);r>0&&o>0&&this.zoom(o/r)}rotate(t,e){this.azimuth-=t*.008,this.elevation=xi.clamp(this.elevation+e*.004,this.minElevation,this.maxElevation)}pan(t,e){const n=this.distance*.0012,s=this.viewAzimuth,r=Math.cos(s),o=Math.sin(s);this.target.x+=(t*r-e*o)*n,this.target.z-=(t*o+e*r)*n}zoom(t){this.distance=xi.clamp(this.distance*t,this.minDistance,this.maxDistance)}faceTeam(t,e){const n=zr(e);this.teamAzimuth=t==="ally"?Math.PI:0,this.azimuth=this.teamAzimuth,this.distance=49*n,this.maxDistance=60*n,this.camera.far=200*n,this.camera.updateProjectionMatrix(),this.elevation=1.05,this.focusOn({x:0,z:(t==="ally"?-1:1)*e.depth*.225})}focusOn({x:t,z:e}){this.target.set(t,0,e),this.update(),this.camera.updateMatrixWorld()}resize(t){this.camera.aspect=t;const e=xi.degToRad(Yc/2);this.camera.fov=2*xi.radToDeg(Math.atan(Math.tan(e)*Math.max(1,.95/t))),this.camera.updateProjectionMatrix()}update(){this.updatePinch();const t=this.viewAzimuth,e=this.touchView?w_:this.elevation,n=new L(this.target.x+this.distance*Math.sin(t)*Math.cos(e),this.target.y+this.distance*Math.sin(e),this.target.z+this.distance*Math.cos(t)*Math.cos(e));this.camera.position.copy(n),this.camera.lookAt(this.target)}raycastToGround(t,e,n){const s=n.getBoundingClientRect(),r=new tt((t-s.left)/s.width*2-1,-((e-s.top)/s.height)*2+1),o=new Vv;this.camera.updateMatrixWorld(),o.setFromCamera(r,this.camera);const a=new Yn(new L(0,1,0),0),l=new L;return o.ray.intersectPlane(a,l)?l:null}}class A_{categories=[];register(t,e,n){this.categories.push({key:t,name:e,pieces:n})}get(t,e){return this.categories.find(n=>n.key===t)?.pieces.find(n=>n.id===e)}getById(t){for(const e of this.categories){const n=e.pieces.find(s=>s.id===t);if(n)return n}}list(t){return t?this.categories.find(e=>e.key===t)?.pieces??[]:this.categories.flatMap(e=>e.pieces)}update(t,e,n){const s=this.get(t,e);return s?(Object.assign(s,n),!0):!1}remove(t,e){const n=this.categories.find(r=>r.key===t);if(!n)return!1;const s=n.pieces.findIndex(r=>r.id===e);return s<0?!1:(n.pieces.splice(s,1),!0)}toArray(){return this.categories}toJSON(){return JSON.stringify(this.categories)}}const jr=new A_;jr.register("unit","兵种",[{id:"soldier",name:"小兵",icon:"shield",category:"unit",desc:"基础近战单位",cost:2,hp:300,damage:30,speed:2.6,range:1.5,attackCooldown:1.1,flying:!1,scale:.9,color:448160}]);jr.register("building","据点",[{id:"main-base",name:"主基地",icon:"flag",category:"building",mainBase:!0,hp:ml,damage:0,range:0,attackCooldown:0,scale:1},{id:"flag-small",name:"城镇",icon:"town",category:"building",hp:900,damage:0,range:0,attackCooldown:0,scale:1}]);jr.register("projectile","弹道",[{id:"arrow",name:"箭矢",icon:"bow",category:"projectile",speed:8,damage:30,scale:.09,color:16765286}]);function Je(i,t){return(i.x-t.x)**2+(i.z-t.z)**2}function R_({x:i,z:t},e){return Math.abs(i)<=e.width/2&&Math.abs(t)<=e.depth/2}function ka({x:i,z:t},e,n){const s=n.width/2-e,r=n.depth/2-e;return{x:Math.max(-s,Math.min(s,i)),z:Math.max(-r,Math.min(r,t))}}function Cr(i,t,e){return Je(i,e.pos)<(t+e.radius)**2}const C_=[25,-25,50,-50,75,-75,100,-100,125,-125].map(i=>{const t=i*Math.PI/180;return{cos:Math.cos(t),sin:Math.sin(t)}});function ko(i,t,e,n,s,r){const{x:o,z:a}=i.pos,l=r.width/2-i.radius,c=r.depth/2-i.radius;let h=n;t!==0&&(h=Math.min(h,(t>0?l-o:-l-o)/t)),e!==0&&(h=Math.min(h,(e>0?c-a:-c-a)/e));for(const u of s){if(u===i)continue;const f=u.pos.x-o,d=u.pos.z-a,g=f*t+d*e;if(g<=0)continue;const v=f*e-d*t,m=i.radius+u.radius;Math.abs(v)>=m||(h=Math.min(h,g-Math.sqrt(m**2-v**2)-.002))}return Math.max(0,h)}function P_(i,t,e,n,s,{waitAtBlockedGoal:r=!0,detourSide:o=1}={}){const a=t.x-i.pos.x,l=t.z-i.pos.z,c=Math.hypot(a,l);if(c===0||e<=0)return;const h=a/c,u=l/c,f=Math.min(e,c),d=Math.min(c,Math.max(f,.85+i.radius)),g=ko(i,h,u,d,n,s);if(g>=d-1e-8){f===c?(i.pos.x=t.x,i.pos.z=t.z):(i.pos.x+=h*f,i.pos.z+=u*f);return}if(r){const v=n.filter(m=>m!==i&&Cr(t,i.radius,m));if(v.length>0&&g>=ko(i,h,u,d,v,s)-1e-8){i.pos.x+=h*Math.min(f,g),i.pos.z+=u*Math.min(f,g);return}}for(const{cos:v,sin:m}of C_){const p=m*o,y=h*v-u*p,_=h*p+u*v;if(!(ko(i,y,_,d,n,s)<d-1e-8)){i.pos.x+=y*f,i.pos.z+=_*f;return}}i.pos.x+=h*Math.min(f,g),i.pos.z+=u*Math.min(f,g)}function Kr(i,t=!1){const e=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},o={},a=i[0].morphTargetsRelative,l=new Me;let c=0;for(let h=0;h<i.length;++h){const u=i[h];let f=0;if(e!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const d in u.attributes){if(!n.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+d+'" attribute exists among all geometries, or in none of them.'),null;r[d]===void 0&&(r[d]=[]),r[d].push(u.attributes[d]),f++}if(f!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const d in u.morphAttributes){if(!s.has(d))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;o[d]===void 0&&(o[d]=[]),o[d].push(u.morphAttributes[d])}if(t){let d;if(e)d=u.index.count;else if(u.attributes.position!==void 0)d=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,d,h),c+=d}}if(e){let h=0;const u=[];for(let f=0;f<i.length;++f){const d=i[f].index;for(let g=0;g<d.count;++g)u.push(d.getX(g)+h);h+=i[f].attributes.position.count}l.setIndex(u)}for(const h in r){const u=Zc(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(const h in o){const u=o[h][0].length;if(u===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let f=0;f<u;++f){const d=[];for(let v=0;v<o[h].length;++v)d.push(o[h][v][f]);const g=Zc(d);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(g)}}return l}function Zc(i){let t,e,n,s=-1,r=0;for(let c=0;c<i.length;++c){const h=i[c];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*e}const o=new t(r),a=new Qe(o,e,n);let l=0;for(let c=0;c<i.length;++c){const h=i[c];if(h.isInterleavedBufferAttribute){const u=l/e;for(let f=0,d=h.count;f<d;f++)for(let g=0;g<e;g++){const v=h.getComponent(f,g);a.setComponent(f+u,g,v)}}else o.set(h.array,l);l+=h.count*e}return s!==void 0&&(a.gpuType=s),a}const bu="muzzle",Eu="artillery-barrel",wu=-.08,L_=-.54,Tu="main-rotor",Au="tail-rotor",Ru="air-defense-turret";class pe{groups=new Map;add(t,e,[n,s,r]){e.translate(n,s,r);const o=this.groups.get(t)??[];o.push(e),this.groups.set(t,o)}box(t,e,n,s=0){this.add(t,new Fe(...e).rotateX(s),n)}sphere(t,e,n){this.add(t,new ni(1,16,10).scale(...e),n)}tube(t,e,n,s,r=e){const o=new L(...n),a=new L(...s),l=a.clone().sub(o),c=new An(r,e,l.length(),12),h=new cs().setFromUnitVectors(new L(0,1,0),l.normalize());c.applyQuaternion(h),this.add(t,c,o.lerp(a,.5).toArray())}armor(t,e,n,s,r){const o=new Fe(2,2,2),a=o.getAttribute("position");for(let l=0;l<a.count;l++){const c=a.getY(l)>0,[h,u,f]=c?n:e;a.setXYZ(l,a.getX(l)*h/2,c?r:s,a.getZ(l)>0?f:u)}o.computeVertexNormals(),this.add(t,o,[0,0,0])}build(t){const e=new De;for(const[n,s]of this.groups){const r=Kr(s);for(const l of s)l.dispose();const o=new We({color:n,roughness:.74,...D_.get(n)}),a=new he(r,o);a.castShadow=!0,a.receiveShadow=!0,e.add(a)}if(t){const n=new ge;n.name=bu,n.position.set(...t),e.add(n)}return e}}const Kt=2370603,Z=4279113,ae=3759717,Cu=7443610,Ts=14000510,Fn=16769703,D_=new Map([[Kt,{roughness:.94}],[Z,{roughness:.55,metalness:.24}],[ae,{roughness:.28,metalness:.1}],[Cu,{roughness:.32,metalness:.08}],[Fn,{roughness:.44,emissive:Fn,emissiveIntensity:.12}],[Ts,{roughness:.91}]]);function I_(i,t){const e=new pe,n=t?9602914:6915174,s=t?6379587:4609863,r=t?12101756:10202488;for(const o of[-1,1]){const a=o*.095,l=o*.055;e.box(Kt,[.135,.095,.24],[a,.057,l+.04]),e.box(Z,[.146,.028,.25],[a,.022,l+.04]),e.tube(n,.068,[a,.095,l],[a,.4,0],.087),e.box(s,[.12,.105,.063],[a,.22,l+.052]),e.box(r,[.103,.04,.035],[a,.255,l+.075]),e.box(Z,[.095,.023,.032],[a,.06,l+.147]),e.box(s,[.029,.133,.068],[o*.157,.285,l]),e.sphere(n,[.095,.105,.095],[o*.208,.622,0]),e.box(i,[.025,.069,.091],[o*.284,.644,.008]),e.box(r,[.05,.105,.019],[o*.105,.615,.153],-.2)}e.armor(n,[.29,-.105,.105],[.38,-.125,.125],.34,.66),e.box(s,[.31,.225,.084],[0,.525,.12]),e.box(Kt,[.315,.045,.24],[0,.365,0]),e.box(Z,[.066,.045,.026],[0,.369,.128]);for(const o of[-.1,0,.1])e.box(r,[.074,.113,.055],[o,.471,.167]),e.box(s,[.078,.028,.062],[o,.514,.175]),e.box(Z,[.024,.019,.012],[o,.497,.207]);e.box(s,[.255,.27,.17],[0,.522,-.172]),e.box(r,[.22,.075,.05],[0,.601,-.258]),e.box(i,[.097,.045,.019],[0,.59,-.285]);for(const o of[-1,1])e.box(r,[.044,.153,.028],[o*.086,.514,-.267]),e.box(Z,[.048,.031,.028],[o*.086,.481,-.276]);if(e.sphere(Ts,[.157,.167,.139],[0,.787,.012]),e.sphere(s,[.181,.119,.17],[0,.891,-.008]),e.sphere(n,[.174,.097,.171],[0,.924,-.01]),e.box(s,[.29,.041,.18],[0,.849,.082]),t){e.box(s,[.245,.072,.037],[0,.872,.153]);for(const o of[-.056,.056])e.box(ae,[.094,.048,.026],[o,.872,.174]),e.box(Cu,[.065,.01,.008],[o,.885,.188])}else e.box(r,[.181,.027,.06],[0,.872,.144]),e.box(s,[.082,.049,.018],[0,.921,.159]),e.box(i,[.042,.026,.012],[0,.923,.173]);for(const o of[-1,1])e.box(Kt,[.032,.086,.092],[o*.154,.809,-.021]),e.sphere(Z,[.019,.024,.012],[o*.06,.794,.142]);return e.sphere(Ts,[.042,.038,.039],[0,.752,.14]),e.tube(n,.063,[.22,.602,.02],[.24,.47,.134]),e.tube(n,.055,[.24,.47,.134],[.135,.535,.239]),e.tube(n,.062,[-.21,.6,.025],[-.22,.479,.15]),e.tube(n,.053,[-.22,.479,.15],[.096,.544,.32]),e.sphere(Ts,[.051,.047,.056],[.135,.54,.234]),e.sphere(Ts,[.052,.041,.06],[.102,.544,.323]),e.box(Z,[.073,.082,.29],[.151,.586,.21]),e.box(Kt,[.081,.063,t?.18:.12],[.151,.584,.05]),e.box(t?Z:s,[.073,.063,.136],[.151,.579,.355]),e.box(Kt,[.052,.109,.045],[.151,.507,t?.243:.164],-.18),e.tube(Z,.02,[.151,.585,.39],[.151,.585,t?.56:.51]),e.tube(Kt,.029,[.151,.585,t?.528:.478],[.151,.585,t?.57:.52]),e.box(Kt,[.049,.034,.18],[.151,.642,.212]),e.box(t?ae:Z,[.047,.046,t?.09:.051],[.151,.663,.238]),e.build([.151,.585,t?.57:.52])}function Ws(i,t,e,n,s,r){for(const o of[-1,1]){const a=o*.365;i.box(Kt,[.22,.229,e],[a,.169,0]);for(const l of[-e/2,e/2])i.tube(Kt,.123,[a-.11,.166,l],[a+.11,.166,l]);for(let l=0;l<t;l++){const c=e*(l/(t-1)-.5);i.tube(Z,.093,[a,.148,c],[o*.488,.148,c]),i.tube(s,.062,[o*.487,.148,c],[o*.501,.148,c]),i.tube(Kt,.027,[o*.501,.148,c],[o*.509,.148,c])}for(let l=0;l<16;l++){const c=e*(l/15-.5);i.box(Z,[.06,.025,.027],[o*.456,.058,c]),i.box(Z,[.226,.018,.024],[a,.287,c])}for(let l=0;l<4;l++){const c=e*((l+.5)/4-.5);i.box(l%2===0?n:s,[.08,.103,e/4-.015],[o*.466,.305,c]),i.box(Z,[.012,.028,.044],[o*.506,.337,c])}i.box(n,[.035,.022,e*.91],[o*.49,.357,0]),i.box(r,[.016,.052,.13],[o*.508,.312,.12])}}function Ti(i,t,e,n,s){for(const r of[-1,1])i.box(Z,[.135,.087,.089],[r*.347,.37,e]),i.box(Fn,[.08,.035,.02],[r*.347,.38,e+.051]),i.box(Z,[.058,.048,.068],[r*.195,.367,e-.055]),i.box(s,[.038,.016,.072],[r*.195,.399,e-.055]),i.box(Kt,[.11,.022,.27],[r*.243,n+.012,t]),i.box(s,[.12,.02,.024],[r*.243,n+.026,t]);for(let r=1;r<=4;r++)for(const o of[-1,1])i.box(s,[.115,.018,.014],[o*.243,n+.026,t-r*.043])}function vn(i,t,e,n,s,r){i.tube(Kt,r,[t,e,n],[t,e+.028,n]),i.tube(s,r*.86,[t,e+.029,n],[t,e+.053,n]),i.box(Z,[r,.025,.025],[t,e+.064,n-r*.33])}function ii(i,t,e,n){i.tube(Z,.028,[t,e,n],[t,e+.09,n]),i.tube(Kt,.011,[t,e+.09,n],[t+.025,e+.37,n-.045],.006)}function U_(i,t){const e=new pe,n=t?10457189:6586467,s=t?12889465:8689007,r=t?8286804:5401433;if(Ws(e,t?7:6,1.14,n,s,i),e.armor(r,[.75,-.71,.65],[.85,-.73,.79],.13,.29),e.armor(n,[.92,-.74,.81],[.85,-.69,.53],.285,.49),e.box(s,[.78,.032,.25],[0,.477,.56],-.43),Ti(e,-.52,.662,.49,s),e.tube(Z,.287,[0,.479,-.038],[0,.54,-.038]),t){e.armor(r,[.69,-.53,.34],[.84,-.58,.325],.52,.625),e.armor(n,[.86,-.58,.37],[.73,-.52,.17],.62,.79),e.box(s,[.71,.046,.3],[0,.724,-.57]),e.box(Z,[.64,.025,.113],[0,.758,-.677]);for(const a of[-.25,-.15,-.05,.05,.15,.25])e.box(s,[.029,.025,.106],[a,.777,-.677]);for(const a of[-1,1])e.box(r,[.063,.064,.31],[a*.35,.732,-.49]),e.box(s,[.035,.021,.27],[a*.389,.759,-.49])}else{e.armor(r,[.65,-.4,.36],[.77,-.42,.43],.52,.64),e.armor(n,[.76,-.42,.43],[.59,-.36,.23],.63,.79);for(const a of[-.29,-.19,.19,.29])e.box(s,[.088,.065,.128],[a,.709,.325],-.47);for(const a of[-1,1])e.box(r,[.1,.053,.21],[a*.322,.776,-.027]),e.box(s,[.06,.021,.155],[a*.343,.807,-.026]);e.box(r,[.43,.08,.116],[0,.65,-.455])}vn(e,-.185,.79,-.12,s,.098),vn(e,.167,.79,-.13,n,.087),e.box(Z,[.089,.106,.105],[.21,.821,.085]),e.box(ae,[.06,.048,.025],[.21,.827,.145]),e.box(Z,[.19,.028,.13],[.02,.795,-.375]);for(const a of[-.415,-.375,-.335])e.box(s,[.147,.018,.014],[.02,.816,a]);ii(e,-.26,.77,-.39),ii(e,.29,.75,t?-.52:-.33),e.box(i,[.18,.024,.09],[0,.796,-.26]),e.box(r,[.19,.145,.135],[0,.665,.375]),e.tube(Z,.061,[0,.68,.4],[0,.68,.58],.046),e.tube(n,.043,[0,.68,.57],[0,.68,1.28],.032);const o=t?.77:.94;return e.tube(r,.059,[0,.68,o],[0,.68,o+.15],.047),e.tube(Z,.037,[0,.68,1.245],[0,.68,1.29]),e.tube(Kt,.021,[0,.68,1.29],[0,.68,1.296]),e.build([0,.68,1.296])}const N_={type59:{hull:7240016,trim:10726520,panel:5267266,wheels:5,span:1.04,roof:.46,turretWidth:.66,turretTop:.76,turretRear:-.36,muzzle:1.18},type15:{hull:7834994,trim:11583131,panel:5270364,wheels:6,span:1,roof:.43,turretWidth:.61,turretTop:.69,turretRear:-.4,muzzle:1.21},type96:{hull:5533532,trim:8887938,panel:3952969,wheels:6,span:1.15,roof:.49,turretWidth:.78,turretTop:.77,turretRear:-.45,muzzle:1.31},booker:{hull:10587754,trim:13351829,panel:7825487,wheels:6,span:1.11,roof:.47,turretWidth:.76,turretTop:.78,turretRear:-.55,muzzle:1.24}};function O_(i,t){const e=new pe,{hull:n,trim:s,panel:r,wheels:o,span:a,roof:l,turretWidth:c,turretTop:h,turretRear:u,muzzle:f}=N_[t],d=a/2,g=t==="type59";Ws(e,o,a,n,s,i),e.armor(r,[.75,-d-.12,d+.08],[.87,-d-.16,d+.16],.13,.29),e.armor(n,[.91,-d-.16,d+.17],[.84,-d-.12,d-.06],.28,l),Ti(e,-d+.06,d+.08,l,s),e.tube(r,c*.36,[0,l,-.04],[0,l+.055,-.04]);const v=l+.16;if(g){e.sphere(n,[c*.5,h-v,.32],[0,v,-.02]),e.tube(s,.302,[0,v+.041,-.02],[0,v+.058,-.02],.29);for(const p of[-.25,.25]){e.tube(s,.072,[p,l+.025,-.72],[p,l+.025,-.47]);for(const y of[-.64,-.52])e.tube(Z,.079,[p,l+.025,y],[p,l+.025,y+.02])}}else{e.armor(r,[c*.88,u,.24],[c,u,.34],l+.05,l+.14),e.armor(n,[c,u,.34],[c*.83,u+.03,.17],l+.13,h);for(const p of[-1,1])e.box(s,[.15,.04,.13],[p*c*.3,h-.061,.25],-.56),e.box(r,[.045,.076,.15],[p*c*.49,v+.04,u+.2])}switch(t){case"type15":for(const p of[-1,1])e.box(s,[.062,.041,.42],[p*.42,l-.006,.074]),e.box(r,[.12,.033,.22],[p*.257,l+.015,.285],-.36);e.box(Z,[.096,.067,.088],[-.143,h+.03,.053]),e.box(ae,[.067,.033,.028],[-.143,h+.026,.104]);break;case"type96":for(const p of[-1,1])for(const y of[-.09,.04,.17])e.box(r,[.119,.061,.113],[p*.32,h-.01,y],-.3),e.box(s,[.1,.024,.098],[p*.322,h+.03,y],-.3);break;case"booker":e.box(r,[.68,.075,.18],[0,v+.015,u-.025]);for(const p of[-.24,0,.24])e.box(s,[.14,.028,.15],[p,v+.065,u-.025]),e.box(Z,[.114,.032,.027],[p,v+.064,u-.113]);e.box(s,[.63,.027,.035],[0,v+.111,u-.121]);break}const m=g?h-.025:h;return vn(e,-.125,m,-.09,s,.077),e.box(Z,[.103,.089,.098],[.145,h+.015,.016]),e.box(ae,[.067,.039,.026],[.145,h+.017,.069]),e.box(i,[.12,.018,.07],[.1,m+.005,-.17]),ii(e,.2,g?l:l+.15,u+.025),e.box(r,[.17,.105,.13],[0,v,.31]),e.tube(Z,.053,[0,v,.35],[0,v,.48]),e.tube(n,.042,[0,v,.45],[0,v,f],.027),e.tube(s,.052,[0,v,.72],[0,v,.85],.044),e.tube(Z,.038,[0,v,f-.044],[0,v,f]),e.tube(Kt,.019,[0,v,f],[0,v,f+.006]),e.build([0,v,f+.006])}function F_(i,t){const e=new pe,n=t?11049075:6849648,s=t?12824967:9414532,r=t?8483932:5072220;Ws(e,6,1.03,n,s,i),e.armor(r,[.75,-.61,.6],[.85,-.68,.73],.13,.29),e.armor(n,[.9,-.67,.75],[.79,-.63,t?.35:.46],.28,t?.62:.54);const o=t?.62:.54;Ti(e,-.42,.61,o,s),e.box(r,[.49,.24,.035],[0,.38,-.663]),e.box(s,[.38,.16,.036],[0,.388,-.679]),e.box(Z,[.22,t?.022:.037,.013],[0,t?.395:.428,-.69]);for(const l of[-1,1])e.box(Z,[.045,.12,.028],[l*.26,.39,-.676]),e.box(i,[.042,.033,.028],[l*.32,.41,-.666]),t?(e.box(r,[.095,.099,.3],[l*.38,.57,-.47]),e.box(s,[.085,.035,.26],[l*.391,.62,-.47]),e.box(Z,[.02,.036,.075],[l*.424,.58,-.44])):(e.box(r,[.13,.028,.22],[l*.273,.526,.376],-.43),e.box(s,[.108,.028,.12],[l*.294,.552,-.48]));e.tube(r,.3,[0,o,.02],[0,o+.07,.02]),e.armor(n,[.62,-.25,.28],[t?.54:.46,-.22,.16],o+.05,o+.25);const a=o+.15;if(e.box(r,[.218,.145,.121],[0,a,.282]),e.tube(Z,t?.037:.059,[0,a,.34],[0,a,t?1.11:1.02],t?.022:.041),e.tube(r,t?.042:.064,[0,a,.38],[0,a,.56]),t){e.box(r,[.2,.16,.33],[-.37,a+.007,.02]),e.box(s,[.204,.035,.285],[-.37,a+.095,.02]);for(const l of[-.412,-.321])e.tube(Z,.036,[l,a+.013,.186],[l,a+.013,.212]),e.tube(Kt,.025,[l,a+.013,.212],[l,a+.013,.216])}else e.tube(Z,.021,[.159,a+.035,.32],[.159,a+.035,.78]),e.tube(Kt,.034,[.159,a+.035,.745],[.159,a+.035,.79]),e.tube(Z,.049,[0,a,.98],[0,a,1.035]);return vn(e,-.12,o+.25,-.07,s,.092),e.box(r,[.105,.104,.106],[.148,o+.28,-.044]),e.box(ae,[.075,.043,.022],[.148,o+.285,.016]),e.box(Z,[.11,.034,.103],[.148,o+.337,-.03]),e.box(i,[.15,.018,.068],[.011,o+.257,-.168]),ii(e,.29,o+.14,-.2),e.build([0,a,t?1.11:1.035])}function B_(i,t){const e=new pe,n=t?10983794:6585951,s=t?13022610:9611133,r=t?7431501:4875089,o=t?.61:.55;e.armor(r,[.64,-.71,.65],[.89,-.78,.77],.2,.35),e.armor(n,[.9,-.78,.82],[.75,-.73,t?.51:.58],.34,o),Ti(e,-.53,.74,o,s);for(const h of[-1,1]){for(const u of[-.61,-.25,.23,.61])e.tube(Kt,.156,[h*.34,.156,u],[h*.53,.156,u],.149),e.tube(Z,.093,[h*.527,.156,u],[h*.541,.156,u]),e.tube(s,.055,[h*.538,.156,u],[h*.553,.156,u]),e.box(r,[.17,.04,.29],[h*.445,.324,u]),e.box(s,[.144,.023,.082],[h*.438,.354,u-.064]);e.box(Z,[.065,.034,.19],[h*.448,.376,-.334]),e.box(i,[.019,.065,.14],[h*.424,.454,.085]),e.box(s,[.1,.045,.19],[h*.277,o+.018,.38])}if(e.box(r,[.45,.2,.036],[0,.43,-.771]),t)for(const h of[-1,1])e.box(s,[.151,.165,.024],[h*.084,.43,-.794]),e.box(Z,[.028,.064,.011],[h*.035,.434,-.799]),e.box(r,[.103,.031,.2],[h*.232,o+.02,-.52]);else e.box(s,[.32,.16,.024],[0,.43,-.794]),e.box(Z,[.247,.028,.011],[0,.397,-.799]),e.box(r,[.33,.024,.21],[0,o+.019,-.51]);if(ii(e,.28,o,-.63),!t){const u=o+.145,f=.57;return e.tube(r,.175,[0,o,-.1],[0,o+.05,-.1]),e.armor(n,[.35,-.1-.16,-.1+.16],[.29,-.1-.13,-.1+.13],o+.045,o+.15),e.box(s,[.265,.031,.236],[0,o+.153,-.1]),e.box(Z,[.094,.066,.226],[0,u,.113]),e.box(r,[.084,.095,.126],[-.091,u-.004,.068]),e.box(Z,[.063,.067,.084],[.092,u+.043,.07]),e.box(ae,[.048,.034,.017],[.092,u+.054,.113]),e.tube(Z,.024,[0,u,.209],[0,u,.343]),e.tube(Kt,.018,[0,u,.329],[0,u,f],.015),e.build([0,u,f])}const a=-.04,l=o+.14,c=.93;return e.tube(r,.27,[0,o,a],[0,o+.055,a]),e.armor(n,[.55,a-.26,a+.26],[.48,a-.23,a+.14],o+.055,o+.24),vn(e,-.13,o+.24,a-.075,s,.076),e.box(Z,[.105,.04,.085],[.13,o+.239,a+.064]),e.box(ae,[.084,.055,.033],[.13,o+.23,a+.11]),e.box(r,[.18,.12,.11],[0,l,a+.27]),e.tube(Z,.034,[0,l,a+.31],[0,l,c],.021),e.tube(Kt,.035,[0,l,c-.065],[0,l,c]),e.build([0,l,c])}function z_(i){const t=new pe,e=6647892,n=9016181,s=5266501,r=.66;t.armor(s,[.66,-.72,.64],[.91,-.8,.81],.16,.37),t.armor(e,[.91,-.8,.83],[.77,-.76,.4],.36,r),t.box(n,[.73,.035,1.1],[0,r,-.18]),t.box(s,[.57,.064,.078],[0,.327,.807]);for(const c of[-1,1]){for(const h of[-.596,-.234,.221,.584])t.tube(Kt,.159,[c*.343,.159,h],[c*.535,.159,h],.151),t.tube(Z,.101,[c*.532,.159,h],[c*.548,.159,h]),t.tube(n,.062,[c*.547,.159,h],[c*.558,.159,h]),t.tube(Z,.026,[c*.557,.159,h],[c*.565,.159,h]);for(const h of[-.415,.403])t.box(s,[.113,.051,.677],[c*.452,.336,h]),t.box(n,[.053,.022,.638],[c*.464,.369,h]);t.box(Z,[.119,.079,.067],[c*.356,.373,.782]),t.box(Fn,[.068,.033,.024],[c*.356,.379,.817]),t.box(s,[.101,.108,.023],[c*.324,.459,-.79]),t.box(i,[.018,.062,.153],[c*.432,.477,.025]),t.box(s,[.058,.09,.33],[c*.405,.516,-.548]),t.box(n,[.053,.025,.3],[c*.409,.558,-.548])}t.box(Z,[.57,.246,.043],[0,.48,-.782],.14),t.box(e,[.506,.211,.019],[0,.481,-.808],.14),t.box(s,[.188,.153,.014],[.085,.486,-.82],.14),t.box(Z,[.039,.028,.021],[.013,.494,-.838]),t.box(n,[.319,.026,.238],[0,r+.021,-.483]),t.box(s,[.025,.016,.193],[0,r+.036,-.483]),vn(t,-.19,r+.017,.205,n,.12),t.box(Z,[.186,.061,.066],[-.194,r+.023,.315]);for(const c of[-.246,-.193,-.14])t.box(ae,[.037,.027,.014],[c,r+.025,.349]);t.box(s,[.191,.029,.259],[.17,r+.018,-.111]);for(const c of[-.208,-.161,-.114,-.067,-.02])t.box(n,[.163,.012,.016],[.17,r+.036,c]);const o=.145,a=r+.148,l=.566;return t.tube(s,.093,[o,r+.016,.205],[o,r+.067,.205]),t.box(Z,[.146,.106,.187],[o,r+.107,.212]),t.box(n,[.08,.12,.125],[o+.093,r+.103,.229]),t.box(ae,[.073,.051,.028],[o+.082,r+.151,.293]),t.tube(Z,.028,[o,a,.285],[o,a,.422]),t.tube(Kt,.021,[o,a,.408],[o,a,l],.017),ii(t,-.293,r+.016,-.65),t.build([o,a,l])}function k_(i,t){const e=new pe,n=t?10654572:6586473,s=t?13152903:9741440,r=t?8286295:5005911;Ws(e,t?7:6,1.12,n,s,i),e.armor(r,[.75,-.77,.66],[.9,-.8,.82],.13,.31),e.armor(n,[.91,-.81,.8],[.8,-.79,.63],.3,.48),Ti(e,.34,.6,.48,s),e.tube(Z,.34,[0,.45,-.21],[0,.51,-.21]);const o=t?.89:.94;e.armor(r,[.82,-.78,.35],[.87,-.81,.32],.5,.64),e.armor(n,[.86,-.8,.32],[t?.82:.69,-.75,.17],.63,o),e.box(r,[.54,.24,.04],[0,.7,-.793]),e.box(s,[.145,.026,.018],[0,.761,-.804]);for(const l of[-1,1]){const c=l*.37;if(e.box(s,[.14,.047,.29],[c,.54,-.36]),e.box(r,[.075,.12,.22],[c,.64,-.55]),e.box(Fn,[.09,.065,.03],[c,.365,.745]),e.box(i,[.025,.105,.15],[l*.42,.7,-.24]),t)e.box(r,[.16,.113,.24],[l*.27,o-.018,-.61]),e.box(s,[.132,.029,.207],[l*.27,o+.045,-.61]),e.box(Z,[.095,.024,.019],[l*.267,o+.045,-.732]);else{e.box(r,[.14,.031,.26],[l*.19,o+.012,-.17]);for(const h of[-.26,-.19,-.12,-.05])e.box(s,[.118,.02,.027],[l*.19,o+.029,h])}}vn(e,-.22,o,-.4,s,.105),vn(e,.19,o,t?-.14:-.49,n,.085),ii(e,.31,o-.03,-.65),e.box(r,[.26,.19,.18],[0,.73,.255]);const a=new pe;return a.tube(Z,.077,[0,0,0],[0,0,.32],.052),a.tube(n,.048,[0,0,.31],[0,0,1.24],.035),a.tube(s,.061,[0,0,.57],[0,0,.69],.054),a.box(Z,[.145,.102,.15],[0,0,1.24]),a.tube(Kt,.032,[0,0,1.309],[0,0,1.32]),gl(e,a,[0,.74,.28],1.32)}function gl(i,t,e,n){const s=t.build([0,0,n]);s.name=Eu,s.position.set(...e),s.rotation.x=wu;const r=i.build();return r.add(s),r}function Qr(i,t,e,n,s,r){i.tube(Kt,s,[t-n*.07,s,e],[t+n*.07,s,e]),i.tube(Z,s*.68,[t+n*.065,s,e],[t+n*.077,s,e]),i.tube(r,s*.38,[t+n*.076,s,e],[t+n*.085,s,e])}function Pu(i,t,e,n,s){const r=s?10128494:6652522,o=s?13088400:10267265,a=n-(s?1.06:1.57),l=n-(s?.33:.23);i.box(Z,[.56,.11,n-a],[e,.24,(n+a)/2]),i.box(r,[.66,.1,n-a],[e,.33,(n+a)/2]),i.box(r,[.62,.34,.39],[e,.56,l]),i.box(o,[.64,.042,.4],[e,.74,l]),i.box(ae,[.53,.14,.026],[e,.62,l+.197],-.08),i.box(r,[.028,.14,.03],[e,.62,l+.215]),i.box(r,[.55,.14,.2],[e,.43,n-.1]),i.box(Z,[.66,.067,.065],[e,.3,n]),i.box(Kt,[.32,.087,.02],[e,.43,n+.01]);for(const c of[.404,.431,.458])i.box(Z,[.289,.009,.006],[e,c,n+.024]);for(const c of[-1,1]){i.box(ae,[.024,.115,.235],[e+c*.31,.62,l+.025]),i.box(ae,[.217,.013,.012],[e+c*.127,.676,l+.21]),i.box(Z,[.024,.019,.048],[e+c*.311,.545,l-.078]),i.box(t,[.018,.05,.11],[e+c*.316,.48,l-.015]),i.box(Fn,[.082,.055,.022],[e+c*.252,.412,n+.014]),i.box(o,[.025,.08,l-a-.21],[e+c*.32,.42,(l+a-.21)/2]),i.box(Z,[.055,.024,.2],[e+c*.337,.269,l-.12]);for(const h of s?[a+.19,n-.17]:[a+.18,a+.49,n-.17])Qr(i,e+c*.29,h,c,.155,o)}}function H_(i){const t=new pe;Pu(t,i,0,.77,!1),t.box(Z,[.59,.12,.56],[0,.43,-.32]),t.box(9083768,[.47,.26,.37],[0,.63,-.29]);for(const n of[-1,1])t.box(5861213,[.125,.19,.29],[n*.25,.55,-.64]),t.box(9083768,[.113,.034,.246],[n*.252,.657,-.63]),t.box(Z,[.02,.046,.098],[n*.307,.57,-.63]),t.box(Z,[.075,.08,.16],[n*.28,.4,-.82]);const e=new pe;return e.box(Z,[.24,.17,.27],[0,0,-.04]),e.tube(7375217,.066,[0,0,.07],[0,0,1.17],.031),e.tube(Z,.044,[0,0,1.15],[0,0,1.22]),gl(t,e,[0,.85,-.26],1.22)}function V_(i){const t=new pe,e=10785390;Pu(t,i,.38,.92,!0),t.box(e,[.43,.13,.2],[.38,.431,.015]),t.box(Z,[.41,.018,.029],[.38,.504,-.038]),t.box(Z,[.12,.072,.1],[.38,.26,-.15]),t.tube(Z,.03,[0,.22,-.54],[.38,.26,-.15]),t.box(Z,[.6,.1,.12],[0,.17,-.7]),t.box(e,[.42,.13,.31],[0,.29,-.68]);for(const s of[-1,1])Qr(t,s*.27,-.7,s,.157,e),t.box(e,[.14,.023,.24],[s*.272,.329,-.7]),t.box(Z,[.08,.064,.16],[s*.171,.335,-.742]),t.tube(e,.037,[s*.14,.27,-.73],[s*.26,.1,-1.11]),t.box(Z,[.13,.049,.16],[s*.25,.086,-1.09]);t.box(i,[.16,.025,.09],[0,.371,-.79]);const n=new pe;return n.box(Z,[.19,.13,.25],[0,0,-.055]),n.tube(e,.055,[0,0,.03],[0,0,.68],.029),n.tube(Z,.04,[0,0,.65],[0,0,.73]),gl(t,n,[0,.43,-.68],.73)}const G_={z9w:{hull:6652013,trim:9939333,width:.62,length:1.29,roof:.73,tail:-1.39,canopy:"cabin",gear:"wheels",rotor:1.03,blades:4,shrouded:!0,mastCap:!1},z10:{hull:5664605,trim:8492152,width:.5,length:1.48,roof:.78,tail:-1.58,canopy:"tandem",gear:"wheels",rotor:1.18,blades:5,shrouded:!1,mastCap:!1},z19:{hull:7503459,trim:10661251,width:.44,length:1.34,roof:.76,tail:-1.44,canopy:"tandem",gear:"wheels",rotor:1.06,blades:4,shrouded:!0,mastCap:!0},apache:{hull:5332036,trim:8489066,width:.66,length:1.56,roof:.81,tail:-1.58,canopy:"tandem",gear:"wheels",rotor:1.2,blades:4,shrouded:!1,mastCap:!0},viper:{hull:6781318,trim:10529713,width:.44,length:1.49,roof:.77,tail:-1.54,canopy:"tandem",gear:"skids",rotor:1.12,blades:4,shrouded:!1,mastCap:!1},littleBird:{hull:5859161,trim:8884867,width:.47,length:1.04,roof:.7,tail:-1.23,canopy:"bubble",gear:"skids",rotor:.92,blades:6,shrouded:!1,mastCap:!1}};function W_(i,t,e,n){const s=new pe;s.tube(Z,.088,[0,-.03,0],[0,.04,0],.062);for(let o=0;o<t;o++){const a=o/t*Math.PI*2,l=new Fe(.09,.024,i-.09);s.add(Kt,l.translate(0,0,(i+.09)/2).rotateY(a),[0,0,0]);const c=new Fe(.081,.014,.066);s.add(n,c.translate(0,.013,i-.079).rotateY(a),[0,0,0])}e&&s.sphere(n,[.126,.055,.126],[0,.064,0]);const r=s.build();return r.name=Tu,r.rotation.y=Math.PI/7,r}function X_(i,t){const e=new pe;e.sphere(Z,[.038,.05,.05],[0,0,0]);const n=t?7:4;for(let r=0;r<n;r++){const o=r/n*Math.PI*2,a=new Fe(.025,i-.028,.045);e.add(Z,a.translate(0,(i+.028)/2,0).rotateX(o),[0,0,0])}const s=e.build();return s.name=Au,s.rotation.x=Math.PI/8,s}function q_(i,t){const e=G_[i],{hull:n,trim:s,width:r,length:o,roof:a,tail:l}=e,c=new pe,h=o*.56,u=-o*.45,f=(h+u)/2;if(e.canopy==="tandem"){c.armor(Z,[r*.68,u,h-.11],[r,u-.04,h],.24,.4),c.armor(n,[r,u-.04,h],[r*.77,u+.12,h-.22],.39,a-.16),c.armor(ae,[r*.84,.11,h-.03],[r*.57,.16,h-.18],a-.23,a-.08),c.armor(ae,[r*.82,-.22,.33],[r*.55,-.16,.17],a-.21,a+.05),c.box(s,[r*.58,.04,.19],[0,a+.05,.035]),c.box(s,[r*.62,.035,.036],[0,a-.075,h-.22]),c.box(n,[r*.74,.22,.34],[0,a-.077,-.228]);for(const _ of[-1,1])c.sphere(n,[r*.22,.135,.24],[_*r*.39,a-.15,-.29]),c.box(Z,[r*.28,.073,.064],[_*r*.43,a-.132,-.515])}else{const _=e.canopy==="bubble";c.sphere(n,[r*.56,.27,o*.53],[0,a-.25,f]),c.sphere(ae,[r*.51,_?.24:.172,o*(_?.3:.2)],[0,a-.16,h*.64]),c.sphere(n,[r*.38,.117,o*.23],[0,a-.025,-.18]);for(const x of[-1,1])_||c.box(ae,[.023,.149,.29],[x*r*.548,a-.206,.008]),c.box(s,[.041,.037,_?.38:.53],[x*r*.531,a-.326,.14]);c.box(Z,[.027,.3,.032],[0,a-.228,h*.97],-.3)}for(const _ of[-1,1]){const x=e.canopy==="tandem",P=_*r*(x?.5:.555),A=x?.36:.24;if(c.box(t,[.021,.074,.151],[P,.477,-.07]),c.box(n,[A,.038,x?.31:.23],[P+_*A/2,.398,-.1]),c.box(s,[.064,.042,.15],[P+_*(A-.044),.41,-.095]),c.sphere(Fn,[.026,.023,.023],[P+_*A,.411,-.022]),e.gear==="skids"){const w=_*(r*.55+.046);c.tube(Z,.026,[w,.043,u*.97],[w,.043,h*.76]),c.tube(Z,.026,[w,.043,h*.76],[w,.126,h*.87],.02);for(const R of[-.28,.28])c.tube(Z,.025,[P*.62,.31,R],[w,.043,R])}else{const R=i==="z9w"?-.16:.18;c.tube(Z,.022,[P*.67,.33,R],[P,.105,R]),c.tube(Kt,.106,[P*.92,.105,R],[P+_*.078,.105,R]),c.tube(s,.052,[P+_*.073,.105,R],[P+_*.087,.105,R])}}if(e.gear==="wheels"){const _=i==="z9w"?h*.66:l+.31,x=i==="z9w"?.3:.55;c.tube(Z,.022,[0,x,_],[0,.068,_]),c.tube(Kt,.067,[-.038,.068,_],[.038,.068,_])}const d=e.shrouded?.715:.8;c.tube(n,.125,[0,.528,u+.1],[0,d-.115,l+.1],.047),c.box(s,[.43,.038,.135],[0,d-.104,l+.18]),e.shrouded?(c.add(n,new Vs(.151,.045,8,24).rotateY(Math.PI/2),[0,d,l]),c.armor(n,[.075,l-.13,l+.13],[.055,l-.153,l-.02],d+.115,d+.26)):c.armor(n,[.098,l-.12,l+.22],[.053,l-.183,l-.026],d-.203,d+.212),c.box(t,[.084,.035,.095],[0,d+.2,l-.078]);const g=a+.167;c.tube(Z,.05,[0,a-.04,-.106],[0,g,-.106]);const v=h+.042;c.tube(Z,.031,[0,.338,h*.77],[0,.338,v],.021);const m=c.build([0,.338,v]),p=W_(e.rotor,e.blades,e.mastCap,s);p.position.set(0,g,-.106);const y=X_(e.shrouded?.122:.162,e.shrouded);return y.position.set(e.shrouded?.025:.066,d,l),m.add(p,y),m}function Is(i,t,e,n){const s=i.build(),r=t.build(n);return r.name=Ru,r.position.set(...e),s.add(r),s}function Ha(i,t,e,n,s,r){i.box(s,[.19,.19,.49],[t,e,n],-.19),i.box(r,[.175,.024,.43],[t,e+.101,n],-.19),i.box(Z,[.142,.128,.027],[t,e+.045,n+.233],-.19),i.box(6910567,[.095,.079,.015],[t,e+.045,n+.249],-.19)}function $_(i,t){const e=new pe,n=new pe,s=t?7766111:6585699,r=t?10985849:10134403,o=t?5398093:4941403,a=t?.65:.59;e.armor(o,[.68,-.74,.65],[.92,-.8,.81],.19,.36),e.armor(s,[.92,-.8,.83],[.78,-.75,t?.42:.55],.35,a),e.box(r,[.68,.047,.83],[0,a-.004,-.2]),e.box(o,[.49,.23,.035],[0,.47,-.785],.15),e.box(Z,[.64,.043,.068],[0,.32,.81]),Ti(e,-.44,.75,a,r),vn(e,-.23,a,.3,r,.079);for(const c of[-1,1]){for(const h of[-.6,-.245,.22,.58])Qr(e,c*.43,h,c,.158,r);if(e.box(o,[.11,.06,1.48],[c*.444,.344,.001]),e.box(Z,[.057,.172,.33],[c*.397,.485,-.489]),e.box(i,[.015,.06,.166],[c*.421,.465,.21]),t)for(const h of[-.66,.27])e.box(Z,[.121,.096,.11],[c*.355,a+.032,h]),e.box(ae,[.022,.062,.082],[c*.419,a+.033,h])}n.tube(o,.265,[0,0,0],[0,.07,0]),n.armor(s,[.54,-.29,.29],[t?.4:.47,-.25,.16],.052,.274),n.box(r,[.36,.038,.33],[0,.278,-.061]),Ha(n,-.34,.19,-.042,s,r),t?(n.box(o,[.2,.174,.37],[.31,.171,-.092]),n.box(Z,[.16,.14,.039],[.31,.17,.102]),n.sphere(ae,[.059,.056,.046],[.313,.288,.093])):(Ha(n,.34,.19,-.042,s,r),n.box(o,[.26,.065,.12],[0,.318,-.244]),n.box(s,[.39,.225,.057],[0,.426,-.287],-.12),n.box(ae,[.308,.158,.023],[0,.425,-.254],-.12)),n.box(o,[.2,.13,.15],[0,.16,.232],-.28);const l=[0,.33,t?.69:.84];return n.tube(Z,t?.031:.057,[0,.175,.268],l,t?.022:.043),n.box(i,[.129,.022,.074],[0,.3,-.048]),Is(e,n,[0,a,-.11],l)}function Y_(i,t){const e=new pe,n=new pe,s=t==="m163",r=t==="hq17",o=s?9077599:r?7441006:6059356,a=s?12167807:r?10398851:9543799,l=s?6643276:r?5402465:4676945,c=s?.56:r?.62:.49;Ws(e,s?5:6,s?1.08:1.22,o,a,i),e.armor(l,[.72,-.72,.66],[.87,-.76,.8],.135,.33),e.armor(o,[.85,-.76,.79],[s?.84:.8,-.73,s?.55:.57],.3,c),e.box(a,[.75,.036,1.24],[0,c,-.084]),e.box(l,[.51,.2,.035],[0,.427,-.744]),Ti(e,-.49,.72,c,a),vn(e,-.25,c,.38,a,.093),ii(e,.326,c-.024,-.62);for(const h of[-1,1])e.box(a,[.081,.04,1.28],[h*.446,.385,.02]),e.box(Z,[.046,.098,.175],[h*.397,.459,-.49]),e.box(Fn,[.06,.038,.024],[h*.335,.389,.765]);if(n.tube(l,s?.23:.31,[0,0,0],[0,.072,0]),r){n.armor(o,[.68,-.43,.36],[.61,-.39,.3],.058,.36),n.box(l,[.42,.039,.39],[0,.366,.079]);for(const h of[-.105,.105])n.box(a,[.18,.032,.36],[h,.39,.079]),n.box(Z,[.144,.009,.025],[h,.407,.101]);return n.box(Z,[.188,.138,.125],[0,.422,-.292]),n.box(a,[.53,.219,.055],[0,.535,-.326],-.11),n.box(l,[.467,.168,.029],[0,.534,-.297],-.11),n.box(ae,[.32,.105,.013],[0,.529,-.279],-.11),n.box(i,[.18,.06,.013],[0,.222,.333]),Is(e,n,[0,c,-.18],[0,.418,.13])}if(s){n.sphere(o,[.248,.191,.242],[0,.121,-.023]),n.box(a,[.278,.073,.151],[0,.276,-.069]),n.box(i,[.138,.038,.018],[0,.211,-.24]),n.tube(Z,.082,[0,.18,.15],[0,.275,.421],.052);for(let h=0;h<5;h++){const u=h*Math.PI*2/5,f=Math.cos(u)*.034,d=Math.sin(u)*.034;n.tube(Z,.014,[f,.274+d,.417],[f,.351+d,.654])}return n.tube(Kt,.061,[0,.337,.607],[0,.354,.658]),n.box(l,[.08,.131,.127],[-.205,.202,.026]),Is(e,n,[0,c,-.16],[0,.354,.668])}n.armor(o,[.68,-.36,.28],[.51,-.3,.2],.057,.295),n.box(a,[.49,.044,.38],[0,.297,-.06]),n.box(l,[.18,.13,.11],[0,.368,-.241]),n.box(Z,[.36,.205,.043],[0,.457,-.268],-.18),n.box(ae,[.285,.154,.029],[0,.457,-.241],-.18);for(const h of[-1,1]){const u=h*.21;n.box(l,[.113,.111,.16],[u,.171,.243],-.31),n.tube(Z,.045,[u,.19,.26],[u,.429,.94],.029),n.tube(a,.04,[u,.406,.879],[u,.434,.954]),n.box(i,[.089,.021,.062],[u,.319,-.084])}return Is(e,n,[0,c,-.12],[0,.434,.955])}function Z_(i){const t=new pe,e=new pe,n=10655602,s=12759436,r=7168592;t.box(Z,[.58,.109,1.57],[0,.226,0]),t.armor(n,[.65,-.76,.75],[.68,-.73,.74],.26,.39),t.armor(n,[.66,-.21,.46],[.56,-.17,.34],.37,.67),t.box(s,[.57,.041,.53],[0,.681,.07]),t.box(Z,[.54,.181,.044],[0,.555,.398],-.36),t.box(n,[.59,.099,.34],[0,.398,.55],.1),t.box(r,[.38,.105,.026],[0,.335,.75]),t.box(Z,[.65,.055,.057],[0,.239,.775]),t.box(Z,[.57,.079,.54],[0,.423,-.462]),t.box(r,[.34,.081,.31],[0,.485,-.445]);for(const o of[-1,1]){for(const a of[-.55,.56])Qr(t,o*.318,a,o,.164,s),t.box(r,[.165,.045,.32],[o*.324,.338,a]);t.box(ae,[.23,.148,.03],[o*.127,.558,.423],-.36),t.box(ae,[.025,.138,.24],[o*.307,.545,.163]),t.box(Fn,[.083,.061,.029],[o*.239,.365,.757]),t.box(i,[.014,.078,.118],[o*.341,.412,.097]),Ha(e,o*.266,.318,.015,n,s)}return e.tube(r,.185,[0,0,0],[0,.119,0]),e.armor(n,[.339,-.208,.246],[.315,-.174,.178],.1,.397),e.box(Z,[.25,.204,.044],[0,.267,.22],-.17),e.box(ae,[.208,.153,.023],[0,.273,.247],-.17),e.box(s,[.31,.031,.27],[0,.413,-.008]),e.box(i,[.126,.017,.063],[0,.431,-.057]),Is(t,e,[0,.524,-.445],[-.266,.363,.266])}const Jc=new Map;function vl(i,t){const e=`${i}:${t}`;let n=Jc.get(e);if(!n){const s=f_[t],r=qe(i);i==="type59"||i==="type15"||i==="type96"||i==="booker"?n=O_(s,i):r==="tank"?n=U_(s,i==="abrams"||i==="tank"&&t==="enemy"):i==="zbl08"||i==="lav3"?n=B_(s,i==="lav3"):i==="stryker"?n=z_(s):r==="ifv"?n=F_(s,i==="bradley"||i==="ifv"&&t==="enemy"):i==="pcl181"?n=H_(s):i==="m777"?n=V_(s):r==="artillery"?n=k_(s,i==="m109"||i==="artillery"&&t==="enemy"):i==="z9w"||i==="z10"||i==="z19"||i==="apache"||i==="viper"||i==="littleBird"?n=q_(i,s):i==="type625"||i==="mshorad"?n=$_(s,i==="mshorad"):i==="hq17"||i==="pgz09"||i==="m163"?n=Y_(s,i):i==="avenger"?n=Z_(s):n=I_(s,i==="infantry"),Jc.set(e,n)}return n.clone()}class jc{constructor(t,e,n,s,r,o,a,l){this.id=t,this.team=e,this.stats=n,this.radius=s,this.mesh=r,this.arena=l,this.hp=n.hp,this.flying=n.flightAltitude>0,this.pos=new L(o.x,n.flightAltitude,o.z),this.deploymentGoal=Je(o,a)===0?null:a,this.artilleryBarrel=r.getObjectByName(Eu),this.airDefenseTurret=n.airDefense?r.getObjectByName(Ru):void 0}hp;flying;pos;target=null;townEngagementId=null;attackTimer=0;spawnProtection=yi.spawnProtection;deploymentGoal;artilleryBarrel;airDefenseTurret;combatProgress=0;wasCombatReady=!1;alive(){return this.hp>0}get isDeploying(){return this.deploymentGoal!==null}advanceSpawnProtection(t){const e=this.spawnProtection-t;this.spawnProtection=e>1e-9?e:0}takeDamage(t){this.stats.airDefense||(this.deploymentGoal=null),this.spawnProtection===0&&(this.hp-=t)}update(t,e,n){if(this.attackTimer=Math.max(0,this.attackTimer-t),this.deploymentGoal){this.move(this.deploymentGoal,t,e),Je(this.pos,this.deploymentGoal)<1e-8&&(this.deploymentGoal=null);return}const s=n(this),r=this.stats.deploymentTime;if(r>0){if(this.updateCombatPosture(s,t,r))return s&&this.face(s.pos),this.combatProgress===r?this.attack(s):void 0}else if(s&&this.inAttackRange(s))return this.face(s.pos),this.attack(s);!this.stats.airDefense&&this.moveToTarget(t,e)&&s&&this.face(s.pos)}updateCombatPosture(t,e,n){if(t&&(this.wasCombatReady||this.inAttackRange(t))){const r=this.combatProgress+e;return this.setCombatProgress(r+1e-9>=n?n:r,n),this.combatProgress===n&&(this.wasCombatReady=!0),!0}if(this.combatProgress===0)return!1;const s=this.combatProgress-e;return this.setCombatProgress(s<=1e-9?0:s,n),this.combatProgress===0&&(this.wasCombatReady=!1),!0}setCombatProgress(t,e){this.combatProgress=t,this.artilleryBarrel&&(this.artilleryBarrel.rotation.x=xi.lerp(wu,L_,t/e))}moveToTarget(t,e){const n=this.target;if(!n?.alive())return this.target=null,!1;const s=n.kind==="town"?n.occupyRadius:this.attackReach(n),r=Math.sqrt(Je(this.pos,n.pos));if(r<=s)return this.face(n.pos),n.kind==="town"&&n.team!==this.team;const o=Math.max(s-.04,this.radius+n.radius+.01),a=Math.max(0,r-o)/r;return this.move(ka({x:this.pos.x+(n.pos.x-this.pos.x)*a,z:this.pos.z+(n.pos.z-this.pos.z)*a},this.radius,this.arena),t,e),!1}attackReach(t){return this.stats.range+(t.kind==="base"?t.radius:0)}inAttackRange(t){return this.canReachAltitude(t.pos.y)&&Je(this.pos,t.pos)<=this.attackReach(t)**2}canReachAltitude(t){return t<=this.stats.maxTargetAltitude&&(!this.stats.airDefense||t>0)}attack(t){if(!t||!this.inAttackRange(t))return;if(this.attackTimer>0)return{target:t,fired:!1};const e=xi.lerp(yi.minPenetrationMultiplier,yi.maxPenetrationMultiplier,Math.random()),n=this.stats.armorPen*e>=t.armor?this.stats.damage:1;return this.attackTimer=1/Math.max(.1,this.stats.attackSpeed),{target:t,fired:!0,damage:n}}face(t){const e=Math.atan2(t.x-this.pos.x,t.z-this.pos.z);this.airDefenseTurret?this.airDefenseTurret.rotation.y=e-this.mesh.rotation.y:this.mesh.rotation.y=e}move(t,e,n){const{x:s,z:r}=this.pos;if(P_(this,t,Math.max(.2,this.stats.speed??2.2)*e,n,this.arena,!this.isDeploying&&this.target&&this.target.kind!=="town"?{waitAtBlockedGoal:!1,detourSide:this.team==="ally"?1:-1}:void 0),this.pos.x===s&&this.pos.z===r)return;const a=Math.atan2(this.pos.x-s,this.pos.z-r)-this.mesh.rotation.y;this.mesh.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,12*e)}}const an="#f7d791",pn="#ab7039",Kc={main:{ally:["#bb4141","#682635",an],enemy:["#4779a8","#233d69","#eddcb0"]},town:{ally:["#b62332","#661320",an],enemy:["#265eb2","#152d64","#eddcb0"]},neutral:["#758183","#505a5c","#c6cfca"]};function Se(i,t,e,n,s=1.5){const r=new Path2D(t);e&&(i.fillStyle=e,i.fill(r)),n&&(i.strokeStyle=n,i.lineWidth=s,i.lineJoin="round",i.lineCap="round",i.stroke(r))}function J_(i){const t="M90 35 C106 45 106 67 88 76 C72 84 52 76 40 84 C28 92 40 108 56 105 C70 103 80 93 88 96 C82 96 79 105 67 111 C49 120 27 116 20 101 C9 77 35 65 59 68 C83 72 96 63 92 52 C90 46 82 44 76 49";Se(i,t,"",pn,16),Se(i,t,"",an,11),Se(i,"M29 81 Q34 81 36 87 M39 76 Q44 77 46 81 M52 74 Q56 75 58 80 M65 75 Q69 76 70 80 M77 74 Q82 75 84 78 M89 69 Q94 69 96 72 M97 58 Q101 58 103 60 M99 48 Q104 47 106 49 M26 96 Q25 99 28 103 M35 106 Q34 110 37 113 M50 108 Q48 112 50 115 M62 105 Q61 109 64 111","",pn,2),Se(i,"M80 47 Q81 54 76 55 L70 48 L64 55 L62 45 L54 49 L57 39 L48 38 L54 31 L46 27 L55 24 L58 15 L65 23 L70 9 L75 23 L88 12 L85 27 L96 27 L92 33 L108 34 L112 40 L101 45 L91 43 L86 48 Z",an,pn),Se(i,"M89 43 Q101 49 114 44 M94 46 Q105 54 119 52","",an,2),Se(i,"M72 35 Q78 30 84 35 L79 39 Z M104 37 L109 38 L105 40 Z M89 40 L99 41 L97 44 Z","#582a28"),Se(i,"M60 68 Q55 60 50 56 L41 57 L38 52 L31 57 L38 61 L29 66 L39 66 L42 72 L45 64 Q50 64 52 71 M69 81 Q72 91 80 90 L85 96 L89 93 L96 94 L91 88 L95 84 L86 87 L79 81",an,pn),Se(i,"M23 86 L16 79 L17 72 L24 74 L28 65 L33 71 L40 62 L44 69 M41 111 L32 118 L30 112 L24 117 L22 108",an,pn),Se(i,"M14 56 L17 50 L20 56 L17 62 Z M111 73 L115 65 L119 73 L115 81 Z M95 104 L98 98 L101 104 L98 110 Z",an)}function j_(i){for(const t of[1,-1])i.save(),i.translate(64,0),i.scale(t,1),Se(i,"M2 49 C12 44 23 30 52 20 C55 19 59 15 62 11 L57 30 L47 40 L58 35 L51 50 L39 58 L50 54 L44 66 L32 72 L42 68 L36 79 L25 83 L31 82 L24 90 L15 90 L10 86 L3 82 Z",an,pn),Se(i,"M13 55 Q28 39 52 28 M15 62 Q30 57 45 46 M14 70 Q27 68 38 61 M12 77 Q21 77 31 72 M13 83 L24 82","",pn,2),Se(i,"M6 86 L10 94 L17 96 L20 102 L15 102 L11 99 L7 103 L5 100 L8 96 L3 91",an,pn),i.restore();Se(i,"M49 46 Q48 31 63 29 Q77 25 82 36 L94 40 L83 46 L76 41 Q72 42 72 49 Q82 64 75 80 L70 87 L77 106 L71 109 L65 103 L62 115 L57 109 L55 102 L49 108 L45 104 L54 86 Q43 73 49 46 Z",an,pn,2),Se(i,"M67 34 Q74 32 77 36 L75 39 Z","#263343"),Se(i,"M54 57 Q64 63 72 54 M52 69 Q63 77 74 67 M55 80 Q63 85 70 78","",pn,2)}const Qc=new Map;function th(i,t,e){const n=i?"main":"town",s=`${n}:${e?"gray":t}`,r=Qc.get(s);if(r)return r;const o=document.createElement("canvas"),a=o.width=i?640:320,l=o.height=i?384:160,c=o.getContext("2d"),[h,u,f]=e?Kc.neutral:Kc[n][t],d=c.createLinearGradient(0,0,a,l);d.addColorStop(0,u),d.addColorStop(.41,h),d.addColorStop(1,u),c.fillStyle=d,c.fillRect(0,0,a,l),c.fillStyle="rgba(255, 246, 219, 0.09)";for(let m=1;m<l;m+=4)c.fillRect(0,m,a,1);c.fillStyle="rgba(30, 18, 25, 0.10)";for(let m=2;m<a;m+=5)c.fillRect(m,0,1,l);c.strokeStyle=f,c.lineWidth=i?7:4,c.strokeRect(9,9,a-18,l-18),c.lineWidth=2,c.setLineDash([6,5]),c.strokeRect(21,20,a-42,l-40),c.setLineDash([]),c.save();const g=l/(i?1.36:2);c.translate((a-g)/2,(l-g)/2),c.scale(g/128,g/128),i&&!e?(c.beginPath(),c.arc(64,64,63,0,2*Math.PI),c.fillStyle=u,c.fill(),c.strokeStyle=f,c.lineWidth=1.5,c.stroke(),t==="ally"?J_(c):j_(c)):(Se(c,"M64 4 L116 64 L64 124 L12 64 Z M64 21 L101 64 L64 107 L27 64 Z","",f,5),Se(c,"M64 38 L84 64 L64 90 L44 64 Z",f)),c.restore();const v=new jh(o);return v.colorSpace=Ge,v.anisotropy=4,Qc.set(s,v),v}const eh={main:{width:2.03,height:1.22,poleHeight:3.04,poleRadius:.058,baseRadius:.33},small:{width:1.03,height:.64,poleHeight:1.96,poleRadius:.041,baseRadius:0}},nh=new Map;function K_(i){const t=nh.get(i);if(t)return t.clone();const{height:e,poleHeight:n,poleRadius:s,baseRadius:r}=i,o=new We({color:4409928,roughness:.54,metalness:.28}),a=new We({color:13609316,roughness:.46,metalness:.35}),l=new Map,c=(g,v,m,p,y=0)=>{const _=l.get(v)??[];g.translate(m,p,y);const x=g.index?g.toNonIndexed():g;x!==g&&g.dispose(),_.push(x),l.set(v,_)};if(r>0){const g=new We({color:7174003,roughness:.93}),v=new We({color:10595232,roughness:.89});c(new An(r,r*1.12,.112,8),g,0,.058),c(new An(r*.83,r,.082,8),v,0,.146),c(new An(r*.46,r*.52,.13,10),o,0,.218);for(const m of[0,Math.PI/2,Math.PI,Math.PI*1.5])c(new ni(r*.083,8,6),a,Math.cos(m)*r*.69,.183,Math.sin(m)*r*.69)}const h=r>0?.14:-.035;c(new An(s*.74,s,n-h,12),o,0,(n+h)/2);for(const g of[.25,.34,n-.14,n])c(new An(s*1.25,s*1.25,.055,12),a,0,g);const u=new ll(s*2.6).scale(.68,1.27,.68);c(u,a,0,n+.113);const f=n-.14-e/2;for(const g of[-1,1]){const v=new Vs(s*1.18,.014,6,12).rotateX(Math.PI/2);c(v,a,.015,f+g*(e/2-.047))}const d=new De;for(const[g,v]of l){const m=new he(Kr(v),g);for(const p of v)p.dispose();m.castShadow=!0,m.receiveShadow=!0,d.add(m)}return nh.set(i,d),d.clone()}class Q_ extends De{constructor(t,e){super(),this.king=t;const n=t?eh.main:eh.small,{width:s,height:r,poleHeight:o,poleRadius:a}=n;this.width=s,this.height=r,this.add(K_(n)),this.cloth=new he(new Bn(this.width,this.height,t?24:14,t?12:8),new We({map:th(t,e,!1),side:fn,roughness:.96,transparent:!t,opacity:t?1:.5,depthWrite:t,forceSinglePass:!t})),this.cloth.position.set(a,o-.14-r/2,0),this.cloth.frustumCulled=!1,this.cloth.castShadow=t,this.cloth.receiveShadow=!0;const l=this.cloth.geometry.getAttribute("position"),c=this.cloth.geometry.getAttribute("normal");l.setUsage(Pl),c.setUsage(Pl),this.add(this.cloth),this.wave(0)}cloth;width;height;faceViewer(t){this.rotation.y=(t==="ally"?Math.PI:0)+.2}setCloth(t,e){this.cloth.material.map=th(this.king,t,e)}wave(t){const e=this.cloth.geometry,n=e.getAttribute("position"),s=e.getAttribute("uv"),r=t*3.8+this.position.x*.19+this.position.z*.071;for(let o=0;o<n.count;o++){const a=s.getX(o),l=(s.getY(o)-.5)*(this.king?1:1-a),c=Math.sin(a*9.8-r+l*1.6)+.32*Math.sin(a*17-r*1.43-l*3.1),h=this.width*(a-.038*a*a*(1+Math.sin(r-a*5.6))),u=l*this.height-a*a*this.height*(.1+.065*Math.sin(r-a*5.2)),f=-.76*l*Math.sqrt(a),d=this.height*(.15*a*c+f);n.setXYZ(o,h,u,d)}n.needsUpdate=!0,e.computeVertexNormals()}dispose(){this.cloth.geometry.dispose(),this.cloth.material.dispose()}}const tx=1.6,kr=[[-.64,-.52],[.64,-.52],[-.64,.52],[.64,.52]];class Lu extends De{flag;constructor(t,e,n){super();const[s,r]=kr[n],o=t==="ally"?-1:1;this.flag=new Q_(e,t),this.flag.position.set(s*o,0,r*o),this.add(this.flag)}faceViewer(t){this.flag.faceViewer(t)}setCloth(t,e){this.flag.setCloth(t,e)}wave(t){this.flag.wave(t+this.position.x*.05+this.position.z*.019)}dispose(){this.flag.dispose()}}class ex{constructor(t,e,n,s,r,o){this.pos=n,this.isMainBase=o,this.id=t,this.team=e,this.radius=tx,this.occupyRadius=o?0:ts.siteRadius,this.maxHp=r,this.hp=r,this.mesh=s}id;team;hp;maxHp;radius;occupyRadius;mesh;occupyTeam=null;occupyProgress=0;alive(){return this.hp>0}resetOccupation(){this.occupyTeam=null,this.occupyProgress=0}advanceOccupation(t,e){if(!this.isMainBase&&(this.occupyTeam!==t&&(this.resetOccupation(),this.occupyTeam=t),this.occupyProgress+=e,!(this.occupyProgress+1e-9<ts.townStageTime)))return this.occupyProgress=0,this.occupyTeam=null,this.team?(this.mesh.setCloth(this.team,!0),this.team=null,"neutralized"):(this.team=t,this.mesh.setCloth(t,!1),"captured")}}const nx={infantry:{color:16766866,speed:18,trail:.45,radius:.047,arc:0,flash:.34,impact:.36,impactTime:.13},ifv:{color:16757604,speed:14,trail:.6,radius:.069,arc:.12,flash:.52,impact:.55,impactTime:.18},tank:{color:16749915,speed:10,trail:.74,radius:.09,arc:.27,flash:.74,impact:.85,impactTime:.24},artillery:{color:16755052,speed:14,trail:1,radius:.095,arc:1.5,flash:.8,impact:.9,impactTime:.27},helicopter:{color:16777156,speed:24,trail:.67,radius:.056,arc:.08,flash:.49,impact:.56,impactTime:.17},airDefense:{color:11005695,speed:30,trail:.88,radius:.067,arc:.32,flash:.56,impact:.64,impactTime:.19}},ix=new ni(1,10,6),sx=new L(0,1,0);function rx(){const t=new Uint8Array(4096).fill(255);for(let n=0;n<32;n++)for(let s=0;s<32;s++){const r=Math.hypot(s+.5-16,n+.5-16)/16;t[(n*32+s)*4+3]=Math.round(255*Math.max(0,1-r)**1.6)}const e=new Zh(t,32,32);return e.minFilter=Le,e.magFilter=Le,e.needsUpdate=!0,e}const ox=rx();class ax{constructor(t,e,n,s,r,o,a){this.from=t,this.target=e,this.damage=s,this.showLaunch=r,this.onImpact=a,this.style=nx[n],this.to=e.getHitPosition(),this.path.subVectors(this.to,t),this.flightTime=Math.max(.09,this.path.length()/this.style.speed),this.tracer=new he(ix,new Wr({color:n==="infantry"?16774341:16767902,transparent:!0,depthWrite:!1,toneMapped:!1})),this.tip=this.createGlow(),this.burst=this.createGlow(),this.mesh.add(this.tracer,this.tip,this.burst),this.update(0,o)}mesh=new De;style;tracer;tip;burst;flightTime;path=new L;head=new L;tail=new L;direction=new L;to;elapsed=0;update(t,e,n=!0){const s=this.elapsed<this.flightTime,r=this.target.alive();s&&r&&(this.to.copy(this.target.getHitPosition()),this.path.subVectors(this.to,this.from)),this.elapsed+=t;const o=Math.min(1,this.elapsed/this.flightTime),a=o<1;if(this.tracer.visible=a&&this.showLaunch&&e,this.tip.visible=this.tracer.visible,this.burst.visible=e&&(!a||this.showLaunch),a){const l=this.style.trail/Math.max(this.style.trail,this.path.length());this.pointAt(o,this.head),this.pointAt(Math.max(0,o-l),this.tail),this.direction.subVectors(this.head,this.tail);const c=this.direction.length();c>0&&this.tracer.quaternion.setFromUnitVectors(sx,this.direction.multiplyScalar(1/c)),this.tracer.position.copy(this.head).lerp(this.tail,.5),this.tracer.scale.set(this.style.radius,Math.max(this.style.radius,c/2),this.style.radius),this.tip.position.copy(this.head),this.tip.scale.setScalar(this.style.radius*5.5),this.burst.position.copy(this.from),this.burst.scale.setScalar(this.style.flash),this.burst.material.opacity=Math.max(0,1-this.elapsed/.095)}else{s&&r&&n&&(this.target.takeDamage(this.damage),e&&this.onImpact?.());const l=(this.elapsed-this.flightTime)/this.style.impactTime;if(l>=1)return!0;this.burst.position.copy(this.to),this.burst.scale.setScalar(this.style.impact*(.62+l*.65)),this.burst.material.opacity=1-l}return!1}dispose(){this.tracer.material.dispose(),this.tip.material.dispose(),this.burst.material.dispose()}pointAt(t,e){e.copy(this.from).addScaledVector(this.path,t),e.y+=Math.sin(t*Math.PI)*this.style.arc}createGlow(){return new nv(new $h({map:ox,color:this.style.color,blending:Go,depthWrite:!1,toneMapped:!1}))}}const $n=4,lx=.22,cx=2.2,Du=6,ih=Du+1,sh=100;function hx(){const i=document.createElement("canvas").getContext("2d"),t=new jh(i.canvas);return t.flipY=!1,t.magFilter=Le,t.minFilter=Le,t.generateMipmaps=!1,{context:i,texture:t}}function rh(i){i.globalCompositeOperation="source-over",i.fillStyle="#000",i.fillRect(0,0,i.canvas.width,i.canvas.height),i.globalCompositeOperation="lighten"}const ux=`
  uniform mat4 uInverseProjection;
  uniform mat4 uCameraWorld;
  varying vec3 vRay;

  void main() {
    vec4 view = uInverseProjection * vec4(position.xy, 1.0, 1.0);
    vRay = mat3(uCameraWorld) * view.xyz;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`,dx=`
  uniform sampler2D uVision;
  uniform vec2 uArenaSize;
  uniform float uArenaFeather;
  uniform vec2 uMaskOrigin;
  uniform vec2 uMaskSize;
  uniform float uFogDistance;
  uniform float uBackdropScale;
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uMist;
  uniform vec3 uShade;
  uniform vec3 uNight;
  varying vec3 vRay;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 cell = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(cell), hash(cell + vec2(1, 0)), f.x),
               mix(hash(cell + vec2(0, 1)), hash(cell + vec2(1, 1)), f.x), f.y);
  }

  vec3 starfield(vec3 ray) {
    // Map world directions to an octahedron so the stars turn with the camera.
    vec2 sky = ray.xz / (abs(ray.x) + abs(ray.y) + abs(ray.z));
    if (ray.y > 0.0) sky = (1.0 - abs(sky.yx)) * (step(vec2(0.0), sky) * 2.0 - 1.0);
    vec2 grid = sky * 86.0;
    vec2 dx = dFdx(grid);
    vec2 dy = dFdy(grid);
    vec2 cell = floor(grid);
    float seed = hash(cell + vec2(13.0, 79.0));
    vec2 offset = 0.22 + 0.56 * vec2(hash(cell + 7.0), hash(cell + 19.0));
    vec2 delta = fract(grid) - offset;
    // Measure points in screen pixels to keep them round across the projection.
    float area = abs(dx.x * dy.y - dx.y * dy.x);
    vec2 screenDelta = vec2(delta.x * dy.y - delta.y * dy.x, dx.x * delta.y - dx.y * delta.x);
    float distanceToStar = length(screenDelta) / max(area, 0.0001);
    float size = mix(0.40, 1.24, pow(seed, 4.0));
    float point = 1.0 - smoothstep(size * 0.40, size + 0.50, distanceToStar);
    float glow = (1.0 - smoothstep(size, size * 2.2, distanceToStar)) * 0.08;
    float brightness = step(0.935, hash(cell)) * (point + glow) * mix(0.17, 0.75, seed * seed);
    return mix(vec3(0.50, 0.67, 1.0), vec3(1.0, 0.86, 0.66), hash(cell - 45.0)) * brightness;
  }

  void main() {
    vec3 ray = normalize(vRay);
    float groundDistance = cameraPosition.y / max(0.01, -ray.y);
    vec2 world = cameraPosition.xz + ray.xz * min(groundDistance, uFogDistance);
    vec2 maskUv = (world - uMaskOrigin) / uMaskSize;
    float mask = texture2D(uVision, maskUv).r;
    float ground = 1.0 - smoothstep(uFogDistance * 0.83, uFogDistance, groundDistance);
    vec2 edge = max(abs(world) - uArenaSize * 0.5, 0.0);
    float distanceFromArena = length(edge);
    float beyondArena = smoothstep(0.0, uArenaFeather, distanceFromArena);
    float reveal = smoothstep(0.0, 1.0, mask) * ground * (1.0 - beyondArena);
    float exterior = mix(1.0, smoothstep(0.0, 20.0 * uBackdropScale, distanceFromArena), ground);

    vec2 drift = world * 0.085 + vec2(uTime * 0.035, -uTime * 0.014);
    float clouds = 0.66 * noise(drift) + 0.25 * noise(drift * 2.2 + 13.0)
                   + 0.09 * noise(drift * 4.5 - 7.0);
    vec3 cloudsColor = mix(uDeep, uMist, smoothstep(0.15, 0.86, clouds));
    vec3 battlefieldFog = mix(uShade, cloudsColor, 0.23);
    vec3 mist = mix(battlefieldFog, cloudsColor, exterior);
    float density = mix(0.63, 0.81, exterior) + (clouds - 0.5) * mix(0.06, 0.18, exterior);
    float shallowView = 1.0 - smoothstep(0.07, 0.45, -ray.y);
    float outerFade = smoothstep(5.0, mix(29.0, 50.0, shallowView), distanceFromArena / uBackdropScale);
    float night = max(outerFade, 1.0 - ground);
    vec3 sky = uNight + starfield(ray) * smoothstep(0.77, 1.0, night);

    // Composite the opaque night against the translucent fog in a single pass.
    float mistWeight = density * (1.0 - reveal) * (1.0 - night);
    float opacity = mistWeight + night;
    vec3 dimmedMist = mix(mist, uNight, night * 0.70);
    vec3 color = (dimmedMist * mistWeight + sky * night) / max(opacity, 0.0001);
    gl_FragColor = vec4(color, opacity);
    #include <colorspace_fragment>
  }
`;class fx{vision=hx();airborneMaterials=new WeakMap;previousCircles=null;uniforms={uVision:{value:this.vision.texture},uArenaSize:{value:new tt},uArenaFeather:{value:Du},uMaskOrigin:{value:new tt},uMaskSize:{value:new tt},uFogDistance:{value:0},uBackdropScale:{value:1},uTime:{value:0},uDeep:{value:new Ot(7567225)},uMist:{value:new Ot(11317425)},uShade:{value:new Ot(1450027)},uNight:{value:new Ot(197899)},uInverseProjection:{value:new ne},uCameraWorld:{value:new ne}};constructor(t,e){this.resize(e);const n=new he(new Bn(2,2),new Nn({uniforms:this.uniforms,vertexShader:ux,fragmentShader:dx,transparent:!0,depthTest:!1,depthWrite:!1,toneMapped:!1}));n.frustumCulled=!1,n.renderOrder=sh,n.onBeforeRender=(s,r,o)=>{this.uniforms.uInverseProjection.value.copy(o.projectionMatrixInverse),this.uniforms.uCameraWorld.value.copy(o.matrixWorld)},t.add(n)}renderAboveFog(t){t.traverse(e=>{if(!(e instanceof he)||!(e.material instanceof We))return;const n=e.material;let s=this.airborneMaterials.get(n);s||(s=n.clone(),s.transparent=!0,s.blending=Ln,this.airborneMaterials.set(n,s)),e.material=s,e.renderOrder=sh+1})}resize(t){const{width:e,depth:n}=t,s=e+ih*2,r=n+ih*2,{context:o,texture:a}=this.vision;a.dispose(),o.canvas.width=s*$n,o.canvas.height=r*$n,rh(o),a.needsUpdate=!0,this.previousCircles=null,this.uniforms.uArenaSize.value.set(e,n),this.uniforms.uMaskOrigin.value.set(-s/2,-r/2),this.uniforms.uMaskSize.value.set(s,r);const l=zr(t);this.uniforms.uFogDistance.value=135*l,this.uniforms.uBackdropScale.value=l}update(t){const e=t.map(({x:r,z:o,radius:a})=>`${Math.round(r*$n*2)},${Math.round(o*$n*2)},${a}`).join(";");if(e===this.previousCircles)return;this.previousCircles=e;const n=this.vision.context;rh(n);const s=this.uniforms.uMaskOrigin.value;for(const{x:r,z:o,radius:a}of t){const l=(r-s.x)*$n,c=(o-s.y)*$n,h=Math.min(a*lx,cx),u=(a+h)*$n,f=(a-h)*$n,d=n.createRadialGradient(l,c,f,l,c,u);d.addColorStop(0,"#fff"),d.addColorStop(1,"#000"),n.fillStyle=d,n.fillRect(l-u,c-u,u*2,u*2)}this.vision.texture.needsUpdate=!0}animate(t){this.uniforms.uTime.value+=t}}const fi=.58,un=.46,Ss=.16,bs=.99,oh={ally:12138053,enemy:3239098},ah=new Map;function px(){const i=new Ki;for(let t=0;t<10;t++){const e=Math.PI/2+t*Math.PI/5,n=t%2===0?.25:.11,s=n*Math.cos(e),r=n*Math.sin(e);t===0?i.moveTo(s,r):i.lineTo(s,r)}return i.closePath(),new Qi(i)}function mx(i,t){const e=new Ki;e.moveTo(-un,0),e.lineTo(un,0),e.lineTo(un,Ss),e.lineTo(0,bs),e.lineTo(-un,Ss),e.closePath();const n=new al(e,{depth:fi*2,bevelEnabled:!1}).rotateY(Math.PI/2).translate(-fi,0,0),s=new Ot(oh[i]),r=s.clone().multiplyScalar(.68).getHex(),o=s.clone().lerp(new Ot(16309956),.34).getHex(),a=9205335;t(n,oh[i]),t(new Fe(fi*2+.035,.027,.032).translate(0,bs,0),o);const l=new Ki;l.moveTo(-.21,.01),l.lineTo(.21,.01),l.lineTo(0,.71),l.closePath();const c=bs-Ss,h=Math.atan(un/c),u=Math.hypot(un,c);for(const f of[-1,1]){const d=f>0?-h:-Math.PI+h,g=un*.48;t(px().rotateX(d).translate(0,bs-c*.48+.011,f*g),16772550);for(const m of[-.47,.47])t(new Bn(.035,u-.06).rotateX(d).translate(m,(bs+Ss)/2+.011,f*un/2),o),t(new Fe(.045,.19,.043).rotateX(f*.22).translate(m,.086,f*(un+.014)),a);t(new Fe(fi*2+.008,.028,.024).translate(0,Ss,f*un),o);const v=f*Math.PI/2;t(new Qi(e).rotateY(v).translate(f*(fi+.003),0,0),r),t(new Qi(l).rotateY(v).translate(f*(fi+.005),0,0),3156276);for(const m of[-1,1]){const p=new Ki;p.moveTo(m*.25,.012),p.lineTo(m*.16,.012),p.lineTo(m*.02,.64),p.lineTo(0,.72),p.closePath(),t(new Qi(p).rotateY(v).translate(f*(fi+.009),0,0),o)}}}function gx(i){const t=ah.get(i);if(t)return t.clone();const e=new Map;mx(i,(s,r)=>{const o=e.get(r)??[];for(const[a,l]of[1,.85,.9].entries()){const[c,h]=kr[a],u=s.index?s.toNonIndexed():s.clone();o.push(u.scale(l,l,l).translate(c,0,h))}e.set(r,o),s.dispose()});const n=new De;for(const[s,r]of e){const o=new he(Kr(r),new We({color:s,roughness:.95}));o.castShadow=!0,o.receiveShadow=!0,n.add(o);for(const a of r)a.dispose()}return ah.set(i,n),n.clone()}class vx extends Lu{constructor(t){super(t,!0,3);const e=gx(t);e.rotation.y=t==="ally"?Math.PI:0,this.add(e)}}const lh=[1,2,3],ch=.46,Iu=.99,Uu=.73,Ue=Uu/2,Sr=Iu/2,_x={ally:{walls:14209981,concrete:15853519,roof:9008488,frame:4673100,glass:5274504,reflection:9681338,trim:10896445},enemy:{walls:10201775,concrete:13359326,roof:5465987,frame:3225932,glass:4815512,reflection:10733789,trim:4351372}},xx=new We({vertexColors:!0,roughness:.78}),hh=new Map;function yx(i,t){const e=`${i}:${t}`,n=hh.get(e);if(n)return n;const{walls:s,concrete:r,roof:o,frame:a,glass:l,reflection:c,trim:h}=_x[i],u=t*ch,f=[],d=(v,m,p,y,_,x,P)=>{const A=new Fe(v,m,p).translate(y,_,x),w=new Ot(P),R=A.getAttribute("position").count,b=new ie(new Float32Array(R*3),3);for(let S=0;S<R;S++)b.setXYZ(S,w.r,w.g,w.b);A.setAttribute("color",b),f.push(A)};d(Iu,u,Uu,0,u/2,0,s),d(1.055,.065,.795,0,u+.015,0,r),d(.98,.022,.72,0,u+.055,0,o);for(const v of[-1,1])d(1.035,.071,.043,0,u+.075,v*.367,o),d(.038,.071,.7,v*.491,u+.075,0,o);d(.27,.35,.024,0,.175,Ue+.008,a),d(.21,.29,.012,0,.168,Ue+.025,l),d(.02,.29,.015,0,.168,Ue+.031,a),d(.34,.048,.19,0,.388,Ue+.042,h),d(.29,.03,.1,0,.015,Ue+.026,r);for(let v=0;v<t;v++){const m=v*ch+.245;v>0&&d(1.02,.045,.77,0,m-.245,0,r);for(const p of[-1,1]){d(.018,.215,.44,p*(Sr+.003),m,0,a),d(.012,.174,.4,p*(Sr+.012),m,0,l),d(.013,.174,.019,p*(Sr+.018),m,0,a),d(.013,.024,.4,p*(Sr+.017),m+.067,0,c);for(const y of[-.31,.31]){const _=i==="ally"?.23:.19;d(.25,_+.04,.025,y,m,p*(Ue+.004),a),d(.212,_,.012,y,m,p*(Ue+.016),l),d(.019,_,.015,y,m,p*(Ue+.021),a),d(.21,.022,.014,y,m+_/2-.021,p*(Ue+.021),c),d(.28,.023,.06,y,m-_/2-.012,p*(Ue+.021),r)}}i==="ally"&&v>0?(d(.19,.29,.021,0,m,Ue+.006,a),d(.14,.245,.017,0,m,Ue+.018,l),d(.023,.39,.03,.141,m,Ue+.015,h)):i==="enemy"&&d(.42,.04,.013,0,m-.143,-Ue-.008,h)}if(i==="ally"){d(.36,.05,.23,-.22,u+.083,.075,a),d(.325,.015,.2,-.22,u+.113,.075,l);for(const v of[-.3,-.22,-.14])d(.01,.01,.2,v,u+.124,.075,c);d(.325,.01,.01,-.22,u+.124,.075,c)}else{d(.32,.135,.25,.17,u+.125,-.13,r),d(.36,.023,.285,.17,u+.203,-.13,a);for(const v of[-.027,0,.027])d(.217,.012,.018,.17,u+.12+v,0,o)}const g=Kr(f);for(const v of f)v.dispose();return hh.set(e,g),g}class Mx extends Lu{constructor(t){const e=Math.floor(Math.random()*kr.length);super(t,!1,e);const n=t==="ally"?-1:1;for(const[s,[r,o]]of kr.entries()){if(s===e)continue;const a=lh[Math.floor(Math.random()*lh.length)],l=new he(yx(t,a),xx);l.position.set(r*n,0,o*n),l.rotation.y=t==="ally"?Math.PI:0,l.castShadow=!0,l.receiveShadow=!0,this.add(l)}}}function Sx({width:i,depth:t,townRows:e,townColumns:n}){const s=[{x:0,z:-t/2+1.5*Te,isMainBase:!0}],r=i/2-(3*Te+i*.055),o=r+Te,a=4.1*Te+t*.025,l=(t/2-8*Te-a)/Math.max(1,e-1),c=2*r/(n-1),h=Math.min(4*Te,c*.25);for(let u=0;u<e;u++)for(let f=0;f<n;f++){const d=-r+f*c,g=Math.max(-o,d-h),v=Math.min(o,d+h),m=g+Math.random()*(v-g),p=-a-u*l+(Math.random()-.5)*2*Te;s.push({x:m,z:p,isMainBase:!1})}return s}class bx{constructor(t,e,n){this.arena=n,this.scene=t,this.events=e,this.fog=new fx(t,n),this.buildArena(),this.updateVisibility()}units=[];towers=[];projectiles=[];scene;events;vision={ally:[],enemy:[]};visibleEnemies={ally:new Set,enemy:new Set};fog;environmentTime=0;aircraftRotors=new Map;nextId=1;playerTeam="ally";finished=!1;pendingDeployments=[];buildArena(){const t=Sx(this.arena);for(const e of["ally","enemy"])for(const[n,{x:s,z:r,isMainBase:o}]of t.entries()){const a=o?new vx(e):new Mx(e);a.faceViewer(this.playerTeam);const l=o?ml:jr.get("building","flag-small")?.hp??900,c=new L(s,0,e==="ally"?r:-r),h=new ex(`${e}-${o?"base":"town"}-${n}`,e,c,a,l,o);this.towers.push(h),a.position.copy(c),a.wave(this.environmentTime),this.scene.add(a)}}planDeployment(t,e,n,s){const r=za(e,t);if(this.finished||!r||!R_({x:n,z:s},this.arena))return null;const o=r.scale*(qe(r.model)==="infantry"?.35:.68);let a=ka({x:n,z:s},o,this.arena);if(r.flightAltitude===0){const c=this.towers.find(h=>h.alive()&&Cr(a,o,h));if(c){const h=c.radius+o;if(!r.airDefense||c.isMainBase||h>=c.occupyRadius)return null;const u=a.x-c.pos.x,f=a.z-c.pos.z,d=Math.hypot(u,f),g=(h+c.occupyRadius)/2;if(a=ka({x:c.pos.x+(d>0?u/d:0)*g,z:c.pos.z+(d>0?f/d:e==="ally"?-1:1)*g},o,this.arena),this.towers.some(v=>v.alive()&&Cr(a,o,v)))return null}}const l={x:a.x,z:(e==="ally"?-1:1)*(this.arena.depth/2-o)};return{team:e,stats:r,radius:o,entry:l,destination:a}}deployUnit(t,e,n,s){const r=this.planDeployment(t,e,n,s);return r?(this.pendingDeployments.push(r),this.enterQueuedUnits(),!0):!1}enterQueuedUnits(){let t=0;for(;t<this.pendingDeployments.length;){const e=this.pendingDeployments[t];if(this.units.some(n=>n.alive()&&n.pos.y===e.stats.flightAltitude&&Cr(e.entry,e.radius,n))){t++;continue}this.pendingDeployments.splice(t,1),this.spawnUnit(e)}}spawnUnit({team:t,stats:e,radius:n,entry:s,destination:r}){const o=vl(e.model,t);o.scale.setScalar(e.scale);const a=new jc(`u${this.nextId++}`,t,e,n,o,s,r,this.arena);o.position.copy(a.pos),a.flying&&(this.fog.renderAboveFog(o),this.aircraftRotors.set(a,{main:o.getObjectByName(Tu),tail:o.getObjectByName(Au)})),this.scene.add(o),this.units.push(a),o.visible=t===this.playerTeam||this.inVision(this.playerTeam,s),this.events.emit("unit-spawned",a)}setPlayerTeam(t){this.playerTeam=t;for(const e of this.towers)e.mesh.faceViewer(t);this.updateVisibility()}inVision(t,e){return this.vision[t].some(n=>Je(n,e)<=n.radius**2)}animateEnvironment(t){this.environmentTime+=t,this.fog.animate(t);for(const e of this.towers)e.mesh.wave(this.environmentTime);for(const[e,{main:n,tail:s}]of this.aircraftRotors)n&&(n.rotation.y-=t*23),s&&(s.rotation.x+=t*40),e.mesh.position.y=e.pos.y+Math.sin(this.environmentTime*3.4+e.pos.x*.15)*.08;this.finished&&this.updateProjectiles(t,this.projectiles.length,!1)}update(t){if(this.finished)return;for(const r of this.units)r.advanceSpawnProtection(t);this.updateVisibility(),this.updateTargets();const e=this.projectiles.length,n=this.updateUnits(t);this.updateProjectiles(t,e);const s=!this.finished&&this.updateOccupations(t,n);this.cleanupDead(),(s||this.finished)&&this.updateVisibility(),this.finished||this.enterQueuedUnits()}updateVisibility(){this.vision.ally.length=0,this.vision.enemy.length=0,this.visibleEnemies.ally.clear(),this.visibleEnemies.enemy.clear();const t=Math.hypot(this.arena.width,this.arena.depth),e=(n,{x:s,z:r},o)=>{this.vision[n].push({x:s,z:r,radius:Math.min(o,t)})};for(const n of this.towers)!n.alive()||!n.team||e(n.team,n.pos,this.arena.siteVision);for(const n of this.units)n.alive()&&e(n.team,n.pos,n.stats.visionRange);this.fog.update(this.vision[this.playerTeam]);for(const n of this.units){const s=n.team==="ally"?"enemy":"ally",r=this.inVision(s,n.pos);r&&this.visibleEnemies[s].add(n.id),n.mesh.visible=n.team===this.playerTeam||r}}updateOccupations(t,e){let n=!1;for(const s of this.towers){if(s.isMainBase||!s.alive())continue;const r=this.units.filter(f=>f.alive()&&Je(f.pos,s.pos)<=s.occupyRadius**2),o=r.filter(f=>!f.isDeploying&&f.team!==s.team),a=o.filter(f=>!f.flying&&!f.stats.airDefense),l=a.length?a:o.filter(f=>!f.flying),c=l[0]??o[0];if(!c||r.some(f=>f.team!==c.team&&(!f.flying||c.flying||l.some(d=>d.team===c.team&&d.canReachAltitude(f.pos.y))))){s.resetOccupation();continue}const h=e.get(s);if(h&&(!a.length||h.groundFight||a.some(f=>f.team===c.team&&h.nearbyParticipants.has(f.id)))){s.resetOccupation();continue}const u=s.advanceOccupation(c.team,t);if(u){if(n=!0,u==="neutralized"){this.events.emit("town-neutralized",s);continue}this.events.emit("town-captured",s)}}return n}damageMainBase(t,e,n){this.finished||!t.alive()||(t.hp=Math.max(0,t.hp-e),t.hp===0&&this.finishMatch({winner:n==="ally"?"enemy":"ally",reason:"main-base-destroyed"}))}finishMatch(t){this.finished||(this.finished=!0,this.events.emit("game-over",t))}updateTargets(){for(const t of this.units){if(!t.alive()||t.isDeploying||t.stats.airDefense)continue;const e=this.visibleEnemies[t.team];let n=null,s=1/0;for(const w of this.units){if(w.team===t.team||!w.alive()||!e.has(w.id)||!t.canReachAltitude(w.pos.y))continue;const R=Je(t.pos,w.pos);R<s&&(s=R,n=w)}let r=null,o=1/0,a=null,l=1/0,c=null,h=1/0,u=null,f=1/0,d=null,g=null,v=1/0,m=null;const p=t.stats.moveDir;for(const w of this.towers){if(!w.alive())continue;if(w.isMainBase){w.team!==t.team&&(d=w);continue}const R=Je(t.pos,w.pos),b=w.occupyTeam!==null&&w.occupyTeam!==t.team;if((w.team!==t.team||b)&&R<l&&(l=R,a=w),w.team===t.team){b&&R<o&&(o=R,r=w);continue}w.id===t.townEngagementId&&(m=w),R<=w.occupyRadius**2&&R<v&&(g=w,v=R),R<h&&(h=R,c=w),(p===0&&w.pos.x<0||p===1&&w.pos.x>0)&&R<f&&(f=R,u=w)}const y=n&&l<=s?a:null,_=s<=yi.maxChase**2?n:null,x=!y&&s<h?_:null,P=g??m;let A;if(P){const w=s<ts.townEngageDistance**2?x:null,R=g??y??P;t.townEngagementId=w||!g&&R===P?P.id:null,A=w??R}else{t.townEngagementId=null;const w=u??c;A=y??x??(_?w:r??w)??d}t.target=A?this.toTarget(A):null}}toTarget(t){const e={id:t.id,pos:t.pos,radius:t.radius,alive:()=>t.alive()};if(t instanceof jc)return{...e,kind:"unit",team:t.team,armor:t.stats.armor,takeDamage:s=>t.takeDamage(s),getHitPosition:()=>t.mesh.localToWorld(new L(0,.5,0))};const n=t.team;return t.isMainBase&&n?{...e,kind:"base",team:n,armor:0,takeDamage:s=>this.damageMainBase(t,s,n),getHitPosition:()=>t.mesh.localToWorld(new L(0,.45,0))}:{...e,kind:"town",team:n,occupyRadius:t.occupyRadius}}findAttackTarget=t=>{const e=t.stats.attackPriority,n=this.visibleEnemies[t.team],s=t.stats.range**2;let r=null,o=1/0,a=null,l=1/0;for(const f of this.units){if(f.team===t.team||!f.alive()||!n.has(f.id)||!t.canReachAltitude(f.pos.y))continue;const d=Je(t.pos,f.pos);d<o&&(r=f,o=d),e&&f.stats.pieceType===e&&d<=s&&d<l&&(a=f,l=d)}const c=a??r;if(c&&o<=s)return this.toTarget(c);if(t.stats.airDefense)return null;const h=this.enemyBase(t.team),u=h&&this.toTarget(h);return u?.kind==="base"&&t.inAttackRange(u)?u:c&&this.toTarget(c)};enemyBase(t){return this.towers.find(e=>e.isMainBase&&e.team!==t&&e.alive())}updateUnits(t){const e=this.towers.filter(o=>o.alive()),n=new Map([[0,[...e]]]);for(const o of this.units){if(!o.alive())continue;const a=n.get(o.pos.y);a?a.push(o):n.set(o.pos.y,[o])}const s=e.filter(o=>!o.isMainBase),r=new Map;for(const o of this.units){if(!o.alive())continue;const a=o.update(t,n.get(o.pos.y),this.findAttackTarget);if(o.mesh.position.copy(o.pos),!a)continue;const{target:l}=a;for(const c of s){const h=c.occupyRadius**2,u=Je(o.pos,c.pos)<=h,f=Je(l.pos,c.pos)<=h;if(!u&&!f)continue;let d=r.get(c);d||(d={groundFight:!1,nearbyParticipants:new Set},r.set(c,d)),!o.flying&&l.pos.y===0&&(d.groundFight=!0),u&&d.nearbyParticipants.add(o.id),f&&d.nearbyParticipants.add(l.id)}a.fired&&this.launchShot(o,l,a.damage)}return r}launchShot(t,e,n){const s=t.mesh.getObjectByName(bu),r=t.mesh.position,o=s?s.getWorldPosition(new L):new L(r.x,r.y+.5,r.z),a=e.getHitPosition(),l=new L(a.x-r.x,0,a.z-r.z),c=new L(o.x-r.x,0,o.z-r.z),h=c.dot(l),u=l.lengthSq()*.84;h>u&&(o.x=r.x+c.x*u/h,o.z=r.z+c.z*u/h);const f=qe(t.stats.model),d=new ax(o,e,f,n,t.mesh.visible,this.isHitVisible(e),()=>this.events.emit("combat-impact",f));this.projectiles.push(d),this.scene.add(d.mesh),t.mesh.visible&&this.events.emit("combat-shot",f)}isHitVisible(t){return t.kind==="base"||t.team===this.playerTeam||this.inVision(this.playerTeam,t.pos)}updateProjectiles(t,e,n=!0){this.projectiles.length!==0&&(this.projectiles=this.projectiles.filter((s,r)=>r>=e||!s.update(t,this.isHitVisible(s.target),n&&!this.finished)?!0:(this.removeProjectile(s),!1)))}removeProjectile(t){this.scene.remove(t.mesh),t.dispose()}cleanupDead(){const t=this.units.filter(n=>!n.alive());for(const n of t)this.scene.remove(n.mesh),this.aircraftRotors.delete(n),this.events.emit("unit-dead",n);this.units=this.units.filter(n=>n.alive());const e=this.towers.filter(n=>!n.alive());for(const n of e)this.scene.remove(n.mesh),n.mesh.dispose(),this.events.emit("tower-destroyed",n);this.towers=this.towers.filter(n=>n.alive())}getTowerCount(t){return this.towers.filter(e=>e.team===t&&e.alive()).length}getMainBasePosition(t){return this.towers.find(e=>e.isMainBase&&e.team===t&&e.alive())?.pos}getElixirBonus(t){let e=0;for(const n of this.towers)!n.isMainBase&&n.team===t&&n.alive()&&e++;return e*In.bonusPerTown}reset(t=this.arena){this.finished=!1;for(const e of this.units)this.scene.remove(e.mesh);this.aircraftRotors.clear(),this.units=[];for(const e of this.towers)this.scene.remove(e.mesh),e.mesh.dispose();this.towers=[];for(const e of this.projectiles)this.removeProjectile(e);this.projectiles=[],this.pendingDeployments.length=0,this.nextId=1,t!==this.arena&&(this.arena=t,this.fog.resize(t)),this.buildArena(),this.updateVisibility()}}class Ex{constructor(t){this.events=t}elixir=In.start;baseLevel=tn.startLevel;cap=Rn.small.elixirCap;reset(t=this.cap){this.cap=t,this.elixir=In.start,this.baseLevel=tn.startLevel,this.emitChange()}update(t,e){const n=Math.floor(this.elixir);this.elixir=vu(this.elixir,t,e,this.cap),Math.floor(this.elixir)!==n&&this.emitChange()}canSpend(t){return this.elixir>=t}spend(t){return this.canSpend(t)?(this.elixir-=t,this.emitChange(),!0):!1}upgradeBase(){const{maxLevel:t,upgradeCost:e}=tn;return this.baseLevel>=t||!this.canSpend(e)?!1:(this.baseLevel++,this.spend(e))}emitChange(){this.events.emit("elixir-changed",{points:this.elixir,cap:this.cap,baseLevel:this.baseLevel})}}function Va(i,t){const e=new Map;for(const s of i){if(s.stars>t)continue;const r=e.get(s.stars);r?r.push(s):e.set(s.stars,[s])}const n=[...e.values()];return n.length?Array.from({length:_u},()=>{const s=n[Math.floor(Math.random()*n.length)];return s[Math.floor(Math.random()*s.length)]}):[]}class wx{events;aiElixir=4;timer=2;difficulty=.8;baseLevel=tn.startLevel;hand=[];deploymentsSinceUpgrade=0;constructor(t){this.events=t,this.events.on("ai-deploy-success",({unitId:e,cost:n})=>{this.aiElixir=Math.max(0,this.aiElixir-n),this.deploymentsSinceUpgrade++;const s=this.hand.findIndex(r=>r.id===e);s>=0&&this.hand.splice(s,1)})}reset(){this.aiElixir=4,this.timer=2,this.baseLevel=tn.startLevel,this.deploymentsSinceUpgrade=0,this.refreshHand()}refreshHand(){this.hand=[]}update(t,e,n,s){if(this.aiElixir=vu(this.aiElixir,t,n,s.elixirCap),this.timer-=t,this.timer<=0){if(this.timer=1.5+Math.random(),Math.random()>=this.difficulty)return;const r=Jr(e);this.hand.length||(this.hand=Va(r,this.baseLevel));const{maxLevel:o,upgradeCost:a}=tn,l=this.deploymentsSinceUpgrade>=2||!this.hand.length&&r.length>0;if(this.baseLevel<o&&l){if(this.aiElixir<a)return;this.aiElixir-=a,this.baseLevel++,this.deploymentsSinceUpgrade=0,this.hand=Va(r,this.baseLevel);return}this.deployRandom(e,s)}}deployRandom(t,{width:e,depth:n}){const s=this.hand.filter(l=>l.cost<=this.aiElixir);if(s.length===0)return;const r=s[Math.floor(Math.random()*s.length)],o=(Math.random()-.5)*(e-1),a=(t==="ally"?-1:1)*(n/2-8-Math.random()*5);this.events.emit("ai-deploy",{unitId:r.id,x:o,z:a})}}const Tx="./icons.svg";function qt(i){return`<svg class="ui-icon ui-icon--${i}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="${Tx}#${i}"></use></svg>`}class Ax{root;events;table;el;constructor(t,e){this.root=t,this.events=e,this.table=uu(),this.el=document.createElement("div"),this.el.id="editor-overlay",this.el.className="hidden",this.root.appendChild(this.el),this.render()}open(){this.el.classList.remove("hidden"),this.events.emit("game-pause",!0)}close(){this.el.classList.add("hidden"),this.events.emit("game-pause",!1),this.events.emit("editor-closed",void 0)}render(){const t=this.el.querySelector(".editor-table-scroll")?.scrollLeft??0;this.el.innerHTML=`
      <div class="editor-head">
        <div>
          <h1 class="icon-label">${qt("settings")} <span>棋子参数数据库</span></h1>
          <div class="hint">点击列头加号可插入兵种。费用最高 ${Nr} 点，星级决定解锁等级，防空棋子到点驻守且只打空中目标。射高是可攻击的目标高度上限。修改自动保存。</div>
        </div>
        <div class="editor-actions">
          <button class="editor-export icon-label" id="editor-export" type="button">${qt("download")} <span>导出 JSON</span></button>
          <button class="editor-close icon-label" id="editor-close" type="button">${qt("close")} <span>关闭</span></button>
        </div>
      </div>
      <div class="editor-tables single">${this.tableHtml()}</div>
      <div class="editor-save-tip">数据保存在本地浏览器（localStorage），刷新不丢失；「导出 JSON」可下载全部参数</div>
    `,this.el.querySelector(".editor-table-scroll").scrollLeft=t,this.bindEvents()}tableHtml(){const t=this.table,e=t.columns.map((s,r)=>`<th class="col-head">
            <button class="editor-add-btn editor-insert-btn icon-label" type="button" data-add-col="${r}" title="在此列左侧插入兵种" aria-label="${Ze(`在「${s}」前插入兵种`)}">${qt("plus")}</button>
            <input class="name-input" data-col-name="${r}" value="${Ze(s)}">
            <button class="editor-del-btn icon-label" type="button" data-del-col="${r}" title="删除该兵种" aria-label="${Ze(`删除兵种 ${s}`)}">${qt("close")}</button>
          </th>`).join(""),n=t.rows.map((s,r)=>{const o=us(s),a=hu(s),l=s.trim()===bi,c=s.trim()===Ei,h=s.trim()===Fr,u=s.trim()===ul||s.trim()===Or,f=Ba(s),d=s.trim()===Ls,g=s.trim()===dl,v=t.columns.map((y,_)=>{const x=t.cells[r]?.[_]??(l||c?"":0);if(o)return`<td><select data-cell="${r},${_}"><option value="0"${x===0?" selected":""}>龙</option><option value="1"${x===1?" selected":""}>鹰</option></select></td>`;if(a)return`<td><select data-cell="${r},${_}"><option value="0"${x===0?" selected":""}>左</option><option value="1"${x===1?" selected":""}>右</option></select></td>`;if(l||c)return`<td><input type="text" data-cell="${r},${_}" data-text-cell aria-label="${Ze(`${y} ${s}`)}" placeholder="${c?"就近":"兵 / 甲 / 空"}" value="${Ze(String(x))}"></td>`;if(g){const P=Number(x)===1;return`<td><select data-cell="${r},${_}" aria-label="${Ze(`${y} ${s}`)}"><option value="0"${P?"":" selected"}>否</option><option value="1"${P?" selected":""}>是</option></select></td>`}if(h||u||f||d){const P=f?` max="${Nr}"`:d?` max="${Zr}"`:"";return`<td><input type="number" min="${d?1:0}"${P} step="${d?1:"any"}" data-cell="${r},${_}" aria-label="${Ze(`${y} ${s}`)}" value="${Ze(String(x))}"></td>`}return`<td><input type="text" data-cell="${r},${_}" value="${Ze(String(x))}"></td>`}).join(""),m=o?' title="阵营：龙 / 鹰"':a?' title="移动方向：左 / 右"':"";return`<tr><th class="row-head" scope="row">${l||c||h||u||d||g?Ze(s):`<input class="name-input" data-row-name="${r}" value="${Ze(s)}"${m}><button class="editor-del-btn icon-label" type="button" data-del-row="${r}" title="删除该属性" aria-label="${Ze(`删除属性 ${s}`)}">${qt("close")}</button>`}</th>${v}<td></td></tr>`}).join("");return`
      <div class="editor-table-card">
        <div class="editor-table-scroll">
          <table class="editor-table">
            <thead>
              <tr>
                <th>属性 \\ 兵种</th>
                ${e}
                <th><button class="editor-add-btn icon-label" type="button" data-add-col="${t.columns.length}" aria-label="新增兵种列">${qt("plus")} <span>列</span></button></th>
              </tr>
            </thead>
            <tbody>
              ${n}
              <tr>
                <th class="row-head"><button class="editor-add-btn icon-label" type="button" data-add-row aria-label="新增属性行">${qt("plus")} <span>行</span></button></th>
                <td colspan="${t.columns.length+1}"></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `}bindEvents(){this.el.querySelector("#editor-close").addEventListener("click",()=>this.close()),this.el.querySelector("#editor-export").addEventListener("click",()=>{const t=u_(this.table),e=new Blob([t],{type:"application/json"}),n=URL.createObjectURL(e),s=document.createElement("a");s.href=n,s.download="long-eagle-pieces.json",s.click(),URL.revokeObjectURL(n)}),this.el.querySelectorAll("[data-cell]").forEach(t=>{t.addEventListener("change",()=>{const[e,n]=String(t.dataset.cell).split(",").map(Number),s=t.value.trim(),r=Number(s);if(t instanceof HTMLInputElement&&t.type==="number"&&this.table.cells[e]){const o=this.table.rows[e],a=o.trim()===Ls?pl(r):Ba(o)?fl(r):Math.max(0,Number.isFinite(r)?r:0);this.table.cells[e][n]=a,t.value=String(a)}else this.table.cells[e]&&(this.table.cells[e][n]=!t.hasAttribute("data-text-cell")&&s!==""&&Number.isFinite(r)?r:s);di(this.table)})}),this.el.querySelectorAll("input[data-col-name]").forEach(t=>{t.addEventListener("change",()=>{const e=Number(t.dataset.colName),n=t.value.trim();n&&(this.table.columns[e]=n,t.parentElement?.querySelector("[data-add-col]")?.setAttribute("aria-label",`在「${n}」前插入兵种`),t.parentElement?.querySelector("[data-del-col]")?.setAttribute("aria-label",`删除兵种 ${n}`)),di(this.table)})}),this.el.querySelectorAll("input[data-row-name]").forEach(t=>{t.addEventListener("change",()=>{const e=Number(t.dataset.rowName),n=t.value.trim();n&&(this.table.rows[e]=n),di(this.table)})}),this.el.querySelectorAll("[data-add-col]").forEach(t=>{t.addEventListener("click",()=>{const e=window.prompt("新兵种（棋子）名称：")?.trim();if(!e)return;const n=Number(t.dataset.addCol);this.table.columns.splice(n,0,e),this.table.cells.forEach((s,r)=>{const o=this.table.rows[r].trim(),a=o===bi||o===Ei?"":o===Ls?1:0;for(;s.length<n;)s.push(a);s.splice(n,0,a)}),di(this.table),this.render(),this.el.querySelector(`[data-col-name="${n}"]`)?.focus()})}),this.el.querySelectorAll("[data-add-row]").forEach(t=>{t.addEventListener("click",()=>{const e=window.prompt("新属性名称：");e&&(this.table.rows.push(e),this.table.cells.push(new Array(this.table.columns.length).fill(0)),di(this.table),this.render())})}),this.el.querySelectorAll("[data-del-col]").forEach(t=>{t.addEventListener("click",()=>{if(this.table.columns.length<=1){window.alert("至少保留一个兵种");return}const e=Number(t.dataset.delCol),n=this.table.columns[e];if(window.confirm(`确定删除兵种「${n}」吗？`)){this.table.columns.splice(e,1);for(const s of this.table.cells)s.splice(e,1);di(this.table),this.render()}})}),this.el.querySelectorAll("[data-del-row]").forEach(t=>{t.addEventListener("click",()=>{if(this.table.rows.length<=1){window.alert("至少保留一个属性");return}const e=Number(t.dataset.delRow),n=this.table.rows[e];window.confirm(`确定删除属性「${n}」吗？`)&&(this.table.rows.splice(e,1),this.table.cells.splice(e,1),di(this.table),this.render())})})}}function Rx(i,t,e){const n=i.ownerDocument,s=n.defaultView,r=s.matchMedia("(any-pointer: coarse)"),o=s.matchMedia("(orientation: portrait)"),a=s.screen.orientation,l=()=>n.fullscreenElement===i;let c=!1,h=!1;const u=()=>{const d=l(),g=d?"退出全屏":"全屏";t.innerHTML=`${qt(d?"fullscreen-exit":"fullscreen")} <span>${g}</span>`,t.title=g,!d&&h&&(h=!1,a?.unlock?.())},f=async()=>{try{if(a?.lock){await a.lock("landscape"),l()?h=!0:a.unlock?.();return}}catch{}l()&&o.matches&&e("请旋转设备横屏游玩")};n.addEventListener("fullscreenchange",u),t.addEventListener("click",async d=>{if(c)return;const g=l(),v=r.matches||"pointerType"in d&&d.pointerType==="touch";if(!g&&(!n.fullscreenEnabled||!i.requestFullscreen)){e(v?"当前浏览器不支持游戏全屏，可手动横屏游玩":"当前浏览器不支持游戏全屏");return}c=!0;try{g?await n.exitFullscreen():(await i.requestFullscreen({navigationUI:"hide"}),l()&&v&&f())}catch{e(g?"暂时无法退出全屏":v&&o.matches?"暂时无法进入全屏，可手动横屏游玩":"暂时无法进入全屏")}finally{c=!1,u()}}),u()}const Cx=new Map([["95式步枪列兵","95式自动步枪是中国研制的无托式步枪。它的枪身轮廓紧凑，弹匣位于握把后方，早期型上方有醒目的提把。1997年，驻港部队进驻香港时携带的95式步枪进入公众视野。它也是中国从传统有托步枪转向无托设计的一代代表。"],["M4A1卡宾枪步兵","M4A1是美国M4卡宾枪系列的改进型。该系列源自M16步枪家族，保留了相近的整体轮廓，枪身则更短。M4于1994年开始服役，美军于2011年启动向M4A1的改进计划。紧凑枪身和伸缩枪托是这一枪族常见的外观特征。"],["59式中型坦克","59式是新中国早期能够成批制造的中型坦克，正式名称为1959年式中型坦克。同年国庆阅兵上，国产59式坦克首次公开亮相。低矮的履带车体与圆钝的铸造炮塔构成了它最容易辨认的外形，此后多款国产坦克沿用了相近的轮廓。"],["15式轻型坦克","15式是中国研制的履带式轻型坦克。2018年国防部确认该型坦克已列装，次年它在国庆七十周年阅兵的轻型装甲方队中亮相。同为履带坦克，15式在车身尺寸和整体重量上走的是轻型路线，外观以紧凑车身和棱角分明的炮塔为特征。"],["96主战坦克","96式是中国研制的履带式主战坦克，曾与99式和88B式坦克一同参加1999年国庆五十周年阅兵。宽履带和低矮车体是这一系列的外形特征。它的改进型96A后来也为公众所熟悉，曾参加2015年国际军事比赛的坦克两项。"],["99式主战坦克","99式是中国研制的履带式主战坦克，与96式在1999年国庆五十周年阅兵中同场亮相。低矮的宽车身、棱角明显的炮塔和侧边的履带构成了这一系列的外形。后续的99A经过进一步改进，曾参加2015年胜利日阅兵。"],["M10“布克”战车","M10“布克”是美国研制的履带式装甲战车。它原属机动防护火力项目，2023年获名布克，用以纪念两位同姓的美国陆军军人罗伯特与斯蒂文。美国陆军于2024年举行首车交付仪式，次年宣布结束原计划中的采购。"],["M1主战坦克","M1“艾布拉姆斯”是美国研制的履带式主战坦克，名称纪念曾任美国陆军参谋长的克雷顿·艾布拉姆斯将军。该车于1980年进入部队，后来发展出M1A1、M1A2等改型。低矮宽大的车身和向后延伸的方形炮塔是这一家族的典型轮廓。"],["04A式履带步战车","04A式是中国研制的履带式步兵战车。车内设有步兵乘员舱，车顶装有炮塔，方正的车身和明显的后舱轮廓便于从外观上辨认。它在2015年胜利日阅兵中亮相，之后又与08式轮式步兵战车一同参加了2017年建军九十周年阅兵。"],["M2步兵战车","M2“布雷德利”是美国履带式步兵战车，以美国陆军将领奥马尔·布雷德利命名，于1981年投入生产。高大的履带车体内设有装甲乘员舱，车顶有一座小炮塔。布雷德利系列还包括与它外形相近的M3骑兵战车，两者拥有共同的车体基础。"],["PCL-181型车载加榴炮","PCL-181是中国研制的轮式车载加榴炮。它把火炮与卡车结合在同一辆车上，前端是封闭的驾驶室，后部敞开。长炮管与轮式卡车车身构成了它醒目的轮廓。中国军网于2020年报道了该型装备向东部战区陆军交付的消息。"],["PLZ-05自行榴弹炮","PLZ-05是中国研制的履带式自行加榴炮，通常称05式自行加榴炮。它把火炮、自行底盘和装甲舱室结合在一起，方正而高大的炮塔与长炮管形成醒目的外形。该型火炮曾在2015年胜利日阅兵和2017年建军九十周年阅兵的装备方队中出现。"],["M777榴弹炮","M777是英国BAE系统公司发展的轻型牵引榴弹炮，早期面向美国陆军和海军陆战队研制，后来也获加拿大、澳大利亚等国采用。它采用独立的轮式炮架，长炮身和开敞的炮架勾勒出鲜明的轮廓，整门炮作为一项独立装备交付。"],["M109自行榴弹炮","M109是美国研制的履带式自行榴弹炮，1963年开始交付部队，后来发展成延续数十年的火炮家族。它由履带车身与安装火炮的装甲炮塔组成，外形常见高大的方形上装。后续的M109A6被命名为“帕拉丁”，也是这个系列广为人知的改型。"],["ZBL-08式轮式步兵战车","ZBL-08是中国08式轮式装甲车族中的步兵战车。它的八轮底盘、长车体和车顶炮塔容易辨认，家族内还有装甲输送等其他车型。08式轮式步兵战车在2017年建军九十周年阅兵中与04A式履带步兵战车一起组成受阅方队。"],["“斯特赖克”装甲车","斯特赖克是美国陆军的八轮装甲车系列，首批车辆于2002年抵达华盛顿州刘易斯堡。车名纪念两位姓斯特赖克的荣誉勋章获得者。车体两侧各有四个车轮，底盘衍生出步兵输送、侦察和指挥等多种型号，各型车辆的上部外观也有所不同。"],["直-9W","直-9W是从中国直-9通用直升机发展而来的武装型，曾在1999年国庆五十周年阅兵中亮相。它保留宽阔的前舱玻璃、圆润的机身和涵道尾桨。与同属直-9家族的其他型号相比，直-9W的侧面轮廓多了短翼，机鼻仍带有原有的圆弧线条。"],["直-19","直-19是中国研制的轻型武装侦察直升机，2015年曾与直-10同场参加胜利日阅兵。它采用前后排列的座舱，机鼻细长，尾桨藏在尾部的圆形涵道中。远看时，尾部的圆孔和前部狭窄的座舱玻璃是辨认直-19的两个明显特征。"],["直-10","直-10是中国研制的中型专用武装直升机，参加过2015年胜利日阅兵。机体较窄，前后排列的两个座舱形成阶梯状轮廓，机身侧面伸出短翼。与带圆形涵道尾桨的直-19相比，直-10的外露式尾桨和粗一些的机身更容易从侧面辨认。"],["AH-6 小鸟","AH-6“小鸟”是“小鸟”直升机家族的轻型武装成员，与多用途的MH-6有相近的外形。机鼻的圆弧形玻璃和短机身相连，细尾梁向后延伸，底部是两条滑橇。它在这个家族中以结构紧凑著称，外观与采用细长串列座舱的阿帕奇区别明显。"],["AH-1Z 蝰蛇","AH-1Z“蝰蛇”是美国海军陆战队采用的武装直升机，属于贝尔公司的AH-1家族。前后座舱沿细长的机身排列，机首较低，后座舱略高，底部使用滑橇。它延续了眼镜蛇系列狭窄的机身轮廓，机顶和尾部的旋翼外观则与较早的型号有所不同。"],["AH-64 阿帕奇","AH-64“阿帕奇”是美国研制的双发武装直升机，后来发展出AH-64D和AH-64E等型号。阶梯状的前后座舱、机身两侧的发动机舱和轮式起落架构成了它的典型轮廓。一些改型在主旋翼上方带有圆形雷达罩，外观上尤其容易辨认。"],["625型弹炮结合近程防空系统","625型是中国研制的车载近程防空装备，公开报道中的625E属于弹炮结合系统。轮式装甲车上方有醒目的炮塔，从侧面可以同时辨认转管火炮和外置导弹装具。它与外形较方正的履带式防空导弹车代表了不同的车载防空平台。"],["红旗-17防空导弹","红旗-17是中国陆军装备的履带式机动近程防空导弹系统。宽大的履带和方正的车身构成低矮的底部轮廓，上方是包含雷达与防空导弹装置的上装。红旗-17家族的装备曾在航展公开展出，其中包括面向外贸的HQ-17AE。"],["PGZ-09式双管35mm自行高炮","PGZ-09是中国的履带式自行高炮。方正的宽炮塔两侧各有一根35毫米炮管，炮塔顶部设有雷达。较低的车头衬托出上方宽大的炮塔，从侧面可以看到履带和整排负重轮。分列两侧的炮管与高出炮塔的雷达，是辨认它时最醒目的外形特征。"],["M-SHORAD 近程防空系统","M-SHORAD是美国陆军以斯特赖克轮式装甲车为底盘研制的机动近程防空装备。车顶装置结合火炮、导弹和传感器，外形高于常见的斯特赖克步兵输送车。美国陆军于2024年以米切尔·斯托特中士为这款装备正式命名。"],["AN/TWQ-1 复仇者","AN/TWQ-1“复仇者”是美国陆军采用的车载近程防空系统。四轮悍马车身保留前部驾驶室，后方是架高的近程防空装置，左右两侧的方形导弹箱最容易辨认。这个系列在20世纪80年代发展，后来部分车辆经过翻修并再次交付。"],["M163 火神防空车","M163“火神”是美国陆军曾装备的履带式自行高射炮，车体来自M113装甲输送车。方正的车身和车顶较小的炮座形成高低分明的轮廓，转管火炮是它最明显的识别特征。在美军装备史上，它早于“复仇者”和后来的弹炮结合车辆。"]]),Px={infantry:"步枪和卡宾枪都属于单兵肩射武器。卡宾枪通常有较紧凑的轮廓。有托式枪械的枪托位于机匣后方，无托式枪械把机匣布置在握把和枪托之间。这些基本类别可以从握把、枪托和机匣在枪身上的相对位置辨认。",tank:"坦克通常以履带底盘、装甲车体和炮塔为主要特征，常见分类包括轻型坦克、中型坦克与主战坦克。早期坦克常见圆钝的铸造炮塔，现代坦克也常见由多个平面构成的棱角炮塔，车身和炮塔的轮廓因型号而异。",ifv:"步兵战车和装甲输送车都设有受装甲保护的步兵乘员舱，常见底盘分为轮式和履带式。步兵战车通常还带有醒目的车载炮塔。同一车族往往衍生出步兵、指挥或工程等不同车型，各车型可按车顶和车身的布置辨认。",artillery:"榴弹炮是一类炮身安装在炮架或车辆上的火炮。牵引榴弹炮使用独立炮架，由其他车辆拖行。自行榴弹炮则自带行走底盘，有采用履带车辆的型号，也有采用轮式卡车的型号，后者常能从车头的驾驶室辨认。",helicopter:"武装直升机通过主旋翼产生升力，常见的外形特征包括机顶旋翼、尾梁与尾桨。座舱可以并列或前后排列，起落架也分为滑橇与机轮等样式。有些型号的尾桨外露，有些则置于尾部圆形涵道内，构成不同的侧面轮廓。",airDefense:"自行防空装备常采用轮式或履带式车辆。以高炮为主的型号通常能从外露炮管辨认，以导弹为主的型号则常有方形发射箱或外置装具。弹炮结合装备同时具备两类外观特征，车顶的雷达或其他传感器也会改变车辆轮廓。"};function Lx(i){return Cx.get(i.name.trim())??Px[qe(i.model)]}const uh=Math.PI/4,dh=Math.PI/6;class Dx{constructor(t,e){this.surface=t,this.caption=e;const n=new zs(16769466,2.15);n.position.set(3,6,4);const s=new zs(11653887,1.45);s.position.set(-4,3,-3),this.scene.add(n,s,new cl(15134975,6712161,1.7)),t.addEventListener("pointerdown",r=>{!this.model||r.button!==0||!r.isPrimary||!this.surface.classList.contains("is-live")||(this.drag={id:r.pointerId,x:r.clientX,y:r.clientY},t.setPointerCapture(r.pointerId),t.classList.add("is-dragging"))}),t.addEventListener("pointermove",r=>{const o=this.drag;!o||o.id!==r.pointerId||(this.rotate((o.x-r.clientX)*.012,(r.clientY-o.y)*.009),o.x=r.clientX,o.y=r.clientY)}),t.addEventListener("lostpointercapture",()=>{this.drag=void 0,t.classList.remove("is-dragging")}),t.addEventListener("keydown",r=>{if(!(!this.model||!t.classList.contains("is-live"))){switch(r.key){case"ArrowLeft":this.rotate(.18,0);break;case"ArrowRight":this.rotate(-.18,0);break;case"ArrowUp":this.rotate(0,.14);break;case"ArrowDown":this.rotate(0,-.14);break;case"Home":this.resetAngle(),this.render();break;default:return}r.preventDefault()}})}scene=new nl;camera=new Xr;target=new L;resize=new ResizeObserver(()=>this.render());renderer;unavailable=!1;model;diameter=1;yaw=uh;pitch=dh;drag;show(t,e){if(this.hide(),!this.renderer&&!this.unavailable){try{this.renderer=new qh({alpha:!0,antialias:!0})}catch{this.unavailable=!0;return}const r=this.renderer.domElement;r.setAttribute("aria-hidden","true"),r.addEventListener("webglcontextlost",()=>this.setLive(!1)),r.addEventListener("webglcontextrestored",()=>this.render()),this.surface.append(r)}if(!this.renderer)return;const n=vl(t,e),s=new wi().setFromObject(n);s.getCenter(this.target),this.diameter=s.getSize(new L).length()*1.12,this.model=n,this.scene.add(n),this.resetAngle(),this.resize.observe(this.surface),this.render()}hide(){this.resize.disconnect(),this.model&&this.scene.remove(this.model),this.model=void 0,this.drag&&this.surface.hasPointerCapture(this.drag.id)&&this.surface.releasePointerCapture(this.drag.id),this.drag=void 0,this.surface.classList.remove("is-dragging"),this.setLive(!1)}setLive(t){this.surface.classList.toggle("is-live",t),this.surface.tabIndex=t?0:-1,this.caption.hidden=!t,t?this.surface.setAttribute("aria-describedby",this.caption.id):this.surface.removeAttribute("aria-describedby")}resetAngle(){this.yaw=uh,this.pitch=dh}rotate(t,e){this.yaw+=t,this.pitch=xi.clamp(this.pitch+e,.04,Math.PI*.46),this.render()}render(){const{renderer:t,camera:e,surface:n,target:s}=this;if(!this.model||!t||t.getContext().isContextLost())return;const r=n.clientWidth,o=n.clientHeight;if(!r||!o)return;const a=Math.min(window.devicePixelRatio,1.5);t.getPixelRatio()!==a&&t.setPixelRatio(a),(t.domElement.width!==Math.floor(r*a)||t.domElement.height!==Math.floor(o*a))&&t.setSize(r,o,!1);const l=r/o,c=this.diameter/Math.min(1,l)/2;e.left=-c*l,e.right=c*l,e.top=c,e.bottom=-c,e.updateProjectionMatrix();const h=this.diameter*2,u=h*Math.cos(this.pitch);e.position.set(Math.sin(this.yaw)*u,h*Math.sin(this.pitch),Math.cos(this.yaw)*u).add(s),e.lookAt(s),t.render(this.scene,e),this.setLive(!0)}}const Ga={heart:"生命",battle:"攻击",shield:"装甲",pierce:"破甲",range:"射程","target-altitude":"射高",cadence:"攻速",eye:"视野",move:"移动速度",bolt:"行动点",tag:"类型",center:"优先攻击",timer:"部署时间",altitude:"飞行高度",star:"星级",bow:"攻击目标"},fh=[["ally","龙"],["enemy","鹰"]],Ix={infantry:"步兵",tank:"坦克",ifv:"战车",artillery:"火炮",helicopter:"直升机",airDefense:"防空"};function Ux(i,t,e){const n=document.createElement("dialog");n.className="game-guide",n.setAttribute("aria-labelledby","guide-title"),n.innerHTML=`
    <div class="guide-header">
      <h2 id="guide-title">玩法字典</h2>
      <form method="dialog"><button class="icon-label" type="submit" autofocus>${qt("close")} <span>关闭</span></button></form>
    </div>
    <div class="guide-nav" role="group" aria-label="字典内容">
      <button type="button" data-guide-view="rules" aria-controls="guide-rules" aria-pressed="true">玩法</button>
      <button type="button" data-guide-view="cards" aria-controls="guide-cards" aria-pressed="false">卡牌</button>
    </div>
    <div class="guide-content">
      <section id="guide-rules" class="guide-rules">
        <div>
          <h3>部署与交战</h3>
          <p>选一张手牌，再点击战场指定落点。圆圈标出落点，竖直箭头指向圆心。棋子从己方边缘入场，向落点行军。普通棋子抵达落点或途中被命中后会自主行动。入场后的前 ${yi.spawnProtection} 秒免疫伤害。</p>
          <p>开局时整张战场地图都已探索。当前视野内保持清晰，视野以外覆盖半透明灰雾。敌方棋子只在当前视野内显示。</p>
          <p>射程按水平距离计算，射高是能攻击的目标高度上限。默认直升机的飞行高度和射高均为 10，可以对地和对空。普通地面棋子的默认射高为 0，会略过超过射高的敌机，继续移动或攻击其他可交战的目标。</p>
          <p>直升机可飞越据点和地面棋子，也能在城镇上方停留并占领城镇。</p>
          <p>防空棋子被命中后仍向指定落点移动，抵达后原地驻守，只攻击视野、射程及射高内的空中敌军。防空棋子的数值以单车抗衡三架直升机为设计目标。</p>
          <p>普通棋子发现射程和射高内的可见敌军时停下交战。可自主移动的棋子会比较可争夺城镇与可追击敌军的距离，城镇更近或一样近时优先向城镇移动。</p>
          <p>有部署时间的棋子停下架设，完成后开火。失去攻击目标后，用相同时间收起。每次开火按破甲基数的 ${yi.minPenetrationMultiplier}–${yi.maxPenetrationMultiplier} 倍随机计算。命中时，破甲达到目标装甲则造成面板伤害，低于目标装甲则造成 1 点伤害。</p>
        </div>
        <div>
          <h3>占领与胜利</h3>
          <p>已完成部署的地面棋子、直升机和防空棋子都能争夺城镇。占领范围按与城镇中心的水平距离计算。防空棋子在落点驻守，落点在占领范围内即可参与争夺。选中防空卡后直接点击城镇，系统会将落点设在占领范围内的建筑外侧。</p>
          <p>敌方城镇经过 ${ts.townStageTime} 秒转为灰旗中立，再经过 ${ts.townStageTime} 秒归己方。己方城镇提供视野和行动点加成。</p>
          <p>可自主移动的棋子守位时，只有可攻击的敌军距离小于 ${ts.townEngageDistance} 个世界单位且比据点更近，才会移动接敌。</p>
          <p>普通地面棋子占领时会略过超过射高的敌机，未波及这些棋子的空战或防空交火也不会打断计时。占领范围受到争夺、发生地面交战，或者范围内的普通地面进攻方卷入交战时，当前阶段的占领计时归零。仅由直升机或防空棋子占领时，范围内发生交战也会使计时归零。</p>
          <p>每方主基地有 ${ml} 点生命值，归属固定。可攻击地面的棋子优先攻击射程内的敌军，其次攻击射程内的敌方主基地。摧毁敌方主基地即可获胜。</p>
        </div>
        <div>
          <h3>基地升级与发牌</h3>
          <p>双方主基地从 ${tn.startLevel} 级开始。点击手牌上方的基地等级按钮，消耗 ${tn.upgradeCost} 行动点升 1 级，最高 ${tn.maxLevel} 级。升级后自动免费刷新手牌。</p>
          <p>每张牌先从不高于基地等级、且至少有一张可用牌的星级中等概率选星级，再从该星级的兵种中等概率选牌。1 级只发 1 星牌，2 级在两档都有牌时各占 50%，依次类推。</p>
        </div>
        <div>
          <h3>地图与行动点</h3>
          <p>开局有 ${In.start} 个行动点，基础速度为每 ${1/In.regenPerSec} 秒获得 1 个行动点。每座己方控制的城镇为行动点获取增加 ${In.bonusPerTown*100}% 的基础速度，开局持有和之后占领的城镇都计入。城镇在各自半场的均分位置附近随机分布。</p>
          <table class="guide-map-table">
            <thead><tr><th scope="col">地图</th><th scope="col">尺寸（宽 × 深）</th><th scope="col">每方城镇</th><th scope="col">主基地与城镇视野半径</th><th scope="col">行动点上限</th></tr></thead>
            <tbody>
              ${Object.values(Rn).map(_=>`
                <tr><th scope="row">${_.name}</th><td>${_.width} × ${_.depth}</td><td>${_.townRows*_.townColumns} 座</td><td>${_.siteVision}</td><td>${_.elixirCap}</td></tr>
              `).join("")}
            </tbody>
          </table>
        </div>
        <div>
          <h3>操作</h3>
          <p>移动端固定为 45° 俯视。单指向上下左右拖动可平移地图，双指捏合只调整缩放。手牌可以横向滑动，选中卡牌后轻点战场放置棋子。</p>
          <p>鼠标左键或右键拖动可平移地图，按住 Shift 并用左键拖动可旋转视角，滚轮缩放。选中卡牌后，单击战场部署棋子。</p>
          <p>「视图居中」回到地图中心，「主基地居中」聚焦己方主基地。</p>
          <p>右上角的「全屏」可切换显示模式。移动设备进入全屏后会尝试锁定横屏，浏览器限制方向锁定时可手动横屏。</p>
          <p>点击右上角的扬声器图标可开启或关闭游戏音效。</p>
        </div>
      </section>
      <section id="guide-cards" class="guide-cards" hidden>
        <p>每手 ${_u} 张牌，用完补满，也可消耗 ${qi} 行动点刷新。主基地升级时免费换牌，发牌按当前等级开放的星级均分概率。单张卡牌最多花费 ${Nr} 行动点。</p>
        <p>点击兵种卡片查看详细属性、模型和武器简介。</p>
        <details class="guide-stat-legend">
          <summary>属性图例</summary>
          <ul>${Object.keys(Ga).map(_=>`
            <li class="icon-label">${qt(_)} <span>${Ga[_]}</span></li>
          `).join("")}</ul>
        </details>
        <div class="guide-filters" role="group" aria-label="筛选卡牌">
          <label>星级
            <select data-guide-filter="stars">
              <option value="">全部星级</option>
              ${Array.from({length:Zr},(_,x)=>x+1).map(_=>`<option value="${_}">${_} 星</option>`).join("")}
            </select>
          </label>
          <label>兵种类型
            <select data-guide-filter="type">
              <option value="">全部类型</option>
              ${Object.entries(Ix).map(([_,x])=>`<option value="${_}">${x}</option>`).join("")}
            </select>
          </label>
          <label>阵营
            <select data-guide-filter="team">
              <option value="">全部阵营</option>
              ${fh.map(([_,x])=>`<option value="${_}">${x}</option>`).join("")}
            </select>
          </label>
          <button type="button" class="guide-filter-reset">重置筛选</button>
        </div>
        <p class="guide-filter-status" role="status"></p>
        <div class="guide-catalog"></div>
      </section>
    </div>
  `;const s=n.querySelector("#guide-rules"),r=n.querySelector("#guide-cards"),o=n.querySelector(".guide-catalog"),a=n.querySelector('[data-guide-view="rules"]'),l=n.querySelector('[data-guide-view="cards"]'),c=n.querySelector(".guide-content"),h=n.querySelector('[data-guide-filter="stars"]'),u=n.querySelector('[data-guide-filter="type"]'),f=n.querySelector('[data-guide-filter="team"]'),d=n.querySelector(".guide-filter-status"),g=[h,u,f];let v=[];const m=_=>{s.hidden=_,r.hidden=!_,a.setAttribute("aria-pressed",String(!_)),l.setAttribute("aria-pressed",String(_)),c.scrollTop=0},p=()=>{const _=h.value,x=u.value,P=f.value;let A=0;for(const w of v){let R=0;for(const b of w.entries){const S=(!P||P===w.team)&&(!_||_===b.stars)&&(!x||x===b.type);b.el.hidden=!S,S&&R++}w.section.hidden=R===0,A+=R}d.textContent=A?`显示 ${A} 张卡牌`:v.some(w=>w.entries.length>0)?"没有符合筛选条件的卡牌":"暂无卡牌"};for(const _ of g)_.addEventListener("change",p);n.querySelector(".guide-filter-reset").addEventListener("click",()=>{for(const _ of g)_.value="";p()}),a.addEventListener("click",()=>m(!1)),l.addEventListener("click",()=>{v.length||(v=fh.map(([_,x])=>{const P=document.createElement("section"),A=document.createElement("h3");A.id=`guide-catalog-${_}`,A.textContent=x,P.setAttribute("aria-labelledby",A.id);const w=document.createElement("div");w.className="guide-card-grid";const R=Jr(_).map(b=>({el:Nx(b,_,e,()=>y(b,_)),stars:String(b.stars),type:b.airDefense?"airDefense":qe(b.model)}));return w.append(...R.map(b=>b.el)),P.append(A,w),o.append(P),{section:P,team:_,entries:R}})),m(!0),p()}),t.addEventListener("click",()=>{v=[],o.replaceChildren();for(const _ of g)_.value="";m(!1),n.showModal()}),i.append(n);const y=Ox(i,e)}function Nx(i,t,e,n){const s=document.createElement("article");s.className="guide-card";const r=e.create(i.model,t),o=document.createElement("h4");o.textContent=i.name;const a=document.createElement("header");a.append(r,o);const l=document.createElement("button");return l.className="guide-card-hit",l.type="button",l.setAttribute("aria-label",`查看${i.name}详情`),l.setAttribute("aria-haspopup","dialog"),s.addEventListener("click",n),s.append(a,Nu(i),l),s}function Nu(i,t=!0){const e=document.createElement("dl"),n=[["star",i.stars," 星"],["heart",i.hp],["battle",i.damage],["shield",i.armor],["pierce",i.armorPen],["range",i.range],["target-altitude",i.maxTargetAltitude],["cadence",i.attackSpeed,"/s"],["eye",i.visionRange],["move",i.speed??2.2,"/s"],["bolt",i.cost],["tag",i.pieceType],["altitude",i.flightAltitude],["center",i.attackPriority],["timer",i.deploymentTime,"s"]],s=["bow","仅对空"];for(const[r,o,a=""]of i.airDefense?[s,...n]:n){if(t&&(o===0||o===""||o==="0"))continue;const l=Ga[r],c=document.createElement("div");t&&(c.title=`${l} ${o}${a}`);const h=document.createElement("dt");h.innerHTML=qt(r);const u=document.createElement("span");t&&(u.className="guide-stat-label"),u.textContent=l,h.append(u);const f=document.createElement("dd");f.textContent=o===""?"无":`${o}${a}`,c.append(h,f),e.append(c)}return e}function Ox(i,t){const e=document.createElement("dialog");e.className="game-guide guide-unit-details",e.setAttribute("aria-labelledby","guide-unit-title"),e.innerHTML=`
    <div class="guide-header">
      <h2 id="guide-unit-title"></h2>
      <form method="dialog"><button class="icon-label" type="submit" autofocus>${qt("close")} <span>返回卡牌</span></button></form>
    </div>
    <div class="guide-content guide-unit-content">
      <figure class="guide-unit-model">
        <div class="guide-model-view" role="region" aria-label="兵种模型"></div>
        <figcaption id="guide-model-help">拖动模型，或聚焦后按方向键旋转</figcaption>
      </figure>
      <section class="guide-unit-stats" aria-labelledby="guide-unit-stats-title">
        <h3 id="guide-unit-stats-title">详细属性</h3>
      </section>
      <section class="guide-unit-overview" aria-labelledby="guide-unit-overview-title">
        <h3 id="guide-unit-overview-title">武器简介</h3>
        <p></p>
      </section>
    </div>
  `;const n=e.querySelector("#guide-unit-title"),s=e.querySelector(".guide-unit-content"),r=e.querySelector(".guide-model-view"),o=e.querySelector(".guide-unit-stats"),a=e.querySelector(".guide-unit-overview p"),l=new Dx(r,e.querySelector("#guide-model-help"));let c;return e.addEventListener("close",()=>{e.open||l.hide()}),i.append(e),(h,u)=>{n.textContent=h.name,e.dataset.team=u,o.querySelector("dl")?.remove(),o.append(Nu(h,!1)),a.textContent=Lx(h),c?.remove(),c=t.create(h.model,u),c.alt=`${h.name}模型预览`,r.prepend(c),e.showModal(),s.scrollTop=0,l.show(h.model,u)}}class Fx{constructor(t,e,n,s,r,o){this.artwork=s,this.root=t,this.events=e,this.camera=n,this.onDeploy=r,this.root.classList.add("choosing-team");const a=document.createElement("div");a.className="hud-panel",a.id="top-bar",a.innerHTML=`
      <div class="team-label ally"><span class="dot"></span><span>龙</span><span class="tower-score" id="score-ally" title="据点总数（主基地与城镇）"></span></div>
      <div class="score-title icon-label">${qt("battle")} <span>龙与鹰</span></div>
      <div class="team-label enemy"><span class="tower-score" id="score-enemy" title="据点总数（主基地与城镇）"></span><span>鹰</span><span class="dot"></span></div>
    `,this.root.appendChild(a),this.scoreEls={ally:a.querySelector("#score-ally"),enemy:a.querySelector("#score-enemy")};const l=document.createElement("div");l.id="elixir-wrap",l.innerHTML=`
      <div id="elixir-bar"><div id="elixir-fill"></div><div id="elixir-text"></div></div>
    `,this.root.appendChild(l),this.elixirFill=l.querySelector("#elixir-fill"),this.elixirText=l.querySelector("#elixir-text");const c=document.createElement("div");c.id="hand-actions",this.upgradeBtn=document.createElement("button"),this.upgradeBtn.id="btn-upgrade-base",this.upgradeBtn.type="button",this.upgradeBtn.className="icon-label",this.upgradeBtn.innerHTML=`${qt("home")} <span class="upgrade-level"></span><span class="upgrade-cost"></span>`,this.upgradeLevel=this.upgradeBtn.querySelector(".upgrade-level"),this.upgradeCost=this.upgradeBtn.querySelector(".upgrade-cost"),this.upgradeBtn.addEventListener("click",()=>this.events.emit("upgrade-base",void 0));const h=document.createElement("button");h.id="btn-reroll",h.type="button",h.className="icon-label",h.title=`刷新手牌（消耗 ${qi} 行动点）`,h.innerHTML=`${qt("refresh")} <span>刷新手牌 · ${qi} 行动点</span>`,c.append(this.upgradeBtn,h),this.root.appendChild(c),h.addEventListener("click",()=>this.rerollCards()),this.rerollBtn=h;const u=document.createElement("div");u.className="hud-panel",u.id="ctrl-bar",u.innerHTML=`
      <button class="icon-label" id="btn-pause" type="button"></button>
      <button class="icon-label" id="btn-fullscreen" type="button"></button>
      <button class="icon-label" id="btn-audio" type="button" aria-label="游戏音效"></button>
      <button class="icon-label" id="btn-editor" type="button" title="棋子参数">${qt("settings")} <span>编辑</span></button>
      <button class="icon-label" id="btn-exit" type="button" title="退出">${qt("close")} <span>退出</span></button>
    `,this.pauseBtn=u.querySelector("#btn-pause"),this.updatePauseButton(!1),this.root.appendChild(u);const f=u.querySelector("#btn-audio"),d=()=>{f.title=o.muted?"开启音效":"关闭音效",f.setAttribute("aria-pressed",String(!o.muted)),f.innerHTML=qt(o.muted?"audio-off":"audio-on")};f.addEventListener("click",()=>{o.setMuted(!o.muted),d(),o.play("ui","ui")}),d();const g=document.createElement("div");g.className="hud-panel",g.id="view-controls",g.setAttribute("role","group"),g.setAttribute("aria-label","镜头定位"),g.innerHTML=`
      <button class="icon-label" id="btn-view-center" type="button" title="回到地图中心">${qt("center")} <span>视图居中</span></button>
      <button class="icon-label" id="btn-view-main-base" type="button" title="聚焦己方主基地">${qt("flag")} <span>主基地居中</span></button>
    `,this.root.appendChild(g),g.querySelector("#btn-view-center").addEventListener("click",()=>this.events.emit("view-center",void 0)),g.querySelector("#btn-view-main-base").addEventListener("click",()=>this.events.emit("view-main-base",void 0)),this.pauseOverlay=document.createElement("div"),this.pauseOverlay.id="pause-overlay",this.pauseOverlay.className="hidden",this.pauseOverlay.innerHTML=`
      <div class="pause-box">
        <h2 class="icon-label">${qt("pause")} <span>已暂停</span></h2>
        <button class="icon-label" id="btn-resume" type="button">${qt("play")} <span>继续对战</span></button>
      </div>
    `,this.root.appendChild(this.pauseOverlay),this.gameOverOverlay=document.createElement("div"),this.gameOverOverlay.id="gameover-overlay",this.gameOverOverlay.className="hidden",this.root.appendChild(this.gameOverOverlay);const v=this.pauseOverlay.querySelector("#btn-resume"),m=()=>{!this.pauseOverlay.classList.contains("hidden")?(this.pauseOverlay.classList.add("hidden"),this.updatePauseButton(!1),this.events.emit("game-pause",!1)):(this.pauseOverlay.classList.remove("hidden"),this.updatePauseButton(!0),this.events.emit("game-pause",!0))};this.pauseBtn.addEventListener("click",m),v.addEventListener("click",m);const p=new Ax(this.root,this.events);u.querySelector("#btn-editor").addEventListener("click",()=>{this.pauseOverlay.classList.add("hidden"),this.updatePauseButton(!1),p.open()}),u.querySelector("#btn-exit").addEventListener("click",()=>{this.pauseOverlay.classList.add("hidden"),this.events.emit("game-exit",void 0)});const y=document.createElement("div");y.id="card-hand",this.root.appendChild(y),this.toastEl=document.createElement("div"),this.toastEl.id="toast",this.toastEl.setAttribute("role","status"),this.root.appendChild(this.toastEl),Rx(this.root.parentElement,u.querySelector("#btn-fullscreen"),P=>this.showToast(P));const _=document.createElement("div");_.id="intro-panel",this.introEl=_;const x=Object.entries(Rn);_.innerHTML=`
      <h1 class="icon-label">${qt("dragon")} <span>龙与鹰</span> ${qt("eagle")}</h1>
      <fieldset class="map-options">
        <legend>地图大小</legend>
        ${x.map(([P,A])=>`
          <label class="map-option">
            <input type="radio" name="arena-size" value="${P}" ${P==="small"?"checked":""}>
            <span>${A.name}</span>
            <small>每方 ${A.townRows*A.townColumns} 座城镇</small>
            <small>${A.elixirCap} 行动点上限</small>
          </label>
        `).join("")}
      </fieldset>
      <p>选择阵营开始对战</p>
      <div class="team-options">
        <button class="icon-label" type="button" data-team="ally">${qt("dragon")} <span>龙</span></button>
        <button class="icon-label" type="button" data-team="enemy">${qt("eagle")} <span>鹰</span></button>
      </div>
      <button class="guide-trigger icon-label" type="button" aria-haspopup="dialog">${qt("book")} <span>玩法字典</span></button>
    `,this.root.appendChild(_);for(const[P,A]of x)_.querySelector(`input[value="${P}"]`).addEventListener("change",()=>{this.events.emit("map-selected",A)});_.querySelector('[data-team="ally"]').addEventListener("click",()=>this.events.emit("game-start","ally")),_.querySelector('[data-team="enemy"]').addEventListener("click",()=>this.events.emit("game-start","enemy")),Ux(this.root,_.querySelector(".guide-trigger"),this.artwork),this.updateElixir({points:In.start,cap:Rn.small.elixirCap,baseLevel:tn.startLevel}),this.events.on("elixir-changed",P=>this.updateElixir(P)),this.events.on("tower-destroyed",P=>{const A=this.labels.get(P.id);A&&(A.el.remove(),this.labels.delete(P.id));const w=P.team===null?"中立":P.team===this.playerTeam?"我方":"敌方";this.showToast(`${w}${P.isMainBase?"主基地":"城镇"}被摧毁`)}),this.events.on("town-neutralized",()=>{this.showToast("一座城镇已转为中立")}),this.events.on("town-captured",P=>{const A=P.team===this.playerTeam?"我方":"敌方";this.showToast(`${A}占领了一座城镇`)}),this.events.on("unit-spawned",P=>this.registerUnitLabel(P)),this.events.on("unit-dead",P=>{const A=this.labels.get(P.id);A&&(A.el.remove(),this.labels.delete(P.id))}),this.events.on("game-over",P=>this.showGameOver(P))}root;playerTeam="ally";events;camera;elixirFill;elixirText;cards=[];selected=null;toastEl;toastTimer;onDeploy;scoreEls;currentElixir=In.start;baseLevel=tn.startLevel;pauseBtn;pauseOverlay;gameOverOverlay;introEl;labels=new Map;rerollBtn;upgradeBtn;upgradeLevel;upgradeCost;reloadCards(){for(const t of this.cards)t.el.remove();this.cards=[],this.selected=null;for(const t of Va(Jr(this.playerTeam),this.baseLevel))this.drawCard(t);this.refreshCardStates()}drawCard(t){const e=document.createElement("button");e.type="button",e.className=`card card-${qe(t.model)}`,e.title=`${t.name} · ${t.stars} 星 · ${t.cost} 行动点${t.deploymentTime>0?` · 部署 ${t.deploymentTime} 秒`:""}`,e.setAttribute("aria-label",e.title);const n=document.createElement("span");n.className="card-cost",n.setAttribute("aria-hidden","true"),n.textContent=String(t.cost);const s=document.createElement("span");s.className="card-stars icon-label",s.setAttribute("aria-hidden","true"),s.innerHTML=`${qt("star")}${t.stars}`;const r=document.createElement("span");r.className="card-name",r.setAttribute("aria-hidden","true"),r.textContent=t.name,e.append(this.artwork.create(t.model,this.playerTeam),s,n,r);const o={def:t,el:e};e.addEventListener("click",()=>this.selectCard(o)),document.getElementById("card-hand").appendChild(e),this.cards.push(o)}selectCard(t){if(this.currentElixir<t.def.cost){this.showToast("行动点不足");return}this.selected=this.selected===t?null:t,this.refreshCardStates()}refreshCardStates(){for(const t of this.cards){const e=this.selected===t,n=this.currentElixir<t.def.cost;t.el.classList.toggle("selected",e),t.el.classList.toggle("disabled",n),t.el.setAttribute("aria-pressed",String(e)),t.el.setAttribute("aria-disabled",String(n))}document.getElementById("game-canvas").classList.toggle("deploying",this.selected!==null)}updateElixir({points:t,cap:e,baseLevel:n}){const s=n>this.baseLevel;this.baseLevel=n,this.currentElixir=t,this.elixirFill.style.width=`${t/e*100}%`,this.elixirText.textContent=`行动点 ${Math.floor(t)} / ${e}`,this.rerollBtn.classList.toggle("disabled",t<qi);const{maxLevel:r,upgradeCost:o}=tn;this.upgradeBtn.disabled=n>=r||t<o,this.upgradeLevel.textContent=`${n} 级`,this.upgradeCost.textContent=n>=r?"满级":`升本 ${o} 点`,this.upgradeBtn.title=n>=r?`主基地 ${n} 级，已满级`:`主基地 ${n} 级，花费 ${o} 行动点升至 ${n+1} 级`,this.upgradeBtn.setAttribute("aria-label",this.upgradeBtn.title),s?(this.reloadCards(),this.showToast(`主基地升至 ${n} 级，手牌已刷新`)):this.refreshCardStates()}registerUnitLabel(t){const e=(qe(t.stats.model)==="tank"?1.3:1.24)*t.mesh.scale.y;this.addLabel(t.id,()=>t.mesh.position.clone().add(new L(0,e,0)),()=>t.hp,()=>t.stats.hp,t.team,()=>t.mesh.visible)}registerMainBaseLabel(t){!t.isMainBase||!t.team||this.addLabel(t.id,()=>new L(t.pos.x,t.pos.y+2.1,t.pos.z),()=>t.hp,()=>t.maxHp,t.team,()=>t.alive(),!0)}addLabel(t,e,n,s,r,o,a=!1){if(this.labels.has(t))return;const l=document.createElement("div");l.className=`world-label ${r}`,l.innerHTML='<div class="hp-bar"><div class="hp-fill" style="width:100%"></div></div>',a&&(l.classList.add("world-label--base"),l.setAttribute("role","meter"),l.setAttribute("aria-label",`${r==="ally"?"龙":"鹰"}主基地生命`),l.setAttribute("aria-valuenow","100")),this.root.appendChild(l),this.labels.set(t,{el:l,fill:l.querySelector(".hp-fill"),isMainBase:a,getPos:e,getHp:n,getMax:s,getVisible:o})}updateProjected(){const t=this.root.clientWidth,e=this.root.clientHeight,n=new L;for(const s of this.labels.values()){if(!s.getVisible()){s.el.classList.add("hidden");continue}const r=s.getPos();n.set(r.x,r.y,r.z).project(this.camera);const o=(n.x*.5+.5)*t,a=(-n.y*.5+.5)*e,l=s.getMax(),c=Math.max(0,s.getHp()),h=l>0?Math.min(1,c/l):0;if(n.z>1){s.el.classList.add("hidden");continue}if(s.el.classList.remove("hidden"),s.el.style.left=`${o}px`,s.el.style.top=`${a}px`,s.fill.style.width=`${h*100}%`,s.isMainBase){const u=String(Math.round(h*100));s.el.getAttribute("aria-valuenow")!==u&&s.el.setAttribute("aria-valuenow",u)}}}onSpent(t){t.el.remove(),this.cards.splice(this.cards.indexOf(t),1),this.selected=null,this.cards.length===0?this.reloadCards():this.refreshCardStates()}rerollCards(){if(this.currentElixir<qi){this.showToast("行动点不足，无法刷新手牌");return}this.events.emit("spend-elixir",qi),this.reloadCards()}tryDeploy(t,e){const n=this.selected;if(!n)return!1;const{def:s}=n,r=this.onDeploy(s.id,t,e);return r?(this.events.emit("spend-elixir",s.cost),this.onSpent(n),this.showToast("已下达部署指令")):this.showToast(s.flightAltitude>0?"请选择战场内的飞行落点":s.airDefense?"请选择战场内、避开主基地的驻守点":"请选择战场范围内、避开主基地和城镇的落点"),r}getSelectedCard(){return this.selected?.def.id??null}updateScore(t,e){this.scoreEls.ally.textContent=String(t),this.scoreEls.enemy.textContent=String(e)}updatePauseButton(t){const e=t?"继续":"暂停";this.pauseBtn.title=e,this.pauseBtn.innerHTML=`${qt(t?"play":"pause")} <span>${e}</span>`}showGameOver({winner:t}){const e=t===this.playerTeam,n=e?"你摧毁了对方主基地。":"己方主基地已被摧毁。";this.gameOverOverlay.innerHTML=`
      <div class="gameover-box">
        <h2 class="icon-label">${qt(e?"trophy":"defeat")} <span>${e?"胜利！":"失败…"}</span></h2>
        <p>${n}</p>
        <div class="gameover-actions">
          <button class="icon-label" id="btn-restart" type="button">${qt("refresh")} <span>再来一局</span></button>
          <button class="icon-label" id="btn-home" type="button">${qt("home")} <span>返回主界面</span></button>
        </div>
      </div>
    `,this.gameOverOverlay.classList.remove("hidden"),this.gameOverOverlay.querySelector("#btn-restart").addEventListener("click",()=>{this.gameOverOverlay.classList.add("hidden"),this.events.emit("game-restart",void 0)}),this.gameOverOverlay.querySelector("#btn-home").addEventListener("click",()=>{this.gameOverOverlay.classList.add("hidden"),this.events.emit("game-exit",void 0)})}showBattle(t){this.playerTeam=t,this.root.dataset.playerTeam=t,this.root.classList.remove("choosing-team"),this.introEl.classList.add("hidden"),this.reloadCards()}resetToIntro(){this.pauseOverlay.classList.add("hidden"),this.gameOverOverlay.classList.add("hidden"),this.updatePauseButton(!1);for(const t of this.labels.values())t.el.remove();this.labels.clear();for(const t of this.cards)t.el.remove();this.cards=[],this.selected=null,this.introEl.classList.remove("hidden"),this.root.classList.add("choosing-team"),delete this.root.dataset.playerTeam,this.refreshCardStates()}showToast(t){this.toastEl.textContent=t,this.toastEl.classList.add("show"),window.clearTimeout(this.toastTimer),this.toastTimer=window.setTimeout(()=>this.toastEl.classList.remove("show"),2200)}}const Pe=256,Ne=312,Ho=Pe/Ne,Bx=Uint8Array.from({length:256},(i,t)=>{const e=t/255,n=e<=.0031308?e*12.92:1.055*e**(1/2.4)-.055;return Math.round(n*255)});function zx(){const t=new Uint8Array(16384);let e=613;for(let s=0;s<64;s++)for(let r=0;r<64;r++){e=Math.imul(e,1664525)+1013904223>>>0;const a=232+Math.sin(r*.24+s*.16)*Math.cos(s*.21-r*.14)*12+(e>>>27)/3,l=(s*64+r)*4;t[l]=t[l+1]=t[l+2]=a,t[l+3]=255}const n=new Zh(t,64,64);return n.magFilter=Le,n.minFilter=jn,n.generateMipmaps=!0,n.needsUpdate=!0,n}function kx(i,t,e){const n=t==="ally",s=i.createLinearGradient(0,0,Pe*.72,Ne);s.addColorStop(0,n?"#778b7e":"#7e8990"),s.addColorStop(.45,n?"#9caa8d":"#b5b4a3"),s.addColorStop(.68,n?"#657562":"#77766a"),s.addColorStop(1,"#293a39"),i.fillStyle=s,i.fillRect(0,0,Pe,Ne),i.save(),i.filter="blur(4px)";for(const[o,a,l]of[[e?145:172,1.1,n?"#586b6390":"#626b7590"],[e?189:218,2.4,n?"#394e46bd":"#4a514dbd"]]){i.beginPath(),i.moveTo(-20,Ne+10);for(let c=-20;c<=Pe+24;c+=6){const h=Math.sin(c*.025+a)*15+Math.sin(c*.071-a)*6;i.lineTo(c,o+h)}i.lineTo(Pe+20,Ne+10),i.closePath(),i.fillStyle=l,i.fill()}i.restore();const r=i.createRadialGradient(63,86,14,63,86,187);r.addColorStop(0,"#fff0c55e"),r.addColorStop(1,"#d5ddaa00"),i.fillStyle=r,i.fillRect(0,0,Pe,Ne)}class Hx{constructor(t){this.renderer=t;const e=new zs(16769724,1.65);e.position.set(-2.5,4,3.2),e.castShadow=!0,e.shadow.mapSize.set(512,512),e.shadow.camera.left=e.shadow.camera.bottom=-2.2,e.shadow.camera.right=e.shadow.camera.top=2.2,e.shadow.normalBias=.012;const n=new zs(11982062,1.25);n.position.set(2.3,2.7,-3.5);const s=new cl(14740218,5593926,1.2),r=new he(new Bn(9,9),new Bv({opacity:.42}));r.rotation.x=-Math.PI/2,r.receiveShadow=!0,this.scene.add(e,n,s,r)}cache=new Map;scene=new nl;camera=new Xr(-1,1,1,-1,.1,20);target=new ei(Pe,Ne,{samples:4});grain=zx();create(t,e){const n=`${e}:${t}`;let s=this.cache.get(n);s||(s=this.render(t,e),this.cache.set(n,s));const r=new Image;return r.src=s,r.alt="",r.className="card-art",r.draggable=!1,r}frame(t,e){const n=this.camera;n.position.set(e?2.5:5.4,e?2.35:3.45,e?6.5:5.4),n.lookAt(0,.5,0),n.updateMatrixWorld(),t.updateMatrixWorld();const s=new wi,r=new L,o=new ne;t.traverse(c=>{if(!(c instanceof he))return;const h=c.geometry.getAttribute("position");o.multiplyMatrices(n.matrixWorldInverse,c.matrixWorld);for(let u=0;u<h.count;u++)s.expandByPoint(r.fromBufferAttribute(h,u).applyMatrix4(o))}),e&&(s.min.y+=(s.max.y-s.min.y)*.22);const a=Math.max((s.max.y-s.min.y)*1.2,(s.max.x-s.min.x)*1.17/Ho),l=s.getCenter(r);n.left=l.x-a*Ho/2,n.right=l.x+a*Ho/2,n.top=l.y+a*.45,n.bottom=n.top-a,n.updateProjectionMatrix()}render(t,e){const n=qe(t)==="infantry",s=vl(t,e),r=[];s.traverse(v=>{if(!(v instanceof he)||!(v.material instanceof We))return;const m=v.material.clone();m.map=this.grain,m.bumpMap=this.grain,m.bumpScale=n?.011:.019,m.roughness=n?.76:.56,m.metalness=n?0:.12,v.material=m,r.push(m)}),this.frame(s,n);const o=new Uint8Array(Pe*Ne*4),a=this.renderer.getRenderTarget(),l=this.renderer.getClearColor(new Ot),c=this.renderer.getClearAlpha();this.scene.add(s);try{this.renderer.setRenderTarget(this.target),this.renderer.setClearColor(0,0),this.renderer.render(this.scene,this.camera),this.renderer.readRenderTargetPixels(this.target,0,0,Pe,Ne,o)}finally{this.renderer.setRenderTarget(a),this.renderer.setClearColor(l,c),this.scene.remove(s);for(const v of r)v.dispose()}const h=document.createElement("canvas");h.width=Pe,h.height=Ne;const u=h.getContext("2d"),f=u.createImageData(Pe,Ne);for(let v=0;v<Ne;v++)for(let m=0;m<Pe;m++){const p=((Ne-1-v)*Pe+m)*4,y=(v*Pe+m)*4,_=o[p+3];if(_!==0){for(let x=0;x<3;x++)f.data[y+x]=Bx[Math.min(255,Math.round(o[p+x]*255/_))];f.data[y+3]=_}}u.putImageData(f,0,0);const d=document.createElement("canvas");d.width=Pe,d.height=Ne;const g=d.getContext("2d");return kx(g,e,n),g.drawImage(h,0,0),d.toDataURL("image/webp",.9)}}function ks(i,t,e,n,s){const r=new We({color:t,roughness:.75,flatShading:!0}),o=new he(i,r);return o.position.set(e,n,s),o.castShadow=!0,o.receiveShadow=!0,o}function Vx(){const i=new De,t=ks(new An(.08,.11,.6,6),9133628,0,.3,0),e=ks(new ni(.32,8,6),5817452,0,.75,0);e.scale.set(1,.9,1);const n=e.clone();return n.position.set(.18,.62,.1),n.scale.setScalar(.7),i.add(t,e,n),i}function Gx(){const i=new De,t=ks(new ol(.22,0),10134961,0,.12,0);return t.scale.set(1.3,.9,1.1),i.add(t),i}function Wx(){const i=new De;return i.add(ks(new ni(.16,8,6),2855752,-.1,.12,0),ks(new ni(.13,8,6),3715072,.12,.1,.04)),i}function Xx(i){const t=new he(new Bn(i,i),new We({color:9150599,roughness:1}));return t.rotation.x=-Math.PI/2,t.receiveShadow=!0,t}function qx(i,t){const e=i/2,n=t/2,s=.035,r=new Me().setFromPoints([new L(-e,s,-n),new L(e,s,-n),new L(e,s,n),new L(-e,s,n)]),o=new sv(r,new Jh({color:13030844,transparent:!0,opacity:.7,depthWrite:!1}));return o.renderOrder=101,o}const ph=.85,Vo={ally:16756115,enemy:11198463};class $x{group=new De;ringMaterial=new Wr({transparent:!0,depthTest:!1,depthWrite:!1,toneMapped:!1});arrowMaterial=new We({transparent:!0,depthTest:!1,depthWrite:!1,roughness:.55,flatShading:!0,emissiveIntensity:.18});ring=new he(new Vs(1.12,.091,8,48).rotateX(-Math.PI/2),this.ringMaterial);arrow=new he(new rl([new tt(0,0),new tt(.69,1.11),new tt(.69,1.19),new tt(.27,1.19),new tt(.27,2.2),new tt(.2,2.28),new tt(0,2.28)],6),this.arrowMaterial);confirmation=null;remaining=0;phase=0;constructor(t){this.ring.renderOrder=110,this.arrow.renderOrder=111,this.group.add(this.ring,this.arrow),this.group.visible=!1,t.add(this.group)}setScale(t){this.group.scale.setScalar(t)}confirm(t){this.confirmation=t,this.remaining=ph}clear(){this.confirmation=null,this.remaining=0,this.group.visible=!1}update(t,e){this.remaining=Math.max(0,this.remaining-t),this.remaining===0&&(this.confirmation=null);const n=e??this.confirmation;if(this.group.visible=!!n,!n)return;const{team:s,destination:r}=n,o=Math.min(1,(ph-this.remaining)/.23);this.phase+=t,this.group.position.set(r.x,.1,r.z),this.arrow.rotation.y=this.phase*1.4,this.arrow.position.y=e?.4+.16*Math.sin(this.phase*6.5):.86*(1-o)**3,this.ring.scale.setScalar(e?1:1+Math.sin(o*Math.PI)*.15),this.arrowMaterial.color.setHex(Vo[s]),this.arrowMaterial.emissive.setHex(Vo[s]),this.ringMaterial.color.setHex(Vo[s]),this.arrowMaterial.opacity=this.ringMaterial.opacity=e?.92:Math.min(1,this.remaining/.28)}}class Yx{canvas;renderer;scene;camera;sun=new zs(16777215,1.4);arenaOutline=qx(Rn.small.width,Rn.small.depth);decor=new De;arena=Rn.small;events=new b_;audio=new S_;battle;deploymentIndicator;deploymentPointer=null;economy;ai;hud;playerTeam="ally";started=!1;paused=!1;clock=new Hv;constructor(t){this.canvas=t,this.renderer=new qh({canvas:t,antialias:!0}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=gh,this.scene=new nl,this.scene.background=new Ot(2373695);const e=new cl(14741759,8556922,.9),n=this.sun;n.castShadow=!0,n.shadow.mapSize.set(2048,2048),n.shadow.normalBias=.025,this.updateArenaLighting(),this.scene.add(e,n),this.camera=new T_(t,(c,h)=>this.deployAtScreenPoint(c,h)),this.camera.faceTeam(this.playerTeam,this.arena);const s=Xx(400*Te);this.scene.add(s),this.scene.add(this.arenaOutline,this.decor),this.scatterDecor(),this.battle=new bx(this.scene,this.events,this.arena),this.deploymentIndicator=new $x(this.scene),this.economy=new Ex(this.events),this.ai=new wx(this.events),this.hud=new Fx(document.getElementById("hud"),this.events,this.camera.camera,new Hx(this.renderer),(c,h,u)=>{if(!this.started||this.paused)return!1;const f=za(this.playerTeam,c)?.cost??0;return this.economy.canSpend(f)?this.battle.deployUnit(c,this.playerTeam,h,u):!1},this.audio);const r=c=>{this.deploymentPointer=c.pointerType!=="touch"&&c.buttons===0?{x:c.clientX,y:c.clientY}:null},o=()=>{this.deploymentPointer=null};t.addEventListener("pointerenter",r),t.addEventListener("pointermove",r),t.addEventListener("pointerup",r),t.addEventListener("pointerdown",o),t.addEventListener("pointerleave",o),t.addEventListener("pointercancel",o);const a=t.parentElement;a.addEventListener("pointerup",()=>this.audio.unlock(),{capture:!0,passive:!0}),a.addEventListener("keydown",()=>this.audio.unlock(),{capture:!0}),a.addEventListener("click",c=>{const h=c.target instanceof Element?c.target.closest("button, .map-option, summary"):null;!h||h.matches('#btn-audio, [data-team], #btn-restart, :disabled, [aria-disabled="true"]')||(this.audio.unlock(),this.audio.play("ui","ui"))},{capture:!0}),this.events.on("unit-spawned",c=>{c.team===this.playerTeam&&this.audio.play("deploy")}),this.events.on("combat-shot",c=>this.audio.shot(c)),this.events.on("combat-impact",c=>this.audio.impact(c)),this.events.on("town-neutralized",()=>this.audio.play("neutral")),this.events.on("town-captured",c=>this.audio.play(c.team===this.playerTeam?"capture":"loseSite")),this.events.on("spend-elixir",c=>this.economy.spend(c)),this.events.on("upgrade-base",()=>{this.started&&!this.paused&&this.economy.upgradeBase()}),this.events.on("ai-deploy",c=>{const h=this.opponentTeam;if(this.battle.deployUnit(c.unitId,h,c.x,c.z)){const f=za(h,c.unitId)?.cost??0;this.events.emit("ai-deploy-success",{unitId:c.unitId,cost:f})}});const l=()=>this.updateScore();this.events.on("tower-destroyed",l),this.events.on("town-neutralized",l),this.events.on("town-captured",l),this.updateScore(),this.events.on("game-over",({winner:c})=>{this.started=!1,this.audio.play(c===this.playerTeam?"victory":"defeat")}),this.events.on("map-selected",c=>this.selectMap(c)),this.events.on("game-start",c=>this.startMatch(c)),this.events.on("view-center",()=>this.camera.focusOn({x:0,z:0})),this.events.on("view-main-base",()=>{const c=this.battle.getMainBasePosition(this.playerTeam);c&&this.camera.focusOn(c)}),this.events.on("editor-closed",()=>{p_(),this.hud.reloadCards(),this.ai.refreshHand()}),this.events.on("game-pause",c=>{this.paused=c}),this.events.on("game-restart",()=>{this.resetMatch(),this.startMatch(this.playerTeam)}),this.events.on("game-exit",()=>{this.resetMatch()}),new ResizeObserver(()=>this.onResize()).observe(t),this.onResize(),this.renderer.setAnimationLoop(()=>this.tick())}get opponentTeam(){return this.playerTeam==="ally"?"enemy":"ally"}deployAtScreenPoint(t,e){const n=this.hud.getSelectedCard();if(!this.started||this.paused||!n)return;const s=this.camera.raycastToGround(t,e,this.canvas);if(!s)return;const r=this.battle.planDeployment(n,this.playerTeam,s.x,s.z);this.hud.tryDeploy(s.x,s.z)&&r&&this.deploymentIndicator.confirm(r)}updateDeploymentIndicator(t){let e=null;if(this.started&&!this.paused){const n=this.hud.getSelectedCard(),s=this.deploymentPointer;if(n&&s){const r=this.camera.raycastToGround(s.x,s.y,this.canvas);r&&(e=this.battle.planDeployment(n,this.playerTeam,r.x,r.z))}this.deploymentIndicator.update(t,e)}else this.deploymentIndicator.clear();this.canvas.classList.toggle("deployment-preview",!!e)}startMatch(t){this.audio.unlock(),this.audio.play("start"),this.playerTeam=t,this.battle.setPlayerTeam(t),this.camera.faceTeam(t,this.arena),this.hud.showBattle(t);for(const e of this.battle.towers)e.isMainBase&&this.hud.registerMainBaseLabel(e);this.started=!0}selectMap(t){if(t===this.arena)return;const e=t.width/this.arena.width,n=t.depth/this.arena.depth;for(const s of this.decor.children)s.position.x*=e,s.position.z*=n;this.arena=t,this.deploymentIndicator.setScale(zr(t)),this.arenaOutline.scale.set(t.width/Rn.small.width,1,t.depth/Rn.small.depth),this.updateArenaLighting(),this.battle.reset(t),this.economy.reset(t.elixirCap),this.camera.faceTeam(this.playerTeam,t),this.updateScore()}updateArenaLighting(){const t=zr(this.arena);this.sun.position.set(10,20,8).multiplyScalar(t);const e=this.sun.shadow.camera;e.left=-20*t,e.right=20*t,e.top=25*t,e.bottom=-25*t,e.updateProjectionMatrix()}updateScore(){this.hud.updateScore(this.battle.getTowerCount("ally"),this.battle.getTowerCount("enemy"))}resetMatch(){this.started=!1,this.paused=!1,this.deploymentIndicator.clear(),this.battle.reset(),this.economy.reset(),this.ai.reset(),this.hud.resetToIntro(),this.camera.faceTeam(this.playerTeam,this.arena),this.updateScore()}scatterDecor(){const t=[Vx,Gx,Wx],e=[];for(let s=0;s<20;s++){const o=(s%2===0?-1:1)*(this.arena.width/2-(.65+Math.random())*Te),a=(Math.random()-.5)*this.arena.depth;e.push([o,a])}const n=1.5*Te;e.push([-this.arena.width/2+n,-this.arena.depth/2+n]),e.push([this.arena.width/2-n,this.arena.depth/2-n]);for(const[s,r]of e){const o=t[Math.floor(Math.random()*t.length)]();o.position.set(s,0,r);const a=.8+Math.random()*.6;o.scale.setScalar(a),o.rotation.y=Math.random()*Math.PI,this.decor.add(o)}}onResize(){const t=this.canvas.clientWidth,e=this.canvas.clientHeight;t===0||e===0||(this.renderer.setSize(t,e,!1),this.camera.resize(t/e))}tick(){const t=Math.min(this.clock.getDelta(),.05);if(this.camera.update(),this.started&&!this.paused){const e=this.opponentTeam;this.economy.update(t,this.battle.getElixirBonus(this.playerTeam)),this.ai.update(t,e,this.battle.getElixirBonus(e),this.arena),this.battle.update(t)}this.paused||this.battle.animateEnvironment(t),this.updateDeploymentIndicator(t),this.hud.updateProjected(),this.renderer.render(this.scene,this.camera.camera)}}const Ou=document.getElementById("game-canvas");if(!Ou)throw new Error("找不到 game-canvas 元素");new Yx(Ou);
