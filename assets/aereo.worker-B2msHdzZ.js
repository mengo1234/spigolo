/**
* @license
* Copyright 2010-2026 Three.js Authors
* SPDX-License-Identifier: MIT
*/
const e=1e3,t=1001,n=1002,r=1003,i=1006,a=1008,o=1009,s=1015,c=1023,l=1028,u=2300,d=2301,f=2302,p=2303,m=2400,h=2401,g=2402,_=`srgb`,v=`srgb-linear`,y=`linear`,b=7680,x=35048,S=2e3;function C(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function w(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function T(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}const E={};function D(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function O(...e){e=D(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function k(...e){e=D(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function A(...e){let t=e.join(` `);t in E||(E[t]=!0,O(...e))}var ee=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}};const j=/* @__PURE__ */ `00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`);let te=1234567;const ne=Math.PI/180,re=180/Math.PI;function ie(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(j[e&255]+j[e>>8&255]+j[e>>16&255]+j[e>>24&255]+`-`+j[t&255]+j[t>>8&255]+`-`+j[t>>16&15|64]+j[t>>24&255]+`-`+j[n&63|128]+j[n>>8&255]+`-`+j[n>>16&255]+j[n>>24&255]+j[r&255]+j[r>>8&255]+j[r>>16&255]+j[r>>24&255]).toLowerCase()}function M(e,t,n){return Math.max(t,Math.min(n,e))}function ae(e,t){return(e%t+t)%t}function oe(e,t,n){return(1-n)*e+n*t}function se(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function ce(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=se(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function le(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=se(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}const ue={DEG2RAD:ne,RAD2DEG:re,generateUUID:ie,clamp:M,euclideanModulo:ae,mapLinear:function(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)},inverseLerp:function(e,t,n){return e===t?0:(n-e)/(t-e)},lerp:oe,damp:function(e,t,n,r){return oe(e,t,1-Math.exp(-n*r))},pingpong:function(e,t=1){return t-Math.abs(ae(e,t*2)-t)},smoothstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*(3-2*e)},smootherstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*e*(e*(e*6-15)+10)},randInt:function(e,t){return e+Math.floor(Math.random()*(t-e+1))},randFloat:function(e,t){return e+Math.random()*(t-e)},randFloatSpread:function(e){return e*(.5-Math.random())},seededRandom:function(e){e!==void 0&&(te=e);let t=te+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296},degToRad:function(e){return e*ne},radToDeg:function(e){return e*re},isPowerOfTwo:function(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e},ceilPowerOfTwo:function(e){return 2**Math.ceil(Math.log2(e))},floorPowerOfTwo:function(e){return 2**Math.floor(Math.log2(e))},setQuaternionFromProperEuler:function(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:O(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}},normalize:le,denormalize:ce};var N=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=M(this.x,e.x,t.x),this.y=M(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=M(this.x,e,t),this.y=M(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(M(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(M(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},P=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:O(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(M(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},F=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(fe.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(fe.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=M(this.x,e.x,t.x),this.y=M(this.y,e.y,t.y),this.z=M(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=M(this.x,e,t),this.y=M(this.y,e,t),this.z=M(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(M(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return de.copy(this).projectOnVector(e),this.sub(de)}reflect(e){return this.sub(de.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(M(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};const de=/*@__PURE__*/ new F,fe=/*@__PURE__*/ new P;var I=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return A(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(pe.makeScale(e,t)),this}rotate(e){return A(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(pe.makeRotation(-e)),this}translate(e,t){return A(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(pe.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};const pe=/*@__PURE__*/ new I,me=/*@__PURE__*/ new I().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),he=/*@__PURE__*/ new I().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),ge=/*@__PURE__*/ function(){let e={enabled:!0,workingColorSpace:v,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=_e(e.r),e.g=_e(e.g),e.b=_e(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=ve(e.r),e.g=ve(e.g),e.b=ve(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?y:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[v]:{primaries:t,whitePoint:r,transfer:y,toXYZ:me,fromXYZ:he,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:_},outputColorSpaceConfig:{drawingBufferColorSpace:_}},[_]:{primaries:t,whitePoint:r,transfer:`srgb`,toXYZ:me,fromXYZ:he,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:_}}}),e}();function _e(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function ve(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}let ye;var be=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ye===void 0&&(ye=T(`canvas`)),ye.width=e.width,ye.height=e.height;let t=ye.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=ye}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=T(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=_e(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(_e(t[e]/255)*255):t[e]=_e(t[e]);return{data:t,width:e.width,height:e.height}}return O(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}};let xe=0;var Se=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:xe++}),this.uuid=ie(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Ce(r[t].image)):e.push(Ce(r[t]))}else e=Ce(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Ce(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?be.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(O(`Texture: Unable to serialize Texture.`),{})}let we=0;const Te=/*@__PURE__*/ new F;var Ee=class r extends ee{constructor(e=r.DEFAULT_IMAGE,n=r.DEFAULT_MAPPING,s=t,l=t,u=i,d=a,f=c,p=o,m=r.DEFAULT_ANISOTROPY,h=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:we++}),this.uuid=ie(),this.name=``,this.source=new Se(e),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=s,this.wrapT=l,this.magFilter=u,this.minFilter=d,this.anisotropy=m,this.format=f,this.internalFormat=null,this.type=p,this.offset=new N(0,0),this.repeat=new N(1,1),this.center=new N(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new I,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Te).x}get height(){return this.source.getSize(Te).y}get depth(){return this.source.getSize(Te).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){O(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?O(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(r){if(this.mapping!==300)return r;if(r.applyMatrix3(this.matrix),r.x<0||r.x>1)switch(this.wrapS){case e:r.x-=Math.floor(r.x);break;case t:r.x=r.x<0?0:1;break;case n:Math.abs(Math.floor(r.x)%2)===1?r.x=Math.ceil(r.x)-r.x:r.x-=Math.floor(r.x)}if(r.y<0||r.y>1)switch(this.wrapT){case e:r.y-=Math.floor(r.y);break;case t:r.y=r.y<0?0:1;break;case n:Math.abs(Math.floor(r.y)%2)===1?r.y=Math.ceil(r.y)-r.y:r.y-=Math.floor(r.y)}return this.flipY&&(r.y=1-r.y),r}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Ee.DEFAULT_IMAGE=null,Ee.DEFAULT_MAPPING=300,Ee.DEFAULT_ANISOTROPY=1;var et=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=M(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(r=n=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=M(this.x,e.x,t.x),this.y=M(this.y,e.y,t.y),this.z=M(this.z,e.z,t.z),this.w=M(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=M(this.x,e,t),this.y=M(this.y,e,t),this.z=M(this.z,e,t),this.w=M(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(M(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},tt=class extends ee{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:i,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new et(0,0,e,t),this.scissorTest=!1,this.viewport=new et(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new Ee({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:i,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Se(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},nt=class extends tt{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},rt=class extends Ee{constructor(e=null,n=1,i=1,a=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:n,height:i,depth:a},this.magFilter=r,this.minFilter=r,this.wrapR=t,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=/* @__PURE__ */ new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},it=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/at.setFromMatrixColumn(e,0).length(),i=1/at.setFromMatrixColumn(e,1).length(),a=1/at.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(st,e,ct)}lookAt(e,t,n){let r=this.elements;return dt.subVectors(e,t),dt.lengthSq()===0&&(dt.z=1),dt.normalize(),lt.crossVectors(n,dt),lt.lengthSq()===0&&(Math.abs(n.z)===1?dt.x+=1e-4:dt.z+=1e-4,dt.normalize(),lt.crossVectors(n,dt)),lt.normalize(),ut.crossVectors(dt,lt),r[0]=lt.x,r[4]=ut.x,r[8]=dt.x,r[1]=lt.y,r[5]=ut.y,r[9]=dt.y,r[2]=lt.z,r[6]=ut.z,r[10]=dt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],ee=r[10],j=r[14],te=r[3],ne=r[7],re=r[11],ie=r[15];return i[0]=a*x+o*T+s*k+c*te,i[4]=a*S+o*E+s*A+c*ne,i[8]=a*C+o*D+s*ee+c*re,i[12]=a*w+o*O+s*j+c*ie,i[1]=l*x+u*T+d*k+f*te,i[5]=l*S+u*E+d*A+f*ne,i[9]=l*C+u*D+d*ee+f*re,i[13]=l*w+u*O+d*j+f*ie,i[2]=p*x+m*T+h*k+g*te,i[6]=p*S+m*E+h*A+g*ne,i[10]=p*C+m*D+h*ee+g*re,i[14]=p*w+m*O+h*j+g*ie,i[3]=_*x+v*T+y*k+b*te,i[7]=_*S+v*E+y*A+b*ne,i[11]=_*C+v*D+y*ee+b*re,i[15]=_*w+v*O+y*j+b*ie,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=at.set(r[0],r[1],r[2]).length(),o=at.set(r[4],r[5],r[6]).length(),s=at.set(r[8],r[9],r[10]).length();i<0&&(a=-a),ot.copy(this);let c=1/a,l=1/o,u=1/s;return ot.elements[0]*=c,ot.elements[1]*=c,ot.elements[2]*=c,ot.elements[4]*=l,ot.elements[5]*=l,ot.elements[6]*=l,ot.elements[8]*=u,ot.elements[9]*=u,ot.elements[10]*=u,t.setFromRotationMatrix(ot),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=S,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=S,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};const at=/*@__PURE__*/ new F,ot=/*@__PURE__*/ new it,st=/*@__PURE__*/ new F(0,0,0),ct=/*@__PURE__*/ new F(1,1,1),lt=/*@__PURE__*/ new F,ut=/*@__PURE__*/ new F,dt=/*@__PURE__*/ new F,ft=/*@__PURE__*/ new it,pt=/*@__PURE__*/ new P;var mt=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(M(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-M(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(M(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-M(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(M(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-M(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:O(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return ft.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ft,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return pt.setFromEuler(this),this.setFromQuaternion(pt,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};mt.DEFAULT_ORDER=`XYZ`;var ht=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}};let gt=0;const _t=/*@__PURE__*/ new F,vt=/*@__PURE__*/ new P,yt=/*@__PURE__*/ new it,bt=/*@__PURE__*/ new F,xt=/*@__PURE__*/ new F,St=/*@__PURE__*/ new F,Ct=/*@__PURE__*/ new P,wt=/*@__PURE__*/ new F(1,0,0),Tt=/*@__PURE__*/ new F(0,1,0),Et=/*@__PURE__*/ new F(0,0,1),en={type:`added`},tn={type:`removed`},nn={type:`childadded`,child:null},rn={type:`childremoved`,child:null};let an=!0,on=!0;var sn=class e extends ee{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:gt++}),this.uuid=ie(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new F,n=new mt,r=new P,i=new F(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new it},normalMatrix:{value:new I}}),this.matrix=new it,this.matrixWorld=new it,this.matrixAutoUpdate=an,this.matrixWorldAutoUpdate=on,this.matrixWorldNeedsUpdate=!1,this.layers=new ht,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return vt.setFromAxisAngle(e,t),this.quaternion.multiply(vt),this}rotateOnWorldAxis(e,t){return vt.setFromAxisAngle(e,t),this.quaternion.premultiply(vt),this}rotateX(e){return this.rotateOnAxis(wt,e)}rotateY(e){return this.rotateOnAxis(Tt,e)}rotateZ(e){return this.rotateOnAxis(Et,e)}translateOnAxis(e,t){return _t.copy(e).applyQuaternion(this.quaternion),this.position.add(_t.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(wt,e)}translateY(e){return this.translateOnAxis(Tt,e)}translateZ(e){return this.translateOnAxis(Et,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(yt.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?bt.copy(e):bt.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),xt.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?yt.lookAt(xt,bt,this.up):yt.lookAt(bt,xt,this.up),this.quaternion.setFromRotationMatrix(yt),r&&(yt.extractRotation(r.matrixWorld),vt.setFromRotationMatrix(yt),this.quaternion.premultiply(vt.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(k(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(en),nn.child=e,this.dispatchEvent(nn),nn.child=null):k(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(tn),rn.child=e,this.dispatchEvent(rn),rn.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),yt.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),yt.multiply(e.parent.matrixWorld)),e.applyMatrix4(yt),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(en),nn.child=e,this.dispatchEvent(nn),nn.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xt,e,St),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xt,Ct,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return A(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),an}static set DEFAULT_MATRIX_AUTO_UPDATE(e){A(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),an=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return A(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),on}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){A(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),on=e}};sn.DEFAULT_UP=/*@__PURE__*/ new F(0,1,0);const cn={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},ln={h:0,s:0,l:0},un={h:0,s:0,l:0};function dn(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var L=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=_){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ge.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=ge.workingColorSpace){return this.r=e,this.g=t,this.b=n,ge.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=ge.workingColorSpace){if(e=ae(e,1),t=M(t,0,1),n=M(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=dn(i,r,e+1/3),this.g=dn(i,r,e),this.b=dn(i,r,e-1/3)}return ge.colorSpaceToWorking(this,r),this}setStyle(e,t=_){function n(t){t!==void 0&&parseFloat(t)<1&&O(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:O(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);O(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=_){let n=cn[e.toLowerCase()];return n===void 0?O(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=_e(e.r),this.g=_e(e.g),this.b=_e(e.b),this}copyLinearToSRGB(e){return this.r=ve(e.r),this.g=ve(e.g),this.b=ve(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=_){return ge.workingToColorSpace(fn.copy(this),e),Math.round(M(fn.r*255,0,255))*65536+Math.round(M(fn.g*255,0,255))*256+Math.round(M(fn.b*255,0,255))}getHexString(e=_){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ge.workingColorSpace){ge.workingToColorSpace(fn.copy(this),t);let n=fn.r,r=fn.g,i=fn.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=ge.workingColorSpace){return ge.workingToColorSpace(fn.copy(this),t),e.r=fn.r,e.g=fn.g,e.b=fn.b,e}getStyle(e=_){ge.workingToColorSpace(fn.copy(this),e);let t=fn.r,n=fn.g,r=fn.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(ln),this.setHSL(ln.h+e,ln.s+t,ln.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ln),e.getHSL(un),ln.s===0&&(ln.h=un.h),un.s===0&&(un.h=ln.h);let n=oe(ln.h,un.h,t),r=oe(ln.s,un.s,t),i=oe(ln.l,un.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}};const fn=/*@__PURE__*/ new L;L.NAMES=cn;var pn=class extends sn{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new mt,this.environmentIntensity=1,this.environmentRotation=new mt,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}};const mn=/*@__PURE__*/ new F,hn=/*@__PURE__*/ new F,gn=/*@__PURE__*/ new F,_n=/*@__PURE__*/ new F,vn=/*@__PURE__*/ new F,yn=/*@__PURE__*/ new F,bn=/*@__PURE__*/ new F,xn=/*@__PURE__*/ new F,Sn=/*@__PURE__*/ new F,Cn=/*@__PURE__*/ new F,wn=/*@__PURE__*/ new et,Tn=/*@__PURE__*/ new et,En=/*@__PURE__*/ new et;var er=class e{constructor(e=new F,t=new F,n=new F){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),mn.subVectors(e,t),r.cross(mn);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){mn.subVectors(r,t),hn.subVectors(n,t),gn.subVectors(e,t);let a=mn.dot(mn),o=mn.dot(hn),s=mn.dot(gn),c=hn.dot(hn),l=hn.dot(gn),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,_n)!==null&&_n.x>=0&&_n.y>=0&&_n.x+_n.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,_n)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,_n.x),s.addScaledVector(a,_n.y),s.addScaledVector(o,_n.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return wn.setScalar(0),Tn.setScalar(0),En.setScalar(0),wn.fromBufferAttribute(e,t),Tn.fromBufferAttribute(e,n),En.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(wn,i.x),a.addScaledVector(Tn,i.y),a.addScaledVector(En,i.z),a}static isFrontFacing(e,t,n,r){return mn.subVectors(n,t),hn.subVectors(e,t),mn.cross(hn).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return mn.subVectors(this.c,this.b),hn.subVectors(this.a,this.b),mn.cross(hn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;vn.subVectors(r,n),yn.subVectors(i,n),xn.subVectors(e,n);let s=vn.dot(xn),c=yn.dot(xn);if(s<=0&&c<=0)return t.copy(n);Sn.subVectors(e,r);let l=vn.dot(Sn),u=yn.dot(Sn);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(vn,a);Cn.subVectors(e,i);let f=vn.dot(Cn),p=yn.dot(Cn);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(yn,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return bn.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(bn,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(vn,a).addScaledVector(yn,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},tr=class{constructor(e=new F(1/0,1/0,1/0),t=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(rr.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(rr.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=rr.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,rr):rr.fromBufferAttribute(r,t),rr.applyMatrix4(e.matrixWorld),this.expandByPoint(rr);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),ir.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),ir.copy(e.boundingBox)),ir.applyMatrix4(e.matrixWorld),this.union(ir)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,rr),rr.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(dr),fr.subVectors(this.max,dr),ar.subVectors(e.a,dr),or.subVectors(e.b,dr),sr.subVectors(e.c,dr),!gr(hr,ar,or,sr,fr)))return!1;cr.subVectors(or,ar),lr.subVectors(sr,or),ur.subVectors(ar,sr);let t=[0,-cr.z,cr.y,0,-lr.z,lr.y,0,-ur.z,ur.y,cr.z,0,-cr.x,lr.z,0,-lr.x,ur.z,0,-ur.x,-cr.y,cr.x,0,-lr.y,lr.x,0,-ur.y,ur.x,0];return gr(t,ar,or,sr,fr)?(pr.crossVectors(cr,lr),t=[pr.x,pr.y,pr.z],gr(t,ar,or,sr,fr)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,rr).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(rr).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(nr[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),nr[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),nr[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),nr[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),nr[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),nr[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),nr[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),nr[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(nr)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}};const nr=[/*@__PURE__*/ new F,/*@__PURE__*/ new F,/*@__PURE__*/ new F,/*@__PURE__*/ new F,/*@__PURE__*/ new F,/*@__PURE__*/ new F,/*@__PURE__*/ new F,/*@__PURE__*/ new F],rr=/*@__PURE__*/ new F,ir=/*@__PURE__*/ new tr,ar=/*@__PURE__*/ new F,or=/*@__PURE__*/ new F,sr=/*@__PURE__*/ new F,cr=/*@__PURE__*/ new F,lr=/*@__PURE__*/ new F,ur=/*@__PURE__*/ new F,dr=/*@__PURE__*/ new F,fr=/*@__PURE__*/ new F,pr=/*@__PURE__*/ new F,mr=/*@__PURE__*/ new F,hr=[1,0,0,0,1,0,0,0,1];function gr(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){mr.fromArray(e,a);let o=i.x*Math.abs(mr.x)+i.y*Math.abs(mr.y)+i.z*Math.abs(mr.z),s=t.dot(mr),c=n.dot(mr),l=r.dot(mr);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}const _r=/*@__PURE__*/ new F,vr=/*@__PURE__*/ new N;let yr=0;var R=class extends ee{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:yr++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=35044,this.updateRanges=[],this.gpuType=s,this.version=0,this._normalizationScale=e===void 0?void 0:se(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)vr.fromBufferAttribute(this,t),vr.applyMatrix3(e),this.setXY(t,vr.x,vr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)_r.fromBufferAttribute(this,t),_r.applyMatrix3(e),this.setXYZ(t,_r.x,_r.y,_r.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)_r.fromBufferAttribute(this,t),_r.applyMatrix4(e),this.setXYZ(t,_r.x,_r.y,_r.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)_r.fromBufferAttribute(this,t),_r.applyNormalMatrix(e),this.setXYZ(t,_r.x,_r.y,_r.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)_r.fromBufferAttribute(this,t),_r.transformDirection(e),this.setXYZ(t,_r.x,_r.y,_r.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?ce(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?le(e,this.array):Math.round(e*t)}},br=class extends R{constructor(e,t,n){super(new Uint16Array(e),t,n)}},xr=class extends R{constructor(e,t,n){super(new Uint32Array(e),t,n)}},z=class extends R{constructor(e,t,n){super(new Float32Array(e),t,n)}};const Sr=/*@__PURE__*/ new tr,Cr=/*@__PURE__*/ new F,wr=/*@__PURE__*/ new F;var Tr=class{constructor(e=new F,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?Sr.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Cr.subVectors(e,this.center);let t=Cr.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(Cr,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(wr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Cr.copy(e.center).add(wr)),this.expandByPoint(Cr.copy(e.center).sub(wr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}};let Er=0;const ei=/*@__PURE__*/ new it,ti=/*@__PURE__*/ new sn,ni=/*@__PURE__*/ new F,ri=/*@__PURE__*/ new tr,ii=/*@__PURE__*/ new tr,ai=/*@__PURE__*/ new F,oi=/*@__PURE__*/ new F,si=/*@__PURE__*/ new F;var ci=class e extends ee{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Er++}),this.uuid=ie(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(C(e)?xr:br)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new I().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ei.makeRotationFromQuaternion(e),this.applyMatrix4(ei),this}rotateX(e){return ei.makeRotationX(e),this.applyMatrix4(ei),this}rotateY(e){return ei.makeRotationY(e),this.applyMatrix4(ei),this}rotateZ(e){return ei.makeRotationZ(e),this.applyMatrix4(ei),this}translate(e,t,n){return ei.makeTranslation(e,t,n),this.applyMatrix4(ei),this}scale(e,t,n){return ei.makeScale(e,t,n),this.applyMatrix4(ei),this}lookAt(e){return ti.lookAt(e),ti.updateMatrix(),this.applyMatrix4(ti.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ni).negate(),this.translate(ni.x,ni.y,ni.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new z(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&O(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new tr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)k(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ri.setFromBufferAttribute(n),this.morphTargetsRelative?(oi.addVectors(this.boundingBox.min,ri.min),si.addVectors(this.boundingBox.max,ri.max),this.boundingBox.expandByPoint(oi),this.boundingBox.expandByPoint(si)):(this.boundingBox.expandByPoint(ri.min),this.boundingBox.expandByPoint(ri.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&k(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Tr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)k(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new F,1/0);else if(e){let n=this.boundingSphere.center;if(ri.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ii.setFromBufferAttribute(n),this.morphTargetsRelative?(oi.addVectors(ri.min,ii.min),si.addVectors(ri.max,ii.max),ri.expandByPoint(oi),ri.expandByPoint(si)):(ri.expandByPoint(ii.min),ri.expandByPoint(ii.max))}ri.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)ai.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(ai));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)ai.fromBufferAttribute(a,t),o&&(ni.fromBufferAttribute(e,t),ai.add(ni)),r=Math.max(r,n.distanceToSquared(ai))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&k(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){k(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new R(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new F,s[e]=new F;let l=new F,u=new F,d=new F,f=new N,p=new N,m=new N,h=new F,g=new F;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new F,b=new F,x=new F,S=new F;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new R(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new F,i=new F,a=new F,o=new F,s=new F,c=new F,l=new F,u=new F;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)ai.fromBufferAttribute(e,t),ai.normalize(),e.setXYZ(t,ai.x,ai.y,ai.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new R(a,r,i)}if(this.index===null)return O(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}};const li=/*@__PURE__*/ new F,ui=/*@__PURE__*/ new F,di=/*@__PURE__*/ new I;var fi=class{constructor(e=new F(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=li.subVectors(n,t).cross(ui.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(li),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||di.getNormalMatrix(e),r=this.coplanarPoint(li).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}};let pi=0;var mi=class extends ee{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:pi++}),this.uuid=ie(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new L(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=b,this.stencilZFail=b,this.stencilZPass=b,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){O(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?O(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new L().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new fi().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new N().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new N().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}};const hi=/*@__PURE__*/ new F,gi=/*@__PURE__*/ new F;var _i=class extends sn{constructor(){super(),this.isLOD=!0,this._currentLevel=0,this._transitionProgress=0,this.type=`LOD`,Object.defineProperties(this,{levels:{enumerable:!0,value:[]}}),this.autoUpdate=!0,this.transition=!1}copy(e){super.copy(e,!1);let t=e.levels;for(let e=0,n=t.length;e<n;e++){let n=t[e];this.addLevel(n.object.clone(),n.distance,n.hysteresis)}return this.autoUpdate=e.autoUpdate,this.transition=e.transition,this}addLevel(e,t=0,n=0){t=Math.abs(t);let r=this.levels,i=0;for(;i<r.length&&!(t<r[i].distance);i++);return r.splice(i,0,{distance:t,hysteresis:n,object:e}),this.add(e),this}removeLevel(e){let t=this.levels;for(let n=0;n<t.length;n++)if(t[n].distance===e){let e=t.splice(n,1);return this.remove(e[0].object),!0}return!1}getCurrentLevel(){return this._currentLevel}getTransitionProgress(){return this._transitionProgress}getObjectForDistance(e){let t=this.levels;if(t.length>0){let n,r;for(n=1,r=t.length;n<r;n++){let r=t[n].distance;if(t[n].object.visible&&this.transition===!1&&(r-=r*t[n].hysteresis),e<r)break}return t[n-1].object}return null}raycast(e,t){if(this.levels.length>0){hi.setFromMatrixPosition(this.matrixWorld);let n=e.ray.origin.distanceTo(hi);this.getObjectForDistance(n).raycast(e,t)}}update(e){let t=this.levels;if(t.length>1){hi.setFromMatrixPosition(e.matrixWorld),gi.setFromMatrixPosition(this.matrixWorld);let n=hi.distanceTo(gi)/e.zoom,r,i;for(t[0].object.visible=!0,r=1,i=t.length;r<i;r++){let e=t[r].distance;if(t[r].object.visible&&this.transition===!1&&(e-=e*t[r].hysteresis),n>=e)t[r-1].object.visible=!1,t[r].object.visible=!0;else break}if(this._currentLevel=r-1,this._transitionProgress=0,this.transition===!0&&r<i&&t[r].hysteresis>0){let e=t[r].distance,i=e*(1-Math.min(t[r].hysteresis,1));n>i&&(t[r].object.visible=!0,this._transitionProgress=(n-i)/(e-i),r++)}for(;r<i;r++)t[r].object.visible=!1}}toJSON(e){let t=super.toJSON(e);t.object.autoUpdate=this.autoUpdate,t.object.transition=this.transition,t.object.levels=[];let n=this.levels;for(let e=0,r=n.length;e<r;e++){let r=n[e];t.object.levels.push({object:r.object.uuid,distance:r.distance,hysteresis:r.hysteresis})}return t}};const vi=/*@__PURE__*/ new F,yi=/*@__PURE__*/ new F,bi=/*@__PURE__*/ new F,xi=/*@__PURE__*/ new F;var Si=class{constructor(e=new F,t=new F(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,vi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=vi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(vi.copy(this.origin).addScaledVector(this.direction,t),vi.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){yi.copy(e).add(t).multiplyScalar(.5),bi.copy(t).sub(e).normalize(),xi.copy(this.origin).sub(yi);let i=e.distanceTo(t)*.5,a=-this.direction.dot(bi),o=xi.dot(this.direction),s=-xi.dot(bi),c=xi.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(yi).addScaledVector(bi,d),f}intersectSphere(e,t){if(e.radius<0)return null;vi.subVectors(e.center,this.origin);let n=vi.dot(this.direction),r=vi.dot(vi)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,vi)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,ee,j,te;if(y>=b&&y>=x?(w=s,D=u,A=p,te=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,ee=_,j=v):(S=l,C=c,T=f,E=d,O=h,k=m,ee=v,j=_)):b>=x?(w=c,D=d,A=m,te=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,ee=v,j=g):(S=s,C=l,T=u,E=f,O=p,k=h,ee=g,j=v)):(w=l,D=f,A=h,te=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,ee=g,j=_):(S=c,C=s,T=d,E=u,O=m,k=p,ee=_,j=g)),w===0)return null;let ne=S/w,re=C/w,ie=1/w,M=T-ne*D,ae=E-re*D,oe=O-ne*A,se=k-re*A,ce=ee-ne*te,le=j-re*te,ue=ce*se-le*oe,N=M*le-ae*ce,P=oe*ae-se*M;if(r){if(ue<0||N<0||P<0)return null}else if((ue<0||N<0||P<0)&&(ue>0||N>0||P>0))return null;let F=ue+N+P;if(F===0)return null;let de=ie*(ue*D+N*A+P*te);return(F>0?de<0:de>0)?null:this.at(de/F,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ci=class extends mi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new L(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new mt,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};const wi=/*@__PURE__*/ new it,Ti=/*@__PURE__*/ new Si,Ei=/*@__PURE__*/ new Tr,ea=/*@__PURE__*/ new F,ta=/*@__PURE__*/ new F,na=/*@__PURE__*/ new F,ra=/*@__PURE__*/ new F,ia=/*@__PURE__*/ new F,aa=/*@__PURE__*/ new F,oa=/*@__PURE__*/ new F,sa=/*@__PURE__*/ new N,ca=/*@__PURE__*/ new N,la=/*@__PURE__*/ new N,ua=/*@__PURE__*/ new et,da=/*@__PURE__*/ new et,fa=/*@__PURE__*/ new F,pa=/*@__PURE__*/ new F;var ma=class extends sn{constructor(e=new ci,t=new Ci){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){da.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(ua.fromBufferAttribute(a[e],t),o?da.addScaledVector(ua,r):da.addScaledVector(ua.sub(n),r))}n.add(da)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ei.copy(n.boundingSphere),Ei.applyMatrix4(i),Ti.copy(e.ray).recast(e.near),Ei.containsPoint(Ti.origin)===!1&&(Ti.intersectSphere(Ei,ea)===null||Ti.origin.distanceToSquared(ea)>(e.far-e.near)**2)||(wi.copy(i).invert(),Ti.copy(e.ray).applyMatrix4(wi),(n.boundingBox===null||Ti.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,Ti)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=ga(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=ga(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=ga(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=ga(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function ha(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;pa.copy(s),pa.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(pa);return c<n.near||c>n.far?null:{distance:c,point:pa.clone(),object:e}}function ga(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,ta),e.getVertexAttribute(`position`,c,na),e.getVertexAttribute(`position`,l,ra);let u=ha(e,t,n,r,ta,na,ra,fa);if(u){let t=new F;er.getBarycoord(fa,ta,na,ra,t),i&&(e.getVertexAttribute(`uv`,s,sa),e.getVertexAttribute(`uv`,c,ca),e.getVertexAttribute(`uv`,l,la),u.uv=new N().addScaledVector(sa,t.x).addScaledVector(ca,t.y).addScaledVector(la,t.z)),a&&(e.getVertexAttribute(`uv1`,s,sa),e.getVertexAttribute(`uv1`,c,ca),e.getVertexAttribute(`uv1`,l,la),u.uv1=new N().addScaledVector(sa,t.x).addScaledVector(ca,t.y).addScaledVector(la,t.z)),o&&(e.getVertexAttribute(`normal`,s,ia),e.getVertexAttribute(`normal`,c,aa),e.getVertexAttribute(`normal`,l,oa),u.normal=new F().addScaledVector(ia,t.x).addScaledVector(aa,t.y).addScaledVector(oa,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new F,materialIndex:0};er.getNormal(ta,na,ra,n.normal),u.face=n,u.barycoord=t}return u}var _a=class extends Ee{constructor(e=null,t=1,n=1,i,a,o,s,c,l=r,u=r,d,f){super(null,o,s,c,l,u,i,a,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},va=class extends R{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}};const ya=/*@__PURE__*/ new it,ba=/*@__PURE__*/ new it,xa=[],Sa=/*@__PURE__*/ new tr,Ca=/*@__PURE__*/ new it,wa=/*@__PURE__*/ new ma,Ta=/*@__PURE__*/ new Tr;var Ea=class extends ma{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new va(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,Ca)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new tr),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ya),Sa.copy(e.boundingBox).applyMatrix4(ya),this.boundingBox.union(Sa)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Tr),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ya),Ta.copy(e.boundingSphere).applyMatrix4(ya),this.boundingSphere.union(Ta)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(wa.geometry=this.geometry,wa.material=this.material,wa.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ta.copy(this.boundingSphere),Ta.applyMatrix4(n),e.ray.intersectsSphere(Ta)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,ya),ba.multiplyMatrices(n,ya),wa.matrixWorld=ba,wa.raycast(e,xa);for(let e=0,n=xa.length;e<n;e++){let n=xa[e];n.instanceId=i,n.object=this,t.push(n)}xa.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new va(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new _a(new Float32Array(r*this.count),r,this.count,l,s));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,c=r*e;return i[c]=o,i.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}};const eo=/*@__PURE__*/ new Tr,to=/*@__PURE__*/ new N(.5,.5),no=/*@__PURE__*/ new F;var ro=class{constructor(e=new fi,t=new fi,n=new fi,r=new fi,i=new fi,a=new fi){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=S,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),eo.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),eo.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(eo)}intersectsSprite(e){eo.center.set(0,0,0);let t=to.distanceTo(e.center);return eo.radius=.7071067811865476+t,eo.applyMatrix4(e.matrixWorld),this.intersectsSphere(eo)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(no.x=r.normal.x>0?e.max.x:e.min.x,no.y=r.normal.y>0?e.max.y:e.min.y,no.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(no)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},io=class extends mi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new L(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}};const ao=/*@__PURE__*/ new F,oo=/*@__PURE__*/ new F,so=/*@__PURE__*/ new it,co=/*@__PURE__*/ new Si,lo=/*@__PURE__*/ new Tr,uo=/*@__PURE__*/ new F,fo=/*@__PURE__*/ new F;var po=class extends sn{constructor(e=new ci,t=new io){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)ao.fromBufferAttribute(t,e-1),oo.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=ao.distanceTo(oo);e.setAttribute(`lineDistance`,new z(n,1))}else O(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),lo.copy(n.boundingSphere),lo.applyMatrix4(r),lo.radius+=i,e.ray.intersectsSphere(lo)===!1)return;so.copy(r).invert(),co.copy(e.ray).applyMatrix4(so);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=mo(this,e,co,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=mo(this,e,co,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=mo(this,e,co,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=mo(this,e,co,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function mo(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(ao.fromBufferAttribute(s,i),oo.fromBufferAttribute(s,a),n.distanceSqToSegment(ao,oo,uo,fo)>r)return;uo.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(uo);if(!(c<t.near||c>t.far))return{distance:c,point:fo.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}const ho=/*@__PURE__*/ new F,go=/*@__PURE__*/ new F;var _o=class extends po{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)ho.fromBufferAttribute(t,e),go.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+ho.distanceTo(go);e.setAttribute(`lineDistance`,new z(n,1))}else O(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},vo=class extends Ee{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},yo=class extends Ee{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},bo=class e extends ci{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new z(c,3)),this.setAttribute(`normal`,new z(l,3)),this.setAttribute(`uv`,new z(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new F;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},xo=class e extends ci{constructor(e=1,t=1,n=4,r=8,i=1){super(),this.type=`CapsuleGeometry`,this.parameters={radius:e,height:t,capSegments:n,radialSegments:r,heightSegments:i},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),r=Math.max(3,Math.floor(r)),i=Math.max(1,Math.floor(i));let a=[],o=[],s=[],c=[],l=t/2,u=Math.PI/2*e,d=t,f=2*u+d,p=n*2+i,m=r+1,h=new F,g=new F;for(let _=0;_<=p;_++){let v=0,y=0,b=0,x=0;if(_<=n){let t=_/n,r=t*Math.PI/2;y=-l-e*Math.cos(r),b=e*Math.sin(r),x=-e*Math.cos(r),v=t*u}else if(_<=n+i){let r=(_-n)/i;y=-l+r*t,b=e,x=0,v=u+r*d}else{let t=(_-n-i)/n,r=t*Math.PI/2;y=l+e*Math.sin(r),b=e*Math.cos(r),x=e*Math.sin(r),v=u+d+t*u}let S=Math.max(0,Math.min(1,v/f)),C=0;_===0?C=-.5/r:_===p&&(C=.5/r);for(let e=0;e<=r;e++){let t=e/r,n=t*Math.PI*2,i=Math.sin(n),a=Math.cos(n);g.x=-b*a,g.y=y,g.z=b*i,o.push(g.x,g.y,g.z),h.set(-b*a,x,b*i),h.normalize(),s.push(h.x,h.y,h.z),c.push(t+C,S)}if(_>0){let e=(_-1)*m;for(let t=0;t<r;t++){let n=e+t,r=e+t+1,i=_*m+t,o=_*m+t+1;a.push(n,r,i),a.push(r,o,i)}}}this.setIndex(a),this.setAttribute(`position`,new z(o,3)),this.setAttribute(`normal`,new z(s,3)),this.setAttribute(`uv`,new z(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},So=class e extends ci{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new F,_=new F,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new z(u,3)),this.setAttribute(`normal`,new z(d,3)),this.setAttribute(`uv`,new z(f,2));function _(n){let i=p,a=new N,m=new F,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Co=class e extends ci{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];(function(e){let n=new F,r=new F,i=new F;for(let a=0;a<t.length;a+=3)l(t[a+0],n),l(t[a+1],r),l(t[a+2],i),o(n,r,i,e)})(r),function(e){let t=new F;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}(n),function(){let e=new F;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=f(e)/2/Math.PI+.5,r=p(e)/Math.PI+.5;a.push(n,1-r)}u(),s()}(),this.setAttribute(`position`,new z(i,3)),this.setAttribute(`normal`,new z(i.slice(),3)),this.setAttribute(`uv`,new z(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(c(a[e][n+1]),c(a[e+1][n]),c(a[e][n])):(c(a[e][n+1]),c(a[e+1][n+1]),c(a[e+1][n]))}}function s(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function c(e){i.push(e.x,e.y,e.z)}function l(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function u(){let e=new F,t=new F,n=new F,r=new F,o=new N,s=new N,c=new N;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let p=f(r);d(o,u+0,e,p),d(s,u+2,t,p),d(c,u+4,n,p)}}function d(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function f(e){return Math.atan2(e.z,-e.x)}function p(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},wo=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){O(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new N:new F);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new F,r=[],i=[],a=[],o=new F,s=new it;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new F)}i[0]=new F,a[0]=new F;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(M(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(M(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},To=class extends wo{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new N){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Eo=class extends To{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function es(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}const ts=/*@__PURE__*/ new F,ns=/*@__PURE__*/ new F,rs=/*@__PURE__*/ new es,is=/*@__PURE__*/ new es,as=/*@__PURE__*/ new es;var os=class extends wo{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new F){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o,c,l;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1),this.closed||o>0?c=r[(o-1)%i]:(ns.subVectors(r[0],r[1]).add(r[0]),c=ns);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(ts.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=ts),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),rs.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),is.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),as.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(rs.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),is.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),as.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(rs.calc(s),is.calc(s),as.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new F().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function ss(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function cs(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+function(e,t){return 2*(1-e)*e*t}(e,n)+function(e,t){return e*e*t}(e,r)}function ls(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+function(e,t){return 3*(1-e)*e*e*t}(e,r)+function(e,t){return e*e*e*t}(e,i)}var us=class extends wo{constructor(e=new N,t=new N,n=new N,r=new N){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new N){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(ls(e,r.x,i.x,a.x,o.x),ls(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ds=class extends wo{constructor(e=new F,t=new F,n=new F,r=new F){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new F){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(ls(e,r.x,i.x,a.x,o.x),ls(e,r.y,i.y,a.y,o.y),ls(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},fs=class extends wo{constructor(e=new N,t=new N){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new N){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new N){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ps=class extends wo{constructor(e=new F,t=new F){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new F){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new F){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ms=class extends wo{constructor(e=new N,t=new N,n=new N){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new N){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(cs(e,r.x,i.x,a.x),cs(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},hs=class extends wo{constructor(e=new F,t=new F,n=new F){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new F){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(cs(e,r.x,i.x,a.x),cs(e,r.y,i.y,a.y),cs(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},gs=class extends wo{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new N){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(ss(o,s.x,c.x,l.x,u.x),ss(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new N().fromArray(n))}return this}},_s=/*#__PURE__*/ Object.freeze({__proto__:null,ArcCurve:Eo,CatmullRomCurve3:os,CubicBezierCurve:us,CubicBezierCurve3:ds,EllipseCurve:To,LineCurve:fs,LineCurve3:ps,QuadraticBezierCurve:ms,QuadraticBezierCurve3:hs,SplineCurve:gs}),vs=class extends wo{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new _s[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new _s[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},ys=class extends vs{constructor(e){super(),this.type=`Path`,this.currentPoint=new N,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new fs(this.currentPoint.clone(),new N(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new ms(this.currentPoint.clone(),new N(e,t),new N(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new us(this.currentPoint.clone(),new N(e,t),new N(n,r),new N(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new gs([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new To(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},bs=class extends ys{constructor(e){super(e),this.uuid=ie(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new ys().fromJSON(n))}return this}};function xs(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=Ss(e,0,i,n,!0),o=[],s,c,l;if(!a||a.next===a.prev)return o;if(r&&(a=nc(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return ws(a,o,n,s,c,l,0),o}function Ss(e,t,n,r,i){let a;if(i===Ec(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=Cc(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=Cc(i/r|0,e[i],e[i+1],a);return a&&hc(a,a.next)&&(wc(a),a=a.next),a}function Cs(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(hc(n,n.next)||mc(n.prev,n,n.next)===0)){if(wc(n),(n=t=n.prev)===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function ws(e,t,n,r,i,a,o){if(!e)return;!o&&a&&sc(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?Es(e,r,i,a):Ts(e))t.push(c.i,e.i,l.i),wc(e),e=l.next,s=l.next;else if((e=l)===s){o?o===1?(e=ec(Cs(e),t),ws(e,t,n,r,i,a,2)):o===2&&tc(e,t,n,r,i,a):ws(Cs(e),t,n,r,i,a,1);break}}}function Ts(e){let t=e.prev,n=e,r=e.next;if(mc(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&fc(i,s,a,c,o,l,m.x,m.y)&&mc(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function Es(e,t,n,r){let i=e.prev,a=e,o=e.next;if(mc(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=lc(p,m,t,n,r),v=lc(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&fc(s,u,c,d,l,f,y.x,y.y)&&mc(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&fc(s,u,c,d,l,f,b.x,b.y)&&mc(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&fc(s,u,c,d,l,f,y.x,y.y)&&mc(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&fc(s,u,c,d,l,f,b.x,b.y)&&mc(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function ec(e,t){let n=e;do{let r=n.prev,i=n.next.next;!hc(r,i)&&gc(r,n,n.next,i)&&bc(r,i)&&bc(i,r)&&(t.push(r.i,n.i,i.i),wc(n),wc(n.next),n=e=i),n=n.next}while(n!==e);return Cs(n)}function tc(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&pc(o,e)){let s=Sc(o,e);o=Cs(o,o.next),s=Cs(s,s.next),ws(o,t,n,r,i,a,0),ws(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function nc(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=Ss(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(uc(o))}i.sort(rc);for(let e=0;e<i.length;e++)n=ic(i[e],n);return n}function rc(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y)===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x)),n}function ic(e,t){let n=ac(e,t);if(!n)return t;let r=Sc(n,e);return Cs(r,r.next),Cs(n,n.next)}function ac(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(hc(e,n))return n;do{if(hc(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&dc(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);bc(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&oc(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}function oc(e,t){return mc(e.prev,e,t.prev)<0&&mc(t.next,e,e.next)<0}function sc(e,t,n,r){let i=e;do i.z===0&&(i.z=lc(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,cc(i)}function cc(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}function lc(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function uc(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function dc(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function fc(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&dc(e,t,n,r,i,a,o,s)}function pc(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!yc(e,t)&&(bc(e,t)&&bc(t,e)&&xc(e,t)&&(mc(e.prev,e,t.prev)||mc(e,t.prev,t))||hc(e,t)&&mc(e.prev,e,e.next)>0&&mc(t.prev,t,t.next)>0)}function mc(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function hc(e,t){return e.x===t.x&&e.y===t.y}function gc(e,t,n,r){let i=vc(mc(e,t,n)),a=vc(mc(e,t,r)),o=vc(mc(n,r,e)),s=vc(mc(n,r,t));return!!(i!==a&&o!==s||i===0&&_c(e,n,t)||a===0&&_c(e,r,t)||o===0&&_c(n,e,r)||s===0&&_c(n,t,r))}function _c(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function vc(e){return e>0?1:e<0?-1:0}function yc(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&gc(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function bc(e,t){return mc(e.prev,e,e.next)<0?mc(e,t,e.next)>=0&&mc(e,e.prev,t)>=0:mc(e,t,e.prev)<0||mc(e,e.next,t)<0}function xc(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function Sc(e,t){let n=Tc(e.i,e.x,e.y),r=Tc(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function Cc(e,t,n,r){let i=Tc(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function wc(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function Tc(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Ec(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var el=class{static triangulate(e,t,n=2){return xs(e,t,n)}},tl=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];nl(e),rl(n,e);let a=e.length;t.forEach(nl);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,rl(n,t[e]);let o=el.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function nl(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function rl(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var il=class e extends ci{constructor(e=new bs([new N(.5,.5),new N(-.5,.5),new N(-.5,-.5),new N(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++)a(e[t]);this.setAttribute(`position`,new z(r,3)),this.setAttribute(`uv`,new z(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?al:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new F,b=new F,x=new F}l||(f=d=u=p=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;tl.isClockWise(C)||(C=C.reverse());for(let e=0,t=w.length;e<t;e++){let t=w[e];tl.isClockWise(t)&&(w[e]=t.reverse())}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||k(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let A=C.length;function ee(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new N(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new N(r/a,i/a)}let j=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),j[e]=ee(D[e],D[n],D[r]);let te=[],ne,re=j.concat();for(let e=0,t=E;e<t;e++){let t=w[e];ne=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),ne[e]=ee(t[e],t[r],t[i]);te.push(ne),re=re.concat(ne)}let ie;if(p===0)ie=tl.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],j[t],a);se(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];ne=te[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],ne[e],a);se(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}ie=tl.triangulateShape(e,t)}let M=ie.length,ae=d+f;for(let e=0;e<A;e++){let t=l?O(C[e],re[e],ae):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),se(x.x,x.y,x.z)):se(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<A;t++){let n=l?O(C[t],re[t],ae):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),se(x.x,x.y,x.z)):se(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],j[e],r);se(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];ne=te[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],ne[e],r);_?se(i.x,i.y+g[s-1].y,g[s-1].x+n):se(i.x,i.y,c+n)}}}(function(){let e=r.length/3;if(l){let e=0,t=A*e;for(let e=0;e<M;e++){let n=ie[e];ce(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=A*e;for(let e=0;e<M;e++){let n=ie[e];ce(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<M;e++){let t=ie[e];ce(t[2],t[1],t[0])}for(let e=0;e<M;e++){let t=ie[e];ce(t[0]+A*s,t[1]+A*s,t[2]+A*s)}}n.addGroup(e,r.length/3-e,0)})(),function(){let e=r.length/3,t=0;oe(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];oe(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}();function oe(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=A*e,a=A*(e+1);le(t+r+n,t+i+n,t+i+a,t+r+a)}}}function se(e,t,n){a.push(e),a.push(t),a.push(n)}function ce(e,t,i){ue(e),ue(t),ue(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);P(o[0]),P(o[1]),P(o[2])}function le(e,t,i,a){ue(e),ue(t),ue(a),ue(t),ue(i),ue(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);P(s[0]),P(s[1]),P(s[3]),P(s[1]),P(s[2]),P(s[3])}function ue(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function P(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return ol(this.parameters.shapes,this.parameters.options,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new _s[i.type]().fromJSON(i)),new e(r,t.options)}};const al={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new N(a,o),new N(s,c),new N(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new N(o,1-c),new N(l,1-d),new N(f,1-m),new N(h,1-_)]:[new N(s,1-c),new N(u,1-d),new N(p,1-m),new N(g,1-_)]}};function ol(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}var sl=class e extends Co{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},cl=class e extends ci{constructor(e=[new N(0,-.5),new N(.5,0),new N(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=M(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new F,d=new N,f=new F,p=new F,m=new F,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:m.normalize(),s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r,o=r+e.length,s=r+e.length+1,c=r+1;i.push(a,o,c),i.push(s,c,o)}this.setIndex(i),this.setAttribute(`position`,new z(a,3)),this.setAttribute(`uv`,new z(o,2)),this.setAttribute(`normal`,new z(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},ll=class e extends ci{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new z(p,3)),this.setAttribute(`normal`,new z(m,3)),this.setAttribute(`uv`,new z(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},ul=class e extends ci{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new F,d=new F,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new z(p,3)),this.setAttribute(`normal`,new z(m,3)),this.setAttribute(`uv`,new z(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},dl=class e extends ci{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new F,f=new F,p=new F;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new z(c,3)),this.setAttribute(`normal`,new z(l,3)),this.setAttribute(`uv`,new z(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},fl=class e extends ci{constructor(e=new hs(new F(-1,-1,0),new F(-1,1,0),new F(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new F,s=new F,c=new N,l=new F,u=[],d=[],f=[],p=[];(function(){for(let e=0;e<t;e++)m(e);m(i===!1?t:0),function(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}(),h()})(),this.setIndex(p),this.setAttribute(`position`,new z(u,3)),this.setAttribute(`normal`,new z(d,3)),this.setAttribute(`uv`,new z(f,2));function m(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}function h(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this.tangents=e.tangents,this.normals=e.normals,this.binormals=e.binormals,this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new _s[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function pl(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(hl(i))i.isRenderTargetTexture?(O(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(hl(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function ml(e){let t={};for(let n=0;n<e.length;n++){let r=pl(e[n]);for(let e in r)t[e]=r[e]}return t}function hl(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function gl(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}var _l=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,vl=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,yl=class extends mi{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=_l,this.fragmentShader=vl,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=pl(e.uniforms),this.uniformsGroups=gl(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new L().setHex(r.value);break;case`v2`:this.uniforms[n].value=new N().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new F().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new et().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new I().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new it().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},bl=class extends mi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new L(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new L(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new N(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new mt,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},xl=class extends mi{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new L(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new L(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new N(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new mt,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};function Sl(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function Cl(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var wl=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},Tl=class extends wl{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:m,endingEnd:m}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case h:i=e,o=2*t-n;break;case g:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case h:a=e,s=2*n-t;break;case g:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},El=class extends wl{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},eu=class extends wl{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},tu=class extends wl{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=iu(n,t,g,y,r);i[p]=nu(x,o,_,b,m)}return i}};function nu(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function ru(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function iu(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=nu(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=ru(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var au=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=Sl(t,this.TimeBufferType),this.values=Sl(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Sl(e.times,Array),values:Sl(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),Cl(e.settings)&&(n.settings={inTangents:Sl(e.settings.inTangents,Array),outTangents:Sl(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new eu(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new El(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Tl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new tu(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case u:t=this.InterpolantFactoryMethodDiscrete;break;case d:t=this.InterpolantFactoryMethodLinear;break;case f:t=this.InterpolantFactoryMethodSmooth;break;case p:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return O(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return u;case this.InterpolantFactoryMethodLinear:return d;case this.InterpolantFactoryMethodSmooth:return f;case this.InterpolantFactoryMethodBezier:return p}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;Cl(this.settings)&&(ou(this.settings.inTangents,e),ou(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;Cl(this.settings)&&(su(this.settings.inTangents,e),su(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(k(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(k(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){k(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){k(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&w(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){k(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===f,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,Cl(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function ou(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function su(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}au.prototype.ValueTypeName=``,au.prototype.TimeBufferType=Float32Array,au.prototype.ValueBufferType=Float32Array,au.prototype.DefaultInterpolation=d;var cu=class extends au{constructor(e,t,n){super(e,t,n)}};cu.prototype.ValueTypeName=`bool`,cu.prototype.ValueBufferType=Array,cu.prototype.DefaultInterpolation=u,cu.prototype.InterpolantFactoryMethodLinear=void 0,cu.prototype.InterpolantFactoryMethodSmooth=void 0;var lu=class extends au{constructor(e,t,n,r){super(e,t,n,r)}};lu.prototype.ValueTypeName=`color`;var uu=class extends au{constructor(e,t,n,r){super(e,t,n,r)}};uu.prototype.ValueTypeName=`number`;var du=class extends wl{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)P.slerpFlat(i,0,a,c-o,a,c,s);return i}},fu=class extends au{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new du(this.times,this.values,this.getValueSize(),e)}};fu.prototype.ValueTypeName=`quaternion`,fu.prototype.InterpolantFactoryMethodSmooth=void 0;var pu=class extends au{constructor(e,t,n){super(e,t,n)}};pu.prototype.ValueTypeName=`string`,pu.prototype.ValueBufferType=Array,pu.prototype.DefaultInterpolation=u,pu.prototype.InterpolantFactoryMethodLinear=void 0,pu.prototype.InterpolantFactoryMethodSmooth=void 0;var mu=class extends au{constructor(e,t,n,r){super(e,t,n,r)}};mu.prototype.ValueTypeName=`vector`;const hu={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(gu(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!gu(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function gu(e){try{let t=e.slice(e.indexOf(`:`)+1);return new URL(t).protocol===`blob:`}catch{return!1}}const _u=/*@__PURE__*/ new class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return e=e.normalize(`NFC`),s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||=new AbortController,this._abortController}};var vu=class{constructor(e){this.manager=e===void 0?_u:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={},this.priority=`auto`,this.cache=`default`,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};vu.DEFAULT_MATERIAL_NAME=`__DEFAULT`;const yu=/* @__PURE__ */ new WeakMap;var bu=class extends vu{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=hu.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)i.manager.itemStart(e),setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);else{let e=yu.get(a);e===void 0&&(e=[],yu.set(a,e)),e.push({onLoad:t,onError:r})}return a}let o=T(`img`);function s(){l(),t&&t(this);let n=yu.get(this)||[];for(let e=0;e<n.length;e++){let t=n[e];t.onLoad&&t.onLoad(this)}yu.delete(this),i.manager.itemEnd(e)}function c(t){l(),r&&r(t),hu.remove(`image:${e}`);let n=yu.get(this)||[];for(let e=0;e<n.length;e++){let r=n[e];r.onError&&r.onError(t)}yu.delete(this),i.manager.itemError(e),i.manager.itemEnd(e)}function l(){o.removeEventListener(`load`,s,!1),o.removeEventListener(`error`,c,!1)}return o.addEventListener(`load`,s,!1),o.addEventListener(`error`,c,!1),e.slice(0,5)!==`data:`&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),hu.add(`image:${e}`,o),i.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}},xu=class extends vu{constructor(e){super(e)}load(e,t,n,r){let i=new Ee,a=new bu(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(e){i.image=e,i.needsUpdate=!0,t!==void 0&&t(i)},n,r),i}};const Su=/*@__PURE__*/ new F,Cu=/*@__PURE__*/ new P,wu=/*@__PURE__*/ new F;var Tu=class extends sn{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new it,this.projectionMatrix=new it,this.projectionMatrixInverse=new it,this.coordinateSystem=S,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Su,Cu,wu),wu.x===1&&wu.y===1&&wu.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Su,Cu,wu.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(Su,Cu,wu),wu.x===1&&wu.y===1&&wu.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Su,Cu,wu.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},Eu=class extends ci{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}};const ed=/* @__PURE__ */ RegExp(`[\\[\\]\\.:\\/]`,`g`),td=/* @__PURE__ */ RegExp(`^((?:[^\\[\\]\\.:\\/]+[\\/:])*)([^\\[\\]:\\/]+)?(?:\\.([^\\[\\]\\.:\\/]+)(?:\\[(.+)\\])?)?\\.([^\\[\\]\\.:\\/]+)(?:\\[(.+)\\])?$`),nd=[`material`,`materials`,`bones`,`map`],rd=[`__proto__`,`constructor`,`prototype`];var id=class{constructor(e,t,n){let r=n||ad.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},ad=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(ed,``)}static parseTrackName(e){let t=td.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);nd.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){O(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(rd.includes(r)||rd.includes(n.objectIndex)||rd.includes(i)||rd.includes(a)){k(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){k(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){k(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){k(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){k(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){k(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){k(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){k(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){k(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){k(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){k(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){k(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ad.Composite=id,ad.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},ad.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},ad.prototype.GetterByBindingType=[ad.prototype._getValue_direct,ad.prototype._getValue_array,ad.prototype._getValue_arrayElement,ad.prototype._getValue_toArray],ad.prototype.SetterByBindingTypeAndVersioning=[[ad.prototype._setValue_direct,ad.prototype._setValue_direct_setNeedsUpdate,ad.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ad.prototype._setValue_array,ad.prototype._setValue_array_setNeedsUpdate,ad.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ad.prototype._setValue_arrayElement,ad.prototype._setValue_arrayElement_setNeedsUpdate,ad.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ad.prototype._setValue_fromArray,ad.prototype._setValue_fromArray_setNeedsUpdate,ad.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?O(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);
/**
* @license
* Copyright 2010-2026 Three.js Authors
* SPDX-License-Identifier: MIT
*/
const od={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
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
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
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
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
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
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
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
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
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
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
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
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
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
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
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
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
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
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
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
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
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
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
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
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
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
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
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
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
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
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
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
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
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
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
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
		return 0.5 / max( gv + gl, EPSILON );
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
		float roughness = max( material.clearcoatRoughness, 0.045 );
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
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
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
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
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
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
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
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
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
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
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
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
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
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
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
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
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
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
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
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#ifdef DOUBLE_SIDED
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
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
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
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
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
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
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
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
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
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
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
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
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
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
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
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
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
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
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
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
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
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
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
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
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
}`,depth_frag:`#if DEPTH_PACKING == 3200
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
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
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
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
}`,linedashed_frag:`uniform vec3 diffuse;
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
}`,meshbasic_vert:`#include <common>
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
}`,meshbasic_frag:`uniform vec3 diffuse;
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
}`,meshlambert_vert:`#define LAMBERT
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
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,meshmatcap_vert:`#define MATCAP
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
}`,meshmatcap_frag:`#define MATCAP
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
}`,meshnormal_vert:`#define NORMAL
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
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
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
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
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
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,meshphysical_vert:`#define STANDARD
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
}`,meshphysical_frag:`#define STANDARD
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
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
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
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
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
}`,meshtoon_vert:`#define TOON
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
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
}`,points_vert:`uniform float size;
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
}`,points_frag:`uniform vec3 diffuse;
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
}`,shadow_vert:`#include <common>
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
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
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
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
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
}`,sprite_frag:`uniform vec3 diffuse;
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
}`},B={common:{diffuse:{value:/*@__PURE__*/ new L(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:/*@__PURE__*/ new I},alphaMap:{value:null},alphaMapTransform:{value:/*@__PURE__*/ new I},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:/*@__PURE__*/ new I}},envmap:{envMap:{value:null},envMapRotation:{value:/*@__PURE__*/ new I},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:/*@__PURE__*/ new I}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:/*@__PURE__*/ new I}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:/*@__PURE__*/ new I},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:/*@__PURE__*/ new I},normalScale:{value:/*@__PURE__*/ new N(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:/*@__PURE__*/ new I},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:/*@__PURE__*/ new I}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:/*@__PURE__*/ new I}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:/*@__PURE__*/ new I}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:/*@__PURE__*/ new L(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:/*@__PURE__*/ new L(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:/*@__PURE__*/ new I},alphaTest:{value:0},uvTransform:{value:/*@__PURE__*/ new I}},sprite:{diffuse:{value:/*@__PURE__*/ new L(0xffffff)},opacity:{value:1},center:{value:/*@__PURE__*/ new N(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:/*@__PURE__*/ new I},alphaMap:{value:null},alphaMapTransform:{value:/*@__PURE__*/ new I},alphaTest:{value:0}}},sd={basic:{uniforms:/*@__PURE__*/ ml([B.common,B.specularmap,B.envmap,B.aomap,B.lightmap,B.fog]),vertexShader:od.meshbasic_vert,fragmentShader:od.meshbasic_frag},lambert:{uniforms:/*@__PURE__*/ ml([B.common,B.specularmap,B.envmap,B.aomap,B.lightmap,B.emissivemap,B.bumpmap,B.normalmap,B.displacementmap,B.fog,B.lights,{emissive:{value:/*@__PURE__*/ new L(0)},envMapIntensity:{value:1}}]),vertexShader:od.meshlambert_vert,fragmentShader:od.meshlambert_frag},phong:{uniforms:/*@__PURE__*/ ml([B.common,B.specularmap,B.envmap,B.aomap,B.lightmap,B.emissivemap,B.bumpmap,B.normalmap,B.displacementmap,B.fog,B.lights,{emissive:{value:/*@__PURE__*/ new L(0)},specular:{value:/*@__PURE__*/ new L(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:od.meshphong_vert,fragmentShader:od.meshphong_frag},standard:{uniforms:/*@__PURE__*/ ml([B.common,B.envmap,B.aomap,B.lightmap,B.emissivemap,B.bumpmap,B.normalmap,B.displacementmap,B.roughnessmap,B.metalnessmap,B.fog,B.lights,{emissive:{value:/*@__PURE__*/ new L(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:od.meshphysical_vert,fragmentShader:od.meshphysical_frag},toon:{uniforms:/*@__PURE__*/ ml([B.common,B.aomap,B.lightmap,B.emissivemap,B.bumpmap,B.normalmap,B.displacementmap,B.gradientmap,B.fog,B.lights,{emissive:{value:/*@__PURE__*/ new L(0)}}]),vertexShader:od.meshtoon_vert,fragmentShader:od.meshtoon_frag},matcap:{uniforms:/*@__PURE__*/ ml([B.common,B.bumpmap,B.normalmap,B.displacementmap,B.fog,{matcap:{value:null}}]),vertexShader:od.meshmatcap_vert,fragmentShader:od.meshmatcap_frag},points:{uniforms:/*@__PURE__*/ ml([B.points,B.fog]),vertexShader:od.points_vert,fragmentShader:od.points_frag},dashed:{uniforms:/*@__PURE__*/ ml([B.common,B.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:od.linedashed_vert,fragmentShader:od.linedashed_frag},depth:{uniforms:/*@__PURE__*/ ml([B.common,B.displacementmap]),vertexShader:od.depth_vert,fragmentShader:od.depth_frag},normal:{uniforms:/*@__PURE__*/ ml([B.common,B.bumpmap,B.normalmap,B.displacementmap,{opacity:{value:1}}]),vertexShader:od.meshnormal_vert,fragmentShader:od.meshnormal_frag},sprite:{uniforms:/*@__PURE__*/ ml([B.sprite,B.fog]),vertexShader:od.sprite_vert,fragmentShader:od.sprite_frag},background:{uniforms:{uvTransform:{value:/*@__PURE__*/ new I},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:od.background_vert,fragmentShader:od.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:/*@__PURE__*/ new I}},vertexShader:od.backgroundCube_vert,fragmentShader:od.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:od.cube_vert,fragmentShader:od.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:od.equirect_vert,fragmentShader:od.equirect_frag},distance:{uniforms:/*@__PURE__*/ ml([B.common,B.displacementmap,{referencePosition:{value:/*@__PURE__*/ new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:od.distance_vert,fragmentShader:od.distance_frag},shadow:{uniforms:/*@__PURE__*/ ml([B.lights,B.fog,{color:{value:/*@__PURE__*/ new L(0)},opacity:{value:1}}]),vertexShader:od.shadow_vert,fragmentShader:od.shadow_frag}};sd.physical={uniforms:/*@__PURE__*/ ml([sd.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:/*@__PURE__*/ new I},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:/*@__PURE__*/ new I},clearcoatNormalScale:{value:/*@__PURE__*/ new N(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:/*@__PURE__*/ new I},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:/*@__PURE__*/ new I},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:/*@__PURE__*/ new I},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:/*@__PURE__*/ new I},sheen:{value:0},sheenColor:{value:/*@__PURE__*/ new L(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:/*@__PURE__*/ new I},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:/*@__PURE__*/ new I},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:/*@__PURE__*/ new I},transmissionSamplerSize:{value:/*@__PURE__*/ new N},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:/*@__PURE__*/ new I},attenuationDistance:{value:0},attenuationColor:{value:/*@__PURE__*/ new L(0)},specularColor:{value:/*@__PURE__*/ new L(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:/*@__PURE__*/ new I},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:/*@__PURE__*/ new I},anisotropyVector:{value:/*@__PURE__*/ new N},anisotropyMap:{value:null},anisotropyMapTransform:{value:/*@__PURE__*/ new I}}]),vertexShader:od.meshphysical_vert,fragmentShader:od.meshphysical_frag},(/* @__PURE__ */ new I()).set(-1,0,0,0,1,0,0,0,1),(/* @__PURE__ */ new I()).set(-1,0,0,0,1,0,0,0,1),new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);function cd(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new ci;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=ld(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=ld(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function ld(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let c=e[o];if(t===void 0&&(t=c.array.constructor),t!==c.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=c.itemSize),n!==c.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=c.normalized),r!==c.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;let l=c.isInterleavedBufferAttribute?s:c.gpuType;if(i===-1&&(i=l),i!==l)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=c.count*n}let o=new t(a),c=new R(o,n,r),l=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=l/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);c.setComponent(t+e,i,n)}}else o.set(r.array,l);l+=r.count*n}return i!==void 0&&(c.gpuType=i),c}const ud=/* @__PURE__ */ new Float64Array(1),dd=new Int32Array(ud.buffer);function fd(e,t=1e-4){t=Math.max(t,2**-52);let n=e.getIndex(),r=Object.values(e.attributes),i=0;for(let e of r)i+=e.itemSize;let a=r.length>0?r[0].count:0,o=n?n.count:a,s=t*.5,c=10**Math.log10(1/t),l=s*c,u=new Float64Array(a*i),d=0;for(let e of r){let t=e.itemSize;for(let n=0;n<a;n++)for(let r=0;r<t;r++){let t=Math.trunc(e.getComponent(n,r)*c+l)+0;u[n*i+d+r]=t===t?t:.5}d+=t}let f=1;for(;f<a*2;)f<<=1;let p=f-1,m=new Uint32Array(f).fill(0xffffffff),h=new Uint32Array(a).fill(0xffffffff),g=new Uint32Array(a),_=new Uint32Array(o),v=0;for(let e=0;e<o;e++){let t=n?n.getX(e):e,r=h[t];if(r===0xffffffff){let e=t*i,n=-0x7ee3623b;for(let t=0;t<i;t++)ud[0]=u[e+t],n^=dd[0]^dd[1],n=Math.imul(n,0x9e3779b1),n^=n>>>16;n=Math.imul(n,0x85ebca6b),n^=n>>>13,n=Math.imul(n,0xc2b2ae35),n^=n>>>16;let a=n&p;for(;;){let n=m[a];if(n===0xffffffff){g[v]=t,r=v++,m[a]=t;break}let o=n*i,s=!0;for(let t=0;t<i;t++)if(u[o+t]!==u[e+t]){s=!1;break}if(s){r=h[n];break}a=a+1&p}h[t]=r}_[e]=r}let y=g.subarray(0,v),b=/* @__PURE__ */ new Map,x=e.clone();for(let t in e.attributes)x.setAttribute(t,pd(e.attributes[t],y,b));for(let t in e.morphAttributes)x.morphAttributes[t]=e.morphAttributes[t].map(e=>pd(e,y,b));return x.setIndex(v>65535?new xr(_.buffer,1):new br(_,1)),x}function pd(e,t,n=/* @__PURE__ */ new Map){let r=e.isInterleavedBufferAttribute,i=r?e.data:e,a=r?i.stride:e.itemSize,o=r?n.get(i):void 0;if(o===void 0){let s=new i.array.constructor(t.length*a);for(let e=0;e<t.length;e++)for(let n=0;n<a;n++)s[e*a+n]=i.array[t[e]*a+n];(o=r?new i.constructor(s,a,i.meshPerAttribute):new e.constructor(s,e.itemSize,e.normalized,e.meshPerAttribute)).setUsage(i.usage),r&&n.set(i,o)}let s=r?new e.constructor(o,e.itemSize,e.offset,e.normalized):o;return s.name=e.name,r||(s.gpuType=e.gpuType),s}const md=new F;function hd(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;md.copy(t),md[r]=0,md.normalize();let l=.5*o/(o+s),u=1-md.angleTo(e)/c;return Math.sign(md[n])===1?u*l:s/(o+s)+l+l*(1-u)}var gd=class e extends bo{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new F,c=new F,l=new F(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new F,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=hd(m,c,`z`,`y`,i,n),f[a+1]=1-hd(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-hd(m,c,`z`,`y`,i,n),f[a+1]=1-hd(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-hd(m,c,`x`,`z`,i,e),f[a+1]=hd(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-hd(m,c,`x`,`z`,i,e),f[a+1]=1-hd(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-hd(m,c,`x`,`y`,i,e),f[a+1]=1-hd(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=hd(m,c,`x`,`y`,i,e),f[a+1]=1-hd(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};const _d=new mt,vd=new P,yd=new F,bd=(e,t,n={})=>({c:e,r:t,giro:null,colore:`#fff`,luce:0,osso:0,k:null,...n}),xd=(e,t,n,r,i={})=>({a:e,b:t,ra:n,rb:r,colore:`#fff`,luce:0,osso:0,k:null,...i}),Sd=e=>{let t=new L(e.colore);return e.rgb=[t.r,t.g,t.b],e.S=e.c?[...e.c,Math.max(...e.r)]:[...e.a.map((t,n)=>(t+e.b[n])/2),Math.hypot(...e.a.map((t,n)=>t-e.b[n]))/2+Math.max(e.ra,e.rb)],e.c&&e.giro&&(e.m=new I().setFromMatrix4(new it().makeRotationFromQuaternion(vd.setFromEuler(_d.set(...e.giro)).clone().invert()))),e};function Cd(e,t,n,r){if(e.c){let i=t-e.c[0],a=n-e.c[1],o=r-e.c[2];e.m&&(yd.set(i,a,o).applyMatrix3(e.m),i=yd.x,a=yd.y,o=yd.z);let[s,c,l]=e.r,u=Math.hypot(i/s,a/c,o/l),d=Math.hypot(i/(s*s),a/(c*c),o/(l*l));return d<1e-6?-Math.min(s,c,l):u*(u-1)/d}let i=e.b[0]-e.a[0],a=e.b[1]-e.a[1],o=e.b[2]-e.a[2],s=Math.min(1,Math.max(0,((t-e.a[0])*i+(n-e.a[1])*a+(r-e.a[2])*o)/(i*i+a*a+o*o)));return Math.hypot(t-e.a[0]-i*s,n-e.a[1]-a*s,r-e.a[2]-o*s)-(e.ra+(e.rb-e.ra)*s)}function wd(e,{da:t,a:n,passo:r,k:i=.1,ombra:a=0}){e.forEach(Sd);let[o,s,c]=r,l=Math.ceil((n[0]-t[0])/o)+1,u=Math.ceil((n[1]-t[1])/s)+1,d=Math.ceil((n[2]-t[2])/c)+1,f=2*Math.max(o,s,c),p=(t,n,r)=>{let a=1e9;for(let o=0;o<e.length;o++){let s=e[o],c=s.k??i,l=s.S,u=Math.hypot(t-l[0],n-l[1],r-l[2])-l[3];if(u>c+f){u<a&&(a=u);continue}let d=Cd(s,t,n,r),p=Math.max(0,c-Math.abs(a-d))/c;a=Math.min(a,d)-p*p*c*.25}return a},m=new Float32Array(l*u*d),h=0;for(let e=0;e<d;e++)for(let n=0;n<u;n++)for(let r=0;r<l;r++)m[h++]=p(t[0]+r*o,t[1]+n*s,t[2]+e*c);let g=new Int32Array(l*u*d).fill(-1),_=[],v=[],y=[1,l,l*u];for(let e=0;e<d-1;e++)for(let n=0;n<u-1;n++)for(let r=0;r<l-1;r++){let i=r+l*(n+u*e),a=0,d=0,f=0,p=0;for(let e=0;e<12;e++){let t=e>>2,n=e&1,r=e>>1&1,o=(t+1)%3,s=(t+2)%3,c=i+n*y[o]+r*y[s],l=m[c],u=m[c+y[t]];if(l<0==u<0)continue;let h=l/(l-u),g=[0,0,0];g[t]=h,g[o]=n,g[s]=r,d+=g[0],f+=g[1],p+=g[2],a++}a&&(g[i]=_.length/3,_.push(t[0]+(r+d/a)*o,t[1]+(n+f/a)*s,t[2]+(e+p/a)*c))}for(let e=1;e<d-1;e++)for(let t=1;t<u-1;t++)for(let n=1;n<l-1;n++){let r=n+l*(t+u*e);for(let e=0;e<3;e++){let t=m[r]<0;if(t===m[r+y[e]]<0)continue;let n=y[(e+1)%3],i=y[(e+2)%3],a=[g[r],g[r-n],g[r-n-i],g[r-i]];a.some(e=>e<0)||(t?v.push(a[0],a[1],a[2],a[0],a[2],a[3]):v.push(a[0],a[2],a[1],a[0],a[3],a[2]))}}let b=_.length/3,x=new Float32Array(b*3),S=new Float32Array(b*3),C=new Float32Array(b*2),w=Math.min(o,s,c)*.35,T=i*.45;for(let t=0;t<b;t++){let n=_[t*3],r=_[t*3+1],i=_[t*3+2],o,s,c;for(let e=0;e<3;e++){let t=p(n,r,i);o=p(n+w,r,i)-p(n-w,r,i),s=p(n,r+w,i)-p(n,r-w,i),c=p(n,r,i+w)-p(n,r,i-w);let a=Math.hypot(o,s,c)||1;o/=a,s/=a,c/=a,e<2&&(n-=o*t*.8,r-=s*t*.8,i-=c*t*.8)}_[t*3]=n,_[t*3+1]=r,_[t*3+2]=i,x.set([o,s,c],t*3);let l=0,u=1e9;for(let a of e){let e=Cd(a,n,r,i),o=Math.exp(-Math.max(0,e)/T);l+=o,S[t*3]+=a.rgb[0]*o,S[t*3+1]+=a.rgb[1]*o,S[t*3+2]+=a.rgb[2]*o,C[t*2]+=a.luce*o,e<u&&(u=e,C[t*2+1]=a.osso)}for(let e=0;e<3;e++)S[t*3+e]/=l;if(C[t*2]/=l,a){let e=.38+.62*((Math.min(1,Math.max(0,p(n+o*a,r+s*a,i+c*a)/a))+Math.min(1,Math.max(0,p(n+o*a*.4,r+s*a*.4,i+c*a*.4)/a/.4)))/2);S[t*3]*=e,S[t*3+1]*=e*1.02,S[t*3+2]*=.25+.75*e}}let E=new ci;return E.setAttribute(`position`,new z(_,3)),E.setAttribute(`normal`,new R(x,3)),E.setAttribute(`color`,new R(S,3)),E.setAttribute(`dati`,new R(C,2)),E.setIndex(v),E}function Td(e,t,n,r,[i,a,o]=[0,0,0],[s,c,l]=[0,0,0],u=[1,1,1]){e.applyMatrix4(new it().compose(new F(i,a,o),new P().setFromEuler(new mt(s,c,l)),new F(...u)));let d=e.attributes.position.count,f=new L(t),p=new Float32Array(d*3),m=new Float32Array(d*2);for(let e=0;e<d;e++)p.set([f.r,f.g,f.b],e*3),m.set([n,r],e*2);return e.deleteAttribute(`uv`),e.setAttribute(`color`,new R(p,3)),e.setAttribute(`dati`,new R(m,2)),e}const Ed=[`leggera`,`media`,`alta`,`ultra`,`estrema`],ef={leggera:{mano:[1.5,1.6,1.4],punti:1,mostra:1.8,scala:1,ombra:1024,raggio:30,morbida:1,gente:.6,paese:9,sentieri:5,impianti:.65,neve:.8,dettaglio:0,ao:0,contatto:0,rimbalzo:0,specchi:0,bagliore:0,raggi:0,particelle:.45,fiocchi:110,nevicata:2600,tracce:420,aniso:2,corpo:2,lontane:0,raggioOmbra:200,ombraMonti:1,ombraNubi:0,nubi:1,rilievo:1024,rilievoLargo:1024,scartoMonti:.0016,suolo:128,finezza:0,trame:2,gamma:0,sfocato:0,grana:.6,vignetta:.55,natura:{alberiVicini:14,alberiMedi:27,alberiLontani:800,sottobosco:34,massi:200,affioramenti:450,massiVicini:42,contatti:1,vento:1,cascate:0,neveFine:0},paesaggio:{boscoLontano:1900,nervature:0,tramaRoccia:256,tramaBosco:256}},media:{mano:[1.75,1.9,1.8],punti:2.1,mostra:3.2,scala:1.4,ombra:2048,raggio:42,morbida:1.1,gente:.85,paese:15,sentieri:9,impianti:.9,neve:1,dettaglio:1,ao:0,contatto:0,rimbalzo:0,specchi:0,bagliore:0,raggi:0,particelle:.75,fiocchi:260,nevicata:6e3,tracce:800,aniso:4,corpo:1,lontane:1024,raggioOmbra:240,ombraMonti:1,ombraNubi:1,nubi:2,rilievo:2048,rilievoLargo:1024,scartoMonti:.0012,suolo:256,finezza:0,trame:2,gamma:0,sfocato:0,grana:.6,vignetta:.55,natura:{alberiVicini:17,alberiMedi:33,alberiLontani:1100,sottobosco:56,massi:280,affioramenti:600,massiVicini:58,contatti:1,vento:1,cascate:.7,neveFine:1},paesaggio:{boscoLontano:2900,nervature:1,tramaRoccia:512,tramaBosco:512}},alta:{mano:[1.9,2.1,2.4],punti:3.2,mostra:5,scala:1.6,ombra:2048,raggio:48,morbida:1.15,gente:1,paese:22,sentieri:13,impianti:1,neve:1,dettaglio:2,ao:1,contatto:6,rimbalzo:6,specchi:10,bagliore:.5,raggi:.8,particelle:1,fiocchi:420,nevicata:12e3,tracce:1100,aniso:8,corpo:0,lontane:1024,raggioOmbra:300,ombraMonti:1,ombraNubi:1,nubi:2,rilievo:2048,rilievoLargo:2048,scartoMonti:8e-4,suolo:256,finezza:1,trame:4,gamma:0,sfocato:0,grana:.6,vignetta:.55,natura:{alberiVicini:21,alberiMedi:42,alberiLontani:1400,sottobosco:70,massi:330,affioramenti:700,massiVicini:70,contatti:1,vento:1,cascate:1,neveFine:1},paesaggio:{boscoLontano:3800,nervature:1,tramaRoccia:512,tramaBosco:512}},ultra:{mano:[2.1,2.4,3],punti:5.6,mostra:8.3,scala:2,oltre:1.25,esatti:!0,ombra:4096,raggio:56,morbida:1.3,gente:1.3,paese:34,sentieri:20,impianti:1.4,neve:1.35,dettaglio:3,ao:2,contatto:12,rimbalzo:14,specchi:28,bagliore:.5,raggi:1,particelle:1.3,fiocchi:900,nevicata:24e3,tracce:1100,aniso:16,corpo:0,lontane:2048,raggioOmbra:420,ombraMonti:1,ombraNubi:1,nubi:2,rilievo:4096,rilievoLargo:4096,scartoMonti:4e-4,suolo:512,finezza:2,trame:8,gamma:1,sfocato:1,grana:.6,vignetta:.55,natura:{alberiVicini:34,alberiMedi:74,alberiLontani:2400,sottobosco:120,massi:480,affioramenti:1100,massiVicini:120,contatti:1,vento:1,cascate:1,neveFine:1},paesaggio:{boscoLontano:4800,nervature:1,tramaRoccia:512,tramaBosco:512}},estrema:{come:`ultra`,mano:[2.4,3,4],punti:8.3,mostra:12,scala:2,oltre:1.5,ombra:6144,raggio:72,morbida:1.5,gente:1.6,paese:34,sentieri:24,impianti:1.9,neve:1.7,dettaglio:3,ao:2,contatto:12,rimbalzo:14,specchi:36,bagliore:.5,raggi:1,particelle:1.6,fiocchi:1300,nevicata:24e3,tracce:1100,aniso:16,corpo:0,lontane:4096,raggioOmbra:620,ombraMonti:1,ombraNubi:1,nubi:2,rilievo:4096,rilievoLargo:4096,scartoMonti:3e-4,suolo:512,finezza:2,trame:16,gamma:1,sfocato:1,grana:.6,vignetta:.55,natura:{alberiVicini:50,alberiMedi:110,alberiLontani:3400,sottobosco:180,massi:700,massiVicini:180,contatti:1,vento:1,cascate:1,neveFine:1},paesaggio:{boscoLontano:6500,nervature:1,tramaRoccia:1024,tramaBosco:1024}}};Ed.flatMap((e,t)=>[.8,1].map(t=>({nome:e,k:t})));const tf=/* @__PURE__ */ new Set,nf={nome:`media`,livello:`media`,ferma:!0,ora:{...ef.media},suCambio(e){return tf.add(e),()=>tf.delete(e)},avvisi:()=>[...tf].map(e=>()=>e(nf.ora,nf.nome))};function rf(e,t,n=null){let r={};for(let n of Object.values(t))for(let t in n)r[t]=e[t];let i=(i,a)=>{Object.assign(e,r,t[a],t[nf.livello]),n?.(e)};return i(nf.ora,nf.nome),nf.suCambio(i)}const V=e=>{let t=Math.sin(e*91.7+13.1)*43758.5453;return t-Math.floor(t)},af={legno:0,scandole:1,pietra:2,intonaco:3,conci:4,tinta:5,metallo:6,neve:7,drappo:8,luce:9,trave:10,testa:11,sasso:12,tessuto:13,bevanda:14,schiuma:15},of=[`legno`,`scandole`,`pietra`,`intonaco`,`conci`,`trave`,`testa`,`sasso`],sf={legno:2.3,scandole:2,pietra:3,intonaco:3,conci:2.6,trave:2.3,testa:1,sasso:1.6,tinta:1,metallo:1,neve:1,drappo:1,luce:1,tessuto:1,bevanda:1,schiuma:1},cf=1024,lf={cuori:[0,0,256,256],barocco:[256,0,256,256],fessure:[512,0,256,256],rombi:[768,0,256,256],ramo:[0,256,256,256],ramo2:[256,256,256,256],cassetta:[512,256,512,256],corona:[0,512,256,256],pelle:[256,512,256,256],menu:[512,512,192,256],menu2:[704,512,192,256],zerbino:[896,512,128,80],carta:[896,592,128,176],festone:[0,768,512,128],ramaglia:[0,896,512,128],albero:[512,768,256,256],quadretti:[768,768,128,128],erba:[896,768,128,128],legnetti:[768,896,256,128]};function uf(e){let t=e.attributes.position,n=Array.from(t.array),r=Array.from(e.attributes.cappa.array),i=e.index.array,a=[],o=/* @__PURE__ */ new Map,s=.43,c=[],l=e=>r[e]>=s;function u(e,i){let a=l(e)?i:e,c=a===e?i:e,u=a*t.count+c,d=o.get(u);if(d===void 0){o.set(u,d=r.length);let e=ue.clamp((s-r[a])/(r[c]-r[a]),.29,.71),t=ue.smoothstep(r[c]-r[a],.05,.85),i=(e,i,o)=>{for(let r=0;r<3;r++){let o=n[3*a+r],s=n[3*c+r];n.push((o+(s-o)*e)*(1+i*t))}r.push(o)};i(e-.16,-.01,Math.max(r[a],.23)),i(e+.16,.046,Math.min(r[c],.68))}return a===e?[d,d+1]:[d+1,d]}for(let e=0;e<i.length;e+=3){let t=i[e],n=i[e+1],r=i[e+2];if(l(t)===l(n)&&l(n)===l(r)){a.push(t,n,r);continue}l(t)===l(n)?[t,n,r]=[r,t,n]:l(t)===l(r)&&([t,n,r]=[n,r,t]);let[o,s]=u(t,n),[d,f]=u(t,r);c.push([o,d],[s,f]),a.push(t,o,d,o,s,f,o,f,d,s,n,r,s,r,f)}let d=n.slice();for(let[e,t]of c)for(let r=0;r<3;r++){let i=(d[3*t+r]-d[3*e+r])*.09;n[3*e+r]+=i,n[3*t+r]-=i}e.setIndex(a),e.setAttribute(`position`,new z(n,3)),e.setAttribute(`cappa`,new z(r,1)),e.deleteAttribute(`normal`)}const df=nf.ora,ff=e=>nf.suCambio(t=>e(t,nf.ferma)),pf=/* @__PURE__ */ new Set;function mf(e){return e.anisotropy=df.trame,pf.add(e),e}let hf=null;function gf(t=512){if(hf)return hf;let n=eS(3,3,21),r=eS(4,13,22),o=eS(7,34,23),s=eS(4,5,24),l=eS(5,6,25),u=eS(6,6,26),d=eS(17,17,27),f=eS(52,52,28),p=eS(150,150,29),m=e=>{let t=1-Math.abs(e*2-1);return t*t},h=new Float32Array(t*t),g=new Float32Array(t*t),_=(e,t)=>{let i=.05*(l(e,t)-.5),a=n(e,t);return .62*m(r(e,t+i))*(.35+a)+.38*m(o(e,t+i))*a};for(let e=0;e<t;e++)for(let n=0;n<t;n++){let r=n/t,i=e/t,a=e*t+n,o=_(r,i);o=_(r-.035*o,i),o=_(r-.035*o,i);let c=Math.max(0,Math.min(1,(s(r,i)-.48)*5)),m=(r*62+3*l(r,i)+1.1*d(r,i))*Math.PI*2;h[a]=o*3.4+c*(.085*Math.sin(m)+.028*Math.sin(m*2+.9))*(1-.6*o)+.1*p(r,i),g[a]=2.6*u(r,i)+1.15*d(r,i)+.42*f(r,i)+.17*p(r,i)}let v=new Uint8Array(t*t*4),y=e=>Math.max(0,Math.min(255,Math.round(128+e*255)));for(let e=0;e<t;e++)for(let n=0;n<t;n++){let r=e*t+n,i=e*t+(n+1)%t,a=e*t+(n+t-1)%t,o=(e+1)%t*t+n,s=(e+t-1)%t*t+n;v[r*4]=y((h[i]-h[a])*1.25),v[r*4+1]=y((h[o]-h[s])*1.25),v[r*4+2]=y((g[i]-g[a])*1.6),v[r*4+3]=y((g[o]-g[s])*1.6)}let b=new _a(v,t,t,c);return b.wrapS=b.wrapT=e,b.magFilter=i,b.minFilter=a,b.generateMipmaps=!0,mf(b),b.needsUpdate=!0,hf=b}const _f=`
  uniform sampler2D uNeve; uniform float uNeveFine;
  // la lettura grezza e la pendenza che se ne ricava: chi usa due volte lo stesso punto legge una volta sola
  vec4 neveCruda(vec2 p, float metri){ return texture2D(uNeve,vec2(dot(p,vec2(.8,-.6)),dot(p,vec2(.6,.8)))/metri)-.50196; }
  vec2 neveDa(vec4 t, float soffice){ vec2 g=mix(t.rg,t.ba,soffice)*2.; return vec2(g.x*.8+g.y*.6,-g.x*.6+g.y*.8); }
  // i tonfi: dove la neve caduta dai rami ha bucato il manto. xy: pendenza, z: quanto è fondo. Una buca per casella, storta, con l'orlo spinto in fuori
  vec3 tonfi(vec2 p, float lato, float quanti){ vec2 q=p/lato, c=floor(q); vec4 h=fract(sin(vec4(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3)),dot(c,vec2(419.2,371.9)),dot(c,vec2(71.3,157.7))))*43758.5453); if(h.w>quanti) return vec3(0.);
    float R=.10+.13*h.z; vec2 d=q-c-.5-(h.xy-.5)*(1.-3.6*R); float g=atan(d.y,d.x), r=length(d)/(R*(1.+.16*sin(g*3.+h.x*6.)+.09*sin(g*7.+h.y*6.))), f=exp(-r*r*1.9), o=(r-1.28)/.30, b=exp(-o*o)*.34; return vec3(normalize(d+1e-5)*(3.8*r*f-2.*o/.30*b)*(.30+.25*h.w/quanti),f); }
  vec2 neveTrama(vec2 p, float metri, float soffice){
    vec4 t=texture2D(uNeve,vec2(dot(p,vec2(.8,-.6)),dot(p,vec2(.6,.8)))/metri)-.50196; vec2 g=mix(t.rg,t.ba,soffice)*2.;
    return vec2(g.x*.8+g.y*.6,-g.x*.6+g.y*.8); }`,vf={alberiVicini:22,alberiMedi:42,alberiLontani:1e3,sottobosco:70,massi:330,massiFacce:11,affioramenti:700,massiVicini:70,contatti:1,vento:1,cascate:1,neveFine:1},yf={value:1};function bf(t){let n=new xu().load(t);return n.flipY=!1,n.wrapS=e,n.magFilter=i,n.minFilter=a,n.anisotropy=8,n}function xf(e,t){let{giro:n,passi:r,lato:i,fuori:a,q:o}=e;return(e,s)=>{let c=Math.max(1,Math.hypot(e,s)),l=i*c/Math.max(Math.abs(e),Math.abs(s),1e-6),u=Math.min(r-1.001,Math.max(0,Math.log(c/l)/Math.log(a/l)*(r-1))),d=(Math.atan2(s,e)/(2*Math.PI)+1)%1*n,f=Math.floor(d),p=Math.floor(u),m=d-f,h=u-p,g=(e,t)=>o[(p+t)*n+(f+e)%n];return(g(0,0)*(1-m)+g(1,0)*m)*(1-h)+(g(0,1)*(1-m)+g(1,1)*m)*h-200-t}}function*Sf(e,t,n,r,i=16){let{giro:a,passi:o,lato:s,fuori:c,q:l,vede:u}=e,d=e=>u[e>>3]>>7-(e&7)&1,f=a/i;for(let e=0;e<i;e++){let i=[],u=[],p=[],m=/* @__PURE__ */ new Map,h=(e,r)=>{let d=(r+1)*(a+1)+e,f=m.get(d);if(f!==void 0)return f;let p=e/a*2*Math.PI,h=Math.cos(p),g=Math.sin(p),_=s/Math.max(Math.abs(h),Math.abs(g)),v=Math.max(0,r)/(o-1),y=r<0?_-90:_*(c/_)**v,b=e%a,x=l[Math.max(0,r)*a+b]-200-t;return r<7&&(x+=(n(_*h,_*g)-(l[b]-200-t))*(1-Math.max(0,r)/7)),r<0&&(x-=70),f=i.length/3,m.set(d,f),i.push(y*h,x,y*g),u.push(e/a,v),f};for(let t=-1;t<o-1;t++)for(let n=e*f;n<(e+1)*f;n++){let e=Math.max(0,t)*a,r=(n+1)%a;if(!(d(e+n)||d(e+r)||d((t+1)*a+n)||d((t+1)*a+r)))continue;let i=h(n,t),o=h(n+1,t),s=h(n,t+1),c=h(n+1,t+1);p.push(i,o,s,o,c,s)}if(!p.length)continue;let g=new ci;g.setAttribute(`position`,new z(i,3)),g.setAttribute(`aCarta`,new z(u,2)),g.setIndex(p),g.computeVertexNormals(),g.computeBoundingSphere();let _=new ma(g,r);_.matrixAutoUpdate=!1,yield _}}const Cf=[[-1220.9,-454.2,10.1,9.8,-1,2,`casa`,[[-1.5,0,7.1,9.8],[3.5,-1.2,3,6.4]]],[-1216.7,-435.8,6.9,9.9,3,2,`stalla`],[-1212.7,-422.3,6.6,9.7,22,2,`stalla`],[-1220.3,-419.3,6.5,6.8,23,1,`stalla`,[[0,-1.2,6.5,4.3]]],[-1224.6,-428.6,6,6.3,3,1,`stalla`],[-1224.3,-436.8,5.7,6.4,0,1,`stalla`],[1303.6,246.2,31.3,16.9,-30,2,`stallaRossa`,[[0,0,31.3,11],[9.2,-7,12.9,3],[9.2,7,12.9,3]]],[1340.1,272,12.5,10.2,-28,1,`stalla`],[473.9,564.2,13,21.4,-84,3,`casa`],[503.1,584.3,8.2,9.7,6,2,`chalet`],[21.9,1001.7,9.8,32.2,81,3,`maso`],[-612.7,758.3,22.8,11.1,31,2,`stalla`],[-590,735.1,8.5,9.1,-87,2,`stalla`],[-1465.9,1441.2,17.1,15.4,0,2,`solare`,[[2.5,0,12.1,15.4],[-6,-4.2,5,7]]],[-1460.6,1427.4,7.7,6.2,2,2,`solare`],[320.4,1934.1,11.6,16.4,1,3,`casa`],[-186.3,1540.3,6.7,8.3,26,1,`stalla`],[583.8,1625.6,7.3,10.1,61,2,`giallo`],[504.5,1862.2,39.6,13.3,-4,1,`stalla`,[[0,-2.2,39.6,8.9],[-7.3,4.4,10,4.4]]],[-466.5,1743.2,8.3,10.7,-60,2,`chalet`],[680,-1471.9,23,20.5,42,3,`maso`],[371.3,-1455.6,45.4,19.8,22,4,`albergo`],[861.7,-1548.3,41.1,19.5,-35,3,`albergo`,[[3.8,-.7,33.6,15],[-16.8,2.2,7.5,15],[-8.5,8.2,9,3]]],[755.6,-1504.3,12.1,12.8,16,2,`giallo`],[799.3,-1487.8,16.3,12.3,7,3,`rosa`],[469.9,-1415.6,23.3,21.1,65,3,`chalet`],[-140.7,-971.3,12.2,9,-25,2,`chalet`],[-560.6,-1496.8,10.4,9.8,-16,1,`stalla`],[813.6,-1517.4,13,13.5,14,3,`casa`],[494.8,-1440.3,44.6,15.1,16,4,`albergo`],[376.4,-1491.4,13.6,14.7,37,3,`giallo`],[393.9,-1509.8,18.2,18.8,54,3,`chalet`],[843.4,-1527.2,12.9,16.7,55,3,`giallo`],[-467.7,-1487.9,23.7,16.2,-13,3,`casa`],[1189.6,-1694.6,15.7,16.4,33,3,`giallo`],[164,-1589.4,18.7,19.6,15,3,`chalet`],[116.6,-1569.9,14.4,18.8,32,2,`maso`],[690.9,-1486.9,7.2,8.1,51,1,`stalla`],[586.5,-1083.7,6.9,8.3,-32,1,`stalla`],[431.4,-1398.7,11.1,9,28,2,`rosa`],[-152,-916.4,16,13.8,-21,2,`chalet`],[-467.6,-1453.9,16.7,15.8,-14,3,`chalet`],[-113.7,-586.6,10.3,13.7,-14,3,`chalet`],[806.5,-1447.1,18.4,17.9,3,3,`casa`,[[2.5,0,13.4,17.9],[-6.7,4,5,9.9]]],[-38.6,-1504.8,47.3,25.1,1,3,`maso`,[[0,-5,47.3,15.1],[-12.4,7.5,22.4,10]]],[-567.1,-1480.8,13,7.6,-29,1,`stalla`],[-164.4,-890.5,18.9,15.4,-23,3,`albergo`],[351.5,-1471.5,22.2,14.4,22,3,`casa`],[-141.1,-1458.2,15.7,10.7,14,3,`maso`],[-489.3,-1471.2,24.4,16.9,-21,3,`maso`,[[0,2.5,24.4,11.9],[-4.7,-5.9,14.9,5]]],[1169.2,-1673,8.9,16.7,-67,3,`garage`,[[-.7,.8,6.4,15.2]]],[827,-1542.5,14.5,12.7,55,3,`casa`],[138.7,-1595.1,17.5,20.5,12,3,`maso`,[[1.8,.5,14,19.5],[-7,-4.5,3.5,5.5]]],[-329.7,-1489.7,27.7,29.4,-24,3,`maso`,[[6,.2,15.6,28.9],[-7.8,-9.5,12.1,8.5]]],[341.4,-1498.7,18.9,16.8,42,3,`maso`],[-167.8,-1454.1,30.3,18.6,24,3,`chalet`,[[0,-.5,30.3,10.5],[-7.5,7,15.4,4.5],[8.5,-7.5,13.4,3.5]]],[155.8,-1214.4,22.9,14.8,8,2,`stalla`],[-133.5,-947.7,18.1,22.3,-24,2,`chalet`],[753.2,-1153.6,13.1,15.1,14,3,`giallo`],[-147,-1440.5,8.3,11.2,34,2,`stalla`],[505.4,-1472.3,14.8,21.7,1,3,`casa`],[725.6,-1428.9,23.9,18.1,0,2,`maso`,[[1.2,-2,21.4,14.1],[-10.7,5,2.5,8]]],[532.6,-1488.5,18.8,21.6,-23,3,`casa`],[120.4,-1403.7,10.7,14.5,11,3,`casa`],[818.5,-1476,13,16.8,6,3,`casa`,[[0,3.2,13,10.4],[3.3,-5.2,6.5,6.4]]],[757.9,1319.2,7.4,16.5,32,3,`chalet`],[-265.5,-936.9,7.8,19.1,-17,3,`maso`],[813.5,-1493.1,12.3,12.5,6,2,`casa`],[-581.3,-1498.2,18.4,21.7,-23,2,`maso`],[528.1,-1237.4,31.8,25.8,0,2,`stalla`],[-535.9,-1482.3,35.1,32.7,-23,3,`maso`,[[-4,0,18.1,32.7],[11.3,-10.8,12.5,11.1],[10.8,12.3,11.5,8],[-15.3,12.3,4.5,8]]],[164.5,399.4,17.3,39.8,32,4,`albergo`],[776.6,-1483.6,15.3,21.3,16,3,`casa`],[-126.6,505.5,17.3,33.9,-6,4,`albergo`],[6.3,512.4,35.7,50.2,84,2,`albergo`,[[1,-1.3,27.7,47.7],[16.3,-9,3,32.1],[-15.3,13.8,5,17.6],[5.5,23.8,18.6,2.5]]],[166.9,-1625.6,24.3,16.8,12,3,`maso`,[[.7,-.2,22.8,13.4]]],[787.3,-1460.8,27,23.8,11,3,`chalet`,[[-5.8,3.7,15.5,16.4],[7.8,-4,11.5,15.9],[.5,-8.2,3,7.4]]],[-128.8,-1443,18.5,15.9,11,2,`stalla`],[-275.8,-1481.9,41.8,26.3,-2,4,`albergo`,[[3.2,1.2,27.4,23.8],[-15.7,-4,10.5,13.4],[18.9,-7.7,4,10.9],[11.4,-11.9,10.9,2.5]]],[298.8,-1434.3,54.8,28.1,22,4,`albergo`,[[0,-3.8,54.8,12.6],[4.7,6,32.4,7],[3.5,-12.1,25.9,4],[-9,11.3,6,3.5]]],[796.4,-1534.8,24.1,21.2,22,3,`albergo`,[[0,-.3,24.1,11.6],[4.5,8.1,15,5.1],[-4.3,-8.3,15.6,4.6]]],[786.2,-1507.8,24,14.8,16,3,`albergo`],[570.5,-1263.8,21.2,20.3,-12,3,`chalet`],[-595.1,-1540.2,25.1,17.7,-25,3,`albergo`],[415.8,-1436.9,52.4,28,29,2,`negozio`,[[-2.5,5,33.4,18],[12.5,-9,27.4,10],[20.2,-1.5,12,5],[-22.7,-.7,7,6.5]]],[377.2,-1367.1,52.7,71.1,-71,4,`wsh`,[[-15.1,10,20.6,49],[7.8,-18,25.1,17],[-.3,26,9,17],[-10.5,-17.3,11.6,5.5]]],[772.9,-1528.7,14.3,16.6,28,3,`chalet`],[842.2,-1461.2,12.1,10.6,13,2,`casa`],[848.7,-1485.7,22.3,17.2,16,4,`albergo`],[1006.2,-1286,17,16.4,3,3,`maso`],[1064,-1289.4,27.1,23.2,11,3,`chalet`,[[4.8,0,16.5,23.2],[-8.5,4.8,10,13.6]]],[-104.9,-1454.9,14.1,14.3,25,3,`casa`],[-502.3,-1454.6,11.3,10.6,-20,2,`stalla`],[-219.8,-1464.3,48.4,12.8,18,3,`rosa`],[-197.3,-1497.4,20,13.1,15,3,`giallo`],[-520.3,-1505.9,15.2,7.1,-10,1,`stalla`],[-185.8,-1460.7,7.8,8.9,35,3,`chalet`],[-124.8,-1466.3,7.1,13.7,-60,2,`stalla`,[[1.3,0,4.5,13.7],[-2.3,-3,2.5,7.6]]],[-170.7,-1508.9,26.4,16.4,18,3,`casa`,[[-1.2,.2,22.9,8.9],[7.7,-6.2,10,4],[-8.5,6.5,9.5,3.5]]],[378.2,-1542,28.2,23.5,11,2,`casa`],[256.5,-1315.2,32.5,108.2,77,3,`albergo`,[[-4.5,-24,14.5,55.1],[-.5,32.8,23.5,23.5],[9.5,5,10.5,32.1],[-13.3,-15,3,39.1]]],[7,-1263,22.4,17.7,28,3,`albergo`],[186.1,310.3,13.6,18.3,80,3,`casa`],[27.8,-1269.6,8,8.3,-21,2,`stalla`,[[0,-.2,6,5.9]]],[345.8,-1295.8,23.6,93.8,79,4,`albergo`,[[.5,1.5,14.6,85.8],[-8.3,-10.2,3,56.4],[4,-43.2,14.6,3.5],[9.1,38.9,2.5,10]]],[-76.4,-1243.1,14.2,12,5,1,`stalla`],[141.7,-1247.8,15.3,14.3,-8,3,`maso`],[149.5,-1233.9,6.3,5.9,-16,1,`stalla`],[421.9,-1520.7,20.3,11.6,28,2,`stalla`],[269.2,-1301.4,7.2,21.3,-7,3,`maso`],[-54.3,-1248.5,12.1,13.2,7,2,`maso`],[50.7,429.8,6.3,6.3,23,1,`stalla`,[[0,0,5.4,4.4]]],[755.6,-1424.2,28.4,11.4,5,2,`maso`],[53.1,438.3,9.3,9.3,9,2,`maso`,[[0,0,7.4,6.4]]],[-691.2,748.3,21.3,28.2,76,4,`albergo`,[[.7,-4.3,19.8,8.6],[-7.2,7,5.9,14.1],[-6.9,-11.3,7.4,5.5]]],[-1528.6,1248.9,8.9,19.9,-40,3,`casa`],[918.4,-1510.2,15.5,16.3,37,2,`casa`],[1263.1,162.2,12.8,21.3,6,3,`casa`],[-191.4,-1301.4,10.9,6,-27,1,`stalla`],[-111.8,507.2,8.3,14.9,-8,3,`maso`],[173.3,386.8,7.7,15,31,2,`casa`],[816.8,-1508.7,9.5,5.1,15,1,`casa`],[356.1,-1515.7,8.6,5.5,42,1,`stalla`],[-1527.4,1260.5,4.9,7,-41,1,`stalla`],[399.8,-1460.5,6.4,5.5,65,1,`casa`],[-758.1,299.5,5.3,14.6,-40,2,`maso`],[953.3,-1518.5,7.4,7.6,28,1,`stalla`],[591.8,-1270.7,9.7,8.9,-11,1,`stalla`],[362.5,485.6,6.9,9.2,18,2,`stalla`],[125.5,-1615.1,19.2,13.8,14,2,`maso`],[-195.8,1296.5,7.4,16.4,-6,3,`casa`],[-627.6,781.2,11,11,-7,3,`giallo`,[[0,0,8,8]]],[139,-1576.1,6.7,10.9,-84,2,`casa`,[[-.3,0,3.1,10.9]]],[-326.4,-1515.9,34.3,9.6,-23,1,`stalla`,[[4.2,-1,25.9,7.6],[-12.9,1.5,8.5,6.6]]],[1326.2,1062.2,12.5,25.5,-87,3,`maso`,[[-1.2,0,10,25.5],[5,-1,2.5,8.5]]],[-756.8,315.3,13,48,-48,4,`albergo`,[[2.5,-7,8,32],[4.7,16.3,3.5,14.5],[-3.7,-13.3,4.5,5.5]]],[-886.5,1451.9,5.1,6.2,-63,1,`stalla`],[-1541.1,1369.7,7.9,9.3,11,2,`giallo`],[659,1808.6,11.1,5.7,24,2,`stallaRossa`],[-1363.8,1891.6,6.7,7.4,17,1,`stalla`],[-1224.6,1827.3,6.7,8.1,-16,1,`stalla`],[-1008.1,1749.7,5.6,7.8,5,1,`stalla`],[-1016.2,1754.8,8.9,8.5,-19,2,`giallo`],[465.3,-1470.6,15.2,13.6,30,3,`casa`],[-1284.7,-1803.6,10.5,11.9,-30,3,`giallo`],[-959.9,-1542.3,22.2,22.7,-1,4,`albergo`],[-1264,-1738,12.7,15.2,87,2,`casa`],[-1177.8,-1628.5,6.1,11.7,-16,2,`casa`],[-963.9,-1584.3,19.4,26.5,66,4,`albergo`,[[2,-4.2,11.4,18],[-1,7,8.5,4.5],[-5.7,3,4,3.5]]],[-932.5,-1537.4,14.2,20.2,87,3,`chalet`],[-1285.2,-1781.2,21.5,26.9,-8,2,`albergo`],[-1324,-1797.8,16.6,30.9,-8,4,`stalla`],[-1304.3,-1811.2,22.7,24.4,80,4,`albergo`,[[0,0,22.7,17.5],[4.8,10.5,13.1,3.5],[5.3,-10.5,12.1,3.5]]],[-1413.1,1735.7,6,6.7,-85,1,`stalla`],[-1476.6,1648.2,6.1,11.9,-89,2,`casa`],[-61.2,-1232,8.7,5,-2,1,`stalla`],[-490,-1451.9,7.6,5.9,-13,1,`stalla`],[-810.7,-1615.5,8.1,12.8,-19,2,`stalla`],[-1350.8,-1810.4,18,26.8,-10,4,`stalla`,[[0,0,9,26.8],[-6.8,-6.7,4.5,13.4],[6.8,-7,4.5,12.9]]],[-237.6,-1430.4,6.4,5.6,10,1,`stalla`],[-995.5,-1541.9,5.8,7,-88,1,`stalla`],[-615.1,-1365.3,6.7,5.9,8,1,`stalla`],[-610.2,-1352.7,15.9,13.7,18,1,`stalla`,[[-1.5,0,12.9,13.7]]],[445.4,-1460.9,20.6,22.8,-60,4,`albergo`,[[-.3,0,15.1,22.8],[8.8,-5.7,3,11.4],[-9,-6.4,2.5,9.9]]],[-225.3,-1492.1,37.1,13.3,17,3,`casa`],[186.3,-1606.4,14.9,16.3,39,3,`casa`],[893.6,-1355.2,31.5,17.8,11,2,`pompieri`],[1042,-1285,17.9,23,11,3,`maso`],[896.8,-1343.4,12.8,6.6,9,1,`garage`],[-102.8,-915.1,5.4,7.8,53,1,`stalla`],[752,154.8,8.4,8.7,14,2,`giallo`],[664.5,244.1,10.3,10.8,66,2,`casa`],[615.2,321.5,6.6,7,5,1,`stalla`],[630.7,366,5.9,5.5,-24,1,`stalla`],[-1142,-1035.1,9.6,17.4,69,3,`chalet`],[-110.4,-1688.5,9.6,9.5,36,2,`stalla`],[-272.3,-1436,18.4,12.7,-11,3,`casa`],[-300,-1442.7,17.9,13.2,-17,3,`giallo`],[-350,-1500.9,18.4,23.2,-24,2,`stalla`],[328,-1382.2,28.1,11.7,11,3,`wsh`],[312.1,-1460,12.4,6.7,22,3,`albergo`],[126.6,-1583.9,14.9,18,20,3,`casa`],[104.6,-1564.5,5.3,6.4,28,1,`stalla`],[851.9,-1462.2,7.3,7.7,14,2,`casa`],[862,-1468.8,7.5,7.8,13,1,`casa`],[790.3,-1480.5,6,6.1,8,3,`casa`],[34.2,-1385,23,17,12,3,`lodge`],[89,-1397,23,17,12,3,`lodge`],[59.3,-1402,32,13,12,3,`lodge`],[792.4,-1436,22,9,10,3,`sepp`],[-90,-1170,20,13,0,2,`chalet`],[-127,-1158,14,10,0,1,`stalla`],[-1434,1434,12,8,3,1,`stalla`]],wf=e=>{e.uniforms.uNeveSopra={value:gf()}},Tf=`
  uniform sampler2D uNeveSopra;
  vec4 nevS(vec2 p, float m){ return texture2D(uNeveSopra,vec2(dot(p,vec2(.8,-.6)),dot(p,vec2(.6,.8)))/m)-.50196; }
  vec2 nevG(vec4 t, float s){ vec2 g=mix(t.rg,t.ba,s)*2.; return vec2(g.x*.8+g.y*.6,-g.x*.6+g.y*.8); }
  vec3 neveSopra(vec3 p, vec3 n, float dst, out vec3 tinta){
    vec3 an=abs(n)*vec3(1.,.85,1.); vec2 q=an.y>max(an.x,an.z)?p.xz+p.y*vec2(.41,-.29):an.x>an.z?p.zy*vec2(1.,1.15):p.xy*vec2(1.,1.15); float v2=1.-smoothstep(18.,46.,dst), v3=1.-smoothstep(3.5,11.,dst), piano=smoothstep(.1,.8,n.y);
    vec4 a=nevS(q,5.3), b=nevS(q.yx*vec2(1.,-1.)+1.7,1.45); vec2 g=nevG(a,.40)*(1.-.6*smoothstep(50.,160.,dst))+nevG(b,.70)*.62*v2;
    if(v3>.01) g+=nevG(nevS(q+.7,.27),.95)*.55*v3;
    float onda=clamp(.60+(a.r+a.a)*.55+(b.b-b.r)*.75*v2,0.,1.);
    tinta=mix(vec3(.775,.812,.868),vec3(.905,.913,.926),onda);               // nei solchi piu' vecchia e azzurrina, sulle creste fresca
    vec3 gg=an.y>max(an.x,an.z)?vec3(g.x,0.,g.y):an.x>an.z?vec3(0.,g.y,g.x):vec3(g.x,g.y,0.);
    return normalize(n-gg*mix(.32,.40,piano)); }
  float neveCristalli(vec3 p, vec3 versoL, vec3 versoV, float dst){          // versi nel mondo
    float presso=1.-smoothstep(6.,22.,dst); if(presso<.01) return 0.; float l=floor(log2(max(1.,dst*.45))); vec3 c=floor(p*170./exp2(l));
    vec3 h=fract(sin(vec3(dot(c,vec3(127.1,311.7,74.7)),dot(c,vec3(269.5,183.3,246.1)),dot(c,vec3(113.5,271.9,124.6))))*43758.5453);
    return pow(max(dot(normalize(vec3(h.x-.5,.55,h.y-.5)),normalize(versoL+versoV)),0.),190.)*step(.72,h.z)*presso; }`,Ef=(e,t,n)=>`
  #if NUM_DIR_LIGHTS > 0
    if(${e}>.3){ float br_=neveCristalli(${t},inverseTransformDirection(directionalLights[0].direction,viewMatrix),normalize(cameraPosition-${t}),${n}); outgoingLight+=br_*2.4*${e}*smoothstep(.1,.5,dot(reflectedLight.directDiffuse,vec3(.33))); }
  #endif
`,ep={naso:0,orecchioS:7,orecchioD:8,spallaS:11,spallaD:12,gomitoS:13,gomitoD:14,polsoS:15,polsoD:16,ancaS:23,ancaD:24,ginocchioS:25,ginocchioD:26,cavigliaS:27,cavigliaD:28,talloneS:29,talloneD:30,puntaS:31,puntaD:32};ep.spallaS,ep.spallaD,ep.ancaS,ep.ancaD,ep.ginocchioS,ep.ginocchioD,ep.cavigliaS,ep.cavigliaD;const tp=(e=0,t=0,n=0)=>new F(e,t,n),np=(e=0,t=0,n=0,r=0)=>new et(e,t,n,r),rp=(()=>{let e=new _a(new Uint8Array([128,128,128,255]),1,1);return e.needsUpdate=!0,e})(),ip={uInsieme:{value:0},uSoleV:{value:tp(-.56,.47,.68).normalize()},uSoleA:{value:new N(-.636,.772)},uCubo:{value:Array.from({length:6},()=>tp())},uRimbalzo:{value:tp()},uCieloT:{value:rp},uRay:{value:tp()},uAria:{value:np(0,0,200,0)},uPiani:{value:np(0,11,.032,.6)},uMonti:{value:rp},uMontiDove:{value:np(0,1,0,1)},uNubi:{value:rp},uNubiDove:{value:np(0,0,2600,0)},uNubiQ:{value:np(.6,.8,0,0)},uSuolo:{value:rp},uSuoloDove:{value:np(0,0,0,0)},uPolvere:{value:rp},uPixel:{value:1},uFine:{value:1},uGiorno:{value:np(1,1,1,0)},uEspo:{value:1},uNeveLuce:{value:tp(1,1,1)},uCase:{value:Array.from({length:4},()=>np(0,0,0,0))},uLumi:{value:Array.from({length:8},()=>np(0,0,0,0))},uLumiC:{value:Array.from({length:8},()=>np(0,0,0,0))},uPresa:{value:np(0,0,0,0)},uSchermo:{value:new N(1,1)},uPassoStampa:{value:0},uScarto:{value:0},uFresca:{value:np(0,0,0,0)},uGrigio:{value:0},uSpoglie:{value:Array.from({length:6},()=>np(0,0,0,0))},uOrme:{value:rp},uOrmeDove:{value:np(0,0,1,0)},uAddosso:{value:0},uSpecchia:{value:0},uLineare:{value:0}};ff(()=>{ip.uFine.value=df.finezza});const ap=od,op=e=>e.replace(/^\s*\n/gm,``);for(let e of[`lights_fragment_begin`,`shadowmap_pars_fragment`,`lights_fragment_maps`])ap[e]=op(ap[e]);const sp=(e,t,n)=>{t=op(t),ap[e].includes(t)||console.warn(`luce: manca un pezzo in`,e,t.slice(0,60)),ap[e]=ap[e].replace(t,n)};sp(`fog_pars_vertex`,`varying float vFogDepth;`,`varying float vFogDepth; varying vec3 vFoschiaDir;
#ifdef MOSSO
	varying vec3 vPosa;
#endif`),sp(`fog_vertex`,`vFogDepth = - mvPosition.z;`,`vFogDepth = - mvPosition.z; vFoschiaDir = mvPosition.xyz * mat3( viewMatrix );
#ifdef MOSSO
	vPosa = position * length( modelMatrix[ 0 ].xyz );
#endif`),sp(`fog_pars_fragment`,`varying float vFogDepth;`,`varying float vFogDepth; varying vec3 vFoschiaDir;
	uniform float uInsieme; uniform vec3 uRay, uRimbalzo, uCubo[ 6 ]; uniform vec4 uAria, uPiani, uMontiDove, uSuoloDove, uGiorno, uCase[ 4 ], uLumi[ 8 ], uLumiC[ 8 ]; uniform sampler2D uMonti, uSuolo, uPolvere; uniform vec3 uMateria; uniform float uSpecchia; uniform vec4 uFresca, uSpoglie[ 6 ], uOrmeDove; uniform sampler2D uOrme; uniform float uAddosso;
#ifdef MOSSO
	varying vec3 vPosa;
#endif
	float insAO = 1.0, insGrande = 1.0; vec3 insBase = vec3( 0.0 );
	
	uniform sampler2D uCieloT; uniform vec3 uSoleV; uniform vec2 uSoleA;
	// il cielo senza nuvole nel verso r: una carta piccola, calcolata da src/aria.js (di qua quanto si è lontani dal sole, di là quanto si è alti)
	vec3 cieloVerso( vec3 r ) {
		float c = dot( r.xz, uSoleA ) / max( length( r.xz ), 1e-4 );
		vec3 t = textureLod( uCieloT, vec2( sqrt( max( 0.0, .5 - .5 * c ) ) * .96875 + .015625, sqrt( max( r.y, 0.0 ) ) * .96875 + .015625 ), 0.0 ).rgb;
		float su = smoothstep( .04, .55, r.y ); return max( vec3( 0.0 ), mix( vec3( dot( t, vec3( .2126, .7152, .0722 ) ) ), t, 1.0 + .62 * su ) ) * ( 1.0 + .24 * su ); // il blu fondo di duemila metri, che il passaggio allo schermo spegnerebbe
	}
	
	
#ifndef FINE_DETTA
#define FINE_DETTA
uniform float uFine, uPixel;
#endif

	uniform sampler2D uNubi; uniform vec4 uNubiDove, uNubiQ;
	// quanta nuvola c'è sopra il punto q (metri): due disegni che scorrono uno sull'altro, così non si ripete mai uguale
	float nubeSopra( vec2 q ) {
		vec2 u = ( q + uNubiDove.xy ) * uNubiDove.w;
		float a = textureLod( uNubi, u, 1.5 ).r; return a * .68 + ( uFine > 1.5 ? textureLod( uNubi, mat2( .37, .93, -.93, .37 ) * u * .43 + .37, 1. ).g : a ) * .32; // un'ombra è morbida: niente filtro fine
	}
	/** L'aria in mezzo: quella pulita di montagna (azzurra solo su molti chilometri) e il velo del fondovalle, più denso in basso. */
	vec3 aria_( vec3 c ) {
		float d = length( vFoschiaDir );
		if ( uPiani.x > .01 && d > uPiani.y && d < 240.0 ) c = mix( c, ( uCubo[ 2 ] * .62 + uRimbalzo * .38 ) * .3183, uPiani.x * uPiani.w * ( 1.0 - exp( ( uPiani.y - d ) * uPiani.z ) ) * ( 1.0 - smoothstep( 90.0, 240.0, d ) ) ); // sotto le chiome i tronchi vicini restano scuri e quelli dietro schiariscono, un piano dopo l'altro
		if ( d * ( uRay.b + uAria.x + uAria.y * 3.0 ) < .004 ) return c; // così vicino l'aria non si vede: meno di mezzo tono
		vec3 r = vFoschiaDir / max( d, 1e-3 );
		float dy = vFoschiaDir.y / uAria.z, e0 = exp( - max( cameraPosition.y - uAria.w, - uAria.z ) / uAria.z ), k = abs( dy ) < 1e-3 ? e0 : e0 * ( 1.0 - exp( - clamp( dy, -30.0, 30.0 ) ) ) / dy;
		float goccia = uAria.x + uAria.y * min( k, 3.0 );
		vec3 T = exp( - d * ( uRay + goccia ) ), f = cieloVerso( vec3( r.x, max( r.y, .035 ), r.z ) );
		f = mix( f, dot( f, vec3( .2126, .7152, .0722 ) ) * vec3( .985, 1.0, 1.025 ), min( .85, goccia * 700.0 ) ); // le gocce della nebbia sono bianche: solo l'aria pulita è azzurra. Col sereno non cambia niente
		return c * T + f * ( 1.0 - T );
	}
	/** Ombre grandi: le montagne (la carta dice fin dove arriva l'ombra in altezza) e le nuvole. 1 = sole pieno. */
	float ombraGrande( vec3 P ) {
		float s = 1.0;
		vec2 m = ( P.xz - uMontiDove.x ) / uMontiDove.y;
		if ( uMontiDove.z > 0.0 && max( abs( m.x - .5 ), abs( m.y - .5 ) ) < .498 ) { float t = textureLod( uMonti, m, 0.0 ).r - P.y; s -= uMontiDove.z * smoothstep( uMontiDove.w, uMontiDove.w * 4.2, t ); }
		if ( uNubiQ.z > 0.0 ) { vec2 q = P.xz + uSoleV.xz / max( uSoleV.y, .12 ) * ( uNubiDove.z - P.y ); s *= 1.0 - uNubiQ.z * smoothstep( uNubiQ.x, uNubiQ.y, nubeSopra( q ) ); }
		return s;
	}
	/** La luce del cielo su una faccia girata verso n, più quella che la neve al sole manda in su. */
	vec3 luceCielo( vec3 n, float aperta ) {
		vec3 q = n * n;
		vec3 s = q.x * ( n.x > 0.0 ? uCubo[ 0 ] : uCubo[ 1 ] ) + q.y * ( n.y > 0.0 ? uCubo[ 2 ] : uCubo[ 3 ] ) + q.z * ( n.z > 0.0 ? uCubo[ 4 ] : uCubo[ 5 ] );
		return s + uRimbalzo * ( .5 - .5 * n.y ) * ( .3 + .7 * aperta );
	}
	vec3 luceCase( vec3 P, vec3 n ) { vec3 t = vec3( 0.0 ); for ( int i = 0; i < 4; i ++ ) { vec3 v = uCase[ i ].xyz - P; float d2 = dot( v, v ), r = max( uCase[ i ].w, .01 ), q = d2 / ( r * r ); t += vec3( 1.0, .60, .26 ) * ( .35 + .65 * max( 0.0, dot( n, v ) / sqrt( d2 + 1.0 ) ) ) * step( .02, uCase[ i ].w ) / ( 1.0 + q * ( 1.0 + q * ( .4 + q ) ) ); } return t; }
	vec3 luceLumi( vec3 P, vec3 n ) {
		vec3 t = vec3( 0.0 );
		for ( int i = 0; i < 8; i ++ ) {
			vec4 l = uLumi[ i ]; if ( l.w <= 0.0 ) break;
			vec3 v = l.xyz - P; float d2 = dot( v, v ), q = d2 / ( l.w * l.w ); if ( q > 30.0 ) continue;
			vec4 c = uLumiC[ i ]; v /= sqrt( d2 + .004 ); float fin = 1.0 - q / 30.0;
			t += c.rgb * ( ( .10 + .90 * max( 0.0, dot( n, v ) ) ) * mix( 1.0, smoothstep( -.05, .45, v.y ), c.w ) * fin * fin / ( 1.0 + q * ( 1.0 + q * .35 ) ) );
		}
		return t;
	}
	/** Colori da cose vere e piede nella neve. c: colore, ru: ruvidezza, me: metallo, n: faccia (nello spazio della camera). */
	float insCoperto = 0.0; // quanto la neve nasconde una scritta o un adesivo
	void insieme_( inout vec3 c, inout float ru, inout float me, inout vec3 n ) {
		vec3 P = cameraPosition + vFoschiaDir; insGrande = ombraGrande( P );
		#ifndef MANTO // alberi, manto e monti hanno già i colori giusti: niente conti e due trame in meno (il tetto è sedici)
		if ( uMateria.x + uMateria.y <= 0.0 ) return;
		vec3 N = normalize( n * mat3( viewMatrix ) );
		float vicino = 1.0 - smoothstep( 60.0, 140.0, vFogDepth );
		if ( uMateria.x > 0.0 ) { // niente tinte pure, niente nero assoluto, niente bianco più bianco della neve
			float k = uMateria.x, mx = max( c.r, max( c.g, c.b ) ), mn = min( c.r, min( c.g, c.b ) ), sa = ( mx - mn ) / max( mx, 1e-3 ), l = dot( c, vec3( .2126, .7152, .0722 ) );
			vec3 v = mix( c, vec3( l ), .03 + .11 * smoothstep( .62, 1.0, sa ) * smoothstep( .05, .4, mx ) ); v = min( v, vec3( 1.0 ) ) * .86 + .014;
			#ifndef CHIOMA
			if ( vicino > 0.0 && uFine > .5 ) { // la polvere, le colature e il sole di anni: niente superfici uguali da un capo all'altro
				#ifdef MOSSO
					// La patina si muove col pezzo. Proiezione obliqua della posa di riposo:
					// un metro lungo ciascuno dei tre assi resta un metro sulla trama.
					vec2 q = vPosa.xy + vPosa.z * vec2( .70710678, -.70710678 );
				#else
					vec2 q = abs( N.y ) > .7 ? P.xz : vec2( abs( N.x ) > abs( N.z ) ? P.z : P.x, P.y );
				#endif
				vec4 g = texture2D( uPolvere, q * .37 ), h = texture2D( uPolvere, q * vec2( 1.9, .16 ) + .31 );
				float verticale = 1.0 - smoothstep( .3, .6, abs( N.y ) );
				v *= 1.0 + vicino * ( ( g.r - .5 ) * .10 + ( g.b - .5 ) * .07 - verticale * smoothstep( .56, .80, h.g ) * .02 );
				ru = clamp( ru + vicino * ( g.a - .5 ) * .16 * step( .12, ru ), .04, 1.0 );
			}
			#endif
			c = mix( c, v, k ); if ( me < .5 && ru > .12 ) ru = mix( ru, max( ru, .34 ), k );
		}
		float nv_ = 0.0, preme_ = 0.0, porta_ = 0.0; vec2 orlo_ = vec2( 0.0 );
		#ifndef MOSSO
		if ( uOrmeDove.w > 0.0 && N.y > .6 && max( abs( P.x - uOrmeDove.x ), abs( P.z - uOrmeDove.y ) ) < uOrmeDove.z * .5 - .5 ) { // chi è passato sul legno: neve pestata, e quella lasciata dalle suole
			vec2 u = P.xz / uOrmeDove.z; vec4 o = textureLod( uOrme, u, 0.0 );
			if ( o.r + o.b > .01 && abs( fract( o.g - P.y / 16.0 + .5 ) - .5 ) < .009 ) { float e = .018 / uOrmeDove.z; preme_ = o.r; porta_ = o.b; orlo_ = vec2( textureLod( uOrme, u + vec2( e, 0.0 ), 0.0 ).r, textureLod( uOrme, u + vec2( 0.0, e ), 0.0 ).r ) - o.r; }
		}
		#endif
		if ( preme_ > 0.0 ) { c *= 1.0 - .24 * preme_; ru *= 1.0 - .3 * preme_; n = normalize( mix( n, ( viewMatrix * vec4( normalize( N + vec3( orlo_.x, 0.0, orlo_.y ) * 1.6 ), 0.0 ) ).xyz, .8 ) ); }   // il legno bagnato, o la conca nella neve già pestata
		// la neve appena caduta: prima qualche fiocco sulle facce in su, poi una coperta che si sfrangia ai bordi; sul lato del vento si attacca anche ai muri
		#ifdef MOSSO
			float nevica_ = uAddosso * abs( uMateria.z ); vec3 Q = vPosa;
		#else
			float nevica_ = uFresca.x * abs( uMateria.z ); vec3 Q = P;
		#endif
		if ( nevica_ > .004 && N.y > - .35 ) {
			vec4 g = texture2D( uPolvere, Q.xz * .83 + Q.y * vec2( .64, -.61 ) ), f = texture2D( uPolvere, Q.xz * 4.7 + Q.y * vec2( 3.7, -3.5 ) );
			float su = N.y + .30 * max( 0.0, dot( N.xz, vec2( - .8, .6 ) ) ) * ( 1.0 - max( 0.0, N.y ) ) + ( g.g - .5 ) * .34 + ( f.r - .5 ) * .30 + ( f.b - .5 ) * .16, soglia = mix( 1.24, .44, sqrt( nevica_ ) ), orlo = .07;
			#ifndef MOSSO
				if ( uSpoglie[ 0 ].w > 0.0 ) { float via_ = 0.0; for ( int i = 0; i < 6; i ++ ) if ( uSpoglie[ i ].w > 0.0 ) via_ = max( via_, ( 1.0 - smoothstep( .60, 1.0, length( P.xz - uSpoglie[ i ].xz ) / uSpoglie[ i ].w + ( g.b - .5 ) * .5 + ( f.g - .5 ) * .25 ) ) * smoothstep( .10, .22, P.y - uSpoglie[ i ].y ) * ( 1.0 - smoothstep( 2.0, 2.8, ( P.y - uSpoglie[ i ].y ) / uSpoglie[ i ].w ) ) ); soglia += via_ * .85; }   // un colpo l'ha fatta cadere: ne resta solo negli angoli
			#endif
			#ifdef MOSSO
				soglia = mix( 1.24, .66, sqrt( nevica_ ) ); orlo = .15;   // sulla stoffa tiene meno, e ai bordi è una spolverata
			#endif
			float nv = smoothstep( soglia - orlo, soglia + orlo, su );
			if ( nv > 0.0 && uSuoloDove.w != 0.0 ) { vec2 u = ( P.xz - uSuoloDove.xy ) / abs( uSuoloDove.w ); if ( max( abs( u.x ), abs( u.y ) ) < .49 ) { vec4 t = textureLod( uSuolo, vec2( u.x * .5 + .75, u.y + .5 ), 0.0 ); nv *= 1.0 - t.a * smoothstep( .35, .9, t.r + uSuoloDove.z - P.y ); } }   // al coperto non nevica
			#ifndef MOSSO
				if ( preme_ > 0.0 ) nv *= 1.0 - smoothstep( .18, .62, preme_ + ( f.g - .5 ) * .35 ) * ( .98 - .16 * nevica_ * f.a );   // sotto il piede torna il legno, bagnato, con qualche briciola
			#endif
			if ( uMateria.z < 0.0 ) { insCoperto = nv; return; }   // scritte, adesivi, macchie: la neve ci va sopra, e si vede quella della cosa che sta dietro
			c = mix( c, vec3( .80, .83, .88 ) * ( .93 + .14 * f.g ), nv * .97 ); insCoperto = - nv; nv_ = nv; ru = mix( ru, .93, nv ); me *= 1.0 - nv;
			n = normalize( mix( n, ( viewMatrix * vec4( normalize( N + vec3( f.r - .5 + orlo_.x * 2.2, .9, f.b - .5 + orlo_.y * 2.2 ) ), 0.0 ) ).xyz, nv * .55 ) );
		}
		if ( porta_ > .01 && uMateria.z >= 0.0 ) { vec4 f = texture2D( uPolvere, P.xz * 5.3 ); float l = smoothstep( .30, .60, porta_ + ( f.g - .5 ) * .7 ) * .9; c = mix( c * ( 1.0 - .2 * porta_ ), vec3( .78, .81, .86 ), l ); ru = mix( ru, .9, l ); }
		if ( uMateria.y > 0.0 && uSuoloDove.w > 0.0 ) {
			vec2 u = ( P.xz - uSuoloDove.xy ) / uSuoloDove.w; float b = 1.0 - smoothstep( .42, .49, max( abs( u.x ), abs( u.y ) ) );
			if ( b > 0.0 ) {
				vec4 t = textureLod( uSuolo, vec2( u.x * .5 + .25, u.y + .5 ), 0.0 ); float h = P.y - uSuoloDove.z - t.r;
				if ( h < 2.2 && h > - 3.0 ) {
					vec3 S = normalize( vec3( t.g, 1.0, t.b ) ); float steso = smoothstep( .70, .90, abs( N.y ) ); vec2 q = steso > .5 ? P.xz * .6 : vec2( P.x + P.z, P.y * 1.7 + P.x * .4 ); vec4 g = texture2D( uPolvere, q * .43 ), f = texture2D( uPolvere, q * 2.7 );
					float contro = max( 0.0, dot( N.xz, vec2( - .8, .6 ) ) );                                    // la faccia che prende il vento ne tiene di più
					float su = ( .035 + .15 * g.r * g.r + .20 * contro * g.b ) * ( 1.0 + .6 * ( f.g - .5 ) ) * ( 1.0 - .72 * steso );      // su un piano la neve arriva appena, a velo
					float neve = ( 1.0 - preme_ ) * b * uMateria.y * ( 1.0 - smoothstep( su * mix( .30, .72, steso ), su * mix( 1.25, 1.12, steso ), h + ( f.r - .5 ) * mix( .10, .06, steso ) ) );   // sul muro è brina che si dirada, non una fascia
					float schizzi = b * uMateria.y * ( 1.0 - steso ) * smoothstep( .66, .80, f.b + .12 * contro ) * ( 1.0 - smoothstep( su, su + .20, h ) ) * .6;
					float bagnato = b * uMateria.y * ( 1.0 - smoothstep( su, su + .30 + .3 * g.g, h ) ) * .22;
					insAO = 1.0 - b * .42 * exp( - max( h, 0.0 ) / .32 ) * ( 1.0 - .5 * max( 0.0, N.y ) );
					float bianca = smoothstep( .40, .55, min( c.r, min( c.g, c.b ) ) ) * smoothstep( .66, .84, c.r / max( c.b, .01 ) ) * ( 1.0 - smoothstep( .985, 1.0, c.r / max( c.b, .01 ) ) );      // è già neve: si raccorda al manto piano, senza schizzi né bagnato
					neve = max( neve, schizzi ) * ( 1.0 - bianca ); bagnato *= 1.0 - bianca; c *= 1.0 - bagnato; c = mix( c, mix( vec3( .80, .81, .83 ), vec3( .80, .83, .88 ), steso ), neve ); ru = mix( ru, .92, neve ); me *= 1.0 - neve;
					float gia = smoothstep( .50, .66, min( c.r, min( c.g, c.b ) ) ) * smoothstep( .12, .3, c.r / max( c.b, .01 ) - .62 ) * smoothstep( - .1, .4, N.y );      // cumuli e berretti di neve si sciolgono nel manto: stessa tinta, stessa pendenza
					float fonde = max( neve * ( .35 + .5 * ( 1.0 - smoothstep( .0, .10, h ) ) ), b * uMateria.y * max( gia * ( 1.0 - smoothstep( .03, .55, h ) ), bianca * .95 * ( 1.0 - smoothstep( .0, .42, h ) ) ) );
					n = normalize( mix( n, ( viewMatrix * vec4( S, 0.0 ) ).xyz, fonde ) ); c = mix( c, vec3( .762, .788, .834 ), max( 0.0, fonde - neve ) ); insAO = mix( insAO, mix( .80, 1.0, steso ), max( fonde, nv_ * step( .3, N.y ) ) );   // la neve al piede è la stessa del prato: niente anello scuro
				}
			}
		}
		#endif
	}`),sp(`fog_fragment`,`gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );`,`if ( uInsieme < .5 ) gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );`),ap.opaque_fragment+=`
#ifdef USE_FOG
	#if defined( STANDARD ) && defined( OPAQUE )
		if ( uSpecchia > .5 && uInsieme > .5 && vFogDepth < 260.0 ) { // ghiaccio, acqua, vernici, metalli, plastiche lucide: ognuno col suo riflesso, più forte di striscio
			float sV = 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ), s5 = sV * sV; s5 *= s5 * sV; float sF = mix( .04, .85, material.metalness ), sK = ( sF + ( 1.0 - sF ) * s5 ) * ( 1.0 - smoothstep( .10, .46, material.roughness ) );
			#ifdef USE_CLEARCOAT
				sK = max( sK, ( .04 + .96 * s5 ) * material.clearcoat * ( 1.0 - smoothstep( .10, .46, material.clearcoatRoughness ) ) );
			#endif
			gl_FragColor.a = 1.0 - min( .96, sK ) * step( .03, sK );
		}
	#endif
	if ( uInsieme > .5 ) {
		#ifdef PIATTO
			gl_FragColor.rgb *= uGiorno.z * mix( vec3( 1.0 ), uCubo[ 2 ] / max( .001, dot( uCubo[ 2 ], vec3( .3333 ) ) ), .25 );
		#endif
		gl_FragColor.rgb = aria_( gl_FragColor.rgb );
	}
#endif`;const cp=(e,t)=>`
#ifdef USE_FOG
	if ( uInsieme > .5 ) {
		insieme_( diffuseColor.rgb, ${e}, ${t}, normal );
		#ifndef MANTO
			if ( insCoperto > 0.0 ) diffuseColor.a *= 1.0 - insCoperto; else if ( insCoperto < 0.0 ) diffuseColor.a = max( diffuseColor.a, - insCoperto * .94 * ( 1.0 - smoothstep( 20.0, 50.0, vFogDepth ) ) );   // sul vetro la neve non è trasparente; lontano le funi sottili restano sottili
		#endif
		#ifdef LUCE_SUA // i vetri: di giorno come il resto, senza bruciare; di notte sanno loro quanto
			totalEmissiveRadiance *= mix( uGiorno.x * min( 1.0, .9 / max( .001, max( totalEmissiveRadiance.r, totalEmissiveRadiance.g ) ) ), 1.0, uGiorno.w );
		#elif defined( USE_EMISSIVEMAP )
			totalEmissiveRadiance *= uGiorno.y;
		#else
			totalEmissiveRadiance *= max( totalEmissiveRadiance.r, totalEmissiveRadiance.g ) > .9 ? uGiorno.y : uGiorno.x;
		#endif
		#ifdef SCHERMO // un pannello a led: di notte fa luce sua, qualunque sia la neve attorno
			totalEmissiveRadiance += SCHERMO * uGiorno.w;
		#endif
	}
#endif
`;ap.lights_physical_fragment=cp(`roughnessFactor`,`metalnessFactor`)+ap.lights_physical_fragment,ap.lights_lambert_fragment=`float insRu = 1.0, insMe = 0.0;`+cp(`insRu`,`insMe`)+ap.lights_lambert_fragment,sp(`lights_fragment_begin`,`		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif

		RE_Direct(`,`		#if NUM_DIR_LIGHT_SHADOWS > 1 && UNROLLED_LOOP_INDEX == 0
		if ( receiveShadow ) {
			vec2 dalCentro = abs( vDirectionalShadowCoord[ 0 ].xy - .5 ); float bordo = max( dalCentro.x, dalCentro.y ), c1 = directionalLightShadows[ 1 ].shadowIntensity, fuori = c1 > 0.0 ? smoothstep( .27, .37, bordo ) : smoothstep( .43, .495, bordo ), om = 1.0;
			if ( fuori < 1.0 ) om = getShadow( directionalShadowMap[ 0 ], directionalLightShadow.shadowMapSize, 1.0, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ 0 ] );
			if ( fuori > 0.0 && c1 <= 0.0 ) om = mix( om, 1.0, fuori );
			else if ( fuori > 0.0 ) { vec2 dalBordo = abs( vDirectionalShadowCoord[ 1 ].xy - .5 ); float dentro = 1.0 - smoothstep( .42, .49, max( dalBordo.x, dalBordo.y ) );
				if ( dentro > 0.0 ) om = mix( om, 1.0, fuori ) * mix( 1.0, getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, 1.0, directionalLightShadows[ 1 ].shadowBias, 1.0, vDirectionalShadowCoord[ 1 ] ), fuori * dentro ); }
			directLight.color *= om;
		}
		#elif NUM_DIR_LIGHT_SHADOWS < 2
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		#endif
		#ifdef USE_FOG
		if ( uInsieme > .5 ) directLight.color *= insGrande;
		#endif

		#if !defined( LUCE_DUE ) || UNROLLED_LOOP_INDEX == 0
		RE_Direct(`),ap.lights_fragment_begin=ap.lights_fragment_begin.replace(/(#if !defined\( LUCE_DUE \) \|\| UNROLLED_LOOP_INDEX == 0\s*RE_Direct\([^;]*;)/,`$1
		#endif`),sp(`lights_fragment_begin`,`vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );`,`vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#ifdef USE_FOG
	if ( uInsieme > .5 ) { vec3 insN = normalize( geometryNormal * mat3( viewMatrix ) ); irradiance = luceCielo( insN, insGrande ) * insAO; if ( uGiorno.w > .01 || uLumi[ 0 ].w > 0.0 ) { vec3 insP = cameraPosition + vFoschiaDir; irradiance += luceCase( insP, insN ) * uGiorno.w + luceLumi( insP, insN ); } }
	#endif`),sp(`lights_fragment_maps`,`irradiance += getIBLIrradiance( geometryNormal );`,`
			#ifdef USE_FOG
			if ( uInsieme < .5 )
			#endif
			irradiance += getIBLIrradiance( geometryNormal );`),sp(`lights_fragment_maps`,`vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );`,`
			vec3 iblRadiance;
			#ifdef USE_FOG
			if ( uInsieme > .5 && material.roughness > .62 ) iblRadiance = luceCielo( normalize( mix( reflect( - geometryViewDir, geometryNormal ), geometryNormal, material.roughness * material.roughness ) * mat3( viewMatrix ) ), insGrande ) * RECIPROCAL_PI * envMapIntensity;
			else
			#endif
			iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );`),sp(`lights_fragment_maps`,`radiance += iblRadiance;`,`
	#ifdef USE_FOG
	if ( uInsieme > .5 ) iblRadiance *= insAO * ( .45 + .55 * insGrande );
	#endif
	radiance += iblRadiance;`);const lp=ap.shadowmap_pars_fragment.indexOf(`vec2 texelSize = vec2( 1.0 ) / shadowMapSize;`),up=ap.shadowmap_pars_fragment.indexOf(`) * 0.2;`,lp);lp<0||up<0?console.warn(`luce: il filtro delle ombre di three.js è cambiato`):ap.shadowmap_pars_fragment=ap.shadowmap_pars_fragment.slice(0,lp)+`
				vec2 insM = shadowMapSize, insU = shadowCoord.xy * insM, insB = floor( insU + .5 ), insS = insU + .5 - insB; insB = ( insB - .5 ) / insM;
				vec2 w0 = 3. - 2. * insS, w1 = 1. + 2. * insS, p0 = ( ( 2. - insS ) / w0 - 1. ) / insM * shadowRadius, p1 = ( insS / w1 + 1. ) / insM * shadowRadius;
				shadow = ( w0.x * w0.y * textureLod( shadowMap, vec3( insB + p0, shadowCoord.z ), 0.0 ) + w1.x * w0.y * textureLod( shadowMap, vec3( insB + vec2( p1.x, p0.y ), shadowCoord.z ), 0.0 )
					+ w0.x * w1.y * textureLod( shadowMap, vec3( insB + vec2( p0.x, p1.y ), shadowCoord.z ), 0.0 ) + w1.x * w1.y * textureLod( shadowMap, vec3( insB + p1, shadowCoord.z ), 0.0 ) ) / 16.;`+ap.shadowmap_pars_fragment.slice(up+8),sp(`tonemapping_pars_fragment`,`vec3 CustomToneMapping( vec3 color ) { return color; }`,`
uniform vec4 uPresa; uniform vec2 uSchermo; uniform float uScarto;
#undef texture2D
vec4 texture2D( sampler2D t, vec2 p ) { return texture( t, p, uScarto ); }
vec4 texture2D( sampler2D t, vec2 p, float b ) { return texture( t, p, b + uScarto ); }
#define fwidth( x ) ( fwidth( x ) * exp2( uScarto ) )
vec3 curva_( vec3 x ) { // dritta in mezzo, piede corto, spalla lunga (Uchimura)
	const float m=.20, l=.42, c=1.16; const float l0=l*(1.-m), S0=m+l0, S1=m+l0, C2=1./(1.-S1);
	vec3 w0=1.-smoothstep(0.,m,x), w2=step(m+l0,x), w1=1.-w0-w2;
	return m*pow(max(x,0.)/m,vec3(c))*w0+x*w1+(1.-(1.-S1)*exp(-C2*(x-S0)))*w2; }
vec3 CustomToneMapping( vec3 color ) {
	if ( uPresa.x < .5 ) { // Scuola e piste di partenza
		vec3 c=NeutralToneMapping(color); float l=dot(c,vec3(.2126,.7152,.0722)); c=max(vec3(0.),mix(vec3(l),c,1.09)); c=mix(c,c*c*(3.-2.*c),.27);
		return c*mix(vec3(.955,.99,1.055),vec3(1.072,1.008,.918),smoothstep(.14,.72,l)); }
	vec3 x=color*toneMappingExposure; vec2 q=gl_FragCoord.xy/uSchermo-.5;
	x*=1.-uPresa.y*smoothstep(.10,.60,dot(q,q)*1.15)*.62;                                          // vignetta: meno luce ai bordi, come in un obiettivo
	float l=dot(x,vec3(.2126,.7152,.0722)), L=curva_(vec3(l)).x; vec3 c=mix(curva_(x), min(vec3(1.),x*(L/max(l,1e-4))), .35);   // un po' per canale, un po' tenendo la tinta
	float g=dot(c,vec3(.2126,.7152,.0722)); c=max(vec3(0.),mix(vec3(g),c,uPresa.w));
	c*=mix(vec3(.985,.997,1.02),vec3(1.012,1.002,.982),smoothstep(.12,.7,g));                                  // un soffio: ombre fredde, luci calde
	float n=fract(52.9829189*fract(dot(gl_FragCoord.xy+floor(fract(uPresa.z*64.)*64.)*5.588,vec2(.06711056,.00583715))))-.5;
	return max(vec3(0.),c+n*floor(uPresa.z)*.0011*(1.2-g)); }`),ap.colorspace_pars_fragment=`uniform float uLineare;
`+ap.colorspace_pars_fragment,sp(`colorspace_fragment`,`gl_FragColor = linearToOutputTexel( gl_FragColor );`,`if ( uLineare < .5 ) gl_FragColor = linearToOutputTexel( gl_FragColor );`),sp(`tonemapping_fragment`,`gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );`,`if ( uLineare < .5 ) gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );`);const dp=mi.prototype,fp=/* @__PURE__ */ new WeakMap,pp=/* @__PURE__ */ new WeakMap;function mp(e,t){if(t.skinning&&!e.userData.insieme&&(e.userData.insieme=[1,0]),!t.insieme_){t.insieme_=!0,t.uniforms.uMateria=yp(e);for(let e in ip)t.uniforms[e]??=ip[e];(e.isMeshBasicMaterial||e.isSpriteMaterial&&e.toneMapped)&&(t.fragmentShader=`#define PIATTO
`+t.fragmentShader),hp(e)?t.fragmentShader=`#define MANTO
`+t.fragmentShader:gp(e)&&(t.vertexShader=`#define MOSSO
`+t.vertexShader,t.fragmentShader=`#define MOSSO
`+t.fragmentShader),e.isMeshLambertMaterial&&(t.fragmentShader=`#define CHIOMA
`+t.fragmentShader),(e.isMeshStandardMaterial||e.isMeshLambertMaterial)&&(t.fragmentShader=`#if NUM_DIR_LIGHT_SHADOWS > 1
#define LUCE_DUE
#endif
`+t.fragmentShader)}}const hp=e=>{let t=e.userData?.insieme;return!!t&&!t[0]&&!t[1]},gp=e=>{let t=e.userData?.insieme;return!!t&&t[0]>0&&!t[1]},_p=/* @__PURE__ */ new WeakMap,vp=e=>e.map||e.alphaMap||e.polygonOffset?-1:1;function yp(e){let t=_p.get(e);t||_p.set(e,t={value:new F(1,1,1)});let n=e.userData?.insieme;return n?t.value.set(n[0],n[1],n[2]??(e.transparent?n[1]||e.map?vp(e):0:1)):(e.isShaderMaterial||e.transparent)&&t.value.set(e.transparent?.6:0,0,e.isShaderMaterial?0:vp(e)),t}Object.defineProperty(dp,"onBeforeCompile",{configurable:!0,set(e){fp.set(this,e),pp.delete(this)},get(){let e=pp.get(this);if(e)return e;let t=this,n=fp.get(t);return e=function(e,r){n?.call(t,e,r),mp(t,e)},e.toString=()=>`insieme:`+(hp(t)?`manto:`:gp(t)?`mosso:`:``)+(n?n.toString():``),pp.set(t,e),e}}),rf({grosse:8,piccole:4},{leggera:{grosse:5,piccole:2},media:{grosse:6,piccole:3},ultra:{grosse:11,piccole:5}}),new P,new P,new F,new F,new F,new it,rf({passo:.13,blocchi:5,tondi:2},{leggera:{passo:.3,blocchi:.8,tondi:1},media:{passo:.19,blocchi:3,tondi:1},ultra:{passo:.1,blocchi:7,tondi:3}}),new P,new mt,new F;const bp={uArsi:{value:Array.from({length:12},()=>new et)},uArsiK:{value:Array.from({length:12},()=>new N)},uArsiN:{value:0}};new class{constructor(){this.orecchie=/* @__PURE__ */ new Map,this.padrone=null,this.peso=0}su(e,t){let n=this.orecchie.get(e)??[];return n.push(t),this.orecchie.set(e,n),()=>{let e=n.indexOf(t);e>=0&&n.splice(e,1)}}manda(e,t={}){for(let n of[...this.orecchie.get(e)??[]])try{n(t)}catch(t){console.error(e,t)}}occupa(e,t=1){if(this.padrone===e)return!0;if(this.padrone&&t<=this.peso)return!1;let n=this.padrone;return this.padrone=e,this.peso=t,n&&this.manda(`sfrattato`,{nome:n,da:e}),!0}lascia(e){this.padrone===e&&(this.padrone=null,this.peso=0)}azzera(){this.padrone=null,this.peso=0}},rf({case:7,tizzoni:4,figli:2},{leggera:{case:3,tizzoni:2,figli:1},media:{case:5,tizzoni:3},ultra:{case:10,tizzoni:7,figli:3}}),af.legno,af.trave,af.testa,af.scandole,af.tinta,new F,new F(0,1,0);const xp={legno:0,mattone:1,pietra:2,intonaco:3,asfalto:4,metallo:5,terra:6};rf({posti:130,svegli:260,fini:3},{leggera:{posti:30,svegli:60,fini:1},media:{posti:70,svegli:140,fini:2},ultra:{posti:260,svegli:620,fini:4}}),new it,new F,new F,new P,new P,new F,new F,new L,new F(0,1,0);const Sp=xp;Sp.legno,Sp.legno,Sp.pietra,Sp.intonaco,Sp.mattone,Sp.mattone,Sp.intonaco,Sp.asfalto,Sp.terra,Sp.metallo,rf({pezzi:26,insieme:90,brecce:7,briciole:1,passo:.045,fibra:.0105,ms:6},{leggera:{pezzi:9,insieme:24,brecce:4,briciole:.35,passo:.1,fibra:.03},media:{pezzi:16,insieme:50,brecce:6,briciole:.65,passo:.065,fibra:.017},ultra:{pezzi:40,insieme:150,brecce:12,briciole:1.6,passo:.034,fibra:.0085}}),sf.legno/14,new F,new I,new P;const Cp={spesso:.034,peso:520,tiene:5200,assi:!0,di:`legno`,dentro:[.62,.4,.2,.75],suono:`legno`},wp={[af.legno]:Cp,[af.trave]:{...Cp,spesso:.09,tiene:9e3},[af.testa]:Cp,[af.scandole]:{...Cp,spesso:.022,tiene:3600,lungo:.7},[af.pietra]:{spesso:.2,peso:2300,tiene:26e3,grana:.36,di:`coccio`,dentro:[.42,.39,.35,.7],suono:`coccio`},[af.sasso]:{spesso:.18,peso:2300,tiene:26e3,grana:.34,di:`coccio`,dentro:[.42,.39,.35,.7],suono:`coccio`},[af.intonaco]:{spesso:.14,peso:1500,tiene:19e3,grana:.3,di:`coccio`,dentro:[.36,.135,.075,.9],suono:`coccio`,mattoni:!0},[af.conci]:{spesso:.18,peso:2200,tiene:26e3,grana:.4,di:`coccio`,dentro:[.45,.42,.37,.7],suono:`coccio`},[af.tinta]:{...Cp,spesso:.03,assi:!0},[af.metallo]:{spesso:.006,peso:7800,tiene:14e3,grana:.55,di:`metallo`,dentro:[.5,.5,.5,.2],suono:`metallo`},[af.neve]:{spesso:.16,peso:260,tiene:900,grana:.34,di:`neve`,dentro:[.93,.95,1,1],suono:`neve`},vetro:{spesso:.005,peso:2500,tiene:260,grana:.16,di:`vetro`,dentro:[.8,.9,.9,.3],suono:`vetro`}};wp.lamiera={spesso:.05,peso:420,tiene:11e3,grana:.62,di:`metallo`,dentro:[.75,.72,.6,.55],suono:`metallo`},wp.ferro={spesso:.012,peso:7800,tiene:15e3,grana:.5,di:`metallo`,dentro:[.4,.4,.4,.2],suono:`metallo`},wp.cemento={spesso:.22,peso:2400,tiene:34e3,grana:.4,di:`coccio`,dentro:[.5,.49,.47,.6],suono:`coccio`},wp.asfalto={spesso:.09,peso:2300,tiene:15e3,grana:.42,di:`coccio`,dentro:[.09,.085,.08,.85],suono:`coccio`,fondo:[.17,.125,.085],scavo:.27};for(let[e,t,n,r]of[[Cp,`legno`,0],[wp[af.intonaco],`mattone`,.022,[.62,.57,.49]],[wp.cemento,`pietra`,.034],[wp.asfalto,`asfalto`,.026],[wp.lamiera,`metallo`,.008],[wp.ferro,`metallo`,.004],[wp[af.metallo],`metallo`,.003],...[af.pietra,af.sasso,af.conci].map(e=>[wp[e],`pietra`,.036])])e.rotto={gen:xp[t],amp:n,pelle:r,col:e.dentro.slice(0,3)};for(let e of Object.values(wp))e.assi&&(e.rotto=Cp.rotto);af.legno,af.sasso,af.intonaco,af.pietra,af.intonaco,af.conci,af.sasso,new F,new F;const Tp=.12;new it().makeRotationX(-Math.PI/2-Math.atan(Tp)).setPosition(0,.52/Math.hypot(1,Tp),.45),{...{gigante:{rigido:.95,avanti:1,dietro:.8,larghi:[.108,.068,.09],tocca:[.86,.785],alza:[.074,.008],ponte:.007,alto:.0178,piena:[2.3,12],attacco:`gara`},slalom:{rigido:.92,avanti:.905,dietro:.745,larghi:[.119,.067,.103],tocca:[.76,.725],alza:[.082,.01],ponte:.006,alto:.0182,piena:[2.5,11],attacco:`gara`},pista:{rigido:.8,avanti:.925,dietro:.755,larghi:[.124,.074,.107],tocca:[.75,.72],alza:[.078,.014],ponte:.005,alto:.0165,piena:[2.6,8],attacco:`pista`},tuttofare:{rigido:.65,avanti:.95,dietro:.77,larghi:[.128,.084,.112],tocca:[.7,.71],alza:[.08,.02],ponte:.004,alto:.016,piena:[2.6,6],attacco:`pista`},libero:{rigido:.68,avanti:1.01,dietro:.81,larghi:[.137,.104,.126],tocca:[.62,.66],alza:[.088,.032],ponte:.003,alto:.0158,piena:[2.8,4.4],attacco:`libero`},fresca:{rigido:.5,avanti:1.03,dietro:.83,larghi:[.143,.117,.131],tocca:[.48,.46],alza:[.105,.05],ponte:.001,alto:.0155,piena:[3,5],rondine:[.036,.075],attacco:`libero`},doppia:{rigido:.45,avanti:.9,dietro:.84,larghi:[.122,.09,.118],tocca:[.66,.62],alza:[.082,.07],ponte:.002,alto:.0158,piena:[2.5,2.5],attacco:`libero`},salita:{rigido:.55,avanti:.93,dietro:.76,larghi:[.12,.087,.107],tocca:[.7,.71],alza:[.074,.014],ponte:.004,alto:.0125,piena:[2.4,7],intaglio:!0,attacco:`alpinismo`},bimbo:{rigido:.3,avanti:.68,dietro:.54,larghi:[.106,.069,.09],tocca:[.54,.5],alza:[.07,.014],ponte:.002,alto:.0135,piena:[2.3,5],attacco:`bimbo`}}.bimbo};const Ep=e=>{let t=Math.sin(e*127.1+311.7)*43758.5453;return t-Math.floor(t)},em=Math.PI*2,tm={cresta:{forma:`gigante`,fianco:0xd9730a,c1:1316893,c2:0xf2701a,asta:0xf08a12,bastone:`gara`,dorso(e,t){e.fondo(`#141e2b`),e.livelli(-12,900,16,150,9,`rgba(255,255,255,.10)`,.6,1,2.6),e.creste(520,120,`#eef2f6`,1.3,1,-20),e.creste(500,118,`#f08a12`,1.3,1,-20),t.save(),t.beginPath(),t.rect(-e.W,-20,2*e.W,400),t.clip(),e.livelli(14,210,10,130,8,`rgba(60,20,0,.28)`,.8,2,2.2),t.restore(),e.scritta(`SPIGOLO`,250,50,`#141e2b`,{dx:-2}),e.scritta(`CRESTA GS`,690,26,`#eef2f6`,{dx:-14}),e.scritta(`180 · R 24`,1250,17,`#9fb0c2`,{dx:15,peso:700});for(let e of[-1,1])t.fillStyle=`#f08a12`,t.fillRect(e*28-1.4,640,2.8,640);e.creste(1430,95,`#eef2f6`,4.1,-1,e.L+20),e.creste(1452,95,`#f08a12`,4.1,-1,e.L+20),e.livelli(6,1640,8,100,8,`rgba(60,20,0,.25)`,.8,5,2),e.scritta(`SPIGOLO`,1615,38,`#141e2b`)},soletta(e,t){e.fondo(`#101317`),e.creste(560,160,`#f08a12`,2.2,1,-20),e.creste(585,150,`#eef2f6`,2.2,1,600),e.creste(612,150,`#101317`,2.2,1,900),e.scritta(`SPIGOLO`,1080,88,`#f08a12`,{giro:Math.PI/2,passo:6}),e.scritta(`GS`,330,92,`#101317`,{giro:Math.PI/2}),e.creste(1560,70,`#eef2f6`,4,-1,e.L+20)}},laguna:{forma:`tuttofare`,fianco:1213047,c1:1061180,c2:3133632,asta:0xdfe9ec,bastone:`pista`,dorso(e,t){e.sfuma([0,`#bff4ea`],[.2,`#38cfc0`],[.48,`#0f7f94`],[1,`#0a2c49`]);for(let t=0;t<30;t++){let n=40+t*58,r=[];for(let i=0;i<=18;i++){let a=i/18;r.push([-e.W+a*2*e.W,n+26*Math.sin(a*5.2+t*.9)+9*Math.sin(a*13+t*2.1)])}if(e.morbida(`rgba(255,255,255,${.28-.006*t})`,1.1,r),e.morbida(`rgba(3,40,66,${.12+.006*t})`,7,r.map(([e,t])=>[e,t+9])),t%3==0)for(let n=2;n<17;n+=1)Ep(n+t*7)>.45&&e.tondo(`rgba(255,255,255,.55)`,r[n][0],r[n][1]-2-7*Ep(n*t+2),.6+1.5*Ep(n*5+t))}e.tondo(`#fff6d2`,6,170,24),e.tondo(`rgba(255,246,210,.35)`,6,170,33,2),e.scritta(`LAGUNA`,640,40,`#ffffff`,{corsivo:!1,passo:9,dx:-4}),e.scritta(`84`,1250,46,`rgba(255,255,255,.9)`,{giro:0,corsivo:!1}),e.scritta(`SPIGOLO`,1520,24,`#bff4ea`,{passo:5})},soletta(e,t){e.fondo(`#0a2c49`);for(let t=0;t<13;t++){let n=60+t*142,r=[[-e.W-5,n+140]];for(let i=0;i<=12;i++)r.push([-e.W+i/12*2*e.W,n+34*Math.sin(i/12*5+t)]);r.push([e.W+5,n+140]),e.morbida([`#2fd0c0`,`#0f7f94`,`#eafffb`,`#0a2c49`][t%4],0,r,!0)}e.scritta(`LAGUNA`,900,84,`#ffffff`,{giro:Math.PI/2,corsivo:!1,passo:10})}},brace:{forma:`slalom`,fianco:0xb02510,c1:1513499,c2:0xffc31f,asta:0xc4200f,bastone:`gara`,dorso(e,t){e.sfuma([0,`#ffd24a`],[.1,`#ff7a1c`],[.24,`#d3200f`],[.42,`#4a0c0d`],[.58,`#17090b`],[.8,`#4a0c0d`],[1,`#ff4a1c`]);for(let t=0;t<900;t++){let n=Ep(t)**1.7,r=(t%4?n*.62:1-n*.3)*e.L,i=(Ep(t*3)-.5)*2*e.W,a=.4+2.6*Ep(t*7)**4;e.tondo([`#fff1b0`,`#ffc33a`,`#ff7a1c`,`#ff4326`][t%4],i,r,a)}for(let[t,n,r]of[[-22,0,`#ffd24a`],[-10,1,`#ff7a1c`],[4,2,`#fff1b0`],[18,3,`#ff4326`]])e.forma(r,[[t,330+70*n],[t+5,330+70*n],[t+14,900+40*n],[t+12.5,900+40*n]]);e.scritta(`BRACE`,215,56,`#1a0708`,{dx:0}),e.scritta(`SLALOM 165 · R 12,5`,1150,16,`#ffd24a`,{dx:18,peso:700}),e.scritta(`SPIGOLO`,1500,40,`#1a0708`)},soletta(e,t){e.fondo(`#c51d0e`);for(let t=0;t<9;t++)e.forma(t%2?`#ffd24a`:`#1a0708`,[[-e.W,130+t*190],[e.W,40+t*190],[e.W,70+t*190+t*5],[-e.W,160+t*190+t*5]]);e.scritta(`BRACE`,830,98,`#fff6da`,{giro:Math.PI/2})}},viola:{forma:`doppia`,fianco:0xffd23f,c1:2758224,c2:0xff5fa8,asta:0x9a62ff,bastone:`pista`,dorso(e,t){e.fondo(`#7a3ff2`);let n=[`#ffe066`,`#ff5fa8`,`#3ce0c4`,`#26124f`,`#ffffff`];for(let r=0;r<46;r++){let i=(Ep(r*3)-.5)*2*e.W,a=40+r*(e.L-60)/46+20*Ep(r),o=n[r%5],s=9+11*Ep(r*11);t.save(),t.translate(i,a),t.rotate(Ep(r*5)*em);let c=r%6;if(c===0)e.tondo(o,0,0,s);else if(c===1)e.forma(o,[[-s,s*.7],[s,s*.7],[0,-s]]);else if(c===2)e.linea(o,3.4,Array.from({length:9},(e,t)=>[-s*1.5+t*s*.38,(t%2?1:-1)*s*.3]));else if(c===3)e.tondo(o,0,0,s*.8,3.2);else if(c===4)for(let e=-2;e<=2;e++)for(let n=-2;n<=2;n++)(e+n)%2==0&&(t.fillStyle=o,t.fillRect(e*4.4,n*4.4,4.4,4.4));else for(let t=0;t<3;t++)e.linea(o,2.6,[[-s,-6+t*6],[s,-6+t*6]]);t.restore()}t.fillStyle=`#26124f`,t.fillRect(-e.W,640,2*e.W,470),e.scritta(`VIOLA`,700,30,`#ffe066`,{giro:0,corsivo:!1}),e.scritta(`174 · DOPPIA PUNTA`,1085,11,`#c9b2ff`,{giro:0,corsivo:!1,peso:700})},soletta(e,t){e.fondo(`#ff5fa8`);for(let t=0;t<24;t++)e.forma(t%2?`#26124f`:`#ffe066`,[[-e.W,t*150],[e.W,t*150-150],[e.W,t*150-105],[-e.W,t*150+45]]);t.fillStyle=`#ff5fa8`,t.fillRect(-e.W,520,2*e.W,700),e.scritta(`VIOLA`,870,112,`#26124f`,{giro:Math.PI/2,corsivo:!1}),e.scritta(`VIOLA`,870,112,`#ffe066`,{giro:Math.PI/2,corsivo:!1,contorno:2.2})}},cristallo:{forma:`pista`,fianco:0xdcefff,c1:0xe6eef5,c2:3117024,asta:0xe3edf5,bastone:`gara`,dorso(e,t){e.faccette([`#eaf6ff`,`#cfe8fb`,`#a9d5f5`,`#7fc0ec`,`#f8fdff`,`#bcdff7`,`#5da9df`],34,3,0,e.L,`rgba(255,255,255,.75)`);let n=t.createLinearGradient(0,0,0,e.L);n.addColorStop(0,`rgba(10,46,92,.0)`),n.addColorStop(.36,`rgba(10,46,92,.88)`),n.addColorStop(.66,`rgba(10,46,92,.88)`),n.addColorStop(1,`rgba(10,46,92,.0)`),t.fillStyle=n,t.fillRect(-e.W,0,2*e.W,e.L),e.scritta(`CRISTALLO`,300,38,`#0b2a52`,{passo:2}),e.scritta(`SPIGOLO`,640,20,`#cfe8fb`,{passo:6}),e.scritta(`168 · R 15`,1210,16,`#a9d5f5`,{dx:16,peso:700}),e.fiocco(`#ffffff`,0,1440,24,1.5)},soletta(e,t){e.faccette([`#0b2a52`,`#123d70`,`#1a5594`,`#0a2242`,`#2b78bf`],60,9,0,e.L,`rgba(160,215,255,.5)`),e.scritta(`CRISTALLO`,860,82,`#f4fbff`,{giro:Math.PI/2,passo:3})}},larice:{forma:`libero`,fianco:9067056,c1:1907223,c2:0xc58b45,asta:0xb98a55,bastone:`fresca`,dorso(e,t){e.legno(`#c9955c`,`#5a3216`,4,5),e.creste(1385,110,`rgba(48,26,12,.92)`,2.7,1,1760),e.creste(1500,100,`#a4672f`,.8,1,1760);for(let t=0;t<7;t++)e.abete(`rgba(48,26,12,.95)`,-54+t*18,1620+22*Ep(t),56+34*Ep(t*3));t.fillStyle=`#3a2010`,t.fillRect(-e.W,1620,2*e.W,240),e.tondo(`#e9c98f`,0,250,34),e.tondo(`#3a2010`,0,250,40,1.6),e.creste(300,0,`rgba(0,0,0,0)`,1),e.forma(`#3a2010`,[[-28,270],[-12,238],[-4,252],[9,226],[29,268],[18,279],[-17,279]]),e.scritta(`LARICE`,470,34,`#3a2010`,{corsivo:!1,passo:6});for(let t of[-1,1])e.linea(`#d9a441`,1.3,[[t*46,560],[t*41,900],[t*43,1300]]);e.scritta(`FUORIPISTA 104`,1180,13,`#3a2010`,{corsivo:!1,peso:700,passo:2})},soletta(e,t){e.fondo(`#7d2415`),e.creste(760,230,`#5b160b`,3.1,1,e.L+20),e.creste(1080,220,`#3b0e07`,.7,1,e.L+20),e.tondo(`#f0c069`,0,330,44);for(let t=0;t<6;t++)e.abete(`#1f0703`,-58+t*23,1560+30*Ep(t*5),130+60*Ep(t*3));t.fillStyle=`#1f0703`,t.fillRect(-e.W,1550,2*e.W,320),e.scritta(`LARICE`,1130,74,`#f0c069`,{giro:Math.PI/2,corsivo:!1,passo:10})}},fuorivia:{forma:`salita`,fianco:0xe5e2d8,c1:2830132,c2:0xc6e01f,asta:3225148,bastone:`fresca`,dorso(e,t){e.fondo(`#efece2`),e.livelli(-18,330,6,210,6.5,`rgba(120,86,48,.55)`,.55,1,2.2),e.livelli(30,1330,6,260,6.5,`rgba(120,86,48,.5)`,.55,4,2.1);for(let[t,n]of[[-18,330],[30,1330]])e.forma(`#3b2f22`,[[t-4,n+3],[t+4,n+3],[t,n-5]]);t.fillStyle=`rgba(74,138,190,.5)`,t.beginPath(),t.ellipse(22,800,16,40,.4,0,em),t.fill();let n=[];for(let e=0;e<=26;e++)n.push([26*Math.sin(e*1.15)*(1-e/60),1480-e*42]);e.linea(`#d8261b`,2.1,n,[6,4.5]);for(let t of[0,9,18,26])e.tondo(`#efece2`,...n[t],4.6),e.tondo(`#d8261b`,...n[t],4.6,1.8);e.scritta(`2741`,270,13,`#3b2f22`,{dx:14,giro:0,corsivo:!1,peso:700}),e.scritta(`FUORIVIA`,560,34,`#22262b`,{corsivo:!1,passo:3,dx:-6}),e.scritta(`169 · 2,6 KG IL PAIO`,1180,11,`#22262b`,{dx:20,corsivo:!1,peso:700,passo:1}),t.fillStyle=`#c6e01f`,t.fillRect(-e.W,0,2*e.W,66),t.fillRect(-e.W,e.L-74,2*e.W,80),t.fillStyle=`#22262b`;for(let e=-5;e<5;e++)e%2&&t.fillRect(e*13,66,13,6)},soletta(e,t){e.fondo(`#c6e01f`),e.livelli(0,480,20,520,26,`#22262b`,2.4,3,2.6),t.fillStyle=`#c6e01f`,t.fillRect(-e.W,690,2*e.W,560),e.scritta(`FUORIVIA`,970,84,`#22262b`,{giro:Math.PI/2,corsivo:!1,passo:2})}},folletto:{forma:`bimbo`,fianco:0xff5a5a,c1:0xf3f6fa,c2:0xe8332c,asta:3651312,bastone:`bimbo`,dorso(e,t){e.sfuma([0,`#37b6f0`],[.55,`#8fdcff`],[1,`#fff3c4`]);for(let t=0;t<34;t++)e.stella(t%3?`#ffffff`:`#ffe04a`,(Ep(t)-.5)*1.9*e.W,Ep(t*7)*e.L*.62,1.6+3*Ep(t*3),5,.45,t);let n=[0,235];e.forma(`#e8332c`,[[-30,n[1]-4],[4,n[1]-92],[15,n[1]-78],[30,n[1]-4]]),e.tondo(`#ffffff`,8,n[1]-90,9),e.tondo(`#ffd9b8`,0,n[1]+18,28);for(let t of[-1,1])e.forma(`#ffd9b8`,[[t*24,n[1]+6],[t*44,n[1]-6],[t*27,n[1]+24]]),e.tondo(`#23303c`,t*10,n[1]+13,3.6),e.tondo(`#ffffff`,t*10+1.2,n[1]+11.6,1.2),e.tondo(`#ff9d9d`,t*17,n[1]+25,4.4);t.fillStyle=`#ffffff`,t.beginPath(),t.ellipse(0,n[1]-3,33,8,0,0,em),t.fill(),e.morbida(`#c1382f`,2.6,[[-9,n[1]+28],[0,n[1]+37],[9,n[1]+28]]),e.tondo(`#ff8f70`,0,n[1]+20,4.4),e.scritta(`FOLLETTO`,420,28,`#ffffff`,{corsivo:!1,passo:1});for(let t=0;t<9;t++)e.forma(t%2?`#ffffff`:`#e8332c`,[[-e.W,800+t*26],[e.W,760+t*26],[e.W,786+t*26],[-e.W,826+t*26]]);for(let t=0;t<4;t++)e.abete(`#1f9a57`,-36+t*24,1130+t%2*16,66)},soletta(e,t){e.fondo(`#ffe04a`);for(let t=0;t<9;t++){let n=t%2?1:-1,r=110+t*125;e.tondo(`#e8332c`,n*17,r,12);for(let t=-1;t<3;t++)e.tondo(`#e8332c`,n*17+(t-.5)*8,r-19+Math.abs(t-.5)*4,4)}e.scritta(`FOLLETTO`,620,50,`#1668d0`,{giro:Math.PI/2,corsivo:!1})}},nuvola:{forma:`fresca`,fianco:0xffb7c9,c1:0xf4f0f6,c2:0xff8fb0,asta:0xf3e6ee,bastone:`fresca`,dorso(e,t){e.sfuma([0,`#2b3a80`],[.2,`#7a5fb8`],[.42,`#f08aa8`],[.62,`#ffc39a`],[1,`#fff1d6`]),e.tondo(`#fff7df`,18,215,27),e.tondo(`#47469a`,29,205,23);for(let t=0;t<40;t++)e.tondo(`rgba(255,255,255,.8)`,(Ep(t)-.5)*2*e.W,Ep(t*3)*420,.5+.9*Ep(t*5));for(let t=0;t<11;t++){let n=420+t*138,r=(Ep(t*3)-.5)*70,i=.75+.8*t/11;for(let[a,o]of[[7,`rgba(120,70,130,.22)`],[0,`rgba(255,${244-t*2},${250-t*4},.94)`]])for(let s=0;s<9;s++)e.tondo(o,r+(s-4)*13*i,n+a-10*i*Math.sin((s+1)/10*Math.PI)+4*Ep(s+t),(9+13*Math.sin((s+1)/10*Math.PI))*i)}e.scritta(`NUVOLA`,590,52,`#7a3f78`,{corsivo:!1,passo:3}),e.scritta(`117`,1290,34,`#b1557f`,{giro:0,corsivo:!1})},soletta(e,t){e.sfuma([0,`#ff8fb0`],[.5,`#ffb98f`],[1,`#5a58b5`]);for(let t=0;t<9;t++){let n=(Ep(t*7)-.5)*80,r=200+t*180,i=1+Ep(t);e.linea(`#2b2a5e`,3.4,[[n-20*i,r-8*i],[n-7*i,r-11*i],[n,r],[n+7*i,r-11*i],[n+20*i,r-8*i]])}e.scritta(`NUVOLA`,930,104,`#ffffff`,{giro:Math.PI/2,corsivo:!1,passo:4})}},nerofumo:{forma:`pista`,rigido:.9,denso:.78,fianco:1513756,c1:1184791,c2:3800991,asta:1447963,bastone:`carbonio`,dorso(e,t){e.foro(),t.fillStyle=`#0b0c0e`,t.fillRect(-e.W,0,2*e.W,60),e.linea(`#39ff9f`,1.8,[[-30,90],[-30,330],[-16,420],[-22,1500]]),e.linea(`#39ff9f`,1.8,[[-22,1500],[26,1620]]),e.forma(`#0b0c0e`,[[e.W,1360],[e.W,e.L],[-e.W,e.L],[-e.W,1560]]),e.scritta(`NEROFUMO`,322,36,`#eef2f5`,{corsivo:!1,passo:5,dx:8}),e.scritta(`168`,1530,30,`#39ff9f`,{giro:0,corsivo:!1,dx:12}),e.scritta(`CARBONIO · 74`,1190,12,`#aab3bb`,{dx:18,corsivo:!1,peso:700,passo:2})},soletta(e,t){e.fondo(`#0c0d10`),e.scritta(`NEROFUMO`,860,92,`#39ff9f`,{giro:Math.PI/2,corsivo:!1,passo:6,contorno:2.4});for(let t=0;t<7;t++)e.linea(`#39ff9f`,1.6,[[-e.W,70+t*13],[0,20+t*13],[e.W,70+t*13]])}}},nm={"t-cresta":{forma:`ognidove`,fianco:0xb9640a,c1:1382428,c2:0xf08a12,scarpa:5917244,dorso(e,t){e.fondo(`#16212e`),e.livelli(70,850,24,330,14,`rgba(255,255,255,.08)`,1,2,1.3),e.tondo(`#f08a12`,0,330,108),t.save(),t.beginPath(),t.arc(0,330,108,0,em),t.clip(),e.livelli(0,330,14,200,13,`rgba(70,20,0,.25)`,1.3,1,1.1),t.restore(),e.creste(500,190,`#eef2f6`,1.7,1,520),e.creste(530,165,`#9db0c4`,.4,1,560),e.creste(565,150,`#16212e`,1.7,1,700),e.scritta(`SPIGOLO`,830,92,`#eef2f6`,{dx:-34}),e.scritta(`CRESTA 156`,860,30,`#f08a12`,{dx:48}),e.creste(1220,150,`#f08a12`,2.4,-1,e.L+20),e.creste(1290,140,`#eef2f6`,3.4,-1,e.L+20)},soletta(e,t){e.fondo(`#0f1318`),e.creste(470,260,`#f08a12`,.9,1,-20),e.creste(520,250,`#eef2f6`,.9,1,560),e.creste(570,250,`#0f1318`,.9,1,900),e.scritta(`SPIGOLO`,930,200,`#f08a12`,{giro:Math.PI/2}),e.creste(1380,100,`#eef2f6`,3.4,-1,e.L+20)}},"t-larice":{forma:`direzionale`,fianco:8014372,c1:2760986,c2:0xb9793a,scarpa:8016434,dorso(e,t){e.legno(`#c48e54`,`#532c12`,11,6),t.fillStyle=`#2f1a0d`,t.fillRect(-e.W,1130,2*e.W,600),e.creste(1130,170,`#2f1a0d`,1.1,1,1200);for(let t=0;t<9;t++)e.abete(`#2f1a0d`,-128+t*32,1090+20*Ep(t),120+70*Ep(t*3));e.tondo(`#efd3a0`,0,360,84),e.tondo(`#2f1a0d`,0,360,95,3),e.forma(`#2f1a0d`,[[-20,420],[-16,372],[-34,350],[-14,356],[-10,330],[10,330],[14,356],[34,350],[16,372],[20,420],[0,432]]);for(let t of[-1,1])e.morbida(`#2f1a0d`,7,[[t*8,334],[t*26,306],[t*20,284],[t*30,268]]),e.morbida(`#2f1a0d`,5,[[t*20,312],[t*44,302],[t*50,284]]);e.scritta(`LARICE`,780,74,`#2f1a0d`,{corsivo:!1,passo:16,dx:-40}),e.scritta(`161 FUORIPISTA`,780,24,`#2f1a0d`,{corsivo:!1,peso:700,passo:5,dx:28})},soletta(e,t){e.fondo(`#22423a`),e.creste(620,330,`#2f5a4d`,2,1,e.L+20),e.creste(860,300,`#1a332c`,.6,1,e.L+20),e.tondo(`#efd3a0`,40,300,66);for(let t=0;t<7;t++)e.abete(`#0f211c`,-135+t*45,1330+40*Ep(t*5),260+120*Ep(t*3));e.scritta(`LARICE`,860,150,`#efd3a0`,{giro:Math.PI/2,corsivo:!1,passo:14})}},"t-lampo":{forma:`lamina`,fianco:0xc8ced5,c1:1053205,c2:0xe0231c,scarpa:2369582,dorso(e,t){e.sfuma([0,`#f2f5f8`],[.5,`#c3cad2`],[1,`#eef1f5`]);for(let t=0;t<9;t++)e.forma([`#e0231c`,`#101215`,`#e0231c`][t%3],[[-e.W,420+t*58],[e.W,120+t*58],[e.W,120+t*58+46-t*5],[-e.W,420+t*58+46-t*5]]);e.forma(`#e0231c`,[[-e.W,1300],[e.W,1130],[e.W,e.L+20],[-e.W,e.L+20]]),e.forma(`#ffffff`,[[24,1240],[-48,1420],[-4,1412],[-30,1560],[56,1360],[8,1370]]),e.scritta(`LAMPO`,1010,104,`#101215`,{dx:-14}),e.scritta(`CARVING 163 · R 13`,1e3,22,`#e0231c`,{dx:62})},soletta(e,t){e.fondo(`#e0231c`),e.forma(`#ffffff`,[[40,200],[-100,780],[-10,740],[-70,1300],[110,620],[20,660]]),e.scritta(`LAMPO`,1330,76,`#101215`,{giro:Math.PI,corsivo:!0})}},"t-gomma":{forma:`parco`,fianco:3135171,c1:2101818,c2:0xffe14a,scarpa:0xe9e4dc,dorso(e,t){e.fondo(`#ff79b8`);for(let t=0;t<26;t++){let n=(Ep(t*3)-.5)*280,r=t*60,i=16+38*Ep(t*7);e.tondo([`#ff9dcb`,`#ff5da6`,`#ffc1de`][t%3],n,r,i),e.tondo(`rgba(255,255,255,.75)`,n-i*.35,r-i*.4,i*.16)}let n=(n,r,i,a,o)=>{e.tondo(`#20123a`,n,r,i+5),e.tondo(a,n,r,i);for(let t=0;t<3;t++)e.forma(`#20123a`,[[n-i*.5+t*i*.5-7,r-i*.9],[n-i*.5+t*i*.5+7,r-i*.9],[n-i*.5+t*i*.5,r-i*1.35]]);for(let t=0;t<o;t++){let a=n+(t-(o-1)/2)*i*.62;e.tondo(`#ffffff`,a,r-i*.18,i*.27),e.tondo(`#20123a`,a+2,r-i*.14,i*.12)}t.fillStyle=`#20123a`,t.beginPath(),t.arc(n,r+i*.22,i*.5,0,Math.PI),t.fill();for(let t=0;t<4;t++)e.forma(`#ffffff`,[[n-i*.42+t*i*.22,r+i*.22],[n-i*.22+t*i*.22,r+i*.22],[n-i*.32+t*i*.22,r+i*.42]])};n(-8,250,92,`#2fd6c3`,2),n(58,640,50,`#ffe14a`,1),n(-62,900,56,`#8b5cff`,3),n(12,1290,88,`#ff9a3c`,1),e.scritta(`GOMMA`,770,72,`#20123a`,{giro:0,corsivo:!1,contorno:11}),e.scritta(`GOMMA`,770,72,`#ffffff`,{giro:0,corsivo:!1})},soletta(e,t){e.fondo(`#ffe14a`);for(let e=0;e<20;e++)for(let n=-3;n<4;n++)(n+e)%2&&(t.fillStyle=`#20123a`,t.fillRect(n*48,e*80,48,80));e.tondo(`#ff79b8`,0,760,128),e.scritta(`GOMMA`,760,80,`#ffffff`,{giro:0,corsivo:!1})}},"t-fiocco":{forma:`pesce`,fianco:0xf0f6fb,c1:0xe9eff4,c2:4161488,scarpa:0xc7d2dc,dorso(e,t){e.sfuma([0,`#0b1d44`],[.45,`#1f58a6`],[.8,`#a9d6f2`],[1,`#ffffff`]);for(let[t,n]of[[128,3],[92,1.6]])e.fiocco(t>100?`#ffffff`:`#8fd0ff`,0,330,t,n);e.tondo(`rgba(255,255,255,.35)`,0,330,136,1.4);for(let t=0;t<60;t++){let n=480+t*17,r=2+9*Ep(t*3);t%3?e.tondo(`rgba(255,255,255,.7)`,(Ep(t)-.5)*300,n,r*.28):e.fiocco(`rgba(255,255,255,.75)`,(Ep(t)-.5)*290,n,r+4,.9)}e.scritta(`FIOCCO`,860,78,`#ffffff`,{corsivo:!1,passo:6}),e.scritta(`146 PER LA FRESCA`,1290,20,`#1f58a6`,{giro:0,corsivo:!1,peso:700})},soletta(e,t){e.fondo(`#e9f4fc`),e.fiocco(`#1f58a6`,0,360,150,8),e.scritta(`FIOCCO`,960,140,`#0b1d44`,{giro:Math.PI/2,corsivo:!1,passo:6})}},"t-marmotta":{forma:`bimba`,fianco:4569178,c1:0xf5f1e6,c2:4569178,scarpa:3895216,dorso(e,t){e.sfuma([0,`#9fe0ff`],[.5,`#e3f7ff`],[.52,`#8fd05a`],[1,`#3f9a45`]),e.tondo(`#8a5a33`,0,300,92);for(let t of[-1,1])e.tondo(`#8a5a33`,t*66,226,24),e.tondo(`#e2b58a`,t*66,226,13);t.fillStyle=`#e2b58a`,t.beginPath(),t.ellipse(0,334,56,46,0,0,em),t.fill();for(let t of[-1,1])e.tondo(`#23180f`,t*34,282,11),e.tondo(`#ffffff`,t*34+4,278,4);t.fillStyle=`#3a2416`,t.beginPath(),t.ellipse(0,312,15,10,0,0,em),t.fill(),t.fillStyle=`#ffffff`,t.fillRect(-12,340,11,20),t.fillRect(1,340,11,20),e.morbida(`#3a2416`,4,[[-24,334],[-10,344],[0,334],[10,344],[24,334]]);for(let t=0;t<26;t++){let n=(Ep(t)-.5)*240,r=700+560*Ep(t*3);for(let i=0;i<5;i++)e.tondo([`#ffffff`,`#ffd84a`,`#ff8fb0`][t%3],n+6*Math.sin(i*1.257),r+6*Math.cos(i*1.257),4);e.tondo(`#ff9a1f`,n,r,3)}e.scritta(`MARMOTTA`,570,48,`#2b6a35`,{giro:0,corsivo:!1})},soletta(e,t){e.fondo(`#45b85a`);for(let t=0;t<8;t++)e.stella(t%2?`#ffffff`:`#ffe04a`,t%2?60:-60,110+t*155,34);e.scritta(`MARMOTTA`,640,92,`#ffffff`,{giro:Math.PI/2,corsivo:!1})}},"t-notturna":{forma:`mista`,fianco:1054246,c1:921880,c2:6287552,scarpa:2106412,dorso(e,t){e.sfuma([0,`#050816`],[.5,`#0c1838`],[1,`#132449`]);for(let t=0;t<260;t++)e.tondo(`rgba(255,255,255,${.3+.7*Ep(t*9)})`,(Ep(t)-.5)*300,Ep(t*3)*1150,.5+1.5*Ep(t*7)**4);for(let[e,n,r]of[[`95,240,192`,300,.3],[`120,120,255`,430,1.7],[`95,240,192`,560,3.1]])for(let i=0;i<90;i++){let a=-150+i*3.4,o=n+60*Math.sin(i*.05+r)+18*Math.sin(i*.19+r),s=90+90*Math.abs(Math.sin(i*.11+r)),c=t.createLinearGradient(0,o-s,0,o);c.addColorStop(0,`rgba(${e},0)`),c.addColorStop(.8,`rgba(${e},.55)`),c.addColorStop(1,`rgba(${e},0)`),t.fillStyle=c,t.fillRect(a,o-s,3.6,s)}e.creste(1130,210,`#25396b`,2.2,1,e.L+20),e.creste(1230,170,`#0a1022`,.7,1,e.L+20);for(let n=0;n<46;n++){let r=(Ep(n)-.5)*210,i=1330+90*Ep(n*5);e.tondo(`rgba(255,190,90,.28)`,r,i,6),t.fillStyle=`#ffd98a`,t.fillRect(r-1.4,i-1.4,2.8,2.8)}e.scritta(`NOTTURNA`,860,66,`#ffffff`,{corsivo:!1,passo:10,dx:-46,contorno:1.6}),e.scritta(`157`,1470,34,`#5ff0c0`,{giro:0,corsivo:!1})},soletta(e,t){e.fondo(`#5ff0c0`),e.tondo(`#0c1838`,0,400,118),e.tondo(`#5ff0c0`,44,366,96),e.scritta(`NOTTURNA`,960,124,`#0c1838`,{giro:Math.PI/2,corsivo:!1,passo:4})}}},rm={boscoLontano:3800,neveSulBosco:.2,tramaRoccia:512,tramaBosco:512},im={alphaToCoverage:!0,blending:5,blendSrc:201,blendDst:200,blendSrcAlpha:200,blendDstAlpha:201};-Math.sin(1.16);const am=[[1,0,.91,.42,.55],[.86,.8,.42,.91,.9],[.76,1,0,1,1],[.40702,1,-.28,.96,.78,!0],[.4*.866,.51,-.78,.63,.11,!0]];am[0],am[2],am[3],am[4];const{PI:om,cos:sm,sin:cm}=Math,lm=(e=0,t=0,n=0)=>new F(e,t,n);lm(0,.186,.048),lm(0,.118,.052);const um={"s-cresta":{rigido:.75,kg:3.9,nome:`Cresta`,guscio:0xeef1f4,gambale:0xef7d14,scuro:1777703,acceso:0xef7d14,leva:0xc9ced4,ganci:[2,2],scritta:[`SPIGOLO`,`#17222f`],fascia:1382428,inserto:0xaab2ba},"s-brace":{rigido:.95,kg:4.6,nome:`Brace`,guscio:0xb5160f,gambale:0xc4190f,scuro:1118741,acceso:0xffc31f,leva:0xe2e5e8,ganci:[2,2],gara:!0,scritta:[`BRACE 140`,`#ffd24a`],fascia:1118741,scarpetta:4869975,linguetta:0xd9d3c6},"s-laguna":{rigido:.65,kg:3.6,nome:`Laguna`,guscio:1061180,gambale:1684904,scuro:924450,acceso:0xeafffb,leva:3133632,ganci:[2,1],linguettone:3133632,scritta:[`LAGUNA`,`#0a2c49`],fascia:924450,cammina:!0},"s-fuorivia":{rigido:.55,kg:2.4,nome:`Fuorivia`,guscio:0xc6e01f,gambale:2830132,scuro:1777186,acceso:0xc6e01f,leva:0xb8bec4,ganci:[1,1],nervi:!0,scritta:[`FUORIVIA`,`#1b1e22`,`#c6e01f`],inserto:2830132,fascia:3817543,cammina:!0,pin:!0},"s-folletto":{rigido:.35,kg:2.2,nome:`Folletto`,guscio:3651312,gambale:0xffe04a,scuro:1468624,acceso:0xe8332c,leva:0xe8332c,ganci:[0,2],tondo:!0,scritta:[`FOLLETTO`,`#e8332c`],inserto:2068432,fascia:0xe8332c}},dm={"m-duna":{rigido:.55,kg:2,nome:`Duna`,tela:0xa98a63,pelle:7031343,scuro:2827293,suola:0xd9c7a4,lacci:0xf0e6d2,imbottito:3813416,scritta:[`DUNA`,`#f0e6d2`]},"m-notte":{rigido:.8,kg:2.1,nome:`Notte`,tela:2303790,pelle:1316635,scuro:855826,suola:6287552,rotella:[6287552],imbottito:3159615,scritta:[`NOTTE`,`#5ff0c0`],lucida:!0},"m-gomma":{rigido:.4,kg:1.9,nome:`Gomma`,tela:0xf1ece4,pelle:0xff79b8,scuro:2101818,suola:3135171,rotella:[0xffe14a,3135171],imbottito:2101818,scritta:[`GOMMA`,`#20123a`],alti:!0},"m-larice":{rigido:.65,kg:2.4,nome:`Larice`,tela:8211238,pelle:5517338,scuro:2759184,suola:1840914,lacci:0xd8a441,imbottito:0xd9c9ad,scritta:[`LARICE`,`#e9c98f`],cuoio:!0},"m-ghiaccio":{rigido:.6,kg:1.8,nome:`Ghiaccio`,tela:9417935,pelle:0xe9f2f8,scuro:1848656,suola:0xf4f8fb,lacci:1848656,rotella:[0xe0442a],imbottito:0xe9f2f8,scritta:[`GHIACCIO`,`#1c3550`]}};new Map(Object.values(nm).map(({c2:e,forma:t})=>[e,t])),2*Math.sin(.87);const fm={sci:Object.keys(tm),tavole:Object.keys(nm),scarponi:Object.keys(um),morbidi:Object.keys(dm)},pm=e=>e.startsWith(`t-`),mm={sci:[44,26],tavola:[72,42]};function hm(e){let t=pm(e),n=Math.max(0,(t?fm.tavole:fm.sci).indexOf(e)),[r,i]=t?mm.tavola:mm.sci;return{x:n%2*512,y:(t?5*mm.sci[0]:0)+(n>>1)*r,w:512,d:i,s:r-i}}new L;const gm=e=>({base:{userData:{tipo:e,metri:sf[e],strato:af[e]}}});gm(`trave`),gm(`testa`),sf.testa,af.testa,sf.testa,af.testa,JSON.parse(`{"gotica":{"alto":750,"L":{" ":[244],"A":[686,[340,599,291,608,244,611,169,603,99,577,34,533,31,559,27,583,116,650,209,705,307,750,435,706,556,652,670,588,643,558,616,527,613,501,613,475,616,213,621,178,677,133,591,15,479,110,485,166,489,233,490,311,308,311,288,201,252,104,202,18,146,-57,93,-119,45,-170,8,-146,57,-83,93,-11,141,150,156,234,161,316,152,395,125,469,238,531],[488,425,488,472,487,497,488,527,438,558,386,583,356,556,333,524,319,483,312,425]],"B":[708,[90,571,394,750,472,715,553,670,637,613,523,535,590,477,638,421,667,367,676,316,671,279,655,244,606,181,535,120,444,62,333,6,260,61,182,102,99,129,11,141,135,231,138,471,133,509,117,542],[445,555,373,599,294,630,293,452],[444,113,487,160,513,210,522,262,515,311,493,357,456,394,406,418,357,425,326,420,292,405,292,274,242,244,328,197,395,154]],"C":[527,[493,531,437,571,379,597,377,545,376,481,380,406,391,320,237,251,282,215,341,190,378,182,418,179,502,186,417,7,329,38,255,68,193,97,121,145,70,200,37,265,21,343,15,450,17,552,418,750,536,665],[243,592,198,559,171,512,162,450,167,391,183,336,208,287,233,317,247,368,249,399,250,443,249,482,246,531]],"D":[632,[109,245,113,332,110,409,101,456,84,496,59,529,171,544,278,576,202,606,117,623,8,630,168,750,273,727,364,692,440,647,502,590,550,522,586,445,609,358,620,261,332,15,234,59,123,98,2,132],[301,563,277,510,268,461,268,434,269,402,272,334,277,299,289,259,269,260,221,255,175,240,248,193,308,164,357,155,382,159,402,170,433,205,451,250,458,304,447,379,417,449,368,512]],"E":[593,[591,657,508,560,433,602,359,623,356,578,354,527,555,527,555,412,356,412,359,352,367,283,255,242,306,205,365,179,434,164,512,159,550,160,443,15,345,33,259,63,186,106,124,162,75,231,40,315,19,414,12,527,391,750,444,718,511,687],[217,282,253,294,242,394,239,479,239,549,241,604,215,588,194,570,167,532,161,510,159,480,159,451,160,430,168,379,187,330]],"F":[499,[286,-47,292,-19,287,13,271,60,244,122,207,199,111,375,62,463,18,542,109,607,186,676,249,750,364,710,489,670,387,540,360,564,309,589,257,608,225,615,198,612,191,590,195,561,208,519,230,462,263,461,311,460,353,462,406,466,469,473,450,357,273,366,347,224,425,99,366,17,299,-77,224,-181,148,-133,77,-68,13,15,39,80,72,164,126,90,188,22,228,-15,258,-37]],"G":[719,[544,528,608,471,662,411,706,349,642,243,564,152,472,76,364,15,264,63,182,118,118,181,73,251,46,329,37,414,39,454,117,555,199,638,286,703,376,750,452,705,545,666,654,633],[367,610,363,563,362,522,363,487,363,458,418,508,474,559,426,588],[364,435,374,317,338,305,298,283,254,250,297,215,345,183,395,160,442,153,467,155,513,169,543,193,558,227,560,257,555,296,541,330,516,361,479,392,428,418],[218,286,228,316,232,350,237,520,233,545,222,576,208,560,175,497,164,426,170,375,188,328]],"H":[601,[19,596,160,675,295,750,405,706,509,676,373,582,315,602,267,621,222,627,203,610,190,588,191,563,190,430,369,542,484,426,591,292,547,175,496,63,434,-44,357,-141,321,-172,286,-182,267,-179,250,-169,222,-145,196,-123,259,-102,312,-72,354,-33,386,14,414,86,423,157,421,191,414,230,403,262,382,303,352,354,328,383,302,401,273,407,246,402,216,388,190,372,190,225,192,209,200,199,228,188,273,173,304,166,340,163,233,15,114,48,13,91,39,221,47,349,40,474]],"I":[519,[503,740,476,692,456,656,442,631,452,519,462,428,467,381,470,344,471,320,468,269,457,226,439,191,394,156,347,113,253,15,161,59,55,109,32,123,18,143,13,172,18,203,28,261,40,331,95,268,154,219,215,182,279,153,309,149,328,167,339,187,342,213,341,245,338,284,331,333,322,394,301,527,340,562,382,604,345,601,301,601,206,610,164,617,131,620,78,613,32,594,62,681,103,763,255,745,427,739]],"J":[548,[4,504,28,547,55,598,92,670,141,763,252,739,354,730,449,735,537,750,511,683,502,624,503,609,505,582,508,545,508,497,498,361,469,238,419,128,356,35,279,-49,187,-125,81,-193,42,-164,3,-135,122,-103,175,-75,224,-31,260,21,292,88,317,170,337,266,351,378,297,379,216,373,122,354,167,440,214,527,285,507,363,499,374,561,388,605,341,606,255,602,172,588,90,558]],"K":[706,[25,586,34,619,49,673,69,750,210,738,351,727,322,667,309,612,304,566,303,531,303,504,304,484,354,540,403,605,500,750,564,654,627,571,689,500,516,418,688,109,623,70,571,39,532,15,456,196,380,354,306,318,291,258,277,232,254,211,206,168,235,160,259,157,365,167,282,15,205,33,118,46,21,54,79,119,118,197,140,288,154,437,159,598,134,599,112,597,75,593],[409,430,499,484,468,515,441,557,308,394,309,381]],"L":[569,[548,671,479,667,413,655,409,616,408,568,417,468,423,427,425,397,419,370,399,341,366,311,292,250,218,190,372,160,535,149,554,149,534,117,518,94,502,70,482,39,462,21,433,15,408,18,361,27,293,41,205,59,10,100,58,162,92,218,112,267,120,328,114,367,96,415,77,465,64,507,57,539,54,559,61,588,81,605,249,671,329,699,395,725,444,744,475,750,503,747,531,714],[297,438,290,552,294,615,262,596,231,568,221,534,223,516,231,478,245,421,252,383,254,350,251,299,272,324,286,365,294,407]],"M":[921,[328,162,246,15,158,60,83,98,21,130,69,177,105,216,129,248,141,272,143,290,139,325,125,370,103,425,79,479,61,520,49,548,39,578,35,600,41,631,64,660,105,686,145,704,197,726,260,750,272,720,281,698,244,683,220,665,206,640,213,599,227,564,289,625,339,675,377,712,402,737,415,750,455,721,489,695,523,670,562,647,660,750,778,686,901,632,857,588,829,528,818,450,812,269,812,258,819,212,837,180,869,162,791,15,749,36,716,62,693,95,678,136,669,187,666,246,666,260,667,383,671,424,683,460,725,527,665,568,616,594,578,605,564,575,559,539,559,498,557,450,552,269,552,258,557,207,572,173,598,154,484,15,424,78,362,133,376,155,391,187,401,223,405,260,422,562,385,586,351,595,325,579,294,553,253,515,286,440,295,389,292,366,276,327,245,276,200,213,255,184]],"N":[671,[325,162,244,15,156,60,81,98,18,130,66,177,102,216,127,248,139,272,141,290,136,325,123,370,100,425,76,479,58,520,46,548,36,578,33,600,39,631,62,660,103,686,143,704,194,726,257,750,270,720,279,698,240,682,216,663,205,637,212,597,228,555,323,656,369,707,410,750,529,686,654,632,609,588,582,528,571,450,564,269,564,258,571,212,590,180,621,162,544,15,502,36,469,63,446,96,431,137,421,189,418,250,418,260,420,383,424,424,436,460,477,527,427,556,377,565,339,558,299,538,256,504,284,440,293,389,290,366,274,327,243,276,197,213,252,184]],"O":[794,[457,750,454,691,452,642,499,689,545,733,603,643,680,563,778,493,773,418,759,349,737,286,692,204,638,136,579,83,518,45,459,22,410,15,314,23,234,48,170,89,121,147,73,240,38,342,17,455,102,560,201,648,276,694,361,728],[452,580,456,475,466,384,483,306,505,242,433,218,380,184,345,142,395,120,447,113,457,113,505,119,548,134,584,158,617,193,636,236,643,284,632,347,602,419,567,471,517,524],[301,175,315,235,320,310,320,326,319,360,317,412,316,481,305,637,258,601,224,557,204,503,197,439,198,417,214,322,248,241]],"P":[633,[74,-171,97,-89,113,9,124,125,24,161,129,261,129,282,129,314,129,358,128,418,126,497,123,594,71,618,20,643,104,750,184,726,249,707,296,692,294,661,292,630,440,750,513,684,564,612,596,535,606,451,604,414,586,315,551,216,499,116,430,15,273,71,278,25,284,-10,292,-34,233,-71,160,-117],[462,167,480,185,492,214,496,254,488,334,465,416,430,490,383,546,363,560,343,565,313,554,284,521,276,369,271,236,433,162]],"Q":[789,[452,750,449,691,447,642,494,689,541,733,598,643,675,563,773,493,764,389,737,298,697,219,649,153,698,76,758,13,831,-36,915,-71,1012,-92,1121,-99,1213,-94,1211,-142,1111,-156,1010,-161,911,-154,815,-133,706,-90,607,-30,517,47,458,23,405,15,310,23,230,48,165,89,116,147,68,240,34,342,12,455,97,560,196,648,271,694,357,728],[447,580,451,475,461,384,478,306,500,242,428,218,375,184,340,142,390,120,442,113,452,113,501,119,543,134,579,158,612,193,631,236,638,284,628,347,597,419,562,471,512,524],[296,175,310,235,315,310,315,326,314,360,313,412,312,481,300,637,253,601,219,557,199,503,192,439,193,417,209,322,243,241]],"R":[703,[18,107,76,172,118,242,143,318,152,398,147,464,131,534,106,607,71,617,21,620,183,750,229,714,263,672,285,624,377,750,494,689,594,637,678,594,600,552,541,521,500,499,570,338,644,179,671,147,713,130,629,73,545,15,450,238,345,455,413,500,482,545,414,584,342,627,298,569,287,473,262,388,220,294,161,191,291,147,320,143,342,145,370,151,252,15]],"S":[720,[485,720,531,703,578,698,630,707,691,733,710,710,672,642,630,593,584,564,535,554,501,558,458,570,379,596,315,611,268,616,212,610,170,593,145,563,136,521,140,495,150,471,169,448,195,434,227,429,261,440,293,471,322,523,408,530,483,523,548,502,602,470,643,430,669,383,678,348,681,309,675,263,657,211,619,148,563,88,486,30,461,19,432,15,364,23,270,52,184,98,131,138,86,188,46,247,26,293,20,343,21,356,39,469,76,570,132,659,208,737,246,757,297,764,391,752],[157,375,181,321,228,270,298,223,358,195,415,178,470,173,521,178,565,193,597,217,618,249,625,283,618,317,597,350,561,377,508,393,486,394,465,391,433,380,391,352,358,302,290,311,226,335]],"T":[616,[13,357,79,441,158,527,249,615,224,629,198,634,163,629,109,612,37,583,154,763,291,752,419,748,538,752,652,763,620,688,595,629,577,588,464,623,468,222,384,202,305,159,349,131,399,114,455,108,515,114,578,132,645,162,642,95,540,54,447,30,364,22,291,30,227,56,159,106,100,173,52,257],[298,564,255,516,225,467,209,417,204,354,209,316,223,273,244,230,271,193,290,220,303,256,308,300,310,380,311,441,311,482,308,527]],"U":[687,[562,15,426,102,448,199,282,15,234,50,175,81,38,135,94,181,135,230,159,284,166,331,160,375,143,422,115,471,87,520,70,568,64,613,72,664,97,711,138,754,196,794,249,765,206,731,180,698,171,668,177,647,204,615,251,585,321,558,310,446,280,344,229,242,277,214,315,197,345,192,373,202,410,234,458,286,460,335,460,395,458,468,452,555,453,563,448,583,433,599,391,630,508,759,569,721,649,673,624,631,613,590,609,505,606,315,606,298,609,245,619,206,638,178,667,160]],"V":[602,[176,773,164,752,160,730,165,709,181,689,224,640,251,588,405,763,476,678,530,594,565,511,576,427,573,382,560,330,535,276,498,222,430,132,357,26,310,47,242,67,153,87,42,105,87,178,104,221,110,269,116,435,116,440,110,480,94,514,66,543,33,580,22,623,29,654,47,688,90,750,112,772,141,779],[352,560,340,573,324,578,309,573,288,558,262,533,264,507,264,493,253,224,400,176,432,225,443,285,437,340,403,446]],"W":[877,[597,15,494,59,374,106,304,15,194,43,103,66,31,85,73,128,105,164,127,191,147,224,154,252,143,301,37,557,26,586,20,611,33,638,54,663,184,784,221,773,259,763,223,717,201,678,194,647,199,614,214,575,270,624,328,686,389,763,528,622,575,654,632,701,699,763,753,664,794,570,824,482,834,436,838,392,827,325,795,264,700,142],[544,547,532,201,579,181,638,157,672,199,692,245,698,295,693,342,672,418,639,498,593,583],[278,449,295,403,300,367,294,340,276,301,245,252,202,193,250,173,289,161,318,157,354,166,383,192,390,272,394,339,396,395,394,465,391,527,355,570,327,604,250,508]],"X":[677,[205,225,204,177,206,139,212,78,122,49,19,3,48,97,94,201,157,315,239,445,186,527,133,604,115,620,92,628,42,632,113,705,161,741,222,777,243,738,259,708,271,688,299,638,325,593,334,578,345,593,381,640,417,686,454,732,492,778,537,760,580,742,624,723,660,708,567,554,506,601,445,630,408,588,393,570,383,557,362,531,455,383,555,238,583,206,615,186,656,171,564,80,471,0,448,48,433,77,412,118,360,222,316,308,279,376,269,394,258,376,230,318,213,268]],"Y":[657,[336,-276,282,-271,226,-255,167,-229,130,-214,90,-209,43,-219,-12,-246,-29,-223,6,-151,44,-103,85,-75,128,-66,159,-70,197,-83,268,-108,325,-123,368,-128,425,-121,463,-100,483,-64,487,-26,477,12,469,30,458,58,444,97,426,153,419,198,254,15,207,50,148,81,10,135,67,181,107,230,132,284,139,331,133,375,116,422,87,471,59,520,42,568,36,613,44,664,69,711,111,754,168,794,194,779,220,765,178,731,153,699,144,669,149,647,176,615,224,585,293,558,283,449,253,345,202,242,250,214,288,197,317,192,346,202,383,234,430,286,432,336,433,397,431,469,424,555,425,563,420,583,405,599,363,630,480,759,514,738,561,710,621,673,596,631,585,590,581,505,579,315,579,298,582,245,592,206,611,178,640,160,612,112,583,44,553,-44,519,-132,475,-200,423,-249,381,-269]],"Z":[593,[302,741,423,742,566,740,371,531,444,474,499,419,536,365,568,285,578,204,566,121,532,36,482,-44,418,-114,344,-169,261,-208,215,-219,171,-223,127,-220,84,-210,52,-189,33,-152,26,-99,27,-82,39,16,63,95,99,156,151,214,217,269,299,320,240,356,158,394,350,574,287,588,217,593,147,588,83,572,24,545,100,763,198,746],[185,-94,220,-109,256,-114,292,-109,328,-95,371,-70,401,-45,417,-22,433,19,438,71,433,125,417,174,390,218,335,223,297,218,249,201,201,175,164,143,137,97,117,30,114,6,122,-32,146,-65]],"a":[450,[18,371,208,525,424,424,396,389,386,350,384,188,388,170,401,150,434,117,335,15,260,93,205,52,155,14,84,49,18,99,32,127,39,166,38,313,38,317,33,345],[186,408,164,368,157,333,157,213,161,182,170,161,191,132,204,121,222,113,262,142,262,367]],"b":[428,[15,632,21,655,121,696,230,750,261,730,222,695,199,642,191,574,190,473,271,538,307,515,340,477,377,415,401,350,415,282,416,250,413,232,405,217,244,7,34,111,57,167,68,232,64,571,59,594,42,614],[190,415,189,204,200,182,222,166,265,149,299,164,313,182,317,208,315,231,295,303,267,355,232,391]],"c":[383,[338,177,173,14,104,68,56,126,26,189,17,255,28,323,61,389,96,434,143,482,202,533,289,480,376,428,278,342,252,359,232,373,195,395,169,404,149,394,126,361,119,324,127,278,154,230,198,179,217,165,236,161,268,172,296,206,317,191]],"d":[411,[174,500,131,566,75,635,205,703,283,591,341,469,380,338,400,197,344,153,297,112,258,68,227,15,120,64,69,92,21,129,19,277,17,426,86,458,139,483],[275,140,266,257,240,361,197,462,167,440,145,410,134,370,131,341,130,304,133,258,140,201,208,158]],"e":[388,[254,15,20,108,30,183,33,261,29,342,18,427,187,526,378,391,180,183,201,164,225,156,265,154,302,156,356,158,305,86],[173,396,157,387,148,361,145,318,148,274,161,223,239,306,248,324,239,346,222,369,194,389]],"f":[271,[286,587,246,605,200,615,189,599,174,577,188,528,268,528,268,405,196,405,194,312,191,224,185,177,169,112,142,29,105,-73,57,-193,38,-178,17,-169,44,-44,57,90,62,216,64,320,63,407,62,484,52,521,22,555,99,643,176,731,273,715,374,695,330,641]],"g":[474,[33,371,223,525,428,424,400,389,390,350,388,188,395,163,417,122,443,82,461,60,268,-162,148,-140,16,-126,142,32,83,62,34,99,47,126,54,166,53,313,48,344],[342,-7,310,39,290,91,281,150,147,-21,227,-27,312,-45],[278,206,276,367,190,408,169,368,162,333,162,213,164,182,173,163,192,139,213,123]],"h":[436,[262,126,213,72,177,32,154,7,82,62,10,117,38,145,54,170,64,217,67,512,66,547,64,588,57,628,42,662,204,750,188,628,186,500,186,455,281,527,341,460,383,389,409,313,417,233,409,140,382,42,338,-61,275,-167,203,-145,251,-82,285,-15,306,56,312,131,305,210,281,282,241,347,186,406,184,213,187,175,226,150]],"i":[229,[14,435,88,527,197,476,185,437,178,398,171,200,171,195,175,174,186,157,219,134,122,15,18,99,39,132,46,166,50,388,41,411],[29,532,68,725,213,667]],"j":[234,[29,435,103,527,212,476,201,437,195,415,191,386,189,351,188,310,187,225,184,191,176,145,164,86,143,13,110,-80,66,-193,46,-179,15,-169,40,-53,54,65,64,303,65,388,56,411],[44,532,83,725,229,667]],"k":[347,[267,126,217,72,181,32,158,7,80,67,15,117,44,149,62,182,69,217,70,351,24,351,71,439,71,512,71,547,69,588,62,628,47,662,208,750,198,696,193,635,271,713,367,593,251,457,348,457,292,351,190,351,188,213,191,167,230,146],[191,576,190,538,190,457,214,457,269,521,259,558,242,584,218,599]],"l":[271,[262,126,213,72,177,32,154,7,82,62,10,117,38,145,54,170,64,217,67,512,66,547,64,588,57,628,42,662,204,750,188,628,186,500,184,213,187,175,226,150]],"m":[659,[200,455,258,527,383,435,457,527,613,415,598,357,592,200,592,195,595,174,606,157,640,134,542,15,510,42,487,65,476,85,469,115,467,156,467,166,471,354,447,384,418,411,398,376,391,200,391,197,395,175,406,157,439,134,342,15,238,99,259,132,267,166,270,347,263,364,244,386,212,415,184,380,179,200,183,176,194,158,228,134,130,15,27,99,48,132,55,166,59,388,50,411,22,435,96,527]],"n":[454,[197,456,254,527,410,415,396,357,389,200,389,197,393,175,404,157,437,134,339,15,307,42,284,65,273,85,267,115,265,156,265,166,268,347,261,363,240,386,206,415,186,384,177,200,177,197,180,175,191,157,225,134,127,15,24,99,45,132,52,166,56,388,47,411,20,435,94,527]],"o":[422,[39,391,143,464,228,529,266,507,304,472,351,412,384,350,401,287,403,266,399,236,385,213,223,7,14,110,39,174,47,229,46,343,44,372],[170,408,169,201,180,179,203,163,243,146,278,161,293,179,297,205,295,228,275,299,247,350,212,385]],"p":[460,[205,-123,120,-147,33,-194,9,-168,26,-149,49,-109,68,-61,75,-18,76,83,7,110,43,167,77,223,78,323,70,358,46,385,18,405,1,417,110,529,204,444,273,529,311,507,349,472,396,412,429,350,446,287,448,266,444,236,430,213,268,7,199,34,199,15,199,5,199,-6,200,-30,202,-69],[202,181,242,164,272,153,297,149,323,161,338,179,342,205,340,228,323,285,296,331,263,367,228,394,213,367,206,333]],"q":[430,[8,371,198,525,403,424,380,393,372,350,371,-14,374,-31,384,-50,413,-85,326,-186,275,-142,256,-112,250,-73,250,93,194,52,145,14,74,49,8,99,22,127,29,166,27,313,27,317,22,345],[173,408,151,368,144,333,144,213,147,182,156,161,180,132,211,113,251,142,251,367]],"r":[396,[193,456,256,521,315,475,359,429,389,383,311,278,295,315,275,346,245,376,200,406,184,384,174,218,182,192,207,165,236,143,259,130,178,15,26,133,47,166,55,200,54,388,44,411,18,435,91,527]],"s":[438,[13,106,98,195,58,260,33,334,78,398,136,463,206,527,303,503,421,478,333,389,413,188,326,111,246,15,178,50,100,80],[271,140,298,144,315,155,320,175,313,203,289,246,250,304,133,183,205,151],[194,295,289,393,238,405,200,413,175,416,137,413,146,375,164,341]],"t":[283,[261,134,152,15,81,70,9,125,39,157,57,190,63,225,65,427,23,427,23,466,71,536,127,618,191,712,216,708,205,660,196,621,189,582,186,535,271,535,271,430,184,430,183,222,186,183,224,158]],"u":[478,[254,435,328,527,437,476,425,437,417,398,411,200,411,197,414,175,425,157,459,134,361,15,255,108,128,15,25,99,46,132,53,166,57,388,48,411,21,435,95,527,204,476,191,437,184,398,178,200,182,176,195,150,211,143,230,148,255,163,287,188,290,388,281,411]],"v":[458,[258,7,181,37,118,62,68,82,31,97,46,127,57,149,64,177,67,223,68,323,60,358,36,385,9,405,-9,417,100,529,194,444,263,529,301,507,339,472,386,412,419,350,437,287,438,266,434,237,420,213],[192,181,232,164,263,153,286,149,313,161,327,179,332,204,330,228,312,285,286,331,253,367,218,394,202,371,195,344]],"w":[630,[196,446,234,489,269,527,383,444,447,529,481,507,516,472,559,412,589,350,605,287,607,266,603,236,590,213,442,6,399,30,355,55,312,81,278,102,196,15,26,127,49,166,58,200,61,400,20,430,91,527],[255,145,264,174,266,192,266,223,267,323,258,359,241,377,232,385,216,396,193,375,184,354,179,218,185,195,207,174,234,157],[381,181,418,164,446,153,468,150,493,161,505,180,510,206,508,228,492,285,467,331,437,367,405,394,389,371,384,344]],"x":[408,[128,158,134,70,73,49,4,15,29,101,73,198,135,308,103,361,66,417,13,419,59,473,92,500,135,527,164,470,199,405,289,527,348,501,399,477,336,365,301,397,266,417,242,387,223,361,278,267,334,180,363,151,401,139,337,71,276,15,219,138,160,261,136,203]],"y":[477,[227,17,172,42,54,78,76,118,83,166,87,388,78,412,51,435,125,527,242,450,236,433,227,421,220,410,216,393,194,164,198,144,214,117,238,93,267,83,296,169,314,271,321,388,312,411,286,435,359,527,470,450,464,433,458,424,454,414,448,394,440,363,429,322,412,272,388,213,346,120,300,34,251,-44,201,-111,154,-163,112,-193,17,-116,104,-78,174,-34]],"z":[379,[191,225,155,250,103,277,223,405,179,408,113,402,37,383,66,539,126,522,190,517,207,517,241,518,291,520,359,522,236,375,282,334,316,295,340,257,360,200,366,145,354,66,321,-10,266,-83,217,-127,167,-153,115,-162,85,-159,53,-149,35,-135,24,-110,20,-72,26,1,43,64,76,122,125,176],[120,-69,140,-80,161,-84,181,-81,201,-70,241,-33,265,10,273,58,267,104,248,152,215,155,191,150,160,136,130,115,107,91,91,60,75,8,87,-36]],"ä":[444,[140,14,91,71,56,134,34,201,27,273,31,333,44,396,227,525,307,483,396,452,381,251,381,238,392,177,424,125,337,14,251,110],[158,413,147,345,144,286,149,225,166,178,195,145,214,137,238,146,257,170,265,207,270,371,211,387],[122,525,131,718,194,701,246,674],[259,542,307,720,367,699,420,672]],"ö":[431,[38,391,141,463,227,529,265,507,303,472,350,412,383,350,400,287,402,266,398,237,384,213,222,7,13,110,36,165,44,195,46,229,45,343,43,372],[266,540,300,696,362,679,417,653,344,591],[126,525,149,706,208,688,259,664,197,592],[169,408,168,201,178,179,201,163,242,147,277,161,291,179,296,205,293,228,273,299,246,350,211,385]],"ü":[472,[250,435,323,527,433,476,420,437,413,398,406,200,406,197,410,175,421,157,455,134,357,15,251,108,124,15,21,99,42,132,49,166,52,388,43,411,17,435,90,527,200,476,187,437,180,398,173,200,178,176,191,150,207,143,226,148,251,163,283,188,286,388,277,411],[269,540,303,696,365,679,421,653,348,591],[130,525,152,706,211,688,263,664,201,592]],"Ä":[693,[110,514,197,564,276,626,423,763,477,711,523,672,560,644,613,614,676,588,648,558,622,527,618,501,618,475,622,213,626,179,683,133,597,15,485,110,493,200,496,311,313,311,293,201,258,104,208,18,151,-57,99,-119,51,-170,29,-156,13,-146,63,-83,98,-11,143,138,156,204,160,259,155,349,137,441],[171,587,215,753,353,727,264,650],[669,618,582,665,508,720,637,750],[494,425,493,462,493,489,493,527,437,562,370,595,336,584,322,557,316,489,317,454,317,425]],"Ö":[802,[461,750,458,691,456,642,502,689,549,733,606,643,684,563,782,493,777,418,763,349,740,286,695,204,642,136,583,83,521,45,463,22,414,15,318,23,238,48,174,89,125,147,77,240,42,342,20,455,105,560,204,648,280,694,365,728],[591,710,767,746,763,650,759,603,747,560,704,590,662,628,623,670],[79,581,70,635,64,677,62,706,63,737,65,763,262,718,203,683,143,637],[455,580,459,475,469,384,486,306,509,242,437,218,383,184,349,142,398,120,457,112,531,126,588,158,620,193,640,236,646,284,636,347,605,419,571,471,521,524],[305,175,319,235,323,309,323,326,322,360,321,412,320,481,308,637,261,601,228,556,208,502,201,439,202,417,217,322,252,241]],"Ü":[666,[542,15,406,102,428,199,262,15,214,50,155,81,18,135,74,181,115,230,140,284,146,331,141,375,124,420,97,467,62,527,41,583,34,635,41,679,64,720,102,758,154,794,210,763,170,731,146,701,138,673,147,646,179,614,230,585,301,558,290,447,260,344,209,242,257,214,295,197,325,192,353,202,390,234,438,286,440,335,440,394,438,467,432,555,433,573,422,594,393,617,424,651,462,694,509,746,535,729,575,705,628,673,604,631,593,590,589,505,586,315,586,298,589,245,599,206,618,178,647,160],[364,763,444,701,394,660,335,634,267,624],[237,795,333,763,299,713,252,669,192,632]],"ß":[495,[437,605,405,580,354,557,284,538,242,571,218,587,194,595,174,566,185,532,192,485,293,481,401,489,436,450,356,350,405,290,435,227,445,159,440,110,426,60,388,-20,333,-96,261,-167,171,-234,169,-146,225,-118,268,-85,299,-46,328,13,342,62,344,79,335,121,310,161,267,197,208,231,298,384,196,384,193,297,191,212,185,166,169,101,142,18,105,-84,57,-205,40,-192,19,-185,46,-59,59,76,63,163,65,240,66,306,65,393,64,469,54,507,24,540,114,631,205,724,255,701,318,662,382,624]],"à":[450,[18,371,208,525,424,424,396,389,386,350,384,188,388,170,401,150,434,117,335,15,260,93,205,52,155,14,84,49,18,99,32,127,39,166,38,313,38,317,33,345],[186,408,164,368,157,333,157,213,161,182,170,161,191,132,204,121,222,113,262,142,262,367],[258,718,276,634,283,527,146,700]],"è":[388,[254,15,20,108,30,183,33,261,29,342,18,427,187,526,378,391,180,183,201,164,225,156,265,154,302,156,356,158,305,86],[173,396,157,387,148,361,145,318,148,274,161,223,239,306,248,324,239,346,222,369,194,389],[271,679,289,596,296,489,158,661]],"é":[388,[254,15,20,108,30,183,33,261,29,342,18,427,187,526,378,391,180,183,201,164,225,156,265,154,302,156,356,158,305,86],[173,396,157,387,148,361,145,318,148,274,161,223,239,306,248,324,239,346,222,369,194,389],[82,501,82,533,88,611,106,690,218,672]],"ì":[229,[14,435,88,527,197,476,185,437,178,398,171,200,171,195,175,174,186,157,219,134,122,15,18,99,39,132,46,166,50,388,41,411],[72,761,90,678,97,571,-41,743]],"ò":[422,[39,391,143,464,228,529,266,507,304,472,351,412,384,350,401,287,403,266,399,236,385,213,223,7,14,110,39,174,47,229,46,343,44,372],[170,408,169,201,180,179,203,163,243,146,278,161,293,179,297,205,295,228,275,299,247,350,212,385],[117,682,135,598,142,491,4,664]],"ù":[478,[254,435,328,527,437,476,425,437,417,398,411,200,411,197,414,175,425,157,459,134,361,15,255,108,128,15,25,99,46,132,53,166,57,388,48,411,21,435,95,527,204,476,191,437,184,398,178,200,182,176,195,150,211,143,230,148,255,163,287,188,290,388,281,411],[218,677,237,593,244,486,106,659]],"È":[593,[591,657,508,560,433,602,359,623,356,578,354,527,555,527,555,412,356,412,359,352,367,283,255,242,306,205,365,179,434,164,512,159,550,160,443,15,345,33,259,63,186,106,124,162,75,231,40,315,19,414,12,527,391,750,444,718,511,687],[217,282,253,294,242,394,239,479,239,549,241,604,215,588,194,570,167,532,161,510,159,480,159,451,160,430,168,379,187,330],[178,864,197,780,204,673,66,846]],"0":[505,[200,710,222,725,246,729,272,723,301,704,382,622,440,542,475,462,487,383,475,299,439,214,380,128,297,42,266,22,236,15,208,22,180,42,109,126,58,209,28,293,18,376,29,460,63,543,120,627],[136,560,112,530,104,485,110,445,128,394,159,332,195,273,230,230,263,205,294,197,329,208,355,238,363,283,357,324,339,375,310,436,273,495,238,537,204,562,172,571]],"1":[359,[342,732,335,58,262,49,183,27,98,-9,69,31,105,43,135,71,158,115,176,175,189,262,194,355,187,539,8,541,0,581,123,614,236,665]],"2":[535,[494,230,457,15,354,26,254,30,135,26,10,15,128,129,186,191,242,259,285,324,311,381,320,432,313,468,293,502,259,535,211,566,184,574,165,568,156,551,161,527,178,499,203,477,259,441,209,372,159,303,110,350,74,393,53,431,46,464,55,507,83,557,129,612,181,660,227,689,266,699,306,691,350,667,400,626,443,579,469,531,478,484,471,444,451,406,396,334,332,258,257,177,345,176,389,177,426,185,455,207,476,244]],"3":[501,[349,479,406,422,447,365,471,309,479,253,469,194,439,139,389,88,323,44,262,17,204,8,163,14,103,41,52,89,10,157,74,228,140,300,158,216,183,152,216,107,241,90,269,84,300,93,333,120,358,155,367,189,360,221,340,253,296,294,237,331,165,365,231,446,306,537,251,543,208,545,173,544,146,541,113,531,93,511,86,481,70,489,54,497,85,613,117,730,171,696,229,675,293,667,493,662]],"4":[480,[254,317,254,354,253,393,248,457,399,624,392,513,387,414,384,326,470,338,466,190,385,191,390,111,399,46,336,38,264,23,181,2,219,93,244,194,4,198,225,715,415,721,302,594,208,460,132,320,178,318,212,317,237,317]],"5":[481,[65,372,105,497,130,614,140,723,218,709,312,701,422,698,382,631,343,564,323,563,292,563,263,565,223,570,171,579,170,551,169,527,265,506,341,474,395,432,429,380,438,350,440,319,429,254,395,184,337,108,282,54,228,22,176,12,154,14,100,31,52,60,10,102,23,171,35,228,44,274,117,198,192,141,220,128,245,123,268,128,287,144,302,170,317,213,322,251,316,286,299,315,269,338,197,366,116,375]],"6":[466,[228,746,339,688,275,663,224,627,188,582,155,505,143,423,279,529,342,481,389,431,421,376,433,338,438,294,431,246,412,194,382,144,343,103,301,70,260,43,213,18,183,39,113,97,64,161,34,232,24,308,32,386,57,468,97,556,155,648],[329,227,317,287,297,336,274,367,244,386,208,393,184,391,167,385,145,371,159,289,184,229,215,187,246,160,276,146,305,141,334,146]],"7":[481,[181,555,125,557,86,550,63,530,55,497,56,478,39,481,16,485,15,577,14,646,14,693,102,690,208,687,333,684,476,681,416,587,368,487,330,381,295,248,273,126,263,15,213,19,172,23,131,27,81,31,127,165,191,297,333,558,296,558,248,557]],"8":[467,[223,725,250,735,276,728,357,668,393,636,417,610,436,583,424,555,403,525,363,486,306,437,376,373,435,322,446,285,439,260,419,226,390,183,354,129,310,77,256,37,227,23,200,33,109,110,69,149,29,195,18,216,15,233,17,256,73,325,143,389,86,433,43,472,35,501,38,523,47,550,102,620,161,679],[190,354,175,343,155,330,140,309,178,235,222,185,276,147,300,141,330,173,337,199,317,230,261,294],[264,475,306,501,298,527,256,580,189,624,166,594,160,575,169,559]],"9":[459,[236,15,125,73,189,98,240,133,276,178,309,256,321,338,184,232,122,279,74,330,42,384,30,423,26,467,33,515,52,569,83,620,124,661,166,694,203,717,232,731,250,736,278,726,347,663,397,596,427,523,437,446,429,370,405,289,365,203,309,112],[134,535,146,475,166,425,189,393,219,374,256,368,280,370,297,376,319,391,305,472,279,532,248,574,217,601,187,615,158,620,129,615]],"-":[415,[410,406,353,307,305,225,269,225,225,225,118,223,67,216,32,204,12,184,56,294,100,403,106,382,120,369,140,364,327,369,368,379]],"–":[285,[0,231,0,307,285,307,285,231]],"'":[169,[3,738,125,819,135,725,127,643,101,563,57,485,62,569,59,637,49,678,31,712]],"’":[168,[8,474,42,549,53,617,50,653,41,689,161,767,146,681,117,604,78,534,33,469]],"·":[248,[124,568,241,451,124,334,7,451]],".":[247,[123,250,240,132,123,15,6,132]],",":[245,[114,266,244,68,7,-249]],"&":[520,[354,212,375,262,391,319,482,295,462,219,430,144,471,124,514,115,508,-3,450,6,400,26,361,49,316,17,268,-2,219,-9,170,-3,126,13,85,40,53,77,34,124,28,179,35,229,56,276,92,321,128,356,101,427,90,488,100,555,128,612,157,644,190,664,227,670,282,659,327,627,350,595,364,558,369,515,358,448,323,384,266,325,312,260],[285,118,231,184,173,262,148,229,139,191,146,154,167,123,195,101,227,94,255,100],[218,416,244,435,259,452,273,483,278,518,271,551,252,573,233,578,214,573,199,558,189,539,185,514,193,467]],"!":[222,[112,216,213,116,112,15,12,116],[6,658,173,799,157,311,69,232,67,365,60,487,50,559,32,616]],":":[248,[124,250,241,132,124,15,7,132],[124,568,241,451,124,334,7,451]],"/":[684,[1,11,57,256,123,275,196,312,275,366,361,437,454,525,553,630,659,753,682,742,571,577,447,422,311,276,162,139]]}},"serif":{"alto":704,"L":{" ":[180],"A":[713,[661,67,624,100,710,72,710,0,423,0,423,72,510,97,496,77,456,207,478,189,214,189,231,206,192,92,264,72,264,0,3,0,3,72,86,98,54,70,290,702,437,706],[250,269,240,288,455,288,441,266,337,627,370,627]],"B":[647,[368,350,377,364,442,359,498,346,543,325,577,294,598,251,605,196,597,138,574,90,537,51,484,23,417,6,335,0,36,0,36,72,129,99,110,70,110,630,133,600,36,627,36,699,247,704,350,704,418,699,474,686,519,662,552,628,572,585,579,530,573,480,556,437,526,404,486,378,433,360],[322,603,231,603,253,625,253,388,231,408,300,408,368,417,396,429,417,448,430,475,435,510,431,543,420,567,402,584,380,595],[322,102,359,104,392,111,420,124,441,143,454,170,459,206,455,241,443,268,425,287,402,299,347,308,231,308,253,333,253,79,231,102]],"C":[632,[341,-12,262,-2,191,28,149,60,112,100,82,150,59,207,46,274,41,348,45,422,59,488,81,546,111,596,149,638,194,672,245,696,302,711,365,716,418,713,472,703,529,687,590,664,581,484,496,484,472,601,496,578,429,599,370,606,318,599,274,578,240,543,215,495,200,436,195,366,201,285,218,220,246,168,284,132,328,111,377,104,417,108,460,120,503,141,547,171,600,88,537,44,472,13,406,-6]],"D":[712,[351,704,421,699,484,683,539,656,585,619,622,571,650,512,666,444,672,364,667,289,653,222,630,164,597,114,558,74,510,42,456,18,396,5,330,0,36,0,36,72,129,99,110,70,110,630,131,601,36,627,36,699,263,704],[337,103,401,112,432,126,460,148,483,180,502,224,514,282,518,356,514,427,503,484,486,526,463,558,437,579,408,592,347,601,231,601,253,623,253,81,231,103]],"E":[609,[474,188,559,188,557,0,36,0,36,72,129,99,110,70,110,630,128,602,36,627,36,699,250,704,546,704,546,524,461,524,441,621,468,601,231,601,253,623,253,386,231,408,468,408,468,309,231,309,253,334,253,81,231,103,480,103,453,81]],"F":[562,[36,0,36,72,125,98,110,77,110,630,130,601,36,627,36,699,250,704,541,704,541,522,456,522,437,616,463,601,231,601,253,623,253,384,231,404,464,404,464,301,231,301,253,324,253,77,235,98,344,72,344,0]],"G":[716,[369,-12,277,-2,197,29,151,61,113,101,82,150,60,208,46,274,42,348,47,422,60,488,82,546,113,597,152,639,199,672,253,697,314,711,382,716,441,713,502,703,565,686,629,663,619,484,534,484,510,600,532,580,461,600,393,607,336,600,287,578,248,542,220,492,202,428,196,350,201,277,218,215,244,165,282,128,329,105,386,98,445,104,509,123,492,93,492,283,515,258,419,277,419,351,697,356,697,281,611,258,625,283,625,44,557,20,491,2,428,-8]],"H":[787,[36,0,36,72,129,99,110,70,110,630,133,600,36,627,36,699,326,704,326,632,231,600,253,631,253,388,231,410,557,410,535,388,535,630,557,601,461,627,461,699,751,704,751,632,658,601,678,631,678,70,658,99,751,72,751,0,461,0,461,72,553,99,535,70,535,330,557,307,231,307,253,330,253,70,235,99,326,72,326,0]],"I":[362,[326,632,238,602,253,624,253,77,238,98,326,72,326,0,36,0,36,72,123,97,110,77,110,624,128,602,36,627,36,699,326,704]],"J":[342,[20,699,316,704,316,634,227,601,243,630,243,106,240,46,233,-7,220,-53,199,-92,171,-124,134,-146,89,-160,32,-165,-4,-164,-44,-159,-32,-57,-14,-59,2,-60,48,-52,78,-26,94,16,100,77,100,630,117,603,20,627]],"K":[718,[658,68,619,98,705,72,705,0,421,0,421,72,497,98,494,74,323,336,361,308,231,308,253,337,253,70,235,101,323,72,323,0,36,0,36,72,125,98,110,70,110,631,125,604,36,627,36,699,323,704,323,634,235,604,253,634,253,388,231,411,371,411,334,389,476,629,487,608,403,627,403,699,673,704,673,632,584,604,615,628,442,348,442,385]],"L":[558,[452,212,537,212,537,0,36,0,36,72,126,98,110,70,110,630,126,603,36,627,36,699,333,704,333,632,238,603,253,630,253,81,231,103,449,103,429,80]],"M":[873,[837,632,744,600,764,637,764,70,744,99,837,72,837,0,558,0,558,72,655,100,632,70,632,551,653,550,470,183,380,178,204,552,225,552,225,70,209,97,299,72,299,0,36,0,36,72,129,99,110,70,110,637,129,602,36,627,36,699,285,704,450,321,433,321,606,699,837,704]],"N":[772,[483,699,748,704,748,632,654,601,675,631,675,0,510,0,208,553,228,553,228,70,207,100,302,72,302,0,36,0,36,72,131,100,110,70,110,630,124,604,36,627,36,699,280,704,577,162,556,162,556,631,578,602,483,627]],"O":[732,[352,-12,263,-2,188,28,145,60,109,100,80,148,59,205,46,270,42,343,48,430,66,506,95,570,134,622,182,663,238,692,302,710,373,716,442,710,504,693,559,665,604,626,641,577,669,516,686,446,692,365,687,291,673,223,650,164,617,112,578,68,531,34,477,8,418,-7],[363,98,410,104,452,122,487,155,514,204,532,272,538,359,533,440,516,504,491,550,457,582,416,600,367,606,320,600,278,582,243,550,218,502,201,436,196,348,201,267,216,204,240,156,274,124,315,104]],"P":[610,[303,249,224,249,253,271,253,70,233,98,348,72,348,0,36,0,36,72,132,100,110,70,110,632,135,601,36,627,36,699,256,704,347,704,422,697,483,676,529,642,562,598,581,546,587,487,579,423,556,366,518,317,464,280,392,257],[324,602,231,602,253,624,253,330,224,352,304,352,345,356,379,368,406,388,432,430,441,484,434,533,412,570,375,594]],"Q":[738,[822,-129,775,-156,734,-176,698,-189,662,-193,624,-188,582,-174,534,-148,476,-112,405,-63,319,-1,352,-12,263,-1,187,30,144,62,108,101,80,150,59,206,46,271,42,344,48,430,66,506,95,569,134,622,183,663,240,692,304,710,376,716,446,710,508,693,564,665,610,626,647,577,674,516,691,446,697,366,689,272,666,190,629,121,579,66,518,26,447,0,451,17,504,-15,547,-40,583,-58,614,-70,664,-80,714,-70,771,-42],[196,348,201,268,216,204,240,156,274,124,316,104,365,98,417,105,461,124,496,159,522,209,538,276,543,360,538,439,522,502,498,549,464,581,421,600,369,606,319,599,276,580,242,546,216,496,201,431]],"R":[667,[36,0,36,72,128,98,110,70,110,630,135,600,36,627,36,699,259,704,356,704,429,698,490,682,537,654,571,616,591,568,598,510,592,457,575,411,546,371,506,339,452,317,385,304,386,320,422,316,450,308,473,295,492,278,522,231,602,77,561,102,653,72,653,0,489,0,399,193,382,227,368,252,354,269,336,280,313,285,281,286,229,286,253,306,253,70,234,99,335,72,335,0],[253,350,229,385,312,385,373,392,417,414,443,450,452,500,445,543,424,575,388,595,338,602,229,602,253,624]],"S":[601,[195,527,200,500,215,479,238,461,267,446,338,420,415,392,486,354,515,327,538,294,552,254,557,204,547,136,518,82,474,40,416,10,348,-7,274,-13,166,-2,56,29,61,219,144,219,165,98,152,122,216,100,281,93,349,103,377,116,398,134,412,158,416,186,411,214,397,237,375,255,346,270,275,296,198,322,128,360,98,386,76,418,62,459,57,508,66,573,91,624,131,664,183,693,245,710,314,716,422,705,534,672,523,497,438,497,417,606,433,590,380,606,322,611,259,602,233,592,212,576,199,554]],"T":[612,[149,0,149,72,260,100,234,64,234,623,263,601,100,601,132,629,105,502,20,502,20,704,592,704,592,502,507,502,482,623,512,601,349,601,378,623,378,64,353,100,463,72,463,0]],"U":[742,[434,699,724,704,724,632,635,602,651,638,651,275,649,226,642,180,629,139,611,102,587,68,557,40,520,18,476,2,425,-9,367,-12,292,-7,232,8,186,32,151,62,126,95,110,132,94,204,92,262,92,637,108,603,18,627,18,699,308,704,308,632,221,602,235,637,235,262,238,212,247,166,268,130,286,117,308,106,335,100,369,98,404,100,432,107,455,118,472,132,496,171,506,220,508,275,508,638,521,605,434,627]],"V":[709,[274,-1,62,627,95,602,4,627,4,699,300,704,300,632,202,604,219,639,372,124,352,124,519,631,530,603,439,627,439,699,706,704,706,632,616,605,649,630,426,-1]],"W":[1021,[755,699,1018,704,1018,632,927,606,960,643,779,-1,644,-1,494,531,520,531,364,-1,230,-1,64,631,78,608,4,627,4,699,280,704,280,632,193,604,210,631,323,128,294,129,451,700,583,704,735,131,706,130,834,631,846,605,755,627]],"X":[711,[654,68,612,98,694,72,694,0,399,0,399,72,482,96,485,74,323,300,357,301,193,68,186,99,273,72,273,0,18,0,18,72,100,99,61,66,287,371,286,334,74,630,107,608,30,627,30,699,319,704,319,632,241,608,246,626,392,416,360,423,504,626,511,605,430,627,430,699,681,704,681,632,600,600,635,630,424,345,428,381]],"Y":[648,[173,0,173,72,269,100,250,70,250,277,262,228,55,625,81,603,2,627,2,699,281,704,281,632,192,608,203,633,347,328,320,328,466,627,477,602,385,627,385,699,645,704,645,632,565,608,593,629,382,228,393,277,393,70,373,100,469,72,469,0]],"Z":[623,[34,0,34,95,421,616,436,599,132,599,165,615,142,502,57,502,57,704,577,704,577,609,191,83,186,105,505,105,475,84,495,202,581,202,580,0]],"a":[561,[482,71,463,99,549,72,549,1,374,-8,357,77,323,42,278,12,230,-6,181,-12,122,-2,75,29,52,60,38,100,33,147,39,198,58,238,88,266,129,286,181,297,243,301,342,301,342,356,336,396,320,423,292,438,254,443,209,439,157,427,171,442,158,361,71,361,63,507,128,524,188,536,242,544,291,546,348,542,395,528,433,506,460,474,477,433,482,382],[174,161,178,129,192,106,211,93,236,89,262,93,291,104,348,147,342,123,342,227,266,227,222,223,194,211,179,190]],"b":[589,[249,-12,165,-7,68,8,68,710,90,672,1,698,1,770,208,778,208,448,191,469,229,501,270,526,314,541,361,546,416,538,463,516,502,478,532,425,552,358,558,277,554,217,542,162,522,112,492,70,450,35,396,10,330,-7],[274,88,318,93,353,109,379,135,397,170,408,214,412,266,409,317,399,360,384,396,363,422,337,438,306,443,279,440,251,429,222,411,191,386,208,429,208,66,191,100,235,91]],"c":[516,[273,-12,207,-4,148,20,99,60,61,114,37,182,29,262,35,335,52,395,79,444,114,482,155,511,201,531,250,542,300,546,348,543,397,534,442,521,477,507,473,360,383,360,369,436,342,443,303,446,264,441,232,424,207,398,189,364,178,320,175,270,179,216,191,172,210,137,236,112,268,96,305,91,338,94,373,104,411,120,450,143,497,72,441,35,385,8,329,-7]],"d":[604,[230,-12,175,-4,128,18,88,56,58,109,38,176,32,255,40,345,65,418,107,474,164,514,234,538,318,546,362,544,408,537,382,521,382,686,392,672,310,699,310,770,522,778,522,78,505,98,589,72,589,1,413,-7,398,65,365,36,322,10,277,-7],[284,91,311,95,339,106,368,123,399,148,382,106,382,465,399,433,354,443,314,446,271,441,236,425,210,398,192,363,182,319,178,268,181,218,191,174,207,139,228,112,253,96]],"e":[549,[275,-12,206,-4,147,18,98,56,62,110,39,177,31,257,39,341,64,412,103,469,155,511,219,537,294,546,365,538,421,515,464,478,493,430,510,374,516,310,514,276,510,240,144,240,144,323,390,323,372,310,371,348,364,380,353,408,336,428,313,441,283,445,248,439,220,422,199,396,186,362,178,322,175,277,178,227,188,182,205,144,230,116,265,98,308,92,343,95,382,104,422,120,464,142,511,67,452,32,392,8,333,-7]],"f":[374,[31,0,31,72,111,95,98,80,98,451,111,436,28,436,28,511,114,533,98,512,98,576,104,641,123,694,155,734,197,763,248,780,308,786,366,781,429,767,409,674,370,684,332,687,295,681,264,664,245,634,238,588,238,512,220,529,363,529,360,436,224,436,238,451,238,80,225,95,318,72,318,0]],"g":[574,[260,-242,184,-238,122,-227,74,-209,40,-183,20,-151,13,-111,22,-65,48,-28,90,3,149,28,147,0,112,6,85,20,67,40,61,65,64,84,75,110,97,148,113,174,132,206,134,183,90,211,58,248,38,294,32,348,39,406,60,454,96,494,143,523,202,540,272,546,347,539,410,518,378,524,545,530,545,455,466,439,475,454,498,412,506,357,499,299,477,251,441,210,393,181,334,163,266,157,215,160,166,171,189,185,173,78,152,88,352,88,414,84,465,71,505,49,534,19,551,-19,557,-65,549,-118,524,-162,482,-196,425,-222,350,-237],[272,-144,341,-140,388,-127,414,-106,423,-77,417,-49,399,-30,370,-19,330,-15,156,-15,189,-8,159,-32,141,-57,135,-85,143,-110,168,-129,210,-140],[266,251,309,258,341,277,360,309,367,354,361,398,343,428,313,446,271,452,228,446,197,427,178,396,172,352,178,309,196,277,226,258]],"h":[633,[19,0,19,72,103,96,86,76,86,696,103,674,19,698,19,770,226,778,226,443,194,450,244,493,296,522,349,540,399,546,442,541,480,527,512,503,536,470,552,428,557,376,557,76,544,96,623,72,623,0,357,0,357,72,433,94,417,73,417,346,412,388,395,417,370,434,338,440,310,436,280,425,247,406,216,380,226,401,226,73,213,94,286,72,286,0]],"i":[318,[236,91,303,72,303,0,29,0,29,72,96,91,96,440,29,459,29,531,236,538],[162,616,129,621,102,637,86,662,80,697,86,734,104,760,130,775,163,780,195,775,221,760,238,734,244,698,238,662,220,636,194,621]],"j":[291,[7,-242,-25,-240,-59,-235,-49,-136,-28,-138,-9,-139,33,-134,62,-117,78,-87,83,-41,83,452,96,436,16,459,16,531,223,538,223,1,219,-60,208,-111,189,-153,164,-186,133,-211,96,-228,54,-239],[144,616,111,621,84,637,68,662,62,697,68,734,86,760,112,775,145,780,177,775,203,760,220,734,226,698,220,662,202,636,176,621]],"k":[594,[16,0,16,72,99,96,82,70,82,692,93,676,16,698,16,770,222,778,222,318,199,339,327,339,293,323,383,460,393,445,323,459,323,530,567,538,567,467,483,448,521,469,398,287,400,323,532,74,511,92,587,71,587,0,425,0,298,255,318,246,199,246,222,255,222,70,208,97,286,72,286,0]],"l":[310,[226,91,292,72,292,0,19,0,19,72,86,91,86,679,19,698,19,770,226,778]],"m":[954,[544,453,524,448,574,491,626,522,679,540,729,546,787,536,834,504,858,472,872,429,877,377,877,76,864,96,944,72,944,0,681,0,681,72,754,94,737,73,737,346,732,388,718,417,695,434,667,440,640,436,609,424,577,404,545,377,555,408,557,394,557,382,557,76,544,96,614,72,614,0,360,0,360,72,433,94,417,73,417,346,412,388,397,417,374,434,347,440,320,436,289,425,258,406,227,380,236,401,236,73,223,94,293,72,293,0,29,0,29,72,113,96,96,76,96,457,113,434,29,459,29,531,205,539,223,443,205,450,254,491,306,522,358,540,408,546,452,540,490,524,522,495]],"n":[644,[29,0,29,72,113,96,96,76,96,457,113,434,29,459,29,531,205,539,223,443,205,450,254,493,307,522,360,540,410,546,453,541,490,527,523,504,548,470,563,428,567,375,567,76,554,96,634,72,634,0,367,0,367,72,443,94,427,73,427,345,422,388,406,417,381,434,349,440,321,436,290,425,258,406,227,380,236,401,236,73,223,94,296,72,296,0]],"o":[577,[296,546,369,538,430,515,480,476,517,423,539,356,546,277,538,193,514,122,475,65,422,23,356,-3,278,-12,205,-4,144,19,96,58,60,111,38,178,31,257,39,341,62,412,101,469,153,511,218,537],[289,446,254,441,226,426,204,402,188,366,179,321,176,264,179,208,188,163,203,130,224,106,251,93,285,88,321,93,350,108,372,133,388,169,398,215,401,270,398,325,389,370,373,404,351,427,323,441]],"p":[608,[20,-230,20,-158,105,-130,87,-154,87,453,103,434,20,459,20,531,196,539,212,452,196,460,242,497,288,524,333,540,380,546,434,538,482,516,521,478,552,426,571,359,577,280,569,191,544,118,504,61,452,20,387,-4,313,-12,263,-8,209,1,227,17,227,-154,212,-133,305,-158,305,-230],[295,87,338,92,373,108,398,135,423,192,431,266,428,317,418,360,402,396,382,422,356,438,325,443,298,440,270,429,240,411,210,386,227,423,227,74,210,101,255,90]],"q":[590,[300,-230,300,-155,397,-128,382,-152,382,66,409,74,365,36,322,10,277,-7,230,-12,175,-4,128,18,88,56,58,109,38,176,32,255,36,322,49,379,70,426,114,481,174,518,246,539,330,546,422,540,522,524,522,-152,506,-128,589,-155,589,-230],[284,91,311,95,339,106,368,123,399,148,382,106,382,466,399,433,354,443,314,446,271,441,236,425,210,398,192,363,182,319,178,268,181,218,191,174,207,139,228,112,253,96]],"r":[470,[29,0,29,72,110,95,96,74,96,458,112,434,29,459,29,531,205,539,223,444,205,448,250,490,294,520,340,540,388,546,456,536,447,354,365,354,351,459,360,439,308,431,278,417,249,395,225,368,236,406,236,74,220,95,319,72,319,0]],"s":[493,[183,399,188,378,203,362,226,349,254,338,322,317,388,288,417,268,440,242,455,209,460,167,452,113,428,68,390,33,341,8,282,-7,217,-12,132,-5,41,14,47,165,135,165,146,77,134,94,178,84,220,81,268,88,306,108,316,124,320,143,315,164,300,181,277,194,248,205,182,226,116,255,88,276,65,303,50,338,45,381,52,434,74,476,108,507,152,529,202,542,258,546,345,538,439,517,434,383,345,383,329,462,348,441,304,451,265,454,232,450,206,440,189,422]],"t":[395,[224,-12,182,-7,147,6,120,30,100,62,88,103,84,153,84,459,102,441,6,441,6,516,104,539,84,515,84,651,225,676,225,515,210,534,362,534,360,441,210,441,225,459,225,172,228,135,239,110,256,96,281,91,316,96,359,111,385,34,303,0]],"u":[632,[233,-12,191,-7,154,7,122,32,97,65,82,109,77,163,77,455,90,435,10,459,10,531,217,538,217,186,222,145,238,116,262,100,294,94,322,98,353,108,385,127,417,154,408,129,408,458,421,435,341,459,341,531,548,538,548,74,531,98,614,72,614,1,439,-7,420,91,439,84,389,42,336,12,283,-6]],"v":[544,[322,530,548,538,548,467,491,442,510,463,345,-2,181,-2,36,458,56,442,-4,458,-4,530,241,538,241,467,168,445,178,463,275,106,379,446,322,458]],"w":[833,[623,530,836,538,836,467,774,447,792,462,665,-2,514,-2,406,428,433,427,311,-2,160,-2,42,456,57,443,-4,458,-4,530,232,538,232,467,159,447,174,458,258,82,235,82,354,531,497,539,607,77,586,77,678,455,691,442,623,458]],"x":[569,[10,0,10,71,93,90,59,71,216,288,248,291,409,530,546,538,546,467,461,445,501,467,349,262,319,260,148,0],[292,0,292,72,357,84,349,65,224,242,63,466,91,442,22,458,22,530,270,538,270,467,203,452,213,473,322,315,501,72,477,91,557,72,557,0]],"y":[556,[8,-235,21,-136,50,-139,76,-140,116,-136,148,-122,173,-100,196,-68,216,-27,236,26,231,-21,39,456,52,444,-6,458,-6,530,243,538,243,467,183,451,307,86,273,93,382,446,324,458,324,530,560,538,560,467,497,447,516,459,351,2,329,-53,306,-101,280,-143,252,-178,218,-205,180,-226,137,-238,86,-242]],"z":[504,[470,172,471,0,34,0,34,82,325,467,343,440,100,440,138,470,124,373,39,373,38,534,459,534,459,452,166,56,161,94,394,94,358,56,385,172]],"ä":[561,[482,71,463,99,549,72,549,1,374,-8,357,77,323,42,278,12,230,-6,181,-12,122,-2,75,29,52,60,38,100,33,147,39,198,58,238,88,266,129,286,181,297,243,301,342,301,342,356,336,396,320,423,292,438,254,443,209,439,157,427,171,442,158,361,71,361,63,507,128,524,188,536,242,544,291,546,348,542,395,528,433,506,460,474,477,433,482,382],[174,161,178,129,192,106,211,93,236,89,262,93,291,104,348,147,342,123,342,227,266,227,222,223,194,211,179,190],[387,624,358,629,336,644,322,667,318,698,322,729,338,753,360,768,387,773,416,768,439,753,453,729,458,698,453,667,438,644,415,629],[167,624,138,629,117,644,103,667,98,698,102,729,118,753,140,768,167,773,196,768,219,753,233,729,238,698,233,667,217,644,194,629]],"ö":[577,[296,546,369,538,430,515,480,476,517,423,539,356,546,277,538,193,514,122,475,65,422,23,356,-3,278,-12,205,-4,144,19,96,58,60,111,38,178,31,257,39,341,62,412,101,469,153,511,218,537],[289,446,254,441,226,426,204,402,188,366,179,321,176,264,179,208,188,163,203,130,224,106,251,93,285,88,321,93,350,108,372,133,388,169,398,215,401,270,398,325,389,370,373,404,351,427,323,441],[397,624,368,629,346,644,332,667,328,698,332,729,348,753,370,768,397,773,426,768,449,753,463,729,468,698,463,667,448,644,425,629],[177,624,148,629,127,644,113,667,108,698,112,729,128,753,150,768,177,773,206,768,229,753,243,729,248,698,243,667,227,644,204,629]],"ü":[632,[233,-12,191,-7,154,7,122,32,97,65,82,109,77,163,77,455,90,435,10,459,10,531,217,538,217,186,222,145,238,116,262,100,294,94,322,98,353,108,385,127,417,154,408,129,408,458,421,435,341,459,341,531,548,538,548,74,531,98,614,72,614,1,439,-7,420,91,439,84,389,42,336,12,283,-6],[415,624,386,629,364,644,350,667,346,698,350,729,366,753,388,768,415,773,444,768,467,753,481,729,486,698,481,667,466,644,443,629],[195,624,166,629,145,644,131,667,126,698,130,729,146,753,168,768,195,773,224,768,247,753,261,729,266,698,261,667,245,644,222,629]],"Ä":[713,[661,67,624,100,710,72,710,0,423,0,423,72,510,97,496,77,456,207,478,189,214,189,231,206,192,92,264,72,264,0,3,0,3,72,86,98,54,70,290,702,437,706],[250,269,240,288,455,288,441,266,337,627,370,627],[472,762,443,767,421,782,408,805,403,836,407,867,422,891,445,906,472,911,502,906,524,891,538,867,543,836,538,805,522,782,500,767],[252,762,224,767,202,782,188,805,183,836,187,867,202,891,225,906,252,911,282,906,304,891,318,867,323,836,318,805,302,782,279,767]],"Ö":[732,[352,-12,263,-2,188,28,145,60,109,100,80,148,59,205,46,270,42,343,48,430,66,506,95,570,134,622,182,663,238,692,302,710,373,716,442,710,504,693,559,665,604,626,641,577,669,516,686,446,692,365,687,291,673,223,650,164,617,112,578,68,531,34,477,8,418,-7],[363,98,410,104,452,122,487,155,514,204,532,272,538,359,533,440,516,504,491,550,457,582,416,600,367,606,320,600,278,582,243,550,218,502,201,436,196,348,201,267,216,204,240,156,274,124,315,104],[479,762,450,767,428,782,414,805,410,836,414,867,430,891,452,906,479,911,508,906,531,891,545,867,550,836,545,805,530,782,507,767],[259,762,230,767,209,782,195,805,190,836,194,867,210,891,232,906,259,911,288,906,311,891,325,867,330,836,325,805,309,782,286,767]],"Ü":[742,[434,699,724,704,724,632,635,602,651,638,651,275,649,226,642,180,629,139,611,102,587,68,557,40,520,18,476,2,425,-9,367,-12,292,-7,232,8,186,32,151,62,126,95,110,132,94,204,92,262,92,637,108,603,18,627,18,699,308,704,308,632,221,602,235,637,235,262,238,212,247,166,268,130,286,117,308,106,335,100,369,98,404,100,432,107,455,118,472,132,496,171,506,220,508,275,508,638,521,605,434,627],[482,762,453,767,431,782,418,805,413,836,417,867,432,891,455,906,482,911,512,906,534,891,548,867,553,836,548,805,532,782,510,767],[262,762,234,767,212,782,198,805,193,836,197,867,212,891,235,906,262,911,292,906,314,891,328,867,333,836,328,805,312,782,289,767]],"ß":[697,[453,415,457,394,470,376,514,348,570,320,628,286,652,264,671,236,684,203,688,163,681,108,659,64,625,30,582,6,530,-7,472,-12,394,-5,314,14,321,160,406,160,418,69,402,95,438,82,475,78,515,84,544,106,551,124,554,144,550,168,538,188,494,221,438,251,381,285,357,306,338,331,325,361,321,396,324,429,334,455,368,494,408,526,440,558,451,578,454,603,451,627,440,648,425,664,404,676,379,684,351,687,306,681,270,662,246,629,238,581,238,0,31,0,31,72,116,96,98,74,98,447,116,436,28,436,28,511,114,533,98,513,98,568,103,624,118,670,143,708,174,738,213,760,256,774,304,783,354,786,418,781,475,767,522,743,559,710,582,669,590,618,586,583,576,555,542,513,500,482,466,452,456,435]],"à":[561,[482,71,463,99,549,72,549,1,374,-8,357,77,323,42,278,12,230,-6,181,-12,122,-2,75,29,52,60,38,100,33,147,39,198,58,238,88,266,129,286,181,297,243,301,342,301,342,356,336,396,320,423,292,438,254,443,209,439,157,427,171,442,158,361,71,361,63,507,128,524,188,536,242,544,291,546,348,542,395,528,433,506,460,474,477,433,482,382],[174,161,178,129,192,106,211,93,236,89,262,93,291,104,348,147,342,123,342,227,266,227,222,223,194,211,179,190],[213,839,421,678,368,606,140,741]],"è":[550,[275,-12,206,-4,147,18,98,56,62,110,39,177,31,257,39,341,64,412,103,469,155,511,219,537,294,546,365,538,421,515,464,478,493,430,510,374,516,310,514,276,510,240,144,240,144,323,390,323,372,310,371,348,364,380,353,408,336,428,313,441,283,445,248,439,220,422,199,396,186,362,178,322,175,277,178,227,188,182,205,144,230,116,265,98,308,92,343,95,382,104,422,120,464,142,511,67,452,32,392,8,333,-7],[219,839,427,678,374,606,146,741]],"é":[550,[275,-12,206,-4,147,18,98,56,62,110,39,177,31,257,39,341,64,412,103,469,155,511,219,537,294,546,365,538,421,515,464,478,493,430,510,374,516,310,514,276,510,240,144,240,144,323,390,323,372,310,371,348,364,380,353,408,336,428,313,441,283,445,248,439,220,422,199,396,186,362,178,322,175,277,178,227,188,182,205,144,230,116,265,98,308,92,343,95,382,104,422,120,464,142,511,67,452,32,392,8,333,-7],[215,606,166,674,374,836,445,740]],"ì":[318,[236,91,303,72,303,0,29,0,29,72,96,91,96,440,29,459,29,531,236,538],[90,839,298,678,245,606,17,741]],"ò":[577,[296,546,369,538,430,515,480,476,517,423,539,356,546,277,538,193,514,122,475,65,422,23,356,-3,278,-12,205,-4,144,19,96,58,60,111,38,178,31,257,39,341,62,412,101,469,153,511,218,537],[289,446,254,441,226,426,204,402,188,366,179,321,176,264,179,208,188,163,203,130,224,106,251,93,285,88,321,93,350,108,372,133,388,169,398,215,401,270,398,325,389,370,373,404,351,427,323,441],[223,839,431,678,378,606,150,741]],"ù":[632,[233,-12,191,-7,154,7,122,32,97,65,82,109,77,163,77,455,90,435,10,459,10,531,217,538,217,186,222,145,238,116,262,100,294,94,322,98,353,108,385,127,417,154,408,129,408,458,421,435,341,459,341,531,548,538,548,74,531,98,614,72,614,1,439,-7,420,91,439,84,389,42,336,12,283,-6],[241,839,449,678,396,606,168,741]],"È":[609,[474,188,559,188,557,0,36,0,36,72,129,99,110,70,110,630,128,602,36,627,36,699,250,704,546,704,546,524,461,524,441,621,468,601,231,601,253,623,253,386,231,408,468,408,468,309,231,309,253,334,253,81,231,103,480,103,453,81],[419,753,173,851,228,957,457,829]],"0":[635,[313,-12,254,-8,203,6,160,28,124,59,95,99,74,148,58,205,49,271,46,346,49,423,59,491,74,550,97,601,127,642,164,674,210,698,264,711,326,716,387,712,439,699,482,677,516,647,544,607,564,560,582,471,588,364,585,286,575,217,559,157,536,106,507,63,470,30,426,7,374,-7],[316,97,358,104,390,125,412,161,428,212,436,277,439,358,437,438,429,501,414,549,392,582,361,601,321,607,278,600,245,579,221,544,206,494,197,430,194,350,197,272,206,208,221,159,244,124,276,104]],"1":[432,[323,64,296,101,427,72,427,0,52,0,52,72,208,99,180,64,180,586,219,584,53,492,7,579,204,708,323,708]],"2":[563,[35,0,35,120,106,180,169,233,222,281,285,345,329,402,355,455,364,507,356,552,331,584,294,603,247,609,195,604,137,588,153,612,135,499,50,499,39,678,160,706,271,716,338,711,397,697,446,672,483,636,506,588,514,527,505,456,477,387,432,319,370,250,292,176,200,96,200,112,529,112,529,0]],"3":[576,[253,-12,194,-8,136,2,80,20,26,44,63,144,156,111,202,102,247,99,285,102,318,110,347,125,368,146,382,174,387,209,383,240,372,266,353,286,326,302,291,311,247,314,159,314,159,415,242,415,299,421,340,440,366,472,374,515,365,560,340,590,301,607,253,613,192,607,133,591,152,610,139,506,54,506,46,675,166,706,283,716,347,712,404,698,451,676,488,642,511,597,519,539,514,491,498,451,472,418,437,393,394,375,342,365,337,377,398,368,447,351,484,326,511,293,527,252,532,204,526,152,510,108,484,70,449,40,407,17,360,0,308,-9]],"4":[609,[351,184,387,155,23,155,8,254,326,717,494,704,494,239,459,265,598,265,598,155,459,155,494,184,494,0,351,0],[389,265,354,239,354,636,402,628,120,214,93,265]],"5":[547,[254,-11,180,-5,105,13,28,42,67,142,152,112,194,104,232,101,269,104,301,114,328,131,348,154,360,183,364,218,357,259,338,288,305,308,262,320,207,327,141,329,70,329,84,704,483,704,481,594,185,594,225,619,214,403,177,433,237,433,327,427,398,408,451,378,486,336,507,286,514,226,506,154,480,96,441,49,388,16,325,-4]],"6":[591,[169,284,163,378,254,418,302,430,351,434,407,428,458,410,502,381,536,340,558,288,565,225,556,156,531,97,491,50,439,16,377,-5,307,-12,235,-4,170,21,116,63,74,124,55,176,43,238,39,309,44,390,59,462,83,527,116,583,157,630,206,667,261,694,322,711,389,716,449,712,512,699,502,596,452,604,408,606,337,597,280,572,238,529,209,470,192,395,186,305,189,241,199,188,216,148,239,120,269,104,307,98,353,106,388,129,410,167,417,219,413,254,402,283,385,305,362,321,335,331,305,334,272,331,237,322,202,306]],"7":[538,[525,603,266,0,107,0,377,612,397,591,99,591,130,612,105,492,19,492,19,704,525,704]],"8":[602,[289,-12,242,-9,196,0,154,15,116,36,84,64,60,96,44,135,39,179,42,215,52,248,69,278,91,304,149,346,220,370,303,329,256,312,216,284,188,247,180,224,177,199,181,168,192,142,211,120,236,104,265,93,298,90,333,94,363,104,388,120,406,142,418,168,422,196,417,228,402,253,380,274,350,291,279,320,202,348,130,386,101,410,78,440,64,476,59,521,68,581,94,630,136,668,188,694,247,711,309,716,369,711,425,696,474,671,512,636,537,590,545,534,542,501,532,471,517,445,497,423,444,389,378,366,277,410,330,422,371,446,398,480,408,523,404,551,394,574,378,592,356,604,303,615,251,605,229,593,212,576,201,554,197,527,202,497,217,472,240,453,269,436,340,408,418,380,490,342,519,316,542,286,556,248,561,203,555,153,538,110,511,72,476,42,435,19,388,2,339,-8]],"9":[591,[421,421,428,326,338,285,289,273,239,269,180,275,129,294,86,324,54,365,34,416,26,477,34,547,60,606,99,653,152,688,214,709,284,716,356,708,420,684,475,641,516,580,536,528,548,466,552,394,547,315,533,243,508,178,476,122,435,75,386,38,331,10,269,-6,201,-12,142,-8,79,5,89,107,139,100,182,97,254,106,311,132,353,174,382,234,399,309,405,399,402,463,392,515,376,555,352,583,322,600,284,606,238,598,204,574,181,537,174,486,178,450,188,420,206,397,228,381,255,371,285,368,319,371,354,382,388,398]],"-":[446,[380,346,380,240,66,240,66,346]],"–":[606,[545,346,545,240,61,240,61,346]],"'":[251,[84,503,63,774,188,774,168,503]],"’":[225,[46,718,52,750,68,772,91,786,117,790,144,785,168,770,185,745,191,709,184,666,165,614,129,553,72,485,25,516,50,561,65,594,76,629,68,656,53,682]],"·":[233,[37,325,43,357,60,382,86,398,116,403,149,398,174,382,191,357,196,325,190,293,172,268,146,252,116,247,84,252,58,268,42,293]],".":[233,[37,68,43,100,60,124,86,141,116,146,149,141,174,124,191,100,196,68,190,36,172,12,146,-5,116,-10,84,-5,58,12,42,36]],",":[244,[30,-141,57,-97,74,-64,85,-28,75,2,58,29,51,46,49,68,55,102,74,126,100,141,129,146,166,137,196,109,204,87,207,60,200,14,179,-42,140,-105,81,-176]],"&":[672,[307,-12,240,-6,179,10,128,38,90,76,65,127,57,189,62,235,78,277,104,314,141,344,190,367,249,380,253,364,200,374,155,392,120,418,95,451,80,488,75,530,84,590,110,637,150,672,200,697,259,711,323,716,431,706,538,676,529,518,441,518,422,610,448,592,390,606,335,611,288,606,252,589,228,560,220,517,229,476,256,445,296,426,345,420,646,420,646,345,563,321,577,346,577,225,569,155,544,96,503,49,450,16,384,-5],[323,98,371,106,408,128,431,165,439,216,439,337,464,318,332,318,292,314,260,304,235,286,217,264,206,238,203,209,211,163,236,128,275,105]],"!":[321,[109,240,87,704,235,704,213,247],[81,68,87,100,105,124,131,141,161,146,194,141,219,124,235,100,240,68,234,36,216,12,191,-5,161,-10,128,-5,102,12,86,36]],":":[233,[37,68,43,100,60,124,86,141,116,146,149,141,174,124,191,100,196,68,190,36,172,12,146,-5,116,-10,84,-5,58,12,42,36],[37,403,43,435,60,460,86,476,116,481,149,476,174,460,191,435,196,403,190,371,172,346,146,330,116,325,84,330,58,346,42,371]],"/":[339,[348,808,89,-85,-9,-85,249,808]]}},"marca":{"alto":700,"L":{" ":[194],"A":[493,[295,103,180,103,154,0,-7,0,224,700,403,700,461,0,297,0],[290,231,283,464,277,464,216,231]],"B":[463,[222,0,15,0,100,700,283,700,339,696,387,682,426,660,454,629,471,589,477,540,475,506,461,448,435,401,393,361,426,324,445,282,451,231,450,218,449,199,436,140,412,91,376,52,330,23,279,6],[227,420,250,420,278,426,298,442,312,469,316,505,313,528,304,544,288,555,267,558,244,558],[292,238,289,264,280,284,266,297,247,301,213,301,193,143,227,143,253,149,274,168,287,198]],"C":[456,[29,164,31,197,69,504,82,562,106,612,142,653,187,684,238,702,296,708,348,703,392,688,428,662,455,628,472,587,477,538,476,524,474,484,310,476,316,516,315,537,308,552,296,563,279,566,262,563,247,552,236,537,231,516,190,183,191,163,198,148,209,137,226,134,244,137,258,148,269,163,275,183,279,225,442,217,424,139,399,89,364,48,319,17,267,-2,209,-8,157,-3,113,12,77,38,50,72,34,114]],"D":[465,[100,700,297,700,350,695,395,680,432,655,459,621,476,580,481,532,479,503,441,197,428,142,403,94,368,54,322,24,270,6,211,0,15,0],[225,143,245,148,262,162,275,182,282,208,316,492,317,506,314,528,306,544,292,554,275,558,244,558,193,142]],"E":[428,[244,558,227,422,351,422,332,279,210,279,193,142,404,142,388,0,15,0,100,700,474,700,455,558]],"F":[414,[244,558,227,422,351,422,332,279,210,279,176,0,15,0,100,700,474,700,455,558]],"G":[459,[28,158,28,170,30,189,70,512,82,568,106,616,142,655,187,684,238,702,296,708,348,703,392,688,429,663,456,629,473,589,478,541,478,529,476,510,469,461,308,461,315,512,316,522,314,540,306,554,294,563,279,566,262,562,247,551,236,534,231,512,191,188,190,177,192,159,200,146,212,137,226,134,244,138,258,149,269,166,275,188,284,257,243,257,258,387,460,387,436,189,424,133,399,85,364,46,319,16,267,-2,209,-8,157,-3,113,12,76,36,50,70,33,110]],"H":[469,[502,700,417,0,256,0,290,279,210,279,176,0,15,0,100,700,261,700,227,422,307,422,341,700]],"I":[228,[100,700,261,700,176,0,15,0]],"J":[448,[12,158,12,169,14,186,23,263,184,263,174,174,189,129,226,138,240,148,251,164,256,184,319,700,480,700,418,186,405,132,380,85,344,46,300,16,249,-2,191,-8,140,-3,97,12,60,37,34,70,17,111]],"K":[490,[100,700,261,700,230,447,368,691,383,700,543,700,356,388,463,0,291,0,229,251,200,204,176,0,15,0]],"L":[423,[100,700,261,700,193,142,408,142,389,0,15,0]],"M":[541,[431,700,577,700,492,0,331,0,387,454,289,310,226,454,171,0,10,0,95,700,254,700,318,541,416,692]],"N":[506,[538,700,453,0,277,0,221,358,216,358,174,0,15,0,100,700,275,700,331,340,337,341,379,700]],"O":[464,[29,166,31,199,68,501,82,560,106,610,142,652,188,683,240,702,299,708,352,703,397,687,434,661,461,626,478,583,483,533,482,520,481,501,443,199,430,140,405,90,368,48,323,17,270,-2,211,-8,158,-3,114,13,78,38,51,73,34,116],[282,192,320,508,321,521,315,560,282,566,263,562,247,550,236,532,230,508,191,192,190,181,192,161,204,138,229,134,248,138,264,150,276,168]],"P":[459,[486,518,484,481,471,422,448,371,414,328,373,297,327,277,275,271,207,271,174,0,13,0,98,700,320,700,367,695,408,678,441,650,466,614,481,570],[323,496,320,522,310,542,294,554,274,558,243,558,222,399,255,399,282,405,304,424,318,455]],"Q":[453,[471,529,470,508,469,493,434,207,418,141,388,84,345,39,287,6,276,-92,115,-92,126,7,84,35,54,72,36,119,30,173,30,186,32,207,67,493,81,553,105,605,141,649,186,682,237,701,294,708,345,703,388,686,424,660,450,623,466,580],[191,189,190,178,192,160,199,146,210,137,223,134,240,138,255,150,266,167,271,189,310,511,311,522,309,540,302,554,290,563,276,566,260,562,246,550,236,533,231,511]],"R":[467,[234,275,209,274,176,0,15,0,100,700,321,700,369,695,409,678,442,651,467,615,482,571,487,520,485,483,473,430,452,382,424,342,385,308,434,0,268,0],[225,406,257,406,284,412,306,430,320,460,325,498,322,524,312,542,296,554,276,558,244,558]],"S":[441,[26,151,28,178,32,221,193,221,188,186,187,176,189,159,196,146,207,137,221,134,239,138,254,150,264,167,267,190,263,209,252,227,229,250,192,281,154,313,125,340,102,368,82,402,68,441,63,485,70,546,92,601,126,646,172,680,226,701,287,708,337,703,380,688,416,662,443,629,459,588,464,541,462,512,458,476,298,476,304,516,303,536,288,570,251,562,236,549,226,530,223,506,227,485,238,466,260,442,295,412,340,373,372,342,412,286,424,253,428,216,428,205,426,188,413,132,389,84,354,45,309,16,259,-2,203,-8,152,-3,109,11,74,36,47,68,31,106]],"T":[470,[500,558,363,558,294,0,133,0,202,558,70,558,86,700,516,700]],"U":[466,[35,169,37,204,97,700,258,700,196,188,195,177,197,159,204,146,216,137,230,134,247,138,262,149,272,166,277,188,340,700,501,700,440,204,426,144,402,93,366,50,321,18,270,-2,212,-8,161,-3,118,13,82,40,56,76,40,119]],"V":[490,[82,700,256,700,263,290,268,290,372,700,541,700,312,0,139,0]],"W":[685,[81,700,248,700,251,360,257,360,344,700,479,700,487,360,492,360,576,700,738,700,523,0,377,0,370,353,364,353,277,0,132,0]],"X":[475,[176,349,82,700,247,700,283,515,358,690,372,700,526,700,346,350,440,0,278,0,241,182,159,0,-3,0]],"Y":[477,[170,261,82,700,251,700,275,455,355,689,369,700,528,700,332,266,331,260,298,2,137,2]],"Z":[406,[14,143,268,558,64,558,83,700,454,700,437,559,181,142,387,142,368,0,-3,0]],"a":[439,[455,517,392,0,230,0,237,46,204,13,173,-3,136,-8,86,0,50,24,28,65,21,121,24,165,47,352,60,414,82,463,113,497,153,518,201,525,237,520,265,504,289,470,294,517],[253,178,273,349,265,374,228,390,207,339,187,178,187,160,192,146,201,137,213,134,228,137,240,146,249,160]],"b":[439,[443,396,440,352,417,165,404,103,382,54,351,20,312,-1,263,-8,229,-3,201,11,175,39,169,0,9,0,94,700,255,700,229,480,282,516,328,525,378,517,414,493,436,452],[270,374,251,383,236,380,224,371,211,339,191,168,199,144,237,126,258,178,278,349]],"c":[432,[22,138,24,165,47,352,59,401,81,442,114,478,157,504,206,520,263,525,314,521,357,507,392,486,418,456,433,421,438,380,436,355,433,322,282,315,272,327,274,342,268,371,258,380,246,383,232,380,220,370,207,339,187,178,187,160,192,146,202,137,215,134,229,137,240,146,253,176,255,191,268,203,417,202,413,163,401,114,379,72,346,38,305,12,255,-3,198,-8,146,-4,103,9,68,30,42,60,27,95]],"d":[439,[477,700,392,0,230,0,236,40,188,2,136,-8,86,0,50,24,28,65,21,121,24,165,47,352,60,414,82,463,113,497,153,518,201,525,236,520,263,505,289,475,316,700],[253,178,273,349,265,374,228,390,207,339,187,178,187,160,192,146,201,137,213,134,228,137,240,146,249,160]],"e":[433,[190,213,187,178,187,160,192,146,202,137,215,134,237,143,261,180,413,171,396,108,373,66,342,34,303,10,255,-3,198,-8,146,-4,103,9,68,30,42,60,27,95,22,138,24,165,47,352,59,401,81,442,114,478,157,504,206,520,263,525,314,521,357,507,392,486,418,456,433,420,438,378,436,352,418,213],[207,339,202,303,270,303,274,349,266,374,246,383,232,380,220,370]],"f":[296,[311,402,248,402,198,0,38,0,88,402,45,402,58,517,101,517,106,552,117,602,136,641,162,668,198,687,242,698,296,702,336,701,323,588,294,582,279,572,269,557,258,517,324,517]],"g":[438,[455,517,396,30,382,-40,357,-99,322,-146,272,-181,206,-202,121,-209,100,-208,58,-207,74,-63,110,-65,166,-59,202,-42,223,-11,237,41,187,4,136,-6,86,2,50,26,28,67,21,124,24,167,47,352,60,414,82,463,113,497,153,518,201,525,236,520,264,505,289,474,294,517],[253,180,273,349,265,374,228,390,207,339,187,180,187,162,192,148,201,140,214,137,228,140,240,149]],"h":[441,[442,392,439,349,396,0,235,0,277,350,270,375,234,390,216,356,211,337,170,0,9,0,94,700,255,700,228,481,278,516,325,525,376,516,413,490,435,449]],"i":[216,[83,638,90,677,110,709,141,730,178,737,208,732,232,717,247,694,252,664,245,624,224,592,194,570,156,563,126,568,103,584,88,608],[72,517,233,517,170,0,9,0]],"j":[216,[84,638,91,677,112,709,143,730,180,737,210,732,234,717,249,694,254,664,247,624,226,592,196,570,158,563,128,568,104,584,89,608],[-91,-64,-37,-57,-12,-42,3,-18,11,15,72,517,233,517,172,15,160,-58,143,-112,115,-151,69,-180,26,-193,-29,-200,-109,-202]],"k":[451,[94,700,255,700,216,370,303,508,318,517,475,517,333,320,419,0,253,0,217,190,187,143,170,0,9,0]],"l":[213,[92,700,253,700,168,0,7,0]],"m":[665,[666,391,663,348,620,0,459,0,501,347,494,374,475,383,456,378,443,363,436,337,395,0,234,0,276,347,269,374,234,390,216,356,211,337,170,0,9,0,72,517,222,517,232,505,236,492,278,517,324,525,370,518,404,499,429,463,469,501,506,519,549,525,600,517,637,492,659,450]],"n":[441,[442,392,439,349,396,0,235,0,277,350,270,375,234,390,216,356,211,337,170,0,9,0,72,517,234,517,228,481,278,516,325,525,376,516,413,490,435,449]],"o":[439,[22,138,24,165,47,352,59,401,81,443,114,478,157,504,206,520,264,525,316,521,359,507,394,486,420,456,436,420,441,378,439,352,416,165,404,115,382,73,349,38,307,12,257,-3,199,-8,147,-4,104,9,68,30,43,60,27,95],[257,179,277,348,269,374,247,383,232,380,220,371,211,357,207,339,187,179,188,161,193,147,203,138,216,135,231,138,243,147]],"p":[442,[446,396,443,352,420,165,407,103,385,54,354,20,314,-1,266,-8,231,-3,204,12,178,42,151,-183,-10,-183,75,517,237,517,232,482,284,516,331,525,381,517,417,493,439,452],[214,339,194,168,202,144,240,126,260,178,280,339,280,357,275,371,266,380,254,383,239,380,227,371,218,357]],"q":[442,[455,517,370,-183,209,-183,236,42,203,12,172,-3,136,-8,86,0,50,24,28,65,21,121,24,165,47,352,60,414,82,463,113,497,152,518,201,525,235,520,263,506,289,478,295,517],[253,178,273,349,265,374,228,390,207,339,187,178,187,160,192,146,201,137,213,134,228,137,240,146,249,160]],"r":[326,[365,510,319,347,284,353,252,347,235,338,220,322,204,280,170,1,9,1,72,517,234,517,227,465,256,500,284,518,318,524,340,521]],"s":[413,[15,130,17,168,169,168,172,129,204,115,228,124,237,149,233,163,221,174,201,184,173,195,154,201,112,221,78,250,55,288,47,338,48,361,60,408,81,448,113,481,153,505,198,520,250,525,298,521,338,507,372,485,396,455,411,420,416,378,413,341,269,341,260,386,219,404,202,356,207,339,220,325,269,303,322,281,364,254,391,217,400,168,394,118,374,76,342,40,299,13,248,-3,190,-8,140,-4,97,9,62,30,36,57,20,91]],"t":[290,[240,402,213,183,212,172,214,158,220,148,261,140,243,0,188,0,127,5,84,20,64,36,52,61,48,93,50,117,86,402,38,402,51,517,99,517,116,645,270,645,253,517,319,517,306,402]],"u":[441,[457,517,394,0,244,0,234,12,230,26,212,10,192,0,142,-8,94,0,56,22,30,60,22,115,22,126,24,143,70,517,231,517,189,168,196,143,215,135,235,140,248,155,255,181,296,517]],"v":[442,[55,518,229,518,231,258,236,258,302,518,477,516,291,0,113,0]],"w":[615,[55,518,210,518,211,257,217,257,284,518,422,518,426,257,432,257,498,518,649,516,477,0,321,0,316,225,310,225,251,0,101,0]],"x":[448,[137,259,52,517,227,517,255,408,305,508,320,517,484,517,336,259,421,0,246,0,218,111,168,9,153,0,-11,0]],"y":[429,[1,-64,55,-60,86,-51,105,-33,115,-1,51,518,224,518,223,244,229,245,293,518,465,516,272,-10,243,-76,214,-124,181,-157,136,-180,76,-194,-14,-200]],"z":[366,[12,151,180,367,45,367,62,517,390,517,372,367,195,150,354,150,334,0,-6,0]],"ä":[443,[455,517,392,0,230,0,237,46,204,13,173,-3,136,-8,86,0,50,24,28,65,21,121,24,165,47,352,60,414,82,463,113,497,153,518,201,525,237,520,265,504,289,470,294,517],[253,178,273,349,265,374,228,390,207,339,187,178,187,160,192,146,201,137,213,134,228,137,240,146,249,160],[292,638,299,677,320,709,351,730,388,737,418,732,442,717,457,694,462,663,455,624,434,592,403,570,367,563,336,568,312,584,297,608],[101,638,108,677,129,709,160,730,197,737,228,732,251,717,266,694,271,663,264,624,243,592,212,570,176,563,145,568,122,584,106,608]],"ö":[439,[22,138,24,165,47,352,59,401,81,443,114,478,157,504,206,520,264,525,316,521,359,507,394,486,420,456,436,420,441,378,439,352,416,165,404,115,382,73,349,38,307,12,257,-3,199,-8,147,-4,104,9,68,30,43,60,27,95],[257,179,277,348,269,374,247,383,232,380,220,371,211,357,207,339,187,179,188,161,193,147,203,138,216,135,231,138,243,147],[290,638,297,677,318,709,349,730,386,737,416,732,440,717,455,694,460,663,453,624,432,592,401,570,365,563,334,568,310,584,295,608],[99,638,106,677,127,709,158,730,195,737,226,732,249,717,264,694,269,663,262,624,241,592,210,570,174,563,143,568,120,584,104,608]],"ü":[441,[457,517,394,0,244,0,234,12,230,26,212,10,192,0,142,-8,94,0,56,22,30,60,22,115,22,126,24,143,70,517,231,517,189,168,196,143,215,135,235,140,248,155,255,181,296,517],[289,638,296,677,317,709,348,730,385,737,416,732,439,717,454,694,459,663,452,624,431,592,400,570,364,563,333,568,310,584,294,608],[98,638,105,677,126,709,157,730,194,737,224,732,248,717,263,694,268,663,261,624,240,592,209,570,173,563,142,568,118,584,103,608]],"Ä":[493,[295,103,180,103,154,0,-7,0,224,700,403,700,461,0,297,0],[290,231,283,464,277,464,216,231],[339,821,346,860,367,892,398,913,435,920,466,915,489,900,504,876,509,846,502,807,481,775,450,753,414,746,383,751,360,767,344,791],[148,821,155,860,176,892,207,913,244,920,274,915,298,900,313,876,318,846,311,807,290,775,259,753,223,746,192,751,168,767,153,791]],"Ö":[464,[29,166,31,199,68,501,82,560,106,610,142,652,188,683,240,702,299,708,352,703,397,687,434,661,461,626,478,583,483,533,482,520,481,501,443,199,430,140,405,90,368,48,323,17,270,-2,211,-8,158,-3,114,13,78,38,51,73,34,116],[282,192,320,508,321,521,315,560,282,566,263,562,247,550,236,532,230,508,191,192,190,181,192,161,204,138,229,134,248,138,264,150,276,168],[325,821,332,860,353,892,384,913,421,920,452,915,475,900,490,876,495,846,488,807,467,775,436,753,400,746,369,751,346,767,330,791],[134,821,141,860,162,892,193,913,230,920,260,915,284,900,299,876,304,846,297,807,276,775,245,753,209,746,178,751,154,767,139,791]],"Ü":[466,[35,169,37,204,97,700,258,700,196,188,195,177,197,159,204,146,216,137,230,134,247,138,262,149,272,166,277,188,340,700,501,700,440,204,426,144,402,93,366,50,321,18,270,-2,212,-8,161,-3,118,13,82,40,56,76,40,119],[326,821,333,860,354,892,385,913,422,920,452,915,476,900,491,876,496,846,489,807,468,775,437,753,401,746,370,751,346,767,331,791],[135,821,142,860,163,892,194,913,231,920,262,915,285,900,300,876,305,846,298,807,277,775,246,753,210,746,179,751,156,767,140,791]],"ß":[457,[67,475,81,544,105,601,138,648,181,681,232,701,290,708,342,703,386,689,421,664,447,632,463,592,468,546,466,517,453,462,427,418,385,381,418,346,436,302,442,247,442,225,440,209,427,148,402,97,366,55,321,24,267,6,195,-1,213,136,252,152,270,174,283,208,287,250,284,276,276,296,262,308,237,315,252,441,278,447,294,463,304,488,307,521,305,540,298,555,288,564,274,567,258,563,246,550,237,530,231,502,170,0,9,1]],"à":[443,[455,517,392,0,230,0,237,46,204,13,173,-3,136,-8,86,0,50,24,28,65,21,121,24,165,47,352,60,414,82,463,113,497,153,518,201,525,237,520,265,504,289,470,294,517],[253,178,273,349,265,374,228,390,207,339,187,178,187,160,192,146,201,137,213,134,228,137,240,146,249,160],[216,578,140,700,276,700,331,578]],"è":[433,[190,213,187,178,187,160,192,146,202,137,215,134,237,143,261,180,413,171,396,108,373,66,342,34,303,10,255,-3,198,-8,146,-4,103,9,68,30,42,60,27,95,22,138,24,165,47,352,59,401,81,442,114,478,157,504,206,520,263,525,314,521,357,507,392,486,418,456,433,420,438,378,436,352,418,213],[207,339,202,303,270,303,274,349,266,374,246,383,232,380,220,370],[211,578,135,700,271,700,326,578]],"é":[433,[190,213,187,178,187,160,192,146,202,137,215,134,237,143,261,180,413,171,396,108,373,66,342,34,303,10,255,-3,198,-8,146,-4,103,9,68,30,42,60,27,95,22,138,24,165,47,352,59,401,81,442,114,478,157,504,206,520,263,525,314,521,357,507,392,486,418,456,433,420,438,378,436,352,418,213],[207,339,202,303,270,303,274,349,266,374,246,383,232,380,220,370],[271,692,286,700,412,700,305,578,192,578]],"ì":[191,[59,517,220,517,158,0,-3,0],[90,578,14,700,150,700,205,578]],"ò":[439,[22,138,24,165,47,352,59,401,81,443,114,478,157,504,206,520,264,525,316,521,359,507,394,486,420,456,436,420,441,378,439,352,416,165,404,115,382,73,349,38,307,12,257,-3,199,-8,147,-4,104,9,68,30,43,60,27,95],[257,179,277,348,269,374,247,383,232,380,220,371,211,357,207,339,187,179,188,161,193,147,203,138,216,135,231,138,243,147],[214,578,138,700,274,700,329,578]],"ù":[441,[457,517,394,0,244,0,234,12,230,26,212,10,192,0,142,-8,94,0,56,22,30,60,22,115,22,126,24,143,70,517,231,517,189,168,196,143,215,135,235,140,248,155,255,181,296,517],[213,578,137,700,273,700,328,578]],"È":[428,[244,558,227,422,351,422,332,279,210,279,193,142,404,142,388,0,15,0,100,700,474,700,455,558],[238,761,162,883,298,883,353,761]],"0":[443,[25,165,26,178,27,199,64,501,78,560,102,611,138,654,182,686,232,706,289,712,339,707,382,691,417,664,443,629,459,586,464,536,462,501,425,199,412,139,387,88,352,46,307,14,257,-6,200,-12,150,-7,107,9,72,36,46,72,30,115],[263,189,304,524,295,558,285,566,272,569,256,565,242,553,232,534,227,511,186,178,194,144,205,134,218,131,234,135,247,147,257,166]],"1":[285,[325,700,240,0,79,0,146,544,57,539,69,657,80,670,166,700]],"2":[438,[422,142,406,0,2,0,19,143,89,217,151,283,199,337,233,378,261,419,282,456,294,491,298,525,295,548,284,561,250,571,230,536,225,516,219,461,56,461,63,523,79,575,105,619,142,657,187,685,237,702,293,708,341,703,382,688,416,662,442,629,457,588,462,541,462,528,460,509,449,457,432,410,405,363,368,313,341,281,304,241,258,193,209,142]],"3":[432,[418,225,408,160,394,113,371,73,338,38,296,13,250,-3,197,-8,147,-3,103,10,68,34,41,64,24,101,19,143,20,163,22,185,26,228,187,228,184,196,183,177,185,159,191,146,201,138,214,135,229,138,242,146,258,178,267,243,269,265,272,312,264,339,241,349,224,345,195,326,121,417,266,559,81,559,97,700,474,700,458,561,327,424,371,410,400,380,419,337,422,286,421,261]],"4":[493,[484,172,437,172,416,0,255,0,276,172,13,172,26,284,30,298,202,690,216,700,377,700,217,322,293,322,307,425,468,425,454,322,504,322]],"5":[436,[426,220,418,163,405,114,382,72,348,38,305,12,256,-3,200,-8,149,-3,106,10,72,34,46,66,31,107,26,158,29,198,179,198,189,189,189,172,196,144,217,134,236,139,250,152,258,175,261,194,265,220,267,238,268,259,257,304,215,293,201,275,187,264,37,264,89,700,480,700,464,558,234,558,214,406,261,434,306,442,359,433,399,404,424,359,432,299,430,269,429,249]],"6":[437,[427,220,420,165,407,114,383,72,350,38,307,12,258,-3,202,-8,150,-3,107,11,72,34,46,66,32,108,28,158,31,205,69,527,81,579,104,623,138,659,181,686,231,703,287,708,335,703,376,689,411,666,437,635,453,597,458,553,456,527,449,478,289,478,294,526,286,552,269,562,255,559,243,550,229,516,216,412,262,438,301,445,340,441,372,427,398,405,424,358,433,295,432,268,430,250],[265,232,270,285,259,332,216,314,202,284,194,232,188,176,189,158,195,145,205,137,218,134,232,137,243,146,257,177]],"7":[409,[280,558,188,558,182,507,51,507,77,700,468,700,452,565,448,551,219,0,50,0]],"8":[433,[395,335,411,301,419,239,418,226,417,205,408,159,389,114,355,64,310,25,255,0,196,-8,138,0,90,24,53,63,31,114,27,138,26,167,26,189,28,205,38,256,55,299,79,334,117,362,87,392,72,427,64,485,66,516,76,564,94,606,127,651,172,685,226,707,285,714,341,707,389,686,426,653,448,606,457,545,450,482,427,428,402,394,366,364],[222,500,221,479,221,465,228,435,237,427,249,424,262,427,274,436,288,466,292,488,294,499,295,518,295,531,283,581,244,560,229,531],[259,215,261,255,260,273,254,286,245,295,233,298,221,295,210,286,194,254,190,230,188,218,185,177,192,146,201,137,213,134,227,137,238,146,254,180]],"9":[433,[193,-8,145,-3,103,11,68,34,43,65,27,103,22,148,24,174,31,222,191,222,186,175,194,148,211,138,225,141,237,151,251,185,263,286,220,262,179,255,141,259,108,273,82,295,56,342,47,405,48,432,50,452,53,481,56,504,61,535,74,586,97,628,130,662,173,688,222,703,279,708,329,704,372,690,406,668,432,637,448,597,453,549,450,495,411,174,399,122,376,78,342,42,299,14,249,-2],[278,416,285,468,291,524,290,542,285,556,276,564,263,567,249,564,238,555,222,523,219,498,215,468,213,452,210,416,211,399,217,386,226,379,239,376,264,386]],"-":[327,[46,361,333,361,314,219,27,219]],"–":[372,[44,356,376,356,360,215,28,215]],"'":[182,[78,700,238,700,191,466,64,466]],"’":[204,[169,477,155,467,37,467,109,700,271,700]],"·":[228,[46,283,53,322,74,354,105,375,142,382,172,377,196,362,211,338,216,308,209,269,188,237,157,215,121,208,90,213,66,229,51,253]],".":[228,[20,69,27,108,48,140,79,161,116,168,146,163,170,148,185,124,190,94,183,55,162,23,131,1,95,-6,64,-1,40,15,25,39]],",":[216,[45,159,189,159,102,-94,88,-105,-7,-105]],"&":[605,[391,0,368,33,284,0,200,-10,148,-6,104,7,68,28,42,58,26,96,21,141,22,153,23,172,37,231,62,280,99,322,148,362,122,407,107,440,96,493,98,519,110,572,133,618,168,656,210,685,259,702,313,708,364,703,407,688,444,662,472,629,488,588,494,541,485,473,458,418,415,371,355,325,369,303,406,245,472,335,584,264,531,186,484,127,510,89,536,50,567,0],[257,501,261,480,267,466,280,442,318,481,328,500,331,520,329,536,322,548,299,558,282,554,268,542,260,523],[286,146,278,166,273,175,225,244,196,211,187,180,190,160,200,144,218,133,242,132]],"!":[281,[124,700,286,700,213,244,87,244],[47,76,54,114,74,146,105,167,143,174,172,169,196,154,211,131,216,102,209,62,188,30,158,8,121,1,91,6,68,22,52,46]],":":[289,[92,400,99,439,120,471,151,492,188,499,218,494,242,479,257,456,262,425,255,386,234,354,203,332,167,325,136,330,112,346,97,370],[52,76,59,115,80,147,111,168,148,175,178,170,202,155,217,132,222,101,215,62,194,30,163,8,127,1,96,6,72,22,57,46]],"/":[431,[307,690,321,700,471,700,151,0,-8,0]]}},"dritta":{"alto":700,"L":{" ":[200],"A":[456,[305,121,149,121,127,0,11,0,164,700,292,700,445,0,327,0],[288,212,226,549,165,212]],"B":[462,[242,0,54,0,54,700,224,700,283,695,332,679,373,652,403,615,421,568,427,512,419,450,395,401,350,361,387,330,413,292,430,246,435,192,429,135,411,88,382,50,342,22,296,6],[170,404,226,404,262,410,290,429,307,459,313,500,307,542,290,574,262,594,226,600,170,600],[319,208,313,254,296,290,269,312,233,319,170,319,170,101,233,101,269,108,296,129,313,163]],"C":[457,[42,180,42,521,48,574,65,620,94,658,132,686,177,702,230,708,284,702,330,686,368,658,397,620,414,574,420,521,420,509,408,496,303,491,303,529,298,561,283,586,260,602,230,608,201,602,178,586,163,561,158,529,158,171,163,139,178,114,201,98,230,92,260,98,283,114,298,139,303,171,303,209,408,204,420,192,420,180,414,127,397,82,368,44,330,15,284,-2,230,-8,177,-2,132,15,94,44,65,82,48,127]],"D":[472,[54,700,237,700,290,694,336,677,374,648,403,609,420,563,426,509,426,191,420,137,403,91,374,52,336,23,290,6,237,0,54,0],[235,101,265,108,288,128,304,158,310,198,310,502,305,542,290,574,265,593,234,600,170,600,170,100]],"E":[435,[170,600,170,401,315,401,315,300,170,300,170,100,403,100,403,0,54,0,54,700,403,700,403,600]],"F":[415,[170,600,170,401,314,401,314,300,170,300,170,0,54,0,54,700,402,700,402,600]],"G":[462,[42,173,42,527,48,578,65,622,94,658,132,686,177,702,230,708,283,703,329,686,368,658,397,622,414,578,420,526,420,475,304,475,304,528,299,560,284,586,260,602,230,608,200,602,177,586,162,560,157,528,157,172,162,140,177,114,200,98,230,92,260,98,284,114,299,140,304,172,304,273,226,273,226,370,420,370,420,173,414,122,397,78,368,42,329,14,283,-2,230,-8,177,-3,132,14,94,42,65,78,48,122]],"H":[477,[423,700,423,0,307,0,307,300,170,300,170,0,54,0,54,700,170,700,170,401,307,401,307,700]],"I":[224,[54,700,170,700,170,0,54,0]],"J":[443,[17,173,17,259,133,259,133,171,138,139,152,114,174,98,202,92,230,98,252,114,267,139,272,171,272,700,388,700,388,173,382,122,365,78,336,42,299,14,254,-2,202,-8,150,-3,106,14,68,42,40,78,23,122]],"K":[477,[54,700,170,700,170,399,326,691,341,700,455,700,296,401,465,0,341,0,216,305,170,228,170,0,54,0]],"L":[415,[54,700,170,700,170,100,403,100,403,0,54,0]],"M":[538,[383,700,487,700,487,0,371,0,371,496,269,311,167,496,167,0,51,0,51,700,155,700,170,692,270,516,368,692]],"N":[507,[453,700,453,0,327,0,168,451,169,0,54,0,54,700,178,700,338,252,338,700]],"O":[467,[42,182,42,518,48,572,65,618,94,656,133,685,179,702,233,708,287,702,333,685,372,656,401,618,419,572,425,518,425,182,419,128,401,82,372,44,333,15,287,-2,233,-8,179,-2,133,15,94,44,65,82,48,128],[309,177,309,523,304,557,288,584,264,602,233,608,202,602,178,584,163,557,158,523,158,177,163,143,178,116,202,98,233,92,264,98,288,116,304,143]],"P":[457,[432,495,427,439,411,391,384,350,349,319,308,301,259,295,169,295,169,0,53,0,53,701,253,701,303,694,346,675,382,644,410,602,426,552],[316,492,310,537,294,572,267,594,234,601,169,601,169,386,234,386,267,393,294,414,310,448]],"Q":[455,[413,513,413,187,405,123,380,68,341,27,285,-1,285,-104,169,-104,169,-1,114,28,75,69,50,123,42,187,42,513,48,567,65,614,93,654,131,684,175,702,227,708,279,702,324,684,362,654,390,614,407,567],[297,525,292,558,278,585,255,602,227,608,199,602,177,585,163,558,158,525,158,175,163,142,177,115,199,98,227,92,255,98,278,115,292,142,297,175]],"R":[461,[232,301,170,301,170,0,54,0,54,700,254,700,304,694,348,674,384,644,410,602,427,553,433,496,427,438,409,389,380,350,338,318,442,0,321,0],[170,391,236,391,269,398,294,419,311,452,317,495,311,538,294,572,269,593,236,600,170,600]],"S":[434,[34,173,34,211,149,211,149,179,154,144,168,116,191,98,219,92,247,98,270,114,285,141,290,174,287,198,279,219,248,255,222,276,184,304,139,338,104,368,76,399,52,436,37,478,32,527,38,579,54,623,82,659,119,686,163,703,214,708,266,702,310,685,348,656,376,618,393,573,399,520,399,484,285,484,285,522,280,557,266,584,243,602,214,608,187,603,165,586,151,561,146,527,151,494,166,466,197,436,247,397,300,356,339,324,366,294,387,261,400,224,404,180,398,127,381,82,353,44,315,15,271,-2,219,-8,167,-2,123,14,85,42,57,79,40,122]],"T":[452,[425,600,281,600,281,0,165,0,165,600,28,600,28,700,425,700]],"U":[478,[50,194,50,700,166,700,166,182,171,146,186,117,209,98,239,92,269,98,292,117,307,146,312,182,312,700,428,700,428,194,422,137,405,88,376,48,338,17,292,-2,239,-8,186,-2,140,17,102,48,73,88,56,137]],"V":[471,[25,700,150,700,238,190,324,700,446,700,297,0,173,0]],"W":[665,[21,700,141,700,216,253,284,700,386,700,459,253,527,700,644,700,513,0,406,0,337,436,331,436,267,0,159,0]],"X":[460,[169,350,25,700,144,700,231,465,317,700,435,700,291,350,435,0,317,0,231,234,144,0,25,0]],"Y":[456,[170,289,25,700,147,700,228,423,309,700,431,700,286,289,286,1,170,1]],"Z":[406,[25,100,255,600,25,600,25,700,377,700,377,600,147,100,377,100,377,0,25,0]],"a":[434,[397,352,397,0,281,0,281,38,248,10,214,-3,173,-8,119,0,72,24,48,52,34,92,29,143,35,197,52,240,82,271,121,292,168,305,224,309,281,309,281,340,276,372,263,398,243,414,218,419,199,416,183,406,172,390,163,357,43,357,53,411,71,448,98,478,153,509,220,519,269,514,312,499,348,473,375,439,392,399],[281,160,281,222,224,222,193,217,169,204,153,181,148,150,152,123,164,104,182,92,205,88,233,93,258,107,275,130]],"b":[437,[399,357,399,154,390,88,362,36,334,12,299,-3,258,-8,208,1,168,27,162,12,150,0,46,0,46,700,162,700,162,481,212,511,258,519,299,514,333,500,362,476,382,444,395,404],[222,419,200,415,182,404,169,385,162,362,162,149,169,126,182,108,200,96,222,92,247,97,267,112,280,134,284,163,284,348,280,377,267,400,247,414]],"c":[422,[38,155,38,357,43,403,59,442,86,474,121,499,164,514,215,519,266,514,309,500,345,476,372,444,388,407,393,365,393,351,390,342,381,339,289,335,280,338,277,347,277,357,273,380,260,400,240,414,215,419,190,414,171,399,158,376,154,348,154,163,158,135,171,112,190,97,215,92,240,97,260,110,273,131,277,155,277,165,280,174,289,177,393,176,393,146,388,103,372,66,345,34,309,11,266,-3,215,-8,164,-3,121,12,86,36,59,69,43,108]],"d":[437,[391,700,391,0,287,0,278,4,269,27,228,1,179,-8,138,-3,103,12,75,36,47,88,38,154,38,357,42,404,55,444,76,476,104,500,138,514,179,519,226,510,275,479,275,700],[275,149,275,362,268,385,255,404,237,415,215,419,190,414,170,400,157,377,153,348,153,163,157,134,170,112,190,97,215,92,237,96,255,108,268,126]],"e":[426,[154,213,154,163,158,135,171,112,190,97,215,92,236,96,254,106,268,123,280,154,392,149,380,94,363,58,338,30,305,9,264,-4,215,-8,164,-3,121,11,86,36,59,68,43,108,38,154,38,357,43,403,59,442,86,474,121,499,164,514,215,519,266,514,309,499,344,474,371,442,387,402,392,357,392,213],[154,348,154,298,277,298,277,348,273,377,260,400,240,414,215,419,190,414,171,399,158,376]],"f":[291,[265,428,186,428,186,0,71,0,71,428,22,428,22,511,71,511,71,541,76,595,89,637,112,668,145,688,188,700,263,705,261,615,218,607,200,592,190,569,186,536,186,511,265,511]],"g":[431,[391,511,391,19,386,-48,369,-103,342,-148,301,-180,242,-200,167,-206,122,-205,122,-105,185,-101,222,-90,248,-72,264,-46,272,-12,276,49,244,18,213,4,175,-1,134,4,100,18,73,42,47,94,38,161,38,357,42,405,54,444,74,476,101,500,134,514,175,519,213,514,244,500,275,470,275,511],[275,169,275,348,271,377,258,400,239,414,215,419,190,414,171,399,158,376,154,348,154,169,158,141,171,118,190,104,215,99,239,104,258,118,271,141]],"h":[439,[397,352,397,0,281,0,281,343,277,375,266,399,248,414,223,419,197,414,178,398,166,373,162,340,162,0,46,0,46,700,162,700,162,472,196,501,227,515,265,519,305,514,338,500,364,476,382,442,393,401]],"i":[215,[36,652,41,680,56,703,79,718,107,723,135,718,158,703,172,680,177,652,172,624,157,601,134,586,107,581,79,586,56,601,41,624],[50,511,166,511,166,0,50,0]],"j":[211,[33,652,38,680,53,703,76,718,104,723,132,718,154,703,169,680,174,652,169,624,154,601,132,586,104,581,76,586,53,601,38,624],[-47,-108,3,-100,28,-82,41,-54,46,-16,46,511,162,511,162,-16,159,-76,149,-122,128,-158,93,-184,40,-200,-47,-206]],"k":[433,[46,700,162,700,162,322,282,511,404,511,288,335,414,0,294,0,215,243,162,164,162,0,46,0]],"l":[199,[42,700,158,700,158,0,42,0]],"m":[665,[623,347,623,0,508,0,508,339,504,373,493,398,475,414,452,419,427,414,408,398,396,373,392,340,392,0,277,0,277,339,273,373,262,398,244,414,221,419,196,414,177,398,165,373,161,340,161,0,46,0,46,511,149,511,158,508,161,499,167,481,188,498,212,510,261,519,306,512,342,491,373,452,402,486,430,505,460,516,491,519,531,514,564,499,590,474,608,439,619,397]],"n":[439,[397,352,397,0,281,0,281,343,277,375,266,399,248,414,223,419,197,414,178,398,166,373,162,340,162,0,46,0,46,511,162,511,162,472,196,501,227,515,265,519,305,514,338,500,364,476,382,442,393,401]],"o":[432,[38,155,38,356,43,402,59,442,86,474,122,499,165,514,216,519,267,514,311,499,347,474,374,442,390,402,395,356,395,155,390,108,374,69,348,36,312,12,268,-3,216,-8,165,-3,121,12,86,36,59,69,43,108],[279,164,279,348,275,376,262,399,241,414,216,419,191,414,171,400,158,377,154,348,154,164,158,135,171,112,191,98,216,93,241,98,262,112,275,135]],"p":[441,[403,357,403,155,399,107,387,67,366,35,338,11,303,-3,262,-8,215,0,166,32,166,-189,50,-189,50,511,154,511,166,499,174,487,214,511,262,519,303,514,338,500,366,476,387,443,399,404],[226,420,202,415,182,400,170,377,166,348,166,163,170,134,182,112,202,97,226,92,251,97,271,112,284,134,288,163,288,348,284,377,271,400,251,415]],"q":[441,[391,511,391,-189,275,-189,275,32,226,0,179,-8,138,-3,104,11,76,36,55,68,42,108,38,155,38,357,42,404,54,443,75,476,103,500,138,514,179,519,228,510,269,484,275,499,278,508,287,511],[275,149,275,362,268,386,255,404,237,416,215,420,190,415,170,400,157,377,153,348,153,163,157,134,170,112,190,97,215,92,237,96,255,108,268,126]],"r":[313,[305,504,285,390,247,396,225,393,200,383,180,362,166,331,162,296,162,1,46,1,46,511,162,511,162,444,189,488,218,510,255,517,279,514]],"s":[398,[28,154,136,154,145,115,158,97,179,85,204,81,227,85,245,96,256,113,260,134,257,152,247,168,219,188,198,197,165,211,113,236,72,267,51,293,39,327,35,368,40,411,55,448,80,478,113,499,153,513,200,517,248,512,290,499,324,476,349,445,364,408,370,352,264,352,257,392,244,410,226,422,203,426,180,422,162,410,150,391,146,370,150,344,185,318,205,308,235,295,274,278,306,262,332,242,356,214,372,180,377,139,372,97,356,62,330,33,295,11,253,-2,203,-6,154,-2,112,11,77,32,51,60,35,95]],"t":[282,[181,429,181,162,184,132,194,114,210,104,252,99,252,0,206,0,146,6,104,25,84,47,73,78,69,119,69,429,17,429,17,511,69,511,69,638,181,638,181,511,260,511,260,429]],"u":[438,[393,511,393,0,277,0,277,42,248,12,217,-2,178,-7,123,2,80,30,59,58,46,96,42,142,42,511,158,511,158,167,164,125,184,100,216,92,242,97,261,114,273,139,277,172,277,511]],"v":[415,[16,512,143,512,208,174,272,512,399,510,273,0,143,0]],"w":[592,[16,512,129,512,186,173,246,512,346,512,407,172,465,512,576,510,464,0,352,0,294,320,237,0,128,0]],"x":[417,[137,256,13,511,139,511,208,359,278,511,404,511,280,256,404,0,278,0,208,154,139,0,13,0]],"y":[403,[34,-104,74,-100,96,-94,113,-84,126,-66,136,-39,143,-2,13,512,136,512,202,153,266,512,390,510,253,-28,234,-90,213,-134,188,-164,154,-184,108,-195,34,-200]],"z":[368,[24,105,204,406,28,406,28,511,341,511,341,406,156,105,346,105,346,0,24,0]],"ä":[433,[397,352,397,0,281,0,281,38,248,10,214,-3,173,-8,119,0,72,24,48,52,34,92,29,143,35,197,52,240,82,271,121,292,168,305,224,309,281,309,281,340,276,372,263,398,243,414,218,419,199,416,183,406,172,390,163,357,43,357,53,411,71,448,98,478,153,509,220,519,269,514,312,499,348,473,375,439,392,399],[281,160,281,222,224,222,193,217,169,204,153,181,148,150,152,123,164,104,182,92,205,88,233,93,258,107,275,130],[232,652,237,680,252,703,275,718,303,723,331,718,354,703,368,680,373,652,368,624,353,601,330,586,303,581,275,586,252,601,237,624],[60,652,65,680,80,703,103,718,131,723,159,718,182,703,196,680,201,652,196,624,181,601,158,586,131,581,103,586,80,601,65,624]],"ö":[432,[38,155,38,356,43,402,59,442,86,474,122,499,165,514,216,519,267,514,311,499,347,474,374,442,390,402,395,356,395,155,390,108,374,69,348,36,312,12,268,-3,216,-8,165,-3,121,12,86,36,59,69,43,108],[279,164,279,348,275,376,262,399,241,414,216,419,191,414,171,400,158,377,154,348,154,164,158,135,171,112,191,98,216,93,241,98,262,112,275,135],[231,652,236,680,251,703,274,718,302,723,330,718,352,703,367,680,372,652,367,624,352,601,330,586,302,581,274,586,251,601,236,624],[59,652,64,680,79,703,102,718,130,723,158,718,180,703,195,680,200,652,195,624,180,601,158,586,130,581,102,586,79,601,64,624]],"ü":[439,[393,511,393,0,277,0,277,42,248,12,217,-2,178,-7,123,2,80,30,59,58,46,96,42,142,42,511,158,511,158,167,164,125,184,100,216,92,242,97,261,114,273,139,277,172,277,511],[232,652,237,680,252,703,275,718,303,723,331,718,354,703,368,680,373,652,368,624,353,601,330,586,303,581,275,586,252,601,237,624],[60,652,65,680,80,703,103,718,131,723,159,718,182,703,196,680,201,652,196,624,181,601,158,586,131,581,103,586,80,601,65,624]],"Ä":[456,[305,121,149,121,127,0,11,0,164,700,292,700,445,0,327,0],[288,212,226,549,165,212],[243,841,248,869,263,892,286,907,314,912,342,907,364,892,379,869,384,841,379,813,364,790,342,775,314,770,286,775,263,790,248,813],[71,841,76,869,91,892,114,907,142,912,170,907,192,892,207,869,212,841,207,813,192,790,170,775,142,770,114,775,91,790,76,813]],"Ö":[467,[42,182,42,518,48,572,65,618,94,656,133,685,179,702,233,708,287,702,333,685,372,656,401,618,419,572,425,518,425,182,419,128,401,82,372,44,333,15,287,-2,233,-8,179,-2,133,15,94,44,65,82,48,128],[309,177,309,523,304,557,288,584,264,602,233,608,202,602,178,584,163,557,158,523,158,177,163,143,178,116,202,98,233,92,264,98,288,116,304,143],[248,840,253,868,268,891,291,906,319,911,347,906,370,891,384,868,389,840,384,812,369,789,346,774,319,769,291,774,268,789,253,812],[76,840,81,868,96,891,119,906,147,911,175,906,198,891,212,868,217,840,212,812,197,789,174,774,147,769,119,774,96,789,81,812]],"Ü":[478,[50,194,50,700,166,700,166,182,171,146,186,117,209,98,239,92,269,98,292,117,307,146,312,182,312,700,428,700,428,194,422,137,405,88,376,48,338,17,292,-2,239,-8,186,-2,140,17,102,48,73,88,56,137],[254,841,259,869,274,892,297,907,325,912,353,907,376,892,390,869,395,841,390,813,375,790,352,775,325,770,297,775,274,790,259,813],[82,841,87,869,102,892,125,907,153,912,181,907,204,892,218,869,223,841,218,813,203,790,180,775,153,770,125,775,102,790,87,813]],"ß":[450,[46,493,51,556,66,609,92,652,127,683,170,702,221,708,273,702,317,686,353,658,380,620,397,574,403,521,396,460,374,413,335,376,369,345,392,306,407,258,412,201,406,142,390,93,362,53,323,24,276,6,219,0,207,0,195,12,195,87,198,96,207,99,219,100,253,107,278,130,294,165,299,213,294,261,280,296,258,319,228,328,214,328,202,340,202,407,206,416,226,419,252,425,272,442,285,471,289,509,284,551,271,582,250,602,222,609,196,603,178,584,166,553,162,511,162,0,46,1]],"à":[433,[397,352,397,0,281,0,281,38,248,10,214,-3,173,-8,119,0,72,24,48,52,34,92,29,143,35,197,52,240,82,271,121,292,168,305,224,309,281,309,281,340,276,372,263,398,243,414,218,419,199,416,183,406,172,390,163,357,43,357,53,411,71,448,98,478,153,509,220,519,269,514,312,499,348,473,375,439,392,399],[281,160,281,222,224,222,193,217,169,204,153,181,148,150,152,123,164,104,182,92,205,88,233,93,258,107,275,130],[176,575,86,700,177,700,192,692,259,575]],"è":[426,[154,213,154,163,158,135,171,112,190,97,215,92,236,96,254,106,268,123,280,154,392,149,380,94,363,58,338,30,305,9,264,-4,215,-8,164,-3,121,11,86,36,59,68,43,108,38,154,38,357,43,403,59,442,86,474,121,499,164,514,215,519,266,514,309,499,344,474,371,442,387,402,392,357,392,213],[154,348,154,298,277,298,277,348,273,377,260,400,240,414,215,419,190,414,171,399,158,376],[173,575,83,700,174,700,189,692,256,575]],"é":[426,[154,213,154,163,158,135,171,112,190,97,215,92,236,96,254,106,268,123,280,154,392,149,380,94,363,58,338,30,305,9,264,-4,215,-8,164,-3,121,11,86,36,59,68,43,108,38,154,38,357,43,403,59,442,86,474,121,499,164,514,215,519,266,514,309,499,344,474,371,442,387,402,392,357,392,213],[154,348,154,298,277,298,277,348,273,377,260,400,240,414,215,419,190,414,171,399,158,376],[217,692,232,700,323,700,233,575,150,575]],"ì":[182,[33,511,149,511,149,0,33,0],[51,575,-39,700,52,700,67,692,134,575]],"ò":[432,[38,155,38,356,43,402,59,442,86,474,122,499,165,514,216,519,267,514,311,499,347,474,374,442,390,402,395,356,395,155,390,108,374,69,348,36,312,12,268,-3,216,-8,165,-3,121,12,86,36,59,69,43,108],[279,164,279,348,275,376,262,399,241,414,216,419,191,414,171,400,158,377,154,348,154,164,158,135,171,112,191,98,216,93,241,98,262,112,275,135],[176,575,86,700,177,700,192,692,259,575]],"ù":[439,[393,511,393,0,277,0,277,42,248,12,217,-2,178,-7,123,2,80,30,59,58,46,96,42,142,42,511,158,511,158,167,164,125,184,100,216,92,242,97,261,114,273,139,277,172,277,511],[176,575,86,700,177,700,192,692,259,575]],"È":[435,[170,600,170,401,315,401,315,300,170,300,170,100,403,100,403,0,54,0,54,700,403,700,403,600],[189,764,99,889,190,889,205,881,272,764]],"0":[450,[38,183,38,517,44,571,61,618,89,658,127,687,172,705,224,711,277,705,322,687,360,658,389,618,406,571,412,517,412,183,406,129,389,82,360,42,322,13,277,-5,224,-11,172,-5,127,13,89,42,61,82,44,129],[296,176,296,524,291,559,276,586,254,604,224,610,195,604,173,586,159,559,154,524,154,176,159,141,173,114,195,96,224,90,254,96,276,114,291,141]],"1":[274,[230,700,230,0,114,0,114,582,14,562,10,653,114,700]],"2":[425,[404,100,404,0,31,0,31,100,75,160,152,266,186,317,215,363,247,423,267,476,273,522,269,558,256,585,235,602,209,608,183,602,163,586,150,559,147,526,147,475,29,475,29,530,37,580,55,623,84,659,120,686,164,703,214,708,263,702,306,685,342,656,368,619,385,573,390,521,386,471,373,422,351,371,319,317,292,275,260,229,231,189,214,166,188,131,166,100]],"3":[426,[387,218,385,172,380,134,360,74,326,29,275,1,210,-8,162,-4,121,10,86,32,59,63,41,100,32,143,30,170,27,219,143,219,146,177,148,156,156,129,169,108,187,96,210,92,232,96,250,108,263,126,271,152,275,186,276,230,274,277,269,315,261,338,248,355,231,366,210,369,170,356,111,416,247,601,37,601,37,700,385,700,385,601,262,433,306,419,338,392,363,354,378,307,385,265]],"4":[459,[443,182,396,182,396,0,280,0,280,182,17,182,17,268,161,700,286,700,151,287,280,287,280,424,396,424,396,287,443,287]],"5":[428,[400,216,399,178,396,146,388,100,371,62,344,32,309,10,268,-4,219,-8,152,2,99,30,72,60,54,98,43,144,39,184,156,184,159,154,171,120,191,99,219,92,242,96,260,108,272,127,280,153,283,182,284,217,278,281,270,304,258,322,240,332,219,336,191,331,170,316,152,279,39,279,39,700,389,700,389,600,155,600,155,394,202,426,254,437,308,427,350,398,380,352,394,290,398,256]],"6":[429,[401,216,400,188,399,151,391,104,373,65,346,34,311,10,270,-3,221,-8,154,2,101,30,74,60,56,98,46,144,40,207,39,532,44,582,61,625,88,660,125,687,168,703,219,708,267,703,308,687,343,660,370,624,386,582,391,532,391,495,275,495,275,526,271,557,258,582,240,599,219,605,194,600,174,583,160,558,156,526,156,416,194,440,234,447,277,442,314,427,346,403,380,352,396,286],[284,224,283,255,279,295,267,327,247,347,220,353,198,349,180,338,168,318,160,292,156,224,159,157,167,129,180,108,197,95,220,91,243,96,260,109,273,131,281,160]],"7":[392,[257,600,111,600,111,547,16,547,17,700,380,700,380,607,378,593,208,0,86,0]],"8":[434,[354,340,375,306,391,256,396,200,392,150,380,107,354,59,318,22,271,0,216,-8,162,0,116,22,79,58,53,106,42,150,38,200,42,255,56,301,77,336,113,366,80,394,58,427,43,472,38,523,43,576,58,620,83,659,120,688,164,706,216,712,267,706,312,688,348,660,374,621,390,576,396,523,391,474,376,429,354,396,321,367],[154,538,152,513,162,456,183,423,198,414,216,411,235,414,252,424,264,439,273,459,281,513,278,544,271,568,250,600,234,609,216,612,184,602,161,569],[281,206,279,241,272,271,264,292,252,308,235,319,216,322,197,318,180,308,168,291,160,268,152,208,158,151,166,126,178,108,196,96,216,92,237,96,255,108,268,127,276,153]],"9":[423,[384,168,379,118,362,75,334,40,298,13,254,-3,204,-8,156,-3,115,13,80,40,53,76,37,118,32,168,32,205,148,205,148,174,152,143,164,118,183,101,204,95,229,100,250,117,263,142,267,174,267,282,228,260,189,253,146,258,109,273,77,297,43,348,27,414,22,484,25,549,32,596,50,635,76,666,112,690,154,703,203,708,269,698,322,670,349,640,367,602,378,556,383,493],[267,476,264,543,252,580,232,602,204,609,181,604,163,591,150,569,142,540,140,512,140,476,145,405,153,380,166,362,183,351,204,347,226,351,244,362,256,382,263,408]],"-":[325,[27,351,298,351,298,251,27,251]],"–":[377,[27,334,351,334,351,234,27,234]],"'":[152,[17,699,134,699,121,480,29,480]],"’":[165,[92,482,0,482,47,700,165,700]],"·":[215,[37,286,42,314,57,337,80,352,108,357,136,352,158,337,173,314,178,286,173,258,158,235,136,220,108,215,80,220,57,235,42,258]],".":[211,[35,69,40,97,55,120,78,135,106,140,134,135,156,120,171,97,176,69,171,41,156,18,134,3,106,-2,78,3,55,18,40,41]],",":[199,[60,157,164,157,110,-91,31,-91]],"&":[581,[423,0,386,50,332,16,277,-3,217,-9,164,-4,119,11,82,35,54,69,38,111,32,163,40,224,62,276,98,321,148,366,117,411,96,444,83,468,72,501,69,537,74,586,90,627,116,662,150,687,191,703,239,708,287,703,330,686,366,661,393,626,410,584,416,536,408,478,384,430,347,386,295,341,317,311,336,285,392,209,448,301,536,250,496,179,457,123,479,95,506,60,550,0],[185,533,192,493,205,469,232,428,263,456,284,481,296,507,300,535,296,562,284,584,265,598,242,603,219,598,200,584,189,561],[324,133,284,185,211,280,175,242,155,208,148,172,153,140,169,114,194,97,228,91,274,101]],"!":[269,[76,700,192,700,181,236,88,236],[64,73,69,101,84,124,107,138,135,143,163,138,186,124,200,101,205,73,200,45,185,22,162,7,135,2,107,7,84,22,69,45]],":":[252,[57,404,62,432,77,455,100,470,128,475,156,470,178,455,193,432,198,404,193,376,178,353,156,338,128,333,100,338,77,353,62,376],[57,73,62,101,77,124,100,139,128,144,156,139,178,124,193,101,198,73,193,45,178,22,156,7,128,2,100,7,77,22,62,45]],"/":[386,[229,700,345,700,133,0,17,0]]}}}`);const _m={Flecknerhütte:`Fuchsbauhütte`,"Ratschingser Stub'n":`Zottel-Stub'n`,Jaufenalm:`Wolkenalm`,Enzianhütte:`Blaublumhütte`,Kalcheralm:`Kieselalm`,"Kalcher-Alm":`Kieselalm`,"Wasserfaller Alm":`Tröpferlalm`,Edelweisshütte:`Silbersternhütte`,"Panorama-Hütte":`Guckinsland-Hütte`,Saxnerhütte:`Brummelhütte`,"Bergrestaurant Rinneralm":`Rote Falte`,"Midls Kostn":`Omas Kostn`,"Pizzeria zum Sepp":`Pizzeria Zipfel`,Waldhütte:`Zapfenhütte`,"Tenne Lodges":`Heuboden Lodges`},vm=/* @__PURE__ */ new Map;for(let[e,t]of Object.entries(_m)){let n=e===`Bergrestaurant Rinneralm`?`Summit Mountain Club`:e===`Wasserfaller Alm`?`Wasserfalleralm`:e;for(let r of[e,t])vm.has(r)||vm.set(r,n),vm.set(r.toUpperCase(),vm.get(r).toUpperCase())}const ym=e=>vm.get(e)??e;new sl(1,1),sf.sasso,af.sasso;const bm=[[-19.65,7.46],[-17.57,8.46],[-15.47,9.43],[-13.29,10.19],[-11.05,10.74],[-8.76,11.11],[-6.46,11.25],[-4.15,11.17],[-1.87,10.81],[.33,10.11],[2.42,9.11],[4.34,7.84],[6.05,6.29],[7.43,4.44],[8.41,2.35]];bm.map((e,t)=>{let n=0,r=0;for(let e of[t,t+1]){let t=bm[e-1],i=bm[e];if(!t||!i)continue;let a=Math.hypot(i[0]-t[0],i[1]-t[1]);n-=(i[1]-t[1])/a,r+=(i[0]-t[0])/a}let i=Math.hypot(n,r);return[n/i,r/i]}),.5/Math.hypot(.19866666666666666,.335);const xm=e=>.038+.891*(.62-e)/1.3399999999999999,Sm=e=>.038+(.326-.038)*(e- -.62)/1.17;(xm(0)-Sm(0))/(Sm(1)-Sm(0)-xm(1)+xm(0));const Cm={x:24.85,y:{filo:[[22.6,17.2],[23.2,-8.8],[11.8,-10.6],[8.7,5.5],[8.2,13.9],[-10.2,13.9],[-10.2,17.2]],occhio:[16.5,10.6,3,2.5],sotto:3.76,sopra:4.72,piano:.14}.piano-6.2,z:.9},wm={x0:-10.4,xs:-3.1,fondo:8},Tm={x0:wm.x0+Cm.x,x1:wm.xs+Cm.x,z0:-4.03+Cm.z,z1:wm.fondo+Cm.z};Tm.x0,Tm.x0,Tm.x1,Tm.z0,Tm.x0,Tm.x1,3.18+Cm.z,Tm.x1;const{w:Em,d:eh,muro:th,h:nh,sporto:rh,colmo:ih}={w:9.2,d:4.2,muro:.4,h:2.7,sporto:.95,colmo:1.35};Em/2+rh-(eh/2+rh),Array.from({length:11},(e,t)=>{let n=.18+.82*(t+.5)/11,r=Math.sqrt(1-n*n),i=t*2.39996;return[Math.cos(i)*r,n,Math.sin(i)*r]});const ah={leggera:{grossi:0,minuti:0,chiedi:0,butta:0,tetto:0,trame:512,specchio:0,sporco:14,crosta:10,filtro:2},media:{grossi:24,minuti:8,chiedi:48,butta:130,tetto:115e3,trame:1024,specchio:128,sporco:26,crosta:20,filtro:8},alta:{grossi:45,minuti:20,chiedi:90,butta:190,tetto:7e5,trame:2048,specchio:256,sporco:45,crosta:35,filtro:16},ultra:{grossi:60,minuti:30,chiedi:110,butta:230,tetto:16e5,trame:2048,specchio:512,sporco:70,crosta:60,filtro:16}},oh=Object.keys(ah),sh=globalThis.navigator??{},ch=e=>!!globalThis.matchMedia?.(e).matches,lh=/Android|iPhone|iPad|Mobile/i.test(sh.userAgent??``)||ch(`(pointer: coarse)`)&&!ch(`(any-pointer: fine)`),uh=()=>globalThis.location&&new URLSearchParams(globalThis.location.search).get(`edifici`),dh=()=>{let e=uh()??nf.nome,t=ah[e]?e:`media`;return lh&&!uh()&&oh.indexOf(t)>1?`media`:t},fh={nome:dh(),...ah[dh()]};let ph=!1;const mh=()=>(ph=!0,fh.trame);nf.suCambio(()=>{let e=dh(),{trame:t,filtro:n}=fh;Object.assign(fh,ah[e],{nome:e},ph&&{trame:t,filtro:n})});const hh=Math.PI,gh=(e,t=e)=>{let n=document.createElement(`canvas`);return n.width=e,n.height=t,n};let _h=null;const vh=t=>{let n=[],r=mh(),o=new rt({BYTES_PER_ELEMENT:1,subarray:e=>n[e/(r*r*4)]},r,r,of.length);return o.format=c,t&&(o.colorSpace=_),o.wrapS=o.wrapT=e,o.minFilter=a,o.magFilter=i,o.generateMipmaps=!0,o.anisotropy=fh.filtro,o.userData.strati=n,o},yh=()=>_h??={colori:vh(!0),rilievi:vh(!1),pronti:{value:0}};function bh(e,t,n){let r=yh();for(let[i,a]of[[r.colori,t],[r.rilievi,n]])i.userData.strati[e]=a,i.addLayerUpdate(e),i.needsUpdate=!0;r.pronti.value=e+1}let xh=null;function*Sh(){if(xh)return;let e={value:0},t=t=>{let n=new xu().load(`./interni/`+t,()=>{e.value+=.5},void 0,()=>console.warn(`[vetri] manca `+t));return n.colorSpace=_,n.anisotropy=4,n};xh={stanze:t(mh()>1024?`stanze.webp`:`stanze-piccole.webp`),tende:t(`tende.webp`),pronte:e}}function Ch(e,t,n,r,i,a,o=0){let s=Math.round(i/(o?7:11)),c=e=>[t+Math.cos(r+.25*e)*i*e,n+Math.sin(r+.25*e)*i*e+(o?0:10*e*e)];e.strokeStyle=`#4a3320`,e.lineWidth=o?1.6:3.4,e.beginPath(),e.moveTo(t,n);for(let t=.2;t<=1.01;t+=.2)e.lineTo(...c(t));if(e.stroke(),!o)for(let t=1;t<s;t++){let n=t/s;for(let o of[-1,1])V(a+t*3+o)>.12&&Ch(e,...c(n),r+o*(.75+.2*V(t+a)),i*.42*(1.15-n),a+t*7+o,1)}for(let t=o?0:.35;t<=1;t+=(o?2.1:2.6)/i)for(let n of[-1,1]){let[i,s]=c(t),l=V(a+t*97+n*5),u=r+.25*t+n*(.62+.4*l),d=(o?11:14)*(.75+.5*l)*(1.1-.35*t),f=-Math.sin(u);e.strokeStyle=l>.86?`#7fa07c`:`rgb(${26+34*l+10*f},${62+52*l+16*f},${34+26*l})`,e.lineWidth=1.7,e.beginPath(),e.moveTo(i,s),e.lineTo(i+Math.cos(u)*d,s+Math.sin(u)*d),e.stroke()}}const wh=(e,t,n,r,i=3)=>{for(let a=0;a<i;a++){let i=t+11*(V(r+a)-.5)*2,o=n+8*(V(r+a*3)-.5)*2;e.fillStyle=`#a3141a`,e.beginPath(),e.arc(i,o,5,0,7),e.fill(),e.fillStyle=`rgba(255,190,180,.75)`,e.beginPath(),e.arc(i-1.5,o-1.6,1.4,0,7),e.fill()}};let Th=null;function*Eh(){if(Th)return;let e=gh(cf).getContext(`2d`,{willReadFrequently:!0});e.lineCap=`round`;let t=(t,n,r,i)=>{e.save(),e.beginPath(),i(t,n),e.clip();let a=206+38*V(r);e.fillStyle=`rgb(${a+5},${a-1},${a-9})`,e.fillRect(t-4,0,n+8,256);for(let i=0;i<9;i++)e.strokeStyle=`rgba(64,40,22,${.08+.2*V(r+i)})`,e.lineWidth=.7+V(i+r),e.beginPath(),e.moveTo(t+(i+.5)/9*n,0),e.bezierCurveTo(t+(i+.5+V(i))/9*n,90,t+(i+V(i+2))/9*n,170,t+(i+.5)/9*n,256),e.stroke();e.restore(),e.beginPath(),i(t,n),e.strokeStyle=`rgba(38,22,12,.6)`,e.lineWidth=3,e.stroke()},n=t=>{e.beginPath(),t(),e.strokeStyle=`rgba(38,22,12,.8)`,e.lineWidth=5,e.stroke(),e.globalCompositeOperation=`destination-out`,e.beginPath(),t(),e.fill(),e.globalCompositeOperation=`source-over`},r=(t,n)=>e.rect(t+1.5,-4,n-3,264),o=(t,n,r)=>{e.moveTo(t,n+r),e.bezierCurveTo(t-1.5*r,n-.1*r,t-.8*r,n-1.1*r,t,n-.35*r),e.bezierCurveTo(t+.8*r,n-1.1*r,t+1.5*r,n-.1*r,t,n+r)};e.save(),e.beginPath(),e.rect(0,0,256,256),e.clip();for(let e=0;e<5;e++)t(e*51.2,51.2,e,r);for(let t=0;t<6;t++){let r=t*51.2;t%2&&n(()=>o(r,92,12)),n(()=>{e.ellipse(r,176,5,t%2?26:40,0,0,7)}),t%2||n(()=>e.arc(r,112,7,0,7))}e.restore(),e.save(),e.beginPath(),e.rect(256,0,256,256),e.clip();for(let n=0;n<5;n++)t(256+n*51.2,51.2,n+9,(t,n)=>{let r=t+n/2,i=[[-4,.46],[20,.46],[34,.3],[52,.46],[78,.47],[104,.24],[128,.2],[150,.36],[176,.47],[206,.44],[222,.28],[236,.46],[262,.46]];for(let t of[1,-1]){let a=t>0?i:[...i].reverse();a.forEach(([i,o],s)=>{if(!s&&t>0)e.moveTo(r+t*o*n,i);else{let[c,l]=a[s-1]??a[s];e.quadraticCurveTo(r+t*l*n,(c+i)/2,r+t*o*n,i)}})}e.closePath()});e.restore(),e.save(),e.beginPath(),e.rect(512,0,256,256),e.clip();for(let e=0;e<5;e++)t(512+e*51.2,51.2,e+20,r);for(let t=0;t<6;t++)n(()=>{let n=512+t*51.2;e.moveTo(n-3,62),e.lineTo(n+3,62),e.lineTo(n+5,128),e.lineTo(n+3,196),e.lineTo(n-3,196),e.lineTo(n-5,128),e.closePath()});e.restore(),e.save(),e.beginPath(),e.rect(768,0,256,256),e.clip();for(let e=0;e<5;e++)t(768+e*51.2,51.2,e+31,r);for(let t=0;t<6;t++){let r=768+t*51.2;n(()=>{e.moveTo(r,84),e.lineTo(r+13,108),e.lineTo(r,132),e.lineTo(r-13,108),e.closePath()}),n(()=>{e.rect(r-2.6,142,5.2,58)}),n(()=>e.arc(r,56,6,0,7))}e.restore(),yield;let s=(t,n)=>{let[r,i,a,o]=lf[t];e.save(),e.beginPath(),e.rect(r,i,a,o),e.clip(),e.translate(r,i),n(a,o),e.restore()};s(`ramo`,()=>Ch(e,10,120,.02,232,5)),s(`ramo2`,()=>{Ch(e,14,150,-.25,214,41),Ch(e,14,150,.2,180,77)}),s(`cassetta`,(t,n)=>{for(let r=0;r<26;r++){let i=r/25;Ch(e,24+i*(t-48),n-26+6*V(r),-hh/2+(i-.5)*1.3+.9*(V(r*3)-.5),96+96*V(r*7),r*13,r%3?1:0)}for(let r=0;r<16;r++)Ch(e,20+V(r)*(t-40),n-44,hh/2+1.1*(V(r+5)-.5),44+26*V(r*2),r*17,1);for(let n=0;n<13;n++)wh(e,34+V(n*5)*(t-68),96+V(n*9)*110,n*3);for(let t of[120,300,420]){e.fillStyle=`#7a4e28`,e.beginPath(),e.ellipse(t,176,11,17,.4,0,7),e.fill(),e.strokeStyle=`rgba(40,22,10,.7)`,e.lineWidth=2;for(let n=-2;n<3;n++)e.beginPath(),e.arc(t,170+n*7,11,.3,2.8),e.stroke()}}),yield,s(`corona`,()=>{for(let t=0;t<44;t++){let n=t/44*2*hh,r=78+14*(V(t)-.5);Ch(e,128+Math.cos(n)*r,128+Math.sin(n)*r,n+hh/2+.7*(V(t*3)-.5),42,t*7,1)}for(let t=0;t<9;t++){let n=t*.7+.2;wh(e,128+Math.cos(n)*80,128+Math.sin(n)*80,t,2)}e.fillStyle=`#b01c1c`;for(let t of[-1,1])e.beginPath(),e.moveTo(128,208),e.quadraticCurveTo(128+t*40,182,128+t*38,212),e.quadraticCurveTo(128+t*30,226,128,208),e.fill(),e.beginPath(),e.moveTo(128,208),e.lineTo(128+t*22,250),e.lineTo(128+t*8,246),e.fill()}),s(`festone`,t=>{for(let n=0;n<74;n++){let r=n/73,i=6+r*(t-12),a=26+58*(1-(2*r-1)**2);for(let t of[-1,1])Ch(e,i,a,t*(.8+.9*V(n*3+t)),24+10*V(n),n*5+t,1)}for(let n=0;n<14;n++){let r=(n+.5)/14;e.fillStyle=`#ffe7a0`,e.beginPath(),e.arc(6+r*(t-12),30+58*(1-(2*r-1)**2)+8*(V(n)-.5),4,0,7),e.fill()}}),s(`ramaglia`,(t,n)=>{for(let n=0;n<64;n++)Ch(e,n/63*t,26+70*V(n),hh/2+2*(V(n*3)-.5),46,n*11,1);for(let t=0;t<8;t++)wh(e,30+t*62,40+50*V(t*5),t*5,2)}),s(`albero`,(t,n)=>{e.fillStyle=`#4a3320`,e.fillRect(t/2-4,30,8,n-34),Ch(e,t/2,40,-hh/2,34,3,1);for(let n=0;n<15;n++){let r=26+n*14.5,i=1+n*6.1;for(let a of[-1,1])for(let o=0;o<2;o++)Ch(e,t/2,r,hh/2-a*(1.12-.1*o)+.1*V(n+o),i*(1-.3*o)+12,n*13+o*5+a,n>5?0:1)}for(let n=0;n<16;n++){let r=60+170*V(n*3),i=(r-20)*.32;e.fillStyle=[`#b3141c`,`#d9a93a`,`#e9e4d8`][n%3],e.beginPath(),e.arc(t/2+(V(n*7)*2-1)*i,r,6,0,7),e.fill(),e.fillStyle=`rgba(255,255,255,.7)`,e.beginPath(),e.arc(t/2+(V(n*7)*2-1)*i-2,r-2,1.8,0,7),e.fill()}}),yield,s(`pelle`,()=>{let t=e=>92+14*Math.sin(e*2+.6)+9*Math.sin(e*5)+6*Math.sin(e*11);e.fillStyle=`#ddd2be`,e.beginPath();for(let n=0;n<6.3;n+=.1)e.lineTo(128+Math.cos(n)*t(n)*.82,128+Math.sin(n)*t(n)*1.15);e.fill();for(let n=0;n<900;n++){let r=V(n)*6.28,i=Math.sqrt(V(n*3))*t(r),a=128+Math.cos(r)*i*.86,o=128+Math.sin(r)*i*1.18,s=V(n*5);e.strokeStyle=`rgba(${196+58*s},${184+60*s},${160+72*s},.8)`,e.lineWidth=2.4,e.beginPath(),e.arc(a,o,3+4*s,s*6,s*6+2.6),e.stroke()}});let c=(t,n,r)=>s(t,(t,i)=>{e.fillStyle=`#5d3b20`,e.fillRect(0,0,t,i),e.fillStyle=`#232826`,e.fillRect(11,11,t-22,i-22);for(let n=0;n<14;n++)e.fillStyle=`rgba(220,225,220,.045)`,e.beginPath(),e.ellipse(20+V(n)*(t-40),30+V(n*3)*(i-60),34,9,V(n),0,7),e.fill();e.textAlign=`center`,e.fillStyle=`#f3e9c6`,e.font=`italic 700 25px Georgia, serif`,e.fillText(n,t/2,42,t-34),e.strokeStyle=`#d9b04a`,e.lineWidth=1.6,e.beginPath(),e.moveTo(36,51),e.quadraticCurveTo(t/2,58,t-36,51),e.stroke(),e.font=`italic 17px "Segoe Print", "Comic Sans MS", cursive`,r.forEach(([n,r],i)=>{e.fillStyle=i%3==1?`#f0c9a8`:`#eef1ee`,e.textAlign=`left`,e.fillText(n,20,78+i*25,t-72),e.textAlign=`right`,e.fillText(r,t-20,78+i*25)})});c(`menu`,`Heute · Oggi`,[[`Speckknödel`,`9`],[`Gulasch`,`14`],[`Kasnocken`,`12`],[`Polenta`,`11`],[`Strudel`,`5`],[`Kaiserschmarrn`,`10`],[`Glühwein`,`4`]]),c(`menu2`,`Grüß Gott!`,[[`Bombardino`,`5`],[`Vin brulé`,`4`],[`Kakao`,`4`],[`Hugo`,`6`],[`Weißbier`,`5`],[`Schüttelbrot`,`3`],[`Marende`,`15`]]),s(`zerbino`,(t,n)=>{e.fillStyle=`#5a4630`,e.fillRect(0,0,t,n);for(let r=0;r<900;r++)e.fillStyle=V(r)>.5?`rgba(140,112,76,.5)`:`rgba(30,20,12,.45)`,e.fillRect(V(r*3)*t,V(r*7)*n,1.6,3.4);e.strokeStyle=`#2a1e12`,e.lineWidth=5,e.strokeRect(5,5,t-10,n-10);for(let r=0;r<22;r++)e.fillStyle=`rgba(232,240,250,.75)`,e.beginPath(),e.ellipse(V(r)*t,V(r*5)*n,3+5*V(r*2),2+2*V(r),0,0,7),e.fill()}),s(`carta`,(t,n)=>{e.fillStyle=`#5d3b20`,e.fillRect(0,0,t,n),e.fillStyle=`#f3eddc`,e.fillRect(9,9,t-18,n-18),e.fillStyle=`#7a1f1a`,e.font=`700 19px Georgia, serif`,e.textAlign=`center`,e.fillText(`Speisekarte`,t/2,34,t-26);for(let n=0;n<11;n++)e.fillStyle=n%4?`rgba(60,50,40,.7)`:`rgba(122,31,26,.8)`,e.fillRect(18,48+n*10.6,42+30*V(n),2.6),e.fillRect(t-28,48+n*10.6,10,2.6)}),s(`quadretti`,(t,n)=>{e.fillStyle=`#f5f0e6`,e.fillRect(0,0,t,n),e.fillStyle=`rgba(176,30,28,.55)`;for(let r=0;r<8;r+=2)e.fillRect(r*16,0,16,n),e.fillRect(0,r*16,t,16)}),s(`erba`,(t,n)=>{for(let r=0;r<70;r++){let i=14+V(r)*(t-28),a=V(r*3),o=50+66*a;e.strokeStyle=`rgb(${170+50*a},${142+40*a},${88+30*a})`,e.lineWidth=1.7,e.beginPath(),e.moveTo(i,n),e.quadraticCurveTo(i+6,n-o*.6,i+26*(a-.5)*2,n-o),e.stroke()}}),s(`legnetti`,(t,n)=>{e.fillStyle=`#20140b`,e.fillRect(0,0,t,n);for(let t=0;t<5;t++)for(let n=0;n<10;n++){let r=V(t*13+n),i=12.6+3*r,a=(n+t%2*.5)*26+3,o=t*25.6+13;e.fillStyle=`rgb(${120+50*r},${84+40*r},${54+26*r})`,e.beginPath(),e.ellipse(a,o,i+1.6,i+1,0,0,7),e.fill(),e.fillStyle=`rgb(${206+34*r},${166+30*r},${112+26*r})`,e.beginPath(),r>.6?e.ellipse(a,o,i-1,i-1.4,0,0,7):(e.moveTo(a,o),e.arc(a,o,i-1,r*9,r*9+3.6)),e.fill(),e.strokeStyle=`rgba(110,70,36,.5)`,e.lineWidth=1;for(let t of[.35,.65])e.beginPath(),e.arc(a,o,i*t,0,7),e.stroke()}}),yield;let l=e.getImageData(0,0,cf,cf).data;for(let[e,t,n,r]of Object.values(lf)){let i=0,a=0,o=0,s=0;for(let c=t;c<t+r;c+=3)for(let t=e;t<e+n;t+=3){let e=(c*cf+t)*4;l[e+3]>200&&(i+=l[e],a+=l[e+1],o+=l[e+2],s++)}if(s)for(let c=t;c<t+r;c++)for(let t=e;t<e+n;t++){let e=(c*cf+t)*4;l[e+3]<90&&(l[e]=i/s,l[e+1]=a/s,l[e+2]=o/s)}}let u=new _a(new Uint8Array(l.buffer),cf,cf);u.colorSpace=_,u.minFilter=a,u.magFilter=i,u.generateMipmaps=!0,u.anisotropy=8,u.needsUpdate=!0,Th=u}let eg=null;const tg=e=>{if(eg===null){let e=gh(8).getContext(`2d`);e.font=`700 60px Georgia, serif`;let t=t=>e.measureText(t).width;eg=Math.abs(t(`𝕬`)-t(`𝖈`))>1&&Math.abs(t(`𝕬`)-t(`􏿾`))>.5}return eg?[...e].map(e=>e>=`A`&&e<=`Z`?String.fromCodePoint(120172+e.charCodeAt(0)-65):e>=`a`&&e<=`z`?String.fromCodePoint(120198+e.charCodeAt(0)-97):e).join(``):e};function ng(e,t,n,r,{fondo:i=null,colore:a=`#4a2d18`,tavola:o=!1,serif:s=!1,corsivo:c=!1,stile:l=`piena`,abete:u=!1,sotto:d=null}){let f=ym(t),p=f===`PANORAMA-HÜTTE`||f===`CHIOSCO-PANORAMA`?f.replace(`-`,` - `):f,m=l===`gotica`?tg(p):p,h=m!==p||c||p===`Waldhütte`&&!u||[`tenne`,`ZUM SEPP`,`bed & breakfast`].includes(p),g=e=>`${c?`italic `:``}${h?400:700} ${e}px ${s||l===`gotica`?`Georgia, "Noto Serif", serif`:`"Barlow Condensed", sans-serif`}`;if(i){if(e.save(),e.beginPath(),o){let t=r*.05,i=r*.24,a=(n,r,i,a)=>e.bezierCurveTo(n+(r-n)*.3,i+a*t,n+(r-n)*.7,i-a*t*.7,r,i);e.moveTo(i,t),a(i,n-i,t,.8);for(let[o,s]of[[n,1],[0,-1]]){s<0&&a(n-i,i,r-t,-.8);let c=o-s*i,l=o-s*i*.55;e.quadraticCurveTo(l,s>0?t:r-t,l,s>0?r*.24:r*.76),e.quadraticCurveTo(o,s>0?r*.3:r*.7,o-s*2,r/2),e.quadraticCurveTo(o,s>0?r*.7:r*.3,l,s>0?r*.76:r*.24),e.quadraticCurveTo(l,s>0?r-t:t,c,s>0?r-t:t)}e.closePath()}else e.rect(0,0,n,r);e.clip(),e.fillStyle=i,e.fillRect(0,0,n,r);for(let t=0;t<34;t++){e.strokeStyle=`rgba(44,26,14,${.06+.18*V(t*3)})`,e.lineWidth=.8+2*V(t);let i=r*(t+.5)/34;e.beginPath(),e.moveTo(0,i),e.bezierCurveTo(n*.3,i+r*.05*(V(t)-.5),n*.62,i-r*.06*(V(t+9)-.5),n,i+r*.03*(V(t+4)-.5)),e.stroke()}e.restore()}let _={ENZIANHÜTTE:.17,"MOUNTAIN CLUB":.085,tenne:.2,"LODGES & CHALETS":.15}[p]??0,v=t=>{e.font=g(t),_&&`letterSpacing`in e&&(e.letterSpacing=_*t+`px`)},y=p===`Kalcher-Alm`?.69:u?.76:.93,b=d?.62:1;v(100);let x=Math.min(n*y/(e.measureText(m).width/100),r*b*.86),S=u?n*.59:n/2,C=r*(d?.36:.53);if(e.textAlign=`center`,e.textBaseline=`middle`,v(x),l===`incisa`&&(e.fillStyle=`rgba(255,238,208,.55)`,e.fillText(m,S+x*.018,C+x*.024,n*y),e.fillStyle=`rgba(16,8,4,.85)`,e.fillText(m,S-x*.01,C-x*.014,n*y)),l===`rilievo`)for(let t=5;t>0;t--)e.fillStyle=`rgba(14,9,6,.55)`,e.fillText(m,S+x*.008*t,C+x*.011*t,n*y);if(e.fillStyle=a,e.fillText(m,S,C,n*y),d&&(v(x*.46),e.fillText(l===`gotica`?tg(d):d,S,r*.8,n*y)),u){e.fillStyle=`#1f6b3a`;let t=n*.11;for(let[n,i]of[[0,.22],[.2,.32],[.4,.42]])e.beginPath(),e.moveTo(t,r*(.08+n)),e.lineTo(t+r*i,r*(.44+n)),e.lineTo(t-r*i,r*(.44+n)),e.fill();e.fillStyle=`#5a3a20`,e.fillRect(t-r*.04,r*.84,r*.08,r*.13)}}let rg=null;function*ig(){yield*Sh(),yield*Eh(),yield*ag()}function*ag(){let e=gh(64,32).getContext(`2d`);for(let[t,n]of[[{stile:`gotica`},4],[{serif:!0},60],[{serif:!0,corsivo:!0},60],[{},60]])for(let r=0;r<60;r+=n)yield,ng(e,`ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzäöü-' 0`.slice(r,r+n),64,32,t)}function og(){rg??=ig();let e=globalThis.requestIdleCallback??(e=>setTimeout(e,60)),t=()=>{rg.next().done||e(t,{timeout:900})};e(t,{timeout:1500})}ip.uLumi.value.length,new F,new F,new L(1,1,1);const sg={spento:!1};function cg(e,t,n=null){for(let r of e){let e=-1;r.onBeforeRender=(i,a,o,s,c)=>{if(sg.spento||o!==t())return;let l=r.userData.davanti<r.count?r.userData.davanti:r.count;n&&(l=n(r,o,c,l)),l<r.count&&(e=r.count,r.count=l)},r.onAfterRender=()=>{e>=0&&(r.count=e,e=-1)}}}function lg(e,t,n,r,i,a,o,s,c,l,u,d){let f=Math.max(3,l),p=Math.max(3,u),m,h,g=(n(c,7)-.5)*.28;for(let l=0;l<=f;l++){let u=.5-.5*Math.cos(Math.PI*l/f),_=i+(a-i)*u,v=r(Math.max(0,_-.04)),y=r(Math.min(1,_+.04)),b=r(_),x=y[0]-v[0],S=y[2]-v[2],C=Math.hypot(x,S)||1,w=x/C,T=S/C,E=(y[1]-v[1])/C,D=.15+.7*u;if(l===0||l===f){let n=l?1:-1,r=e.v(b[0],b[1]+.04*s,b[2],t,.5,D,w*n,.17,T*n,.69,4);if(!l)h=r;else for(let t=0;t<p;t++)e.idx.push(m+t,m+(t+1)%p,r);continue}let O=Math.sqrt(1-Math.abs(2*u-1)**4),k=O*(.76+.49*n(c+l,5)),A=.5*o*O*(.62+.7*n(c,l+2)),ee=g+.6*(n(c+l,9)-.5),j=e.fr.length;for(let r=0;r<p;r++){let i=r*Math.PI*2/p,a=Math.sin(i),o=Math.cos(i),f=n(c+l,r+31)-.5,m=A*(a*(1+f*.18)+ee*(.55+.45*o)),h=s*k*(.17+(o>0?.8:.41)*o+f*.13)-d*A*a*a,g=(u-.5)*1.28-E*o,_=.55+.27*Math.max(0,o)+.09*(1-Math.abs(o));e.v(b[0]-T*m,b[1]+h,b[2]+w*m,t,.5+a*.33,D,w*g-T*a,o,T*g+w*a,_,4+Math.max(0,h))}for(let t=0;t<p;t++){let n=(t+1)%p;l===1?e.idx.push(h,j+n,j+t):e.quad(m+t,m+n,j+t,j+n)}m=j}}Array.from({length:8},(e,t)=>Math.cos(t*Math.PI/4)),rf({foto:384},{leggera:{foto:192},media:{foto:256},ultra:{foto:512}});const ug=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)},dg=(e,t,n=1)=>[e[0]+t[0]*n,e[1]+t[1]*n,e[2]+t[2]*n],fg=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],pg=e=>{let t=Math.hypot(...e)||1;return e.map(e=>e/t)},mg=(e,t,n)=>{let r=pg(Math.abs(e[1])>.98?[1,0,0]:fg(e,[0,1,0])),i=fg(r,e),a=Math.cos(n),o=Math.sin(n);return pg(dg(e.map(e=>e*Math.cos(t)),dg(r.map(e=>e*a),i,o),Math.sin(t)))},hg={y:.64,largo:.29,alto:.305},gg=([e,t,n])=>Math.hypot(e/hg.largo,(t-hg.y)/hg.alto,n/hg.largo),_g=[[.335,.5,1.3,.235,.01],[.34,2.75,1.16,.215,.0088],[.345,4.75,1.08,.205,.0082],[.286,1.65,.58,.17,.0056],[.296,3.75,.55,.17,.0058],[.318,5.75,.6,.165,.0056],[.358,.05,.72,.16,.0052],[.348,2.15,.66,.155,.005]];let vg=null;function yg(){if(vg)return vg;let e=[],t=[],n=(t,r,i,a,o,s,c)=>{let l=s?.1+.1*ug(c,1):.16,u=mg(i,Math.PI/2,ug(c,2)*6.283),d;for(let e=0;e<9;e++,a*=.86){let t=a,n=dg(dg(r,i,t*.5),u,t*(.05+.07*ug(c,3))),o=dg(dg(r,i,t),[0,1,0],t*l);if(d=e=>[0,1,2].map(t=>r[t]*(1-e)**2+2*n[t]*e*(1-e)+o[t]*e*e),gg(d(1))<1||e===8)break}let f={ramo:t,g:s,P:d,r0:o,r1:s===3?o*.25:o*.74,lungo:a,seme:c,segue:null};if(e.push(f),s===3)return f;let p=d(1),m=pg(dg(p,d(.86),-1)),h=pg([p[0],(p[1]-hg.y)*.6,p[2]]),g=ug(c,4)*6.283,_=e=>pg(dg(dg(e,h,.26),[0,1,0],.14));if(f.segue=n(t,p,_(mg(m,.26+.16*ug(c,5),g)),a*(.72+.16*ug(c,6)),o*.7,s+1,c*2.17+1.3),n(t,p,_(mg(m,.62+.26*ug(c,7),g+Math.PI+.5*(ug(c,8)-.5))),a*(.6+.18*ug(c,9)),o*.56,s+1,c*1.71+5.9),s<2){let e=.5+.16*ug(c,10),r=pg(dg(d(e+.05),d(e-.05),-1));n(t,d(e),_(mg(r,.8+.25*ug(c,11),g+1.6)),a*(.46+.14*ug(c,12)),o*.4,Math.min(3,s+2),c*1.37+9.1)}return f};return _g.forEach(([e,r,i,a,o],s)=>{let c=n(s,[0,e,0],[Math.cos(r)*Math.cos(i),Math.sin(i),Math.sin(r)*Math.cos(i)],a,o,0,3.1+s*7.7),l=[];for(let e=c;e;e=e.segue)l.push(e);let u=e=>{let t=Math.min(.9999,Math.max(0,e))*l.length,n=Math.floor(t);return l[n].P(t-n)},d=u(1);t.push({i:s+1,fermo:s<3,a:Math.atan2(d[2],d[0]),y:e,L:Math.hypot(d[0],d[2]),t:.3,P:u})}),vg={pezzi:e,rami:t}}const bg=[null,{forca:.235,rami:[[.005,.85,-.08,.5,1.08],[.01,-.55,.1,-.6,1.08],[.015,.35,.14,.9,.9],[.03,.75,.3,.6,.92],[0,0,0,0,0],[-.015,-.6,.2,-.5,.92],[.06,1.3,.22,.7,.8],[.045,1.9,.1,-.8,.95]]},{forca:.43,rami:[[.005,2.3,-.31,-.7,.84],[.01,1.2,.22,.8,.82],[0,-.9,-.05,-.5,.88],[-.15,2.6,.02,.5,.86],[-.045,.55,.28,-.6,.98],[0,0,0,0,0],[.02,-1.35,0,.6,.92],[-.085,-.45,-.12,-.4,.92]]}],xg=e=>bg[e]?(bg[e].forca-.045)/.28500000000000003:1;let Sg=null;function Cg(){if(Sg)return Sg;let{rami:e}=yg();return Sg=bg.map(t=>t&&_g.map(([n,r,i],a)=>{let[o,s,c,l,u]=t.rami[a],d=[Math.cos(i),Math.sin(i),0],f=Math.cos(l),p=Math.sin(l),m=([e,t,n])=>{let[i,a,o]=[e*Math.cos(r)+n*Math.sin(r),t,n*Math.cos(r)-e*Math.sin(r)],l=(i*d[0]+a*d[1])*(1-f),m=[d[1]*o,-d[0]*o,d[0]*a-d[1]*i];[i,a,o]=[i*f+m[0]*p+d[0]*l,a*f+m[1]*p+d[1]*l,o*f+m[2]*p],[i,a]=[i*Math.cos(c)-a*Math.sin(c),i*Math.sin(c)+a*Math.cos(c)];let h=r+s;return[(i*Math.cos(h)-o*Math.sin(h))*u,a*u,(i*Math.sin(h)+o*Math.cos(h))*u]},h=m([1,0,0]),g=m([0,1,0]),_=m([0,0,1]),v=[[h[0],g[0],_[0]],[h[1],g[1],_[1]],[h[2],g[2],_[2]]],y=t.forca+o,b=e[a].P(1),x=v.map(e=>e[0]*b[0]+e[1]*(b[1]-n)+e[2]*b[2]);return{R:v,y0:n,y,a:Math.atan2(x[2],x[0]),L:Math.hypot(x[0],x[2])||1,via:!u}}))}rf({alberi:14,altri:45},{leggera:{alberi:6,altri:0},media:{alberi:9,altri:25},ultra:{alberi:24,altri:60}});const wg=(e,t,n,r)=>{let i=e*t*4,a=new _a(n===1016?new Uint16Array(i):new Float32Array(i),e,t,c,n);return a.minFilter=a.magFilter=r,a.needsUpdate=!0,a},Tg={uBrezza:{value:wg(16,16,1016,i)},uBrezzaDove:{value:new F(0,0,1/112)},uPalchi:{value:wg(128,25,s,r)}};`${1.12.toFixed(2)}`,new it,new P,new F,new F;const{PI:Eg,sin:e_,cos:t_,abs:n_}=Math;2*Eg,[...[[-19,-53,8,12,.68],[-29,-40,19,17,.4],[-34,-17,24,17,.12],[-31,-8,32,16,0],[-22,4,42,14,0],[-12,14,42,12,0],[-6,21,39,.7,0]].slice(0,4)],new F(0,1,0);const{PI:r_,sin:i_,cos:a_,sqrt:o_,min:s_,max:c_}=Math,l_=`
float caso(vec2 p); float onde(vec2 p); vec4 cella(int x); // definite più sotto in persone-corpo.js
// Una fila di cucitura: distanza in mm dalla linea, metri lungo la linea. Torna (filo, solco).
vec2 filaCalzone(float d, float lungo, float pmm){
  float vede = 1. - smoothstep(.8, 2.2, pmm), a = abs(d);
  return vec2(smoothstep(.55 + pmm * .5, .2, a) * step(.34, fract(lungo * 290.)) * vede, smoothstep(1.5 + pmm, .2, a) * (1. - smoothstep(2., 7., pmm)));
}
void cuciCalzone(inout vec3 col, float d, float lungo, float pmm, float vic){ // cucitura ribattuta: il gradino e due file di punti
  vec2 a = filaCalzone(d - 2.2, lungo, pmm), b = filaCalzone(d - 6.6, lungo + .0017, pmm); float g = smoothstep(1.1 + pmm, .1, abs(d)) * (1. - smoothstep(2.5, 9., pmm));
  col *= 1. - .40 * g - .13 * max(a.y, b.y); col = mix(col, min(vec3(.8), col * 1.5 + .035), max(a.x, b.x) * .8);
  gAlt += (.00042 * smoothstep(-.6, .6, d) * smoothstep(9., 7., d) - .00026 * max(a.y, b.y) + .00020 * max(a.x, b.x)) * vic;
}
// Il colore del taglio in questo punto. Lo usano anche toppe, patte e filetti cuciti sopra, così il disegno non si interrompe. bordo: metri dal confine.
vec3 taglioCalzone(vec3 col, vec3 acc, int modello, float px, out float bordo){
  vec3 p = vRest; float y = p.y; vec2 q = vec2(abs(p.x) - .088 - .029 * clamp((.895 - y) / .8, 0., 1.), p.z + .004); float r = max(length(q), .01), an = atan(q.x, q.y), aa = abs(an), dF = (an - 1.62) * r;
  vec3 scuro = mix(col * .42, vec3(.014, .017, .024), .35); float lu = dot(col, vec3(.3, .55, .15)); vec3 tono = lu < .03 ? col * 1.9 + .012 : col * .70;
  // i tagli: prima il colore, poi ci si cuce sopra
  bordo = 1e3;
  if (modello == 1) { float w = .030 + .020 * smoothstep(.30, .80, y), d = abs(dF) - w; col = mix(col, acc, smoothstep(px, -px, d)); bordo = d; }
  else if (modello == 2) { float d = max(abs(y - .485 - .02 * cos(an * 2.)) - .135, (aa - 1.02) * r); col = mix(col, scuro, smoothstep(px, -px, d) * .85); bordo = d; }
  else if (modello == 3) { float d = abs((an - mix(.30, 1.62, smoothstep(.76, .44, y))) * r) - .0042; col = mix(col, acc, smoothstep(px, -px, d) * step(y, .80)); float w = (an - mix(.30, 1.62, smoothstep(.76, .44, y))) * r; col = mix(col, scuro, smoothstep(-px, px, w - .0042) * smoothstep(px, -px, dF) * .8); } // un filetto che gira dalla tasca davanti al ginocchio di fuori, col fianco scuro
  else if (modello == 4) { float d = y - .440 - .030 * sin(an) - .014 * cos(an); /* chiude il giro: dietro faceva uno scalino */ col = mix(col, scuro, smoothstep(px, -px, d) * .9); col = mix(col, acc, smoothstep(px, -px, abs(d - .009) - .0045)); bordo = d; }
  else if (modello == 5) { float d = abs(abs(dF - .006) - .013) - .0062; col = mix(col, acc, smoothstep(px, -px, d) * smoothstep(.19, .20, y)); bordo = d; }
  else if (modello == 6) { vec2 g = vec2(an * r + p.x * .3, y) * 13.; g += .5 * vec2(onde(g * .5), onde(g * .5 + 7.)); vec2 i = floor(g), f = fract(g); float t = step(f.x * (caso(i) > .5 ? 1. : -1.) + (caso(i) > .5 ? 0. : 1.), f.y), k = caso(i + t * 17.); col = mix(col, tono, step(.45, k) * .75 + step(.82, k) * .25); }
  return col;
}
void calzoniNeve(inout vec3 col, vec3 base, vec3 acc, int modello, float pmm, float vic, float grana){
  vec3 p = vRest; float ax = abs(p.x), y = p.y, giu = clamp((.895 - y) / .8, 0., 1.); vec2 q = vec2(ax - .088 - .029 * giu, p.z + .004);
  float r = max(length(q), .01), an = atan(q.x, q.y), aa = abs(an), px = max(.0004, pmm * .0006); // 0 davanti, +1.57 fuori, -1.57 dentro
  float gamba = smoothstep(.80, .74, y), dF = (an - 1.62) * r, dD = (an + 1.62) * r, dav = smoothstep(1.35, .9, aa), die = smoothstep(1.75, 2.3, aa);
  float bordo; col = taglioCalzone(col, acc, modello, px, bordo);
  if (vic < .01) return; // oltre gli undici metri basta il colore
  // cuciture: fuori, dentro, bordo del taglio
  if (modello != 5) cuciCalzone(col, dF * 1000., y, pmm, vic);
  cuciCalzone(col, -dD * 1000., y, pmm, vic * gamba);
  if (abs(bordo) < .012 && modello != 5) cuciCalzone(col, bordo * 1000., modello == 1 ? y : an * r, pmm, vic);
  // il carré dietro scende al centro; il tassello a rombo sotto il cavallo
  if (aa > 1.5) cuciCalzone(col, (.846 - .030 * smoothstep(.10, .0, ax) - y) * 1000., p.x, pmm, vic);
  float ro = (abs(y - .715) * .55 + max(0., abs(p.z + .01) - .0) * 1. - .058) * 1000.; if (ax < .062 && abs(ro) < 12.) cuciCalzone(col, ro, p.z + y, pmm, vic);
  // le riprese: due per lato, partono dalle cuciture e muoiono prima della rotula
  for (int k = 0; k < 2; k++) { float s = k == 0 ? 1. : -1., t = (1.62 - aa) / .72; if (t < 0. || t > 1.) continue; float d = (y - .490 - s * (.052 - .026 * t)) * 1000. * s; float viv = 1. - smoothstep(.75, 1., t); vec2 c = filaCalzone(d - 2.4, aa * r, pmm); float g = smoothstep(1.2 + pmm, .1, abs(d)) * viv * (1. - smoothstep(2.5, 9., pmm)); col *= 1. - .36 * g; col = mix(col, min(vec3(.8), col * 1.5 + .035), c.x * viv * .75); gAlt += (-.0004 * g + .0011 * exp(-d * d * .006) * viv * step(0., -d)) * vic; }
  // la cucitura del sedere, al centro, e l'ombra del solco quando ci si accoscia
  float piegato = smoothstep(.25, 1.1, cella(p.x < 0. ? 195 : 194).w), seduto = smoothstep(.35, 1.45, cella(p.x < 0. ? 213 : 212).w);
  if (p.z < 0. && y > .68) { if (ax < .012) cuciCalzone(col, p.x * 1000., y, pmm, vic); float o = seduto * exp(-ax * ax / .00045) * smoothstep(.69, .74, y); col *= 1. - .42 * o; gOcc *= 1. - .35 * o; }
  { float sg = seduto * exp(-(y - .640 + .10 * (ax - .10)) * (y - .640 + .10 * (ax - .10)) / .00015) * smoothstep(2.0, 2.6, aa); col *= 1. - .20 * sg; } // la piega sotto il gluteo
  // la stoffa si ammucchia sopra lo scarpone e nel cavo del ginocchio: crinali storti, uno lungo e uno corto
  float st = onde(vec2(an * 2.1 + p.x * 9., y * 9.)), pi = (y + .020 * sin(an * 1.7 + st * 4.) + .016 * st) * 1.;
  float c1 = pow(.5 + .5 * sin(pi * 104. + st * 2.6), 1.7) * smoothstep(.215, .255, y) * smoothstep(.385, .29, y) * smoothstep(.25, .6, onde(vec2(an * 1.3 + 3., y * 26.)) + .25 * die);
  float c2 = pow(.5 + .5 * sin((y + .10 * abs(an - 3.14 * sign(an)) * r * sign(y - .485)) * 118. + st * 1.6), 1.8) * smoothstep(.085, .01, abs(y - .485)) * die * piegato;
  float c3 = pow(.5 + .5 * sin((y - ax * 1.1) * 92. + st * 2.2), 1.9) * smoothstep(.645, .70, y) * smoothstep(.80, .75, y) * dav * smoothstep(.17, .10, ax);
  float c4 = pow(.5 + .5 * sin(atan(ax - .012, y - .690) * 9. + st * 1.6), 2.) * smoothstep(1.9, 2.5, aa) * smoothstep(.16, .05, length(vec2(ax, y - .70))) * seduto; // dal cavallo si aprono a raggiera sul gluteo
  float cr = c4 * .7 + c1 * .8 + c2 + c3 * .8, lontano = 1. - smoothstep(4., 14., pmm); gAlt += cr * .0021 * vic; col *= 1. + (.11 * cr - .055 * (c1 + c2 + c3 + c4 > .02 ? 1. : 0.) * smoothstep(.3, .0, cr)) * lontano;
  // liso su rotula e seduta: più chiaro e più liscio; polvere di neve nelle trame basse
  float liso = max(exp(-dot(vec2(an * r, y - .50), vec2(an * r, y - .50)) / .0032) * step(aa, 1.4), exp(-(y - .74) * (y - .74) / .0036) * die * .8) * (.4 + .6 * grana);
  col = mix(col, col * 1.18 + .008, liso * .55); gRuvido = clamp(gRuvido - .09 * liso, .55, .95);
}

// Le stampe: una per modello. Lavorano sul colore già tagliato, sotto orli, rinforzi e impunture.
void stampaNeve(inout vec3 tela, vec3 base, vec3 spalla, vec3 filo, int modello, bool manica, float sp, float p, float q, float lato, float t, float taglio, float px, float vic, float mil) {
  vec3 r = vRest; float lu = dot(tela, vec3(.3,.55,.15)); vec3 tono = lu < .04 ? tela*1.9+.014 : tela*.66; float giro = atan(r.x, r.z+.01);
  if(modello==0) { // schegge tono su tono, su tutto il capo
    vec2 g = (manica ? vec2(r.z*1.5, (r.y-abs(r.x))*.8) : vec2(giro*.17, r.y))*11.; g += .6*vec2(onde(g*.6), onde(g*.6+5.)); vec2 i = floor(g), f = fract(g); bool su = caso(i)>.5; float k = caso(i+(su ? step(f.x,f.y) : 2.+step(1.-f.x,f.y))*17.);
    tela = mix(tela, tono, step(.45,k)*.8); tela = mix(tela, spalla, step(.86,k)*.9); }
  if(modello==1) for(int k=0;k<3;k++) { float c = sp+.075+.034*float(k); tela = mix(tela, k==1 ? filo : spalla, smoothstep(px,-px,abs(c)-.0125)); } // righe rétro sotto lo sprone
  if(modello==2 && !manica) { float z = abs(fract(giro*3.2)-.5)*.10-.025, c = p-.075+z; tela = mix(tela, base, smoothstep(px,-px,abs(c)-.017)*step(0.,p)*step(q,0.)); tela = mix(tela, filo, smoothstep(px,-px,abs(c+.040)-.007)*step(0.,p)*step(q,0.)); } // zig-zag nella fascia
  if(modello==3 && !manica) { float h = onde(vec2(r.z*13.+r.x*9., r.y*11.))*.7+onde(vec2(r.z*31., r.y*27.))*.3, w = fract(h*9.), fw = max(fwidth(h*9.),.02); tela = mix(tela, mix(tela,filo,.55), smoothstep(.10+fw,.10,min(w,1.-w))*smoothstep(0.,px,taglio)*(1.-smoothstep(.3,.9,fw))); } // curve di livello sui fianchi
  if(modello==5) { float w = fract((manica ? r.y-abs(r.x) : r.y+.55*abs(r.x))*15.), fw = fwidth(r.y)*15.+.01; float k = smoothstep(.5+fw,.5-fw,w)*smoothstep(0.,fw,w); if(manica) tela = mix(tela, tono, k*.55); else tela = mix(tela, spalla, k*step(0.,p)*step(q,0.)); } // sbieco nella fascia di mezzo
  if(modello==6 && !manica && sp<-.05) { vec2 g = vec2(giro*.155+r.y, giro*.155-r.y)*17., f = abs(fract(g)-.5); float e = .5-max(f.x,f.y), pw = max(mil*.017,.012), s = smoothstep(.05+pw,.01,e); tela *= 1.-.30*s*(1.-smoothstep(.05,.2,pw)); gAlt += .0016*smoothstep(.0,.30,e)*vic; } // trapunta a rombi
}
void giaccaNeve(inout vec3 col, vec3 base, vec3 spalla, vec3 filo, int modello, bool piuma,
                bool nylon, float millimetri, float vic, float grana, float crespo, float zip) {
  bool manica = vUvp.y > .645;
  float t = manica ? (vUvp.y-.672)*3.322 : (vUvp.y-.027)*1.676;
  // La manica è distesa a partire dalla testa dell'omero. Il davanti
  // del busto ha centro a u=.25, il dietro a .75, i fianchi a 0 e .5.
  float x = 1.-4.*abs(fract(vUvp.x+.25)-.5);
  float lato = 1.-abs(x);
  // Il carré abbraccia le spalle, scende all’ascella e risale sulla schiena.
  float curva = lato*lato;
  // Le due isole UV si incontrano lungo un bordo triangolato.
  // Taglia lo sprone nello spazio di riposo comune, prima della posa.
  float ascella = abs(vRest.x);
  float lungoBraccio = dot(vec3(ascella-.21,vRest.y-1.428,vRest.z),vec3(.692,-.70,.148));
  bool stampa = modello>6; if(stampa) modello-=7;
  bool raglan = modello==2 || modello==5;
  float collo = raglan ? ascella-.130+.58*(vRest.y-1.42)
                       : vRest.y-1.383+.42*ascella;
  // Sotto il braccio la quota quasi non cambia: lì le righe del petto si strappavano in schegge. Sulla manica contano solo i giri attorno al braccio.
  if (!raglan) collo += .16*smoothstep(-.112,-.066,.70*(ascella-.21)+.692*(vRest.y-1.428))*smoothstep(.035,.085,lungoBraccio);
  float sp = min(collo,.137-lungoBraccio)*1.45;
  float daOrlo = manica ? .87-t : t-.085;
  float px = max(.0002, fwidth(sp)*.55);
  float carre = smoothstep(-px,px,sp);
  float orlo = 1.-smoothstep(-px,px,daOrlo);
  float d = min(abs(sp),abs(daOrlo));
  vec3 tela = base;
  float bordo = smoothstep(-px,px,sp+.043)-carre;
  if (modello>=0) {
    // Colori di folla.tinta. Le fantasie 2, 4 e 5 cambiano al petto.
    float p = manica ? sp : t-.495+.102*curva;
    float q = manica ? .60-t+.066*x : t-.66+.13*curva;
    // il modello 4 stampato aveva il confine a profilo di monti: sulle spalle, da dietro, sembrava un bordo strappato. Va dritto, con la sua cucitura.
    float b = smoothstep(-px,px,p), c = smoothstep(-px,px,q);
    float taglio=lato-.60+.14*abs(t-.38)-.092*smoothstep(.15,.55,t);
    // Il quarto laterale si chiude a punta sotto l'ascella. Sopra la spalla
    // le due isole UV hanno un bordo a denti: lì la pezza non deve arrivare.
    taglio-=.9*smoothstep(.66,.80,t);
    float fianco = smoothstep(-px,px,taglio);
    if(modello==1) tela=mix(mix(base,filo,bordo),spalla,carre);
    if(modello==2) {
      tela = manica ? base :
        mix(mix(base,spalla,b),mix(base,filo,(1.-fianco)*(1.-carre-bordo)),c);
    }
    if(modello==3) tela=mix(base,spalla,manica?carre:max(carre,fianco));
    if(modello==4) tela=mix(spalla,base,c);
    if(modello==5) tela=manica?base:mix(mix(spalla,filo,b),base,c);
    if(modello==6) tela=mix(base,filo,bordo);
    if(stampa) stampaNeve(tela,base,spalla,filo,modello,manica,sp,p,q,lato,t,taglio,px,vic,millimetri);
    if(!manica && (modello==2 || modello==4 || modello==5))
      d=min(d,modello==4 ? abs(q) : min(abs(p),abs(q)));
    if(modello==1 || modello==6)
      d=min(d,abs(sp+.043));
    vec3 elastico=manica && (modello==1||modello==3) ? spalla : base;
    tela=mix(tela,modello==4&&!manica?spalla:elastico*(manica?.50:.55),orlo);
    // Due pezze di tessuto da zaino proteggono gomito e avambraccio.
    // Sul busto il rinforzo si restringe sopra la cintura. Conserva
    // le tinte della stessa persona anche dove cambia il livello di dettaglio.
    float linea=manica ? t-.565+.108*x : taglio-.094;
    if(stampa && modello==1) linea=min(linea,-sp-.200); // pezza scura e filetto cominciano sotto l'ultima riga: sopra la velavano e la tagliavano a schegge
    float rinforzo=smoothstep(-px,px,linea)*(1.-orlo);
    float vivo=1.-smoothstep(.013-px,.013+px,abs(linea+.025));
    vec3 scuro = mix(tela*.35, vec3(.012,.019,.032),.42);
    vec3 contrasto = modello==0 ? base : (modello==3 ? spalla : filo);
    if(manica) {
      tela=mix(tela,scuro,rinforzo*.90);
      tela=mix(tela,contrasto,vivo*.91);
    } else {
      tela=mix(tela,scuro,rinforzo*.74);
      tela=mix(tela,contrasto,vivo*.62*(1.-carre)*(1.-orlo));
    }
    if(raglan) {
      // La pezza attraversa il giromanica, senza interrompersi alla cucitura.
      float taglioSpalla = smoothstep(-px,px,sp+.034);
      tela=mix(tela,mix(modello==5?filo:base,spalla,carre),taglioSpalla);
      d=min(d,abs(sp+.034));
    }
    d=min(d,abs(linea));
    col=mix(tela,col,zip);
  }
  float mm = d*(manica?570.:745.);
  float lungo = vUvp.x*(manica?840.:1280.);
  float filtro = 1.-smoothstep(.85,2.1,millimetri);
  float costa = 1.-smoothstep(.35,2.8+millimetri*.38,mm);
  float orditura = min(abs(mm-3.),abs(mm-7.5));
  float solco = 1.-smoothstep(.28,1.3,orditura);
  float punto = solco * (1.-smoothstep(.18,.39,abs(fract(lungo/3.6)-.5))) * filtro;
  float fascia = (1.-smoothstep(2.,11.,millimetri))*(1.-zip);
  // Polsino e orlo hanno una trama più spessa. Nei quarti laterali
  // la stoffa è rinforzata, con luce diffusa sul dritto e ombra al bordo.
  float telaFitta = max(orlo, manica?0.:smoothstep(.72,.955,lato)*(1.-smoothstep(.64,.74,t)));
  float coste = orlo*abs(fract(lungo/3.8)-.5)*filtro;
  float filoInLuce = .00034*punto-.00056*costa-.00022*solco*filtro+.00039*coste;
  gAlt += filoInLuce*fascia*vic;
  gOcc *= 1.-.26*costa*fascia;
  col *= 1.-.070*telaFitta - fascia*(.25*costa+.12*solco*filtro+.25*coste);
  col = mix(col,min(vec3(.84),col*1.49+.046),punto*.77*fascia);
  // Distinguere il rivestimento del piumino dalla saia. La marezzatura
  // è quella che ha già campionato la stoffa, filtrata prima dei riflessi.
  float materiale = piuma ? .785 : (nylon ? .834 : .876);
  float n = mix(.5, grana, 1.-smoothstep(.65,3.,millimetri));
  float piega = (crespo-.5)*(1.-smoothstep(3.,11.,millimetri));
  gRuvido = clamp(materiale+.08*telaFitta+.076*(n-.5)-.082*piega,.65,.95);
  gVello = piuma ? .16 : (nylon ? .22 : .32);
  gStoffa = piuma ? .79 : 1.;
  col *= 1.+(piuma?.135:.082)*piega;
}
`,u_=(()=>{let e=l_.indexOf(`  bool manica = vUvp.y > .645;`,l_.indexOf(`void giaccaNeve(`)),t=l_.indexOf(`    d=min(d,abs(linea));`,e);if(e<0||t<0)throw Error(`giacca svelta: non trovo il taglio`);return`void giaccaSvelta(inout vec3 col, vec3 base, vec3 spalla, vec3 filo, int modello, float zip) {
`+l_.slice(e,t).replace(/^.*stampaNeve\(.*$/m,``).replace(/^.*if\(stampa && modello==4 .*$/m,``)+`    col=mix(tela,col,zip);
  }
}
`})();new F(.041,-.012,-.061);const d_=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},f_=Math.PI,p_=(e,t)=>{let n=Math.sin(e*44.17+t*327.31)*43758.5453;return n-Math.floor(n)};function m_(e,t,n,r,i){let a=1-r-i;if(e.w[0]===255&&t.w[0]===255&&n.w[0]===255&&e.o[0]===t.o[0]&&t.o[0]===n.o[0])return[e.o,e.w];let o=/* @__PURE__ */ new Map,s=(e,t)=>{for(let n=0;n<4;n++)e.w[n]&&o.set(e.o[n],(o.get(e.o[n])||0)+e.w[n]*t)};s(e,a),s(t,r),s(n,i);let c=[...o].sort((e,t)=>t[1]-e[1]).slice(0,4);for(;c.length<4;)c.push([0,0]);let l=c.map(e=>Math.round(e[1]));return l[0]+=255-l[0]-l[1]-l[2]-l[3],[c.map(e=>e[0]),l]}function h_(e,t,n,r,i){if(i<.005)return;let[a,o,s]=t,c=Math.sign(a),l=Math.abs(a),u=Math.floor((a+.1)*92)*2.45+o*65+s*23+p_(n,1)*.86,d=d_(.004,.04,i),f=.5+.5*p_(n,2);for(let t=1;t<e.length;t++){let n=t/(e.length-1),a=e[t],s=Math.sin(f_*n*1.55+u);if(r){let e=d_(.034,.012,l);a[0]+=c*i*n*(.1*e+.055*s),a[1]+=i*n*(.19*e+.12*s*f),a[2]+=i*n*(.042+.048*Math.sin(u+2*n))}else{let e=d_(.12,.07,l),t=d_(1.63,1.58,o);a[0]+=i*n*d*(.148*s*f-c*t*.25*e),a[1]-=i*n*n*d*t*.14,a[2]+=i*n*d*(.14*t+.142*Math.cos(4.5*n+u))}}}function g_(e,t,n){let[r,,i]=e[0],a=Math.sign(r)||1,o=Math.atan2(r,i-.012),s=Math.floor(o*4.8+n*.7)*1.83+p_(t,1)*.6,c=p_(t,2),l=c>.91?1.18:.58+c*.35;for(let t=1;t<e.length;t++){let n=t/(e.length-1),r=e[t],o=r[1],c=d_(1.718,1.623,o)*l,d=d_(1.68,1.47,o),f=Math.sin(u(o)+s),p=Math.cos(u(o)*1.24+s);r[0]+=a*c*(.0045+.0065*f+.004*d*p),r[2]+=c*(.01*p+.019*d_(-.016,.055,i)*(1-.55*d)),r[1]-=c*.008*Math.cos(s)*n}function u(e){return(1.69-e)*(n%2?28:33)}}function*__(e,t,n,r,i,a){t>1||(yield*a(e,yield*i(n,t?28:225,(e,t)=>{let[n,r,i]=e;if(Math.abs(n)<.053||Math.abs(t[0])<.52||n*t[0]<0||r<1.661||r>1.713||i<.019||i>.08)return 0;let a=Math.abs(Math.atan2(n,i-.008)),o=1.667+.048*d_(1.11,.86,a)+.026*d_(1.28,1.52,a);return d_(o,o+.011,r)*d_(.86,1.02,a)},r+17),{lungo:(e,t)=>{let n=.013+.02*d_(1.67,1.72,e[1])+.022*p_(t,55)**6;return Math.min(n,e[1]-1.658)},largo:t?.0038:.0014,passi:t?3:5,attacco:!0,alza:(e,t)=>.0023+.0034*p_(t,7),base:-.00115,punta:.95,storta:1.04,verso:(e,t,n)=>[Math.sign(e[0])*.16,-1,-.28+.5*Math.sin(91*e[2]+r)+.36*(p_(n,2)-.5)]}))}const v_=[[65,1727,53],[79,1706,45],[86,1693,35],[87,1679,33],[86,1666,35],[83,1649,33]],y_=[[12,1695,-83],[17,1666,-84],[22,1646,-86],[25,1628,-79],[26,1619,-84],[21,1616,-89]],b_=[[58,1721,41],[79,1697,51],[90,1670,44],[94,1648,45],[93,1616,60],[88,1584,58],[89,1558,45],[96,1527,51],[97,1494,76],[94,1468,101]],x_=[[52,1698,-44],[61,1672,-65],[68,1649,-60],[68,1630,-49],[69,1617,-44],[73,1608,-49]],S_=[[23,1691,-64],[25,1670,-83],[38,1645,-81],[52,1629,-65],[68,1630,-53],[78,1646,-34]];function C_(e,t,n,r,i,a,o){if(t>1)return;let s=n.x/.0885,c=n.dietro/.1095;for(let n of[-1,1]){let l=n+.7*r,u=(i,u,d,f,p,m)=>{let h=i===v_,g=i===b_,_=i===y_||i===S_,v=g?24:10,y=t?Math.ceil(u/5):u;for(let u=0;u<y;u++){let b=u*2.4+l,x=r*39+u+n+1,S=Math.sqrt((u+.5)/y),C=(t?1.65:1)*d*(.7+.58*p_(x,27)),w=i===S_?.99:.96+.034*Math.sin(l)-p*p_(x,62),T=[],E=[],D=t?4:v;for(let e=0;e<=D;e++){let t=e/D,[o,u,d]=a(i,t*w),p=b+t*(.65+.66*Math.sin(l)),m=f*S*(1-.5*t*t)*(g?.3+.7*d_(0,.31,t):1),v=m*Math.cos(p),y=m*Math.sin(p),x=Math.sin(t*7+l)*t,C=o*s+(_?v*1.35:v*.6)+(g?5:2)*x,O=u+(_?1.1:.3)*y-(i===x_?1.8*r:0),k=d*(d<0?c:1)+(_?y*.4:y)+(g?8:2)*x;T.push([n*C*.001,O*.001,k*.001]),E.push([n*(_?.3:1),.05,_?-1:h||g?.45:-.55])}let O=u%6==0?3:u%5==1?2:0;e.ciocca(T,E,e=>.001*C*(.62+.38*d_(0,.35,e))*(1-.96*e*e*e),{tinta:O,seme:x%32,molle:m,storta:.82*Math.cos(b),ossa:g?o:null})}};i===`lunghi`?u(b_,17,1.75,12,.48,7):i===`trecce`?u(S_,22,2.65,18,0,0):(u(v_,14,1.7,9,.3,0),u(y_,13,2.6,14,.29,1),u(x_,10,1.95,10,.24,1))}}const w_=Math.PI,T_=[0,3.8,7.5,11,15,19,23.5,26.75,30,34,38,45,54,66,78,88,94,99,105,113,127,149,180];[...T_.slice(1).reverse(),...T_.map(e=>-e)].map(e=>e*w_/180),[-118,-115,-109,-102,-94,-83,-76,-70,-65,-61,-58,-55,-50,-45,-41,-37,-33,-29,-23,-15,-8,-2,1,5,9,12,17,24,31,40,54,72].map(e=>e/1e3);const{sin:E_,cos:e1,abs:t1,PI:n1}=Math;2*n1,new F,new F,new it,new F,new F;const H=(e,t,n=!1)=>({t:e,duro:n,...t}),r1=[[0,0,-1],[0,0,-1]],i1=[[-.2,-.85,.45],[.2,-.85,.45]],a1=[[-.15,.2,-1],[.15,.2,-1]],o1=H(2.92,{a:[.01,.84,.06],su:[.02,.96,-.28],fr:[0,-.28,-.96],m:[[-.4,.98,-.32],[.4,.96,-.32]],g:[[-.8,-.1,.5],[.8,-.1,.5]],p:[[-.18,.13,0],[.18,.13,-.02]],gi:[[-.1,.1,-1],[.1,.1,-1]],sc:r1,as:[[-.2,-.8,.55],[.2,-.8,.55]],te:[2,0]}),s1=[H(1.94,{a:[.27,.27,.12],su:[.5,.72,-.48],fr:[.05,-.52,-.85],m:[[.02,.44,-.46],[.86,.08,-.04]],g:[[-.8,.3,.3],[1,.4,.2]],p:[[-.2,.13,-.12],[.08,.13,-.2]],gi:[[-.1,.6,-.8],[.1,.7,-.7]],sc:r1,as:[[-.3,-.6,.7],[.4,-.2,.9]],te:[4,10]}),H(2.36,{a:[.14,.46,.1],su:[.3,.72,-.62],fr:[0,-.64,-.77],m:[[-.38,.62,-.5],[.66,.2,-.12]],g:[[-.9,.1,.4],[1,.3,.3]],p:[[-.18,.13,-.04],[.16,.13,-.08]],gi:[[-.1,.3,-1],[.1,.3,-1]],sc:r1,as:[[-.35,-.8,.4],[.3,-.5,.8]],te:[6,4]}),o1],c1=[H(2.02,{a:[.1,.27,.27],su:[.06,.95,-.28],fr:[0,-.28,-.96],m:[[-.44,.08,.5],[.52,.08,.48]],g:[[-.5,.4,-.8],[.5,.4,-.8]],p:[[-.18,.13,-.12],[.22,.13,-.14]],gi:[[-.2,1,-.6],[.2,1,-.6]],sc:r1,as:[[-.2,-.3,.93],[.2,-.3,.93]],te:[-6,0]}),H(2.36,{a:[.03,.42,.19],su:[.02,.58,-.81],fr:[0,-.81,-.58],m:[[-.42,.56,-.66],[.44,.6,-.68]],g:[[-.8,-.3,.3],[.8,-.3,.3]],p:[[-.19,.13,-.02],[.2,.13,-.04]],gi:[[-.25,.3,-1],[.25,.3,-1]],sc:r1,as:[[-.3,-.4,.85],[.3,-.4,.85]],te:[16,0]}),o1],l1=H(2.12,{a:[.02,.53,.16],su:[.03,.88,-.47],fr:[0,-.47,-.88],m:[[-.19,.66,-.3],[.5,.5,-.34]],g:[[-1,.1,.4],[.9,-.2,.4]],p:[[-.18,.13,-.24],[.16,.16,.55]],gi:[[-.12,.6,-.9],[.05,-1,-.5]],sc:[[0,0,-1],[0,-.7,-.7]],as:[[-.2,-.5,.85],[.15,-.75,.6]],te:[6,0]}),u1=H(2.5,{a:[-.02,.64,.02],su:[.02,.68,-.73],fr:[0,-.73,-.68],m:[[-.2,.62,-.3],[.46,.6,-.42]],g:[[-1,.3,.3],[.9,-.1,.4]],p:[[-.18,.13,-.16],[.17,.2,.2]],gi:[[-.1,.4,-1],[.1,-.2,-1]],sc:[[0,0,-1],[0,-.2,-1]],as:[[-.2,-.6,.78],[.15,-.8,.55]],te:[12,0]}),d1=[H(2.02,{a:[.07,.25,.27],su:[.06,.76,-.65],fr:[0,-.65,-.76],m:[[-.34,.6,-.42],[.38,.58,-.4]],g:[[-1,-.1,.2],[1,-.1,.2]],p:[[-.18,.13,-.08],[.18,.13,-.1]],gi:[[-.15,.9,-.7],[.15,.9,-.7]],sc:r1,as:[[-.25,-.55,-.7],[.25,-.55,-.7]],te:[2,0]}),H(2.42,{a:[.03,.47,.15],su:[.03,.66,-.75],fr:[0,-.75,-.66],m:[[-.32,.72,-.44],[.34,.7,-.42]],g:[[-1,.1,.4],[1,.1,.4]],p:[[-.18,.13,0],[.18,.13,-.02]],gi:[[-.1,.4,-1],[.1,.4,-1]],sc:r1,as:[[-.25,-.65,-.5],[.25,-.65,-.5]],te:[8,0]}),o1],f1=[H(1.96,{a:[.05,.18,.42],su:[.06,.95,-.3],fr:[0,-.3,-.95],m:[[-.13,1,.06],[.46,.08,.66]],g:[[-1,-.1,.1],[.5,.4,-.8]],p:[[-.2,.14,-.16],[.2,.14,-.14]],gi:[[-.15,1,-.4],[.15,1,-.4]],sc:r1,as:[[-.5,-.4,.75],[.15,-.35,.92]],te:[22,-10]}),{...l1,t:2.36},{...u1,t:2.64},{...o1,t:2.96}],p1=[H(1.96,{a:[.1,.42,.14],su:[.12,.42,-.9],fr:[0,-.9,-.42],m:[[-.24,.08,-.5],[.46,.08,-.46]],g:[[-1,.4,.3],[1,.4,.3]],p:[[-.2,.13,-.02],[.18,.16,.5]],gi:[[-.5,.3,-.9],[.1,-1,-.5]],sc:[[0,0,-1],[0,-.6,-.8]],as:[[-.3,-.1,.95],[.3,-.1,.95]],te:[24,6]}),H(2.34,{a:[.04,.6,.1],su:[.03,.22,-.975],fr:[0,-.975,-.22],m:[[-.32,.12,-.54],[.34,.12,-.52]],g:[[-1,.3,.3],[1,.3,.3]],p:[[-.2,.13,-.02],[.2,.15,.08]],gi:[[-.2,.1,-1],[.2,.1,-1]],sc:r1,as:[[-.3,-.05,.95],[.3,-.05,.95]],te:[16,-8]}),H(2.64,{a:[.02,.62,.1],su:[.02,.6,-.8],fr:[0,-.8,-.6],m:[[-.24,.56,-.3],[.24,.56,-.32]],g:[[-1,.2,.4],[1,.2,.4]],p:[[-.18,.13,0],[.18,.13,0]],gi:[[-.1,.1,-1],[.1,.1,-1]],sc:r1,as:[[-.3,-.5,.8],[.3,-.5,.8]],te:[10,0]}),{...o1,t:2.96}],m1=[H(.22,{a:[.24,.62,.04],su:[.4,.84,-.36],fr:[.05,-.38,-.92],m:[[-.62,1.2,-.3],[.72,.72,-.35]],g:[[-1,.1,.2],[.8,-.4,.3]],p:[[-.14,.24,-.06],[.22,.13,-.08]],gi:[[-.15,.2,-1],[.3,.2,-1]],sc:[[.12,.08,-1],[.1,0,-1]],as:[[-.6,-.3,.75],[.6,-.6,.5]],te:[-4,-12]}),H(.52,{a:[.42,.19,.1],su:[.86,.34,-.36],fr:[.14,-.05,-.99],m:[[.18,.86,-.42],[1.06,.09,-.46]],g:[[-.4,.9,.2],[.3,.1,.9]],p:[[-.18,.5,-.12],[-.18,.14,-.34]],gi:[[-.1,1,-.6],[-.2,.45,-1]],sc:[[.05,.3,-.95],[-.25,0,-.97]],as:[[-.2,.45,.87],[.75,-.05,.66]],te:[2,-20]},!0),H(1.05,{a:[.44,.17,.14],su:[.93,.22,.2],fr:[.05,.3,-.95],m:[[.42,.52,-.38],[1.15,.08,.02]],g:[[-.2,1,.3],[.2,.2,-1]],p:[[-.25,.3,-.24],[-.3,.14,-.14]],gi:[[-.2,1,-.4],[-.2,.7,-.75]],sc:[[-.3,.12,-.95],[-.45,0,-.9]],as:[[-.1,-.2,.97],[.55,-.02,.83]],te:[6,-12]}),H(1.5,{a:[.34,.19,.18],su:[.62,.72,-.16],fr:[0,-.1,-.99],m:[[0,.5,-.5],[.86,.09,.1]],g:[[-.7,.4,.4],[1,.4,.2]],p:[[-.24,.16,-.3],[-.04,.13,-.36]],gi:[[-.3,.9,-.6],[0,.9,-.6]],sc:[[-.12,.02,-1],[-.18,0,-1]],as:[[-.2,-.5,.85],[.35,-.3,.9]],te:[8,6]})],h1=[H(.13,{a:[.08,.72,.03],su:[.14,.92,-.36],fr:[.04,-.37,-.93],m:[[-.66,1.12,-.26],[.66,.84,-.32]],g:[[-1,0,.2],[.9,-.3,.3]],p:[[-.3,.15,-.06],[.02,.13,-.08]],gi:[[-.1,.2,-1],[.25,.2,-1]],sc:[[.06,.04,-1],[.1,0,-1]],as:[[-.6,-.2,.75],[.6,-.55,.55]],te:[-6,-10]}),H(.31,{a:[.24,.43,.08],su:[.46,.84,-.28],fr:[.1,-.3,-.95],m:[[-.36,1.12,-.3],[.82,.3,.02]],g:[[-.8,.5,.2],[.7,.2,.6]],p:[[-.42,.24,-.12],[-.24,.13,-.2]],gi:[[-.1,.6,-.9],[.1,.5,-1]],sc:[[.1,.14,-.98],[.02,0,-1]],as:[[-.4,.15,.9],[.7,-.15,.7]],te:[4,-20]}),H(.5,{a:[.36,.18,.12],su:[.7,.64,-.3],fr:[.16,.2,-.96],m:[[-.02,.86,-.42],[.98,.08,.06]],g:[[-.5,.8,.2],[.8,.3,.5]],p:[[-.4,.42,-.2],[-.42,.16,-.26]],gi:[[-.1,1,-.6],[-.1,.6,-1]],sc:[[-.02,.3,-.95],[-.2,.04,-.98]],as:[[-.2,.35,.9],[.6,0,.8]],te:[12,-26]},!0),H(.76,{a:[.42,.17,.14],su:[.94,.3,.02],fr:[.04,.06,-.99],m:[[.3,.62,-.46],[1.14,.09,-.1]],g:[[-.3,1,.2],[.3,.2,-1]],p:[[-.3,.44,-.3],[-.38,.2,-.16]],gi:[[-.1,1,-.5],[-.1,.8,-.7]],sc:[[-.18,.34,-.92],[-.34,.14,-.93]],as:[[-.1,.1,1],[.6,0,.8]],te:[16,8]}),H(1.14,{a:[.38,.17,.14],su:[.88,.44,.06],fr:[.06,.1,-.99],m:[[.3,.36,-.42],[1.02,.08,-.12]],g:[[-.4,.9,.3],[.6,.5,.3]],p:[[-.12,.2,-.46],[-.42,.13,-.12]],gi:[[-.1,1,-.4],[-.1,.6,-.9]],sc:[[-.2,.06,-.98],[-.4,0,-.92]],as:[[-.1,-.2,.97],[.5,-.04,.86]],te:[4,-18]}),H(1.54,{a:[.33,.18,.18],su:[.6,.76,-.2],fr:[0,-.18,-.98],m:[[.02,.46,-.48],[.88,.08,.12]],g:[[-.7,.4,.4],[1,.4,.2]],p:[[-.2,.15,-.38],[-.14,.13,-.24]],gi:[[-.3,.9,-.6],[0,.9,-.6]],sc:[[-.12,.02,-1],[-.18,0,-1]],as:[[-.2,-.5,.85],[.35,-.3,.9]],te:[16,8]})],g1=[m1[0],m1[1],H(.92,{a:[.36,.16,.2],su:[.5,.14,.855],fr:[.3,.95,-.1],m:[[-.3,.55,.45],[1.05,.07,.6]],g:[[-1,.3,0],[.8,.2,-.5]],p:[[-.05,.62,-.02],[.34,.48,-.3]],gi:[[-.3,1,-.4],[.3,1,-.3]],sc:[[-.2,.55,-.8],[.25,.6,-.75]],as:[[-.7,.3,.6],[.9,.05,.3]],te:[22,-15]},!0),H(1.4,{a:[.28,.16,.24],su:[.55,.16,.82],fr:[-.1,.99,-.12],m:[[-.55,.07,.3],[1,.07,.4]],g:[[-.3,.1,-1],[.3,.1,-1]],p:[[-.02,.2,-.3],[.38,.16,-.26]],gi:[[-.1,1,-.2],[.1,1,-.2]],sc:[[-.1,.1,-1],[.1,.1,-1]],as:[[-.3,-.02,.95],[.3,-.02,.95]],te:[30,18]}),H(1.72,{a:[.18,.18,.3],su:[.12,.9,-.42],fr:[0,-.42,-.9],m:[[-.48,.08,.55],[.6,.08,.5]],g:[[-.6,.4,-.7],[.6,.4,-.7]],p:[[-.14,.14,-.3],[.26,.14,-.3]],gi:[[-.1,1,-.45],[.1,1,-.45]],sc:r1,as:[[-.2,-.35,.92],[.2,-.35,.92]],te:[4,0]})],_1=[H(.12,{a:[0,.8,-.16],su:[0,.8,-.6],fr:[0,-.6,-.8],m:[[-.5,.92,-.62],[.52,.98,-.56]],g:[[-1,-.3,0],[1,-.3,0]],p:[[-.17,.18,.14],[.18,.16,.1]],gi:a1,sc:[[0,-.12,-1],[0,-.08,-1]],as:i1,te:[-14,0]}),H(.27,{a:[.02,.7,-.36],su:[.08,.16,-.98],fr:[.05,-.98,-.16],m:[[-.36,.42,-1.02],[.34,.2,-1.06]],g:[[-1,.2,0],[1,.3,0]],p:[[-.2,.36,.18],[.2,.26,.2]],gi:[[-.15,-.3,-1],[.15,-.3,-1]],sc:[[-.1,-.35,-.93],[.12,-.3,-.94]],as:[[-.5,.1,.86],[.5,.05,.86]],te:[30,14]}),H(.42,{a:[.03,.52,-.42],su:[.14,-.42,-.9],fr:[.06,-.9,.42],m:[[-.42,.08,-1],[.44,.08,-.86]],g:[[-1,.5,.2],[1,.6,.2]],p:[[-.24,.42,.14],[.24,.24,.12]],gi:[[-.25,-.5,-.85],[.3,-.3,-.9]],sc:[[-.25,-.4,-.88],[.25,-.35,-.9]],as:[[-.55,.05,.85],[.55,.05,.83]],te:[16,32]},!0),H(.6,{a:[.04,.22,-.32],su:[.14,0,-.99],fr:[.05,-.99,0],m:[[-.46,.08,-.98],[.42,.08,-.7]],g:[[-1,.5,.3],[1,.5,.4]],p:[[-.28,.44,.24],[.3,.26,.36]],gi:[[-.4,-.8,-.4],[.45,-.6,-.5]],sc:[[-.4,-.45,-.8],[.5,-.25,-.83]],as:[[-.6,.05,.8],[.5,.05,.86]],te:[26,38]},!0),H(.88,{a:[.06,.16,-.2],su:[.22,.08,-.97],fr:[.16,-.98,-.05],m:[[-.5,.08,-1.02],[.36,.08,-.48]],g:[[-1,.4,.2],[1,.4,.3]],p:[[-.22,.13,.56],[.42,.13,.22]],gi:[[-.3,-.8,-.3],[.95,.05,-.35]],sc:[[-.6,-.1,-.8],[.85,-.1,-.5]],as:[[-.6,.05,.8],[.5,.05,.86]],te:[30,30]}),H(1.24,{a:[.05,.16,-.16],su:[.14,.12,-.98],fr:[.08,-.98,-.12],m:[[-.42,.08,-.78],[.4,.08,-.5]],g:[[-1,.5,.3],[1,.5,.3]],p:[[-.2,.13,.58],[.38,.13,.3]],gi:[[-.3,-.8,-.3],[.9,-.05,-.4]],sc:[[-.55,-.1,-.83],[.8,-.1,-.6]],as:[[-.6,.05,.8],[.5,.05,.86]],te:[44,-18]}),H(1.54,{a:[.02,.25,-.02],su:[.05,.5,-.86],fr:[0,-.86,-.5],m:[[-.3,.08,-.5],[.34,.08,-.48]],g:[[-1,.2,.4],[1,.2,.4]],p:[[-.19,.14,.56],[.24,.14,.4]],gi:[[-.15,-.9,-.3],[.3,-.8,-.5]],sc:[[0,-.05,-1],[.2,0,-1]],as:[[-.3,-.1,.95],[.3,-.1,.95]],te:[10,0]}),H(1.8,{a:[.02,.45,.1],su:[.04,.5,-.86],fr:[0,-.86,-.5],m:[[-.32,.09,-.5],[.34,.09,-.5]],g:[[-1,.5,.3],[1,.5,.3]],p:[[-.19,.16,.42],[.2,.14,.2]],gi:[[-.15,-.7,-.7],[.15,0,-1]],sc:[[0,-.05,-1],[0,0,-1]],as:[[-.3,-.1,.95],[.3,-.1,.95]],te:[26,0]})],v1=[H(.18,{a:[0,.46,.3],su:[0,.88,-.47],fr:[0,-.47,-.88],m:[[-.66,.95,-.3],[.66,.92,-.26]],g:[[-1,0,.3],[1,0,.3]],p:[[-.2,.13,-.14],[.2,.13,-.16]],gi:a1,sc:r1,as:[[-.7,-.3,.65],[.7,-.3,.65]],te:[-8,0]}),H(.46,{a:[.06,.17,.46],su:[.14,.82,.55],fr:[.05,.55,-.83],m:[[-.66,.6,.2],[.56,.09,.82]],g:[[-1,.2,.3],[.9,.3,.4]],p:[[-.2,.22,-.24],[.2,.2,-.28]],gi:[[-.15,1,-.3],[.15,1,-.3]],sc:[[-.05,.32,-.95],[.05,.28,-.96]],as:[[-.6,.4,.7],[.3,-.05,.95]],te:[-18,0]},!0),H(1.05,{a:[.2,.15,.5],su:[.45,.24,.86],fr:[0,.95,-.3],m:[[-.5,.42,.55],[1,.07,.72]],g:[[-1,.5,0],[.8,.2,-.6]],p:[[-.12,.5,-.14],[.26,.2,-.3]],gi:[[-.2,1,-.4],[.2,1,-.2]],sc:[[-.15,.55,-.82],[.1,.15,-.98]],as:[[-.6,.3,.75],[.7,-.02,.7]],te:[32,-10]}),H(1.65,{a:[.16,.18,.4],su:[.2,.93,-.3],fr:[0,-.3,-.95],m:[[-.44,.08,.66],[.56,.08,.6]],g:[[-.5,.4,-.8],[.5,.4,-.8]],p:[[-.18,.14,-.22],[.2,.14,-.24]],gi:[[-.1,1,-.4],[.1,1,-.4]],sc:r1,as:[[-.15,-.35,.92],[.15,-.35,.92]],te:[2,0]})],y1=[H(.1,{a:[0,.82,.1],su:[0,.66,-.75],fr:[0,-.75,-.66],m:[[-.22,1.12,-.66],[.24,1.08,-.68]],g:[[-1,-.6,0],[1,-.6,0]],p:[[-.17,.13,0],[.18,.13,-.04]],gi:a1,sc:r1,as:[[-.5,-.3,.8],[.5,-.3,.8]],te:[-20,0]},!0),H(.34,{a:[0,.56,.36],su:[.04,.84,.54],fr:[0,.54,-.84],m:[[-.76,1.22,.1],[.74,1.3,.02]],g:[[-1,-.2,0],[1,-.2,0]],p:[[-.2,.24,-.04],[.22,.34,-.1]],gi:a1,sc:[[-.1,.25,-.96],[.15,.4,-.9]],as:[[-.8,.3,.5],[.8,.2,.55]],te:[14,0]}),H(.66,{a:[.03,.15,.6],su:[.07,.12,.99],fr:[0,.99,-.12],m:[[-.82,.07,.95],[.84,.07,1.05]],g:[[-.5,.2,-.85],[.5,.2,-.85]],p:[[-.26,.46,.02],[.3,.64,.14]],gi:[[-.2,1,-.2],[.2,.8,.4]],sc:[[-.2,.55,-.8],[.25,.75,-.6]],as:[[-.85,.02,.5],[.85,.02,.5]],te:[14,0]},!0),H(1.25,{a:[.03,.15,.6],su:[.07,.13,.99],fr:[.08,.99,-.12],m:[[-.7,.07,.8],[.3,.34,1.1]],g:[[-.5,.2,-.85],[.9,.5,-.4]],p:[[-.26,.16,-.02],[.24,.15,-.14]],gi:[[-.15,1,-.2],[.15,1,-.2]],sc:[[-.15,.12,-.98],[.2,.05,-.97]],as:[[-.85,.02,.5],[.4,.2,.9]],te:[20,-32]}),H(1.68,{a:[.05,.18,.46],su:[.08,.86,-.5],fr:[0,-.5,-.87],m:[[-.46,.08,.72],[.48,.08,.7]],g:[[-.5,.4,-.8],[.5,.4,-.8]],p:[[-.2,.14,-.16],[.2,.14,-.2]],gi:[[-.15,1,-.4],[.15,1,-.4]],sc:r1,as:[[-.15,-.35,.92],[.15,-.35,.92]],te:[-10,26]})],b1=[H(.2,{a:[.14,.72,.14],su:[.38,.8,.46],fr:[-.2,.45,-.87],m:[[-.72,1.42,.05],[.66,.9,-.55]],g:[[-1,.2,0],[.8,-.5,.2]],p:[[-.32,.42,.14],[.26,.2,-.16]],gi:[[-.4,.2,-.9],[.3,.2,-.9]],sc:[[-.5,.3,-.8],[.35,.1,-.93]],as:[[-.8,.4,.4],[.7,-.5,.5]],te:[-6,24]}),H(.55,{a:[.2,.16,.34],su:[.3,.13,.945],fr:[.05,.99,-.14],m:[[-.66,.5,.6],[.92,.07,.62]],g:[[-1,.4,-.3],[.7,.2,-.7]],p:[[-.12,.72,.1],[.42,.56,-.14]],gi:[[-.4,.8,-.5],[.4,.8,-.3]],sc:[[-.45,.6,-.66],[.4,.45,-.8]],as:[[-.6,.6,.5],[.95,.05,.3]],te:[30,12]},!0),H(1.05,{a:[.34,.17,.32],su:[.88,.2,.43],fr:[-.3,.6,-.74],m:[[.3,.62,-.05],[1.15,.08,.34]],g:[[-.4,.9,.2],[.3,.1,-.95]],p:[[-.3,.36,-.14],[-.24,.14,-.04]],gi:[[-.2,1,-.4],[-.1,.7,-.7]],sc:[[-.3,.3,-.9],[-.45,.02,-.89]],as:[[-.3,.1,.95],[.5,-.02,.86]],te:[16,-14]}),H(1.6,{a:[.24,.19,.28],su:[.42,.86,-.28],fr:[0,-.3,-.95],m:[[-.2,.34,-.4],[.78,.09,.34]],g:[[-.7,.4,.4],[1,.4,.2]],p:[[-.2,.15,-.26],[.06,.14,-.3]],gi:[[-.2,1,-.5],[.05,1,-.5]],sc:[[-.05,.02,-1],[-.1,0,-1]],as:[[-.2,-.4,.9],[.35,-.3,.9]],te:[4,8]})];[...h1,...s1],[...g1,...c1],[..._1],[...v1,...d1],[...y1,...f1],[...b1,...p1],[...g1,...p1],[...b1,...p1],[...y1,...f1],[...b1,...p1],[...g1,...p1];const x1=(e,t)=>({...e,t});x1(h1[0],.13),x1(h1[1],.29),H(.48,{a:[.32,.17,.18],su:[.56,.5,.66],fr:[-.24,.8,-.55],m:[[-.36,.94,.16],[.96,.08,.46]],g:[[-1,.3,0],[.7,.3,-.6]],p:[[-.14,.38,-.44],[.12,.2,-.48]],gi:[[-.2,1,-.4],[.1,1,-.4]],sc:[[-.1,.36,-.93],[.1,.2,-.98]],as:[[-.7,.5,.5],[.8,0,.6]],te:[26,-10]},!0),H(.74,{a:[.33,.13,.22],su:[.46,.42,.78],fr:[-.2,.9,-.38],m:[[-.56,.42,.44],[1.04,.08,.7]],g:[[-1,.3,-.2],[.7,.2,-.7]],p:[[-.16,.46,-.42],[.22,.28,-.5]],gi:[[-.2,1,-.2],[.2,1,-.3]],sc:[[-.2,.62,-.76],[.2,.42,-.88]],as:[[-.8,.2,.55],[.8,0,.6]],te:[34,12]}),H(1.06,{a:[.3,.16,.24],su:[.46,.34,.82],fr:[-.2,.92,-.32],m:[[-.42,.42,.2],[.94,.07,.24]],g:[[-1,.3,.2],[.8,.5,-.3]],p:[[-.2,.14,-.56],[.26,.4,-.3]],gi:[[-.2,1,-.3],[.25,1,-.2]],sc:[[-.15,.24,-.96],[.25,.42,-.87]],as:[[-.6,.2,.75],[.6,-.02,.8]],te:[38,4]}),H(1.38,{a:[.28,.16,.26],su:[.46,.56,.68],fr:[-.25,.78,-.56],m:[[.06,.4,-.06],[.9,.07,.3]],g:[[-.7,.5,.4],[.9,.4,-.2]],p:[[-.2,.16,-.42],[.2,.15,-.38]],gi:[[-.15,1,-.35],[.15,1,-.35]],sc:[[-.15,.1,-.98],[.1,.06,-.99]],as:[[-.3,-.2,.93],[.5,-.05,.86]],te:[26,-10]}),x1(v1[3],1.72);const S1=[x1(v1[0],.16),x1(y1[2],.44),H(.9,{a:[.02,.15,.5],su:[-.1,.12,.99],fr:[.05,.99,-.12],m:[[-.9,.12,.6],[.72,.34,1.16]],g:[[-.6,.3,-.7],[.6,.4,-.7]],p:[[-.36,.3,-.1],[.3,.7,.04]],gi:[[-.4,1,-.2],[.3,.9,.1]],sc:[[-.4,.3,-.87],[.3,.7,-.65]],as:[[-.9,.05,.4],[.7,.3,.6]],te:[24,20]}),H(1.35,{a:[.02,.15,.5],su:[.04,.18,.98],fr:[0,.98,-.18],m:[[-.72,.08,.5],[.74,.08,.52]],g:[[-.5,.2,-.85],[.5,.2,-.85]],p:[[-.28,.18,-.12],[.26,.18,-.16]],gi:[[-.2,1,-.2],[.2,1,-.2]],sc:[[-.2,.12,-.97],[.2,.1,-.97]],as:[[-.7,.02,.7],[.7,.02,.7]],te:[30,-20]}),x1(y1[4],1.74)];H(.12,{a:[.02,.8,-.08],su:[.1,.88,-.46],fr:[0,-.46,-.88],m:[[-.7,1,0],[.64,1.18,-.36]],g:[[-1,0,.3],[1,0,.2]],p:[[-.1,.13,-.04],[.1,.17,.06]],gi:[[.1,.1,-1],[-.1,.1,-1]],sc:[[.34,0,-.94],[-.32,-.04,-.94]],as:[[-.7,-.1,.7],[.7,-.2,.66]],te:[22,0]}),H(.27,{a:[.02,.72,-.3],su:[.06,.3,-.95],fr:[0,-.95,-.3],m:[[-.6,.98,-.72],[.5,.56,-1.04]],g:[[-1,.2,0],[1,-.1,0]],p:[[-.1,.24,.16],[.12,.34,.2]],gi:[[0,-.2,-1],[0,-.3,-1]],sc:[[.3,-.3,-.9],[-.3,-.4,-.87]],as:[[-.6,.2,.75],[.6,0,.8]],te:[20,-6]}),H(.42,{a:[.01,.52,-.42],su:[.02,-.26,-.965],fr:[0,-.965,.26],m:[[-.46,.1,-1.06],[.42,.08,-1.12]],g:[[-1,.4,0],[1,.4,0]],p:[[-.04,.3,.26],[.2,.62,.1]],gi:[[-.2,-.3,-1],[.3,-.7,-.8]],sc:[[.5,-.3,-.8],[-.62,-.5,-.6]],as:[[-.6,.2,.75],[.6,.2,.75]],te:[28,6]},!0),H(.66,{a:[.03,.5,-.4],su:[.06,-.38,-.92],fr:[.02,-.92,.38],m:[[-.62,.08,-.9],[.58,.08,-.98]],g:[[-1,.5,.2],[1,.5,.2]],p:[[-.2,.34,.26],[.22,.2,.22]],gi:[[-.2,-.6,-.8],[.2,-.4,-.9]],sc:[[-.2,-.5,-.84],[.25,-.25,-.93]],as:[[-.8,.05,.6],[.75,.05,.65]],te:[14,14]}),H(1.02,{a:[.1,.3,-.2],su:[.02,-.1,-.995],fr:[.12,-.98,.1],m:[[-.5,.08,-.78],[.5,.08,-.66]],g:[[-1,.5,.3],[1,.5,.3]],p:[[-.2,.16,.4],[.3,.16,.36]],gi:[[-.2,-.8,-.6],[.35,-.7,-.6]],sc:[[-.3,-.2,-.93],[.4,-.2,-.9]],as:[[-.7,.05,.7],[.7,.05,.7]],te:[30,-16]}),H(1.6,{a:[.02,.4,.02],su:[.02,.34,-.94],fr:[0,-.94,-.34],m:[[-.32,.08,-.6],[.34,.08,-.58]],g:[[-1,.4,.3],[1,.4,.3]],p:[[-.2,.16,.46],[.2,.16,.4]],gi:[[-.15,-.9,-.5],[.15,-.9,-.5]],sc:[[0,-.05,-1],[0,-.05,-1]],as:[[-.4,-.05,.9],[.4,-.05,.9]],te:[46,18]}),x1(_1[0],.13),H(.3,{a:[.02,.58,-.26],su:[.5,.2,-.84],fr:[-.2,-.95,-.3],m:[[0,.42,-.92],[.5,.2,-.78]],g:[[-1,.2,.1],[.9,.4,.3]],p:[[-.24,.34,.2],[.1,.24,.16]],gi:[[-.3,-.2,-1],[.2,-.2,-1]],sc:[[-.18,-.2,-.96],[.18,-.2,-.96]],as:[[-.6,.1,.8],[.6,.1,.8]],te:[38,-24]}),H(.46,{a:[.08,.42,-.16],su:[.74,.34,-.58],fr:[-.3,-.78,-.55],m:[[.12,.42,-.58],[.66,.16,-.3]],g:[[-.8,.4,.2],[.7,.5,.5]],p:[[-.36,.3,-.06],[-.02,.44,-.3]],gi:[[-.4,.2,-1],[.3,.5,-.8]],sc:[[-.5,-.2,-.84],[.4,.15,-.9]],as:[[-.8,.1,.6],[.8,.1,.6]],te:[42,-20]}),H(.74,{a:[.1,.24,.12],su:[.7,.54,-.46],fr:[-.2,-.45,-.86],m:[[.1,.4,-.36],[.72,.16,.06]],g:[[-.8,.3,.4],[.7,.4,.4]],p:[[-.34,.2,-.16],[-.04,.34,-.36]],gi:[[-.2,.9,-.6],[.2,.9,-.6]],sc:[[-.2,.06,-.97],[.2,.1,-.97]],as:[[-.7,.1,.7],[.7,.1,.7]],te:[34,-10]}),H(.98,{a:[.14,.17,.3],su:[.66,.42,.62],fr:[-.14,.78,-.6],m:[[-.16,.5,.06],[.86,.08,.46]],g:[[-.8,.5,.2],[.6,.4,-.6]],p:[[-.34,.14,-.3],[.02,.3,-.4]],gi:[[-.3,1,-.3],[.1,1,-.3]],sc:[[-.2,.1,-.97],[.1,.2,-.97]],as:[[-.6,.2,.75],[.7,0,.7]],te:[30,-16]},!0),H(1.26,{a:[.16,.17,.32],su:[.5,.56,.66],fr:[-.1,.72,-.62],m:[[-.12,.3,-.04],[.8,.08,.6]],g:[[-.8,.4,.3],[.6,.3,-.7]],p:[[-.3,.14,-.36],[.16,.14,-.42]],gi:[[-.3,1,-.3],[.2,1,-.3]],sc:[[-.2,.05,-.98],[.15,.03,-.98]],as:[[-.5,0,.85],[.6,0,.8]],te:[36,14]}),x1(v1[3],1.66),H(.14,{a:[.04,.77,0],su:[.12,.88,-.46],fr:[0,-.46,-.88],m:[[-.66,1.1,-.22],[.64,.98,-.4]],g:[[-1,.1,.2],[1,0,.2]],p:[[-.19,.13,-.08],[.08,.2,.02]],gi:[[-.1,.2,-1],[.1,.1,-1]],sc:[[.04,0,-1],[-.2,.04,-.98]],as:[[-.7,-.2,.7],[.5,-.4,.75]],te:[6,-10]}),H(.33,{a:[.14,.62,.1],su:[.34,.72,-.6],fr:[.05,-.62,-.78],m:[[-.7,.96,-.12],[.62,.44,-.56]],g:[[-1,.2,.2],[1,0,.2]],p:[[-.22,.13,-.12],[.3,.2,-.04]],gi:[[-.1,.4,-1],[.3,.4,-1]],sc:[[.02,0,-1],[.2,.06,-.98]],as:[[-.7,-.1,.7],[.4,-.35,.85]],te:[10,-14]}),H(.56,{a:[.17,.44,.2],su:[.38,.62,-.69],fr:[.05,-.7,-.7],m:[[-.52,.72,-.34],[.64,.24,-.36]],g:[[-1,.2,.3],[1,.3,.2]],p:[[-.2,.13,-.1],[.32,.13,-.08]],gi:[[-.2,.7,-.8],[.35,.6,-.9]],sc:[[0,0,-1],[.1,0,-1]],as:[[-.5,-.3,.8],[.35,-.2,.9]],te:[16,6]},!0),H(1.2,{a:[.13,.46,.2],su:[.26,.7,-.66],fr:[.03,-.68,-.73],m:[[-.36,.62,-.42],[.6,.27,-.36]],g:[[-1,.2,.4],[1,.2,.3]],p:[[-.19,.13,-.08],[.28,.13,-.07]],gi:[[-.15,.7,-.85],[.3,.6,-.9]],sc:[[0,0,-1],[.06,0,-1]],as:[[-.3,-.4,.86],[.35,-.22,.9]],te:[4,-14]}),H(.15,{a:[0,.74,.16],su:[.03,.5,.866],fr:[0,.866,-.5],m:[[-.7,1.35,.1],[.74,1.28,.2]],g:[[-1,0,.2],[1,0,.2]],p:[[-.2,.86,-.5],[.22,.66,-.56]],gi:[[-.15,.6,-.8],[.15,.6,-.8]],sc:[[-.05,.6,-.8],[.1,.45,-.9]],as:[[-.8,.3,.5],[.8,.2,.55]],te:[26,0]}),{...y1[2]},{...S1[2]},x1(S1[3],1.25),x1(y1[4],1.74),x1(_1[0],.13),H(.34,{a:[.01,.34,-.22],su:[.02,-.16,-.987],fr:[0,-.987,.16],m:[[-.5,.1,-1.02],[.52,.12,-.9]],g:[[-1,.4,.1],[1,.4,.1]],p:[[-.18,.72,.42],[.2,.6,.46]],gi:[[-.2,-.7,.5],[.2,-.7,.5]],sc:[[-.1,-.7,.6],[.1,-.7,.6]],as:[[-.6,.1,.8],[.6,.1,.8]],te:[40,6]},!0),H(.62,{a:[.02,.4,-.3],su:[.03,-.42,-.907],fr:[0,-.907,.42],m:[[-.62,.08,-.86],[.6,.08,-.72]],g:[[-1,.5,.3],[1,.5,.3]],p:[[-.2,1.08,-.18],[.24,.94,.06]],gi:[[-.3,.4,.9],[.3,.4,.9]],sc:[[-.15,.3,.95],[.2,.1,.97]],as:[[-.8,.05,.6],[.8,.05,.6]],te:[44,12]}),H(.95,{a:[.04,.17,-.12],su:[.08,.06,-.995],fr:[.05,-.995,-.08],m:[[-.56,.08,-.92],[.44,.08,-.5]],g:[[-1,.6,.2],[1,.6,.4]],p:[[-.28,.2,.66],[.3,.3,.62]],gi:[[-.2,-.6,-.5],[.3,-.3,-.6]],sc:[[-.55,-.1,.83],[.7,-.1,.7]],as:[[-.6,.05,.8],[.5,.05,.86]],te:[44,26]},!0),x1(_1[4],1.3),x1(_1[5],1.76),H(.1,{a:[.08,.8,0],su:[.46,.84,-.28],fr:[-.12,-.26,-.96],m:[[-.2,1.24,-.34],[.86,1.04,-.14]],g:[[-.7,.6,.3],[.8,.2,.5]],p:[[-.24,.3,.02],[.18,.13,0]],gi:[[-.3,.2,-1],[.3,.1,-1]],sc:[[-.12,.14,-.98],[.06,0,-1]],as:[[-.6,.2,.75],[.7,-.1,.7]],te:[-8,22]}),H(.22,{a:[.28,.5,-.04],su:[.8,.34,-.46],fr:[-.2,-.5,-.84],m:[[.16,1.02,-.5],[1.04,.34,-.4]],g:[[-.6,.8,.2],[.5,.2,.8]],p:[[-.42,.4,.06],[-.1,.13,.06]],gi:[[-.4,.3,-.9],[0,0,-1]],sc:[[-.3,.2,-.93],[0,-.06,-1]],as:[[-.6,.3,.7],[.7,.1,.7]],te:[8,-24]}),H(.37,{a:[.38,.34,-.08],su:[.84,-.3,-.44],fr:[-.1,-.84,.36],m:[[.42,.42,-.66],[1,.08,-.1]],g:[[-.6,.5,.3],[.5,.6,.7]],p:[[-.22,.54,.04],[-.24,.24,.06]],gi:[[-.2,.2,-1],[-.1,-.1,-1]],sc:[[-.4,.05,-.9],[-.2,-.2,-.95]],as:[[-.6,.3,.7],[.8,.05,.5]],te:[30,-30]},!0),H(.49,{a:[.38,.28,-.02],su:[.94,-.16,-.08],fr:[0,.05,-1],m:[[.42,.64,-.36],[1.1,.08,.2]],g:[[-.6,.6,.3],[.5,.5,-.2]],p:[[-.1,.5,-.2],[-.22,.28,-.24]],gi:[[-.2,.6,-.9],[-.1,.2,-1]],sc:[[-.25,.35,-.9],[-.25,.1,-.95]],as:[[-.5,.3,.8],[.9,0,.4]],te:[30,-8]}),H(.62,{a:[.36,.2,.06],su:[.92,.06,.32],fr:[.06,.94,-.34],m:[[.42,.74,-.06],[1.2,.08,.5]],g:[[-.6,.6,.2],[.4,.3,-.8]],p:[[-.02,.44,-.36],[-.3,.26,-.24]],gi:[[-.1,1,-.3],[-.2,.8,-.6]],sc:[[-.1,.6,-.78],[-.3,.36,-.88]],as:[[-.5,.2,.85],[.9,0,.4]],te:[30,12]}),H(1,{a:[.36,.17,.18],su:[.94,.16,.22],fr:[0,.6,-.78],m:[[.34,.4,-.2],[1.16,.08,.16]],g:[[-.5,.8,.2],[.3,.2,-.95]],p:[[-.2,.2,-.3],[-.38,.2,-.12]],gi:[[-.1,1,-.4],[-.2,.8,-.7]],sc:[[-.2,.08,-.97],[-.4,.05,-.91]],as:[[-.2,0,.98],[.6,0,.8]],te:[18,-14]}),H(1.4,{a:[.32,.17,.2],su:[.72,.66,.02],fr:[-.06,.1,-.99],m:[[.48,.66,-.12],[.86,.08,.3]],g:[[-.7,0,-.7],[.9,.3,.3]],p:[[-.18,.16,-.32],[-.2,.13,-.16]],gi:[[-.2,1,-.4],[-.1,.9,-.6]],sc:[[-.15,.04,-.98],[-.25,0,-.97]],as:[[-.4,-.1,.9],[.5,-.05,.86]],te:[14,20]}),x1(m1[3],1.74);const C1=(e,t)=>H(e,{a:[.04,.58,0],su:[.1,.95,-.28],fr:[.05,-.28,-.95],m:[[-.74,1.2,-.12],[.76,1.1,-.2]],g:[[-.6,.2,.7],[.6,.2,.7]],p:[[-.4,.02,.12],[.38,.05,-.16]],gi:a1,sc:[[-.4,-.1,-.9],[.4,0,-.92]],as:[[-.8,.4,.4],[.8,.3,.5]],te:[-4,8],...t});x1(b1[0],.17),C1(.42,{}),C1(.8,{m:[[-.6,.86,.34],[.66,1.34,.02]],p:[[-.26,.14,-.34],[.46,.06,.24]],te:[16,-14]}),C1(1.15,{a:[.1,.46,.06],m:[[-.7,1.12,.1],[.62,.62,-.42]],p:[[-.42,.1,.2],[.26,.1,-.3]],te:[6,16]}),x1(b1[2],1.45),x1(b1[3],1.76);const w1=(e,t)=>H(e,{a:[0,.2,.02],su:[.97,.1,.16],fr:[.05,-.2,-.98],m:[[.5,.3,-.34],[.86,.12,-.3]],g:[[-.3,.6,.6],[.5,.3,.8]],p:[[-.66,.2,-.2],[-.74,.14,.1]],gi:[[-.2,.3,-1],[-.2,.1,-1]],sc:[[-.5,.1,-.85],[-.6,0,-.8]],as:[[-.3,.2,.9],[.5,.05,.85]],te:[14,-8],...t});H(.15,{a:[.1,.72,.03],su:[.12,.93,-.35],fr:[.02,-.36,-.93],m:[[-.6,1.06,-.32],[.62,1,-.34]],g:[[-1,0,.2],[.9,-.3,.3]],p:[[-.16,.2,-.04],[.2,.13,-.04]],gi:[[-.15,.2,-1],[.2,.2,-1]],sc:[[.04,.06,-1],[.06,0,-1]],as:[[-.6,-.2,.75],[.5,-.5,.65]],te:[-4,-8]}),H(.31,{a:[.28,.5,.06],su:[.5,.78,-.37],fr:[.08,-.38,-.92],m:[[-.42,1.16,-.32],[.94,.42,-.42]],g:[[-.8,.5,.2],[.6,-.1,.7]],p:[[-.16,.34,-.08],[.06,.13,-.16]],gi:[[-.15,.6,-.9],[.1,.4,-1]],sc:[[.08,.18,-.98],[0,0,-1]],as:[[-.4,.1,.9],[.75,-.2,.62]],te:[0,-16]}),x1(m1[1],.46),w1(.64,{a:[.2,.2,.05],su:[.95,.06,-.12],m:[[.42,.42,-.4],[.92,.09,-.42]],p:[[-.5,.34,-.16],[-.56,.22,-.02]],te:[10,-18]}),w1(.9,{m:[[.62,.5,-.5],[.7,.1,.42]],p:[[-.42,.44,-.34],[-.66,.14,.12]],te:[18,14]}),w1(1.2,{m:[[.3,.46,-.52],[1.04,.1,-.44]],p:[[-.4,.4,-.36],[-.68,.14,.16]],te:[24,-10]}),x1({...m1[2],a:[.3,.17,.12],m:[[.38,.46,-.4],[1,.08,-.2]]},1.52),x1(m1[3],1.8),m1[0],H(.5,{a:[.36,.2,.14],su:[.56,.74,-.36],fr:[.06,-.3,-.95],m:[[-.26,.92,-.42],[.92,.09,-.06]],g:[[-1,.2,.2],[.8,.4,.4]],p:[[-.2,.3,-.24],[-.06,.14,-.34]],gi:[[-.2,.8,-.7],[-.1,.8,-.7]],sc:[[0,.14,-.99],[-.12,0,-.99]],as:[[-.5,-.1,.85],[.5,-.1,.86]],te:[0,-8]},!0),x1(m1[3],1.1),/windows/i.test(globalThis.navigator?.userAgent??``),new L,new F,new F,new F,new F,new F,new F;const T1=(e,t,n,r,i,a,o={})=>({nome:e,motto:t,cosa:n,colori:{fondo:r,segno:i,filo:a},carattere:o}),E1={rosicone:T1(`ROSICONE`,`Ho perso, ma la pista era storta`,[`sci`,`bastoni`,`giacca`],`#c8102e`,`#ffffff`,`#141418`,{peso:800,corsivo:!0,taglio:.52}),soppressa:T1(`SOPPRESSA`,`Salumi tecnici dal 1974`,[`scarponi`,`zaino`,`sci`],`#7a1622`,`#f6d9c8`,`#e8472f`,{peso:800,passo:.02}),anatomica:T1(`ANATOMICA`,`Senti ogni osso`,[`sci`,`attacchi`,`scarponi`],`#0e5f63`,`#e9f7f2`,`#ff7a2f`,{peso:700,corsivo:!0,passo:.05}),testadura:T1(`TESTADURA`,`Provaci tu, col palo`,[`casco`,`sci`,`occhiali`],`#1b1d22`,`#ffd021`,`#1b1d22`,{peso:800,stretto:.92}),pescatore:T1(`PESCATORE`,`Prima o poi abbocchi`,[`sci`,`tavola`,`attacchi`],`#0b3f8a`,`#ffffff`,`#ffb000`,{peso:700,passo:.08}),nordovest:T1(`NORDOVEST`,`La parete sbagliata`,[`giacca`,`zaino`,`piumino`,`guanti`],`#16191d`,`#ff9d1e`,`#ffffff`,{peso:700,passo:.14}),occhiaia:T1(`OCCHIAIA`,`Dormirai a maggio`,[`occhiali`,`casco`],`#2b1a4d`,`#d7ff3f`,`#2b1a4d`,{peso:800,corsivo:!0,stretto:1.12,taglio:.3}),dainone:T1(`DAINONE`,`Cadere con dignità`,[`guanti`,`giacca`,`casco`],`#8c1c13`,`#fff3df`,`#1a1210`,{peso:800,passo:.03}),colmo:T1(`COLMO`,`Fino all’orlo`,[`giacca`,`piumino`,`lana`],`#f2b01e`,`#4a2208`,`#fff7df`,{peso:800,corsivo:!0,passo:.04}),kappao:T1(`KAPPAÒ`,`Ti rialzi domani`,[`tavola`,`casco`,`sci`],`#ff4e1f`,`#111214`,`#ffffff`,{peso:800,corsivo:!0,stretto:1.05}),bortolo:T1(`BORTOLO`,`Tavole piallate a mano, forse`,[`tavola`,`lana`,`attacchi`],`#2e4a2b`,`#f0e3c0`,`#c98a2b`,{peso:700,serif:!0,passo:.05}),leccalecca:T1(`LECCALECCA`,`Il bastoncino, quello buono`,[`bastoni`,`guanti`],`#ff3f8e`,`#ffffff`,`#ffd9ea`,{peso:700,corsivo:!1,passo:.01}),toroseduto:T1(`TORO SEDUTO`,`Ti mette a sedere`,[`bevanda`,`servizi`,`casco`],`#1746a0`,`#e6e9ee`,`#e8232a`,{peso:800,stretto:.95}),lumacone:T1(`LUMACONE`,`Energia, ma con calma`,[`bevanda`,`casco`,`tavola`],`#101510`,`#9be22d`,`#101510`,{peso:800,corsivo:!0,taglio:.6}),tecnicamente:T1(`TECNICAMENTE`,`Tecnicamente fermi`,[`scarponi`,`attacchi`,`bastoni`],`#e5e7ea`,`#1f2933`,`#ff5a1f`,{peso:700,passo:.02}),bufera:T1(`BUFERA`,`Chi ha chiuso il rifugio?`,[`sci`,`giacca`,`occhiali`],`#12324f`,`#8fe3ff`,`#ffffff`,{peso:800,corsivo:!0,passo:.1}),girello:T1(`GIRELLO`,`Alla terza uscita`,[`casco`,`occhiali`],`#f4f4f1`,`#0f7a4c`,`#f2552c`,{peso:800,stretto:1.08}),piumone:T1(`PIUMONE`,`Cinque minuti ancora`,[`piumino`,`lana`,`guanti`],`#23314a`,`#f7f2e6`,`#e8b23c`,{peso:700,serif:!0,corsivo:!0,passo:.02}),scivolino:T1(`SCIVOLINO`,`Sciolina e buccia di banana`,[`sciolina`,`servizi`,`sci`],`#ffe02e`,`#1b1b1b`,`#e4572e`,{peso:800,corsivo:!0}),nonnafuel:T1(`NONNA FUEL`,`Hai mangiato?`,[`bevanda`,`servizi`,`zaino`],`#e23b2e`,`#fff1d6`,`#7a140d`,{peso:800,passo:.02}),gelomio:T1(`GELOMIO`,`Le dita sono un’opinione`,[`guanti`,`lana`],`#d9f3ff`,`#0c5fa8`,`#ff4d6d`,{peso:800,corsivo:!0,passo:.02}),volpina:T1(`VOLPINA`,`Io non c’ero`,[`sci`,`zaino`,`giacca`],`#d9591c`,`#fff6ea`,`#23140c`,{peso:700,passo:.06}),vadopiano:T1(`VADOPIANO`,`Quattro ore di video, sempre l’ovovia`,[`camera`,`occhiali`,`zaino`],`#1f2b33`,`#35d0ba`,`#1f2b33`,{peso:700,corsivo:!0})};for(let e in E1)E1[e].id=e;const e0=Object.keys(E1),t0={};for(let e of e0)for(let t of E1[e].cosa)(t0[t]??=[]).push(e);const n0=[...e0,`carabinieri`,`fiamma`,`maestro`,`soccorso`,`esercito`],r0=Math.PI;r0*2,[0,10,20,30,45,60,75,90,110,130,150,180].map(e=>e*r0/180),r0/2+.92,new F(-.56,.47,.68).normalize(),new F,new F,new F,[`0.55/0/0/0 0.55/0/0/0 1/0/0/0 0.5/0/0/0.63 1/0/0/0 0.71/0/0/0.37 1/0/0/0 0.78/0/0/0.28 1/0/0/0 1/0/0/0 1/0/0/0 1/0/0/0 1/0/0/0 1/0/0/0 0.93/0/0/0.09 0.33/0/0/0.84 0.5/0/0/0`,`0.55/0/0/0 0.55/0/0/0 0.98/0/0.02/0 0.46/0/0.04/0.63 0.99/0.01/0/0 0.61/0.03/0.07/0.37 0.54/0.23/0.23/0 0.42/0.18/0.18/0.28 0.04/0.78/0.17/0 0/1/0/0 0/0.99/0.01/0 0/1/0/0 0/1/0/0 0/0.98/0.01/0 0.53/0.15/0.24/0.09 0.3/0/0.02/0.84 0/0.5/0/0`,`0.55/0/0/0 0.55/0/0/0 0.98/0/0.02/0 0.46/0/0.04/0.63 0.22/0.78/0/0 0.15/0.49/0.06/0.37 0.12/0.37/0.52/0 0.43/0.39/0.05/0.17 0.17/0.2/0.63/0 0/1/0/0 0.21/0.35/0.44/0 0/1/0/0 0/1/0/0 0.02/0.98/0/0 0.71/0.15/0.06/0.09 0.3/0/0.02/0.84 0.5/0/0/0`,`0.55/0/0/0 0.55/0/0/0 0.89/0.11/0/0 0/0.5/0/0.63 0.99/0.01/0/0 0.04/0.67/0/0.37 0.77/0.23/0/0 0.02/0.76/0/0.28 0.22/0.78/0/0 0/1/0/0 0.01/0.99/0/0 0/1/0/0 0/1/0/0 0.02/0.98/0/0 0.71/0.21/0/0.09 0.3/0.02/0/0.84 0/0.5/0/0`,`0/1/0/0 0/1/0/0 0/0.98/0.02/0 0/0.46/0.04/0.63 0/1/0/0 0/0.64/0.06/0.37 0.68/0.32/0/0 0.43/0.28/0.07/0.28 1/0/0/0 1/0/0/0 1/0/0/0 1/0/0/0 1/0/0/0 1/0/0/0 0.85/0.02/0.06/0.09 0.03/0.28/0.02/0.84 0.5/0/0/0`,`0.55/0/0/0 0.55/0/0/0 0/0.98/0.02/0 0/0.46/0.04/0.63 0/0.22/0.78/0 0/0.15/0.56/0.37 0.55/0.04/0.41/0 0.1/0.11/0.66/0.17 0.66/0.2/0.14/0 0/1/0/0 0.48/0.35/0.17/0 0/1/0/0 0/1/0/0 0/0.98/0.02/0 0.54/0.15/0.23/0.09 0.3/0/0.02/0.84 0.5/0/0/0`,`0.55/0/0/0 0.55/0/0/0 0.98/0/0.02/0 0.46/0/0.04/0.63 1/0/0/0 0.64/0/0.07/0.37 0.77/0/0.23/0 0.6/0/0.18/0.28 0.83/0/0.17/0 1/0/0/0 0.99/0/0.01/0 1/0/0/0 1/0/0/0 0.99/0/0.01/0 0.68/0/0.24/0.09 0.3/0/0.02/0.84 0.5/0/0/0`].map(e=>e.split(` `).map(e=>e.split(`/`).map(Number)));const i0=[[0,.1,.22,.34,.41,.46,.5,.55,.61,.72,.84,.92,.985,1],[0,.15,.34,.41,.5,.55,.61,.72,.84,.92,.985,1],[0,.34,.55,.64,.84,.985,1]],a0=[12,8,6];i0.map((e,t)=>Array.from({length:a0[t]+1},(e,n)=>{let r=-Math.PI/2+n/a0[t]*Math.PI*2;return[Math.cos(r),-Math.sin(r)]}));const U=(e=0,t=0,n=0)=>new F(e,t,n),o0=U(0,1,0),s0=Math.PI/180,c0=1024,l0=1536,u0=((e,t,n)=>[(e[0]+2+t*(e[2]-4))/c0,1-(e[1]+2+.5*(e[3]-4))/l0])({giacca:[0,256,512,256],piuma:[512,256,512,256],manica:[0,512,256,256],gamba:[256,512,256,256],lente:[512,512,256,128],casco:[768,512,256,256],scarpa:[0,896,256,128],zaino:[256,896,512,128],spallaccio:[512,640,256,128],maglia:[768,896,208,128],bianco:[980,980,32,32]}.bianco,.5,.5);let d0=null,f0=null;if(typeof document<`u`){d0=document.createElement(`canvas`),d0.width=c0,d0.height=l0;let e=d0.getContext(`2d`);e.fillStyle=`#fff`,e.fillRect(0,0,c0,l0),f0=new yo(d0),f0.colorSpace=_,f0.anisotropy=4}const p0=new bl({vertexColors:!0,map:f0,roughness:.74,side:2});p0.onBeforeCompile=e=>{m0(e),function(e,t){e.vertexShader=e.vertexShader.replace(`vL=lucido;`,`
    bool abito = uv.y > .5 && uv.y < 5./6. && (uv.y > 2./3. || uv.x < .5);
    vL=abito && lucido==0. ? .25 : lucido;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>

// Le tinte del guardaroba sono da schermo: accese fino in fondo e nere del tutto. Un filato tinto non arriva a tanto.
// Rende poco più di metà della luce anche se è bianco, un ventesimo anche se è nero, e in ogni canale lascia passare un po' degli altri.
vec3 telaVera(vec3 c) {
  c = max(c, vec3(0.)); float l = dot(c, vec3(.2126, .7152, .0722)), m = max(c.r, max(c.g, c.b));
  c = mix(vec3(l), c, .93 - .07 * smoothstep(.25, .9, m));
  float mm = m < .36 ? m : .36 + .40 * (1. - exp(-(m - .36) / .40));
  return c * (mm / max(m, .0001)) * .97 + vec3(.021, .0215, .023);
}
void luceStoffa(inout ReflectedLight luce, vec3 N, vec3 V, float copertura, float ruvido, float pelo) {
  float radente = 1. - saturate(dot(N, normalize(V)));
  float filo = radente * radente * (1. - .45 * radente);
  // Più ritorno sul piumino liscio, meno sul tessuto antistrappo.
  float seta = 1. - smoothstep(.62, .91, ruvido);
  float ks = mix(1., .17 + .20 * seta, copertura);
  luce.directSpecular *= ks;
  luce.indirectSpecular *= ks;
  luce.indirectDiffuse *= 1. + copertura * (.09 + .65 * pelo) * filo;
}
`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
      if(vL>.24 && vL<.26) { roughnessFactor=.834; diffuseColor.rgb=telaVera(diffuseColor.rgb); }
      // Leva e dentiera restano metalliche. Lo scafo e il gambetto
      // riprendono le due finiture satinate del modello vicino.
      if(vL>.42 && vL<.47) roughnessFactor=vL<.445?.54:.61;`).replace(`#include <aomap_fragment>`,`#include <aomap_fragment>
      if(vL>.24 && vL<.26){
        luceStoffa(reflectedLight,normal,vViewPosition,1.,roughnessFactor,.24);
      }`)}(e,!1)};function m0(e){e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float lucido; varying float vL; flat varying float vBianco;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
      vL=lucido; vBianco=all(equal(uv,vec2(${u0.join(`,`)}))) ? 1. : 0.;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vL; flat varying float vBianco;`).replace(`#include <map_fragment>`,`
      if (vBianco < .5) {
        #include <map_fragment>
      }`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
roughnessFactor=vL>1.5?.16:vL>.5?.34:roughnessFactor;`).replace(`#include <metalnessmap_fragment>`,`#include <metalnessmap_fragment>
metalnessFactor=vL>1.5?.75:0.;`).replace(`#include <opaque_fragment>`,`outgoingLight+=diffuseColor.rgb*(vL>1.5?.32:vL<-.5?.3:vL>.24&&vL<.26?0.:.11);
#include <opaque_fragment>`)}U(),U();const h0={busto:1,braccio:2,gamba:3,viso:4,casco:5,maschera:6,berretto:7,guanto:8,scarpa:9,sci:10,bastone:11,capelli:12,sciarpa:13,zaino:14,tazza:15,tavola:16,collo:17,boccale:18,birra:19,imbottito:20},g0=(e,t=0)=>h0[e]*64+t,_0=.44,W=.13;new it;const v0=(e,t,n)=>new P().setFromEuler(new mt(e,t,n,`YXZ`));hm(`cresta`),hm(`t-cresta`),h0.gamba,h0.busto,h0.braccio,h0.collo,h0.guanto,h0.viso,h0.capelli,h0.berretto,h0.casco,h0.maschera,h0.sciarpa;const y0=e=>{let t=(3+e*.33)*s0,n=e*s0-t;return{h:.43*Math.cos(t)+_0*Math.cos(n)+W,dietro:-.43*Math.sin(t)+_0*Math.sin(n)}},b0=(e,t=0,n=0)=>{let r=e*s0,i=t*s0,a=new P().setFromAxisAngle(o0,n*s0);return{su:U(-Math.sin(i),Math.cos(i)*Math.cos(r),Math.cos(i)*Math.sin(r)).applyQuaternion(a),fr:U(0,-Math.sin(r),Math.cos(r)).applyQuaternion(a)}},x0=(e,t,n,r=0,i=0)=>({p:U(e,t,n),q:v0(i,r,0)}),S0=e=>e?-1:1,C0=(e,t=e)=>[e,t].map(([e,t],n)=>({d:[U(e[0]*S0(n),e[1],e[2]),U(t[0]*S0(n),t[1],t[2])]})),G=(e,t,n,r,i=[1,-.5,-.4])=>({m:U(t*S0(e),n,r),g:U(i[0]*S0(e),i[1],i[2])}),w0=[[.13,-.98,.02],[.04,-.97,.2]],T0=(e,t,n)=>[0,1].map(r=>({p:e.mani[r].clone().addScaledVector(e.mani[r].clone().sub(e.gomiti[r]).normalize(),.055),d:U(t*S0(r),.04,n).sub(e.mani[r]),piantato:!0})),E0=(e,t)=>[0,1].map(n=>t[n]&&{p:e.mani[n].clone().addScaledVector(e.mani[n].clone().sub(e.gomiti[n]).normalize(),.055),d:t[n](n)});function ev({piega:e=52,spigolo:t=0,avanti:n=30,braccia:r=[[.4,-.78,.46],[.02,-.05,1]],punta:i=null,torsione:a=0}){let o=t,s=Math.sign(o),c=o*.74*s0,l=.165+.02*Math.min(1,Math.abs(o)/40),u=y0(e),d=U(-Math.sin(c)*(u.h-W),W+Math.cos(c)*(u.h-W),-u.dietro),f=[0,1].map(e=>{let t=S0(e)===-s,n=(t?.09:-.03)*Math.min(1,Math.abs(o)/35),r=v0(0,0,o*s0*(t?.94:1));return{p:U(S0(e)*l,.14200000000000002,n),q:r,sci:!0}}),p=o*.74-s*Math.min(26,Math.abs(o)*.52)*1.35,m=C0(r);i!==null&&(m[i]={d:[U(S0(i)*.34,-.66,.66),U(S0(i)*.06,-.12,1)]});let h=new P().setFromAxisAngle(o0,a*s0);return m.forEach(e=>e.d.forEach(e=>e.applyQuaternion(h))),{...b0(n,p,a),anca:d,piedi:f,braccia:m,assB:U(Math.cos(o*.3*s0),Math.sin(o*.3*s0),0),ginocchia:[0,1].map(e=>U(-Math.sin(o*s0)*(S0(e)===-s?2.4:.7)+S0(e)*.06,.1,1)),senzaZaino:!1,rifinisci:e=>{if(e.sci=e.piedi.map(e=>({p:e.p.clone().add(U(0,-.13,0).applyQuaternion(e.q)),q:e.q})),e.sci.forEach(e=>e.p.y=Math.max(e.p.y,0)),e.bastoni=E0(e,[0,1].map(e=>()=>(i===e?U(S0(e)*.3,-.92,.12):U(S0(e)*.2-Math.sin(c)*.25,-.66,-.72)).applyQuaternion(h))),i!==null){let t=e.bastoni[i],n=e.spalle[i];t.rialzoPista=.03;let r=1.093-t.rialzoPista;if(t.p.y>r){let a=t.p.clone().sub(n),o=Math.hypot(a.y,a.z),s=Math.atan2(a.y,a.z)-Math.asin(Math.max(-1,(r-n.y)/o)),c=U(1,0,0);for(let r of[e.gomiti[i],e.mani[i],t.p])r.sub(n).applyAxisAngle(c,s).add(n)}t.piantato=!0}}}}const tv={riposo:[()=>({...b0(3),anca:U(.03,.985,-.01),piedi:[x0(.12,W,-.01,.12),x0(-.14,W,.07,-.3)],ginocchia:[U(.1,0,1),U(-.25,0,1)],braccia:C0(w0),testa:[0,.35,0]}),()=>({...b0(2,-3),anca:U(-.025,.98,0),piedi:[x0(.15,W,.04,.25),x0(-.11,W,0,-.1)],ginocchia:[U(.2,0,1),U(-.1,0,1)],braccia:[C0(w0)[0],G(1,.17,1.07,.03,[1,.1,-.5])],testa:[0,-.4,0]}),()=>({...b0(7),anca:U(0,.975,-.03),piedi:[x0(.13,W,0,.15),x0(-.13,W,0,-.15)],ginocchia:[U(.1,0,1),U(-.1,0,1)],braccia:[G(0,.31,1.03,.19),G(1,.31,1.03,.19)],testa:[.05,.15,0],rifinisci:e=>e.bastoni=T0(e,.36,.3)}),()=>({...b0(-1),anca:U(.02,.985,0),piedi:[x0(.13,W,0,.2),x0(-.13,W,.02,-.2)],ginocchia:[U(.1,0,1),U(-.1,0,1)],braccia:[G(0,-.1,1.2,.17,[1,-.6,.2]),G(1,-.09,1.17,.19,[1,-.6,.2])],testa:[-.03,-.2,0]})],coda:[()=>({...b0(10),anca:U(0,.955,-.05),piedi:[x0(.11,W,0),x0(-.11,W,.03)],ginocchia:[U(.05,0,1),U(-.05,0,1)],braccia:[G(0,.27,1,.24),G(1,.27,1.02,.22)],testa:[0,.3,0],rifinisci:e=>(iv(e),e.bastoni=T0(e,.33,.42))}),()=>({...b0(16,4),anca:U(-.03,.94,-.07),piedi:[x0(.11,W,.05),x0(-.11,W,-.02)],ginocchia:[U(.05,0,1),U(-.05,0,1)],braccia:[G(0,.2,1.1,.32),G(1,.22,1.08,.3)],testa:[-.05,-.55,0],rifinisci:e=>(iv(e),e.bastoni=T0(e,.24,.36))}),()=>({...b0(4),anca:U(.01,.975,-.02),piedi:[x0(.11,W,0),x0(-.11,W,0)],ginocchia:[U(.05,0,1),U(-.05,0,1)],braccia:[G(0,.24,.9,.14),G(1,.24,.9,.14)],testa:[.14,.05,0],rifinisci:e=>(iv(e),e.bastoni=T0(e,.3,-.45))}),()=>({...b0(5,0,12),anca:U(.03,.965,-.02),piedi:[x0(.11,W,0),x0(-.11,W,.03)],ginocchia:[U(.05,0,1),U(-.08,0,1)],braccia:[G(0,.27,1,.2),G(1,.2,1.09,.33,[1,-.7,0])],testa:[0,.5,.05],rifinisci:e=>{iv(e),e.bastoni=T0(e,.33,.3)}}),()=>({...b0(3),anca:U(0,.975,-.01),piedi:[x0(.11,W,.02),x0(-.11,W,0)],ginocchia:[U(.05,0,1),U(-.05,0,1)],braccia:[G(0,.12,1.6,.16,[1,-.3,.1]),G(1,.27,.98,.2)],testa:[.08,0,0],rifinisci:e=>{iv(e),e.bastoni=T0(e,.33,.34),e.bastoni[0]={p:U(.3,1.08,.24),d:U(.05,-1.06,.1)}}}),()=>({...b0(24,-4),anca:U(.04,.925,-.11),piedi:[x0(.11,W,0),x0(-.11,W,.06)],ginocchia:[U(.05,0,1),U(-.1,0,1)],braccia:[G(0,.1,1.075,.36,[1,.1,0]),G(1,.1,1.08,.34,[1,.1,0])],testa:[-.16,-.3,0],rifinisci:e=>(iv(e),e.bastoni=T0(e,.2,.4))})],parla:[()=>({...b0(6,0,8),anca:U(.02,.975,-.02),piedi:[x0(.13,W,-.02,.2),x0(-.13,W,.1,-.2)],ginocchia:[U(.1,0,1),U(-.2,0,1)],braccia:C0(w0,[[.26,-.85,.42],[-.3,.25,.9]]),testa:[0,-.25,.08]}),()=>({...b0(3),anca:U(-.02,.98,0),piedi:[x0(.12,W,0,.1),x0(-.14,W,.03,-.3)],ginocchia:[U(.1,0,1),U(-.2,0,1)],braccia:[G(0,.19,1.07,.04,[1,0,-.6]),G(1,.12,1.19,.27,[1,-1,0])],testa:[0,.2,-.06],tazza:!0}),()=>({...b0(1,0,-10),anca:U(0,.98,0),piedi:[x0(.14,W,.05,.3),x0(-.12,W,-.03,-.1)],ginocchia:[U(.2,0,1),U(-.1,0,1)],braccia:C0(w0,[[.45,-.2,.87],[.15,.22,.96]]),testa:[-.06,-.35,0]})],arrabbiato:[()=>({...b0(10),anca:U(0,.96,-.03),piedi:[x0(.16,W,-.05,.3),x0(-.14,W,.14,-.2)],ginocchia:[U(.2,0,1),U(-.2,0,1)],braccia:[G(0,.19,1.05,.03,[1,.1,-.5]),{d:[U(-.5,.45,.74),U(.1,1,.15)]}],testa:[-.1,0,.1]})],seduto:[()=>nv(.66,6,[G(0,.15,.845,.36,[1,-.4,-.5]),G(1,.15,.845,.36,[1,-.4,-.5])],[.05,.3,0]),()=>({...nv(.66,3,[G(0,.14,.84,.34,[1,-.3,-.5]),G(1,.13,1.06,.3,[1,-1,0])],[0,-.45,0]),tazza:!0}),()=>nv(.66,-7,[G(0,.17,.73,.22,[1,0,-.7]),G(1,.17,.73,.22,[1,0,-.7])],[-.08,-.15,.06]),()=>nv(.66,11,[G(0,.1,.86,.4,[1,-.6,-.2]),G(1,.2,1.1,.33,[1,-1,.2])],[0,.6,.05])],curvo:[()=>nv(.66,24,[G(0,.045,.86,.43,[1,-.35,0]),G(1,.045,.875,.43,[1,-.35,0])],[-.05,.1,0]),()=>({...nv(.66,22,[G(0,.19,.84,.42,[1,-.35,0]),G(1,.1,.93,.4,[1,-.5,0])],[.08,-.5,0]),tazza:!0})],sospeso:[0,1,2].map(e=>()=>{let t=tv.cabina[e](null),n=t.rifinisci;return{...t,rifinisci:e=>{iv(e),n(e)}}}),codaTavola:[0,1].map(e=>()=>rv({...b0(8+e*4,0,-16),anca:U(.03,.95,-.02),piedi:[x0(.1,W,.17,-1.05),x0(-.15,W,-.12,-.45)],ginocchia:[U(-.35,0,1),U(-.3,0,1)],braccia:e?[G(0,.1,1.12,.26,[1,-.6,0]),G(1,.06,1.1,.27,[1,-.6,0])]:C0(w0,[[.26,-.85,.3],[.05,-.75,.6]]),testa:[0,e?-.3:.35,0]},0)),sospesoTavola:[0,1].map(e=>()=>rv({...tv.cabina[e](null),rifinisci:null,piedi:[x0(.12,W,.31,-.75),x0(-.13,.19,.24,-.1,.25)]},.5)),cabina:[.35,-.6,0].map((e,t)=>(n=[-7,-6,-8][t])=>({...b0(n??3+t*3),anca:U(0,.62,0),piedi:[x0(.11,W,.31,.05),x0(-.11,W,.29+t*.03,-.05)],ginocchia:[U(.06,.8,1),U(-.06,.8,1)],braccia:t===1?[G(0,.19,.72,.26),G(1,.05,.86,.3)]:[G(0,.07,.84,.3),G(1,.07,.86,.3)],testa:[t*.06,e,0],senzaZaino:!0,rifinisci:e=>e.bastoni=E0(e,t===1?[null,e=>U(.02,-1,.2)]:[e=>U(-.03,-1,.2),e=>U(.03,-1,.22)])})),spalla:[0,1].map(e=>()=>({...b0(5),anca:U(0,.95,0),piedi:e?[x0(.11,W,.27,0,-.18),x0(-.11,.17,-.25,0,.3)]:[x0(.13,W,-.01,.15),x0(-.13,W,.05,-.2)],ginocchia:[U(.05,0,1),U(-.05,0,1)],braccia:[e?G(0,.24,.92,-.04):G(0,.25,.9,.08),G(1,.2,1.37,.27,[.7,-1,.3])],testa:[0,e?-.1:.4,0],senzaZaino:!0,rifinisci:t=>{t.bastoni=E0(t,[t=>U(.06,-.98,e?-.18:.12),null]),t.spalla={p:U(-.2,t.petto.y+.09,t.petto.z+.08),q:v0(.22,-.04,0)}}})),spallaTavola:[()=>ov(null,`tavola`),()=>ov(.25,`tavola`)],scia:[()=>ev({piega:38,avanti:17})],sciaBassa:[()=>ev({piega:70,avanti:42,braccia:[[.3,-.7,.64],[-.2,.1,.97]]})]};function nv(e,t,n,r){return{...b0(t),anca:U(0,e,0),piedi:[x0(.14,W,.4,.15),x0(-.14,W,.36,-.1)],ginocchia:[U(.12,1,.7),U(-.12,1,.7)],braccia:n,testa:r,senzaZaino:!0,seduto:e}}[{casco:`monte`,maschera:`giu`,occhiali:`cilindro`},{casco:`bosco`,maschera:`su`,occhiali:`sfera`,zaino:`cresta`},{casco:`parco`,maschera:`giu`,occhiali:`aperta`,capelli:`coda`,donna:!0},{berretto:`marinaio`,maschera:`occhiali`},{casco:`gara`,maschera:`giu`,occhiali:`gara`,sciarpa:!0},{casco:`visiera`,piuma:!0,capelli:`lunghi`,donna:!0},{casco:`bimbo`,maschera:`giu`,occhiali:`cilindro`,bimbo:!0},{berretto:`pompon`,maschera:`su`,occhiali:`sfera`,capelli:`lunghi`,donna:!0,piuma:!0},{casco:`parco`,maschera:`giu`,occhiali:`calamita`,largo:1.12,tavola:!0},{casco:`bosco`,maschera:`giu`,occhiali:`sopra`,zaino:`lampo`,largo:1.12,sciarpa:!0,tavola:!0}].map(e=>({largo:1,...e}));const rv=(e,t)=>({...e,rifinisci:e=>{let n=e.piedi[0],r=v0(0,t,0);e.tavola={q:r,libero:1,p:n.p.clone().add(U(0,-.13,0)).sub(U(0,0,.27).applyQuaternion(r))}}}),iv=e=>e.sci=e.piedi.map(e=>({p:e.p.clone().add(U(0,-.13,0).applyQuaternion(e.q)),q:e.q})),av=.24;function ov(e,t){let n=t===`tavola`,r=[0,1].map(t=>{let r=e===null?0:(e+t*.5)%1,i=r*2-1,[a,o,s]=e===null?[t?.03:-.01,0,0]:r<.5?[av-4*av*r,0,r>.34?n?.34:.13:r<.01?n?-.26:-.1:0]:[-.24+2*av*i,Math.sin(Math.PI*i)*(n?.1:.12),(n?.46:.2)*Math.cos(Math.PI*i)];return x0(S0(t)*.11,W+o+Math.max(0,s)*.07,a,S0(t)*.09,s)}),i=e===null?0:Math.sin(2*Math.PI*e),a=r[0].p.z,o={...b0(e===null?4:n?6:12,-i*(n?2:5),-a*16),anca:U(i*(n?.026:.048),(n?.925:.905)+Math.abs(i)*.028,0),piedi:r,ginocchia:[U(.05,0,1),U(-.05,0,1)],senzaZaino:t,testa:[0,0,0]};return n?{...o,senzaZaino:!0,braccia:[{d:[U(.2,-.96,-a*1.5),U(.03,-.9,.3-a*1.5)]},G(1,.33,.84,.06,[1,.1,-.7])],rifinisci:e=>{e.tavola={p:U(-.255,.97,.02+a*.1),q:v0(-.12,.04,Math.PI/2-.1),inMano:!0}}}:t?{...o,braccia:[G(0,.25,.9,.08-a*.5),G(1,.2,1.37,.27,[.7,-1,.3])],rifinisci:e=>{e.bastoni=E0(e,[()=>U(.06,-.98,.1-a*.6),null]),e.spalla={p:U(-.2,e.petto.y+.09,e.petto.z+.08),q:v0(.22,-.04,0)}}}:{...o,braccia:[0,1].map(e=>{let t=-S0(e)*a*1.5;return{d:[U(S0(e)*.2,-.96,t),U(S0(e)*.03,-.9,t+.3)]}})}}[{corpo:0,chi:17,sci:!0},{corpo:2,chi:33,sci:!1},{corpo:4,chi:48,sci:!0},{corpo:5,chi:71,sci:!1}].push({corpo:8,chi:12,sci:`tavola`});const sv=[[`busto`,12],[`braccio`,5],[`gamba`,8],[`viso`,1],[`casco`,6],[`maschera`,4],[`berretto`,3],[`guanto`,2],[`scarpa`,2],[`sci`,3],[`bastone`,2],[`capelli`,1],[`sciarpa`,1],[`zaino`,4],[`tazza`,1],[`tavola`,3],[`collo`,1],[`boccale`,2],[`birra`,1]].flatMap(([e,t])=>Array.from({length:t},(t,n)=>g0(e,n)));for(let e=2;e<10;e++)sv.push(g0(`scarpa`,e));sv.push(g0(`sci`,3),g0(`tavola`,3)),new Map(sv.map((e,t)=>[e,t])),new it,new P;const cv=Math.PI;new F,new F(0,-2.2,-.3),new F(0,-2.4,-.44),[[.2,-3],[.225,-2.945],[.18,-2.9],[.06,-2.905],[-.1,-2.895],[-.19,-2.86],[-.235,-2.78],[-.255,-2.6],[-.275,-2.44],[-.285,-2.37],[-.28,-2.31],[-.29,-2.22],[-.325,-2.18],[-.37,-2.2],[-.385,-2.34],[-.375,-2.6],[-.33,-2.88],[-.22,-3],[.05,-3.03],[.2,-3]].flatMap(([e,t],n,r)=>{if(n===r.length-1)return[[e,t,n]];let i=e=>r[Math.min(r.length-1,Math.max(0,e))],a=e=>.5*(i(n)[e]+i(n+1)[e])+.0625*(i(n)[e]+i(n+1)[e]-i(n-1)[e]-i(n+2)[e]);return n>13&&n<16?[0,.16,.24,.5,.58,.84].map(i=>[e+(r[n+1][0]-e)*i,t+(r[n+1][1]-t)*i,n+i]):[[e,t,n],[a(0),a(1),n+.5]]}),[[-.6,-.7,0,1],[.2,-.7,0,3],[-.6,.7,cv,4],[.2,.7,cv,6]].map(([e,t,n,r])=>({posa:`cabina`,giacca:r,x:e,y:-3.54,z:t,giro:n,scala:.88}));function lv(e,t=!1){let n=new bl({transparent:!0,side:2,depthWrite:!1,...e});return n.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vLas;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vLas=position;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vLas;`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
normal=normalize(normal+vec3(sin(vLas.y*1.7+vLas.x*.9),sin(vLas.x*1.3-vLas.z*.8+vLas.y),0.)*.007);`).replace(`#include <opaque_fragment>`,`{ float taglio=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.5); diffuseColor.a=mix(diffuseColor.a,.94,taglio); }
#include <opaque_fragment>`),t&&(e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vMio;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vMio=position;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vMio; float hV(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
  float gV(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hV(i),hV(i+vec2(1,0)),f.x),mix(hV(i+vec2(0,1)),hV(i+vec2(1,1)),f.x),f.y); }`).replace(`#include <color_fragment>`,`#include <color_fragment>
        vec2 vq=vec2(vMio.x*1.3+vMio.z,vMio.y); float gelo=smoothstep(-2.62,-3.06,vMio.y-.3*(gV(vq*7.)-.5))*(.35+.65*gV(vq*34.)), alone=smoothstep(.55,.9,gV(vq*vec2(3.1,2.3)))*.12, riga=smoothstep(.95,.985,gV(vec2(vq.x*4.+vq.y*31.,vq.y*2.)))*.22;
        float sporco=clamp((gelo*.62+alone+riga)*.6,0.,.6); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.86,.92),sporco); diffuseColor.a=mix(diffuseColor.a,.9,sporco);`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,.8,sporco);`).replace(`#include <metalnessmap_fragment>`,`#include <metalnessmap_fragment>
metalnessFactor*=1.-sporco;`))},n.customProgramCacheKey=()=>`vetrata`+t,n}new F(0,1,0),new F,new mt,new P,new F(0,1,0),new F(0,0,1),new P,new mt,new it;const uv=(e,t=800)=>`${t} ${e}px "Barlow Condensed", "Arial Narrow", sans-serif`;({...Object.fromEntries([0,1,2,3,4,5,6,7].map(e=>[`n${e}`,[1776+e%4*66,264+(e>>2)*66,64,64,t=>{t.scale(.5,.5),t.fillStyle=`#114a9c`,t.fillRect(0,0,128,128),t.fillStyle=`#fff`,t.textAlign=`center`,t.textBaseline=`middle`,t.font=uv(112),t.fillText(String(e+1),64,70)}]]))});const dv={largo:-.026,fondo:.128,manica:.066,gomito:.056,raccordo:.085},fv=e=>e.toFixed(4),pv=`
// distanza dal busto o dal braccio, quello più vicino, col raccordo; g è la direzione in cui cresce
float tCampo(vec3 p, vec3 s, vec3 e, float largo, out vec3 g){
  vec2 r = vec2(largo, ${fv(dv.fondo)}), q = vec2(p.x, p.z - .005); float m = length(q / r) + 1e-5; vec2 n = normalize(q / (r * r) + 1e-6); float a = (m - 1.) * min(largo, dot(abs(n), r));
  vec3 u = e - s; float t = clamp(dot(p - s, u) / dot(u, u), 0., 1.1); vec3 d = p - s - u * t; float b = length(d) + 1e-5, k = ${fv(dv.raccordo)}; vec3 gb = d / b; b -= mix(${fv(dv.manica)}, ${fv(dv.gomito)}, min(t, 1.));
  float h = max(k - abs(a - b), 0.) / k, w = a < b ? 1. - .5 * h : .5 * h; g = normalize(vec3(n.x, 0., n.y) * w + gb * (1. - w)); return min(a, b) - h * h * k * .25; }
void tesi(int is, inout vec3 t, inout vec3 nn){
  if (abs(position.x) > .44 || position.y < .95) return; vec4 sp = cella(196 + is); if (sp.w < -.92) return; int y = int(chi.y + .5), o = (15 + 19 * is) * 3; vec3 s0 = sp.xyz, e0 = cella(192 + is).xyz;
  vec4 b0 = texelFetch(ossaT, ivec2(33, y), 0), b1 = texelFetch(ossaT, ivec2(34, y), 0), b2 = texelFetch(ossaT, ivec2(35, y), 0); mat3 B = mat3(b0.xyz, b1.xyz, b2.xyz); vec3 bt = vec3(b0.w, b1.w, b2.w); float k2 = max(dot(b0.xyz, b0.xyz), 1e-6);
  // tutto nello spazio del petto: B ha le righe dell'osso come colonne, quindi B * v torna indietro e v * B va avanti
  vec3 s = B * (osso(o / 3, y, s0) - bt) / k2, e = B * (osso(o / 3, y, e0) - bt) / k2, q = B * (t - bt) / k2, g; float largo = abs(sp.x) + ${fv(dv.largo)}, ris = max(-.045, tCampo(position, s0, e0, largo, g));
  float u = smoothstep(-.92, -.45, sp.w) * smoothstep(.98, 1.10, position.y) * smoothstep(.05, .13, abs(position.x)) * (1. - smoothstep(.36, .44, abs(position.x))) * (1. - smoothstep(-.01, .05, q.y - max(s.y, e.y))); if (u < .01) return; float mosso = 0.;
  for (int k = 0; k < 3; k++) { float v = max(0., tCampo(q, s, e, largo, g) - ris) * u * .9; q -= g * v; mosso += v; }
  if (mosso > .0005) { t = q * B + bt; float l = length(nn); nn = normalize(mix(nn / max(l, 1e-6), normalize(g * B), .55 * smoothstep(.0, .05, mosso))) * l; } }
`,mv=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},hv=(e,t)=>{let n=Math.sin(e*37.31+t*113.57)*6735.995;return n-Math.floor(n)};function gv(e,t,n,r,i,a){let o=t[0],s=Math.abs(o),c=Math.sign(o)||1,l=mv(.006,.036,i);if(l<.01&&!r)return;let u=(a?s*185:Math.floor(s*125)*1.69)+t[1]*94+t[2]*77+c*.78+hv(n,13)*(a?.6:.85),d=mv(.025,.065,s),f=mv(.062,.021,t[2]),p=mv(.021,.068,i),m=.74+.48*hv(n,21),h=mv(.023,.002,s),g=mv(1.645,1.57,t[1]),_=a?(l+(1-l)*.35*d)*(.39+.35*p+.065*d):l*(.28+.4*p),v=a?.18*p+.16*g*d-.094*d:.24*p;for(let n=1;n<e.length;n++){let o=n/(e.length-1),s=e[n],l=Math.sin(u+o*(2.5+2.7*p));if(r)s[0]+=c*o*i*(.25*h+.055*l),s[1]+=o*i*(.14*h+.073*l*m),s[2]+=o*i*(.08+.072*Math.cos(u+o*3.1)),a&&(s[1]-=i*o*o*(.085-.12*h));else{let e=_*mv(0,a?.67:.7,o),n=i*m*(l*(a?.124:.163)-c*v),r=-i*(.55+.45*m),d=i*(.32+(a?.14*f:0)+(a?.145:.155)*Math.cos(u+4.9*o));s[0]+=e*(t[0]+o*n-s[0]),s[1]+=e*(t[1]+o*r-s[1]),s[2]+=e*(t[2]+o*d-s[2]);let p=i*o*mv(.007,.021,i)*(.83+.17*m);s[0]+=(a?.086:.112)*p*Math.sin(u+4.6*o),s[1]+=.092*p*Math.sin(u+1.4*o),s[2]+=.085*p*Math.cos(u+o*3.7)}}}const _v=/* @__PURE__ */ new WeakMap;function*vv(e,t,n,r,i,a,o,s){if(!i)return;let c=_v.get(i);c||(c=yield*a(n,740,(e,t)=>{let n=Math.abs(e[0]),r=e[1],i=e[2];if(r<1.594||r>1.782)return 0;if(i<-.033&&r<1.654&&t[2]<-.32)return 1;if(i<.018||n>.093)return 0;if(r<1.705&&n>.06&&Math.abs(t[0])>.52&&r>1.665&&i<.066)return 1;let a=Math.abs(Math.atan2(e[0],i-.008))*180/Math.PI,o=r-s(a,.1);return+(o>-.009&&o<.011&&a<65)},87),_v.set(i,c));let l=t===`sottoCasco`,u=t===`corona`,d=t===`raccolti`||t===`coda`||t===`trecce`,f=[],p=[],m=[];for(let e of c){let[n,i,a]=e.p,o=Math.abs(Math.atan2(n,a-.008))*180/Math.PI,c=i-s(o,u?.4:t===`corti`&&r%5==0?.5:.1),d=hv(e.i,r);a<-.033?d<.65&&c>-.003&&p.push(e):o>55&&i<1.709?c>-.003&&(!l||i<1.691)&&m.push(e):!l&&!u&&o<58&&c>-.006&&d<.82&&f.push(e)}for(let[e,t]of[[f,86],[m,94],[p,55]])if(e.length>t){for(let n=0;n<t;n++)e[n]=e[Math.floor(n*e.length/t)];e.length=t}let h=(e,t,n)=>[Math.sign(e[0])*(.3+hv(n,r)*.45),.52+.5*hv(n,11),-.68],g=(e,t,n)=>[Math.sign(e[0])*.13,-1,-.28+.32*Math.sin(e[2]*136+r)+.32*(hv(n,7)-.5)];yield*o(e,f,{lungo:(e,t)=>.005+.012*hv(t,r),largo:48e-5,verso:h,alza:.0017,base:-32e-5,passi:4,attacco:!0,punta:.91,storta:.55}),yield*o(e,m,{lungo:(e,t)=>Math.min(.011+hv(t,27)*(l?.013:d?.033:.02),e[1]-1.653),largo:l?.00109:82e-5,verso:g,alza:.0031,base:-6e-4,passi:4,attacco:!0,punta:.92,storta:.96}),yield*o(e,p,{lungo:(e,t)=>.01+.018*hv(t,37),largo:91e-5,verso:g,alza:.0039,base:-6e-4,passi:4,attacco:!0,punta:.94,storta:1.04})}function yv(e,t){let n=Math.abs(e[0]),r=e[1],i=e[2]-(t?.008:0);if(n<.058||Math.abs(i)>.055||r>1.724)return;let a=t?1.683:1.67,o=mv(.055,.014,Math.abs(i))*mv(.058,.078,n),s=mv(a-.027,a+.013,r)*o;e[1]+=Math.max(0,a+.034-r)*s;let c=mv(.031,.013,Math.abs(i))*mv(.04,.024,Math.abs(e[1]-a)),l=t?.073:.078;e[0]-=Math.sign(e[0])*Math.max(0,n-l)*c}function bv(e,t,n,r){let i=Math.sign(e[0][0])||1,a=hv(t,n+76),o=hv(t,n+18),s=Math.floor((e[0][2]+.01)*89)*1.46+n+i+a*2.7;for(let t=1;t<e.length;t++){let n=e[t],c=t/(e.length-1);if(r){let e=mv(1.702,1.617,n[1]),t=(1.68-n[1])*32+s;n[0]+=i*e*(.005*Math.sin(t)+.016*(o-.46)),n[2]+=e*(.011*Math.cos(.92*t)+.029*(a-.5)),n[1]+=e*c*(.024*(o-.5))}else{let e=.0037*c*(.56+.56*a);n[0]+=e*Math.sin(s+c*3.1),n[2]+=e*Math.cos(s+c*3.5),n[1]+=c*c*.006*(o-.5)}}}function xv(e,t,n,r,i){let a=e.length-1,o=n?1.683:1.67,s=e.find(e=>e[1]<1.666)??e[a],c=Math.sign(s[0])||1,l=Math.floor(s[2]*47)*1.62+i+c*.89+hv(r,37)*.68,u=n?.096:.101;for(let t=1;t<=a;t++){let r=e[t],i=r[1],a=Math.abs(r[0]),s=mv(1.716,1.665,i)*mv(.048,.089,a),d=(n?.091:.1)+.012*mv(1.68,1.59,i)+.048*mv(1.57,1.43,i);if(-r[2]>d){let e=-r[2]-d;r[2]+=mv(1.69,1.637,i)*(e-.008*Math.tanh(e/.008))}if(!s)continue;let f=mv(1.55,1.42,i),p=Math.sin((1.67-i)*34+l),m=u+.004+.0045*p+.049*f,h=m+.006*Math.tanh((a-m)*63);r[0]+=c*s*(h-a)*mv(m-.018,m+.006,a),r[2]+=s*(.0045*Math.cos((1.65-i)*32+l)-.002);let g=r[2]-(n?.008:0);if(Math.abs(g)<.038&&Math.abs(i-o)<.083){let e=mv(.083,.033,Math.abs(i-o))*mv(.038,.013,Math.abs(g));r[0]+=c*e*mv(.057,.077,a)*Math.max(0,u+.004-Math.abs(r[0]))}}for(let t=0;t<2;t++){let t=e.map(e=>e.slice());for(let n=1;n<a;n++){let r=.23*mv(1.745,1.7,t[n][1]);for(let i=0;i<3;i++)e[n][i]+=r*(t[n-1][i]+t[n+1][i]-2*t[n][i])}}let d=[0];for(let t=1;t<=a;t++){let n=e[t-1],r=e[t],i=.5*(n[1]+r[1]),a=1+1.65*mv(1.72,1.68,i)*mv(1.605,1.642,i);d.push(d[t-1]+a*Math.hypot(n[0]-r[0],n[1]-r[1],n[2]-r[2]))}let f=Math.max(a,Math.min(29,Math.ceil(d[a]/.0195))),p=e.slice(),m=t.slice(),h=0;for(let n=1;n<f;n++){let r=d[a]*n/f;for(;h<a-1&&r>d[h+1];)h++;let i=(r-d[h])/(d[h+1]-d[h]||1),o=1-i,s=p[Math.max(0,h-1)],c=p[h],l=p[h+1],u=p[Math.min(a,h+2)],g=[],_=[];for(let e=0;e<3;e++)g.push(c[e]*o+l[e]*i+.5*o*i*(o*(2*c[e]-s[e]-l[e])+i*(2*l[e]-c[e]-u[e]))),_.push(m[h][e]*o+m[h+1][e]*i);let v=Math.hypot(..._)||1;e[n]=g,t[n]=[_[0]/v,_[1]/v,_[2]/v]}e[f]=p[a],t[f]=m[a]}const Sv=1.703,Cv=.012,wv=Math.PI,Tv=(e,t,n)=>Math.min(n,Math.max(t,e)),Ev=(e,t,n)=>{let r=Tv((n-e)/(t-e),0,1);return r*r*(3-2*r)},ey=(e,t,n)=>e+(t-e)*n,ty=(e,t=0)=>{let n=Math.sin(e*91.7+t*173.3+57.1)*43758.5453;return n-Math.floor(n)},ny=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]},ry=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],iy=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],ay=e=>Math.abs(Math.atan2(e[0],e[2]-.008))*180/wv,oy=(e,t)=>Ev(-.001,.015,e[1]-m2(ay(e),t));function sy(e,t){let n=e.length,r=[],i=[],a=[];for(let o=0;o<n;o++){let s=e[Math.max(0,o-1)],c=e[Math.min(n-1,o+1)],l=ny([c[0]-s[0],c[1]-s[1],c[2]-s[2]]),u=ny(ry(l,t[o]));r.push(l),i.push(u),a.push(ry(u,l))}return{pt:e,no:t,T:r,B:i,F:a}}function cy(e,t,n){let r=[0];for(let t=1;t<e.length;t++)r.push(r[t-1]+Math.hypot(e[t][0]-e[t-1][0],e[t][1]-e[t-1][1],e[t][2]-e[t-1][2]));let i=[],a=[],o=0;for(let s=0;s<n;s++){let c=r[r.length-1]*s/(n-1);for(;o<e.length-2&&c>r[o+1];)o++;let l=Tv((c-r[o])/(r[o+1]-r[o]||1),0,1),u=1-l,d=e[Math.max(0,o-1)],f=e[o],p=e[o+1],m=e[Math.min(e.length-1,o+2)];i.push([0,1,2].map(e=>f[e]*u+p[e]*l+.5*u*l*(u*(2*f[e]-d[e]-p[e])+l*(2*p[e]-f[e]-m[e])))),a.push(ny([0,1,2].map(e=>t[o][e]*u+t[o+1][e]*l)))}return[i,a]}const ly={k:1};rf(ly,{leggera:{k:.3},media:{k:.4}});const uy=e=>ly.k>=1||ty(e,77)<ly.k,dy=()=>ly.k**-.55;function*fy(e,t,n,r,i){let a=i.passi-1,o=i.lunghi?.05:.18,s=i.lunghi?.17:0,c=0,l=dy();for(let[u,d]of r){if(++c%50==0&&(yield),!uy(d))continue;let r=i.separa?.(u),f=null,p=1e9;for(let e of n){if(r!==void 0&&e.sp!==void 0&&e.sp!==r)continue;let t=e.pt[0],n=(t[0]-u[0])**2+(t[1]-u[1])**2+(t[2]-u[2])**2;n<p&&(p=n,f=e)}if(!f)continue;let m=f.pt[0],h=[u[0]-m[0],u[1]-m[1],u[2]-m[2]],g=iy(h,f.T[0]),_=iy(h,f.B[0]),v=iy(h,f.F[0]),y=oy(u,i.stempio??.08),b=ty(d,1)<(i.volano??.05),x=b?1.15+.5*ty(d,2):ey(i.stretta,1,.55*ty(d,3)),S=(i.alto??.004)*ty(d,4)**1.5*(b?1.7:1)*ey(.4,1,y),C=(i.cala?i.cala(u,d):ey(.8,1.02,ty(d,5)))*ey(i.bordo??.75,1,y),w=ty(d,6)*6.28,T=(i.mosso??.0012)*(b?2.2:1),E=f.pt.length-1,D=[],O=[];for(let e=0;e<=a;e++){let n=e/a,r=n*C*E,o=Math.min(E-1,Math.floor(r)),s=r-o,c=1-s,l=(e,t)=>e[o][t]*c+e[o+1][t]*s,u=ey(1,x,Ev(0,.6,n)),p=Ev(0,.22,n),m=g*(1-Ev(0,.5,n)),h=_*u+T*Ev(.05,.5,n)*Math.sin(w+n*(5+4*ty(d,7))),y=v*u*(1-p)+S*p+T*.6*n*Math.cos(w+n*6),b=[0,1,2].map(e=>l(f.pt,e)+f.T[o][e]*m+l(f.B,e)*h+l(f.F,e)*y),k=ny([0,1,2].map(e=>l(f.no,e)));if(b[1]>1.672){let r=[+b[0],b[1]-Sv,b[2]-Cv],a=Math.hypot(...r),o=[r[0]/a,r[1]/a,r[2]/a],s=d2(o,t)+(e?(.001+.003*Ev(1.735,1.775,b[1]))*Ev(0,i.lunghi?.05:.3,n)+S*.5*p:-4e-4);if((a<s||!e)&&(b=[0+o[0]*s,Sv+o[1]*s,Cv+o[2]*s]),b[1]>1.7){let e=p2(b,t);k=ny([0,1,2].map(t=>k[t]*.4+e[t]*.6))}}D.push(b),O.push(k)}let k=l*i.largo*(.7+.6*ty(d,8))*ey(.45,1,y)*(b?.45:1);e.ciocca(D,O,e=>k*ey(.55,1,Ev(0,o,e))*(1-.72*e*e*e),{tinta:b?0:ty(d,9)<.16?3:ty(d,10)<.24?2:0,seme:Math.floor(ty(d,11)*31.9),molle:i.molle??1,storta:(ty(d,12)-.5)*(i.storta??.5),ossa:i.ossa??null,da:s})}}function*py(e,t,n,r){let i=0,a=.008,o=/* @__PURE__ */ new Map,s=(e,t,n)=>e+64*(t+512*n),c=e=>[Math.floor(e[0]/a)+24,Math.floor(e[1]/a),Math.floor(e[2]/a)+8];for(let e of t){let t=s(...c(e.pt[0]));o.has(t)?o.get(t).push(e):o.set(t,[e])}let l=dy();for(let{p:t,n:a,ossa:u,i:d}of n){if(++i%120==0&&(yield),!uy(d))continue;let[n,f,p]=c(t),m=null,h=1e9;for(let e=1;e<4&&!m;e++)for(let r=-e;r<=e;r++)for(let i=-e;i<=e;i++)for(let a=-e;a<=e;a++)for(let e of o.get(s(n+r,f+i,p+a))??[]){let n=e.pt[0];if(n[0]*t[0]<0&&Math.abs(t[0])>.003)continue;let r=(n[0]-t[0])**2+(n[1]-t[1])**2+(n[2]-t[2])**2;r<h&&(h=r,m=e)}if(!m)continue;let g=m.pt[0],_=[t[0]-g[0],t[1]-g[1],t[2]-g[2]],v=ty(d,1)<.07,y=v?1.2:ey(r.stretta,.95,.5*ty(d,3)**2),b=ey(r.corto??.62,1.04,Math.sqrt(ty(d,5))),x=r.mosso*(v?1.8:1),S=ty(d,6)*6.28,C=ty(d,7)*6.28,w=m.pt.length-1,T=r.passi-1,E=[],D=[];for(let e=0;e<=T;e++){let n=e/T,r=n*b*w,i=Math.min(w-1,r|0),o=r-i,s=ey(1,y,Ev(.05,.85,n)),c=x*n,l=[0,1,2].map(e=>m.pt[i][e]*(1-o)+m.pt[i+1][e]*o+_[e]*s);l[0]+=c*Math.sin(S+n*4),l[1]+=c*.5*Math.sin(C+n*3),l[2]+=c*Math.cos(S*1.7+n*4),E.push(e?l:[0,1,2].map(e=>t[e]-a[e]*3e-4)),D.push(ny([0,1,2].map(e=>a[e]+.5*_[e]/.004*n+.35*(e===0?Math.sin(S):e===2?Math.cos(S):0)*n)))}let O=l*r.largo*ey(.7,1.3,ty(d,8))*(v?.6:1);e.ciocca(E,D,e=>O*ey(.7,1,Ev(0,.2,e))*(1-.78*e*e),{tinta:ty(d,9)<.17?3:ty(d,10)<.28?2:0,seme:ty(d,11)*31.9|0,molle:m.molle,storta:(ty(d,12)-.5)*1.2,ossa:()=>u,tonda:.5,da:.06})}}[...Object.keys({coda:()=>[0,1.716,-.1],raccolti:()=>[0,1.672,-.092],trecce:e=>[e*.078,1.648,-.034]})];const my=(e,t,n)=>Math.min(n,Math.max(t,e)),hy=(e,t,n)=>{let r=my((n-e)/(t-e),0,1);return r*r*(3-2*r)},gy=(e,t,n)=>e+(t-e)*n,_y=(e,t=0)=>{let n=Math.sin(e*127.1+t*269.5+311.7)*43758.5453;return n-Math.floor(n)},vy=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]},yy=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],by=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],xy=1.703,Sy=.012,Cy=Math.PI/180,wy=[0,xy,Sy];function Ty(e,t,n,r,i,a){let o=t.length,s=t[0].length,c=t.map((e,n)=>e.map((r,i)=>{let a=t[Math.max(0,n-1)][i],c=t[Math.min(o-1,n+1)][i],l=e[Math.max(0,i-1)],u=e[Math.min(s-1,i+1)],d=vy([r[0],(r[1]-xy)*(r[1]>xy?1:.1),r[2]-Sy+.01]),f=yy([c[0]-a[0],c[1]-a[1],c[2]-a[2]],[u[0]-l[0],u[1]-l[1],u[2]-l[2]]);if(Math.hypot(...f)<1e-9)return d;f=vy(f);let p=by(f,d)<0?-1:1;return vy([0,1,2].map(e=>f[e]*p+d[e]*.8))}));for(let l=0;l<o-1;l++){let o=e.P.length/3,u=_y(l,r+4),d=u<.16?3:u>.86?2:0,f=24+Math.floor(_y(l,r+9)*7.9);for(let r=0;r<s;r++)for(let s of[0,1]){let u=t[l+s][r],p=a(u);if(e.P.push(...u),e.N.push(...c[l+s][r]),e.T.push(d),e.U.push((f+.02+.96*gy(.23,.77,s))/32,(i+.01+.98*my(n(r,l+s),0,1))/16),e.O.push(...p[0]),e.W.push(...p[1]),r&&s){let t=o+r*2;e.I.push(t-2,t-1,t+1,t-2,t+1,t)}}}}function Ey(e,t,n,r,{riga:i,fine:a,mossi:o,frangia:s},c,l){let u=[0,15,8,5][t],d=[0,6,4,3][t],f=[0,5,3,2][t],p=a>1.5?6:9,m=(e,t,r)=>{let i=.1;for(let r=0;r<4;r++){let r=vy([Math.sin(e)*i,t-xy,Math.cos(e)*i-.004]),a=c.raggio(r,n);i=Math.sqrt(Math.max(1e-4,a*a-(t-xy)**2))}return[Math.sin(e)*(i+r),t,.008+Math.cos(e)*(i+r)]};for(let s of[1,-1]){let h=[];for(let e=0;e<=u;e++){let t=e/u,l=gy(63,180,t**.92),p=gy(.98,-.78,hy(0,.85,t)*.55+.45*t),g=Sy+Math.sin(p)*.1,_=vy([i*hy(-.06,.02,g),Math.cos(p)*.1,g-Sy]),v=gy(1.682,1.672,t),y=m(l*Cy*s,v,0),b=vy([y[0]-wy[0],y[1]-wy[1],y[2]-wy[2]]),x=Math.acos(my(by(_,b),-1,1)),S=Math.atan2(_[0],_[2]),C=[],w=1-hy(0,.26,t);for(let e=0;e<=d;e++){let i=e/d,a=Math.sin(x)||.001,o=vy([0,1,2].map(e=>_[e]*Math.sin((1-i)*x)/a+b[e]*Math.sin(i*x)/a));if(w>0){let e=gy(S,l*Cy*s,i),t=m(e,gy(c.attaccatura(Math.abs(e)/Cy,.08)+.001,v,hy(.75,1,i)),0),n=vy([t[0],t[1]-xy,t[2]-Sy]);o=vy([0,1,2].map(e=>gy(o[e],n[e],w)))}let u=c.raggio(o,n)+.0065*(.62+.38*hy(0,.3,i))+.0016*Math.sin(t*23+r)*hy(0,.4,i);C.push([o[0]*u,xy+o[1]*u,Sy+o[2]*u])}let T=C[d],E=-.012,D=T[0],O=T[2]-E,k=Math.hypot(D,O),A=D/k,ee=O/k,j=a+.012*(_y(e%u,r+(s>0||e===u?1:2))-.5)+.03*(1-hy(0,.3,t))-.012*hy(.6,1,t),te=a>1.5,ne=hy(.25,.8,-ee),re=k;for(let e=1;e<=f;e++){let n=e/f,i=gy(T[1],j,n),a=c.attorno(i,ee<0)*(Math.abs(A)*.72+.28+Math.abs(ee)*.06)+.004,s=.003*o*Math.sin(n*7+t*17+r)*n;if(te){let e=gy(k,.084+.006*ne,.72),t=(.006+.004*ne)*Math.sin(Math.PI*n);re=Math.max(a,gy(k,e,hy(0,1,n))+t+s)}else{let e=gy(.108,.142,hy(1.54,1.43,i))*ne;re=Math.max(gy(re,.08,.1),a,e)+s}C.push([A*re,i,E+ee*re])}h.push(C)}let g=d+f;if(Ty(e,h,e=>e<=d?gy(.21,.33,e/d):gy(.33,1,((e-d)/f)**(t===1?3:4)),r*7+(s>0?0:50),p,l),g<0)return}if(s){let n=[0,9,5,3][t],i=[0,4,3,2][t],a=[];for(let e=0;e<=n;e++){let t=gy(-50,50,e/n)*Cy,o=[];for(let n=0;n<=i;n++){let a=n/i,s=gy(1.788,1.724+.006*_y(e,r),a),c=m(t*gy(.55,1,a),Math.min(s,1.79),.009+.003*a);o.push(c)}a.push(o)}Ty(e,a,e=>gy(.2,.72,(e/i)**2),r*7+90,2,l)}}function e2(e,t,n,r,i,a,o,s){let c=Math.round([0,30,14,9][t]*(a?.8:1)),l=[0,6,4,3][t],u=[],d=vy([i[0],i[1]-xy,i[2]-Sy]),f=e=>{let t=e*Cy,r=o.attaccatura(Math.abs(e),.08)+.001,i=.1;for(let e=0;e<4;e++){let e=vy([Math.sin(t)*i,r-xy,Math.cos(t)*i-.004]),a=o.raggio(e,n);i=Math.sqrt(Math.max(1e-4,a*a-(r-xy)**2))}return vy([Math.sin(t)*i,r-xy,Math.cos(t)*i-.004])};for(let e=0;e<=c;e++){let t=e/c;if(!a)u.push(f(gy(-180,180,t)));else if(t<.55)u.push(f(gy(0,180,t/.55)*a));else{let e=gy(-1.95,1,(t-.55)/.45);u.push(vy([6e-4*a,Math.cos(e),Math.sin(e)]))}}Ty(e,u.map((e,t)=>{let i=Math.acos(my(by(e,d),-1,1)),a=Math.sin(i)||.001,s=[];for(let c=0;c<=l;c++){let u=c/l*.97,f=vy([0,1,2].map(t=>e[t]*Math.sin((1-u)*i)/a+d[t]*Math.sin(u*i)/a)),p=o.raggio(f,n)+.0022+.0048*Math.sin(Math.min(1,u*1.8)*Math.PI/2)+.001*Math.sin(t*2.3+r)*hy(0,.3,u),m=[f[0]*p,xy+f[1]*p,Sy+f[2]*p],h=Math.abs(Math.atan2(m[0],m[2]-.008))/Cy,g=o.attaccatura(h,.08);h>58&&h<112&&m[1]<g&&(m=[m[0]*1.02,gy(m[1],g,1-hy(100,112,h)),m[2]]),s.push(m)}return s}),e=>gy(.2,.34,e/l),r*7+20+(a||0),0,s)}const t2=Math.PI,n2=(e,t,n)=>Math.min(n,Math.max(t,e)),K=(e,t,n)=>{let r=n2((n-e)/(t-e),0,1);return r*r*(3-2*r)},q=(e,t,n)=>e+(t-e)*n,J=(e,t=0)=>{let n=Math.sin(e*127.1+t*269.5+311.7)*43758.5453;return n-Math.floor(n)},r2=(e,t,n)=>Math.sin(e*61+n*23)*.5+Math.sin(t*47+e*31+1.7)*.3+Math.sin(n*53-t*29+4.1)*.4,i2=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]},a2=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],o2=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],s2={tu:{x:.0885,y:.1035,dietro:.1095,davanti:.1115},maestro:{x:.0845,y:.1025,dietro:.0975,davanti:.1125}},c2=1.703,l2=.012,u2=2.3;function d2(e,t){let n=e[1]>0?t.y:t.y*1.12;return((Math.abs(e[0])/t.x)**u2+(Math.abs(e[1])/n)**u2+(Math.abs(e[2])/(e[2]<0?t.dietro:t.davanti))**u2)**(-1/u2)}function f2(e,t){let n=i2([+e[0],e[1]-c2,e[2]-l2]),r=d2(n,t);return[0+n[0]*r,c2+n[1]*r,l2+n[2]*r]}function p2(e,t){let n=+e[0],r=e[1]-c2,i=e[2]-l2,a=(e,t)=>Math.sign(e)*(Math.abs(e)/t)**1.2999999999999998/t;return i2([a(n,t.x),a(r,r>0?t.y:t.y*1.12),a(i,i<0?t.dietro:t.davanti)])}function m2(e,t=0){return e<50?1.752+.003*Math.cos(e*.1)+t*.03*K(10,34,e)-.024*K(32,50,e)*(1-t*.5):e<65?q(1.7281+t*.042,1.664,K(50,65,e)):e<98?q(1.664,1.7005,K(73,83,e)):q(1.7005,1.588,K(96,122,e))}const h2=e=>Math.abs(Math.atan2(e[0],e[2]-.008))*180/t2,g2=(e,t)=>e>1.6?0:q(q(.074,.098,K(1.6,1.53,e)),t?.15:.158,K(1.53,1.42,e));function _2(e,t,n,r,i,a,o=0,s=!1){let c=[e],l=[p2(e,a)],u=e,d=0,f=t/(n-1);if(o===2){let e=l[0];for(let t=1;t<n;t++){let o=t/(n-1),s=r(u,o,e),p=o2(s,e);s=i2([s[0]-p*e[0],s[1]-p*e[1],s[2]-p*e[2]]),u=[u[0]+s[0]*f,u[1]+s[1]*f,u[2]+s[2]*f],d=i(o);let m=u[1]>1.69?p2(u,a):e,h=u[1]>1.69?f2(u,a):u;c.push([h[0]+m[0]*d,h[1]+m[1]*d,h[2]+m[2]*d]),l.push(m)}return[c,l]}for(let e=1;e<n;e++){let f=e/(n-1),p=l[e-1],m=t/(n-1)*q(.3,1.7,(e-1)/Math.max(1,n-2)),h=r(u,f,p),g=o2(h,p);g<0&&(h=[h[0]-g*p[0],h[1]-g*p[1],h[2]-g*p[2]]),h=i2(h),u=[u[0]+h[0]*m,u[1]+h[1]*m,u[2]+h[2]*m],d=i(f);let _=u[1]<1.655&&(u[2]<.03||Math.abs(u[0])>.05),v=i2([+u[0],u[1]-c2,u[2]-l2]),y=d2(v,a)+d,b=Math.hypot(+u[0],u[1]-c2,u[2]-l2),x=p2(u,a);if(!_)(b<y||f<.9&&o===0)&&(u=[0+v[0]*y,c2+v[1]*y,l2+v[2]*y]);else{let e=-.012,t=u[0],n=u[2]-e,r=Math.hypot(t,n)||.001,i=Math.max(r,g2(u[1],n<0)*(Math.abs(t)/r*.72+.28+Math.abs(n)/r*.06)+d*.6);u=[t/r*i,u[1],e+n/r*i],x=i2([t,.15*r,n])}if(s&&u[2]>.02&&u[1]<1.735){let e=q(0,.088+d,K(1.745,1.655,u[1])),t=Math.sign(u[0])||1;Math.abs(u[0])<e&&(u=[t*e,u[1],u[2]]);let n=q(.085,.052,K(1.735,1.66,u[1]));u[2]>n&&(u=[u[0],u[1],n]),x=i2([t,.1,.45])}c.push(u),l.push(x)}return[c,l]}function v2(e,t,n){let r=[];for(let i=0;i<e;i++){let a=1-(i+.5)/e*1.62,o=Math.sqrt(Math.max(0,1-a*a)),s=i*2.39996323+.3*(J(i,9)-.5),c=f2([0+Math.sin(s)*o,c2+a,l2+Math.cos(s)*o],t);n(c)&&r.push([c,i])}return r}const y2=(e,t=0)=>n=>n[1]>m2(h2(n),e)+t,b2=e=>{let t=K(1.57,1.44,e[1]);return t<.01?[[13,0,0,0],[255,0,0,0]]:[[13,12,11,0],[Math.round(255*(1-.75*t)),Math.round(89.25*t),255-Math.round(255*(1-.75*t))-Math.round(89.25*t),0]]},x2={};function*S2(e,t,n,r=0){let i=x2[e];if(!i)return[];let a=[],o=[],s=0;for(let e=0;e<i.T.length;e+=3){let[t,r,a]=[i.V[i.T[e]],i.V[i.T[e+1]],i.V[i.T[e+2]]];if(t.fermo||r.fermo||a.fermo||n(t.p,t.n)<=0&&n(r.p,r.n)<=0&&n(a.p,a.n)<=0&&n([0,1,2].map(e=>(t.p[e]+r.p[e]+a.p[e])/3),t.n)<=0)continue;let c=a2([0,1,2].map(e=>r.p[e]-t.p[e]),[0,1,2].map(e=>a.p[e]-t.p[e]));s+=Math.hypot(...c)/2,o.push([t,r,a,s])}let c=0,l=s/t;for(let e=0;e<t;e++){e%400==399&&(yield);let t=(e+J(e,21+r))*l;for(;c<o.length-1&&o[c][3]<t;)c++;let[i,s,u]=o[c]??[];if(!i)break;let d=J(e,22+r),f=J(e,23+r);d+f>1&&(d=1-d,f=1-f);let p=1-d-f,m=[0,1,2].map(e=>i.p[e]*p+s.p[e]*d+u.p[e]*f),h=i2([0,1,2].map(e=>i.n[e]*p+s.n[e]*d+u.n[e]*f));n(m,h)<=J(e,24+r)||a.push({p:m,n:h,ossa:m_(i,s,u,d,f),i:e})}return a}function*C2(e,t,{lungo:n,largo:r,verso:i,alza:a=.003,passi:o=4,tinta:s=null,molle:c=0,storta:l=.5,curva:u=0,base:d=0,punta:f=.75,attacco:p=!1,barba:m=!1,baffi:h=!1}){let g=0;for(let{p:_,n:v,ossa:y,i:b}of t){++g%90==0&&(yield);let t=i2(i(_,v,b)),x=[..._],S=(typeof n==`function`?n(_,b):n)*(.7+.6*J(b,31)),C=typeof a==`function`?a(_,b):a,w=[],T=[],E=m&&e.fine?.folta,D=o;E&&!h&&(o===7&&(D=S<.022?4:S<.049?5:7),o===4&&S<.0195&&(D=3));let O=E&&!h?Math.min(C,.405*S):C;for(let e=0;e<D;e++){let n=e/(D-1),r=o2(t,v),i=i2([t[0]-r*v[0],t[1]-r*v[1]-u*n,t[2]-r*v[2]]);e&&(x=[0,1,2].map(e=>x[e]+i[e]*S/(D-1)));let a=d+O*n**.8*(.6+.8*J(b,32));w.push([0,1,2].map(e=>x[e]+v[e]*a)),T.push(v)}m&&h_(w,_,b,h,S),m&&e.fine&&gv(w,_,b,h,S,E);let k=r*(.7+.6*J(b,33)),A=m&&o>2,ee=e=>E&&h?k*(.065+.78*K(.018,.335,e))*(1-.95*e*e):E?k*(.1+.94*K(.045,.39,e))*(1-.93*e*e*e):A?k*(.12+.98*K(0,.38,e))*(1-.93*e*e*e):k*(1-f*e*e)*(p?.12+.88*K(0,.42,e):1),j=m?c?Math.min(11,Math.max(1,Math.round(S*(h?60:115)))):0:c;e.ciocca(w,T,ee,{tinta:s??(J(b,34)<.2?3:J(b,35)<.3?2:0),seme:Math.floor(J(b,36)*31.9),molle:j,storta:(J(b,37)-.5)*l,ossa:()=>y})}}function*w2(e,t,n,r,i,a=null){t>1||(yield*C2(e,yield*S2(n,t?26:900,(e,t)=>+(e[2]<.02&&e[1]<1.7&&e[1]>1.575&&e[1]>m2(h2(e),.1)-.002&&h2(e)>99),i),{lungo:e=>r?.03:q(.013,.024,K(1.59,1.68,e[1])),largo:t?.012:.0012,passi:t?3:4,alza:r?.004:.0038,base:-35e-5,punta:.95,attacco:!0,verso:(e,t,n)=>r?[a[0]-e[0]+.02*(J(n,3)-.5),a[1]-e[1]+.01,a[2]-e[2]]:[-e[0]*2+.5*(J(n,3)-.5),-1,0],molle:0}))}const T2=[[1050,5,10,1],[150,3,5,2.5],[28,3,3,5],[10,2,3,8.4]];function*E2(e,t,n,r,i,a,o=!1,s=1){let[c,l,u,d]=T2[t],f=Math.round(c*s);yield;let p=0;for(let[s,c]of v2(f,n,r)){++p%60==0&&(yield);let r=i(s,c,J(c+a*31,1),J(c,2));if(!r)continue;let f=r.passi??(o?u:l),[m,h]=_2(s,r.lungo,f,r.corrente,r.alza,n,r.libera??0,r.viso),g=r.largo*d*(.75+.5*J(c,3));o&&r.viso&&t<2&&g_(m,c,a),!t&&(e.fine?.corto||o&&r.viso)&&bv(m,c,a,o),e.fine?.lunghi&&xv(m,h,n===s2.maestro,c,a);let _=t?1:e.fine?.lunghi?.7+.24*J(c,52):e.fine?.corto?.63+.25*J(c,52):o&&r.viso?.56+.26*J(c,52):1;e.ciocca(m,h,e=>g*_*(1-(r.punta??.55)*e*e)*(r.radice?q(r.radice,1,K(0,.16,e)):1),{tinta:r.tinta??(J(c,4)<.22?3:J(c,5)<.25?2:0),seme:Math.floor(J(c,6)*31.9),molle:r.molle??1,storta:t<2?(J(c,7)-.5)*(r.storta??.7):0,ossa:o?b2:null})}}function*e4(e,t,n,r,i,a,o,s=()=>!0){if(t>1)return;let c=t?26:420;for(let o=0;o<c;o++){let l=(o+J(o,11))/c*360-180,u=l*t2/180,d=m2(Math.abs(l),r)-.001+.007*J(o,12),f=.1,p=null;for(let e=0;e<4;e++)p=f2([Math.sin(u)*f,d,.008+Math.cos(u)*f],n),f=Math.hypot(p[0],p[2]-.008),p[1]=d;if(Math.abs(l)>82&&Math.abs(l)<108||!s(p,l))continue;let[m,h]=_2(p,a*(.6+.8*J(o,13)),t?3:4,(e,t,n)=>i(e,t,n,o),e=>.0022*e+8e-4,n,2),g=(t?.0075:52e-5)*(.7+.6*J(o,14));e.ciocca(m,h,e=>g*(1-.7*e),{tinta:2,seme:Math.floor(J(o,15)*31.9),molle:1})}}const t4=e=>e%2?1:-1,n4={*sottoCasco(e,t,n,r,i){t||(yield*vv(e,`sottoCasco`,i,r,x2[i],S2,C2,m2))},*basette(e,t,n,r,i){yield*__(e,t,i,r,S2,C2),C_(e,t,n,r,`corti`,s4,b2)},*cioccheLunghe(e,t,n,r){C_(e,t,n,r,`lunghi`,s4,b2)},*cioccheTrecce(e,t,n,r){C_(e,t,n,r,`trecce`,s4,b2)},*cortiCoperti(e,t,n,r,i){yield*n4.corti(e,t,n,r,i,!0)},*corti(e,t,n,r,i,a=!1){let o=t4(r),s=r%3,c=r%5==0?.5:.12,l=y2(c,.003),u=e=>l(e)&&(!a||e[1]<1.77&&(e[1]>1.7||e[2]<.003)),d=(e,t,n,i)=>{let a=K(1.728,1.768,e[1]),c=K(0,.085,e[2]),l=r2(e[0],e[1],e[2]+r),u=q(.023,s===2?.05:.04,a)*(.75+.5*n),d=q(.0026,.011+.008*c*(s===1?.4:1),a)*(.55+.8*i);return{libera:2,lungo:u,largo:q(.004,.0056,a),alza:e=>d*e**.55*(1-.22*e),corrente:e=>{let t=K(1.735,1.77,e[1]);return s===0?[o*(.75+.35*l)*t,-.35-1.1*(1-t),(.35+.4*c)*t-.25*(1-t)+.3*l]:s===1?[e[0]*4+.3*l,-1.2+t,1.1*t-.2+.25*l]:[o*.35*t+.45*l*t,-.2-1.1*(1-t)+.7*t*c,-.95*t-.3*(1-t)]},molle:a>.5?2:0,storta:.9}};t?yield*E2(e,t,n,u,d,r,!1,1):yield*i4(e,n,r,u,d,{guide:520,quante:6e3,passi:4,largo:86e-5,stretta:.62,alto:.0035,mosso:.001,stempio:c,molle:1,libera:2}),yield*e4(e,t,n,c,(e,t,n,r)=>e[2]>.05&&e[1]>1.735?[o*.8*(s===1?.1:1),.55*(s===1?-.2:1),s===2?-.8:.25]:[0,-1,-.45],.016,r,(e,t)=>!a||Math.abs(t)>98),yield*w2(e,t,i,!1,r)},*ciuffo(e,t,n,r,i){let a=t4(r),o=(e,t,n,i)=>{let o=K(1.748,1.772,e[1]),s=K(-.03,.09,e[2]),c=r2(e[0],e[1],e[2]+r),l=q(.0025,.01+.02*s,o)*(.6+.6*i);return{libera:2,lungo:q(.017,.055+.03*s,o)*(.8+.4*n),largo:q(.005,.0056,o),alza:e=>l*Math.sin(Math.min(1,e*1.5)*t2/2)*(1-.35*K(.6,1,e)),corrente:e=>{let t=K(1.74,1.77,e[1]);return[a*.3*t+.3*c*t,.9*s*t-.25-.9*(1-t),-1.1*t-.3*(1-t)]},molle:o>.5?4:0}};t?yield*E2(e,t,n,y2(.15,.003),o,r):yield*i4(e,n,r,y2(.15,.002),o,{guide:340,quante:4800,passi:5,largo:98e-5,stretta:.52,alto:.004,mosso:.0012,stempio:.15,molle:3,libera:2}),yield*e4(e,t,n,.15,e=>e[2]>.05&&e[1]>1.735?[a*.3,1.2,-.5]:[0,-1,-.45],.018,r),yield*w2(e,t,i,!1,r)},*corona(e,t,n,r,i){let a=y2(.4,.002);yield*E2(e,t,n,e=>a(e)&&e[1]<1.722+.026*J(e[0]*999,e[2]*777)&&h2(e)>58,(e,n,r)=>({libera:2,lungo:.017*(.7+.6*r),largo:t?.003:.0011,alza:e=>.0018*e**.6,corrente:e=>[e[0]*3,-1,-.75*K(-.06,.03,e[2])+.2*r2(e[0],e[1],e[2])],molle:0}),r,!1,t?3.2:8),yield*e4(e,t,n,.4,()=>[0,-1,-.5],.012,r,(e,t)=>Math.abs(t)>60),yield*w2(e,t,i,!1,r)},*ricci(e,t,n,r,i){let[a,,,o]=T2[t],s=[17,6,3,3][t],c=0;for(let[r,i]of v2([560,80,24,10][t],n,y2(.1,.001))){++c%25==0&&(yield);let a=p2(r,n),l=J(i,1),u=J(i,2),d=(t?.04+.02*l:.03+.018*l)*q(.6,1,K(1.66,1.76,r[1])),f=i2(a2(a,[Math.sin(i*2.1),Math.cos(i*1.3),Math.sin(i*.7+1)])),p=i2([0,1,2].map(e=>a[e]*(.55+.35*u)+f[e]*.95-(e===1?.25:0))),m=i2(a2(p,[.3,1,.2])),h=a2(p,m),g=l*7,_=t?1.5+.7*u:1.6+.8*u,v=t>1?.002:(t?.006:.005)*(.7+.6*u),y=t?.006+.026*J(i,8):.003+.019*J(i,8),b=[],x=[];for(let e=0;e<s;e++){let n=e/(s-1),i=g+n*_*2*t2,o=v*K(0,.25,n),c=d*n,l=.02*n*n;b.push([0,1,2].map(e=>r[e]+a[e]*y*K(0,.4,n)+p[e]*c+(m[e]*Math.cos(i)+h[e]*Math.sin(i))*o-(e===1?l:0))),x.push(i2([0,1,2].map(e=>m[e]*Math.cos(i)+h[e]*Math.sin(i)+p[e]*.5+a[e]*(t?0:1.1))))}if(!t){for(let t=0;t<3;t++){let n=[0,1,2].map(e=>(J(i*5+t,90+e)-.5)*.0042),r=.86+.2*J(i*5+t,94),a=Math.round((s-1)*r);e.ciocca(b.slice(0,Math.min(s,a+1)).map((e,r)=>[0,1,2].map(i=>e[i]+n[i]*(.35+.65*Math.sin(r*.5+t*2)))),x.slice(0,Math.min(s,a+1)),e=>92e-5*(.6+.4*Math.sin(e*t2))*(1-.5*e*e),{tinta:J(i*5+t,95)<.22?3:J(i,97)<.3?2:0,seme:Math.floor(J(i*5+t,96)*31.9),molle:3,storta:.3})}continue}let S=.0044*o*(.7+.5*u);e.ciocca(b,x,e=>S*(.65+.35*Math.sin(e*t2))*(1-.4*e),{tinta:l<.25?3:u<.25?2:0,seme:Math.floor(J(i,6)*31.9),molle:3})}yield*E2(e,t,n,y2(.1,.003),(e,n,r)=>({libera:2,lungo:.036,largo:t?.0074:.0017,alza:e=>.016*e**.5,corrente:(e,t)=>[r2(e[0]*2,e[1],e[2]),Math.sin(r*9+t*6),r2(e[2],e[0],e[1]*2)],tinta:2,molle:1}),r,!1,t?.5:1.9),yield*e4(e,t,n,.1,(e,t,n,r)=>[Math.sin(r*3),.5,.4],.014,r),yield*w2(e,t,i,!1,r)},*lunghi(e,t,n,r,i){yield*a4(e,t,n,r,{fine:1.405-r%3*.03,riga:r%3==1?0:t4(r)*.024,mossi:r%2?.7:1.6})},*caschetto(e,t,n,r,i){yield*a4(e,t,n,r,{fine:1.575,riga:t4(r)*.02,mossi:.35,frangia:r%2==0})},*coda(e,t,n,r,i){yield*o4(e,t,n,r,[0,1.716,-.004-n.dietro]),yield*w2(e,t,i,!0,r,[0,1.716,-.09]);let a=l2-n.dietro-.01;yield*c4(e,t,[0,1.716,a],[[0,1.72,a+(t>1?.02:-.018)],[.004*t4(r),1.686,a-.04],[.008*t4(r),1.6059999999999999,a-.046],[.012*t4(r),1.516,a-.042],[.01*t4(r),1.4409999999999998,a-.036]],.017,r)},*raccolti(e,t,n,r,i){let a=[0,1.672,l2-n.dietro*.94],o=[0,1.676,a[2]-.024];yield*o4(e,t,n,r,a),yield*w2(e,t,i,!0,r,a);let s=[380,24,6,3][t],c=[8,6,4,3][t],l=T2[t][3];for(let n=0;n<s;n++){let r=1-(n+.5)/s*2;Math.sqrt(1-r*r);let i=n*2.4,a=[],u=[],d=1.5+J(n,1);for(let e=0;e<c;e++){let t=e/(c-1),s=i+t*d,l=n2(r+.5*(t-.5)*(J(n,2)-.5),-.97,.97),f=Math.sqrt(1-l*l),p=[Math.cos(s)*f,Math.sin(s)*f,l*.72],m=.03*(1+.1*J(n,3)+.05*Math.sin(s*3));a.push([o[0]+p[0]*m,o[1]+p[1]*m,o[2]+p[2]*m]),u.push(i2(p))}e.ciocca(a,u,()=>(t?.0052:.0016)*l*(.7+.5*J(n,4)),{tinta:J(n,5)<.25?3:J(n,5)>.75?2:0,seme:n%32})}if(t<2)for(let r=0;r<(t?6:14);r++){let i=r%2?1:-1,a=f2([i*.08,1.7+.008*J(r,1),.05+.012*J(r,2)],n);if(r>7)continue;let[o,s]=_2(a,.075+.035*J(r,3),7,(e,t)=>[i*.25,-1,.1-.5*t],e=>.004+.01*e,n,1);if(t)e.ciocca(o,s,e=>.0022*(1-.6*e),{seme:r*3,molle:8});else for(let t=0;t<7;t++){let n=J(r*7+t,61)-.5,i=J(r*7+t,62)-.5,a=4+(J(r*7+t,63)*4|0);e.ciocca(o.slice(0,a).map((e,r)=>[e[0]+n*.0022,e[1],e[2]+i*.005*q(1,.35,r/6)+.0012*Math.sin(r*1.1+t)]),s.slice(0,a),e=>42e-5*(1-.7*e),{seme:t*5,molle:8,tinta:t%3==1?3:0})}}},*sopracciglia(e,t,n,r,i){if(t)return;let a=r%2,o=e=>a?1.6955+.0088*Math.sin(n2((e-.012)/.043,0,1)*2.35)-.0022*K(.04,.06,e):1.6952+.0056*Math.sin(n2((e-.01)/.048,0,1)*2.3)-.004*K(.044,.062,e),s=e=>(a?.0022:.004)*(1-.72*K(.028,.06,e));yield*C2(e,yield*S2(i,a?620:1050,(e,t)=>{let n=Math.abs(e[0]);return+(t[2]>.1&&e[2]>.05&&n>(a?.013:.01)&&n<.058&&Math.abs(e[1]-o(n))<s(n))},r),{lungo:e=>(a?.0058:.0078)*(1-.25*K(.042,.058,Math.abs(e[0]))),largo:a?105e-6:125e-6,passi:3,alza:.00113,base:-23e-5,tinta:4,storta:.52,curva:.32,punta:.85,verso(e,t,n){let r=Math.abs(e[0]),i=K(.01,.026,r),c=(e[1]-o(r))/s(r),l=q(1,a?.2:.26,i)-.55*K(.036,.056,r),u=.23*(J(n,43)-.5)-.36*c;return[Math.sign(e[0])*q(.22,1,i),l+u+.17,0]}}),a&&r4(e,i)},*trecce(e,t,n,r,i){yield*w2(e,t,i,!0,r,[0,1.69,-.08]);for(let i of[1,-1]){let a=[i*.078,1.648,-.03];yield*o4(e,t,n,r,a,e=>(e[0]||.001)*i>0,.5),yield*d4(e,t,[a,[i*.092,1.6,-.012],[i*.1,1.54,.03],[i*.098,1.47,.1],[i*.092,1.4,.148],[i*.088,1.33,.164]],.015,r,t?null:u4(n,a,i))}}};function r4(e,t){let n=x2[t];if(!n)return;let r=[[.0212,1.685,.109],[.0241,1.6872,.1104],[.0281,1.6889,.111],[.0341,1.6901,.1113],[.0384,1.6895,.1109],[.0425,1.6884,.1102],[.0464,1.6858,.1076]];for(let t of[1,-1]){let i=n.V.filter(e=>e.p[0]*t>.018&&e.p[0]*t<.05&&Math.abs(e.p[1]-1.688)<.008&&e.p[2]>.104&&!e.fermo);for(let n=0;n<62;n++){let a=(n+.6*J(n,71))/62,o=s4(r,a),s=[o[0]*t,o[1],o[2]],c=null,l=1;for(let e of i){let t=Math.hypot(e.p[0]-s[0],e.p[1]-s[1],e.p[2]-s[2]);t<l&&(l=t,c=e)}if(!c)return;let u=q(.0045,.0088,K(.05,.8,a))*(.8+.35*J(n,72)),d=q(-.35,.85,a)+.25*(J(n,73)-.5),f=[],p=[];for(let e=0;e<4;e++){let n=e/3;f.push([s[0]+t*d*u*.55*n,s[1]+u*(-.1*n+.62*n*n),s[2]+u*(.86*n-.22*n*n)]),p.push([0,.8,-.6])}e.ciocca(f,p,e=>17e-5*(1-.8*e),{tinta:4,seme:n%32,ossa:()=>[c.o,c.w]})}}}function*i4(e,t,n,r,i,a){let o=[],s=e.fine,c=0;for(let[s,l]of v2(a.guide,t,r)){++c%40==0&&(yield);let r=i(s,l,J(l+n*31,1),J(l,2));if(!r)continue;let[u,d]=_2(s,r.lungo,a.lunghi?19:a.passi+2,r.corrente,r.alza,t,r.libera??0,r.viso);if(a.lunghi&&r.viso&&g_(u,l,n),e.fine?.lunghi&&xv(u,d,t===s2.maestro,l,n),a.lunghi)for(let e=0;e<9;e++){let e=u.map(e=>e.slice());for(let t=1;t<u.length-1;t++)for(let n=0;n<3;n++)u[t][n]+=.34*(e[t-1][n]+e[t+1][n]-2*e[t][n])}[u,d]=cy(u,d,a.lunghi?22:a.passi+2);let f=sy(u,d);f.sp=a.separa?.(s),o.push(f)}e.fine=null;let l=v2(a.quante|0,t,r);a.altre&&l.push(...a.altre),yield*fy(e,t,o,l,a),e.fine=s}function*a4(e,t,n,r,{fine:i,riga:a,mossi:o,frangia:s=!1}){let c=(e,n,c,l)=>{if(t&&e[1]<1.735&&J(n,41)<.62)return null;let u=Math.sign(e[0]-a*K(-.06,.02,e[2]))||(c<.5?1:-1),d=h2(e),f=K(.02,.08,e[2]),p=r2(e[0],e[1],e[2]+r*1.3),m=s&&e[2]>.055&&d<46&&e[1]>1.745,h=m?Math.max(.03,e[1]-1.722+.034):(e[1]-i)*(.74+.34*c*(2-c))+.045+.06*K(.09,0,Math.abs(e[0]-a))*K(1.74,1.8,e[1]),g=.003+.006*l;return{lungo:h,passi:t?void 0:m?9:19,largo:q(.0037,.009,K(0,.022,e[1]-m2(d,.08))),punta:.89,radice:.35,libera:0,viso:!m,alza:e=>g*K(0,.16,e)*(1+.25*Math.sin(e*9*o+p*3)),molle:m?3:i>1.5?7:11,storta:.8,corrente:(n,r)=>{if(m)return[n[0]*3+.1*p,-1,.75];let i=K(1.735,1.785,n[1]),a=+(n[2]>.035&&n[1]<1.745),s=o*Math.sin(r*11+p*4+c*1.5);return[u*(1.25*i+.1+.2*a)*(t?1:K(-.105,-.03,n[2]))+.16*s+.1*p,-.35-1.15*(1-i)+(r<.22?.9*K(.055,.085,n[2])*(1-a):0),-.42*f*i-1.05*a-(e[2]<-.02?.06:.1)*(1-i)+.12*s*o]}}};if(t)Ey(e,t,n,r,{riga:a,fine:i,mossi:o,frangia:s},{raggio:d2,attaccatura:m2,attorno:g2},b2),yield*e4(e,t,n,.08,e=>s&&e[2]>.05&&Math.abs(e[0])<.07?[e[0]*3,-1,.7]:[Math.sign(e[0]-a)*.9,.15,-.8],.026,r);else{let o=y2(.08,.001),l=[];for(let e=0;e<260;e++){let t=e&1?1:-1,r=q(1.12,-.8,(e+J(e,60))/260),i=l2+Math.sin(r)*.1,s=f2([a*K(-.06,.02,i)+t*(.001+.002*J(e,59)),c2+Math.cos(r)*.1,i],n);o(s)&&l.push([s,9e3+e])}yield*i4(e,n,r,o,c,{guide:230,quante:2300,altre:l,passi:i>1.5?12:17,largo:.0019,stretta:.42,alto:.0065,mosso:.0022,volano:.07,molle:i>1.5?7:11,ossa:b2,lunghi:!0,separa:e=>e[2]<-.045?void 0:Math.sign(e[0]-a*K(-.06,.02,e[2]))||1}),yield*e4(e,t,n,.08,e=>s&&e[2]>.05&&Math.abs(e[0])<.07?[e[0]*3,-1,.7]:[Math.sign(e[0]-a)*.9,.15,-.8],.026,r)}}function*o4(e,t,n,r,i,a=()=>!0,o=1){if(t){e2(e,t,n,r,i,a([1,0,0])&&a([-1,0,0])?0:a([1,0,0])?1:-1,{raggio:d2,attaccatura:m2},b2),yield*e4(e,t,n,.08,e=>[i[0]-e[0],i[1]-e[1]+.06,i[2]-e[2]],.024,r,e=>a(e));return}let s=y2(.08,.002),[,,c,l]=T2[t],u=r%3==0?.0045:.002;for(let[r,o]of v2(t?Math.round(T2[t][0]*.85):3400,n,e=>s(e)&&a(e))){if(!t&&o%150==0&&(yield),!t&&Math.abs(r[0])>.055&&r[1]<1.704&&r[2]>-.026)continue;let a=Math.max(2,Math.min(c,6)),s=i2([+r[0],r[1]-c2,r[2]-l2]),d=i2([+i[0],i[1]-c2,i[2]-l2]),f=Math.acos(n2(o2(s,d),-1,1)),p=[],m=[],h=1-.1*J(o,1),g=J(o,2);for(let e=0;e<a;e++){let r=e/(a-1)*h,i=Math.sin(f)||.001,c=i2([0,1,2].map(e=>s[e]*Math.sin((1-r)*f)/i+d[e]*Math.sin(r*f)/i)),l=.012*Math.sin(r*t2)*Math.sin(o*1.7)*.4;c[0]+=l;let _=i2(c),v=d2(_,n)+.0012+(t?0:.003*K(1.735,1.775,c2+_[1]*.1)*K(0,.2,r))+(u+.0035*g)*Math.sin(Math.min(1,r*1.6)*t2/2)+.004*K(.75,1,r);p.push([0+_[0]*v,c2+_[1]*v,l2+_[2]*v]),t===0&&e>0&&yv(p[e],n===s2.maestro),m.push(p2(p[e],n))}let _=(t?.0066:.00155)*l*(.7+.5*J(o,3));e.ciocca(p,m,e=>_*(t?1:q(.4,1,K(0,.05,e)))*(1-.5*e),{tinta:J(o,4)<.2?3:J(o,5)<.28?2:0,seme:Math.floor(J(o,6)*31.9),molle:0,storta:t<2?(J(o,7)-.5)*.5:0,da:t?0:.17})}yield*e4(e,t,n,.08,e=>[i[0]-e[0],i[1]-e[1]+.06,i[2]-e[2]],.024,r,e=>a(e))}const s4=(e,t)=>{let n=e.length-1,r=n2(t,0,.9999)*n,i=Math.floor(r),a=r-i,o=t=>e[n2(t,0,n)];return[0,1,2].map(e=>{let t=o(i-1)[e],n=o(i)[e],r=o(i+1)[e],s=o(i+2)[e];return .5*(2*n+(r-t)*a+(2*t-5*n+4*r-s)*a*a+(3*n-t-3*r+s)*a*a*a)})};function*c4(e,t,n,r,i,a){let o=[520,26,7,3][t],s=[12,6,4,3][t],c=T2[t][3];for(let n=0;n<o;n++){n%60==59&&(yield);let a=n*2.4,l=Math.sqrt((n+.5)/o),u=.82+.2*J(n,1),d=[],f=[];for(let e=0;e<s;e++){let o=e/(s-1),c=s4(r,o*u),p=i*l*q(t?.42:.55,1,K(0,.22,o))*q(1,.42,K(.55,1,o)),m=.25*Math.sin(o*7+n);d.push([c[0]+Math.cos(a+m)*p,c[1]+.3*Math.sin(a)*p*(1-o),c[2]+Math.sin(a+m)*p]),f.push(i2([Math.cos(a+m),.1,Math.sin(a+m)]))}e.ciocca(d,f,e=>(t?.0052:.0017)*c*(1-(t?.5:.75)*e*e),{tinta:J(n,4)<.25?3:l<.6?2:0,seme:n%32,molle:13,ossa:b2})}l4(e,t,n,i2([r[1][0]-n[0],r[0][1]-n[1]+.002,r[0][2]-n[2]]),t?.0115:.0098)}function l4(e,t,n,r,i){if(t>1)return;let a=i2(a2(r,[.2,1,.1])),o=a2(r,a),s=t?7:13,c=[],l=[];for(let e=0;e<=s;e++){let t=e/s*2*t2,u=[0,1,2].map(e=>a[e]*Math.cos(t)+o[e]*Math.sin(t));c.push([0,1,2].map(e=>n[e]+r[e]*.004+u[e]*i)),l.push(u)}e.ciocca(c,l,()=>.0048,{tinta:1,seme:3,tonda:.9,ossa:b2})}const u4=(e,t,n)=>(r,i,a,o)=>{let[s,c,l,u]=[[.05,-.014,.016,.016],[.022,-.052,.03,.014],[-.02,-.04,.014,.022]][r],d=J(i*3+r,71)*2-1,f=J(i*3+r,72)*2-1,p=[],m=[],h=f2([n*.085,t[1]+s+l*d,t[2]+c+u*f],e);for(let t=0;t<9;t++){let n=t/9,s=K(0,1,n)*.55+n*.45,c=[0,1,2].map(e=>q(h[e],a[e],s)),l=f2(c,e),u=p2(l,e),d=8e-4+.004*K(0,.4,n)*(.4+.6*J(i,73+r))+.01*Math.sin(n*t2*.85)*n,f=K(.72,1,n),g=[0,1,2].map(e=>q(l[e]+u[e]*d,c[e],f));t>0&&r===0&&yv(g,e===s2.maestro),p.push(g),m.push(i2([0,1,2].map(e=>q(u[e],o[e],f))))}return[p,m]};function*d4(e,t,n,r,i,a=null){e.rado=1;let o=[84,16,5,3][t],s=[ly.k<1?9:15,2,1,1][t],c=[ly.k<1?.56:.4,2.1,3,3.6][t];for(let i=0;i<3;i++)for(let l=0;l<s;l++){l%4==3&&(yield);let u=[],d=[],f=l/s*2*t2+i;for(let e=0;e<o;e++){let a=e/(o-1),s=s4(n,a),c=s4(n,Math.min(1,a+.02)),p=i2([c[0]-s[0],c[1]-s[1]-1e-5,c[2]-s[2]]),m=i2([s[0]*.4,0,s[2]+.12]),h=i2(a2(p,m)),g=a2(h,p),_=a*4.5*2*t2+i*2*t2/3,v=r*q(1,.55,a),y=Math.sin(_)*v*.82,b=Math.sin(_*2)*v*.42,x=v*(t?.46:.3+.17*J(l,81+i)),S=[0,1,2].map(e=>h[e]*Math.cos(f+_*.5)+g[e]*Math.sin(f+_*.5));u.push([0,1,2].map(e=>s[e]+h[e]*y+g[e]*(b+v*.5)+S[e]*x)),d.push(i2(S))}let p=0,m=0;if(a){let[e,t]=a(i,l,u[0],d[0]);m=e.length,u.unshift(...e),d.unshift(...t),p=.4}e.ciocca(u,d,e=>(t?.005:q(.0016,.0039,K(0,m/o,e)))*c,{fino:.66,da:t?0:p||.17,tinta:l%3==1?3:l%3==2?2:0,seme:(i*9+l*3)%32,molle:5,ossa:b2,tonda:.7})}let l=s4(n,.995),u=s4(n,.93);l4(e,t,l,i2([l[0]-u[0],l[1]-u[1],l[2]-u[2]]),r*.55);let d=[22,10,3,1][t];for(let t=0;t<d;t++){let n=t*2.4,r=.006*Math.sqrt((t+.5)/d);e.ciocca([0,.5,1].map(e=>[l[0]+Math.cos(n)*r*(1+1.2*Math.sin(e*t2)),l[1]-.045*e,l[2]+Math.sin(n)*r*(1+1.2*Math.sin(e*t2))-.004*e]),[0,1,2].map(()=>i2([Math.cos(n),.1,Math.sin(n)])),e=>.0032*c*(1-.6*e),{seme:t%32,molle:5,ossa:b2})}}const f4={tu:1.553,maestro:1.562};function p4(e,t=0,n=!0){let r=f4[e];return(e,i)=>{let a=Math.abs(e[0]),o=e[1],s=e[2];if(s<(o>1.63?.012:0)||o<r-.006||a>.086||o>1.619&&s<.031&&a>.064)return 0;let c=a<.027?1.5985:a<.046?q(1.5985,1.622+t,K(.027,.046,a)):q(1.622+t,n?1.672:1.64,K(.046,.072,a)),l=a>.008&&a<.024&&o>1.591?.55:1;return K(c+.002,c-.006,o)*l*K(.002,.036,s+.5*Math.max(0,o-1.6))*K(r-.006,r+.003,o)}}const m4=(e=0,t=!1)=>Object.assign((n,r)=>{let i=Math.abs(n[0]),a=n[1];if(n[2]<.09||i>.038)return 0;let o=1.6345-.01*K(.012,.036,i),s=1.62-.004*K(.018,.036,i)-e*K(.026,.034,i);return t?K(o+.0012,o-.0032,a)*K(s-8e-4,s+.0016,a)*K(.0385,.031,i)*q(.3,1,K(4e-4,.004,i)):a<o&&a>s?i<.0014?.5:1:0},{baffi:!0}),h4=(e,t,n)=>{let r=e[0],i=K(.02,.06,Math.abs(r));return[r*-1.2*(1-i)+.3*(J(n,3)-.5)+.28*r2(e[0]*3,e[1]*2,n%7),-1,q(.35,-.35+.5*K(1.6,1.66,e[1]),i)]},g4=[1,.08,.018],_4=[1,3.8,9];function*v4(e,t,n,r,i,{quanti:a,lungo:o,largo:s=.0017,alza:c,molle:l=0,curva:u=0,passi:d=5,storta:f=.7,verso:p=h4,punta:m=.72}){t>2||t===2&&typeof o!=`function`||t===2&&i.baffi||(!t&&a>1e3&&(a*=ly.k,s*=dy()),yield*C2(e,yield*S2(n,Math.max(6,Math.round(a*g4[t])),i,r),{lungo:t>1&&typeof o==`number`?o*1.2:o,largo:s*_4[t],passi:Math.max(2,Math.min(d,[9,4,2,2][t])),alza:c,base:d>2?e.fine?.folta?-32e-5:-75e-5:t?3e-4:-24e-5,barba:!0,baffi:!!i.baffi,molle:l,curva:u,storta:t<2?f:0,verso:p,punta:m}))}function*y4(e,t,n,r,i,{guide:a,fili:o,stretta:s=.45,mosso:c=.0011,largo:l=26e-5,passi:u=5,corto:d,raccogli:f}){let p=[];yield*C2({fine:e.fine,ciocca:(e,t,n,r)=>{if(f)for(let t=1;t<e.length;t++)f(e[t],t/(e.length-1));p.push({pt:e,molle:r.molle})}},yield*S2(t,a,r,n),{base:0,barba:!0,baffi:!!r.baffi,storta:0,punta:.7,verso:h4,...i});let m=e.fine;e.fine=null,yield*py(e,p,yield*S2(t,o,r,n+13),{stretta:s,mosso:c,largo:l,passi:u,corto:d}),e.fine=m}const b4=e=>(t,n,r)=>{let i=Math.sign(t[0])||1,a=Math.abs(t[0]);return[i*q(.16,1,K(0,.017,a))+.16*(J(r,3)-.5),-q(1,.42,K(.003,.026,a))+e*.25,-.1]},x4=(e,t)=>(n,r)=>{let i=Math.abs(n[0]),a=e?1.6225-.0085*K(.008,.034,i)+9*Math.max(0,i-.034)**2*e*1.5:1.624-.0105*K(.008,.034,i)-.32*Math.max(0,i-.03);n[1]+=(a-n[1])*t*K(.15,1,r)*K(.006,.022,i)},S4=(e,t,n,r,i={})=>t?C4(e,t,n,r,i):y4(e,n,r+3,m4(i.giu,!0),{lungo:e=>(i.lungo??.013)*q(.72,1.25,K(.004,.026,Math.abs(e[0]))),alza:i.folti??.0035,molle:(i.lungo??.013)>.012?3:0,passi:7,curva:-(i.su??0),verso:b4(i.su??0)},{guide:i.su?130:170,fili:i.su?2300:2100,stretta:i.su?.28:.42,mosso:6e-4,largo:17e-5,passi:5,corto:.6,raccogli:x4(i.su??0,i.su?.8:.55)}),C4=(e,t,n,r,{lungo:i=.013,quanti:a=420,giu:o=0,su:s=0,folti:c=.0035,largo:l=.0013}={})=>v4(e,t,n,r+3,m4(o),{quanti:a,largo:l,molle:i>.012?3:0,lungo:e=>i*q(.72,1.15,K(.004,.026,Math.abs(e[0]))),alza:c,passi:s?7:5,storta:.35,curva:-s,punta:.8,verso:(e,n,r)=>{let i=Math.sign(e[0])||1,a=Math.abs(e[0]);return[i*q(t?.55:.1,1,K(0,.021,a))+.2*(J(r,3)-.5),-q(1,.55,K(.004,.03,a))+s*.25,-.1]}});Object.assign(n4,{*ricrescita(e,t,n,r,i){t>1||(yield*v4(e,t,i,r,p4(i),{quanti:t?1500:5600,lungo:.003,largo:t?34e-5:85e-6,alza:.0011,passi:2}),yield*v4(e,t,i,r,m4(),{quanti:t?260:1100,lungo:.0032,largo:t?34e-5:85e-6,alza:.0011,passi:2}))},*barbacorta(e,t,n,r,i){yield*v4(e,t,i,r,p4(i),{quanti:t?4200:15e3,lungo:.0084,largo:t?62e-5:13e-5,alza:.0036,passi:t?3:2,punta:.6}),yield*S4(e,t,i,r,{lungo:.01,folti:.0026,largo:t?9e-4:15e-5,quanti:t?420:2600})},*barbapiena(e,t,n,r,i){let a=e=>q(.026,.012,K(1.575,1.65,e[1])),o=e=>q(.011,.0036,K(1.575,1.65,e[1]));t?yield*v4(e,t,i,r,p4(i,.004),{quanti:3200,lungo:a,largo:.0011,alza:o,molle:2,passi:4}):yield*y4(e,i,r,p4(i,.005),{lungo:a,alza:o,molle:2,passi:4},{guide:620,fili:6200,stretta:.55,mosso:.001,largo:26e-5,passi:4}),yield*S4(e,t,i,r,{lungo:.014,folti:.0042,giu:.006})},*barbalunga(e,t,n,r,i){let a=f4[i],o=([e,n,r])=>{let i=q(.082,.026,K(a+.006,1.63,n));return t?n>a-.012&&r<.05||n>1.625?.017:i*q(.62,1,K(.05,.012,Math.abs(e))):q(.017,i*q(.62,1,K(.061,.012,Math.abs(e))),K(.018,.069,r)*K(1.635,1.614,n))},s=e=>q(.02,.005,K(a,1.64,e[1]));t?yield*v4(e,t,i,r,p4(i,.006),{quanti:2e3,lungo:o,largo:.0024,alza:s,molle:6,curva:.8,passi:7,storta:1.1}):(yield*y4(e,i,r+29,p4(i,.008),{lungo:e=>q(.024,.01,K(a,1.63,e[1])),alza:e=>q(.01,.0034,K(a,1.63,e[1])),molle:3,passi:4},{guide:420,fili:5200,stretta:.75,largo:36e-5,passi:3}),yield*y4(e,i,r,p4(i,.006),{lungo:o,alza:s,molle:6,curva:.8,passi:7},{guide:360,fili:4200,stretta:.34,mosso:.0024,largo:34e-5,passi:6,corto:.5})),yield*S4(e,t,i,r,{lungo:.021,folti:.006,giu:.008,largo:.0016})},*pizzetto(e,t,n,r,i){let a=p4(i),o=(e,t)=>Math.abs(e[0])<.031&&e[2]>.096?a(e,t)*K(.031,.025,Math.abs(e[0])):0,s=e=>q(.026,.01,K(1.565,1.6,e[1]));t?yield*v4(e,t,i,r,o,{quanti:900,lungo:s,largo:.0013,alza:.005,molle:2,passi:5}):yield*y4(e,i,r,o,{lungo:s,alza:.005,molle:2,passi:5},{guide:170,fili:2600,stretta:.42,mosso:9e-4,largo:21e-5,passi:5}),yield*S4(e,t,i,r,{lungo:.012,folti:.003,giu:.012})},*baffoni(e,t,n,r,i){yield*S4(e,t,i,r,{lungo:.03,quanti:t?620:2600,folti:.0062,largo:t?.0016:22e-5,su:.9})},*soli_baffi(e,t,n,r,i){yield*S4(e,t,i,r,{lungo:.015,quanti:t?560:3e3,folti:.004,largo:t?.0013:17e-5})}}),new F,new F,new F,new F;const w4=[[-36,26,34],[-29,30,40],[-17,29,39],[-11,28,38],[-9,28.8,38.8],[-6.5,28.7,38.7],[-5,27,37],[-5.5,23,32],[-10,18,24]];w4[0],w4[2],w4[5],w4[8],w4[2],w4[5],w4[8];const T4=[[180,0,0,0],[244,-.03,-.01,-1],[282,-.07,-.045,-1],[325,-.045,-.01,-4],[369,-.05,-.04,-2],[423,-.072,-.1,2],[461,-.086,-.09,6],[500,-.042,-.05,10],[542,-.035,-.06,5],[590,-.027,-.043,1],[658,.044,.014,-1],[705,.055,.019,-2],[775,.019,.008,-1],[824,0,0,0]],E4=/* @__PURE__ */ new Float32Array(2475);for(let e=1;e<T4.length;++e){let t=T4[e-1],n=T4[e],r=T4[e-2],i=T4[e+1],a=n[0]-t[0];for(let e=1;e<=3;e++){let o=r?a*(n[e]-r[e])/(n[0]-r[0]):0,s=i?a*(i[e]-t[e])/(i[0]-t[0]):0;for(let r=t[0];r<n[0];r++){let i=(r-t[0])/a,c=1-i;E4[3*r+e-1]=(c*c*((1+2*i)*t[e]+i*o)+i*i*((1+2*c)*n[e]-c*s))/(e===3?1e3:1)}}}const e3=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},t3=(e,t,n)=>{let r=(e-t)/n;return Math.exp(-r*r)},n3=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],r3=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],i3=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],a3=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]},o3=[.378,-.382,.081];Math.hypot(...o3),a3(i3([0,0,1],a3(o3)));const s3=[.2104,1.4281,-.0254],c3=[.4162,1.2299,-.0192],l3=[.5877,1.0456,.0809],u3=r3(c3,s3),d3=r3(l3,c3);n3(u3,u3),n3(d3,d3);const f3=[[.74,.152,.07,.085],[.8,.166,.082,.104],[.86,.169,.09,.12],[.9,.165,.094,.121],[.95,.156,.099,.108],[1,.147,.101,.09],[1.06,.138,.099,.08],[1.12,.138,.099,.08],[1.18,.148,.104,.09],[1.24,.161,.113,.102],[1.3,.172,.121,.112],[1.35,.175,.119,.117],[1.4,.164,.106,.117],[1.44,.14,.082,.108],[1.48,.103,.064,.094],[1.52,.078,.057,.077],[1.58,.062,.055,.068]],p3=(e,t,n)=>{let r=0;for(;r<e.length-2&&t>e[r+1][0];)r++;let i=e[Math.max(0,r-1)],a=e[r],o=e[r+1],s=e[Math.min(e.length-1,r+2)],c=o[0]-a[0],l=Math.min(1,Math.max(0,(t-a[0])/c)),u=(o[n]-i[n])/(o[0]-i[0]||1)*c,d=(s[n]-a[n])/(s[0]-a[0]||1)*c,f=l*l,p=f*l;return(2*p-3*f+1)*a[n]+(p-2*f+l)*u+(3*f-2*p)*o[n]+(p-f)*d},m3=[[.74,.168,.076,.084],[.8,.18,.083,.096],[.86,.179,.087,.104],[.9,.172,.09,.106],[.95,.16,.091,.1],[1,.146,.089,.088],[1.06,.131,.085,.076],[1.12,.122,.082,.07],[1.18,.128,.087,.077],[1.24,.138,.094,.088],[1.3,.147,.099,.098],[1.35,.154,.099,.104],[1.4,.15,.09,.106],[1.44,.131,.074,.1],[1.48,.101,.062,.091],[1.52,.078,.057,.077],[1.58,.062,.055,.068]],h3=(e,t)=>{let n=e3(.8,.9,e)*(1-e3(1.5,1.56,e)),r=t3(e,1.12,.1),i=t3(e,.92,.1),a=t3(e,1.33,.12);return 1+n*(t===1?-.15*r+.075*i-.06*a:-.1*r+.06*i-.07*a)},g3=(e,t)=>[1,2,3].map(n=>Float32Array.from({length:171},(r,i)=>p3(e,.74+i*.005,n)/(t?h3(.74+i*.005,n):1)));g3(f3,!1),g3(m3,!0);const _3=`
float dirndl(inout vec3 col, vec3 t1, vec3 t3, float vic){
  vec3 p = vRest; float x = abs(p.x), a = abs(atan(p.x, p.z + .005)) / 1.5708, dav = step(0., p.z), y = p.y, h = 0.; if (p.z < 0.) a = 2. - a; // 0 al centro, davanti o dietro; 1 sul fianco
  float px = max(fwidth(y), max(fwidth(x), .0002)), fi = 1. - smoothstep(.0004, .0016, px);
  float scollo = 1.291 + .044 * (1. - exp(-pow(a / .34, 2.))), giro = mix(.182, .167, smoothstep(1.235, 1.300, y)) + .2 * smoothstep(1.15, 1.10, y) /* alla vita non c'è manica: su chi è largo di fianchi lì usciva una macchia di camicetta */, d = y > 1.02 ? max(y - scollo, x - giro) : -1.;  // sopra zero è camicetta
  float ca = smoothstep(-px, px, d); col = mix(col, t3, ca);
  float o = smoothstep(.0034 + px, .0034 - px, abs(d + .0034)); col = mix(col, t1 * .92, o); h += .0011 * smoothstep(.0044, .0010, abs(d + .0034)) - .0006 * smoothstep(.004, .0, d) * ca; col *= 1. - .30 * smoothstep(.0050, .0, d) * ca * (1. - o);
  float gi = smoothstep(.0045, .0, abs(d - .012)) * ca; h += gi * .0008 * (.5 + .5 * sin(p.x * 900.)) * fi * step(x, giro - .012);  // il volantino della camicetta, arricciato
  float corp = (1. - ca) * (1. - o) * step(1.036, y);
  if (corp > .0) { float st = x - (.066 + .035 * smoothstep(1.06, 1.27, y)); h -= .0007 * smoothstep(.0016, .0, abs(st)) * corp; col *= 1. - .22 * smoothstep(.0014, .0, abs(st)) * corp * (.4 + .6 * fi); // le pince
    if (dav > .5 && x < .05) { float pan = smoothstep(.0205 + px, .0205 - px, x); col = mix(col, col * .62, pan * corp); float b = smoothstep(.0024 + px, .0024 - px, abs(x - .0225)); col = mix(col, t1 * .92, b * corp); h += .0009 * smoothstep(.0032, .0008, abs(x - .0225)) * corp;
      float k = (y - 1.052) / .0345, i = floor(k), f = fract(k), su = step(0., k) * step(k, 6.); if (su > .5) { float v = abs(p.x - mix(-.027, .027, f)), w = abs(p.x - mix(.027, -.027, f)), r = min(v, w) * .82, c = smoothstep(.0017 + px, .0017 - px, r) * step(x, .027); float trec = .80 + .28 * sin((p.y + (v < w ? p.x : -p.x)) * 3400.) * fi; col *= 1. - .40 * smoothstep(.0042, .0015, r) * (1. - c) * step(x, .028); col = mix(col, t1 * 1.25 * trec + .02, c); h += .0014 * sqrt(max(0., 1. - r * r / 2.9e-6)) * c; }
      float e = length(vec2(x - .0275, (f - step(.5, f)) * .0345)), oc = step(-.3, k) * step(k, 6.3), an = smoothstep(.0036 + px, .0036 - px, e) * oc; col = mix(col, vec3(.62, .58, .50), an); col = mix(col, vec3(.03), smoothstep(.0015 + px, .0015 - px, e) * oc); h += .0010 * smoothstep(.0012, .0, abs(e - .0026)) * oc; gRuvido = mix(gRuvido, .35, an); } }
  float gr = a - mix(.235, .515, clamp((1.035 - y) / .505, 0., 1.)), rg = .150 + .215 * pow(clamp((1.03 - y) / .53, 0., 1.), .72), dg = max(gr * 1.5708 * rg, .528 - y); // il grembiule, in metri dal suo bordo
  float pg = max(fwidth(dg), .0003);
  if (dav > .5 && y < 1.010) {
    vec3 gonna = col;
    float g = 1. - smoothstep(-pg, pg, dg); col = mix(col * (1. - .30 * (1. - smoothstep(.0, .010, dg))), t1, g); h += .0012 * (1. - smoothstep(-.0015, .0015, dg)); float vg = 1. - smoothstep(.0005, .0018, pg); col *= 1. - .22 * (1. - smoothstep(.0, .0012, abs(dg + .011))) * vg; col = mix(col, min(vec3(1.), col * 1.5 + .04), (1. - smoothstep(.0004, .0009, abs(dg + .0092))) * step(.4, fract((p.x + y) * 210.)) * vg * .7);
    // Risvolto sul lato interno del grembiule. L'ombra esterna è già sulla gonna.
    float risvolto = g * (1. - smoothstep(.001, .005 + pg, abs(dg + .005)))
                   * (1. - smoothstep(.005, .012, pg));
    col *= 1. + .14 * risvolto;
    h += .00055 * risvolto;
    // Passamaneria del grembiule. Losanghe a passo 28 mm dentro due
    // cimose. Le coordinate a riposo restano solidali con la gonna.
    if (y > .54 && y < .62) {
      float distanza = abs(y - .578);
      float scalaFilo = 1. - smoothstep(.0012, .0045, px);
      float scalaNastro = 1. - smoothstep(.0045, .011, px);
      float orlato = g * smoothstep(.013, .024, -dg) * scalaNastro;
      float nastro = orlato * (1. - smoothstep(.013 - px, .013 + px, distanza));
      float cimosa = 1. - smoothstep(.00045, .00115 + px, abs(distanza - .011));
      float passo = abs(fract(p.x / .028 + .5) - .5) * .028;
      float rombo = passo * .64 + distanza;
      float ricamo = 1. - smoothstep(.00048, .00135 + px, abs(rombo - .0076));
      float nodo = 1. - smoothstep(.001, .002 + px, rombo);
      float filo = nastro * scalaFilo * max(cimosa, max(ricamo, nodo));
      col *= 1. - .18 * nastro;
      col = mix(col, t3, .64 * filo);
      // Quando il filo diventa subpixel, integra il ricamo in un centro
      // chiaro sul fondo del corpetto. Stessa passamaneria, stessi margini.
      float fondo = nastro * (1. - scalaFilo);
      float centro = fondo * (1. - smoothstep(.005 - px, .005 + px, distanza));
      col = mix(col, gonna, .34 * fondo);
      col = mix(col, t3, .40 * centro);
      h += .00032 * nastro + .00048 * filo;
    }
    float arr = smoothstep(.945, 1.0, y) * g; h += arr * .0016 * sin(p.x * 420. + 2. * sin(p.x * 90.)); col *= 1. - .12 * arr * (.5 + .5 * sin(p.x * 420. + 2. * sin(p.x * 90.))) * fi; } // arricciato sotto la cintura
  float ci = abs(y - 1.018) - .0185, cc = x < .20 ? smoothstep(px, -px, ci) : 0.; col *= 1. - .30 * smoothstep(.007, .0, ci) * step(0., ci) * step(x, .2); col = mix(col, t1 * .90, cc); h += .0018 * smoothstep(.0012, -.0016, ci) * step(x, .2); col = mix(col, min(vec3(1.), t1 * 1.35 + .03), cc * smoothstep(.0009, .0004, abs(ci + .0035)) * step(.4, fract(atan(p.x, p.z) * 32.)) * fi * .7);
  return h * vic; }
`,v3=(e,t)=>{let n=e.indexOf(t),r=e.indexOf(`
`,n);if(n<0)throw Error(`zone svelte: non trovo `+t);return e.slice(n,r)},y3=e=>e.replace(/\/\*.*?\*\//g,``).replace(/\/\/.*$/,``),b3=e=>y3(v3(_3,e)),x3=v3(_3,`  float o = smoothstep(`).split(` h +=`)[0],S3=`
#ifdef RIPIEGO
void dirndlSvelto(inout vec3 col, vec3 t1, vec3 t3) {
${[`  vec3 p = vRest;`,`  float px = max(`,`  float scollo =`,`  float ca = smoothstep(`].map(b3).join(`
`)}
${x3}
${[`  float gr = a - mix(`,`  float pg = max(`].map(b3).join(`
`)}
  if (dav > .5 && y < 1.010) col = mix(col, t1, 1. - smoothstep(-pg, pg, dg));
}
#endif
`,C3=e=>`
    if (strato == 5) { col = t0.rgb; dirndlSvelto(col, tinta(1.).rgb, tinta(3.).rgb); }
    if (tipo == 2) { col = t0.rgb; vec3 t1 = tinta(1.).rgb, t2 = tinta(2.).rgb;
${y3(v3(e,`    if (tipo == 2) { bool vela`))}
      vec4 cuoio = tinta(3.); float ax = abs(vRest.x), asse = vRest.z > .0 ? .088 : mix(.0, .088, clamp((vRest.y - 1.20) / .28, 0., 1.)) + step(vRest.y, 1.20) * (1.20 - vRest.y) * .34, w = max(fwidth(ax), .0004);
      if (strato == 2 && cuoio.a > .02 && vRest.y < 1.54 && ax < .17 && vUvp.y < .645) { col = mix(col, cuoio.rgb, smoothstep(.0175 + w, .0175 - w, abs(ax - asse))); if (vRest.z > .0) col = mix(col, cuoio.rgb, step(abs(vRest.y - 1.285), .019) * step(ax, .088)); } }
`,w3=.2,T3=.036,E3=.52,e6=.21,t6=`
// ritorna il rilievo in metri; dentro > .5 = fodera
float cappuccio(inout vec3 col, float dentro, bool piuma, float vic) {
  float s = (vUvp.x - ${w3}) / ${E3}, t = (vUvp.y - ${T3}) / ${e6}, mmx = s * 660., mmy = t * 275., h = 0.;
  float telo = abs(abs(s - .5) - mix(.155, .10, t)) * 660., punto = step(.42, fract(mmy * .30)), puntoO = step(.42, fract(mmx * .30));
  float seta = piuma ? .25 : 1.; // sul raso del piumino i punti in rilievo brillavano come lustrini
  float fw = max(fwidth(mmx), fwidth(mmy)), fine = vic * (1. - smoothstep(.5, 1.6, fw));
  // fra i teli: un solco, la stoffa che si arriccia di qua e di là, due filari
  float solco = exp(-telo * telo / 1.6), spalla = exp(-pow((telo - 3.2) / 2.4, 2.));
  float filo = smoothstep(.75, .30, abs(telo - 4.2)) * punto;
  h += (-.0011 * solco + .0005 * spalla) + .00035 * filo * fine * seta; col *= 1. - .38 * solco * vic; col = mix(col, col * 1.5 + .02, filo * fine * .75);
  // l'orlo: il cordino corre dentro, a venti millimetri la sua cucitura
  float o = mmy - 21., ro = exp(-o * o / 1.5), fo = smoothstep(.75, .30, abs(o - 3.)) * puntoO, cord = exp(-pow((mmy - 9.) / 5., 2.));
  h += -.0009 * ro + .0009 * cord * (.85 + .15 * sin(mmx * .55 + 3. * onde(vec2(mmx * .04, 3.)))) + .00035 * fo * fine * seta; col *= 1. - .34 * ro * vic; col = mix(col, col * 1.5 + .02, fo * fine * .75);
  // le grinze corte che nascono dove il filo tira
  float gri = onde(vec2(mmy * .085, telo * .02 + 7.)) - .5, gro = onde(vec2(mmx * .095, mmy * .02)) - .5;
  h += mix(.45, 1., step(.9, seta)) * (.0016 * gri * exp(-telo / 11.) + .0014 * gro * exp(-abs(o) / 9.));
  // vicino alle punte il cordino esce dall'occhiello e pende lungo l'orlo, col suo fermacorda
  float capo = min(mmx, 660. - mmx);
  if (dentro < .5 && capo < 74. && mmy < 30.) {
    float cy = 9. + (62. - capo) * .15 + 1.1 * sin(capo * .19), cor = abs(mmy - cy), su = step(16., capo) * step(capo, 62.), cn = smoothstep(2.1, 1.3, cor) * su; vec2 fq = abs(vec2(capo - 33., mmy - 13.)) - vec2(4.6, 2.2); float fe = length(max(fq, 0.)) - 1.6, fer = smoothstep(.5, -.5, fe), oc = length(vec2(capo - 64., mmy - 9.)), an = smoothstep(.9, .3, abs(oc - 3.1)), nodo = smoothstep(3.2, 2.2, length(vec2(capo - 17., mmy - 16.)));
    float ombra = exp(-max(0., min(cor - 2., fe + .5) + 1.) / 1.8) * su; col *= 1. - .30 * ombra * vic; cn = max(cn, nodo);
    h += .0016 * sqrt(max(0., 1. - cor * cor / 4.4)) * cn + .0030 * fer + .0007 * an; col = mix(col, vec3(.05, .052, .056) * (.8 + .4 * step(.5, fract(capo * .5 + mmy * .35)) * fine), cn); col = mix(col, vec3(.016), fer); col = mix(col, vec3(.30, .31, .32), an); col = mix(col, vec3(.004), smoothstep(2.6, 2.0, oc) * (1. - cn));
  }
  if (dentro > .5) { col = mix(vec3(dot(col, vec3(.3, .5, .2))), col, .62) * .80 + .006; // la fodera: rete sottile e l'etichetta in alto, alla nuca
    vec2 r = vec2(mmx, mmy) * .55; col *= 1. - .10 * fine * sin(r.x * 6.283) * sin(r.y * 6.283); vec2 q = abs(vec2(mmx - 330., mmy - 236.)) - vec2(15., 8.); float e = smoothstep(.6, -.6, max(q.x, q.y)); col = mix(col, vec3(.035), e); col = mix(col, vec3(.55), e * fine * step(.5, onde(vec2(mmx * .9, floor(mmy * .28) * 9.))) * step(abs(mmy - 236.), 4.5) * step(abs(mmx - 330.), 11.));
  }
  return h * vic;
}
`;new L,new it,new P,new F,new F,new F(0,1,0);const n6=[[.78,.99,.86,.93],[.85,.98,.845,.905],[.9,.885,.775,.865],[.95,.835,.8,.885],[1,.82,.83,.858],[1.05,.885,.853,.853],[1.1,.98,.879,.834],[1.15,1,.913,.855],[1.2,1,.95,.897],[1.25,1,.98,.936],[1.31,1,1,1]],r6={giacca:n6,cappuccio:n6,piumino:n6,dotazione:n6,maglione:n6.map(([e,t,n,r])=>[e,t*.97,n*.95,r*.97]),camicia:[[.98,.77,.7,.82],[1.05,.81,.72,.83],[1.085,.85,.735,.82],[1.12,.88,.75,.81],[1.2,.9,.82,.87],[1.25,.935,.88,.92],[1.31,.98,1,1],[1.335,1,1,1]],calzoni:[[.86,1,1,1],[.9,.97,.97,.97],[.925,.93,.8,.92],[.95,.88,.66,.87]],cuoio:[[.74,1,1,1],[.8,.985,.92,.98],[.85,.915,.76,.92],[.9,.885,.71,.89],[.96,.86,.7,.895],[1,.84,.705,.9],[1.02,.86,.715,.905],[1.04,.88,.73,.915],[1.06,.945,.745,.925]]},i6={};for(let[e,t]of Object.entries(r6)){let n=i6[e]=/* @__PURE__ */ new Float32Array(363);for(let e=0;e<121;e++){let r=.74+e*.005,i=0;for(;i<t.length-1&&t[i+1][0]<r;)i++;let a=t[i],o=t[Math.min(t.length-1,i+1)],s=t[Math.max(0,i-1)],c=t[Math.min(t.length-1,i+2)],l=o[0]-a[0],u=l?Math.min(1,Math.max(0,(r-a[0])/l)):0,d=(e,t,n)=>t[0]===e[0]?0:l*(t[n]-e[n])/(t[0]-e[0]);for(let t=1;t<4;t++)n[e*3+t-1]=l?(1+2*u)*(1-u)**2*a[t]+u*(1-u)**2*d(s,o,t)+u*u*(3-2*u)*o[t]-u*u*(1-u)*d(a,c,t):a[t]}}const a6={giacca:[[-.1,.97],[.12,.93],[.35,.84],[.55,.8],[.8,.83],[.93,.9],[1,1]],piumino:[[-.1,.96],[.12,.92],[.35,.85],[.55,.83],[.8,.86],[.93,.93],[1,1]],maglione:[[-.1,.97],[.12,.91],[.35,.8],[.55,.79],[.8,.82],[.93,.92],[1,1]]};a6.dotazione=a6.cappuccio=a6.giacca,a6.camicia=a6.maglione.map(([e,t])=>[e,t*(e>.05&&e<.95?.95:1)]),a6.dirndl=[[-.1,.95],[.15,.84],[.45,.84],[.6,.9],[1,1]];const o6=[.378,-.382,.101];o6[0]**2+o6[1]**2+o6[2]**2;const s6=[`sorriso`,`riso`,`pena`,`ira`],c6=[[25,18,11,10,{sorriso:[5,5.2,-3.2],riso:[2,.4,-1.2],pena:[2.6,-1.8,-1.4],ira:[-.6,-1.4,0]}],[13,17,9,9,{sorriso:[2.2,1,-1],pena:[1,0,-.5]}],[0,17,10,9,{sorriso:[0,-.7,-.8]}],[0,23,14,6,{riso:[0,3.4,-1.4],ira:[0,-1.2,-.7]}],[0,9,14,7,{riso:[0,.9,-1.2],ira:[0,1.4,-.8]}],[42,50,15,14,{sorriso:[1.2,4.2,3.6],riso:[0,1.2,1]}],[31,33,4.5,11,{sorriso:[0,0,-1.3],riso:[0,0,-.4]}],[15,42,6,7,{sorriso:[1.2,.8,0],riso:[.4,.5,0]}],[33,74,13,6,{sorriso:[0,1.9,.7],riso:[0,.8,.3],ira:[0,1.1,.3]}],[7,98,7,9,{ira:[-1.8,-1.6,1],pena:[-.8,1.6,.6]}],[0,-2,14,9,{sorriso:[0,.8,.3],ira:[0,1,.8]}]],l6=e=>{let t=String(+e);return/[.e]/.test(t)?t:t+`.`},u6=`
vec3 spinta(vec3 p, vec4 e, vec3 m){ p *= vec3(m.x, 1., m.y); p.y = 1.619 + (p.y - m.z) * m.y; float k = smoothstep(.045, .085, p.z) * smoothstep(1.572, 1.590, p.y) * (1. - smoothstep(1.735, 1.755, p.y)); if (k <= 0.) return vec3(0.); p = vec3(p.x, p.y - 1.6, p.z) * 1000.; vec3 d = vec3(0.);
  ${c6.map(([e,t,n,r,i])=>`{ vec3 v = ${s6.map((e,t)=>i[e]&&`e.${`xyzw`[t]} * vec3(${i[e].map(l6).join(`, `)})`).filter(Boolean).join(` + `)}; float dy = (p.y - ${l6(t)}) * ${l6((1/r).toFixed(5))}, dx = (p.x - ${l6(e)}) * ${l6((1/n).toFixed(5))}; d += v${e?``:` * vec3(0., 1., 1.)`} * exp(-dx * dx - dy * dy);${e?` dx = (p.x + ${l6(e)}) * ${l6((1/n).toFixed(5))}; d += v * vec3(-1., 1., 1.) * exp(-dx * dx - dy * dy);`:``} }`).join(`
  `)}
  return d * k * .001; }
void mimica(inout vec3 p, inout vec3 n){
  if (chi.w > 63.5 || p.y < 1.5 || p.z < .03) return; float tipo = mod(chi.w + .1, 32.); if (tipo > 8. && tipo < 9. && uvp.x < .36 && uvp.y > .6) { if (p.y < 1.65) p.z -= .0025; return; } /* denti un filo più indietro: quelli di sotto bucavano il labbro */ if (!(tipo > 8. && tipo < 9. || tipo > 20. && tipo < 21.)) return;
  int y = int(chi.y + .5); vec4 e = texelFetch(ossaT, ivec2(222, y), 0); if (dot(e, e) < 1e-4) return; vec3 m = texelFetch(ossaT, ivec2(223, y), 0).xyz, d = spinta(p, e, m); if (dot(d, d) < 1e-11) return;
  if (chi.w < 31.5) { vec3 t = normalize(abs(n.y) < .9 ? vec3(n.z, 0., -n.x) : vec3(1., 0., 0.)), b = cross(n, t); vec3 q = cross(t + (spinta(p + t * .0015, e, m) - d) / .0015, b + (spinta(p + b * .0015, e, m) - d) / .0015); n = normalize(q); }
  p += d; }
`,d6=`
void bottoncino(inout vec3 col, vec2 q, float r, vec3 tinta, float vic){ // q metri dal centro: disco col bordo e quattro fori
  float l = length(q) / r; if (l > 1.6) return; float w = max(fwidth(l), .02), k = smoothstep(1. + w, 1. - w, l); vec2 f = abs(q) / r - .24;
  col = mix(col * (1. - .30 * smoothstep(1.6, 1., l)), tinta * (.80 + .35 * smoothstep(.62, .80, l)) * (1. - .75 * smoothstep(.16 + w, .16 - w, length(f))), k); gRuvido = mix(gRuvido, .34, k); gStoffa *= 1. - k; gAlt += .0011 * smoothstep(1.05, .85, l) * vic;
}
void collettoGente(inout vec3 col, bool fiocco, float pmm, float vic){ // colletto e farfallino veri: solo impuntura e tela
  if (fiocco) { float ax = abs(vRest.x), rigo = sin(vRest.x * 9000. + vRest.y * 5200.); col = vec3(.36, .020, .034) * (.86 + .20 * onde(vRest.xy * 190.)) * (1. - .35 * smoothstep(.016, .008, ax) * step(.0078, ax)); gAlt += .00004 * rigo * vic; gRuvido = .46; return; }
  float d = (vUvp.y - ${.982.toFixed(3)}) * ${(1e3/.3).toFixed(1)}; if (d < 14.) cuciCalzone(col, d, vRest.x + vRest.z, pmm, vic); col *= 1.04; gAlt += .00005 * sin((vRest.x + vRest.y + vRest.z) * 7000.) * vic * (1. - smoothstep(.2, .6, pmm));
}
void camiciaGente(inout vec3 col, vec3 acc, int capo, float pmm, float vic, bool bretelle){
  vec3 p = vRest; float ax = abs(p.x), y = p.y, px = max(.0004, pmm * .0006), lm = (ax - .21) * .695 - (y - 1.428) * .703 + p.z * .149; bool man = vUvp.y > .645, dav = p.z > 0. && !man;
  if (capo == 3) { // felpa: tascone a marsupio, cordini, e sul petto le barre di un equalizzatore
    if (dav) { float d = max(max(ax - .125 + .10 * smoothstep(1.02, 1.135, y) * .55, y - 1.135), .985 - y); if (abs(d) < .014) cuciCalzone(col, -d * 1000., y + p.x, pmm, vic); if (d < 0.) gAlt += .0012 * vic;
      vec2 q = vec2(p.x / .0135, y - 1.245); float i = floor(q.x), h = .012 + .085 * pow(caso(vec2(i, 3.7)), 1.4) * exp(-i * i * .012); float seg = step(.24, fract((y - 1.245) * 110.)), k = step(abs(i + .5), 8.) * step(.18, fract(q.x)) * step(0., q.y) * step(q.y, h) * mix(seg, .76, smoothstep(2., 5., pmm)); col = mix(col, mix(acc, vec3(.85), .55 * smoothstep(.0, .09, q.y)), k * .92); gRuvido = mix(gRuvido, .48, k);
      float c = abs(ax - .028 - .010 * sin(y * 60. + p.x * 40.) * .4), kc = smoothstep(.0028 + px, .0028 - px, c) * step(1.335 + .02 * step(0., p.x), y) * step(y, 1.47); col = mix(col, vec3(.62) * (.6 + .4 * step(.5, fract(y * 260.))), kc); gAlt += .0014 * kc * vic; }
    return; }
  vec3 tela = col; bool g = capo == 2;
  float refe = sin((vUvp.x + vUvp.y) * 8000.); gAlt += .00005 * refe * vic * (1. - smoothstep(.2, .6, pmm));
  if (dav) {
    // colletto a punte, un gradino sopra la camicia
    float lontano = smoothstep(4., 7., pmm); // da vicino c'è quello vero (colletto-camicia.js)
    float c = max((1.392 + .62 * abs(ax - .052) * step(.052, ax) + 1.25 * max(0., .052 - ax)) - y, .004 - ax), kc = smoothstep(px, -px, c) * lontano;
    // abbottonatura
    if (kc < .5) { if (abs(ax - .016) < .009) cuciCalzone(col, (.016 - ax) * 1000. + 2., y, pmm, vic); gAlt += .0006 * smoothstep(.0165, .0150, ax) * vic; float by = (y - 1.355) / .078, bi = floor(by + .5); if (bi <= 0.) bottoncino(col, vec2(p.x, (by - bi) * .078), .0056, vec3(.74, .72, .66), vic); }
    // taschino con la patta: solo dove non passano le bretelle
    if (!g && !bretelle) { vec2 q = vec2(ax - .088, y - 1.262); float t = max(abs(q.x) - .046, max(q.y - .052, -.052 - q.y + .010 * abs(q.x) / .046)), f = y - (1.292 - .012 * (1. - abs(q.x) / .046)); if (abs(t) < .012) cuciCalzone(col, -t * 1000., q.x + q.y, pmm, vic); if (t < 0.) { gAlt += .0007 * vic; if (abs(f) < .010) cuciCalzone(col, f * 1000., q.x, pmm, vic); bottoncino(col, q - vec2(0., .037), .0050, vec3(.74, .72, .66), vic); } }
    col = mix(col * (1. - .42 * smoothstep(.013, 0., c) * (1. - kc) * lontano), tela * 1.06, kc);  gAlt += .0016 * kc * vic;
  } else if (!man && abs(y - 1.392) < .012) cuciCalzone(col, (1.392 - y) * 1000., p.x, pmm, vic); // sprone dietro
  if (man) { if (abs(lm - .425) < .012) cuciCalzone(col, (lm - .425) * 1000., p.z, pmm, vic); if (lm > .425) gAlt += .0009 * vic; } // polsino
  if (g && !man) { // gilet: scollo a V, giro manica, dietro raso con la martingala
    float v = ax - max(0., (y - 1.165) * .42), giro = mix(.178, .128, smoothstep(1.22, 1.44, y)) - ax, d = dav ? min(v + .0005 * step(y, 1.165) * 40., giro) : giro, k = smoothstep(-px, px, d); if (y < 1.165) { d = giro; k = smoothstep(-px, px, d); }
    float sp = abs(fract((ax + y) * 95.) - .5) * 2., nt = 1. - smoothstep(1.5, 4., pmm); vec3 panno = acc * (dav ? .86 + .22 * mix(.5, sp, nt) + .16 * onde(p.xy * 300.) : .72); col = mix(col * (1. - .28 * smoothstep(-.010, 0., d) * (1. - k)), panno, k); gAlt += (.0021 * k + (dav ? .00010 * sp * k : 0.)) * vic; gRuvido = mix(gRuvido, dav ? .90 : .50, k);
    if (k > .5) { if (d < .012) cuciCalzone(col, d * 1000., y, pmm, vic);
      if (dav) { if (y < 1.165 && p.x > -.004 && p.x < .012) cuciCalzone(col, (p.x - .002) * -1000., y, pmm, vic); float by = (y - 1.140) / .048, bi = floor(by + .5); if (bi <= 0.) bottoncino(col, vec2(p.x + .006, (by - bi) * .048), .0068, vec3(.46, .40, .30), vic);
        float ty = y - 1.075 - .16 * (ax - .09), tx = abs(ax - .092) - .036; float t = max(tx, abs(ty) - .0065); col = mix(col, acc * 1.7 + .012, smoothstep(px, -px, t)); col *= 1. - .5 * smoothstep(.0022 + px, .0008, abs(t)); gAlt += .0008 * smoothstep(px, -px, t) * vic; if (p.x > 0.) { vec2 f = vec2(ax - .094, y - 1.096) / vec2(.015, .014); float fz = max(abs(f.x) - 1. + .35 * f.y, max(-f.y, f.y - 1. + .5 * abs(sin(f.x * 5.)))); col = mix(col, vec3(.72, .70, .66), smoothstep(.06, -.06, fz)); } } // fazzoletto nel taschino
      else { float m = abs(y - 1.095); col = mix(col, acc * 1.05, smoothstep(.013 + px, .013 - px, m)); if (abs(m - .013) < .008) cuciCalzone(col, (.013 - m) * 1000., p.x, pmm, vic); float fb = max(abs(ax - .0) - .014, abs(m) - .017); col = mix(col, vec3(.40, .36, .28), smoothstep(px, -px, abs(fb) - .0022)); } }
    if (dav) { vec2 q = vec2(ax, y - 1.400); float f = max(ax - .050, abs(q.y) - .007 - .30 * ax), kf = smoothstep(px, -px, f) * smoothstep(4., 7., pmm); vec3 raso = vec3(.30, .022, .035) * (.75 + .5 * smoothstep(.0, .05, ax)); col = mix(col, mix(raso, raso * .55, smoothstep(.009, .006, ax)), kf); gAlt += .0032 * kf * vic; gRuvido = mix(gRuvido, .46, kf); } // il farfallino
  }
}
void cuoioGente(inout vec3 col, float pmm, float vic){ // calzoni di cuoio: pattina con quattro bottoni di corno, cuciture chiare, ricamo, lacci all'orlo, ginocchio e seduta lucidi
  vec3 p = vRest, ref = vec3(.50, .43, .25); float ax = abs(p.x), y = p.y, px = max(.0004, pmm * .0006);
  float lat = p.z + .004, fuori = smoothstep(.13, .15, ax);
  if (p.z > 0.) { float d = max(ax - .072, .845 - y); if (abs(d) < .012 && y < .965) cuciCalzone(col, d * -1000., y + p.x, pmm, vic); if (d < 0. && y < .965) gAlt += .0012 * vic;
    bottoncino(col, vec2(ax - .060, y - .948), .0078, vec3(.36, .27, .17), vic); bottoncino(col, vec2(ax - .060, y - .862), .0078, vec3(.36, .27, .17), vic); // non in un ciclo: una derivata dentro un ciclo, su Windows, fa calcolare tutte le stoffe a ogni punto
    // ricamo: una stella alpina e due rami sulla pattina, uguali sulle cosce
    for (int i = 0; i < 2; i++) { vec2 q = i == 0 ? vec2(ax, y - .902) : vec2(ax - .108, y - .800); float r = length(q), a = atan(q.y, q.x), pe = r - .021 * (.52 + .48 * abs(cos(a * 3.))), k = smoothstep(px, -px, pe) * (.72 + .28 * step(.5, fract(r * 420.)) * (1. - smoothstep(1., 3., pmm))); vec2 b = vec2(abs(q.x) - .038, q.y + .10 * abs(q.x) - .004); float ram = min(abs(b.y) - .0012, length(vec2(mod(b.x + .006, .012) - .006, abs(b.y) - .0055)) - .0032); k = max(k, smoothstep(px, -px, max(ram, abs(b.x) - .017)) * float(i == 0)); col = mix(col, ref, k * .85); col = mix(col, vec3(.45, .28, .04), smoothstep(.0055 + px, .0055 - px, r)); gAlt += .0008 * k * vic; } }
  if (ax > .10) { float s = abs(lat); if (s < .012 && y > .56) cuciCalzone(col, lat * 1000., y, pmm, vic); float z = (y - .50) / .013, k = step(0., z) * step(z, 6.) * step(s, .011); float x1 = abs(abs(fract(z) - .5) * 2. * .011 - s); col = mix(col, ref * 1.1, k * smoothstep(.0014 + px, .0014 - px, x1)); gAlt += .0008 * k * smoothstep(.0020, .0008, x1) * vic; }
  float lucido = smoothstep(.45, .8, onde(p.xy * 14. + p.z * 9.)); gRuvido = clamp(gRuvido - .16 * lucido, .38, .95); col *= .93 + .16 * lucido;
}
vec3 mimeticaGente(vec3 col, vec3 scura){ // macchie da bosco disegnate qui: quattro toni, orlo frastagliato
  vec3 p = vRest; vec2 q = vec2(atan(p.x, p.z + .01) * .17 + p.x * .5, p.y); float f = onde(q * 90.) * .10, a = onde(q * vec2(13., 19.)) + f, b = onde(q * vec2(17., 24.) + 31.) + f, c = onde(q * vec2(24., 33.) + 73.) + f;
  vec3 o = col; o = mix(o, col * 1.75 + vec3(.030, .026, .006), smoothstep(.62, .635, b)); o = mix(o, vec3(.060, .042, .026), smoothstep(.66, .675, a)); return mix(o, scura * .45, smoothstep(.76, .775, c)); }
`,f6=n0.indexOf(`esercito`)+1,p6=`
float coperto(vec3 p, float g) {
  float ax = abs(p.x), lm = (ax - .21) * .695 - (p.y - 1.428) * .703, pd = (ax - .21) * .703 + (p.y - 1.428) * .695;
  bool braccio = lm > .015 && pd > -.115;
  if (braccio && p.x < 0.) return lm - .60 * (1. - smoothstep(.03, .30, g));
  if (braccio) return .62 * smoothstep(.46, .74, g) - lm - .02;
  float an = atan(p.x, -p.z), r = max(.10, length(p.xz)), zip = smoothstep(.86, 1., g), su = (p.y - .80) / .72;
  // davanti resta aperto finché la mano non porta su la cerniera
  float lembo = mix(.62, 0., smoothstep(su - .10, su + .22, zip * 1.25)) , fine = 3.1416 - lembo;
  if (an < 0.) return (an + mix(1.35, fine, smoothstep(.20, .42, g))) * r;
  return (mix(-.4, fine, smoothstep(.30, .84, g)) - an) * r;
}`,m6=11286,h6=e=>Math.ceil(m6*2/e),g6=`
uniform sampler2D tinteT; flat varying vec4 vCopre; flat varying float vPortato, vBianca;
${p6}
// la forma del cappuccio alzato: la stoffa simulata sulla testa nuda, sulla papalina e sul casco. testa 0 … 1 … 2 passa dall'una all'altra
// xyz = la tela, una fila della griglia dopo l'altra; w, dall'inizio = quanto è lontana la stoffa dal centro della testa. Sedici bit l'uno, centesimi di millimetro, sotto l'ultima persona di tinteT
varying float vEsce;
vec4 alzata(int k) { ivec2 z = textureSize(tinteT, 0); k *= 2; int da = z.y - (${m6*2} + z.x - 1) / z.x; vec4 a = floor(texelFetch(tinteT, ivec2(k % z.x, da + k / z.x), 0) * 255. + .5), b = floor(texelFetch(tinteT, ivec2((k + 1) % z.x, da + (k + 1) / z.x), 0) * 255. + .5);
  vec4 v = vec4(a.xz + a.yw * 256., b.xz + b.yw * 256.); return vec4((v.xyz - 32768.) * 1e-5 + vec3(0., 1.60, -.10), v.w > 65534.5 ? 9. : v.w * 1e-5); }
float esce(vec3 p, float alto) { // di quanto un capello esce dalla tela alzata, in metri
  vec3 d = p - vec3(0., 1.66, -.01); float l = length(d) + 1e-5, fr = alto / .08; int k = int(clamp(fr / .22, 0., 1.) + smoothstep(.4, .6, fr) + .5);
  ivec2 q = ivec2(int(clamp((atan(d.x, d.z) / 6.28318 + .5) * 40., 0., 39.)), int(clamp(acos(clamp(d.y / l, -1., 1.)) / 3.14159 * 28., 0., 27.)) + k * 28); return l - alzata(q.y * 40 + q.x).w + .008; }
vec3 alzato(ivec2 q, int forma, float testa) {
  q = clamp(q, ivec2(0), ivec2(56, 32)); int k = int(testa), r = ((forma * 3 + k) * 33 + q.y) * 57 + q.x; vec3 a = alzata(r).xyz; float f = testa - float(k);
  return f < .01 ? a : mix(a, alzata(r + 1881).xyz, f); }
vec3 dove(float s, float t, vec3 giu, float su, vec3 a) {
  float k = clamp(su * 1.42 - .42 * t, 0., 1.); k = k * k * (3. - 2. * k);
  vec2 g = giu.yz - vec2(1.540, .016), h = a.yz - vec2(1.540, .016); float fg = atan(g.x, g.y), fh = atan(h.x, h.y); if (fg < .5) fg += 6.28318; if (fh < -.6) fh += 6.28318;
  float rg = length(g), rh = length(h), orlo = mix(smoothstep(0., .035, s) * smoothstep(1., .965, s), 1., smoothstep(.1, .6, su)) * smoothstep(1., .92, t);
  float f = mix(fg, fh, k), r = mix(rg, rh, k) + .030 * sin(3.14159 * k) * (1. - t); // a metà strada la stoffa si gonfia
  vec3 p = vec3(mix(giu.x, a.x, k), 1.540 + r * sin(f), .016 + r * cos(f)); return mix(giu, mix(mix(giu, a, k), p, smoothstep(.02, .16, min(s, 1. - s))), orlo); } // le punte vanno dritte al loro posto: girando attorno al mento la tela si strapperebbe
void copre(inout vec4 p, inout vec3 n, inout vec4 a, inout vec4 b, inout vec4 c) {
  int y = int(chi.y + .5); vec4 K = texelFetch(ossaT, ivec2(221, y), 0); vPortato = chi.x > 63.5 ? 1. : 0.; float portato = floor(K.w + .01), alto = (K.w - portato) * .08; vCopre = vec4(K.xy, alto, portato); vEsce = K.x > .45 ? esce(p.xyz, alto) : -1.;
  if (chi.x > 44.5 && chi.x < 49.5) {
    if (dot(a, a) < 1e-9) return; // figura spenta: resta tutta in un punto
    vCopre.z = K.x; if (K.x < .002) return;
    float s = clamp((uvp.x - ${w3}) / ${E3}, 0., 1.), t = clamp((uvp.y - ${T3}) / ${e6}, 0., 1.); bool dentro = mod(floor(chi.x + .5), 5.) > .5; vec3 giu = p.xyz;
    vec4 fo = texelFetch(tinteT, ivec2(58, y), 0); // donna e bambino: la testa di ognuno ha la sua misura
    float fr = K.w - portato, testa = clamp(fr / .22, 0., 1.) + smoothstep(.4, .6, fr); int forma = mod(chi.w, 32.) == 15. ? 1 : 0, passo = chi.w > 31.5 ? 4 : 1;
    ivec2 q0 = ivec2(s * 56. + .5, t * 32. + .5); vec3 Pu = alzato(q0, forma, testa), P0 = dove(s, t, giu, K.x, Pu);
    vec3 nn = cross(alzato(q0 + ivec2(passo, 0), forma, testa) - alzato(q0 - ivec2(passo, 0), forma, testa), alzato(q0 + ivec2(0, passo), forma, testa) - alzato(q0 - ivec2(0, passo), forma, testa));
    float l = length(nn); vec3 fuori = normalize(Pu - vec3(0., 1.66, -.01)); nn = l > 1e-8 ? nn / l : fuori; // il verso lo dà la griglia: nelle pieghe non è quello che va via dalla testa
    float k = smoothstep(.25, .9, K.x); P0 += nn * (dentro ? -1. : 1.) * (forma == 1 ? .0046 : .0020 + .0018 * smoothstep(.07, 0., t)) * smoothstep(0., .06, min(min(s, 1. - s) * 2., 1. - t)) * k; vCopre.z = K.x * (dentro ? .5 : 1.);
    float kb = 1. + .24 * fo.y, w = smoothstep(.05, .7, K.x); vec3 q = P0; q.x *= 1. - .045 * fo.x; q.y = 1.66 + (q.y - 1.66) * (1. - .035 * fo.x); q.xz *= kb; q.y = 1.55 + (q.y - 1.55) * kb - .05 * fo.y;
    p.xyz = mix(P0, q, w); n = normalize(mix(n, dentro ? -nn : nn, k) + 1e-4);
    // su, il cappuccio va con la testa; al colletto resta della giacca
    w *= smoothstep(1., .60, t) * smoothstep(0., .16, s) * smoothstep(1., .84, s); int o = 13 * 3; // la testa
    a = mix(a, texelFetch(ossaT, ivec2(o, y), 0), w); b = mix(b, texelFetch(ossaT, ivec2(o + 1, y), 0), w); c = mix(c, texelFetch(ossaT, ivec2(o + 2, y), 0), w);
  } else if (chi.x > 63.5 && K.y < .999) { // il giubbotto che si infila: largo e mosso finché non è chiuso
    float d = coperto(position, K.y); p.xyz += n * ((.012 + .010 * sin(position.y * 41. + position.x * 23.)) * smoothstep(.16, 0., d) + .006) * (1. - smoothstep(.93, 1., K.y)); }
}`,_6=`
varying float vEsce;
flat varying vec4 vCopre; flat varying float vPortato, vBianca;
${p6}
void copreVia(int strato, int tipo) {
  if (vPortato > .5) { if (vCopre.y < .999 && coperto(vRest, vCopre.y) < .006 * sin(vRest.y * 60.)) discard; return; }
  // quello che sta sotto il giubbotto non serve, e muovendosi spunterebbe
  if (vCopre.y > .01 && vCopre.w > .5 && tipo != 8 && tipo != 20 && tipo != 6 && strato != 3 && strato != 12 && !(vChi.x > 24.5 && vChi.x < 44.5) && !(vChi.x > 44.5 && vChi.x < 49.5)) {
    float ax = abs(vRest.x), lm = (ax - .21) * .695 - (vRest.y - 1.428) * .703, pd = (ax - .21) * .703 + (vRest.y - 1.428) * .695; bool br = lm > .015 && pd > -.115;
    if ((br ? lm < .46 : vRest.y > .90 && (vRest.y < 1.425 || ax > .105 && vRest.y < 1.53)) && coperto(vRest, vCopre.y) > mix(.035, -.02, step(.995, vCopre.y))) discard; }
  // quello che uscirebbe dalla tela (ricci, pompon, ciuffi, trecce raccolte) resta dentro: si taglia alla distanza vera della stoffa in quella direzione
  if (vEsce > max(0., .70 - vCopre.x) * .15 && vCopre.x > .45 && (tipo == 20 || vChi.x > float(35) - .5 && vChi.x < float(35) + 4.5) && vRest.y > 1.50) discard;
  // sotto il cappuccio alzato i capelli dietro non si vedono: tolti, non bucano la tela
  if (vCopre.x > .82 && tipo == 20 && vChi.x < 9.5 && vRest.z < mix(.062, .030, smoothstep(1.66, 1.74, vRest.y)) + .060 * smoothstep(1.765, 1.80, vRest.y) && vRest.y > 1.40) discard;
}`,v6=`
  if (vBianca > .01 && !(tipo >= 7 && tipo <= 9) && !(vCopre.x > .5 && (tipo == 20 || tipo == 6))) {
    vec3 cie = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float su = dot(normalize(vNormal), cie), alto = smoothstep(.12, .88, su), vi = 1. - smoothstep(10., 34., lont);
    vec3 q = vChi.x > 44.5 && vChi.x < 49.5 ? vec3((vUvp.x - ${w3}) / ${E3} * .62, (vUvp.y - ${T3}) / ${e6} * .36, 0.) : vRest; float a = grumi(q * 30. + vChi.y * 7.), b = grumi(q * 85. + 3.), c = vi > .01 ? grumi(q * 420.) : .5, h = vBianca * 1.55 * alto - .16 - .80 * (a * .58 + b * .42), f = smoothstep(-.012, .085, h);
    // prima i fiocchi uno per uno, poi si uniscono in un velo, poi in un cuscino
    float fi = vi < .01 ? 0. : max(fiocco(q * 95. + b * .6, (.10 + .42 * vBianca) * smoothstep(-.10, .75, su)), .8 * fiocco(q * 170. + a, (.08 + .40 * vBianca) * smoothstep(-.25, .6, su))) * smoothstep(0., .10, vBianca) * vi; f = max(f, fi * .9); if (tipo == 20) f *= .75;
    col = mix(col, vec3(.84, .885, .95) * (.93 + .09 * c), f * .97); gAlt = mix(gAlt, (.0034 * smoothstep(0., .42, h) + .0011 * b * step(0., h) + fi * .0009 + c * .00025) * vi, f); gNorm = mix(gNorm, vec3(.5, .5, 1.), f); gRuvido = mix(gRuvido, .86, f); gOcc = mix(gOcc, 1., f); gVello *= 1. - f; gMetallo *= 1. - f; }
`,y6=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},b6=(e,t,n)=>{let r=(e-t)/n;return Math.exp(-r*r)},x6=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]},S6=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],C6=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],w6=(e,t,n)=>[e[0]+t[0]*n,e[1]+t[1]*n,e[2]+t[2]*n],T6=e=>{let t=Math.sin(e*127.1+11.7)*43758.5453;return t-Math.floor(t)},E6=(e,t,n)=>T6(e+t*57.3+n*113.9),eb=(e,t,n)=>{let r=Math.floor(e),i=Math.floor(t),a=Math.floor(n),o=e=>e*e*(3-2*e),s=o(e-r),c=o(t-i),l=o(n-a),u=(e,t,n)=>e+(t-e)*n;return u(u(u(E6(r,i,a),E6(r+1,i,a),s),u(E6(r,i+1,a),E6(r+1,i+1,a),s),c),u(u(E6(r,i,a+1),E6(r+1,i,a+1),s),u(E6(r,i+1,a+1),E6(r+1,i+1,a+1),s),c),l)*2-1},tb=e=>{let t=Math.floor(e),n=.3+.7*T6(t*3.7),r=e-t,i=r+.055*Math.sin(2*Math.PI*r),a=.5-.5*Math.cos(2*Math.PI*i);return(a*a*(1.45-.45*a)-.22)*n},nb=[.21,1.428,0],rb=[.378,-.382,.081],ib=Math.hypot(...rb),ab=x6(rb),ob=x6(C6([0,0,1],ab)),sb=e=>e[2]>0?b6(e[0],.086,.075)*b6(e[1],1.352,.04):Math.max(b6(e[1],1.205,.05),b6(e[1],1.385,.06))*(1-y6(.11,.19,Math.abs(e[0])));function cb(e,t){let n=e[0]<0?-1:1,r=Math.abs(e[0]),i=e[1],a=e[2],o=y6(.165,.235,r-Math.max(0,i-1.4)*.5),s=.55*eb(e[0]*4,i*4,a*4),c=.35+.85*y6(-.3,.4,eb(e[0]*6+9,i*6,a*6)),l=0;if(o>0){let e=[r-nb[0],i-nb[1],a-nb[2]],u=S6(e,ab)/ib,d=w6(e,ab,-u*ib),f=Math.atan2(S6(d,ob),d[2]*.97),p=.5+.5*Math.cos(f-.3*n),m=u*ib,h=b6(u,.53,.15),g=y6(.66,.8,u)*(1-y6(.9,.95,u)),_=y6(.06,.18,u)*(1-y6(.36,.48,u));l+=o*(h*.01*c*(.12+.88*p*p)*tb((m-.288)/(.05*t)*(1-.34*Math.abs(Math.sin(f/2)))+.22*Math.sin(f*2+n)+s*.45)+g*(.0078*c*tb(m/(.043*t)+.55*Math.sin(f+n)+s*.5)+.0022)+_*.007*c*tb(m/(.095*t)+1.1*Math.sin(f-.6)+s*.5))}if(o<1){let u=Math.atan2(e[0],a),d=u*.165,f=.178-r,p=i-1.33,m=Math.hypot(f,p),h=Math.atan2(p,f),g=Math.abs(Math.sin(u)),_=y6(.01,.045,r+(a<0?.05:0)),v=1-y6(1.44,1.5,i),y=y6(.842,.875,i);l+=(1-o)*v*y*(.3+.7*_)*c*(1-.75*sb(e))*(.0125*y6(0,.05,m)*b6(m,.08,.12)*tb(h*1.55/t+m*3+s*.4)+.0085*b6(i,.985,.085)*(.15+.85*g)*tb((i+.2*g*(a>0?1:.6))/(.072*t)+s*.5+2)+.0026*b6(i,.905,.05)*tb(d/(.07*t)+s*.4)+.004*b6(i,1.17,.13)*y6(.02,.1,r)*tb((+d+(i-1.2)*.42*n)/(.12*t)+s*.5))+(1-o)*y*.005*b6(i,.925,.085)}return l}const lb=[.838,.899,.979,1.065,1.148,1.247,1.354,1.443,1.51],ub=[-.06,.004,.094,.18,.253,.313,.39,.455,.513,.6],db=(e,t,n,r)=>{let i=0;for(;i<t.length-2&&e>t[i+1];)i++;let a=t[i],o=t[i+1],s=Math.min(1,Math.max(0,(e-a)/(o-a))),c=Math.min(e-a,o-e),l=r*17+i,u=.9+.16*y6(-.5,.5,eb(n*9+l*5,l,1.5)),d=Math.max(0,1-Math.abs(2*s**1.1-1)**2.4)**.78;return d*Math.min(.021,(o-a)*.235)*u+.0013*Math.exp(-Math.max(0,c)/.014)*tb(n/(.046+.01*T6(l+3))+1.2*eb(n*8,l,7))*y6(0,.006,c)+d*8e-4*eb(n*22,e*22,l)};function fb(e){let t=e[0]<0?-1:1,n=Math.abs(e[0]),r=e[1],i=y6(.165,.235,n-Math.max(0,r-1.4)*.5),a=[n-nb[0],r-nb[1],e[2]],o=S6(a,ab),s=w6(a,ab,-o),c=Math.atan2(S6(s,ob),s[2]*.97),l=Math.atan2(e[0],e[2]),u=eb(e[0]*7,r*7,e[2]*7),d=y6(.822,.842,r)*(1-y6(1.485,1.515,r))*(1-y6(.5,.515,o)*i),f=i<1?db(r-.023*Math.cos(l*2)*b6(r,1.245,.19)+.0015*u,lb,l*.17,1):0,p=i>0?db(o+.014*Math.sin(c)*b6(o,.28,.18)+.0015*u,ub,c*.062,t>0?2:3):0,m=y6(.1,.18,n)*b6(r,1.13,.185),h=b6(o,.285,.075)*y6(-.04,.04,s[2]);return .0085*d+d*((1-i)*f*(1-.52*m)+i*p*(1-.55*h)-.0075*b6(i,.5,.16)*(r<1.47))+.16*i*cb(e,2.2)}const pb=(e,t)=>{let n=Math.abs(e[0]),r=S6([n-nb[0],e[1]-nb[1],e[2]],ab)/ib;return t*y6(.165,.235,n-Math.max(0,e[1]-1.4)*.5)*y6(.1,.42,r)*(1-y6(.84,.96,r))},mb={giacca:{f:function(e){let t=Math.abs(e[0]),n=e[1],r=e[2],i=y6(.165,.235,t-Math.max(0,n-1.4)*.5),a=cb(e,1);if(i>0){let e=[t-nb[0],n-nb[1],r],o=S6(e,ab),s=w6(e,ab,-o),c=S6(s,ob),l=y6(-.035,.045,s[2]),u=o+.32*c,d=.011*b6(o,.29,.084)*(1-l)+l*(.012*b6(u,.245,.023)-.005*b6(u,.281,.022)+.01*b6(u,.315,.026)),f=.011*b6(o-.28*s[2],.438,.046)*(1-y6(.465,.508,o));a+=i*(d+f+.006*b6(o,.12,.08)-.008*b6(o,.365,.105))}if(i<1){let e=y6(.025,.145,t),o=b6(n+.18*t,.998,.08),s=n-.52*t+(r<0?.045:0);a+=(1-i)*e*(.01*o+.008*b6(s,1.165,.038)-.004*b6(s,1.214,.024)+.007*b6(n,1.347,.081))}return a},ferro:.019,giri:3,passo:.0125,fine:85e-5,zip:!0,tasche:[[.104,.104,.134,.236],[.4,.104,.368,.236],[.3355,.284,.332,.412]],polsi:!0},piumino:{da:`giacca`,f:e=>fb(e)-pb(e,.005),ferro:.024,giri:4,passo:.0112,fine:.0014,zip:!0,tesa:!0,tasche:[[.104,.104,.134,.236],[.4,.104,.368,.236]]},maglione:{f:e=>cb(e,1.5)*.8+.006*(1-y6(1.36,1.44,e[1]))*y6(.862,.875,e[1]),passo:.0125,fine:9e-4,ferro:.016},calzoni:{f:function(e){let t=Math.abs(e[0]),n=e[1],r=e[2],i=e[0]<0?-1:1,a=t-(.088+.029*(.895-n)/.8),o=y6(-.06,.08,a),s=y6(-.07,.08,r),c=n-.29*a+.16*r*i,l=.007*b6(n,.216,.072)+.009*b6(c,.225,.026)-.003*b6(c,.259,.017)+.005*b6(n+.28*a,.293,.034)*(1-s),u=.0035*b6(n+.43*a,.355,.054)*(.3+.7*o),d=n-.44*a+.15*r,f=o*(.004*b6(d,.604,.043)-.0018*b6(d,.664,.036))+.003*b6(n,.694,.112)*s,p=y6(.14,.18,n)*(l+u+f),m=y6(.775,.83,n);return(1-m)*p-m*.005*(1-y6(.9,.96,n))},ferro:.009,passo:.0125,fine:.001}};Object.keys(mb).map(e=>[e,mb[e].da??e]);const hb=[`orlo`,`pattina`,`petto`,`tasconi`,`skipass`,`cordini`,`filetto`,`tessera`],gb=[`orlo`,`sfiato`,`tagliata`,`filetto`,`automatici`],_b=[...hb.map(e=>`giacca-`+e),...hb.map(e=>`piumino-`+e),...gb.map(e=>`calzoni-`+e)],vb=`
void orla(vec4 a, vec4 b, vec4 c, inout vec3 nn, inout vec3 t){
  if (chi.w > 63.5 || dot(a, a) < 1e-9) return; float tipo = mod(chi.w + .1, 32.) - .1, z = floor(chi.z + .5), strato = z > 254.5 ? 9. : capoBase(mod(z, 16.)), w = 0., dentro = .004, giro = 0., onda = 1.; bool testa = false; vec4 m; float x = abs(position.x), y = position.y;

  if (chi.w < 31.5 && chi.x == 15. && (strato == 2. || strato == 5.)) {
    vec3 dp = vec3(0.);
    if (strato == 2. && y < .99 && x < .24 && position.z < -.049) {
      // La costa posteriore rientra sul bacino. Lascia libero il davanti.
      float anca = mix(cella(213).w, cella(212).w, smoothstep(-.075,.075,position.x));
      float dietro = position.z;
      float presa = smoothstep(.36,1.22,anca) * (1. - smoothstep(.85,.99,y))
                  * (1. - smoothstep(-.134,-.049,dietro)) * (1. - smoothstep(.21,.24,x));
      dp = vec3(-.059 * position.x, .004, -.082 * dietro) * presa;
    } else if (x > .035 && x < .24 && y > 1.045 && y < 1.285) {
      // Sopra la cintura. Non attraversare l'allacciatura né tirare la gonna.
      int lato = position.x < 0. ? 1 : 0;
      float flessione = cella(212 + lato).w;
      float gomito = cella(192 + lato).w;
      float davanti = position.z;
      float seduta = smoothstep(.34,1.22,flessione);
      float presa = smoothstep(.38,1.55,gomito);
      float latoLibero = smoothstep(.035,.106,x) * (1. - smoothstep(.204,.24,x));
      float fascia = latoLibero * smoothstep(1.045,1.095,y) * (1. - smoothstep(1.205,1.285,y));
      // La lana si raccoglie più in basso e in pieghe larghe. Il corpetto
      // più rigido segue la trazione obliqua del braccio che regge il peso.
      float lana = strato == 2. && (tipo == 1. || tipo == 3.) ? 1. : 0.;
      float rigido = strato == 5. ? .62 : 1.;
      float fronte = smoothstep(-.095,.082,davanti);
      float quota = 1.109 + .27 * (x - .10) - .012 * lana + .024 * presa
                  - .021 * seduta * fronte + .12 * davanti;
      float scarto = y - quota;
      float costa = 1. - smoothstep(.0,.034 + .012 * lana,abs(scarto));
      float ritorno = 1. - smoothstep(.0,.034,abs(scarto - .066 + .12 * davanti));
      float spinta = seduta * (.22 + .78 * fronte);
      float tiro = presa * (.82 - .37 * fronte) * (1. - .44 * seduta);
      float volume = fascia * rigido * ((.0052 * spinta + .0044 * tiro) * costa
                   + (.0025 * spinta + .0034 * tiro) * ritorno);
      float risalita = fascia * rigido * (.003 * spinta + .002 * tiro) * costa;
      dp = vec3(position.x * 5. * volume, risalita, davanti * 5. * volume);
    } else if (x > .25 && y > 1.04 && y < 1.46) {
      int lato = position.x < 0. ? 1 : 0;
      vec4 gomito = cella(192 + lato);
      vec3 asse = normalize(gomito.xyz - cella(196 + lato).xyz + vec3(0.,1e-6,0.));
      vec3 q = position - gomito.xyz;
      float lungo = dot(q,asse);
      vec3 raggio = q - lungo * asse;
      vec3 verso = raggio / max(length(raggio),.001);
      float angolo = gomito.w;
      float seno = dot(verso,cella(208 + lato).xyz);
      // Maglia lunga raccolta ai lati della piega. Nel dirndl risale
      // invece il bordo corto e si gonfia appena la stoffa sopra il bordo.
      float piega = smoothstep(.28,1.40,angolo) * smoothstep(.25,.30,x)
                  * smoothstep(1.04,1.09,y) * (1. - smoothstep(1.41,1.46,y));
      float interno = smoothstep(-.18,.85,seno);
      float valle = 1. - smoothstep(.0,.085,abs(lungo));
      float cresta = 1. - smoothstep(.0,.056,abs(abs(lungo) - .093));
      float lana = interno * (.002 * cresta - .0025 * valle) + (1. - interno) * .0018 * valle;
      float sbuffo = 1. - smoothstep(.0,.062,abs(lungo + .123));
      float ritiro = smoothstep(-.17,-.075,lungo) * (.002 + .004 * interno);
      dp = piega * (strato == 2. ? verso * lana : verso * (.003 * sbuffo) - asse * ritiro);
    }
    t += vec3(dot(a.xyz,dp),dot(b.xyz,dp),dot(c.xyz,dp));
  }
  // Zip, linguette e tasche condividono il movimento del pannello.
  if (strato == 13. && ((chi.x >= 15. && chi.x < 20.) || chi.x >= 64.)) strato = 0.;
  bool guscio = strato < .5 && ((chi.x >= 15. && chi.x < 20.) || chi.x >= 64.);

  if (guscio && chi.x == 15. && (chi.w == 0. || chi.w == 15. || chi.w == 16.)
      && vVia < 5. && x > .27 && x < .57 && y > 1.035 && y < 1.38 && cella(215).y >= 0.) {
    vec4 perno = cella(position.x < 0. ? 193 : 192);
    // Braccio e avambraccio condividono il perno. Riusa la matrice di
    // pelle per ritrovarlo in posa, senza rileggere le due ossa.
    vec4 punto = vec4(perno.xyz,1.);
    vec3 centro = vec3(dot(a,punto),dot(b,punto),dot(c,punto));
    float raggio = distance(t,centro);
    float quota = perno.y;
    float angolo = perno.w;
    float distanza = vVia;
    // Nella taglia piccola la piega molto chiusa perde volume.
    // Sul taglio adulto si raccoglie la stoffa verso il perno.
    float adulto = smoothstep(1.18,1.23,quota);
    float piega = smoothstep(.55,1.55,angolo) * (1. - smoothstep(2.5,5.,distanza));
    float zona = smoothstep(.27,.30,x) * (1. - smoothstep(.54,.57,x))
               * smoothstep(1.035,1.06,y) * (1. - smoothstep(1.35,1.38,y));
    float presa = mix(-.09 * (1. - smoothstep(.029,.068,raggio)),
                       .055 * (1. - smoothstep(.015,.112,raggio)), adulto);
    float raccolta = piega * zona * presa;
    t = mix(t,centro,raccolta);
  }
  bool calzone = strato == 3. && chi.x >= 25. && chi.x < 30.;
  if (strato < 2.5) {

    if (guscio && chi.x == 15. && chi.w < 31.5 && vVia < 8. && y > 1.07 && y < 1.54
        && (position.z < -.02 || x > .245 || (x > .105 && position.z < .058 && y < 1.38)) && cella(215).y == -5.) {
      int lato = position.x < 0. ? 1 : 0;
      vec4 sp = cella(196+lato);
      vec4 go = cella(192+lato);
      float sx = abs(sp.x);
      float sy = sp.y;
      float gy = go.y;
      float alza = sp.w;
      float angolo = go.w;
      float retro = position.z;
      float distanza = vVia;
      float pieno = chi.w;
      float tiro = smoothstep(-.68,.37,alza);
      float piega = smoothstep(.18,1.58,angolo);
      float fine = (1. - smoothstep(4.,8.,distanza)) * (pieno == 15. ? .62 : 1.)
                 * smoothstep(1.07,1.13,y) * (1. - smoothstep(1.46,1.54,y));
      float ala = smoothstep(.0,.085,x) * (1. - smoothstep(.16,.245,x))
                * (1. - smoothstep(-.105,-.02,retro));
      float linea = y - sy + .113 + .52*(sx-x) - .052*tiro
                  + .72*(x-.11)*(x-.11) + .019*(piega-.5);
      float presa = fine * ala * (.0016 + .0032*tiro + .0013*piega);
      float dorso = presa * (1. - smoothstep(.0,.072,abs(linea)) - .64*(1. - smoothstep(.0,.063,abs(linea+.074))));
      float braccio = smoothstep(.245,.31,x) * (1. - smoothstep(.49,.545,x));
      float asse = y - gy - .91*(abs(go.x)-x);
      vec3 dp = vec3(0.,0.,-dorso);
      if (x < .245) {
        // Derivata di cresta e gola del dorso. La pendenza segue la
        // curva del taglio e sfuma con la stessa presa del tessuto.
        float r = linea/.072;
        float s = (linea+.074)/.063;
        float pendenza = 6.*presa*(.64*s*max(0.,1.-abs(s))/.063
                                  - r*max(0.,1.-abs(r))/.072);
        // Il pannello cede in diagonale sotto il braccio basso.
        // Un solo profilo a S con estremi piatti, chiuso prima del petto.
        float fianco = fine * smoothstep(.105,.157,x) * (1.-smoothstep(.19,.235,x))
                     * smoothstep(-.152,-.065,retro) * (1.-smoothstep(.003,.058,retro));
        float centro = 1.164 + .061*tiro - .025*piega - .46*retro - .84*retro*retro;
        float q = (y-centro)/.092;
        float arco = max(0.,1.-q*q);
        float forzaLato = fianco*(1.-.56*tiro+.22*piega);
        float piegaLato = .0011-.0068*q;
        float fiancoX = forzaLato*arco*arco*piegaLato;
        float salita = forzaLato*arco*(-.0068*arco-4.*q*piegaLato)/.092;
        float verso = sign(position.x);
        dp.x += verso*fiancoX;
        // La fodera e la faccia esterna hanno normali opposte.
        vec3 grad = vec3(verso*(-.52+1.44*(x-.11)),1.,0.) * (-normal.z*pendenza)
                  + vec3(0.,1.,.46+1.68*retro) * (normal.x*verso*salita);
        grad -= normal*dot(normal,grad);
        nn -= vec3(dot(a.xyz,grad),dot(b.xyz,grad),dot(c.xyz,grad));
      }
      if (braccio > 0.) {
        vec3 u = normalize(go.xyz-sp.xyz+vec3(0.,1e-6,0.));
        vec3 q = position-go.xyz;
        float lungo = dot(q,u);
        vec3 raggio = q-lungo*u;
        float diagonale = lungo + .20*retro;
        float colmo = 1. - smoothstep(.0,.084,abs(diagonale+.152-.035*tiro));
        float coste = 1. - smoothstep(.0,.051,abs(abs(diagonale)-.077));
        float forza = fine * braccio * (1. - smoothstep(.085,.15,abs(asse)))
                    * (.032*tiro*colmo + .032*piega*coste);
        dp += raggio*forza;
      }
      t += vec3(dot(a.xyz,dp),dot(b.xyz,dp),dot(c.xyz,dp));
    }
    // Solo il pannello posteriore del guscio da pista. La vita ruota
    // con le due anche. La presa si allenta in seduta e in allaccio.
    if (guscio && chi.x == 15. && chi.w < 31.5 && vVia < 8. && y < 1.35
        && position.z < -.02 && x < .215 && cella(215).y == -5.) {
      vec4 anca = cella(212);
      float altra = cella(213).w;
      float carico = clamp(3.1*(anca.w-altra),-1.,1.);
      float attiva = 1.-smoothstep(1.78,1.92,max(anca.w,altra));
      float forza = attiva * (1.-smoothstep(4.,8.,vVia)) * (chi.w == 15. ? .58 : 1.)
                  * (1.-smoothstep(.15,.215,x));
      float latoCorto = position.x*carico;
      float raccolta = (y-1.063-.37*latoCorto-.086*abs(carico))/.112;
      float ruga = max(0.,1.-raccolta*raccolta);
      float tensione = forza*smoothstep(.02,.14,-position.z)*(.0085+.0009*abs(carico));
      float profondita = tensione*ruga*ruga;
      float derivata = -4.*tensione*raccolta*ruga/.112;
      // Il centro segue il bacino. All'esterno la tela risale prima
      // del giro coscia. Lascia libero il taglio stretto della tavola.
      float coda = forza * smoothstep(.080,.133,-position.z) * smoothstep(.086,.096,anca.x)
                 * (1.-smoothstep(.705,1.15,y));
      float angoloCoda = smoothstep(.070,.168,x);
      float dy = coda*(-.030+.032*angoloCoda-.003*smoothstep(.807,.883,y)+.035*latoCorto);
      float dz = coda*.043*(1.-angoloCoda)*(1.-smoothstep(.88,1.055,y))-profondita;
      vec3 scarto = vec3(0.,dy,dz);
      t += vec3(dot(a.xyz,scarto),dot(b.xyz,scarto),dot(c.xyz,scarto));
      vec3 gradiente = vec3(-.37*carico,1.,0.)*(-normal.z*derivata);
      gradiente -= normal*dot(normal,gradiente);
      nn -= vec3(dot(a.xyz,gradiente),dot(b.xyz,gradiente),dot(c.xyz,gradiente));
    }
    if (x > .34 || y > 1.06) return;
    w = 1. - smoothstep(.80, 1.06, y);
    w *= w * (strato < .5 ? 1. : strato < 1.5 ? .6 : .55);
    m = cella(216); giro = m.w;
    if (guscio) {
      // Il bordo abbraccia il bacino. Davanti risale con la coscia,
      // dietro il lembo è più lungo. Al centro della zip pesa ogni anca.
      float lato = smoothstep(-.072,.072,position.x);
      float angolo = mix(cella(213).w,cella(212).w,lato);
      float piega = smoothstep(.16,1.56,angolo);
      float fronte = smoothstep(-.038,.106,position.z);
      float bordo = 1. - smoothstep(.795,1.045,y);
      float alza = piega * fronte;
      float coda = 1. - smoothstep(-.116,.035,position.z);
      vec3 p = position;
      p.x *= 1. + bordo * (.021 + .033 * piega);
      p.y += bordo * (.077 * alza - .014 * coda - .007);
      p.z += bordo * (.039 * alza + .008 * fronte + .002 * coda);
      // Il bacino porta l'elastico. Verso il petto si torna alla posa
      // originale, così la cerniera e gli inserti seguono la stessa curva.
      vec3 bacino = osso(0,int(chi.y+.5),p);
      t = mix(t,bacino,bordo * (.29 + .31 * piega + .32 * fronte));

      if (chi.x == 15. && (chi.w == 0. || chi.w == 15. || chi.w == 16.)
          && position.z < 0. && y < 1.01 && cella(215).y >= 0.) {
        vec4 sinistra = cella(212), destra = cella(213);
        float comuneAnche = min(sinistra.w, destra.w);
        float scala = length(cella(1).xyz);
        float quota = sinistra.y;
        float retro = position.z;
        // La taglia piccola appoggia i piedi diversamente. La costa
        // parte più in basso nel modello e ha meno corsa disponibile.
        float piccolo = 1. - smoothstep(.85,.89,quota);
        float seduta = smoothstep(.43,.99,comuneAnche + .32 * piccolo);
        float lembo = (1. - smoothstep(-.123,.0,retro))
                    * (1. - smoothstep(quota - .076,quota + .11,y));
        // La coda del guscio vicino scende già di 14 mm nel taglio (fondo() in
        // abiti-npc-giacca.js). Qui basta la metà di prima: coi due cali interi
        // il bordo entrava fino a 2 mm nella pelle della panca.
        float calo = scala * seduta * lembo * (.007 - .002 * piccolo);
        t.y -= calo;
      }
      w *= .40; giro *= .52; onda = .58; dentro = .002;
    }
  }
  else if (strato < 3.5) {
    if (y > .46) {
      // Tenere la cintura sul bacino quando la coscia sale. Il pannello
      // scorre sotto la giacca senza trascinare il ginocchio o il sedere.
      if (calzone && y > .57 && position.z > -.06) {
        float piega = smoothstep(.18,1.35,cella(position.x < 0. ? 213 : 212).w);
        float k = piega * smoothstep(.57,.85,y) * smoothstep(-.06,.105,position.z);
        vec3 cintura = position;
        cintura.xz *= .94;
        t = mix(t,osso(0,int(chi.y+.5),cintura),.54*k);
      }
      return;
    }
    w = 1. - smoothstep(.10,.36,y);
    w *= w; m = cella(position.x < 0. ? 219 : 218);
    if (calzone) {
      // Le ghette restano serrate sullo scarpone. Il tessuto libero
      // sopra al gambetto segue l'inerzia di ciascuna gamba.
      w = .52 * smoothstep(.142,.224,y) * (1. - smoothstep(.245,.46,y));
      dentro = .002; onda = .57;
    }
  }
  else if (strato > 4.5 && strato < 5.5) { if (y > .96 || x > .5) return; w = smoothstep(.96, .46, y); w *= w * 2.3; m = cella(216); giro = m.w * .7; dentro = .03; onda = 1.8; }
  else if (strato > 6.5 && strato < 7.5 && chi.x > 44.5 && chi.x < 49.5) { float su = cella(221).x, s = clamp((uvp.x - ${w3}) / ${E3}, 0., 1.), q = clamp((uvp.y - ${T3}) / ${e6}, 0., 1.); m = cella(217); // alzato: il bordo sbatte, la nuca si gonfia, al colletto è cucito
    w = mix(smoothstep(-.03, -.17, position.z), (.16 + .60 * smoothstep(.34, 0., q) + .42 * smoothstep(.22, .55, q)) * smoothstep(1., .72, q) * sin(3.14159 * s), su); if (su > .5) giro = m.w * smoothstep(1., .6, q); onda = mix(.35, 1.05, su); dentro = mix(.008, .0035, su); testa = su > .5; }
  else return;
  // la fodera del cappuccio guarda dall'altra parte, ma al vento va dove va il fuori: coi versi opposti lo attraversava
  float verso = strato > 6.5 && strato < 7.5 && chi.x > 44.5 && chi.x < 49.5 && mod(floor(chi.x + .5), 5.) > .5 ? -1. : 1.;
  if (w < .002) return; vec3 n = normalize(nn) * verso, aria = nostro(vento) + cella(207).xyz, r = t - (testa ? osso(13, int(chi.y + .5), vec3(0., 1.6, 0.)) : osso(0, int(chi.y + .5), vec3(0., .9, 0.))); float f = min(length(aria), 16.), an = strato > 2.5 && strato < 3.5 ? atan(x - .11, position.z) : atan(position.x, position.z);
  vec3 d = m.xyz * w * vec3(1., .5, 1.) + giro * min(w, 1.) * vec3(r.z, 0., -r.x) + aria * w * .0007;
  // al vento l'orlo sbatte: due onde che corrono intorno
  float e = w * onda * min(.0095, .0004 + f * .00085), p1 = an * 4. + ora * (3. + f * .75) + chi.y * 1.7, p2 = an * 7. - ora * (4.5 + f * 1.1) + chi.y, h = e * (sin(p1) + .55 * sin(p2)), dh = e * (4. * cos(p1) + 3.85 * cos(p2));
  if (guscio || calzone) {
    // Componente radiale comune a fodera e faccia esterna. Usare le
    // normali opposte dei due strati qui aprirebbe la cucitura.
    vec3 locale = vec3(position.x - (calzone ? sign(position.x)*.11 : 0.),0.,position.z);
    vec3 radiale = normalize(vec3(dot(a.xyz,locale),dot(b.xyz,locale),dot(c.xyz,locale)) + 1e-7);
    d *= min(1., (calzone ? .009 : .014) / max(length(d),.00001));
    t += d + radiale * max(h, -dentro - dot(d,radiale));
    vec3 tang = vec3(cos(an),0.,-sin(an));
    nn = normalize(n - vec3(dot(a.xyz,tang),dot(b.xyz,tang),dot(c.xyz,tang)) * dh / (calzone ? .09 : .18));
    return;
  }
  float dn = dot(d, n); t += d - n * dn + n * max(dn + h, -dentro); vec3 g = vec3(cos(an), 0., -sin(an)); nn = verso * normalize(n - vec3(dot(a.xyz, g), dot(b.xyz, g), dot(c.xyz, g)) * dh / (strato > 2.5 && strato < 3.5 ? .09 : .18)); }
`,yb={da:.08,largo:.32},bb=(e,t,n,r,i,a,o,s,c,l)=>({d:[e,t],f:[n,r],t:i,p:a,e:o,tinta:s,liv:c,...l}),xb={pedule:{flette:!0,anelli:[bb(-.092,0,.18,.004,.034,.047,.72,3,3,{intacca:.0065,tasselli:1,ponte:.01,taglio:1}),bb(-.097,.01,.188,.013,.038,.051,.72,3,1,{tasselli:1,ponte:.004}),bb(-.098,.026,.19,.026,.039,.052,.72,3,3,{taglio:1}),bb(-.094,.029,.185,.029,.0365,.0495,.74,3,0),bb(-.097,.036,.187,.038,.038,.0505,.76,3,1),bb(-.098,.048,.185,.056,.0385,.05,.78,3,3,{taglio:1}),bb(-.0975,.05,.1835,.058,.0378,.049,.78,0,0,{cuci:1}),bb(-.096,.064,.176,.075,.037,.0465,.82,0,2),bb(-.092,.08,.158,.089,.036,.0435,.86,0,1),bb(-.087,.097,.131,.101,.036,.0405,.9,0,3),bb(-.083,.113,.106,.115,.037,.0395,.94,0,1,{cuci:1}),bb(-.08,.13,.084,.134,.0385,.0395,.97,0,2),bb(-.08,.148,.07,.154,.04,.04,1,0,0),bb(-.082,.166,.062,.173,.0415,.041,1,0,3,{cuci:1,taglio:1}),bb(-.081,.171,.063,.178,.044,.0435,1,1,1),bb(-.082,.184,.064,.19,.0455,.0445,1,1,0),bb(-.08,.197,.061,.202,.044,.043,1,1,3),bb(-.078,.203,.054,.207,.0385,.0375,1,1,1),bb(-.071,.196,.046,.2,.033,.032,1,3,2),bb(-.068,.165,.042,.168,.031,.03,1,3,3)]},scarponi:{anelli:[bb(-.128,0,.188,0,.034,.036,.42,3,3,{ponte:.009,taglio:1}),bb(-.131,.008,.191,.01,.036,.038,.42,3,0,{ponte:.003}),bb(-.13,.021,.19,.021,.0365,.038,.45,3,3,{taglio:1}),bb(-.112,.023,.173,.023,.038,.046,.6,0,1,{taglio:1,vero:1}),bb(-.1145,.027,.1765,.028,.041,.0495,.62,0,0,{vero:1}),bb(-.117,.042,.1805,.042,.044,.0525,.66,0,1,{vero:1}),bb(-.1165,.057,.1775,.054,.0452,.053,.7,0,3,{vero:1}),bb(-.112,.07,.164,.0625,.045,.051,.74,0,1,{vero:1}),bb(-.105,.082,.141,.0685,.0445,.0475,.78,0,1,{vero:1}),bb(-.097,.093,.117,.075,.0445,.0445,.82,0,2,{vero:1}),bb(-.089,.102,.094,.0865,.045,.0435,.86,0,0,{vero:1}),bb(-.081,.11,.077,.101,.0455,.044,.9,0,1,{vero:1}),bb(-.073,.119,.067,.119,.046,.0455,.92,0,3,{taglio:1,vero:1}),bb(-.08,.112,.096,.126,.048,.05,.9,1,1,{collo:.093,tallone:-.077}),bb(-.079,.124,.091,.138,.049,.0505,.9,1,2),bb(-.076,.156,.083,.166,.049,.0495,.92,1,1),bb(-.072,.196,.083,.202,.049,.049,.94,1,2),bb(-.068,.238,.086,.236,.049,.049,.95,1,3),bb(-.065,.25,.086,.246,.048,.048,.95,1,0,{taglio:1}),bb(-.06,.246,.08,.242,.044,.044,.97,3,1),bb(-.06,.262,.082,.254,.045,.045,1,3,2),bb(-.054,.268,.076,.26,.04,.04,1,3,0),bb(-.044,.24,.064,.232,.033,.033,1,3,3)]}};[...Object.keys(xb)];const Sb={tessuto:1024,maschere:512,pelli:1024,filo:4,posti:188},Cb={pelle:0,capelli:5,barba:10,sopra:15,sotto:20,gambe:25,scarponi:30,cappello:35,guanti:40,cappuccio:45,costume:50,viso:55,giaccone:64};new Set(_b);const wb={rilievo:{value:null},masch:{value:null},pelli:{value:null},ossaT:{value:null},tinteT:{value:null},scritte:{value:null},ora:{value:0},vento:{value:new F(.6,0,.4)}},Tb=new Float32Array(224*Sb.posti*4),Eb=new Uint8Array(72*(Sb.posti+h6(72))*4);wb.ossaT.value=Object.assign(new _a(Tb,224,Sb.posti,c,s),{needsUpdate:!0}),wb.tinteT.value=Object.assign(new _a(Eb,72,Sb.posti+h6(72),c,o),{needsUpdate:!0}),Cb.gambe-1,`${Cb.gambe+3}${pv}${u6}${vb}${g6}`,`${u_}${d6}${_6}${S3}${t6}`;const e8=`
  { float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); if (vDis >= 0. ? n > vDis : n < -vDis) discard; if (n > smoothstep(.42, .74, vVia)) discard; }  // chi finisce addosso alla camera si scioglie
 
  int strato = int(vChi.z + .5), tipo = int(vChi.w + .5); copreVia(strato, tipo); bool muso = tipo == 18; if (muso) tipo = 5; vec3 col = vec3(.5); gMetallo = 0.; gRuvido = .75; gOcc = 1.; gVello = 0.; gAlt = 0.; gNorm = vec3(.5, .5, 1.);
  float lont = length(vViewPosition), vic = 1. - smoothstep(5., 11., lont); vec2 mm = vUvp * 1280.;   // sui capi 1 = 1,28 m
  if (strato < 12) gNorm = texture(rilievo, vec3(vUvp, float(strato))).xyz; gOcc = strato == 11 ? 1. : gNorm.z; if (strato < 8) { float cuci = max(smoothstep(.34, .16, gOcc), smoothstep(.72, .92, length(gNorm.xy * 2. - 1.))); gOcc = mix(gOcc, .72, cuci); gNorm.xy = mix(gNorm.xy, vec2(.5), cuci); if (vChi.x > 44.5 && vChi.x < 49.5) { gOcc = .92; gNorm = vec3(.5, .5, 1.); } else if (strato == 1) { gOcc = max(gOcc, .75); gNorm.xy = mix(gNorm.xy, vec2(.5), .45); } else if (tipo != 2 && vCav > -5.) { gOcc = mix(gOcc, 1., .5); gNorm.xy = mix(gNorm.xy, vec2(.5), .60); } else if (tipo == 15) { gOcc = mix(gOcc, 1., .85); gNorm.xy = mix(gNorm.xy, vec2(.5), .92); } } /* il piumino da vicino è cucito dalla sartoria sulla forma della giacca: della sua mappa resta poco */ /* nelle cuciture della mappa non c'è niente di cotto: niente puntini neri */
  bool bagno = strato == 3 && grezza(54.).a > .5 && vRest.y > .60; if (bagno) { gNorm = vec3(.5, .5, 1.); gOcc = 1.; } // i pantaloncini da bagno non hanno le cuciture dei calzoni
  gStoffa = 0.; bool telo = vChi.x > 44.5 && vChi.x < 46.5, sarto = vCav > -5. && !telo;
  if (!gl_FrontFacing && sarto && vCav < 1.05 && strato < 3 && abs(vRest.x) > .13 && abs(vRest.x) < .52 && vRest.y < 1.45 && vRest.y > .97) discard; // a gomito chiuso o ascella tirata un lembo della manica si rovescia: il rovescio non si deve vedere. Sotto le maniche è il dentro della giacca: senza, ci si vedeva attraverso
  if (strato == 13) { // quello che la sartoria cuce sopra: zip, cursori, linguette. x di traverso 0..1, y in millimetri lungo la striscia
    float che = floor(vUvp.x * 8.), x = clamp((fract(vUvp.x * 8.) - .02) / .96, 0., 1.), y = vUvp.y * 2000., a = abs(x - .5); vec4 t0 = tinta(0.), t1 = tinta(1.), t2 = tinta(2.); vec3 fo = davantiPista(vRest.y, int(grezza(59.).w * 255. + .5) - 1, t0.rgb, t1.rgb, tinta(3.).rgb); float px = max(fwidth(y), .001); gStoffa = 1.; if (vChi.x == 25.) { vec4 tg = grezza(29.); int mo = int(tg.w * 255. + .5) - 1; float bo; if (mo < 7) t0.rgb = taglioCalzone(t0.rgb, lin(tg), mo, .0006, bo); }
    if (che < .5) { float den = smoothstep(.135, .125, a), na = smoothstep(.17, .155, a) * (1. - den), pu = smoothstep(.03, .02, abs(a - .33)) * step(.38, fract(y / 3.4)) * (1. - smoothstep(1., 2.4, px)), z = fract(y / 2.6 + step(.5, x) * .5), dn = smoothstep(.12, .24, z) * smoothstep(.88, .76, z), fi = 1. - smoothstep(.7, 1.6, px);
      col = fo * .96; col = mix(col, t2.rgb * .55, na); col = mix(col, mix(t2.rgb * .62, t2.rgb * mix(.28, 1.15, dn), fi), den); col *= 1. + .5 * pu; gOcc = 1. - .55 * na; gAlt = (den * dn * fi * .0006 - pu * .0002) * vic; gRuvido = mix(.82, .42, den); gStoffa = 1. - den; }
    else if (che < 1.5) { col = mix(t2.rgb, vec3(.16), .55); gRuvido = .36; gMetallo = .55; gStoffa = 0.; }
    else if (che >= 3.) { col = tessutoCucito(vUvp, t0.rgb, t1.rgb, t2.rgb, gAlt, gRuvido); gAlt *= vic; }
    else if (y >= 200.) { col = rifinituraTuta(x, y, t0.rgb, t1.rgb, t2.rgb, fo, vChi.x > 24.5 ? 1. : 0., gAlt, gRuvido, gMetallo, gStoffa); gAlt *= vic; }
    else { col = fo * .80; float pu = smoothstep(.018, .010, abs(a - .40)) * step(.38, fract(y / 3.4)) * (1. - smoothstep(1., 2.4, px)); col *= 1. + .7 * pu; gAlt = -pu * .0002 * vic; gRuvido = .8; }
  } else if (tipo == 8) {                                           // la testa: pelle, rasatura, barba, trucco, rossore da freddo
    vec4 v0 = grezza(55.), v1 = grezza(56.); vec3 pe = texture(pelli, vec3(vUvp, floor(v0.x * 4. + .5))).rgb, m = texture(masch, vec3(vUvp, 8.)).rgb; bool occhio = vUvp.x > .2 && vUvp.y > .87, bocca = !occhio && vUvp.y > .615 && vRest.y > 1.55; vec4 t = tinta(0.);
    if (occhio) { col = irideGente(pe, lin(grezza(57.)), vUvp, lont, vCav); gRuvido = .16; gNorm.xy = vec2(.5); }
    else if (bocca) { float smalto = smoothstep(.42, .60, pe.g / max(.01, pe.r)) * smoothstep(.035, .12, pe.r); /* nella foto i denti sono già in ombra: da lei si prende il disegno, non la luce */ col = mix(pe * vec3(1.35, .85, .82), vec3(.76, .69, .58) * mix(.50, 1., smoothstep(.05, .32, pe.r)), smalto); gRuvido = mix(.85, .26, smalto); gOcc = mix(.30, 1., smalto); /* lingua e guance dentro non vedono il cielo: se no diventano grigio-viola */ gDente = smalto; } // i denti stanno nell'ombra delle labbra
    else { pe = mix(PELLE, pe, smoothstep(.004, .075, vRest.y - 1.479 - max(0., .064 - vRest.z) * .34));
      vec2 mz = vec2(abs(vRest.x), vRest.y); float gote = exp(-pow((mz.x - .048) / .024, 2.) - pow((mz.y - 1.646) / .022, 2.)) + .9 * exp(-pow(mz.x / .018, 2.) - pow((mz.y - 1.648) / .017, 2.)) * step(.1, vRest.z) + .8 * smoothstep(.066, .076, mz.x) * step(abs(mz.y - 1.665), .04);
      col = pe * t.rgb * vec3(1.85, 2.9, 3.6); col = mix(col, col * vec3(1.18, .60, .55), clamp(gote, 0., 1.) * v1.y * .55); { /* la fronte è più gialla, il centro del viso più rosso, sotto gli occhi e sulla mandibola più freddo */ float vic2 = smoothstep(.05, .10, vRest.z), fr = smoothstep(1.700, 1.735, mz.y) * vic2, ma = smoothstep(1.625, 1.600, mz.y) * vic2, oc = exp(-pow((mz.x - .034) / .016, 2.) - pow((mz.y - 1.672) / .008, 2.)) * vic2, chz = onde(vRest.xy * 95. + vRest.z * 60.) - .5; col *= mix(vec3(1.), vec3(1.00, 1.03, .93), fr) * mix(vec3(1.), vec3(.93, .97, 1.00), ma) * mix(vec3(1.), vec3(.86, .83, .90), oc) * (1. + chz * vec3(.05, .11, .11)); } vec3 ca = tinta(5.).rgb, ba = tinta(10.).rgb; float rasa = 0., gLabbra = 0., gr = onde(vUvp * 900.) * .5 + onde(vUvp * 430. + 7.) * .5;
      { vec4 fo = grezza(58.); vec3 q = testaModello(vRest, fo); // la testa di donne e bambini torna nelle misure del modello
        float an = abs(degrees(atan(q.x, q.z - .008))), h = attaccatura(an, v1.z), pet = onde(vec2(an * 1.9, q.y * 70.)) * .010 + onde(vec2(an * 5., q.y * 160.)) * .006, d = q.y - h + pet - .008, su = smoothstep(-.004, .010, d) * v1.x * (1. - fo.w * max(.15 + .85 * smoothstep(1.712, 1.742, q.y - pet * 2.), smoothstep(68., 58., an))), pu = caso(floor(vUvp * 1500.)); su *= mix(mix(.35, 1., pu), 1., smoothstep(.45, .9, v1.x)); col = mix(col, mix(ca, col, .3 * fo.w) * mix(.58 + .36 * gr, .8, fo.w), clamp(su, 0., .97)); rasa = su; gOcc *= 1. - .2 * su; }
      vec3 mo = texture(masch, vec3(vUvp, 8.), 4.).rgb; // la maschera sfumata: a grana piena faceva macchie chiare sotto i peli
      float gb = mix(.5, onde(vUvp * 2600.) * .55 + onde(vUvp * 1500. + 7.) * .45, 1. - smoothstep(.2, .7, fwidth(vUvp.x) * 2600.)), pb = clamp(max(mo.g * v0.y, mo.b * v0.z) * 2.1 * (.82 + .24 * gb), 0., .92); col = mix(col, mix(ba * (.70 + .4 * gb), col * .5, .18), pb);
      if (grezza(58.).x > .1 && vRest.z > .05) { vec4 fo = grezza(58.); vec3 qm = testaModello(vRest, fo); float by = qm.y, bx = abs(qm.x), ar = 1.6955 + .0088 * sin(clamp((bx - .012) / .043, 0., 1.) * 2.35) - .0022 * smoothstep(.040, .060, bx), al = .0025 * (1. - .62 * smoothstep(.028, .058, bx)), so = smoothstep(al, al * .25, abs(by - ar)) * smoothstep(.0115, .020, bx) * smoothstep(.0595, .050, bx) * (.62 + .38 * onde(vec2(bx * 1500. - vRest.y * 700., vRest.y * 260.))); col = mix(col, tinta(9.).rgb * .9 + .012, so * .72); } // sotto i peli delle sopracciglia, la loro ombra
      { float du = grezza(58.).x * (1. - step(.9, grezza(58.).y)) * step(.1, vRest.z); if (du > .5) { // il rossetto, ognuna il suo: solo le adulte
        vec2 q = abs(vUvp * 1024. - vec2(512., 413.)); bool giu = vUvp.y * 1024. > 413.; float bo = (giu ? 18.5 : 16.5) * sqrt(max(0., 1. - pow(q.x / 50., 2.2))), la = smoothstep(1.2, -1.2, q.y - bo) * step(q.x, 50.), h = caso(vec2(floor(vChi.y) * 1.7 + 3., 8.)), k = la * mix(.25, .80, caso(vec2(h * 91., 2.)));
        vec3 rs = h < .4 ? vec3(1.02, .60, .66) : h < .7 ? vec3(.92, .38, .42) : vec3(.98, .66, .60); col *= mix(vec3(1.), rs, k); gLabbra = la; } }
      gRuvido = mix(.50, .72, pb); gRuvido = mix(gRuvido, .30, gLabbra); gRuvido = mix(gRuvido, .86, clamp(rasa, 0., 1.)); gRuvido -= .10 * exp(-pow(mz.x / .03, 2.)) * step(1.62, mz.y); vec2 ru = texture(rilievo, vec3(vUvp, 11.)).xy - .5; gNorm.xy += ru * v0.w * 1.5; gAlt = (gr * .00012 + pb * gr * .0006) * vic; col = mix(col, col * vec3(.9, .82, .8), v0.w * .3);
      { vec2 pq = vUvp * 1450.; float fp = 1. - smoothstep(.35, 1., max(fwidth(pq.x), fwidth(pq.y))); if (fp > .01) { vec2 ce = floor(pq), fr = fract(pq) - .5 - (vec2(caso(ce), caso(ce + 5.)) - .5) * .6; float po = smoothstep(.34, .05, length(fr)) * (.35 + .65 * caso(ce + 11.)) * mix(.55, 1.25, exp(-pow((mz.x - .02) / .03, 2.) - pow((mz.y - 1.655) / .035, 2.))), ma = onde(vUvp * 210.); // i pori: più larghi su naso e guance; e le macchioline
        gAlt -= po * .00006 * fp * (1. - pb); col *= 1. - po * .13 * fp; gRuvido += .08 * po * fp; col *= mix(vec3(1.), vec3(1.03, .96, .94), (ma - .5) * 1.2 * fp); } }
      if (lont < 4.3) arcoGente(vUvp, vCav, v0.w, lont, gAlt, gRuvido, gOcc);
    }
  } else if (tipo == 7 || tipo == 9) {
    vec3 t = tinta(0.).rgb; if (tipo == 9) { col = texture(pelli, vec3(vUvp, 3.)).rgb * vec3(.92, .885, .80); float po = versoPolso(); /* verso il polso diventa la pelle del braccio, anche nel rilievo */ col = mix(col, PELLE, po) * t * vec3(1.85, 2.9, 3.6); gRuvido = .55; gNorm = mix(gNorm, vec3(.5, .5, 1.), po); gOcc = mix(gOcc, 1., po); }
    else { gNorm = vec3(.5, .5, 1.); gOcc = 1.; col = PELLE * t * vec3(1.85, 2.9, 3.6); pelleNuda(col, lont); }
  } else if (strato == 12) { // i guanti da vicino (mani-gente.js): h millimetri dal polso, q da -1 palmo a +1 dorso
    vec4 t = tinta(0.), t1 = tinta(1.), t2 = tinta(2.); float h = vUvp.x * 1000. * ${yb.largo.toFixed(2)} - 1000. * ${yb.da.toFixed(2)}, q = vUvp.y * 2. - 1., ph = max(fwidth(h), .01), pq = max(fwidth(q), .001), vi = 1. - smoothstep(.6, 2.2, ph); gNorm = vec3(.5, .5, 1.); gOcc = 1.;
    float n1 = onde(vRest.xy * 90. + vRest.z * 70.), n2 = onde(vec2(vRest.x + vRest.z, vRest.y - vRest.z * .6) * 700.), palmo = smoothstep(.02 + pq, .02 - pq, q) * smoothstep(9., 11., h), cint = smoothstep(-9. - ph, -9. + ph, h) * smoothstep(9. + ph, 9. - ph, h);
    col = t.rgb * (.86 + .22 * n1); gRuvido = .72; gAlt = (n2 - .5) * .0002 * vi; float tr = step(.5, fract(h * .55)) * (1. - palmo); col *= 1. - .07 * tr * vi;
    float dorso = smoothstep(.05, .35, q), nocca = dorso * smoothstep(76., 80., h) * smoothstep(102., 98., h), f = abs(fract((h - 104.) / 11.5) - .5) * 11.5, riga = dorso * smoothstep(104., 106., h) * smoothstep(1.6, .2, f); gAlt -= riga * .0013 * vi; col *= 1. - .4 * riga * vi; gOcc *= 1. - .3 * riga * vi; // imbottitura a salsicciotti sulle dita
    float o1 = min(min(abs(h - 78.), abs(h - 100.)), abs(h - 40.)), solco = dorso * smoothstep(1.5, .2, o1); gAlt += nocca * .0012 * vi - solco * .0010 * vi; col = mix(col, t1.rgb * (.9 + .2 * n1), nocca * .85); col *= 1. - .35 * solco * vi;
    col = mix(col, t1.rgb * (.62 + .3 * n1 + .18 * n2), palmo); gRuvido = mix(gRuvido, .55, palmo); gAlt += palmo * ((n2 - .5) * .0004 + .0004 * sin(h * .55 + 3. * n1) * smoothstep(12., 40., h)) * vi; // palmo di pelle, grinzoso
    float cu = smoothstep(.10, .02, abs(q - .02)) * smoothstep(12., 16., h); gAlt -= cu * .0009 * vi; col *= 1. - .4 * cu * vi; float filo = smoothstep(.05, .0, abs(abs(q - .02) - .16)) * step(.36, fract(h / 3.4)) * smoothstep(12., 16., h); col = mix(col, col * 1.6 + .05, filo * .5 * vi); // la cucitura sul fianco delle dita
    col = mix(col, t2.rgb * (.85 + .2 * n2), cint); gAlt += cint * .0014 * vi; if (h < -9.) { float co = sin(h * 1.7); gAlt += co * .0005 * vi; col *= .86 + .1 * co * vi; } vec3 gN = vRest * 1000.; float br = onde(vec2(gN.x * .11 + gN.z * .05, gN.y * .11 - gN.z * .08)) * .6 + onde(vec2(gN.x * .37 + gN.z * .21, gN.y * .35 - gN.z * .24)) * .4, sa = smoothstep(.60, .74, br) * dorso; col = mix(col, vec3(.80, .85, .91), sa * smoothstep(60., 110., h) * .42); gRuvido = mix(gRuvido, .86, sa * .6); /* briciole di neve sulle nocche */
  } else if (tipo == 10) { // le scarpe (scarpe-gente.js): uvp.x metri lungo l'anello, uvp.y distanza dalla cucitura sul cuoio, luce sotto le leve sullo scafo
    vec4 t = tinta(0.); col = t.rgb; gRuvido = t.a; float k = vChi.x - 30., y = vRest.y, cu = (vUvp.y - .5) * 40., largo = fwidth(vUvp.x * 1000.) + fwidth(vRest.y * 1000.), vi = 1. - smoothstep(.5, 1.6, largo); bool cuoio = tinta(-k).a > .5; gNorm = vec3(.5, .5, 1.); gOcc = clamp(.62 + y * 3.2, .5, 1.);
    float n1 = onde(vRest.xy * 60. + vRest.z * 40.), n2 = onde(vec2(vRest.x + vRest.z * .7, vRest.y - vRest.z * .4) * 420.), usura = onde(vec2(vUvp.x * 26., y * 34. + 3.)) * .65 + onde(vec2(vUvp.x * 71., y * 83.)) * .35; vec2 lc = vec2(abs(vRest.x) - .117, vRest.z + .0145); float w = lc.x * .247 + lc.y * .969, u = lc.x * .969 - lc.y * .247, mmp = max(fwidth(w), fwidth(y)) * 1000., vv = 1. - smoothstep(.5, 1.6, mmp);
    if (k > 3.5) { gMetallo = .9; gRuvido = .30 + .18 * n1; }
    else if (k > 2.5) { gRuvido = .82; col *= .8 + .4 * n1; col += .03 * smoothstep(.55, .9, usura) * step(y, .06); gAlt = n2 * .0003 * vi; } // gomma, grigia dove striscia
    else if (cuoio && k < 1.5) { // cuoio ingrassato: grana, grinze dove il piede si piega, punta e tallone lisi
      float pi = vRest.z * .97 + abs(vRest.x) * .25, gr = exp(-pow((pi - .092) / .030, 2.)) * smoothstep(.055, .085, y) * smoothstep(.135, .10, y), on = sin(pi * 620. + 5. * onde(vRest.xy * 45.)); gAlt = ((n2 - .5) * .0005 + gr * on * .0010) * vi; col *= .80 + .26 * n1 + .16 * n2; col *= 1. - .22 * gr * smoothstep(.2, -.9, on);
      float li = smoothstep(.50, .78, usura) * max(smoothstep(.135, .165, pi), smoothstep(-.085, -.105, vRest.z)) * smoothstep(.10, .06, y); col = mix(col, col * 1.45 + .035, li * .7); gRuvido += .10 * n2 + .12 * li;
      if (k > .5) { gRuvido = .85; gAlt += .0008 * vi * n2; } // il collo imbottito è di feltro
      else { float pu = (w - .146 + u * u * 9. + (y - .07) * .35) * 1000., qu = (w - .062 + (y - .115) * 1.5) * 1000.; if (abs(pu) < abs(cu)) cu = pu; if (abs(u) > .024 && abs(qu) < abs(cu)) cu = qu; gAlt += (smoothstep(-.6, .4, pu) * .0006 + smoothstep(.4, -.6, qu) * step(.024, abs(u)) * .0006) * vv; vi = max(vi, vv); float d1 = abs(abs(cu) - 2.2), filo = smoothstep(.75, .25, d1) * step(.34, fract((abs(cu - pu) < .01 ? u * 1000. : abs(cu - qu) < .01 ? y * 1200. : vUvp.x * 1000.) / 3.8)); gAlt -= .0011 * smoothstep(1.1, .0, abs(cu)) * vi; gAlt += .0005 * filo * vi; col *= 1. - .45 * smoothstep(1.2, .1, abs(cu)) * vi; col = mix(col, col * 1.9 + .06, filo * .75 * vi); } }
    else if (k > 1.5) { gRuvido = cuoio ? .8 : .36; if (cuoio) col *= .78 + .4 * step(.5, fract((vRest.x + vRest.y * 1.7 + vRest.z) * 260.)); }
    else { gRuvido = t.a + .10 * n1; col *= .93 + .10 * n1; // plastica: scanalature dello stampo, la cresta dove il guscio si accavalla, la marca sul fianco
      if (k < .5) gAlt += .0016 * smoothstep(-.0005, .0009, u - .008) * smoothstep(.085, .10, y) * vv;
        // il nome sta sulla campitura del fianco (leve-gente.js), basso e lungo come sullo scarpone di chi gioca
        int id = int(grezza(59.).x * 255. + .5) - 1; if (id >= 0 && u > .0 && y < .11) { vec2 s = scritta(id, vec2(-vRest.x / abs(vRest.x) * w, y), vec2(vRest.x > 0. ? -.012 : .012, .047), .090); float q = smoothstep(.25, .75, max(s.r, s.g)); col = mix(col, dot(t.rgb, vec3(.3, .55, .15)) < .22 ? vec3(.8, .82, .84) : vec3(.015), q); } float gra = smoothstep(.80, .84, onde(vec2(vRest.z * 300. + vRest.y * 900., vRest.y * 60. + vRest.x * 40.))) * smoothstep(.12, .05, y); col = mix(col, col * .7 + .16, gra * .5 * vi); gRuvido += .25 * gra * vi; }
    
  float pxScafo = max(mmp, fwidth(u)*1000.);
  if (!cuoio && vic > .001) {
    float fineScafo = vic * (1.-smoothstep(.54, 1.65, pxScafo));
    float mezzoScafo = vic * (1.-smoothstep(1.7, 5.2, pxScafo));
    float granaScafo = (n2-.5)*fineScafo;
    float venaScafo = n1-.5;
    bool levaScafo = min(vUvp.x,vUvp.y)>.9499;
    if (k < 1.5) {
      // La V del guscio misura lo spazio libero sotto alle leve. Vale
      // uno sulla maglia senza meccanismi. Il gambetto copre lo scafo
      // a caviglia piegata, il bordo basso si appoggia sulla gomma.
      float sottoLeva = (1.-smoothstep(.02,1.,vUvp.y))*vic;
      float attaccoSuola = 1.-smoothstep(.001,.010,abs(y-.026));
      float attaccoCollo = 1.-smoothstep(.001,.013,abs(y-.120-.042*w));
      float giunta = max(attaccoSuola,attaccoCollo)*mezzoScafo;
      float scuro = max(sottoLeva,.56*giunta);
      gOcc *= 1.-.56*scuro;
      // Sul TPU pigmentato opaco la luce si allarga. Sulla costa
      // dell'innesto resta una traccia di sfregamento nella direzione dello sci.
      float puntaScafo = max(smoothstep(.103,.158,w),1.-smoothstep(-.108,-.075,w));
      float bordoScafo = max(puntaScafo,smoothstep(.025,.046,abs(u)));
      float abraso = bordoScafo*(1.-smoothstep(.036,.090,y))*smoothstep(.32,.68,usura);
      float righe = abs(fract(270.*y+15.*w+7.*abs(u)+.19*venaScafo)-.5);
      float graffio = (1.-smoothstep(.015,.14,righe))*abraso*fineScafo;
      vec3 satinato = col*(.95+.072*venaScafo+.052*granaScafo);
      satinato = mix(satinato, vec3(dot(col,vec3(.23,.68,.09))), .047);
      col = mix(col, satinato, vic)*(1.-.38*scuro);
      col = mix(col, col*.68+vec3(.137,.151,.158), graffio*.71);
      float opaco = (k<.5 ? .54 : .61) + .09*venaScafo + .095*granaScafo;
      // Conserva il sovrappiù di ruvidità dei graffi del modello originale.
      float segni = max(0.,gRuvido-t.a-.10*n1);
      gRuvido = mix(gRuvido,opaco+.105*abraso+.10*scuro+segni,vic);
      gAlt += .00013*granaScafo-.00022*graffio-.00035*giunta;
    } else if (k>3.5) {
      // Alluminio satinato lungo la leva, vivo sulle creste. La maschera
      // locale di leve-gente ferma la trama sugli accessori delle nuove maglie.
      float striaScafo = abs(fract(590.*y+34.*w-.08*venaScafo)-.5);
      float filoScafo = (.25-striaScafo)*fineScafo;
      vec3 lega = mix(col,vec3(.46,.51,.56),levaScafo ? .42 : .22);
      col = mix(col,lega,vic)*(1.+.22*filoScafo+.055*granaScafo);
      gMetallo = mix(gMetallo,.76,vic);
      gRuvido = mix(gRuvido,.415+.14*filoScafo+.08*granaScafo,vic);
      gAlt += filoScafo*.00015;
    } else if (k>2.5) {
      // Le tacche si interrompono sul ponte. L'acqua rimane nel fondo
      // dell'intaglio. I punti di presa sul ghiaccio restano più chiari.
      float soletta = 1.-smoothstep(.019,.024,y);
      float luce = smoothstep(.026,.052,abs(w-.011));
      float tagli = abs(fract(56.*w+8.*abs(u))-.5);
      float solco = (1.-smoothstep(.043,.13,tagli))*soletta*luce*mezzoScafo;
      float piede = (1.-smoothstep(.002,.009,y))*luce*vic;
      col *= 1.-.38*solco+.10*granaScafo;
      col += vec3(.022,.024,.026)*piede;
      gOcc *= 1.-.34*solco;
      gRuvido = mix(gRuvido,(levaScafo ? .74 : .86)+.05*granaScafo-.12*solco,vic);
      gAlt += .00023*granaScafo-.00085*solco;
    } else {
      // Fasce in polimero rinforzato e piccoli accenti verniciati.
      float costeScafo = (.25-abs(fract(242.*y+15.*u)-.5))*fineScafo;
      col *= 1.+.18*costeScafo+.065*granaScafo;
      gRuvido = mix(gRuvido,.51+.065*venaScafo+.115*costeScafo,vic);
      gAlt += .0003*costeScafo;
    }
  }

    // La neve pressata si ferma a chiazze sopra la gomma. Le chiazze stanno nello spazio del piede, non lungo l'anello: lì si stiravano in righe.
    float fiocco = onde(vec2(w * 62. + y * 21., u * 74. + y * 83.)) * .62 + onde(vec2(w * 171. - y * 60., u * 160. + y * 214.)) * .38; float sale = smoothstep(.049, .006, y + .034 * (fiocco - .5)) * smoothstep(.56, .69, fiocco) * step(.0015, y); col = mix(col, vec3(.78, .83, .90), sale * .78); gRuvido = mix(gRuvido, .86, sale); gMetallo *= 1. - sale; gAlt += sale * .0006 * vv; if (cuoio) col *= 1. - .25 * smoothstep(.095, .03, y); } // neve attaccata in basso, cuoio bagnato
  else if (tipo == 20) { // le ciocche: undici fili per nastro, ognuno finisce dove vuole; radice in ombra, punte schiarite
    float qx = vUvp.x * 32., se = floor(qx), a = clamp((fract(qx) - .02) / .96, 0., .999), v = clamp((fract(vUvp.y * 16.) - .01) / .98, 0., 1.), gru = floor(vChi.x / 5. + .01), k = vChi.x - gru * 5.; vec3 t = pow(texelFetch(tinteT, ivec2(int(gru * 5. + .5), int(vChi.y + .5)), 0).rgb, vec3(2.2)); t = max(t, vec3(.013, .0105, .009)); // il nero vero non è mai nero
    if (k > .5 && k < 1.5) { col = tinta(0.).rgb * (.7 + .4 * abs(sin(a * 22.))); gRuvido = .8; }
    else {
      // I fasci si aprono leggermente, ogni capello ha una linea curva
      // e il diametro apparente resta filtrato a distanza di gioco.
      float barba = step(1.5, gru);
      float cls = floor(se / 8.), nf = cls < .5 ? 5. : cls < 1.5 ? 12. : cls < 2.5 ? 34. : 64., largo = step(1.5, cls); // i capelli hanno sempre lo stesso spessore: cambia quanti ne porta il nastro
      float fil = a * nf + a * (1. - a) * nf * (.135 * sin(v * (7. + barba * 2.) + se + 2.6 * a) + largo * .05 * sin(v * 13. + a * 9. + se * 2.));
      float id = floor(fil), r = caso(vec2(id + .5, se + .5)), r2 = caso(vec2(se * 3. + 1.5, id + 7.5)), px = max(fwidth(fil), .001), r3 = caso(vec2(floor(fil / 5.) + .5, se + 9.5)), corta = step(floor(vUvp.y * 16.), .5), dett = vic * (1. - smoothstep(.5, 1.4, px));
      // Posto 10–14, barba e baffi. Se un pixel comprende più peli,
      // la variazione segue il fascio invece di saltare da un filo all'altro.
      if (gru == 2.) {
        float media = vic * (1. - dett);
        r = mix(r, .35 + .30 * fract(se * .618), .73 * media);
        r2 = mix(r2, .5, .52 * media);
      }
      // piene in mezzo, a fili solo ai bordi e in punta: niente trasparenze a retino sulla massa
      if (lont < 14.) { float fv = max(fwidth(v), .004), sfr = smoothstep(mix(.55, .22, corta), 1., v), orl = smoothstep(.29, .51, abs(a - .5)), A = clamp((mix(barba > .5 ? .46 + .54 * r : .66 + .34 * r, 1. - .46 * (.35 * r + .65 * r3), largo) - v) / fv + .5, 0., 1.) * clamp((v - mix(mix(.16, .07, corta), .30, step(1.5, gru) * step(gru, 2.5) * step(.5, cls)) * r2) / fv + .5, 0., 1.);
        float mez = (cls < .5 ? .62 : gru > 1.5 && gru < 2.5 ? .34 : .54) - mix(.46, .22, step(1.5, gru) * step(gru, 2.5)) * max(max(sfr, orl * smoothstep(.12, .5, v)), largo * .55 * smoothstep(.10, .45, v)) * (.35 + mix(r2, r3 * .6 + r2 * .6, largo)), buco = (mez - abs(fract(fil) - .5)) / px + .5; A *= mix(mix(1., min(1., 2. * mez), vic), clamp(buco, 0., 1.), dett); if (A < .12) discard; gAlfa = smoothstep(.12, .75, A); }
      col = t * mix(mix(gru > 1.5 && gru < 2.5 ? .72 : cls < .5 ? .74 : .36, .90, corta), 1., smoothstep(.0, .42, v)) * mix(1., .62 + .76 * r, .25 + .75 * dett) * mix(1., .74 + .52 * r3, largo * (.4 + .6 * vic)) * (1. - .30 * dett * pow(abs(fract(fil) - .5) * 2., 2.)) * (.86 + .28 * onde(vec2(fil * .45 * 11. / nf + se, v * 9.))) * (k > 2.5 ? 1.20 : k > 1.5 ? .72 : 1.); col += t * .10 * smoothstep(.55, 1., v); gLuce = (k > 1.5 && k < 2.5 ? .45 : 1.) * smoothstep(.02, .3, v) * (.6 + .8 * r); gRuvido = .68; { float br = texelFetch(ossaT, ivec2(207, int(vChi.y + .5)), 0).w; if (br > .01) { float g = (gru > 1.5 && gru < 2.5 ? 1. : .55 * step(vRest.y, 1.72)) * br * smoothstep(.30, .95, v + .5 * (r - .5) + .35 * (onde(vRest.xy * 90.) - .5)); col = mix(col, vec3(.80, .85, .91), min(.9, g)); gLuce *= 1. - g; } } /* la brina, in punta */ gOcc = mix(mix(.45, .95, corta), 1., smoothstep(0., .5, v)); vec3 fibra = fibraCapelli(a, v, se, dett, barba, nf);
      // Sole lungo il fusto, ombra fredda alle radici. Una componente
      // pigmentata rimane sulle punte anche per le barbe più chiare.
      col *= fibra.x * mix(vec3(1.), mix(vec3(.86, .86, .89), vec3(1.05, 1.02, .98), smoothstep(.08, .95, v)), vic);
      if (gru == 2.) {
        // Le punte canute diffondono la luce su un angolo più ampio.
        // Limita i picchi conservando i rapporti fra i canali della tinta.
        float chiara = smoothstep(.20, .70, dot(t, vec3(.213, .715, .072)));
        float picco = max(col.r, max(col.g, col.b));
        float radice = smoothstep(.02, .30, v), punta = smoothstep(.58, .98, v);
        col *= mix(1., (.78 + .22 * radice) / (1. + .67 * max(0., picco - .40)), vic);
        gLuce *= mix(1., mix(.69, .34, chiara) * (1. - .42 * punta), vic);
        gRuvido += .08 * vic;
        gAlfa *= mix(1., (.60 + .40 * radice) * (1. - .32 * punta), vic);
      }
      if (k > 3.5 && gru == 1.) {
        // La tinta 4 distingue un singolo pelo del sopracciglio. Il
        // riflesso si allarga sulla curva, lontano dalla radice.
        col *= mix(.52, .78, smoothstep(.1, .84, v));
        gRuvido = .76;
        gLuce *= .26;
      }
      gFilo = vec3(fract(fil) - .5 + fibra.y, r - .5 + fibra.z, dett);
    }
  }
  else if (tipo == 6) {
    vec3 m = texture(masch, vec3(vUvp, 7.)).rgb; vec4 t = tinta(0.); float soglia = m.g * .95 + (m.r - .5) * 1.5; if (lont < 14. && soglia < .34) discard; { float cop = grezza(56.).w; if (cop > .2 && cop < .5) { float k = cop > .35 ? 1.24 : 1., cy = 1.55 + (.194 - .004 * cos(atan(vRest.x, vRest.z))) * k; if (abs(vRest.y - cy) < .033 * k) discard; } /* sotto la fascia i capelli stanno schiacciati: escono sopra e sotto, mai attraverso */ if (cop > .5 && vRest.y > (cop > .9 ? 1.650 : 1.705 + .02 * sin(vRest.x * 90.))) discard; } { float an = atan(vRest.x, vRest.z - .01), fi = onde(vec2(an * 95., vRest.y * 16.)) * .6 + onde(vec2(an * 210. + 3., vRest.y * 26.)) * .4; m.r = mix(m.r, clamp(m.r * .55 + fi * .55, 0., 1.), vic); } col = t.rgb * (.20 + 1.55 * m.r * m.r + .15 * m.r) * (.80 + .34 * onde(vRest.xy * 38.)); gRuvido = mix(.62, .46, m.r); gVello = .35; gAlt = m.r * .0022 * vic; gOcc *= .45 + .55 * m.r;
  } else {
    vec3 m = texture(masch, vec3(vUvp, float(min(strato, 7)))).rgb; vec4 t0 = tinta(0.); if (muso) { vec3 q = vec3(abs(vRest.x), vRest.yz); t0 = vec4(lin(grezza(35.)), .95); float be = onde(vRest.xy * 90.) * .16; t0.rgb = mix(t0.rgb, lin(grezza(36.)), max(smoothstep(1.06, .90, length((q - vec3(0., 1.635, .135)) / vec3(.105, .075, .085)) + be), smoothstep(1.05, .85, length((q - vec3(.120, 1.838, .022)) / vec3(.028, .031, .022)) + be))); t0.rgb *= mix(1., .55, smoothstep(1.25, .95, length((q - vec3(.058, 1.735, .143)) / vec3(.026, .030, .03)))); } col = t0.rgb; gRuvido = t0.a; bool capo = strato < 6; if (sarto && strato < 2) m.g = 0.; /* le zip sono cucite davvero */ gStoffa = tipo == 15 ? .62 : 1.; vec4 t1 = tinta(1.), t2 = tinta(2.), t3 = tinta(3.);
    if (tipo == 2) { bool vela = strato == 2 && vUvp.y > ${.978.toFixed(3)}, man = strato == 2 && vUvp.y > .645 && !vela; float ax = abs(vRest.x); /* i quadri girano attorno al busto e alla manica: niente righe che si spalmano sui fianchi */ vec2 q = strato == 2 ? (man ? vec2(atan((ax + vRest.y * .9 - 1.512) / 1.345, vRest.z + .01) * .6366, mix(vRest.y * 11., (vRest.y - ax) * 7.6 + 6.21, smoothstep(.17, .26, ax))) : vec2(atan(vRest.x, vRest.z + .01) * 1.7507, vRest.y * 11.)) : vRest.xy * 11.; if (vela && vUvp.x > .12) q += vec2(.31, .43); /* lo sprone continua i quadri della camicia */ vec2 f = fract(q), g = smoothstep(vec2(.0), vec2(.02), f) * smoothstep(vec2(.52), vec2(.50), f); vec2 sot = smoothstep(vec2(.70), vec2(.71), f) * smoothstep(vec2(.76), vec2(.75), f); float tr = mix(1., .8 + .4 * step(.5, fract((mm.x + mm.y) * .22)), vic); col = mix(col, t1.rgb, .5 * g.x * tr) ; col = mix(col, t1.rgb, .5 * g.y * (1.8 - tr)); col = mix(col, t2.rgb, .6 * max(sot.x, sot.y)); }
    else if (tipo == 3) { bool man = strato == 2 && vUvp.y > .645; float ax = abs(vRest.x), lm = (ax - .21) * .695 - (vRest.y - 1.428) * .703 + vRest.z * .149, y = man ? mix(vRest.y, 1.43 - lm, smoothstep(.0, .075, lm + .012)) : vRest.y; /* sulla manica le fasce girano attorno al braccio; alla cucitura della spalla hanno la quota del busto, così il disegno continua */ float gi = atan((ax + vRest.y * .9 - 1.512) / 1.345, vRest.z + .01 - lm * .149) * .6366; float b1 = step(abs(y - 1.34), .055), b2 = step(abs(y - 1.262), .010) + step(abs(y - 1.418), .010); vec2 q = vec2(man ? gi + .5 : atan(vRest.x, vRest.z + .02) * 1.7, (y - 1.34) / .11 + .5); float n = b1 * norve(q); n = max(n, b2 * step(.5, fract(q.x * 6. + step(.5, fract(y * 100.)) * .5))); float pu = (1. - b1) * step(length(fract(vec2(man ? gi * 3. : atan(vRest.x, vRest.z) * 5.5, y * 24.)) - .5), .11) * step(y, 1.24); col = mix(col, t1.rgb, clamp(n + pu, 0., 1.)); col = mix(col, t2.rgb, b2 * (1. - n)); }
    else if (tipo == 4) { float d = vRest.y + vRest.x * .55; float a = fract(d * 1.9 + .2 * sin(vRest.x * 9.)); col = a < .30 ? t0.rgb : a < .50 ? t1.rgb : a < .62 ? t2.rgb : a < .80 ? t3.rgb : t0.rgb; float z = step(.80, a) * step(.5, fract(vRest.x * 9. + step(.5, fract(vRest.y * 14.)) * .5)); col = mix(col, t2.rgb, z); }
    else if (tipo == 12) { vec2 q = vec2(atan(vRest.x, vRest.z) * 9., vRest.y * 30.); vec2 i = floor(q), f = fract(q) - .5 - (vec2(caso(i), caso(i + 9.)) - .5) * .5; float r = length(f), an = atan(f.y, f.x), fi = smoothstep(.02, -.02, r - .20 - .06 * cos(an * 5.)); col = mix(col, t2.rgb, fi * .9); col = mix(col, vec3(.8, .6, .1), smoothstep(.08, .06, r)); }
    else if (tipo == 13) { vec2 q = vRest.xy * 7. + vRest.z * 3.; float n = onde(q) * .7 + onde(q * 2.3) * .3; col = mix(col, t1.rgb, smoothstep(.50, .52, n)); }
    else if (tipo == 14) { vec2 q = (vRest.xy + vRest.z * .7) * 34.; vec2 i = floor(q), f = fract(q) - .5; float r = length(f + (vec2(caso(i), caso(i + 3.)) - .5) * .4); col = mix(col, t1.rgb, smoothstep(.40, .34, r) * smoothstep(.16, .22, r) * step(.25, caso(i + 5.) + .3 * sin(atan(f.y, f.x) * 3.))); col = mix(col, t2.rgb * .6 + col * .3, smoothstep(.2, .14, r)); }
    else if (tipo == 16) col = mix(col, t1.rgb, step(.5, fract(vRest.y * 9.)));
    if (capo && tipo != 5) { bool dir = strato == 5, mag = strato == 2; if (!mag && !dir && tipo != 4 && tipo != 13 && tipo != 14) col = mix(col, t1.rgb, smoothstep(.4, .6, m.r)); if (dir) { gDir = dirndl(col, t1.rgb, t3.rgb, vic); if (vRest.y > .99) { gNorm.xy = mix(gNorm.xy, vec2(.5), .8); gOcc = mix(gOcc, 1., .7); } } else if (!mag) col = mix(col, t2.rgb, smoothstep(.4, .6, m.g)); if (mag && vUvp.y < ${.978.toFixed(3)} && t3.a > .02 && vRest.y < 1.54 && abs(vRest.x) < .17) { // bretelle di cuoio: dritte davanti col pettorale, incrociate dietro; disegnate sulla forma, quindi col bordo netto
        float ax = abs(vRest.x), asse = vRest.z > .0 ? .088 : mix(.0, .088, clamp((vRest.y - 1.20) / .28, 0., 1.)) + step(vRest.y, 1.20) * (1.20 - vRest.y) * .34, w = max(fwidth(ax), .0004), k = smoothstep(.0175 + w, .0175 - w, abs(ax - asse)), wy = max(fwidth(vRest.y), .0004); if (vRest.z > .0) k = max(k, smoothstep(.019 + wy, .019 - wy, abs(vRest.y - 1.285)) * step(ax, .088));
        float cu = smoothstep(.0145, .0135, abs(ax - asse)) * smoothstep(.0115, .0125, abs(ax - asse)) * vic * step(.4, fract(vRest.y * 170.)); col = mix(col, t3.rgb * (.86 + .22 * onde(vRest.xy * 320.)) * (1. + .5 * cu), k); gRuvido = mix(gRuvido, .5, k); gAlt += k * .0016; } else if (mag && tipo == 2 && m.g > .5) col *= .8; if (strato == 1 && m.b > .5) col = t1.rgb * .7; }
    if (tipo == 1 || tipo == 3 || strato == 7 && tipo == 0 && vChi.x > 34.5 && vChi.x < 39.5) { vec2 q = mm * vec2(.20, .24); float r = abs(fract(q.x) - .5); float h = sqrt(max(0., .25 - r * r)) * (.7 + .3 * sin((q.y + r * 1.4) * 6.283)); gAlt = h * .0016 * vic * step(float(strato), 6.); col *= mix(1., .72 + .62 * h, vic); gRuvido = .92; gVello = .55; }
    else if (tipo == 5) { float n = onde(vUvp * vec2(420., 110.)) * .55 + onde(vUvp * vec2(900., 260.) + 5.) * .45, g = onde(vRest.xy * 46. + vRest.z * 40.); if (strato < 6) { col = mix(col, t1.rgb, smoothstep(.10, .075, length(vec2(vRest.x, (vRest.y - 1.12) * .55))) * step(0., vRest.z) * step(float(strato), 2.)); } col *= mix(.95, .50 + .55 * n + .35 * g, vic * .6 + .4); gAlt = (n * .0020 + g * .003) * vic; gRuvido = .97; gVello = 1.; gNorm.xy = mix(gNorm.xy, vec2(.5), .6); }
    else if (tipo == 11) { float n = onde(mm * .16) * .6 + onde(mm * .45) * .4; col *= .75 + .4 * n; gAlt = n * .0006 * vic; gRuvido = .62 + .2 * n; float ri = strato == 4 ? smoothstep(.0, 1., sin(vUvp.x * 160.) * sin(vUvp.y * 160.)) : 0.; col *= 1. + 0. * ri; if (strato == 4 && vChi.x == 20.) cuoioGente(col, max(fwidth(mm.x), fwidth(mm.y)), vic); }
    else if (tipo == 17) { gRuvido = .95; gVello = .5; float n = onde(vRest.xy * 210. + vRest.z * 170.); col *= .88 + .2 * n; gAlt = n * .0004 * vic; }
    else { // la stoffa liscia: due generi (saia da guscio, nylon stropicciato), sempre opachi; la trama si vede finché sta nei pixel, poi diventa ruvidezza
      vec4 modello = grezza(59.); float tessitura, ge = step(.5, modello.z), pm = max(fwidth(mm.x), fwidth(mm.y)), f1 = 1. - smoothstep(.28, .75, pm), f2 = 1. - smoothstep(1.2, 4., pm), n = onde(mm * .035), me = onde(mm * vec2(.62, .17)) * .5 + onde(mm * vec2(.17, .62) + 9.) * .5, cr = 1. - abs(onde(mm * .062 + 3.) + .5 * onde(mm * .15) - .75) * 1.6, sa = sin((mm.x + mm.y) * 3.6), gq = max(smoothstep(.42, .47, abs(fract(mm.x / 6.) - .5)), smoothstep(.42, .47, abs(fract(mm.y / 6.) - .5)));
      if (tipo == 15) { gAlt = (.00048 * cr * f2 + .00030 * onde(mm * .22)) * vic; gRuvido = .62 + .12 * (me - .5); gVello = .12; tessitura = (.90 + .16 * n) * (1. + sa * .07 * f1) * mix(1., .90 + .2 * me, f2); }
      else { gAlt = (mix(sa * .00006, gq * .00010, ge) * f1 + mix(.00022, .00062, ge) * cr * f2 + .00055 * onde(mm * vec2(.05, .034))) * vic; tessitura = (.90 + .16 * n) * mix(1., .80 + .40 * me, f2 * .8) * (1. + mix(sa * .10, -gq * .13, ge) * f1); gRuvido = clamp(max(gRuvido, mix(.82, .70, ge)) + .10 * (me - .5), .6, .95); gVello = mix(.30, .10, ge); }
      if (strato < 2 && vChi.x == 15. && (tipo == 0 || tipo == 15))
        giaccaNeve(col,t0.rgb,t1.rgb,t3.rgb,int(modello.w*255.+.5)-1,tipo==15,ge>.5,pm,vic,me,cr,smoothstep(.4,.6,m.g));
      if (strato == 2 && vChi.x == 15. && (tipo == 0 || tipo == 2)) { vec4 ca = grezza(19.); int q = int(ca.w * 255. + .5); if (vUvp.y > ${.978.toFixed(3)}) collettoGente(col, vUvp.x > ${.5.toFixed(1)}, pm, vic); else if (q > 0 && q < 4) camiciaGente(col, lin(ca), q, pm, vic, t3.a > .02); }
      if (strato == 3 && vChi.x == 25. && (tipo == 0 || tipo == 4 || tipo == 19)) { vec4 tg = grezza(29.); int mo = tipo == 0 ? int(tg.w * 255. + .5) - 1 : -1; if (mo < 7) calzoniNeve(col, t0.rgb, lin(tg), mo, pm, vic, me); }
      col *= tessitura;
    }
    if (muso) { vec3 q = vec3(abs(vRest.x), vRest.yz); float oc = length((q - vec3(.058, 1.735, .143)) / vec3(.0185, .0225, .0205)), na = length((q - vec3(0., 1.688, .192)) / vec3(.026, .019, .020)), de = max(abs(q.x - .009) / .0085, max(abs(q.y - 1.583) / .026, (.168 - q.z) / .001)); if (oc < 1. || na < 1.) { col = vec3(.012); gRuvido = oc < 1. ? .06 : .32; gAlt = 0.; gVello = 0.; } else if (de < 1.) { col = lin(grezza(39.)); gRuvido = .3; gAlt = 0.; gVello = 0.; } }
    if (strato == 5) gAlt += gDir;
    if (telo && vCav > -5.) { float lu = mix(clamp((vCav * 6. + 7.) / 13., 0., 1.), vChi.x > 45.5 ? .40 : 1., vCopre.z); gOcc *= mix(.35, 1., lu); col *= mix(.55, 1., lu); } if (telo && vic > .01) gAlt += cappuccio(col, vChi.x - 45., tipo == 15, vic);
    // Stoffa prima delle finiture. Il catarifrangente e la stampa
    // del marchio hanno una loro risposta anche al sole basso.
    if ((vChi.x >= 15. && vChi.x <= 25. || vChi.x == 45.) && strato < 6 && tipo != 5) {
      float fondoTela = vChi.x == 25. ? .85 : .80;
      gRuvido = max(gRuvido, tipo == 15 ? .72 : fondoTela);
    }
    if (tipo == 19) { // la divisa: sprone più scuro col filetto rosso, banda rossa e filo catarifrangente su busto e maniche, tasche, grado sul petto, fiamma sulla manica; lungo la gamba la banda larga
      vec3 ro = t2.rgb * (.88 + .22 * onde(mm * .5)); float ax = abs(vRest.x), y = vRest.y;
      if (strato != 13 && int(grezza(59.).x * 255. + .5) == ${f6}) col = mimeticaGente(col, t1.rgb);
      if (strato == 0 && vCav < 1.02) { bool man = vUvp.y > .645, dav = vRest.z > 0. && !man; float lm = (ax - .21) * .695 - (y - 1.428) * .703 + vRest.z * .149, sp = man ? .075 - lm : -1., b = man ? abs(lm - .205) : abs(y - 1.275), pw = max(fwidth(sp), .0003), pb = max(fwidth(b), .0003);
        col = mix(col, t1.rgb * (.9 + .16 * onde(mm * .035)), smoothstep(-pw, pw, sp)); if (!man && y < 1.24) { float fi = abs(vRest.z + .01) - .040; col = mix(col, t1.rgb, smoothstep(pw, -pw, fi) * step(.10, ax)); }
        col = mix(col, ro, smoothstep(.0032 + pw, .0032 - pw, abs(sp))); gAlt += .0008 * smoothstep(.0045, .001, abs(sp)) * vic; col = mix(col, ro, smoothstep(.020 + pb, .020 - pb, b)); float ca = smoothstep(.0050 + pb, .0050 - pb, abs(b - .0275)); col = mix(col, vec3(.47, .50, .53) * (.92 + .16 * step(.5, fract((mm.x + mm.y) * .5))), ca); gRuvido = mix(gRuvido, .34, ca);
        gStoffa *= 1. - ca; gVello *= 1. - ca;
        // Orli ribattuti della banda e punti spezzati. Il passo scompare
        // sotto il pixel, mentre l'orlo continua a ricevere ombra.
        float distanzaFilo = abs(b - .017);
        float orlo = 1. - smoothstep(.00035, .0012 + pb, distanzaFilo);
        float dettaglio = 1. - smoothstep(.0007, .003, pb);
        float punto = orlo * dettaglio * step(.37, fract(mm.x / 3.8));
        gAlt += (.00052 * punto - .0003 * orlo) * vic;
        col = col * (1. - .32 * orlo * dettaglio) + punto * vec3(.085, .019, .018);
        if (dav) { vec2 q = vec2(ax - .112, y - 1.212), d = abs(q) - vec2(.046, .021), e = abs(vec2(ax - .118, y - .905)) - vec2(.052, .024); float f = min(abs(max(d.x, d.y)), abs(max(e.x, e.y))), g = min(max(d.x, d.y), max(e.x, e.y)); col *= 1. - .45 * smoothstep(.0022, .0006, f); gAlt += .0011 * smoothstep(.001, -.0015, g) * vic; col = mix(col, col * 1.6 + .02, smoothstep(.0009, .0004, abs(g + .0045)) * step(.4, fract((mm.x + mm.y) / 3.4)) * (1. - smoothstep(.8, 2., max(fwidth(mm.x), fwidth(mm.y)))));
          vec2 gr = (vRest.xy - vec2(-.090, 1.352)) / vec2(.021, .030); float m1 = max(abs(gr.x), abs(gr.y)), gw = max(fwidth(gr.x), fwidth(gr.y)); if (m1 < 1.1) { int n = int(grezza(59.).w * 255. + .5); vec3 c = t1.rgb * .6; float v = (gr.y - .62 + abs(gr.x) * .42) / -.34, k = step(0., v) * step(v, float(n)) * step(abs(gr.x), .68) * smoothstep(.30, .20, abs(fract(v) - .42)); c = mix(c, vec3(.74, .75, .77), k); c = mix(c, ro, smoothstep(.86 - gw, .86, m1)); col = mix(col, c, smoothstep(1. + gw, 1. - gw, m1)); gAlt += .0010 * smoothstep(1.05, .95, m1) * vic; } }
        if (man && (ax - .21) * .703 + (y - 1.428) * .695 > .0) { vec2 s = scritta(${n0.indexOf(`fiamma`)}, vec2(-vRest.z * sign(vRest.x), -lm), vec2(0., -.130), .52); float k = smoothstep(.25, .75, s.r); col = mix(col, vec3(.78, .79, .80), k); col = mix(col, ro, smoothstep(.25, .75, s.g) * (1. - k)); } }
      else if (strato == 3 && vCav < 1.02) { float b = abs(vRest.z + .012), pb = max(fwidth(b), .0003); float gi = smoothstep(.022, .0, abs(y - .50) - .085) * step(.0, vRest.z); col = mix(col, t1.rgb * .8, gi * .8); col = mix(col, ro, smoothstep(.021 + pb, .021 - pb, b) * step(.13, ax)); }  if ((strato == 0 || strato == 3) && vCav < 1.02) divisaGente(col, strato, max(fwidth(mm.x), fwidth(mm.y)), vic); }
    if ((strato == 0 || strato == 1 || strato == 3) && (tipo == 0 || tipo == 15 || tipo == 19)) { ivec4 mk = ivec4(grezza(59.) * 255. + .5); if (mk.x > 0) { int id = mk.x - 1; vec2 s = vec2(0.); float dav = step(0., vRest.z), ax = abs(vRest.x); // il marchio: piccolo sul petto a sinistra, fra le scapole, sulla coscia
      if (tipo != 19) { if (strato < 3) s = ax > .235 ? vec2(0.) : dav > .5 ? scritta(id, vRest.xy, vec2(.079, tipo == 15 ? 1.376 : 1.351), .116) : mk.y > 0 ? scritta(id, vec2(-vRest.x, vRest.y), mk.y > 2 ? vec2(0., 1.36) : mk.y > 1 ? vec2(0., 1.205) : vec2(0., 1.415), mk.y > 2 ? .40 : .24) : vec2(0.); else if (dav > .5) s = scritta(id, vec2(-vRest.y, vRest.x), vec2(-.70, .125), .13); }
      else if (strato == 0) s = ax > .235 ? vec2(0.) : dav > .5 ? scritta(id, vRest.xy, vec2(.092, 1.352), .135) : scritta(id, vec2(-vRest.x, vRest.y), vec2(0., 1.362), .40);
      float lu = dot(mix(t0.rgb, t1.rgb, strato < 2 ? smoothstep(.4, .6, m.r) : 0.), vec3(.3, .55, .15)); vec3 in_ = tipo == 19 || lu < .22 ? vec3(.80, .82, .84) : vec3(.012, .013, .016); float k = smoothstep(.25, .75, s.r); col = mix(col, in_, k); col = mix(col, tipo == 19 ? vec3(.5, .01, .02) : in_, smoothstep(.25, .75, s.g) * (1. - k)); gRuvido = mix(gRuvido, .42, k); gStoffa *= 1. - .65 * k; gAlt += k * .0003 * vic; } }
    if (sarto) { // nelle valli delle pieghe è più scuro e più pieno, sui dossi la stoffa è consumata; gli orli hanno due cuciture; dentro c'è la fodera
      float va = clamp(vCav, 0., 1.), ds = clamp(-vCav, 0., 1.), lu = dot(col, vec3(.3, .55, .15)); col = mix(col, max(vec3(0.), mix(vec3(lu), col, 1.04)) * .70, va * .75); col = mix(col, mix(vec3(lu), col, .86) * 1.13 + .006, ds * .7); gOcc *= 1. - .45 * va;
      if (strato == 0 || strato == 3) { vec2 w = strato == 0 ? vec2(57., 1222.) : vec2(52., -99.); float q = min(min(abs(mm.y - w.x), abs(mm.y - w.x - 5.)), min(abs(mm.y - w.y), abs(mm.y - w.y + 5.))), pw = max(fwidth(mm.y), .001), c1 = smoothstep(.75 + pw * .5, .35, q) * step(.36, fract(mm.x / 3.6)) * (1. - smoothstep(.9, 2.2, max(pw, fwidth(mm.x)))); col = mix(col, col * 1.5 + .02, c1 * .8); gAlt -= smoothstep(2.4, .4, q) * .00035 * vic; }
      if (vCav > 1.05) { col = mix(col, mix(vec3(lu), col, .5) * .5 + .012, smoothstep(1.05, 1.12, vCav)); gRuvido = .7; } }
    float vip = 1. - smoothstep(20., 38., lont); if (vip > .01 && strato < 6 && tipo != 5) { float h = viva(strato, tipo == 15 ? 1.8 : strato == 2 ? 1.4 : 1.); gAlt += h * vip; float va = clamp(-h * 170., 0., 1.) * vip; col *= 1. - .30 * va; gOcc *= 1. - .40 * va; }
    if (strato < 6 && strato != 2) { float bag = smoothstep(.34, .10, vRest.y); col = mix(col, col * .62 + vec3(.05), bag * (.35 + .4 * onde(mm * .03))); }   // l'orlo dei calzoni bagnato di neve sporca
  }
  if ((vChi.x > 14.5 && vChi.x < 29.5 || vChi.x > 44.5 && vChi.x < 49.5) && gMetallo < .1 && (strato < 6 || strato == 13 || strato == 7) && tipo != 5 && tipo != 20) { // luce-stoffa.js
    // drappo.js: come cade la stoffa; sui calzoni già scolpiti solo un accenno, alla giacca solo quando la maglia non ha già le sue pieghe
    bool cucita = strato == 13 && vChi.x > ${Cb.gambe-1}.5 && vChi.x < ${Cb.gambe+3}.5, gamba = strato == 3 || cucita; float cala = 1. - smoothstep(20., 38., lont);
    if (cucita && cala > .01) { float h = viva(3, 1.) * cala, va = clamp(-h * 170., 0., 1.); gAlt += h; col *= 1. - .30 * va; gOcc *= 1. - .40 * va; } // toppe e ghette fanno le stesse pieghe della tela
    if (gamba && !sarto) { // la ghetta antitaglio, che da vicino è cucita sopra: più alta all'interno
      float t = clamp((.895 - vRest.y) / .8, 0., 1.); vec2 q = vec2(.088 + .029 * t - abs(vRest.x), vRest.z); float su = .239 + .067 * clamp(q.x / (length(q) + 1e-4) * 2. - .23, 0., 1.), pw = max(fwidth(vRest.y), .0008);
      col = mix(col, mix(vec3(.029, .033, .042), tinta(0.).rgb, .12), smoothstep(su + pw, su - pw, vRest.y) * smoothstep(.153 - pw, .153 + pw, vRest.y)); }
    if (cala > .01 && (gamba || strato < 2 && tipo == 0 && !sarto)) { float h = (gamba ? cadeCalzone(vRest) * (sarto ? .16 : strato == 13 ? .75 : 1.) : cadeGiacca(vRest)) * cala, va = clamp(-h * 200., 0., 1.); gAlt += h; col *= 1. - .34 * va + .10 * clamp(h * 300., 0., 1.); gOcc *= 1. - .35 * va; }
    // sul filo scuro la piega si vede dai dossi, dove la fibra sfregata sparge luce
    if (sarto && vCav < 1.02) { float mx = max(col.r, max(col.g, col.b)), nero = 1. - smoothstep(.04, .26, mx); col = col * (1. + .9 * nero * max(0., -vCav)) + nero * (.030 * smoothstep(-.10, -.75, vCav) - .010 * smoothstep(.1, .7, vCav)) * vec3(.94, .98, 1.08); gVello = mix(gVello, max(gVello, .55), nero); }
    if (bagno) elastico(col); col = telaVera(col); }
  if (tipo >= 7 && tipo <= 9) col = mix(col, vec3(dot(col, vec3(.3, .55, .15))), .16);   // la luce fredda della neve toglie un po' d'arancio alla pelle
${v6}  col *= mix(1., gOcc, .35); diffuseColor.rgb = col; diffuseColor.a = gAlfa;
`,t8=(e,t)=>{let n=e8.indexOf(e),r=e8.indexOf(t,n+1);if(n<0||r<0)throw Error(`ripiego della gente: non trovo `+(n<0?e:t));return e8.slice(n,r)};e8.slice(0,e8.indexOf(`  if (strato == 13) {`))+``+t8(`      { vec4 fo = grezza(58.); vec3 q = testaModello`,`      { float du = grezza(58.).x`)+t8(`  else if (tipo == 20) {`,`  else if (tipo == 6) {`)+C3(e8)+e8.slice(e8.lastIndexOf(v6)),new L,new it,new I,new F,new F,new L,new ro,new it,new Tr(new F,1.6),new F,new it,new F,new P,new F,new F(0,1,0),new P,new P;const n8={lucido:[.15,.34,0,1,!0],metallo:[.6,.42,1,1],opaco:[0,.88,6,1],cemento:[0,.9,2,1],intonaco:[0,.92,8,1],legno:[0,.86,3,1],asse:[0,.86,3,0],lucidoD:[.15,.34,0,0,!0],metalloD:[.6,.42,1,0],opacoD:[0,.88,6,0],cementoD:[0,.9,2,0],sasso:[0,1,4,1],roccia:[0,1,4,1],manto:[0,.93,9,0],luce:[0,.6,5,0],acqua:[.3,.14,6,0],stoffa:[0,.75,7,1,!0]};for(let e of[`lucido`,`metallo`,`opaco`,`cemento`,`legno`,`intonaco`,`stoffa`]){let[t,n,r,,i]=n8[e];n8[e+`S`]=[t,n,r+.25,0,i]}n8.lucidoL=[.15,.34,.375,1,!0];const r8=new F,i8=e=>{let t=Math.sin(e*91.7+4.1)*43758.5453;return t-Math.floor(t)};let a8=0;function o8(e,t,n=1,r=null){let[i,a,o,s]=n8[t],c=e.attributes.position.count,l=new Uint8Array(c*4),u=new Int8Array(c*4),d=Math.round((i8(++a8)*2-1)*127);r8.set(+(n===0),+(n===1),+(n===2)),r&&r8.applyQuaternion(r);for(let e=0;e<c*4;e+=4)l[e]=i*255,l[e+1]=a*255,l[e+2]=o*16,l[e+3]=s*255,u[e]=r8.x*127,u[e+1]=r8.y*127,u[e+2]=r8.z*127,u[e+3]=d;return e.setAttribute(`mat`,new R(l,4,!0)),e.setAttribute(`fibra`,new R(u,4,!0)),t===`sasso`&&e.computeVertexNormals(),e}const s8=/* @__PURE__ */ new Map;function c8(e=!1,t=!1){let n=`${e}${t}`;if(s8.has(n))return s8.get(n);let r=new bl({vertexColors:!0,side:e?2:0,shadowSide:e?1:null});return r.onBeforeCompile=e=>{wf(e),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
      attribute vec4 mat, fibra, bordo; flat varying vec4 vMat; varying vec4 vFib, vBor; varying vec3 vNm, vPm;${t?` attribute float ao; varying float vAO;`:``}`).replace(`#include <project_vertex>`,`#include <project_vertex>
        vMat=mat; vBor=bordo${t?`*64.`:``}; vFib=vec4(mat3(modelMatrix)*fibra.xyz,fibra.w); vNm=normalize(mat3(modelMatrix)*objectNormal); vPm=(modelMatrix*vec4(transformed,1.)).xyz;${t?` vAO=ao;`:``}`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
      flat varying vec4 vMat; varying vec4 vFib, vBor; varying vec3 vNm, vPm;${t?` varying float vAO;`:``}
      float ih(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      float in3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(ih(i),ih(i+vec3(1,0,0)),f.x),mix(ih(i+vec3(0,1,0)),ih(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(ih(i+vec3(0,0,1)),ih(i+vec3(1,0,1)),f.x),mix(ih(i+vec3(0,1,1)),ih(i+vec3(1,1,1)),f.x),f.y),f.z); }
      #define DI_LEGNO (gen==3)${Tf}
  #ifndef DI_LEGNO
  #define DI_LEGNO false
  #endif
  uniform vec4 uArsi[12]; uniform vec2 uArsiK[12]; uniform int uArsiN; vec3 arsoLuce=vec3(0.);`).replace(`#include <color_fragment>`,`#include <color_fragment>
        // ogni genere sceglie dove leggere le stesse poche macchie (A colature, B grana fine, C chiazze, T storture): un programma corto si prepara in fretta
        int gen=int(vMat.z*255./16.+.5); float su=dot(vNm,cameraPosition-vPm)<0.?-vNm.y:vNm.y, lontan=length(vViewPosition), fine=1.-smoothstep(9.,34.,lontan), ruvida=0., muro=1.-smoothstep(.35,.8,abs(vNm.y)), incava=0., storce=0.;
        vec3 f=normalize(vFib.xyz+1e-4), q=vPm-f*dot(vPm,f)*.955, pA=vPm*vec3(5.,1.1,5.), pB=vPm*21., pC=vPm*.42+5., pT=vPm*1.15, storta=vec3(0.);
        if(gen==0){ pA=vPm*vec3(6.3,.55,6.3); storce=.05*step(lontan,60.); }
        else if(gen==2||gen==8){ pA=vPm*vec3(3.4,.22,3.4); pB=vPm*58.; pT=vPm*19.; storce=(gen==2?.2:.34)*fine; }
        else if(gen==3){ pA=q*9.+vFib.w*17.; pB=q*34.+vFib.w*40.; pC=q*2.+vFib.w*9.; pT=q*31.+vFib.w*23.; storce=.34*fine; }
        else if(gen==4){ pB=vPm*vec3(9.,31.,9.); pC=vPm*3.3; pT=vPm*9.; storce=.9*fine; } else if(gen==9){ pA=vPm*2.1; pB=vPm*95.; pC=vPm*.33+3.; pT=vPm*85.; storce=.5*fine; } else if(gen==7){ pA=vPm*vec3(5.,1.6,5.); pT=vPm*3.; storce=.3; }
        float macchia=in3(vPm*.9), grana=in3(vPm*6.), nA=in3(pA), nB=in3(pB), nC=in3(pC), posata=smoothstep(.8,.95,su+.22*(in3(vPm*2.4)-.5))*vMat.w;
        if(storce>.004) storta=(vec3(in3(pT),in3(pT.zxy+7.),in3(pT.yzx+13.))-.5)*storce;
        diffuseColor.rgb*=.9+.14*macchia+.07*grana;
        // gli spigoli vivi (spigoli.js): smussati nella luce, e consumati a morsi dove si toccano. Da lontano lo smusso resta largo un punto dello schermo.
        float haBordo=step(1e-4,vBor.x+vBor.y+vBor.z), vicinoB=min(min(vBor.x,vBor.y),min(vBor.z,vBor.w)), raggio=(gen==3?.009:gen==2||gen==8?.014:gen==4?.02:.0055)+.0011*lontan, consumo=0., graffio=0.;
        vec4 smussa=haBordo*(1.-smoothstep(vec4(0.),vec4(raggio),vBor))*(1.-smoothstep(22.,46.,lontan));
        if(haBordo>.5&&fine>.01){ float morso=.35*nB+.65*in3(vPm*47.); consumo=(1.-smoothstep(0.,.003+.022*morso*morso*smoothstep(.35,.75,grana*.5+macchia*.5),vicinoB))*fine*smoothstep(.36,.62,morso+.22*macchia)*smoothstep(.025,.07,min(vBor.x+vBor.z,vBor.y+vBor.w)); }
        if(gen==0){ // vernice: lo sporco cola dagli spigoli, le lamiere non sono mai tese del tutto
          float velo=smoothstep(.35,.95,macchia)*.5+smoothstep(.56,.92,nA)*muro; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.6+vec3(.075,.07,.062),velo*.05)*(1.+.05*vFib.w); ruvida=velo*.10+(grana-.5)*.06;
          if(lontan<9.){ // da vicino: graffi sottili in tutti i versi, aloni di mani e guanti, buccia d'arancia
            vec3 g1=vec3(dot(vPm,vec3(.62,.31,.72)),dot(vPm,vec3(-.55,.83,.12)),dot(vPm,vec3(-.56,-.47,.68))); float presso=1.-smoothstep(4.,9.,lontan);
            graffio=smoothstep(.80,.90,in3(g1*vec3(11.,420.,11.)))*smoothstep(.62,.8,in3(g1*2.7))*presso; graffio=max(graffio,smoothstep(.82,.92,in3(g1.yzx*vec3(15.,15.,380.)))*smoothstep(.62,.8,in3(g1*2.1+4.))*presso);
            float mani=smoothstep(.5,.8,in3(vPm*13.))*smoothstep(.45,.75,macchia); ruvida+=mani*.14*presso+graffio*.22; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.84+.06,graffio*.5);
            storta+=(vec3(in3(vPm*160.),in3(vPm*160.+9.),in3(vPm*160.+17.))-.5)*.035*presso; }
          diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.30,.29,.28),vec3(.52,.54,.56),grana),consumo*.8); ruvida+=consumo*.12;
        } else if(gen==1){ // zinco: i fiori della zincatura e un po' di ossido bianco
          vec3 sb=vPm*74.+.9*nB; float fiore=.6*ih(floor(vec3(dot(sb,vec3(.8,.36,.48)),dot(sb,vec3(-.52,.81,.27)),dot(sb,vec3(-.29,-.46,.84)))))+.4*ih(floor(vec3(dot(sb,vec3(.33,.9,-.28)),dot(sb,vec3(.71,-.05,.7)),dot(sb,vec3(.62,-.43,-.66)))*.8)+9.), oss=smoothstep(.6,.86,nA); fiore=mix(fiore,nB,.45); diffuseColor.rgb*=1.+(fiore-.5)*.10*fine+.05*vFib.w; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.75,.78),consumo*.6); ruvida=-consumo*.16; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.72+vec3(.1,.098,.09),oss*.20); ruvida+=(fiore-.5)*.16*fine+oss*.22;
        } else if(gen==2||gen==8){ // calcestruzzo (con le tavole del cassero) e intonaco
          float tav=vPm.y*5.4, asse=ih(vec3(floor(tav),7.,3.)), giunto=smoothstep(.93,1.,abs(fract(tav)*2.-1.)), cola=smoothstep(.55,.95,nA)*muro, cls=gen==2?1.:.35, pori=smoothstep(.80,.88,in3(vPm*132.))*smoothstep(.45,.7,nB)*(1.-smoothstep(2.5,8.,lontan))*.7*cls, vena=(in3(vec3(vPm.x*5.,vPm.y*76.,vPm.z*5.)+asse*31.)-.5)*fine*muro; // bolle piccole e rade, e la vena delle tavole rimasta stampata
          diffuseColor.rgb*=1.+cls*(muro*((asse-.5)*.17-giunto*.24*fine+vena*.13)+(nC-.5)*.18)-.16*pori; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.5,.49,.47),cola*(gen==2?.26:.08)); ruvida=-.08*cola; incava=max(pori,consumo*.55);
        } else if(gen==3){ // legno: venature lungo la tavola, un tono per ognuna, ingrigito dal sole
          float vena=mix(.5,nB,fine)*.6+nA*.4, sole=smoothstep(.25,.95,nC); diffuseColor.rgb*=(1.+.24*vFib.w)*(.62+.76*vena); float l=dot(diffuseColor.rgb,vec3(.3,.5,.2));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l*1.08,l*1.04,l*.98),sole*.36); ruvida=(.5-vena)*.2; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.25+vec3(.05,.04,.03),consumo*.7); incava=smoothstep(.42,.2,vena)*fine*.6; storta=cross(f,vNm)*storta.x;
        } else if(gen==4){ // roccia: strati, crepe scure, licheni, e il piede bagnato dal torrente
          float strato=mix(.5,nB,fine), crepa=1.-smoothstep(.0,.07,abs(nC-.5)), da_=1.-smoothstep(1.5,7.,lontan), cristalli=da_>.01?mix(.5,in3(vPm*88.)*.55+in3(vPm*231.)*.45,da_):.5, lichene=smoothstep(.62,.72,nC*.6+in3(vPm*17.)*.4+(cristalli-.5)*.42)*smoothstep(-.2,.5,vNm.y);
          diffuseColor.rgb*=.52+.96*cristalli; diffuseColor.rgb+=.16*smoothstep(.70,.80,cristalli)*da_; // la grana del granito e la mica che luccica: solo a portata di mano
          diffuseColor.rgb*=(.55+.5*grana+.35*strato)*(1.+.25*vFib.w); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.43,.34),lichene*.5); incava=max(crepa*smoothstep(.45,.7,grana)*.6*fine,smoothstep(.34,.24,cristalli)*.7); ruvida=-.32*smoothstep(.45,.75,macchia)*(1.-lichene);
        } else if(gen==9){ // asfalto spazzato: la ghiaia nel bitume, le chiazze bagnate dal sale, i rattoppi, un velo di neve nei bassi
          float sasso=mix(.5,nB,1.-smoothstep(2.,14.,lontan)), bagna=smoothstep(.50,.62,nA*.45+nC*.55), velo=smoothstep(.60,.80,nC*.4+nA*.3+in3(vPm*7.)*.3)*(1.-bagna);
          diffuseColor.rgb*=(.62+.62*sasso)*(1.-.36*bagna); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.70,.76),velo*.42); ruvida=-.70*bagna*(.6+.4*(1.-sasso)); storta*=1.-.85*bagna;
        }
        else if(gen==7) diffuseColor.rgb*=.86+.28*nA;
        else if(gen==6){ ruvida=(grana-.5)*.14; diffuseColor.rgb+=.05*consumo; diffuseColor.rgb+=.025*smoothstep(.5,.9,macchia); }
        diffuseColor.rgb*=1.-.45*incava; vec3 nPosata=vNm; if(posata>.01){ vec3 tinta_; nPosata=neveSopra(vPm,su*vNm.y<0.?-vNm:vNm,lontan,tinta_); diffuseColor.rgb=mix(diffuseColor.rgb,tinta_,posata); }
        ${t?`if(gen!=5){ // negli angoli chiusi si ferma lo sporco che nessuno arriva a pulire
          float chiuso=smoothstep(.82,.42,vAO+.24*(grana-.5)); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.58,.55,.50),chiuso*(1.-posata)*.20); ruvida+=chiuso*.08; diffuseColor.rgb*=vAO; }`:``}
        
  if(uArsiN>0){ float sm=0., vivo=0., scalda=0.;
    for(int i=0;i<12;i++){ if(i>=uArsiN) break; vec3 dd=vPm-uArsi[i].xyz; float lr=uArsi[i].w, l2=1.-length(dd)/(lr*2.4); if(l2<=0.) continue; scalda+=l2*l2*uArsiK[i].y; dd.y*=dd.y>0.?.6:1.3; float d=1.-length(dd)/lr; if(d<=0.) continue; sm=max(sm,d*uArsiK[i].x); vivo=max(vivo,d*uArsiK[i].y); } // il fumo lecca verso l'alto
    vec3 pulito=diffuseColor.rgb;
    if(sm>0.){ float a1=in3(vPm*1.9+3.), a2=in3(vPm*7.3), a3=in3(vPm*34.), q=sm*2.1+(a1-.5)*.85+(a2-.5)*.4+(in3(vec3(vPm.x*5.,vPm.y*.8,vPm.z*5.))-.5)*.35, velo=smoothstep(.1,1.,q);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33)))*vec3(1.,.93,.86),velo*.6)*mix(1.,.13+.12*a3,velo);
      if(DI_LEGNO){ float nero=smoothstep(.62,1.02,q), rada=smoothstep(.42,.66,in3(vPm*2.7+21.)), crepa; { bool fianco=abs(vNm.x)>abs(vNm.z), piano=abs(vNm.y)>.7; vec2 sq=vec2(fianco?vPm.z:vPm.x, piano?vPm.z*.6:vPm.y); vec2 g_=sq*vec2(27.,10.)+(vec2(a2,in3(vPm*7.3+9.))-.5)*1.5; g_.y+=fract(sin(floor(g_.x)*12.99)*43758.5); vec2 l_=abs(fract(g_)-.5), m_=abs(fract(g_*vec2(2.,3.)+.3)-.5); crepa=max(smoothstep(.37,.49,max(l_.x,l_.y)),.45*smoothstep(.42,.49,max(m_.x,m_.y))); } float cenere=smoothstep(.62,.86,in3(vPm*5.1+9.))*smoothstep(.9,1.5,q);
        vec3 carbone=mix(vec3(.026,.023,.021),vec3(.075,.07,.066),a3*(1.-crepa)); carbone=mix(carbone,vec3(.36,.35,.33)*(.7+.6*a3),cenere*.55)*(1.-.75*crepa); diffuseColor.rgb=mix(diffuseColor.rgb,carbone,nero);
        float orlo=smoothstep(.56,.70,q)*(1.-smoothstep(.72,.86,q)), brace=vivo*rada*(.35+.65*a2); arsoLuce+=brace*(vec3(1.,.16,.012)*(crepa*nero*(1.-cenere)*.75+orlo*.34)+vec3(1.,.42,.08)*crepa*orlo*.9); } // braci a chiazze, non una rete
    }
    arsoLuce+=pulito*vec3(1.,.36,.08)*min(scalda,1.6)*1.15*(1.-.7*smoothstep(.1,1.,sm*2.)); // il fuoco vicino fa luce sul muro
  }`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
roughnessFactor=mix(clamp(vMat.y+ruvida+.16*(macchia-.5),.05,1.),.93,posata);`).replace(`#include <metalnessmap_fragment>`,`#include <metalnessmap_fragment>
metalnessFactor=vMat.x*(1.-posata);`).replace(`#include <opaque_fragment>`,Ef(`posata`,`vPm`,`length(vViewPosition)`)+`
        #ifdef USE_FOG
        if(uGiorno.w>.01){ float acceso=fract(vMat.z*255./16.+.01); if(acceso>.32) outgoingLight+=mix(vec3(.46,.42,.35),diffuseColor.rgb*.62,smoothstep(.09,.14,dot(diffuseColor.rgb,vec3(.21,.72,.07))))*(1.-posata)*uGiorno.w; /* le lettere scure di sera diventano bianche, come le insegne giorno-notte */ else if(acceso>.15) outgoingLight+=diffuseColor.rgb*vec3(1.,.76,.47)*(.30+.16*su)*uGiorno.w; } // la stanza accesa: più chiaro quello che guarda le lampade
        #endif
        #include <opaque_fragment>`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
        normal=normalize(normal+(viewMatrix*vec4(storta*(1.-posata),0.)).xyz); if(posata>.01) normal=normalize(mix(normal,(viewMatrix*vec4(nPosata,0.)).xyz,posata));
        { float s=dot(smussa,vec4(1.)); if(s>.002){ // verso il bordo la normale si apre: è il filo di luce che hanno tutti gli spigoli veri
          vec3 dx=dFdx(-vViewPosition), dy=dFdy(-vViewPosition), Nf=normalize(cross(dx,dy)), R1=cross(dy,Nf), R2=cross(Nf,dx); float D=dot(dx,R1);
          vec3 G=(dot(smussa,dFdx(vBor))*R1+dot(smussa,dFdy(vBor))*R2)/(abs(D)>1e-12?D:1.); float g=length(G); normal=normalize(normal-G/max(1.,g)*.95*min(1.,s)); } }`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
if(gen==5) totalEmissiveRadiance+=vec3(1.,.76,.42)*1.5;`),function(e){Object.assign(e.uniforms,bp),e.fragmentShader=e.fragmentShader.replace(`#include <emissivemap_fragment>`,()=>`#include <emissivemap_fragment>
totalEmissiveRadiance+=arsoLuce;`)}(e)},r.customProgramCacheKey=()=>`corpo`+t,r.userData.inverno=t=>c8(e,t),s8.set(n,r),r}new F(0,1,0),new it,new P,new mt,new F,new F(1,1,1);const l8=Math.PI,u8=e=>new bl({vertexColors:!0,...e}),d8={vetro:u8({metalness:.85,roughness:.08,envMapIntensity:1.7,side:2}),cristallo:u8({metalness:.4,roughness:.05,transparent:!0,opacity:.32,side:2,depthWrite:!1})};d8.fume=lv({vertexColors:!0,metalness:.4,roughness:.05,opacity:.66,envMapIntensity:1.5}),d8.cupola=lv({vertexColors:!0,metalness:.55,roughness:.06,opacity:.4,envMapIntensity:1.6}),d8.salone=lv({vertexColors:!0,side:0,metalness:.48,roughness:.085,opacity:.31,envMapIntensity:1.35}),d8.vetro.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vPst, vNst;`).replace(`#include <project_vertex>`,`#include <project_vertex>
vPst=(modelMatrix*vec4(transformed,1.)).xyz; vNst=normalize(mat3(modelMatrix)*objectNormal);`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vPst, vNst; float hW(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }`).replace(`#include <opaque_fragment>`,`{ vec3 vv=normalize(vPst-cameraPosition), nn=normalize(vNst); if(dot(nn,vv)>0.) nn=-nn; vec3 rr=reflect(vv,nn), tg=normalize(cross(vec3(0.,1.,.001),nn));
      float u=dot(vPst,tg), dentroU=u+dot(vv,tg)/max(.15,-dot(vv,nn))*2.4, dentroY=vPst.y+vv.y/max(.15,-dot(vv,nn))*2.4; vec2 stanza=vec2(floor(dentroU/3.1),floor(dentroY/2.9)), q=vec2(fract(dentroU/3.1),fract(dentroY/2.9));
      vec3 fondo=mix(vec3(.018,.024,.032),vec3(.075,.08,.085),smoothstep(.1,.9,q.y)); fondo+=vec3(.5,.36,.2)*step(.45,hW(stanza))*smoothstep(.32,.0,length((q-vec2(.5,.93))*vec2(1.,2.4)))*.9; fondo*=.75+.5*smoothstep(.47,.5,abs(q.x-.5));
      vec3 cielo=rr.y>0.?mix(vec3(.72,.8,.9),vec3(.2,.4,.72),smoothstep(0.,.6,rr.y)):vec3(.62,.69,.8); float fr=.13+.87*pow(1.-max(0.,-dot(vv,nn)),4.);
      float ora_=1.;
      #ifdef USE_FOG
      ora_=uGiorno.x; { float acc=step(.28,hW(vec2(stanza.x*.5-.25*mod(stanza.x,2.),stanza.y)+3.)), lamp=smoothstep(.34,.0,length((q-vec2(.5,.95))*vec2(1.,2.6))), banda=smoothstep(.02,.0,abs(q.y-.12))*.5; // di sera: soffitto chiaro, la lampada, la parete che si spegne verso il basso, le sagome dei mobili
        vec3 notte=vec3(.30,.205,.105)*(.30+.55*smoothstep(0.,1.,q.y))+vec3(.55,.42,.26)*lamp; notte*=1.-.62*step(q.y,.30+.10*hW(stanza+9.))*step(.12,q.x)*step(q.x,.20+.7*hW(stanza+5.)); notte+=banda*vec3(.05,.035,.02); notte*=.8+.35*smoothstep(.485,.5,abs(q.x-.5));
        fondo=mix(fondo,notte*mix(.07,1.,acc),uGiorno.w); } // di giorno riflette il cielo, di sera dentro c'è la luce accesa
      #endif
      outgoingLight=mix(fondo*(.6+diffuseColor.rgb*2.),cielo*.85*ora_,fr)+reflectedLight.directSpecular*.6; }
#include <opaque_fragment>`)},d8.vetro.customProgramCacheKey=()=>`finestra`,d8.neve=function(){let e=u8({metalness:0,roughness:.85,envMapIntensity:.55});return e.onBeforeCompile=e=>{wf(e),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vMondo;`).replace(`#include <project_vertex>`,`#include <project_vertex>
      { vec4 w=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        w=instanceMatrix*w;
      #endif
      vMondo=(modelMatrix*w).xyz; }`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
      varying vec3 vMondo;
      ${Tf}`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
      { vec3 tinta_, nn_=neveSopra(vMondo,inverseTransformDirection(normal,viewMatrix),length(vViewPosition),tinta_); normal=normalize((viewMatrix*vec4(nn_,0.)).xyz); diffuseColor.rgb*=tinta_/vec3(.86,.875,.90); }`).replace(`#include <opaque_fragment>`,Ef(`1.`,`vMondo`,`length(vViewPosition)`)+`#ifdef USE_FOG
if(uInsieme<.5)
#endif
outgoingLight+=vec3(.015,.035,.07)*(1.-smoothstep(0.,.45,dot(reflectedLight.directDiffuse,vec3(.33))));
#include <opaque_fragment>`)},e.customProgramCacheKey=()=>`neve-smossa`,e}(),new P,new mt,new F,-9*l8/180,new F,new F,new P,new mt,new F(0,1,0);const f8=[],p8=[],m8=[],h8=[],g8=[];{let e=vf,t=(e,t,n)=>{e[0]=t*(1-n),e[1]=t*(1+n)};t(f8,Math.min(9,e.alberiVicini*.34),.3),t(p8,e.alberiVicini,.24),t(m8,Math.max(e.alberiMedi,e.alberiVicini*1.7),.25),t(h8,e.alberiLontani,.061),t(g8,e.sottobosco*.86,.16)}const _8=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)},v8=(e,t,n,r)=>[e/2048,1-(t+r)/1536,n/2048,r/1536];v8(0,0,640,1024);const y8=v8(1088,576,448,448);v8(1664,1024,256,512);const b8=v8(1280,1024,256,512),x8=v8(1544,1032,112,112);v8(0,1024,320,512);const S8={abete:[v8(640,0,448,1024),.2297,-.02,1.03],cembro:[v8(1088,0,448,576),.4044,-.02,1.02],larice:[v8(1536,0,448,1024),.2297,-.02,1.03],piccolo:[v8(320,1024,448,512),.4812,-.03,1.07],erba:[v8(1536,1160,128,160),.41,-.03,1.01],cespuglio:[v8(780,1036,488,488),.553,-.033,1.073]};var C8=class{constructor(e){this.pos=[],this.uv=[],this.nor=[],this.col=[],this.fr=[],this.idx=[],this.n=0,this.seme=e,this.ra=[],this.rami=[],this.ora=0,this.pern=[],this.pe=[0,0,1],this.fl=0,this.palchi=[]}r(){return _8(this.seme,++this.n)}palco(e){e?(this.palchi[e.i]=e,this.ora=e.num??0,this.pe=[e.y,e.i+Math.min(.9999,(e.a/6.2831853%1+1)%1),e.L]):(this.pe=[0,0,1],this.ora=0)}v(e,t,n,r,i,a,o,s,c,l,u){let d=Math.hypot(o,s,c)||1;return this.pos.push(e,t,n),this.uv.push(r[0]+i*r[2],r[1]+a*r[3]),this.nor.push(o/d,s/d,c/d),this.col.push(l*1.3,l*1.3,l*1.3),this.fr.push(u),this.ra.push(this.ora),this.pern.push(...this.pe,this.fl),this.pos.length/3-1}quad(e,t,n,r){this.idx.push(e,t,n,n,t,r)}ramo(e,t,n,r,i,a,o,s,c,l=0){let u=Math.cos(t),d=Math.sin(t),f=[],p=s?[-1,0,1]:[-1,1];for(let t of o){let o=.006+r*t,m=n+a(t)*r,h=c*(.6+.4*t);f.push(p.map(n=>this.v(u*o-d*n*i*.5,m+n*l*t*i+(s?(n?-.035:.045)*r:0),d*o+u*n*i*.5,e,(n+1)/2,.015+.97*t,u*(.3+.55*t)-d*n*.4,.8,d*(.3+.55*t)+u*n*.4,h,s&&!n?1+.8*r:1)))}for(let e=0;e+1<f.length;e++)for(let t=0;t+1<p.length;t++)this.quad(f[e][t],f[e][t+1],f[e+1][t],f[e+1][t+1])}rametto(e,t,n,r,i,a,o,s,c,l,u=0){let d=Math.cos(i),f=Math.sin(i),p=[];for(let i of[0,.5,1]){let m=a*i,h=n-s*a*i*i;p.push([-1,0,1].map(n=>{let s=n*o*.5*(i?1:.7),p=n*c*o*.5-(n?.1*o:-.04*o);return this.v(t+d*m-f*s,h+p,r+f*m+d*s,e,(n+1)/2,.12+.87*i,d*.45-f*n*.5,.75,f*.45+d*n*.5,l*(.74+.26*i),u||(n?1:1+.8*a))}))}for(let e=0;e<2;e++)for(let t=0;t<2;t++)this.quad(p[e][t],p[e][t+1],p[e+1][t],p[e+1][t+1])}sagoma([e,t,n,r],i,a,o,s=.4,c=.72,l=0){for(let u=0;u<i;u++){let d=s+u/i*Math.PI,f=Math.cos(d),p=Math.sin(d),m=u%2?-1:1,h=t*a,g=[];for(let t of[0,1])g.push([-1,0,1].map(i=>this.v(f*i*h,n+(r-n)*t,p*i*h,e,(i*m+1)/2,t,f*i+(i?0:-p*.6),.5,p*i+(i?0:f*.6),o*(.72+.32*t)*(i?1:c+.28*t),l)));for(let e of[0,1])this.quad(g[0][e],g[0][e+1],g[1][e],g[1][e+1])}}tronco(e,t,n,r,i=1){let a=[];for(let o=0;o<=e;o++){let s=o/e*Math.PI*2,c=Math.cos(s),l=Math.sin(s),u=1.38+.3*Math.sin(o/e*6.283185*4+1)*(e>8?1:.4);a.push([this.v(c*t*u*1.12,-.05,l*t*u*1.12,b8,o/e,0,c,.1,l,r*.62,0),this.v(c*t*(1.02+(u-1.38)*.18),.045,l*t*(1.02+(u-1.38)*.18),b8,o/e,.12,c,.1,l,r*.85,0),this.v(c*t*.55,n*.5,l*t*.55,b8,o/e,1,c,.15,l,r*i,0),this.v(c*.003,n,l*.003,b8,o/e,0,c,.2,l,r*i,0)])}for(let t=0;t<e;t++)for(let e=0;e+1<a[t].length;e++)this.quad(a[t][e],a[t][e+1],a[t+1][e],a[t+1][e+1])}ciuffo(e,t,n,r,i,a=!0){let o=Math.cos(e),s=Math.sin(e),c=o*t,l=s*t,u=r/2,d=(e,t,r,i,a)=>this.quad(...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([d,f])=>this.v(c-s*u*d+e*u*f,n+t*u*f,l+o*u*d+r*u*f,y8,(d+1)/2,(f+1)/2,o*.8-s*d*.3,.6+.35*f,s*.8+o*d*.3,i,a)));d(o*.92,-.3,s*.92,i,2),a&&d(o*.25,.8,s*.25,i*.8,0)}mazzetto(e,t,n,r,i,a,o,s,c,l=5,u=!0){let d=new F(r,i,a).normalize(),f=new F(0,1,0).cross(d);f.lengthSq()<1e-4&&f.set(1,0,0),f.normalize();let p=d.clone().cross(f),m=Math.hypot(e,n)||1,h=[e/m*Math.min(1,m*7),Math.max(-.5,(t-.5)*1.4),n/m*Math.min(1,m*7)];for(let r=0;r<l;r++){let i=r===l-1,a=s+r*6.283185/(l-1),m=Math.cos(a),g=Math.sin(a),_=[0,1,2].map(e=>f.getComponent(e)*m+p.getComponent(e)*g),v=[0,1,2].map(e=>-f.getComponent(e)*g+p.getComponent(e)*m),y=u?[0,.5,1]:[0,1],b=[d.x,d.y,d.z],x=i?.1:.62+.22*((r*7+3)%5)/4,S=o*(i?.86:.74),C=y.map(r=>{let a=x*(.55+.75*r),s=Math.cos(a)*r*o*.84-.06*o,l=Math.sin(a)*r*o*.84;return[-1,1].map(a=>{let u=[0,1,2].map(e=>b[e]*s+_[e]*l+v[e]*a*S*.5*(.7+.3*r)-_[e]*.1*o*r*!i),d=u.map((e,t)=>(e-b[t]*o*.28)/o*1.15+h[t]*.55);return this.v(e+u[0],t+u[1],n+u[2],y8,(a+1)/2,r,d[0],d[1]+.32,d[2],c*(.42+.8*r),.5)})});for(let e=0;e+1<C.length;e++)this.quad(C[e][0],C[e][1],C[e+1][0],C[e+1][1])}}colma(e,t,n,r){let i=e.map((i,a)=>{let o=a/(e.length-1),s=e[Math.max(0,a-1)],c=e[Math.min(e.length-1,a+1)],l=c[0]-s[0],u=c[2]-s[2],d=Math.hypot(l,u)||1,f=-u/d,p=l/d,m=Math.sqrt(Math.max(0,1-Math.abs(2*o-1)**3))*(.86+.22*_8(r,a)),h=(_8(a,r)-.5)*.3;return[[-.96,-.45],[-1.04,.05],[-.84,.52],[-.45,.86],[.05,1],[.52,.84],[.88,.48],[1.04,.02],[.96,-.45]].map(([e,r])=>{let a=(e+h*(1-e*e))*t*.5*m,s=r*n*m;return this.v(i[0]+f*a,i[1]+s,i[2]+p*a,x8,.5+e*.42,.06+.88*o,f*e*.9,.55+.45*r,p*e*.9,.8,1)})});for(let e=0;e+1<i.length;e++)for(let t=0;t<8;t++)this.quad(i[e][t],i[e][t+1],i[e+1][t],i[e+1][t+1])}cuscino(e,t,n,r,i,a,o=4,s=5,c=0){lg(this,x8,_8,e,t,n,r*1.45,i*1.02,a,o,s,c+.16)}colletto(e,t,n,r=14){let i=[[1.015,.95],[1.09,.82],[1.2,.42],[1.34,.05],[1.5,-.5]].map(([i,a,o])=>Array.from({length:r+1},(s,c)=>{let l=c%r/r*6.283185,u=Math.cos(l),d=Math.sin(l),f=o?t*i*(1+.16*Math.sin(l*2+1)+.09*Math.sin(l*5)):e*i,p=a*n*(a>0?1+.45*Math.sin(l+.7)+.14*Math.sin(l*3):1);return this.v(u*f,p,d*f,x8,.5+u*i*.2,.5+d*i*.2,u*.55,1,d*.55,.8,3.44+.14*(i-1.015)/.485)}));for(let e=0;e+1<i.length;e++)for(let t=0;t<r;t++)this.quad(i[e][t],i[e][t+1],i[e+1][t],i[e+1][t+1])}tinge(e,t,n,r){for(let i=e;i<this.col.length/3;i++)this.col[i*3]*=t,this.col[i*3+1]*=n,this.col[i*3+2]*=r}ombraDa(){this.ombra=this.idx.length}chiudi(){let e=new ci,t=(e,t)=>new z(e,t);return e.setAttribute(`position`,t(this.pos,3)),e.setAttribute(`uv`,t(this.uv,2)),e.setAttribute(`normal`,t(this.nor,3)),e.setAttribute(`color`,t(this.col,3)),e.setAttribute(`fronda`,t(this.fr,1)),e.setAttribute(`ramo`,t(this.ra,1)),e.setAttribute(`perno`,t(this.pern,4)),e.setIndex(this.idx),e.userData.ombra=this.ombra,e.userData.rami=this.rami,e.userData.palchi=this.palchi,e}};C8.prototype.neve=function(e,t,n,r,i,a,o=7){let s=[[1,0],[.72,.72],[0,1]].map(([s,c],l)=>l===2?[this.v(e,t+a,n,x8,.5,.5,0,1,0,.82,0)]:Array.from({length:o},(u,d)=>{let f=d/o*6.283,p=Math.cos(f),m=Math.sin(f),h=s*(.9+.22*_8(this.seme+d,l));return this.v(e+p*r*h,t+a*c,n+m*i*h,x8,.5+p*s*.5,.5+m*s*.5,p*(1-c),.35+c,m*(1-c),.8,0)}));for(let e=0;e<o;e++){let t=(e+1)%o;this.idx.push(s[0][t],s[0][e],s[1][t],s[1][t],s[0][e],s[1][e],s[1][t],s[1][e],s[2][0])}},C8.prototype.tondo=function(e,t,n,r,i,a,o=0){let s=new F(t[0]-e[0],t[1]-e[1],t[2]-e[2]).normalize(),c=new F(0,Math.abs(s.y)>.8?0:1,+(Math.abs(s.y)>.8)).cross(s).normalize(),l=s.clone().cross(c),u=[];for(let s=0;s<=i;s++){let d=s/i*6.283,f=Math.cos(d),p=Math.sin(d),m=[c.x*f+l.x*p,c.y*f+l.y*p,c.z*f+l.z*p];u.push([[e,n,0],[t,r,1]].map(([e,t,n])=>this.v(e[0]+m[0]*t,e[1]+m[1]*t,e[2]+m[2]*t,b8,s/i,n,m[0],m[1]+.15,m[2],a,o)))}for(let e=0;e<i;e++)this.quad(u[e][0],u[e][1],u[e+1][0],u[e+1][1])},C8.prototype.arco=function(e,t,n,r,i,a,o,s,c,l=.5){let u=[];for(let d=0;d<=a;d++){let f=d/a,p=t+(n-t)*f,m=e(p),h=e(Math.max(t,p-.04)),g=e(Math.min(n,p+.04)),_=new F(g[0]-h[0],g[1]-h[1],g[2]-h[2]).normalize(),v=new F(0,1,0).cross(_);v.lengthSq()<.001&&v.set(1,0,0),v.normalize();let y=_.clone().cross(v),b=r+(i-r)*f**.8;u.push(Array.from({length:o+1},(e,t)=>{let n=t/o*6.283185,r=Math.cos(n),i=Math.sin(n),a=[v.x*r+y.x*i,v.y*r+y.y*i,v.z*r+y.z*i];return this.v(m[0]+a[0]*b,m[1]+a[1]*b,m[2]+a[2]*b,b8,t/o,f,a[0],a[1]+.15,a[2],s+(c-s)*f,l)}))}for(let e=0;e<a;e++)for(let t=0;t<o;t++)this.quad(u[e][t],u[e+1][t],u[e][t+1],u[e+1][t+1])},C8.prototype.fusto=function(e,t,n,r=1,i=1){let a=[];for(let i=0;i<=t;i++)a.push(Array.from({length:e+1},(a,o)=>{let s=o%e/e*6.283185,c=i/t,l=n(c,s),u=n(c,s+.05),d=n(Math.min(1,c+.02),s),f=n(Math.max(0,c-.02),s),p=u.map((e,t)=>e-l[t]),m=d.map((e,t)=>e-f[t]);return this.v(...l,b8,.02+.96*(1-Math.abs(2*o/e-1)),c,m[1]*p[2]-m[2]*p[1],m[2]*p[0]-m[0]*p[2],m[0]*p[1]-m[1]*p[0],r*(.7+.3*Math.min(1,c*3)),0)}));for(let n=0;n<t;n++)for(let t=0;t<e;t++)this.quad(a[n][t],a[n][t+1],a[n+1][t],a[n+1][t+1])},C8.prototype.taglio=function(e,t,n,r,i,a,o=20){let s=[0,.16,.3,.44,.58,.72,.86,.97,1],c=s.map((s,c)=>Array.from({length:o+1},(l,u)=>{let d=u%o/o*6.283185,f=(typeof i==`function`?i(d):i)*s,p=Math.cos(d)*f,m=Math.sin(d)*f,h=this.pos.length/3,g=c%2?.004:-.004,_=Math.exp(-(((d-1.1-a)%6.283)**2)*60)*s,v=this.v(e[0]+t[0]*p+n[0]*m+r[0]*g,e[1]+t[1]*p+n[1]*m+r[1]*g,e[2]+t[2]*p+n[2]*m+r[2]*g,x8,.5+Math.cos(d)*s*.45,.5+Math.sin(d)*s*.45,r[0],r[1],r[2],.8,0),y=(c>7?.32:c?c%2?.98:.72:.42)*(.88+.24*_8(u%o,c+a))*(1-.6*_);return this.tinge(h,.86*y,.62*y,.38*y),v}));for(let e=0;e+1<s.length;e++)for(let t=0;t<o;t++)this.quad(c[e][t],c[e][t+1],c[e+1][t],c[e+1][t+1])},C8.prototype.berretto=function(e,t,n,r,i,a,o,s=18,c=0,l=0){let u=[[.97,-.02],[1.04,.2],[1,.48],[.86,.74],[.6,.9],[.28,.98]].map(([u,d])=>Array.from({length:s+1},(f,p)=>{let m=p%s/s*6.283185,h=Math.cos(m),g=Math.sin(m),_=1+u*u*(.13*Math.sin(m*2+o)+.07*Math.sin(m*5+o*3)+.04*Math.sin(m*9+o)),v=d*a*(1+.34*h*u*Math.cos(o)+.34*g*u*Math.sin(o)+.1*Math.sin(m*3+u*4));return this.v(e+c*d+h*r*u*_,t+v,n+l*d+g*i*u*_,x8,.5+h*u*.44,.5+g*u*.44,h*u*(1.1-d*.6),.25+d,g*u*(1.1-d*.6),.8,0)})),d=this.v(e+c,t+a,n+l,x8,.5,.5,0,1,0,.82,0);for(let e=0;e+1<u.length;e++)for(let t=0;t<s;t++)this.quad(u[e][t],u[e][t+1],u[e+1][t],u[e+1][t+1]);for(let e=0;e<s;e++)this.idx.push(u[5][e],d,u[5][e+1])},new F(-.56,.47,.68).normalize(),new F,Array.from({length:6},()=>new et(0,-1e4,0,-99)),Array.from({length:6},()=>new F),new et(0,-1e4,0,0),new et(0,0,1,0),new N(0,1),new N(1,1),{...Tg},Array.from({length:4},()=>new et(0,-1e4,1,0)),function(){let e=[];for(let t of[1,2])for(let{R:n,y:r,a:i,L:a}of Cg()[t])e.push([...n[0],r],[...n[1],Math.min(.9999,(i/6.2831853%1+1)%1)],[...n[2],a]);return e.push([xg(1),xg(2),0,0]),e}().map(e=>new et(...e)),Array.from({length:8},()=>new et(0,0,-99,0)),S8.cespuglio,S8.erba,new N(.3,0),new F,new Ci({visible:!1}),new ht;let w8;const T8=/* @__PURE__ */ new Map;function E8(){if(w8!==void 0)return w8;try{w8=new Worker(new URL(
/* @vite-ignore */
new URL(`fabbrica.worker-Da-yxET8.js`,import.meta.url).href,``+import.meta.url),{type:`module`}),w8.onmessage=({data:e})=>{if(e.che===`trama`)return void nx(()=>bh(e.k,e.c,e.r));e.che===`errore`&&console.warn(`[fabbrica]`,e.testo);let t=T8.get(e.id+(e.che===`errore`?`monta`:e.che))??T8.get(e.id+`fini`);t&&t(e.che===`errore`?null:e)},w8.onerror=e=>{console.warn(`[fabbrica]`,e.message),w8=null;for(let e of[...T8.values()])e(null)};let e=mh();w8.postMessage({che:`trame`,dove:new URL(e>1024?`muri/2k/`:`muri/`,document.baseURI).href,lato:e})}catch{w8=null}return w8}typeof document<`u`&&function(e){let t=!1,n=()=>{t||(t=!0,r(),setTimeout(e,0))},r=nf.suCambio(n);setTimeout(n,6e3)}(()=>{og(),E8()});const ex=[];let tx=!1;const nx=e=>{ex.push(e),tx||(tx=!0,setTimeout(rx,12))};function rx(){let e=performance.now();for(;ex.length&&performance.now()-e<3;){let e=performance.now(),t=ex.shift();t(),ax.length<5e3&&ax.push([t.che??`coda`,performance.now()-e])}ex.length?setTimeout(rx,16):tx=!1}const ix=async()=>{for(;ex.length||T8.size||ox;)await new Promise(e=>setTimeout(e,60))},ax=[];globalThis.__fabbrica={finito:ix,passi:ax,livello:fh};let ox=!1;new F,new F,new vo;const sx=(e,t=0)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)};Float32Array.from({length:65536},(e,t)=>sx(t*.7391,t>>8)),new mt,new it,new F,new F,new P,new L;const cx=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},lx={fine:.14,volte:4,lati:36,giri:9};rf(lx,{leggera:{fine:.21,volte:2,lati:24,giri:7},media:{fine:.18,volte:3,lati:30,giri:8},ultra:{fine:.105,volte:5,lati:48,giri:12}});const ux=(e,t)=>{let n=Math.imul(e,374761393)+Math.imul(t,668265263)|0;return(((n=Math.imul(n^n>>>13,0x4bf19f61))^n>>>16)>>>0)/4294967296},dx=(e,t)=>{let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r;return i=i*i*(3-2*i),a=a*a*(3-2*a),(ux(n,r)*(1-i)+ux(n+1,r)*i)*(1-a)+(ux(n,r+1)*(1-i)+ux(n+1,r+1)*i)*a};function fx(e,t=2.5){let n=/* @__PURE__ */ new Map,r=(r,i)=>{let a=r*65536+i,o=n.get(a);return o===void 0&&n.set(a,o=e.altezza(e.min[0]+r*t,e.min[1]+i*t)),o};return(n,i)=>{let a=(n-e.min[0])/t,o=(i-e.min[1])/t,s=Math.floor(a),c=Math.floor(o),l=a-s,u=o-c;return l+u<1?r(s,c)*(1-l-u)+r(s+1,c)*l+r(s,c+1)*u:r(s+1,c+1)*(l+u-1)+r(s,c+1)*(1-l)+r(s+1,c)*(1-u)}}function px(e){if(e.matAttorno)return e.matAttorno;let t=e.materialeNeve();t.vertexColors=!0,t.transparent=!0,t.polygonOffset=!0,t.polygonOffsetFactor=-1,t.polygonOffsetUnits=-2;let n=t.onBeforeCompile;return t.onBeforeCompile=(e,r)=>{n?.call(t,e,r),e.fragmentShader=e.fragmentShader.replace(`#include <roughnessmap_fragment>`,`{ float ap_=diffuseColor.a, sf_=texture2D(uRumore,vM.xz/1.9).g*.6+texture2D(uRumore,vM.zx/.47).r*.4; diffuseColor.a=clamp(ap_+(sf_-.5)*4.4*ap_*(1.-ap_),0.,1.); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.86,.89),uFresca.x*.45); }
#include <roughnessmap_fragment>`),e.fragmentShader=e.fragmentShader.replace(`float dosso=`,`float dosso=(1.-smoothstep(.3,.85,vColor.a))*`).replace(`float campo=`,`float campo=(1.-smoothstep(.3,.85,vColor.a))*`),e.fragmentShader=e.fragmentShader.replace(`if(aspro>.075){`,`aspro=0.; if(aspro>.075){`)},t.customProgramCacheKey=()=>`neveAttorno`,e.matAttorno=t}function mx(e,t,{x:n,z:r,r:i,alto:a=.4,largo:o=1.6,zoccolo:s,vento:c=0,dolce:l=.7,orlo:u=-.012},d,f,p,m,h,g={}){let _=t(n,r),v=n*.7+r*1.3;f.forEach((f,y)=>{for(let y=0;y<d;y++){let b=y/d*6.2832,x=Math.cos(b),S=Math.sin(b),C=.5+.5*(x*-.8+S*.6),w=i*.8+f*o*(.72+.5*C+.16*Math.sin(b*2+v)+.36*(dx(x*1.7+v,S*1.7-v)-.3)),T=n+x*w,E=r+S*w,D=a*(.45+c+(.75-c)*C+.42*(dx(T*1.6,E*1.6)-.5))*Math.exp(-((f/.46)**1.7))*(1-cx(l,1,f))*(1-.3*(1-cx(0,.13,f)))+(.05*(dx(T*3.1,E*3.1)-.5)+.022*(dx(T*7.3,E*7.3)-.5))*Math.min(1,a*4)*(1-cx(.35,.9,f)),O=t(T,E),k=s?_+s[1]-Math.max(0,w-s[0])*.95-O:0,A=Math.max(D,k*(1-cx(.9,1,f)));p.push(T,O+.012+(u-.012)*f+A,E);let ee=1-.22*(1-cx(0,.2,f));m.push(ee,ee,.97*ee+.03,Math.max(1-cx(.42,.97,f),cx(.02,.1,A))*(1-cx(.9,1,f))),e.piste.vicina(T,E,g),h.push(g.lat,Math.max(-4,Math.min(4,g.margine)),0)}})}const hx=e=>Array.from({length:e},(t,n)=>(n/(e-1))**1.35);function gx(e,t,n,r){for(let i=0;i+1<r;i++)for(let r=0;r<n;r++){let a=t+i*n+r,o=t+i*n+(r+1)%n,s=a+n,c=o+n;e.push(a,o,s,o,c,s)}}function _x(e,t){let n=/* @__PURE__ */ new Map,r=fx(e),i=lx.lati,a=hx(lx.giri),o={};for(let e of t){let t=Math.floor(e.x/200)+`,`+Math.floor(e.z/200);n.has(t)||n.set(t,[]),n.get(t).push(e)}return[...n.values()].map(t=>{let n=[],s=[],c=[],l=[];for(let u of t){let{chiuso:t}=u,d=n.length/3;if(mx(e,r,u,i,a,n,s,c,o),t)for(let e=1;e<i-1;e++)l.push(d,d+e+1,d+e);gx(l,d,i,a.length)}let u=new ci;u.setAttribute(`position`,new z(n,3)),u.setAttribute(`color`,new z(s,4)),u.setAttribute(`dati`,new z(c,3)),u.setIndex(l),u.computeVertexNormals();let d=new ma(u,px(e));d.receiveShadow=!0,d.renderOrder=-1,d.matrixAutoUpdate=!1,u.computeBoundingSphere();let f=u.boundingSphere;return d.userData.centro=[f.center.x,f.center.z,f.radius],d})}var vx=class{constructor(e){this.P=e,this.passo=e.LP,this.N=e.LW,this.o=e.L0,this.H=e.lon,this.vale=new Uint8Array(this.N*this.N).fill(1),this.spezza(e.ap)}ritaglio(){if(this.tenute){let{d:e,n:t,passo:n,da:r}=this.tenute,i=new _a(e,t,t,l,s);return i.needsUpdate=!0,{t:i,n:t,passo:n,da:r}}let{passo:e,o:t,N:n,H:r}=this,i=new _a(r,n,n,l,s);return i.needsUpdate=!0,{t:i,d:r,n,passo:e,da:new N(t,t)}}spezza(e){let{H:t,passo:n}=this,i=this.ritaglio(),a=i.n,o=Math.round((e.min[0]+e.max[0])/2),s=Math.round((e.min[1]+e.max[1])/2),c=new yl({vertexShader:`varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }`,fragmentShader:`
  
  precision highp float; precision highp int; varying vec2 vU;
  vec2 h2(vec2 p){ uvec2 q=uvec2(ivec2(p)+32768); q=q*1664525u+1013904223u; q.x+=q.y*1664525u; q.y+=q.x*1664525u; q^=q>>16u; q.x+=q.y*1664525u; q.y+=q.x*1664525u; q^=q>>16u; return vec2(q&65535u)/65535.; }
  float rum(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+vec2(1,1)).x,f.x),f.y); }
  float fbm(vec2 p){ return rum(p)*.5+rum(p*2.07+7.3)*.27+rum(p*4.3+3.1)*.15+rum(p*8.7+1.7)*.08; }
  float due(vec2 p){ return rum(p)*.64+rum(p*2.13+5.7)*.36; }   // solo onde che la carta riesce a tenere: più fini farebbero righe
  vec4 pesi(float t){ vec4 n=vec4(1.,2.,3.,4.)-t, s=n*n*n; float x=s.x, y=s.y-4.*s.x, z=s.z-4.*s.y+6.*s.x; return vec4(x,y,z,6.-x-y-z)/6.; } // curva liscia: le quote non fanno faccette
  float legge(sampler2D T, vec2 u, vec2 dim){ vec2 i=floor(u), f=u-i; vec4 X=pesi(f.x), Y=pesi(f.y); float h=0.;
    for(int b=0;b<4;b++) for(int a=0;a<4;a++) h+=texelFetch(T,ivec2(clamp(i+vec2(a-1,b-1),vec2(0.),dim-1.)),0).r*X[a]*Y[b]; return h; }
  // un'onda storta per cella, tutte girate come dice «d»: di traverso alla pendenza fanno solchi che scendono
  vec3 solco(vec2 p, vec2 d){ vec2 i=floor(p), f=p-i; vec3 s=vec3(0.); float w=0.;
    for(int b=-1;b<=2;b++) for(int a=-1;a<=2;a++){ vec2 c=vec2(a,b), q=f-c-(h2(i+c)-.5)*.9; float k=exp(-dot(q,q)*2.), m=dot(q,d)*6.2832; s+=vec3(cos(m),-sin(m)*d)*k; w+=k; } return s/w; }
  uniform sampler2D uLarghe; uniform vec2 uDa; uniform float uLato, uPasso, uQuota0; uniform vec4 uVicino;
  float Q(ivec2 c){ return texelFetch(uLarghe,clamp(c,ivec2(0),ivec2(int(uLato)-1)),0).r; }
  void main(){ ivec2 c=ivec2(gl_FragCoord.xy); vec2 p=uDa+vec2(c)*uPasso; float hq=Q(c), h=0.;
    int e=int(75./uPasso), E=int(200./uPasso); vec2 g=vec2(Q(c+ivec2(e,0))-Q(c-ivec2(e,0)),Q(c+ivec2(0,e))-Q(c-ivec2(0,e)))/(2.*float(e)*uPasso);
    float pend=length(g), conca=(Q(c+ivec2(E,0))+Q(c-ivec2(E,0))+Q(c+ivec2(0,E))+Q(c-ivec2(0,E)))*.25-hq;
    const float amp=13.;      // il dato a 25 m ha già quasi tutto
    vec2 v4=abs(p-uVicino.xy); float vale=smoothstep(uVicino.z,uVicino.w,max(v4.x,v4.y));                  // vicino ci pensa la carta fine
    if(vale>0.){
      vec2 lato=vec2(-g.y,g.x)/max(pend,.06), cu=p/540.+vec2(due(p/900.),due(p/900.+9.))*1.6; vec3 s=vec3(0.); float a=.55, f=1.;
      for(int o=0;o<4;o++){ float vive=smoothstep(.25,.7,rum(p/(800./f)+float(o)*17.)); vec2 d=lato*(.60+.5*rum(cu*f*.6+3.3))+vec2(-s.z,s.y)*.36; vec3 q=solco(cu*f,d); q=vec3(.62-2.3*abs(q.x),-2.3*sign(q.x)*q.yz); s+=q*a*mix(.3,1.25,vive)*vec3(1.,f*.35,f*.35); a*=.56; f*=1.87; }   // filo vivo sulle costole, fondo tondo nei canali
      float w=s.x; w=log(exp((w+.16)/.13)+1.)*.13-.16;                                                      // canaloni pieni di neve, costole vive
      float alto=mix(.05,1.,smoothstep(1750.,2450.,hq+uQuota0)), forte=smoothstep(.20,.62,pend), cresta=smoothstep(8.,55.,-conca);
      h=w*forte*alto*amp*1.9;
      float denti=1.-abs(2.*due(p/170.+due(p/310.)*1.2)-1.), guglie=1.-abs(2.*rum(p/78.+3.)-1.); h+=cresta*alto*amp*(denti*denti*1.5+guglie*guglie*.7-.75);   // il filo della cresta è rotto: denti, forcelle
    }
    float t=clamp((h*vale+128.)/256.,0.,1.)*65535.; gl_FragColor=vec4(floor(t/256.)/255.,mod(floor(t),256.)/255.,0.,1.); }`,depthTest:!1,depthWrite:!1,toneMapped:!1,uniforms:{uLarghe:{value:i.t},uDa:{value:i.da},uLato:{value:a},uPasso:{value:n},uQuota0:{value:e.M.h0},uVicino:{value:new et(o,s,3800,4600)}}}),l=new nt(a,a,{depthBuffer:!1,generateMipmaps:!1,minFilter:r,magFilter:r}),u=new pn,d=new ll(2,2),f=new ma(d,c),p=e.r,m=p.getRenderTarget(),h=new Uint8Array(a*a*4);f.frustumCulled=!1,u.add(f),p.setRenderTarget(l),p.render(u,new Tu),p.readRenderTargetPixels(l,0,0,a,a,h),p.setRenderTarget(m);let g=!1;for(let e=0;e<4e3&&!g;e++)g=h[e*4]>0;if(g)for(let e=0;e<t.length;e++)t[e]+=(h[e*4]*256+h[e*4+1])/65535*256-128;l.dispose(),c.dispose(),d.dispose(),i.t.dispose()}*scarti(){let{N:e,H:t,vale:n,passo:r,o:i,P:a}=this,{min:o,max:s}=a.ap,c=new Float32Array(e*e),l=1e9,u=(e,a,c,u,d,f)=>{let p=n[c]+n[u]+n[d];if(p<3)return p?l:0;let m=i+e*r,h=i+a*r,g=Math.hypot(Math.max(o[0]-m,0,m-s[0]),Math.max(o[1]-h,0,h-s[1]));if(g<130||f*r>60+g*.05)return l;let _=t[d]-(t[c]+t[u])/2;return(_>0?_:-.45*_)/Math.max(.4,g*df.scartoMonti)};for(let t=1;t<e-1;t*=2){yield;let n=t>>1;for(let r=0,i=0;r<e;r+=t,i++){i%64==63&&(yield);for(let a=i&1?0:t;a<e;a+=2*t){let o=r*e+a,s=i&1?u(a,r,o-t*e,o+t*e,o,t):u(a,r,o-t,o+t,o,t);if(n)for(let t of[-n,n])for(let i of[-n,n])a+i>=0&&r+t>=0&&a+i<e&&r+t<e&&(s=Math.max(s,c[o+t*e+i]));c[o]=s}}for(let n=t,r=0;n<e;n+=2*t,r++)for(let i=t,a=0;i<e;i+=2*t,a++){let o=n*e+i,s=r+a&1?t*e-t:t*e+t;c[o]=Math.max(u(i,n,o-s,o+s,o,t*1.41),c[o-t],c[o+t],c[o-t*e],c[o+t*e])}}return c}*maglie(e){let{N:t,H:n,passo:r,o:i,P:a}=this,{min:o,max:s}=a.ap,c=this.vale,l=(e,t)=>Math.min(e-o[0],s[0]-e,t-o[1],s[1]-t);for(let e=0;e<t;e++)for(let n=0;n<t;n++){let a=e*t+n;c[a]&&l(i+n*r,i+e*r)>60&&(c[a]=0)}let u=yield*this.scarti(),d=4e3,f=/* @__PURE__ */ new Map,p=[0,0,t-1,t-1,t-1,0,t-1,t-1,0,0,0,t-1],m=0;for(;p.length;){++m%16384==0&&(yield);let e=p.pop(),a=p.pop(),o=p.pop(),s=p.pop(),h=p.pop(),g=p.pop(),_=g+s>>1,v=h+o>>1;if(Math.abs(g-a)+Math.abs(h-e)>1&&u[v*t+_]>1){p.push(a,e,g,h,_,v,s,o,a,e,_,v);continue}if(!c[h*t+g]||!c[o*t+s]||!c[e*t+a])continue;let y=i+_*r,b=i+v*r,x=Math.floor(y/d)*64+Math.floor(b/d),S=f.get(x);S||f.set(x,S={pos:[],nor:[],idx:[],nodo:/* @__PURE__ */ new Map});let C=(e,a)=>{let o=a*t+e,s=S.nodo.get(o);if(s!==void 0)return s;let c=i+e*r,u=i+a*r,d=l(c,u),f=(e,r)=>n[Math.min(t-1,Math.max(0,r))*t+Math.min(t-1,Math.max(0,e))],p=f(e-1,a)-f(e+1,a),m=f(e,a-1)-f(e,a+1),h=Math.hypot(p,m,2*r);return s=S.pos.length/3,S.nodo.set(o,s),S.pos.push(c,n[o]-(d>30?45:d>0?5:0),u),S.nor.push(p/h,2*r/h,m/h),s},w=C(g,h),T=C(s,o),E=C(a,e);(s-g)*(e-h)-(o-h)*(a-g)<0?S.idx.push(w,T,E):S.idx.push(w,E,T)}for(let t of f.values()){let n=new ci;n.setAttribute(`position`,new z(t.pos,3)),n.setAttribute(`normal`,new z(t.nor,3)),n.setIndex(t.idx),n.computeBoundingSphere();let r=new ma(n,e);r.matrixAutoUpdate=!1,yield r}this.tenute=this.ritaglio(),this.tenute.t=null,this.vale=this.H=null}};const yx=8192,bx={uRilievo:{value:null},uRilDa:{value:new N},uRilOk:{value:0},uLargo:{value:null},uLargoDa:{value:new F(0,0,1)}},xx=`
  uniform sampler2D uRilievo; uniform vec2 uRilDa; uniform float uRilOk;
  float alza_(vec3 p){ if(uRilOk<.01) return 0.; vec2 u=(p.xz-uRilDa)/${yx}.; vec2 b=abs(u-.5); if(max(b.x,b.y)>.499) return 0.;
    return (textureLod(uRilievo,u,1.).b-.5)*${14 .toFixed(1)}*uRilOk*smoothstep(260.,480.,distance(p,cameraPosition))*(1.-smoothstep(.47,.495,max(b.x,b.y))); }`,Sx=`
#ifndef FINE_DETTA
#define FINE_DETTA
uniform float uFine, uPixel;
#endif

  uniform sampler2D uRilievo, uLargo; uniform vec2 uRilDa; uniform vec3 uLargoDa; uniform float uRilOk;
  // xy pendenza, z accumulo (−1…1), w quanto vale
  vec4 rilievo_(vec2 p){ vec2 u=(p-uRilDa)/${yx}., b=abs(u-.5); float ok=uRilOk*(1.-smoothstep(.47,.495,max(b.x,b.y))); if(ok<.01) return vec4(0.);
    vec4 t=texture2D(uRilievo,u); vec2 g=(t.rg-.50196)*2.; return vec4(g*abs(g)*2.5,t.a*2.-1.,ok); }
  // come sopra ma fino all'orizzonte; w qui è la cresta: sopra lo zero i crinali, sotto i canaloni
  vec4 largo_(vec2 p){ vec4 t=texture2D(uLargo,(p-uLargoDa.xy)/uLargoDa.z); vec2 g=(t.rg-.50196)*2.; vec4 L=vec4(g*abs(g)*2.5,t.a*2.-1.,t.b-.5); vec4 v=rilievo_(p); L.xyz=mix(L.xyz,v.xyz,v.w); return L; }
  // la trama si allarga con la distanza, a raddoppi che si sfumano: mai sfocata, mai a retino
  // le creste del vento stanno a chiazze: fra una e l'altra la neve è a cuscini, se no diventa un retino di righe
  float chiazze_(vec2 p, float m){ vec4 t=texture2D(uRumore,p/(m*2.6)+.17); return smoothstep(.50,.72,t.g*.62+t.a*.38); }
  vec2 ventata_(vec2 p, float dst, float soffice){
    float k=max(0.,log2(dst*uPixel/34.)), a=floor(k), f=smoothstep(.25,.75,k-a), m=13.*exp2(a); soffice=1.-(1.-soffice)*.8*chiazze_(p,m); mat2 R=mat2(.956,.292,-.292,.956); vec2 q=p; if(mod(a,2.)>.5) q=R*q+31.; vec2 q2=mod(a,2.)>.5 ? p : R*p+31.;
    if(uFine<.5) f=step(.5,f);
    vec2 g=vec2(0.), h=vec2(0.); if(f<.995) g=neveTrama(q,m,soffice); if(f>.005) h=neveTrama(q2,m*2.,soffice); if(mod(a,2.)>.5) g=g*R; else h=h*R; return mix(g,h,f); }   // il secondo disegno si legge solo dove i due si sfumano`;`${14 .toFixed(1)}`;const Cx=new it,wx={prima63:!1};function Tx(e,t){let n=e.geometry.boundingBox;if(wx.prima63||!n||!e.matrixWorld.equals(Cx))return!0;let{min:r,max:i}=n;for(let e=0;e<6;e++){let{normal:{x:n,y:a,z:o},constant:s}=t.planes[e];if(s+n*(n>0?i.x:r.x)+a*(a>0?i.y:r.y)+o*(o>0?i.z:r.z)<-.15-Math.abs(a)*8)return!1}return!0}const Ex={senzaMonti:!1,senzaSerie:!1,dietro:0,serie:0},e5=70**(1/63);Float32Array.from({length:64},(e,t)=>60*e5**t);const t5=new Tr,n5=new it,r5=new F,i5=/* @__PURE__ */ new WeakMap;function a5(e,t){let n=e.boundingSphere,r=n.center,i=i5.get(e);if(!i||i.r!==n.radius||i.x!==r.x||i.y!==r.y||i.z!==r.z){(i||!e.boundingBox)&&e.computeBoundingBox();let{min:t,max:a}=e.boundingBox,o=Math.hypot(a.x-t.x,a.y-t.y,a.z-t.z)/2;i5.set(e,i={r:n.radius,x:r.x,y:r.y,z:r.z,si:!e.isInstancedBufferGeometry&&Math.hypot(r.x-(t.x+a.x)/2,r.y-(t.y+a.y)/2,r.z-(t.z+a.z)/2)+n.radius<=o*1.001+.01})}if(!i.si)return 1e9;let{min:a,max:o}=e.boundingBox;return(t[1]*(a.x+o.x)+t[5]*(a.y+o.y)+t[9]*(a.z+o.z)+Math.abs(t[1])*(o.x-a.x)+Math.abs(t[5])*(o.y-a.y)+Math.abs(t[9])*(o.z-a.z))/2+t[13]}const o5=e=>!1;{let e=ma.prototype.intersectsFrustum;ma.prototype.intersectsFrustum=function(t){let n=o5(t);if(!e.call(this,t))return!1;if(!n||this.isSkinnedMesh||this.isInstancedMesh)return!0;let r=this.geometry,i=a5(r,this.matrixWorld.elements);return t5.copy(r.boundingSphere).applyMatrix4(this.matrixWorld),!Ex.senzaMonti&&null.vale&&null.nasconde(t5.center,t5.radius,i)?(Ex.dietro++,!1):this.material===null.ap.matNeve&&this.parent===null.ap.gruppoNeve&&!null.ap.boschi?.festaVicina?Tx(this,t):!(null.coperti&&this.material!==null.ap.matNeve&&null.coperti.salta(this,t5.center.distanceTo(null.e)-t5.radius,i<1e9&&r.boundingBox))}}const s5=e=>{let t=e.userData.sfere??={v:-1,n:-1,a:new Float32Array(e.instanceMatrix.count*4)};if(t.v===e.instanceMatrix.version&&t.n===e.count)return t.a;let n=e.geometry;n.boundingSphere||n.computeBoundingSphere();let r=e.instanceMatrix.array,{center:i,radius:a}=n.boundingSphere,o=t.a;for(let t=0;t<e.count;t++){let e=t*16,n=Math.sqrt(Math.max(r[e]**2+r[e+1]**2+r[e+2]**2,r[e+4]**2+r[e+5]**2+r[e+6]**2,r[e+8]**2+r[e+9]**2+r[e+10]**2));r5.copy(i).applyMatrix4(n5.fromArray(r,e)),o.set([r5.x,r5.y,r5.z,n],t*4),o[t*4+3]=n?n*a:-1e9}return t.v=e.instanceMatrix.version,t.n=e.count,e.userData.davanti=e.count,o},c5=(e,t,n,r)=>{for(let i=0;i<t;i++){let a=e[n*t+i];e[n*t+i]=e[r*t+i],e[r*t+i]=a}};function l5(e,{largo:t=1.15,piu:n=.4,ordina:r=!1}={}){for(let i of e)i.frustumCulled=!0,i.intersectsFrustum=e=>{if(!i.count)return!1;if(!o5(e)||Ex.senzaSerie)return!0;let a=s5(i),o=i.count,s=i.matrixWorld,c=(r,i)=>{let o=r*4;return t5.center.set(a[o],a[o+1],a[o+2]),t5.radius=a[o+3]*t+n,t5.applyMatrix4(s),i&&(t5.radius+=1.5+.08*t5.center.distanceTo(null.e)),e.intersectsSphere(t5)};if(!r||o<8){for(let e=0;e<o;e++)if(c(e))return!0;return Ex.serie++,!1}let l=0,u=!1,d=i.userData.davanti??o,f=i.userData;f.giri=(f.giri??0)+1;for(let e=0;e<o&&!u;e++)c(e)&&(l++,e>=d&&(u=!0));if(!l)return Ex.serie++,!1;if(!u&&!(f.giri>40&&l*2<d))return!0;f.giri=0;let p=0,m=[i.instanceMatrix,i.instanceColor,...Object.values(i.geometry.attributes).filter(e=>e.isInstancedBufferAttribute)].filter(Boolean),h=0;for(let e=0;e<o;e++)if(c(e,!0)){if(e!==p){for(let t of m)c5(t.array,t.itemSize,e,p);c5(a,4,e,p),h++}p++}if(h){for(let e of m)e.needsUpdate=!0;i.userData.sfere.v=i.instanceMatrix.version}return i.userData.davanti=p,!0};return r&&cg(e,()=>null),e}const u5=new F(0,1,0),d5=new F,f5=new P,p5=new sn,m5=new F,h5=new F,g5=new F;function _5(e,t,n,r,i=p5){return i.rotation.order=`XYZ`,i.position.set(e[t],e[t+1],e[t+2]),i.rotation.set(e[t+5],e[t+4],e[t+5]*.6),i.quaternion.premultiply(f5.setFromUnitVectors(u5,d5.set(-n*.55,1,-r*.55).normalize())),i.scale.setScalar(e[t+3]),i.updateMatrix(),i.matrix}function v5(e,t,n=p5){return n.rotation.order=`YXZ`,n.position.set(e[t],e[t+1],e[t+2]),n.rotation.set(e[t+5],e[t+4],0),n.scale.setScalar(e[t+3]),n.updateMatrix(),n.matrix}var y5=class{constructor(e){this.P=e,this.di=/* @__PURE__ */ new WeakMap,this.L=[]}riquadro(e,t){let n=this.di.get(e);if(n)return n;n=[];for(let r=0;r<e.length;r+=t?7:13)n.push({x:e[r],z:e[r+2],R:e[r+3]*1.75,f:e,k:r,massi:t,H:null});return this.di.set(e,n),n}attorno(e,t,n=1){let r=this.P,i=this.L;if(i.length=0,!r.gruppi)return i;let a=n+6;for(let o=Math.floor((t-a)/80);o<=Math.floor((t+a)/80);o++)for(let s=Math.floor((e-a)/80);s<=Math.floor((e+a)/80);s++){let a=o*4096+s;for(let[o,s]of[[r.massiPer.get(a),!0],[r.affioraPer?.get(a),!1]])if(o)for(let r of this.riquadro(o,s))Math.abs(r.x-e)<r.R+n&&Math.abs(r.z-t)<r.R+n&&(r.H||this.scolpisci(r),r.alto>.1&&i.push(r))}return i}prepara(e,t){let n=this.P;if(!n.gruppi)return;let r=null,i=900;for(let a=Math.floor((t-30)/80);a<=Math.floor((t+30)/80);a++)for(let o=Math.floor((e-30)/80);o<=Math.floor((e+30)/80);o++){let s=a*4096+o;for(let[a,o]of[[n.massiPer.get(s),!0],[n.affioraPer?.get(s),!1]])if(a){for(let n of this.riquadro(a,o))if(!n.H){let a=(n.x-e)**2+(n.z-t)**2;a<i&&(i=a,r=n)}}}r&&this.scolpisci(r)}scolpisci(e){let t=this.P,{f:n,k:r,massi:i}=e,a=n[r+6],o=i?t.gruppi[a+3]:t.scogli?.[a+3];if(e.H=(/* @__PURE__ */ new Float32Array(484)).fill(-1e6),e.alto=0,!o)return;let s=i?(()=>{let[e,i]=t.sotto(n,r);return _5(n,r,e,i)})():v5(n,r),c=o.geometry,l=c.attributes.position,u=c.index?.array,d=u?u.length:l.count,f=e.H,p=-e.R,m=2*e.R/21;for(let t=0;t<d;t+=3){m5.fromBufferAttribute(l,u?u[t]:t).applyMatrix4(s),h5.fromBufferAttribute(l,u?u[t+1]:t+1).applyMatrix4(s),g5.fromBufferAttribute(l,u?u[t+2]:t+2).applyMatrix4(s);let n=(m5.x-e.x-p)/m,r=(m5.z-e.z-p)/m,i=(h5.x-e.x-p)/m,a=(h5.z-e.z-p)/m,o=(g5.x-e.x-p)/m,c=(g5.z-e.z-p)/m,d=(i-n)*(c-r)-(o-n)*(a-r);for(let[e,t,s]of[[n,r,m5.y],[i,a,h5.y],[o,c,g5.y]]){let n=Math.round(e),r=Math.round(t);n>=0&&r>=0&&n<22&&r<22&&s>f[r*22+n]&&(f[r*22+n]=s)}if(!(Math.abs(d)<1e-6))for(let e=Math.max(0,Math.ceil(Math.min(r,a,c))),t=Math.min(21,Math.floor(Math.max(r,a,c)));e<=t;e++)for(let t=Math.max(0,Math.ceil(Math.min(n,i,o))),s=Math.min(21,Math.floor(Math.max(n,i,o)));t<=s;t++){let s=((t-n)*(c-r)-(o-n)*(e-r))/d,l=((i-n)*(e-r)-(t-n)*(a-r))/d;if(s<-1e-4||l<-1e-4||s+l>1.0001)continue;let u=m5.y+(h5.y-m5.y)*s+(g5.y-m5.y)*l;u>f[e*22+t]&&(f[e*22+t]=u)}}let h=(e,n)=>t.ap.altezza(e,n),g=e.S=/* @__PURE__ */ new Float32Array(484);for(let t=0;t<22;t++)for(let n=0;n<22;n++){let r=t*22+n;f[r]<-1e5?g[r]=0:(g[r]=f[r]-h(e.x+p+n*m,e.z+p+t*m),e.alto=Math.max(e.alto,g[r]))}let _=e.orlo=/* @__PURE__ */ new Float32Array(40);e.largo=0;for(let t=0;t<40;t++){let n=Math.cos(t/40*6.2832),r=Math.sin(t/40*6.2832),i=e.R;for(;i>0&&!(this.leggi(e,g,n*i,r*i)>.12);i-=m*.3);_[t]=Math.max(0,i),e.largo=Math.max(e.largo,i)}}leggi(e,t,n,r){let i=21/(2*e.R),a=(n+e.R)*i,o=(r+e.R)*i,s=Math.floor(a),c=Math.floor(o);if(s<0||c<0||s>=21||c>=21)return-1e6;let l=a-s,u=o-c,d=c*22+s,f=t[d],p=t[d+1],m=t[d+22],h=t[d+22+1];return Math.min(f,p,m,h)<-1e5?l<.5?u<.5?f:m:u<.5?p:h:(f*(1-l)+p*l)*(1-u)+(m*(1-l)+h*l)*u}bordo(e,t,n){let r=(Math.atan2(n,t)/6.2832+1)%1*40,i=Math.floor(r),a=r-i;return e.orlo[i%40]*(1-a)+e.orlo[(i+1)%40]*a}cima(e,t){let n=-1/0;for(let r of this.attorno(e,t,0)){let i=this.leggi(r,r.H,e-r.x,t-r.z);i>-1e5&&i>n&&(n=i)}return n}dentro(e,t,n=.3,r=.28){for(let i of this.attorno(e,t,n)){if(i.alto<r)continue;let a=e-i.x,o=t-i.z,s=Math.hypot(a,o),c=this.bordo(i,a,o)+n;if(s>=c||!i.largo)continue;let l=s>.001?a/s:1,u=s>.001?o/s:0;return{x:i.x,z:i.z,nx:l,nz:u,r:c,l:s,alto:i.alto}}return null}fuori(e,t=.3,n=null,r=null){if(!this.dentro(e.x,e.z,t))return!1;let{x:i,z:a}=e,o=!1;for(let n=0;n<6&&!o;n++){let r=this.dentro(e.x,e.z,t);if(!r){o=!0;break}let i=r.r+.01+.04*n;e.x=r.x+r.nx*i,e.z=r.z+r.nz*i}if(o||=!this.dentro(e.x,e.z,t),n!==null&&(!o||Math.hypot(e.x-n,e.z-r)>.4)&&!this.dentro(n,r,0))return e.x=n,e.z=r,!0;for(let n=.4;n<12&&!o;n+=.4)for(let r=0;r<16&&!o;r++){let s=i+Math.cos(r*.3927)*n,c=a+Math.sin(r*.3927)*n;this.dentro(s,c,t)||(e.x=s,e.z=c,o=!0)}if(n!==null){let t=e.x-n,i=e.z-r,a=Math.hypot(t,i);a>.5&&(e.x=n+t/a*.5,e.z=r+i/a*.5)}return!0}sguardo(e,t){let n=0;for(let r of[.4,.6,.8,1,1.12]){let i=this.cima(t.x+(e.x-t.x)*r,t.z+(e.z-t.z)*r);i>-1e9&&(n=Math.max(n,(i+.35-t.y)/r+t.y-e.y))}n>0&&(e.y+=Math.min(n,7))}scalino(e,t,n){if(!this.attorno(e,t,.24).length)return null;let r=0,i=0,a=0;for(let o=0;o<9;o++){let s=o*.7854,c=o<8?Math.cos(s)*.24:0,l=o<8?Math.sin(s)*.24:0,u=-1e6;for(let n of this.L)u=Math.max(u,this.leggi(n,n.H,e+c-n.x,t+l-n.z));u>n+.34&&(r+=c,i+=l,a++)}if(!a)return null;let o=Math.hypot(r,i);if(o<.001){let n=this.L[0],r=e-n.x,i=t-n.z,a=Math.hypot(r,i)||1;return{nx:r/a,nz:i/a}}return{nx:-r/o,nz:-i/o}}};const b5=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},x5=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)};function S5(e,t){let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a);return(x5(n,r)*(1-o)+x5(n+1,r)*o)*(1-s)+(x5(n,r+1)*(1-o)+x5(n+1,r+1)*o)*s}function C5(e){e.computeVertexNormals();let t=e.attributes.position.array,n=e.attributes.normal.array,r=/* @__PURE__ */ new Map;for(let e=0;e<t.length;e+=3){let i=`${t[e].toFixed(3)},${t[e+1].toFixed(3)},${t[e+2].toFixed(3)}`,a=r.get(i)??[0,0,0,[]];for(let t=0;t<3;t++)a[t]+=n[e+t];a[3].push(e),r.set(i,a)}for(let[e,t,i,a]of r.values()){let r=Math.hypot(e,t,i)||1;for(let o of a)n[o]=e/r,n[o+1]=t/r,n[o+2]=i/r}}function w5(e,t){let n=e.attributes.position.array,r=e.index.array,i=new Int32Array(n.length/3),a=/* @__PURE__ */ new Map,o=[],s=[];for(let e=0;e<i.length;e++){let t=`${n[e*3].toFixed(4)},${n[e*3+1].toFixed(4)},${n[e*3+2].toFixed(4)}`,r=a.get(t);r===void 0&&(a.set(t,r=o.length),o.push([n[e*3],n[e*3+1],n[e*3+2]]),s.push(/* @__PURE__ */ new Set)),i[e]=r}for(let e=0;e<r.length;e+=3)for(let t=0;t<3;t++){let n=i[r[e+t]],a=i[r[e+(t+1)%3]];n!==a&&(s[n].add(a),s[a].add(n))}for(let e=0;e<2;e++){let e=o.map((e,n)=>{let r=s[n];if(r.size<3)return e;let i=[0,0,0],a=0;for(let t of r){for(let e=0;e<3;e++)i[e]+=o[t][e]/r.size;a+=Math.hypot(o[t][0]-e[0],o[t][1]-e[1],o[t][2]-e[2])/r.size}let c=t*b5(.22,.62,Math.hypot(i[0]-e[0],i[1]-e[1],i[2]-e[2])/(a||1));return e.map((e,t)=>e+(i[t]-e)*c)});for(let t=0;t<o.length;t++)o[t]=e[t]}for(let e=0;e<i.length;e++)n.set(o[i[e]],e*3)}function T5({J:e,b:t}){return e.forme.map(n=>n.livelli.map(([n,r,i],a)=>{let o=new Uint16Array(t,n,r*5),s=new Uint16Array(t,n+r*10,i).slice(),c=new Float32Array(r*3),l=new Float32Array(r*2),u=new ci;for(let t=0;t<r;t++){for(let n=0;n<3;n++)c[t*3+n]=(o[t*5+n]/65535-.5)*2*e.estensione;for(let e=0;e<2;e++)l[t*2+e]=o[t*5+3+e]/65535}return u.setAttribute(`position`,new R(c,3)),u.setAttribute(`uv`,new R(l,2)),u.setIndex(new R(s,1)),a<2&&w5(u,a?.4:.6),C5(u),u}))}function E5(e,{direzioni:t,tinte:n}){let r=e.paesaggio.U,i=new bl({color:0xffffff,roughness:.92,metalness:0,envMapIntensity:.55});i.shadowSide=1,i.defines={USE_UV:``},i.onBeforeCompile=e=>{wf(e),Object.assign(e.uniforms,{uRoccia:r.uRoccia,uRumore:r.uRumore,uGneiss:{value:nS()},uNeve:{value:gf()},uNeveFine:yf,uDirezioni:{value:t},uTinte:{value:n}}),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec3 suolo, curva; varying vec3 vM, vL, vPiano, vTonda; varying float vSu, vNeve; varying mat3 vG;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
        mat4 MM=modelMatrix*instanceMatrix; float gr_=length(MM[0].xyz); vG=mat3(MM)/gr_; vec3 dove_=MM[3].xyz; vTonda=vG*normal;
        vM=(MM*vec4(position,1.)).xyz;
        // la coltre ha un corpo: dove la pietra regge si alza di qualche centimetro, piu' alta sottovento, e muore in pendenza
        { float regge_=smoothstep(.52,.93,vTonda.y), onda_=.5+.5*sin(vM.x*1.9+1.4*sin(vM.z*1.3))*sin(vM.z*2.3+vM.y*1.7); vNeve=clamp(regge_*(.50+.42*onda_+.30*dot(vTonda.xz,vec2(-.8,.6))),0.,1.);
          float alta_=.095*min(gr_,1.5)*vNeve; vM.y+=alta_; transformed+=(vec3(0.,1.,0.)*vG)*alta_/gr_; }
        vL=position*gr_+fract(dove_*.137)*17.;                 // gli strati della trama seguono quelli scolpiti
        vPiano=normalize(vec3(-suolo.x,1.,-suolo.y)); { vec2 q_=vM.xz-dove_.xz; vSu=(vM.y-suolo.z-dot(suolo.xy,q_)-dot(curva,vec3(q_*q_,q_.x*q_.y)))*vPiano.y; }`).replace(`#include <shadowmap_vertex>`,`#if defined(USE_SHADOWMAP)
worldPosition.xyz+=normalize(vG*normal)*.08;
#endif
#include <shadowmap_vertex>`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform sampler2D uDirezioni, uTinte; varying vec3 vM, vL, vPiano, vTonda; varying float vSu, vNeve; varying mat3 vG;
${x9}
${rS}
${_f}
${Tf}`).replace(`#include <color_fragment>`,`#include <color_fragment>
        vec3 nl=normalize(texture2D(uDirezioni,vUv).xyz*2.-1.), tin=texture2D(uTinte,vUv).xyz, nw=normalize(vG*nl), dn, d2, d3=vec3(0.); float lon=length(vViewPosition), presso=1.-smoothstep(7.,24.,lon);
        vec2 s1=strato(vL,nl,1./3.4,dn), s2=strato(vL*vec3(.30,1.7,.30)+3.7,nl,1./1.5,d2), st=s1*.66+s2*.34;   // la seconda e' stirata: le fasce chiare e scure dello gneiss
        vec4 rr=texture2D(uRumore,vM.xz/7.+vM.y*.05), r3=texture2D(uRumore,(vM.xz+vM.y)/1.9);
        if(presso>0. && uNeveFine>.5){ vec2 s3=strato(vL.zyx*vec3(-1.,1.,1.)+1.9,nl.zyx*vec3(-1.,1.,1.),1./.36,d3); st+=(s3-.5)*vec2(.55,.34)*presso; d3*=presso; }
        st.x=(st.x-.48)*1.2+.49+(texture2D(uRumore,(vL.xz+vL.yy*vec2(.7,.4))/.31).b-.5)*.16*presso; float ruvido=(st.x-.5)*.35+(r3.b-.5)*.35, spigolo_=tin.z-.5;
        float mezza=smoothstep(35.,130.,lon); st.x=mix(st.x,.56,mezza*.6); vec3 sasso_=tintaSasso(st,marmo(vM.xz),rr.b*.8+.2*nw.y)*vec3(1.16,1.19,1.24)+vec3(.012,.012,.013);
        sasso_*=1.+clamp(spigolo_*2.2,-.55,.75);                                              // spigoli battuti piu' chiari, fughe scure
        sasso_=mix(sasso_,sasso_*vec3(1.22,.98,.74),smoothstep(.50,.72,rr.g*.6+r3.r*.4)*.4);   // colate di ruggine
        float grani_=1.-smoothstep(2.5,7.,lon); if(grani_>.01){ vec3 al=abs(nl)*vec3(1.,1.15,1.); vec2 g_=al.y>max(al.x,al.z)?vL.xz:al.x>al.z?vL.zy:vL.xy; vec4 t1=texture2D(uRumore,g_/.115), t2=texture2D(uRumore,g_.yx/.047+.3);   // da vicinissimo: quarzo, feldspato e mica, coi grani allungati negli strati
          float chiari=smoothstep(.52,.68,t1.g*.6+t2.a*.4), scuri=smoothstep(.54,.70,t1.a*.55+t2.g*.45); sasso_*=1.+grani_*(.34*chiari-.36*scuri+.22*(t2.b-.5)); d3+=grani_*.32*vec3(t1.g-t2.a,t2.g-.5,t1.a-t2.b); }
        // la neve scolpita ha il bordo netto e sbriciolato; attorno una spolverata sugli appigli
        float bordo_=1.-abs(tin.y*2.-1.), briciole=(r3.g-.5)*.7+ruvido*.8+(texture2D(uRumore,vM.xz/.43+vM.y*.7).a-.5)*.7*presso, a_=vNeve;
        // il disegno dell'orlo: letto di fronte alla faccia, cosi' sulle pareti ripide non si stira in frange
        { vec3 to_=normalize(vTonda); float oriz_=smoothstep(.55,.85,to_.y), lato_=smoothstep(.35,.65,to_.x*to_.x/max(to_.x*to_.x+to_.z*to_.z,1e-4)); vec4 g1_=mix(mix(texture2D(uRumore,vM.xy/1.3),texture2D(uRumore,vM.zy/1.3),lato_),texture2D(uRumore,vM.xz/1.3),oriz_);
          a_+=(g1_.a-.5)*.20+(g1_.g-.5)*.10; if(presso>0.){ vec4 g2_=mix(mix(texture2D(uRumore,vM.xy/.29),texture2D(uRumore,vM.zy/.29),lato_),texture2D(uRumore,vM.xz/.29),oriz_); a_+=(g2_.a-.5)*.055*presso; } }
        // la neve scolpita resta solo dove il piano la regge; il resto e' la coltre alzata qui sopra, che finisce con un orlo a briciole
        float nv=smoothstep(.40,.60,tin.y+briciole*bordo_)*smoothstep(.02,.16,a_); nv=max(nv,smoothstep(.28,.32,a_));
        float spolvero_=smoothstep(.70,.84,s2.x*.42+max(0.,nw.y)*.62+(r3.a-.5)*.34)*.8*smoothstep(.22,.55,nw.y); nv=max(nv,spolvero_);
        nv=max(nv,smoothstep(.86,1.,nw.y*.7+.12*max(0.,dot(nw.xz,vec2(-.8,.6)))+ruvido*.8+uFresca.x*.62)*step(.004,uFresca.x));
        vec2 pf_=abs(nw.y)>.62?vM.xz:abs(nw.x)>abs(nw.z)?vM.zy:vM.xy; vec4 f1_=texture2D(uRumore,pf_/2.7), f2_=texture2D(uRumore,pf_/.47); float su=vSu+(f1_.g-.5)*.20+(f1_.a-.5)*.10+(f2_.a-.5)*.09*presso, sale=(1.-smoothstep(.0,.05,su-.20*max(0.,dot(normalize(vec3(nw.x,.001,nw.z)),vec3(-.8,0.,.6)))));   // il vento l'accumula da una parte; il bordo e' sottile, non una tenda
        vec3 cNeve, nNeve=neveSopra(vM,normalize(mix(mix(nw,normalize(vTonda),.65)+vec3(0.,.2,0.),normalize(vPiano)+nw*.30,sale)),lon,cNeve); nv=max(nv,sale);
        // l'orlo tondo: vicino al bordo la normale si piega in fuori; sotto, la pietra e' bagnata e in ombra
        { float orlo_=(1.-smoothstep(.27,.58,a_))*(1.-sale)*(1.-smoothstep(14.,45.,lon)); vec3 to_=normalize(vTonda); nNeve=normalize(nNeve+vec3(to_.x,-.10,to_.z)*orlo_*1.15);
          cNeve*=mix(vec3(.87,.925,1.),vec3(1.),max(sale,smoothstep(.28,.50,a_))); }
        float sotto_=smoothstep(.10,.27,a_)*(1.-nv)*(1.-smoothstep(12.,40.,lon));
        float umido=max((1.-nv)*smoothstep(.02,.35,tin.y),sotto_*1.25), ombra_=mix(tin.x,1.,max(max(sale,nv*.45),mezza*.55));
        diffuseColor.rgb=mix(sasso_*(1.-.35*umido)*mix(.72,1.,ombra_)*mix(.7,1.,smoothstep(.0,.7,vSu)),cNeve*mix(.84,1.,ombra_),nv); float posata=nv;`).replace(`#include <normal_fragment_maps>`,`normal=normalize((viewMatrix*vec4(mix(normalize(nw+vG*(dn*1.3+d2*.6+d3.zyx*vec3(-1.,1.,1.)*1.2)),nNeve,nv),0.)).xyz);`).replace(`#include <aomap_fragment>`,`reflectedLight.indirectDiffuse*=mix(.34,1.,ombra_); reflectedLight.indirectSpecular*=ombra_*.8; reflectedLight.directDiffuse*=mix(.8,1.,ombra_);`)};let a=i.onBeforeCompile;return i.onBeforeCompile=e=>{a(e),e.fragmentShader=e.fragmentShader.replace(`#include <opaque_fragment>`,Ef(`posata`,`vM`,`lon`)+`#include <opaque_fragment>`)},i.customProgramCacheKey=()=>`rocce`,i}function e7(e,t,n,r){let i=T5(t),a=t.materiale??=E5(e,t);return a.userData.insieme=[0,0],[0,1,2].flatMap(t=>n.map(n=>{let o=r[t],s=i[n][t],c=new Ea(s,a,o);return s.setAttribute(`suolo`,new va(new Float32Array(o*3),3).setUsage(x)),s.setAttribute(`curva`,new va(new Float32Array(o*3),3).setUsage(x)),c.instanceMatrix.setUsage(x),c.count=0,c.visible=!1,c.castShadow=t<2,c.receiveShadow=!0,e.scena.add(l5([c],{largo:1.3,piu:.8,ordina:!0})[0]),c}))}const t7={affiora(e,t){let n=this.affioraPiano(e,t),r;for(;!(r=n.next()).done;);return r.value},*affioraPiano(e,t){let n=t*4096+e,r=this.affioraPer.get(n);if(r)return r;let i=this.ap,a=[],o=6.4,s=e*80,c=t*80,l={},u=(e,t)=>i.altezza(e,t);for(let e=Math.floor(c/o);e*o<c+80;e++,yield)for(let t=Math.floor(s/o);t*o<s+80;t++){let n=(t+.15+.7*x5(t+13,e+5))*o,r=(e+.15+.7*x5(e+41,t+3))*o;if(n<s||r<c||n>=s+80||r>=c+80)continue;let d=Math.round((n-this.x0)/this.p),f=Math.round((r-this.z0)/this.p);if(d<3||f<3||d>=this.w-3||f>=this.h-3)continue;let p=0;for(let e=-2;e<=2;e+=2)for(let t=-2;t<=2;t+=2)p+=this.roc[(f+e)*this.w+d+t]/2295;let m=this.prato[f*this.w+d],h=x5(t+7,e+91);if(m||p<.05&&h>.3)continue;let g=u(n,r),_=u(n+4,r),v=u(n-4,r),y=u(n,r+4),b=u(n,r-4),x=(_-v)/8,S=(y-b)/8,C=Math.hypot(x,S),w=g-(_+v+y+b)/4,T=b5(.34,.62,S5(n/37+5,r/37+2));if(h>(.95*b5(.18,.6,p)+.25*p)*(.62+.38*T)*b5(.12,.45,C+w*.5)+.34*b5(.62,.95,C)*T+.26*b5(.35,.9,w)*T)continue;let E=1.5+2.6*x5(t+17,e+2)**1.6*(.35+.65*b5(.15,.7,p))+.9*b5(.8,1.4,C),D=E*1.45;if(i.piste.vicina(n,r,l),l.margine>-D-3.5||this.riva(n,r)<D+8)continue;let O=!i.paese?.occupato(n,r);for(let e=0;e<8&&O;e++){let t=n+Math.cos(e*.785)*D,a=r+Math.sin(e*.785)*D;(i.celleStrada?.has(Math.floor(t/4)*8192+Math.floor(a/4))||i.paese?.occupato(t,a))&&(O=!1)}if(!O||i.M.rifugi.some(e=>Math.hypot(e.p[0]-n,e.p[1]-r)<30+D)||i.impianti.some(e=>{let t=n-e.valle[0],i=r-e.valle[1],a=t*e.ux+i*e.uz;return a>-40&&a<e.L+40&&Math.abs(t*e.uz-i*e.ux)<9+D})||this.spazi?.some(([e,t,i])=>Math.hypot(e-n,t-r)<i+D+2)||this.acquaVicina(n,r,D+1)||a.some((e,t)=>t%13==0&&Math.hypot(a[t]-n,a[t+2]-r)<(a[t+3]+E)*.62))continue;let k=0;for(let e=0;e<6;e++){let t=Math.cos(e*1.047)*E,i=Math.sin(e*1.047)*E;k=Math.max(k,g+x*t+S*i-u(n+t,r+i))}if(k>E*.75)continue;let A=C>.6?x5(t+3,e+77)<(C>1.05?.97:.88)?0:1:w>.45&&x5(t+3,e+77)<.5?1:2,ee=[.95,.32,.42][A],j=E*.95,te=(u(n+j,r)+u(n-j,r)-2*g)/(2*j*j),ne=(u(n,r+j)+u(n,r-j)-2*g)/(2*j*j),re=(u(n+j,r+j)+u(n-j,r-j)-u(n+j,r-j)-u(n-j,r+j))/(4*j*j);a.push(n,g-Math.max(0,k-E*.12)*.75,r,E,Math.atan2(-x,-S)+(x5(t+29,e)-.5)*(C>.35?.7:5),Math.max(-.4,Math.min(.5,Math.atan(C)-Math.atan(ee))),A,x,S,g,te,ne,re)}return r=new Float32Array(a),this.affioraPer.set(n,r),r},acquaVicina(e,t,n){for(let r=Math.floor((t-n)/80);r<=Math.floor((t+n)/80);r++)for(let i=Math.floor((e-n)/80);i<=Math.floor((e+n)/80);i++)for(let a of this.greti().get(r*4096+i)??[])if(Math.hypot(a[0]-e,a[1]-t)<n+a[2])return!0;return!1},aggiornaAffioramenti(e,t,n){if(!this.scogli)return;let r=vf.affioramenti,i=vf.massiVicini,a=this.giroPietre;if(a.x>1e8&&(a.lavoro=null),n||Math.hypot(e-a.x,t-a.z)>18){a.x=e,a.z=t,a.rifai=!0,a.coda=[];let n=Math.ceil(r/80),i=Math.floor(e/80),o=Math.floor(t/80);for(let s=o-n;s<=o+n;s++)for(let o=i-n;o<=i+n;o++){let n=Math.hypot((o+.5)*80-e,(s+.5)*80-t);n<r+57&&!this.affioraPer.has(s*4096+o)&&a.coda.push([n,o,s])}a.coda.sort((e,t)=>t[0]-e[0])}let o=performance.now(),s=0;for(;(a.lavoro||a.coda.length)&&(n?a.lavoro||a.coda.at(-1)[0]<420:performance.now()-o<1.2);){if(!a.lavoro){let[,e,t]=a.coda.pop();a.lavoro=this.affioraPiano(e,t)}a.lavoro.next().done&&(a.lavoro=null,s++)}if(s&&(a.nuovi+=s),!a.rifai&&!(a.nuovi&&(!a.coda.length&&!a.lavoro||a.nuovi>60)))return;a.rifai=!1,a.nuovi=0;let c=/* @__PURE__ */ new Uint16Array(9),l=new sn;for(let n=Math.floor((t-r)/80);n<=Math.floor((t+r)/80);n++)for(let a=Math.floor((e-r)/80);a<=Math.floor((e+r)/80);a++){let o=this.affioraPer.get(n*4096+a);if(o)for(let n=0;n<o.length;n+=13){let a=Math.hypot(o[n]-e,o[n+2]-t)-o[n+3];if(a>r)continue;let s=(a<i*.28?0:a<i*1.15?1:2)*3+o[n+6];for(;s<9&&c[s]>=this.scogli[s].instanceMatrix.count;)s+=3;if(s>8)continue;let u=this.scogli[s];v5(o,n,l),u.geometry.attributes.suolo.setXYZ(c[s],o[n+7],o[n+8],o[n+9]),u.geometry.attributes.curva.setXYZ(c[s],o[n+10],o[n+11],o[n+12]),u.setMatrixAt(c[s]++,l.matrix)}}this.scogli.forEach((e,t)=>{e.count=c[t],e.visible=c[t]>0,e.instanceMatrix.needsUpdate=e.geometry.attributes.suolo.needsUpdate=e.geometry.attributes.curva.needsUpdate=!0})}},n7=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},r7=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)};function i7(e,t){let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a);return(r7(n,r)*(1-o)+r7(n+1,r)*o)*(1-s)+(r7(n,r+1)*(1-o)+r7(n+1,r+1)*o)*s}const a7={massi(){let e=iS(this.ap,{piano:!0});e.userData.insieme=[0,0],this.D?.rocce?(this.gruppi=e7(this.ap,this.D.rocce,[0,1,2],[40,200,380]),this.scogli=e7(this.ap,this.D.rocce,[3,4,5],[36,170,420])):this.gruppi=[vf.massiFacce,3,1].flatMap(t=>[[11,.78],[23,.92],[37,1.12]].map(([n,r])=>{let i=T9(n,t,r),a=t>3?40:t>1?200:380,o=new Ea(i,e,a);return i.setAttribute(`suolo`,new va(new Float32Array(a*3),3).setUsage(x)),o.instanceMatrix.setUsage(x),o.count=0,o.castShadow=t>1,o.receiveShadow=!0,o.frustumCulled=!1,this.ap.scena.add(o),o}))},semina(e,t){let n=t*4096+e,r=this.massiPer.get(n);if(r)return r;let i=this.ap,a=[],o=4.6,s=e*80,c=t*80,l={};for(let e=Math.floor(c/o);e*o<c+80;e++)for(let t=Math.floor(s/o);t*o<s+80;t++){let n=(t+r7(t+3,e))*o,r=(e+r7(e+29,t))*o;if(n<s||r<c||n>=s+80||r>=c+80)continue;let u=Math.round((n-this.x0)/this.p),d=Math.round((r-this.z0)/this.p);if(u<1||d<1||u>=this.w-1||d>=this.h-1)continue;let f=this.roc[d*this.w+u]/255,p=this.pietrisco[d*this.w+u]/255,m=r7(t+71,e+13),h=n7(.42,.68,i7(n/31+11,r/31));if(m>=f*(.12+.4*h)+p*.55*h+.0016*h||(i.piste.vicina(n,r,l),l.margine>-6||i.paese?.occupato(n,r)||i.celleStrada?.has(Math.floor(n/4)*8192+Math.floor(r/4))||this.riva(n,r)<9)||i.M.rifugi.some(e=>Math.hypot(e.p[0]-n,e.p[1]-r)<26)||i.impianti.some(e=>{let t=n-e.valle[0],i=r-e.valle[1],a=t*e.ux+i*e.uz;return a>-34&&a<e.L+34&&Math.abs(t*e.uz-i*e.ux)<8}))continue;let g=.45+r7(t,e+57)**3*(1.1+f*2.3);a.push(n,i.altezza(n,r)-g*.3,r,g,r7(t+8,e)*6.283,(r7(t,e+8)-.5)*.5,Math.floor(r7(t+5,e+23)*3))}for(let[e,t,r,o,u]of this.greti().get(n)??[]){let n=r7(e,t),d=(r7(t,e)-.5)*1.5*r,f=e+o*d,p=t+u*d;if(n>.6||f<s||p<c||f>=s+80||p>=c+80||(i.piste.vicina(f,p,l),l.margine>-3||i.paese?.occupato(f,p)||this.riva(f,p)<9))continue;let m=.22+.5*n*n*2.4;a.push(f,i.altezza(f,p)-m*.2,p,m,n*37,.2*(n-.3),Math.floor(n*97)%3)}return r=new Float32Array(a),this.massiPer.set(n,r),r},greti(){if(this.grete)return this.grete;let e=this.grete=/* @__PURE__ */ new Map;for(let t of this.D.J.torrenti)for(let n=0;n+1<t.length;n++){let[r,i,a]=t[n],[o,s,c]=t[n+1],l=Math.hypot(o-r,s-i)||1,u=Math.ceil(l/1.3);for(let t=0;t<u;t++){let n=t/u,d=r+(o-r)*n,f=i+(s-i)*n,p=Math.floor(f/80)*4096+Math.floor(d/80);if(this.inStazione?.(d,f))continue;let m=e.get(p);m||e.set(p,m=[]),m.push([d,f,a+(c-a)*n,-(s-i)/l,(o-r)/l])}}return e},sotto(e,t){let n=Math.round(e[t]*10)*1048576+Math.round(e[t+2]*10),r=this.piani??=/* @__PURE__ */ new Map,i=r.get(n);if(!i){let a=e[t],o=e[t+2],s=Math.max(.7,e[t+3]),c=this.ap;r.size>6e3&&r.clear(),r.set(n,i=[(c.altezza(a+s,o)-c.altezza(a-s,o))/(2*s),(c.altezza(a,o+s)-c.altezza(a,o-s))/(2*s),c.altezza(a,o)])}return i},regolaMassi(){this.daFare=!0,this.giroPietre&&(this.giroPietre.x=1e9)},aggiornaMassi(e,t,n){let r=vf.massi,i=vf.massiVicini,a=new sn,o=[0,0,0,0,0,0,0,0,0],s=[];for(let n=Math.floor((t-r)/80);n<=Math.floor((t+r)/80);n++)for(let i=Math.floor((e-r)/80);i<=Math.floor((e+r)/80);i++){let a=Math.hypot((i+.5)*80-e,(n+.5)*80-t);a<r+57&&s.push([a,i,n])}s.sort((e,t)=>e[0]-t[0]);let c=0;this.daFare=!1;for(let[,l,u]of s){if(!n&&!this.massiPer.has(u*4096+l)&&c++){this.daFare=!0;continue}let s=this.semina(l,u);for(let n=0;n<s.length;n+=7){let c=Math.hypot(s[n]-e,s[n+2]-t);if(c>r||s[n+3]<.9&&c>150)continue;let l=s[n+6]+(c<i*Math.min(.6,.14+s[n+3]*.32)&&o[s[n+6]]<40?0:c<i*(.6+s[n+3]*.6)&&o[s[n+6]+3]<200?3:6),u=this.gruppi[l];if(o[l]>=u.instanceMatrix.count)continue;let[d,f,p]=this.sotto(s,n);_5(s,n,d,f,a),u.geometry.attributes.suolo.setXYZ(o[l],d,f,p),u.setMatrixAt(o[l]++,a.matrix)}}this.gruppi.forEach((e,t)=>{e.count=o[t],e.visible=o[t]>0,e.instanceMatrix.needsUpdate=e.geometry.attributes.suolo.needsUpdate=!0})},aggiornaPiedi(e,t){let n=this.piedi??=/* @__PURE__ */ new Map,r=!1;for(let i=Math.floor(t/80)-1;i<=Math.floor(t/80)+1;i++)for(let t=Math.floor(e/80)-1;t<=Math.floor(e/80)+1;t++){let e=i*4096+t,a=this.massiPer.get(e);if(!a||n.has(e)||r)continue;let o=[];for(let e=0;e<a.length;e+=7){let t=a[e+3];t>.55&&o.push({x:a[e],z:a[e+2],r:.25*t,alto:Math.min(.55,.2*t),largo:.68+1.42*t,chiuso:!0})}o.sort((e,t)=>t.r-e.r),o.length=Math.min(o.length,26);let s=o.length?_x(this.ap,o):[];n.set(e,s);for(let e of s)this.ap.scena.add(e);r=o.length>0}for(let[r,i]of n){let a=(r%4096+6144)%4096-2048,o=Math.round((r-a)/4096);if(Math.hypot((a+.5)*80-e,(o+.5)*80-t)>260){for(let e of i)e.removeFromParent(),e.geometry.dispose();n.delete(r)}}return r},urto(e,t){if(Math.abs(e-this.centro[0])<110&&Math.abs(t-this.centro[1])<90&&this.riva(e,t)<1)return this.centro;if(this.ap.aPiedi)return null;let n=this.sagome?.dentro(e,t);return n?n.l<1?[n.x,n.z]:[e-n.nx,t-n.nz]:null}},o7=.106,s7=.006,c7=[.55,1.05],l7=Math.PI*2,{sin:u7,cos:d7}=Math;function f7(){let e=[];function t(t,n,r){let i=t.attributes.position,a=new Float32Array(i.count*3),o=new L(r);for(let e=0;e<i.count;e++)o.toArray(a,e*3);return t.deleteAttribute(`uv`),t.setAttribute(`color`,new R(a,3)),e.push(o8(t,n)),t}function n(e,n,r=!1){let i=[0];for(let e=1;e<=16;e++)!r&&(e===1||e===10)?i.push(e-.085,e,e+.085):i.push(e);let a=i.length-1,o=t(new cl(e.map(([e,t])=>new N(e,t)),a),r?`opacoD`:`asse`,n),{position:s,color:c}=o.attributes;for(let t=0;t<s.count;t++){let n=i[Math.floor(t/e.length)],[a,o,l]=e[t%e.length],u=r?0:n===1?ue.smoothstep(o,.59,1):n===10?ue.smoothstep(.6-o,0,.48):0,d=n*l7/16+u*.009*u7(22*o),f=a*(1+.044*u7(3*d)+.024*d7(7*d)-.055*u),p=f*u7(d),m=f*d7(d),h=(.19*p+.046*m+.042*a*d7(5*d))*ue.smoothstep(o,1.07,1.11);s.setXYZ(t,p+(r?-.012:0),o+h,m);let g=l*(1-.8*u)*(r?1:1+.13*d7(3*d+.4)+.19*u7(7*d-o*.2));c.setXYZ(t,c.getX(t)*g,c.getY(t)*g,c.getZ(t)*g)}let l=[],u=e.length,d=t=>e[t%u][0]===0?t%u:t;for(let e=0;e<o.index.count;e+=3){let t=d(o.index.getX(e)),n=d(o.index.getX(e+1)),r=d(o.index.getX(e+2));t!==n&&n!==r&&t!==r&&l.push(t,n,r)}o.setIndex(l),o.computeVertexNormals();let f=o.attributes.normal;for(let t=0;t<e.length;t++){let n=t+a*e.length,r=new F().fromBufferAttribute(f,t).add(new F().fromBufferAttribute(f,n)).normalize();f.setXYZ(t,r.x,r.y,r.z),f.setXYZ(n,r.x,r.y,r.z)}}n([[.085,-.24,.33],[.084,.032,.56],[.081,.14,.96],[.077,.5,.98],[.077,.55,.5],[.076,.59,.93],[.071,1,1],[.071,1.05,.58],[.07,1.1,.97],[.069,1.118,.97],[.063,1.125,1.4],[0,1.125,1.18]],8413513),n([[0,1.111,.49],[.071,1.111,.56],[.082,1.124,.78],[.077,1.147,.96],[.058,1.162,1],[.033,1.169,.99],[0,1.172,1]],0xe7f0ff,!0);for(let e of c7){let n=e<1?.083:.077;t(new cl([[n-.015,-.018],[n-.003,-.018],[n,-.015],[n,.015],[n-.003,.018],[n-.015,.018]].map(([t,n])=>new N(t,e+n)),14),`metalloD`,8423049);let r=e+.02-s7;t(new So(.009,.013,.025,8).rotateX(Math.PI/2).translate(0,r,.071),`metalloD`,5529189),t(new dl(.025,.005,6,12).rotateY(Math.PI/2).translate(0,r,o7),`metalloD`,0xb9c2c9),t(new So(.016,.016,.005,10).rotateX(Math.PI/2).translate(0,r,-n),`metalloD`,5068381),t(new So(.011,.011,.011,6).rotateX(Math.PI/2).translate(0,r,-n-.006),`metalloD`,0x99a3aa),t(new So(.006,.005,.006,8).rotateX(Math.PI/2).translate(0,r,-n-.013),`metalloD`,6450804)}return cd(e)}function p7(){let e=new So(.07,.085,1.25,5).translate(0,.5,0),{position:t,normal:n}=e.attributes,r=new z(new Float32Array(t.count*3),3),i=new L(0xe7f0ff),a=new L(6112563);for(let e=0;e<t.count;e++){let o=n.getY(e)>.9?i:a;r.setXYZ(e,o.r,o.g,o.b),o===i&&!t.getX(e)&&!t.getZ(e)&&t.setY(e,1.172)}return e.setAttribute(`color`,r),e}function m7(e,t){let n=[],r=t.length;for(let i=0;i<r;i++){let a=t[i],o=t[(i+1)%r];if(n.push(a),!a||!o)continue;let s,c=.4;for(let t=1;t<8;t++){let n=a.clone().lerp(o,t/8),r=e.altezza(n.x,n.z);r-n.y>c&&(c=r-n.y,s=n.setY(r))}s&&e.piste.vicina(s.x,s.z).margine<-2&&n.push(s)}return n}function h7(e){let t=e.length;return e.map((n,r)=>{if(!n)return null;let i=e[(r+t-1)%t]||n,a=e[(r+1)%t]||n,o=Math.atan2(i.z-a.z,a.x-i.x),s=new it().makeRotationY(o).setPosition(n);return s.scale(new F(1+.085*u7(3.41*r),1,1)),{p:n,matrice:s,anello:new F(0,0,o7).applyMatrix4(s),verso:new F(u7(o),0,d7(o)),vicino:!1}})}function g7(e){let t=[],n=[],r=[],i=[],a=[],o=[],s=new L,c=new F,l=new F,u=new F;for(let d=0;d<e.length;d++){let f=e[d],p=e[(d+1)%e.length];if(!f||!p)continue;let m=p.anello.clone().sub(f.anello),h=Math.hypot(m.x,m.z),g=Math.min(.12,h*h*(.00188+28e-5*u7(d*7))),_=new F(-m.z/h,0,m.x/h),v=new F,y=t.length/3,b=a.length/3;for(let e of c7){function o(t){return u.copy(f.anello).addScaledVector(m,t),u.y+=e-4*g*t*(1-t),u}for(let e=0;e<4;e++)o(e/4).toArray(a,a.length),o((e+1)/4).toArray(a,a.length);let d=t.length/3;function b(e,a,h){o(e);let b=e===0?f.verso:e===1?p.verso:_;b===_?(l.copy(m),l.y+=4*g*(2*e-1),v.crossVectors(_,l).normalize()):v.set(0,1,0),s.setHex(h);let x=t.length/3;for(let e=0;e<6;e++){let o=l7*e/6;if(c.copy(v).multiplyScalar(d7(o)).addScaledVector(b,u7(o)),n.push(c.x,c.y,c.z),t.push(u.x+a*c.x,u.y+a*c.y,u.z+a*c.z),r.push(s.r,s.g,s.b),y||x===d)continue;let l=x+e,f=x+(e+1)%6;i.push(l-6,f-6,l,l,f-6,f)}}let x=5328714;b(0,s7,x);let S=[[.039,.006,x],[.042,.01,9476253],[.048,.01,6055016],[.052,.009,8225930],[.084,.01,0xb0b8bd],[.087,.006,x]];for(let[e,t,n]of S)b(e/h,t,n);for(let e=1;e<8;e++)b(e/8,s7,x);for(let e=S.length-1;e>=0;e--){let[t,n,r]=S[e];b(1-t/h,n,r)}b(1,s7,x)}o.push({a:f,b:p,inizio:y,da:b,aLinea:a.length/3})}let d=new ci,f=new ci;d.setAttribute(`position`,new z(t,3)),d.setAttribute(`normal`,new R(Int16Array.from(n,e=>Math.round(e*32767)),3,!0)),d.setAttribute(`color`,new R(Uint8Array.from(r,e=>Math.round(e*255)),3,!0)),d.setIndex(new R(new Uint16Array(i.length*o.length),1)),f.setAttribute(`position`,new z(a,3)),f.setIndex(Array.from({length:a.length/3},(e,t)=>t));let p=new Uint16Array(i);for(let e of[d,f])e.index.setUsage(x),e.computeBoundingSphere();function m(e,t){e.setDrawRange(0,t),e.index.clearUpdateRanges(),t&&(e.index.addUpdateRange(0,t),e.index.needsUpdate=!0)}return{tubi:d,segni:f,seleziona:function(){let e=0,t=0;for(let n of o)if(n.a.vicino||n.b.vicino)for(let t=0;t<p.length;t++)d.index.array[e++]=n.inizio+p[t];else for(let e=n.da;e<n.aLinea;e++)f.index.array[t++]=e;m(d,e),m(f,t)}}}function _7(e,t){let n=h7(m7(e,t)),r=n.filter(Boolean),{tubi:i,segni:a,seleziona:o}=g7(n),s=new _i,c=r.length,l=new F,u=new Ea(p7(),new bl({vertexColors:!0,roughness:.9}),c),d=new Ea(f7(),c8(),c),f=new ma(i,new bl({vertexColors:!0,metalness:.48,roughness:.42})),p=new _o(a,new io({color:3812386}));u.castShadow=d.castShadow=d.receiveShadow=f.receiveShadow=!0,s.name=`Recinto Rinneralm`,s.add(u,d,f,p);let m=new Tr().setFromPoints(r.map(e=>e.p));m.radius+=1.4,u.boundingSphere=d.boundingSphere=m;let h=-1;function g(e){let t=e*e,n=h<0;for(let e of r){let r=l.distanceToSquared(e.p)<t*(e.vicino?1.16:1);r!==e.vicino&&(n=!0,e.vicino=r)}if(n){u.count=d.count=0;for(let e of r){let t=e.vicino?d:u;t.setMatrixAt(t.count++,e.matrice)}h=d.count,u.instanceMatrix.needsUpdate=d.instanceMatrix.needsUpdate=!0,u.visible=u.count>0,d.visible=h>0,o(),f.visible=i.drawRange.count>0,p.visible=a.drawRange.count>0}}return g(0),s.update=e=>{l.setFromMatrixPosition(e.matrixWorld);let t=(10+3*nf.ora.dettaglio)*e.zoom;!h&&l.distanceToSquared(m.center)>(m.radius+t)**2||g(t)},s}const v7={sponda:.32,fino:11,regge:3.5},y7={pieno:.3,cala:16,x:436},b7={x:395,z:455,a:9,b:18,angolo:3.2,porta:14.6},x7={x:[409.5,413.6],z:451.5,a:1.55,b:15,casa:11},S7={x:404,z:486,a:18,b:9.5},C7=e=>e.toFixed(3),w7=`
float spessoreGhiaccio(vec2 p,float dentro){ // metri: src/lago-ghiaccio.js
  float o=${C7(y7.x)}+4.*sin(p.y*.11)+2.4*sin(p.y*.29+1.);
  return max(${C7(v7.sponda)}*clamp(1.-dentro/${C7(v7.fino)},0.,1.),${C7(y7.pieno)}*clamp((o-p.x)/${C7(y7.cala)},0.,1.));
}
float scatola(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
/** Quanto è spalato: 1 sul campo, sulle corsie e sull'anello. */
float spalato(vec2 p){
  float d=scatola(p-vec2(${C7(b7.x)},${C7(b7.z)}),vec2(${C7(b7.a+.1)},${C7(b7.b+.1)}),${C7(b7.angolo)});
  for(int i=0;i<2;i++) d=min(d,scatola(p-vec2(i==0?${C7(x7.x[0])}:${C7(x7.x[1])},${C7(x7.z)}),vec2(${C7(x7.a)},${C7(x7.b)}),.3));
  vec2 e=(p-vec2(${C7(S7.x)},${C7(S7.z)}))/vec2(${C7(S7.a)},${C7(S7.b)}); d=min(d,(length(e)-1.)*${C7(S7.b)});
  return 1.-smoothstep(-.15,.55,d);
}
/** Le righe tinte sotto il ghiaccio: x rosso, y blu. */
vec2 righeGhiaccio(vec2 p,float w){
  vec2 q=p-vec2(${C7(b7.x)},${C7(b7.z)}), a=abs(q); vec2 c=vec2(0.);
  #define RIGA(d,l) (1.-smoothstep((l)-w,(l)+w,abs(d)))
  if(a.x<${C7(b7.a)}&&a.y<${C7(b7.b)}){
    c.x=max(max(RIGA(q.y,.09),RIGA(a.y-${C7(b7.porta)},.03)),RIGA(length(q)-2.4,.03)); c.x=max(c.x,1.-smoothstep(.12-w,.12+w,length(q)));
    c.y=RIGA(a.y-5.2,.09); vec2 g=vec2(a.x,a.y-${C7(b7.porta)}); if(g.y<0.) c.x=max(c.x,RIGA(length(g)-1.5,.03));
  }
  for(int i=0;i<2;i++){ vec2 r=p-vec2(i==0?${C7(x7.x[0])}:${C7(x7.x[1])},${C7(x7.z)}); if(abs(r.x)<${C7(x7.a)}&&abs(r.y)<${C7(x7.b)}){
    vec2 h=vec2(r.x,abs(r.y)-${C7(x7.casa)}); c.x=max(c.x,max(RIGA(abs(h.y)-3.,.025)*step(abs(h.x),1.5),RIGA(abs(r.x)-1.5,.02))); c.y=max(c.y,max(RIGA(h.x,.012),RIGA(h.y,.012))*step(length(h),.35)); } }
  return c;
}`,T7=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)},E7=.72,e9=`
          if(uInsieme>.5){ // l'acqua appena mossa stende il riflesso in verticale: cinque altezze attorno a quella dello specchio fermo
            vec3 vW=geometryViewDir*mat3(viewMatrix), nS=normalize(mix(vec3(0.,1.,0.),geometryNormal*mat3(viewMatrix),.30)), rW=reflect(-vW,nS); float alto=abs(rW.y)/max(length(rW.xz),.01), gira=atan(rW.z,rW.x)/6.2831853, c=0.; vec3 mo=vec3(0.);
            for(int i=0;i<5;i++){ float h=max(.004,alto+(float(i)-1.6)*(.020+.10*alto)); vec4 m=textureLod(uSpecchio,vec2(gira,min(h/${E7},.985)),0.); float k=smoothstep(.10,.28,m.a)*step(h,${E7}); if(k<=0.) continue;
              vec3 n=vec3(m.g*2.-1.,0.,m.b*2.-1.); n.y=sqrt(max(.02,1.-dot(n.xz,n.xz))); vec3 al=mix(vec3(.030,.040,.032),vec3(.80,.83,.88),m.r), T=exp(-exp2((m.a-.3)/.7*9.5)*62.*(uRay+uAria.x));
              mo+=k*(al*RECIPROCAL_PI*(directionalLights[0].color*max(0.,dot(n,uSoleV))*.92+luceCielo(n,1.))*T+cieloVerso(normalize(vec3(rW.x,.05,rW.z)))*(1.-T)); c+=k; }
            radiance=radiance*(1.-c*.2)+mo*.2; }`,t9={specchio(){let t=this.quotaFuori(),[n,r]=this.centro,a=this.livello,o=/* @__PURE__ */ new Uint8Array(98304);for(let e=0;e<512;e++){let i=e/512*2*Math.PI,s=Math.cos(i),c=Math.sin(i),l=0;for(let i=130;i<45e3&&l<48;i*=1.03){let u=n+s*i,d=r+c*i,f=Math.max(Math.abs(u),Math.abs(d))<12e3?Math.max(0,this.ap.coperto(u,d)):0,p=t(u,d)+(f>.5?16:0)-i*i/127e5,m=Math.min(48,Math.ceil((p-a)/i/E7*48));if(m<=l)continue;let h=Math.max(12,i*.02),g=(t(u-h,d)-t(u+h,d))/(2*h),_=(t(u,d-h)-t(u,d+h))/(2*h),v=Math.hypot(g,1,_),y=Math.hypot(g,_),b=[(1-.92*Math.min(1,f))*(1-.8*Math.min(1,Math.max(0,(y-.75)/.5)))*255,(g/v*.5+.5)*255,(_/v*.5+.5)*255,(.3+.7*Math.min(1,Math.log2(i/62)/9.5))*255];for(;l<m;l++)o.set(b,(l*512+e)*4)}}let s=new _a(o,512,48,c);return s.wrapS=e,s.magFilter=s.minFilter=i,s.needsUpdate=!0,s},lago(){let e=this.contorno,[t,n]=this.centro,r=[-2.5,0,2.5,5.5,8,10,12.5,18,30],i=e.length,a=[],o=[],s=[];for(let i of r)for(let[r,s]of e){let e=Math.hypot(t-r,n-s)||1,c=Math.min(.96,i/e),l=r+(t-r)*c,u=s+(n-s)*c;a.push(l,this.livello,u),o.push(-this.riva(l,u))}a.push(t,this.livello,n),o.push(-this.riva(t,n));for(let e=0;e+1<r.length;e++)for(let t=0;t<i;t++){let n=e*i+t,r=e*i+(t+1)%i,a=n+i,o=r+i;s.push(n,a,r,r,a,o)}for(let e=0;e<i;e++)s.push((r.length-1)*i+e,a.length/3-1,(r.length-1)*i+(e+1)%i);let c=new ci;c.setAttribute(`position`,new z(a,3)),c.setAttribute(`riva`,new z(o,1)),c.setAttribute(`normal`,new z(a.map((e,t)=>+(t%3==1)),3)),c.setIndex(s);let l=new bl({color:new L(.006,.034,.042),roughness:.06,metalness:0,envMapIntensity:1,side:2});l.userData.insieme=[0,0];let u={value:this.specchio()},d=this.onde=Array.from({length:12},()=>new et(0,0,99,0));l.onBeforeCompile=e=>{e.uniforms.uOnde={value:d},e.uniforms.uSpecchio=u,e.uniforms.uRumore=this.U.uRumore,e.uniforms.uTempo=this.U.uTempo,e.uniforms.uNeve={value:gf()},e.uniforms.uNeveFine=yf,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float riva; varying float vR; varying vec3 vM;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vR=riva; vM=position;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform sampler2D uRumore, uSpecchio; uniform float uTempo; uniform vec4 uOnde[12]; varying float vR; varying vec3 vM; float ghiaccioQui=0.;`+_f+w7).replace(`#include <lights_fragment_maps>`,`#include <lights_fragment_maps>`+e9).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
          { vec3 s=reflectedLight.directSpecular, t=directionalLights[0].color*.32+1e-4; reflectedLight.directSpecular=s/(1.+s/t); } // il sole sull'acqua scintilla, non brucia una chiazza
          if(ghiaccioQui>0.){ vec3 s=reflectedLight.directSpecular*mix(1.,.55,ghiaccioQui); vec3 tetto=directionalLights[0].color*.075+1e-4; reflectedLight.directSpecular=mix(s,s/(1.+s/tetto),ghiaccioQui); }`).replace(`#include <color_fragment>`,`#include <color_fragment>
          vec4 r1=texture2D(uRumore,vM.xz/61.), r2=texture2D(uRumore,vM.xz/15.);
          float alto=spessoreGhiaccio(vM.xz,vR), ghiaccio=smoothstep(.030,.062,alto-(r1.r-.5)*.030-(r2.g-.5)*.022) /* si vede dove regge davvero: lago-ghiaccio.js */, pieno=smoothstep(.055,.20,alto+(r1.b-.5)*.05), spala=spalato(vM.xz); ghiaccioQui=ghiaccio; float orlo=smoothstep(3.4,1.6,vR+(r2.r-.5)*5.);
          // sottile è scuro, ci si vede l'acqua sotto; spesso è chiaro e lattiginoso, con le bolle ferme a mezz'altezza
          vec4 r3=texture2D(uRumore,vM.xz/2.3), r4=texture2D(uRumore,(vM.xz-(cameraPosition-vM).xz/max(.3,cameraPosition.y-vM.y)*-.09)/3.7);
          vec3 lastraSu=mix(vec3(.030,.075,.092),mix(vec3(.36,.50,.59),vec3(.47,.60,.67),spala)*(.85+.3*r2.b),pieno); lastraSu+=vec3(.16,.19,.20)*smoothstep(.66,.80,r4.g)*mix(.35,1.,pieno);
          diffuseColor.rgb=mix(diffuseColor.rgb,lastraSu,ghiaccio);
          // sul ghiaccio: neve portata dal vento a lingue, e le crepe chiare che corrono da una sponda all'altra
          vec2 ce=(texture2D(uRumore,vM.xz/83.+.4).rg-.5)*.5+(r2.ba-.5)*.10; float c1=abs(fract(dot(vM.xz,vec2(.031,.017))+ce.x)-.5), c2=abs(fract(dot(vM.xz,vec2(-.013,.037))+ce.y)-.5);
          float crepa=(1.-smoothstep(.002,.010,min(c1,c2)))*ghiaccio;
          float lingue=smoothstep(.50,.62,texture2D(uRumore,vec2(dot(vM.xz,vec2(.8,-.6))/90.,dot(vM.xz,vec2(.6,.8))/26.)).g+(r2.r-.5)*.25)*ghiaccio*(1.-spala)*mix(.45,1.,pieno);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.74,.80),crepa*.55);
          orlo=max(orlo,lingue*.92);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.85,.93),orlo);
          if(spala>.01){ vec2 riga=righeGhiaccio(vM.xz,max(.012,fwidth(vM.x)+fwidth(vM.z)))*spala*.62*(.75+.5*r3.r); diffuseColor.rgb=mix(mix(diffuseColor.rgb,vec3(.42,.045,.05),riga.x),vec3(.05,.12,.40),riga.y); }
          // la grana: brina finissima e graffi vecchi, che spezzano il sole invece di farne una chiazza
          float granaG=ghiaccio*(1.-orlo); diffuseColor.rgb+=granaG*.055*(r3.b-.35)*pieno;`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
{ vec4 g1=texture2D(uRumore,vM.xz/4.1), g2=texture2D(uRumore,vM.xz/29.); roughnessFactor=mix(mix(roughnessFactor,mix(.13,.24,pieno)+.22*smoothstep(.42,.72,g2.r*.6+g1.g*.4),ghiaccio),.9,orlo); }`).replace(`#include <normal_fragment_maps>`,`
          { vec2 w=(texture2D(uRumore,vM.xz/17.+uTempo*vec2(.011,.008)).rg+texture2D(uRumore,vM.xz/7.-uTempo*vec2(.009,.015)).ba-1.)*.050*(1.-ghiaccio);
            for(int i=0;i<12;i++){ vec4 o=uOnde[i]; if(o.z<4.5){ vec2 v=vM.xz-o.xy; float l=length(v), s=l-.2-.85*o.z, q=s/(.32+.16*o.z); if(abs(q)<2.5) w+=v/max(l,.05)*(sin(s*13.)*exp(-q*q)*exp(-o.z*.75)/(1.+.45*l)*o.w*.42*(1.-ghiaccio)); } } // le increspature piegano il riflesso, non sono cerchi disegnati
            w-=neveTrama(vM.xz,13.,0.)*.35*orlo; w+=(texture2D(uRumore,vM.xz/5.7).rg+texture2D(uRumore,vM.xz/1.1).ba-1.)*.030*ghiaccio*(1.-orlo); normal=normalize(normal+(viewMatrix*vec4(w.x,0.,w.y,0.)).xyz); }`)};let f=new ma(c,l);f.receiveShadow=!0,this.ap.scena.add(f);let p=[];for(let r=0;r<i;r++){let[i,a]=e[r],o=Math.hypot(i-t,a-n)||1,s=i+(i-t)/o*4.2,c=a+(a-n)/o*4.2;p.push(this.ap.piste.vicina(s,c).margine<-2?new F(s,this.ap.altezza(s,c),c):null)}this.ap.scena.add(_7(this.ap,p))},inStazione(e,t){return e>178&&e<275&&t>-1338&&t<-1215||(this.partenze??=this.ap.impianti.flatMap(e=>e.annessi.filter(e=>e.D.tipo===`partenza`).map(t=>[t.x,t.z,-e.ux,-e.uz])),this.partenze.some(([n,r,i,a])=>{let o=e-n,s=t-r,c=o*i+s*a;return Math.abs(o*a-s*i)<44&&c>-12&&c<34}))},torrenti(){let e=this.ap,t=(t,n)=>t>e.min[0]&&t<e.max[0]&&n>e.min[1]&&n<e.max[1],n=/* @__PURE__ */ new Map;for(let r of this.D.J.torrenti){let i=[];for(let e=0;e+1<r.length;e++){let[t,n,a]=r[e],[o,s,c]=r[e+1],l=Math.max(1,Math.ceil(Math.hypot(o-t,s-n)/4.5));for(let e=0;e<l;e++)i.push([t+(o-t)*e/l,n+(s-n)*e/l,a+(c-a)*e/l])}i.push(r[r.length-1]);let a=T7(r[0][0],r[0][1])*500,o=null;for(let r=0;r<i.length;r++){let[s,c,l]=i[r],u=i[Math.max(0,r-1)],d=i[Math.min(i.length-1,r+1)],f=Math.hypot(d[0]-u[0],d[1]-u[1])||1,p=-(d[1]-u[1])/f,m=(d[0]-u[0])/f;a+=r?Math.hypot(s-i[r-1][0],c-i[r-1][1]):0;let h=t(s,c),g=!h||!this.inStazione(s,c)&&e.piste.vicina(s,c).margine<-1.5&&!e.paese?.occupato(s,c)&&this.riva(s,c)>6,_=[];for(let t of[-1,0,1]){let n=s+p*t*l*1.5,r=c+m*t*l*1.5;_.push(n,h?e.altezza(n,r)+(t?.22:.12):this.quotaLontana(n,r)+.8,r)}let v=Math.floor(s/900)*4096+Math.floor(c/900),y=n.get(v);if(y||n.set(v,y={pos:[],dat:[],ver:[],idx:[]}),o&&(g||o.libero)){let e=y.pos.length/3;y.pos.push(...o.qui,..._);for(let[e,t]of[[o.lun,o.libero],[a,g]])for(let n of[-1,0,1])y.dat.push(n,e,t?1+l*1.5:0);for(let e=0;e<6;e++)y.ver.push(p,m);for(let t of[0,1])y.idx.push(e+t,e+3+t,e+t+1,e+t+1,e+3+t,e+4+t)}o={qui:_,lun:a,libero:g}}}let r=new bl({color:new L(.02,.034,.034),roughness:.16,metalness:0,envMapIntensity:.42,transparent:!0,depthWrite:!1,side:2,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-3});r.userData.insieme=[0,0],r.onBeforeCompile=e=>{e.uniforms.uRumore=this.U.uRumore,e.uniforms.uTempo=this.U.uTempo,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec3 corso; attribute vec2 verso; varying vec3 vC, vM; varying vec2 vV;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vC=corso; vM=position; vV=verso;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
        uniform sampler2D uRumore; uniform float uTempo; varying vec3 vC, vM; varying vec2 vV; float acqua=0., bianco=1., largo=1.;`).replace(`#include <color_fragment>`,`#include <color_fragment>
          largo=max(vC.z-1.,.6); vec4 r1=texture2D(uRumore,vec2(vC.y/150.,.31)), r2=texture2D(uRumore,vec2(vC.y/23.,vC.x*.21+.6)), r3=texture2D(uRumore,vM.xz/5.3);
          float a=abs(vC.x+(r1.b-.5)*.5)+(r2.r-.5)*.55+(r1.g-.5)*.4+(r3.r-.5)*.10;
          float scoperto=smoothstep(.20,.30,r1.r+(r2.g-.5)*.22);                 // i ponti di neve
          a+=(1.-scoperto)*.5;
          acqua=(1.-smoothstep(.30,.325,a)); float gelo=(1.-smoothstep(.34,.40,a))*(1.-acqua), conca=1.-smoothstep(.36,.72,a);
          float schiuma=smoothstep(.60,.78,texture2D(uRumore,vec2(vC.y/5.2-uTempo*.30,vC.x*largo/2.4)).g*.62+texture2D(uRumore,vec2(vC.y/1.9-uTempo*.62,vC.x*largo/.8)).b*.42);
          vec3 letto=mix(mix(diffuseColor.rgb,vec3(.085,.075,.055),.55*r3.a),vec3(.62,.68,.71),schiuma*.65);
          // la sponda non ha un colore suo: è solo l'ombra azzurra della conca, così si fonde con qualunque neve
          diffuseColor.rgb=mix(mix(vec3(.03,.09,.24),vec3(.50,.62,.70),gelo),letto,acqua); bianco=1.-acqua*(1.-schiuma*.6);
          // il letto è più basso della neve: la sponda verso il sole fa ombra sull'acqua, quella di fronte prende luce sul ciglio
          float ombraRiva=clamp(dot(normalize(vV+1e-5)*sign(vC.x),vec2(-.636,.772))*1.6,-1.,1.)*smoothstep(.04,.2,abs(vC.x));
          diffuseColor.rgb*=1.-.55*max(0.,ombraRiva)*smoothstep(.02,.26,a)*acqua;
          float ciglio=smoothstep(.33,.40,a)*(1.-smoothstep(.42,.62,a)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.94,.95),ciglio*max(0.,-ombraRiva)*.8);
          diffuseColor.a=max(max(acqua*.97,gelo*.85),conca*conca*mix(.42,.72,max(0.,ombraRiva)))*step(.5,vC.z)*(1.-smoothstep(.86,1.,abs(vC.x)))*scoperto;`).replace(`#include <opaque_fragment>`,`outgoingLight=mix(outgoingLight,mix(vec3(dot(outgoingLight,vec3(.3,.6,.1))),outgoingLight,.30)*vec3(.50,.55,.54),acqua*(1.-bianco)); // fra le sponde l'acqua specchia neve e ombra, non il cielo aperto
#include <opaque_fragment>`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,.86,bianco);`).replace(`#include <normal_fragment_maps>`,`
          { normal=normalize(vNormal); // il nastro guarda sempre in su, da qualunque parte giri
            vec2 w=(texture2D(uRumore,vec2(vC.y/3.4-uTempo*.36,vC.x*largo/1.9)).rg+texture2D(uRumore,vec2(vC.y/1.3-uTempo*.72,vC.x*largo/.7)).ba-1.)*.16*acqua; normal=normalize(normal+(viewMatrix*vec4(w.x,0.,w.y,0.)).xyz); }`)};for(let e of n.values()){if(!e.idx.length)continue;let t=new ci;t.setAttribute(`position`,new z(e.pos,3)),t.setAttribute(`corso`,new z(e.dat,3)),t.setAttribute(`verso`,new z(e.ver,2)),t.setIndex(e.idx),t.computeVertexNormals(),t.computeBoundingSphere();let n=t.attributes.normal;for(let e=0;e<n.count;e++)n.getY(e)<0&&n.setXYZ(e,-n.getX(e),-n.getY(e),-n.getZ(e));let i=new ma(t,r);i.renderOrder=1,this.ap.scena.add(i)}}},n9=(e,t,n)=>{let r=Math.sin(e*127.1+t*311.7+n*74.7)*43758.5453;return r-Math.floor(r)};function r9(e,t,n){let r=new Float32Array(e*t);for(let i=0;i<t;i++)for(let t=0;t<e;t++)r[i*e+t]=n9(t,i,n);return(n,i)=>{let a=(n%1+1)%1*e,o=(i%1+1)%1*t,s=a|0,c=o|0,l=a-s,u=o-c,d=l*l*(3-2*l),f=u*u*(3-2*u),p=(s+1)%e,m=(c+1)%t;return(r[c*e+s]*(1-d)+r[c*e+p]*d)*(1-f)+(r[m*e+s]*(1-d)+r[m*e+p]*d)*f}}const i9=(e,t,n,r)=>{let i=Array.from({length:r},(r,i)=>r9(e<<i,t<<i,n+i*13));return(e,t)=>{let n=0,r=.5,a=0;for(let o of i)n+=r*o(e,t),a+=r,r*=.55;return n/a}};function a9(t,n){let r=new _a(n,t,t,c);return r.wrapS=r.wrapT=e,r.magFilter=i,r.minFilter=a,r.generateMipmaps=!0,mf(r),r.needsUpdate=!0,r}const o9=e=>Math.max(0,Math.min(255,Math.round(e*255)));function s9(e=512){let t=[];for(let e=0;e<12;e++)for(let n=0;n<7;n++)t.push([n+.15+.7*n9(n,e,1),e+.15+.7*n9(n,e,2),n9(n,e,3),(n9(n,e,4)-.5)*1.2,(n9(n,e,5)-.5)*1.6]);let n=i9(4,4,21,3),r=i9(4,4,57,3),i=i9(24,24,5,4),a=i9(11,4,9,4),o=i9(5,7,31,4),s=new Float32Array(e*e),c=new Float32Array(e*e),l=new Float32Array(e*e);for(let u=0;u<e;u++)for(let d=0;d<e;d++){let f=d/e,p=u/e,m=f*7+(n(f,p)-.5)*2.4,h=p*12+(r(f,p)-.5)*2.2,g=Math.floor(m),_=Math.floor(h),v=1e9,y=1e9,b=null,x=0,S=0;for(let e=-1;e<=1;e++)for(let n=-1;n<=1;n++){let r=g+n,i=_+e,a=t[(i%12+12)%12*7+(r%7+7)%7],o=m-(a[0]+r-(r%7+7)%7),s=(h-(a[1]+i-(i%12+12)%12))*1.25,c=o*o+s*s;c<v?(y=v,v=c,b=a,x=o,S=s):c<y&&(y=c)}let C=Math.min(1,(Math.sqrt(y)-Math.sqrt(v))*3.2),w=1-Math.abs(a(f,p)*2-1),T=Math.max(0,(w-.86)/.14),E=u*e+d;s[E]=.55*(b[2]+b[3]*x*.5+b[4]*S*.5)*Math.min(1,C*1.6)+.2*C+.32*i(f,p)-.22*T,l[E]=Math.max(1-C,T),c[E]=.52+(b[2]-.5)*.26+(i(f,p)-.5)*.38+(o(f,p)-.5)*.45-.17*l[E]}let u=new Uint8Array(e*e*4),d=i9(5,9,77,4);for(let t=0;t<e;t++)for(let n=0;n<e;n++){let r=t*e+n,i=s[t*e+(n+e-2)%e],a=s[t*e+(n+2)%e],o=s[(t+e-2)%e*e+n],f=s[(t+2)%e*e+n],p=Math.max(0,(o-f)*2.6),m=n/e,h=t/e;u[r*4]=o9(c[r]),u[r*4+1]=o9(.5+(i-a)*1.1),u[r*4+2]=o9(.5+(o-f)*1.1),u[r*4+3]=o9(.5+(d(m,h)-.5)*1.5+Math.min(.32,p)+l[r]*.16-.06)}return a9(e,u)}function c9(e=256){let t=[i9(8,8,101,4),i9(8,8,202,4),i9(16,16,303,3),i9(32,32,404,3)],n=new Uint8Array(e*e*4);for(let r=0;r<e;r++)for(let i=0;i<e;i++)for(let a=0;a<4;a++)n[(r*e+i)*4+a]=o9((t[a](i/e,r/e)-.5)*1.5+.5);return a9(e,n)}function l9(t=512){let n=t/4,r=t/4,o=new Uint8Array(t*r*4);for(let e=0;e<4;e++){let i=[],a=e<3?9:4;for(let t=0;t<a;t++){let n=t%2,r=e<3?(t+.5+.8*(n9(t,e,3)-.5))/a:.2+.19*t+.06*n9(t,e,3);i.push([r,.46+.52*n9(t,e,5+(e===3)),(e<3?.085:.15)*(.75+.5*n9(t,e,8)),n,.75+.5*n9(t,e,9)])}i.sort((e,t)=>e[3]-t[3]);for(let a=0;a<r;a++)for(let s=0;s<n;s++){let c=(s+.5)/n,l=(a+.5)/r,u=(a*t+e*n+s)*4,d=null,f=0,p=0;for(let e of i){let t=l/e[1];if(t>=1)continue;let n=t*13+e[0]*7,r=n-Math.floor(n),i=e[2]*(.45+.55*e[1])*(1-t)**.85*(1.12-.42*r)+.004,a=(c-e[0])/i;Math.abs(a)<1&&(d=e,f=a,p=r)}let m=e<3&&l<.2+.16*n9(s>>2,e,4);if(d){let t=l/d[1],n=n9(s,a,e);o[u]=o9((.26+.6*Math.min(1,t*1.15))*d[4]*(.62+.5*(1-p))*(.75+.5*n)),o[u+1]=o9((p<.42?.9:.15)*(.4+.9*n9(s>>1,a>>1,12))*(.6+.4*t)),o[u+2]=o9(.5+.5*f),o[u+3]=255}else o[u]=m?42:60,o[u+1]=0,o[u+2]=128,o[u+3]=m?255:0}}let s=new _a(o,t,r,c);return s.wrapS=e,s.magFilter=i,s.minFilter=a,s.generateMipmaps=!0,mf(s),s.needsUpdate=!0,s}function u9(e=256){let t=new Uint8Array(e*e*4);for(let n=0;n<e;n++)for(let r=0;r<e;r++){let i=r/e*16,a=n/e*16,o=Math.floor(i),s=Math.floor(a),c=0,l=.5;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let n=o+t,r=s+e,u=(n+16)%16,d=(r+16)%16,f=n+.15+.7*n9(u,d,7),p=r+.15+.7*n9(u,d,8),m=.55+.45*n9(u,d,9),h=(i-f)/m,g=(a-p)/m,_=1-Math.hypot(h,g);_>c&&(c=_,l=.5-h*.45+g*.45)}let u=(n*e+r)*4;t[u]=o9(c),t[u+1]=o9(l),t[u+2]=0,t[u+3]=255}return a9(e,t)}const d9=Math.cos(.61),f9=Math.sin(.61),p9=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},m9=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)},h9=e=>Math.max(0,Math.min(255,Math.round(e)));var g9=class{constructor(e,t){this.ap=e,this.P=t,this.pezzi=[],this.coda=[],this.dove=new N(1e9,0);let n=e.M.bosco,r=n.x0,i=n.x0+(n.w-1)*n.passo;for(let e=r;e<i;e+=800)for(let t=r;t<i;t+=800)this.coda.push([t,e]);this.u={uSoglie:{value:new et},uSole:{value:e.volta?.material.uniforms?.uSole?.value??new F(-.56,.47,.68).normalize()},uNeve:{value:0}},this.m=this.materiale(),this.regola(),this.base=new ci,this.base.setAttribute(`position`,new z([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3)),this.base.setAttribute(`normal`,new z([0,1,0,0,1,0,0,1,0,0,1,0],3)),this.base.setIndex([0,1,2,2,1,3])}regola(){let e=vf.alberiLontani,t=rm.boscoLontano;this.u.uSoglie.value.set(e*.9,e*.99,t*.86,t),this.u.uNeve.value=rm.neveSulBosco,this.dove.x=1e9}materiale(){let e=new xl({map:l9(rm.tramaBosco),alphaTest:.45,...im,side:2});return e.userData.insieme=[0,0],e.onBeforeCompile=e=>{Object.assign(e.uniforms,this.u),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
          attribute vec4 posto, terra, segno; uniform vec4 uSoglie; varying vec3 vN, vDestra; varying vec4 vS;`).replace(`#include <uv_vertex>`,`vMapUv=vec2((segno.x*255.+.02+(position.x*(fract(posto.x*.37)<.5?-1.:1.)+.5)*.96)/4., position.y);`).replace(`#include <begin_vertex>`,`
          vec3 occhio=cameraPosition-posto.xyz; float piano=max(length(occhio.xz),.001); vec2 verso=occhio.xz/piano;
          vec2 pend=(terra.xy*255.-128.)/50.;
          float cresce=max(smoothstep(uSoglie.x,uSoglie.y,piano),segno.z)*(1.-smoothstep(uSoglie.z,uSoglie.w,piano));
          vDestra=vec3(verso.y,0.,-verso.x); float china=clamp(atan(occhio.y,piano)*.6,-.25,.6), lato=position.x*segno.y*51.;
          vec3 transformed=posto.xyz+vDestra*lato+vec3(-verso.x*sin(china),cos(china),-verso.y*sin(china))*position.y*posto.w*cresce;
          transformed.y+=(dot(pend,vDestra.xz)+(terra.w-.5)*.42)*lato*step(.01,cresce)-(1.-cresce)*2.;
          vN=normalize(normalize(vec3(-pend.x,1.,-pend.y))*.8+vec3(verso.x,0.,verso.y)*.3); vS=vec4(terra.zw,segno.w,position.y);
          if(cresce<=.01) transformed=vec3(0.,-9999.,0.);`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vN, vDestra; varying vec4 vS; uniform float uNeve; uniform vec4 uSoglie; float lato_;`).replace(`#include <map_fragment>`,`vec4 t=texture2D(map,vMapUv); lato_=t.b*2.-1.;
          float via=smoothstep(uSoglie.y*1.3,uSoglie.w*.8,length(vViewPosition)); t.r=mix(t.r,.32+.3*vS.z,via*.40); t.g=mix(t.g,.05,via*.80); float su=mix(vS.w,.62,via*.5);   // da lontano le file non devono fare righe
          vec3 verde=mix(vec3(.013,.019,.014),vec3(.043,.058,.040),t.r)*(.58+.62*su)*(.66+.68*vS.y);           // ogni gruppo ha il suo verde: più scuro, più giallo
          verde=mix(verde,verde.grb*vec3(1.10,.97,.88),.10*fract(vS.y*7.3));
          verde=mix(verde,mix(vec3(.03,.022,.016),vec3(.17,.115,.066),t.r),vS.z);           // i larici spogli
          float vicino=1.-smoothstep(uSoglie.y*.95,uSoglie.y*1.9,length(vViewPosition)); verde*=1.+vicino*.45;   // passaggio dolce dai cartelli dei singoli alberi, più innevati
          diffuseColor=vec4(mix(verde,vec3(.62,.68,.78),t.g*mix(uNeve,.35,vicino)*(1.-.5*vS.z)),t.a); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.66,.73),uFresca.x*(.10+.36*smoothstep(.25,.75,t.r*.6+vS.w*.5)));`).replace(`#include <normal_fragment_maps>`,`normal=normalize((viewMatrix*vec4(vN+vDestra*lato_*.75+vec3(0.,.25*su,0.),0.)).xyz);`)},e}*pianta(e,t){let n=this.ap,r=n.M,i=this.P,a=[],o=[],s=[],c={},l=1e9,u=-1e9,d=(e,t)=>e>n.min[0]+6&&e<n.max[0]-6&&t>n.min[1]+6&&t<n.max[1]-6,f=(e,t)=>{if(!d(e,t))return n.coperto(e,t);let r=n.grezza(e,t);return n.piste.vicina(e,t,c),n.bosco(e,t,r,c.margine)},p=(e,t)=>d(e,t)?n.grezza(e,t):i.quotaLontana(e,t),m=i.LW,h=i.D.ombra,g=e+400,_=t+400,v=(g*d9+_*f9)/22,y=(_*d9-g*f9)/17,b=560/22,x=560/17;for(let n=Math.floor(y-x);n<y+x;n++,yield)for(let c=Math.floor(v-b);c<v+b;c++){let g=(c+1.15*m9(c,n))*22,_=(n+1.25*m9(n+17,c))*17,v=g*d9-_*f9,y=g*f9+_*d9;if(v<e||y<t||v>=e+800||y>=t+800||f(v,y)<.45)continue;let b=Math.min(f(v-13,y),f(v+13,y),f(v,y-13),f(v,y+13))>.4,x=p(v,y),S=(p(v+9,y)-p(v-9,y))/18,C=(p(v,y+9)-p(v,y-9))/18;if(Math.hypot(S,C)>1.45)continue;let w=x+r.h0,T=m9(c+7,n+31),E=(14+10*m9(c+41,n+11))*(1-.42*p9(1880,2080,w))*(b?1:.86),D=Math.min(m-1,Math.max(0,Math.round((y-i.L0)/i.LP)))*m+Math.min(m-1,Math.max(0,Math.round((v-i.L0)/i.LP)));a.push(v,x-1.2-(b?6*m9(c+77,n+3):0),y,E),o.push(h9(S*50+128),h9(C*50+128),h[D],h9(255*m9(c+3,n+5))),s.push(b?Math.floor(T*2.999):3,h9((b?28+6*T:13)*5),d(v,y)?0:255,h9(255*p9(.8,.95,m9(Math.floor(v/70),Math.floor(y/70)))*.75)),l=Math.min(l,x),u=Math.max(u,x+E)}if(!a.length)return;let S=new Eu;S.index=this.base.index;for(let e of[`position`,`normal`])S.setAttribute(e,this.base.attributes[e]);S.setAttribute(`posto`,new va(new Float32Array(a),4)),S.setAttribute(`terra`,new va(new Uint8Array(o),4,!0)),S.setAttribute(`segno`,new va(new Uint8Array(s),4,!0)),S.instanceCount=a.length/4,S.boundingSphere=new Tr(new F(e+400,(l+u)/2,t+400),Math.hypot(568,(u-l)/2)+20);let C=new ma(S,this.m);C.matrixAutoUpdate=!1,C.userData.tutti=d(e-7,t-7)&&d(e+800+7,t+800+7),this.ap.scena.add(C),this.pezzi.push(C),this.dove.x=1e9}aggiorna(e,t,n){if(!rm.boscoLontano){for(let e of this.pezzi)e.visible=!1;return}if(this.coda.length||this.semina){this.ordinata||=(this.coda.sort((n,r)=>Math.hypot(r[0]+400-e,r[1]+400-t)-Math.hypot(n[0]+400-e,n[1]+400-t)),!0);let r=performance.now();do this.semina??=this.pianta(...this.coda.pop()),this.semina.next().done&&(this.semina=null);while((this.semina||this.coda.length)&&(n||performance.now()-r<2))}if(Math.hypot(e-this.dove.x,t-this.dove.y)<40)return;this.dove.set(e,t);let r=this.u.uSoglie.value;for(let n of this.pezzi){let i=n.geometry.boundingSphere.center,a=Math.hypot(i.x-e,i.z-t);n.visible=a<r.w+568&&!(n.userData.tutti&&a+568<r.x)}}};const _9=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},v9=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)};function y9(e,t){let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a);return(v9(n,r)*(1-o)+v9(n+1,r)*o)*(1-s)+(v9(n,r+1)*(1-o)+v9(n+1,r+1)*o)*s}const b9=[[376,425],[408,423],[436,430],[464,442],[490,462],[510,486],[529,513],[519,520],[497,522],[466,519],[432,519],[404,514],[386,501],[375,476],[370,446]],x9=`
  uniform sampler2D uRoccia, uRumore;
  // le zone di marmo chiaro: le Cime Bianche (Ratschinger Weißen) e le Cime Bianche di Telves
  float marmo(vec2 p){ return max(1.-smoothstep(900.,1900.,length((p-vec2(-7200.,-2250.))*vec2(1.,1.25))), 1.-smoothstep(500.,1300.,length((p-vec2(3400.,-7750.))*vec2(.7,1.2)))); }
  // la trama di roccia proiettata dai tre lati, con gli strati un poco inclinati: x chiaro/scuro, y tenuta della neve
  vec2 sasso(vec3 p, vec3 n, float s, out vec3 dn){
    vec3 w=n*n; w*=w; w/=w.x+w.y+w.z+1e-5;
    float su=p.y+.23*p.x+.11*p.z;
    vec4 a=texture2D(uRoccia,vec2(p.z,su)*s), b=texture2D(uRoccia,p.xz*s*.9+.37), c=texture2D(uRoccia,vec2(p.x,su)*s+.61);
    dn=w.x*vec3(0.,a.b-.5,a.g-.5)+w.y*vec3(b.g-.5,0.,b.b-.5)+w.z*vec3(c.g-.5,c.b-.5,0.);
    return vec2(a.r*w.x+b.r*w.y+c.r*w.z, a.a*w.x+b.a*w.y+c.a*w.z);
  }
  float cengiaNeve(float tiene, float ny){ return smoothstep(.43,.55,(tiene-.5)*.8+(ny-.53)*.85+.35); }
  vec3 pietra(float t, float m, float v){
    vec3 bruno=mix(vec3(.085,.080,.080),vec3(.315,.285,.25),smoothstep(.2,.8,t));
    bruno=mix(bruno,bruno*vec3(1.10,1.0,.82),smoothstep(.52,.78,v));                    // ruggine e licheni
    return mix(bruno,mix(vec3(.19,.19,.20),vec3(.55,.53,.48),smoothstep(.2,.78,t)),m);
  }`;Object.assign(class{constructor(e,t){this.ap=e,this.D=t;let n=e.M;this.x0=n.x0,this.z0=n.z0,this.p=t.J.fine.passo,this.w=t.J.fine.w,this.h=t.J.fine.h,this.res=t.res,this.roc=t.roccia,this.prato=new Uint8Array(this.w*this.h);for(let[e,t,n,r]of Cf)this.sgombra(e,t,Math.max(n,r)/2+30);let r=t.J.lontano;this.LW=r.w,this.LP=r.passo,this.L0=r.x0,this.lon=new Float32Array(r.w*r.w);let i=n.h0;for(let e=0;e<this.lon.length;e++)this.lon[e]=t.q[e]+500-i;this.liscia(this.lon,r.w),this.sponde(),this.U={uRoccia:{value:s9(rm.tramaRoccia)},uRumore:{value:c9()},uChiome:{value:u9()},uMappa:{value:null},uOrizzonte:{value:null},uMappaDa:{value:new N(this.x0-this.p/2,this.z0-this.p/2)},uMappaDim:{value:new N(this.w*this.p,this.h*this.p)},uLago:{value:new N(...this.centro)},uTempo:{value:0},uBosco:{value:this.cartaBosco()},uBoscoDa:{value:n.bosco.x0-n.bosco.passo/2},uBoscoDim:{value:n.bosco.w*n.bosco.passo},uQuota0:{value:i}},this.ombreFuori={uMonti:{value:this.U.uRumore.value},uMontiDove:{value:new et(0,1,0,40)}},this.massiPer=/* @__PURE__ */ new Map,this.affioraPer=/* @__PURE__ */ new Map,this.sagome=new y5(this),this.giroPietre={x:1e9,z:0,coda:[],nuovi:0},this.ultimo=new N(1e9,0)}cartaBosco(){let e=this.ap.M.bosco.w,t=new _a(this.ap.selva,e,e,l);return t.magFilter=i,t.minFilter=a,t.generateMipmaps=!0,t.anisotropy=4,t.needsUpdate=!0,t}regola(){this.filari?.regola()}sgombra(e,t,n){let{x0:r,z0:i,p:a,w:o,h:s}=this;for(let c=Math.max(0,Math.ceil((t-n-i)/a));c<=Math.min(s-1,(t+n-i)/a);c++)for(let s=Math.max(0,Math.ceil((e-n-r)/a));s<=Math.min(o-1,(e+n-r)/a);s++){let l=Math.min(1,Math.max(0,(Math.hypot(r+s*a-e,i+c*a-t)-n*.6)/(n*.4))),u=c*o+s;this.roc[u]*=l,this.res[u]*=l,l<.5&&(this.prato[u]=1)}}liscia(e,t){let n=new Float32Array(e);for(let r=0;r<t;r++)for(let i=1;i<t-1;i++){let a=r*t+i;n[a]=(e[a-1]+2*e[a]+e[a+1])/4}for(let r=1;r<t-1;r++)for(let i=0;i<t;i++){let a=r*t+i;e[a]=(n[a-t]+2*n[a]+n[a+t])/4}}*ricuci(){let{M:e,q:t,piste:n}=this.ap,r=this.LW,i=this.lon,a=this.LP,o={},s=e=>{let t=1-e,n=e*e,r=n*e;return[t*t*t/6,(3*r-6*n+4)/6,(-3*r+3*n+3*e+1)/6,r/6]},c=Math.floor((e.x0-this.L0)/a)-4,l=Math.floor((e.z0-this.L0)/a)-4,u=Math.ceil(e.w*e.passo/a)+9,d=Math.ceil(e.h*e.passo/a)+9,f=new Float32Array(u*d);for(let e=0;e<d;e++)for(let t=0;t<u;t++)f[e*u+t]=i[(l+e)*r+c+t];let p=f;for(let e=0;e<3;e++){let e=p.slice();for(let t=1;t<d-1;t++)for(let n=1;n<u-1;n++){let r=t*u+n,i=0;for(let e=-1;e<2;e++)for(let t=-1;t<2;t++)i+=p[r+e*u+t]*(t?1:4)*(e?1:4);e[r]+=f[r]-i/36}p=e}let m=Array.from({length:e.w},(t,n)=>{let r=(e.x0+n*e.passo-this.L0)/a,i=Math.floor(r);return[i,s(r-i)]});for(let r=0;r<e.h;r++){r%24==23&&(yield);let i=Math.min(r,e.h-1-r)*e.passo,d=(e.z0+r*e.passo-this.L0)/a,f=Math.floor(d),h=s(d-f);for(let a=0;a<e.w;a++){let s=Math.min(i,Math.min(a,e.w-1-a)*e.passo);if(s>=600){a=e.w-1-Math.ceil(600/e.passo);continue}let[d,g]=m[a],_=0;for(let e=0;e<4;e++){let t=(f-1+e-l)*u+d-1-c;_+=h[e]*(p[t]*g[0]+p[t+1]*g[1]+p[t+2]*g[2]+p[t+3]*g[3])}let v=r*e.w+a,y=1-_9(480,600,s);n.vicina(e.x0+a*e.passo,e.z0+r*e.passo,o),y*=_9(-6,-16,o.margine),t[v]+=(_-t[v])*y}}}piana(e,t,n,r){let i=this.p;for(let a=Math.max(0,Math.floor((t-n-r-this.z0)/i));a<=Math.min(this.h-1,Math.ceil((t+n+r-this.z0)/i));a++)for(let o=Math.max(0,Math.floor((e-n-r-this.x0)/i));o<=Math.min(this.w-1,Math.ceil((e+n+r-this.x0)/i));o++){let s=_9(n,n+r,Math.hypot(this.x0+o*i-e,this.z0+a*i-t)),c=a*this.w+o;this.res[c]*=s,this.roc[c]*=s}}roccia(e,t){let n=(e-this.x0)/this.p,r=(t-this.z0)/this.p;if(n<0||r<0||n>=this.w-1||r>=this.h-1)return 0;let i=n|0,a=r|0,o=n-i,s=r-a,c=a*this.w+i,l=this.roc;return((l[c]*(1-o)+l[c+1]*o)*(1-s)+(l[c+this.w]*(1-o)+l[c+this.w+1]*o)*s)/255}scabro(e,t,n){if(n>-1)return 0;let r=(e-this.x0)/this.p,i=(t-this.z0)/this.p;if(r<0||i<0||r>=this.w-1||i>=this.h-1)return 0;let a=r|0,o=i|0,s=r-a,c=i-o,l=o*this.w+a,u=this.w,d=this.res,f=this.roc,p=((d[l]*(1-s)+d[l+1]*s)*(1-c)+(d[l+u]*(1-s)+d[l+u+1]*s)*c)*.1,m=((f[l]*(1-s)+f[l+1]*s)*(1-c)+(f[l+u]*(1-s)+f[l+u+1]*s)*c)/255;if(m<.04&&p===0)return 0;let h=0;if(m>=.04){let n=1-Math.abs(y9(e/9.5+3,t/9.5)*2-1),r=1-Math.abs(y9(e/4.3,t/4.3+9)*2-1);h=(n*n*1.7+r*.55-.9)*Math.min(1,m*1.3)}return(p+h)*_9(-1,-7,n)}carta(){let{w:e,h:t,p:n,x0:r,z0:o}=this,s=e*t,l=new Uint8Array(s*4),u=new Float32Array(s).fill(-99),d=new Float32Array(s);for(let i of this.ap.M.piste)for(let a=0;a+1<i.p.length;a++){let[s,c]=i.p[a],[l,f]=i.p[a+1],p=Math.hypot(l-s,f-c);if(p<.2)continue;let m=(l-s)/p,h=(f-c)/p,g=i.l?.[a]??i.w,_=i.l?(i.l[a+1]-g)/p:0,v=Math.max(g,g+_*p)/2+7;for(let i=Math.max(0,Math.floor((Math.min(c,f)-v-o)/n));i<=Math.min(t-1,Math.ceil((Math.max(c,f)+v-o)/n));i++)for(let t=Math.max(0,Math.floor((Math.min(s,l)-v-r)/n));t<=Math.min(e-1,Math.ceil((Math.max(s,l)+v-r)/n));t++){let a=r+t*n-s,l=o+i*n-c,f=Math.min(p,Math.max(0,a*m+l*h)),v=a-m*f,y=l-h*f,b=Math.hypot(v,y),x=(g+_*f)/2-b,S=i*e+t;x>u[S]&&(u[S]=x,d[S]=b*Math.sign(v*h-y*m||1))}}let f=new Float32Array(s),p=new Float32Array(s);for(let n=0;n<t;n++){let t=0;for(let r=-7;r<e;r++)r+7<e&&(t+=this.roc[n*e+r+7]),r-7-1>=0&&(t-=this.roc[n*e+r-7-1]),r>=0&&(f[n*e+r]=t/15)}for(let n=0;n<e;n++){let r=0;for(let i=-7;i<t;i++)i+7<t&&(r+=f[(i+7)*e+n]),i-7-1>=0&&(r-=f[(i-7-1)*e+n]),i>=0&&(p[i*e+n]=r/15)}this.pietrisco=p;for(let e=0;e<s;e++)l[e*4]=this.prato[e]?0:16+this.roc[e]*239/255,l[e*4+1]=Math.max(0,Math.min(255,(u[e]+6)*25.5)),l[e*4+2]=Math.max(0,Math.min(255,(d[e]/48+.5)*255)),l[e*4+3]=Math.min(255,p[e]*2.2);for(let i of this.ap.M.impianti)for(let[a,s]of[i.valle,i.monte])for(let i=Math.max(0,Math.ceil((s-38-o)/n));i<=Math.min(t-1,(s+38-o)/n);i++)for(let t=Math.max(0,Math.ceil((a-38-r)/n));t<=Math.min(e-1,(a+38-r)/n);t++){let c=(i*e+t)*4;l[c]*=_9(28,38,Math.hypot(r+t*n-a,o+i*n-s))}let m=new _a(l,e,t,c);m.magFilter=i,m.minFilter=a,m.generateMipmaps=!0,m.anisotropy=4,m.needsUpdate=!0,this.U.uMappa.value=m}riva(e,t){let n=this.contorno,r=1e9,i=!1;for(let a=0,o=n.length-1;a<n.length;o=a++){let[s,c]=n[o],[l,u]=n[a],d=l-s,f=u-c,p=Math.min(1,Math.max(0,((e-s)*d+(t-c)*f)/(d*d+f*f)));r=Math.min(r,Math.hypot(e-s-d*p,t-c-f*p)),c>t!=u>t&&e<s+(t-c)/(u-c)*d&&(i=!i)}return i?-r:r}sponde(){let e=new os(b9.map(([e,t])=>new F(e,0,t)),!0,`centripetal`);this.contorno=e.getSpacedPoints(64).slice(0,-1).map(e=>[e.x,e.z]),this.centro=this.contorno.reduce((e,[t,n])=>[e[0]+t/this.contorno.length,e[1]+n/this.contorno.length],[0,0]),this.livello=1869.4-this.ap.M.h0}scava(){let e=this.ap.M,t=this.ap.q,n=this.livello,r=b9.map(e=>e[0]),i=b9.map(e=>e[1]);for(let a=Math.floor((Math.min(...i)-34-e.z0)/e.passo);a<=Math.ceil((Math.max(...i)+34-e.z0)/e.passo);a++)for(let i=Math.floor((Math.min(...r)-34-e.x0)/e.passo);i<=Math.ceil((Math.max(...r)+34-e.x0)/e.passo);i++){let r=e.x0+i*e.passo,o=e.z0+a*e.passo,s=_9(-1,-6,this.ap.piste.vicina(r,o).margine),c=this.riva(r,o),l=a*e.w+i;if(s<=0)continue;let u=c<0?n-Math.min(2.8,.5-c*.22):c<5?Math.max(t[l],n+1.1*_9(-.5,3,c)):Math.max(t[l],n+1.1-(c-5)*.42);t[l]+=(u-t[l])*s}this.piana(this.centro[0],this.centro[1],85,25)}quotaLontana(e,t){let n=this.LW,r=Math.min(n-1.001,Math.max(0,(e-this.L0)/this.LP)),i=Math.min(n-1.001,Math.max(0,(t-this.L0)/this.LP)),a=r|0,o=i|0,s=r-a,c=i-o,l=o*n+a,u=this.lon;return(u[l]*(1-s)+u[l+1]*s)*(1-c)+(u[l+n]*(1-s)+u[l+n+1]*s)*c}materialeMontagne(e){let t=new bl({color:0xffffff,roughness:.95,metalness:0,envMapIntensity:.55});return t.userData.insieme=[0,0],t.onBeforeCompile=t=>{for(let e of[`uRoccia`,`uRumore`,`uChiome`,`uBosco`,`uBoscoDa`,`uBoscoDim`,`uQuota0`,`uOrizzonte`])t.uniforms[e]=this.U[e];e&&Object.assign(t.uniforms,this.ombreFuori),Object.assign(t.uniforms,bx,{uNeve:{value:gf()},uGneiss:{value:nS()},uNeveFine:yf}),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vM;`+(e?`attribute vec2 aCarta; varying vec2 vCarta;`:xx)).replace(`#include <begin_vertex>`,`#include <begin_vertex>
`+(e?`vCarta=aCarta;`:`transformed.y+=alza_(position);`)+` vM=transformed;`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
        varying vec3 vM; ${e?`uniform sampler2D uOrizzonte; varying vec2 vCarta;`:``} uniform sampler2D uChiome, uBosco; uniform float uBoscoDa, uBoscoDim, uQuota0;
        ${x9+_f+rS+Sx}`).replace(`#include <color_fragment>`,`#include <color_fragment>
          float dst=length(vViewPosition); ${e?`vec4 L=vec4(0.); { vec4 o=texture2D(uOrizzonte,vCarta); L.w=o.b-.5; L.xy=1.-o.rg*2.; } vec3 n0; n0.xz=-L.xy; n0.y=sqrt(max(.04,1.-dot(n0.xz,n0.xz)));`:`vec4 L=largo_(vM.xz); vec3 n0=normalize(vec3(-L.x,1.,-L.y));`}
          float acc=L.z, cresta=L.w, quota=vM.y+uQuota0, ripido=1.-n0.y, mm=marmo(vM.xz);   // acc: neve accumulata (canaloni, sottovento) o spazzata (costole)
          // le macchie grandi stanno ferme sul terreno; il disegno fine si allarga a raddoppi con la distanza, così è nitido ovunque e non si ripete mai
          const mat2 GI=mat2(.81,.59,-.59,.81); vec4 r1=(texture2D(uRumore,vM.xz/2310.+.3)+texture2D(uRumore,GI*vM.xz/730.))*.5; r1=(r1-.5)*1.35+.5;
          float kd=max(0.,log2(dst*uPixel/700.)), kb=floor(kd), kf=smoothstep(.3,.7,kd-kb), sm=137.*exp2(kb); if(uFine<.5) kf=step(.5,kf);
          vec4 r2=vec4(0.); if(kf<.995) r2+=texture2D(uRumore,vM.xz/sm)*(1.-kf); if(kf>.005) r2+=texture2D(uRumore,GI*vM.xz/(sm*2.))*kf;
          vec4 r3=texture2D(uRumore,GI*vM.xz/(sm*.27*(1.+step(.5,kf)))+.4);      // grana fine: orli sbriciolati, chiome, neve soffiata fra i sassi
          float orlo=(r3.r-.5)*.55+(r3.a-.5)*.45;
          vec3 dn=vec3(0.); ${e?`
          { // costole e canaloni che scendono: larghi un mezzo grado visti dalle piste, a qualunque distanza
            vec2 u=vec2(vCarta.x*90.+(r1.a-.5)*.5,vM.y/(length(vM.xz)*.42)); vec2 g0=texture2D(uRumore,u).ra, g1=texture2D(uRumore,u+vec2(.012,0.)).ra;
            float forte=smoothstep(.04,.18,ripido), solchi=g0.x-.5+(g0.y-.5)*.6; acc=clamp(-solchi*2.2*forte-cresta*1.1,-1.,1.); vec2 lungo=normalize(vec2(-vM.z,vM.x)); dn.xz-=lungo*dot(g1-g0,vec2(1.,.6))*3.4*forte; n0=normalize(n0+dn); ripido=1.-n0.y; dn=vec3(0.); }`:``}
          vec3 neve=vec3(.83,.85,.89)*(.95+.10*r2.g)*(1.+cresta*.05), col=neve; float scoperto=0.;
          float ghiaccio=smoothstep(2720.,2980.,quota+(r1.r-.5)*260.)*smoothstep(.02,.09,ripido)*(1.-smoothstep(.17,.26,ripido));      // i ghiacciai: lisci, azzurri dove si rompono
          col=mix(col,vec3(.60,.735,.83),ghiaccio*(.12+.55*smoothstep(.56,.70,r2.b+(ripido-.1)*.8)));
          float alSole=dot(n0.xz,vec2(-.30,.95));
          // i solchi che l'acqua e la neve scavano lungo la massima pendenza: la neve resta dentro, l'erba e il sasso affiorano sui fili. Senza, un versante nudo è una macchia sfocata
          float solco=0.; vec2 dSolco=vec2(0.); if(ripido>.05){ float fi=smoothstep(.35,.65,n0.x*n0.x/(n0.x*n0.x+n0.z*n0.z+1e-4)), storto=(r1.r-.5)*.9+(r2.r-.5)*.10, giu_=vM.y/1700.; vec2 a_=vec2(vM.x/230.+storto,giu_), b_=vec2(vM.z/230.+storto+.37,giu_);
            vec2 g0=mix(texture2D(uRumore,a_).ga,texture2D(uRumore,b_).ga,fi), g1=mix(texture2D(uRumore,a_+vec2(.02,0.)).ga,texture2D(uRumore,b_+vec2(.02,0.)).ga,fi); float forte=smoothstep(.05,.16,ripido);
            solco=(g0.x*.62+g0.y*.38-.5)*2.*forte; float d_=dot(g1-g0,vec2(.62,.38))*forte; dSolco=vec2(1.-fi,fi)*d_; }
          float nudo=smoothstep(.44,.74, orlo*.30+ripido*1.20+alSole*.58-smoothstep(1500.,2350.,quota)*.36-smoothstep(2300.,2650.,quota)*.6+cresta*.35-acc*.42-solco*.42+(r2.r-.5)*.18+(r1.g-.5)*.30-uFresca.w*.34);   // versanti ripidi al sole: la neve scivola via, resta erba secca
          float roccia=smoothstep(.225,.345,ripido+orlo*.13+(r2.r-.5)*.15+(r1.g-.5)*.08-solco*.045+cresta*.24-acc*.13+mm*.055+smoothstep(2300.,2800.,quota)*.02);
          if(nudo+roccia>.004){ // strati e fratture, nella misura che si legge a questa distanza
            float kr=max(0.,log2(dst*uPixel/80.)), ka=floor(kr), kg=smoothstep(.25,.75,kr-ka), sc=.08*exp2(-ka); if(uFine<.5) kg=step(.5,kg); vec3 g1=vec3(0.),g2=vec3(0.); vec2 v1=vec2(0.),v2=vec2(0.);
            if(kg<.995) v1=strato(vM,n0,sc,g1); if(kg>.005) v2=strato(vM.zyx+9.1,n0.zyx,sc*.5,g2); vec2 st=mix(v1,v2,kg); st.x=(st.x-.48)*1.05+.48+(r3.b-.5)*.28+(r2.r-.5)*.25; dn=mix(g1,g2.zyx,kg)*.85+vec3(r3.g-.5,0.,r3.b-.5)*.35;   // strati appena accennati: da lontano una parete è fatta di spigoli e ombre, non di righe
            vec3 erba=mix(vec3(.088,.066,.042),vec3(.225,.176,.112),smoothstep(.28,.72,r2.b*.55+r3.g*.45)); erba=mix(erba,vec3(.050,.048,.032),smoothstep(.50,.62,r3.a*.45+r2.a*.25+r1.a*.3)*.55)*clamp(1.-1.5*solco,.45,1.6);   // erba secca, rododendri, ghiaia
            float chiazze=smoothstep(.44,.56,nudo*.80+(r2.a-.5)*.12+orlo*.72-solco*.75-acc*.22); col=mix(col,erba,chiazze*(.80+.18*r3.b));
            float nv=smoothstep(.50,.60,n0.y*.72+(st.x-.48)*.42+orlo*.60+acc*.30+solco*.30+(r2.g-.5)*.30+smoothstep(2200.,2900.,quota)*.03+uFresca.w*.16);      // la neve resta su cenge e in canalini
            vec3 sasso_=mix(pietra(st.x,mm,r1.b),tintaSasso(st,mm,r1.b)*vec3(1.02,1.05,1.08),.65); float viva=roccia*(1.-nv); sasso_=mix(sasso_,vec3(dot(sasso_,vec3(.3,.6,.1))),.38); col=mix(col,sasso_,viva);
            scoperto=max(chiazze,viva); dn=dn*roccia*1.7+vec3(r3.r-.5,0.,r3.g-.5)*chiazze*.7;
          }
          col*=1.-.10*smoothstep(.02,-.22,cresta)*(1.-scoperto)*vec3(1.,.75,.4);
          // il bosco: contorni veri dov'è disegnato sulla mappa, più lontano a quota. Verso l'alto si dirada pianta per pianta; nei canaloni passano le valanghe e non cresce
          vec2 bu=(vM.xz-uBoscoDa+(r2.rb-.5)*22.)/uBoscoDim; float fuoriMappa=smoothstep(.485,.498,max(abs(bu.x-.5),abs(bu.y-.5)));
          float limite=1.-smoothstep(1780.,2110.,quota+(r1.r-.5)*300.-cresta*160.+max(0.,acc)*170.);
          float distante=smoothstep(5000.,11000.,dst), tetto_=mix(1330.,1080.,distante); float prati=max((1.-smoothstep(.008,.034,ripido+(r2.r-.5)*.012*(1.-distante)+.010*distante))*(1.-smoothstep(tetto_-80.,tetto_+90.,quota)), smoothstep(.70,.76,r1.b)*(1.-smoothstep(.07,.13,ripido))*(1.-distante));   // fondivalle e malghe sono prati
          float aQuota=limite*(1.-prati)*(1.-smoothstep(.42,.66,acc)*smoothstep(.12,.22,ripido))*(1.-smoothstep(.42,.60,ripido));
          float selva=mix(smoothstep(.35,.65,texture2D(uBosco,bu).r)*(.62+.38*limite),aQuota,fuoriMappa), chioma=0.;
          if(selva>.02){
            float lontano=smoothstep(900.,2300.,dst), fitto=clamp(selva*(1.18-smoothstep(.34,.55,ripido)*.5)+(r2.b-.5)*.30*(1.-lontano),0.,1.)*smoothstep(.02,.12,selva); vec4 ch=vec4(0.);
            if(lontano<1.){ ch=texture2D(uChiome,vM.xz/137.+r2.ba*.08); chioma=smoothstep(.95-fitto*1.02,1.05-fitto*1.02,ch.r+.02)*step(.03,fitto); }
            float punti=smoothstep(.40,.60,fitto*1.12-.06+((r3.a-.5)*1.25+(r2.a-.5)*.12)*(1.-smoothstep(.75,1.,fitto)*.8)*(1.-.75*distante)); chioma=mix(chioma,punti*clamp(.95+.7*(r3.b-.40),mix(.72,.93,distante),1.),lontano);
            chioma=max(chioma,smoothstep(.45,.8,fitto)*.88*(1.-smoothstep(3300.,3900.,dst)));                                     // fra una fila e l'altra è buio, non neve
            col=mix(col,mix(mix(vec3(.010,.014,.010),vec3(.020,.027,.018),lontano),vec3(.050,.056,.032),mix(ch.g*ch.g*.7+r2.a*.35,smoothstep(.3,.75,r3.a*.65+r2.a*.35),lontano)),chioma*(.97-.40*uFresca.x*(.5+r3.b))); scoperto=max(scoperto,chioma); dn=dn*(1.-chioma)+vec3(r3.r-.5,0.,r3.g-.5)*1.1*chioma*lontano*(1.-.65*distante);
          }
          diffuseColor.rgb=col; float spoglia_=scoperto*(1.-chioma);   // i solchi si leggono sull'erba e sul sasso; sulla neve facevano venature da marmo`).replace(`#include <normal_fragment_maps>`,`
          { vec3 nn=n0+dn+vec3(dSolco.x,0.,dSolco.y)*2.2*spoglia_; if(scoperto<.97){ vec2 pelle=ventata_(vM.xz,dst,.25+.4*max(0.,acc))*.30*(1.-scoperto); nn-=vec3(pelle.x,0.,pelle.y); }
            normal=normalize((viewMatrix*vec4(normalize(nn),0.)).xyz); }`)},e&&(t.customProgramCacheKey=()=>`cinta`),t}quotaFuori(){let e=xf(this.D.orizzonte,this.ap.M.h0),t=-this.L0;return(n,r)=>Math.max(Math.abs(n),Math.abs(r))<t?this.quotaLontana(n,r):e(n,r)}*montagne(){let e=e=>{this.ap.scena.add(e),this.pezzi.push(e)};this.pezzi=[],this.lontano=new vx(this),yield;for(let t of this.lontano.maglie(this.materialeMontagne()))t&&e(t),yield;let t=this.D.orizzonte;this.U.uOrizzonte.value=bf(t.carta);for(let n of Sf(t,this.ap.M.h0,(e,t)=>this.quotaLontana(e,t),this.materialeMontagne(!0)))e(n),yield}*costruisci(){yield*this.montagne(),this.filari=new g9(this.ap,this),yield,this.massi(),yield,this.lago(),this.torrenti()}aggiorna(e,t,n,r){if(this.U.uTempo.value=n??this.U.uTempo.value,this.filari.aggiorna(e,t),r||Math.hypot(e-this.ultimo.x,t-this.ultimo.y)>22?(this.ultimo.set(e,t),this.aggiornaMassi(e,t,r)):this.daFare?this.aggiornaMassi(e,t):this.aggiornaPiedi(e,t),this.aggiornaAffioramenti(e,t,r),r)for(;this.aggiornaPiedi(e,t););}}.prototype,a7,t7,t9);const S9=(e,t=0)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)};function C9(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=Math.floor(n),o=e-r,s=t-i,c=n-a,l=e=>e*e*(3-2*e),u=l(o),d=l(s),f=l(c),p=(e,t,n)=>S9(e+n*57.3,t+n*13.7),m=(e,t,n)=>e+(t-e)*n;return m(m(m(p(r,i,a),p(r+1,i,a),u),m(p(r,i+1,a),p(r+1,i+1,a),u),d),m(m(p(r,i,a+1),p(r+1,i,a+1),u),m(p(r,i+1,a+1),p(r+1,i+1,a+1),u),d),f)}const w9=(e,t,n)=>{let r=1-Math.abs(C9(e,t,n)*2-1),i=1-Math.abs(C9(e*2.3+5,t*2.3,n*2.3+9)*2-1);return r*r*.68+i*.32};function T9(e,t=9,n=1){let r=t>=8,i=new sl(1,r?t-2:t);i.deleteAttribute(`uv`),i.deleteAttribute(`normal`);let a=fd(i,1e-4),o=a.attributes.position,s=new F,c=o.count,l=new Float32Array(c),u=[],d=t=>S9(e*1.7+.3,t*3.1+1);for(let e=0;e<9;e++){let t=.95-1.7*(e+d(e))/9,n=e*2.4+d(e+20)*2.2,r=Math.sqrt(Math.max(0,1-t*t));u.push([new F(r*Math.cos(n),t,r*Math.sin(n)),.55+.33*d(e+40)])}let f=[.35*(d(1)-.5),.45*(d(2)-.5)],p=d(3)*3.1,m=Math.cos(p),h=Math.sin(p),g=.86+.34*d(5),_=e*4.7;for(let t=0;t<c;t++){s.fromBufferAttribute(o,t);let r=1,i=s.x,a=s.y,c=s.z,l=Math.exp(-9);for(let[e,t]of u){let n=i*e.x+a*e.y+c*e.z;n>.05&&(l+=Math.exp(-9*Math.min(3,t/n)))}r=-Math.log(l)/9,r*=1+.16*(C9(i*1.6+_,a*1.6,c*1.6)-.5);let p=i*r,v=a*r,y=c*r,b=(v+f[0]*p+f[1]*y+.1*C9(p*2+_,v*2,y*2))*5.2,x=b-Math.floor(b),S=S9(Math.floor(b),e)-.5,C=(1-Math.abs(a)**2)*(.1*S*Math.min(1,Math.min(x,1-x)*7)-.045*Math.max(0,1-Math.min(x,1-x)*9)),w=-.13*Math.exp(-(((p*m+y*h+.25*(d(7)-.5)+.1*(C9(p*3+_,v*3,y*3)-.5))/.055)**2))*Math.max(0,.3+a),T=r*(1+C+w+.09*(w9(p*2.4+_,v*2.4,y*2.4)-.5)+.045*(w9(p*6+_,v*6,y*6)-.5));o.setXYZ(t,i*T*1.18*g,a*T*n*.92,c*T*1.12/g)}a.computeVertexNormals();let v=a.attributes.normal;for(let e=0;e<c;e++){s.fromBufferAttribute(o,e);let t=-.8*v.getX(e)+.6*v.getZ(e),n=Math.min(1,Math.max(0,(v.getY(e)+.14*t+.3*(C9(s.x*1.7+_,s.y*1.7,s.z*1.7+4)-.5)-.5)/.3));l[e]=n}let y=a.index,b=Array.from({length:c},()=>/* @__PURE__ */ new Set);for(let e=0;e<y.count;e+=3){let t=y.getX(e),n=y.getX(e+1),r=y.getX(e+2);b[t].add(n).add(r),b[n].add(t).add(r),b[r].add(t).add(n)}let x=new Uint8Array(c);for(let e=0;e<c;e++)if(!x[e]&&l[e]>.38){let t=[e];x[e]=1;for(let e=0;e<t.length;e++)for(let n of b[t[e]])!x[n]&&l[n]>.38&&(x[n]=1,t.push(n));if(t.length<c*.06)for(let e of t)l[e]=.1}for(let e=0;e<c;e++){s.fromBufferAttribute(o,e);let t=l[e],n=t*t*(3-2*t);s.y>-.1&&o.setXYZ(e,s.x*(1+.05*n),s.y+.17*Math.sqrt(n)*(.7+.6*C9(s.x*2.2,_,s.z*2.2)),s.z*(1+.05*n))}for(let e=0;e<4&&t>1;e++){let e=o.array.slice();for(let t=0;t<c;t++){let n=.75*Math.min(1,l[t]*1.6);if(!(n<.02))for(let r=0;r<3;r++){let i=0;for(let n of b[t])i+=e[n*3+r];o.array[t*3+r]+=(i/b[t].size-e[t*3+r])*n}}}return a.setAttribute(`cappa`,new R(l,1)),r&&uf(a),a.computeVertexNormals(),a}const E9=(e,t,n)=>{let r=Math.sin(e*127.1+t*311.7+n*74.7)*43758.5453;return r-Math.floor(r)};function eS(e,t,n){let r=new Float32Array(e*t);for(let i=0;i<t;i++)for(let t=0;t<e;t++)r[i*e+t]=E9(t,i,n);return(n,i)=>{let a=(n-Math.floor(n))*e,o=(i-Math.floor(i))*t,s=a|0,c=o|0,l=a-s,u=o-c,d=l*l*(3-2*l),f=u*u*(3-2*u),p=(s+1)%e,m=(c+1)%t*e,h=c*e;return(r[h+s]*(1-d)+r[h+p]*d)*(1-f)+(r[m+s]*(1-d)+r[m+p]*d)*f}}let tS=null;function nS(t=512){if(tS)return tS;let n=eS(3,3,1),r=eS(6,5,2),o=eS(7,22,3),s=eS(16,72,4),l=eS(7,9,5),u=eS(3,8,6),d=eS(7,3,7),f=eS(90,90,8),p=eS(200,200,9),m=eS(6,9,10),h=new Float32Array(t*t),g=new Float32Array(t*t),_=new Float32Array(t*t),v=e=>1-Math.abs(e*2-1);for(let e=0;e<t;e++)for(let i=0;i<t;i++){let a=i/t,c=e/t,m=n(a,c)-.5,y=r(a,c)-.5,b=a+.06*y,x=c+.1*m+.045*y,S=e*t+i,C=o(b,x),w=s(b,x),T=Math.max(0,(v(u(b,x+.02*C))-.93)/.07),E=Math.max(0,(v(d(a+.05*C,c+.05*y))-.945)/.055),D=Math.max(T,E*.9),O=l(b+.03*C,x),k=f(a,c),A=p(a,c);h[S]=.5*C+.09*w+.45*Math.floor(O*4)/4+.1*k+.05*A-.5*D,_[S]=D,g[S]=.46+.42*(C-.5)+.14*(w-.5)+.34*(O-.5)+.32*(k-.5)+.34*(A-.5)-.34*D}let y=new Uint8Array(t*t*4),b=e=>Math.max(0,Math.min(255,Math.round(e*255)));for(let e=0;e<t;e++)for(let n=0;n<t;n++){let r=e*t+n,i=h[e*t+(n+t-1)%t],a=h[e*t+(n+1)%t],o=h[(e+t-1)%t*t+n],s=h[(e+1)%t*t+n],c=m(n/t,e/t);y[r*4]=b(g[r]),y[r*4+1]=b(.5+(i-a)*1.7),y[r*4+2]=b(.5+(o-s)*1.7),y[r*4+3]=b(.45+(c-.5)*1.1-_[r]*.45)}let x=new _a(y,t,t,c);return x.wrapS=x.wrapT=e,x.magFilter=i,x.minFilter=a,x.generateMipmaps=!0,mf(x),x.needsUpdate=!0,tS=x}const rS=`
  uniform sampler2D uGneiss;
  // la trama dai tre lati, con gli strati inclinati verso valle: x chiaro/scuro, y fessure e ruggine
  vec2 strato(vec3 p, vec3 n, float s, out vec3 dn){
    vec3 w=n*n; w*=w; w/=w.x+w.y+w.z+1e-5; float su=p.y+.34*p.x+.16*p.z;
    vec4 a=texture2D(uGneiss,vec2(p.z,su)*s), b=texture2D(uGneiss,vec2(p.x+p.z*.3,p.z*.8)*s+.37), c=texture2D(uGneiss,vec2(p.x,su)*s+.61);
    dn=w.x*vec3(0.,a.b-.5,a.g-.5)+w.y*vec3(b.g-.5,0.,b.b-.5)+w.z*vec3(c.g-.5,c.b-.5,0.);
    return a.ra*w.x+b.ra*w.y+c.ra*w.z; }
  vec3 tintaSasso(vec2 s, float m, float v){
    vec3 c=mix(vec3(.058,.056,.056),vec3(.37,.350,.322),smoothstep(.16,.86,s.x));        // gneiss: grigio con un filo di caldo; lamelle fitte e brune sembravano corteccia
    c=mix(c,c*vec3(1.35,.98,.62),smoothstep(.56,.76,s.y)*.42);                          // ruggine lungo gli strati
    c=mix(c,vec3(.21,.225,.17)*(.5+s.x),smoothstep(.60,.80,v)*.45);                     // licheni
    c*=mix(.42,1.,smoothstep(.02,.30,s.y));                                             // fessure
    return mix(c,mix(vec3(.19,.19,.20),vec3(.58,.56,.51),smoothstep(.2,.78,s.x)),m); }`;function iS(e,{neve:t=1,lato:n=0,piano:r=!1}={}){let i=e.paesaggio.U,a=new bl({color:0xffffff,roughness:.93,metalness:0,envMapIntensity:.5,side:n});return n===0&&(a.shadowSide=1),a.onBeforeCompile=e=>{e.uniforms.uRoccia=i.uRoccia,e.uniforms.uRumore=i.uRumore,e.uniforms.uGneiss={value:nS()},e.uniforms.uNeve={value:gf()},e.uniforms.uNeveFine=yf,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float cappa; varying vec3 vM, vW; varying float vCap;${r?` attribute vec3 suolo; varying float vSu; varying vec3 vPiano;`:``}`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
        #ifdef USE_INSTANCING
          mat4 MM=modelMatrix*instanceMatrix;
        #else
          mat4 MM=modelMatrix;
        #endif
        vM=(MM*vec4(position,1.)).xyz; vW=normalize(mat3(MM)*normal); vCap=cappa;
        ${r?`vPiano=normalize(vec3(-suolo.x,1.,-suolo.y)); vSu=(vM.y-suolo.z-dot(suolo.xy,vM.xz-(MM*vec4(0.,0.,0.,1.)).xz))*vPiano.y;`:``}`),e.vertexShader=e.vertexShader.replace(`#include <shadowmap_vertex>`,`#if defined(USE_SHADOWMAP)
worldPosition.xyz+=vW*.08;
#endif
#include <shadowmap_vertex>`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vM, vW; varying float vCap;${r?` varying float vSu; varying vec3 vPiano;`:``}
${x9}
${rS}
${_f}`).replace(`#include <color_fragment>`,`#include <color_fragment>
        vec3 dn, d2; vec3 nw=normalize(vW); vec2 s=strato(vM,nw,1./3.4,dn), s2=strato(vM.zyx*vec3(1.,1.,-1.)+3.7,nw.zyx,1./1.1,d2);
        vec4 rr=texture2D(uRumore,vM.xz/7.+vM.y*.05), r3=texture2D(uRumore,(vM.xz+vM.y)/1.9);
        vec2 st=s*.68+s2*.32; float presso=1.-smoothstep(6.,20.,length(vViewPosition)); vec3 d3=vec3(0.);
        if(presso>0. && uNeveFine>.5){ vec2 s3=strato(vM.zyx*vec3(-1.,1.,1.)+1.9,nw.zyx*vec3(-1.,1.,1.),1./.38,d3); st+=(s3-.5)*vec2(.42,.30)*presso; d3*=presso; } // a un passo si vedono i cristalli e le scaglie
        float ruvido=(st.x-.5)*.35+(r3.b-.5)*.35;
        float nv=max(smoothstep(.36,.50,vCap+ruvido*.8), smoothstep(.72,.94,nw.y+ruvido*1.7)*.92);   // la coperta sopra, e sulle cenge una spolverata che si sfrangia
        nv=max(nv, smoothstep(.70,.80,s.x*.5+max(0.,nw.y)*.75+(r3.r-.5)*.5)); nv=max(nv, smoothstep(.86,1.,nw.y*.7+.12*max(0.,dot(nw.xz,vec2(-.8,.6)))+ruvido*.8+uFresca.x*.62)*step(.004,uFresca.x));   // e quella appena caduta
        float piede=1.; vec2 pelle=neveTrama(vM.xz,13.,.8)*.4; vec3 nNeve=normalize(nw+vec3(-pelle.x,.9,-pelle.y));
        ${r?`{ float su=vSu+(r3.g-.5)*.16+(rr.r-.5)*.24; float sale=1.-smoothstep(.03,.13,su-.20*max(0.,dot(normalize(vec3(nw.x,.001,nw.z)),vec3(-.8,0.,.6))));
          nNeve=normalize(mix(nNeve,normalize(vPiano+nw*.35-vec3(pelle.x,0.,pelle.y)),sale)); nv=max(nv,sale); piede=mix(.55,1.,smoothstep(.05,.8,vSu)); }`:``}
        nv*=${t.toFixed(2)}; float orlo_=smoothstep(.02,.30,vCap+ruvido*.8)*(1.-nv); // sotto il bordo della neve la pietra è bagnata e in ombra
        diffuseColor.rgb=mix(tintaSasso(st,marmo(vM.xz),rr.b)*piede*(1.-.45*orlo_),vec3(.87,.885,.912)*(.96+.07*rr.r),nv);`).replace(`#include <normal_fragment_maps>`,`normal=normalize(mix(normal+(viewMatrix*vec4(dn*1.5+d2.zyx*vec3(-1.,1.,1.)*.9+d3.zyx*vec3(-1.,1.,1.)*1.2,0.)).xyz, (viewMatrix*vec4(nNeve,0.)).xyz, nv));`)},a.customProgramCacheKey=()=>`pietra${t}${r}`,a}new N(.3,0),new it,new P,new mt,new F(1,1,1),new F;const aS={trame:1,puntiTrame:512,stampe:1,vento:1,archiVicini:46,archiMedi:150,archiLontani:1500,pezziVicini:26,pezziMedi:85,pezziLontani:340,macchineVicine:34,macchineMedie:120,macchineLontane:620,porteVicine:34,porteMedie:110,porteLontane:900,reti:300,corde:190,sfuma:!0,nitide:!0,attesa:210,fetta:2.2,fettaCorsa:5,corsa:1500,primo:60},oS=e=>Object.fromEntries([`archiVicini`,`archiMedi`,`pezziVicini`,`pezziMedi`,`pezziLontani`,`macchineVicine`,`macchineMedie`,`macchineLontane`,`porteVicine`,`porteMedie`,`reti`,`corde`].map(t=>[t,aS[t]*e]));rf(aS,{leggera:oS(.65),media:oS(.9),ultra:oS(1.4)});const sS={liscio:[0,.5,0,.5,0],pvc:[1,.5,0,.8,.12],gonfiato:[2,1.1,0,1,.1],zinco:[3,.55,.62,.5,0],alluminio:[4,.4,.55,.2,0],legno:[5,.62,0,1,0],neve:[6,.8,0,.75,0],materasso:[7,.9,0,1,0],gomma:[8,.3,0,.9,0],tessuto:[9,.7,0,.9,.55],rifrangente:[10,.22,0,.35,0],corda:[11,.05,0,1.2,0],vernice:[12,.9,.08,.8,0],vetro:[13,1.3,0,.4,0],oro:[14,.3,.92,.5,0],ghiaccio:[15,1.2,0,1,.35]},cS=Object.fromEntries(Object.entries(sS).map(([e,t])=>[e,t[0]])),lS=Object.values(sS).map(e=>e[1]);let uS=null;function dS(){if(uS)return uS;let e=aS.stampe,t=2048*e,n=4608*e,r=document.createElement(`canvas`),i=new Uint16Array(t/8),a=/* @__PURE__ */ new Map;r.width=t,r.height=n;let o=new yo(r),s=r.getContext(`2d`);return o.colorSpace=_,o.anisotropy=8,uS={mappa:o,zone:a,get libero(){return 1-i.reduce((e,t)=>e+t,0)/i.length/n},zona(r,c,l,u){let d=a.get(r);if(d)return d;let f=Math.ceil(c*e),p=Math.ceil(l*e),m=Math.ceil((f+4)/8),h={x:0,y:1e9},g=1e9;for(let e=0;e+m<=i.length;e++){let t=0;for(let n=e;n<e+m;n++)t=Math.max(t,i[n]);if(t>h.y)continue;let n=0;for(let r=e;r<e+m;r++)n+=t-i[r];(t<h.y||n<g)&&(h.y=t,h.x=e*8,g=n)}for(let e=h.x/8;e<h.x/8+m;e++)i[e]=h.y+p+4;h.y+p>n&&console.warn(`[sostanze] tela delle stampe piena`,r),s.save(),s.translate(h.x,h.y),s.beginPath(),s.rect(0,0,f,p),s.clip(),s.scale(f/c,p/l),u(s,c,l),s.restore();let _={u0:(h.x+1)/t,u1:(h.x+f-1)/t,v0:1-(h.y+p-1)/n,v1:1-(h.y+1)/n};return a.set(r,_),o.needsUpdate=!0,_}},uS.bianco=uS.zona(`bianco`,16,16,e=>{e.fillStyle=`#fff`,e.fillRect(0,0,16,16)}),uS}new F(-.56,.47,.68).normalize();const{PI:fS,abs:pS,atan2:mS,max:hS,min:gS,round:_S,sin:vS,cos:yS}=Math;let bS=0,xS=0,SS=0;const Y=(e,t=0)=>{bS=cS[e],xS=t},CS={k:1},wS=[1,.5,.25],TS=/* @__PURE__ */ new Map,ES=/* @__PURE__ */ new Map,X=(e,t=6)=>hS(t,_S(e*CS.k)),eC=e=>e*CS.k**-.62;function tC(e,t,n=1){let r=()=>{let e=t();if(!e?.next)return e;let n=e.next();for(;!n.done;)n=e.next();return n.value};return TS.set(e,{fai:r,livelli:n}),(t=0)=>{t=gS(t,n-1);let i=ES.get(e+t);if(i)return i;if(typeof Worker<`u`)for(let t=0;t<n;t++){let n=ES.get(e+t);if(n)return n}let a=CS.k,o=[bS,xS];CS.k=typeof Worker>`u`?wS[t]:gS(.4,wS[t]);let s=r();return CS.k=a,[bS,xS]=o,ES.set(e+t,s),s}}function nC(e){if(typeof document>`u`)return;let t=dS().bianco,n=e.attributes.uv.array,r=(t.u0+t.u1)/2,i=(t.v0+t.v1)/2;for(let e=0;e<n.length;e+=2)n[e]=r,n[e+1]=i}function rC(e,t=[1,1,1],n=0){let r=e.attributes.position.array,i=e.index?.array,a=r.length/3,o=i?i.length:a,s=lS[bS],c=pS(vS(++SS*127.1)*43.7)%1,l=hS(1,_S(2*fS*n/s)),u=new Int32Array(a*4).fill(-1),d=new Uint32Array(o),f=new Float32Array(o*4),p=new Uint32Array(o);e.computeBoundingBox();let m=e.boundingBox,h=[(m.max.x-m.min.x)*t[0],(m.max.y-m.min.y)*t[1],(m.max.z-m.min.z)*t[2]],g=[0,1,2].map(e=>[0,1,2].filter(t=>t!==e).sort((e,t)=>h[e]-h[t])),_=[0,0,0],v=[0,0,0],[y,b,x]=t,S=0;for(let e=0;e<o;e+=3){for(let t=0;t<3;t++)_[t]=(i?i[e+t]:e+t)*3;let a=0;if(n){for(let e=0;e<3;e++)v[e]=mS(r[_[e]]*y,r[_[e]+2]*x)/(2*fS);let e=hS(v[0],v[1],v[2]);for(let t=0;t<3;t++)e-v[t]>.5&&(v[t]+=1)}else{let[e,t,n]=_,i=(r[t]-r[e])*y,o=(r[t+1]-r[e+1])*b,s=(r[t+2]-r[e+2])*x,c=(r[n]-r[e])*y,l=(r[n+1]-r[e+1])*b,u=(r[n+2]-r[e+2])*x,d=pS(o*u-s*l),f=pS(s*c-i*u),p=pS(i*l-o*c);a=d>f&&d>p?0:f>p?1:2}let o=g[a][0],m=g[a][1];for(let i=0;i<3;i++){let h=_[i],g=h/3*4+(n?+(v[i]>.5):a),y=u[g];if(y<0){y=u[g]=S++,d[y]=h/3;let e=y*4;n?(f[e]=v[i]*l,f[e+1]=r[h+1]*b/s+c):(f[e]=r[h+o]*t[o]/s+c,f[e+1]=r[h+m]*t[m]/s+c*1.7),f[e+2]=bS,f[e+3]=xS}p[e+i]=y}}let C=new ci;for(let t of[`position`,`normal`,`color`,`dati`]){let n=e.attributes[t];if(!n)continue;let r=n.itemSize,i=new Float32Array(S*r),a=n.array;for(let e=0;e<S;e++)for(let t=0;t<r;t++)i[e*r+t]=a[d[e]*r+t];C.setAttribute(t,new R(i,r))}return C.setAttribute(`grana`,new R(f.slice(0,S*4),4)),C.setAttribute(`vento`,new R(new Float32Array(S*4),4)),C.setIndex(new R(p,1)),C}const iC=(e,t,n,r,i=[1,1,1])=>Td(rC(e,i),t,0,0,n,r,i),aC=(e,t,n,r,i,a,o=.009)=>iC(new gd(e,t,n,CS.k>.9&&hS(e,t,n)>.12?2:1,gS(o,e*.32,t*.32,n*.32)),r,i,a),oC=(e,t,n,r,i=32)=>iC(new ul(e,X(i),hS(3,_S(X(i)*.65))),t,n,[0,0,0],r),sC=(e,t,n,r,i=44,a)=>iC(new cl(e.map(e=>new N(...e)),X(i,8)),t,n,r,a),cC=(e,t,n,r,i,a,o=30)=>{let s=gS(e*.15,t*.15,n*.2,.008),c=n/2;return sC([[1e-4,-c],[e-2*s,-c],[e-s,-c],[e,s-c],[e,2*s-c],[t,c-2*s],[t,c-s],[t-s,c],[t-2*s,c],[1e-4,c]],r,i,a,o)},lC=(e,t,n,r,i,a=48)=>iC(new dl(e,t,X(14),X(a,10)),n,r,i),uC=(e,t,n,r=24,i=10)=>iC(new fl(new os(e.map(e=>new F(...e))),X(r),t,X(i,4)),n);function Z(e,t,n,r,i=1,a=14){let o=new F(t[0]-e[0],t[1]-e[1],t[2]-e[2]),s=rC(new So(n,n,o.length(),X(a,4)).scale(1,1,i));return s.applyQuaternion(new P().setFromUnitVectors(new F(0,1,0),o.normalize())),Td(s,r,0,0,e.map((e,n)=>(e+t[n])/2))}function dC(e,t,n,r,i=0,a=!1){let o=new bo(1,1,1,X(16),X(6,2),1),s=o.attributes.position,c=[];for(let n=0;n<s.count;n++){let r=s.getX(n)+.5,i=s.getY(n)*(1-.94*r)*t,o=.03*e*vS(r*7)*r+s.getZ(n)*.005;a?s.setXYZ(n,i,-r*e,o):s.setXYZ(n,r*e,i-.1*e*r*r,o),c.push(r*r*e*.55,0)}o.computeVertexNormals(),o.setAttribute(`dati`,new z(c,2));let l=rC(o),u=l.attributes.dati.array,d=l.attributes.vento.array;for(let e=0;e<u.length/2;e++){let t=u[e*2];d.set([t*vS(i),t*.22,t*yS(i),(r[0]*.7+r[2]*.4+9)%1],e*4)}return Td(l,n,0,0,r,[0,i,0])}const fC=(e,t=0)=>rC(e,[1,1,1],t);function pC(e){let t=cd(e.flat(3)),n=t.attributes.color,r=t.attributes.grana,i=n.count,a=new Float32Array(i*4),o=new Float32Array(i*2);for(let e=0;e<i;e++)a.set([n.getX(e),n.getY(e),n.getZ(e),r.getW(e)],e*4),r.setW(e,0);return t.setAttribute(`color`,new R(a,4)),t.setAttribute(`uv`,new R(o,2)),t.deleteAttribute(`dati`),nC(t),t}const{sin:mC,cos:hC,abs:gC,hypot:_C,min:vC,max:yC,atan:bC,PI:xC}=Math,SC=(e,t,n)=>vC(n,yC(t,e)),CC=(e,t,n)=>{let r=SC((n-e)/(t-e),0,1);return r*r*(3-2*r)},{PI:Q,sin:$,cos:wC,abs:TC,sign:EC,max:ew,min:tw,hypot:nw,sqrt:rw}=Math,iw=`#efe6cf`,aw=`#17606b`,ow=`#e8762a`,sw=`#22272d`,cw=`#c08f58`,lw=`#8c6238`,uw=`#e6dcc2`,dw=`#a39c89`;function fw(e){let t=e[0].length,n=[],r=[];for(let t of e)for(let e of t)n.push(...e);for(let n=0;n+1<e.length;n++)for(let e=0;e<t;e++){let i=n*t+e,a=n*t+(e+1)%t;r.push(i,a,i+t,a,a+t,i+t)}for(let[i,a]of[[0,1],[e.length-1,0]]){let o=e[i].reduce((e,n)=>e.map((e,r)=>e+n[r]/t),[0,0,0]),s=n.length/3;n.push(...o);for(let e=0;e<t;e++){let n=i*t+e,o=i*t+(e+1)%t;r.push(...a?[s,o,n]:[s,n,o])}}let i=new ci;i.setAttribute(`position`,new z(n,3)),i.setIndex(r);let a=0;for(let e=0;e<r.length;e+=3){let[t,i,o]=[r[e]*3,r[e+1]*3,r[e+2]*3];a+=n[t]*(n[i+1]*n[o+2]-n[i+2]*n[o+1])-n[t+1]*(n[i]*n[o+2]-n[i+2]*n[o])+n[t+2]*(n[i]*n[o+1]-n[i+1]*n[o])}if(a<0)for(let e=0;e<r.length;e+=3){let t=r[e];r[e]=r[e+1],r[e+1]=t}return i.setIndex(r),i.computeVertexNormals(),i}const pw=e=>{let t=e.index?e.toNonIndexed():e,n=[],r=t.attributes.position,i=t.attributes.normal;for(let e=0;e<r.count;e+=3)n.push([0,1,2].map(t=>[r.getX(e+t),r.getY(e+t),r.getZ(e+t),i.getX(e+t),i.getY(e+t),i.getZ(e+t)]));return n},mw=(e,t,n=!1)=>{let r=[];for(let i of e){let e=i.map(e=>t(e[0],e[1],e[2]));if(e.every(e=>e>=-1e-7))r.push(i);else if(e.every(e=>e<=1e-7))n||r.push(i);else for(let t of n?[1]:[1,-1]){let n=[];for(let r=0;r<3;r++){let a=(r+1)%3,o=e[r]*t,s=e[a]*t;if(o>=0&&n.push(i[r]),o>0&&s<0||o<0&&s>0){let e=o/(o-s);n.push(i[r].map((t,n)=>t+(i[a][n]-t)*e))}}for(let e=1;e+1<n.length;e++)r.push([n[0],n[e],n[e+1]])}}return r},hw=(e,t,n=0)=>{let r=e.length*3,i=new Float32Array(r*3),a=new Float32Array(r*3),o=new Float32Array(r*3),s=new Float32Array(r*2),c=/* @__PURE__ */ new Map;e.forEach((e,r)=>{let s=typeof t==`string`?t:t((e[0][0]+e[1][0]+e[2][0])/3,(e[0][1]+e[1][1]+e[2][1])/3,(e[0][2]+e[1][2]+e[2][2])/3),l=c.get(s);l||c.set(s,l=new L(s)),e.forEach((e,t)=>{let s=(r*3+t)*3;for(let t=0;t<3;t++)i[s+t]=e[t]+e[3+t]*n,a[s+t]=e[3+t];o.set([l.r,l.g,l.b],s)})});let l=new ci;return l.setAttribute(`position`,new R(i,3)),l.setAttribute(`normal`,new R(a,3)),l.setAttribute(`color`,new R(o,3)),l.setAttribute(`dati`,new R(s,2)),fC(l)},gw=(e,t,n,r)=>{let i=[],a=/* @__PURE__ */ new Map,o=e=>`${Math.round(e[0]*1e4)},${Math.round(e[1]*1e4)},${Math.round(e[2]*1e4)}`,s=(e,t)=>[e[0]+e[3]*t,e[1]+e[4]*t,e[2]+e[5]*t,e[3],e[4],e[5]],c=e=>[e[0],e[1],e[2],-e[3],-e[4],-e[5]];for(let r of e){i.push(r.map(e=>s(e,t)),[r[0],r[2],r[1]].map(e=>c(s(e,-n))));for(let e=0;e<3;e++){let t=r[e],n=r[(e+1)%3],i=o(t),s=o(n);if(i===s)continue;let c=i<s?i+s:s+i;a.set(c,a.has(c)?null:[t,n])}}for(let e of a.values())if(e){let[r,a]=e,o=[a[0]-r[0],a[1]-r[1],a[2]-r[2]],c=[o[1]*r[5]-o[2]*r[4],o[2]*r[3]-o[0]*r[5],o[0]*r[4]-o[1]*r[3]],l=nw(...c)||1,u=(e,t,n)=>{let r=s(e,t),i=[3,4,5].map((t,r)=>c[r]/l+n*.8*e[t]),a=nw(...i)||1;return[r[0],r[1],r[2],i[0]/a,i[1]/a,i[2]/a]},d=u(r,t,1),f=u(a,t,1),p=u(a,-n,-1),m=u(r,-n,-1);i.push([d,m,p],[d,p,f])}return hw(i,r)},_w=(e,t,n,r,i)=>iC(fw(t.map(([i,a],o)=>{let s=t[ew(0,o-1)],c=t[tw(t.length-1,o+1)],l=nw(c[0]-s[0],c[1]-s[1])||1,u=-(c[1]-s[1])/l,d=(c[0]-s[0])/l;return[[-1,0],[-.97,.7],[-.88,1],[0,1.12],[.88,1],[.97,.7],[1,0],[0,-.05]].map(([t,o])=>[e+t*n/2,i-u*o*r,a-d*o*r])})),i),vw=(e,t,n)=>{let r=[],i=[];for(let a of e)(t(a)&&!n.some(e=>a.every(t=>e(t[0],t[1],t[2])<0))?r:i).push(a);for(let e of n)i=i.concat(mw(r,(t,n,r)=>-e(t,n,r),!0)),r=mw(r,e,!0);return[r,i]},yw=(e,t=0)=>{let n=e.reduce((t,n,r)=>{let i=e[(r+1)%e.length];return t+n[0]*i[1]-i[0]*n[1]},0)>0?1:-1;return e.map((r,i)=>{let a=e[(i+1)%e.length],o=nw(a[0]-r[0],a[1]-r[1]);return(e,i,s)=>n*((a[0]-r[0])*(i-r[1])-(a[1]-r[1])*(s-r[0]))/o+t})},bw=(e,t,n,r,i)=>xw([[e,t],[n,t],[n,r],[e,r]],i),xw=(e,t)=>e.flatMap((n,r)=>{let i=e[(r+e.length-1)%e.length],a=e[(r+1)%e.length],o=e=>{let r=nw(e[0]-n[0],e[1]-n[1]),i=tw(t,r*.45)/r;return[n[0]+(e[0]-n[0])*i,n[1]+(e[1]-n[1])*i]},s=o(i),c=o(a),l=X(5,1);return Array.from({length:l+1},(e,t)=>{let r=t/l,i=1-r;return[0,1].map(e=>i*i*s[e]+2*i*r*n[e]+r*r*c[e])})}),Sw=(e,t,n,r,i=.72,a=28)=>Array.from({length:a},(o,s)=>{let c=s/a*2*Q,l=wC(c),u=$(c);return[n*EC(l)*TC(l)**i,t+r*EC(u)*TC(u)**i,e]}),Cw=()=>{let e=X(20,7),t=e=>.7*(.2969*rw(e)-.126*e-.3516*e*e+.2843*e**3-.1015*e**4),n=e=>.1*e*(1-e),r=[];for(let i=0;i<=e;i++){let a=(1+wC(i/e*Q))/2;r.push([a,n(a)+t(a)+.002])}for(let i=1;i<=e;i++){let a=(1-wC(i/e*Q))/2;r.push([a,n(a)-t(a)*.75])}return r},ww=(e,t=Cw())=>fw(e.map(({x:e,y:n,z:r,corda:i,grosso:a=1,ritta:o=!1})=>t.map(([t,s])=>o?[(s-.1*t*(1-t))*i*a+e,n,r-t*i]:[e,n+s*i*a,r-t*i]))),Tw=(e,t,n,r=[])=>{let i=pw(ww(e));for(let e of r)for(let n of[-.005,.005])i=mw(i,(...r)=>r[t]-e-n);return hw(i,(...e)=>r.some(n=>TC(e[t]-n)<.005)?dw:n(e[t]))},Ew=[[2.56,-.08,.57,.57,1],[2.42,-.075,.6,.61,.97],[2.2,-.05,.64,.665,.86],[1.9,-.01,.675,.72,.75],[1.45,.1,.7,.86,.7],[1,.18,.71,.96,.7],[.6,.2,.71,.98,.7],[-.6,.2,.71,.98,.7],[-1.5,.19,.66,.86,.72],[-2.6,.21,.5,.64,.76],[-4,.29,.29,.4,.82],[-5.2,.37,.11,.2,.9]],eT=e=>{let t=Ew,n=0;for(;n+2<t.length&&t[n+1][0]>e;)n++;let r=t[ew(0,n-1)],i=t[n],a=t[n+1],o=t[tw(t.length-1,n+2)],s=a[0]-i[0],c=(e-i[0])/s;return[1,2,3,4].map(e=>{let t=(a[e]-r[e])/(a[0]-r[0]||1)*s,n=(o[e]-i[e])/(o[0]-i[0]||1)*s;return i[e]*(2*c**3-3*c*c+1)+t*(c**3-2*c*c+c)+a[e]*(3*c*c-2*c**3)+n*(c**3-c*c)})},tT=(e,t)=>Sw(e,...eT(e),t),nT=(e,t,n,r=.003)=>{let[i,a,o,s]=eT(t);return[e*(a*(1-tw(.999,TC(n-i)/o)**(2/s))**(s/2)+r),n,t]},rT=(e,t,n,r,i,a=nT)=>{let o=nw(n[0]-t[0],n[1]-t[1])||1,s=ew(1,X(o/.05,1)),c=[-(n[1]-t[1])/o*r/2,(n[0]-t[0])/o*r/2],l=[],u=(r,i)=>[...a(e,t[0]+(n[0]-t[0])*r+c[0]*i,t[1]+(n[1]-t[1])*r+c[1]*i),e,0,0];for(let e=0;e<s;e++){let t=u(e/s,-1),n=u((e+1)/s,-1),r=u((e+1)/s,1),i=u(e/s,1);l.push([t,n,r],[t,r,i])}for(let t of l){let[n,r,i]=t;((r[1]-n[1])*(i[2]-n[2])-(r[2]-n[2])*(i[1]-n[1]))*e<0&&(t[1]=i,t[2]=r)}return hw(l,i)},iT=(e,t,n,r,i,a)=>{let o=bw(t,n,r,i,.03),s=o.map((t,n)=>rT(e,t,o[(n+1)%o.length],.007,a));for(let a of[t+.03,(t+r)/2,r-.03])for(let t of[n+.03,i-.03])s.push(oC(.01,`#aab0b5`,nT(e,a,t,.001),[.5,1,1],10));return s},aT={R:[[0,0,0,1],[0,1,.8,1],[.8,1,.8,.52],[.8,.52,0,.52],[.35,.52,.85,0]],C:[[.85,1,0,1],[0,1,0,0],[0,0,.85,0]],2:[[0,1,.8,1],[.8,1,.8,.52],[.8,.52,0,.52],[0,.52,0,0],[0,0,.85,0]],7:[[0,1,.85,1],[.85,1,.3,0]]},oT=(e,t,n,r,i,a)=>{let o=i*.62,s=i*.88,c=t.length*s;return[...t].flatMap((t,l)=>(aT[t]??[]).map(([t,u,d,f])=>{let p=t=>e>0?n-l*s-t*o:n-c+l*s+t*o,m=i*.15,h=nw((d-t)*o,(f-u)*i)||1,g=(d-t)*o/h*m/2,_=(f-u)*i/h*m/2,v=e>0?-1:1;return rT(e,[p(t)-v*g,r+u*i-_],[p(d)+v*g,r+f*i+_],m,a)}))},sT=e=>.7*(.2969*rw(e)-.126*e-.3516*e*e+.2843*e**3-.1015*e**4),cT=(e,t,n=1,r=0)=>{let i=TC(e),a=i<2.6?i/2.6:(i-2.6)/3.22,o=i<2.6?1.17+.07*a:1.24+.13*a,s=i<2.6?1.62:1.62-.28*a,c=i<2.6?1.12:1.12-.14*a,l=.1*t*(1-t);return[e,o+(n>0?l+sT(t):l-sT(t)*.75)*s+n*r,c-t*s]},lT=e=>{let t=TC(e);return t<2.6?1.12:1.12-.14*(t-2.6)/3.22},uT=[[.42,-3.35,1.8,.35],[.72,-3.92,1.26,.55],[1.05,-4.2,1,.7],[2,-4.68,.56,.8],[2.12,-4.8,.38,.5]],dT=(e,t,n)=>{let r=0;for(;r+2<uT.length&&uT[r+1][0]<n;)r++;let[i,a]=[uT[r],uT[r+1]],o=(n-i[0])/(a[0]-i[0]),[s,c,l]=[1,2,3].map(e=>i[e]+(a[e]-i[e])*o),u=sT(ew(0,tw(1,(s-t)/c)))*c*l;return[e>0?u+.004:-.75*u-.004,n,t]},fT=(e,t,n,r)=>{Y(`vernice`);let i=nw(...t),a=[Z(e,e.map((e,n)=>e+t[n]/i*.17),n*1.28,r,1.9,16)];return Y(`zinco`),a.push(aC(n*1.2,n*3,n*3.4,`#8f979d`,e,[0,0,0],.008),cC(.016,.016,n*3.4,`#c4cace`,e,[0,0,Q/2],8)),a},pT=[0,-.08,3.36];function*mT(){let e=[],[,t]=pT,n=CS.k>.9,r=CS.k>.4,i=2.98;Y(`liscio`),e.push(iC(new So(.6,.6,.02,X(40,12)),`#1d2125`,[0,t,2.74],[Q/2,0,0])),Y(`alluminio`),e.push(sC([[.001,.36],[.07,.355],[.1,.335],[.115,.27],[.165,.22],[.185,.17],[.19,.1],[.2,.095],[.2,.075],[.19,.07],[.19,-.16],[.001,-.16]].reverse(),`#a7adb1`,[0,t,i],[Q/2,0,0],40)),yield;let a=n?11:r?4:0,o=[[.001,.02],[.058,.02]];for(let e=0;e<a;e++){let t=.03+e*.021;o.push([.062,t],[.094,t+.002],[.094,t+.007],[.062,t+.01])}o.push([.066,.27],[.09,.278],[.092,.318],[.07,.34],[.001,.344]);for(let r=0;r<9;r++){let a=r/9*2*Q,s=[$(a),wC(a)],c=(e,n,r)=>[s[0]*e+s[1]*n,t+s[1]*e-s[0]*n,i+r],l=[0,0,-a];if(Y(`zinco`),e.push(sC([...o].reverse(),r%2?`#868d92`:`#7d8489`,c(.17,0,-.02),l,20)),n){Y(`alluminio`);for(let t of[-.045,.045])e.push(aC(.036,.034,.085,`#b9bfc3`,c(.52,t,.025),l,.01)),Y(`zinco`),e.push(Z(c(.19,t*.75,.095),c(.51,t,.075),.0075,`#d5dade`,1,8)),Y(`alluminio`)}n&&(Y(`gomma`),e.push(uC([c(.2,.02,.15),c(.28,.098,.13),c(.41,.104,.1),c(.47,.06,.09)],.0055,r%2?`#8c3b22`:`#23272c`,14,7)),Y(`zinco`),e.push(cC(.01,.01,.02,`#d9c27a`,c(.2,0,.115),[Q/2,0,0],6))),yield}if(n){Y(`gomma`),e.push(lC(.205,.011,`#2a2e33`,[0,t,3.135],[0,0,0],48)),Y(`zinco`);for(let n=0;n<14;n++){let r=(n+.5)/14*2*Q;e.push(cC(.009,.009,.014,`#c8cdd1`,[.175*$(r),t+.175*wC(r),3.185],[Q/2,0,0],6))}}yield;let s=[[.655,2.5],[.668,2.62],[.674,2.78],[.668,2.95],[.645,3.08],[.612,3.16]],c=[[.612,3.16],[.598,3.192],[.576,3.212],[.552,3.216],[.533,3.202],[.524,3.176],[.525,3.14]],l=[[.525,3.14],[.55,3.02],[.6,2.9],[.645,2.78],[.64,2.5],[.655,2.5]],u=(e,n)=>sC(e.map(([e,t])=>[e,t-i]),n,[0,t,i],[Q/2,0,0],72),d=(e,t)=>new os(e.map(([e,t])=>new F(e,t,0))).getPoints(X(t,e.length)).map(e=>[e.x,e.y]);Y(`vernice`),e.push(u(d(s,26),aw)),Y(`alluminio`),e.push(u(d(c,14),`#a9afb4`)),Y(`liscio`),e.push(u(l,`#2c3237`)),yield,Y(`vernice`);for(let[n,r,i]of[[.6755,2.76,`#0f4750`],[.6655,2.57,ow],[.638,3.105,iw]])e.push(lC(n-.006,i===`#0f4750`?.008:.0105,i,[0,t,r],[0,0,0],60));if(r)for(let n=0;n<22;n++){let r=(n+.5)/22*2*Q;TC(r-Q)<.42||e.push(iC(new gd(.16,.01,.17,1,.004),n%2?`#1a6773`:`#165a65`,[0,0,0],[.16,0,0]).translate(0,.672,2.435).rotateZ(-r).translate(0,t,0))}if(yield,n){Y(`zinco`);for(let n of[-2.2,-.75,.75,2.2])for(let r of[2.68,2.9]){let i=r>2.8?.676:.677;e.push(aC(.05,.012,.03,`#bfc5c9`,[i*$(n),t+i*wC(n),r],[0,0,-n],.005),cC(.008,.008,.014,`#8d959b`,[(i+.006)*$(n+.03),t+(i+.006)*wC(n+.03),r],[0,0,-n],8))}}if(n)for(let n=0;n<64;n++){let r=n/64*2*Q;for(let[n,i]of[[.671,2.71],[.673,2.81]])e.push(oC(.0065,`#14535d`,[n*$(r),t+n*wC(r),i],[1,1,1],6))}yield,Y(`zinco`),e.push(uC([[.3,-.44,2.7],[.31,-.62,2.52],[.31,-.76,2.3],[.31,-.82,2.05],[.31,-.84,1.86]],.055,`#6b5546`,28,18),sC([[.046,.05],[.05,-.012],[.06,-.018],[.062,0],[.058,.05]].reverse(),`#8a6f5c`,[.31,-.841,1.865],[Q/2+.1,0,0],24),oC(.05,`#060606`,[.31,-.84,1.875],[1,1,.2],20));for(let t of[2.28,2])e.push(Z([.31,-.58,t],[.31,-.82,t],.012,`#8d959b`,1.6));return Y(`vernice`),e.push(iC(new ul(1,X(28,8),X(18,6)),`#14535d`,[-.27,-.7,2.36],[0,0,0],[.13,.1,.3])),Y(`gomma`),e.push(oC(1,`#0b0d0f`,[-.27,-.715,2.61],[.095,.065,.06],20)),e}tC(`pale`,()=>{let e=[],t=X(26,8),n=X(14,5);for(let r=0;r<3;r++){let i=[];for(let e=0;e<=t;e++){let r=e/t,a=.1+1.12*r,o=r<.12?.075+.35*r:.165*(1-.35*ew(0,r-.45))*rw(ew(.02,tw(1,(1.004-r)*11))),s=.075*(1-r)**2.2+.013,c=.95-.68*r**.7,l=wC(c),u=$(c);i.push(Array.from({length:n*2},(e,t)=>{let r=t/(n*2)*2*Q,i=wC(r)*o/2,c=$(r)*s/2*(1-.45*wC(r));return[i*l-c*u,a,i*u+c*l]}))}let a=pw(fw(i));for(let e of[1.05,1.11,1.15])a=mw(a,(t,n)=>n-e);Y(`vernice`),e.push(hw(a,(e,t)=>t>1.15?ow:t>1.11?iw:t>1.05?ow:`#2a2f35`).rotateZ(r*2*Q/3)),Y(`alluminio`),e.push(Z([0,.05,0],[0,.17,0],.046,`#c3c9cd`,1,18).rotateZ(r*2*Q/3),lC(.047,.01,`#8d959b`,[0,.15,0],[Q/2,0,0],22).rotateZ(r*2*Q/3))}return Y(`alluminio`),e.push(sC([[.001,.1],[.075,.095],[.1,.06],[.1,-.06],[.08,-.1],[.001,-.1]].reverse(),`#aab0b5`,[0,0,0],[Q/2,0,0],30)),Y(`vernice`),e.push(sC([...Array.from({length:13},(e,t)=>{let n=t/12*Q/2;return[ew(.001,.082*$(n)),.09+.13*wC(n)]}),[.08,.07]].reverse(),ow,[0,0,0],[Q/2,0,0],30)),pC(e)});const hT=e=>{let t=e.attributes.position.array,n=e.attributes.normal.array,r=e.attributes.color.array;for(let e=0,i=0;e<t.length;e+=3,i+=4){let a=t[e],o=t[e+1],s=t[e+2],c=.5+.25*$(a*3.1+s*2.3+1.7*$(s*1.3))+.25*$(o*5.3+s*4.7-a*2.1),l=.93+.08*c+.035*ew(0,n[e+1]);n[e+1]<.1&&o<-.2&&o>-1.1&&(l*=1-.2*(.4+.6*c)*tw(1,(-.2-o)*2.4));let u=Math.exp(-(((a-.31)/.2)**2))*+(o<-.3&&o>-1)*CC(2,1.75,s)*CC(-3.4,1.2,s);l*=1-.62*u*(.7+.3*c);for(let e=0;e<3;e++)r[i+e]*=l}return e},gT=()=>bw(-.92,-.42,.42,.8,.13),_T=[2.16,1.86,.52,-1.02,-1.75,-2.7,-3.7];let vT=null,yT=0;const bT=()=>(yT!==CS.k&&(vT=xT(),yT=CS.k),vT);function xT(){let e=[],t=X(72,26),n=X(4,1);for(let r=0;r+1<Ew.length;r++)for(let i=0;i<n;i++)e.push(tT(Ew[r][0]+(Ew[r+1][0]-Ew[r][0])*i/n,t));e.push(tT(-5.2,t));let r=pw(fw(e)),i=[],a=[],o=e=>t=>t.every(t=>t[0]*e>.02),s=(e,t)=>{let[n,o]=vw(r,e,t(.022)),[s,c]=vw(n,()=>!0,t(0));r=o,a.push(...c),i.push(...s)};for(let e of[-1,1])s(e=>e.every(e=>e[4]>.02&&e[2]>.7&&e[2]<2.4),t=>[(e,n,r)=>r-1.08+t,(e,n,r)=>1.76-r+t,(e,n)=>n-.6+t,n=>n*e-.03+t,n=>.48-n*e+t]);for(let e of[-1,1])if(s(o(e),t=>[...yw(xw([[1.03,.5],[1.4,.5],[1.72,.58],[1.5,.86],[1.03,1.02]],.05),t),n=>n*e-.545+t]),s(o(e),e=>yw(bw(.55,.42,.95,.98,.15),e)),s(o(e),e=>yw(bw(-1.62,.44,-1.1,.86,.19),e)),e<0)for(let t of[-.9,-.18])s(o(e),e=>yw(bw(t,.42,t+.6,.94,.17),e));let[c,l]=vw(r,o(1),yw(gT(),.045)),[,u]=vw(c,()=>!0,yw(gT()));return{T:l,v:i,gomma:a,cornice:u}}const ST=()=>{let e=`#b5452c`,t=`#23272e`,n=`#c98f6d`,r=(e,t,n)=>bd(e,t,{colore:n}),i=[r([0,.18,0],[.21,.3,.15],e),r([0,.4,0],[.24,.12,.13],e),xd([0,.45,0],[0,.58,.01],.065,.06,{colore:n}),r([0,.7,.03],[.095,.125,.115],n),r([0,.77,-.012],[.122,.098,.128],t),r([0,.7,-.06],[.112,.11,.08],t),r([0,.725,.105],[.088,.032,.036],`#101317`),r([0,.68,.145],[.02,.028,.025],n)];for(let n of[-1,1])i.push(xd([n*.23,.4,0],[n*.27,.16,.12],.07,.058,{colore:e}),xd([n*.27,.16,.12],[n*.13,.2,.38],.058,.045,{colore:e}),r([n*.12,.21,.42],[.045,.045,.055],t),r([n*.112,.69,.01],[.035,.055,.05],`#3f4650`));return wd(i,{da:[-.42,-.2,-.25],a:[.42,.9,.55],passo:[eC(.024),eC(.024),eC(.024)],k:.022,ombra:.35}).translate(.29,.1,.84)};tC(`aereo`,function*(){let e=e=>-.2-.055*e+.012*e*e,t=[],n=CS.k>.9,r=CS.k>.4,{T:i,gomma:a,cornice:o}=bT(),s=i;yield;for(let t of[-.13,.13,.19,.225])yield,s=mw(s,(n,r,i)=>r-e(i)-t);if(r)for(let e of _T){yield;for(let t of[-.004,.004])s=mw(s,(n,r,i)=>i-e-t)}yield,yield,Y(`vernice`);for(let n=0;n<s.length;n+=2200)t.push(hw(s.slice(n,n+2200),(t,n,r)=>{let i=n-e(r),a=i<-.13?aw:i<.13?ow:i>.19&&i<.225?aw:iw;return _T.some(e=>TC(r-e)<.004)?a===iw?dw:a===ow?`#a04e1a`:`#0d3f47`:a})),yield;if(yield,Y(`gomma`),t.push(gw(a,.007,.014,`#191c20`)),Y(`alluminio`),t.push(gw(o,.012,.055,`#c9ced4`)),yield,n)for(let n of _T)for(let r of[-.028,.028])tT(n+r,X(52)).forEach(([n,r,i],a)=>{a%X(26)&&t.push(oC(.0075,r>e(i)+.23?`#d8d0bb`:r>e(i)+.13?iw:r>e(i)-.13?`#d06a26`:`#14535d`,[n,r,i],[1,1,1],6))});yield,Y(`liscio`),t.push(hw(mw(mw(i,(e,t,n)=>1.95-n,!0),(e,t,n)=>n+1.72,!0).map(([e,t,n])=>[e,n,t].map(e=>[e[0],e[1],e[2],-e[3],-e[4],-e[5]])),`#4b525b`,.022)),yield,Y(`zinco`),t.push(aC(1.16,.03,3.3,`#5d646b`,[0,-.5,.15])),Y(`tessuto`),t.push(iC(new So(.98,.98,.02,X(48)),`#3d434b`,[0,.19,-1.7],[Q/2,0,0],[.62,1,.8])),yield;for(let e of[-1,1])t.push(aC(.44,.12,.44,`#3a2c25`,[e*.29,-.06,.8],[.08,0,0],.05),aC(.44,.62,.1,`#3a2c25`,[e*.29,.26,.57],[-.14,0,0],.05));yield,Y(`liscio`),t.push(fC(ST()),aC(1.1,.26,.14,`#23282e`,[0,.34,1.62],[-.3,0,0],.03)),Y(`zinco`);for(let e=0;e<6;e++)t.push(cC(.05,.05,.015,`#dfe3e6`,[-.4+e*.16,.37,1.545],[Q/2-.3,0,0],16));yield,Y(`gomma`),t.push(Z([.29,.02,1.4],[.29,.3,1.27],.014,`#15181c`),lC(.11,.013,`#15181c`,[.29,.31,1.25],[.4,0,0],24)),Y(`legno`),t.push(aC(.62,.46,.56,cw,[-.22,-.24,-1.16],[0,.06,0])),Y(`corda`),t.push(Z([.6,.92,.34],[.6,.92,-.84],.012,uw));let c=[-5.2,-4.3,-3.4,-2.5,-1.6,-.75,.75,1.6,2.5,3.4,4.3,5.2],l=[{x:6.27,y:1.405,z:.6,corda:.42,grosso:.12},{x:6.25,y:1.404,z:.66,corda:.58,grosso:.3},{x:6.2,y:1.4,z:.72,corda:.76,grosso:.48},{x:6.1,y:1.39,z:.86,corda:1.06,grosso:.8},{x:5.82,y:1.37,z:.98,corda:1.34},{x:2.6,y:1.24,z:1.12,corda:1.62}];yield;{let e=[...l.map(e=>({...e,x:-e.x})),{x:0,y:1.17,z:1.12,corda:1.62},...[...l].reverse()],n=pw(ww(e));for(let e of c)for(let t of[-.005,.005])n=mw(n,n=>n-e-t);yield,n=mw(mw(n,(e,t,n)=>n-lT(e)+.085),(e,t,n)=>n-lT(e)+.093);let r=(e,t)=>(e[0][t]+e[1][t]+e[2][t])/3,i=e=>TC(r(e,0))>.75&&TC(r(e,0))<5.2&&r(e,2)>lT(r(e,0))-.093;yield,Y(`vernice`),t.push(hw(n.filter(e=>!i(e)),e=>c.some(t=>TC(e-t)<.005)?dw:TC(e)>5.2?ow:iw)),Y(`gomma`),t.push(hw(n.filter(i),(e,t,n)=>n<lT(e)-.085?`#6b6f73`:`#24282d`,.003))}if(r){yield,Y(`vernice`),t.push(iC(new ul(1,X(40),X(24)),iw,[0,1.1,.36],[0,0,0],[.6,.17,1])),Y(`zinco`);for(let e of[-1,1]){for(let n of[.95,1.75,2.55,3.35,4.35,5.35]){let r=cT(e*n,.9,-1);t.push(aC(.022,.075,.2,`#8f979d`,[r[0],r[1]-.03,r[2]+.03],[-.12,0,0],.006),cC(.01,.01,.05,`#c8cdd1`,[r[0],r[1]-.045,r[2]-.05],[0,0,Q/2],8))}let n=cT(e*1.25,.34,1);t.push(cC(.055,.055,.018,`#c8cdd1`,[n[0],n[1]+.004,n[2]],[0,0,0],24),aC(.06,.012,.012,`#8d959b`,[n[0],n[1]+.016,n[2]]))}let e=cT(-4.6,.12,-1);t.push(Z(e,[e[0],e[1]-.16,e[2]+.02],.012,`#c8cdd1`,1.8),Z([e[0],e[1]-.155,e[2]-.04],[e[0],e[1]-.155,e[2]+.34],.011,`#c8cdd1`));for(let e of[-1,1]){let n=cT(e*3.85,.1,-1);Y(`vernice`),t.push(iC(new ul(1,X(26),X(18)),iw,[n[0],n[1]-.03,n[2]-.02],[0,0,0],[.095,.085,.17])),Y(`alluminio`),t.push(sC([[.001,-.02],[.055,-.008],[.072,.02],[.08,.022],[.082,0]].reverse(),`#e6eaec`,[n[0],n[1]-.035,n[2]+.105],[Q/2,0,0],26)),Y(`liscio`),t.push(oC(1,`#fff3cf`,[n[0],n[1]-.035,n[2]+.115],[.062,.062,.022],20))}}if(n){yield,Y(`alluminio`);for(let e of[-1,1])for(let n=0;n<26;n++){let r=e*(.95+n*.165),i=cT(r,.13,1);t.push(iC(new bo(.004,.02,.045),`#c9ced4`,[i[0],i[1]+.008,i[2]],[0,(n%2?1:-1)*.28,0]))}}if(CS.k>.9){let e=Cw();for(let n of c)for(let r of[-.026,.026])for(let i=2;i<e.length-2;i++){let[a,o]=e[i],s=TC(n+r),c=s<2.6?s/2.6:(s-2.6)/3.22,l=s<2.6?1.17+.07*c:1.24+.13*c,u=s<2.6?1.62:1.62-.28*c,d=s<2.6?1.12:1.12-.14*c;a>.03&&a<.95&&i%2&&t.push(oC(.0065,s>5.2?`#d06a26`:`#d8d0bb`,[n+r,l+o*u,d-a*u],[1,.7,1],6))}yield}for(let e of[-1,1]){if(yield,Y(`vernice`),t.push(aC(2.1,.035,.4,`#d9cfb6`,[e*1.75,1.15,-.62],[-.34,0,e*.03],.014)),n)for(let n=0;n<13;n++){let r=e*(.78+n*.162),i=1.15+(r-e*1.75)*e*.03*e;for(let e of[1,-1])t.push(Z([r,i+e*.018+.061,-.447],[r,i+e*.018-.061,-.793],.0085,`#cfc4a9`,1,8))}if(t.push(Z([e*.66,-.42,.55],[e*2.95,1.2,.62],.042,aw,2.3,14),Z([e*.66,-.42,.15],[e*2.95,1.2,-.22],.033,aw,2.1,14),Z([e*1.8,.38,.59],[e*1.8,1.16,.4],.018,aw,1.8)),r){let n=(e,t)=>t.map((t,n)=>t-e[n]),r=[e*.66,-.42,.55],i=[e*2.95,1.2,.62],a=[e*.66,-.42,.15],o=[e*2.95,1.2,-.22];t.push(...fT(r,n(r,i),.042,`#125059`),...fT(i,n(i,r),.042,`#125059`),...fT(a,n(a,o),.033,`#125059`),...fT(o,n(o,a),.033,`#125059`))}if(yield,t.push(Z([e*.5,-.62,1.05],[e*1.22,-1.32,1.12],.055,sw,1.7,14),Z([e*.5,-.62,.55],[e*1.22,-1.32,1.02],.036,sw)),Y(`gomma`),t.push(iC(new dl(.19,.095,X(22),X(60)),`#17191c`,[e*1.3,-1.36,1.1],[0,Q/2,0])),yield,Y(`alluminio`),t.push(sC([[.001,.055],[.05,.055],[.06,.03],[.12,.035],[.135,.06],[.135,-.06],[.001,-.06]],`#c9ced4`,[e*1.3,-1.36,1.1],[0,0,-e*Q/2]),Z([e*.62,-.72,1.02],[e*1.16,-1.24,1.09],.02,`#d5dade`)),CS.k>.9){Y(`gomma`);for(let n=0;n<40;n++){let r=n*Q/20;for(let n of[-1,1])t.push(iC(new bo(.052,.016,.026),`#15171a`,[e*1.3+n*.032,-1.36+.281*wC(r+n*.04),1.1+.281*$(r+n*.04)],[r+n*.04,n*.25,0]))}Y(`zinco`);for(let n=0;n<6;n++){let r=n*Q/3;t.push(cC(.011,.011,.02,`#8f979d`,[e*1.362,-1.36+.085*wC(r),1.1+.085*$(r)],[0,0,Q/2],6))}Y(`gomma`),t.push(uC([[e*.56,-.66,1],[e*.8,-.98,.98],[e*1.05,-1.2,1],[e*1.2,-1.33,1.03]],.008,`#17191c`))}yield;let i=[],a=X(48,14);for(let t=0;t<=a;t++){let n=t/a,r=-1.65+4.4*ew(0,n-.74)**2,o=.15*rw(ew(.02,tw(1,(1-n)*9)))*tw(1,.7+n*4);i.push(Sw(.24+1.95*n,r,o,.017,.38,X(24,8)).map(([t,n,r])=>[e*1.3+t,n,r]))}yield,Y(`vernice`,.25),t.push(hw(pw(fw(i)),ow)),Y(`zinco`);for(let n of[1.2,1.4])t.push(Z([e*n,-1.36,1.1],[e*n,-1.63,1.1],.022,`#aab1b7`));if(r){t.push(...[1.255,1.345].map(t=>aC(.012,.02,1.5,`#cfd4d8`,[e*t,-1.672,.98],[0,0,0],.004)),aC(.27,.014,.42,`#8f979d`,[e*1.3,-1.628,1.1],[0,0,0],.005),cC(.03,.03,.3,`#c8cdd1`,[e*1.3,-1.36,1.1],[0,0,Q/2],18));for(let n of[1.19,1.41])for(let r of[.95,1.25])t.push(cC(.013,.013,.016,`#d7dbde`,[e*n,-1.617,r],[0,0,0],6));if(n){let n=[e*1.17,-1.24,1.89],r=[e*1.03,-1.07,1.72],i=[];for(let e=0;e<=66;e++){let t=e/66,a=e*.95;i.push([n[0]+(r[0]-n[0])*t+.02*wC(a),n[1]+(r[1]-n[1])*t+.02*$(a),n[2]+(r[2]-n[2])*t])}t.push(uC(i,.0045,`#d7dbde`,260,6))}}t.push(Z([e*1.3,-1.38,2.1],[e*.62,-.6,1.2],.007,`#8d959b`),Z([e*1.3,-1.63,.36],[e*.62,-.62,.5],.007,`#8d959b`))}if(yield,Y(`vernice`),t.push(Tw([{x:-2.05,y:.52,z:-4.68,corda:.42,grosso:.6},{x:-1.9,y:.52,z:-4.6,corda:.56},{x:0,y:.5,z:-4.3,corda:.86},{x:1.9,y:.52,z:-4.6,corda:.56},{x:2.05,y:.52,z:-4.68,corda:.42,grosso:.6}],0,e=>TC(e)>1.6?ow:iw,[-1.6,-1.05,1.05,1.6])),yield,t.push(Tw([{y:.42,z:-3.35,corda:1.8,grosso:.35},{y:.72,z:-3.92,corda:1.26,grosso:.55},{y:1.05,z:-4.2,corda:1,grosso:.7},{y:2,z:-4.68,corda:.56,grosso:.8},{y:2.12,z:-4.8,corda:.38,grosso:.5}].map(e=>({...e,x:0,ritta:!0})),1,e=>e>1.7?ow:aw,[1.32,1.7])),yield,t.push(Z([0,.18,-4.6],[0,-.28,-4.95],.03,sw),aC(.13,.025,.55,ow,[0,-.32,-4.95],[-.06,0,0])),Y(`corda`),t.push(Z([0,1.62,.4],[0,2.08,-4.8],.005,sw,1,5)),Y(`zinco`),t.push(Z([0,1.25,.4],[0,1.64,.36],.01,`#30353b`)),yield,t.push(yield*mT()),yield,r){Y(`vernice`);for(let e of[-1,1])t.push(...oT(e,`RC27`,-1.98,.42,.25,aw),...n?[...iT(e,-2.52,.02,-2.12,.2,`#7d5a3a`),...iT(e,1.92,-.44,2.12,-.02,`#7a3d14`)]:[]),yield;for(let e of[-1,1]){let n=(t,n,r,i)=>rT(e,t,n,r,i,dT);t.push(n([-4.42,1.36],[-4.62,1.62],.045,iw),n([-4.62,1.62],[-4.74,1.46],.045,iw),n([-4.74,1.46],[-4.82,1.54],.045,iw),n([-4.82,1.54],[-4.94,1.36],.045,iw))}Y(`zinco`),t.push(Z([.62,-.5,-.1],[.8,-.78,-.1],.014,`#8d959b`),Z([.62,-.5,-.45],[.8,-.78,-.45],.014,`#8d959b`),aC(.15,.016,.46,`#aab1b7`,[.8,-.785,-.275],[0,0,0],.006),uC([nT(1,.5,.12,0),nT(1,.5,.14,.05),nT(1,.5,.42,.05),nT(1,.5,.44,0)],.01,`#d7dbde`,20,10));for(let e of[-1,1])t.push(Z([e*.1,.02,-4.62],[e*1.1,.49,-4.72],.013,`#c9ced4`,1.9));Y(`liscio`),t.push(oC(1,`#e8402a`,[0,2.17,-4.98],[.035,.05,.055],18))}return hT(pC(t))},3);const CT=(e,t,n)=>{Y(`vernice`);let r=[Tw(e,t,()=>n)],i=e[0],a=e.at(-1),o=t?`y`:`x`,s=a[o]-i[o],c=CS.k>.4?Math.round(s/.125):0;for(let a=1;a<c;a++){let l=i[o]+s*a/c,u=e.findIndex((e,t)=>t&&e[o]>=l),d=e[u-1],f=e[u],p=(l-d[o])/(f[o]-d[o]),m=d.corda+(f.corda-d.corda)*p,h=d.z,g=d.grosso;for(let e of[-1,1]){let i=n=>{let r=e>0?sT(n):-.75*sT(n);return t?[r*m*g,l,h-n*m]:[l,(r+.1*n*(1-n))*m*g,h-n*m]};r.push(uC([i(.1),i(.3),i(.62),i(.95)],.0065,n,10,6))}}return hT(pC(r))};tC(`alettone`,()=>CT([-1.25,0,1.25].map(e=>({x:e,y:0,z:.05,corda:.37,grosso:.7})),0,aw)),tC(`equilibratore`,()=>CT([[-1.85,.24],[0,.36],[1.85,.24]].map(([e,t])=>({x:e,y:0,z:.04,corda:t,grosso:.7})),0,aw)),tC(`timone`,()=>CT([[-.7,.46],[.1,.42],[.92,.28]].map(([e,t])=>({x:0,y:e,z:.05,corda:t,grosso:.5,ritta:!0})),1,ow)),tC(`vetri`,()=>(Y(`vetro`),pC([hw(bT().v,`#ffffff`,.002)])));const wT=[1.16,.86,.92],TT=(e,t,n,r=0,i=0)=>iC(new ul(.0095,X(12),X(6,3)),`#8f959a`,[e,t,n],[r,0,i],[1,.42,1]);tC(`cassa`,function*(){let[e,t,n]=wT,r=[],i=.14,a=[cw,`#b38250`,`#cb9c66`,`#a97a49`];for(let o=0;o<4;o++)for(let s of[-1,1]){let c=i+t*(o+.5)/4,l=.003*$(o*5+s);Y(`legno`),r.push(aC(e-.02,t/4-.012,.026,a[(o*3+s+4)%4],[l,c,s*(n/2-.018+l)],[0,0,l]),aC(.026,t/4-.012,n-.06,a[(o+s+2)%4],[s*(e/2-.018+l),c,0],[l,0,0])),Y(`zinco`);for(let t of[-1,1])for(let i of[-.045,.045])r.push(TT(t*(e/2-.02),c+i,s*(n/2+.019),Q/2),TT(s*(e/2+.019),c+i,t*(n/2-.02),0,Q/2))}yield;for(let a of[-1,1])for(let o of[-1,1])Y(`legno`,.35),r.push(aC(.075,t+.02,.075,lw,[a*(e/2-.02),i+t/2,o*(n/2-.02)],[0,0,0],.01)),Y(`zinco`),r.push(aC(.09,.07,.09,`#9aa2a8`,[a*(e/2-.02),.17500000000000002,o*(n/2-.02)],[0,0,0],.006),lC(.032,.007,`#aab1b7`,[a*(e/2+.03),i+t-.06,o*(n/2+.03)],[0,a*o*Q/4,0],16));Y(`legno`),r.push(aC(e-.06,.02,n-.06,lw,[0,.16,0]));for(let e of[-.42,0,.42])r.push(aC(.12,.09,n+.04,`#a88659`,[e,.05,0],[0,0,0],.01));for(let t=0;t<5;t++)r.push(aC(e+.05,.022,.155,`#c4a273`,[0,.115,(t-2)*.195]));for(let e of[-.32,.32]){Y(`tessuto`,.15);let a=[],o=n/2+.004,s=.035,c=i+t+.01;for(let e=0;e<=10;e++)a.push([c+(.153-c)*e/10,o+.002*$(e*2)]);for(let e=1;e<=6;e++){let t=e*Q/12;a.push([.153-s*$(t),o-s+s*wC(t)])}let l=a.map(([e,t])=>[e,-t]).reverse();r.push(_w(e,[...a,...l],.052,.006,ow),_w(e+.004,[[.5,o+.012],[.46,o+.024],[.41,o+.03],[.36,o+.022],[.31,o+.02],[.275,o+.034]],.048,.004,`#c9601f`)),Y(`zinco`);let u=n/2+.018;for(let t of[-1,1])r.push(Z([e-.038,.52+t*.034,u],[e+.038,.52+t*.034,u],.006,`#b9c0c5`),Z([e+t*.038,.486,u],[e+t*.038,.554,u],.006,`#b9c0c5`),...[-1,1].map(n=>oC(.0062,`#b9c0c5`,[e+t*.038,.52+n*.034,u],[1,1,1],12)));r.push(Z([e-.036,.522,u+.003],[e+.036,.522,u+.003],.0045,`#dfe3e6`),aC(.058,.05,.006,`#a7afb5`,[e,.558,u+.012],[-.35,0,0],.003))}Y(`corda`);for(let t of[-1,1]){let n=t*(e/2+.022);r.push(uC([[n-t*.02,.8,-.17],[n+t*.012,.8,-.165],[n+t*.03,.7,-.12],[n+t*.036,.665,0],[n+t*.03,.7,.12],[n+t*.012,.8,.165],[n-t*.02,.8,.17]],.013,uw,40,12));for(let e of[-.17,.17])r.push(oC(.024,uw,[n+t*.004,.8,e],[.8,1,1]))}Y(`vernice`),r.push(aC(.36,.25,.01,aw,[0,.62,n/2+.002],[0,0,.012],.004),...[[-.05,.1],[.07,.072]].map(([e,t])=>iC(new So(t,t,.004,3),iw,[e,.54+t/2,n/2+.008+(e>0)*.002],[-Q/2,0,0])),iC(new So(.028,.028,.004,24),ow,[.1,.685,n/2+.008],[Q/2,0,0])),Y(`zinco`);for(let e of[-1,1])for(let t of[-1,1])r.push(TT(e*.165,.62+t*.11,n/2+.008,Q/2));return pC(r)},2),tC(`coperchio`,()=>{let[e,,t]=wT,n=[],r=[cw,`#cb9c66`,`#b38250`];for(let i=0;i<5;i++){Y(`legno`,.42);let a=t*((i+.5)/5-.5);n.push(aC(e+.01*$(i*3),.028,t/5-.01,r[i%3],[.004*$(i*7),0,a],[0,0,.004*$(i)])),Y(`zinco`);for(let e of[-.42,.42])n.push(TT(e,.015,a))}Y(`legno`);for(let e of[-.42,.42])n.push(aC(.09,.03,t-.08,lw,[e,-.03,0]));Y(`tessuto`,.2);for(let e of[-.32,.32]){let r=[],i=t/2+.006;for(let e=0;e<=5;e++)r.push([-.05+.055*e/5,i]);for(let e=1;e<=5;e++){let t=e*Q/10;r.push([.005+.014*$(t),i-.014+.014*wC(t)])}for(let e=1;e<5;e++)r.push([.019+.002*$(e*2),i-.014-(i-.014)*e/5]);n.push(_w(e,[...r,...r.map(([e,t])=>[e,-t]).reverse()].map(([e,t])=>[e,-t]).reverse(),.052,.006,ow))}return pC(n)}),Array.from({length:5},(e,t)=>[wC(t*2*Q/5),$(t*2*Q/5)]);const ET=(e,t,n,r,i)=>{let a=[],o=n=>e.map((e,i)=>e+(t[i]-e)*n-(i===1?r*4*n*(1-n):0)),s=Math.atan2(t[0]-e[0],t[2]-e[2])-Q/2;Y(`corda`);for(let e=0;e<n*2;e++)a.push(Z(o(e/n/2),o((e+1)/n/2),.005,uw,1,6));Y(`tessuto`);for(let e=0;e<n;e++)a.push(dC(.13,.105,i[e%i.length],o((e+.5)/n),s,!0));return a},eE=e=>{Y(`legno`);let t=[aC(1.02,.02,.78,`#cfae7a`,[0,e-.03,0])];for(let n=0;n<90;n++){let r=.42*$(n*12.9),i=.3*$(n*7.3+1),a=.016+.01*$(n*4.1),o=1.1+.8*$(n*2.7),s=[];for(let e=0;e<=11;e++){let t=e/11*o*2*Q,n=a*(1-.35*e/11),r=e*.0035;s.push([[r-.008,0],[r+.008,0],[r+.008,.0012],[r-.008,.0012]].map(([e,r])=>[e,(n+r)*$(t),(n+r)*wC(t)]))}t.push(iC(fw(s),n%3?`#e2c88c`:`#cba863`,[r,e+.004+.012*$(n*3),i],[n*1.3,n*2.4,.4*$(n)]))}return t},tE=(e,t,n,r,i=1)=>{t=X(t,10),n=X(n,6);let a=new Float32Array((t+1)*(n+1)*3),o=new Float32Array(a.length),s=new Float32Array(a.length),c=[],l=new L,u=e(0,0).map((t,n)=>(t+e(.5,1)[n])/2),d=.004,f=(e,t)=>e.map((e,n)=>e-t[n]);for(let i=0,c=0;i<=n;i++)for(let u=0;u<=t;u++,c+=3){let p=u/t,m=i/n,h=tw(1-2*d,ew(2*d,m)),g=e(p,m),_=f(e(p+d,h),e(p-d,h)),v=f(e(p,h+d),e(p,h-d)),y=[_[1]*v[2]-_[2]*v[1],_[2]*v[0]-_[0]*v[2],_[0]*v[1]-_[1]*v[0]],b=Math.hypot(...y)||1;a.set(g,c),o.set(y.map(e=>e/b),c),s.set(l.set(r(p,m)).toArray(),c)}let p=0;for(let e=0;e<a.length;e+=3)p+=o[e]*(a[e]-u[0])+o[e+1]*(a[e+1]-u[1])+o[e+2]*(a[e+2]-u[2]);if(p<0)for(let e=0;e<o.length;e++)o[e]*=-1;for(let e=0;e<n;e++)for(let n=0;n<t;n++){let r=e*(t+1)+n,i=r+1,a=r+t+1,o=a+1;p<0?c.push(r,a,i,i,a,o):c.push(r,i,a,i,o,a)}let m=new ci;m.setAttribute(`position`,new R(a,3)),m.setAttribute(`normal`,new R(o,3)),m.setAttribute(`color`,new R(s,3)),m.setAttribute(`dati`,new R(new Float32Array(a.length/3*2),2)),m.setIndex(c);let h=fC(m),g=h.attributes.grana.array;for(let e=0;e<g.length;e+=4)g[e]*=i,g[e+1]*=i;return h},nE=(e,t,n)=>`#`+new L(e).lerp(new L(t),tw(1,ew(0,n))).getHexString(),rE=([e,t,n],r,i)=>{let a=new mt(.2*$(i*3),i*1.3,.25*wC(i*2)),o=new F,s=(r,i,s)=>o.set(r,i,s).applyEuler(a).toArray().map((r,i)=>r+[e,t,n][i]),c=i%3==1,l=c?.115:.2,u=c?7:9,d=[],f=e=>ew(.04,.105*ew(0,$(e*Q))**(c?.42:.55)),p=e=>TC($(e*u*Q))**.7;Y(`tessuto`),d.push(tE((e,t)=>{let n=e*2*Q,r=p(t),a=f(t)*(.925+.085*r)+r*.0016*($(n*17+9*t*u+i)+$(n*29-5*t*u));return s(a*$(n),(t-.5)*l+.0012*$(n*5+i),a*wC(n))},28,u*4,(e,t)=>nE(nE(r,`#fff3da`,.1+.13*p(t)+.05*$(e*40+t*23+i)+.04*$(e*97+t*61)),`#3a1d14`,.3*(1-p(t))**2),.6)),Y(`legno`);for(let e of[-1,1])d.push(iC(new dl(.041,.0042,5,20).rotateX(Q/2).applyMatrix4(new it().makeRotationFromEuler(a)),`#c79a5e`,s(0,e*l/2,0)),iC(new So(.039,.039,.003,18).applyMatrix4(new it().makeRotationFromEuler(a)),`#e6d3a6`,s(0,e*(l/2-.002),0)));return Y(`zinco`),d.push(uC([[-.04,0,0],[-.034,.02,.006],[0,.034-i%2*.01,.014],[.034,.02,.006],[.04,0,0]].map(([e,t,n])=>s(e,l/2+t,n)),.0013,`#b9bec2`,12,4)),d},iE=([e,t,n])=>{let r=`#a87443`,i=`#e3c795`,a=`#efe0bd`,o=[],s=Math.exp,c=(e,t,n,r=1)=>(i,a,o=0)=>{let c=i*2*Q,l=(a-.5)*Q,u=wC(l)*$(c),d=$(l),f=wC(l)*wC(c),p=TC(u),m=Math.atan2(d,f),h=1+.022*$(5*u+3*d+n)+.018*$(7*f-4*d+n*2)-r*(.055*s(-((p/.075)**2))+.016*s(-((p/.26)**2))*(1+$(m*26)))+.004*$(23*u+17*d)*$(19*f+5)+o;return[e[0]+u*t[0]*h,e[1]+d*t[1]*h,e[2]+f*t[2]*h]},l=e=>(t,n)=>{let r=TC(wC((n-.5)*Q)*$(t*2*Q));return nE(nE(e,`#f3dcae`,.1+.09*$(t*151+n*87)*$(n*131)),`#3b2413`,.42*s(-((r/.09)**2)))},u=(e,t,n,r)=>{for(let i=0;i<r;i++){let s=t+(n-t)*i/(r-1),c=(t,n)=>{let r=$(s),i=wC(s),a=Math.asin(ew(-1,tw(1,r*wC(t))));return e(Math.atan2($(t),i*wC(t))/2/Q,a/Q+.5,n)};o.push(uC([c(-.1,-.01),c(-.05,.022),c(.05,.022),c(.1,-.01)],.0017,a,4,4))}};Y(`tessuto`);let d=c([e,t,n],[.205,.13,.155],1),f=c([e,t+.135,n+.035],[.132,.108,.115],4),p=c([e,t+.108,n+.135],[.062,.046,.045],2,.6);o.push(tE(d,50,26,l(r),2.6),tE(f,50,26,l(r),2.6),tE(p,28,16,l(i),2.6));for(let a of[-1,1])o.push(tE(c([e+a*.1,t+.222,n+.025],[.04,.042,.02],a,0),20,12,l(`#7d5230`),2.6),tE(c([e+a*.098,t+.22,n+.038],[.025,.027,.012],a,0),14,8,()=>i,2.6),tE(c([e+a*.115,t+.126,n+.158],[.044,.034,.05],3+a,.5),22,13,l(r),2.6));let m=(e,t)=>[.54+.1*e,.6+.19*t];o.push(tE((e,t)=>{let[n,r]=m(e,t),i=tw(e,1-e,t,1-t);return d(n,r,i<.02?0:.028)},12,12,(e,t)=>(Math.floor(e*6)+Math.floor(t*6))%2?`#2f7f7a`:`#3b948d`,2.6));for(let e=0;e<24;e++){let t=(e%6+.5)/6,n=e/6|0,r=(e,r)=>{let[i,a]=m(...[[t,e],[t,1-e],[e,t],[1-e,t]][n]);return d(i,a,r)};o.push(uC([r(-.09,0),r(0,.045),r(.12,.03)],.0016,a,3,4))}Y(`corda`),u(d,.75,Q*.98,17),u(f,.55,Q*.92,15),o.push(uC([[e,t+.108,n+.181],[e,t+.092,n+.179],[e-.012,t+.082,n+.174],[e-.024,t+.084,n+.166]],.0022,sw,10,5),uC([[e,t+.092,n+.179],[e+.012,t+.082,n+.174],[e+.024,t+.084,n+.166]],.0022,sw,8,5)),Y(`tessuto`),o.push(oC(.017,sw,[e,t+.122,n+.176],[1.2,.8,.6],16)),Y(`gomma`);for(let r of[-1,1])o.push(oC(.0125,sw,[e+r*.05,t+.158,n+.133],[1,1,.7],16));return o};tC(`dentroFesta`,function*(){let e=[`#e0502c`,`#f0b92f`,`#2f8f86`,`#d9417a`],t=eE(.8);Y(`vernice`),t.push(aC(.22,.2,.2,aw,[-.34,.92,.12],[0,0,0],.02),sC([[.03,0],[.045,.1],[.07,.2],[.12,.3],[.2,.38],[.205,.385],[.19,.375],[.06,.2],[.001,.12]],ow,[-.34,1.02,.12],[.95,0,.25],36)),Y(`zinco`),t.push(cC(.018,.018,.02,`#c9ced4`,[-.3,.95,.225],[Q/2,0,0]));for(let n=0;n<6;n++)yield,t.push(rE([.03+n%3*.19-(n>2)*.05,.93+n%2*.02,n>2?.02:-.24],e[n%4],n));return yield,t.push(iE([.3,.9,.27])),pC([t,ET([-.58,1.02,.475],[.58,1.02,.475],8,.09,e),ET([.6,1.02,.46],[.6,1.02,-.46],6,.08,e)])}),tC(`dentroPrecisione`,()=>{let e=eE(.72);for(let t=0;t<5;t++){let n=-.36+t*.15,r=-.12+t%3*.1,i=[n+.1-.05*t,1.55+t%2*.05,r-.1];Y(`legno`),e.push(Z([n,.7,r],i,.014,t%2?iw:`#c9a06a`)),Y(`tessuto`),e.push(dC(.3,.19,t%2?ow:aw,[i[0],i[1]-.1,i[2]],.3*t))}Y(`corda`);for(let t=0;t<5;t++)e.push(lC(.15-.006*t,.012,uw,[.32,.75+.021*t,.18],[Q/2+.05*$(t*2),.05*wC(t*3),0],28));return pC(e)}),tC(`paletto`,()=>{Y(`legno`,.2);let e=[Z([0,-.2,0],[0,1.35,0],.017,`#d8b47e`,1,12)];return Y(`tessuto`),e.push(dC(.42,.26,ow,[.012,1.18,0])),Y(`vernice`,.4),e.push(oC(.028,aw,[0,1.36,0])),pC(e)}),tC(`dentroIndizio`,()=>{Y(`legno`,.35);let e=[Z([0,-.35,0],[0,1.78,0],.036,lw,1,16)],t=new bs([[-.12,-.075],[.36,-.075],[.5,0],[.36,.075],[-.12,.075],[-.08,0]].map(e=>new N(...e)));e.push(iC(new il(t,{depth:.022,bevelSize:.004,bevelThickness:.004,bevelSegments:1}),cw,[0,1.14,.034],[0,0,.05]),aC(.56,.42,.018,`#9c7040`,[0,1.5,.043],[.05,0,.04]));let n=new ll(.5,.36,12,8),r=n.attributes.position;for(let e=0;e<r.count;e++){let t=r.getX(e)/.25,n=r.getY(e)/.18;r.setZ(e,.004+.035*ew(0,t*-n-.35)**1.5+.002*$(t*4+n*3))}n.computeVertexNormals(),Y(`liscio`),e.push(iC(n,`#f3e7c8`,[0,1.5,.054],[.05,0,.04]));for(let t=0;t<4;t++)e.push(aC(.32-t%2*.07,.013,.004,aw,[-.03,1.6-t*.055,.066-.0028*(t-2)],[.05,0,.04],.001));e.push(lC(.045,.008,ow,[.12,1.41,.058],[.05,0,0],24)),Y(`zinco`);for(let[t,n]of[[-.22,1.655],[.23,1.672],[-.21,1.335]])e.push(oC(.012,`#d8402f`,[t,n,.066],[1,1,.6],12));return e.push(TT(0,1.16,.066,Q/2),TT(0,1.11,.066,Q/2)),pC(e)}),tC(`campanaccio`,()=>{Y(`zinco`);let e=[sC([[.001,.24],[.045,.238],[.066,.225],[.08,.19],[.092,.12],[.108,.05],[.138,.004],[.14,-.004],[.128,0],[.09,.08],[.06,.2],[.001,.22]],`#d6a437`,[0,0,0],[0,0,0],40,[1,1,.75]),oC(.028,`#4b4f54`,[0,0,0]),Z([0,.2,0],[0,0,0],.006,`#4b4f54`)];return Y(`gomma`),e.push(lC(.055,.013,`#7a3b22`,[0,.27,0])),pC(e)});const{PI:aE,sin:oE,cos:sE,hypot:cE,min:lE,max:uE}=Math;new P,new F,new F(0,1,0);function dE(e){if(CS.k<.4)return e;let t=e.attributes.position,n=e.attributes.color,r=e.attributes.normal,i=e.index.array,a=.03,o=[],s=e=>[t.getX(e),t.getY(e),t.getZ(e),r.getX(e),r.getY(e),r.getZ(e),n.getX(e),n.getY(e),n.getZ(e)];for(let e=0;e<i.length;e+=3)o.push([s(i[e]),s(i[e+1]),s(i[e+2])]);let c=[e=>e[0],e=>e[2]+.3+.06*e[1],e=>e[1]<.3?e[1]+.62:9];for(let e of c)for(let t of[-.03,-.015,0,a/2,a]){let n=[];for(let r of o){let i=r.map(n=>e(n)-t);if(i.every(e=>e>-1e-5)||i.every(e=>e<1e-5)||r.some(t=>e(t)===9))n.push(r);else for(let e of[1,-1]){let t=[];for(let n=0;n<3;n++){let a=(n+1)%3,o=i[n]*e,s=i[a]*e;if(o>=0&&t.push(r[n]),o>0&&s<0||o<0&&s>0){let e=o/(o-s);t.push(r[n].map((t,n)=>t+(r[a][n]-t)*e))}}for(let e=1;e+1<t.length;e++)n.push([t[0],t[e],t[e+1]])}}o=n}let l=o.flat(),u=l.length,d=new Float32Array(u*3),f=new Float32Array(u*3),p=new Float32Array(u*3),m=[[1,0,0],[0,.06,1],[0,1,0]];l.forEach((e,t)=>{let n=[e[3],e[4],e[5]],r=0;c.forEach((t,i)=>{let o=t(e);if(Math.abs(o)>=a)return;r=uE(r,sE(aE*o/2/a)**2);let s=m[i],c=s[0]*e[3]+s[1]*e[4]+s[2]*e[5],l=.7*oE(aE*o/a);for(let t=0;t<3;t++)n[t]-=l*(s[t]-c*e[3+t])});let i=cE(...n)||1;for(let a=0;a<3;a++)d[t*3+a]=e[a]-e[3+a]*.022*r,p[t*3+a]=n[a]/i,f[t*3+a]=e[6+a]*(1-.35*r**2)});let h=new ci;h.setAttribute(`position`,new R(d,3)),h.setAttribute(`normal`,new R(p,3)),h.setAttribute(`color`,new R(f,3));let g=fd(h,.001);return g.setAttribute(`dati`,new R(new Float32Array(g.attributes.position.count*2),2)),g}tC(`marmotta`,function*(){let e=`#a3713f`,t=`#ecd5a8`,n=`#5f3c20`,r=()=>{let r=[bd([0,-.55,-.02],[1.1,1.08,1],{colore:e}),bd([0,.15,.02],[.86,.8,.78],{colore:e}),bd([0,-.45,.42],[.76,.92,.68],{colore:t}),bd([0,1.05,.1],[.78,.56,.8],{colore:e}),bd([0,1.36,-.05],[.56,.24,.62],{colore:n}),bd([0,.88,.86],[.4,.29,.38],{colore:t}),bd([0,1.03,.92],[.22,.15,.36],{colore:e})];for(let i of[-1,1])r.push(bd([i*.48,.86,.48],[.36,.32,.38],{colore:t}),bd([i*.7,1.36,-.14],[.13,.17,.11],{colore:n,k:.06}),xd([i*.9,.1,.18],[i*.52,-.22,.98],.22,.17,{colore:e}),bd([i*.48,-.22,1.05],[.17,.14,.17],{colore:n}),bd([i*.66,-1.5,.5],[.34,.2,.58],{colore:n}));return r.push(xd([0,-1.1,-.85],[0,-.95,-1.55],.26,.33,{colore:e}),bd([0,-.92,-1.72],[.3,.3,.26],{colore:n})),r},i=eC(.058),a=wd(r(),{da:[-1.45,-1.85,-2.15],a:[1.45,1.75,1.5],passo:[i,i,i],k:.15,ombra:.12});yield,Y(`gonfiato`);let o=[fC(dE(a),1.05)];Y(`pvc`),o.push(oC(.12,`#1c1c20`,[0,1.05,1.27],[1.25,.8,.7],26));for(let e of[-1,1])o.push(oC(.115,`#17171b`,[e*.33,1.29,.76],[1,1,1],26),oC(.035,`#ffffff`,[e*.31,1.34,.86]),iC(new xo(.055,.12,X(10,3),X(24)),`#fffaf0`,[e*.06,.62,1.13],[-.1,0,0],[1,1,.55]));Y(`tessuto`),o.push(lC(.8,.085,`#e8762a`,[0,.5,.08],[aE/2-.12,0,0],48)),Y(`zinco`);for(let e=0;e<4;e++){let t=e*aE/2+aE/4;o.push(lC(.055,.012,`#c3c8cc`,[.9*oE(t),.47,.08+.9*sE(t)],[0,t+aE/2,0],18))}Y(`gomma`),o.push(cC(.09,.07,.12,`#e8762a`,[.35,-.55,-1.04],[-aE/2,0,0]),cC(.05,.05,.05,`#23262b`,[.35,-.55,-1.12],[-aE/2,0,0]));let s=pC(o),c=s.attributes.position,l=c.count,u=new Float32Array(l*3),d=new Float32Array(l*3),f=/* @__PURE__ */ new Map,p=new Uint32Array(l);for(let e=0;e<l;e++){let t=`${Math.round(c.getX(e)*2e3)},${Math.round(c.getY(e)*2e3)},${Math.round(c.getZ(e)*2e3)}`;f.has(t)||f.set(t,e),p[e]=f.get(t)}let m=new R(Uint32Array.from(s.index.array,e=>p[e]),1),h=e=>{let t=new ci;t.setAttribute(`position`,new R(e,3)),t.setIndex(m),t.computeVertexNormals();let n=t.attributes.normal.array;for(let e=0;e<l;e++)if(p[e]!==e)for(let t=0;t<3;t++)n[e*3+t]=n[p[e]*3+t];return t.attributes.normal};for(let e=0;e<l;e++){let t=c.getX(e),n=c.getY(e),r=c.getZ(e),i=.5+.5*oE(t*7+2*oE(n*3)),a=.5+.5*oE(n*8+2.4*oE(t*2.7+1));u.set([t*1.16+.06*oE(n*5),n*1.06+.07*oE(t*4+1),.02+uE(0,(r+1)/2.3)*(.1+.2*i*i+.13*a*a)],e*3);let o=lE(1,(t*t*.8+n*n*.3+r*r*.8)/2.2),s=CC(.5,1.4,n),l=r<-1?lE(1,(-1-r)/.6):0;d.set([t+.06*o*oE(n*2.2),n+.2*o*(r>.6||Math.abs(t)>.75?1:.3)+.12*l,r+.16*s+.05*o],e*3)}return s.morphAttributes.position=[new R(u,3),new R(d,3)],s.morphAttributes.normal=[h(u),h(d)],s},3);const{PI:fE,sin:pE,max:mE}=Math;tC(`slitta`,()=>{let e=[],t=`#a8733f`;for(let n of[-1,1]){let r=[];for(let e=0;e<=12;e++){let t=e/12;r.push([n*(.26-.03*mE(0,t-.7)),.045+.26*mE(0,t-.66)**1.7/.16,-.55+1.24*t])}Y(`legno`);for(let n=0;n<12;n++)e.push(Z(r[n],r[n+1],.024,t,1,8));Y(`zinco`);for(let t=0;t<11;t++)e.push(Z([r[t][0],r[t][1]-.026,r[t][2]],[r[t+1][0],r[t+1][1]-.026,r[t+1][2]],.008,`#aeb5ba`,1,5));Y(`legno`);for(let r of[.25,-.35])e.push(Z([n*.26,.05,r],[n*.23,.2,r],.018,t,1,8));Y(`corda`),e.push(Z([n*.25,.27,.68],[0,.17,.98],.008,`#c23a2e`,1,6))}Y(`legno`);for(let n of[.25,-.35])e.push(aC(.52,.03,.04,t,[0,.185,n]));Y(`legno`,.45);for(let t=0;t<5;t++)e.push(aC(.095,.018,.98,t%2?`#c08f58`:`#cb9c66`,[-.23+t*.115,.21,-.05],[0,0,0],.006));return pC(e)}),tC(`banco`,()=>{let e=[],t=[`#c08f58`,`#cb9c66`,`#b38250`];Y(`legno`,.12);for(let n=0;n<4;n++)e.push(aC(1.15+.012*pE(n*4),.032,.126,t[n%3],[.005*pE(n*7),.98,-.2+n*.133],[0,0,0],.008));Y(`legno`);for(let t of[-.48,.48])e.push(Z([t,-.12,.3],[t,.96,-.12],.024,`#8c6238`,1,10),Z([t,-.12,-.3],[t,.96,.12],.024,`#8c6238`,1,10),aC(.05,.05,.5,`#8c6238`,[t,.94,0]));e.push(Z([-.48,.42,0],[.48,.42,0],.018,`#8c6238`)),Y(`zinco`);for(let t of[-.42,.42])for(let n=0;n<4;n++)e.push(oC(.007,`#8f959a`,[t,.997,-.2+n*.133],[1,.4,1],8));Y(`corda`);for(let t=0;t<10;t++){let n=e=>.93-.22*e*(1-e),r=t/10,i=(t+1)/10;e.push(Z([-.54+r*1.08,n(r),.272],[-.54+i*1.08,n(i),.272],.005,`#e6dcc2`,1,6))}Y(`tessuto`);for(let t=0;t<7;t++){let n=(t+.5)/7;e.push(dC(.17,.13,[`#e8762a`,`#17606b`,`#f0b92f`,`#efe6cf`][t%4],[-.54+n*1.08,.93-.22*n*(1-n),.272],0,!0))}return pC(e)}),tC(`piatto`,()=>{Y(`alluminio`);let e=[sC([[.001,0],[.2,0],[.222,.004],[.236,.02],[.24,.02],[.226,.001],[.205,-.005],[.001,-.005]],`#dfe3e6`,[0,.006,0],[0,0,0],44)];for(let t of[-1,1])e.push(lC(.034,.006,`#c9ced4`,[t*.262,.024,0],[fE/2,0,0],18));return pC(e)}),tC(`bicchiere`,()=>{Y(`liscio`);let e=[sC([[.001,.004],[.029,.004],[.03,.012],[.036,.1],[.038,.102],[.036,.104],[.033,.09]],`#e8762a`,[0,0,0],[0,0,0],24),sC([[.001,.112],[.012,.113],[.024,.104],[.034,.094]],`#fff4dc`,[0,0,0],[0,0,0],20),lC(.022,.005,`#f0b92f`,[.036,.112,0],[0,.4,0],18)];return Y(`pvc`),e.push(Z([-.012,.09,.004],[-.034,.165,.012],.0028,`#c23a2e`,1,6)),pC(e)});const{PI:hE,sin:gE,cos:_E,abs:vE,max:yE,min:bE,hypot:xE,floor:SE,sqrt:CE}=Math,wE=4.5,TE=`#17606b`,EE=`#b8432c`,eD=`#6b3f24`,tD=`#e6dcc2`;function nD(e){let t=e*hE*.94+.06*hE,n=7*gE(t)**.92*(.6+.4*rD(.02,.62,e))+.45*(1-e)**7,r=wE+15.7*(.5-.5*_E(bE(1,e**.94)*hE*.985))/(.5-.5*_E(hE*.985));return[e>.997?.02:n,r]}const rD=(e,t,n)=>{let r=bE(1,yE(0,(n-e)/(t-e)));return r*r*(3-2*r)},iD=e=>vE(e%8-4)*.9,aD=[[()=>0,1,EE],[()=>1,4,TE],[e=>iD(e)+3.2,1,`#f0b92f`],[e=>iD(e)+4.4,3,`#e8762a`],[e=>iD(e)+7.4,1,EE],[e=>iD(e)+8.6,6,`#efe6cf`],[()=>16,2,TE],[()=>18]];function oD(e,t,n,r){let[i,a]=nD(t),o=e%1,s=4*o*(1-o),c=4*n*(1-n),l=e/24*2*hE,u=i*(1+.026*s*rD(0,.14,t))+.035*c*s;return r[0]=u*gE(l),r[1]=a,r[2]=u*_E(l),r}tC(`pallone`,function*(){let e=[],t=X(6,2),n=X(4,1),r=[0,0,0];Y(`tessuto`);for(let i=0;i<aD.length-1;i++){let[a,o,s]=aD[i],c=aD[i+1][0];for(let i=0;i<o;i++){yield;for(let l=0;l<24;l++){let u=new ll(1,1,t,n),d=u.attributes.position,f=u.attributes.normal,p=.001,m=[0,0,0],h=[0,0,0],g=[0,0,0],_=[0,0,0],v=e=>bE(1,yE(0,e)),y=(e,t,n)=>{let r=l+e,s=a(r);return oD(r,(s+(c(r)-s)*(i+t)/o)/18,t,n)};for(let e=0,i=0;e<=n;e++)for(let o=0;o<=t;o++,i++){let s=bE(.9999,o/t),c=1-e/n;y(s,c,r),d.setXYZ(i,...r),y(yE(0,s-p),c,m),y(bE(.99999,s+p),c,h),y(s,v(c-p*9),g),y(s,v(c+p*9),_);let u=[h[0]-m[0],h[1]-m[1],h[2]-m[2]],b=[_[0]-g[0],_[1]-g[1],_[2]-g[2]],x=[u[1]*b[2]-u[2]*b[1],u[2]*b[0]-u[0]*b[2],u[0]*b[1]-u[1]*b[0]],S=xE(...x),C=(l+s)/24*2*hE,w=a(l+s)/18;if(S<1e-9)f.setXYZ(i,0,1,0);else{let e=x[0]*gE(C)+x[2]*_E(C)+x[1]*(w>.6?.5:0)<0?-1:1;f.setXYZ(i,x[0]/S*e,x[1]/S*e,x[2]/S*e)}}e.push(iC(u,s))}}}if(yield,Y(`corda`),CS.k>.3)for(let t=0;t<24;t++)e.push(uC(Array.from({length:14},(e,n)=>{let[r,i]=nD(.001+.985*n/13),a=t/24*2*hE;return[(r+.012)*gE(a),i,(r+.012)*_E(a)]}),.016,t%8==4?TE:`#d9cba6`,40,5));return Y(`alluminio`),e.push(lC(.34,.03,`#c9ced4`,[0,20.18,0],[hE/2,0,0],24),lC(nD(0)[0],.022,`#c9ced4`,[0,wE,0],[hE/2,0,0],48)),pC(e)},3),tC(`gonna`,()=>{Y(`tessuto`);let e=nD(0)[0],t=new So(e,e*.86,1.05,X(96,24),X(8,2),!0),n=t.attributes.position;for(let e=0;e<n.count;e++){let t=Math.atan2(n.getX(e),n.getZ(e)),r=1+.045*(.5-n.getY(e)/1.05)*_E(t*12);n.setX(e,n.getX(e)*r),n.setZ(e,n.getZ(e)*r)}t.computeVertexNormals();let r=[iC(t,EE,[0,3.98,0])];return Y(`corda`),r.push(lC(e*.86,.014,tD,[0,3.45,0],[hE/2,0,0],48)),pC(r)});const sD=.68,cD=.56,lD=1.12,uD=(e,t=0)=>{let n=e*2*hE,r=_E(n),i=gE(n),a=(Math.abs(r)**5+Math.abs(i)**5)**-.2;return[(sD+t)*r*a,(cD+t)*i*a]};tC(`cesto`,function*(){let e=[],t=X(30,9),n=X(176,60);Y(`corda`);for(let r=0;r<t;r++){r%4==0&&(yield);let i=.1+.9600000000000001*(r+.5)/t,a=.9600000000000001/t*.56,o=[];for(let e=0;e<=n;e++){let t=e/n,a=(r%2?1:-1)*_E(t*44*hE)*.014*(CS.k>.4?1:.3),s=.03*(i/lD)**2-.012*gE(hE*i/lD);o.push([...uD(t,a+s)])}let s=new fl(new os(o.slice(0,-1).map(([e,t])=>new F(e,i,t)),!0),n,a,X(7,4),!0);e.push(iC(s,[`#b98a4e`,`#a97a42`,`#c4965a`,`#b08048`][r*7%4]))}yield,Y(`legno`);for(let t=0;t<44;t++){let[n,r]=uD((t+.5)/44,0);e.push(Z([n,.05,r],[n*1.035,lD,r*1.035],.011,`#8c6238`,1,7))}e.push(aC(sD*2-.02,.05,cD*2-.02,`#a8733f`,[0,.06,0]));for(let t of[-.36,0,.36])e.push(aC(1.4200000000000002,.07,.09,`#8c6238`,[0,0,t],[0,0,0],.02));yield,Y(`gomma`);let r=(t,n,r,i)=>e.push(iC(new fl(new os(Array.from({length:48},(e,n)=>{let[i,a]=uD(n/48,r);return new F(i,t,a)}),!0),X(150,48),n,X(16,6),!0),i));if(r(1.1300000000000001,.052,.022,eD),r(.09,.034,.006,`#54321d`),Y(`corda`),CS.k>.4)for(let t=0;t<92;t++){let[n,r]=uD(t/92,.022),i=Math.atan2(n,r);e.push(lC(.054,.0035,tD,[n,1.1300000000000001,r],[0,i+hE/2+hE/2,0],10))}yield;let i=2.75;for(let[t,n]of[[1,1],[1,-1],[-1,1],[-1,-1]]){Y(`gomma`),e.push(Z([t*sD*.93,lD,n*cD*.93],[t*.42,i,n*.34],.03,eD,1,12)),Y(`corda`);let r=nD(0)[0]*.72;e.push(Z([t*.42,i,n*.34],[t*r,wE,n*r],.009,`#8f979d`,1,6),Z([t*.42,i,n*.34],[t*r*1.2,wE,n*r*.55],.007,`#8f979d`,1,5))}Y(`alluminio`);for(let t of[-1,1])e.push(Z([-.42,i,t*.34],[.42,i,t*.34],.018,`#c9ced4`,1,10),Z([t*.42,i,-.34],[t*.42,i,.34],.018,`#c9ced4`,1,10),Z([t*.19,i,-.34],[t*.19,i,.34],.013,`#c9ced4`,1,8));Y(`zinco`);for(let t of[-.19,.19]){e.push(sC([[.001,0],[.05,0],[.06,.03],[.045,.08],[.1,.12],[.135,.16],[.14,.38],[.13,.385],[.122,.17],[.09,.14],[.001,.13]],`#aab1b7`,[t,i,0],[0,0,0],32));for(let n=0;n<6;n++)e.push(lC(.148,.01,`#8a5a3a`,[t,2.92+n*.036,0],[hE/2,0,0],28));e.push(uC([[t,2.77,.04],[t*1.6,2.63,.2],[t*2.1,2.15,.3],[t*2.6,1.02,.34]],.012,`#22272d`,20,8))}yield;for(let[t,n]of[[.46,.34],[-.46,.34],[.46,-.34]])Y(`alluminio`),e.push(sC([[.001,.1],[.12,.1],[.135,.13],[.135,.68],[.11,.76],[.05,.79],[.05,.86],[.001,.86]],`#c9ced4`,[t,0,n],[0,0,0],28)),Y(`tessuto`),e.push(sC([[.138,.14],[.145,.16],[.145,.6],[.138,.62]],TE,[t,0,n],[0,0,0],28));for(let[t,n,r]of[[0,.68,0],[.42,.67,.1],[-.42,.67,-.1],[.81,0,hE/2],[-.81,.1,hE/2]])e.push(...dD(t,.52,n,r));Y(`corda`);for(let t=0;t<5;t++)e.push(lC(.16+.006*t,.016,tD,[.3-.004*t,.6,-.56-.05-.02*t],[.1,.1,0],30));return pC(e)},3);function dD(e,t,n,r){let i=[],a=new cl([[.001,-.165],[.06,-.168],[.1,-.15],[.118,-.105],[.12,-.05],[.112,.01],[.094,.06],[.062,.098],[.036,.118],[.03,.13],[.04,.146],[.058,.172],[.052,.175],[.026,.14],[.001,.136]].map(e=>new N(...e)),X(48,10)),o=a.attributes.position;Y(`tessuto`);for(let t=0;t<o.count;t++){let n=o.getY(t),r=Math.atan2(o.getX(t),o.getZ(t)),i=1+.1*rD(-.02,.12,n)*_E(r*9+e*5)+.05*gE(r*3+e*9)*gE(n*25),a=n<0?1+.06*_E(r*2):1;o.setXYZ(t,o.getX(t)*i*a,n,o.getZ(t)*i*.78)}return a.computeVertexNormals(),i.push(iC(a,`#c3a873`,[e,t,n],[0,r,0])),Y(`corda`),i.push(lC(.034,.008,`#8c6238`,[e,t+.127,n],[hE/2,0,0],16),lC(.033,.007,`#8c6238`,[e,t+.139,n],[hE/2,.1,0],16),Z([e,t+.14,n],[e*.92,lD,n*.92],.006,tD,1,5)),i}tC(`sacco`,()=>pC(dD(0,.12,0,0).slice(0,3)));const{hypot:fD,sin:pD,cos:mD,max:hD,min:gD,exp:_D,floor:vD,abs:yD}=Math,{sin:bD,cos:xD,max:SD,min:CD,hypot:wD,abs:TD,PI:ED,sqrt:eO,floor:tO}=Math,nO=`#17606b`,rO=`#e8762a`,iO=`#22272d`,aO={cassoni:36,passi:4,giro:23,arco:1.08,raggio:5.6,alta:6.7,corda:2.78,bretelle:.56,largo:.21},{cassoni:oO,passi:sO,giro:cO}=aO;oO*sO*cO,Array.from({length:cO},(e,t)=>{let n=t/(cO-1)*2-1,r=n<0,i=1-xD(TD(n)*ED/2),a=5*.17*(.2969*eO(i)-.126*i-.3516*i*i+.2843*i**3-.1036*i**4);return[i,r?a*1.22:-a*.62,r]});const lO=[];for(let e of[-1,1])for(let[t,n]of[.1,.36,.64].entries())for(let r of[.13,.38,.62,.86])lO.push({l:e,fila:t,c:n,u:r*e,rami:[-.075,.075]});const uO=[-1,1].flatMap(e=>[.22,.42,.6,.76,.9].map(t=>({l:e,u:t*e})));lO.length*3+uO.length+4,Array.from({length:4},(e,t)=>[xD(t*2*ED/4),bD(t*2*ED/4)]),tC(`paraDorso`,()=>{let e=[];Y(`tessuto`),e.push(aC(.4,.56,.13,nO,[0,-.2,.215],[.06,0,0],.055),aC(.33,.26,.07,iO,[0,-.28,.285],[.1,0,0],.03),aC(.3,.03,.012,rO,[0,-.1,.288],[.06,0,0]));for(let t of[-1,1])e.push(dO([[t*.12,.1,.175],[t*.128,.155,.06],[t*.135,.13,-.086],[t*.15,-.01,-.149],[t*.187,-.17,-.114],[t*.205,-.3,.04]],.046,iO)),e.push(dO([[t*.185,-.17,-.1],[t*.205,-.1,-.06],[t*.21,0,-.02]],.034,rO));e.push(dO([[-.155,-.045,-.15],[-.06,-.05,-.171],[.06,-.05,-.171],[.155,-.045,-.15]],.03,iO)),Y(`gomma`),e.push(aC(.055,.04,.016,`#15181c`,[0,-.05,-.179],[0,0,0],.005)),Y(`zinco`);for(let t of[-1,1])e.push(lC(.022,.0045,`#c9ced3`,[t*.21,.012,-.015],[0,0,0],24));return pC(e)}),tC(`paraSeduta`,()=>{let e=[];return Y(`tessuto`),e.push(aC(.42,.075,.42,nO,[0,-.135,-.05],[-.06,0,0],.035),aC(.36,.1,.2,iO,[0,-.165,.07],[0,0,0],.045)),pC(e)}),tC(`paraCosciali`,()=>{let e=[];Y(`tessuto`);for(let t of[-1,1])e.push(dO([[t*.2,-.13,-.2],[t*.16,.05,-.17],[t*.1,.06,-.14],[t*.05,-.08,-.12]],.04,iO),dO([[t*.205,-.12,-.1],[t*.21,.02,0],[t*.208,.17,.03]],.04,rO));return pC(e)}),tC(`paraBretella`,()=>{let e=[],t=aO.bretelle;for(let n of[0,1,2])Y(`tessuto`),e.push(dO([0,.33,.67,1].map(e=>[.02*n*e,.01+(t-.03)*e,(-.02+.022*n)*e]),.02,n===0?rO:iO)),Y(`zinco`),e.push(lC(.01,.0024,`#c9ced3`,[.02*n,t-.012,-.02+.022*n],[0,.6,0],14));return e.push(lC(.012,.003,`#8e959a`,[.05,t*.92,.005],[0,ED/2,0],14)),pC(e)}),tC(`paraManiglia`,()=>{Y(`gomma`);let e=[cC(.0115,.0115,.112,iO,[0,0,0],[0,0,ED/2],18)];return Y(`tessuto`),e.push(uC([[-.058,0,0],[-.062,.03,0],[-.046,.072,0],[0,.112,0],[.046,.072,0],[.062,.03,0],[.058,0,0]],.0042,rO,40,9)),pC(e)}),tC(`paraPalo`,()=>{Y(`zinco`,.2);let e=[Z([0,-.4,0],[0,3.6,0],.028,`#b9bec2`,1,14),lC(.17,.008,`#8e959a`,[.17,3.5,0],[0,ED/2,0],24)];return Y(`vernice`,.5),e.push(oC(.045,rO,[0,3.63,0])),pC(e)}),tC(`paraCalza`,()=>{Y(`tessuto`);let e=[],t=[],n=[];for(let r=0;r<=30;r++)for(let i=0;i<=22;i++){let a=r/30,o=i/22*2*ED,s=.17-.085*a+.006*bD(a*40)*a;e.push(a*1.5,s*bD(o),s*xD(o));let c=new L(tO(a*5)%2?`#efe6cf`:rO);if(n.push(c.r,c.g,c.b),r<30&&i<22){let e=r*23+i;t.push(e,e+22+1,e+1,e+1,e+22+1,e+22+2)}}let r=new ci;return r.setAttribute(`position`,new z(e,3)),r.setAttribute(`color`,new z(n,3)),r.setAttribute(`dati`,new z(new Float32Array(e.length/3*2),2)),r.setIndex(t),r.computeVertexNormals(),pC([function(e){return fC(e,.12)}(r)])});function dO(e,t,n){let r=new os(e.map(e=>new F(...e))),i=[],a=[],o=[],s=new L(n),c=new F,l=new F,u=new F,d=new F(0,-.1,.05),f=.0035;for(let e=0;e<=22;e++){let n=r.getPoint(e/22);r.getTangent(e/22,c),l.copy(n).sub(d).setY(n.y>.08?.3:0),l.addScaledVector(c,-l.dot(c)).normalize(),u.crossVectors(c,l);for(let[e,r]of[[-1,0],[-1,1],[1,1],[1,0]])i.push(n.x+u.x*e*t/2+l.x*r*f*2,n.y+u.y*e*t/2+l.y*r*f*2,n.z+u.z*e*t/2+l.z*r*f*2),a.push(s.r,s.g,s.b);if(e<22)for(let t=0;t<4;t++){let n=e*4+t,r=e*4+(t+1)%4;o.push(n,n+4,r,r,n+4,r+4)}}let p=new ci;p.setAttribute(`position`,new z(i,3)),p.setAttribute(`color`,new z(a,3)),p.setAttribute(`dati`,new z(new Float32Array(i.length/3*2),2)),p.setIndex(o);let m=p.toNonIndexed();return m.computeVertexNormals(),fC(m)}onmessage=({data:{salta:e}})=>{let t=[...TS].flatMap(([e,{fai:t,livelli:n}])=>Array.from({length:n},(n,r)=>[e,t,r])).filter(([t,,n])=>n>=Math.min(e,TS.get(t).livelli-1)).sort((e,t)=>t[2]-e[2]);for(let[n,r,i]of t)try{CS.k=TS.get(n).livelli===1&&e?wS[1]:wS[i];let t=r(),a={},o={},s=/* @__PURE__ */ new Set;for(let[e,n]of Object.entries(t.attributes))a[e]=[n.array,n.itemSize],s.add(n.array.buffer);for(let[e,n]of Object.entries(t.morphAttributes))o[e]=n.map(e=>(s.add(e.array.buffer),e.array));s.add(t.index.array.buffer),postMessage({nome:n,i,A:a,M:o,I:t.index.array},[...s])}catch(e){postMessage({nome:n,errore:e.stack??String(e)})}postMessage({fine:!0})};