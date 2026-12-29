/**
* @license
* Copyright 2010-2026 Three.js Authors
* SPDX-License-Identifier: MIT
*/
const e=1e3,t=1001,n=1002,r=1003,i=1006,a=1008,o=1015,s=1023,c=1028,l=2300,u=2301,d=2302,f=2303,p=2400,m=2401,h=2402,g=`srgb`,_=`srgb-linear`,v=`linear`,y=7680,b=35048,x=2e3;function S(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function C(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function w(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}const T={};function E(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function D(...e){e=E(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function O(...e){e=E(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function ee(...e){let t=e.join(` `);t in T||(T[t]=!0,D(...e))}var k=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}};const te=/* @__PURE__ */ `00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`);let A=1234567;const ne=Math.PI/180,re=180/Math.PI;function ie(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(te[e&255]+te[e>>8&255]+te[e>>16&255]+te[e>>24&255]+`-`+te[t&255]+te[t>>8&255]+`-`+te[t>>16&15|64]+te[t>>24&255]+`-`+te[n&63|128]+te[n>>8&255]+`-`+te[n>>16&255]+te[n>>24&255]+te[r&255]+te[r>>8&255]+te[r>>16&255]+te[r>>24&255]).toLowerCase()}function j(e,t,n){return Math.max(t,Math.min(n,e))}function ae(e,t){return(e%t+t)%t}function oe(e,t,n){return(1-n)*e+n*t}function se(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function ce(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=se(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function le(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=se(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}const ue={DEG2RAD:ne,RAD2DEG:re,generateUUID:ie,clamp:j,euclideanModulo:ae,mapLinear:function(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)},inverseLerp:function(e,t,n){return e===t?0:(n-e)/(t-e)},lerp:oe,damp:function(e,t,n,r){return oe(e,t,1-Math.exp(-n*r))},pingpong:function(e,t=1){return t-Math.abs(ae(e,t*2)-t)},smoothstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*(3-2*e)},smootherstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*e*(e*(e*6-15)+10)},randInt:function(e,t){return e+Math.floor(Math.random()*(t-e+1))},randFloat:function(e,t){return e+Math.random()*(t-e)},randFloatSpread:function(e){return e*(.5-Math.random())},seededRandom:function(e){e!==void 0&&(A=e);let t=A+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296},degToRad:function(e){return e*ne},radToDeg:function(e){return e*re},isPowerOfTwo:function(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e},ceilPowerOfTwo:function(e){return 2**Math.ceil(Math.log2(e))},floorPowerOfTwo:function(e){return 2**Math.floor(Math.log2(e))},setQuaternionFromProperEuler:function(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:D(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}},normalize:le,denormalize:ce};var M=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=j(this.x,e.x,t.x),this.y=j(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=j(this.x,e,t),this.y=j(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(j(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(j(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},N=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:D(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(j(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},P=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(fe.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(fe.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=j(this.x,e.x,t.x),this.y=j(this.y,e.y,t.y),this.z=j(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=j(this.x,e,t),this.y=j(this.y,e,t),this.z=j(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(j(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return de.copy(this).projectOnVector(e),this.sub(de)}reflect(e){return this.sub(de.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(j(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};const de=/*@__PURE__*/ new P,fe=/*@__PURE__*/ new N;var F=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return ee(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(pe.makeScale(e,t)),this}rotate(e){return ee(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(pe.makeRotation(-e)),this}translate(e,t){return ee(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(pe.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};const pe=/*@__PURE__*/ new F,me=/*@__PURE__*/ new F().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),he=/*@__PURE__*/ new F().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),ge=/*@__PURE__*/ function(){let e={enabled:!0,workingColorSpace:_,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=_e(e.r),e.g=_e(e.g),e.b=_e(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=ve(e.r),e.g=ve(e.g),e.b=ve(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?v:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[_]:{primaries:t,whitePoint:r,transfer:v,toXYZ:me,fromXYZ:he,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:g},outputColorSpaceConfig:{drawingBufferColorSpace:g}},[g]:{primaries:t,whitePoint:r,transfer:`srgb`,toXYZ:me,fromXYZ:he,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:g}}}),e}();function _e(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function ve(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}let ye;var be=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ye===void 0&&(ye=w(`canvas`)),ye.width=e.width,ye.height=e.height;let t=ye.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=ye}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=w(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=_e(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(_e(t[e]/255)*255):t[e]=_e(t[e]);return{data:t,width:e.width,height:e.height}}return D(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}};let xe=0;var Se=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:xe++}),this.uuid=ie(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Ce(r[t].image)):e.push(Ce(r[t]))}else e=Ce(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Ce(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?be.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(D(`Texture: Unable to serialize Texture.`),{})}let we=0;const Te=/*@__PURE__*/ new P;var Ee=class r extends k{constructor(e=r.DEFAULT_IMAGE,n=r.DEFAULT_MAPPING,o=t,c=t,l=i,u=a,d=s,f=1009,p=r.DEFAULT_ANISOTROPY,m=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:we++}),this.uuid=ie(),this.name=``,this.source=new Se(e),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=o,this.wrapT=c,this.magFilter=l,this.minFilter=u,this.anisotropy=p,this.format=d,this.internalFormat=null,this.type=f,this.offset=new M(0,0),this.repeat=new M(1,1),this.center=new M(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new F,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=m,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Te).x}get height(){return this.source.getSize(Te).y}get depth(){return this.source.getSize(Te).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){D(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?D(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(r){if(this.mapping!==300)return r;if(r.applyMatrix3(this.matrix),r.x<0||r.x>1)switch(this.wrapS){case e:r.x-=Math.floor(r.x);break;case t:r.x=r.x<0?0:1;break;case n:Math.abs(Math.floor(r.x)%2)===1?r.x=Math.ceil(r.x)-r.x:r.x-=Math.floor(r.x)}if(r.y<0||r.y>1)switch(this.wrapT){case e:r.y-=Math.floor(r.y);break;case t:r.y=r.y<0?0:1;break;case n:Math.abs(Math.floor(r.y)%2)===1?r.y=Math.ceil(r.y)-r.y:r.y-=Math.floor(r.y)}return this.flipY&&(r.y=1-r.y),r}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Ee.DEFAULT_IMAGE=null,Ee.DEFAULT_MAPPING=300,Ee.DEFAULT_ANISOTROPY=1;var et=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=j(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(r=n=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=j(this.x,e.x,t.x),this.y=j(this.y,e.y,t.y),this.z=j(this.z,e.z,t.z),this.w=j(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=j(this.x,e,t),this.y=j(this.y,e,t),this.z=j(this.z,e,t),this.w=j(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(j(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},tt=class extends k{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:i,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new et(0,0,e,t),this.scissorTest=!1,this.viewport=new et(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new Ee({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:i,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Se(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},nt=class extends tt{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},rt=class extends Ee{constructor(e=null,n=1,i=1,a=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:n,height:i,depth:a},this.magFilter=r,this.minFilter=r,this.wrapR=t,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=/* @__PURE__ */ new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},it=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/at.setFromMatrixColumn(e,0).length(),i=1/at.setFromMatrixColumn(e,1).length(),a=1/at.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(st,e,ct)}lookAt(e,t,n){let r=this.elements;return dt.subVectors(e,t),dt.lengthSq()===0&&(dt.z=1),dt.normalize(),lt.crossVectors(n,dt),lt.lengthSq()===0&&(Math.abs(n.z)===1?dt.x+=1e-4:dt.z+=1e-4,dt.normalize(),lt.crossVectors(n,dt)),lt.normalize(),ut.crossVectors(dt,lt),r[0]=lt.x,r[4]=ut.x,r[8]=dt.x,r[1]=lt.y,r[5]=ut.y,r[9]=dt.y,r[2]=lt.z,r[6]=ut.z,r[10]=dt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],ee=r[2],k=r[6],te=r[10],A=r[14],ne=r[3],re=r[7],ie=r[11],j=r[15];return i[0]=a*x+o*T+s*ee+c*ne,i[4]=a*S+o*E+s*k+c*re,i[8]=a*C+o*D+s*te+c*ie,i[12]=a*w+o*O+s*A+c*j,i[1]=l*x+u*T+d*ee+f*ne,i[5]=l*S+u*E+d*k+f*re,i[9]=l*C+u*D+d*te+f*ie,i[13]=l*w+u*O+d*A+f*j,i[2]=p*x+m*T+h*ee+g*ne,i[6]=p*S+m*E+h*k+g*re,i[10]=p*C+m*D+h*te+g*ie,i[14]=p*w+m*O+h*A+g*j,i[3]=_*x+v*T+y*ee+b*ne,i[7]=_*S+v*E+y*k+b*re,i[11]=_*C+v*D+y*te+b*ie,i[15]=_*w+v*O+y*A+b*j,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,ee=_*O-v*D+y*E+b*T-x*w+S*C;if(ee===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let k=1/ee;return e[0]=(o*O-s*D+c*E)*k,e[1]=(r*D-n*O-i*E)*k,e[2]=(m*S-h*x+g*b)*k,e[3]=(d*x-u*S-f*b)*k,e[4]=(s*T-a*O-c*w)*k,e[5]=(t*O-r*T+i*w)*k,e[6]=(h*y-p*S-g*v)*k,e[7]=(l*S-d*y+f*v)*k,e[8]=(a*D-o*T+c*C)*k,e[9]=(n*T-t*D-i*C)*k,e[10]=(p*x-m*y+g*_)*k,e[11]=(u*y-l*x-f*_)*k,e[12]=(o*w-a*E-s*C)*k,e[13]=(t*E-n*w+r*C)*k,e[14]=(m*v-p*b-h*_)*k,e[15]=(l*b-u*v+d*_)*k,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=at.set(r[0],r[1],r[2]).length(),o=at.set(r[4],r[5],r[6]).length(),s=at.set(r[8],r[9],r[10]).length();i<0&&(a=-a),ot.copy(this);let c=1/a,l=1/o,u=1/s;return ot.elements[0]*=c,ot.elements[1]*=c,ot.elements[2]*=c,ot.elements[4]*=l,ot.elements[5]*=l,ot.elements[6]*=l,ot.elements[8]*=u,ot.elements[9]*=u,ot.elements[10]*=u,t.setFromRotationMatrix(ot),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=x,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=x,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};const at=/*@__PURE__*/ new P,ot=/*@__PURE__*/ new it,st=/*@__PURE__*/ new P(0,0,0),ct=/*@__PURE__*/ new P(1,1,1),lt=/*@__PURE__*/ new P,ut=/*@__PURE__*/ new P,dt=/*@__PURE__*/ new P,ft=/*@__PURE__*/ new it,pt=/*@__PURE__*/ new N;var mt=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(j(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-j(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(j(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-j(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(j(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-j(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:D(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return ft.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ft,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return pt.setFromEuler(this),this.setFromQuaternion(pt,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};mt.DEFAULT_ORDER=`XYZ`;var ht=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}};let gt=0;const _t=/*@__PURE__*/ new P,vt=/*@__PURE__*/ new N,yt=/*@__PURE__*/ new it,bt=/*@__PURE__*/ new P,xt=/*@__PURE__*/ new P,St=/*@__PURE__*/ new P,Ct=/*@__PURE__*/ new N,wt=/*@__PURE__*/ new P(1,0,0),Tt=/*@__PURE__*/ new P(0,1,0),Et=/*@__PURE__*/ new P(0,0,1),en={type:`added`},tn={type:`removed`},nn={type:`childadded`,child:null},rn={type:`childremoved`,child:null};let an=!0,on=!0;var sn=class e extends k{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:gt++}),this.uuid=ie(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new P,n=new mt,r=new N,i=new P(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new it},normalMatrix:{value:new F}}),this.matrix=new it,this.matrixWorld=new it,this.matrixAutoUpdate=an,this.matrixWorldAutoUpdate=on,this.matrixWorldNeedsUpdate=!1,this.layers=new ht,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return vt.setFromAxisAngle(e,t),this.quaternion.multiply(vt),this}rotateOnWorldAxis(e,t){return vt.setFromAxisAngle(e,t),this.quaternion.premultiply(vt),this}rotateX(e){return this.rotateOnAxis(wt,e)}rotateY(e){return this.rotateOnAxis(Tt,e)}rotateZ(e){return this.rotateOnAxis(Et,e)}translateOnAxis(e,t){return _t.copy(e).applyQuaternion(this.quaternion),this.position.add(_t.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(wt,e)}translateY(e){return this.translateOnAxis(Tt,e)}translateZ(e){return this.translateOnAxis(Et,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(yt.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?bt.copy(e):bt.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),xt.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?yt.lookAt(xt,bt,this.up):yt.lookAt(bt,xt,this.up),this.quaternion.setFromRotationMatrix(yt),r&&(yt.extractRotation(r.matrixWorld),vt.setFromRotationMatrix(yt),this.quaternion.premultiply(vt.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(O(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(en),nn.child=e,this.dispatchEvent(nn),nn.child=null):O(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(tn),rn.child=e,this.dispatchEvent(rn),rn.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),yt.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),yt.multiply(e.parent.matrixWorld)),e.applyMatrix4(yt),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(en),nn.child=e,this.dispatchEvent(nn),nn.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xt,e,St),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xt,Ct,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return ee(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),an}static set DEFAULT_MATRIX_AUTO_UPDATE(e){ee(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),an=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return ee(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),on}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){ee(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),on=e}};sn.DEFAULT_UP=/*@__PURE__*/ new P(0,1,0);const cn={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},ln={h:0,s:0,l:0},un={h:0,s:0,l:0};function dn(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var I=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=g){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ge.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=ge.workingColorSpace){return this.r=e,this.g=t,this.b=n,ge.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=ge.workingColorSpace){if(e=ae(e,1),t=j(t,0,1),n=j(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=dn(i,r,e+1/3),this.g=dn(i,r,e),this.b=dn(i,r,e-1/3)}return ge.colorSpaceToWorking(this,r),this}setStyle(e,t=g){function n(t){t!==void 0&&parseFloat(t)<1&&D(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:D(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);D(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=g){let n=cn[e.toLowerCase()];return n===void 0?D(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=_e(e.r),this.g=_e(e.g),this.b=_e(e.b),this}copyLinearToSRGB(e){return this.r=ve(e.r),this.g=ve(e.g),this.b=ve(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=g){return ge.workingToColorSpace(fn.copy(this),e),Math.round(j(fn.r*255,0,255))*65536+Math.round(j(fn.g*255,0,255))*256+Math.round(j(fn.b*255,0,255))}getHexString(e=g){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ge.workingColorSpace){ge.workingToColorSpace(fn.copy(this),t);let n=fn.r,r=fn.g,i=fn.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=ge.workingColorSpace){return ge.workingToColorSpace(fn.copy(this),t),e.r=fn.r,e.g=fn.g,e.b=fn.b,e}getStyle(e=g){ge.workingToColorSpace(fn.copy(this),e);let t=fn.r,n=fn.g,r=fn.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(ln),this.setHSL(ln.h+e,ln.s+t,ln.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ln),e.getHSL(un),ln.s===0&&(ln.h=un.h),un.s===0&&(un.h=ln.h);let n=oe(ln.h,un.h,t),r=oe(ln.s,un.s,t),i=oe(ln.l,un.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}};const fn=/*@__PURE__*/ new I;I.NAMES=cn;var pn=class extends sn{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new mt,this.environmentIntensity=1,this.environmentRotation=new mt,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}};const mn=/*@__PURE__*/ new P,hn=/*@__PURE__*/ new P,gn=/*@__PURE__*/ new P,_n=/*@__PURE__*/ new P,vn=/*@__PURE__*/ new P,yn=/*@__PURE__*/ new P,bn=/*@__PURE__*/ new P,xn=/*@__PURE__*/ new P,Sn=/*@__PURE__*/ new P,Cn=/*@__PURE__*/ new P,wn=/*@__PURE__*/ new et,Tn=/*@__PURE__*/ new et,En=/*@__PURE__*/ new et;var er=class e{constructor(e=new P,t=new P,n=new P){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),mn.subVectors(e,t),r.cross(mn);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){mn.subVectors(r,t),hn.subVectors(n,t),gn.subVectors(e,t);let a=mn.dot(mn),o=mn.dot(hn),s=mn.dot(gn),c=hn.dot(hn),l=hn.dot(gn),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,_n)!==null&&_n.x>=0&&_n.y>=0&&_n.x+_n.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,_n)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,_n.x),s.addScaledVector(a,_n.y),s.addScaledVector(o,_n.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return wn.setScalar(0),Tn.setScalar(0),En.setScalar(0),wn.fromBufferAttribute(e,t),Tn.fromBufferAttribute(e,n),En.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(wn,i.x),a.addScaledVector(Tn,i.y),a.addScaledVector(En,i.z),a}static isFrontFacing(e,t,n,r){return mn.subVectors(n,t),hn.subVectors(e,t),mn.cross(hn).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return mn.subVectors(this.c,this.b),hn.subVectors(this.a,this.b),mn.cross(hn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;vn.subVectors(r,n),yn.subVectors(i,n),xn.subVectors(e,n);let s=vn.dot(xn),c=yn.dot(xn);if(s<=0&&c<=0)return t.copy(n);Sn.subVectors(e,r);let l=vn.dot(Sn),u=yn.dot(Sn);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(vn,a);Cn.subVectors(e,i);let f=vn.dot(Cn),p=yn.dot(Cn);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(yn,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return bn.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(bn,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(vn,a).addScaledVector(yn,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},tr=class{constructor(e=new P(1/0,1/0,1/0),t=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(rr.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(rr.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=rr.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,rr):rr.fromBufferAttribute(r,t),rr.applyMatrix4(e.matrixWorld),this.expandByPoint(rr);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),ir.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),ir.copy(e.boundingBox)),ir.applyMatrix4(e.matrixWorld),this.union(ir)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,rr),rr.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(dr),fr.subVectors(this.max,dr),ar.subVectors(e.a,dr),or.subVectors(e.b,dr),sr.subVectors(e.c,dr),!gr(hr,ar,or,sr,fr)))return!1;cr.subVectors(or,ar),lr.subVectors(sr,or),ur.subVectors(ar,sr);let t=[0,-cr.z,cr.y,0,-lr.z,lr.y,0,-ur.z,ur.y,cr.z,0,-cr.x,lr.z,0,-lr.x,ur.z,0,-ur.x,-cr.y,cr.x,0,-lr.y,lr.x,0,-ur.y,ur.x,0];return gr(t,ar,or,sr,fr)?(pr.crossVectors(cr,lr),t=[pr.x,pr.y,pr.z],gr(t,ar,or,sr,fr)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,rr).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(rr).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(nr[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),nr[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),nr[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),nr[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),nr[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),nr[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),nr[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),nr[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(nr)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}};const nr=[/*@__PURE__*/ new P,/*@__PURE__*/ new P,/*@__PURE__*/ new P,/*@__PURE__*/ new P,/*@__PURE__*/ new P,/*@__PURE__*/ new P,/*@__PURE__*/ new P,/*@__PURE__*/ new P],rr=/*@__PURE__*/ new P,ir=/*@__PURE__*/ new tr,ar=/*@__PURE__*/ new P,or=/*@__PURE__*/ new P,sr=/*@__PURE__*/ new P,cr=/*@__PURE__*/ new P,lr=/*@__PURE__*/ new P,ur=/*@__PURE__*/ new P,dr=/*@__PURE__*/ new P,fr=/*@__PURE__*/ new P,pr=/*@__PURE__*/ new P,mr=/*@__PURE__*/ new P,hr=[1,0,0,0,1,0,0,0,1];function gr(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){mr.fromArray(e,a);let o=i.x*Math.abs(mr.x)+i.y*Math.abs(mr.y)+i.z*Math.abs(mr.z),s=t.dot(mr),c=n.dot(mr),l=r.dot(mr);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}const _r=/*@__PURE__*/ new P,vr=/*@__PURE__*/ new M;let yr=0;var br=class extends k{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:yr++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=35044,this.updateRanges=[],this.gpuType=o,this.version=0,this._normalizationScale=e===void 0?void 0:se(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)vr.fromBufferAttribute(this,t),vr.applyMatrix3(e),this.setXY(t,vr.x,vr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)_r.fromBufferAttribute(this,t),_r.applyMatrix3(e),this.setXYZ(t,_r.x,_r.y,_r.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)_r.fromBufferAttribute(this,t),_r.applyMatrix4(e),this.setXYZ(t,_r.x,_r.y,_r.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)_r.fromBufferAttribute(this,t),_r.applyNormalMatrix(e),this.setXYZ(t,_r.x,_r.y,_r.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)_r.fromBufferAttribute(this,t),_r.transformDirection(e),this.setXYZ(t,_r.x,_r.y,_r.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?ce(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?le(e,this.array):Math.round(e*t)}},xr=class extends br{constructor(e,t,n){super(new Uint16Array(e),t,n)}},Sr=class extends br{constructor(e,t,n){super(new Uint32Array(e),t,n)}},L=class extends br{constructor(e,t,n){super(new Float32Array(e),t,n)}};const Cr=/*@__PURE__*/ new tr,wr=/*@__PURE__*/ new P,Tr=/*@__PURE__*/ new P;var Er=class{constructor(e=new P,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?Cr.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;wr.subVectors(e,this.center);let t=wr.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(wr,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Tr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(wr.copy(e.center).add(Tr)),this.expandByPoint(wr.copy(e.center).sub(Tr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}};let ei=0;const ti=/*@__PURE__*/ new it,ni=/*@__PURE__*/ new sn,ri=/*@__PURE__*/ new P,ii=/*@__PURE__*/ new tr,ai=/*@__PURE__*/ new tr,oi=/*@__PURE__*/ new P,si=/*@__PURE__*/ new P,ci=/*@__PURE__*/ new P;var li=class e extends k{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ei++}),this.uuid=ie(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(S(e)?Sr:xr)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new F().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ti.makeRotationFromQuaternion(e),this.applyMatrix4(ti),this}rotateX(e){return ti.makeRotationX(e),this.applyMatrix4(ti),this}rotateY(e){return ti.makeRotationY(e),this.applyMatrix4(ti),this}rotateZ(e){return ti.makeRotationZ(e),this.applyMatrix4(ti),this}translate(e,t,n){return ti.makeTranslation(e,t,n),this.applyMatrix4(ti),this}scale(e,t,n){return ti.makeScale(e,t,n),this.applyMatrix4(ti),this}lookAt(e){return ni.lookAt(e),ni.updateMatrix(),this.applyMatrix4(ni.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ri).negate(),this.translate(ri.x,ri.y,ri.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new L(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&D(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new tr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)O(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ii.setFromBufferAttribute(n),this.morphTargetsRelative?(si.addVectors(this.boundingBox.min,ii.min),ci.addVectors(this.boundingBox.max,ii.max),this.boundingBox.expandByPoint(si),this.boundingBox.expandByPoint(ci)):(this.boundingBox.expandByPoint(ii.min),this.boundingBox.expandByPoint(ii.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&O(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Er);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)O(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new P,1/0);else if(e){let n=this.boundingSphere.center;if(ii.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ai.setFromBufferAttribute(n),this.morphTargetsRelative?(si.addVectors(ii.min,ai.min),ci.addVectors(ii.max,ai.max),ii.expandByPoint(si),ii.expandByPoint(ci)):(ii.expandByPoint(ai.min),ii.expandByPoint(ai.max))}ii.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)oi.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(oi));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)oi.fromBufferAttribute(a,t),o&&(ri.fromBufferAttribute(e,t),oi.add(ri)),r=Math.max(r,n.distanceToSquared(oi))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&O(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){O(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new br(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new P,s[e]=new P;let l=new P,u=new P,d=new P,f=new M,p=new M,m=new M,h=new P,g=new P;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new P,b=new P,x=new P,S=new P;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new br(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new P,i=new P,a=new P,o=new P,s=new P,c=new P,l=new P,u=new P;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)oi.fromBufferAttribute(e,t),oi.normalize(),e.setXYZ(t,oi.x,oi.y,oi.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new br(a,r,i)}if(this.index===null)return D(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}};const ui=/*@__PURE__*/ new P,di=/*@__PURE__*/ new P,fi=/*@__PURE__*/ new F;var pi=class{constructor(e=new P(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=ui.subVectors(n,t).cross(di.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(ui),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||fi.getNormalMatrix(e),r=this.coplanarPoint(ui).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}};let mi=0;var hi=class extends k{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:mi++}),this.uuid=ie(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new I(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=y,this.stencilZFail=y,this.stencilZPass=y,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){D(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?D(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new I().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new pi().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new M().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new M().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}};const gi=/*@__PURE__*/ new P,_i=/*@__PURE__*/ new P;var vi=class extends sn{constructor(){super(),this.isLOD=!0,this._currentLevel=0,this._transitionProgress=0,this.type=`LOD`,Object.defineProperties(this,{levels:{enumerable:!0,value:[]}}),this.autoUpdate=!0,this.transition=!1}copy(e){super.copy(e,!1);let t=e.levels;for(let e=0,n=t.length;e<n;e++){let n=t[e];this.addLevel(n.object.clone(),n.distance,n.hysteresis)}return this.autoUpdate=e.autoUpdate,this.transition=e.transition,this}addLevel(e,t=0,n=0){t=Math.abs(t);let r=this.levels,i=0;for(;i<r.length&&!(t<r[i].distance);i++);return r.splice(i,0,{distance:t,hysteresis:n,object:e}),this.add(e),this}removeLevel(e){let t=this.levels;for(let n=0;n<t.length;n++)if(t[n].distance===e){let e=t.splice(n,1);return this.remove(e[0].object),!0}return!1}getCurrentLevel(){return this._currentLevel}getTransitionProgress(){return this._transitionProgress}getObjectForDistance(e){let t=this.levels;if(t.length>0){let n,r;for(n=1,r=t.length;n<r;n++){let r=t[n].distance;if(t[n].object.visible&&this.transition===!1&&(r-=r*t[n].hysteresis),e<r)break}return t[n-1].object}return null}raycast(e,t){if(this.levels.length>0){gi.setFromMatrixPosition(this.matrixWorld);let n=e.ray.origin.distanceTo(gi);this.getObjectForDistance(n).raycast(e,t)}}update(e){let t=this.levels;if(t.length>1){gi.setFromMatrixPosition(e.matrixWorld),_i.setFromMatrixPosition(this.matrixWorld);let n=gi.distanceTo(_i)/e.zoom,r,i;for(t[0].object.visible=!0,r=1,i=t.length;r<i;r++){let e=t[r].distance;if(t[r].object.visible&&this.transition===!1&&(e-=e*t[r].hysteresis),n>=e)t[r-1].object.visible=!1,t[r].object.visible=!0;else break}if(this._currentLevel=r-1,this._transitionProgress=0,this.transition===!0&&r<i&&t[r].hysteresis>0){let e=t[r].distance,i=e*(1-Math.min(t[r].hysteresis,1));n>i&&(t[r].object.visible=!0,this._transitionProgress=(n-i)/(e-i),r++)}for(;r<i;r++)t[r].object.visible=!1}}toJSON(e){let t=super.toJSON(e);t.object.autoUpdate=this.autoUpdate,t.object.transition=this.transition,t.object.levels=[];let n=this.levels;for(let e=0,r=n.length;e<r;e++){let r=n[e];t.object.levels.push({object:r.object.uuid,distance:r.distance,hysteresis:r.hysteresis})}return t}};const yi=/*@__PURE__*/ new P,bi=/*@__PURE__*/ new P,xi=/*@__PURE__*/ new P,Si=/*@__PURE__*/ new P;var Ci=class{constructor(e=new P,t=new P(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,yi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=yi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(yi.copy(this.origin).addScaledVector(this.direction,t),yi.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){bi.copy(e).add(t).multiplyScalar(.5),xi.copy(t).sub(e).normalize(),Si.copy(this.origin).sub(bi);let i=e.distanceTo(t)*.5,a=-this.direction.dot(xi),o=Si.dot(this.direction),s=-Si.dot(xi),c=Si.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(bi).addScaledVector(xi,d),f}intersectSphere(e,t){if(e.radius<0)return null;yi.subVectors(e.center,this.origin);let n=yi.dot(this.direction),r=yi.dot(yi)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,yi)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,ee,k,te,A,ne;if(y>=b&&y>=x?(w=s,D=u,k=p,ne=g,s>=0?(S=c,C=l,T=d,E=f,O=m,ee=h,te=_,A=v):(S=l,C=c,T=f,E=d,O=h,ee=m,te=v,A=_)):b>=x?(w=c,D=d,k=m,ne=_,c>=0?(S=l,C=s,T=f,E=u,O=h,ee=p,te=v,A=g):(S=s,C=l,T=u,E=f,O=p,ee=h,te=g,A=v)):(w=l,D=f,k=h,ne=v,l>=0?(S=s,C=c,T=u,E=d,O=p,ee=m,te=g,A=_):(S=c,C=s,T=d,E=u,O=m,ee=p,te=_,A=g)),w===0)return null;let re=S/w,ie=C/w,j=1/w,ae=T-re*D,oe=E-ie*D,se=O-re*k,ce=ee-ie*k,le=te-re*ne,ue=A-ie*ne,M=le*ce-ue*se,N=ae*ue-oe*le,P=se*oe-ce*ae;if(r){if(M<0||N<0||P<0)return null}else if((M<0||N<0||P<0)&&(M>0||N>0||P>0))return null;let de=M+N+P;if(de===0)return null;let fe=j*(M*D+N*k+P*ne);return(de>0?fe<0:fe>0)?null:this.at(fe/de,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},wi=class extends hi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new I(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new mt,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};const Ti=/*@__PURE__*/ new it,Ei=/*@__PURE__*/ new Ci,ea=/*@__PURE__*/ new Er,ta=/*@__PURE__*/ new P,na=/*@__PURE__*/ new P,ra=/*@__PURE__*/ new P,ia=/*@__PURE__*/ new P,aa=/*@__PURE__*/ new P,oa=/*@__PURE__*/ new P,sa=/*@__PURE__*/ new P,ca=/*@__PURE__*/ new M,la=/*@__PURE__*/ new M,ua=/*@__PURE__*/ new M,da=/*@__PURE__*/ new et,fa=/*@__PURE__*/ new et,pa=/*@__PURE__*/ new P,ma=/*@__PURE__*/ new P;var ha=class extends sn{constructor(e=new li,t=new wi){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){fa.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(da.fromBufferAttribute(a[e],t),o?fa.addScaledVector(da,r):fa.addScaledVector(da.sub(n),r))}n.add(fa)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ea.copy(n.boundingSphere),ea.applyMatrix4(i),Ei.copy(e.ray).recast(e.near),ea.containsPoint(Ei.origin)===!1&&(Ei.intersectSphere(ea,ta)===null||Ei.origin.distanceToSquared(ta)>(e.far-e.near)**2)||(Ti.copy(i).invert(),Ei.copy(e.ray).applyMatrix4(Ti),(n.boundingBox===null||Ei.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,Ei)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=_a(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=_a(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=_a(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=_a(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function ga(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;ma.copy(s),ma.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(ma);return c<n.near||c>n.far?null:{distance:c,point:ma.clone(),object:e}}function _a(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,na),e.getVertexAttribute(`position`,c,ra),e.getVertexAttribute(`position`,l,ia);let u=ga(e,t,n,r,na,ra,ia,pa);if(u){let t=new P;er.getBarycoord(pa,na,ra,ia,t),i&&(e.getVertexAttribute(`uv`,s,ca),e.getVertexAttribute(`uv`,c,la),e.getVertexAttribute(`uv`,l,ua),u.uv=new M().addScaledVector(ca,t.x).addScaledVector(la,t.y).addScaledVector(ua,t.z)),a&&(e.getVertexAttribute(`uv1`,s,ca),e.getVertexAttribute(`uv1`,c,la),e.getVertexAttribute(`uv1`,l,ua),u.uv1=new M().addScaledVector(ca,t.x).addScaledVector(la,t.y).addScaledVector(ua,t.z)),o&&(e.getVertexAttribute(`normal`,s,aa),e.getVertexAttribute(`normal`,c,oa),e.getVertexAttribute(`normal`,l,sa),u.normal=new P().addScaledVector(aa,t.x).addScaledVector(oa,t.y).addScaledVector(sa,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new P,materialIndex:0};er.getNormal(na,ra,ia,n.normal),u.face=n,u.barycoord=t}return u}var va=class extends Ee{constructor(e=null,t=1,n=1,i,a,o,s,c,l=r,u=r,d,f){super(null,o,s,c,l,u,i,a,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},ya=class extends br{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}};const ba=/*@__PURE__*/ new it,xa=/*@__PURE__*/ new it,Sa=[],Ca=/*@__PURE__*/ new tr,wa=/*@__PURE__*/ new it,Ta=/*@__PURE__*/ new ha,Ea=/*@__PURE__*/ new Er;var eo=class extends ha{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ya(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,wa)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new tr),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ba),Ca.copy(e.boundingBox).applyMatrix4(ba),this.boundingBox.union(Ca)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Er),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ba),Ea.copy(e.boundingSphere).applyMatrix4(ba),this.boundingSphere.union(Ea)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(Ta.geometry=this.geometry,Ta.material=this.material,Ta.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ea.copy(this.boundingSphere),Ea.applyMatrix4(n),e.ray.intersectsSphere(Ea)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,ba),xa.multiplyMatrices(n,ba),Ta.matrixWorld=xa,Ta.raycast(e,Sa);for(let e=0,n=Sa.length;e<n;e++){let n=Sa[e];n.instanceId=i,n.object=this,t.push(n)}Sa.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new ya(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new va(new Float32Array(r*this.count),r,this.count,c,o));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let s=this.geometry.morphTargetsRelative?1:1-a,l=r*e;return i[l]=s,i.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},to=class extends hi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new I(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}};const no=/*@__PURE__*/ new P,ro=/*@__PURE__*/ new P,io=/*@__PURE__*/ new it,ao=/*@__PURE__*/ new Ci,oo=/*@__PURE__*/ new Er,so=/*@__PURE__*/ new P,co=/*@__PURE__*/ new P;var lo=class extends sn{constructor(e=new li,t=new to){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)no.fromBufferAttribute(t,e-1),ro.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=no.distanceTo(ro);e.setAttribute(`lineDistance`,new L(n,1))}else D(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),oo.copy(n.boundingSphere),oo.applyMatrix4(r),oo.radius+=i,e.ray.intersectsSphere(oo)===!1)return;io.copy(r).invert(),ao.copy(e.ray).applyMatrix4(io);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=uo(this,e,ao,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=uo(this,e,ao,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=uo(this,e,ao,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=uo(this,e,ao,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function uo(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(no.fromBufferAttribute(s,i),ro.fromBufferAttribute(s,a),n.distanceSqToSegment(no,ro,so,co)>r)return;so.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(so);if(!(c<t.near||c>t.far))return{distance:c,point:co.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}const fo=/*@__PURE__*/ new P,po=/*@__PURE__*/ new P;var mo=class extends lo{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)fo.fromBufferAttribute(t,e),po.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+fo.distanceTo(po);e.setAttribute(`lineDistance`,new L(n,1))}else D(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},ho=class extends Ee{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},go=class extends Ee{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},_o=class e extends li{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new P,_=new P,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new L(u,3)),this.setAttribute(`normal`,new L(d,3)),this.setAttribute(`uv`,new L(f,2));function _(n){let i=p,a=new M,m=new P,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},vo=class e extends _o{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},yo=class e extends li{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];(function(e){let n=new P,r=new P,i=new P;for(let a=0;a<t.length;a+=3)l(t[a+0],n),l(t[a+1],r),l(t[a+2],i),o(n,r,i,e)})(r),function(e){let t=new P;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}(n),function(){let e=new P;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=f(e)/2/Math.PI+.5,r=p(e)/Math.PI+.5;a.push(n,1-r)}u(),s()}(),this.setAttribute(`position`,new L(i,3)),this.setAttribute(`normal`,new L(i.slice(),3)),this.setAttribute(`uv`,new L(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(c(a[e][n+1]),c(a[e+1][n]),c(a[e][n])):(c(a[e][n+1]),c(a[e+1][n+1]),c(a[e+1][n]))}}function s(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function c(e){i.push(e.x,e.y,e.z)}function l(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function u(){let e=new P,t=new P,n=new P,r=new P,o=new M,s=new M,c=new M;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let p=f(r);d(o,u+0,e,p),d(s,u+2,t,p),d(c,u+4,n,p)}}function d(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function f(e){return Math.atan2(e.z,-e.x)}function p(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},bo=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){D(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new M:new P);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new P,r=[],i=[],a=[],o=new P,s=new it;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new P)}i[0]=new P,a[0]=new P;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(j(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(j(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},xo=class extends bo{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new M){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},So=class extends xo{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function Co(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}const wo=/*@__PURE__*/ new P,To=/*@__PURE__*/ new P,Eo=/*@__PURE__*/ new Co,es=/*@__PURE__*/ new Co,ts=/*@__PURE__*/ new Co;var ns=class extends bo{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new P){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o,c,l;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1),this.closed||o>0?c=r[(o-1)%i]:(To.subVectors(r[0],r[1]).add(r[0]),c=To);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(wo.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=wo),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),Eo.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),es.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),ts.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(Eo.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),es.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),ts.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(Eo.calc(s),es.calc(s),ts.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new P().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function rs(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function is(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+function(e,t){return 2*(1-e)*e*t}(e,n)+function(e,t){return e*e*t}(e,r)}function as(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+function(e,t){return 3*(1-e)*e*e*t}(e,r)+function(e,t){return e*e*e*t}(e,i)}var os=class extends bo{constructor(e=new M,t=new M,n=new M,r=new M){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new M){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(as(e,r.x,i.x,a.x,o.x),as(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ss=class extends bo{constructor(e=new P,t=new P,n=new P,r=new P){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new P){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(as(e,r.x,i.x,a.x,o.x),as(e,r.y,i.y,a.y,o.y),as(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},cs=class extends bo{constructor(e=new M,t=new M){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new M){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new M){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ls=class extends bo{constructor(e=new P,t=new P){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new P){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new P){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},us=class extends bo{constructor(e=new M,t=new M,n=new M){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new M){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(is(e,r.x,i.x,a.x),is(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ds=class extends bo{constructor(e=new P,t=new P,n=new P){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new P){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(is(e,r.x,i.x,a.x),is(e,r.y,i.y,a.y),is(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},fs=/*#__PURE__*/ Object.freeze({__proto__:null,ArcCurve:So,CatmullRomCurve3:ns,CubicBezierCurve:os,CubicBezierCurve3:ss,EllipseCurve:xo,LineCurve:cs,LineCurve3:ls,QuadraticBezierCurve:us,QuadraticBezierCurve3:ds,SplineCurve:class extends bo{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new M){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(rs(o,s.x,c.x,l.x,u.x),rs(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new M().fromArray(n))}return this}}}),ps=class e extends yo{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},ms=class e extends li{constructor(e=[new M(0,-.5),new M(.5,0),new M(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=j(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new P,d=new M,f=new P,p=new P,m=new P,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:m.normalize(),s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r,o=r+e.length,s=r+e.length+1,c=r+1;i.push(a,o,c),i.push(s,c,o)}this.setIndex(i),this.setAttribute(`position`,new L(a,3)),this.setAttribute(`uv`,new L(o,2)),this.setAttribute(`normal`,new L(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},hs=class e extends li{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new L(p,3)),this.setAttribute(`normal`,new L(m,3)),this.setAttribute(`uv`,new L(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},gs=class e extends li{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new P,f=new P,p=new P;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new L(c,3)),this.setAttribute(`normal`,new L(l,3)),this.setAttribute(`uv`,new L(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},_s=class e extends li{constructor(e=new ds(new P(-1,-1,0),new P(-1,1,0),new P(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new P,s=new P,c=new M,l=new P,u=[],d=[],f=[],p=[];(function(){for(let e=0;e<t;e++)m(e);m(i===!1?t:0),function(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}(),h()})(),this.setIndex(p),this.setAttribute(`position`,new L(u,3)),this.setAttribute(`normal`,new L(d,3)),this.setAttribute(`uv`,new L(f,2));function m(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}function h(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this.tangents=e.tangents,this.normals=e.normals,this.binormals=e.binormals,this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new fs[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function vs(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(bs(i))i.isRenderTargetTexture?(D(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(bs(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function ys(e){let t={};for(let n=0;n<e.length;n++){let r=vs(e[n]);for(let e in r)t[e]=r[e]}return t}function bs(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function xs(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}var Ss=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Cs=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ws=class extends hi{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ss,this.fragmentShader=Cs,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=vs(e.uniforms),this.uniformsGroups=xs(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new I().setHex(r.value);break;case`v2`:this.uniforms[n].value=new M().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new P().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new et().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new F().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new it().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Ts=class extends hi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new I(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new I(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new M(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new mt,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Es=class extends hi{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new I(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new I(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new M(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new mt,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};function ec(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function tc(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var nc=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},rc=class extends nc{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:p,endingEnd:p}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case m:i=e,o=2*t-n;break;case h:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case m:a=e,s=2*n-t;break;case h:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},ic=class extends nc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},ac=class extends nc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},oc=class extends nc{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=lc(n,t,g,y,r);i[p]=sc(x,o,_,b,m)}return i}};function sc(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function cc(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function lc(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=sc(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=cc(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var uc=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=ec(t,this.TimeBufferType),this.values=ec(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ec(e.times,Array),values:ec(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),tc(e.settings)&&(n.settings={inTangents:ec(e.settings.inTangents,Array),outTangents:ec(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new ac(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ic(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new rc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new oc(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case l:t=this.InterpolantFactoryMethodDiscrete;break;case u:t=this.InterpolantFactoryMethodLinear;break;case d:t=this.InterpolantFactoryMethodSmooth;break;case f:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return D(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return l;case this.InterpolantFactoryMethodLinear:return u;case this.InterpolantFactoryMethodSmooth:return d;case this.InterpolantFactoryMethodBezier:return f}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;tc(this.settings)&&(dc(this.settings.inTangents,e),dc(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;tc(this.settings)&&(fc(this.settings.inTangents,e),fc(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(O(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(O(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){O(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){O(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&C(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){O(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===d,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,tc(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function dc(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function fc(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}uc.prototype.ValueTypeName=``,uc.prototype.TimeBufferType=Float32Array,uc.prototype.ValueBufferType=Float32Array,uc.prototype.DefaultInterpolation=u;var pc=class extends uc{constructor(e,t,n){super(e,t,n)}};pc.prototype.ValueTypeName=`bool`,pc.prototype.ValueBufferType=Array,pc.prototype.DefaultInterpolation=l,pc.prototype.InterpolantFactoryMethodLinear=void 0,pc.prototype.InterpolantFactoryMethodSmooth=void 0;var mc=class extends uc{constructor(e,t,n,r){super(e,t,n,r)}};mc.prototype.ValueTypeName=`color`;var hc=class extends uc{constructor(e,t,n,r){super(e,t,n,r)}};hc.prototype.ValueTypeName=`number`;var gc=class extends nc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)N.slerpFlat(i,0,a,c-o,a,c,s);return i}},_c=class extends uc{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new gc(this.times,this.values,this.getValueSize(),e)}};_c.prototype.ValueTypeName=`quaternion`,_c.prototype.InterpolantFactoryMethodSmooth=void 0;var vc=class extends uc{constructor(e,t,n){super(e,t,n)}};vc.prototype.ValueTypeName=`string`,vc.prototype.ValueBufferType=Array,vc.prototype.DefaultInterpolation=l,vc.prototype.InterpolantFactoryMethodLinear=void 0,vc.prototype.InterpolantFactoryMethodSmooth=void 0;var yc=class extends uc{constructor(e,t,n,r){super(e,t,n,r)}};yc.prototype.ValueTypeName=`vector`;const bc={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(xc(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!xc(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function xc(e){try{let t=e.slice(e.indexOf(`:`)+1);return new URL(t).protocol===`blob:`}catch{return!1}}const Sc=/*@__PURE__*/ new class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return e=e.normalize(`NFC`),s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||=new AbortController,this._abortController}};var Cc=class{constructor(e){this.manager=e===void 0?Sc:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={},this.priority=`auto`,this.cache=`default`,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Cc.DEFAULT_MATERIAL_NAME=`__DEFAULT`;const wc=/* @__PURE__ */ new WeakMap;var Tc=class extends Cc{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=bc.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)i.manager.itemStart(e),setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);else{let e=wc.get(a);e===void 0&&(e=[],wc.set(a,e)),e.push({onLoad:t,onError:r})}return a}let o=w(`img`);function s(){l(),t&&t(this);let n=wc.get(this)||[];for(let e=0;e<n.length;e++){let t=n[e];t.onLoad&&t.onLoad(this)}wc.delete(this),i.manager.itemEnd(e)}function c(t){l(),r&&r(t),bc.remove(`image:${e}`);let n=wc.get(this)||[];for(let e=0;e<n.length;e++){let r=n[e];r.onError&&r.onError(t)}wc.delete(this),i.manager.itemError(e),i.manager.itemEnd(e)}function l(){o.removeEventListener(`load`,s,!1),o.removeEventListener(`error`,c,!1)}return o.addEventListener(`load`,s,!1),o.addEventListener(`error`,c,!1),e.slice(0,5)!==`data:`&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),bc.add(`image:${e}`,o),i.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}},Ec=class extends Cc{constructor(e){super(e)}load(e,t,n,r){let i=new Ee,a=new Tc(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(e){i.image=e,i.needsUpdate=!0,t!==void 0&&t(i)},n,r),i}};const el=/*@__PURE__*/ new P,tl=/*@__PURE__*/ new N,nl=/*@__PURE__*/ new P;var rl=class extends sn{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new it,this.projectionMatrix=new it,this.projectionMatrixInverse=new it,this.coordinateSystem=x,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(el,tl,nl),nl.x===1&&nl.y===1&&nl.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(el,tl,nl.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(el,tl,nl),nl.x===1&&nl.y===1&&nl.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(el,tl,nl.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},il=class extends li{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}};const al=/* @__PURE__ */ RegExp(`[\\[\\]\\.:\\/]`,`g`),ol=/* @__PURE__ */ RegExp(`^((?:[^\\[\\]\\.:\\/]+[\\/:])*)([^\\[\\]:\\/]+)?(?:\\.([^\\[\\]\\.:\\/]+)(?:\\[(.+)\\])?)?\\.([^\\[\\]\\.:\\/]+)(?:\\[(.+)\\])?$`),sl=[`material`,`materials`,`bones`,`map`],cl=[`__proto__`,`constructor`,`prototype`];var ll=class{constructor(e,t,n){let r=n||ul.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},ul=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(al,``)}static parseTrackName(e){let t=ol.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);sl.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){D(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(cl.includes(r)||cl.includes(n.objectIndex)||cl.includes(i)||cl.includes(a)){O(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){O(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){O(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){O(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){O(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){O(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){O(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){O(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){O(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){O(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){O(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){O(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ul.Composite=ll,ul.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},ul.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},ul.prototype.GetterByBindingType=[ul.prototype._getValue_direct,ul.prototype._getValue_array,ul.prototype._getValue_arrayElement,ul.prototype._getValue_toArray],ul.prototype.SetterByBindingTypeAndVersioning=[[ul.prototype._setValue_direct,ul.prototype._setValue_direct_setNeedsUpdate,ul.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ul.prototype._setValue_array,ul.prototype._setValue_array_setNeedsUpdate,ul.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ul.prototype._setValue_arrayElement,ul.prototype._setValue_arrayElement_setNeedsUpdate,ul.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ul.prototype._setValue_fromArray,ul.prototype._setValue_fromArray_setNeedsUpdate,ul.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?D(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);
/**
* @license
* Copyright 2010-2026 Three.js Authors
* SPDX-License-Identifier: MIT
*/
const R={alphahash_fragment:`#ifdef USE_ALPHAHASH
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
}`},z={common:{diffuse:{value:/*@__PURE__*/ new I(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:/*@__PURE__*/ new F},alphaMap:{value:null},alphaMapTransform:{value:/*@__PURE__*/ new F},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:/*@__PURE__*/ new F}},envmap:{envMap:{value:null},envMapRotation:{value:/*@__PURE__*/ new F},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:/*@__PURE__*/ new F}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:/*@__PURE__*/ new F}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:/*@__PURE__*/ new F},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:/*@__PURE__*/ new F},normalScale:{value:/*@__PURE__*/ new M(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:/*@__PURE__*/ new F},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:/*@__PURE__*/ new F}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:/*@__PURE__*/ new F}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:/*@__PURE__*/ new F}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:/*@__PURE__*/ new I(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:/*@__PURE__*/ new I(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:/*@__PURE__*/ new F},alphaTest:{value:0},uvTransform:{value:/*@__PURE__*/ new F}},sprite:{diffuse:{value:/*@__PURE__*/ new I(0xffffff)},opacity:{value:1},center:{value:/*@__PURE__*/ new M(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:/*@__PURE__*/ new F},alphaMap:{value:null},alphaMapTransform:{value:/*@__PURE__*/ new F},alphaTest:{value:0}}},dl={basic:{uniforms:/*@__PURE__*/ ys([z.common,z.specularmap,z.envmap,z.aomap,z.lightmap,z.fog]),vertexShader:R.meshbasic_vert,fragmentShader:R.meshbasic_frag},lambert:{uniforms:/*@__PURE__*/ ys([z.common,z.specularmap,z.envmap,z.aomap,z.lightmap,z.emissivemap,z.bumpmap,z.normalmap,z.displacementmap,z.fog,z.lights,{emissive:{value:/*@__PURE__*/ new I(0)},envMapIntensity:{value:1}}]),vertexShader:R.meshlambert_vert,fragmentShader:R.meshlambert_frag},phong:{uniforms:/*@__PURE__*/ ys([z.common,z.specularmap,z.envmap,z.aomap,z.lightmap,z.emissivemap,z.bumpmap,z.normalmap,z.displacementmap,z.fog,z.lights,{emissive:{value:/*@__PURE__*/ new I(0)},specular:{value:/*@__PURE__*/ new I(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:R.meshphong_vert,fragmentShader:R.meshphong_frag},standard:{uniforms:/*@__PURE__*/ ys([z.common,z.envmap,z.aomap,z.lightmap,z.emissivemap,z.bumpmap,z.normalmap,z.displacementmap,z.roughnessmap,z.metalnessmap,z.fog,z.lights,{emissive:{value:/*@__PURE__*/ new I(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:R.meshphysical_vert,fragmentShader:R.meshphysical_frag},toon:{uniforms:/*@__PURE__*/ ys([z.common,z.aomap,z.lightmap,z.emissivemap,z.bumpmap,z.normalmap,z.displacementmap,z.gradientmap,z.fog,z.lights,{emissive:{value:/*@__PURE__*/ new I(0)}}]),vertexShader:R.meshtoon_vert,fragmentShader:R.meshtoon_frag},matcap:{uniforms:/*@__PURE__*/ ys([z.common,z.bumpmap,z.normalmap,z.displacementmap,z.fog,{matcap:{value:null}}]),vertexShader:R.meshmatcap_vert,fragmentShader:R.meshmatcap_frag},points:{uniforms:/*@__PURE__*/ ys([z.points,z.fog]),vertexShader:R.points_vert,fragmentShader:R.points_frag},dashed:{uniforms:/*@__PURE__*/ ys([z.common,z.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:R.linedashed_vert,fragmentShader:R.linedashed_frag},depth:{uniforms:/*@__PURE__*/ ys([z.common,z.displacementmap]),vertexShader:R.depth_vert,fragmentShader:R.depth_frag},normal:{uniforms:/*@__PURE__*/ ys([z.common,z.bumpmap,z.normalmap,z.displacementmap,{opacity:{value:1}}]),vertexShader:R.meshnormal_vert,fragmentShader:R.meshnormal_frag},sprite:{uniforms:/*@__PURE__*/ ys([z.sprite,z.fog]),vertexShader:R.sprite_vert,fragmentShader:R.sprite_frag},background:{uniforms:{uvTransform:{value:/*@__PURE__*/ new F},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:R.background_vert,fragmentShader:R.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:/*@__PURE__*/ new F}},vertexShader:R.backgroundCube_vert,fragmentShader:R.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:R.cube_vert,fragmentShader:R.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:R.equirect_vert,fragmentShader:R.equirect_frag},distance:{uniforms:/*@__PURE__*/ ys([z.common,z.displacementmap,{referencePosition:{value:/*@__PURE__*/ new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:R.distance_vert,fragmentShader:R.distance_frag},shadow:{uniforms:/*@__PURE__*/ ys([z.lights,z.fog,{color:{value:/*@__PURE__*/ new I(0)},opacity:{value:1}}]),vertexShader:R.shadow_vert,fragmentShader:R.shadow_frag}};dl.physical={uniforms:/*@__PURE__*/ ys([dl.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:/*@__PURE__*/ new F},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:/*@__PURE__*/ new F},clearcoatNormalScale:{value:/*@__PURE__*/ new M(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:/*@__PURE__*/ new F},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:/*@__PURE__*/ new F},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:/*@__PURE__*/ new F},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:/*@__PURE__*/ new F},sheen:{value:0},sheenColor:{value:/*@__PURE__*/ new I(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:/*@__PURE__*/ new F},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:/*@__PURE__*/ new F},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:/*@__PURE__*/ new F},transmissionSamplerSize:{value:/*@__PURE__*/ new M},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:/*@__PURE__*/ new F},attenuationDistance:{value:0},attenuationColor:{value:/*@__PURE__*/ new I(0)},specularColor:{value:/*@__PURE__*/ new I(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:/*@__PURE__*/ new F},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:/*@__PURE__*/ new F},anisotropyVector:{value:/*@__PURE__*/ new M},anisotropyMap:{value:null},anisotropyMapTransform:{value:/*@__PURE__*/ new F}}]),vertexShader:R.meshphysical_vert,fragmentShader:R.meshphysical_frag},(/* @__PURE__ */ new F()).set(-1,0,0,0,1,0,0,0,1),(/* @__PURE__ */ new F()).set(-1,0,0,0,1,0,0,0,1),new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);const B={grafica:0,fianco:1,acciaio:2,soletta:3,plastica:4,vernice:5,gomma:6,metallo:7,stoffa:8,cuoio:9,guscio:10,vetrino:11,stampa:12,laccio:13},fl={gigante:{rigido:.95,avanti:1,dietro:.8,larghi:[.108,.068,.09],tocca:[.86,.785],alza:[.074,.008],ponte:.007,alto:.0178,piena:[2.3,12],attacco:`gara`},slalom:{rigido:.92,avanti:.905,dietro:.745,larghi:[.119,.067,.103],tocca:[.76,.725],alza:[.082,.01],ponte:.006,alto:.0182,piena:[2.5,11],attacco:`gara`},pista:{rigido:.8,avanti:.925,dietro:.755,larghi:[.124,.074,.107],tocca:[.75,.72],alza:[.078,.014],ponte:.005,alto:.0165,piena:[2.6,8],attacco:`pista`},tuttofare:{rigido:.65,avanti:.95,dietro:.77,larghi:[.128,.084,.112],tocca:[.7,.71],alza:[.08,.02],ponte:.004,alto:.016,piena:[2.6,6],attacco:`pista`},libero:{rigido:.68,avanti:1.01,dietro:.81,larghi:[.137,.104,.126],tocca:[.62,.66],alza:[.088,.032],ponte:.003,alto:.0158,piena:[2.8,4.4],attacco:`libero`},fresca:{rigido:.5,avanti:1.03,dietro:.83,larghi:[.143,.117,.131],tocca:[.48,.46],alza:[.105,.05],ponte:.001,alto:.0155,piena:[3,5],rondine:[.036,.075],attacco:`libero`},doppia:{rigido:.45,avanti:.9,dietro:.84,larghi:[.122,.09,.118],tocca:[.66,.62],alza:[.082,.07],ponte:.002,alto:.0158,piena:[2.5,2.5],attacco:`libero`},salita:{rigido:.55,avanti:.93,dietro:.76,larghi:[.12,.087,.107],tocca:[.7,.71],alza:[.074,.014],ponte:.004,alto:.0125,piena:[2.4,7],intaglio:!0,attacco:`alpinismo`},bimbo:{rigido:.3,avanti:.68,dietro:.54,larghi:[.106,.069,.09],tocca:[.54,.5],alza:[.07,.014],ponte:.002,alto:.0135,piena:[2.3,5],attacco:`bimbo`}},pl={...fl.bimbo,avanti:.86,dietro:.69,tocca:[.72,.65]},ml=e=>e===fl.bimbo?pl:e,hl={ognidove:{rigido:.6,avanti:.795,dietro:.765,larghi:[.299,.254,.297],tocca:[.58,.565],alza:[.07,.062],ponte:.006,alto:.0118,piena:[2.5,2.7]},direzionale:{rigido:.75,avanti:.86,dietro:.75,larghi:[.306,.257,.288],tocca:[.56,.6],alza:[.082,.03],ponte:.004,alto:.012,piena:[2.4,5],rondine:[.075,.12]},lamina:{rigido:.92,avanti:.87,dietro:.76,larghi:[.284,.222,.272],tocca:[.7,.71],alza:[.062,.012],ponte:.008,alto:.0128,piena:[3,14]},parco:{rigido:.35,avanti:.76,dietro:.76,larghi:[.294,.252,.294],tocca:[.42,.42],alza:[.074,.074],ponte:0,alto:.0112,piena:[2.9,2.9]},pesce:{rigido:.55,avanti:.8,dietro:.66,larghi:[.33,.264,.286],tocca:[.4,.5],alza:[.1,.026],ponte:.002,alto:.0118,piena:[2.1,4],rondine:[.09,.19]},bimba:{rigido:.25,avanti:.66,dietro:.64,larghi:[.268,.236,.266],tocca:[.42,.42],alza:[.062,.058],ponte:0,alto:.0095,piena:[2.3,2.3]},mista:{rigido:.7,avanti:.8,dietro:.77,larghi:[.302,.256,.299],tocca:[.5,.52],alza:[.078,.066],ponte:.003,alto:.0116,piena:[2.6,3.4]}},gl=.025,_l=.2,vl=(e,t,n)=>Math.min(n,Math.max(t,e)),yl=(e,t,n)=>e+(t-e)*n;function bl(e,t){let n=+(t>0),r=Math.abs(t),i=n?e.dietro:e.avanti,a=e.tocca[n],o=e.larghi[1]/2,s=e.larghi[n*2]/2,c=Math.min(a,i*.82),l=o+(s-o)*(r/c)**2,u=0,d=c*.93,f=vl((r-d)/(i-d),0,1),p=e.piena[n],m=Math.max(0,1-f**p)**(1/Math.min(2.4,Math.max(1.8,p*.7)));if(l=Math.min(l,s+(l-s)*.25),n&&e.rondine){let[t,n]=e.rondine,a=vl((r-i+n)/n,0,1);l=t+(l-t)*m,u=a>0?t*(1-Math.sqrt(1-a*a)):0}else l*=m;let h=vl((r-a)/(i-a),0,1),g=e.alza[n]*h**(e.ponte>.004?1.9:1.65),_=yl(e.alto*.36,e.alto,Math.exp(-((Math.max(0,r-.3)/(i*.33))**2)));return{w:Math.max(.0025,l),h:u,y:g,sp:_}}const xl=(e,t)=>{let n=(Math.abs(t)-_l)/(e.tocca[+(t>0)]-_l),r=n-1;return n<=0?0:n<=1?n*n:1+2*r/(1+.9*r)};function Sl(e,{livello:t=0,fianco:n=0xffffff,tavola:r=!1,ombre:i=[]}={}){let a=[92,56,30][t],o=new I(n),s=Math.max(...e.larghi)/2/.965,c=e.avanti+e.dietro,l=[],u=[],d=[],f=[],p=[],m=[],h=[];for(let t=0;t<=a;t++){let n=t/a*2-1,r=Math.sign(n)*(1-(1-Math.abs(n))**1.7),i=r<0?r*e.avanti:r*e.dietro;l.push({z:i,...bl(e,i)})}let g=(e,t)=>{let n=1;for(let[r,a,o]of i)n=Math.min(n,1-.55*vl(1-Math.max(r-t,t-a,Math.abs(e)-o)/.02,0,1));return n},_=(t,n,r,i=null,_=null)=>{let v=u.length/3,y=l.map(n),b=y[0].length,x=[],S=u.length;for(let n=0;n<=a;n++)for(let[i,a,h]of y[n]){let _=r*i,v=l[n].z,y=t===B.grafica?g(_,v):1;u.push(_,a+l[n].y,v),d.push(0,0,0),m.push(t,h??0),f.push(t===B.soletta?.75-_/s*.25:.25+_/s*.25,(e.dietro-v)/c),t===B.fianco?p.push(o.r,o.g,o.b):p.push(y,y,y)}for(let e=0;e<a;e++)if(!i||i(l[e],l[e+1]))for(let t=0;t<b-1;t++){let n=v+e*b+t,i=n+1,a=n+b,o=a+1;x.push(...r>0?[n,a,i,i,a,o]:[n,i,a,i,o,a])}if(Cl(u,d,x,S),h.push(...x),_!==null){for(let e=0;e<=a;e++)if(!l[e].h){let t=(v+e*b+_)*3;d[t]=0;let n=Math.hypot(d[t+1],d[t+2])||1;d[t+1]/=n,d[t+2]/=n}}},v=[[0,.3,.56,.8,1],[0,.45,.8,1],[0,.6,1]][t],y=r?.0022:.0052,b=e=>{let t=Math.min(1,(e.w-e.h)/(r?.012:.018));return{xs:e.w-7e-4*t,xt:e.w-y*t,xc:e.w-(y+(r?.0012:.0034))*t,xl:e.w-.0022*t,ya:Math.min(.0021,e.sp*.4)}},x=(t,n,i)=>{let a=i>0?n/i:0,o=vl((t.sp-e.alto*.45)/(e.alto*.55),0,1);return t.sp*(1+(r?.03:.07)*(1-a*a))+(r?0:.0011*o*(Math.exp(-((a/.3)**2))-.8*Math.exp(-(((a-.62)/.16)**2))))};for(let n of[1,-1]){_(B.grafica,e=>{let t=b(e);return v.map(n=>{let r=yl(e.h,t.xc,n);return[r,x(e,r,t.xc),Math.abs(r)/e.w]})},n,null,0),_(B.grafica,e=>{let t=b(e),n=x(e,t.xc,t.xc);return[[t.xc,n,.97],[t.xt,n-Math.min(.0017,e.sp*.22),1]]},n),_(B.fianco,e=>{let n=b(e),r=x(e,n.xc,n.xc)-Math.min(.0017,e.sp*.22);return t<2?[[n.xt,r,1],[yl(n.xt,n.xs,.5),yl(r,n.ya,.5),.5],[n.xs,n.ya,0]]:[[n.xt,r,1],[n.xs,n.ya,0]]},n),t<2&&_(B.acciaio,e=>{let t=b(e);return[[t.xs,t.ya,1],[e.w,t.ya*.88,.9]]},n),_(B.acciaio,e=>{let n=b(e);return[[t<2?e.w:n.xs,n.ya*(t<2?.88:1),.9],[e.w,0,0]]},n),_(B.acciaio,e=>[[e.w,0,0],[b(e).xl,0,.4]],n),_(B.soletta,e=>[[b(e).xl,0,1],[yl(b(e).xl,e.h,.5),0,.5],[e.h,0,0]],n),e.rondine&&_(B.fianco,e=>[[e.h,0,0],[e.h,x(e,e.h,b(e).xc),1]],n,(e,t)=>t.h>0);for(let[e,t]of[[0,1],[a,-1]]){let r=l[e],i=b(r),a=x(r,i.xc,i.xc),s=[[r.h,0],[r.w,0],[i.xs,i.ya],[i.xt,a-4e-4],[i.xc,a],[r.h,x(r,r.h,i.xc)]],c=u.length/3;for(let[i,a]of s)u.push(n*i,a+r.y,r.z),d.push(0,0,-t),m.push(B.fianco,a/r.sp),f.push(.25,+!e),p.push(o.r,o.g,o.b);for(let e=1;e<s.length-1;e++)h.push(...n*t>0?[c,c+e+1,c+e]:[c,c+e,c+e+1])}}let S=new li,C=new Float32Array(u);S.setAttribute(`position`,new br(C,3)),S.setAttribute(`normal`,new L(d,3)),S.setAttribute(`uv`,new L(f,2)),S.setAttribute(`color`,new L(p,3)),S.setAttribute(`strato`,new L(m,2)),S.setIndex(h);let w=new Float32Array(C.length),T=new Float32Array(C.length);for(let t=0;t<C.length;t+=3)(C[t+2]<0?w:T)[t+1]=gl*xl(e,C[t+2]);return S.morphTargetsRelative=!0,S.morphAttributes.position=[w,T].map(e=>new br(e,3)),S}function Cl(e,t,n,r=0){for(let r=0;r<n.length;r+=3){let[i,a,o]=[n[r]*3,n[r+1]*3,n[r+2]*3],s=e[a]-e[i],c=e[a+1]-e[i+1],l=e[a+2]-e[i+2],u=e[o]-e[i],d=e[o+1]-e[i+1],f=e[o+2]-e[i+2],p=c*f-l*d,m=l*u-s*f,h=s*d-c*u;for(let e of[i,a,o])t[e]+=p,t[e+1]+=m,t[e+2]+=h}for(let e=r;e<t.length;e+=3){let n=Math.hypot(t[e],t[e+1],t[e+2])||1;t[e]/=n,t[e+1]/=n,t[e+2]/=n}}var wl=class{constructor(e=0){this.livello=e,this.P=[],this.N=[],this.U=[],this.C=[],this.T=[],this.I=[],this.F=[],this.W=[],this.muovi=null,this.pesa=0,this.M=new it,this.pila=[]}sopra({p:e,n:t,a:n},r){let i=new P().crossVectors(n,t).normalize(),a=new P().crossVectors(t,i);this.pila.push(this.M.clone()),this.M.multiply(new it().makeBasis(a,t,i).setPosition(e)),r(),this.M=this.pila.pop()}entro(e,t,n,r,i,a,o,s=1){this.pila.push(this.M.clone()),this.M.multiply(new it().compose(new P(e,t,n),new N().setFromEuler(new mt(r,i,a)),new P(s,1,1))),o(),this.M=this.pila.pop()}aggiungi(e,t,n,r,i,a=null,o=null){let s=this.P.length/3,c=new P,l=new P,u=new I(i),d=new F().getNormalMatrix(this.M),f=this.M.determinant()<0;for(let n=0;n<e.length;n+=3){if(c.set(e[n],e[n+1],e[n+2]).applyMatrix4(this.M),this.P.push(c.x,c.y,c.z),this.muovi){let e=c.clone();this.muovi(c),this.F.push(c.x-e.x,c.y-e.y,c.z-e.z)}else this.F.push(0,0,0);this.W.push(typeof this.pesa==`function`?this.pesa(l.set(this.P.at(-3),this.P.at(-2),this.P.at(-1))):this.pesa),c.set(t[n],t[n+1],t[n+2]).applyMatrix3(d).normalize(),this.N.push(c.x,c.y,c.z);let i=n/3;this.U.push(a?a[i*2]:0,a?a[i*2+1]:0),this.C.push(u.r,u.g,u.b),this.T.push(r,o?o[i]:0)}for(let e=0;e<n.length;e+=3)this.I.push(s+n[e],s+n[e+(f?2:1)],s+n[e+(f?1:2)]);return this}metti(e,t,n,r=0,i=0,a=0,o=0,s=0,c=0){let l=e.attributes.position.count,u=e.index?[...e.index.array]:Array.from({length:l},(e,t)=>t);return this.entro(r,i,a,o,s,c,()=>this.aggiungi(e.attributes.position.array,e.attributes.normal.array,u,t,n)),this}scatola(e,t,n,r,i,a=0,o=0,s=0,c=0,l=0,u=0,d=.003){d=Math.min(d,e*.4,t*.4,n*.4);let f=[],p=[],m=[],h=[e/2,t/2,n/2],g=(e,t)=>{let n=[0,1,2].map(n=>e[n]*(n===t?h[n]:h[n]-d)),r=[0,0,0];r[t]=e[t],f.push(...n),p.push(...r)},_=[];for(let e of[-1,1])for(let t of[-1,1])for(let n of[-1,1]){_.push([e,t,n]);for(let r=0;r<3;r++)g([e,t,n],r)}let v=(e,t,n,r)=>((e>0?4:0)+(t>0?2:0)+ +(n>0))*3+r,y=e=>{let[t,n,r]=e,i=[0,1,2].map(e=>f[n*3+e]-f[t*3+e]),a=[0,1,2].map(e=>f[r*3+e]-f[t*3+e]),o=[i[1]*a[2]-i[2]*a[1],i[2]*a[0]-i[0]*a[2],i[0]*a[1]-i[1]*a[0]],s=e.reduce((e,t)=>[0,1,2].map(n=>e[n]+p[t*3+n]),[0,0,0]),c=o[0]*s[0]+o[1]*s[1]+o[2]*s[2]>0;for(let t=1;t<e.length-1;t++)m.push(e[0],...c?[e[t],e[t+1]]:[e[t+1],e[t]])};for(let e of[-1,1])y([v(e,-1,-1,0),v(e,1,-1,0),v(e,1,1,0),v(e,-1,1,0)]),y([v(-1,e,-1,1),v(1,e,-1,1),v(1,e,1,1),v(-1,e,1,1)]),y([v(-1,-1,e,2),v(1,-1,e,2),v(1,1,e,2),v(-1,1,e,2)]);for(let e of[-1,1])for(let t of[-1,1])y([v(e,t,-1,0),v(e,t,1,0),v(e,t,1,1),v(e,t,-1,1)]),y([v(e,-1,t,0),v(e,1,t,0),v(e,1,t,2),v(e,-1,t,2)]),y([v(-1,e,t,1),v(1,e,t,1),v(1,e,t,2),v(-1,e,t,2)]);for(let[e,t,n]of _)y([v(e,t,n,0),v(e,t,n,1),v(e,t,n,2)]);return this.entro(a,o,s,c,l,u,()=>this.aggiungi(f,p,m,r,i,null,f.filter((e,t)=>t%3==0).map(t=>t*2/e))),this}corpo(e,t,n,{e:r=.45,lati:i=16,tappi:a=!0}={}){i=this.livello===2?Math.max(6,i>>1):i;let o=[],s=[],c=[],l=i+1,u=e=>Math.sign(e)*Math.abs(e)**r;for(let[t,n,r,a,c=0]of e)for(let e=0;e<=i;e++){let l=e/i*Math.PI*2;o.push(c+u(Math.cos(l))*n,(r+a)/2+u(Math.sin(l))*(a-r)/2,t),s.push(0,0,0)}let d=e.at(-1)[0]>e[0][0];for(let t=0;t<e.length-1;t++)for(let e=0;e<i;e++){let n=t*l+e,r=n+1,i=n+l,a=i+1;c.push(...d?[n,r,i,r,a,i]:[n,i,r,r,i,a])}Cl(o,s,c);for(let t=0;t<e.length;t++)for(let e=0;e<3;e++){let n=t*l*3+e,r=n+i*3;s[n]=s[r]=s[n]+s[r]}if(a)for(let[t,n]of[[0,d?-1:1],[e.length-1,d?1:-1]]){let r=o.length/3,[a,,u,d,f=0]=e[t];for(let e=0;e<i;e++){let r=(t*l+e)*3;o.push(o[r],o[r+1],o[r+2]),s.push(0,0,n)}o.push(f,(u+d)/2,a),s.push(0,0,n);for(let e=0;e<i;e++){let t=r+e,a=r+(e+1)%i;c.push(...n>0?[r+i,t,a]:[r+i,a,t])}}return this.aggiungi(o,s,c,t,n)}tondo(e,t,n,r,i,a=10,o=n){let s=new P(...e),c=new P(...t),l=c.clone().sub(s),u=new _o(o,n,l.length(),this.livello===2?Math.max(5,a>>1):a),d=new N().setFromUnitVectors(new P(0,1,0),l.normalize()),f=new mt().setFromQuaternion(d),p=s.add(c).multiplyScalar(.5);return this.metti(u,r,i,p.x,p.y,p.z,f.x,f.y,f.z)}filo(e,t,n,r,{lati:i=6,passi:a=18,chiuso:o=!1,teso:s=.5}={}){let c=[1,.7,.45][this.livello];return this.metti(new _s(new ns(e.map(e=>new P(...e)),o,`catmullrom`,s),Math.max(4,Math.round(a*c)),t,this.livello===2?4:i,o),n,r)}vite(e,t,n,r=.0042,i=0xb9bfc6){return this.livello===2||(this.metti(new _o(r*.86,r,.0016,10),B.metallo,i,e,t+8e-4,n),this.metti(new _o(r*.44,r*.44,3e-4,6),B.gomma,723982,e,t+.00175,n)),this}fascia(e,t,n,r,i,a=26){a=Math.round(a*[1,.7,.45][this.livello]);let o=new ns(e.map(e=>new P(...e))),s=o.getLength(),c=[],l=[],u=[],d=[],f=[],p=[[-1,-.55],[-.94,.6],[-.6,1],[0,1.12],[.6,1],[.94,.6],[1,-.55],[.7,-1],[-.7,-1]],m=p.length+1;for(let e=0;e<=a;e++){let r=e/a,i=o.getPointAt(r),f=o.getTangentAt(r),h=new P(0,0,1).addScaledVector(f,-f.z).normalize(),g=new P().crossVectors(h,f).normalize(),_=(typeof t==`function`?t(r):t)/2,v=(typeof n==`function`?n(r):n)/2;for(let e=0;e<m;e++){let[t,n]=p[e%p.length];c.push(i.x+h.x*t*_+g.x*n*v,i.y+h.y*t*_+g.y*n*v,i.z+h.z*t*_+g.z*n*v),l.push(0,0,0),u.push(r*s,t*_),d.push(n>0?t:0)}}for(let e=0;e<a;e++)for(let t=0;t<m-1;t++){let n=e*m+t,r=n+1,i=n+m,a=i+1;f.push(n,r,i,r,a,i)}Cl(c,l,f);for(let e=0;e<=a;e++)for(let t=0;t<3;t++){let n=e*m*3+t,r=n+(m-1)*3;l[n]=l[r]=l[n]+l[r]}for(let[e,t]of[[0,1],[a,-1]]){let n=c.length/3;for(let t=0;t<m-1;t++){let n=(e*m+t)*3;c.push(c[n],c[n+1],c[n+2]),l.push(l[n],l[n+1],l[n+2]),u.push(0,0),d.push(0)}for(let e=1;e<m-2;e++)f.push(...t<0?[n,n+e,n+e+1]:[n,n+e+1,n+e])}return this.aggiungi(c,l,f,r,i,u,d)}geometria(e=0,t=2){let n=new li;for(let[e,t,r]of[[`position`,this.P,3],[`normal`,this.N,3],[`uv`,this.U,2],[`color`,this.C,3],[`strato`,this.T,2]])n.setAttribute(e,new L(t,r));if(this.ossa){let e=this.W.length,t=new Uint16Array(e*4),r=new Float32Array(e*4);for(let n=0;n<e;n++)t[n*4+1]=1,r[n*4]=1-this.W[n],r[n*4+1]=this.W[n];n.setAttribute(`skinIndex`,new br(t,4)),n.setAttribute(`skinWeight`,new br(r,4))}return n.setIndex(this.I),e&&(n.morphTargetsRelative=!0,n.morphAttributes.position=Array.from({length:e},(e,n)=>new L(n===t?this.F:new Float32Array(this.P.length),3))),n}};function Tl(e,t){let n=e.attributes.position,r=e.morphAttributes.position;for(let e=0;e<n.count;e++){let i=n.getZ(e);Math.abs(i)>.2&&r[i<0?0:1].setY(e,gl*xl(t,i))}return e}function El(e){let t=new li,n=Object.keys(e[0].attributes),r=e.reduce((e,t)=>e+t.attributes.position.count,0),i=Math.max(...e.map(e=>e.morphAttributes.position?.length??0)),a=[];for(let i of n){let n=e[0].attributes[i].itemSize,a=new Float32Array(r*n),o=0;for(let t of e)a.set(t.attributes[i].array,o),o+=t.attributes[i].array.length;t.setAttribute(i,new br(a,n))}let o=0;for(let t of e){for(let e of t.index.array)a.push(e+o);o+=t.attributes.position.count}return t.setIndex(a),i&&(t.morphTargetsRelative=!0,t.morphAttributes.position=Array.from({length:i},(t,n)=>{let i=new Float32Array(r*3),a=0;for(let t of e){let e=t.morphAttributes.position?.[n];e&&i.set(e.array,a),a+=t.attributes.position.count*3}return new br(i,3)})),t.computeBoundingSphere(),t}const eu=[[1,-.38,1,0,.46],[1,-.134,Math.sin(1.23),Math.cos(1.23),.96],[.895,-.016,Math.sin(.36),Math.cos(.36),1],[.83,0,0,1,1],[.454,0,0,1,.93,!0],[.375,-.081,-Math.sin(1.16),Math.cos(1.16),.52,!0],[.375,-.215,-1,0,.055,!0],[.375,-.215,0,1,.028,!0]],tu=[[1,0,.91,.42,.55],[.86,.8,.42,.91,.9],[.76,1,0,1,1],[.40702,1,-.28,.96,.78,!0],[.4*.866,.51,-.78,.63,.11,!0]],nu=[tu[0],tu[2],tu[3],tu[4]];function ru(e,t,n,r,i,a=0){let o=t===eu,s=[],c=[],l=[],u=[],d=[];for(let[e,[f,p,m,h,g,_]]of t.entries())for(let v=0;v<i;v++){let y=v*Math.PI*2/i,b=Math.cos(y),x=Math.sin(y),S=(Math.floor(v*6/i)+.5)*Math.PI/3,C=_?n*f/Math.cos(y-S):n*f;if(s.push(C*b,C*x,!e&&a?-a:p*r),u.push(C*b,(o?1:-1)*C*x),c.push(m*b,m*x,h),d.push(g),!e||o&&e===t.length-1)continue;let w=(e-1)*i+v,T=(e-1)*i+(v+1)%i;l.push(w,T,w+i,T,T+i,w+i)}let f=(t.length-1)*i;for(let e=2;e<i;e++)l.push(f,f+e-1,f+e);let p=e.C.length;e.aggiungi(s,c,l,B.metallo,o?0xb7c2cf:0xd1d6dc,u,d.map(()=>o?40:20));for(let t=0;t<d.length;t++)for(let n=0;n<3;n++)e.C[p+3*t+n]*=d[t]}function iu(e,t,n,r,i,a,o=12,s=0){e.entro(t,n,r,a===`su`?-Math.PI/2:0,a===`su`?0:a*Math.PI/2,0,()=>ru(e,eu,i,i,o,s))}function au(e,t,n,r,i,a,o=0,s=0){e.livello!==2&&e.entro(t,n,r,o,0,s,()=>e.entro(0,0,0,-Math.PI/2,0,0,()=>ru(e,e.livello?nu:tu,i,a,e.livello?6:12)))}const ou=1317151,su=9212826;function cu(e,t,n,r){e.corpo([[-.021,.0038,-.003,.009],[-.016,.005,-.005,.014],[-.008,.006,-.005,.015],[.006,.006,-.005,.015],[.012,.004,-.003,.01]],B.vernice,n,{e:.57,lati:12}),e.corpo([[-.013,.003,t-.009,t-.002],[-.007,.0065,t-.013,t+.004],[0,.0073,t-.011,t+.006],[.006,.006,t-.012,t+.004],[.009,.004,t-.007,t]],B.vernice,n,{e:.62,lati:12}),e.entro(0,0,0,-Math.PI/2,0,0,()=>{e.corpo([[.006,.005,.009,.02],[.016,.006,.007,.02],[.025,.006,.006,.016],[t-.014,.006,.003,.013],[t-.006,.005,.002,.009]],B.vernice,n,{e:.55,lati:12}),e.corpo([[.006,.005,-.012,.003],[.014,.006,-.012,6e-4],[.024,.005,-.011,-.0017],[t-.014,.0058,-.01,-.001],[t-.006,.005,-.007,.002]],B.vernice,n,{e:.55,lati:12}),e.corpo([[.009,9e-4,.013,.015,r*.0049],[.017,.001,.01,.016,r*.0057],[.026,.001,.009,.013,r*.0058],[t-.014,8e-4,.006,.01,r*.0055]],B.metallo,4278356,{e:.48,lati:8})})}function lu(e,t,n){let r=t+.031;e.tondo([0,r,.239],[0,r,.244],.011,B.gomma,ou,22,.0103),e.tondo([0,r,.242],[0,r,.245],.0095,B.metallo,su,22,.0084),iu(e,0,r,.2468,.0068,0,18);for(let i of[-1,1]){e.tondo([i*.017,r,.222],[i*.022,r,.222],.0088,B.gomma,ou,18,.0079),iu(e,i*.0237,r,.222,.0068,i,18),e.scatola(.003,.012,.002,B.vernice,n,i*.0192,r,.23,0,i*.38,0,7e-4),e.scatola(.011,.002,.003,B.metallo,su,i*.014,t+.001,.257,0,0,0,55e-5);for(let r=0;r<5;r++){let a=i*(.088*r+.025),o=r===0||r===4;e.scatola(o?.0038:.0028,.003,62e-5,o?B.vernice:B.metallo,o?n:su,i*.0206*Math.cos(a),t+.043,.222+i*.0206*Math.sin(a),0,-a,0,13e-5)}}}function uu(e,t){e.corpo([[-.062,.006,-.001,.001],[-.059,.011,-.003,.003],[-.052,.013,-.003,.004],[-.043,.0115,-.0028,.0039],[-.026,.011,-.003,.004],[-.014,.013,-.004,.005],[-.003,.016,-.004,.006],[.004,.016,-.003,.0035]],B.vernice,t,{e:.48,lati:14}),e.corpo([[-.061,.006,0,.002],[-.058,.01,.001,.0048],[-.054,.011,.002,.0049],[-.052,.008,.002,.0035]],B.gomma,3752010,{e:.53,lati:10}),e.tondo([0,.0036,-.009],[0,.0056,-.009],.0042,B.gomma,ou,12),iu(e,0,.0068,-.009,.0037,`su`)}const du=2567476,fu=1053721,pu=0xbec6ce,mu={gara:[4,8,12,1],libero:[4,7,10,0],pista:[3,6,9,-1],bimbo:[1,3,5,-2]};function hu(e,t){let n=mu[t];e.scatola(.027,.0052,.0165,B.gomma,du,0,-.002,0,0,0,0,.0013),e.scatola(.024,.0012,.013,B.vetrino,0xe6e8df,0,1e-4,0,0,0,0,35e-5);function r(t,n,r,i,a=!1){let o=a?88e-5:79e-5;e.aggiungi([t-r,o,n-i,t+r,o,n-i,t+r,o,n+i,t-r,o,n+i],[0,1,0,0,1,0,0,1,0,0,1,0],[0,2,1,0,3,2],B.plastica,a?0xd82717:fu)}let i=[63,6,91,79,102,109,125,7,127,111];for(let e=0;e<3;e++){let t=String(n[e]);for(let n=0;n<t.length;n++){let a=(e-1)*.0076+(n-(t.length-1)/2)*.0031,o=-.0032,s=i[t[n]];for(let[e,t]of[[1,-1],[64,0],[8,1]])s&e&&r(a,o+t*.00182,.00124,29e-5);for(let[e,t,n]of[[2,1,-1],[4,1,1],[16,-1,1],[32,-1,-1]])s&e&&r(a+t*.001,o+n*91e-5,25e-5,66e-5)}}for(let e=-5;e<=5;e++){let t=e%4==0?.0017:9e-4;r(e*.0019,25e-5+t,24e-5,t)}r(n[3]*.0019,.0038,54e-5,.0019,!0),r(n[3]*.0019,.00565,.0016,36e-5,!0)}function gu(e,t,n,r,i){e.scatola(.043,.0019,.008,B.gomma,fu,0,.076,-.181,0,0,0,45e-5),e.scatola(.062,.0058,.04,B.metallo,0xaab0b7,0,.05428,-.158,.052,0,0,.0014);for(let t=-2;t<=2;t++)e.scatola(.052,8e-4,.002,B.plastica,3356734,0,.05704-t*.007*.052,-.158+t*.007,.052,0,0,15e-5);for(let r of[-1,1]){let i=r*.0425;e.tondo([i,.061,-.1585],[i,.075,-.1585],.0063,B.plastica,du,12);for(let t of[.062,.072])e.tondo([i,t,-.1585],[i,t+.0014,-.1585],.0066,B.metallo,pu,12);if(t===`gara`||t===`libero`){let n=t===`gara`,i=n?.005:.008;e.corpo([[-.288,.002,.05,.057,r*.016],[-.264,i,.061,.08,r*.021],[-.243,i,.071,.089,r*.025],[-.222,i*.85,.077,.088,r*.027],[-.21,.002,.075,.082,r*.024]],n?B.metallo:B.gomma,n?6121330:du,{lati:12,e:n?.48:.76})}let a=.0857-n;e.tondo([r*.021,a-.004,-.228],[r*.021,a+.003,-.228],.0056,B.gomma,fu,12),iu(e,.021*r,a+.00425,-.228,.0045,`su`,12)}if(t===`bimbo`)wu(e,i,r);else if(t===`pista`)for(let t=0;t<3;t++)e.scatola(.023,.0023,.0036,B.gomma,du,0,.0788+t*.0037,-.264+t*.006,-.55,0,0,8e-4)}function _u(e,t){let n=.031*t;e.tondo([-n,.098,.226],[n,.098,.226],.0078,B.metallo,6844797,16);for(let t of[-1,1])e.tondo([t*(n-.005),.098,.226],[t*(n+.0045),.098,.226],.0104,B.gomma,du,16),iu(e,t*(n+.0066),.098,.226,.0077,t)}function vu(e,t,n,r,i){let a=e.muovi;e.muovi=null;let o=t-.012;r?e.corpo([[.098,.017,o-.003,.046],[.11,.023,o-.004,.051],[.156,.023,o-.004,.051],[.174,.018,o-.003,o+.005]],B.plastica,du,{e:.35,lati:12}):e.scatola(.05,.002,.022,B.gomma,fu,0,.05495,.145,0,0,0,65e-5),e.tondo([-.034,t,n],[.034,t,n],.0052,B.metallo,pu,12);for(let r of[-1,1])e.tondo([r*.029,t,n],[r*.035,t,n],.0076,B.gomma,du,10),e.tondo([r*.034,t,n],[r*.036,t,n],.004,B.metallo,pu,10);let s=Math.cos(i),c=Math.sin(i);e.muovi=e=>{let r=e.y-t,i=e.z-n;e.y=t+s*r-c*i,e.z=n+s*i+c*r},r&&e.scatola(.038,.0016,.005,B.gomma,fu,0,.05515,.139,0,0,0,35e-5);let l=r?.05575:.05625;e.corpo([[n-.036,.018,.051,.0562],[n-.028,.026,t+.003,.05635],[n-.009,.026,t-.004,l],[n,.021,t-.004,.0558]],B.plastica,4475991,{e:.26,lati:12});for(let t of[1,2,3]){let i=r?.05608+275e-6*(t-1):.05652;e.scatola(.044,.0012,.003,B.gomma,fu,0,i-6e-4,n-.009*t,0,0,0,2e-4)}e.muovi=a}function yu(e,t){let n=.03*t;e.tondo([n,.008,-.022],[n,.008,.013],.0043,B.metallo,pu,12),e.livello||(e.tondo([n,.008,-.0224],[n,.008,-.0205],.0063,B.gomma,du,16),iu(e,n,.008,-.0237,.0049,-2))}function bu(e,t,n,r){for(let i of[-1,1]){let a=.017*i;e.corpo([[-.146,.006,t-.001,t+.012,a],[-.139,.007,t-.002,n-.006,a],[-.127,.006,t-.004,n-.003,a*.9],[-.122,.005,t-.004,n-.005,a*.8]],B.metallo,6581881,{e:.4,lati:12}),e.scatola(.002,.021,.005,B.vernice,r,i*.0228,t+.021,-.131,-.19,0,0,7e-4)}e.scatola(.049,.005,.021,B.plastica,du,0,n-.006,-.128,0,0,0,.0013),e.scatola(.046,.004,.018,B.gomma,fu,0,n-.002,-.128,0,0,0,.001);for(let t of[-1,1])e.scatola(.038,.001,.002,B.plastica,5462369,0,n-32e-5,-.128+t*.006,0,0,0,2e-4)}function xu(e,t){let n=-e*.265,r=Math.cos(n),i=Math.sin(n);return n=>{let a=n.x-e*.03,o=n.y-(t+.008);n.x=e*.03+a*r-o*i,n.y=t+.008+a*i+o*r}}function Su(e,t,n){let r=e.muovi;e.muovi=e=>{let n=e.y-t-.012,r=e.z+.2;e.y=t+.012+n*Math.cos(.5)+r*Math.sin(.5),e.z=-.2+r*Math.cos(.5)-n*Math.sin(.5)},e.entro(0,t+.012,-.2,.5,0,0,n),e.muovi=r}function Cu(e,t,n,r){let i=r===`gara`,a=r===`bimbo`;e.corpo([[-.022,.0215,-.004,.0045],[0,.0265*t,-.0045,.0065],[.018,.025*t,-.005,.0064],[.033,.0215*t,-.004,.0059],[.043,.021*t,-.0035,.0029],[.06,.023*t,-.004,.0021],[.072,.023*t,-.004,.003],[.079,.019*t,-.003,.0048],[.082,.012,-.001,.0027]],B.vernice,n,{e:.4,lati:16}),e.corpo([[.049,.011,-.005,-.0035],[.064,.017*t,-.007,-.003],[.076,.02*t,-.006,-.002],[.08,.017*t,-.004,0]],B.gomma,du,{e:.5,lati:10});function o(t,n,r){let i=[],a=[],o=[];for(let[e,[n,r,s,c]]of t.entries())for(let t=0;t<20;t++){let l=t*Math.PI*2/20,u=Math.cos(l),d=Math.sin(l);if(i.push(u*n,r,.055+d*n),a.push(u*s,c,d*s),e){let n=(e-1)*20+t,r=(e-1)*20+(t+1)%20;o.push(n,n+20,r,r,n+20,r+20)}}e.aggiungi(i,a,o,n,r)}let s=a?.0073:.009;o([[.014,.001,1,0],[.0138,.005,1,.25],[.0126,s,-.03,1],[.0104,s,-.33,1],[.0096,s-.001,-1,0]],i?B.metallo:B.plastica,i?8226963:4541782),o([[.0096,s-.001,-1,0],[.0084,.0051,-.77,.5],[.0053,.0033,-.24,1]],B.gomma,fu),e.tondo([0,.002,.055],[0,.00334,.055],.00545,B.gomma,1382687,12);for(let n of[-1,0,1]){let r=.018+n*.0075;e.scatola((.029-n*.002)*t,.0025,.0035,B.gomma,fu,0,.0068,r,0,0,0,95e-5)}}function wu(e,t,n){let r=[[-.294,.009,t+.013,t+.021],[-.29,.018,t+.017,t+.032],[-.276,.021,t+.031,.066],[-.264,.022,.061,.075],[-.258,.016,.067,.078]];e.corpo(r,B.plastica,du,{e:.52,lati:16});for(let r of[-1,1])e.corpo([[-.293,.004,t+.015,t+.025,r*.006],[-.288,.007,t+.021,t+.037,r*.01],[-.276,.0075,.054,.068,r*.013],[-.264,.006,.064,.076,r*.014],[-.259,.003,.071,.077,r*.013]],B.gomma,n,{e:.62,lati:12});for(let t of[0,1,2])e.scatola(.009,.0023,.0033,B.gomma,4673628,0,.057+t*.006,-.285+t*.006,-.78,0,0,8e-4)}function Tu(e,t){let n=[],r=[],i=[];for(let e=0;e<9;e++){let a=.262+e*.0034,o=[[a-.00155,t+.00645,0,.79,-.61],[a-36e-5,t+.00795,0,.86,-.51],[a+83e-5,t+.00795,0,.88,.48],[a+.00136,t+.00645,0,.49,.87]],s=n.length/3;for(let e of[-1,1])for(let[t,i,a,s,c]of o)n.push(.006*e,i,t),r.push(a,s,c);for(let e=0;e<3;e++)i.push(s+e,s+e+1,s+e+4,s+e+4,s+e+1,s+e+5);i.push(s,s+2,s+1,s,s+3,s+2,s+4,s+5,s+6,s+4,s+6,s+7)}e.aggiungi(n,r,i,B.metallo,4475991)}const{PI:Eu,cos:ed,sin:td}=Math,nd=1382428,rd=0xc2c8ce,id=526860,ad=e=>e*.001;function od(e,t,n,r,i,a=null,o=!1){let s=[],c=[],l=[],u=[];for(let[e,r]of t){let t=[];for(let i=0;i<(e?n:1);i++){let o=2*Eu*i/n,[l,u]=a?a(e,r,o):[e,r];t.push(s.length/3),s.push(ad(l*td(o)),ad(u),ad(l*ed(o))),c.push(0,0,0)}u.push(t)}for(let e=1;e<u.length+Number(o);e++){let t=u[e-1],r=u[e%u.length];for(let e=0;e<n;e++){let n=t[e%t.length],i=t[(e+1)%t.length],a=r[e%r.length],o=r[(e+1)%r.length];n!==i&&l.push(n,i,a),a!==o&&l.push(i,o,a)}}Cl(s,c,l),e.aggiungi(s,c,l,r,i)}function sd(e,t){let n=[];for(let r=0;r<e.length-1;r++){let i=[-1,0,1,2].map(t=>e[Math.min(e.length-1,Math.max(0,r+t))]);for(let e=0;e<t;e++){let r=e/t;n.push([0,1].map(e=>{let[t,n,a,o]=i.map(t=>t[e]);return n+.5*r*(a-t+r*(2*t-5*n+4*a-o+r*(3*(n-a)+o-t)))}))}}return[...n,e.at(-1)]}function cd(e,t,n,{giro:r=0,raggio:i,alto:a=.13,colmo:o=0,posa:s=(e,t)=>[e,t],strato:c,tinta:l}){let u=[];for(let[e,n]of t.entries()){let r=t[e+1];if(!r){u.push(n);break}let a=Math.max(1,Math.ceil(Math.abs(s(...n)[0]-s(...r)[0])/Math.sqrt(.8*i(s(...n)[1]))));for(let e=0;e<a;e++)u.push([n[0]+(r[0]-n[0])*e/a,n[1]+(r[1]-n[1])*e/a])}let d=[],f=[],p=[],m=o?[-1,0,1]:[-1,1],h=m.length,g=(e,t)=>{let n=t[0]-e[0],r=t[1]-e[1],i=Math.hypot(n,r);return[n/i,r/i]};for(let[e,t]of u.entries()){let c=g(u[Math.max(0,e-1)],u[Math.max(1,e)]),l=e<u.length-1?g(t,u[e+1]):c,_=-c[1]-l[1],v=c[0]+l[0],y=Math.hypot(_,v),b=Math.min(1.6,2/y);_*=b/y,v*=b/y;for(let e of m){let[c,l]=s(t[0]+e*_*n/2,t[1]+e*v*n/2),u=i(l),p=r+c/u,m=u+(e?a:a+o);d.push(ad(m*td(p)),ad(l),ad(m*ed(p))),f.push(td(p),0,ed(p))}if(e)for(let t=0;t<h-1;t++){let n=e*h+t,r=n-h;p.push(r,n,r+1,r+1,n,n+1)}}let _=e=>[0,1,2].map(t=>d[p[e]*3+t]),[v,y,b]=[_(0),_(1),_(2)],x=(y[1]-v[1])*(b[2]-v[2])-(y[2]-v[2])*(b[1]-v[1]),S=(y[0]-v[0])*(b[1]-v[1])-(y[1]-v[1])*(b[0]-v[0]);if(x*f[0]+S*f[2]<0)for(let e=0;e<p.length;e+=3)[p[e+1],p[e+2]]=[p[e+2],p[e+1]];o&&(f.fill(0),Cl(d,f,p)),e.aggiungi(d,f,p,c,l)}const ld=.24,ud={A:[[[0,0],[0,.7],[.24,1],[.38,1],[.62,.7],[.62,0]],[[0,.36],[.62,.36]]],B:[[[0,.5],[.42,.5],[.58,.64],[.58,.88],[.44,1],[0,1],[0,0],[.46,0],[.62,.14],[.62,.36],[.46,.5]]],C:[[[.62,.76],[.38,1],[.24,1],[0,.76],[0,.24],[.24,0],[.38,0],[.62,.24]]],D:[[[0,.5],[0,0],[.38,0],[.62,.24],[.62,.76],[.38,1],[0,1],[0,.5]]],E:[[[.56,0],[0,0],[0,1],[.56,1]],[[0,.5],[.48,.5]]],F:[[[0,0],[0,1],[.56,1]],[[0,.5],[.48,.5]]],G:[[[.62,.78],[.4,1],[.24,1],[0,.76],[0,.24],[.24,0],[.62,0],[.62,.46],[.34,.46]]],H:[[[0,0],[0,1]],[[.62,0],[.62,1]],[[0,.5],[.62,.5]]],I:[[[0,0],[0,1]]],L:[[[0,1],[0,0],[.54,0]]],M:[[[0,0],[0,1],[.4,.42],[.8,1],[.8,0]]],N:[[[0,0],[0,1],[.62,0],[.62,1]]],O:[[[.31,0],[ld,0],[0,ld],[0,.76],[ld,1],[.38,1],[.62,.76],[.62,ld],[.38,0],[.31,0]]],P:[[[0,0],[0,1],[.42,1],[.62,.82],[.62,.6],[.42,.42],[0,.42]]],R:[[[0,0],[0,1],[.42,1],[.62,.82],[.62,.62],[.42,.45],[0,.45]],[[.34,.45],[.62,0]]],S:[[[.6,.84],[.42,1],[.18,1],[0,.84],[0,.66],[.16,.52],[.46,.48],[.62,.34],[.62,.16],[.44,0],[.18,0],[0,.16]]],T:[[[0,1],[.62,1]],[[.31,1],[.31,0]]],U:[[[0,1],[0,.24],[.24,0],[.38,0],[.62,.24],[.62,1]]],V:[[[0,1],[.31,0],[.62,1]]],Z:[[[0,1],[.6,1],[0,0],[.6,0]]]};function dd(e,t,{da:n,corpo:r,giro:i,raggio:a,tinta:o}){let s=0;for(let c of t){let t=ud[c];for(let c of t??[])cd(e,c.map(([e,t])=>[s+e*r,t*r]),r*.2,{giro:i,raggio:a,strato:B.plastica,tinta:o,posa:(e,t)=>[t-r/2,n-e-t*.2]});s+=r*(t?Math.max(...t.flat().map(e=>e[0]))+(c===`L`?.27:.36):.5)}}const fd=e=>((e>>16)*.3+(e>>8&255)*.59+(e&255)*.11)/255,pd=(e,...t)=>t.sort((t,n)=>Math.abs(fd(n)-fd(e))-Math.abs(fd(t)-fd(e)))[0];function md(e,t,n,r,i,a){let o=[16,8,6][e.livello],s=n.telescopio?-543:-320,c=e=>e<-980?r+(e+1060)*.005:e<-700?r+.4+(i*.82-r-.4)*(e+980)/280:e<=s?i*(.82+(n.telescopio?.025:.18)*(e+700)/(s+700)):i,l=[-980,-700,s];n.telescopio&&l.push(-539);let u=/* @__PURE__ */ new Map,d=e.livello===2?[[-706,t.asta],[-694,t.c1],[-685,t.asta],[-635,t.c2],[-181,t.asta],[-171,t.c2],[-165,t.asta],[-115,t.c1],[-70,t.asta]]:[[-731,t.asta],[-725,t.c2],[-719,t.asta],[-653,t.c1],[-641,t.asta],[-617,t.c2],[-203,t.asta],[-197,t.c2],[-190,t.asta],[-122,t.c1],[-70,t.c2]];if(e.livello<2)for(let[e]of d)e>-1e3&&e<-80&&u.set(e,9);let f=-1060;for(let[t,n]of d)od(e,[f,...l.filter(e=>e>f+10&&e<t-10),t].map(e=>[1,e]),o,B.vernice,n,(e,t,n)=>{let r=t+(u.get(t)??0)*td(n);return[c(r),r]}),f=t;if(!e.livello){let r=pd(t.asta,t.c1,t.c2,0xf4f6f8,1382428);for(let t of[-Eu/2,Eu/2])dd(e,`SPIGOLO`,{da:-232,corpo:n.sottile?7.6:9.4,giro:t,raggio:c,tinta:r}),dd(e,a.toUpperCase(),{da:-752,corpo:6.2,giro:t,raggio:c,tinta:r});for(let t of[0,Eu])cd(e,[[0,n.telescopio?-512:-606],[0,-214]],1.1,{giro:t,raggio:c,strato:B.plastica,tinta:r})}if(!n.telescopio)return;if(e.livello===2){od(e,[[6,-568],[13,-562],[14,-527],[7,-518]],6,B.plastica,nd),e.corpo([[.012,.006,-.563,-.526],[.019,.005,-.562,-.525]],B.vernice,t.c2,{lati:8});return}let p=e.livello?8:24;if(od(e,[[6,-568],[10,-567],[13,-562],[14,-555],[14,-527],[12,-520],[7,-518]],p,B.plastica,nd),e.corpo([[.009,.006,-.563,-.526],[.014,.007,-.559,-.524],[.018,.006,-.535,-.524]],B.plastica,3290427,{lati:8}),e.entro(0,-.54,.017,Math.PI/2,0,0,()=>{e.corpo([[-.016,.005,-.004,.003],[-.008,.006,-.005,.005],[.009,.005,-.002,.003],[.023,.006,-.004,.004],[.025,.004,-.003,.002]],B.vernice,t.c2,{lati:8,e:.44})}),e.tondo([-.0079,-.53,.017],[.0079,-.53,.017],.0029,B.metallo,rd,8),od(e,[[10,-567],[11,-566],[12,-564],[11,-563]],p,B.gomma,3685444),!e.livello)for(let n=0;n<10;n++){let r=-574-n*5,i=n%5?.47:.95,a=n%5?.46:.88,o=c(r)+.25,s=[],l=[],u=[];for(let e=0;e<=4;e++){let t=a*(e/2-1);for(let e of[r,r+i])s.push(ad(o*td(t)),ad(e),ad(o*ed(t))),l.push(td(t),0,ed(t));if(e){let t=e*2;u.push(t-2,t,t-1,t,t+1,t-1)}}e.aggiungi(s,l,u,B.vernice,n%5?rd:t.c2)}}const hd={gara:[17,13,9],carbonio:[10,6.6,5],fresca:[13,10,9],pista:[12,8,7],bimbo:[15,11.5,7]},gd=[[16.5,-77],[13.8,-58],[16.2,-42],[14.3,-27],[17,-11],[15.2,4],[17.6,21],[16.3,41],[18.6,60],[22.2,74],[21.3,85]];function _d(e,t,n,r){let i=[22,10,8][e.livello],a=!e.livello,o=[[21.3,85],[19.6,88],[16,90.2]],s=sd([...gd.slice(0,-1),...o],e.sobrio?2:3);if(od(e,[[r-.7,-86],...a?s:[...gd,[16,90]],[0,91]],i,B.gomma,n.manico),e.livello===2){e.corpo([[.012,.011,.066,.082],[.0305,.008,.072,.087]],B.gomma,n.manico,{lati:8}),e.corpo([[-.012,.005,.089,.092],[-.003,.008,.089,.09425],[.03,.006,.083,.0865]],B.vernice,t.c2,{lati:8}),od(e,[[17.1,54],[19.1,58],[18.2,59.5]],i,B.vernice,t.c2);return}let c=n.telescopio?25:0;od(e,[[r-.5,-94-c],[r+2,-92-c],[11,-88],[16.7,-79],[16.1,-76]],i,B.plastica,nd),od(e,[[11,-88.5],[13.5,-86],[14.8,-82.5]],i,B.vernice,t.c2),od(e,[[17.1,54],[18.9,55.5],[19.1,58],[18.2,59.5]],i,B.vernice,t.c2);let[l,u,d]=hd[t.bastone]??hd.pista;if(e.corpo([[.012,.011,.066,.082],[.021,.0105,.069,.089],[.027,.0095,.072,.087]],B.gomma,n.manico,{lati:8}),a){e.corpo([[.024,.009,.071,.076],[.0305,.0085,.073,.076]],B.gomma,n.manico,{lati:6});for(let t of[-1,1])e.corpo([[.023,.0019,.074,.086,t*.008],[.0305,.0013,.074,.086,t*.0079]],B.gomma,n.manico,{lati:6})}if(e.corpo([[.024,.0078,.075,.086],[a?.0275:.0305,.0068,.075,.0845]],B.gomma,id,{lati:6,e:.33}),e.corpo([[-ad(l),.005,.087,.092],[-.003,ad(u),.087,.09425],[.015,ad(d),.086,.094],[.026,.009,.083,.09],[.0305,.008,.083,.0865]],B.vernice,t.c2,{lati:8,e:.5}),!a)return;e.entro(0,0,.005,0,0,0,()=>{od(e,[[5.2,93],[5.15,94.2],[4.4,94.25],[0,94.25]],12,B.gomma,id),od(e,[[3.5,94],[3.6,94.3],[2.8,94.7],[0,94.7]],10,B.metallo,rd),e.entro(0,.09467,0,0,-.5,0,()=>{e.corpo([[-.0025,42e-5,-2e-4,14e-5],[.0025,42e-5,-2e-4,14e-5]],B.gomma,id,{lati:6,e:.3})})});let f=e=>{let t=Math.max(1,s.findIndex(t=>t[1]>=e)),[n,r]=[s[t-1],s[t]];return n[0]+(r[0]-n[0])*(e-n[1])/(r[1]-n[1])},p=n.sottile?3159613:4410454;for(let n of[-1,1]){let r=s.map(e=>e[1]).filter(e=>e>-59&&e<52);r.splice(1,0,r[0]+.6,r[0]+2.2,r[0]+5),r.splice(-1,0,r.at(-1)-5,r.at(-1)-2.2,r.at(-1)-.6),r.sort((e,t)=>e-t);let i=[],a=[],o=[],c=r.length-1,l=[-1,-.93,-.35,.35,.93,1];for(let e=0;e<=c;e++){let t=r[e],s=(t-r[0])/(r[c]-r[0]),u=f(t),d=(5.4+3*s)*Math.sqrt(1.02-Math.abs(2*s-1)**5);for(let[r,s]of l.entries()){let f=n*Eu/2+s*d/u,p=u+(Math.abs(s)===1||!e||e===c?-.3:.45);if(i.push(ad(p*td(f)),ad(t),ad(p*ed(f))),a.push(0,0,0),e&&r){let e=i.length/3-1,t=l.length;o.push(e-t-1,e-t,e-1,e-t,e,e-1)}}}if(Cl(i,a,o),e.aggiungi(i,a,o,B.gomma,p),!e.sobrio)for(let r=0;r<9;r++){let i=-47+r*10.8,a=3.3+2.2*r/8;cd(e,[[-a,i-2.4],[0,i+1.6],[a,i-2.4]],2.6,{giro:n*Eu/2,raggio:f,alto:.42,colmo:.42,strato:B.gomma,tinta:r%4==0?t.c2:nd})}}cd(e,[[-9,66.5],[-4.6,72],[-2.6,69.8],[1.4,77],[4.6,71.6],[6,73.4],[9.6,66.5]],1.15,{giro:Eu,raggio:f,alto:.3,strato:B.vernice,tinta:t.c2})}const vd={pista:4,fresca:6,carbonio:3,bimbo:5};function yd(e,t,n,r){let i=!e.livello,a=e.livello===2,o=[16,10,6][e.livello],s=n.rotella*1e3,c=n.telescopio,l=t.bastone===`gara`,u=t.bastone===`bimbo`;if(od(e,i?[[r-.5,-1037],[7.6,-1035.5],[9.4,-1032],[10.4,-1024],[11,-1013],[10.4,-1003],[8.8,-990],[7.4,-980],[6.6,-973.5],[r-.6,-972]]:[[r-.5,-1036],[9.8,-1030],[11.5,-1013],[8.8,-990],[r-.35,-972]],o,B.plastica,nd),i){for(let t=0;t<8;t++)e.entro(0,0,0,0,t*Eu/4+Eu/8,0,()=>e.corpo([[.0062,.0011,-1.0315,-1.022],[.0104,.0011,-1.0305,-1.0225],[.0112,7e-4,-1.029,-1.0235]],B.plastica,2764340,{lati:6}));od(e,[[6.9,-983.5],[8.5,-982.5],[8.6,-979.5],[6.6,-978]],o,B.vernice,t.c2),od(e,[[8.9,-997],[10.3,-995],[10,-993],[8.9,-992]],o,B.gomma,3685443)}if(l){let n=(e,t,n)=>{let r=(e-9)/(s-9);return[e-r*(2.1*(1-ed(n))+1.4*(1-ed(3*n))),t+2.5*r*ed(n)]};if(!i){od(e,[[9,-1024],[s,-1008],[s*.92,-1005],[9,-1010]],a?8:16,B.plastica,t.c2,n);return}od(e,[[9,-1026],[12.5,-1022.5],[s-7,-1016.5],[s-2.2,-1010.2],[s-.5,-1008.6]],32,B.plastica,t.c2,n),od(e,[[s-.5,-1008.6],[s,-1007.4],[s-.3,-1006],[s-1.4,-1005.2]],32,B.gomma,nd,n),od(e,[[s-1.4,-1005.2],[s-3.4,-1005.8],[s-7.5,-1011]],32,B.plastica,t.c2,n),od(e,[[s-7.5,-1011],[13,-1015],[9,-1015.5]],32,B.gomma,nd,n);for(let t of[0,2*Eu/3,4*Eu/3])e.entro(0,-1.012,0,0,t,0,()=>{e.corpo([[.009,.003,0,.005],[.013,.002,.001,.006],[.019,.001,.002,.0035]],B.plastica,nd,{lati:6,tappi:!1})});return}let d=vd[t.bastone]??vd.pista,f=c?7:u?5:n.sottile?2:3,p=(e,t,n)=>{let r=(1-ed(d*n))/2;return[e-f*r,t+r*(c?3.2:1.4)]},m=c?3.6:3,h=s-(c?6.2:4.7);od(e,a?[[h,-1015],[s+m,-1014],[s+m,-1010],[h,-1009]]:i?[[h,-1013.6],[h+1.4,-1015.4],[s+.6,-1015.8],[s+m-.4,-1014.4],[s+m,-1012.2],[s+m-1.2,-1009.6],[s+.4,-1008.6],[h+.4,-1010]]:[[h,-1014],[s,-1016],[s+m,-1014],[s+m-.6,-1010],[s+.5,-1008.5],[h,-1009.5]],d*[[0,0,0,10,9,8,7][d],4,3][e.livello],B.plastica,u?t.c2:nd,p,!0);for(let r=0;r<d;r++){let a=r*2*Eu/d,o=c?.0077:u?.0045:.0053,l=ad(s),f=n.sottile?.0048:c?.003:.0012,p=[[.007,o,-.004,.005],[l*.59,o*.62,-.003,.0028,f],[l-.001,o,-.0031,.0029]];e.entro(0,-1.012,0,0,a,0,()=>{e.corpo(p,B.plastica,u?n.manico:r%2||n.sottile?t.c2:3159355,{e:.44,lati:8,tappi:!1}),i&&e.corpo([[.009,.0023,.001,.0058],[l*.59,.0016,.001,.0046,f],[l-.0035,.001,.001,.0035]],B.plastica,u||r%2==0&&!n.sottile?t.c2:nd,{lati:6,tappi:!1})})}}function bd(e,t){let n=[10,8,6][e.livello];od(e,e.livello?[[0,-1113],[1.6,-1111.5],[2.1,-1100],[4.6,-1082],[5.8,-1062],[t-.7,-1050]]:[[0,-1113],[1.6,-1111.5],[2.1,-1100],[2.2,-1095],[3.6,-1094],[4.6,-1082],[5.8,-1062],[5.6,-1053],[t-.7,-1050]],n,B.metallo,0xd2d6da),e.livello||(od(e,[[3.3,-1094],[4.3,-1093],[4.5,-1087],[4,-1086]],6,B.metallo,8620433),od(e,[[5,-1065],[6,-1063],[6.3,-1057],[5,-1056]],12,B.gomma,nd))}function xd(e,t,n,r=``){let i=n.sottile?4.2:4.9,a=n.r*1e3;md(e,t,n,i,a,r),_d(e,t,n,a),yd(e,t,n,i),bd(e,i)}const V=e=>{let t=Math.sin(e*127.1+311.7)*43758.5453;return t-Math.floor(t)},Sd=Math.PI*2,Cd={cresta:{forma:`gigante`,fianco:0xd9730a,c1:1316893,c2:0xf2701a,asta:0xf08a12,bastone:`gara`,dorso(e,t){e.fondo(`#141e2b`),e.livelli(-12,900,16,150,9,`rgba(255,255,255,.10)`,.6,1,2.6),e.creste(520,120,`#eef2f6`,1.3,1,-20),e.creste(500,118,`#f08a12`,1.3,1,-20),t.save(),t.beginPath(),t.rect(-e.W,-20,2*e.W,400),t.clip(),e.livelli(14,210,10,130,8,`rgba(60,20,0,.28)`,.8,2,2.2),t.restore(),e.scritta(`SPIGOLO`,250,50,`#141e2b`,{dx:-2}),e.scritta(`CRESTA GS`,690,26,`#eef2f6`,{dx:-14}),e.scritta(`180 · R 24`,1250,17,`#9fb0c2`,{dx:15,peso:700});for(let e of[-1,1])t.fillStyle=`#f08a12`,t.fillRect(e*28-1.4,640,2.8,640);e.creste(1430,95,`#eef2f6`,4.1,-1,e.L+20),e.creste(1452,95,`#f08a12`,4.1,-1,e.L+20),e.livelli(6,1640,8,100,8,`rgba(60,20,0,.25)`,.8,5,2),e.scritta(`SPIGOLO`,1615,38,`#141e2b`)},soletta(e,t){e.fondo(`#101317`),e.creste(560,160,`#f08a12`,2.2,1,-20),e.creste(585,150,`#eef2f6`,2.2,1,600),e.creste(612,150,`#101317`,2.2,1,900),e.scritta(`SPIGOLO`,1080,88,`#f08a12`,{giro:Math.PI/2,passo:6}),e.scritta(`GS`,330,92,`#101317`,{giro:Math.PI/2}),e.creste(1560,70,`#eef2f6`,4,-1,e.L+20)}},laguna:{forma:`tuttofare`,fianco:1213047,c1:1061180,c2:3133632,asta:0xdfe9ec,bastone:`pista`,dorso(e,t){e.sfuma([0,`#bff4ea`],[.2,`#38cfc0`],[.48,`#0f7f94`],[1,`#0a2c49`]);for(let t=0;t<30;t++){let n=40+t*58,r=[];for(let i=0;i<=18;i++){let a=i/18;r.push([-e.W+a*2*e.W,n+26*Math.sin(a*5.2+t*.9)+9*Math.sin(a*13+t*2.1)])}if(e.morbida(`rgba(255,255,255,${.28-.006*t})`,1.1,r),e.morbida(`rgba(3,40,66,${.12+.006*t})`,7,r.map(([e,t])=>[e,t+9])),t%3==0)for(let n=2;n<17;n+=1)V(n+t*7)>.45&&e.tondo(`rgba(255,255,255,.55)`,r[n][0],r[n][1]-2-7*V(n*t+2),.6+1.5*V(n*5+t))}e.tondo(`#fff6d2`,6,170,24),e.tondo(`rgba(255,246,210,.35)`,6,170,33,2),e.scritta(`LAGUNA`,640,40,`#ffffff`,{corsivo:!1,passo:9,dx:-4}),e.scritta(`84`,1250,46,`rgba(255,255,255,.9)`,{giro:0,corsivo:!1}),e.scritta(`SPIGOLO`,1520,24,`#bff4ea`,{passo:5})},soletta(e,t){e.fondo(`#0a2c49`);for(let t=0;t<13;t++){let n=60+t*142,r=[[-e.W-5,n+140]];for(let i=0;i<=12;i++)r.push([-e.W+i/12*2*e.W,n+34*Math.sin(i/12*5+t)]);r.push([e.W+5,n+140]),e.morbida([`#2fd0c0`,`#0f7f94`,`#eafffb`,`#0a2c49`][t%4],0,r,!0)}e.scritta(`LAGUNA`,900,84,`#ffffff`,{giro:Math.PI/2,corsivo:!1,passo:10})}},brace:{forma:`slalom`,fianco:0xb02510,c1:1513499,c2:0xffc31f,asta:0xc4200f,bastone:`gara`,dorso(e,t){e.sfuma([0,`#ffd24a`],[.1,`#ff7a1c`],[.24,`#d3200f`],[.42,`#4a0c0d`],[.58,`#17090b`],[.8,`#4a0c0d`],[1,`#ff4a1c`]);for(let t=0;t<900;t++){let n=V(t)**1.7,r=(t%4?n*.62:1-n*.3)*e.L,i=(V(t*3)-.5)*2*e.W,a=.4+2.6*V(t*7)**4;e.tondo([`#fff1b0`,`#ffc33a`,`#ff7a1c`,`#ff4326`][t%4],i,r,a)}for(let[t,n,r]of[[-22,0,`#ffd24a`],[-10,1,`#ff7a1c`],[4,2,`#fff1b0`],[18,3,`#ff4326`]])e.forma(r,[[t,330+70*n],[t+5,330+70*n],[t+14,900+40*n],[t+12.5,900+40*n]]);e.scritta(`BRACE`,215,56,`#1a0708`,{dx:0}),e.scritta(`SLALOM 165 · R 12,5`,1150,16,`#ffd24a`,{dx:18,peso:700}),e.scritta(`SPIGOLO`,1500,40,`#1a0708`)},soletta(e,t){e.fondo(`#c51d0e`);for(let t=0;t<9;t++)e.forma(t%2?`#ffd24a`:`#1a0708`,[[-e.W,130+t*190],[e.W,40+t*190],[e.W,70+t*190+t*5],[-e.W,160+t*190+t*5]]);e.scritta(`BRACE`,830,98,`#fff6da`,{giro:Math.PI/2})}},viola:{forma:`doppia`,fianco:0xffd23f,c1:2758224,c2:0xff5fa8,asta:0x9a62ff,bastone:`pista`,dorso(e,t){e.fondo(`#7a3ff2`);let n=[`#ffe066`,`#ff5fa8`,`#3ce0c4`,`#26124f`,`#ffffff`];for(let r=0;r<46;r++){let i=(V(r*3)-.5)*2*e.W,a=40+r*(e.L-60)/46+20*V(r),o=n[r%5],s=9+11*V(r*11);t.save(),t.translate(i,a),t.rotate(V(r*5)*Sd);let c=r%6;if(c===0)e.tondo(o,0,0,s);else if(c===1)e.forma(o,[[-s,s*.7],[s,s*.7],[0,-s]]);else if(c===2)e.linea(o,3.4,Array.from({length:9},(e,t)=>[-s*1.5+t*s*.38,(t%2?1:-1)*s*.3]));else if(c===3)e.tondo(o,0,0,s*.8,3.2);else if(c===4)for(let e=-2;e<=2;e++)for(let n=-2;n<=2;n++)(e+n)%2==0&&(t.fillStyle=o,t.fillRect(e*4.4,n*4.4,4.4,4.4));else for(let t=0;t<3;t++)e.linea(o,2.6,[[-s,-6+t*6],[s,-6+t*6]]);t.restore()}t.fillStyle=`#26124f`,t.fillRect(-e.W,640,2*e.W,470),e.scritta(`VIOLA`,700,30,`#ffe066`,{giro:0,corsivo:!1}),e.scritta(`174 · DOPPIA PUNTA`,1085,11,`#c9b2ff`,{giro:0,corsivo:!1,peso:700})},soletta(e,t){e.fondo(`#ff5fa8`);for(let t=0;t<24;t++)e.forma(t%2?`#26124f`:`#ffe066`,[[-e.W,t*150],[e.W,t*150-150],[e.W,t*150-105],[-e.W,t*150+45]]);t.fillStyle=`#ff5fa8`,t.fillRect(-e.W,520,2*e.W,700),e.scritta(`VIOLA`,870,112,`#26124f`,{giro:Math.PI/2,corsivo:!1}),e.scritta(`VIOLA`,870,112,`#ffe066`,{giro:Math.PI/2,corsivo:!1,contorno:2.2})}},cristallo:{forma:`pista`,fianco:0xdcefff,c1:0xe6eef5,c2:3117024,asta:0xe3edf5,bastone:`gara`,dorso(e,t){e.faccette([`#eaf6ff`,`#cfe8fb`,`#a9d5f5`,`#7fc0ec`,`#f8fdff`,`#bcdff7`,`#5da9df`],34,3,0,e.L,`rgba(255,255,255,.75)`);let n=t.createLinearGradient(0,0,0,e.L);n.addColorStop(0,`rgba(10,46,92,.0)`),n.addColorStop(.36,`rgba(10,46,92,.88)`),n.addColorStop(.66,`rgba(10,46,92,.88)`),n.addColorStop(1,`rgba(10,46,92,.0)`),t.fillStyle=n,t.fillRect(-e.W,0,2*e.W,e.L),e.scritta(`CRISTALLO`,300,38,`#0b2a52`,{passo:2}),e.scritta(`SPIGOLO`,640,20,`#cfe8fb`,{passo:6}),e.scritta(`168 · R 15`,1210,16,`#a9d5f5`,{dx:16,peso:700}),e.fiocco(`#ffffff`,0,1440,24,1.5)},soletta(e,t){e.faccette([`#0b2a52`,`#123d70`,`#1a5594`,`#0a2242`,`#2b78bf`],60,9,0,e.L,`rgba(160,215,255,.5)`),e.scritta(`CRISTALLO`,860,82,`#f4fbff`,{giro:Math.PI/2,passo:3})}},larice:{forma:`libero`,fianco:9067056,c1:1907223,c2:0xc58b45,asta:0xb98a55,bastone:`fresca`,dorso(e,t){e.legno(`#c9955c`,`#5a3216`,4,5),e.creste(1385,110,`rgba(48,26,12,.92)`,2.7,1,1760),e.creste(1500,100,`#a4672f`,.8,1,1760);for(let t=0;t<7;t++)e.abete(`rgba(48,26,12,.95)`,-54+t*18,1620+22*V(t),56+34*V(t*3));t.fillStyle=`#3a2010`,t.fillRect(-e.W,1620,2*e.W,240),e.tondo(`#e9c98f`,0,250,34),e.tondo(`#3a2010`,0,250,40,1.6),e.creste(300,0,`rgba(0,0,0,0)`,1),e.forma(`#3a2010`,[[-28,270],[-12,238],[-4,252],[9,226],[29,268],[18,279],[-17,279]]),e.scritta(`LARICE`,470,34,`#3a2010`,{corsivo:!1,passo:6});for(let t of[-1,1])e.linea(`#d9a441`,1.3,[[t*46,560],[t*41,900],[t*43,1300]]);e.scritta(`FUORIPISTA 104`,1180,13,`#3a2010`,{corsivo:!1,peso:700,passo:2})},soletta(e,t){e.fondo(`#7d2415`),e.creste(760,230,`#5b160b`,3.1,1,e.L+20),e.creste(1080,220,`#3b0e07`,.7,1,e.L+20),e.tondo(`#f0c069`,0,330,44);for(let t=0;t<6;t++)e.abete(`#1f0703`,-58+t*23,1560+30*V(t*5),130+60*V(t*3));t.fillStyle=`#1f0703`,t.fillRect(-e.W,1550,2*e.W,320),e.scritta(`LARICE`,1130,74,`#f0c069`,{giro:Math.PI/2,corsivo:!1,passo:10})}},fuorivia:{forma:`salita`,fianco:0xe5e2d8,c1:2830132,c2:0xc6e01f,asta:3225148,bastone:`fresca`,dorso(e,t){e.fondo(`#efece2`),e.livelli(-18,330,6,210,6.5,`rgba(120,86,48,.55)`,.55,1,2.2),e.livelli(30,1330,6,260,6.5,`rgba(120,86,48,.5)`,.55,4,2.1);for(let[t,n]of[[-18,330],[30,1330]])e.forma(`#3b2f22`,[[t-4,n+3],[t+4,n+3],[t,n-5]]);t.fillStyle=`rgba(74,138,190,.5)`,t.beginPath(),t.ellipse(22,800,16,40,.4,0,Sd),t.fill();let n=[];for(let e=0;e<=26;e++)n.push([26*Math.sin(e*1.15)*(1-e/60),1480-e*42]);e.linea(`#d8261b`,2.1,n,[6,4.5]);for(let t of[0,9,18,26])e.tondo(`#efece2`,...n[t],4.6),e.tondo(`#d8261b`,...n[t],4.6,1.8);e.scritta(`2741`,270,13,`#3b2f22`,{dx:14,giro:0,corsivo:!1,peso:700}),e.scritta(`FUORIVIA`,560,34,`#22262b`,{corsivo:!1,passo:3,dx:-6}),e.scritta(`169 · 2,6 KG IL PAIO`,1180,11,`#22262b`,{dx:20,corsivo:!1,peso:700,passo:1}),t.fillStyle=`#c6e01f`,t.fillRect(-e.W,0,2*e.W,66),t.fillRect(-e.W,e.L-74,2*e.W,80),t.fillStyle=`#22262b`;for(let e=-5;e<5;e++)e%2&&t.fillRect(e*13,66,13,6)},soletta(e,t){e.fondo(`#c6e01f`),e.livelli(0,480,20,520,26,`#22262b`,2.4,3,2.6),t.fillStyle=`#c6e01f`,t.fillRect(-e.W,690,2*e.W,560),e.scritta(`FUORIVIA`,970,84,`#22262b`,{giro:Math.PI/2,corsivo:!1,passo:2})}},folletto:{forma:`bimbo`,fianco:0xff5a5a,c1:0xf3f6fa,c2:0xe8332c,asta:3651312,bastone:`bimbo`,dorso(e,t){e.sfuma([0,`#37b6f0`],[.55,`#8fdcff`],[1,`#fff3c4`]);for(let t=0;t<34;t++)e.stella(t%3?`#ffffff`:`#ffe04a`,(V(t)-.5)*1.9*e.W,V(t*7)*e.L*.62,1.6+3*V(t*3),5,.45,t);let n=[0,235];e.forma(`#e8332c`,[[-30,n[1]-4],[4,n[1]-92],[15,n[1]-78],[30,n[1]-4]]),e.tondo(`#ffffff`,8,n[1]-90,9),e.tondo(`#ffd9b8`,0,n[1]+18,28);for(let t of[-1,1])e.forma(`#ffd9b8`,[[t*24,n[1]+6],[t*44,n[1]-6],[t*27,n[1]+24]]),e.tondo(`#23303c`,t*10,n[1]+13,3.6),e.tondo(`#ffffff`,t*10+1.2,n[1]+11.6,1.2),e.tondo(`#ff9d9d`,t*17,n[1]+25,4.4);t.fillStyle=`#ffffff`,t.beginPath(),t.ellipse(0,n[1]-3,33,8,0,0,Sd),t.fill(),e.morbida(`#c1382f`,2.6,[[-9,n[1]+28],[0,n[1]+37],[9,n[1]+28]]),e.tondo(`#ff8f70`,0,n[1]+20,4.4),e.scritta(`FOLLETTO`,420,28,`#ffffff`,{corsivo:!1,passo:1});for(let t=0;t<9;t++)e.forma(t%2?`#ffffff`:`#e8332c`,[[-e.W,800+t*26],[e.W,760+t*26],[e.W,786+t*26],[-e.W,826+t*26]]);for(let t=0;t<4;t++)e.abete(`#1f9a57`,-36+t*24,1130+t%2*16,66)},soletta(e,t){e.fondo(`#ffe04a`);for(let t=0;t<9;t++){let n=t%2?1:-1,r=110+t*125;e.tondo(`#e8332c`,n*17,r,12);for(let t=-1;t<3;t++)e.tondo(`#e8332c`,n*17+(t-.5)*8,r-19+Math.abs(t-.5)*4,4)}e.scritta(`FOLLETTO`,620,50,`#1668d0`,{giro:Math.PI/2,corsivo:!1})}},nuvola:{forma:`fresca`,fianco:0xffb7c9,c1:0xf4f0f6,c2:0xff8fb0,asta:0xf3e6ee,bastone:`fresca`,dorso(e,t){e.sfuma([0,`#2b3a80`],[.2,`#7a5fb8`],[.42,`#f08aa8`],[.62,`#ffc39a`],[1,`#fff1d6`]),e.tondo(`#fff7df`,18,215,27),e.tondo(`#47469a`,29,205,23);for(let t=0;t<40;t++)e.tondo(`rgba(255,255,255,.8)`,(V(t)-.5)*2*e.W,V(t*3)*420,.5+.9*V(t*5));for(let t=0;t<11;t++){let n=420+t*138,r=(V(t*3)-.5)*70,i=.75+.8*t/11;for(let[a,o]of[[7,`rgba(120,70,130,.22)`],[0,`rgba(255,${244-t*2},${250-t*4},.94)`]])for(let s=0;s<9;s++)e.tondo(o,r+(s-4)*13*i,n+a-10*i*Math.sin((s+1)/10*Math.PI)+4*V(s+t),(9+13*Math.sin((s+1)/10*Math.PI))*i)}e.scritta(`NUVOLA`,590,52,`#7a3f78`,{corsivo:!1,passo:3}),e.scritta(`117`,1290,34,`#b1557f`,{giro:0,corsivo:!1})},soletta(e,t){e.sfuma([0,`#ff8fb0`],[.5,`#ffb98f`],[1,`#5a58b5`]);for(let t=0;t<9;t++){let n=(V(t*7)-.5)*80,r=200+t*180,i=1+V(t);e.linea(`#2b2a5e`,3.4,[[n-20*i,r-8*i],[n-7*i,r-11*i],[n,r],[n+7*i,r-11*i],[n+20*i,r-8*i]])}e.scritta(`NUVOLA`,930,104,`#ffffff`,{giro:Math.PI/2,corsivo:!1,passo:4})}},nerofumo:{forma:`pista`,rigido:.9,denso:.78,fianco:1513756,c1:1184791,c2:3800991,asta:1447963,bastone:`carbonio`,dorso(e,t){e.foro(),t.fillStyle=`#0b0c0e`,t.fillRect(-e.W,0,2*e.W,60),e.linea(`#39ff9f`,1.8,[[-30,90],[-30,330],[-16,420],[-22,1500]]),e.linea(`#39ff9f`,1.8,[[-22,1500],[26,1620]]),e.forma(`#0b0c0e`,[[e.W,1360],[e.W,e.L],[-e.W,e.L],[-e.W,1560]]),e.scritta(`NEROFUMO`,322,36,`#eef2f5`,{corsivo:!1,passo:5,dx:8}),e.scritta(`168`,1530,30,`#39ff9f`,{giro:0,corsivo:!1,dx:12}),e.scritta(`CARBONIO · 74`,1190,12,`#aab3bb`,{dx:18,corsivo:!1,peso:700,passo:2})},soletta(e,t){e.fondo(`#0c0d10`),e.scritta(`NEROFUMO`,860,92,`#39ff9f`,{giro:Math.PI/2,corsivo:!1,passo:6,contorno:2.4});for(let t=0;t<7;t++)e.linea(`#39ff9f`,1.6,[[-e.W,70+t*13],[0,20+t*13],[e.W,70+t*13]])}}},wd={"t-cresta":{forma:`ognidove`,fianco:0xb9640a,c1:1382428,c2:0xf08a12,scarpa:5917244,dorso(e,t){e.fondo(`#16212e`),e.livelli(70,850,24,330,14,`rgba(255,255,255,.08)`,1,2,1.3),e.tondo(`#f08a12`,0,330,108),t.save(),t.beginPath(),t.arc(0,330,108,0,Sd),t.clip(),e.livelli(0,330,14,200,13,`rgba(70,20,0,.25)`,1.3,1,1.1),t.restore(),e.creste(500,190,`#eef2f6`,1.7,1,520),e.creste(530,165,`#9db0c4`,.4,1,560),e.creste(565,150,`#16212e`,1.7,1,700),e.scritta(`SPIGOLO`,830,92,`#eef2f6`,{dx:-34}),e.scritta(`CRESTA 156`,860,30,`#f08a12`,{dx:48}),e.creste(1220,150,`#f08a12`,2.4,-1,e.L+20),e.creste(1290,140,`#eef2f6`,3.4,-1,e.L+20)},soletta(e,t){e.fondo(`#0f1318`),e.creste(470,260,`#f08a12`,.9,1,-20),e.creste(520,250,`#eef2f6`,.9,1,560),e.creste(570,250,`#0f1318`,.9,1,900),e.scritta(`SPIGOLO`,930,200,`#f08a12`,{giro:Math.PI/2}),e.creste(1380,100,`#eef2f6`,3.4,-1,e.L+20)}},"t-larice":{forma:`direzionale`,fianco:8014372,c1:2760986,c2:0xb9793a,scarpa:8016434,dorso(e,t){e.legno(`#c48e54`,`#532c12`,11,6),t.fillStyle=`#2f1a0d`,t.fillRect(-e.W,1130,2*e.W,600),e.creste(1130,170,`#2f1a0d`,1.1,1,1200);for(let t=0;t<9;t++)e.abete(`#2f1a0d`,-128+t*32,1090+20*V(t),120+70*V(t*3));e.tondo(`#efd3a0`,0,360,84),e.tondo(`#2f1a0d`,0,360,95,3),e.forma(`#2f1a0d`,[[-20,420],[-16,372],[-34,350],[-14,356],[-10,330],[10,330],[14,356],[34,350],[16,372],[20,420],[0,432]]);for(let t of[-1,1])e.morbida(`#2f1a0d`,7,[[t*8,334],[t*26,306],[t*20,284],[t*30,268]]),e.morbida(`#2f1a0d`,5,[[t*20,312],[t*44,302],[t*50,284]]);e.scritta(`LARICE`,780,74,`#2f1a0d`,{corsivo:!1,passo:16,dx:-40}),e.scritta(`161 FUORIPISTA`,780,24,`#2f1a0d`,{corsivo:!1,peso:700,passo:5,dx:28})},soletta(e,t){e.fondo(`#22423a`),e.creste(620,330,`#2f5a4d`,2,1,e.L+20),e.creste(860,300,`#1a332c`,.6,1,e.L+20),e.tondo(`#efd3a0`,40,300,66);for(let t=0;t<7;t++)e.abete(`#0f211c`,-135+t*45,1330+40*V(t*5),260+120*V(t*3));e.scritta(`LARICE`,860,150,`#efd3a0`,{giro:Math.PI/2,corsivo:!1,passo:14})}},"t-lampo":{forma:`lamina`,fianco:0xc8ced5,c1:1053205,c2:0xe0231c,scarpa:2369582,dorso(e,t){e.sfuma([0,`#f2f5f8`],[.5,`#c3cad2`],[1,`#eef1f5`]);for(let t=0;t<9;t++)e.forma([`#e0231c`,`#101215`,`#e0231c`][t%3],[[-e.W,420+t*58],[e.W,120+t*58],[e.W,120+t*58+46-t*5],[-e.W,420+t*58+46-t*5]]);e.forma(`#e0231c`,[[-e.W,1300],[e.W,1130],[e.W,e.L+20],[-e.W,e.L+20]]),e.forma(`#ffffff`,[[24,1240],[-48,1420],[-4,1412],[-30,1560],[56,1360],[8,1370]]),e.scritta(`LAMPO`,1010,104,`#101215`,{dx:-14}),e.scritta(`CARVING 163 · R 13`,1e3,22,`#e0231c`,{dx:62})},soletta(e,t){e.fondo(`#e0231c`),e.forma(`#ffffff`,[[40,200],[-100,780],[-10,740],[-70,1300],[110,620],[20,660]]),e.scritta(`LAMPO`,1330,76,`#101215`,{giro:Math.PI,corsivo:!0})}},"t-gomma":{forma:`parco`,fianco:3135171,c1:2101818,c2:0xffe14a,scarpa:0xe9e4dc,dorso(e,t){e.fondo(`#ff79b8`);for(let t=0;t<26;t++){let n=(V(t*3)-.5)*280,r=t*60,i=16+38*V(t*7);e.tondo([`#ff9dcb`,`#ff5da6`,`#ffc1de`][t%3],n,r,i),e.tondo(`rgba(255,255,255,.75)`,n-i*.35,r-i*.4,i*.16)}let n=(n,r,i,a,o)=>{e.tondo(`#20123a`,n,r,i+5),e.tondo(a,n,r,i);for(let t=0;t<3;t++)e.forma(`#20123a`,[[n-i*.5+t*i*.5-7,r-i*.9],[n-i*.5+t*i*.5+7,r-i*.9],[n-i*.5+t*i*.5,r-i*1.35]]);for(let t=0;t<o;t++){let a=n+(t-(o-1)/2)*i*.62;e.tondo(`#ffffff`,a,r-i*.18,i*.27),e.tondo(`#20123a`,a+2,r-i*.14,i*.12)}t.fillStyle=`#20123a`,t.beginPath(),t.arc(n,r+i*.22,i*.5,0,Math.PI),t.fill();for(let t=0;t<4;t++)e.forma(`#ffffff`,[[n-i*.42+t*i*.22,r+i*.22],[n-i*.22+t*i*.22,r+i*.22],[n-i*.32+t*i*.22,r+i*.42]])};n(-8,250,92,`#2fd6c3`,2),n(58,640,50,`#ffe14a`,1),n(-62,900,56,`#8b5cff`,3),n(12,1290,88,`#ff9a3c`,1),e.scritta(`GOMMA`,770,72,`#20123a`,{giro:0,corsivo:!1,contorno:11}),e.scritta(`GOMMA`,770,72,`#ffffff`,{giro:0,corsivo:!1})},soletta(e,t){e.fondo(`#ffe14a`);for(let e=0;e<20;e++)for(let n=-3;n<4;n++)(n+e)%2&&(t.fillStyle=`#20123a`,t.fillRect(n*48,e*80,48,80));e.tondo(`#ff79b8`,0,760,128),e.scritta(`GOMMA`,760,80,`#ffffff`,{giro:0,corsivo:!1})}},"t-fiocco":{forma:`pesce`,fianco:0xf0f6fb,c1:0xe9eff4,c2:4161488,scarpa:0xc7d2dc,dorso(e,t){e.sfuma([0,`#0b1d44`],[.45,`#1f58a6`],[.8,`#a9d6f2`],[1,`#ffffff`]);for(let[t,n]of[[128,3],[92,1.6]])e.fiocco(t>100?`#ffffff`:`#8fd0ff`,0,330,t,n);e.tondo(`rgba(255,255,255,.35)`,0,330,136,1.4);for(let t=0;t<60;t++){let n=480+t*17,r=2+9*V(t*3);t%3?e.tondo(`rgba(255,255,255,.7)`,(V(t)-.5)*300,n,r*.28):e.fiocco(`rgba(255,255,255,.75)`,(V(t)-.5)*290,n,r+4,.9)}e.scritta(`FIOCCO`,860,78,`#ffffff`,{corsivo:!1,passo:6}),e.scritta(`146 PER LA FRESCA`,1290,20,`#1f58a6`,{giro:0,corsivo:!1,peso:700})},soletta(e,t){e.fondo(`#e9f4fc`),e.fiocco(`#1f58a6`,0,360,150,8),e.scritta(`FIOCCO`,960,140,`#0b1d44`,{giro:Math.PI/2,corsivo:!1,passo:6})}},"t-marmotta":{forma:`bimba`,fianco:4569178,c1:0xf5f1e6,c2:4569178,scarpa:3895216,dorso(e,t){e.sfuma([0,`#9fe0ff`],[.5,`#e3f7ff`],[.52,`#8fd05a`],[1,`#3f9a45`]),e.tondo(`#8a5a33`,0,300,92);for(let t of[-1,1])e.tondo(`#8a5a33`,t*66,226,24),e.tondo(`#e2b58a`,t*66,226,13);t.fillStyle=`#e2b58a`,t.beginPath(),t.ellipse(0,334,56,46,0,0,Sd),t.fill();for(let t of[-1,1])e.tondo(`#23180f`,t*34,282,11),e.tondo(`#ffffff`,t*34+4,278,4);t.fillStyle=`#3a2416`,t.beginPath(),t.ellipse(0,312,15,10,0,0,Sd),t.fill(),t.fillStyle=`#ffffff`,t.fillRect(-12,340,11,20),t.fillRect(1,340,11,20),e.morbida(`#3a2416`,4,[[-24,334],[-10,344],[0,334],[10,344],[24,334]]);for(let t=0;t<26;t++){let n=(V(t)-.5)*240,r=700+560*V(t*3);for(let i=0;i<5;i++)e.tondo([`#ffffff`,`#ffd84a`,`#ff8fb0`][t%3],n+6*Math.sin(i*1.257),r+6*Math.cos(i*1.257),4);e.tondo(`#ff9a1f`,n,r,3)}e.scritta(`MARMOTTA`,570,48,`#2b6a35`,{giro:0,corsivo:!1})},soletta(e,t){e.fondo(`#45b85a`);for(let t=0;t<8;t++)e.stella(t%2?`#ffffff`:`#ffe04a`,t%2?60:-60,110+t*155,34);e.scritta(`MARMOTTA`,640,92,`#ffffff`,{giro:Math.PI/2,corsivo:!1})}},"t-notturna":{forma:`mista`,fianco:1054246,c1:921880,c2:6287552,scarpa:2106412,dorso(e,t){e.sfuma([0,`#050816`],[.5,`#0c1838`],[1,`#132449`]);for(let t=0;t<260;t++)e.tondo(`rgba(255,255,255,${.3+.7*V(t*9)})`,(V(t)-.5)*300,V(t*3)*1150,.5+1.5*V(t*7)**4);for(let[e,n,r]of[[`95,240,192`,300,.3],[`120,120,255`,430,1.7],[`95,240,192`,560,3.1]])for(let i=0;i<90;i++){let a=-150+i*3.4,o=n+60*Math.sin(i*.05+r)+18*Math.sin(i*.19+r),s=90+90*Math.abs(Math.sin(i*.11+r)),c=t.createLinearGradient(0,o-s,0,o);c.addColorStop(0,`rgba(${e},0)`),c.addColorStop(.8,`rgba(${e},.55)`),c.addColorStop(1,`rgba(${e},0)`),t.fillStyle=c,t.fillRect(a,o-s,3.6,s)}e.creste(1130,210,`#25396b`,2.2,1,e.L+20),e.creste(1230,170,`#0a1022`,.7,1,e.L+20);for(let n=0;n<46;n++){let r=(V(n)-.5)*210,i=1330+90*V(n*5);e.tondo(`rgba(255,190,90,.28)`,r,i,6),t.fillStyle=`#ffd98a`,t.fillRect(r-1.4,i-1.4,2.8,2.8)}e.scritta(`NOTTURNA`,860,66,`#ffffff`,{corsivo:!1,passo:10,dx:-46,contorno:1.6}),e.scritta(`157`,1470,34,`#5ff0c0`,{giro:0,corsivo:!1})},soletta(e,t){e.fondo(`#5ff0c0`),e.tondo(`#0c1838`,0,400,118),e.tondo(`#5ff0c0`,44,366,96),e.scritta(`NOTTURNA`,960,124,`#0c1838`,{giro:Math.PI/2,corsivo:!1,passo:4})}}},Td=e=>fl[Cd[e]?.forma??`gigante`],Ed=e=>hl[wd[e]?.forma??`ognidove`],ef=(e=0,t=0,n=0)=>new P(e,t,n),tf=(e,t,n)=>Math.min(n,Math.max(t,e)),nf=(e,t,n)=>{let r=tf((n-e)/(t-e),0,1);return r*r*(3-2*r)};ef(0,.186,.048),ef(0,.118,.052);function rf(e,t,{quadro:n=[.86,.6],rilievo:r=null,da:i=0}={}){let a=e.length,o=(t,n)=>{t=tf(t+i,0,a-1);let r=Math.min(a-2,Math.floor(t)),o=t-r,s=t=>e[tf(t,0,a-1)][n]??0,c=s(r-1),l=s(r),u=s(r+1),d=s(r+2);return l+.5*o*(u-c+o*(2*c-5*l+4*u-d+o*(3*(l-u)+d-c)))},s=(e,t)=>Math.sign(e)*Math.abs(e)**t,c=/* @__PURE__ */ new Map,l=e=>{let t=c.get(e);return t||(c.size>400&&c.clear(),c.set(e,t=[0,1,2,3,4,5,6].map(t=>o(e,t)))),t},u=(e,r)=>{let[i,a,o,c,u,d,f]=l(e),p=Math.sin(r),m=Math.cos(r),h=s(p,p>0?n[0]:n[1]),g=1-d*Math.max(0,h)**1.6;return ef(t*(s(m,p>0?.92:.66)*u*g+f),(i+o)/2+(i-o)/2*h,(a+c)/2+(a-c)/2*h)},d=(e,n)=>{let r=.02,o=tf(e,r-i,a-1-r-i),s=u(o+r,n).sub(u(o-r,n)),c=u(o,n+r).sub(u(o,n-r)),l=s.cross(c).multiplyScalar(-t);return l.lengthSq()<1e-16?ef(0,0,-1):l.normalize()},f=(e,t,n=0)=>u(e,t).addScaledVector(d(e,t),n+(r?r(e,t):0));return f.normale=d,f.fine=a-1-i,f.capo=-i,f.qui=(e,t,n=0)=>{let r=d(e,t),i=f(e,t,n),a=f(e,t+.03).sub(f(e,t-.03));return{p:i,n:r,a:a.addScaledVector(r,-a.dot(r)).normalize()}},f}function af(e,t,n,r,i,a,o,s,{orlo:c=.006,chiusi:l=[1,1,1,1],gonfio:u=0,uv:d=null,tutto:f=!1,rovescio:p=!1,fondo:m=-8e-4}={}){let h=e.densita??[1,.62,.4][e.livello];r=Math.max(2,Math.round(r*h)),i=Math.max(2,Math.round(i*h));let g=[],_=[],v=[],y=[],b=[],x=i+1,S=[];for(let e=0;e<=r;e++)for(let a=0;a<=i;a++){let[o,s]=n(e/r,a/i);S.push([o,s,t(o,s)])}let C=(e,t)=>S[e*x+t][2],w=Array.from({length:i+1},()=>0),T=[],E=[];for(let e=0;e<=r;e++){let t=0;for(let n=0;n<=i;n++)e&&(w[n]+=C(e,n).distanceTo(C(e-1,n))),n&&(t+=C(e,n).distanceTo(C(e,n-1))),T.push(w[n]),E.push(t)}for(let e=0;e<=r;e++)for(let n=0;n<=i;n++){let o=e*x+n,[s,p]=S[o],h=Math.min(l[0]?T[o]:9,l[1]?w[n]-T[o]:9,l[2]?E[o]:9,l[3]?E[e*x+i]-E[o]:9),b=tf(h/c,0,1),C=t(s,p,m+((typeof a==`function`?a(e/r,n/i):a)-m)*Math.sqrt(1-(1-b)**2)+u*nf(0,.018,h));g.push(C.x,C.y,C.z),_.push(0,0,0),d?v.push(...d(e/r,n/i)):v.push(T[o],E[o]),y.push(f?0:1-tf(h/.0125,0,1))}for(let e=0;e<r;e++)for(let t=0;t<i;t++){let n=e*x+t,r=n+1,i=n+x,a=i+1;b.push(n,r,i,r,a,i)}{let e=(r>>1)*x+(i>>1),n=e=>ef(g[e*3],g[e*3+1],g[e*3+2]);if(n(e+1).sub(n(e)).cross(n(e+x).sub(n(e))).dot(t.normale(S[e][0],S[e][1]))*(p?-1:1)<0)for(let e=0;e<b.length;e+=3)[b[e+1],b[e+2]]=[b[e+2],b[e+1]]}if(Cl(g,_,b),C(0,0).distanceTo(C(0,i))<1e-5&&C(r,0).distanceTo(C(r,i))<1e-5)for(let e=0;e<=r;e++)for(let t=0;t<3;t++){let n=e*x*3+t,r=n+i*3;_[n]=_[r]=_[n]+_[r]}return e.aggiungi(g,_,b,o,s,v,y)}const of={"s-cresta":{rigido:.75,kg:3.9,nome:`Cresta`,guscio:0xeef1f4,gambale:0xef7d14,scuro:1777703,acceso:0xef7d14,leva:0xc9ced4,ganci:[2,2],scritta:[`SPIGOLO`,`#17222f`],fascia:1382428,inserto:0xaab2ba},"s-brace":{rigido:.95,kg:4.6,nome:`Brace`,guscio:0xb5160f,gambale:0xc4190f,scuro:1118741,acceso:0xffc31f,leva:0xe2e5e8,ganci:[2,2],gara:!0,scritta:[`BRACE 140`,`#ffd24a`],fascia:1118741,scarpetta:4869975,linguetta:0xd9d3c6},"s-laguna":{rigido:.65,kg:3.6,nome:`Laguna`,guscio:1061180,gambale:1684904,scuro:924450,acceso:0xeafffb,leva:3133632,ganci:[2,1],linguettone:3133632,scritta:[`LAGUNA`,`#0a2c49`],fascia:924450,cammina:!0},"s-fuorivia":{rigido:.55,kg:2.4,nome:`Fuorivia`,guscio:0xc6e01f,gambale:2830132,scuro:1777186,acceso:0xc6e01f,leva:0xb8bec4,ganci:[1,1],nervi:!0,scritta:[`FUORIVIA`,`#1b1e22`,`#c6e01f`],inserto:2830132,fascia:3817543,cammina:!0,pin:!0},"s-folletto":{rigido:.35,kg:2.2,nome:`Folletto`,guscio:3651312,gambale:0xffe04a,scuro:1468624,acceso:0xe8332c,leva:0xe8332c,ganci:[0,2],tondo:!0,scritta:[`FOLLETTO`,`#e8332c`],inserto:2068432,fascia:0xe8332c}},sf={"m-duna":{rigido:.55,kg:2,nome:`Duna`,tela:0xa98a63,pelle:7031343,scuro:2827293,suola:0xd9c7a4,lacci:0xf0e6d2,imbottito:3813416,scritta:[`DUNA`,`#f0e6d2`]},"m-notte":{rigido:.8,kg:2.1,nome:`Notte`,tela:2303790,pelle:1316635,scuro:855826,suola:6287552,rotella:[6287552],imbottito:3159615,scritta:[`NOTTE`,`#5ff0c0`],lucida:!0},"m-gomma":{rigido:.4,kg:1.9,nome:`Gomma`,tela:0xf1ece4,pelle:0xff79b8,scuro:2101818,suola:3135171,rotella:[0xffe14a,3135171],imbottito:2101818,scritta:[`GOMMA`,`#20123a`],alti:!0},"m-larice":{rigido:.65,kg:2.4,nome:`Larice`,tela:8211238,pelle:5517338,scuro:2759184,suola:1840914,lacci:0xd8a441,imbottito:0xd9c9ad,scritta:[`LARICE`,`#e9c98f`],cuoio:!0},"m-ghiaccio":{rigido:.6,kg:1.8,nome:`Ghiaccio`,tela:9417935,pelle:0xe9f2f8,scuro:1848656,suola:0xf4f8fb,lacci:1848656,rotella:[0xe0442a],imbottito:0xe9f2f8,scritta:[`GHIACCIO`,`#1c3550`]}},cf=[[.041,-.1715,.031,-.1715,.004,0],[.052,-.168,.025,-.168,.0225,.1],[.07,-.157,.022,-.16,.0405,.14],[.086,-.13,.02,-.132,.0512,.2],[.1,-.096,.02,-.092,.0538,.28],[.121,-.06,.02,-.046,.0505,.32],[.145,-.033,.02,.012,.0468,.28],[.164,-.017,.021,.072,.0458,.2],[.179,-.01,.036,.114,.0468,.12],[.191,-.008,.077,.127,.0482,.05],[.204,-.009,.128,.123,.0498,0],[.222,-.012,.18,.121,.0528,0],[.25,-.017,.222,.1235,.0568,0],[.285,-.022,.25,.126,.0598,0],[.306,-.0245,.268,.127,.0605,0]];function lf(e){return rf(cf.map((e,t)=>[...e.slice(0,6),-.0045*Math.max(0,(4-t)/4)]),e,{quadro:[.88,.52],rilievo:(e,t)=>{let n=Math.max(0,Math.sin(t))**.5,r=(t,n)=>Math.exp(-(((e-t)/n)**2));return n*(-.0026*r(2.5,.42)+.0014*r(3.4,.4)-.003*r(6.2,.6)+.0016*r(7.6,.45))+9e-4*Math.sin(e*7.3+t*2)*Math.sin(t*3+e)},da:1})}const uf=2633271,df=856085,ff=4278353,pf=Math.PI,mf=[-1,1];function hf(e,t,n){let r=!e.livello,i=e.livello===2;for(let n of[-.103,.067])e.scatola(.129,.009,.033,B.plastica,t,0,.009,n,0,0,0,.003);for(let a of mf)e.corpo([[-.127,.003,.009,.038,.061],[-.117,.005,.006,.064,.064],[-.101,.005,.003,.063,.064],[-.078,.005,.003,.036,.063],[-.023,.006,.002,.029,.059],[.019,.005,.002,.046,.06],[.052,.005,.003,.086,.064],[.068,.005,.003,.11,.065],[.083,.004,.006,.112,.064],[.108,.003,.009,.066,.056]].map(([e,t,n,r,i])=>[e,t,n,r,a*i]),B.plastica,t,{e:.24,lati:r?12:8}),i||(e.corpo([[-.064,8e-4,.015,.021,.067*a],[-.015,.0018,.011,.021,.065*a],[.018,.0018,.016,.034,.063*a],[.064,.0018,.059,.089,.07*a],[.08,8e-4,.079,.102,.069*a]],B.vernice,n,{e:.38,lati:8}),ep(e,.06,.03,.026,a,.009,.006),au(e,a*.065,.03,.026,.0066,.0032,0,-a*pf/2))}const gf={ognidove:[4.3,.34,.48,0,0],direzionale:[4.48,.35,.43,.24,0],lamina:[4.6,.18,.26,0,0],parco:[3.95,.49,.59,0,.28],pesce:[4.22,.44,.34,-.24,.19],bimba:[3.58,.55,.57,0,0],mista:[4.14,.28,.45,0,.13]},_f=new Map(Object.values(wd).map(({c2:e,forma:t})=>[e,t]));function vf(e,t,n,r,i){let a=(e,n,r=0)=>{let i=t(e,n,r),a=Math.min(1,Math.max(0,(i.y-.158)/.054));return i.z+=(.012+.006*Math.abs(Math.cos(n)))*a*a*(3-2*a),i};a.normale=t.normale,a.qui=t.qui;let o=e.livello,s=!o,c=i?`bimba`:_f.get(r)??`ognidove`,l=c===`lamina`,u=c===`parco`||c===`bimba`,[d,f,p,m,h]=gf[c]??gf.ognidove,g=(e,t)=>{let n=2*t-1,r=(.92-.09*e)*Math.sqrt(1-p*e**6),i=f*n*n-m*n+h*(1-n*n)**6*e**5;return[8.05+e*(d-i),pf*1.5+r*n]},_=o===2?[0,.16,.53,.85,1]:o===1?[0,.16,.21,.35,.4,.48,.54,.69,.74,.87,1]:[0,.08,.16,.21,.29,.35,.4,.48,.54,.61,.69,.74,.81,.9,.967,1],v=o===2?3:o===1?4:6,y=2*v+1,b=[],x=[],S=[],C=/* @__PURE__ */ new Map,w=_.length,T=(e,t)=>{let n=_[e],r=Math.abs(t),i=n===.16||n===.4||n===.48||n===.74?.09:0,c=(l?.275:.225)+n*.07+i,d=(u?.68:.62)-n*.06-i,f=(s?[0,.135,c,d,.755,.91,1]:o===1?[0,c,d,.855,1]:[0,.31,.73,1])[r],p=g(n,.5+.5*f*Math.sign(t)),m=r===0?.003:r===v-1?.0019:0,h=r===v||e===0||e===w-1?.0014:0,y=.0052+.0018*n;b.push(...a(...p,.014+m-h).toArray()),x.push(...a(...p,y+h).toArray())};for(let e=0;e<w;e++)for(let t=-v;t<=v;t++)T(e,t);let E=(e,t)=>{C.delete(t*y*w+e)||C.set(e*y*w+t,[e,t])};for(let e=0;e<w-1;e++)for(let t=0;t<y-1;t++){let n=_[e],r=Math.abs(t+.5-v);if(o<2&&r===(s?2.5:1.5)&&(n>=.16&&n<.4||n>=.48&&n<.74))continue;let i=e*y+t,a=i+1,c=a+y,l=i+y;S.push(i,a,l,a,c,l),E(i,a),E(a,c),E(c,l),E(l,i)}let D=(t,n,r,i)=>{let a=Array(t.length).fill(0);Cl(t,a,n),e.aggiungi(t,a,n,r,i)};D(b,S,B.plastica,n),D(x,[...S].reverse(),B.gomma,uf);let O=[],ee=[];for(let[e,t]of C.values()){let n=O.length/3;for(let n of[t,e])for(let e of[b,x])O.push(e[3*n],e[3*n+1],e[3*n+2]);ee.push(n,n+2,n+1,n+1,n+2,n+3)}D(O,ee,B.vernice,r),af(e,a,(e,t)=>g(.805+.125*e,.18+.64*t),4,14,.018,B.vernice,r,{orlo:.003,fondo:.0125}),e.sopra(a.qui(8.92,pf*1.5,.015),()=>{e.scatola(.025,.008,.043,B.gomma,df,0,.0015,0,0,0,0,.002),e.scatola(.018,.006,.028,B.vernice,r,0,.007,.002,0,0,0,.002),o!==2&&(e.tondo([-.013,.009,.001],[.013,.009,.001],.003,B.metallo,0xb9c3cf,10),e.entro(0,.011,.006,-.19,0,0,()=>{if(e.scatola(.013,.005,.024,B.plastica,uf,0,0,0,0,0,0,.001),s)for(let t of[.001,.005,.009])e.scatola(.009,.0016,.0016,B.gomma,ff,0,.0027,t)}))})}function yf(e,t){let n=e=>{let n=Math.max(0,Math.sin(e)),r=Math.max(0,Math.min(1,(n-.66)/.34));return t?.0112+.0042*r:.0026+.007*(1-n)**2},r=(t,r,i=0)=>e(t,r,i+n(r));return r.qui=(t,r,i=0)=>e.qui(t,r,i+n(r)),r.normale=e.normale,r}function bf(e){if(e.livello)return;let t=[],n=[],r=[];for(let e of mf)for(let i=-5;i<=5;i++){let a=i*pf/24,o=t.length/3,s=i%3==0?.031:.034;for(let r of[.0161,.0155])for(let[o,c]of[[s,-1],[s,1],[.037,1],[.037,-1]]){let s=a+c*(i===0?.034:.015);t.push(e*o*Math.cos(s),r,e*o*Math.sin(s)-.004),n.push(0,1,0)}r.push(o,o+1,o+2,o,o+2,o+3);for(let e=0;e<4;e++){let t=o+e,n=o+(e+1)%4;r.push(n,t,t+4,n,t+4,n+4)}}e.aggiungi(t,n,r,B.gomma,df)}const xf=1.74;2*Math.sin(xf/2);const Sf=.42,Cf=Math.sin(Sf),wf=Math.cos(Sf);function Tf(e,t,n){let r=e.attributes.position,[i,a,o]=e.morphAttributes.position,s=Math.cos(xf),c=t*Math.sin(xf);for(let{inizio:e,fine:l,H:u,caviglia:d}of n){let n=d?Cf:0,f=d?wf:1;for(let p=e;p<l;p++){let e=r.getX(p)-u.x,l=r.getY(p)-u.y,m=r.getZ(p)-u.z,h=f*l-n*m,g=e*(s-1)-c*h,_=h*(s-1)+c*e;if(o.setXYZ(p,g,f*_,-n*_),i.setXYZ(p,t*_,-t*f*g,t*n*g),d){let n=Math.min(1,Math.hypot(e,l)/.117);a.setXYZ(p,t*.028*Math.max(0,t*r.getX(p)/.06),0,-n*.112)}}}return e}function Ef(e){let{color:t,position:n,normal:r,strato:i}=e.attributes;for(let e=0;e<n.count;e++){let a=Math.abs(n.getX(e)),o=n.getY(e),s=n.getZ(e),c=i.getX(e);if(i.setY(e,20+i.getY(e)),c===B.metallo)continue;let l=1;if(o<.027){let e=Math.max(0,1-Math.abs(a-.055)*50);l*=1-.38*e,o<.016&&(l*=.81)}a>.045&&o<.12&&(l*=1-.32*Math.max(0,-Math.sign(n.getX(e))*r.getX(e))),s>.098&&o>.09&&(l*=1-.36*Math.max(0,1-Math.abs(o-.116)*36)),(c===B.stoffa||c===B.cuoio)&&(l*=1-.48*(i.getY(e)-20)**3);let u=Math.max(0,r.getY(e));l*=.77+.23*u,t.setXYZ(e,t.getX(e)*l,t.getY(e)*l,t.getZ(e)*l)}return e}function ep(e,t,n,r,i,a,o){let s=e.livello?8:12,c=[],l=[],u=[];for(let[e,[t,n,r,i]]of[[1,0,1,0],[.9,1,.48,.88],[.62,1,0,1]].entries())for(let d=0;d<s;d++){let f=2*pf*d/s,p=Math.cos(f),m=-Math.sin(f);if(c.push(a*t*p,o*n,a*t*m),u.push(r*p,i,r*m),e){let t=(e-1)*s+d,n=(e-1)*s+(d+1)%s;l.push(t,n,t+s,n,n+s,t+s)}}e.entro(i*t,n,r,0,0,-i*pf/2,()=>e.aggiungi(c,u,l,B.gomma,df))}function tp(e,t,n){if(e.scatola(.027,.016,.01,B.plastica,uf,0,.099,.144,0,0,0,.002),e.livello!==2&&(af(e,n,(e,t)=>{let n=pf+.22+t*(pf-.44),r=Math.sin(n)**2;return[7.6+.15*r+(e-.5)*(.5-.18*r),n]},3,28,.0157,B.plastica,ff,{orlo:.0028,fondo:.012}),!e.livello))for(let n of mf){let r=pf*1.5+n*.65;e.sopra(t.qui(7.7,r,.019),()=>au(e,0,0,0,.0048,.0027))}}const np=2238771,rp=0xabb4be,ip=593170;function ap(e,t,n,r,i){if(e.livello===2)return;let a=.0895-n;if(!e.livello)(function(e,t,n){e.entro(0,.0895-n,-.236,0,Math.PI,0,()=>hu(e,t)),e.entro(0,.0855,.253,.86,0,0,()=>hu(e,t))})(e,i,n);else for(let t of[-1,1])e.scatola(.0016,.0023,.012,B.gomma,np,t*.00725,a-73e-5,-.236),e.scatola(.014,.0023,.0015,B.gomma,np,0,a-73e-5,-.236+t*.0051);for(let i of[-1,1])e.entro(i*.0325*t,.063-n,-.232,-.14,0,0,()=>{e.scatola(.009,.028,.052,B.plastica,np,0,0,0,0,0,0,.004),e.scatola(.003,.012,.043,B.vernice,r,i*.004,0,.002,0,0,0,.0014),e.tondo([0,0,.011],[i*.007,0,.011],.009,B.gomma,ip,14),e.livello?(e.tondo([i*.006,0,.011],[i*.008,0,.011],.0068,B.metallo,rp,14,.0057),e.tondo([i*.007,0,.011],[i*.0083,0,.011],.0032,B.gomma,ip,6)):iu(e,i*.0087,0,.011,.0068,i)}),e.filo([[.012*i,.074-n,-.268],[.018*i,.081-n,-.25],[.023*i,.084-n,-.227],[.021*i,.082-n,-.209]],.0026,B.plastica,4475991,{passi:11})}function op(e,t,n){if(e.livello!==2)for(let r of[-1,1]){let i=r*.03*t;e.entro(i,.073,.22,0,0,0,()=>{e.scatola(.012,.036,.035,B.plastica,np,0,0,0,0,0,0,.005),e.scatola(.009,.035,.01,B.vernice,n,.003*r,0,.008,-.25,0,0,.002),e.tondo([0,0,-.004],[r*.009,0,-.004],.011,B.gomma,ip,16),e.livello?(e.tondo([r*.0075,0,-.004],[r*.01,0,-.004],.0083,B.metallo,rp,16,.0073),e.tondo([r*.0095,0,-.004],[r*.0103,0,-.004],.0042,B.gomma,ip,6)):iu(e,r*.011,0,-.004,.0084,r)})}}function sp(e,t){if(e.livello!==2){e.livello&&e.metti(new gs(.01145,.0018,6,20),B.metallo,8226963,0,.0063,.055,Math.PI/2);for(let n of[-1,1]){let r=n*.019*t;e.corpo([[-.011,.001,.002,.006,r*.63],[.004,.0033,.003,.009,r],[.036,.0037,.003,.009,r],[.058,.003,.003,.008,r*.95],[.073,.0014,.002,.006,r*.53]],B.plastica,np,{e:.43,lati:8}),e.livello||e.vite(r,.008,.003,.0034)}}}function cp(e,t,n,r,i,a,o,s){let c=!e.livello,l=e.livello===2;if(!l)for(let o of[-1,1])n(e,t,(e,t)=>{let n=.43+2.56*t;return[r(n)+o*i(n)*(.695+.183*e),n]},2,23,a+9e-4,B.cuoio,5461079,{fondo:a*.46,orlo:6e-4,tutto:!0});if(!l)for(let o=0;o<4;o++)n(e,t,(e,t)=>{let n=1.09+.286*o+.159*t+.13*Math.abs(2*e-1);return[r(n)+(2*e-1)*i(n)*.44,n]},6,3,a+.004,B.gomma,np,{fondo:a+.0015,orlo:.002});if(c)for(let n=0;n<11;n++){let i=-.32+n*.053;e.sopra(t.qui(r(i),i,a+.003),()=>{let t=[],n=[],r=[];for(let e of[-.0046,.0046])t.push(-.0014,-9e-4,e,.0014,-9e-4,e,.0014,.00145,e,85e-5,.00145,e),n.push(-.87,.45,0,.9,-.4,0,.8,.6,0,-.27,.96,0);for(let e=0;e<4;e++){let t=(e+1)%4;r.push(e,t,e+4,t,t+4,e+4)}r.push(2,1,0,3,2,0,4,5,6,4,6,7),e.aggiungi(t,n,r,B.plastica,5462883)})}e.sopra(t.qui(r(o),o,a+.003),()=>{if(l)e.scatola(.034,.006,.02,B.metallo,5726572,0,.002,0,0,0,0,.0013),e.scatola(.038,.006,.021,B.vernice,s,.006,.009,0,0,0,.18);else{if(e.scatola(.034,.004,.02,B.metallo,5726572,0,9e-4,0,0,0,0,.0013),e.scatola(.033,.0022,.014,B.plastica,1185306,-.001,.0035,0,0,0,0,5e-4),e.scatola(.012,.0029,.014,B.metallo,7701908,-.002,.007,0,0,0,-.32,8e-4),c){e.tondo([.009,.007,-.011],[.009,.007,.011],.0018,B.metallo,8688029,8);for(let t of[.006,.009,.012,.015])e.scatola(.0014,.0016,.009,B.plastica,4278609,t,.0046,0,0,0,.26,45e-5)}for(let t of[-1,1])e.scatola(.031,.011,.0028,B.metallo,rp,.001,.005,t*.0112,0,0,0,.001),c&&au(e,-.007,.01,t*.0123,.0037,.0025,t*Math.PI/2);e.tondo([-.007,.01,-.0135],[-.007,.01,.0135],.0024,B.metallo,rp,8),e.entro(-.007,.01,0,0,0,.19,()=>{if(e.entro(0,0,0,0,Math.PI/2,0,()=>{for(let t of[-1,1]){let n=[[-.005,.002,-.002,.001,.007*t],[0,.0028,-.003,.0024,.0078*t],[.011,.0019,-.002,.0018,.0085*t],[.02,.0017,-.0017,.0024,.008*t],[.029,.0022,-.001,.003,.0067*t]];e.corpo(n,B.vernice,s,{e:.39,lati:8})}}),e.scatola(.012,.004,.013,B.vernice,s,0,0,0,0,0,0,.0012),e.scatola(.013,.005,.017,B.gomma,ip,.026,0,0,0,0,0,.0019),c){for(let t of[-1,0,1])e.scatola(.0016,.0013,.013,B.gomma,5397349,.026+t*.0037,.0028,0,0,0,0,45e-5);au(e,-.001,.0018,0,.0036,.0019)}})}})}function lp(e,t,n){if(e.livello===2)return;let r=!e.livello;for(let n of[-1,1]){let i=n*.017,a=Array.from({length:41},(e,n)=>{let r=n*Math.PI/4,a=n/40;return[i+.006*Math.cos(r),t+.008+a*.001+.006*Math.sin(r),-.19-.021*a]});e.filo(a,.00135,B.metallo,0xd4dae1,{lati:5,passi:40});for(let n of[-.189,-.212])e.tondo([i,t+.008,n],[i,t+.008,n-.002],.0078,B.plastica,np,10);r&&e.vite(n*.019,t,-.151,.0035)}Su(e,t,()=>{e.scatola(.017,.0025,.036,B.gomma,ip,0,.004,-.034);for(let t of[-.044,-.035,-.026])e.scatola(.014,.0016,.003,B.plastica,5857384,0,.0056,t)}),e.entro(0,t+.06,.225,.12,0,0,()=>{e.tondo([-.021,.001,-.012],[.021,.001,-.012],.0037,B.metallo,rp,12);for(let t of[-.006,.002,.01])e.scatola(.022,.0026,.0035,B.gomma,5725800,0,.01,t);if(r)for(let t of[-1,1])e.scatola(.003,.002,.023,B.vernice,n,.011*t,.0098,.002)});for(let n of[.015,.048])e.metti(new gs(.0207,.00155,5,20),B.metallo,6844798,0,t+n,.222,Math.PI/2)}const H=B,up=Math.PI/2,dp=1382428,fp=0xc2c8ce,pp=.076,mp=(e,t,n,r,i,a,o)=>e.entro(0,0,0,-up,0,0,()=>e.fascia(t.map(([e,t])=>[e,-t,(n+r)/2]),r-n,i,a,o,16));function hp(e,t,n,r,i,a){let o=e.livello,s=t===`gara`,c=t===`bimbo`,l=t===`libero`?1.12:c?.92:1;if(t===`alpinismo`)return _p(e,n,r,i,a);if(s){if(e.corpo([[-.272,.024,n-.001,n+.004],[-.262,.0315,n-.001,n+.0095],[.262,.0315,n-.001,n+.0095],[.274,.024,n-.001,n+.004]],H.vernice,i,{e:.22,lati:12}),o<2)for(let t of[-.1,-.05,0,.05])e.scatola(.03,.0012,.03,H.plastica,2896184,0,n+.0098,t)}else e.corpo([[-.29,.02,n-.001,n+.003],[-.28,.029*l,n-.001,n+.006],[-.128,.031*l,n-.001,n+.006],[-.118,.026,n-.001,n+.003]],H.plastica,dp,{e:.25,lati:12}),e.corpo([[.09,.024,n-.001,n+.003],[.1,.029*l,n-.001,n+.006],[.292,.027*l,n-.001,n+.006],[.3,.02,n-.001,n+.003]],H.plastica,dp,{e:.25,lati:12});let u=n+(s?.0095:.006);for(let[t,n]of[[-.272,0],[-.142,.021],[-.142,-.021],[.108,.021],[.108,-.021],[.284,.014],[.284,-.014]])e.vite(n,u-4e-4,t,.0046);let d=c?.004:0;ap(e,l,d,a,t),e.corpo([[-.297,.013*l,u,u+.014],[-.29,.022*l,u-.001,u+.027],[-.27,.031*l,u-.001,.0745-d],[-.244,.0365*l,u-.001,.0855-d],[-.216,.0365*l,u-.001,.0865-d],[-.2,.033*l,u-.001,.0845-d],[-.1905,.0285*l,u+.004,.081-d]],H.vernice,i,{e:.42,lati:20}),e.corpo([[-.216,.026,pp,.0885-d],[-.194,.0275,pp,.0875-d],[-.18,.0255,pp,.0845-d],[-.1765,.0215,pp,.0805]],H.plastica,dp,{e:.35,lati:14}),e.corpo([[-.268,.0115,.072-d,.0762-d],[-.25,.0145,.076,.0872-d],[-.222,.0145,.08,.0888-d],[-.214,.012,.08,.0885-d]],H.vernice,a,{e:.35,lati:12}),o<2&&(o&&e.scatola(.0135,.0018,.0095,H.vetrino,0xf2f4f6,0,.0886-d,-.236),e.tondo([0,u+.012,-.3005],[0,u+.012,-.292],.0075,H.metallo,fp,14),e.tondo([0,u+.012,-.3012],[0,u+.012,-.299],.003,H.gomma,526602,4));for(let t of[-1,1])mp(e,[[t*.027,-.212],[t*.0395,-.201],[t*.0465,-.182],[t*.0452,-.161]],.059000000000000004,.08-d,.0095,H.vernice,i),mp(e,[[t*.0415,-.203],[t*.0498,-.186],[t*.0505,-.17]],.065,.072,.0035,H.vernice,a),o<2&&e.tondo([t*.0425,.058,-.1585],[t*.0425,.078,-.1585],.0042,H.metallo,fp,10);e.scatola(.058,.052000000000000005-u,.044,H.plastica,dp,0,(.052000000000000005+u)/2,-.158),o?e.scatola(.062,.0042,.04,H.metallo,0xaab0b7,0,.0539,-.158,0,0,0,.0014):gu(e,t,d,a,u),e.scatola(.042,.007,.17,H.metallo,0x9fa6ad,0,u+.0032,.206,0,0,0,.0015),o||Tu(e,u),e.corpo([[.1,.027,u,.052000000000000005],[.106,.031,u,.0554],[.158,.031,u,.0554],[.166,.028,u,.053]],H.plastica,dp,{e:.3,lati:12}),e.corpo([[.176,.026*l,u+.005,.078],[.186,.0325*l,u+.004,.094],[.212,.0345*l,u+.004,.103],[.24,.032*l,u+.004,.098],[.262,.025*l,u+.005,.072],[.272,.016*l,u+.006,.05]],H.vernice,i,{e:.45,lati:20}),o?o<2&&(e.tondo([0,.062,.262],[0,.0585,.2755],.0105,H.metallo,fp,16),e.tondo([0,.0588,.274],[0,.0582,.2765],.0042,H.gomma,526602,4),e.scatola(.012,.002,.011,H.vetrino,0xf2f4f6,0,.0985,.236,.3)):e.entro(0,.0582,.2765,.254,0,0,()=>iu(e,0,0,0,.0105,0,18,.015)),op(e,l,a),o||_u(e,l),e.muovi=e=>{let t=.098,n=.226,r=-.41,i=e.y-t,a=e.z-n;e.y=t+i*Math.cos(r)+a*Math.sin(r),e.z=n+a*Math.cos(r)-i*Math.sin(r)},o||e.scatola(.044,.002,.013,H.gomma,dp,0,.08704,.154,0,0,0,45e-5),e.corpo([[.1455,.018,.0868,.0915],[.15,.0265,.0868,.0985],[.168,.0315*l,.0868,.1085],[.192,.0335*l,.088,.1165],[.214,.031*l,.094,.1185],[.228,.026,.1,.1165]],H.vernice,i,{e:.42,lati:18});for(let t of[-1,1])mp(e,[[t*.0375,.158],[t*.0425,.17],[t*.0405,.19],[t*.033,.204]],.066,.1,.0085,H.vernice,i);e.entro(0,.1165,.232,.13,0,0,()=>{if(sp(e,l),!o)return Cu(e,l,a,t);if(e.corpo([[-.022,.0215,-.004,.0045],[0,.0265*l,-.0045,.0065],[.05,.0265*l,-.004,.0062],[.074,.0235*l,-.0035,.0055],[.081,.016,-.0025,.0035]],H.vernice,a,{e:.36,lati:16}),e.metti(new _o(.0098,.0112,.0022,o?12:20),H.gomma,855825,0,.0062,.055),o<2)for(let t of[-1,0,1])e.scatola(.03,.0016,.0032,H.gomma,855825,0,.0066,.018+t*.0075)}),gp(e,u,r,a,.128,.262)}function gp(e,t,n,r,i,a){let o=t+.012,s=.92,c=Math.max(n+.0105,.044);e.muovi=e=>{let t=e.y-o,n=e.z-i,r=Math.min(1,Math.max(0,(n+.004)/.05));e.y=o+t*Math.cos(s)-n*Math.sin(s),e.z=i+n*Math.cos(s)+t*Math.sin(s),e.x+=(Math.sign(e.x)*.009+.0082)*r},e.livello||vu(e,o,i,i>.14,s);for(let t of[-1,1])e.filo([[t*.012,o,i],[t*(c-.007),o,i],[t*c,o+.002,i+.017],[t*c,o+.001,a-.05],[t*c,o,a]],.0026,H.metallo,fp,{lati:7,passi:22,teso:.4}),e.corpo([[a-.036,.0034,o-.005,o+.0042,t*c],[a-.028,.0058,o-.0078,o+.0062,t*c],[a+.006,.0062,o-.0092,o+.0066,t*c],[a+.018,.0036,o-.006,o+.004,t*c]],H.plastica,r,{e:.5,lati:10});e.muovi=null}function _p(e,t,n,r,i){let a=t+.005,o=e.livello;lp(e,a,i),e.corpo([[-.252,.018,t-.001,a-.001],[-.244,.0265,t-.001,a],[-.132,.0265,t-.001,a],[-.124,.018,t-.001,a-.001]],H.vernice,r,{e:.25,lati:12});for(let[t,n]of[[-.24,.016],[-.24,-.016],[-.136,.018],[-.136,-.018],[-.218,0]])e.vite(n,a-4e-4,t);e.scatola(.046,.016,.034,H.vernice,r,0,a+.007,-.182,0,0,0,.004);for(let t of[-1,1]){let n=.0665-a;e.entro(0,a,-.168,0,0,0,()=>{e.corpo([[-.02,.005,-.001,.011,t*.026],[-.014,.007,-.002,.017,t*.027],[.006,.007,-.001,.015,t*.027],[.011,.005,0,.009,t*.025]],H.vernice,r,{e:.38,lati:10}),e.muovi=xu(t,a),e.entro(.03*t,.006,0,0,0,-t*.345,()=>{let r=(n-.006)/Math.cos(.345);if(!o)return cu(e,r,i,t);e.corpo([[-.021,.0045,-.005,.019],[-.009,.0064,-.006,r+.003],[0,.0068,-.006,r+.006],[.006,.006,-.006,r+.004],[.012,.0045,-.005,.023]],H.vernice,i,{e:.4,lati:12})}),e.tondo([t*.049,n,0],[t*.0355,n,0],.0036,H.metallo,fp,10,.0022),o<2&&(e.tondo([t*.039,n,0],[t*.053,n,0],.0065,H.metallo,4738388,16),o?(e.tondo([t*.052,n,0],[t*.054,n,0],.0046,H.metallo,fp,12),e.tondo([t*.053,n,0],[t*.0541,n,0],.0022,H.gomma,dp,6)):iu(e,t*.0544,n,0,.0049,t)),e.muovi=null,o<2&&yu(e,t)}),e.filo([[t*.017,a+.008,-.186],[t*.017,a+.009,-.215]],.0052,H.metallo,9278619,{passi:4})}Su(e,a,()=>o?e.corpo([[-.062,.009,-.0025,.0025],[-.052,.0125,-.003,.0035],[-.012,.0145,-.004,.0045],[.004,.017,-.004,.0045]],H.vernice,i,{e:.35,lati:12}):uu(e,i));let s=.056+(o?-.0015:42e-5);o?e.scatola(.05,s-a,.02,H.gomma,dp,0,(s+a)/2,-.128,0,0,0,.003):bu(e,a,s,i),e.corpo([[.168,.017,t-.001,a-.001],[.176,.024,t-.001,a],[.272,.024,t-.001,a],[.28,.017,t-.001,a-.001]],H.vernice,r,{e:.25,lati:12});for(let[t,n]of[[.184,.016],[.184,-.016],[.266,.015],[.266,-.015]])o?e.vite(n,a-4e-4,t):iu(e,n,a+.00135,t,.0043,`su`);e.metti(new ms([[0,0],[.0225,0],[.0232,.008],[.0205,.012],[.0205,.05],[.0185,.056],[0,.057]].map(([e,t])=>new M(e,t)),o===2?10:24),H.vernice,r,0,a,.222),o||lu(e,a,i),e.muovi=e=>{e.z+=.011},e.scatola(.032,.03,.026,H.vernice,i,0,.074,.206,0,0,0,.005);for(let t of[-1,1])e.tondo([t*.0105,.074,.196],[t*.0105,.074,.1665],.0024,H.metallo,fp,8);if(!o)for(let t of[-1,1])e.tondo([t*.0105,.074,.195],[t*.0105,.074,.189],.0053,H.metallo,4475991,12,.0042);e.muovi=null,e.entro(0,a+.06,.225,.12,0,0,()=>{e.scatola(.036,.006,.046,H.vernice,i,0,.001,0,0,0,0,.0025),e.scatola(.028,.0055,.034,H.plastica,dp,0,.0068,.002,-.05,0,0,.0022)}),gp(e,a-.003,n,i,.142,.262)}const vp=.0235;function yp(e,t,n,r,i=!1,a=vp){let o=new wl(t),s=lf(1),c=e=>o.entro(0,a,0,0,0,0,e),l=t,u=[];return o.entro(0,0,0,0,0,0,()=>bp(o,s,c,a,e,l,n,r,i,u),e),Ef(Tf(o.geometria(3),e,u))}function bp(e,t,n,r,i,a,o,s,c,l){let u=Math.min(.0232,r);e.corpo([[-.128,.03,5e-4,.008],[-.122,.045,0,.012],[-.06,.0545,0,.0135],[.03,.0515,0,.0135],[.1,.0495,0,.0135],[.122,.04,0,.012],[.13,.026,5e-4,.009]],H.plastica,o,{e:.28,lati:16}),e.metti(new _o(.0385,.041,.0035,a===2?14:32),H.vernice,s,0,.0142,-.004);for(let[t,n]of[[.012,.016],[-.012,.016],[.012,-.024],[-.012,-.024]])au(e,t,.0156,n,.0054,.0023);if(e.corpo([[-.126,.028,.012,.0195],[-.118,.041,.012,u],[-.056,.047,.012,u],[-.05,.045,.012,.018]],H.gomma,2369839,{e:.3,lati:12}),e.corpo([[.045,.041,.012,.018],[.052,.043,.012,u],[.108,.04,.012,u],[.12,.028,.012,.0195]],H.gomma,2369839,{e:.3,lati:12}),bf(e),a<1)for(let t of[-.106,-.09,-.074,.066,.082,.098])for(let n of[-1,1])e.scatola(.032,.0012,.0045,H.gomma,3817801,n*.017,r-6e-4,t,0,.21*n*Math.sign(t),0);hf(e,o,s),n(()=>{let n=(e,t)=>[7.12+e*1.28,Math.PI+.12+t*(Math.PI-.24)],u=(e,n,r=0)=>t(e,n,r+.003+.005*Math.cos(n)**2);u.normale=t.normale,af(e,u,n,6,24,.0135,H.vernice,s,{orlo:.004,fondo:.004}),af(e,u,n,6,24,.004,H.gomma,2369839,{chiusi:[0,0,0,0],rovescio:!0}),tp(e,t,u),vf(e,t,o,s,c);let d=(n,c,u,d,f)=>{let p=yf(t,f),m=f?.62:.44,h=m-.06,g=(e,t)=>{let r=-m+t*(Math.PI+2*m);return[n(r)+(e*2-1)*c(r),r]};for(let t of[-1,1]){let r=t<0?Math.PI+h:-h,i=p(n(r),r,u*.48),o=t*(f?.071:.07);e.tondo([t*Math.max(Math.abs(i.x),f?.053:.0595),i.y,i.z],[o,i.y,i.z],.0065,H.metallo,fp,a?8:12),a<2&&(ep(e,Math.abs(o)-.004,i.y,i.z,t,.008,.006),au(e,o+t*.0016,i.y,i.z,.0053,.0021,0,-t*Math.PI/2))}let _=p(n(Math.PI+h),Math.PI+h,u*.48);if(_.x=Math.min(_.x,-.061),!a){let t=f?.0033:0;e.tondo([_.x,_.y-t,_.z-.008],[_.x,_.y+t,_.z+.008],.0035,H.metallo,fp,8)}_.y+=r,_.x*=i;let v=e.P.length/3;af(e,p,g,5,30,4e-4,H.cuoio,1777444,{chiusi:[0,0,0,0],rovescio:!0}),af(e,p,g,8,30,e=>u*(.8+.2*Math.sin(Math.PI*e)),H.cuoio,o,{orlo:.005,gonfio:.001,fondo:4e-4}),af(e,p,(e,t)=>{let r=.75+t*(Math.PI-1.5);return[n(r)+(e*2-1)*c(r)*.56,r]},6,19,u+.0024,H.stoffa,s,{orlo:.004,fondo:u}),af(e,p,(e,t)=>{let r=-h+t*(1+h);return[n(r)+(e*2-1)*(.13+.05*Math.max(0,Math.sin(r))),r]},4,15,u+.0032,H.plastica,2369839,{orlo:.002,fondo:u*.7}),cp(e,p,af,n,c,u,d,s),l.push({inizio:v,fine:e.P.length/3,H:_,caviglia:f})};d(()=>6.2,e=>.24+.72*Math.max(0,Math.sin(e))**1.4,.0062,.42,!0),d(e=>2.5-.25*Math.max(0,Math.sin(e)),e=>.3+.22*Math.max(0,Math.sin(e))**1.4,.0052,.4,!1)})}const xp={gara:{r:.0088,rotella:.026,manico:2369582,curva:0},pista:{r:.0084,rotella:.031,manico:2369582},carbonio:{r:.0064,rotella:.029,manico:1842979,sottile:!0},fresca:{r:.0086,rotella:.052,manico:2830132,telescopio:!0},bimbo:{r:.0078,rotella:.036,manico:2306108}};function Sp(e,t=0,n=null,r=!1){let i={...Cd[e]??Cd.cresta,...n},a=new wl(t);return a.sobrio=r,xd(a,i,xp[i.bastone]??xp.pista,Cd[e]?e:`cresta`),a.geometria()}function Cp(e,t,n,r,i,a){if(e.livello===2)return;let o=e=>{let n=bl(t,e);return n.y+n.sp*(a?1.028:1.066)},s=e=>bl(t,e).w,c=(t,n,r,i,a,c,l,u=.22)=>{let d=[];for(let e=0;e<=7;e++){let a=t+(n-t)*e/7,c=e===0||e===7?.72:1;d.push([a,s(a)*r*c,o(a)-.0015,o(a)+i*(e===0||e===7?.3:1)])}e.corpo(d,a,c,{e:u,lati:12});for(let[t,n]of l)for(let a of n?[-1,1]:[0])e.vite(a*s(t)*r*n,o(t)+i-6e-4,t,.0034)};if(a){for(let t of[-1,1])for(let n of[.15,.19,.36,.4])for(let r of[-.02,.02]){let i=t*n;e.metti(new _o(.0052,.0056,8e-4,12),H.metallo,fp,r,o(i)+2e-4,i),e.metti(new _o(.003,.003,3e-4,8),H.gomma,526602,r,o(i)+7e-4,i)}return}let l=t.tocca[0],u=t.tocca[1];if(n===`gara`){let e=.4-t.avanti;c(e,-.315,.62,.0021,H.metallo,4870489,[[e+.015,0],[e+.07,.62],[-.38,.62],[-.33,0]]),c(.33,.56,.6,.0021,H.metallo,4870489,[[.345,0],[.42,.62],[.5,.62],[.545,0]]),c(e+.035,-.35,.2,.0034,H.gomma,i,[]),c(.36,.53,.2,.0034,H.gomma,i,[])}else if(n===`pista`)c(-.46,-.32,.46,.0017,H.plastica,r,[[-.445,0],[-.335,0]]),c(-.43,-.35,.17,.0027,H.vernice,i,[]);else if(n===`alpinismo`)e.scatola(.02,.0026,.03,H.metallo,fp,0,o(u-.02)+8e-4,u-.02,0,0,0,.001),e.vite(0,o(u-.02)+.0016,u-.026),e.vite(0,o(u-.02)+.0016,u-.013);else for(let t of[-l*.98,u*.98])for(let n of[-1,1]){let r=n*s(t)*.55;e.metti(new _o(.0055,.0062,.0014,14),H.metallo,fp,r,o(t)+2e-4,t),e.metti(new _o(.0026,.0026,3e-4,8),H.metallo,7370365,r,o(t)+.001,t)}}function wp(e,t=0,n=!1){if(!e.startsWith(`t-`)){let r=Cd[e]??Cd.cresta,i=n?ml(Td(e)):Td(e),a=i.alto*1.055,o=new wl(t);hp(o,i.attacco,a,i.larghi[1]/2,r.c1,r.c2);for(let e=1;e<o.T.length;e+=2)o.T[e]<7&&(o.T[e]+=10);return Cp(o,i,i.attacco,r.c1,r.c2),El([Sl(i,{livello:t,fianco:r.fianco,ombre:[[-.3,-.12,.034],[.09,.3,.032]]}),Tl(o.geometria(3),i)])}let r=wd[e]??wd[`t-cresta`],i=Ed(e),a=bl(i,.06).sp*1.025,o=new wl(t),s=t===2?2:3;o.corpo([[.03,.038,a-.001,a+.0022],[.034,.045,a-.001,a+.0032],[.116,.045,a-.001,a+.0032],[.12,.038,a-.001,a+.0022]],H.gomma,1777444,{e:.25,lati:10});for(let e=0;e<s;e++)for(let n=0;n<s;n++)o.metti(new vo(.0065,.006,t===2?4:6),H.gomma,r.c2,(e-(s-1)/2)*.026,a+.0058,.075+(n-(s-1)/2)*.024,0,.4,0);o.filo([[.054,a+.01,-.2],[.075,a+.004,-.17],[.082,a+.0028,-.12],[.07,a+.0028,-.085],[.05,a+.003,-.1],[.046,a+.009,-.15]],.0022,H.laccio,r.c2,{passi:22,chiuso:!1}),o.scatola(.008,.007,.014,H.metallo,fp,.071,a+.004,-.09),Cp(o,i,null,r.c1,r.c2,!0);let c=El([Sl(i,{livello:t,fianco:r.fianco,tavola:!0,ombre:[[-.4,-.15,.058],[.15,.4,.058]]}),Tl(o.geometria(3),i)]),l=c.attributes.position,u=c.morphAttributes.position[2];for(let e=0;e<l.count;e++)u.setY(e,.13*Math.max(0,(l.getZ(e)-.2)/i.dietro)**1.5);return c}const{PI:Tp,sin:Ep,cos:em,abs:tm}=Math,nm=2*Tp,rm=1.1,im=(e,t,n)=>new P(e,t,n),am=(e,t)=>Math.sign(e)*tm(e)**t;function om(e,t){let n=e.bastoni?.[t];if(!n||t&&e.spalla&&!e.sciFuori)return;let r=e.mani[t],i=r.clone().sub(e.gomiti[t]).normalize();if(!(n.p.distanceToSquared(r)<1e-8)&&r.clone().addScaledVector(i,.055).distanceToSquared(n.p)>1e-6)return;let a=t?-1:1,o=n.d.clone().normalize(),s=i.clone().addScaledVector(o,-i.dot(o)),c=!t&&e.bastoni[1]&&e.bastoni[1].p.distanceTo(n.p)<.04&&e.spalla&&!e.sciFuori;if(e.spalla&&!e.sciFuori&&s.set(0,0,1).addScaledVector(o,-o.z),s.lengthSq()<1e-5){let t=tm(e.sx.dot(o))<.9?e.sx:e.su;s.copy(t).addScaledVector(o,-t.dot(o))}s.normalize();let l=n.p.clone().addScaledVector(o,rm),u=r.clone().sub(n.p).addScaledVector(s,.061);u.addScaledVector(o,-u.dot(o));let d=rm-Math.sqrt(rm*rm-u.lengthSq());if(n.p=n.p.clone().add(u).addScaledVector(o,d),n.d=l.sub(n.p).normalize(),c){let t=e.bastoni[1];t.p=t.p.clone().add(u).addScaledVector(o,d),t.d=n.d.clone()}let f=n.d.clone().multiplyScalar(a),p=im().crossVectors(f,s).normalize();s.crossVectors(p,f);let m=n.p;return n.presa={lato:a,radice:r.clone().sub(m).dot(f)*1e3,doppio:c?e.bastoni[1].p.clone().sub(m).dot(s)*1e3:0,punto:(e,t,n,r)=>e.copy(m).addScaledVector(f,t*.001).addScaledVector(s,n*.001).addScaledVector(p,r*.001)},n.presa}const sm=[[179,44,74,24,1],[190,29,69,34,.79],[208,18,61,40,.49],[227,16,52,43,.23],[248,13,46,44,.08],[267,16,42,44,0],[282,14,39,42,0],[295,19,36,37,0],[304,25,30,31,0]],cm=[[180,35,74,31,1],[237,16,51,44,.12],[293,16,45,46,0],[348,16,43,44,0],[402,16,41,40,0],[452,21,21.6,32,0]],lm=(e,t)=>t*Math.min(1,Math.max(0,.5+em(e)*1.6));function um(e,t,n,r,i){let[a,o,s,c,l]=n[r],u=a*Tp/180,d=c*am(em(i),.78),f=(s+o-(s-o)*am(Ep(i),.82))/2;e.punto(t,d+l*e.radice,f*em(u)+lm(u,e.doppio),f*Ep(u))}const dm=[238,269,304,339,378,416,454];function fm(e,t,n,r,i){let a=[0,3,-2,-8][i],o=(dm[n]+a)*Tp/180,s=(i-1.5)*21.5*e.lato+(n===6?.7:i===3?10.1:11.2)*em(r),c=28-(n===6?.7:12.9)*Ep(r);e.punto(t,s,c*em(o)+lm(o,e.doppio),c*Ep(o))}const pm=[[-19,-53,8,12,.68],[-29,-40,19,17,.4],[-34,-17,24,17,.12],[-31,-8,32,16,0],[-22,4,42,14,0],[-12,14,42,12,0],[-6,21,39,.7,0]],mm=[...pm.slice(0,4),[-24,0,38,14,0],[-18,9,36,10,0],[-8,17,30,4,0]];function hm(e,t){let n=t?mm:pm,r=n.map(([t,n,r,,i])=>im(t*e.lato+i*e.radice,n+e.doppio*Math.max(0,(n+12)/45),r)),i=im(),a=im(),o=im();return(s,c,l)=>{let u=t?s*2:s,d=r[u],f=n[u][3];c||(i.subVectors(r[Math.min(u+1,6)],r[Math.max(u-1,0)]).normalize(),a.set(1,0,0).addScaledVector(i,-i.x).normalize(),o.crossVectors(a,i));let p=nm*c/(t?6:8);l.copy(d).addScaledVector(a,f*em(p)).addScaledVector(o,f*Ep(p)),e.punto(l,l.x,l.y,l.z)}}function gm(e,t,n,r,i){i?n(e,3,6,(e,n,r)=>{let i=n*nm/6,a=[.72,1,1,.2][e],o=[-61,-30,t.doppio+24,t.doppio+42][e];t.punto(r,42*a*am(em(i),.85)+t.radice*[1,.45,0,0][e],o,39*a*am(Ep(i),.85))},r):(n(e,5,8,(e,n,r)=>um(t,r,cm,e,nm*n/8),r),n(e,3,6,hm(t,!0),r,null,.56))}function _m(e,t,n,r){n(e,8,14,(e,n,r)=>um(t,r,sm,e,nm*n/14),(e,t)=>r(t<7?6:e<2?5:7));for(let i=0;i<4;i++)n(e,6,7,(e,n,r)=>fm(t,r,e,nm*n/7,i),e=>r(e<2?5:e===2?7:6),null,e=>e===r(7)?.56:0);n(e,6,8,hm(t,!1),e=>r(e<2?7:5))}function vm(e,t,n){let r=e.I.length-6*t,i=t=>e.I[r+6*t+1],a=im();for(let o=0;o<=t;o++){let s=(o===t?e.I[r+6*(o-1)+4]:i(o))*3;a.fromArray(e.N,s).addScaledVector(n,-.45).normalize().toArray(e.N,s)}for(let n=1;n<t-1;n++)e.I.push(i(0),i(n+1),i(n))}const ym=[[[-8,33,27,0],[24,40,28,0],[56,47,28,2],[86,45,26,9],[106,35,20,19],[112,8,5,24]],[[-10,0,0,0],[44,47,30,1],[97,41,25,7],[114,0,0,0]],[[-6,34,28,0],[66,50,31,4],[110,18,11,17]]];function bm(e,t,n){let r=[8,6,4][n];return(i,a,o)=>{let[s,c,l,u]=ym[n][i],d=-Tp/2+nm*a/r;o.set((l*am(em(d),.8)+u)*.001,s*.001,c*am(Ep(d),.8)*.001).applyQuaternion(t).add(e)}}const xm=[[-36,9,10],[-20,17,18],[20,17,18],[38,6,7]],Sm=(e,t,n)=>new P(e,t,n),Cm=Sm(0,1,0),{PI:wm,sin:Tm,cos:Em,sqrt:eh,min:th,max:nh}=Math,rh=1.1;function ih(e){let t=e.bastoni;if(t){if(e.spalla&&!e.sciFuori&&t[0]){let e=t[0],n=.105,r=(.044+.042*e.d.z-e.p.y)/rh;if(e.d=Sm(n,r,-eh(1-r*r-n*n)),t[1]){let n=Sm(0,0,1).addScaledVector(e.d,-e.d.z).normalize();t[1].p=e.p.clone().addScaledVector(n,.035),t[1].d=e.d.clone(),t[1].coppia=e.coppia=!0}}else for(let e of t){if(!e?.piantato||e.d.y>=0)continue;let t=e.d.clone().normalize(),n=nh(-1.093,-e.p.y-.02),r=eh(rh*rh-n*n),i=t.x*r/(Math.hypot(t.x,t.z)||1),a=Math.max(-.116,Math.min(.116,i));e.d=Sm(a,n,Math.sign(t.z||1)*eh(nh(0,r*r-a*a))).normalize()}}}function ah(e,t,n,r,i,a,o){let s=t.coppia?0:r,c=n.mani[s],l=t.d.clone().normalize(),u=i?6:10,d=t.p.clone().addScaledVector(l,-.073),f=[],p=[],m=Sm(),h=Sm(),g=Sm();if(t.presa||t.coppia){g.subVectors(n.gomiti[s],c).normalize();let e=c.clone().addScaledVector(g,t.coppia&&r?.04:.022);h.subVectors(d,e),h.addScaledVector(g,-h.dot(g)),h.lengthSq()<1e-6&&h.copy(n.sx).addScaledVector(g,-n.sx.dot(g)),h.normalize(),m.crossVectors(h,g).normalize();let i=e.clone().sub(d);i.addScaledVector(l,-l.dot(i)).normalize();for(let t=0;t<=u;t++)if(t===0||t===u)f.push(d.clone().addScaledVector(i,.017).addScaledVector(m,t?-.003:.003)),p.push(l.clone());else{let n=2*wm*t/u;f.push(e.clone().addScaledVector(h,.059*Em(n)).addScaledVector(m,.059*Tm(n))),p.push(g.clone().multiplyScalar(g.dot(l)<0?-1:1))}}else{h.set(0,0,1).addScaledVector(l,-l.z),h.lengthSq()<.001&&h.set(1,0,0).addScaledVector(l,-l.x),h.normalize(),m.crossVectors(l,h);for(let e=0;e<=u;e++){let t=2*wm*e/u;f.push(d.clone().addScaledVector(h,.016+.061*(1-Em(t))/2).addScaledVector(l,.084*(1-Em(t))).addScaledVector(m,.026*Tm(t))),p.push(h)}}a(e,u,1,(e,t,n)=>n.copy(f[e]).addScaledVector(p[e],t?.00625:-.00625),o,null,0,!1)}function oh(e,t,n,r,i,a,o,s){let c=t.d.clone().normalize(),l=new N().setFromUnitVectors(Cm,c.clone().negate()),u=s(`bastone`),d=s(`bastone`,1),f=i.bimbo?xp.bimbo:xp.pista,p=(e,n,r,i)=>e.set(.001*n,-.001*r,.001*i).applyQuaternion(l).add(t.p);function m(t,n,r,i){o(e,t.length-1,n,(e,r,i)=>{let[a,o]=t[e],s=wm*(2*r/n-.5);p(i,o*Em(s),a,o*Tm(s))},r,null,i)}if(a===2){m([[1100,6],[-60,9.5]],3,u,2);return}let h=a?3:5,g=a?5:7;m([[1050,5.2],[58,f.r*1e3]],h,u,1),m([[1100,1.55],[1050,5.2]],h,d,2);let _=t.coppia?17.4:22.2,v=t.coppia?15:17,y=a?[[81,8],[60,15.35],[-60,17.35],[-81,_],[-89,v]]:[[86,8],[77,16.5],[60,15],[-60,16.65],[-74,_],[-85,_*.96],[-90,v]];m(y,g,e=>e===0||e===y.length-2?u:d,e=>e===d?0:1),vm(e,g,c);let b=f.rotella*1e3;if(a){let e=t.coppia&&r?14:0;m([[1008-e,5],[1e3-e,b+3]],5,d,1)}else{m([[1022,5],[1e3,11],[978,5.5]],4,d,1),m([[1004,b-4],[1006,b+3],[999,b-4]],9,d,1);for(let t=0;t<3;t++){let n=2*wm*t/3-wm/2;o(e,1,1,(e,t,r)=>{let i=e?b:6,a=(t?1:-1)*(e?5:3.7);p(r,i*Em(n)-a*Tm(n),e?1002:1e3,i*Tm(n)+a*Em(n))},u,null,1,!1)}}ah(e,t,n,r,a,o,d)}function sh(e,t,n,r,i,a,o,s=12,c=-1){function l(t,n,r,i){let a=Math.floor(n),o=Math.floor(r),c=n-a,l=r-o,u=t+(s*a+o)*6,d=c+l>1?3:0,f=new P,p=new P;for(let t=0;t<3;t++){let n=e.I[u+d+t]*3,r=d?t===0?1-l:t===1?c+l-1:1-c:t===0?1-c-l:t===1?c:l;f.x+=e.P[n]*r,f.y+=e.P[n+1]*r,f.z+=e.P[n+2]*r,p.x+=e.N[n]*r,p.y+=e.N[n+1]*r,p.z+=e.N[n+2]*r}return f.addScaledVector(p.normalize(),i*.001)}let u=c<0?(e,t,i)=>l(n,t<20?(t+40)/60:1+(t-20)/72,6-e*r,i):(e,t,i)=>l(n,c?t<0?1+t/46:t<22?1+t/22:2+(t-22)/65:t<2?2+(t-2)/34:t<20?2+(t-2)/18:3+(t-20)/47,s*(.5-e*r/12),i),d=c<0?(e,n,a)=>l(t,(i?4.65:5.78)-n/50,6+e*r,a):(e,n,i)=>l(t,c?5.52-n/57:9.91-n/30,s*(.5+e*r/12),i);function f(t,n,s,c,l){let u=o(l),d=i?0:l===4?2:1;r>0?a(e,t,n,s,c,u,d):a(e,n,t,c,s,u,d)}function p(e,t,n,r){for(let i=-2;i<2;i++){let a=i===-2?.2:2.5,o=i===1?.2:2.5;f(e(i,t-n,a),e(i+1,t-n,o),e(i+1,t+n,o),e(i,t+n,a),r)}}if(c>0){if(i){for(let e of[26,54])for(let t of[-1,1]){let n=u(0,e-4,5),r=u(0,e+4,5);f(u(-1,e-10*t-4,.7),n,r,u(-1,e-10*t+4,.7),3),f(n,u(1,e+10*t-4,.7),u(1,e+10*t+4,.7),r,3)}p(d,7,9,2)}else{for(let[e,t]of[[u,42],[d,6]])p(e,t,9,3),f(e(.16,t-7,5),e(1.05,t-6,5),e(1.05,t+6,5),e(.16,t+7,5),4);let e=u(3,5,4);for(let t=0;t<6;t+=2){let n=e=>u(3+.37*Math.cos(e*Math.PI/3),5+12*Math.sin(e*Math.PI/3),.75);f(e,n(t),n(t+1),n(t+2),4)}}}else{if(c===0&&i){for(let e of[-1,1])for(let t=0;t<3;t++){let n=t*24,r=n+24;f(d(2*e,n,2),d(2*e,r,2),d(3*e,r,2),d(3*e,n,2),2)}let e=u(2.84,14,9),t=(e,t,n)=>u(2.84+.54*Math.cos(e*Math.PI/6)*t,14+16*Math.sin(e*Math.PI/6)*t,n);for(let n=0;n<12;n++)f(t(n,1,1),t(n+1,1,1),t(n+1,.82,8),t(n,.82,8),1),n%2==0&&f(e,t(n,.82,8),t(n+1,.82,8),t(n+2,.82,8),3)}else if(c===0){for(let e of[0,36]){for(let[t,n]of[[1.55,2],[2,2.4],[2.4,2.85]]){let r=(r,i)=>f(d(t,e-r,i),d(n,e-r,i),d(n,e+r,i),d(t,e+r,i),r===8?3:1);r(8,3),r(4,4)}for(let t of[1.73,2.12,2.52])f(d(t-.075,e-6,5),d(t+.075,e-6,5),d(t+.075,e+6,5),d(t-.075,e+6,5),4)}p(d,36,8,1);for(let e of[-1,1]){let t=e-.38,n=e+.38;f(d(t,29,4),d(n,30,4),d(n,42,4),d(t,43,4),3),f(d(t,33,5),d(n,34,5),d(n,38,5),d(t,39,5),4)}for(let e of[-3,3]){let t=e-.53,n=e+.53;for(let[e,r]of[[-16,5],[5,26],[26,57]]){let i=e>10?.32:0;f(u(t+i,e,1),u(n-i,e,1),u(n-i,r,1),u(t+i,r,1),1)}}}if(i)for(let[e,t,n]of[[u,53,1],[u,24,-1],[d,0,1]])for(let r of[-1,1]){let i=e(0,t-2.7,r===n?6:2),a=e(0,t+2.7,r===n?6:2);f(e(-1,t-8*r-3,.6),i,a,e(-1,t-8*r+3,.6),3),f(i,e(1,t+8*r-3,.6),e(1,t+8*r+3,.6),a,3);let o=r-.13,s=r+.13;f(e(o,t-12,1),e(s,t-12,1),e(s,t+12,1),e(o,t+12,1),2)}else{for(let[e,t]of[[u,46],[d,0]]){for(let n=-2;n<2;n++){let r=n===-2?-.6:2,i=n===1?-.6:2;f(e(n,t-10,r),e(n+1,t-10,i),e(n+1,t+10,i),e(n,t+10,r),3)}for(let n of[-5,5]){let r=e(0,t+n-1.6,4.4),i=e(0,t+n+1.6,4.4);f(e(-.78,t+n-1.6,3),r,i,e(-.78,t+n+1.6,3),4),f(r,e(.63,t+n-1.6,3),e(.63,t+n+1.6,3),i,4)}f(e(-.86,t-8,3.8),e(-.68,t-8,3.8),e(-.68,t+8,3.8),e(-.86,t+8,3.8),4);let n=e(.52,t-8,4.6),r=e(.52,t+8,4.6),i=e(1,t-7,8),a=e(1,t+7,8),o=e(1.63,t-6,1),s=e(1.63,t+6,1);f(n,i,a,r,4),f(i,o,s,a,3),f(i,e(1,t-7,1),o,e(1.37,t-6,5),4),f(a,e(1.37,t+6,5),s,e(1,t+7,1),4),f(e(.61,t-6,6),e(.76,t-6,7),e(.76,t+6,7),e(.61,t+6,6),1)}for(let e of[-3,3]){let t=u(e,5,5),n=Array.from({length:8},(t,n)=>{let r=n*Math.PI/4;return u(e+.35*Math.cos(r),5+12*Math.sin(r),.3)});for(let e=0;e<8;e+=2)f(t,n[e],n[e+1],n[(e+2)%8],4)}}}}const ch=[[-120,28,-48,5,0],[-116,42,-25,2,0],[-104,49,1,0,0],[-80,52,15,0,0],[-48,52,30,1,0],[-11,49,31,9,1],[32,50,21,7,2],[64,55,0,0,3],[89,57,-14,0,4],[119,56,-23,0,5],[146,52,-29,1,7],[162,46,-37,2,7],[171,40,-52,3,7],[178,34,-66,4,6],[181,27,-71,7,6]],lh=[[-118,26,-32,7,0],[-114,42,-10,1,0],[-102,51,9,0,0],[-80,55,24,0,0],[-46,56,35,0,0],[-10,55,38,3,1],[31,55,28,2,2],[60,58,8,0,3],[86,60,-11,0,5],[116,59,-21,0,7],[143,56,-27,1,8],[161,51,-34,3,9],[174,43,-42,6,9],[182,31,-53,11,9],[186,19,-61,16,8]],uh=[[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14],[0,2,4,6,8,10,12,14],[0,4,8,12,14]],dh=[[[0,0],[.79,0],[.986,.16],[1,.3],[.91,.65],[.63,.92],[0,1]],[[0,0],[.98,.14],[1,.46],[.76,.86],[0,1]],[[0,0],[.97,.11],[.88,.75],[0,1]]],fh=[[[-49,42,45,-8],[-32,57,62,-4],[2,60,67,0],[20,55,62,1],[67,58,65,3],[92,62,69,4],[100,64,70,4],[154,61,68,6]],[[-46,49,54,-7],[0,60,67,0],[22,54,62,1],[87,62,69,4],[152,61,68,6]],[[-39,52,59,-6],[5,58,65,0],[148,62,67,5]]],ph=()=>new P;function mh(e,t,n,r,i,a,o,s,c){let l=t.piedi[r],u=r?-1:1,d=!!n.tavola,f=d?lh:ch,p=uh[i],m=dh[i],h=(m.length-1)*2,g=l.sci?-93:-130,_=d?4:1,v=e=>d||e===s(_)?0:e===s(0)?.43:.46,y=e.I.length;a(e,p.length+1,h,(e,t,n)=>{let r=p[Math.min(p.length-1,Math.max(0,e-1))],[i,a,o,s,c]=f[r],[d,_]=m[Math.min(t,h-t)],v=e===0||e>p.length?.045:1,y=g+s,b=t>h/2?1:-1,x=a-(r===5&&b!==u?5:0),S=!l.sci&&_<.35?_*.6:_;n.set(b*d*x*v-u*c,y+(o-y)*(.5+(S-.5)*v),i).multiplyScalar(.001).applyQuaternion(l.q).add(l.p)},(e,t)=>{let n=p[Math.min(e,p.length-1)],r=Math.min(t,h-t-1);return r===0||e===0||e===p.length||r===1&&!i?s(_):s(n>=13||n<2||d&&(n>=11||r===1)?d?2:1:!d&&(n<4&&r<=2||r===2&&n>9&&!i)?2:+(!i&&r===2&&n>=4&&n<=6))},(e,t)=>{let n=p[Math.max(0,Math.min(p.length-1,e-1))];return c(t/h,(4+54*(f[n][0]+120)/306)/124)},v);let b=ph().subVectors(t.ginocchia[r],l.p).normalize(),x=ph().set(0,1,0).applyQuaternion(l.q).lerp(b,d?.92:.65).normalize(),S=ph().set(1,0,0).applyQuaternion(l.q);S.addScaledVector(x,-S.dot(x)).normalize();let C=ph().crossVectors(S,x),w=ph().set(0,0,-.015).applyQuaternion(l.q).add(l.p),T=fh[i],E=e.I.length;a(e,T.length-1,h,(e,t,n)=>{let[r,i,a,o]=T[e],s=2*Math.PI*t/h,c=Math.sin(s),l=-Math.cos(s),u=Math.max(0,l)**6;n.copy(w).addScaledVector(x,.001*(r+(e===0?10*c*c:0))).addScaledVector(S,.001*c*(i+(d?4:0))).addScaledVector(C,.001*(o+l*a+u*(d?8:4)))},(e,t)=>{let n=T[e][0],r=Math.abs(t+.5-h/2);return s(d?r<1.1?1:n<2?2:0:n>=92||r<1&&n>=20?1:n<2&&r>4?0:2)},(e,t)=>c(t/h,(67+.25*(T[e][0]+49))/124),v),i!==2&&sh(e,y,E,u,d,o,s,h,i)}const hh=(e,t,n)=>e?(n-t)/n:t/n;function gh(e,t){e.vertexShader=e.vertexShader.replace(`vL=lucido;`,`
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
        luceStoffa(reflectedLight,normal,vViewPosition,${t?`1.-fer.x`:`1.`},roughnessFactor,.24);
      }`)}const _h=new P(.041,-.012,-.061);function vh(e,t,n,r,i){let{p:a,q:o}=e.spalla,s=_h.clone();s.z+=.03+(t.avanti-t.dietro)/2,s.applyQuaternion(o).add(a);let c=e.su.clone().negate().addScaledVector(e.sx,-.42).addScaledVector(e.fr,.18),{mezzo:l,fine:u}=n(e.spalle[1],s,r,i+.052,c);e.gomiti[1].copy(l),e.mani[1].lerpVectors(l,u,i/(i+.052)),e.palmoSci=u}const yh=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},bh=(e,t)=>{let n=Math.sin(e*44.17+t*327.31)*43758.5453;return n-Math.floor(n)};function xh(e,t,n){let[r,,i]=e[0],a=Math.sign(r)||1,o=Math.atan2(r,i-.012),s=Math.floor(o*4.8+n*.7)*1.83+bh(t,1)*.6,c=bh(t,2),l=c>.91?1.18:.58+c*.35;for(let t=1;t<e.length;t++){let n=t/(e.length-1),r=e[t],o=r[1],c=yh(1.718,1.623,o)*l,d=yh(1.68,1.47,o),f=Math.sin(u(o)+s),p=Math.cos(u(o)*1.24+s);r[0]+=a*c*(.0045+.0065*f+.004*d*p),r[2]+=c*(.01*p+.019*yh(-.016,.055,i)*(1-.55*d)),r[1]-=c*.008*Math.cos(s)*n}function u(e){return(1.69-e)*(n%2?28:33)}}const Sh=Math.PI,Ch=e=>{let t=Math.sin(e*37.41+9.31)*41731.53;return t-Math.floor(t)},wh=(e,t)=>Math.exp(-((e/t)**2)),Th=[0,3.8,7.5,11,15,19,23.5,26.75,30,34,38,45,54,66,78,88,94,99,105,113,127,149,180],Eh=[...Th.slice(1).reverse(),...Th.map(e=>-e)].map(e=>e*Sh/180),eg=[-118,-115,-109,-102,-94,-83,-76,-70,-65,-61,-58,-55,-50,-45,-41,-37,-33,-29,-23,-15,-8,-2,1,5,9,12,17,24,31,40,54,72].map(e=>e/1e3);function tg(e,t,{griglia:n,Z:r,tab:i,TL:a,SY:o,uvViso:s}){let c=eg.map(e=>i(a,e)),l=eg.map(e=>i(o,e)[0]),u=t.donna?1:.65;n(e,eg.length-1,Eh.length-1,(e,n,r)=>{let i=eg[e],a=Eh[n],o=Math.abs(a),s=Math.cos(a),[l,d,f]=c[e],p=e===0?.12:e===1?.75:1,m=1-.078*u*wh(i+.089,.03)*Math.max(0,s),h=wh(o-.73,.37)*wh(i+.022,.025),g=Math.sin(a)*(l*m+h*.003)*p,_=(s>0?d:f)*s*p;if(s>0){_+=.01*wh(o,.178)*wh(i+.011,.031),_+=(t.donna?.0165:.0185)*wh(o,.15)*wh(i+.032,.011),_+=.0068*wh(o-.165,.097)*wh(i+.036,.007),_-=.0025*wh(o-.13,.065)*wh(i+.041,.003),_-=.0016*wh(o,.048)*wh(i+.048,.006);let e=o-71/152,n=i-.005,r=Math.hypot(e/.178,n/.0055);_+=.005*h+.0033*wh(e,.28)*wh(i-.023,.009),_-=.0073*wh(e,.23)*wh(n,.016),_+=.0038*wh(e,.137)*wh(n,.006),_+=.0017*wh(r-1,.41);let a=i+.059-.0032*Math.min(1,(o/.3)**2);_+=wh(o,.29)*(.0037*wh(a-.004,.004)+.0044*wh(a+.0055,.004)-.0013*wh(a,.002)),_+=.0038*wh(o,.44)*wh(i+.088,.013),_-=.0023*wh(o,.37)*wh(i+.074,.006)}let v=Math.hypot((o-1.73-.9*(i+.033))/.166,(i+.033)/.025);g+=Math.sign(a)*(.0049*wh(v,1.1)+.0071*wh(v-.8,.31)+.0021*wh(o-1.62,.05)*wh(i+.042,.008)),r.set(g,i,_)},r(`viso`),(e,t)=>s(512+Eh[t]*152,l[e]),-1)}function ng(e,t,{Z:n,griglia:r}){let i=t.berretto?3:6;r(e,6,32,(e,t,n)=>{let r=1-e/6,i=t/32,a=Sh+(.5-i)*(3.03+.13*r),o=.079+.007*Math.sin(r*Sh)+.002*Math.sin(t*3.4+r*5);n.set(Math.sin(a)*o,-.012-r*(.128+.021*Math.sin(i*Sh)+.012*Ch(t)),Math.cos(a)*(o+.018+.012*r))},n(`capelli`,1),null,0,!1);for(let a=0;a<40;a++){let o=a>=19,s=o?(a-19+.5)/21:(a+.5)/19,c=Sh+(.5-s)*2.98,l=t.berretto?-.012:-.01,u=-.135-.037*Ch(a+i)-.023*Math.sin(s*Sh),d=[],f=[];for(let e=0;e<=7;e++){let t=e/7,n=c+(.5-s)*t*(o?.67:.32),r=.081+.011*Math.sin(t*Sh)+.004*t+(o?.005*t:0);f.push([Math.sin(n)*r,1.703+l+t*(u-l),.012+Math.cos(n)*(r+.016+.017*t)]),d.push(n)}xh(f,a,i);let p=o?1:3;r(e,7,p,(e,t,n)=>{let r=7-e,i=r/7,[a,s,c]=f[r],l=d[r],u=t/p*2-1,m=(o?.0019:.0125)*(1-.97*i**4),h=(1-u*u)*.0057*(1-.86*i*i);n.set(a-u*m*Math.cos(l)+h*Math.sin(l),s-1.703,c-.012+u*m*Math.sin(l)+h*Math.cos(l))},n(`capelli`,1+(a*7+i)%5),null,0,!1)}}function rg(e,{Z:t,griglia:n,tab:r,TL:i}){n(e,5,28,(e,t,n)=>{let a=Sh+(.5-t/28)*2.45,o=1-e/5,s=-.009-o*(.048-Math.cos(a)*.025+.007*Ch(t)),[c,,l]=r(i,s),u=.006+.002*Math.cos(t*3.5+o*2);n.set((c+u)*Math.sin(a),s,(l+u)*Math.cos(a))},t(`capelli`,2),null,0,!1)}function ig(e,{Z:t,griglia:n}){function r(e,t,n,r,i){let a=.183*(1-t)**2/.172,o=r*Math.cos(n)/Math.hypot(1,a);e.set(.015*t*t+r*Math.sin(n),-.02-.172*t+i+o*a,-.098-.061*(1-(1-t)**3)-o)}for(let i=0;i<18;i++){let a=i>9,o=i?a?1:3:12;n(e,10,o,(e,t,n)=>{let s=1-e/10,c=t/o,l=Math.sin(s*Sh),u=i?(a?.012:.137)*(1-.96*s**5):1,d=(i/9+(c-.5)*u)*Sh*2+s*.94,f=(.011+.023*l)*(1-.96*s**5)*(1-.17*wh(s-.2,.06)),p=Math.sin(d*2+8*s)*.0035*l,m=a?.006*l:.0034*Math.sin(c*Sh)*(1-s);r(n,s,d,i?f+m+p+(.005+.009*Ch(i))*s*s:f*.84,i?(.018-.036*Ch(i+17))*s*s:.016*s*s)},t(`capelli`,1+i%5),null,0,!i)}n(e,3,14,(e,t,n)=>{r(n,.22-e*.014,t*Sh*2/14,.025+(e&&e<3?.002:0),0)},t(`maschera`,1))}const ag=/* @__PURE__ */ new Map;function og(e,t,n,r){let i=[n.berretto,n.casco,n.capelli,n.donna].join(`:`),a=ag.get(i);a||(a=r.nuovoBanco(),tg(a,n,r),n.capelli===`lunghi`?ng(a,n,r):rg(a,r),n.capelli===`coda`&&ig(a,r),ag.set(i,a));let o=r.V(),s=e.Z.length;for(let n=0;n<a.P.length;n+=3)o.fromArray(a.P,n).applyMatrix4(t),e.P.push(o.x,o.y,o.z),o.fromArray(a.N,n).transformDirection(t),e.N.push(o.x,o.y,o.z);e.Z.push(...a.Z),e.U.push(...a.U),e.L.push(...a.L);for(let t of a.I)e.I.push(t+s)}const{sin:sg,cos:cg,abs:lg,PI:ug}=Math,dg=2*ug,fg=e=>Math.exp(-e*e),pg=(e,t,n)=>new P(e,t,n),mg=(e,t,n)=>e+(t-e)*n,hg=(e,t,n)=>Math.min(1,Math.max(0,(e-t)/(n-t)));function gg(e,t,n,r){let i=r.punto(0,0,1).sub(r.punto(0,0)),a=pg().crossVectors(i,t.su),o=r.centro(0),s=pg(),c=/* @__PURE__ */ new Map,[l,u]=r.raggi(.085,0),d=-1/0;for(let t=0;t<e.Z.length;t++)e.Z[t]>>6===n.gamba&&(e.Z[t]&63)>1&&(d=Math.max(d,e.U[2*t+1]));for(let r=0;r<e.I.length;r++){let f=e.I[r];if(!(e.Z[f]>>6!==n.gamba||(e.Z[f]&63)>1)){if(!c.has(f)){if(s.fromArray(e.P,f*3),!t.pancaImbarco&&e.U[2*f+1]!==d){s.sub(o);let e=s.dot(i),n=s.dot(a),r=s.dot(t.su),c=Math.hypot(e/l,n/u),d=c>.93?(.93/c-1)*hg(r,-.188,-.055):0;s.addScaledVector(i,e*d).addScaledVector(a,n*d).add(o)}c.set(f,e.Z.length),e.Z.push(e.Z[f]),e.P.push(s.x,s.y,s.z),e.N.push(e.N[3*f],e.N[3*f+1],e.N[3*f+2]),e.U.push(e.U[2*f],e.U[2*f+1]),e.L.push(e.L[f])}e.I[r]=c.get(f)}}}function _g(e,t,n,r){let{Z:i,griglia:a,tubo:o,uvQ:s,Q:c,lineaBusto:l,tagliBusto:u,bande:d}=r,f=l(t,n),p=n.variante,m=u(0),h=[],g=[],_=n.piuma?[2,4,4,4,5,3,1,3,3,2,2]:[2,2,3,2,3,2,1,2,2,2,2];for(let e=0;e<_.length;e++)for(let t=0;t<_[e];t++)h.push(n=>mg(m[e](n),m[e+1](n),t/_[e])),g.push(d[e]);h.push(m.at(-1)),gg(e,t,r,f);let v=(e,t)=>{let r=.006*sg(7*t+e*9+p)+.004*cg(e*34+t*4-p),i=.004*cg(13*t-e*19)*fg((e-.695)/.084),a=.007*fg((e-.043)/.031)-.005*fg((e-.084)/.017);return .012*fg(e/.137)+a+i+r*fg((e-.265)/.255)*(n.piuma?.58:1)},y=(e,t,n=0)=>f.punto(e,t,n+v(e,t));a(e,h.length-1,24,(e,t,n)=>{let r=dg*t/24-ug/2;n.copy(y(h[e](r),r))},(e,t)=>i(`busto`,2*g[e]+ +(lg(sg(dg*(t+.5)/24))>.86)),(e,t)=>s(n.piuma?c.piuma:c.giacca,t/24,h[e](dg*t/24-ug/2)));let b=t.petto.clone().addScaledVector(t.su,.042),x=t.petto.clone().addScaledVector(t.su,.141).addScaledVector(t.fr,.014),S=[[0,.084,.082],[.3,.082,.081],[.62,.076,.075],[.84,.074,.076],[.91,.073,.074],[.97,.076,.076],[1,.069,.07]];o(e,{tagli:S.map(e=>e[0]),lati:18,centro:e=>b.clone().lerp(x,e),assi:t.sx,raggi:e=>r.tab(S,e),zona:i(`collo`)});let C=h.length-3,w=(e,t)=>{let n=ug/2+(t-2)*.046;return y(h[e](n),n,[-.004,.003,.005,.003,-.004][t])};a(e,C,4,(e,t,n)=>n.copy(w(e,t)),(e,t)=>i(`imbottito`,t===1?14:13),null,0,!1);let T=(e,t,n)=>{let r=ug/2+e*dg*(.15-.03*t)+(n-2)*.048;return y(.14+.24*t,r,[-.009,.004,.009,.004,-.009][n])};for(let n of[-1,1]){a(e,10,4,(e,t,r)=>r.copy(T(n,e/10,t)),(e,t)=>i(`imbottito`,t===1?14:13),null,0,!1);let r=n===1&&p%2?.72:.94;a(e,4,6,(e,i,a)=>{let o=dg*i/6,s=1-lg(e-2)*.22;a.copy(T(n,r-.113+e*.028,2)).addScaledVector(t.sx,.006*s*cg(o)-n*.003).addScaledVector(t.fr,.0032*s*sg(o)+.003)},i(`imbottito`,15),null,1)}}const vg=[0,.035,.07,.117,.147,.18,.213,.24,.281,.31,.33,.365,.421,.46,.5,.54,.58,.614,.66,.707,.74,.79,.815,.851,.87,.889,.92],yg=e=>e<.24?0:e<.31?1:e<.58?2:e<.87?3:4;function bg(e,t,n,r,i){let{Z:a,griglia:o,tab:s,MANICA:c,spezzata:l,Q:u,uvQ:d}=i,f=r?-1:1,p=n.variante+2.7*r,m=l(t.spalle[r].clone().addScaledVector(t.sx,-f*.055).addScaledVector(t.su,-.008),t.gomiti[r],t.mani[r],.135),h=new N,g=pg(),_=t.sx.clone().multiplyScalar(f),v=vg.map((e,r)=>{let i=m(Math.min(1,e+.032)).sub(m(Math.max(0,e-.032))).normalize();r?_.applyQuaternion(h.setFromUnitVectors(g,i)):(_.addScaledVector(i,-i.dot(_)),_.lengthSq()<.01&&_.copy(t.su).addScaledVector(i,-i.dot(t.su)),_.normalize()),g.copy(i);let[a,o]=s(c,e),l=1+(n.piuma?.109*lg(sg(6*ug*e)):0),u=(n.largo>1?1.14:n.donna?.93:1)*l*(1-.27*hg(e,.835,.92));return{c:m(e),x:_.clone(),z:pg().crossVectors(_,i).normalize(),rx:u*a,rz:u*o}});o(e,vg.length-1,14,(e,t,n)=>{let{c:r,x:i,z:a,rx:o,rz:s}=v[e],c=vg[e],l=dg*t/14,u=.0028*sg(l*5+c*13+p)+.0021*cg(c*38-l*4)+.0052*fg((c-.5)/.128)*cg(55*c+2*cg(l));n.copy(r).addScaledVector(i,(o+u)*cg(l)).addScaledVector(a,(s+u)*sg(l))},e=>a(`imbottito`,r*32+yg((vg[e]+vg[e+1])/2)),(e,t)=>d(u.manica,t/14,1-vg[e]))}const xg=[[-.099,.05,.051,6],[-.096,.056,.057,6],[-.09,.057,.058,5],[-.078,.056,.056,5],[-.067,.055,.056,8],[-.063,.056,.057,6],[-.06,.055,.056,5],[-.037,.051,.053,6],[-.029,.046,.047,6],[-.024,.044,.046,7],[-.02,.047,.047,7],[-.004,.047,.045,6],[.001,.042,.041,6],[.013,.038,.036,6]],Sg=[[-.009,.035,.035],[.012,.042,.039],[.037,.046,.04],[.055,.046,.039],[.074,.044,.035],[.087,.04,.028],[.096,.033,.018],[.1,.018,.009],[.102,.002,.002]];function Cg(e,t,n,r,i){let{griglia:a,Z:o,verso:s}=i,c=r?-1:1,l=t.mani[r],u=s(l.clone().sub(t.gomiti[r]).normalize(),pg(r&&n.sciPortato?-1:-c,.2,0)),d=e=>o(`imbottito`,r*32+e),f=(e,t,n,r)=>e.set(t,n,r).applyQuaternion(u).add(l),p=(e,t)=>Math.sign(e)*lg(e)**t;a(e,xg.length-1,14,(e,t,n)=>{let[r,i,a]=xg[e],o=t/14*dg,s=.0016*sg(o*4+r*24);f(n,(i+s)*cg(o),r,(a+s)*sg(o))},e=>d(xg[e][3])),a(e,4,6,(e,t,n)=>{let r=ug*(1.24+t*.077),i=.048+.003*sg(e/4*ug)+.002*sg(t/6*ug);f(n,cg(r)*i,-.022+.006*e,sg(r)*i)},(e,t)=>d(t===1||t===4?8:7),null,.58,!1);let m=r===1&&t.palmoSci,h=e=>d(r&&n.sciPortato?e+4:e),g=t.bastoni?.[r]?.presa;if(g&&!(r&&n.sciPortato))return _m(e,g,a,d);let _=m&&Td(n.sciPortato),v=m&&_.larghi[1]/2,y=(e,n,r,i)=>e.set(n-_h.x,r-_h.y,i).applyQuaternion(t.spalla.q).add(m);if(a(e,Sg.length-1,14,(e,t,n)=>{let[r,i,a]=Sg[e],o=dg*t/14;if(m){let e=r-.052,t=.046-(.046-(.004+_.alto))*a/.038*p(sg(o),.88);y(n,t,_h.y+e,i*p(cg(o),.78)),r<.035&&n.lerp(f(pg(),i*cg(o),r,a*sg(o)),(.035-r)/.044)}else f(n,i*p(cg(o),.78),r,-.004+a*p(sg(o),.88))},(e,t)=>d(t<7?6:e<2?5:7)),r&&n.sciPortato){let t=[[-.045,.023,.009],[-.038,.034,.016],[-.021,.04,.021],[-.017,.042,.022],[-.014,.042,.022],[.011,.044,.022],[.018,.043,.021],[.023,.041,.018],[.029,.034,.009]];a(e,t.length-1,12,(e,n,r)=>{let[i,a,o]=t[e],s=dg*n/12,c=a*p(cg(s),.71),l=o*p(sg(s),.76);m?y(r,.048-l,i,c):f(r,c,i+.058,l)},e=>h(e===3?8:e>=6?7:5))}let b=m?[[.006,-.052],[v-.007,-.049],[v+.008,-.038],[v+.012,-.018],[v+.011,.005],[v+.006,.024],[v-.006,.033]]:[[.055,-.031],[.083,-.032],[.104,-.018],[.106,.007],[.095,.025],[.073,.033],[.06,.027]];for(let t=0;t<4;t++){let n=(t-1.5)*.0215*c,r=[0,.001,-.003,-.009][t];a(e,b.length-1,7,(e,t,i)=>{let a=dg*t/7,[o,s]=b[e],c=b[Math.max(0,e-1)],l=b[Math.min(b.length-1,e+1)],u=Math.atan2(l[1]-c[1],l[0]-c[0]),d=e===b.length-1?.006:.011,p=n+d*cg(a),h=d*sg(a);m?y(i,-s-h*cg(u)-r,o-h*sg(u),p):f(i,p,o+r-h*sg(u),s+h*cg(u))},e=>h(e<2?5:e===2?7:6))}let x=m?[[-.027,-.041,-.042,.012],[-.033,-.042,-.03,.016],[-.033,-v-.01,-.02,.016],[-.026,-v-.013,-.004,.015],[-.015,-v-.013,.011,.014],[-.008,-v-.009,.021,.01],[-.004,-v-.007,.025,.003]]:[[-.027,.016,.012,.012],[-.038,.034,.024,.017],[-.035,.049,.035,.018],[-.021,.059,.042,.016],[-.005,.063,.047,.014],[.004,.066,.047,.009],[.008,.067,.045,.002]];a(e,x.length-1,8,(e,t,n)=>{let[r,i,a,o]=x[e],s=dg*t/8,l=e*.255;m?y(n,-a,i+o*sg(s),-r-cg(s)*o):f(n,r*c+cg(l)*cg(s)*o,i-c*sg(l)*cg(s)*o,a+sg(s)*o)},e=>h(e<2?7:5))}function wg(e,t,n,r){let i=Array.from({length:6},()=>[]),{busto:a,collo:o,guanto:s,braccio:c,imbottito:l}=r,u=e.Z.slice(0,n).findLastIndex(e=>e>>6===c);for(;u&&e.Z[u-1]>>6===c;)u--;function d(t){let n=e.Z[t],r=n>>6;if(r===a)return 0;if(r===o)return 1;if(r===c||r===s)return 2+ +(r===s)+2*(t>=u);if(r!==l)return-1;let i=n&31;return i>=13?0:2+ +(i>=5)+2*!!(n&32)}for(let n=0;n<t.length;n+=3){let r=d(t[n]);if(r<0)continue;let a=new er;a.a.fromArray(e.P,3*t[n]),a.b.fromArray(e.P,3*t[n+1]),a.c.fromArray(e.P,3*t[n+2]),a.getArea()>1e-10&&i[r].push({f:a,i:n})}let f=pg(),p=pg(),m=pg(),h=pg();for(let r=n;r<e.Z.length;r++){let n=i[d(r)];if(!n?.length)continue;f.fromArray(e.P,3*r);let a=1/0,o;for(let e of n){e.f.closestPointToPoint(f,p);let t=f.distanceToSquared(p);t<a&&(a=t,o=e,m.copy(p))}m.toArray(e.P,3*r),o.f.getBarycoord(m,h),f.fromArray(e.N,3*t[o.i]).multiplyScalar(h.x),f.addScaledVector(p.fromArray(e.N,3*t[o.i+1]),h.y),f.addScaledVector(p.fromArray(e.N,3*t[o.i+2]),h.z),f.normalize().toArray(e.N,3*r)}}const Tg=[`leggera`,`media`,`alta`,`ultra`,`estrema`],Eg={leggera:{punti:1,mostra:1.8,scala:1,ombra:1024,raggio:30,morbida:1,gente:.6,paese:9,sentieri:5,impianti:.65,neve:.8,dettaglio:0,ao:0,contatto:0,rimbalzo:0,specchi:0,bagliore:0,raggi:0,particelle:.45,fiocchi:110,nevicata:2600,tracce:420,aniso:2,corpo:2,lontane:0,raggioOmbra:200,ombraMonti:1,ombraNubi:0,nubi:1,rilievo:1024,rilievoLargo:1024,scartoMonti:.0016,suolo:128,finezza:0,trame:2,gamma:0,sfocato:0,grana:.6,vignetta:.55,natura:{alberiVicini:14,alberiMedi:27,alberiLontani:800,sottobosco:34,massi:200,affioramenti:450,massiVicini:42,contatti:1,vento:1,cascate:0,neveFine:0},paesaggio:{boscoLontano:1900,nervature:0,tramaRoccia:256,tramaBosco:256}},media:{punti:2.1,mostra:3.2,scala:1.4,ombra:2048,raggio:42,morbida:1.1,gente:.85,paese:15,sentieri:9,impianti:.9,neve:1,dettaglio:1,ao:0,contatto:0,rimbalzo:0,specchi:0,bagliore:0,raggi:0,particelle:.75,fiocchi:260,nevicata:6e3,tracce:800,aniso:4,corpo:1,lontane:1024,raggioOmbra:240,ombraMonti:1,ombraNubi:1,nubi:2,rilievo:2048,rilievoLargo:1024,scartoMonti:.0012,suolo:256,finezza:0,trame:2,gamma:0,sfocato:0,grana:.6,vignetta:.55,natura:{alberiVicini:17,alberiMedi:33,alberiLontani:1100,sottobosco:56,massi:280,affioramenti:600,massiVicini:58,contatti:1,vento:1,cascate:.7,neveFine:1},paesaggio:{boscoLontano:2900,nervature:1,tramaRoccia:512,tramaBosco:512}},alta:{punti:3.2,mostra:5,scala:1.6,ombra:2048,raggio:48,morbida:1.15,gente:1,paese:22,sentieri:13,impianti:1,neve:1,dettaglio:2,ao:1,contatto:6,rimbalzo:6,specchi:10,bagliore:.5,raggi:.8,particelle:1,fiocchi:420,nevicata:12e3,tracce:1100,aniso:8,corpo:0,lontane:1024,raggioOmbra:300,ombraMonti:1,ombraNubi:1,nubi:2,rilievo:2048,rilievoLargo:2048,scartoMonti:8e-4,suolo:256,finezza:1,trame:4,gamma:0,sfocato:0,grana:.6,vignetta:.55,natura:{alberiVicini:21,alberiMedi:42,alberiLontani:1400,sottobosco:70,massi:330,affioramenti:700,massiVicini:70,contatti:1,vento:1,cascate:1,neveFine:1},paesaggio:{boscoLontano:3800,nervature:1,tramaRoccia:512,tramaBosco:512}},ultra:{punti:5.6,mostra:8.3,scala:2,oltre:1.25,esatti:!0,ombra:4096,raggio:56,morbida:1.3,gente:1.3,paese:34,sentieri:20,impianti:1.4,neve:1.35,dettaglio:3,ao:2,contatto:12,rimbalzo:14,specchi:28,bagliore:.5,raggi:1,particelle:1.3,fiocchi:900,nevicata:24e3,tracce:1100,aniso:16,corpo:0,lontane:2048,raggioOmbra:420,ombraMonti:1,ombraNubi:1,nubi:2,rilievo:4096,rilievoLargo:4096,scartoMonti:4e-4,suolo:512,finezza:2,trame:8,gamma:1,sfocato:1,grana:.6,vignetta:.55,natura:{alberiVicini:34,alberiMedi:74,alberiLontani:2400,sottobosco:120,massi:480,affioramenti:1100,massiVicini:120,contatti:1,vento:1,cascate:1,neveFine:1},paesaggio:{boscoLontano:4800,nervature:1,tramaRoccia:512,tramaBosco:512}},estrema:{come:`ultra`,punti:8.3,mostra:12,scala:2,oltre:1.5,ombra:6144,raggio:72,morbida:1.5,gente:1.6,paese:34,sentieri:24,impianti:1.9,neve:1.7,dettaglio:3,ao:2,contatto:12,rimbalzo:14,specchi:36,bagliore:.5,raggi:1,particelle:1.6,fiocchi:1300,nevicata:24e3,tracce:1100,aniso:16,corpo:0,lontane:4096,raggioOmbra:620,ombraMonti:1,ombraNubi:1,nubi:2,rilievo:4096,rilievoLargo:4096,scartoMonti:3e-4,suolo:512,finezza:2,trame:16,gamma:1,sfocato:1,grana:.6,vignetta:.55,natura:{alberiVicini:50,alberiMedi:110,alberiLontani:3400,sottobosco:180,massi:700,massiVicini:180,contatti:1,vento:1,cascate:1,neveFine:1},paesaggio:{boscoLontano:6500,nervature:1,tramaRoccia:1024,tramaBosco:1024}}};Tg.flatMap((e,t)=>[.8,1].map(t=>({nome:e,k:t})));const e_=/* @__PURE__ */ new Set,t_={nome:`media`,livello:`media`,ferma:!0,ora:{...Eg.media},suCambio(e){return e_.add(e),()=>e_.delete(e)},avvisi:()=>[...e_].map(e=>()=>e(t_.ora,t_.nome))};function n_(e,t,n=null){let r={};for(let n of Object.values(t))for(let t in n)r[t]=e[t];let i=(i,a)=>{Object.assign(e,r,t[a],t[t_.livello]),n?.(e)};return i(t_.ora,t_.nome),t_.suCambio(i)}function r_(e){let t=e.attributes.position.array,n=e.index.array,r=new Uint8Array(n.length/3),i=/* @__PURE__ */ new Uint32Array(32);for(let e=0,a=0;e<n.length;e+=3,a++){let o=3*n[e],s=3*n[e+1],c=3*n[e+2],l=(t[o+1]+t[s+1]+t[c+1])/3,u=31-Math.min(31,Math.max(0,Math.floor(l*160)));r[a]=u,i[u]+=3}let a=0;for(let e=0;e<i.length;e++){let t=i[e];i[e]=a,a+=t}let o=new n.constructor(n.length);for(let e=0,t=0;e<n.length;e+=3,t++){let a=r[t],s=i[a];o[s]=n[e],o[s+1]=n[e+1],o[s+2]=n[e+2],i[a]+=3}n.set(o)}const i_=.131,a_=Math.cos(i_),o_=Math.sin(i_);function s_(e,t){let{position:n,normal:r,strato:i}=e.attributes,a=e.morphAttributes.position[2],o=t===`alpinismo`;for(let e=0;e<n.count;e++){if(i.getY(e)<7)continue;let t=n.getZ(e),s=n.getY(e);if(o){let r=i.getX(e);if(t>0)n.setZ(e,t-.021),r===B.metallo&&a.getZ(e)>.009&&s>.06&&n.setY(e,s-.003);else if(r!==B.gomma||t<-.145){n.setZ(e,t+.042);let i=n.getX(e);r===B.metallo&&Math.abs(t+.168)<.004&&s>.06&&Math.abs(i)<.036&&n.setX(e,Math.sign(i)*.017)}}else if(t<-.116)n.setZ(e,t+.027),i.getX(e)===B.plastica&&s>.075&&t>-.22&&n.setY(e,s+7e-4);else if(s>.06&&(a.getY(e)!==0||a.getZ(e)!==0)){let i=s-.098,a=t-.226,o=r.getY(e),c=r.getZ(e);n.setY(e,.098+i*a_+a*o_),n.setZ(e,.226+a*a_-i*o_),r.setY(e,o*a_+c*o_),r.setZ(e,c*a_-o*o_)}}}const c_=Math.PI/3;function l_(e,t,n,r){let i=n.map(([e,n,r,i])=>[[n,t,e],[n,r,e],[.62*n,i,e],[-.62*n,i,e],[-n,r,e],[-n,t,e]]),a=[];for(let e=1;e<i.length;e++){let t=i[e-1],n=i[e];for(let e=0;e<5;e++)a.push([t[e],t[e+1],n[e+1],n[e]])}for(let[e,t]of[[i[0],-1],[i.at(-1),1]])for(let n of[[e[0],e[1],e[4],e[5]],[e[1],e[2],e[3],e[4]]])a.push(t<0?n.reverse():n);e(a,r)}function u_(e,t,n,r,i,a){let o=n.alto,s=n.larghi[1]/2,c=a?.163:.15,l=a?-.164:-.15,u=i,d=[[c,s*.91,u+.013,u+.021],[.255,s*.43,o+.004,o+.012]],f=[[-.264,s*.46,o+.008,o+.015],[l,s*.87,u+.021,u+.034]];if(r||(d.splice(1,0,[.185,s*.86,u+.019,u+.028],[.229,s*.61,u-.002,u+.006]),f.splice(1,0,[-.213,s*.72,u+.008,u+.024],[-.182,s*.84,u+.036,u+.046])),l_(e,o,d,1),l_(e,o,f,1),e(t(l,c,s*.76,s*.72,o,i,i,.94).slice(0,3),1),r)return;for(let n of[-1,1]){let r=(e,t)=>e.map(e=>e.map(([e,r,i])=>[e+n*t,r,i]));e(r(t(c-.017,c+.023,.009,.012,u+.009,u+.023,u+.029,.72),s*.69),2),e(r(t(-.213,-.104,.004,.006,o-.002,o+.016,o+.007),s+.006),2)}let p=(e,t)=>[e*s*(.26-.09*t),u+.0286-.022*t,.185+.044*t];e([[p(1,.08),p(-1,.08),p(-1,.72),p(1,.72)]],2);let m=(e,t,n,r)=>[[t,n,e],[-t,n,e],[-t,n-r,e],[t,n-r,e]],h=[m(-.284,s*.53,u+.034,.009),m(-.25,s*.42,u+.026,.011),m(-.19,s*.34,u+.041,.016)];for(let t=1;t<3;t++){let n=h[t-1],r=h[t];for(let t=0;t<4;t++){let i=(t+1)%4;e([[n[t],n[i],r[i],r[t]]],t===0?2:1)}}e([[...h[0]].reverse()],2);for(let t of[-1,1]){let n=e=>{let n=.009*Math.cos(e),r=.84+n*(n<0?.12/.031:.03/(l+.182));return[t*(s*r+6e-4),u+.019+.009*Math.sin(e),-.182+n]};for(let r=0;r<6;r+=3){let i=[0,1,2,3].map(e=>n((r+e)*c_));e([t>0?i.reverse():i],2)}}}function d_(e,t,n,r,i,a){let o=[],s=[];for(let c=0;c<=8;c++){let l=Math.PI*(c/8-.5),u=Math.cos(l),d=Math.sin(l)*a,f=r+(i-r)*u,p=n*(.6+.4*u),m=t+.019*u,h=[[d,f-.006,m-p],[d,f,m-p],[d,f,m+p],[d,f-.006,m+p]];if(c){let t=o.at(-1);for(let n=0;n<3;n++){let r=[t[n],t[n+1],h[n+1],h[n]];n===1?e([r],c===4||c===5?2:1):s.push(r)}}o.push(h)}e(s,1);for(let t of[-1,1]){let n=o[4+2*t],r=o[4+3*t];function i(e,n,r){let i=e[1][0],a=e[1][1],o=e[1][2]+n*(e[2][2]-e[1][2]);return[i+t*r*.86,a+r*.55,o]}let a=(a,o,s,c)=>{let l=[i(n,a,s),i(n,o,s),i(r,o,c),i(r,a,c)];e([t>0?l:l.reverse()],2)};a(.06,.19,.001,.005),a(.81,.94,.001,.005),a(.23,.77,.013,.004);for(let a of[.23,.77]){let o=[i(n,a,.013),i(r,a,.004),i(r,a,0),i(n,a,0)];e([a>.5==t>0?o:o.reverse()],1)}let s=[i(n,.23,.013),i(n,.77,.013),i(n,.77,.001),i(n,.23,.001)];e([t>0?s.reverse():s],1)}}function f_(e,t,n,r,i,a){let o=n.alto;e(t(-.132,.132,.065,.06,o,i,i,.96),1);let s=r?4:7,c;for(let t=0;t<=s;t++){let n=t/s*2-1,r=.065*n,o=-.15+.046*n*n,l=.208-.055*n*n,u=(e,t)=>a?[r*(1-.18*e),i+.074-.02*e-(o+.15)*.4+t,o+e*l]:[r*(1-.18*e),i-.006+e*l,o+.024*e-t],d=[u(0,0),u(1,0),u(1,.009),u(0,.009)];if(c)for(let t=0;t<3;t++)e([[c[t],d[t],d[t+1],c[t+1]]],t===1?2:1);else e([[d[0],d[1],d[2],d[3]]],2);c=d}if(e([[c[3],c[2],c[1],c[0]]],2),!r){for(let t of[1,-1]){let n=[[-.135,.023],[-.103,.026],[.012,.004],[.116,.007]],r=[[-.124,.068],[-.095,.079],[.017,.032],[.111,.02]],a;for(let s=0;s<n.length;s++){let[c,l]=n[s],[u,d]=r[s],f=[[t*.067,o,c],[t*.067,i+l,c],[t*.066,i+d,u],[t*.059,i+d,u]];if(a)for(let n=0;n<3;n++){let r=[a[n],a[n+1],f[n+1],f[n]];e([t>0?r:r.reverse()],n===1?2:1)}a=f}let s=(e,n)=>[t*.069,i+.049+n*Math.sin(e),-.095+n*Math.cos(e)];for(let n=0;n<6;n+=2){let r=[s(0,0),s(n*Math.PI/3,.012),s((n+1)*Math.PI/3,.012),s((n+2)*Math.PI/3,.012)];e([t<0?r:r.reverse()],1)}}d_(e,.001,.025,i+.034,i+.126,.065),d_(e,.088,.017,i+.015,i+.073,.061)}}const p_={boscoLontano:3800,neveSulBosco:.2,tramaRoccia:512,tramaBosco:512},m_={alphaToCoverage:!0,blending:5,blendSrc:201,blendDst:200,blendSrcAlpha:200,blendDstAlpha:201};function h_(e,t,n){let r=t?.8:1,i=Math.max(0,Math.min(1,e.y/.045)),a=e.z<0?.022:.03,o=e.y>0?r*.974:1,s=r*(1-a*i*i*(3-2*i));if(n){let t=-r*e.z*a*6*i*(1-i)/.045;n.x/=r,n.z/=s,n.y=(n.y-t*n.z)/o;let c=Math.hypot(n.x,n.y,n.z)||1;n.x/=c,n.y/=c,n.z/=c}return e.x*=r,e.z*=s,e.y*=o,e}function g_(e,t,n){let{position:r,normal:i}=e.attributes,a={},o={};for(let e=0;e<r.count;e++)a.x=r.getX(e),a.y=r.getY(e)-n,a.z=r.getZ(e),o.x=i.getX(e),o.y=i.getY(e),o.z=i.getZ(e),h_(a,t,o),r.setXYZ(e,a.x,a.y+n,a.z),i.setXYZ(e,o.x,o.y,o.z)}const __={sci:Object.keys(Cd),tavole:Object.keys(wd),scarponi:Object.keys(of),morbidi:Object.keys(sf)},v_=(e,t,n)=>e[(Math.floor(t/5)+t%5*n)%e.length],y_=e=>e.startsWith(`t-`);function b_(e,t=!1){return t?{sci:__.sci.find(e=>Cd[e].forma===`bimbo`)??`cresta`,tavola:__.tavole.find(e=>wd[e].forma===`bimba`)??`t-cresta`,scarponi:`s-folletto`,morbidi:v_(__.morbidi,e,2)}:{sci:v_(__.sci.filter(e=>Cd[e].forma!==`bimbo`),e,2),tavola:v_(__.tavole.filter(e=>wd[e].forma!==`bimba`),e,5),scarponi:v_(__.scarponi.filter(e=>e!==`s-folletto`),e+1,3),morbidi:v_(__.morbidi,e+3,2)}}const x_=[1024,512],S_={sci:[44,26],tavola:[72,42]};function C_(e){let t=y_(e),n=Math.max(0,(t?__.tavole:__.sci).indexOf(e)),[r,i]=t?S_.tavola:S_.sci;return{x:n%2*512,y:(t?5*S_.sci[0]:0)+(n>>1)*r,w:512,d:i,s:r-i}}const w_=(e,t,n,r=!1)=>[e.x+1.5+t*(e.w-3),r?e.y+e.d+1+n*(e.s-2):e.y+1+n*(e.d-2)],T_=[[-1,-.985,-.95,-.86,-.6,-.3,0,.25,.5,.7,.82,.9,.96,.99,1],[-1,-.95,-.7,0,.55,.82,.93,1],[-1,-.8,0,.75,1]],E_=[[-1,-.985,-.94,-.85,-.72,-.4,0,.4,.72,.85,.94,.985,1],[-1,-.95,-.78,0,.78,.95,1],[-1,-.8,.8,1]];function e1(e,t,n=!1,r=1){let i=(n?E_:T_)[t].map(n=>{let i=n*(n>0?e.avanti:e.dietro),a=bl(e,-i),o=a.y+(t<2?e.ponte*Math.max(0,1-(i/e.tocca[i>0?0:1])**2)*.35:0);return{z:i,w:a.w*r,y:o,h:a.h,a:o+a.sp,l:(i+e.dietro)/(e.avanti+e.dietro)}}),a=[],o=Math.max(...e.larghi)/2/.965,s=e=>.5-e/o/2,c=n?.004:.007;for(let n=0;n+1<i.length;n++){let r=i[n],o=i[n+1],l=Math.max(r.w-c,r.w*.6),u=Math.max(o.w-c,o.w*.6),d=(e,t,n)=>[t,n,e.z],f=(e,t)=>[[r.l,s(e)],[r.l,s(-e)],[o.l,s(-t)],[o.l,s(t)]];if(e.rondine&&t<2&&(r.h>0||o.h>0)){let e=(e,t,n,i)=>{a.push([[d(r,e,r.a),d(r,t,r.a),d(o,i,o.a),d(o,n,o.a)],B.grafica,[[r.l,s(e)],[r.l,s(t)],[o.l,s(i)],[o.l,s(n)]],.3],[[d(r,t,r.y),d(r,e,r.y),d(o,n,o.y),d(o,i,o.y)],B.soletta,[[r.l,s(-t)],[r.l,s(-e)],[o.l,s(-n)],[o.l,s(-i)]],0])};e(l,r.h,u,o.h),e(-r.h,-l,-o.h,-u)}else t<2&&a.push([[d(r,l,r.a),d(r,-l,r.a),d(o,-u,o.a),d(o,u,o.a)],B.grafica,f(l,u),.3]);if(t<2)for(let e of[1,-1]){let t=[d(r,e*r.w,r.a-.0035),d(r,e*l,r.a),d(o,e*u,o.a),d(o,e*o.w,o.a-.0035)],n=[[r.l,s(e*r.w)],[r.l,s(e*l)],[o.l,s(e*u)],[o.l,s(e*o.w)]],i=[d(r,e*r.w,r.y),d(r,e*r.w,r.a-.0035),d(o,e*o.w,o.a-.0035),d(o,e*o.w,o.y)];a.push([e>0?t:[t[1],t[0],t[3],t[2]],B.grafica,e>0?n:[n[1],n[0],n[3],n[2]],.98],[e>0?i:[i[1],i[0],i[3],i[2]],B.fianco,null,.5])}else a.push([[d(r,r.w,r.a),d(r,-r.w,r.a),d(o,-o.w,o.a),d(o,o.w,o.a)],B.grafica,f(r.w,o.w),.3]);e.rondine&&t<2&&(r.h>0||o.h>0)||a.push([[d(r,-r.w,r.y),d(r,r.w,r.y),d(o,o.w,o.y),d(o,-o.w,o.y)],B.soletta,[[r.l,s(r.w)],[r.l,s(-r.w)],[o.l,s(-o.w)],[o.l,s(o.w)]],0])}if(t<2)for(let[e,t]of[[i[0],-1],[i.at(-1),1]]){let n=[[e.w,e.y,e.z],[-e.w,e.y,e.z],[-e.w,e.a,e.z],[e.w,e.a,e.z]];a.push([t<0?[n[1],n[0],n[3],n[2]]:n.slice().reverse(),B.fianco,null,.5])}return a}const t1=(e,t,n,r,i,a,o,s=.8)=>{let c=[[n,i,e],[-n,i,e],[-r,i,t],[r,i,t],[n*s,a,e],[-n*s,a,e],[-r*s,o,t],[r*s,o,t]],l=(e,t,n,r)=>[c[e],c[t],c[n],c[r]];return[l(4,5,6,7),l(0,4,7,3),l(1,2,6,5),l(3,7,6,2),l(0,1,5,4)]};function n1(e,t,n=.05,r=!1){let i=[];return t>1||u_((e,t)=>e.forEach(e=>i.push([e,B.plastica,null,t])),t1,e,t,n,r),i}const r1=.27,i1=e=>Math.PI/2-e*.2;function a1(e){return y_(e)?Ed(e).alto*1.03+vp-.002:.056-(Td(e).attacco===`alpinismo`?.0015:0)}function o1(e,t,n,r,i=e.alto+.018,a=!1){if(t>1)return[];let o=Math.cos(r),s=Math.sin(r),c=[];return f_((e,t)=>e.forEach(e=>c.push([e.map(([e,t,r])=>[e*o+r*s,t,n-e*s+r*o]),B.plastica,null,t])),t1,e,t,i,a),c}function s1(e,t,n){if(t===`scarpa`){if(n<5){let t=of[e.scarponi];return[t.guscio,t.scuro,t.gambale,t.leva,0xc4cad0][n]}let t=sf[e.morbidi];return[t.tela,t.imbottito,t.pelle,t.lacci??t.rotella[0],t.suola][n-5]}if(t===`bastone`)return Cd[e.sci].asta;let r=t===`sci`?Cd[e.sci]:wd[e.tavola];return[0xffffff,r.fianco,r.c1,r.c2][n]}const c1=/* @__PURE__ */ new Map,l1=new I;function u1(e,t,n){let r=[],i=[],a=[],o=[],s=[],c=[],l=C_(t),u={[B.fianco]:[n.fianco],[B.plastica]:[0,n.c1,n.c2]},d=[0,0,0];for(let[t,n,f,p]of e){let e=r.length/3,[m,h,g,_]=t,v=h.map((e,t)=>e-m[t]),y=_.map((e,t)=>e-m[t]);d[0]=v[1]*y[2]-v[2]*y[1],d[1]=v[2]*y[0]-v[0]*y[2],d[2]=v[0]*y[1]-v[1]*y[0];let b=Math.hypot(...d);if(b<1e-12){let e=g.map((e,t)=>e-m[t]);d[0]=v[1]*e[2]-v[2]*e[1],d[1]=v[2]*e[0]-v[0]*e[2],d[2]=v[0]*e[1]-v[1]*e[0],b=Math.hypot(...d)||1}l1.set(n===B.plastica?u[n][p]:u[n]?.[0]??0xffffff);for(let[e,c]of t.entries()){r.push(...c),i.push(d[0]/b,d[1]/b,d[2]/b);let[t,u]=f?w_(l,f[e][0],f[e][1],n===B.soletta):[0,0];a.push(t/x_[0],1-u/x_[1]),o.push(l1.r,l1.g,l1.b),s.push(n,n===B.plastica?.5:p)}c.push(e,e+1,e+2,e,e+2,e+3)}let f=new li;for(let[e,t,n]of[[`position`,r,3],[`normal`,i,3],[`uv`,a,2],[`color`,o,3],[`strato`,s,2]])f.setAttribute(e,new L(t,n));return f.setIndex(c),f}function d1(e,t){let{position:n,normal:r,strato:i}=e.attributes,a=Math.cos(.052),o=Math.sin(.052);for(let e=0;e<n.count;e++){if(i.getY(e)<7)continue;let s=n.getZ(e),c=n.getY(e),l=i.getX(e);if(t)s>=-.139&&s<=-.117&&c>.047&&c<.057&&[B.plastica,B.gomma].includes(l)&&n.setY(e,c-.00192);else if(l===B.gomma&&s>-.186&&s<-.176&&c>.075&&c<.077)n.setY(e,c+.0018);else if(l===B.gomma&&s>.147&&s<.161&&c>.086&&c<.089)n.setY(e,c+6e-4);else if(Math.abs(n.getX(e))<.032&&s>-.179&&s<-.137&&c>.049&&c<.059&&(l===B.metallo||l===B.plastica&&c>.055)){let t=c-.05428,i=s+.158,l=r.getY(e),u=r.getZ(e);n.setY(e,.05284+t*a+i*o),n.setZ(e,-.158+i*a-t*o),r.setY(e,l*a+u*o),r.setZ(e,u*a-l*o)}}}function f1(e,t,n,r,i){let a=(y_(e)?wd:Cd)[e],o=wp(e,t,i),s=C_(e),c=o.attributes.uv,l=o.attributes.strato,u=o.attributes.color;!t&&!y_(e)&&d1(o,Td(e).attacco===`alpinismo`),r&&s_(o,r),o.morphAttributes={};let d=[`fianco`,`c1`,`c2`].filter(e=>n[e]!==a[e]).map(e=>[new I(a[e]),new I(n[e])]);for(let e=0;e<c.count;e++){let t=l.getX(e);if(t===B.grafica||t===B.soletta){let n=t===B.soletta,[r,i]=w_(s,c.getY(e),n?(c.getX(e)-.5)*2:c.getX(e)*2,n);c.setXY(e,r/x_[0],1-i/x_[1])}for(let[t,n]of d)Math.abs(u.getX(e)-t.r)+Math.abs(u.getY(e)-t.g)+Math.abs(u.getZ(e)-t.b)<.004&&u.setXYZ(e,n.r,n.g,n.b)}return o.rotateY(Math.PI)}const p1=e=>e===`vicino`&&t_.ora.finezza>=2,m1={compatto:-2,trasporto:-1,vicino:-1,medio:0,lontano:1,puntino:2};function h1(e,t=`medio`,n={},r=!1){return g1(e,t,n,r,!1)}function g1(e,t,n,r,i){let a=r&&(y_(e)||t===`medio`||t===`vicino`),o=i&&Cd[e]?.forma===`bimbo`,s=y_(e),c=(s?wd:Cd)[e]??Cd.cresta,l={fianco:c.fianco,c1:c.c1,c2:c.c2,...n},u=`${o?`junior,`:``}${e},${t},${Number(p1(t))},${l.fianco},${l.c1},${l.c2},`,d=u+Number(a);if(c1.has(d))return c1.get(d);let f=s?Ed(e):o?ml(Td(e)):Td(e),p=m1[t]??0,m;if(p<0){let n=p1(t)?0:-p;m=f1(e,s&&a?-p:n,l,!s&&a&&f.attacco,o),s&&(m=El([_1(m),...[1,-1].map(t=>{let r=a1(e)-f.alto*1.03,i=yp(t,n,l.c1,l.c2,f.alto<.01,r);return i.morphAttributes={},a&&g_(i,c.forma===`bimba`,r),_1(i.rotateY(a?i1(t)-Math.PI:-Math.PI/2+t*.2).translate(0,f.alto*1.03,t*r1))})]))}else m=u1([...e1(f,p,s),...s?[1,-1].flatMap(t=>o1(f,p,t*r1,i1(t),a?a1(e):void 0,!a)):n1(f,p,a?a1(e):void 0,a)],e,l);let h=!s&&t===`vicino`&&c1.get(u+Number(!a));if(!s&&!h&&p1(t)&&r_(m),h){m.setIndex(h.index);for(let e of[`uv`,`color`,`strato`])m.setAttribute(e,h.attributes[e])}return m.computeBoundingSphere(),c1.set(d,m),m}function _1(e){let t=new li;for(let n of[`position`,`normal`,`uv`,`color`,`strato`])t.setAttribute(n,e.attributes[n]);return t.setIndex(e.index??[...Array(e.attributes.position.count).keys()]),t}const v1=(e,t)=>{let n=_1(e);return n.setAttribute(`position`,e.attributes.position.clone()),n.setAttribute(`normal`,e.attributes.normal.clone()),n.applyMatrix4(t)},y1=(e,t,n,r=0,i=0,a=0)=>new it().compose(new P(e,t,n),new N().setFromEuler(new mt(r,i,a)),new P(1,1,1));function b1(e,{livello:t=`medio`,colori:n,bastoni:r=!1}={}){let i=!y_(e)&&t===`vicino`?`trasporto`:t,a=`portata,${e},${i},${Number(p1(i))},${JSON.stringify(n??0)},${r}`;if(c1.has(a))return c1.get(a);let o=h1(e,i,n),s=o;if(!y_(e)){let n=[v1(o,y1(.004,0,0,0,0,-Math.PI/2)),v1(o,y1(-.004,0,0,0,0,Math.PI/2))];if(r){let r=_1(Sp(e,t===`vicino`?1:2));for(let e of[1,-1])n.push(v1(r,y1(e*.03,.075,.55,Math.PI/2+e*.012)))}s=El(n)}return s.computeBoundingSphere(),c1.set(a,s),s}function x1(e,t,n){let r=b1(e,{livello:n}).clone(),{position:i}=r.attributes,a=Td(e),o=.35,s=(t.dietro-t.avanti)/2;for(let e=0;e<i.count;e++){let n=i.getZ(e),r=i.getX(e),c=n;if(Math.abs(n)>o){let s=n>0?`avanti`:`dietro`,l=(t[s]-o)/(a[s]-o);c=Math.sign(n)*(o+(Math.abs(n)-o)*l);let u=bl(t,-c).y-bl(a,-n).y;i.setX(e,r+Math.sign(r)*u)}i.setZ(e,c+s)}return r.computeVertexNormals(),r.computeBoundingBox(),r.computeBoundingSphere(),r.userData.zone=[],r.morphAttributes={position:[],normal:[]},r}function S1(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new li;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=C1(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=C1(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function C1(e){let t,n,r,i=-1,a=0;for(let s=0;s<e.length;++s){let c=e[s];if(t===void 0&&(t=c.array.constructor),t!==c.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=c.itemSize),n!==c.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=c.normalized),r!==c.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;let l=c.isInterleavedBufferAttribute?o:c.gpuType;if(i===-1&&(i=l),i!==l)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=c.count*n}let s=new t(a),c=new br(s,n,r),l=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=l/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);c.setComponent(t+e,i,n)}}else s.set(r.array,l);l+=r.count*n}return i!==void 0&&(c.gpuType=i),c}const w1=/* @__PURE__ */ new Float64Array(1),T1=new Int32Array(w1.buffer);function E1(e,t=1e-4){t=Math.max(t,2**-52);let n=e.getIndex(),r=Object.values(e.attributes),i=0;for(let e of r)i+=e.itemSize;let a=r.length>0?r[0].count:0,o=n?n.count:a,s=t*.5,c=10**Math.log10(1/t),l=s*c,u=new Float64Array(a*i),d=0;for(let e of r){let t=e.itemSize;for(let n=0;n<a;n++)for(let r=0;r<t;r++){let t=Math.trunc(e.getComponent(n,r)*c+l)+0;u[n*i+d+r]=t===t?t:.5}d+=t}let f=1;for(;f<a*2;)f<<=1;let p=f-1,m=new Uint32Array(f).fill(0xffffffff),h=new Uint32Array(a).fill(0xffffffff),g=new Uint32Array(a),_=new Uint32Array(o),v=0;for(let e=0;e<o;e++){let t=n?n.getX(e):e,r=h[t];if(r===0xffffffff){let e=t*i,n=-0x7ee3623b;for(let t=0;t<i;t++)w1[0]=u[e+t],n^=T1[0]^T1[1],n=Math.imul(n,0x9e3779b1),n^=n>>>16;n=Math.imul(n,0x85ebca6b),n^=n>>>13,n=Math.imul(n,0xc2b2ae35),n^=n>>>16;let a=n&p;for(;;){let n=m[a];if(n===0xffffffff){g[v]=t,r=v++,m[a]=t;break}let o=n*i,s=!0;for(let t=0;t<i;t++)if(u[o+t]!==u[e+t]){s=!1;break}if(s){r=h[n];break}a=a+1&p}h[t]=r}_[e]=r}let y=g.subarray(0,v),b=/* @__PURE__ */ new Map,x=e.clone();for(let t in e.attributes)x.setAttribute(t,e0(e.attributes[t],y,b));for(let t in e.morphAttributes)x.morphAttributes[t]=e.morphAttributes[t].map(e=>e0(e,y,b));return x.setIndex(v>65535?new Sr(_.buffer,1):new xr(_,1)),x}function e0(e,t,n=/* @__PURE__ */ new Map){let r=e.isInterleavedBufferAttribute,i=r?e.data:e,a=r?i.stride:e.itemSize,o=r?n.get(i):void 0;if(o===void 0){let s=new i.array.constructor(t.length*a);for(let e=0;e<t.length;e++)for(let n=0;n<a;n++)s[e*a+n]=i.array[t[e]*a+n];(o=r?new i.constructor(s,a,i.meshPerAttribute):new e.constructor(s,e.itemSize,e.normalized,e.meshPerAttribute)).setUsage(i.usage),r&&n.set(i,o)}let s=r?new e.constructor(o,e.itemSize,e.offset,e.normalized):o;return s.name=e.name,r||(s.gpuType=e.gpuType),s}const t0=[[`#e9ecef`,`#d3222a`,`#15181c`,`CRESTA`,`cime`],[`#14181f`,`#ffb52e`,`#f4f6f8`,`LARICE`,`righe`],[`#0f5c8a`,`#8fe0ff`,`#ffffff`,`BORA`,`onde`],[`#c1121f`,`#f6e7c8`,`#ffffff`,`STUBE`,`rombi`],[`#2f4a38`,`#e08a2c`,`#f2ead2`,`ORSO`,`curve`],[`#5a2ea6`,`#3fe0c8`,`#ffffff`,`VENTO`,`schegge`],[`#f2b90f`,`#1c2f57`,`#1c2f57`,`MALGA`,`righe`],[`#d8dde2`,`#2aa7c9`,`#1b2a38`,`GELO`,`cime`]],n0=[[`#f2efe6`,`#1f7fb8`,`#15181c`,`TRE CORNI`,`cime`],[`#17191e`,`#e8432e`,`#f4f6f8`,`NOTTE`,`curve`],[`#e8772e`,`#3a1c4a`,`#fff4e0`,`TRAMONTO`,`onde`],[`#1c6b5a`,`#f2d06b`,`#fbf6e6`,`BOSCO`,`schegge`]];t0.length,n0.length;const r0=[`nerofumo`,`cristallo`,`brace`],i0=[[1513758,0xff8a1c],[0xd9dde2,2064312],[0xb3202a,0xf2efe6]];function a0(e){let t=new ns([[.021,.075,0],[.049,.056,.009],[.074,-.028,.018],[.073,-.097,.021],[.053,-.127,.02],[.037,-.108,.011],[.034,-.037,-.007],[.036,.05,-.005],[.021,.075,0]].map(([e,t,n])=>new P(e,t,n))),n=new wl(1),r=t.getPoints(32),i=[[-.008,-.0013],[.008,-.0013],[.008,.0013],[-.008,.0013]],a=[],o=[];for(let e=0;e<r.length;e++){let n=e/(r.length-1),s=t.getTangent(n),c=new P().crossVectors(s,new P(0,0,1)).normalize().applyAxisAngle(s,1.3*Math.sin(n*Math.PI)-.5),l=new P().crossVectors(c,s);for(let[t,n]of i)a.push(...r[e].clone().addScaledVector(l,t).addScaledVector(c,n).toArray());if(e>0)for(let t=0;t<4;t++){let n=4*(e-1)+t,r=4*(e-1)+(t+1)%4;o.push(n,n+4,r,r,n+4,r+4)}}let s=new li;return s.setAttribute(`position`,new L(a,3)),s.setIndex(o),s.computeVertexNormals(),n.aggiungi(a,s.attributes.normal.array,o,B.stoffa,2500658),n.scatola(.014,.013,.024,B.gomma,1645601,.039,.043,.001),n.scatola(.002,.006,.02,B.vernice,e,.046,.043,.001),n.geometria()}function o0(e){let[t,n]=i0[e],r=e=>new I(e).getHex(),i=Sp(r0[e],0,{asta:r(t),c1:r(n),c2:r(n)});return El([-1,1].map(e=>{let t=El([i,a0(n)]);return t.rotateY(e===1?0:Math.PI).rotateZ(.025*e),t.computeBoundingBox(),t.translate(.036*e,-t.boundingBox.min.y,.013*e),t}))}function s0(e){let t=e.startsWith(`tavola`)||e===`snow`,n=Number(e.at(-1))||0,r=t?.292:.124,i=e===`scio`?1.68:e===`snow`||e.startsWith(`tavola`)?1.54:1.58+.05*(Number(e.at(-1))*3%5),a=t?`t-cresta`:`cristallo`,o=h1(a,`vicino`).clone(),s=(t?wd:Cd)[a],c=function(e,t){let[n,r]=(t?n0:t0)[e];return{c1:t?`#171a22`:n,c2:r,fianco:r}}(n,t),l=Object.keys(c).map(e=>[new I(s[e]),new I(c[e])]),u=o.attributes.color;o.computeBoundingBox();let{position:d,normal:f,uv:p,strato:m}=o.attributes,{min:h,max:g}=o.boundingBox,_=i/2,v=t?.5+n*.125:n*.0625,y=t?.125:.0625;for(let e=0;e<d.count;e++){let n=d.getZ(e),a=Math.abs(n),o=t?.42:.3,s=a<o?1:(_-o)/((n<0?-h.z:g.z)-o),c=Math.sign(n)*(a<o?a:o+s*(a-o));d.setXYZ(e,d.getX(e),d.getY(e)-.02,c);let b=f.getX(e),x=f.getY(e),S=f.getZ(e)/s,C=Math.hypot(b,x,S)||1;f.setXYZ(e,b/C,x/C,S/C);let w=m.getX(e);for(let[t,n]of l)if(Math.abs(u.getX(e)-t.r)+Math.abs(u.getY(e)-t.g)+Math.abs(u.getZ(e)-t.b)<.004){u.setXYZ(e,n.r,n.g,n.b);break}if(w===B.grafica||w===B.soletta){let t=w===B.grafica,n=ue.clamp(.5+(t?-1:1)*d.getX(e)/r*.98,.02,.98),a=ue.clamp(.5+c/i,.004,.996);p.setXY(e,v+y*n,(t?.5:0)+a*.5)}}return o.computeBoundingBox(),o.computeBoundingSphere(),o}const c0={naso:0,orecchioS:7,orecchioD:8,spallaS:11,spallaD:12,gomitoS:13,gomitoD:14,polsoS:15,polsoD:16,ancaS:23,ancaD:24,ginocchioS:25,ginocchioD:26,cavigliaS:27,cavigliaD:28,talloneS:29,talloneD:30,puntaS:31,puntaD:32},l0=(e,t,n)=>Math.min(n,Math.max(t,e));c0.spallaS,c0.spallaD,c0.ancaS,c0.ancaD,c0.ginocchioS,c0.ginocchioD,c0.cavigliaS,c0.cavigliaD;const u0=()=>({posti:Array.from({length:4},()=>new et(0,0,0,0)),tempi:Array.from({length:4},()=>new et(0,0,0,0))});new P,new P,new it,new P,new P;const d0=(e,t,n)=>Math.max(t,Math.min(n,e));function f0(e,t){let n=e.urto,r=e.vero??e.t,i=d0(e.frena??1,.4,2),a=n?-n.lato*n.impulso*.55:-(Math.sign(e.lato)||1)*Math.min(1,t?.giro??0)*(e.v0??0)*.28,o=2.4+1.4*i;return d0(a/o,-.94,.94)*-Math.expm1(-o*r)*Math.exp(-.6*i*r)}const U=(e,t,n=!1)=>({t:e,duro:n,...t}),p0=[[0,0,-1],[0,0,-1]],m0=[[-.2,-.85,.45],[.2,-.85,.45]],h0=[[-.15,.2,-1],[.15,.2,-1]],g0=U(2.92,{a:[.01,.63,.08],su:[.02,.8,-.6],fr:[0,-.6,-.8],m:[[-.42,.72,-.4],[.42,.7,-.4]],g:[[-.8,-.1,.5],[.8,-.1,.5]],p:[[-.18,.13,0],[.18,.13,-.02]],gi:[[-.1,.1,-1],[.1,.1,-1]],sc:p0,as:[[-.2,-.8,.55],[.2,-.8,.55]],te:[2,0]}),_0=[U(1.94,{a:[.27,.27,.12],su:[.5,.72,-.48],fr:[.05,-.52,-.85],m:[[.02,.44,-.46],[.86,.08,-.04]],g:[[-.8,.3,.3],[1,.4,.2]],p:[[-.2,.13,-.12],[.08,.13,-.2]],gi:[[-.1,.6,-.8],[.1,.7,-.7]],sc:p0,as:[[-.3,-.6,.7],[.4,-.2,.9]],te:[4,10]}),U(2.36,{a:[.14,.46,.1],su:[.3,.72,-.62],fr:[0,-.64,-.77],m:[[-.38,.62,-.5],[.66,.2,-.12]],g:[[-.9,.1,.4],[1,.3,.3]],p:[[-.18,.13,-.04],[.16,.13,-.08]],gi:[[-.1,.3,-1],[.1,.3,-1]],sc:p0,as:[[-.35,-.8,.4],[.3,-.5,.8]],te:[6,4]}),g0],v0=[U(2.02,{a:[.1,.27,.27],su:[.06,.95,-.28],fr:[0,-.28,-.96],m:[[-.44,.08,.5],[.52,.08,.48]],g:[[-.5,.4,-.8],[.5,.4,-.8]],p:[[-.18,.13,-.12],[.22,.13,-.14]],gi:[[-.2,1,-.6],[.2,1,-.6]],sc:p0,as:[[-.2,-.3,.93],[.2,-.3,.93]],te:[-6,0]}),U(2.36,{a:[.03,.42,.19],su:[.02,.58,-.81],fr:[0,-.81,-.58],m:[[-.42,.56,-.66],[.44,.6,-.68]],g:[[-.8,-.3,.3],[.8,-.3,.3]],p:[[-.19,.13,-.02],[.2,.13,-.04]],gi:[[-.25,.3,-1],[.25,.3,-1]],sc:p0,as:[[-.3,-.4,.85],[.3,-.4,.85]],te:[16,0]}),g0],y0=U(2.12,{a:[.02,.53,.16],su:[.03,.88,-.47],fr:[0,-.47,-.88],m:[[-.19,.66,-.3],[.5,.5,-.34]],g:[[-1,.1,.4],[.9,-.2,.4]],p:[[-.18,.13,-.24],[.16,.16,.55]],gi:[[-.12,.6,-.9],[.05,-1,-.5]],sc:[[0,0,-1],[0,-.7,-.7]],as:[[-.2,-.5,.85],[.15,-.75,.6]],te:[6,0]}),b0=U(2.5,{a:[-.02,.64,.02],su:[.02,.68,-.73],fr:[0,-.73,-.68],m:[[-.2,.62,-.3],[.46,.6,-.42]],g:[[-1,.3,.3],[.9,-.1,.4]],p:[[-.18,.13,-.16],[.17,.2,.2]],gi:[[-.1,.4,-1],[.1,-.2,-1]],sc:[[0,0,-1],[0,-.2,-1]],as:[[-.2,-.6,.78],[.15,-.8,.55]],te:[12,0]}),x0=[U(2.02,{a:[.07,.25,.27],su:[.06,.76,-.65],fr:[0,-.65,-.76],m:[[-.34,.6,-.42],[.38,.58,-.4]],g:[[-1,-.1,.2],[1,-.1,.2]],p:[[-.18,.13,-.08],[.18,.13,-.1]],gi:[[-.15,.9,-.7],[.15,.9,-.7]],sc:p0,as:[[-.25,-.55,-.7],[.25,-.55,-.7]],te:[2,0]}),U(2.42,{a:[.03,.47,.15],su:[.03,.66,-.75],fr:[0,-.75,-.66],m:[[-.32,.72,-.44],[.34,.7,-.42]],g:[[-1,.1,.4],[1,.1,.4]],p:[[-.18,.13,0],[.18,.13,-.02]],gi:[[-.1,.4,-1],[.1,.4,-1]],sc:p0,as:[[-.25,-.65,-.5],[.25,-.65,-.5]],te:[8,0]}),g0],S0=[U(1.96,{a:[.05,.18,.42],su:[.06,.95,-.3],fr:[0,-.3,-.95],m:[[-.13,1,.06],[.46,.08,.66]],g:[[-1,-.1,.1],[.5,.4,-.8]],p:[[-.2,.14,-.16],[.2,.14,-.14]],gi:[[-.15,1,-.4],[.15,1,-.4]],sc:p0,as:[[-.5,-.4,.75],[.15,-.35,.92]],te:[22,-10]}),{...y0,t:2.36},{...b0,t:2.64},{...g0,t:2.96}],C0=[U(1.96,{a:[.1,.42,.14],su:[.12,.42,-.9],fr:[0,-.9,-.42],m:[[-.24,.08,-.5],[.46,.08,-.46]],g:[[-1,.4,.3],[1,.4,.3]],p:[[-.2,.13,-.02],[.18,.16,.5]],gi:[[-.5,.3,-.9],[.1,-1,-.5]],sc:[[0,0,-1],[0,-.6,-.8]],as:[[-.3,-.1,.95],[.3,-.1,.95]],te:[24,6]}),U(2.34,{a:[.04,.6,.1],su:[.03,.22,-.975],fr:[0,-.975,-.22],m:[[-.32,.12,-.54],[.34,.12,-.52]],g:[[-1,.3,.3],[1,.3,.3]],p:[[-.2,.13,-.02],[.2,.15,.08]],gi:[[-.2,.1,-1],[.2,.1,-1]],sc:p0,as:[[-.3,-.05,.95],[.3,-.05,.95]],te:[16,-8]}),U(2.64,{a:[.02,.62,.1],su:[.02,.6,-.8],fr:[0,-.8,-.6],m:[[-.24,.56,-.3],[.24,.56,-.32]],g:[[-1,.2,.4],[1,.2,.4]],p:[[-.18,.13,0],[.18,.13,0]],gi:[[-.1,.1,-1],[.1,.1,-1]],sc:p0,as:[[-.3,-.5,.8],[.3,-.5,.8]],te:[10,0]}),{...g0,t:2.96}],w0=[U(.22,{a:[.24,.62,.04],su:[.4,.84,-.36],fr:[.05,-.38,-.92],m:[[-.62,1.2,-.3],[.72,.72,-.35]],g:[[-1,.1,.2],[.8,-.4,.3]],p:[[-.14,.24,-.06],[.22,.13,-.08]],gi:[[-.15,.2,-1],[.3,.2,-1]],sc:[[.12,.08,-1],[.1,0,-1]],as:[[-.6,-.3,.75],[.6,-.6,.5]],te:[-4,-12]}),U(.52,{a:[.42,.19,.1],su:[.86,.34,-.36],fr:[.14,-.05,-.99],m:[[.18,.86,-.42],[1.06,.09,-.46]],g:[[-.4,.9,.2],[.3,.1,.9]],p:[[-.18,.5,-.12],[-.18,.14,-.34]],gi:[[-.1,1,-.6],[-.2,.45,-1]],sc:[[.05,.3,-.95],[-.25,0,-.97]],as:[[-.2,.45,.87],[.75,-.05,.66]],te:[2,-20]},!0),U(1.05,{a:[.44,.17,.14],su:[.93,.22,.2],fr:[.05,.3,-.95],m:[[.42,.52,-.38],[1.15,.08,.02]],g:[[-.2,1,.3],[.2,.2,-1]],p:[[-.25,.3,-.24],[-.3,.14,-.14]],gi:[[-.2,1,-.4],[-.2,.7,-.75]],sc:[[-.3,.12,-.95],[-.45,0,-.9]],as:[[-.1,-.2,.97],[.55,-.02,.83]],te:[6,-12]}),U(1.5,{a:[.34,.19,.18],su:[.62,.72,-.16],fr:[0,-.1,-.99],m:[[0,.5,-.5],[.86,.09,.1]],g:[[-.7,.4,.4],[1,.4,.2]],p:[[-.24,.16,-.3],[-.04,.13,-.36]],gi:[[-.3,.9,-.6],[0,.9,-.6]],sc:[[-.12,.02,-1],[-.18,0,-1]],as:[[-.2,-.5,.85],[.35,-.3,.9]],te:[8,6]})],T0=[w0[0],w0[1],U(.92,{a:[.36,.16,.2],su:[.5,.14,.855],fr:[.3,.95,-.1],m:[[-.3,.55,.45],[1.05,.07,.6]],g:[[-1,.3,0],[.8,.2,-.5]],p:[[-.05,.62,-.02],[.34,.48,-.3]],gi:[[-.3,1,-.4],[.3,1,-.3]],sc:[[-.2,.55,-.8],[.25,.6,-.75]],as:[[-.7,.3,.6],[.9,.05,.3]],te:[22,-15]},!0),U(1.4,{a:[.28,.16,.24],su:[.55,.16,.82],fr:[-.1,.99,-.12],m:[[-.55,.07,.3],[1,.07,.4]],g:[[-.3,.1,-1],[.3,.1,-1]],p:[[-.02,.2,-.3],[.38,.16,-.26]],gi:[[-.1,1,-.2],[.1,1,-.2]],sc:[[-.1,.1,-1],[.1,.1,-1]],as:[[-.3,-.02,.95],[.3,-.02,.95]],te:[30,18]}),U(1.72,{a:[.18,.18,.3],su:[.12,.9,-.42],fr:[0,-.42,-.9],m:[[-.48,.08,.55],[.6,.08,.5]],g:[[-.6,.4,-.7],[.6,.4,-.7]],p:[[-.14,.14,-.3],[.26,.14,-.3]],gi:[[-.1,1,-.45],[.1,1,-.45]],sc:p0,as:[[-.2,-.35,.92],[.2,-.35,.92]],te:[4,0]})],E0=[U(.2,{a:[0,.76,-.2],su:[.02,.56,-.83],fr:[0,-.83,-.56],m:[[-.45,.85,-.95],[.45,.8,-.98]],g:[[-1,-.3,0],[1,-.3,0]],p:[[-.17,.14,.14],[.18,.15,.1]],gi:h0,sc:[[0,-.1,-1],[0,-.1,-1]],as:m0,te:[18,0]}),U(.5,{a:[.02,.3,-.3],su:[.03,.14,-.99],fr:[0,-.99,-.14],m:[[-.4,.09,-1.22],[.42,.09,-1.18]],g:[[-1,.5,0],[1,.5,0]],p:[[-.28,.46,.35],[.24,.3,.45]],gi:[[-.2,-.5,-1],[.2,-.5,-1]],sc:[[-.3,-.2,-.93],[.3,-.2,-.93]],as:[[-.5,.05,.86],[.55,.05,.83]],te:[42,0]},!0),U(1.2,{a:[.05,.16,-.12],su:[.1,.09,-.99],fr:[.05,-.99,-.12],m:[[-.52,.08,-.98],[.5,.08,-.9]],g:[[-1,.6,.2],[1,.6,.2]],p:[[-.24,.16,.68],[.3,.34,.6]],gi:[[-.2,-.6,-.5],[.3,-.3,-.6]],sc:[[-.55,-.1,-.83],[.7,-.1,-.7]],as:[[-.6,.05,.8],[.5,.05,.86]],te:[46,14]}),U(1.7,{a:[.02,.45,.1],su:[.04,.5,-.86],fr:[0,-.86,-.5],m:[[-.36,.09,-.5],[.36,.09,-.52]],g:[[-1,.5,.3],[1,.5,.3]],p:[[-.19,.16,.42],[.2,.14,.12]],gi:[[-.15,-.7,-.7],[.15,.2,-1]],sc:[[0,-.05,-1],[0,0,-1]],as:[[-.3,-.1,.95],[.3,-.1,.95]],te:[30,0]})],ev=[U(.18,{a:[0,.46,.3],su:[0,.88,-.47],fr:[0,-.47,-.88],m:[[-.66,.95,-.3],[.66,.92,-.26]],g:[[-1,0,.3],[1,0,.3]],p:[[-.2,.13,-.14],[.2,.13,-.16]],gi:h0,sc:p0,as:[[-.7,-.3,.65],[.7,-.3,.65]],te:[-8,0]}),U(.46,{a:[.06,.17,.46],su:[.14,.82,.55],fr:[.05,.55,-.83],m:[[-.66,.6,.2],[.56,.09,.82]],g:[[-1,.2,.3],[.9,.3,.4]],p:[[-.2,.22,-.24],[.2,.2,-.28]],gi:[[-.15,1,-.3],[.15,1,-.3]],sc:[[-.05,.32,-.95],[.05,.28,-.96]],as:[[-.6,.4,.7],[.3,-.05,.95]],te:[-18,0]},!0),U(1.05,{a:[.2,.15,.5],su:[.45,.24,.86],fr:[0,.95,-.3],m:[[-.5,.42,.55],[1,.07,.72]],g:[[-1,.5,0],[.8,.2,-.6]],p:[[-.12,.5,-.14],[.26,.2,-.3]],gi:[[-.2,1,-.4],[.2,1,-.2]],sc:[[-.15,.55,-.82],[.1,.15,-.98]],as:[[-.6,.3,.75],[.7,-.02,.7]],te:[32,-10]}),U(1.65,{a:[.16,.18,.4],su:[.2,.93,-.3],fr:[0,-.3,-.95],m:[[-.44,.08,.66],[.56,.08,.6]],g:[[-.5,.4,-.8],[.5,.4,-.8]],p:[[-.18,.14,-.22],[.2,.14,-.24]],gi:[[-.1,1,-.4],[.1,1,-.4]],sc:p0,as:[[-.15,-.35,.92],[.15,-.35,.92]],te:[2,0]})],tv=[U(.1,{a:[0,.82,.1],su:[0,.66,-.75],fr:[0,-.75,-.66],m:[[-.22,1.12,-.66],[.24,1.08,-.68]],g:[[-1,-.6,0],[1,-.6,0]],p:[[-.17,.13,0],[.18,.13,-.04]],gi:h0,sc:p0,as:[[-.5,-.3,.8],[.5,-.3,.8]],te:[-20,0]},!0),U(.34,{a:[0,.56,.36],su:[.04,.84,.54],fr:[0,.54,-.84],m:[[-.76,1.22,.1],[.74,1.3,.02]],g:[[-1,-.2,0],[1,-.2,0]],p:[[-.2,.24,-.04],[.22,.34,-.1]],gi:h0,sc:[[-.1,.25,-.96],[.15,.4,-.9]],as:[[-.8,.3,.5],[.8,.2,.55]],te:[14,0]}),U(.66,{a:[.03,.15,.6],su:[.07,.12,.99],fr:[0,.99,-.12],m:[[-.82,.07,.95],[.84,.07,1.05]],g:[[-.5,.2,-.85],[.5,.2,-.85]],p:[[-.26,.46,.02],[.3,.64,.14]],gi:[[-.2,1,-.2],[.2,.8,.4]],sc:[[-.2,.55,-.8],[.25,.75,-.6]],as:[[-.85,.02,.5],[.85,.02,.5]],te:[14,0]},!0),U(1.25,{a:[.03,.15,.6],su:[.07,.13,.99],fr:[.08,.99,-.12],m:[[-.7,.07,.8],[.3,.34,1.1]],g:[[-.5,.2,-.85],[.9,.5,-.4]],p:[[-.26,.16,-.02],[.24,.15,-.14]],gi:[[-.15,1,-.2],[.15,1,-.2]],sc:[[-.15,.12,-.98],[.2,.05,-.97]],as:[[-.85,.02,.5],[.4,.2,.9]],te:[20,-32]}),U(1.68,{a:[.05,.18,.46],su:[.08,.86,-.5],fr:[0,-.5,-.87],m:[[-.46,.08,.72],[.48,.08,.7]],g:[[-.5,.4,-.8],[.5,.4,-.8]],p:[[-.2,.14,-.16],[.2,.14,-.2]],gi:[[-.15,1,-.4],[.15,1,-.4]],sc:p0,as:[[-.15,-.35,.92],[.15,-.35,.92]],te:[-10,26]})],nv=[U(.2,{a:[.14,.72,.14],su:[.38,.8,.46],fr:[-.2,.45,-.87],m:[[-.72,1.42,.05],[.66,.9,-.55]],g:[[-1,.2,0],[.8,-.5,.2]],p:[[-.32,.42,.14],[.26,.2,-.16]],gi:[[-.4,.2,-.9],[.3,.2,-.9]],sc:[[-.5,.3,-.8],[.35,.1,-.93]],as:[[-.8,.4,.4],[.7,-.5,.5]],te:[-6,24]}),U(.55,{a:[.2,.16,.34],su:[.3,.13,.945],fr:[.05,.99,-.14],m:[[-.66,.5,.6],[.92,.07,.62]],g:[[-1,.4,-.3],[.7,.2,-.7]],p:[[-.12,.72,.1],[.42,.56,-.14]],gi:[[-.4,.8,-.5],[.4,.8,-.3]],sc:[[-.45,.6,-.66],[.4,.45,-.8]],as:[[-.6,.6,.5],[.95,.05,.3]],te:[30,12]},!0),U(1.05,{a:[.34,.17,.32],su:[.88,.2,.43],fr:[-.3,.6,-.74],m:[[.3,.62,-.05],[1.15,.08,.34]],g:[[-.4,.9,.2],[.3,.1,-.95]],p:[[-.3,.36,-.14],[-.24,.14,-.04]],gi:[[-.2,1,-.4],[-.1,.7,-.7]],sc:[[-.3,.3,-.9],[-.45,.02,-.89]],as:[[-.3,.1,.95],[.5,-.02,.86]],te:[16,-14]}),U(1.6,{a:[.24,.19,.28],su:[.42,.86,-.28],fr:[0,-.3,-.95],m:[[-.2,.34,-.4],[.78,.09,.34]],g:[[-.7,.4,.4],[1,.4,.2]],p:[[-.2,.15,-.26],[.06,.14,-.3]],gi:[[-.2,1,-.5],[.05,1,-.5]],sc:[[-.05,.02,-1],[-.1,0,-1]],as:[[-.2,-.4,.9],[.35,-.3,.9]],te:[4,8]})],rv={interno:{chiavi:[...w0,..._0],giro:0,sci:[],asta:[]},busto:{chiavi:[...T0,...v0],giro:0,sci:[0,1],asta:[],rotoli:2,da:.5,a:1.55},avanti:{chiavi:[...E0,y0,b0,g0],giro:0,sci:[0,1],asta:[1]},atterraggio:{chiavi:[...ev,...x0],giro:0,sci:[],asta:[1]},urto:{chiavi:[...tv,...S0],giro:0,sci:[1],asta:[0]},scontro:{chiavi:[...nv,...C0],giro:1,sci:[1],asta:[0]},valanga:{chiavi:[...T0,...C0],giro:1,sci:[0,1],asta:[0],rotoli:2,capriole:1,da:.3,a:1.6},trick:{chiavi:[...nv,...C0],giro:0,sci:[0,1],asta:[1],capriole:1,rotoli:1,da:.12,a:1.35},colpo:{chiavi:[...tv,...S0],giro:0,sci:[1],asta:[0,1]},botto:{chiavi:[...nv,...C0],giro:1,sci:[0,1],asta:[0,1],capriole:1,rotoli:1,da:.08,a:1.3},placcato:{chiavi:[...T0,...C0],giro:0,sci:[1],asta:[0],rotoli:1,da:.4,a:1.3}},iv=(e,t)=>({...e,t}),av=[iv(w0[0],.2),U(.5,{a:[.34,.17,.2],su:[.6,.36,.71],fr:[-.28,.86,-.42],m:[[-.34,.92,.25],[1.02,.08,.5]],g:[[-1,.3,0],[.7,.3,-.6]],p:[[-.14,.42,-.36],[.16,.2,-.44]],gi:[[-.2,1,-.4],[.1,1,-.4]],sc:[[-.1,.4,-.91],[.1,.22,-.97]],as:[[-.7,.5,.5],[.8,0,.6]],te:[30,-8]},!0),U(.95,{a:[.32,.15,.24],su:[.42,.3,.86],fr:[-.2,.93,-.3],m:[[-.42,.5,.35],[.94,.07,.3]],g:[[-1,.3,.2],[.8,.4,-.4]],p:[[-.2,.3,-.42],[.24,.46,-.3]],gi:[[-.2,1,-.3],[.2,1,-.3]],sc:[[-.2,.25,-.95],[.2,.5,-.84]],as:[[-.6,.2,.75],[.6,-.02,.8]],te:[36,10]}),U(1.35,{a:[.28,.16,.26],su:[.46,.5,.73],fr:[-.25,.83,-.5],m:[[.12,.42,-.02],[.9,.07,.16]],g:[[-.7,.5,.4],[.9,.4,-.2]],p:[[-.2,.17,-.4],[.2,.2,-.38]],gi:[[-.15,1,-.35],[.15,1,-.35]],sc:[[-.15,.1,-.98],[.1,.1,-.99]],as:[[-.3,-.2,.93],[.5,-.05,.86]],te:[22,-6]}),iv(ev[3],1.72)],ov=[iv(ev[0],.16),iv(tv[2],.44),U(.9,{a:[.02,.15,.5],su:[-.1,.12,.99],fr:[.05,.99,-.12],m:[[-.9,.12,.6],[.72,.34,1.16]],g:[[-.6,.3,-.7],[.6,.4,-.7]],p:[[-.36,.3,-.1],[.3,.7,.04]],gi:[[-.4,1,-.2],[.3,.9,.1]],sc:[[-.4,.3,-.87],[.3,.7,-.65]],as:[[-.9,.05,.4],[.7,.3,.6]],te:[24,20]}),U(1.35,{a:[.02,.15,.5],su:[.04,.18,.98],fr:[0,.98,-.18],m:[[-.72,.08,.5],[.74,.08,.52]],g:[[-.5,.2,-.85],[.5,.2,-.85]],p:[[-.28,.18,-.12],[.26,.18,-.16]],gi:[[-.2,1,-.2],[.2,1,-.2]],sc:[[-.2,.12,-.97],[.2,.1,-.97]],as:[[-.7,.02,.7],[.7,.02,.7]],te:[30,-20]}),iv(tv[4],1.74)],sv=[iv(E0[0],.17),U(.4,{a:[0,.52,-.42],su:[0,-.22,-.975],fr:[0,-.975,.22],m:[[-.42,.1,-1.2],[.44,.1,-1.16]],g:[[-1,.4,0],[1,.4,0]],p:[[-.2,.36,.2],[.2,.44,.24]],gi:[[-.15,-.5,-1],[.15,-.5,-1]],sc:[[-.1,-.6,-.8],[.1,-.55,-.83]],as:[[-.6,.2,.75],[.6,.2,.75]],te:[26,0]},!0),U(.95,{a:[.02,.44,-.34],su:[.02,-.3,-.95],fr:[0,-.95,.3],m:[[-.62,.08,-.96],[.66,.1,-.86]],g:[[-1,.5,.2],[1,.5,.2]],p:[[-.22,.16,.18],[.2,.3,.3]],gi:[[-.2,-.5,-.9],[.2,-.4,-.9]],sc:[[-.2,-.2,-.96],[.25,-.35,-.9]],as:[[-.8,.05,.6],[.75,.05,.65]],te:[20,10]}),U(1.6,{a:[.02,.44,-.02],su:[.02,.3,-.954],fr:[0,-.954,-.3],m:[[-.32,.08,-.66],[.34,.08,-.64]],g:[[-1,.4,.3],[1,.4,.3]],p:[[-.2,.16,.42],[.2,.16,.36]],gi:[[-.15,-.9,-.5],[.15,-.9,-.5]],sc:[[0,-.05,-1],[0,-.05,-1]],as:[[-.4,-.05,.9],[.4,-.05,.9]],te:[44,-14]})],cv=[iv(E0[0],.16),U(.42,{a:[0,.5,-.2],su:[0,.42,-.9],fr:[0,-.9,-.42],m:[[-.26,.4,-.62],[.26,.38,-.62]],g:[[-1,.1,.2],[1,.1,.2]],p:[[-.16,.26,.06],[.16,.28,.04]],gi:h0,sc:[[0,-.1,-1],[0,-.1,-1]],as:[[-.6,.1,.8],[.6,.1,.8]],te:[30,0]}),{...ev[1],a:[.02,.18,.34],t:.98},iv(ev[3],1.6)],lv=[U(.26,{a:[.1,.66,-.04],su:[.16,.74,-.65],fr:[0,-.66,-.75],m:[[-.68,1,-.2],[.46,.5,-.72]],g:[[-1,.1,.2],[1,-.1,.2]],p:[[-.18,.13,-.18],[.14,.2,.2]],gi:[[-.1,.3,-1],[.1,-.2,-1]],sc:[[.1,0,-1],[-.25,-.15,-.95]],as:[[-.7,-.2,.7],[.3,-.4,.85]],te:[10,-10]}),U(.56,{a:[.1,.44,.06],su:[.14,.5,-.855],fr:[0,-.86,-.5],m:[[-.5,.52,-.42],[.46,.08,-.62]],g:[[-1,.2,.3],[1,.3,.2]],p:[[-.2,.13,-.22],[.18,.16,.46]],gi:[[-.2,.7,-.8],[.1,-1,-.5]],sc:[[.05,0,-1],[-.1,-.5,-.86]],as:[[-.5,-.3,.8],[.3,-.05,.95]],te:[14,6]},!0),U(1.3,{a:[.06,.48,.1],su:[.08,.7,-.71],fr:[0,-.71,-.7],m:[[-.22,.6,-.36],[.44,.1,-.5]],g:[[-1,.2,.4],[1,.2,.3]],p:[[-.19,.13,-.24],[.17,.16,.5]],gi:[[-.15,.7,-.85],[.05,-1,-.5]],sc:[[0,0,-1],[0,-.6,-.8]],as:[[-.3,-.4,.86],[.3,-.1,.95]],te:[2,-14]})],uv=[U(.15,{a:[0,.74,.16],su:[.03,.5,.866],fr:[0,.866,-.5],m:[[-.7,1.35,.1],[.74,1.28,.2]],g:[[-1,0,.2],[1,0,.2]],p:[[-.2,.86,-.5],[.22,.66,-.56]],gi:[[-.15,.6,-.8],[.15,.6,-.8]],sc:[[-.05,.6,-.8],[.1,.45,-.9]],as:[[-.8,.3,.5],[.8,.2,.55]],te:[26,0]}),{...tv[2],t:.33},{...ov[2],t:.72},iv(ov[3],1.25),iv(tv[4],1.74)],dv=[iv(E0[0],.13),U(.34,{a:[.01,.34,-.22],su:[.02,-.16,-.987],fr:[0,-.987,.16],m:[[-.5,.1,-1.02],[.52,.12,-.9]],g:[[-1,.4,.1],[1,.4,.1]],p:[[-.18,.72,.42],[.2,.6,.46]],gi:[[-.2,-.7,.5],[.2,-.7,.5]],sc:[[-.1,-.7,.6],[.1,-.7,.6]],as:[[-.6,.1,.8],[.6,.1,.8]],te:[40,6]},!0),U(.62,{a:[.02,.4,-.3],su:[.03,-.42,-.907],fr:[0,-.907,.42],m:[[-.62,.08,-.86],[.6,.08,-.72]],g:[[-1,.5,.3],[1,.5,.3]],p:[[-.2,1.08,-.18],[.24,.94,.06]],gi:[[-.3,.4,.9],[.3,.4,.9]],sc:[[-.15,.3,.95],[.2,.1,.97]],as:[[-.8,.05,.6],[.8,.05,.6]],te:[44,12]}),U(.95,{a:[.04,.17,-.12],su:[.08,.06,-.995],fr:[.05,-.995,-.08],m:[[-.56,.08,-.92],[.44,.08,-.5]],g:[[-1,.6,.2],[1,.6,.4]],p:[[-.28,.2,.66],[.3,.3,.62]],gi:[[-.2,-.6,-.5],[.3,-.3,-.6]],sc:[[-.55,-.1,.83],[.7,-.1,.7]],as:[[-.6,.05,.8],[.5,.05,.86]],te:[44,26]},!0),iv(E0[2],1.3),iv(E0[3],1.76)],fv=[U(.16,{a:[.1,.74,-.1],su:[.42,.52,-.74],fr:[-.22,-.72,-.66],m:[[-.62,1.1,-.3],[.62,.66,-.72]],g:[[-1,.2,.1],[.8,-.5,.1]],p:[[-.2,.36,.16],[.2,.15,.08]],gi:h0,sc:[[-.2,-.15,-1],[.3,0,-.95]],as:[[-.7,.2,.6],[.6,-.4,.6]],te:[12,-20]}),U(.36,{a:[.1,.5,-.2],su:[.52,-.42,-.74],fr:[-.42,-.86,.2],m:[[-.3,.62,-.7],[.72,.08,-.5]],g:[[-1,.3,.2],[.9,.5,.3]],p:[[-.24,.78,.26],[.16,.56,.36]],gi:[[-.2,-.3,-1],[.2,-.4,-1]],sc:[[-.3,-.3,-.9],[.2,-.4,-.9]],as:[[-.6,.3,.7],[.8,.05,.5]],te:[30,-28]},!0),U(1,{...w0[2],a:[.36,.17,.2]}),iv(w0[2],1.3),iv(w0[3],1.72)],pv=(e,t)=>U(e,{a:[.04,.58,0],su:[.1,.95,-.28],fr:[.05,-.28,-.95],m:[[-.74,1.2,-.12],[.76,1.1,-.2]],g:[[-.6,.2,.7],[.6,.2,.7]],p:[[-.4,.02,.12],[.38,.05,-.16]],gi:h0,sc:[[-.4,-.1,-.9],[.4,0,-.92]],as:[[-.8,.4,.4],[.8,.3,.5]],te:[-4,8],...t}),mv=[iv(nv[0],.17),pv(.42,{}),pv(.8,{m:[[-.6,.86,.34],[.66,1.34,.02]],p:[[-.26,.14,-.34],[.46,.06,.24]],te:[16,-14]}),pv(1.15,{a:[.1,.46,.06],m:[[-.7,1.12,.1],[.62,.62,-.42]],p:[[-.42,.1,.2],[.26,.1,-.3]],te:[6,16]}),iv(nv[2],1.45),iv(nv[3],1.76)],hv=(e,t)=>U(e,{a:[0,.2,.02],su:[.97,.1,.16],fr:[.05,-.2,-.98],m:[[.5,.3,-.34],[.86,.12,-.3]],g:[[-.3,.6,.6],[.5,.3,.8]],p:[[-.66,.2,-.2],[-.74,.14,.1]],gi:[[-.2,.3,-1],[-.2,.1,-1]],sc:[[-.5,.1,-.85],[-.6,0,-.8]],as:[[-.3,.2,.9],[.5,.05,.85]],te:[14,-8],...t}),gv=[w0[0],iv(w0[1],.46),hv(.74,{}),hv(1.05,{m:[[.3,.6,.2],[.98,.3,-.36]],p:[[-.6,.34,.16],[-.62,.12,-.34]],te:[24,14]}),hv(1.34,{m:[[.62,.16,-.42],[.72,.4,.3]],te:[6,6]}),iv(w0[2],1.55),iv(w0[3],1.8)],_v=[w0[0],U(.5,{a:[.36,.2,.14],su:[.56,.74,-.36],fr:[.06,-.3,-.95],m:[[-.26,.92,-.42],[.92,.09,-.06]],g:[[-1,.2,.2],[.8,.4,.4]],p:[[-.2,.3,-.24],[-.06,.14,-.34]],gi:[[-.2,.8,-.7],[-.1,.8,-.7]],sc:[[0,.14,-.99],[-.12,0,-.99]],as:[[-.5,-.1,.85],[.5,-.1,.86]],te:[0,-8]},!0),iv(w0[3],1.1)],vv={fianco:{chiavi:w0,fine:`fianco`,batte:.52,tocca:`fianco`,giace:1.05},scivola:{chiavi:av,fine:`seduto`,frena:.72,batte:.5,tocca:`fianco`,giace:.95},trottola:{chiavi:ov,fine:`seduto`,giro:1.5,frena:.68,batte:.44,tocca:`schiena`,giace:1.35},rotola:{chiavi:T0,fine:`seduto`,rotoli:2,da:.45,a:1.5,frena:.85,batte:.52,tocca:`fianco`,giace:1.4},tuffo:{chiavi:E0,fine:`pancia`,frena:.9,batte:.5,tocca:`mani`,giace:1.2},faccia:{chiavi:sv,fine:`pancia`,frena:2.1,perde:1,batte:.4,tocca:`viso`,giace:.95},capriola:{chiavi:cv,fine:`seduto`,capriole:1,da:.2,a:.98,frena:.95,batte:.42,tocca:`spalla`,giace:1.55},seduta:{chiavi:ev,fine:`seduto`,tieni:1,batte:.46,tocca:`sedere`,giace:1.05},volo:{chiavi:nv,fine:`fianco`,capriole:1,rotoli:1,da:.12,a:1.35,batte:.55,tocca:`schiena`,giace:1.4},schiaffo:{chiavi:nv,fine:`fianco`,giro:1,batte:.55,tocca:`schiena`,giace:1.05},botta:{chiavi:tv,fine:`seduto`,stordito:1,batte:.1,tocca:`busto`,giace:1.25},rimbalzo:{chiavi:tv,fine:`seduto`,giro:.5,stordito:1,batte:.1,tocca:`spalla`,giace:1.25},inciampo:{chiavi:lv,fine:`pancia`,svelto:1,tieni:1,frena:1.3,batte:.56,tocca:`ginocchio`,giace:1.3},anca:{chiavi:_v,fine:`fianco`,svelto:1,tieni:1,rialzo:`fianco`,frena:1.1,batte:.5,tocca:`fianco`,giace:1.1},schienata:{chiavi:uv,fine:`seduto`,stordito:1,frena:.8,batte:.33,tocca:`schiena`,giace:1.25},scorpione:{chiavi:dv,fine:`pancia`,frena:1.15,batte:.34,tocca:`viso`,giace:1.3},spalla:{chiavi:fv,fine:`fianco`,capriole:1,da:.34,a:1.02,obliquo:.75,frena:.85,batte:.36,tocca:`spalla`,giace:1.3},stella:{chiavi:mv,fine:`fianco`,capriole:2,rotoli:.4,da:.2,a:1.42,obliquo:.4,largo:1,ruzzola:4.6,frena:.2,batte:.36,tocca:`testa`,giace:1.5},tronco:{chiavi:gv,fine:`fianco`,rotoli:3,da:.44,a:1.5,ruzzola:2.9,frena:.12,batte:.46,tocca:`fianco`,giace:1.58}},yv={fianco:_0,dondolo:v0,ginocchio:[y0,b0,g0],bastoni:x0,stordito:S0,carponi:C0},bv=(e,t)=>{let n=Math.sin(e.seme*91.7+t*37.3)*43758.5453;return n-Math.floor(n)};function xv(e,t){if(e.faseRotolo!==void 0)return e.faseRotolo;let n=l0((e.t-t.da)/(t.a-t.da),0,1);return n*n*(3-2*n)+1.7*n*n*(1-n)**2}const Sv=/* @__PURE__ */ new Map;function Cv(e){if(!e.modo)return rv[e.causa]??rv.interno;let t=e.modo+e.rialzo,n=Sv.get(t);if(!n){let r=vv[e.modo];Sv.set(t,n={giro:0,...r,chiavi:[...r.chiavi,...e.rialzo===`svelto`?[y0,b0,g0]:yv[e.rialzo]]})}return n}function wv(e,t){if(t.seme===void 0)return;let n=Tv(t.t/.3)*(1-Tv((t.t-1.5)/.5)),r=e=>(bv(t,20+e)*2-1)*n;if(!(n<=0)){for(let t=0;t<2;t++){for(let n=0;n<3;n++)e.m[t][n]+=r(t*3+n)*(n===1?.1:.2),e.p[t][n]+=r(6+t*3+n)*(n===1?.08:.11);e.sc[t][0]+=r(12+t)*.3}if(t.B&&t.t<1.5){let r=(t.vero??t.t)*6.283,i=.17*l0(t.B.forza*1.6,0,1)*n*Tv((t.t-.12)/.2)*(1-Tv((t.t-1.1)/.4));for(let n=0;n<4;n++){let a=n<2?e.m[n]:e.p[n-2];for(let e=0;e<3;e++)a[e]+=i*(n<2?1.2:.8)*Math.sin(r*(1.3+.8*bv(t,50+n*3+e))+6.283*bv(t,65+n*3+e))}}e.su[0]+=r(14)*.22,e.su[2]+=r(15)*.12,e.te[0]+=r(16)*14,e.te[1]+=r(17)*18}}const Tv=e=>{let t=l0(e,0,1);return t*t*(3-2*t)};function Ev(e,t,n,r){let i=e[t],a=e[t+1],o=r(i),s=r(a),c=t>0?r(e[t-1]):o,l=t+2<e.length?r(e[t+2]):s,u=a.t-i.t,d=i.duro||t===0?0:u/(a.t-e[t-1].t),f=a.duro||t+2>=e.length?0:u/(e[t+2].t-i.t),p=n*n,m=p*n,h=2*m-3*p+1,g=-2*m+3*p,_=m-2*p+n,v=m-p;return o.map((e,t)=>{let n=(s[t]-c[t])*d,r=(l[t]-e)*f;return h*e+g*s[t]+_*(a.duro?(s[t]-e)*.7:n)+v*(a.duro?(s[t]-e)*1.7:r)})}function ey(e){let t=Cv(e),n=t.chiavi,r=l0(e.t,n[0].t,n.at(-1).t),i=0;for(;i<n.length-2&&r>n[i+1].t;)i++;let a=(r-n[i].t)/(n[i+1].t-n[i].t),o=e=>Ev(n,i,a,t=>t[e]),s=e=>[0,1].map(t=>Ev(n,i,a,n=>n[e][t])),c={a:o(`a`),su:o(`su`),fr:o(`fr`),m:s(`m`),g:s(`g`),p:s(`p`),gi:s(`gi`),sc:s(`sc`),as:s(`as`),te:o(`te`)};wv(c,e);let l=0;for(let t of n)if(t.duro&&e.t>t.t&&e.t<t.t+.5){let n=e.t-t.t;l+=.05*Math.exp(-n*9)*Math.abs(Math.sin(n*22))}return c.a[1]+=l,c.m[0][1]+=l*1.6,c.m[1][1]+=l*1.3,c.p[0][1]+=l*.7,e.causa===`urto`&&e.t>.8&&e.t<1.7&&(c.te[1]+=16*Math.sin((e.t-.8)*9)),{F:c,stile:t}}const ty=e=>[-e[0],e[1],e[2]],ny=(e,t,n=1)=>[e[0]+t[0]*n,e[1]+t[1]*n,e[2]+t[2]*n],ry=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],iy=(e,t,n)=>e.map((e,r)=>e+(t[r]-e)*n),ay=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],oy=e=>{let t=Math.hypot(...e)||1;return e.map(e=>e/t)},sy=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],cy=(e,t,n)=>{let r=Math.cos(n),i=Math.sin(n),a=sy(t,e),o=ay(t,e)*(1-r);return[e[0]*r+a[0]*i+t[0]*o,e[1]*r+a[1]*i+t[1]*o,e[2]*r+a[2]*i+t[2]*o]};function ly(e,t,n,r){let i=e=>ny(t,cy(ry(e,t),n,r)),a=e=>cy(e,n,r);e.a=i(e.a),e.su=a(e.su),e.fr=a(e.fr);for(let t of[`m`,`p`])e[t]=e[t].map(i);for(let t of[`g`,`gi`,`sc`,`as`])e[t]=e[t].map(a)}function uy(e,t){let n=oy(e.su),r=ny(e.a,n,.47),i=sy(oy(e.fr),n),a=ny(ny(e.a,n,.8),oy(e.fr),.05),o=Math.min(e.a[1]-.14,r[1]-.13,a[1]-.13,r[1]+i[1]*.2-.095,r[1]-i[1]*.2-.095);if(t?.B){let e=l0((t.vero??t.t)-(t.quando??0),0,.1);t.quando=t.vero??t.t,t.spinto=Math.max(0,-o,(t.spinto??0)-5*e),o=-t.spinto}if(o<0){e.a[1]-=o;for(let t of[`m`,`p`])for(let n of e[t])n[1]-=o*.8}for(let t of e.p)t[1]=Math.max(t[1],.06);for(let t of e.m)t[1]=Math.max(t[1],.07)}function dy(e,t,n){let r=e.molla,i=r?e.t-r.t:9,a=[`m`,`p`];if(!(i>=0&&i<.2)){e.molla={t:e.t,x:a.flatMap(e=>t[e].map(e=>[...e])),v:[0,1,2,3].map(()=>[0,0,0])};return}r.t=e.t;let o=Tv((e.t-1.45)/.5),s=Math.max(1,Math.ceil(i/.012)),c=i/s;a.flatMap(e=>t[e]).forEach((e,i)=>{let a=i<2,l=(a?15:19)+30*o,u=.34+.66*o,d=r.x[i],f=r.v[i];for(let t=0;t<s;t++)for(let t=0;t<3;t++)f[t]+=((e[t]-d[t])*l*l-2*u*l*f[t]-(t===1?5*(1-o):0))*c,d[t]+=f[t]*c,t===1&&d[1]<.07&&(d[1]=.07,f[1]*=-.25,f[0]*=.8,f[2]*=.8);let p=Math.hypot(...ry(d,e)),m=.34*n;if(p>m)for(let t=0;t<3;t++)d[t]=e[t]+(d[t]-e[t])*m/p;let h=a?t.m[i]:t.p[i-2];h[0]=d[0],h[1]=d[1],h[2]=d[2]})}function fy(e,t){if(!t)return e;let n=Tv(t.t/.2)*Tv((3.4-t.t)/.42);if(n<=.001)return e;let{F:r,stile:i}=ey(t),a=t.lato<0,o=a?-1:1;if(a){for(let e of[`a`,`su`,`fr`])r[e]=ty(r[e]);for(let e of[`m`,`g`,`p`,`gi`,`sc`,`as`])r[e]=[ty(r[e][1]),ty(r[e][0])];r.te=[r.te[0],-r.te[1]]}let s=e=>a?1-e:e,c=(e,n)=>Tv((t.t-e)/.45)*(1-Tv((t.t-n)/.35)),l=[0,0],u=[0,0],d=[0,0],f=t.sci??i.sci,p=t.asta??i.asta;for(let e of f){let n=2.5+(f.length>1?e*.2:.1);l[s(e)]=c(.3+e*.06,n),d[s(e)]=Math.sin(Math.PI*l0((t.t-n-.02)/.4,0,1))}for(let e of p)u[s(e)]=c(.26,1.85);r.p=r.p.map((e,t)=>ny(e,[0,.12*d[t],0]));let m={k:n,...r,sganci:l,cadute:u,s:t.s??0,t:t.t,lato:t.lato,causa:t.causa};if(t.v0===void 0)return{...e,caduto:m};let h=l0((t.v0-3)/9,.35,1.15),g=i.da===void 0?0:l0((t.t-i.da)/(i.a-i.da),0,1),_=i.da===void 0?0:xv(t,i),v=Math.sin(Math.PI*Math.min(1,g*1.02))**.6,y=t.capriole??(t.v0>7||t.B?.vn>5?i.capriole??0:0),b=y?0:t.rotoli??(i.rotoli&&t.v0>6?1:0),x=i.largo?.15:1-.45*!!t.dura;if(g>0&&g<1&&(b||y)){let e=oy(m.su),n=oy(m.fr);if(b&&(m.m=m.m.map((t,r)=>iy(t,ny(ny(m.a,e,.5),ny([r?.24:-.24,.06,0],n,.24)),.55*x*v)),m.p=m.p.map((t,r)=>iy(t,ny(ny(m.a,e,-.6),n,.2+.16*r),.5*x*v))),y){m.a=ny(m.a,[0,.42*(t.B?Math.sin(Math.PI*g):v)*(t.faseRotolo===void 0?1:Tv(t.giriFatti/.2)*(1-Tv((t.assesta?.t??0)/.42)))*(1-.6*g),0]);let n=(i.obliquo??.25)*(.5+bv(t,48))*o*Math.sin(Math.PI*g);ly(m,ny(m.a,e,.2),oy([1,.25*n,n]),-Math.PI*2*y*_)}if(b){let e=oy(m.su);ly(m,m.a,e,-o*Math.PI*2*b*_)}}let S=t.urto;if(S){let e=t.vero??t.t,n=Math.min(.25,.017*S.impulso)*11*e*Math.exp(1-11*e),r=[S.lato*n,0,S.dietro*n];m.a=ny(m.a,r),m.m=m.m.map(e=>ny(e,r,.58)),m.p=m.p.map(e=>ny(e,r,.18))}let C=(t.rotta??0)-1.3*o,w=l0(C,-1.45,1.45)*(S?.28+.72*l0(Math.abs(S.vt)/10,0,1):1),T=w*(t.percorso===void 0?1:l0(t.percorso/4,0,1))*Tv((t.t-.12)/1.45),E=l0(T+f0(t,i),-1.65,1.65)*(1-Tv((t.t-2.1)/1.18));if(ly(m,m.a,[0,1,0],E),t.giace>.05&&(m.a[1]+=.012*Math.sin((t.vero??0)*5.2)*Tv((t.t-1)/.2)*(1-Tv((t.t-1.9)/.2))),uy(m,t),t.h>0){m.a[1]+=t.h;for(let e of[`m`,`p`])for(let n of m[e])n[1]+=t.h}dy(t,m,h),m.te[1]+=17*Math.sin((t.t-2.35)*17)*Tv((t.t-2.35)/.12)*(1-Tv((t.t-2.75)/.2));let D=(e,t,n=.012)=>cy([e,n,t],[0,1,0],w);return m.sciVia=[0,1].map(e=>{let n=(t.resta??0)*(.75+.5*bv(t,80+e))*(1-Tv((t.t-2.1)/.35)),r=D((e?1:-1)*.2+.1*o,-.12-.12*e),i=1-Tv((t.t-.3)/1.2);return{libero:!0,p:[r[0]+(e?.5:-.4)*i,.012,r[2]-.42-(t.B?0:1.1*i)+n],giro:w+(e?.3:-.42)*(f.length>1?.24+.76*i:1)+(e?1.9:-2.4)*i}}),m.astaVia=[0,1].map(e=>({p:D(e?.62:-.62,-.45,.045),d:cy(oy([(e?1:-1)*.5,0,.9]),[0,1,0],w)})),{...e,caduto:m}}const W=e=>{let t=Math.sin(e*91.7+13.1)*43758.5453;return t-Math.floor(t)},py={legno:0,scandole:1,pietra:2,intonaco:3,conci:4,tinta:5,metallo:6,neve:7,drappo:8,luce:9,trave:10,testa:11,sasso:12,tessuto:13,bevanda:14,schiuma:15},my=[`legno`,`scandole`,`pietra`,`intonaco`,`conci`,`trave`,`testa`,`sasso`],hy={legno:2.3,scandole:2,pietra:3,intonaco:3,conci:2.6,trave:2.3,testa:1,sasso:1.6,tinta:1,metallo:1,neve:1,drappo:1,luce:1,tessuto:1,bevanda:1,schiuma:1},gy=1024,_y={cuori:[0,0,256,256],barocco:[256,0,256,256],fessure:[512,0,256,256],rombi:[768,0,256,256],ramo:[0,256,256,256],ramo2:[256,256,256,256],cassetta:[512,256,512,256],corona:[0,512,256,256],pelle:[256,512,256,256],menu:[512,512,192,256],menu2:[704,512,192,256],zerbino:[896,512,128,80],carta:[896,592,128,176],festone:[0,768,512,128],ramaglia:[0,896,512,128],albero:[512,768,256,256],quadretti:[768,768,128,128],erba:[896,768,128,128],legnetti:[768,896,256,128]};function vy(e){let t=e.attributes.position,n=Array.from(t.array),r=Array.from(e.attributes.cappa.array),i=e.index.array,a=[],o=/* @__PURE__ */ new Map,s=.43,c=[],l=e=>r[e]>=s;function u(e,i){let a=l(e)?i:e,c=a===e?i:e,u=a*t.count+c,d=o.get(u);if(d===void 0){o.set(u,d=r.length);let e=ue.clamp((s-r[a])/(r[c]-r[a]),.29,.71),t=ue.smoothstep(r[c]-r[a],.05,.85),i=(e,i,o)=>{for(let r=0;r<3;r++){let o=n[3*a+r],s=n[3*c+r];n.push((o+(s-o)*e)*(1+i*t))}r.push(o)};i(e-.16,-.01,Math.max(r[a],.23)),i(e+.16,.046,Math.min(r[c],.68))}return a===e?[d,d+1]:[d+1,d]}for(let e=0;e<i.length;e+=3){let t=i[e],n=i[e+1],r=i[e+2];if(l(t)===l(n)&&l(n)===l(r)){a.push(t,n,r);continue}l(t)===l(n)?[t,n,r]=[r,t,n]:l(t)===l(r)&&([t,n,r]=[n,r,t]);let[o,s]=u(t,n),[d,f]=u(t,r);c.push([o,d],[s,f]),a.push(t,o,d,o,s,f,o,f,d,s,n,r,s,r,f)}let d=n.slice();for(let[e,t]of c)for(let r=0;r<3;r++){let i=(d[3*t+r]-d[3*e+r])*.09;n[3*e+r]+=i,n[3*t+r]-=i}e.setIndex(a),e.setAttribute(`position`,new L(n,3)),e.setAttribute(`cappa`,new L(r,1)),e.deleteAttribute(`normal`)}const yy=t_.ora,by=e=>t_.suCambio(t=>e(t,t_.ferma)),xy=/* @__PURE__ */ new Set;function Sy(e){return e.anisotropy=yy.trame,xy.add(e),e}let Cy=null;function wy(t=512){if(Cy)return Cy;let n=v5(3,3,21),r=v5(4,13,22),o=v5(7,34,23),c=v5(4,5,24),l=v5(5,6,25),u=v5(6,6,26),d=v5(17,17,27),f=v5(52,52,28),p=v5(150,150,29),m=e=>{let t=1-Math.abs(e*2-1);return t*t},h=new Float32Array(t*t),g=new Float32Array(t*t),_=(e,t)=>{let i=.05*(l(e,t)-.5),a=n(e,t);return .62*m(r(e,t+i))*(.35+a)+.38*m(o(e,t+i))*a};for(let e=0;e<t;e++)for(let n=0;n<t;n++){let r=n/t,i=e/t,a=e*t+n,o=_(r,i);o=_(r-.035*o,i),o=_(r-.035*o,i);let s=Math.max(0,Math.min(1,(c(r,i)-.48)*5)),m=(r*62+3*l(r,i)+1.1*d(r,i))*Math.PI*2;h[a]=o*3.4+s*(.085*Math.sin(m)+.028*Math.sin(m*2+.9))*(1-.6*o)+.1*p(r,i),g[a]=2.6*u(r,i)+1.15*d(r,i)+.42*f(r,i)+.17*p(r,i)}let v=new Uint8Array(t*t*4),y=e=>Math.max(0,Math.min(255,Math.round(128+e*255)));for(let e=0;e<t;e++)for(let n=0;n<t;n++){let r=e*t+n,i=e*t+(n+1)%t,a=e*t+(n+t-1)%t,o=(e+1)%t*t+n,s=(e+t-1)%t*t+n;v[r*4]=y((h[i]-h[a])*1.25),v[r*4+1]=y((h[o]-h[s])*1.25),v[r*4+2]=y((g[i]-g[a])*1.6),v[r*4+3]=y((g[o]-g[s])*1.6)}let b=new va(v,t,t,s);return b.wrapS=b.wrapT=e,b.magFilter=i,b.minFilter=a,b.generateMipmaps=!0,Sy(b),b.needsUpdate=!0,Cy=b}const Ty=`
  uniform sampler2D uNeve; uniform float uNeveFine;
  // la lettura grezza e la pendenza che se ne ricava: chi usa due volte lo stesso punto legge una volta sola
  vec4 neveCruda(vec2 p, float metri){ return texture2D(uNeve,vec2(dot(p,vec2(.8,-.6)),dot(p,vec2(.6,.8)))/metri)-.50196; }
  vec2 neveDa(vec4 t, float soffice){ vec2 g=mix(t.rg,t.ba,soffice)*2.; return vec2(g.x*.8+g.y*.6,-g.x*.6+g.y*.8); }
  // i tonfi: dove la neve caduta dai rami ha bucato il manto. xy: pendenza, z: quanto è fondo. Una buca per casella, storta, con l'orlo spinto in fuori
  vec3 tonfi(vec2 p, float lato, float quanti){ vec2 q=p/lato, c=floor(q); vec4 h=fract(sin(vec4(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3)),dot(c,vec2(419.2,371.9)),dot(c,vec2(71.3,157.7))))*43758.5453); if(h.w>quanti) return vec3(0.);
    float R=.10+.13*h.z; vec2 d=q-c-.5-(h.xy-.5)*(1.-3.6*R); float g=atan(d.y,d.x), r=length(d)/(R*(1.+.16*sin(g*3.+h.x*6.)+.09*sin(g*7.+h.y*6.))), f=exp(-r*r*1.9), o=(r-1.28)/.30, b=exp(-o*o)*.34; return vec3(normalize(d+1e-5)*(3.8*r*f-2.*o/.30*b)*(.30+.25*h.w/quanti),f); }
  vec2 neveTrama(vec2 p, float metri, float soffice){
    vec4 t=texture2D(uNeve,vec2(dot(p,vec2(.8,-.6)),dot(p,vec2(.6,.8)))/metri)-.50196; vec2 g=mix(t.rg,t.ba,soffice)*2.;
    return vec2(g.x*.8+g.y*.6,-g.x*.6+g.y*.8); }`,Ey={alberiVicini:22,alberiMedi:42,alberiLontani:1e3,sottobosco:70,massi:330,massiFacce:11,affioramenti:700,massiVicini:70,contatti:1,vento:1,cascate:1,neveFine:1},e2={value:1};function t2(t){let n=new Ec().load(t);return n.flipY=!1,n.wrapS=e,n.magFilter=i,n.minFilter=a,n.anisotropy=8,n}function n2(e,t){let{giro:n,passi:r,lato:i,fuori:a,q:o}=e;return(e,s)=>{let c=Math.max(1,Math.hypot(e,s)),l=i*c/Math.max(Math.abs(e),Math.abs(s),1e-6),u=Math.min(r-1.001,Math.max(0,Math.log(c/l)/Math.log(a/l)*(r-1))),d=(Math.atan2(s,e)/(2*Math.PI)+1)%1*n,f=Math.floor(d),p=Math.floor(u),m=d-f,h=u-p,g=(e,t)=>o[(p+t)*n+(f+e)%n];return(g(0,0)*(1-m)+g(1,0)*m)*(1-h)+(g(0,1)*(1-m)+g(1,1)*m)*h-200-t}}function*r2(e,t,n,r,i=16){let{giro:a,passi:o,lato:s,fuori:c,q:l,vede:u}=e,d=e=>u[e>>3]>>7-(e&7)&1,f=a/i;for(let e=0;e<i;e++){let i=[],u=[],p=[],m=/* @__PURE__ */ new Map,h=(e,r)=>{let d=(r+1)*(a+1)+e,f=m.get(d);if(f!==void 0)return f;let p=e/a*2*Math.PI,h=Math.cos(p),g=Math.sin(p),_=s/Math.max(Math.abs(h),Math.abs(g)),v=Math.max(0,r)/(o-1),y=r<0?_-90:_*(c/_)**v,b=e%a,x=l[Math.max(0,r)*a+b]-200-t;return r<7&&(x+=(n(_*h,_*g)-(l[b]-200-t))*(1-Math.max(0,r)/7)),r<0&&(x-=70),f=i.length/3,m.set(d,f),i.push(y*h,x,y*g),u.push(e/a,v),f};for(let t=-1;t<o-1;t++)for(let n=e*f;n<(e+1)*f;n++){let e=Math.max(0,t)*a,r=(n+1)%a;if(!(d(e+n)||d(e+r)||d((t+1)*a+n)||d((t+1)*a+r)))continue;let i=h(n,t),o=h(n+1,t),s=h(n,t+1),c=h(n+1,t+1);p.push(i,o,s,o,c,s)}if(!p.length)continue;let g=new li;g.setAttribute(`position`,new L(i,3)),g.setAttribute(`aCarta`,new L(u,2)),g.setIndex(p),g.computeVertexNormals(),g.computeBoundingSphere();let _=new ha(g,r);_.matrixAutoUpdate=!1,yield _}}const i2=[[-1220.9,-454.2,10.1,9.8,-1,2,`casa`,[[-1.5,0,7.1,9.8],[3.5,-1.2,3,6.4]]],[-1216.7,-435.8,6.9,9.9,3,2,`stalla`],[-1212.7,-422.3,6.6,9.7,22,2,`stalla`],[-1220.3,-419.3,6.5,6.8,23,1,`stalla`,[[0,-1.2,6.5,4.3]]],[-1224.6,-428.6,6,6.3,3,1,`stalla`],[-1224.3,-436.8,5.7,6.4,0,1,`stalla`],[1303.6,246.2,31.3,16.9,-30,2,`stallaRossa`,[[0,0,31.3,11],[9.2,-7,12.9,3],[9.2,7,12.9,3]]],[1340.1,272,12.5,10.2,-28,1,`stalla`],[473.9,564.2,13,21.4,-84,3,`casa`],[503.1,584.3,8.2,9.7,6,2,`chalet`],[21.9,1001.7,9.8,32.2,81,3,`maso`],[-612.7,758.3,22.8,11.1,31,2,`stalla`],[-590,735.1,8.5,9.1,-87,2,`stalla`],[-1465.9,1441.2,17.1,15.4,0,2,`solare`,[[2.5,0,12.1,15.4],[-6,-4.2,5,7]]],[-1460.6,1427.4,7.7,6.2,2,2,`solare`],[320.4,1934.1,11.6,16.4,1,3,`casa`],[-186.3,1540.3,6.7,8.3,26,1,`stalla`],[583.8,1625.6,7.3,10.1,61,2,`giallo`],[504.5,1862.2,39.6,13.3,-4,1,`stalla`,[[0,-2.2,39.6,8.9],[-7.3,4.4,10,4.4]]],[-466.5,1743.2,8.3,10.7,-60,2,`chalet`],[680,-1471.9,23,20.5,42,3,`maso`],[371.3,-1455.6,45.4,19.8,22,4,`albergo`],[861.7,-1548.3,41.1,19.5,-35,3,`albergo`,[[3.8,-.7,33.6,15],[-16.8,2.2,7.5,15],[-8.5,8.2,9,3]]],[755.6,-1504.3,12.1,12.8,16,2,`giallo`],[799.3,-1487.8,16.3,12.3,7,3,`rosa`],[469.9,-1415.6,23.3,21.1,65,3,`chalet`],[-140.7,-971.3,12.2,9,-25,2,`chalet`],[-560.6,-1496.8,10.4,9.8,-16,1,`stalla`],[813.6,-1517.4,13,13.5,14,3,`casa`],[494.8,-1440.3,44.6,15.1,16,4,`albergo`],[376.4,-1491.4,13.6,14.7,37,3,`giallo`],[393.9,-1509.8,18.2,18.8,54,3,`chalet`],[843.4,-1527.2,12.9,16.7,55,3,`giallo`],[-467.7,-1487.9,23.7,16.2,-13,3,`casa`],[1189.6,-1694.6,15.7,16.4,33,3,`giallo`],[164,-1589.4,18.7,19.6,15,3,`chalet`],[116.6,-1569.9,14.4,18.8,32,2,`maso`],[690.9,-1486.9,7.2,8.1,51,1,`stalla`],[586.5,-1083.7,6.9,8.3,-32,1,`stalla`],[431.4,-1398.7,11.1,9,28,2,`rosa`],[-152,-916.4,16,13.8,-21,2,`chalet`],[-467.6,-1453.9,16.7,15.8,-14,3,`chalet`],[-113.7,-586.6,10.3,13.7,-14,3,`chalet`],[806.5,-1447.1,18.4,17.9,3,3,`casa`,[[2.5,0,13.4,17.9],[-6.7,4,5,9.9]]],[-38.6,-1504.8,47.3,25.1,1,3,`maso`,[[0,-5,47.3,15.1],[-12.4,7.5,22.4,10]]],[-567.1,-1480.8,13,7.6,-29,1,`stalla`],[-164.4,-890.5,18.9,15.4,-23,3,`albergo`],[351.5,-1471.5,22.2,14.4,22,3,`casa`],[-141.1,-1458.2,15.7,10.7,14,3,`maso`],[-489.3,-1471.2,24.4,16.9,-21,3,`maso`,[[0,2.5,24.4,11.9],[-4.7,-5.9,14.9,5]]],[1169.2,-1673,8.9,16.7,-67,3,`garage`,[[-.7,.8,6.4,15.2]]],[827,-1542.5,14.5,12.7,55,3,`casa`],[138.7,-1595.1,17.5,20.5,12,3,`maso`,[[1.8,.5,14,19.5],[-7,-4.5,3.5,5.5]]],[-329.7,-1489.7,27.7,29.4,-24,3,`maso`,[[6,.2,15.6,28.9],[-7.8,-9.5,12.1,8.5]]],[341.4,-1498.7,18.9,16.8,42,3,`maso`],[-167.8,-1454.1,30.3,18.6,24,3,`chalet`,[[0,-.5,30.3,10.5],[-7.5,7,15.4,4.5],[8.5,-7.5,13.4,3.5]]],[155.8,-1214.4,22.9,14.8,8,2,`stalla`],[-133.5,-947.7,18.1,22.3,-24,2,`chalet`],[753.2,-1153.6,13.1,15.1,14,3,`giallo`],[-147,-1440.5,8.3,11.2,34,2,`stalla`],[505.4,-1472.3,14.8,21.7,1,3,`casa`],[725.6,-1428.9,23.9,18.1,0,2,`maso`,[[1.2,-2,21.4,14.1],[-10.7,5,2.5,8]]],[532.6,-1488.5,18.8,21.6,-23,3,`casa`],[120.4,-1403.7,10.7,14.5,11,3,`casa`],[818.5,-1476,13,16.8,6,3,`casa`,[[0,3.2,13,10.4],[3.3,-5.2,6.5,6.4]]],[757.9,1319.2,7.4,16.5,32,3,`chalet`],[-265.5,-936.9,7.8,19.1,-17,3,`maso`],[813.5,-1493.1,12.3,12.5,6,2,`casa`],[-581.3,-1498.2,18.4,21.7,-23,2,`maso`],[528.1,-1237.4,31.8,25.8,0,2,`stalla`],[-535.9,-1482.3,35.1,32.7,-23,3,`maso`,[[-4,0,18.1,32.7],[11.3,-10.8,12.5,11.1],[10.8,12.3,11.5,8],[-15.3,12.3,4.5,8]]],[164.5,399.4,17.3,39.8,32,4,`albergo`],[776.6,-1483.6,15.3,21.3,16,3,`casa`],[-126.6,505.5,17.3,33.9,-6,4,`albergo`],[6.3,512.4,35.7,50.2,84,2,`albergo`,[[1,-1.3,27.7,47.7],[16.3,-9,3,32.1],[-15.3,13.8,5,17.6],[5.5,23.8,18.6,2.5]]],[166.9,-1625.6,24.3,16.8,12,3,`maso`,[[.7,-.2,22.8,13.4]]],[787.3,-1460.8,27,23.8,11,3,`chalet`,[[-5.8,3.7,15.5,16.4],[7.8,-4,11.5,15.9],[.5,-8.2,3,7.4]]],[-128.8,-1443,18.5,15.9,11,2,`stalla`],[-275.8,-1481.9,41.8,26.3,-2,4,`albergo`,[[3.2,1.2,27.4,23.8],[-15.7,-4,10.5,13.4],[18.9,-7.7,4,10.9],[11.4,-11.9,10.9,2.5]]],[298.8,-1434.3,54.8,28.1,22,4,`albergo`,[[0,-3.8,54.8,12.6],[4.7,6,32.4,7],[3.5,-12.1,25.9,4],[-9,11.3,6,3.5]]],[796.4,-1534.8,24.1,21.2,22,3,`albergo`,[[0,-.3,24.1,11.6],[4.5,8.1,15,5.1],[-4.3,-8.3,15.6,4.6]]],[786.2,-1507.8,24,14.8,16,3,`albergo`],[570.5,-1263.8,21.2,20.3,-12,3,`chalet`],[-595.1,-1540.2,25.1,17.7,-25,3,`albergo`],[415.8,-1436.9,52.4,28,29,2,`negozio`,[[-2.5,5,33.4,18],[12.5,-9,27.4,10],[20.2,-1.5,12,5],[-22.7,-.7,7,6.5]]],[377.2,-1367.1,52.7,71.1,-71,4,`wsh`,[[-15.1,10,20.6,49],[7.8,-18,25.1,17],[-.3,26,9,17],[-10.5,-17.3,11.6,5.5]]],[772.9,-1528.7,14.3,16.6,28,3,`chalet`],[842.2,-1461.2,12.1,10.6,13,2,`casa`],[848.7,-1485.7,22.3,17.2,16,4,`albergo`],[1006.2,-1286,17,16.4,3,3,`maso`],[1064,-1289.4,27.1,23.2,11,3,`chalet`,[[4.8,0,16.5,23.2],[-8.5,4.8,10,13.6]]],[-104.9,-1454.9,14.1,14.3,25,3,`casa`],[-502.3,-1454.6,11.3,10.6,-20,2,`stalla`],[-219.8,-1464.3,48.4,12.8,18,3,`rosa`],[-197.3,-1497.4,20,13.1,15,3,`giallo`],[-520.3,-1505.9,15.2,7.1,-10,1,`stalla`],[-185.8,-1460.7,7.8,8.9,35,3,`chalet`],[-124.8,-1466.3,7.1,13.7,-60,2,`stalla`,[[1.3,0,4.5,13.7],[-2.3,-3,2.5,7.6]]],[-170.7,-1508.9,26.4,16.4,18,3,`casa`,[[-1.2,.2,22.9,8.9],[7.7,-6.2,10,4],[-8.5,6.5,9.5,3.5]]],[378.2,-1542,28.2,23.5,11,2,`casa`],[256.5,-1315.2,32.5,108.2,77,3,`albergo`,[[-4.5,-24,14.5,55.1],[-.5,32.8,23.5,23.5],[9.5,5,10.5,32.1],[-13.3,-15,3,39.1]]],[7,-1263,22.4,17.7,28,3,`albergo`],[186.1,310.3,13.6,18.3,80,3,`casa`],[27.8,-1269.6,8,8.3,-21,2,`stalla`,[[0,-.2,6,5.9]]],[345.8,-1295.8,23.6,93.8,79,4,`albergo`,[[.5,1.5,14.6,85.8],[-8.3,-10.2,3,56.4],[4,-43.2,14.6,3.5],[9.1,38.9,2.5,10]]],[-76.4,-1243.1,14.2,12,5,1,`stalla`],[141.7,-1247.8,15.3,14.3,-8,3,`maso`],[149.5,-1233.9,6.3,5.9,-16,1,`stalla`],[421.9,-1520.7,20.3,11.6,28,2,`stalla`],[269.2,-1301.4,7.2,21.3,-7,3,`maso`],[-54.3,-1248.5,12.1,13.2,7,2,`maso`],[50.7,429.8,6.3,6.3,23,1,`stalla`,[[0,0,5.4,4.4]]],[755.6,-1424.2,28.4,11.4,5,2,`maso`],[53.1,438.3,9.3,9.3,9,2,`maso`,[[0,0,7.4,6.4]]],[-691.2,748.3,21.3,28.2,76,4,`albergo`,[[.7,-4.3,19.8,8.6],[-7.2,7,5.9,14.1],[-6.9,-11.3,7.4,5.5]]],[-1528.6,1248.9,8.9,19.9,-40,3,`casa`],[918.4,-1510.2,15.5,16.3,37,2,`casa`],[1263.1,162.2,12.8,21.3,6,3,`casa`],[-191.4,-1301.4,10.9,6,-27,1,`stalla`],[-111.8,507.2,8.3,14.9,-8,3,`maso`],[173.3,386.8,7.7,15,31,2,`casa`],[816.8,-1508.7,9.5,5.1,15,1,`casa`],[356.1,-1515.7,8.6,5.5,42,1,`stalla`],[-1527.4,1260.5,4.9,7,-41,1,`stalla`],[399.8,-1460.5,6.4,5.5,65,1,`casa`],[-758.1,299.5,5.3,14.6,-40,2,`maso`],[953.3,-1518.5,7.4,7.6,28,1,`stalla`],[591.8,-1270.7,9.7,8.9,-11,1,`stalla`],[362.5,485.6,6.9,9.2,18,2,`stalla`],[125.5,-1615.1,19.2,13.8,14,2,`maso`],[-195.8,1296.5,7.4,16.4,-6,3,`casa`],[-627.6,781.2,11,11,-7,3,`giallo`,[[0,0,8,8]]],[139,-1576.1,6.7,10.9,-84,2,`casa`,[[-.3,0,3.1,10.9]]],[-326.4,-1515.9,34.3,9.6,-23,1,`stalla`,[[4.2,-1,25.9,7.6],[-12.9,1.5,8.5,6.6]]],[1326.2,1062.2,12.5,25.5,-87,3,`maso`,[[-1.2,0,10,25.5],[5,-1,2.5,8.5]]],[-756.8,315.3,13,48,-48,4,`albergo`,[[2.5,-7,8,32],[4.7,16.3,3.5,14.5],[-3.7,-13.3,4.5,5.5]]],[-886.5,1451.9,5.1,6.2,-63,1,`stalla`],[-1541.1,1369.7,7.9,9.3,11,2,`giallo`],[659,1808.6,11.1,5.7,24,2,`stallaRossa`],[-1363.8,1891.6,6.7,7.4,17,1,`stalla`],[-1224.6,1827.3,6.7,8.1,-16,1,`stalla`],[-1008.1,1749.7,5.6,7.8,5,1,`stalla`],[-1016.2,1754.8,8.9,8.5,-19,2,`giallo`],[465.3,-1470.6,15.2,13.6,30,3,`casa`],[-1284.7,-1803.6,10.5,11.9,-30,3,`giallo`],[-959.9,-1542.3,22.2,22.7,-1,4,`albergo`],[-1264,-1738,12.7,15.2,87,2,`casa`],[-1177.8,-1628.5,6.1,11.7,-16,2,`casa`],[-963.9,-1584.3,19.4,26.5,66,4,`albergo`,[[2,-4.2,11.4,18],[-1,7,8.5,4.5],[-5.7,3,4,3.5]]],[-932.5,-1537.4,14.2,20.2,87,3,`chalet`],[-1285.2,-1781.2,21.5,26.9,-8,2,`albergo`],[-1324,-1797.8,16.6,30.9,-8,4,`stalla`],[-1304.3,-1811.2,22.7,24.4,80,4,`albergo`,[[0,0,22.7,17.5],[4.8,10.5,13.1,3.5],[5.3,-10.5,12.1,3.5]]],[-1413.1,1735.7,6,6.7,-85,1,`stalla`],[-1476.6,1648.2,6.1,11.9,-89,2,`casa`],[-61.2,-1232,8.7,5,-2,1,`stalla`],[-490,-1451.9,7.6,5.9,-13,1,`stalla`],[-810.7,-1615.5,8.1,12.8,-19,2,`stalla`],[-1350.8,-1810.4,18,26.8,-10,4,`stalla`,[[0,0,9,26.8],[-6.8,-6.7,4.5,13.4],[6.8,-7,4.5,12.9]]],[-237.6,-1430.4,6.4,5.6,10,1,`stalla`],[-995.5,-1541.9,5.8,7,-88,1,`stalla`],[-615.1,-1365.3,6.7,5.9,8,1,`stalla`],[-610.2,-1352.7,15.9,13.7,18,1,`stalla`,[[-1.5,0,12.9,13.7]]],[445.4,-1460.9,20.6,22.8,-60,4,`albergo`,[[-.3,0,15.1,22.8],[8.8,-5.7,3,11.4],[-9,-6.4,2.5,9.9]]],[-225.3,-1492.1,37.1,13.3,17,3,`casa`],[186.3,-1606.4,14.9,16.3,39,3,`casa`],[893.6,-1355.2,31.5,17.8,11,2,`pompieri`],[1042,-1285,17.9,23,11,3,`maso`],[896.8,-1343.4,12.8,6.6,9,1,`garage`],[-102.8,-915.1,5.4,7.8,53,1,`stalla`],[752,154.8,8.4,8.7,14,2,`giallo`],[664.5,244.1,10.3,10.8,66,2,`casa`],[615.2,321.5,6.6,7,5,1,`stalla`],[630.7,366,5.9,5.5,-24,1,`stalla`],[-1142,-1035.1,9.6,17.4,69,3,`chalet`],[-110.4,-1688.5,9.6,9.5,36,2,`stalla`],[-272.3,-1436,18.4,12.7,-11,3,`casa`],[-300,-1442.7,17.9,13.2,-17,3,`giallo`],[-350,-1500.9,18.4,23.2,-24,2,`stalla`],[328,-1382.2,28.1,11.7,11,3,`wsh`],[312.1,-1460,12.4,6.7,22,3,`albergo`],[126.6,-1583.9,14.9,18,20,3,`casa`],[104.6,-1564.5,5.3,6.4,28,1,`stalla`],[851.9,-1462.2,7.3,7.7,14,2,`casa`],[862,-1468.8,7.5,7.8,13,1,`casa`],[790.3,-1480.5,6,6.1,8,3,`casa`],[34.2,-1385,23,17,12,3,`lodge`],[89,-1397,23,17,12,3,`lodge`],[59.3,-1402,32,13,12,3,`lodge`],[792.4,-1436,22,9,10,3,`sepp`],[-90,-1170,20,13,0,2,`chalet`],[-127,-1158,14,10,0,1,`stalla`],[-1434,1434,12,8,3,1,`stalla`]],a2=e=>{e.uniforms.uNeveSopra={value:wy()}},o2=`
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
    return pow(max(dot(normalize(vec3(h.x-.5,.55,h.y-.5)),normalize(versoL+versoV)),0.),190.)*step(.72,h.z)*presso; }`,s2=(e,t,n)=>`
  #if NUM_DIR_LIGHTS > 0
    if(${e}>.3){ float br_=neveCristalli(${t},inverseTransformDirection(directionalLights[0].direction,viewMatrix),normalize(cameraPosition-${t}),${n}); outgoingLight+=br_*2.4*${e}*smoothstep(.1,.5,dot(reflectedLight.directDiffuse,vec3(.33))); }
  #endif
`,c2=(e=0,t=0,n=0)=>new P(e,t,n),l2=(e=0,t=0,n=0,r=0)=>new et(e,t,n,r),u2=(()=>{let e=new va(new Uint8Array([128,128,128,255]),1,1);return e.needsUpdate=!0,e})(),d2={uInsieme:{value:0},uSoleV:{value:c2(-.56,.47,.68).normalize()},uSoleA:{value:new M(-.636,.772)},uCubo:{value:Array.from({length:6},()=>c2())},uRimbalzo:{value:c2()},uCieloT:{value:u2},uRay:{value:c2()},uAria:{value:l2(0,0,200,0)},uPiani:{value:l2(0,11,.032,.6)},uMonti:{value:u2},uMontiDove:{value:l2(0,1,0,1)},uNubi:{value:u2},uNubiDove:{value:l2(0,0,2600,0)},uNubiQ:{value:l2(.6,.8,0,0)},uSuolo:{value:u2},uSuoloDove:{value:l2(0,0,0,0)},uPolvere:{value:u2},uPixel:{value:1},uFine:{value:1},uGiorno:{value:l2(1,1,1,0)},uEspo:{value:1},uNeveLuce:{value:c2(1,1,1)},uCase:{value:Array.from({length:4},()=>l2(0,0,0,0))},uLumi:{value:Array.from({length:8},()=>l2(0,0,0,0))},uLumiC:{value:Array.from({length:8},()=>l2(0,0,0,0))},uPresa:{value:l2(0,0,0,0)},uSchermo:{value:new M(1,1)},uPassoStampa:{value:0},uScarto:{value:0},uFresca:{value:l2(0,0,0,0)},uGrigio:{value:0},uSpoglie:{value:Array.from({length:6},()=>l2(0,0,0,0))},uOrme:{value:u2},uOrmeDove:{value:l2(0,0,1,0)},uAddosso:{value:0},uSpecchia:{value:0},uLineare:{value:0}};by(()=>{d2.uFine.value=yy.finezza});const f2=R,p2=e=>e.replace(/^\s*\n/gm,``);for(let e of[`lights_fragment_begin`,`shadowmap_pars_fragment`,`lights_fragment_maps`])f2[e]=p2(f2[e]);const m2=(e,t,n)=>{t=p2(t),f2[e].includes(t)||console.warn(`luce: manca un pezzo in`,e,t.slice(0,60)),f2[e]=f2[e].replace(t,n)};m2(`fog_pars_vertex`,`varying float vFogDepth;`,`varying float vFogDepth; varying vec3 vFoschiaDir;
#ifdef MOSSO
	varying vec3 vPosa;
#endif`),m2(`fog_vertex`,`vFogDepth = - mvPosition.z;`,`vFogDepth = - mvPosition.z; vFoschiaDir = mvPosition.xyz * mat3( viewMatrix );
#ifdef MOSSO
	vPosa = position * length( modelMatrix[ 0 ].xyz );
#endif`),m2(`fog_pars_fragment`,`varying float vFogDepth;`,`varying float vFogDepth; varying vec3 vFoschiaDir;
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
		vec3 T = exp( - d * ( uRay + uAria.x + uAria.y * min( k, 3.0 ) ) );
		return c * T + cieloVerso( vec3( r.x, max( r.y, .035 ), r.z ) ) * ( 1.0 - T );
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
	}`),m2(`fog_fragment`,`gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );`,`if ( uInsieme < .5 ) gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );`),f2.opaque_fragment+=`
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
#endif`;const h2=(e,t)=>`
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
`;f2.lights_physical_fragment=h2(`roughnessFactor`,`metalnessFactor`)+f2.lights_physical_fragment,f2.lights_lambert_fragment=`float insRu = 1.0, insMe = 0.0;`+h2(`insRu`,`insMe`)+f2.lights_lambert_fragment,m2(`lights_fragment_begin`,`		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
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
		RE_Direct(`),f2.lights_fragment_begin=f2.lights_fragment_begin.replace(/(#if !defined\( LUCE_DUE \) \|\| UNROLLED_LOOP_INDEX == 0\s*RE_Direct\([^;]*;)/,`$1
		#endif`),m2(`lights_fragment_begin`,`vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );`,`vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#ifdef USE_FOG
	if ( uInsieme > .5 ) { vec3 insN = normalize( geometryNormal * mat3( viewMatrix ) ); irradiance = luceCielo( insN, insGrande ) * insAO; if ( uGiorno.w > .01 ) { vec3 insP = cameraPosition + vFoschiaDir; irradiance += luceCase( insP, insN ) * uGiorno.w + luceLumi( insP, insN ); } }
	#endif`),m2(`lights_fragment_maps`,`irradiance += getIBLIrradiance( geometryNormal );`,`
			#ifdef USE_FOG
			if ( uInsieme < .5 )
			#endif
			irradiance += getIBLIrradiance( geometryNormal );`),m2(`lights_fragment_maps`,`vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );`,`
			vec3 iblRadiance;
			#ifdef USE_FOG
			if ( uInsieme > .5 && material.roughness > .62 ) iblRadiance = luceCielo( normalize( mix( reflect( - geometryViewDir, geometryNormal ), geometryNormal, material.roughness * material.roughness ) * mat3( viewMatrix ) ), insGrande ) * RECIPROCAL_PI * envMapIntensity;
			else
			#endif
			iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );`),m2(`lights_fragment_maps`,`radiance += iblRadiance;`,`
	#ifdef USE_FOG
	if ( uInsieme > .5 ) iblRadiance *= insAO * ( .45 + .55 * insGrande );
	#endif
	radiance += iblRadiance;`);const g2=f2.shadowmap_pars_fragment.indexOf(`vec2 texelSize = vec2( 1.0 ) / shadowMapSize;`),_2=f2.shadowmap_pars_fragment.indexOf(`) * 0.2;`,g2);g2<0||_2<0?console.warn(`luce: il filtro delle ombre di three.js è cambiato`):f2.shadowmap_pars_fragment=f2.shadowmap_pars_fragment.slice(0,g2)+`
				vec2 insM = shadowMapSize, insU = shadowCoord.xy * insM, insB = floor( insU + .5 ), insS = insU + .5 - insB; insB = ( insB - .5 ) / insM;
				vec2 w0 = 3. - 2. * insS, w1 = 1. + 2. * insS, p0 = ( ( 2. - insS ) / w0 - 1. ) / insM * shadowRadius, p1 = ( insS / w1 + 1. ) / insM * shadowRadius;
				shadow = ( w0.x * w0.y * textureLod( shadowMap, vec3( insB + p0, shadowCoord.z ), 0.0 ) + w1.x * w0.y * textureLod( shadowMap, vec3( insB + vec2( p1.x, p0.y ), shadowCoord.z ), 0.0 )
					+ w0.x * w1.y * textureLod( shadowMap, vec3( insB + vec2( p0.x, p1.y ), shadowCoord.z ), 0.0 ) + w1.x * w1.y * textureLod( shadowMap, vec3( insB + p1, shadowCoord.z ), 0.0 ) ) / 16.;`+f2.shadowmap_pars_fragment.slice(_2+8),m2(`tonemapping_pars_fragment`,`vec3 CustomToneMapping( vec3 color ) { return color; }`,`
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
	return max(vec3(0.),c+n*floor(uPresa.z)*.0011*(1.2-g)); }`),f2.colorspace_pars_fragment=`uniform float uLineare;
`+f2.colorspace_pars_fragment,m2(`colorspace_fragment`,`gl_FragColor = linearToOutputTexel( gl_FragColor );`,`if ( uLineare < .5 ) gl_FragColor = linearToOutputTexel( gl_FragColor );`),m2(`tonemapping_fragment`,`gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );`,`if ( uLineare < .5 ) gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );`);const v2=hi.prototype,y2=/* @__PURE__ */ new WeakMap,b2=/* @__PURE__ */ new WeakMap;function x2(e,t){if(t.skinning&&!e.userData.insieme&&(e.userData.insieme=[1,0]),!t.insieme_){t.insieme_=!0,t.uniforms.uMateria=E2(e);for(let e in d2)t.uniforms[e]??=d2[e];(e.isMeshBasicMaterial||e.isSpriteMaterial&&e.toneMapped)&&(t.fragmentShader=`#define PIATTO
`+t.fragmentShader),S2(e)?t.fragmentShader=`#define MANTO
`+t.fragmentShader:C2(e)&&(t.vertexShader=`#define MOSSO
`+t.vertexShader,t.fragmentShader=`#define MOSSO
`+t.fragmentShader),e.isMeshLambertMaterial&&(t.fragmentShader=`#define CHIOMA
`+t.fragmentShader),(e.isMeshStandardMaterial||e.isMeshLambertMaterial)&&(t.fragmentShader=`#if NUM_DIR_LIGHT_SHADOWS > 1
#define LUCE_DUE
#endif
`+t.fragmentShader)}}const S2=e=>{let t=e.userData?.insieme;return!!t&&!t[0]&&!t[1]},C2=e=>{let t=e.userData?.insieme;return!!t&&t[0]>0&&!t[1]},w2=/* @__PURE__ */ new WeakMap,T2=e=>e.map||e.alphaMap||e.polygonOffset?-1:1;function E2(e){let t=w2.get(e);t||w2.set(e,t={value:new P(1,1,1)});let n=e.userData?.insieme;return n?t.value.set(n[0],n[1],n[2]??(e.transparent?n[1]||e.map?T2(e):0:1)):(e.isShaderMaterial||e.transparent)&&t.value.set(e.transparent?.6:0,0,e.isShaderMaterial?0:T2(e)),t}Object.defineProperty(v2,"onBeforeCompile",{configurable:!0,set(e){y2.set(this,e),b2.delete(this)},get(){let e=b2.get(this);if(e)return e;let t=this,n=y2.get(t);return e=function(e,r){n?.call(t,e,r),x2(t,e)},e.toString=()=>`insieme:`+(S2(t)?`manto:`:C2(t)?`mosso:`:``)+(n?n.toString():``),b2.set(t,e),e}}),n_({grosse:8,piccole:4},{leggera:{grosse:5,piccole:2},media:{grosse:6,piccole:3},ultra:{grosse:11,piccole:5}}),new N,new N,new P,new P,new P,new it,n_({passo:.13,blocchi:5,tondi:2},{leggera:{passo:.3,blocchi:.8,tondi:1},media:{passo:.19,blocchi:3,tondi:1},ultra:{passo:.1,blocchi:7,tondi:3}}),new N,new mt,new P;const e4={uArsi:{value:Array.from({length:12},()=>new et)},uArsiK:{value:Array.from({length:12},()=>new M)},uArsiN:{value:0}};new class{constructor(){this.orecchie=/* @__PURE__ */ new Map,this.padrone=null,this.peso=0}su(e,t){let n=this.orecchie.get(e)??[];return n.push(t),this.orecchie.set(e,n),()=>{let e=n.indexOf(t);e>=0&&n.splice(e,1)}}manda(e,t={}){for(let n of[...this.orecchie.get(e)??[]])try{n(t)}catch(t){console.error(e,t)}}occupa(e,t=1){if(this.padrone===e)return!0;if(this.padrone&&t<=this.peso)return!1;let n=this.padrone;return this.padrone=e,this.peso=t,n&&this.manda(`sfrattato`,{nome:n,da:e}),!0}lascia(e){this.padrone===e&&(this.padrone=null,this.peso=0)}azzera(){this.padrone=null,this.peso=0}},n_({case:7,tizzoni:4,figli:2},{leggera:{case:3,tizzoni:2,figli:1},media:{case:5,tizzoni:3},ultra:{case:10,tizzoni:7,figli:3}}),py.legno,py.trave,py.testa,py.scandole,py.tinta,new P,new P(0,1,0);const t4={legno:0,mattone:1,pietra:2,intonaco:3,asfalto:4,metallo:5,terra:6};n_({posti:130,svegli:260,fini:3},{leggera:{posti:30,svegli:60,fini:1},media:{posti:70,svegli:140,fini:2},ultra:{posti:260,svegli:620,fini:4}}),new it,new P,new P,new N,new N,new P,new P,new I,new P(0,1,0);const n4=t4;n4.legno,n4.legno,n4.pietra,n4.intonaco,n4.mattone,n4.mattone,n4.intonaco,n4.asfalto,n4.terra,n4.metallo,n_({pezzi:26,insieme:90,brecce:7,briciole:1,passo:.045,fibra:.0105,ms:6},{leggera:{pezzi:9,insieme:24,brecce:4,briciole:.35,passo:.1,fibra:.03},media:{pezzi:16,insieme:50,brecce:6,briciole:.65,passo:.065,fibra:.017},ultra:{pezzi:40,insieme:150,brecce:12,briciole:1.6,passo:.034,fibra:.0085}}),hy.legno/14,new P,new F,new N;const r4={spesso:.034,peso:520,tiene:5200,assi:!0,di:`legno`,dentro:[.62,.4,.2,.75],suono:`legno`},i4={[py.legno]:r4,[py.trave]:{...r4,spesso:.09,tiene:9e3},[py.testa]:r4,[py.scandole]:{...r4,spesso:.022,tiene:3600,lungo:.7},[py.pietra]:{spesso:.2,peso:2300,tiene:26e3,grana:.36,di:`coccio`,dentro:[.42,.39,.35,.7],suono:`coccio`},[py.sasso]:{spesso:.18,peso:2300,tiene:26e3,grana:.34,di:`coccio`,dentro:[.42,.39,.35,.7],suono:`coccio`},[py.intonaco]:{spesso:.14,peso:1500,tiene:19e3,grana:.3,di:`coccio`,dentro:[.36,.135,.075,.9],suono:`coccio`,mattoni:!0},[py.conci]:{spesso:.18,peso:2200,tiene:26e3,grana:.4,di:`coccio`,dentro:[.45,.42,.37,.7],suono:`coccio`},[py.tinta]:{...r4,spesso:.03,assi:!0},[py.metallo]:{spesso:.006,peso:7800,tiene:14e3,grana:.55,di:`metallo`,dentro:[.5,.5,.5,.2],suono:`metallo`},[py.neve]:{spesso:.16,peso:260,tiene:900,grana:.34,di:`neve`,dentro:[.93,.95,1,1],suono:`neve`},vetro:{spesso:.005,peso:2500,tiene:260,grana:.16,di:`vetro`,dentro:[.8,.9,.9,.3],suono:`vetro`}};i4.lamiera={spesso:.05,peso:420,tiene:11e3,grana:.62,di:`metallo`,dentro:[.75,.72,.6,.55],suono:`metallo`},i4.ferro={spesso:.012,peso:7800,tiene:15e3,grana:.5,di:`metallo`,dentro:[.4,.4,.4,.2],suono:`metallo`},i4.cemento={spesso:.22,peso:2400,tiene:34e3,grana:.4,di:`coccio`,dentro:[.5,.49,.47,.6],suono:`coccio`},i4.asfalto={spesso:.09,peso:2300,tiene:15e3,grana:.42,di:`coccio`,dentro:[.09,.085,.08,.85],suono:`coccio`,fondo:[.17,.125,.085],scavo:.27};for(let[e,t,n,r]of[[r4,`legno`,0],[i4[py.intonaco],`mattone`,.022,[.62,.57,.49]],[i4.cemento,`pietra`,.034],[i4.asfalto,`asfalto`,.026],[i4.lamiera,`metallo`,.008],[i4.ferro,`metallo`,.004],[i4[py.metallo],`metallo`,.003],...[py.pietra,py.sasso,py.conci].map(e=>[i4[e],`pietra`,.036])])e.rotto={gen:t4[t],amp:n,pelle:r,col:e.dentro.slice(0,3)};for(let e of Object.values(i4))e.assi&&(e.rotto=r4.rotto);py.legno,py.sasso,py.intonaco,py.pietra,py.intonaco,py.conci,py.sasso,new P,new P;const a4=.12;new it().makeRotationX(-Math.PI/2-Math.atan(a4)).setPosition(0,.52/Math.hypot(1,a4),.45);const o4=e=>({base:{userData:{tipo:e,metri:hy[e],strato:py[e]}}});o4(`trave`),o4(`testa`),hy.testa,py.testa,hy.testa,py.testa,JSON.parse(`{"gotica":{"alto":750,"L":{" ":[244],"A":[686,[340,599,291,608,244,611,169,603,99,577,34,533,31,559,27,583,116,650,209,705,307,750,435,706,556,652,670,588,643,558,616,527,613,501,613,475,616,213,621,178,677,133,591,15,479,110,485,166,489,233,490,311,308,311,288,201,252,104,202,18,146,-57,93,-119,45,-170,8,-146,57,-83,93,-11,141,150,156,234,161,316,152,395,125,469,238,531],[488,425,488,472,487,497,488,527,438,558,386,583,356,556,333,524,319,483,312,425]],"B":[708,[90,571,394,750,472,715,553,670,637,613,523,535,590,477,638,421,667,367,676,316,671,279,655,244,606,181,535,120,444,62,333,6,260,61,182,102,99,129,11,141,135,231,138,471,133,509,117,542],[445,555,373,599,294,630,293,452],[444,113,487,160,513,210,522,262,515,311,493,357,456,394,406,418,357,425,326,420,292,405,292,274,242,244,328,197,395,154]],"C":[527,[493,531,437,571,379,597,377,545,376,481,380,406,391,320,237,251,282,215,341,190,378,182,418,179,502,186,417,7,329,38,255,68,193,97,121,145,70,200,37,265,21,343,15,450,17,552,418,750,536,665],[243,592,198,559,171,512,162,450,167,391,183,336,208,287,233,317,247,368,249,399,250,443,249,482,246,531]],"D":[632,[109,245,113,332,110,409,101,456,84,496,59,529,171,544,278,576,202,606,117,623,8,630,168,750,273,727,364,692,440,647,502,590,550,522,586,445,609,358,620,261,332,15,234,59,123,98,2,132],[301,563,277,510,268,461,268,434,269,402,272,334,277,299,289,259,269,260,221,255,175,240,248,193,308,164,357,155,382,159,402,170,433,205,451,250,458,304,447,379,417,449,368,512]],"E":[593,[591,657,508,560,433,602,359,623,356,578,354,527,555,527,555,412,356,412,359,352,367,283,255,242,306,205,365,179,434,164,512,159,550,160,443,15,345,33,259,63,186,106,124,162,75,231,40,315,19,414,12,527,391,750,444,718,511,687],[217,282,253,294,242,394,239,479,239,549,241,604,215,588,194,570,167,532,161,510,159,480,159,451,160,430,168,379,187,330]],"F":[499,[286,-47,292,-19,287,13,271,60,244,122,207,199,111,375,62,463,18,542,109,607,186,676,249,750,364,710,489,670,387,540,360,564,309,589,257,608,225,615,198,612,191,590,195,561,208,519,230,462,263,461,311,460,353,462,406,466,469,473,450,357,273,366,347,224,425,99,366,17,299,-77,224,-181,148,-133,77,-68,13,15,39,80,72,164,126,90,188,22,228,-15,258,-37]],"G":[719,[544,528,608,471,662,411,706,349,642,243,564,152,472,76,364,15,264,63,182,118,118,181,73,251,46,329,37,414,39,454,117,555,199,638,286,703,376,750,452,705,545,666,654,633],[367,610,363,563,362,522,363,487,363,458,418,508,474,559,426,588],[364,435,374,317,338,305,298,283,254,250,297,215,345,183,395,160,442,153,467,155,513,169,543,193,558,227,560,257,555,296,541,330,516,361,479,392,428,418],[218,286,228,316,232,350,237,520,233,545,222,576,208,560,175,497,164,426,170,375,188,328]],"H":[601,[19,596,160,675,295,750,405,706,509,676,373,582,315,602,267,621,222,627,203,610,190,588,191,563,190,430,369,542,484,426,591,292,547,175,496,63,434,-44,357,-141,321,-172,286,-182,267,-179,250,-169,222,-145,196,-123,259,-102,312,-72,354,-33,386,14,414,86,423,157,421,191,414,230,403,262,382,303,352,354,328,383,302,401,273,407,246,402,216,388,190,372,190,225,192,209,200,199,228,188,273,173,304,166,340,163,233,15,114,48,13,91,39,221,47,349,40,474]],"I":[519,[503,740,476,692,456,656,442,631,452,519,462,428,467,381,470,344,471,320,468,269,457,226,439,191,394,156,347,113,253,15,161,59,55,109,32,123,18,143,13,172,18,203,28,261,40,331,95,268,154,219,215,182,279,153,309,149,328,167,339,187,342,213,341,245,338,284,331,333,322,394,301,527,340,562,382,604,345,601,301,601,206,610,164,617,131,620,78,613,32,594,62,681,103,763,255,745,427,739]],"J":[548,[4,504,28,547,55,598,92,670,141,763,252,739,354,730,449,735,537,750,511,683,502,624,503,609,505,582,508,545,508,497,498,361,469,238,419,128,356,35,279,-49,187,-125,81,-193,42,-164,3,-135,122,-103,175,-75,224,-31,260,21,292,88,317,170,337,266,351,378,297,379,216,373,122,354,167,440,214,527,285,507,363,499,374,561,388,605,341,606,255,602,172,588,90,558]],"K":[706,[25,586,34,619,49,673,69,750,210,738,351,727,322,667,309,612,304,566,303,531,303,504,304,484,354,540,403,605,500,750,564,654,627,571,689,500,516,418,688,109,623,70,571,39,532,15,456,196,380,354,306,318,291,258,277,232,254,211,206,168,235,160,259,157,365,167,282,15,205,33,118,46,21,54,79,119,118,197,140,288,154,437,159,598,134,599,112,597,75,593],[409,430,499,484,468,515,441,557,308,394,309,381]],"L":[569,[548,671,479,667,413,655,409,616,408,568,417,468,423,427,425,397,419,370,399,341,366,311,292,250,218,190,372,160,535,149,554,149,534,117,518,94,502,70,482,39,462,21,433,15,408,18,361,27,293,41,205,59,10,100,58,162,92,218,112,267,120,328,114,367,96,415,77,465,64,507,57,539,54,559,61,588,81,605,249,671,329,699,395,725,444,744,475,750,503,747,531,714],[297,438,290,552,294,615,262,596,231,568,221,534,223,516,231,478,245,421,252,383,254,350,251,299,272,324,286,365,294,407]],"M":[921,[328,162,246,15,158,60,83,98,21,130,69,177,105,216,129,248,141,272,143,290,139,325,125,370,103,425,79,479,61,520,49,548,39,578,35,600,41,631,64,660,105,686,145,704,197,726,260,750,272,720,281,698,244,683,220,665,206,640,213,599,227,564,289,625,339,675,377,712,402,737,415,750,455,721,489,695,523,670,562,647,660,750,778,686,901,632,857,588,829,528,818,450,812,269,812,258,819,212,837,180,869,162,791,15,749,36,716,62,693,95,678,136,669,187,666,246,666,260,667,383,671,424,683,460,725,527,665,568,616,594,578,605,564,575,559,539,559,498,557,450,552,269,552,258,557,207,572,173,598,154,484,15,424,78,362,133,376,155,391,187,401,223,405,260,422,562,385,586,351,595,325,579,294,553,253,515,286,440,295,389,292,366,276,327,245,276,200,213,255,184]],"N":[671,[325,162,244,15,156,60,81,98,18,130,66,177,102,216,127,248,139,272,141,290,136,325,123,370,100,425,76,479,58,520,46,548,36,578,33,600,39,631,62,660,103,686,143,704,194,726,257,750,270,720,279,698,240,682,216,663,205,637,212,597,228,555,323,656,369,707,410,750,529,686,654,632,609,588,582,528,571,450,564,269,564,258,571,212,590,180,621,162,544,15,502,36,469,63,446,96,431,137,421,189,418,250,418,260,420,383,424,424,436,460,477,527,427,556,377,565,339,558,299,538,256,504,284,440,293,389,290,366,274,327,243,276,197,213,252,184]],"O":[794,[457,750,454,691,452,642,499,689,545,733,603,643,680,563,778,493,773,418,759,349,737,286,692,204,638,136,579,83,518,45,459,22,410,15,314,23,234,48,170,89,121,147,73,240,38,342,17,455,102,560,201,648,276,694,361,728],[452,580,456,475,466,384,483,306,505,242,433,218,380,184,345,142,395,120,447,113,457,113,505,119,548,134,584,158,617,193,636,236,643,284,632,347,602,419,567,471,517,524],[301,175,315,235,320,310,320,326,319,360,317,412,316,481,305,637,258,601,224,557,204,503,197,439,198,417,214,322,248,241]],"P":[633,[74,-171,97,-89,113,9,124,125,24,161,129,261,129,282,129,314,129,358,128,418,126,497,123,594,71,618,20,643,104,750,184,726,249,707,296,692,294,661,292,630,440,750,513,684,564,612,596,535,606,451,604,414,586,315,551,216,499,116,430,15,273,71,278,25,284,-10,292,-34,233,-71,160,-117],[462,167,480,185,492,214,496,254,488,334,465,416,430,490,383,546,363,560,343,565,313,554,284,521,276,369,271,236,433,162]],"Q":[789,[452,750,449,691,447,642,494,689,541,733,598,643,675,563,773,493,764,389,737,298,697,219,649,153,698,76,758,13,831,-36,915,-71,1012,-92,1121,-99,1213,-94,1211,-142,1111,-156,1010,-161,911,-154,815,-133,706,-90,607,-30,517,47,458,23,405,15,310,23,230,48,165,89,116,147,68,240,34,342,12,455,97,560,196,648,271,694,357,728],[447,580,451,475,461,384,478,306,500,242,428,218,375,184,340,142,390,120,442,113,452,113,501,119,543,134,579,158,612,193,631,236,638,284,628,347,597,419,562,471,512,524],[296,175,310,235,315,310,315,326,314,360,313,412,312,481,300,637,253,601,219,557,199,503,192,439,193,417,209,322,243,241]],"R":[703,[18,107,76,172,118,242,143,318,152,398,147,464,131,534,106,607,71,617,21,620,183,750,229,714,263,672,285,624,377,750,494,689,594,637,678,594,600,552,541,521,500,499,570,338,644,179,671,147,713,130,629,73,545,15,450,238,345,455,413,500,482,545,414,584,342,627,298,569,287,473,262,388,220,294,161,191,291,147,320,143,342,145,370,151,252,15]],"S":[720,[485,720,531,703,578,698,630,707,691,733,710,710,672,642,630,593,584,564,535,554,501,558,458,570,379,596,315,611,268,616,212,610,170,593,145,563,136,521,140,495,150,471,169,448,195,434,227,429,261,440,293,471,322,523,408,530,483,523,548,502,602,470,643,430,669,383,678,348,681,309,675,263,657,211,619,148,563,88,486,30,461,19,432,15,364,23,270,52,184,98,131,138,86,188,46,247,26,293,20,343,21,356,39,469,76,570,132,659,208,737,246,757,297,764,391,752],[157,375,181,321,228,270,298,223,358,195,415,178,470,173,521,178,565,193,597,217,618,249,625,283,618,317,597,350,561,377,508,393,486,394,465,391,433,380,391,352,358,302,290,311,226,335]],"T":[616,[13,357,79,441,158,527,249,615,224,629,198,634,163,629,109,612,37,583,154,763,291,752,419,748,538,752,652,763,620,688,595,629,577,588,464,623,468,222,384,202,305,159,349,131,399,114,455,108,515,114,578,132,645,162,642,95,540,54,447,30,364,22,291,30,227,56,159,106,100,173,52,257],[298,564,255,516,225,467,209,417,204,354,209,316,223,273,244,230,271,193,290,220,303,256,308,300,310,380,311,441,311,482,308,527]],"U":[687,[562,15,426,102,448,199,282,15,234,50,175,81,38,135,94,181,135,230,159,284,166,331,160,375,143,422,115,471,87,520,70,568,64,613,72,664,97,711,138,754,196,794,249,765,206,731,180,698,171,668,177,647,204,615,251,585,321,558,310,446,280,344,229,242,277,214,315,197,345,192,373,202,410,234,458,286,460,335,460,395,458,468,452,555,453,563,448,583,433,599,391,630,508,759,569,721,649,673,624,631,613,590,609,505,606,315,606,298,609,245,619,206,638,178,667,160]],"V":[602,[176,773,164,752,160,730,165,709,181,689,224,640,251,588,405,763,476,678,530,594,565,511,576,427,573,382,560,330,535,276,498,222,430,132,357,26,310,47,242,67,153,87,42,105,87,178,104,221,110,269,116,435,116,440,110,480,94,514,66,543,33,580,22,623,29,654,47,688,90,750,112,772,141,779],[352,560,340,573,324,578,309,573,288,558,262,533,264,507,264,493,253,224,400,176,432,225,443,285,437,340,403,446]],"W":[877,[597,15,494,59,374,106,304,15,194,43,103,66,31,85,73,128,105,164,127,191,147,224,154,252,143,301,37,557,26,586,20,611,33,638,54,663,184,784,221,773,259,763,223,717,201,678,194,647,199,614,214,575,270,624,328,686,389,763,528,622,575,654,632,701,699,763,753,664,794,570,824,482,834,436,838,392,827,325,795,264,700,142],[544,547,532,201,579,181,638,157,672,199,692,245,698,295,693,342,672,418,639,498,593,583],[278,449,295,403,300,367,294,340,276,301,245,252,202,193,250,173,289,161,318,157,354,166,383,192,390,272,394,339,396,395,394,465,391,527,355,570,327,604,250,508]],"X":[677,[205,225,204,177,206,139,212,78,122,49,19,3,48,97,94,201,157,315,239,445,186,527,133,604,115,620,92,628,42,632,113,705,161,741,222,777,243,738,259,708,271,688,299,638,325,593,334,578,345,593,381,640,417,686,454,732,492,778,537,760,580,742,624,723,660,708,567,554,506,601,445,630,408,588,393,570,383,557,362,531,455,383,555,238,583,206,615,186,656,171,564,80,471,0,448,48,433,77,412,118,360,222,316,308,279,376,269,394,258,376,230,318,213,268]],"Y":[657,[336,-276,282,-271,226,-255,167,-229,130,-214,90,-209,43,-219,-12,-246,-29,-223,6,-151,44,-103,85,-75,128,-66,159,-70,197,-83,268,-108,325,-123,368,-128,425,-121,463,-100,483,-64,487,-26,477,12,469,30,458,58,444,97,426,153,419,198,254,15,207,50,148,81,10,135,67,181,107,230,132,284,139,331,133,375,116,422,87,471,59,520,42,568,36,613,44,664,69,711,111,754,168,794,194,779,220,765,178,731,153,699,144,669,149,647,176,615,224,585,293,558,283,449,253,345,202,242,250,214,288,197,317,192,346,202,383,234,430,286,432,336,433,397,431,469,424,555,425,563,420,583,405,599,363,630,480,759,514,738,561,710,621,673,596,631,585,590,581,505,579,315,579,298,582,245,592,206,611,178,640,160,612,112,583,44,553,-44,519,-132,475,-200,423,-249,381,-269]],"Z":[593,[302,741,423,742,566,740,371,531,444,474,499,419,536,365,568,285,578,204,566,121,532,36,482,-44,418,-114,344,-169,261,-208,215,-219,171,-223,127,-220,84,-210,52,-189,33,-152,26,-99,27,-82,39,16,63,95,99,156,151,214,217,269,299,320,240,356,158,394,350,574,287,588,217,593,147,588,83,572,24,545,100,763,198,746],[185,-94,220,-109,256,-114,292,-109,328,-95,371,-70,401,-45,417,-22,433,19,438,71,433,125,417,174,390,218,335,223,297,218,249,201,201,175,164,143,137,97,117,30,114,6,122,-32,146,-65]],"a":[450,[18,371,208,525,424,424,396,389,386,350,384,188,388,170,401,150,434,117,335,15,260,93,205,52,155,14,84,49,18,99,32,127,39,166,38,313,38,317,33,345],[186,408,164,368,157,333,157,213,161,182,170,161,191,132,204,121,222,113,262,142,262,367]],"b":[428,[15,632,21,655,121,696,230,750,261,730,222,695,199,642,191,574,190,473,271,538,307,515,340,477,377,415,401,350,415,282,416,250,413,232,405,217,244,7,34,111,57,167,68,232,64,571,59,594,42,614],[190,415,189,204,200,182,222,166,265,149,299,164,313,182,317,208,315,231,295,303,267,355,232,391]],"c":[383,[338,177,173,14,104,68,56,126,26,189,17,255,28,323,61,389,96,434,143,482,202,533,289,480,376,428,278,342,252,359,232,373,195,395,169,404,149,394,126,361,119,324,127,278,154,230,198,179,217,165,236,161,268,172,296,206,317,191]],"d":[411,[174,500,131,566,75,635,205,703,283,591,341,469,380,338,400,197,344,153,297,112,258,68,227,15,120,64,69,92,21,129,19,277,17,426,86,458,139,483],[275,140,266,257,240,361,197,462,167,440,145,410,134,370,131,341,130,304,133,258,140,201,208,158]],"e":[388,[254,15,20,108,30,183,33,261,29,342,18,427,187,526,378,391,180,183,201,164,225,156,265,154,302,156,356,158,305,86],[173,396,157,387,148,361,145,318,148,274,161,223,239,306,248,324,239,346,222,369,194,389]],"f":[271,[286,587,246,605,200,615,189,599,174,577,188,528,268,528,268,405,196,405,194,312,191,224,185,177,169,112,142,29,105,-73,57,-193,38,-178,17,-169,44,-44,57,90,62,216,64,320,63,407,62,484,52,521,22,555,99,643,176,731,273,715,374,695,330,641]],"g":[474,[33,371,223,525,428,424,400,389,390,350,388,188,395,163,417,122,443,82,461,60,268,-162,148,-140,16,-126,142,32,83,62,34,99,47,126,54,166,53,313,48,344],[342,-7,310,39,290,91,281,150,147,-21,227,-27,312,-45],[278,206,276,367,190,408,169,368,162,333,162,213,164,182,173,163,192,139,213,123]],"h":[436,[262,126,213,72,177,32,154,7,82,62,10,117,38,145,54,170,64,217,67,512,66,547,64,588,57,628,42,662,204,750,188,628,186,500,186,455,281,527,341,460,383,389,409,313,417,233,409,140,382,42,338,-61,275,-167,203,-145,251,-82,285,-15,306,56,312,131,305,210,281,282,241,347,186,406,184,213,187,175,226,150]],"i":[229,[14,435,88,527,197,476,185,437,178,398,171,200,171,195,175,174,186,157,219,134,122,15,18,99,39,132,46,166,50,388,41,411],[29,532,68,725,213,667]],"j":[234,[29,435,103,527,212,476,201,437,195,415,191,386,189,351,188,310,187,225,184,191,176,145,164,86,143,13,110,-80,66,-193,46,-179,15,-169,40,-53,54,65,64,303,65,388,56,411],[44,532,83,725,229,667]],"k":[347,[267,126,217,72,181,32,158,7,80,67,15,117,44,149,62,182,69,217,70,351,24,351,71,439,71,512,71,547,69,588,62,628,47,662,208,750,198,696,193,635,271,713,367,593,251,457,348,457,292,351,190,351,188,213,191,167,230,146],[191,576,190,538,190,457,214,457,269,521,259,558,242,584,218,599]],"l":[271,[262,126,213,72,177,32,154,7,82,62,10,117,38,145,54,170,64,217,67,512,66,547,64,588,57,628,42,662,204,750,188,628,186,500,184,213,187,175,226,150]],"m":[659,[200,455,258,527,383,435,457,527,613,415,598,357,592,200,592,195,595,174,606,157,640,134,542,15,510,42,487,65,476,85,469,115,467,156,467,166,471,354,447,384,418,411,398,376,391,200,391,197,395,175,406,157,439,134,342,15,238,99,259,132,267,166,270,347,263,364,244,386,212,415,184,380,179,200,183,176,194,158,228,134,130,15,27,99,48,132,55,166,59,388,50,411,22,435,96,527]],"n":[454,[197,456,254,527,410,415,396,357,389,200,389,197,393,175,404,157,437,134,339,15,307,42,284,65,273,85,267,115,265,156,265,166,268,347,261,363,240,386,206,415,186,384,177,200,177,197,180,175,191,157,225,134,127,15,24,99,45,132,52,166,56,388,47,411,20,435,94,527]],"o":[422,[39,391,143,464,228,529,266,507,304,472,351,412,384,350,401,287,403,266,399,236,385,213,223,7,14,110,39,174,47,229,46,343,44,372],[170,408,169,201,180,179,203,163,243,146,278,161,293,179,297,205,295,228,275,299,247,350,212,385]],"p":[460,[205,-123,120,-147,33,-194,9,-168,26,-149,49,-109,68,-61,75,-18,76,83,7,110,43,167,77,223,78,323,70,358,46,385,18,405,1,417,110,529,204,444,273,529,311,507,349,472,396,412,429,350,446,287,448,266,444,236,430,213,268,7,199,34,199,15,199,5,199,-6,200,-30,202,-69],[202,181,242,164,272,153,297,149,323,161,338,179,342,205,340,228,323,285,296,331,263,367,228,394,213,367,206,333]],"q":[430,[8,371,198,525,403,424,380,393,372,350,371,-14,374,-31,384,-50,413,-85,326,-186,275,-142,256,-112,250,-73,250,93,194,52,145,14,74,49,8,99,22,127,29,166,27,313,27,317,22,345],[173,408,151,368,144,333,144,213,147,182,156,161,180,132,211,113,251,142,251,367]],"r":[396,[193,456,256,521,315,475,359,429,389,383,311,278,295,315,275,346,245,376,200,406,184,384,174,218,182,192,207,165,236,143,259,130,178,15,26,133,47,166,55,200,54,388,44,411,18,435,91,527]],"s":[438,[13,106,98,195,58,260,33,334,78,398,136,463,206,527,303,503,421,478,333,389,413,188,326,111,246,15,178,50,100,80],[271,140,298,144,315,155,320,175,313,203,289,246,250,304,133,183,205,151],[194,295,289,393,238,405,200,413,175,416,137,413,146,375,164,341]],"t":[283,[261,134,152,15,81,70,9,125,39,157,57,190,63,225,65,427,23,427,23,466,71,536,127,618,191,712,216,708,205,660,196,621,189,582,186,535,271,535,271,430,184,430,183,222,186,183,224,158]],"u":[478,[254,435,328,527,437,476,425,437,417,398,411,200,411,197,414,175,425,157,459,134,361,15,255,108,128,15,25,99,46,132,53,166,57,388,48,411,21,435,95,527,204,476,191,437,184,398,178,200,182,176,195,150,211,143,230,148,255,163,287,188,290,388,281,411]],"v":[458,[258,7,181,37,118,62,68,82,31,97,46,127,57,149,64,177,67,223,68,323,60,358,36,385,9,405,-9,417,100,529,194,444,263,529,301,507,339,472,386,412,419,350,437,287,438,266,434,237,420,213],[192,181,232,164,263,153,286,149,313,161,327,179,332,204,330,228,312,285,286,331,253,367,218,394,202,371,195,344]],"w":[630,[196,446,234,489,269,527,383,444,447,529,481,507,516,472,559,412,589,350,605,287,607,266,603,236,590,213,442,6,399,30,355,55,312,81,278,102,196,15,26,127,49,166,58,200,61,400,20,430,91,527],[255,145,264,174,266,192,266,223,267,323,258,359,241,377,232,385,216,396,193,375,184,354,179,218,185,195,207,174,234,157],[381,181,418,164,446,153,468,150,493,161,505,180,510,206,508,228,492,285,467,331,437,367,405,394,389,371,384,344]],"x":[408,[128,158,134,70,73,49,4,15,29,101,73,198,135,308,103,361,66,417,13,419,59,473,92,500,135,527,164,470,199,405,289,527,348,501,399,477,336,365,301,397,266,417,242,387,223,361,278,267,334,180,363,151,401,139,337,71,276,15,219,138,160,261,136,203]],"y":[477,[227,17,172,42,54,78,76,118,83,166,87,388,78,412,51,435,125,527,242,450,236,433,227,421,220,410,216,393,194,164,198,144,214,117,238,93,267,83,296,169,314,271,321,388,312,411,286,435,359,527,470,450,464,433,458,424,454,414,448,394,440,363,429,322,412,272,388,213,346,120,300,34,251,-44,201,-111,154,-163,112,-193,17,-116,104,-78,174,-34]],"z":[379,[191,225,155,250,103,277,223,405,179,408,113,402,37,383,66,539,126,522,190,517,207,517,241,518,291,520,359,522,236,375,282,334,316,295,340,257,360,200,366,145,354,66,321,-10,266,-83,217,-127,167,-153,115,-162,85,-159,53,-149,35,-135,24,-110,20,-72,26,1,43,64,76,122,125,176],[120,-69,140,-80,161,-84,181,-81,201,-70,241,-33,265,10,273,58,267,104,248,152,215,155,191,150,160,136,130,115,107,91,91,60,75,8,87,-36]],"ä":[444,[140,14,91,71,56,134,34,201,27,273,31,333,44,396,227,525,307,483,396,452,381,251,381,238,392,177,424,125,337,14,251,110],[158,413,147,345,144,286,149,225,166,178,195,145,214,137,238,146,257,170,265,207,270,371,211,387],[122,525,131,718,194,701,246,674],[259,542,307,720,367,699,420,672]],"ö":[431,[38,391,141,463,227,529,265,507,303,472,350,412,383,350,400,287,402,266,398,237,384,213,222,7,13,110,36,165,44,195,46,229,45,343,43,372],[266,540,300,696,362,679,417,653,344,591],[126,525,149,706,208,688,259,664,197,592],[169,408,168,201,178,179,201,163,242,147,277,161,291,179,296,205,293,228,273,299,246,350,211,385]],"ü":[472,[250,435,323,527,433,476,420,437,413,398,406,200,406,197,410,175,421,157,455,134,357,15,251,108,124,15,21,99,42,132,49,166,52,388,43,411,17,435,90,527,200,476,187,437,180,398,173,200,178,176,191,150,207,143,226,148,251,163,283,188,286,388,277,411],[269,540,303,696,365,679,421,653,348,591],[130,525,152,706,211,688,263,664,201,592]],"Ä":[693,[110,514,197,564,276,626,423,763,477,711,523,672,560,644,613,614,676,588,648,558,622,527,618,501,618,475,622,213,626,179,683,133,597,15,485,110,493,200,496,311,313,311,293,201,258,104,208,18,151,-57,99,-119,51,-170,29,-156,13,-146,63,-83,98,-11,143,138,156,204,160,259,155,349,137,441],[171,587,215,753,353,727,264,650],[669,618,582,665,508,720,637,750],[494,425,493,462,493,489,493,527,437,562,370,595,336,584,322,557,316,489,317,454,317,425]],"Ö":[802,[461,750,458,691,456,642,502,689,549,733,606,643,684,563,782,493,777,418,763,349,740,286,695,204,642,136,583,83,521,45,463,22,414,15,318,23,238,48,174,89,125,147,77,240,42,342,20,455,105,560,204,648,280,694,365,728],[591,710,767,746,763,650,759,603,747,560,704,590,662,628,623,670],[79,581,70,635,64,677,62,706,63,737,65,763,262,718,203,683,143,637],[455,580,459,475,469,384,486,306,509,242,437,218,383,184,349,142,398,120,457,112,531,126,588,158,620,193,640,236,646,284,636,347,605,419,571,471,521,524],[305,175,319,235,323,309,323,326,322,360,321,412,320,481,308,637,261,601,228,556,208,502,201,439,202,417,217,322,252,241]],"Ü":[666,[542,15,406,102,428,199,262,15,214,50,155,81,18,135,74,181,115,230,140,284,146,331,141,375,124,420,97,467,62,527,41,583,34,635,41,679,64,720,102,758,154,794,210,763,170,731,146,701,138,673,147,646,179,614,230,585,301,558,290,447,260,344,209,242,257,214,295,197,325,192,353,202,390,234,438,286,440,335,440,394,438,467,432,555,433,573,422,594,393,617,424,651,462,694,509,746,535,729,575,705,628,673,604,631,593,590,589,505,586,315,586,298,589,245,599,206,618,178,647,160],[364,763,444,701,394,660,335,634,267,624],[237,795,333,763,299,713,252,669,192,632]],"ß":[495,[437,605,405,580,354,557,284,538,242,571,218,587,194,595,174,566,185,532,192,485,293,481,401,489,436,450,356,350,405,290,435,227,445,159,440,110,426,60,388,-20,333,-96,261,-167,171,-234,169,-146,225,-118,268,-85,299,-46,328,13,342,62,344,79,335,121,310,161,267,197,208,231,298,384,196,384,193,297,191,212,185,166,169,101,142,18,105,-84,57,-205,40,-192,19,-185,46,-59,59,76,63,163,65,240,66,306,65,393,64,469,54,507,24,540,114,631,205,724,255,701,318,662,382,624]],"à":[450,[18,371,208,525,424,424,396,389,386,350,384,188,388,170,401,150,434,117,335,15,260,93,205,52,155,14,84,49,18,99,32,127,39,166,38,313,38,317,33,345],[186,408,164,368,157,333,157,213,161,182,170,161,191,132,204,121,222,113,262,142,262,367],[258,718,276,634,283,527,146,700]],"è":[388,[254,15,20,108,30,183,33,261,29,342,18,427,187,526,378,391,180,183,201,164,225,156,265,154,302,156,356,158,305,86],[173,396,157,387,148,361,145,318,148,274,161,223,239,306,248,324,239,346,222,369,194,389],[271,679,289,596,296,489,158,661]],"é":[388,[254,15,20,108,30,183,33,261,29,342,18,427,187,526,378,391,180,183,201,164,225,156,265,154,302,156,356,158,305,86],[173,396,157,387,148,361,145,318,148,274,161,223,239,306,248,324,239,346,222,369,194,389],[82,501,82,533,88,611,106,690,218,672]],"ì":[229,[14,435,88,527,197,476,185,437,178,398,171,200,171,195,175,174,186,157,219,134,122,15,18,99,39,132,46,166,50,388,41,411],[72,761,90,678,97,571,-41,743]],"ò":[422,[39,391,143,464,228,529,266,507,304,472,351,412,384,350,401,287,403,266,399,236,385,213,223,7,14,110,39,174,47,229,46,343,44,372],[170,408,169,201,180,179,203,163,243,146,278,161,293,179,297,205,295,228,275,299,247,350,212,385],[117,682,135,598,142,491,4,664]],"ù":[478,[254,435,328,527,437,476,425,437,417,398,411,200,411,197,414,175,425,157,459,134,361,15,255,108,128,15,25,99,46,132,53,166,57,388,48,411,21,435,95,527,204,476,191,437,184,398,178,200,182,176,195,150,211,143,230,148,255,163,287,188,290,388,281,411],[218,677,237,593,244,486,106,659]],"È":[593,[591,657,508,560,433,602,359,623,356,578,354,527,555,527,555,412,356,412,359,352,367,283,255,242,306,205,365,179,434,164,512,159,550,160,443,15,345,33,259,63,186,106,124,162,75,231,40,315,19,414,12,527,391,750,444,718,511,687],[217,282,253,294,242,394,239,479,239,549,241,604,215,588,194,570,167,532,161,510,159,480,159,451,160,430,168,379,187,330],[178,864,197,780,204,673,66,846]],"0":[505,[200,710,222,725,246,729,272,723,301,704,382,622,440,542,475,462,487,383,475,299,439,214,380,128,297,42,266,22,236,15,208,22,180,42,109,126,58,209,28,293,18,376,29,460,63,543,120,627],[136,560,112,530,104,485,110,445,128,394,159,332,195,273,230,230,263,205,294,197,329,208,355,238,363,283,357,324,339,375,310,436,273,495,238,537,204,562,172,571]],"1":[359,[342,732,335,58,262,49,183,27,98,-9,69,31,105,43,135,71,158,115,176,175,189,262,194,355,187,539,8,541,0,581,123,614,236,665]],"2":[535,[494,230,457,15,354,26,254,30,135,26,10,15,128,129,186,191,242,259,285,324,311,381,320,432,313,468,293,502,259,535,211,566,184,574,165,568,156,551,161,527,178,499,203,477,259,441,209,372,159,303,110,350,74,393,53,431,46,464,55,507,83,557,129,612,181,660,227,689,266,699,306,691,350,667,400,626,443,579,469,531,478,484,471,444,451,406,396,334,332,258,257,177,345,176,389,177,426,185,455,207,476,244]],"3":[501,[349,479,406,422,447,365,471,309,479,253,469,194,439,139,389,88,323,44,262,17,204,8,163,14,103,41,52,89,10,157,74,228,140,300,158,216,183,152,216,107,241,90,269,84,300,93,333,120,358,155,367,189,360,221,340,253,296,294,237,331,165,365,231,446,306,537,251,543,208,545,173,544,146,541,113,531,93,511,86,481,70,489,54,497,85,613,117,730,171,696,229,675,293,667,493,662]],"4":[480,[254,317,254,354,253,393,248,457,399,624,392,513,387,414,384,326,470,338,466,190,385,191,390,111,399,46,336,38,264,23,181,2,219,93,244,194,4,198,225,715,415,721,302,594,208,460,132,320,178,318,212,317,237,317]],"5":[481,[65,372,105,497,130,614,140,723,218,709,312,701,422,698,382,631,343,564,323,563,292,563,263,565,223,570,171,579,170,551,169,527,265,506,341,474,395,432,429,380,438,350,440,319,429,254,395,184,337,108,282,54,228,22,176,12,154,14,100,31,52,60,10,102,23,171,35,228,44,274,117,198,192,141,220,128,245,123,268,128,287,144,302,170,317,213,322,251,316,286,299,315,269,338,197,366,116,375]],"6":[466,[228,746,339,688,275,663,224,627,188,582,155,505,143,423,279,529,342,481,389,431,421,376,433,338,438,294,431,246,412,194,382,144,343,103,301,70,260,43,213,18,183,39,113,97,64,161,34,232,24,308,32,386,57,468,97,556,155,648],[329,227,317,287,297,336,274,367,244,386,208,393,184,391,167,385,145,371,159,289,184,229,215,187,246,160,276,146,305,141,334,146]],"7":[481,[181,555,125,557,86,550,63,530,55,497,56,478,39,481,16,485,15,577,14,646,14,693,102,690,208,687,333,684,476,681,416,587,368,487,330,381,295,248,273,126,263,15,213,19,172,23,131,27,81,31,127,165,191,297,333,558,296,558,248,557]],"8":[467,[223,725,250,735,276,728,357,668,393,636,417,610,436,583,424,555,403,525,363,486,306,437,376,373,435,322,446,285,439,260,419,226,390,183,354,129,310,77,256,37,227,23,200,33,109,110,69,149,29,195,18,216,15,233,17,256,73,325,143,389,86,433,43,472,35,501,38,523,47,550,102,620,161,679],[190,354,175,343,155,330,140,309,178,235,222,185,276,147,300,141,330,173,337,199,317,230,261,294],[264,475,306,501,298,527,256,580,189,624,166,594,160,575,169,559]],"9":[459,[236,15,125,73,189,98,240,133,276,178,309,256,321,338,184,232,122,279,74,330,42,384,30,423,26,467,33,515,52,569,83,620,124,661,166,694,203,717,232,731,250,736,278,726,347,663,397,596,427,523,437,446,429,370,405,289,365,203,309,112],[134,535,146,475,166,425,189,393,219,374,256,368,280,370,297,376,319,391,305,472,279,532,248,574,217,601,187,615,158,620,129,615]],"-":[415,[410,406,353,307,305,225,269,225,225,225,118,223,67,216,32,204,12,184,56,294,100,403,106,382,120,369,140,364,327,369,368,379]],"–":[285,[0,231,0,307,285,307,285,231]],"'":[169,[3,738,125,819,135,725,127,643,101,563,57,485,62,569,59,637,49,678,31,712]],"’":[168,[8,474,42,549,53,617,50,653,41,689,161,767,146,681,117,604,78,534,33,469]],"·":[248,[124,568,241,451,124,334,7,451]],".":[247,[123,250,240,132,123,15,6,132]],",":[245,[114,266,244,68,7,-249]],"&":[520,[354,212,375,262,391,319,482,295,462,219,430,144,471,124,514,115,508,-3,450,6,400,26,361,49,316,17,268,-2,219,-9,170,-3,126,13,85,40,53,77,34,124,28,179,35,229,56,276,92,321,128,356,101,427,90,488,100,555,128,612,157,644,190,664,227,670,282,659,327,627,350,595,364,558,369,515,358,448,323,384,266,325,312,260],[285,118,231,184,173,262,148,229,139,191,146,154,167,123,195,101,227,94,255,100],[218,416,244,435,259,452,273,483,278,518,271,551,252,573,233,578,214,573,199,558,189,539,185,514,193,467]],"!":[222,[112,216,213,116,112,15,12,116],[6,658,173,799,157,311,69,232,67,365,60,487,50,559,32,616]],":":[248,[124,250,241,132,124,15,7,132],[124,568,241,451,124,334,7,451]],"/":[684,[1,11,57,256,123,275,196,312,275,366,361,437,454,525,553,630,659,753,682,742,571,577,447,422,311,276,162,139]]}},"serif":{"alto":704,"L":{" ":[180],"A":[713,[661,67,624,100,710,72,710,0,423,0,423,72,510,97,496,77,456,207,478,189,214,189,231,206,192,92,264,72,264,0,3,0,3,72,86,98,54,70,290,702,437,706],[250,269,240,288,455,288,441,266,337,627,370,627]],"B":[647,[368,350,377,364,442,359,498,346,543,325,577,294,598,251,605,196,597,138,574,90,537,51,484,23,417,6,335,0,36,0,36,72,129,99,110,70,110,630,133,600,36,627,36,699,247,704,350,704,418,699,474,686,519,662,552,628,572,585,579,530,573,480,556,437,526,404,486,378,433,360],[322,603,231,603,253,625,253,388,231,408,300,408,368,417,396,429,417,448,430,475,435,510,431,543,420,567,402,584,380,595],[322,102,359,104,392,111,420,124,441,143,454,170,459,206,455,241,443,268,425,287,402,299,347,308,231,308,253,333,253,79,231,102]],"C":[632,[341,-12,262,-2,191,28,149,60,112,100,82,150,59,207,46,274,41,348,45,422,59,488,81,546,111,596,149,638,194,672,245,696,302,711,365,716,418,713,472,703,529,687,590,664,581,484,496,484,472,601,496,578,429,599,370,606,318,599,274,578,240,543,215,495,200,436,195,366,201,285,218,220,246,168,284,132,328,111,377,104,417,108,460,120,503,141,547,171,600,88,537,44,472,13,406,-6]],"D":[712,[351,704,421,699,484,683,539,656,585,619,622,571,650,512,666,444,672,364,667,289,653,222,630,164,597,114,558,74,510,42,456,18,396,5,330,0,36,0,36,72,129,99,110,70,110,630,131,601,36,627,36,699,263,704],[337,103,401,112,432,126,460,148,483,180,502,224,514,282,518,356,514,427,503,484,486,526,463,558,437,579,408,592,347,601,231,601,253,623,253,81,231,103]],"E":[609,[474,188,559,188,557,0,36,0,36,72,129,99,110,70,110,630,128,602,36,627,36,699,250,704,546,704,546,524,461,524,441,621,468,601,231,601,253,623,253,386,231,408,468,408,468,309,231,309,253,334,253,81,231,103,480,103,453,81]],"F":[562,[36,0,36,72,125,98,110,77,110,630,130,601,36,627,36,699,250,704,541,704,541,522,456,522,437,616,463,601,231,601,253,623,253,384,231,404,464,404,464,301,231,301,253,324,253,77,235,98,344,72,344,0]],"G":[716,[369,-12,277,-2,197,29,151,61,113,101,82,150,60,208,46,274,42,348,47,422,60,488,82,546,113,597,152,639,199,672,253,697,314,711,382,716,441,713,502,703,565,686,629,663,619,484,534,484,510,600,532,580,461,600,393,607,336,600,287,578,248,542,220,492,202,428,196,350,201,277,218,215,244,165,282,128,329,105,386,98,445,104,509,123,492,93,492,283,515,258,419,277,419,351,697,356,697,281,611,258,625,283,625,44,557,20,491,2,428,-8]],"H":[787,[36,0,36,72,129,99,110,70,110,630,133,600,36,627,36,699,326,704,326,632,231,600,253,631,253,388,231,410,557,410,535,388,535,630,557,601,461,627,461,699,751,704,751,632,658,601,678,631,678,70,658,99,751,72,751,0,461,0,461,72,553,99,535,70,535,330,557,307,231,307,253,330,253,70,235,99,326,72,326,0]],"I":[362,[326,632,238,602,253,624,253,77,238,98,326,72,326,0,36,0,36,72,123,97,110,77,110,624,128,602,36,627,36,699,326,704]],"J":[342,[20,699,316,704,316,634,227,601,243,630,243,106,240,46,233,-7,220,-53,199,-92,171,-124,134,-146,89,-160,32,-165,-4,-164,-44,-159,-32,-57,-14,-59,2,-60,48,-52,78,-26,94,16,100,77,100,630,117,603,20,627]],"K":[718,[658,68,619,98,705,72,705,0,421,0,421,72,497,98,494,74,323,336,361,308,231,308,253,337,253,70,235,101,323,72,323,0,36,0,36,72,125,98,110,70,110,631,125,604,36,627,36,699,323,704,323,634,235,604,253,634,253,388,231,411,371,411,334,389,476,629,487,608,403,627,403,699,673,704,673,632,584,604,615,628,442,348,442,385]],"L":[558,[452,212,537,212,537,0,36,0,36,72,126,98,110,70,110,630,126,603,36,627,36,699,333,704,333,632,238,603,253,630,253,81,231,103,449,103,429,80]],"M":[873,[837,632,744,600,764,637,764,70,744,99,837,72,837,0,558,0,558,72,655,100,632,70,632,551,653,550,470,183,380,178,204,552,225,552,225,70,209,97,299,72,299,0,36,0,36,72,129,99,110,70,110,637,129,602,36,627,36,699,285,704,450,321,433,321,606,699,837,704]],"N":[772,[483,699,748,704,748,632,654,601,675,631,675,0,510,0,208,553,228,553,228,70,207,100,302,72,302,0,36,0,36,72,131,100,110,70,110,630,124,604,36,627,36,699,280,704,577,162,556,162,556,631,578,602,483,627]],"O":[732,[352,-12,263,-2,188,28,145,60,109,100,80,148,59,205,46,270,42,343,48,430,66,506,95,570,134,622,182,663,238,692,302,710,373,716,442,710,504,693,559,665,604,626,641,577,669,516,686,446,692,365,687,291,673,223,650,164,617,112,578,68,531,34,477,8,418,-7],[363,98,410,104,452,122,487,155,514,204,532,272,538,359,533,440,516,504,491,550,457,582,416,600,367,606,320,600,278,582,243,550,218,502,201,436,196,348,201,267,216,204,240,156,274,124,315,104]],"P":[610,[303,249,224,249,253,271,253,70,233,98,348,72,348,0,36,0,36,72,132,100,110,70,110,632,135,601,36,627,36,699,256,704,347,704,422,697,483,676,529,642,562,598,581,546,587,487,579,423,556,366,518,317,464,280,392,257],[324,602,231,602,253,624,253,330,224,352,304,352,345,356,379,368,406,388,432,430,441,484,434,533,412,570,375,594]],"Q":[738,[822,-129,775,-156,734,-176,698,-189,662,-193,624,-188,582,-174,534,-148,476,-112,405,-63,319,-1,352,-12,263,-1,187,30,144,62,108,101,80,150,59,206,46,271,42,344,48,430,66,506,95,569,134,622,183,663,240,692,304,710,376,716,446,710,508,693,564,665,610,626,647,577,674,516,691,446,697,366,689,272,666,190,629,121,579,66,518,26,447,0,451,17,504,-15,547,-40,583,-58,614,-70,664,-80,714,-70,771,-42],[196,348,201,268,216,204,240,156,274,124,316,104,365,98,417,105,461,124,496,159,522,209,538,276,543,360,538,439,522,502,498,549,464,581,421,600,369,606,319,599,276,580,242,546,216,496,201,431]],"R":[667,[36,0,36,72,128,98,110,70,110,630,135,600,36,627,36,699,259,704,356,704,429,698,490,682,537,654,571,616,591,568,598,510,592,457,575,411,546,371,506,339,452,317,385,304,386,320,422,316,450,308,473,295,492,278,522,231,602,77,561,102,653,72,653,0,489,0,399,193,382,227,368,252,354,269,336,280,313,285,281,286,229,286,253,306,253,70,234,99,335,72,335,0],[253,350,229,385,312,385,373,392,417,414,443,450,452,500,445,543,424,575,388,595,338,602,229,602,253,624]],"S":[601,[195,527,200,500,215,479,238,461,267,446,338,420,415,392,486,354,515,327,538,294,552,254,557,204,547,136,518,82,474,40,416,10,348,-7,274,-13,166,-2,56,29,61,219,144,219,165,98,152,122,216,100,281,93,349,103,377,116,398,134,412,158,416,186,411,214,397,237,375,255,346,270,275,296,198,322,128,360,98,386,76,418,62,459,57,508,66,573,91,624,131,664,183,693,245,710,314,716,422,705,534,672,523,497,438,497,417,606,433,590,380,606,322,611,259,602,233,592,212,576,199,554]],"T":[612,[149,0,149,72,260,100,234,64,234,623,263,601,100,601,132,629,105,502,20,502,20,704,592,704,592,502,507,502,482,623,512,601,349,601,378,623,378,64,353,100,463,72,463,0]],"U":[742,[434,699,724,704,724,632,635,602,651,638,651,275,649,226,642,180,629,139,611,102,587,68,557,40,520,18,476,2,425,-9,367,-12,292,-7,232,8,186,32,151,62,126,95,110,132,94,204,92,262,92,637,108,603,18,627,18,699,308,704,308,632,221,602,235,637,235,262,238,212,247,166,268,130,286,117,308,106,335,100,369,98,404,100,432,107,455,118,472,132,496,171,506,220,508,275,508,638,521,605,434,627]],"V":[709,[274,-1,62,627,95,602,4,627,4,699,300,704,300,632,202,604,219,639,372,124,352,124,519,631,530,603,439,627,439,699,706,704,706,632,616,605,649,630,426,-1]],"W":[1021,[755,699,1018,704,1018,632,927,606,960,643,779,-1,644,-1,494,531,520,531,364,-1,230,-1,64,631,78,608,4,627,4,699,280,704,280,632,193,604,210,631,323,128,294,129,451,700,583,704,735,131,706,130,834,631,846,605,755,627]],"X":[711,[654,68,612,98,694,72,694,0,399,0,399,72,482,96,485,74,323,300,357,301,193,68,186,99,273,72,273,0,18,0,18,72,100,99,61,66,287,371,286,334,74,630,107,608,30,627,30,699,319,704,319,632,241,608,246,626,392,416,360,423,504,626,511,605,430,627,430,699,681,704,681,632,600,600,635,630,424,345,428,381]],"Y":[648,[173,0,173,72,269,100,250,70,250,277,262,228,55,625,81,603,2,627,2,699,281,704,281,632,192,608,203,633,347,328,320,328,466,627,477,602,385,627,385,699,645,704,645,632,565,608,593,629,382,228,393,277,393,70,373,100,469,72,469,0]],"Z":[623,[34,0,34,95,421,616,436,599,132,599,165,615,142,502,57,502,57,704,577,704,577,609,191,83,186,105,505,105,475,84,495,202,581,202,580,0]],"a":[561,[482,71,463,99,549,72,549,1,374,-8,357,77,323,42,278,12,230,-6,181,-12,122,-2,75,29,52,60,38,100,33,147,39,198,58,238,88,266,129,286,181,297,243,301,342,301,342,356,336,396,320,423,292,438,254,443,209,439,157,427,171,442,158,361,71,361,63,507,128,524,188,536,242,544,291,546,348,542,395,528,433,506,460,474,477,433,482,382],[174,161,178,129,192,106,211,93,236,89,262,93,291,104,348,147,342,123,342,227,266,227,222,223,194,211,179,190]],"b":[589,[249,-12,165,-7,68,8,68,710,90,672,1,698,1,770,208,778,208,448,191,469,229,501,270,526,314,541,361,546,416,538,463,516,502,478,532,425,552,358,558,277,554,217,542,162,522,112,492,70,450,35,396,10,330,-7],[274,88,318,93,353,109,379,135,397,170,408,214,412,266,409,317,399,360,384,396,363,422,337,438,306,443,279,440,251,429,222,411,191,386,208,429,208,66,191,100,235,91]],"c":[516,[273,-12,207,-4,148,20,99,60,61,114,37,182,29,262,35,335,52,395,79,444,114,482,155,511,201,531,250,542,300,546,348,543,397,534,442,521,477,507,473,360,383,360,369,436,342,443,303,446,264,441,232,424,207,398,189,364,178,320,175,270,179,216,191,172,210,137,236,112,268,96,305,91,338,94,373,104,411,120,450,143,497,72,441,35,385,8,329,-7]],"d":[604,[230,-12,175,-4,128,18,88,56,58,109,38,176,32,255,40,345,65,418,107,474,164,514,234,538,318,546,362,544,408,537,382,521,382,686,392,672,310,699,310,770,522,778,522,78,505,98,589,72,589,1,413,-7,398,65,365,36,322,10,277,-7],[284,91,311,95,339,106,368,123,399,148,382,106,382,465,399,433,354,443,314,446,271,441,236,425,210,398,192,363,182,319,178,268,181,218,191,174,207,139,228,112,253,96]],"e":[549,[275,-12,206,-4,147,18,98,56,62,110,39,177,31,257,39,341,64,412,103,469,155,511,219,537,294,546,365,538,421,515,464,478,493,430,510,374,516,310,514,276,510,240,144,240,144,323,390,323,372,310,371,348,364,380,353,408,336,428,313,441,283,445,248,439,220,422,199,396,186,362,178,322,175,277,178,227,188,182,205,144,230,116,265,98,308,92,343,95,382,104,422,120,464,142,511,67,452,32,392,8,333,-7]],"f":[374,[31,0,31,72,111,95,98,80,98,451,111,436,28,436,28,511,114,533,98,512,98,576,104,641,123,694,155,734,197,763,248,780,308,786,366,781,429,767,409,674,370,684,332,687,295,681,264,664,245,634,238,588,238,512,220,529,363,529,360,436,224,436,238,451,238,80,225,95,318,72,318,0]],"g":[574,[260,-242,184,-238,122,-227,74,-209,40,-183,20,-151,13,-111,22,-65,48,-28,90,3,149,28,147,0,112,6,85,20,67,40,61,65,64,84,75,110,97,148,113,174,132,206,134,183,90,211,58,248,38,294,32,348,39,406,60,454,96,494,143,523,202,540,272,546,347,539,410,518,378,524,545,530,545,455,466,439,475,454,498,412,506,357,499,299,477,251,441,210,393,181,334,163,266,157,215,160,166,171,189,185,173,78,152,88,352,88,414,84,465,71,505,49,534,19,551,-19,557,-65,549,-118,524,-162,482,-196,425,-222,350,-237],[272,-144,341,-140,388,-127,414,-106,423,-77,417,-49,399,-30,370,-19,330,-15,156,-15,189,-8,159,-32,141,-57,135,-85,143,-110,168,-129,210,-140],[266,251,309,258,341,277,360,309,367,354,361,398,343,428,313,446,271,452,228,446,197,427,178,396,172,352,178,309,196,277,226,258]],"h":[633,[19,0,19,72,103,96,86,76,86,696,103,674,19,698,19,770,226,778,226,443,194,450,244,493,296,522,349,540,399,546,442,541,480,527,512,503,536,470,552,428,557,376,557,76,544,96,623,72,623,0,357,0,357,72,433,94,417,73,417,346,412,388,395,417,370,434,338,440,310,436,280,425,247,406,216,380,226,401,226,73,213,94,286,72,286,0]],"i":[318,[236,91,303,72,303,0,29,0,29,72,96,91,96,440,29,459,29,531,236,538],[162,616,129,621,102,637,86,662,80,697,86,734,104,760,130,775,163,780,195,775,221,760,238,734,244,698,238,662,220,636,194,621]],"j":[291,[7,-242,-25,-240,-59,-235,-49,-136,-28,-138,-9,-139,33,-134,62,-117,78,-87,83,-41,83,452,96,436,16,459,16,531,223,538,223,1,219,-60,208,-111,189,-153,164,-186,133,-211,96,-228,54,-239],[144,616,111,621,84,637,68,662,62,697,68,734,86,760,112,775,145,780,177,775,203,760,220,734,226,698,220,662,202,636,176,621]],"k":[594,[16,0,16,72,99,96,82,70,82,692,93,676,16,698,16,770,222,778,222,318,199,339,327,339,293,323,383,460,393,445,323,459,323,530,567,538,567,467,483,448,521,469,398,287,400,323,532,74,511,92,587,71,587,0,425,0,298,255,318,246,199,246,222,255,222,70,208,97,286,72,286,0]],"l":[310,[226,91,292,72,292,0,19,0,19,72,86,91,86,679,19,698,19,770,226,778]],"m":[954,[544,453,524,448,574,491,626,522,679,540,729,546,787,536,834,504,858,472,872,429,877,377,877,76,864,96,944,72,944,0,681,0,681,72,754,94,737,73,737,346,732,388,718,417,695,434,667,440,640,436,609,424,577,404,545,377,555,408,557,394,557,382,557,76,544,96,614,72,614,0,360,0,360,72,433,94,417,73,417,346,412,388,397,417,374,434,347,440,320,436,289,425,258,406,227,380,236,401,236,73,223,94,293,72,293,0,29,0,29,72,113,96,96,76,96,457,113,434,29,459,29,531,205,539,223,443,205,450,254,491,306,522,358,540,408,546,452,540,490,524,522,495]],"n":[644,[29,0,29,72,113,96,96,76,96,457,113,434,29,459,29,531,205,539,223,443,205,450,254,493,307,522,360,540,410,546,453,541,490,527,523,504,548,470,563,428,567,375,567,76,554,96,634,72,634,0,367,0,367,72,443,94,427,73,427,345,422,388,406,417,381,434,349,440,321,436,290,425,258,406,227,380,236,401,236,73,223,94,296,72,296,0]],"o":[577,[296,546,369,538,430,515,480,476,517,423,539,356,546,277,538,193,514,122,475,65,422,23,356,-3,278,-12,205,-4,144,19,96,58,60,111,38,178,31,257,39,341,62,412,101,469,153,511,218,537],[289,446,254,441,226,426,204,402,188,366,179,321,176,264,179,208,188,163,203,130,224,106,251,93,285,88,321,93,350,108,372,133,388,169,398,215,401,270,398,325,389,370,373,404,351,427,323,441]],"p":[608,[20,-230,20,-158,105,-130,87,-154,87,453,103,434,20,459,20,531,196,539,212,452,196,460,242,497,288,524,333,540,380,546,434,538,482,516,521,478,552,426,571,359,577,280,569,191,544,118,504,61,452,20,387,-4,313,-12,263,-8,209,1,227,17,227,-154,212,-133,305,-158,305,-230],[295,87,338,92,373,108,398,135,423,192,431,266,428,317,418,360,402,396,382,422,356,438,325,443,298,440,270,429,240,411,210,386,227,423,227,74,210,101,255,90]],"q":[590,[300,-230,300,-155,397,-128,382,-152,382,66,409,74,365,36,322,10,277,-7,230,-12,175,-4,128,18,88,56,58,109,38,176,32,255,36,322,49,379,70,426,114,481,174,518,246,539,330,546,422,540,522,524,522,-152,506,-128,589,-155,589,-230],[284,91,311,95,339,106,368,123,399,148,382,106,382,466,399,433,354,443,314,446,271,441,236,425,210,398,192,363,182,319,178,268,181,218,191,174,207,139,228,112,253,96]],"r":[470,[29,0,29,72,110,95,96,74,96,458,112,434,29,459,29,531,205,539,223,444,205,448,250,490,294,520,340,540,388,546,456,536,447,354,365,354,351,459,360,439,308,431,278,417,249,395,225,368,236,406,236,74,220,95,319,72,319,0]],"s":[493,[183,399,188,378,203,362,226,349,254,338,322,317,388,288,417,268,440,242,455,209,460,167,452,113,428,68,390,33,341,8,282,-7,217,-12,132,-5,41,14,47,165,135,165,146,77,134,94,178,84,220,81,268,88,306,108,316,124,320,143,315,164,300,181,277,194,248,205,182,226,116,255,88,276,65,303,50,338,45,381,52,434,74,476,108,507,152,529,202,542,258,546,345,538,439,517,434,383,345,383,329,462,348,441,304,451,265,454,232,450,206,440,189,422]],"t":[395,[224,-12,182,-7,147,6,120,30,100,62,88,103,84,153,84,459,102,441,6,441,6,516,104,539,84,515,84,651,225,676,225,515,210,534,362,534,360,441,210,441,225,459,225,172,228,135,239,110,256,96,281,91,316,96,359,111,385,34,303,0]],"u":[632,[233,-12,191,-7,154,7,122,32,97,65,82,109,77,163,77,455,90,435,10,459,10,531,217,538,217,186,222,145,238,116,262,100,294,94,322,98,353,108,385,127,417,154,408,129,408,458,421,435,341,459,341,531,548,538,548,74,531,98,614,72,614,1,439,-7,420,91,439,84,389,42,336,12,283,-6]],"v":[544,[322,530,548,538,548,467,491,442,510,463,345,-2,181,-2,36,458,56,442,-4,458,-4,530,241,538,241,467,168,445,178,463,275,106,379,446,322,458]],"w":[833,[623,530,836,538,836,467,774,447,792,462,665,-2,514,-2,406,428,433,427,311,-2,160,-2,42,456,57,443,-4,458,-4,530,232,538,232,467,159,447,174,458,258,82,235,82,354,531,497,539,607,77,586,77,678,455,691,442,623,458]],"x":[569,[10,0,10,71,93,90,59,71,216,288,248,291,409,530,546,538,546,467,461,445,501,467,349,262,319,260,148,0],[292,0,292,72,357,84,349,65,224,242,63,466,91,442,22,458,22,530,270,538,270,467,203,452,213,473,322,315,501,72,477,91,557,72,557,0]],"y":[556,[8,-235,21,-136,50,-139,76,-140,116,-136,148,-122,173,-100,196,-68,216,-27,236,26,231,-21,39,456,52,444,-6,458,-6,530,243,538,243,467,183,451,307,86,273,93,382,446,324,458,324,530,560,538,560,467,497,447,516,459,351,2,329,-53,306,-101,280,-143,252,-178,218,-205,180,-226,137,-238,86,-242]],"z":[504,[470,172,471,0,34,0,34,82,325,467,343,440,100,440,138,470,124,373,39,373,38,534,459,534,459,452,166,56,161,94,394,94,358,56,385,172]],"ä":[561,[482,71,463,99,549,72,549,1,374,-8,357,77,323,42,278,12,230,-6,181,-12,122,-2,75,29,52,60,38,100,33,147,39,198,58,238,88,266,129,286,181,297,243,301,342,301,342,356,336,396,320,423,292,438,254,443,209,439,157,427,171,442,158,361,71,361,63,507,128,524,188,536,242,544,291,546,348,542,395,528,433,506,460,474,477,433,482,382],[174,161,178,129,192,106,211,93,236,89,262,93,291,104,348,147,342,123,342,227,266,227,222,223,194,211,179,190],[387,624,358,629,336,644,322,667,318,698,322,729,338,753,360,768,387,773,416,768,439,753,453,729,458,698,453,667,438,644,415,629],[167,624,138,629,117,644,103,667,98,698,102,729,118,753,140,768,167,773,196,768,219,753,233,729,238,698,233,667,217,644,194,629]],"ö":[577,[296,546,369,538,430,515,480,476,517,423,539,356,546,277,538,193,514,122,475,65,422,23,356,-3,278,-12,205,-4,144,19,96,58,60,111,38,178,31,257,39,341,62,412,101,469,153,511,218,537],[289,446,254,441,226,426,204,402,188,366,179,321,176,264,179,208,188,163,203,130,224,106,251,93,285,88,321,93,350,108,372,133,388,169,398,215,401,270,398,325,389,370,373,404,351,427,323,441],[397,624,368,629,346,644,332,667,328,698,332,729,348,753,370,768,397,773,426,768,449,753,463,729,468,698,463,667,448,644,425,629],[177,624,148,629,127,644,113,667,108,698,112,729,128,753,150,768,177,773,206,768,229,753,243,729,248,698,243,667,227,644,204,629]],"ü":[632,[233,-12,191,-7,154,7,122,32,97,65,82,109,77,163,77,455,90,435,10,459,10,531,217,538,217,186,222,145,238,116,262,100,294,94,322,98,353,108,385,127,417,154,408,129,408,458,421,435,341,459,341,531,548,538,548,74,531,98,614,72,614,1,439,-7,420,91,439,84,389,42,336,12,283,-6],[415,624,386,629,364,644,350,667,346,698,350,729,366,753,388,768,415,773,444,768,467,753,481,729,486,698,481,667,466,644,443,629],[195,624,166,629,145,644,131,667,126,698,130,729,146,753,168,768,195,773,224,768,247,753,261,729,266,698,261,667,245,644,222,629]],"Ä":[713,[661,67,624,100,710,72,710,0,423,0,423,72,510,97,496,77,456,207,478,189,214,189,231,206,192,92,264,72,264,0,3,0,3,72,86,98,54,70,290,702,437,706],[250,269,240,288,455,288,441,266,337,627,370,627],[472,762,443,767,421,782,408,805,403,836,407,867,422,891,445,906,472,911,502,906,524,891,538,867,543,836,538,805,522,782,500,767],[252,762,224,767,202,782,188,805,183,836,187,867,202,891,225,906,252,911,282,906,304,891,318,867,323,836,318,805,302,782,279,767]],"Ö":[732,[352,-12,263,-2,188,28,145,60,109,100,80,148,59,205,46,270,42,343,48,430,66,506,95,570,134,622,182,663,238,692,302,710,373,716,442,710,504,693,559,665,604,626,641,577,669,516,686,446,692,365,687,291,673,223,650,164,617,112,578,68,531,34,477,8,418,-7],[363,98,410,104,452,122,487,155,514,204,532,272,538,359,533,440,516,504,491,550,457,582,416,600,367,606,320,600,278,582,243,550,218,502,201,436,196,348,201,267,216,204,240,156,274,124,315,104],[479,762,450,767,428,782,414,805,410,836,414,867,430,891,452,906,479,911,508,906,531,891,545,867,550,836,545,805,530,782,507,767],[259,762,230,767,209,782,195,805,190,836,194,867,210,891,232,906,259,911,288,906,311,891,325,867,330,836,325,805,309,782,286,767]],"Ü":[742,[434,699,724,704,724,632,635,602,651,638,651,275,649,226,642,180,629,139,611,102,587,68,557,40,520,18,476,2,425,-9,367,-12,292,-7,232,8,186,32,151,62,126,95,110,132,94,204,92,262,92,637,108,603,18,627,18,699,308,704,308,632,221,602,235,637,235,262,238,212,247,166,268,130,286,117,308,106,335,100,369,98,404,100,432,107,455,118,472,132,496,171,506,220,508,275,508,638,521,605,434,627],[482,762,453,767,431,782,418,805,413,836,417,867,432,891,455,906,482,911,512,906,534,891,548,867,553,836,548,805,532,782,510,767],[262,762,234,767,212,782,198,805,193,836,197,867,212,891,235,906,262,911,292,906,314,891,328,867,333,836,328,805,312,782,289,767]],"ß":[697,[453,415,457,394,470,376,514,348,570,320,628,286,652,264,671,236,684,203,688,163,681,108,659,64,625,30,582,6,530,-7,472,-12,394,-5,314,14,321,160,406,160,418,69,402,95,438,82,475,78,515,84,544,106,551,124,554,144,550,168,538,188,494,221,438,251,381,285,357,306,338,331,325,361,321,396,324,429,334,455,368,494,408,526,440,558,451,578,454,603,451,627,440,648,425,664,404,676,379,684,351,687,306,681,270,662,246,629,238,581,238,0,31,0,31,72,116,96,98,74,98,447,116,436,28,436,28,511,114,533,98,513,98,568,103,624,118,670,143,708,174,738,213,760,256,774,304,783,354,786,418,781,475,767,522,743,559,710,582,669,590,618,586,583,576,555,542,513,500,482,466,452,456,435]],"à":[561,[482,71,463,99,549,72,549,1,374,-8,357,77,323,42,278,12,230,-6,181,-12,122,-2,75,29,52,60,38,100,33,147,39,198,58,238,88,266,129,286,181,297,243,301,342,301,342,356,336,396,320,423,292,438,254,443,209,439,157,427,171,442,158,361,71,361,63,507,128,524,188,536,242,544,291,546,348,542,395,528,433,506,460,474,477,433,482,382],[174,161,178,129,192,106,211,93,236,89,262,93,291,104,348,147,342,123,342,227,266,227,222,223,194,211,179,190],[213,839,421,678,368,606,140,741]],"è":[550,[275,-12,206,-4,147,18,98,56,62,110,39,177,31,257,39,341,64,412,103,469,155,511,219,537,294,546,365,538,421,515,464,478,493,430,510,374,516,310,514,276,510,240,144,240,144,323,390,323,372,310,371,348,364,380,353,408,336,428,313,441,283,445,248,439,220,422,199,396,186,362,178,322,175,277,178,227,188,182,205,144,230,116,265,98,308,92,343,95,382,104,422,120,464,142,511,67,452,32,392,8,333,-7],[219,839,427,678,374,606,146,741]],"é":[550,[275,-12,206,-4,147,18,98,56,62,110,39,177,31,257,39,341,64,412,103,469,155,511,219,537,294,546,365,538,421,515,464,478,493,430,510,374,516,310,514,276,510,240,144,240,144,323,390,323,372,310,371,348,364,380,353,408,336,428,313,441,283,445,248,439,220,422,199,396,186,362,178,322,175,277,178,227,188,182,205,144,230,116,265,98,308,92,343,95,382,104,422,120,464,142,511,67,452,32,392,8,333,-7],[215,606,166,674,374,836,445,740]],"ì":[318,[236,91,303,72,303,0,29,0,29,72,96,91,96,440,29,459,29,531,236,538],[90,839,298,678,245,606,17,741]],"ò":[577,[296,546,369,538,430,515,480,476,517,423,539,356,546,277,538,193,514,122,475,65,422,23,356,-3,278,-12,205,-4,144,19,96,58,60,111,38,178,31,257,39,341,62,412,101,469,153,511,218,537],[289,446,254,441,226,426,204,402,188,366,179,321,176,264,179,208,188,163,203,130,224,106,251,93,285,88,321,93,350,108,372,133,388,169,398,215,401,270,398,325,389,370,373,404,351,427,323,441],[223,839,431,678,378,606,150,741]],"ù":[632,[233,-12,191,-7,154,7,122,32,97,65,82,109,77,163,77,455,90,435,10,459,10,531,217,538,217,186,222,145,238,116,262,100,294,94,322,98,353,108,385,127,417,154,408,129,408,458,421,435,341,459,341,531,548,538,548,74,531,98,614,72,614,1,439,-7,420,91,439,84,389,42,336,12,283,-6],[241,839,449,678,396,606,168,741]],"È":[609,[474,188,559,188,557,0,36,0,36,72,129,99,110,70,110,630,128,602,36,627,36,699,250,704,546,704,546,524,461,524,441,621,468,601,231,601,253,623,253,386,231,408,468,408,468,309,231,309,253,334,253,81,231,103,480,103,453,81],[419,753,173,851,228,957,457,829]],"0":[635,[313,-12,254,-8,203,6,160,28,124,59,95,99,74,148,58,205,49,271,46,346,49,423,59,491,74,550,97,601,127,642,164,674,210,698,264,711,326,716,387,712,439,699,482,677,516,647,544,607,564,560,582,471,588,364,585,286,575,217,559,157,536,106,507,63,470,30,426,7,374,-7],[316,97,358,104,390,125,412,161,428,212,436,277,439,358,437,438,429,501,414,549,392,582,361,601,321,607,278,600,245,579,221,544,206,494,197,430,194,350,197,272,206,208,221,159,244,124,276,104]],"1":[432,[323,64,296,101,427,72,427,0,52,0,52,72,208,99,180,64,180,586,219,584,53,492,7,579,204,708,323,708]],"2":[563,[35,0,35,120,106,180,169,233,222,281,285,345,329,402,355,455,364,507,356,552,331,584,294,603,247,609,195,604,137,588,153,612,135,499,50,499,39,678,160,706,271,716,338,711,397,697,446,672,483,636,506,588,514,527,505,456,477,387,432,319,370,250,292,176,200,96,200,112,529,112,529,0]],"3":[576,[253,-12,194,-8,136,2,80,20,26,44,63,144,156,111,202,102,247,99,285,102,318,110,347,125,368,146,382,174,387,209,383,240,372,266,353,286,326,302,291,311,247,314,159,314,159,415,242,415,299,421,340,440,366,472,374,515,365,560,340,590,301,607,253,613,192,607,133,591,152,610,139,506,54,506,46,675,166,706,283,716,347,712,404,698,451,676,488,642,511,597,519,539,514,491,498,451,472,418,437,393,394,375,342,365,337,377,398,368,447,351,484,326,511,293,527,252,532,204,526,152,510,108,484,70,449,40,407,17,360,0,308,-9]],"4":[609,[351,184,387,155,23,155,8,254,326,717,494,704,494,239,459,265,598,265,598,155,459,155,494,184,494,0,351,0],[389,265,354,239,354,636,402,628,120,214,93,265]],"5":[547,[254,-11,180,-5,105,13,28,42,67,142,152,112,194,104,232,101,269,104,301,114,328,131,348,154,360,183,364,218,357,259,338,288,305,308,262,320,207,327,141,329,70,329,84,704,483,704,481,594,185,594,225,619,214,403,177,433,237,433,327,427,398,408,451,378,486,336,507,286,514,226,506,154,480,96,441,49,388,16,325,-4]],"6":[591,[169,284,163,378,254,418,302,430,351,434,407,428,458,410,502,381,536,340,558,288,565,225,556,156,531,97,491,50,439,16,377,-5,307,-12,235,-4,170,21,116,63,74,124,55,176,43,238,39,309,44,390,59,462,83,527,116,583,157,630,206,667,261,694,322,711,389,716,449,712,512,699,502,596,452,604,408,606,337,597,280,572,238,529,209,470,192,395,186,305,189,241,199,188,216,148,239,120,269,104,307,98,353,106,388,129,410,167,417,219,413,254,402,283,385,305,362,321,335,331,305,334,272,331,237,322,202,306]],"7":[538,[525,603,266,0,107,0,377,612,397,591,99,591,130,612,105,492,19,492,19,704,525,704]],"8":[602,[289,-12,242,-9,196,0,154,15,116,36,84,64,60,96,44,135,39,179,42,215,52,248,69,278,91,304,149,346,220,370,303,329,256,312,216,284,188,247,180,224,177,199,181,168,192,142,211,120,236,104,265,93,298,90,333,94,363,104,388,120,406,142,418,168,422,196,417,228,402,253,380,274,350,291,279,320,202,348,130,386,101,410,78,440,64,476,59,521,68,581,94,630,136,668,188,694,247,711,309,716,369,711,425,696,474,671,512,636,537,590,545,534,542,501,532,471,517,445,497,423,444,389,378,366,277,410,330,422,371,446,398,480,408,523,404,551,394,574,378,592,356,604,303,615,251,605,229,593,212,576,201,554,197,527,202,497,217,472,240,453,269,436,340,408,418,380,490,342,519,316,542,286,556,248,561,203,555,153,538,110,511,72,476,42,435,19,388,2,339,-8]],"9":[591,[421,421,428,326,338,285,289,273,239,269,180,275,129,294,86,324,54,365,34,416,26,477,34,547,60,606,99,653,152,688,214,709,284,716,356,708,420,684,475,641,516,580,536,528,548,466,552,394,547,315,533,243,508,178,476,122,435,75,386,38,331,10,269,-6,201,-12,142,-8,79,5,89,107,139,100,182,97,254,106,311,132,353,174,382,234,399,309,405,399,402,463,392,515,376,555,352,583,322,600,284,606,238,598,204,574,181,537,174,486,178,450,188,420,206,397,228,381,255,371,285,368,319,371,354,382,388,398]],"-":[446,[380,346,380,240,66,240,66,346]],"–":[606,[545,346,545,240,61,240,61,346]],"'":[251,[84,503,63,774,188,774,168,503]],"’":[225,[46,718,52,750,68,772,91,786,117,790,144,785,168,770,185,745,191,709,184,666,165,614,129,553,72,485,25,516,50,561,65,594,76,629,68,656,53,682]],"·":[233,[37,325,43,357,60,382,86,398,116,403,149,398,174,382,191,357,196,325,190,293,172,268,146,252,116,247,84,252,58,268,42,293]],".":[233,[37,68,43,100,60,124,86,141,116,146,149,141,174,124,191,100,196,68,190,36,172,12,146,-5,116,-10,84,-5,58,12,42,36]],",":[244,[30,-141,57,-97,74,-64,85,-28,75,2,58,29,51,46,49,68,55,102,74,126,100,141,129,146,166,137,196,109,204,87,207,60,200,14,179,-42,140,-105,81,-176]],"&":[672,[307,-12,240,-6,179,10,128,38,90,76,65,127,57,189,62,235,78,277,104,314,141,344,190,367,249,380,253,364,200,374,155,392,120,418,95,451,80,488,75,530,84,590,110,637,150,672,200,697,259,711,323,716,431,706,538,676,529,518,441,518,422,610,448,592,390,606,335,611,288,606,252,589,228,560,220,517,229,476,256,445,296,426,345,420,646,420,646,345,563,321,577,346,577,225,569,155,544,96,503,49,450,16,384,-5],[323,98,371,106,408,128,431,165,439,216,439,337,464,318,332,318,292,314,260,304,235,286,217,264,206,238,203,209,211,163,236,128,275,105]],"!":[321,[109,240,87,704,235,704,213,247],[81,68,87,100,105,124,131,141,161,146,194,141,219,124,235,100,240,68,234,36,216,12,191,-5,161,-10,128,-5,102,12,86,36]],":":[233,[37,68,43,100,60,124,86,141,116,146,149,141,174,124,191,100,196,68,190,36,172,12,146,-5,116,-10,84,-5,58,12,42,36],[37,403,43,435,60,460,86,476,116,481,149,476,174,460,191,435,196,403,190,371,172,346,146,330,116,325,84,330,58,346,42,371]],"/":[339,[348,808,89,-85,-9,-85,249,808]]}},"marca":{"alto":700,"L":{" ":[194],"A":[493,[295,103,180,103,154,0,-7,0,224,700,403,700,461,0,297,0],[290,231,283,464,277,464,216,231]],"B":[463,[222,0,15,0,100,700,283,700,339,696,387,682,426,660,454,629,471,589,477,540,475,506,461,448,435,401,393,361,426,324,445,282,451,231,450,218,449,199,436,140,412,91,376,52,330,23,279,6],[227,420,250,420,278,426,298,442,312,469,316,505,313,528,304,544,288,555,267,558,244,558],[292,238,289,264,280,284,266,297,247,301,213,301,193,143,227,143,253,149,274,168,287,198]],"C":[456,[29,164,31,197,69,504,82,562,106,612,142,653,187,684,238,702,296,708,348,703,392,688,428,662,455,628,472,587,477,538,476,524,474,484,310,476,316,516,315,537,308,552,296,563,279,566,262,563,247,552,236,537,231,516,190,183,191,163,198,148,209,137,226,134,244,137,258,148,269,163,275,183,279,225,442,217,424,139,399,89,364,48,319,17,267,-2,209,-8,157,-3,113,12,77,38,50,72,34,114]],"D":[465,[100,700,297,700,350,695,395,680,432,655,459,621,476,580,481,532,479,503,441,197,428,142,403,94,368,54,322,24,270,6,211,0,15,0],[225,143,245,148,262,162,275,182,282,208,316,492,317,506,314,528,306,544,292,554,275,558,244,558,193,142]],"E":[428,[244,558,227,422,351,422,332,279,210,279,193,142,404,142,388,0,15,0,100,700,474,700,455,558]],"F":[414,[244,558,227,422,351,422,332,279,210,279,176,0,15,0,100,700,474,700,455,558]],"G":[459,[28,158,28,170,30,189,70,512,82,568,106,616,142,655,187,684,238,702,296,708,348,703,392,688,429,663,456,629,473,589,478,541,478,529,476,510,469,461,308,461,315,512,316,522,314,540,306,554,294,563,279,566,262,562,247,551,236,534,231,512,191,188,190,177,192,159,200,146,212,137,226,134,244,138,258,149,269,166,275,188,284,257,243,257,258,387,460,387,436,189,424,133,399,85,364,46,319,16,267,-2,209,-8,157,-3,113,12,76,36,50,70,33,110]],"H":[469,[502,700,417,0,256,0,290,279,210,279,176,0,15,0,100,700,261,700,227,422,307,422,341,700]],"I":[228,[100,700,261,700,176,0,15,0]],"J":[448,[12,158,12,169,14,186,23,263,184,263,174,174,189,129,226,138,240,148,251,164,256,184,319,700,480,700,418,186,405,132,380,85,344,46,300,16,249,-2,191,-8,140,-3,97,12,60,37,34,70,17,111]],"K":[490,[100,700,261,700,230,447,368,691,383,700,543,700,356,388,463,0,291,0,229,251,200,204,176,0,15,0]],"L":[423,[100,700,261,700,193,142,408,142,389,0,15,0]],"M":[541,[431,700,577,700,492,0,331,0,387,454,289,310,226,454,171,0,10,0,95,700,254,700,318,541,416,692]],"N":[506,[538,700,453,0,277,0,221,358,216,358,174,0,15,0,100,700,275,700,331,340,337,341,379,700]],"O":[464,[29,166,31,199,68,501,82,560,106,610,142,652,188,683,240,702,299,708,352,703,397,687,434,661,461,626,478,583,483,533,482,520,481,501,443,199,430,140,405,90,368,48,323,17,270,-2,211,-8,158,-3,114,13,78,38,51,73,34,116],[282,192,320,508,321,521,315,560,282,566,263,562,247,550,236,532,230,508,191,192,190,181,192,161,204,138,229,134,248,138,264,150,276,168]],"P":[459,[486,518,484,481,471,422,448,371,414,328,373,297,327,277,275,271,207,271,174,0,13,0,98,700,320,700,367,695,408,678,441,650,466,614,481,570],[323,496,320,522,310,542,294,554,274,558,243,558,222,399,255,399,282,405,304,424,318,455]],"Q":[453,[471,529,470,508,469,493,434,207,418,141,388,84,345,39,287,6,276,-92,115,-92,126,7,84,35,54,72,36,119,30,173,30,186,32,207,67,493,81,553,105,605,141,649,186,682,237,701,294,708,345,703,388,686,424,660,450,623,466,580],[191,189,190,178,192,160,199,146,210,137,223,134,240,138,255,150,266,167,271,189,310,511,311,522,309,540,302,554,290,563,276,566,260,562,246,550,236,533,231,511]],"R":[467,[234,275,209,274,176,0,15,0,100,700,321,700,369,695,409,678,442,651,467,615,482,571,487,520,485,483,473,430,452,382,424,342,385,308,434,0,268,0],[225,406,257,406,284,412,306,430,320,460,325,498,322,524,312,542,296,554,276,558,244,558]],"S":[441,[26,151,28,178,32,221,193,221,188,186,187,176,189,159,196,146,207,137,221,134,239,138,254,150,264,167,267,190,263,209,252,227,229,250,192,281,154,313,125,340,102,368,82,402,68,441,63,485,70,546,92,601,126,646,172,680,226,701,287,708,337,703,380,688,416,662,443,629,459,588,464,541,462,512,458,476,298,476,304,516,303,536,288,570,251,562,236,549,226,530,223,506,227,485,238,466,260,442,295,412,340,373,372,342,412,286,424,253,428,216,428,205,426,188,413,132,389,84,354,45,309,16,259,-2,203,-8,152,-3,109,11,74,36,47,68,31,106]],"T":[470,[500,558,363,558,294,0,133,0,202,558,70,558,86,700,516,700]],"U":[466,[35,169,37,204,97,700,258,700,196,188,195,177,197,159,204,146,216,137,230,134,247,138,262,149,272,166,277,188,340,700,501,700,440,204,426,144,402,93,366,50,321,18,270,-2,212,-8,161,-3,118,13,82,40,56,76,40,119]],"V":[490,[82,700,256,700,263,290,268,290,372,700,541,700,312,0,139,0]],"W":[685,[81,700,248,700,251,360,257,360,344,700,479,700,487,360,492,360,576,700,738,700,523,0,377,0,370,353,364,353,277,0,132,0]],"X":[475,[176,349,82,700,247,700,283,515,358,690,372,700,526,700,346,350,440,0,278,0,241,182,159,0,-3,0]],"Y":[477,[170,261,82,700,251,700,275,455,355,689,369,700,528,700,332,266,331,260,298,2,137,2]],"Z":[406,[14,143,268,558,64,558,83,700,454,700,437,559,181,142,387,142,368,0,-3,0]],"a":[439,[455,517,392,0,230,0,237,46,204,13,173,-3,136,-8,86,0,50,24,28,65,21,121,24,165,47,352,60,414,82,463,113,497,153,518,201,525,237,520,265,504,289,470,294,517],[253,178,273,349,265,374,228,390,207,339,187,178,187,160,192,146,201,137,213,134,228,137,240,146,249,160]],"b":[439,[443,396,440,352,417,165,404,103,382,54,351,20,312,-1,263,-8,229,-3,201,11,175,39,169,0,9,0,94,700,255,700,229,480,282,516,328,525,378,517,414,493,436,452],[270,374,251,383,236,380,224,371,211,339,191,168,199,144,237,126,258,178,278,349]],"c":[432,[22,138,24,165,47,352,59,401,81,442,114,478,157,504,206,520,263,525,314,521,357,507,392,486,418,456,433,421,438,380,436,355,433,322,282,315,272,327,274,342,268,371,258,380,246,383,232,380,220,370,207,339,187,178,187,160,192,146,202,137,215,134,229,137,240,146,253,176,255,191,268,203,417,202,413,163,401,114,379,72,346,38,305,12,255,-3,198,-8,146,-4,103,9,68,30,42,60,27,95]],"d":[439,[477,700,392,0,230,0,236,40,188,2,136,-8,86,0,50,24,28,65,21,121,24,165,47,352,60,414,82,463,113,497,153,518,201,525,236,520,263,505,289,475,316,700],[253,178,273,349,265,374,228,390,207,339,187,178,187,160,192,146,201,137,213,134,228,137,240,146,249,160]],"e":[433,[190,213,187,178,187,160,192,146,202,137,215,134,237,143,261,180,413,171,396,108,373,66,342,34,303,10,255,-3,198,-8,146,-4,103,9,68,30,42,60,27,95,22,138,24,165,47,352,59,401,81,442,114,478,157,504,206,520,263,525,314,521,357,507,392,486,418,456,433,420,438,378,436,352,418,213],[207,339,202,303,270,303,274,349,266,374,246,383,232,380,220,370]],"f":[296,[311,402,248,402,198,0,38,0,88,402,45,402,58,517,101,517,106,552,117,602,136,641,162,668,198,687,242,698,296,702,336,701,323,588,294,582,279,572,269,557,258,517,324,517]],"g":[438,[455,517,396,30,382,-40,357,-99,322,-146,272,-181,206,-202,121,-209,100,-208,58,-207,74,-63,110,-65,166,-59,202,-42,223,-11,237,41,187,4,136,-6,86,2,50,26,28,67,21,124,24,167,47,352,60,414,82,463,113,497,153,518,201,525,236,520,264,505,289,474,294,517],[253,180,273,349,265,374,228,390,207,339,187,180,187,162,192,148,201,140,214,137,228,140,240,149]],"h":[441,[442,392,439,349,396,0,235,0,277,350,270,375,234,390,216,356,211,337,170,0,9,0,94,700,255,700,228,481,278,516,325,525,376,516,413,490,435,449]],"i":[216,[83,638,90,677,110,709,141,730,178,737,208,732,232,717,247,694,252,664,245,624,224,592,194,570,156,563,126,568,103,584,88,608],[72,517,233,517,170,0,9,0]],"j":[216,[84,638,91,677,112,709,143,730,180,737,210,732,234,717,249,694,254,664,247,624,226,592,196,570,158,563,128,568,104,584,89,608],[-91,-64,-37,-57,-12,-42,3,-18,11,15,72,517,233,517,172,15,160,-58,143,-112,115,-151,69,-180,26,-193,-29,-200,-109,-202]],"k":[451,[94,700,255,700,216,370,303,508,318,517,475,517,333,320,419,0,253,0,217,190,187,143,170,0,9,0]],"l":[213,[92,700,253,700,168,0,7,0]],"m":[665,[666,391,663,348,620,0,459,0,501,347,494,374,475,383,456,378,443,363,436,337,395,0,234,0,276,347,269,374,234,390,216,356,211,337,170,0,9,0,72,517,222,517,232,505,236,492,278,517,324,525,370,518,404,499,429,463,469,501,506,519,549,525,600,517,637,492,659,450]],"n":[441,[442,392,439,349,396,0,235,0,277,350,270,375,234,390,216,356,211,337,170,0,9,0,72,517,234,517,228,481,278,516,325,525,376,516,413,490,435,449]],"o":[439,[22,138,24,165,47,352,59,401,81,443,114,478,157,504,206,520,264,525,316,521,359,507,394,486,420,456,436,420,441,378,439,352,416,165,404,115,382,73,349,38,307,12,257,-3,199,-8,147,-4,104,9,68,30,43,60,27,95],[257,179,277,348,269,374,247,383,232,380,220,371,211,357,207,339,187,179,188,161,193,147,203,138,216,135,231,138,243,147]],"p":[442,[446,396,443,352,420,165,407,103,385,54,354,20,314,-1,266,-8,231,-3,204,12,178,42,151,-183,-10,-183,75,517,237,517,232,482,284,516,331,525,381,517,417,493,439,452],[214,339,194,168,202,144,240,126,260,178,280,339,280,357,275,371,266,380,254,383,239,380,227,371,218,357]],"q":[442,[455,517,370,-183,209,-183,236,42,203,12,172,-3,136,-8,86,0,50,24,28,65,21,121,24,165,47,352,60,414,82,463,113,497,152,518,201,525,235,520,263,506,289,478,295,517],[253,178,273,349,265,374,228,390,207,339,187,178,187,160,192,146,201,137,213,134,228,137,240,146,249,160]],"r":[326,[365,510,319,347,284,353,252,347,235,338,220,322,204,280,170,1,9,1,72,517,234,517,227,465,256,500,284,518,318,524,340,521]],"s":[413,[15,130,17,168,169,168,172,129,204,115,228,124,237,149,233,163,221,174,201,184,173,195,154,201,112,221,78,250,55,288,47,338,48,361,60,408,81,448,113,481,153,505,198,520,250,525,298,521,338,507,372,485,396,455,411,420,416,378,413,341,269,341,260,386,219,404,202,356,207,339,220,325,269,303,322,281,364,254,391,217,400,168,394,118,374,76,342,40,299,13,248,-3,190,-8,140,-4,97,9,62,30,36,57,20,91]],"t":[290,[240,402,213,183,212,172,214,158,220,148,261,140,243,0,188,0,127,5,84,20,64,36,52,61,48,93,50,117,86,402,38,402,51,517,99,517,116,645,270,645,253,517,319,517,306,402]],"u":[441,[457,517,394,0,244,0,234,12,230,26,212,10,192,0,142,-8,94,0,56,22,30,60,22,115,22,126,24,143,70,517,231,517,189,168,196,143,215,135,235,140,248,155,255,181,296,517]],"v":[442,[55,518,229,518,231,258,236,258,302,518,477,516,291,0,113,0]],"w":[615,[55,518,210,518,211,257,217,257,284,518,422,518,426,257,432,257,498,518,649,516,477,0,321,0,316,225,310,225,251,0,101,0]],"x":[448,[137,259,52,517,227,517,255,408,305,508,320,517,484,517,336,259,421,0,246,0,218,111,168,9,153,0,-11,0]],"y":[429,[1,-64,55,-60,86,-51,105,-33,115,-1,51,518,224,518,223,244,229,245,293,518,465,516,272,-10,243,-76,214,-124,181,-157,136,-180,76,-194,-14,-200]],"z":[366,[12,151,180,367,45,367,62,517,390,517,372,367,195,150,354,150,334,0,-6,0]],"ä":[443,[455,517,392,0,230,0,237,46,204,13,173,-3,136,-8,86,0,50,24,28,65,21,121,24,165,47,352,60,414,82,463,113,497,153,518,201,525,237,520,265,504,289,470,294,517],[253,178,273,349,265,374,228,390,207,339,187,178,187,160,192,146,201,137,213,134,228,137,240,146,249,160],[292,638,299,677,320,709,351,730,388,737,418,732,442,717,457,694,462,663,455,624,434,592,403,570,367,563,336,568,312,584,297,608],[101,638,108,677,129,709,160,730,197,737,228,732,251,717,266,694,271,663,264,624,243,592,212,570,176,563,145,568,122,584,106,608]],"ö":[439,[22,138,24,165,47,352,59,401,81,443,114,478,157,504,206,520,264,525,316,521,359,507,394,486,420,456,436,420,441,378,439,352,416,165,404,115,382,73,349,38,307,12,257,-3,199,-8,147,-4,104,9,68,30,43,60,27,95],[257,179,277,348,269,374,247,383,232,380,220,371,211,357,207,339,187,179,188,161,193,147,203,138,216,135,231,138,243,147],[290,638,297,677,318,709,349,730,386,737,416,732,440,717,455,694,460,663,453,624,432,592,401,570,365,563,334,568,310,584,295,608],[99,638,106,677,127,709,158,730,195,737,226,732,249,717,264,694,269,663,262,624,241,592,210,570,174,563,143,568,120,584,104,608]],"ü":[441,[457,517,394,0,244,0,234,12,230,26,212,10,192,0,142,-8,94,0,56,22,30,60,22,115,22,126,24,143,70,517,231,517,189,168,196,143,215,135,235,140,248,155,255,181,296,517],[289,638,296,677,317,709,348,730,385,737,416,732,439,717,454,694,459,663,452,624,431,592,400,570,364,563,333,568,310,584,294,608],[98,638,105,677,126,709,157,730,194,737,224,732,248,717,263,694,268,663,261,624,240,592,209,570,173,563,142,568,118,584,103,608]],"Ä":[493,[295,103,180,103,154,0,-7,0,224,700,403,700,461,0,297,0],[290,231,283,464,277,464,216,231],[339,821,346,860,367,892,398,913,435,920,466,915,489,900,504,876,509,846,502,807,481,775,450,753,414,746,383,751,360,767,344,791],[148,821,155,860,176,892,207,913,244,920,274,915,298,900,313,876,318,846,311,807,290,775,259,753,223,746,192,751,168,767,153,791]],"Ö":[464,[29,166,31,199,68,501,82,560,106,610,142,652,188,683,240,702,299,708,352,703,397,687,434,661,461,626,478,583,483,533,482,520,481,501,443,199,430,140,405,90,368,48,323,17,270,-2,211,-8,158,-3,114,13,78,38,51,73,34,116],[282,192,320,508,321,521,315,560,282,566,263,562,247,550,236,532,230,508,191,192,190,181,192,161,204,138,229,134,248,138,264,150,276,168],[325,821,332,860,353,892,384,913,421,920,452,915,475,900,490,876,495,846,488,807,467,775,436,753,400,746,369,751,346,767,330,791],[134,821,141,860,162,892,193,913,230,920,260,915,284,900,299,876,304,846,297,807,276,775,245,753,209,746,178,751,154,767,139,791]],"Ü":[466,[35,169,37,204,97,700,258,700,196,188,195,177,197,159,204,146,216,137,230,134,247,138,262,149,272,166,277,188,340,700,501,700,440,204,426,144,402,93,366,50,321,18,270,-2,212,-8,161,-3,118,13,82,40,56,76,40,119],[326,821,333,860,354,892,385,913,422,920,452,915,476,900,491,876,496,846,489,807,468,775,437,753,401,746,370,751,346,767,331,791],[135,821,142,860,163,892,194,913,231,920,262,915,285,900,300,876,305,846,298,807,277,775,246,753,210,746,179,751,156,767,140,791]],"ß":[457,[67,475,81,544,105,601,138,648,181,681,232,701,290,708,342,703,386,689,421,664,447,632,463,592,468,546,466,517,453,462,427,418,385,381,418,346,436,302,442,247,442,225,440,209,427,148,402,97,366,55,321,24,267,6,195,-1,213,136,252,152,270,174,283,208,287,250,284,276,276,296,262,308,237,315,252,441,278,447,294,463,304,488,307,521,305,540,298,555,288,564,274,567,258,563,246,550,237,530,231,502,170,0,9,1]],"à":[443,[455,517,392,0,230,0,237,46,204,13,173,-3,136,-8,86,0,50,24,28,65,21,121,24,165,47,352,60,414,82,463,113,497,153,518,201,525,237,520,265,504,289,470,294,517],[253,178,273,349,265,374,228,390,207,339,187,178,187,160,192,146,201,137,213,134,228,137,240,146,249,160],[216,578,140,700,276,700,331,578]],"è":[433,[190,213,187,178,187,160,192,146,202,137,215,134,237,143,261,180,413,171,396,108,373,66,342,34,303,10,255,-3,198,-8,146,-4,103,9,68,30,42,60,27,95,22,138,24,165,47,352,59,401,81,442,114,478,157,504,206,520,263,525,314,521,357,507,392,486,418,456,433,420,438,378,436,352,418,213],[207,339,202,303,270,303,274,349,266,374,246,383,232,380,220,370],[211,578,135,700,271,700,326,578]],"é":[433,[190,213,187,178,187,160,192,146,202,137,215,134,237,143,261,180,413,171,396,108,373,66,342,34,303,10,255,-3,198,-8,146,-4,103,9,68,30,42,60,27,95,22,138,24,165,47,352,59,401,81,442,114,478,157,504,206,520,263,525,314,521,357,507,392,486,418,456,433,420,438,378,436,352,418,213],[207,339,202,303,270,303,274,349,266,374,246,383,232,380,220,370],[271,692,286,700,412,700,305,578,192,578]],"ì":[191,[59,517,220,517,158,0,-3,0],[90,578,14,700,150,700,205,578]],"ò":[439,[22,138,24,165,47,352,59,401,81,443,114,478,157,504,206,520,264,525,316,521,359,507,394,486,420,456,436,420,441,378,439,352,416,165,404,115,382,73,349,38,307,12,257,-3,199,-8,147,-4,104,9,68,30,43,60,27,95],[257,179,277,348,269,374,247,383,232,380,220,371,211,357,207,339,187,179,188,161,193,147,203,138,216,135,231,138,243,147],[214,578,138,700,274,700,329,578]],"ù":[441,[457,517,394,0,244,0,234,12,230,26,212,10,192,0,142,-8,94,0,56,22,30,60,22,115,22,126,24,143,70,517,231,517,189,168,196,143,215,135,235,140,248,155,255,181,296,517],[213,578,137,700,273,700,328,578]],"È":[428,[244,558,227,422,351,422,332,279,210,279,193,142,404,142,388,0,15,0,100,700,474,700,455,558],[238,761,162,883,298,883,353,761]],"0":[443,[25,165,26,178,27,199,64,501,78,560,102,611,138,654,182,686,232,706,289,712,339,707,382,691,417,664,443,629,459,586,464,536,462,501,425,199,412,139,387,88,352,46,307,14,257,-6,200,-12,150,-7,107,9,72,36,46,72,30,115],[263,189,304,524,295,558,285,566,272,569,256,565,242,553,232,534,227,511,186,178,194,144,205,134,218,131,234,135,247,147,257,166]],"1":[285,[325,700,240,0,79,0,146,544,57,539,69,657,80,670,166,700]],"2":[438,[422,142,406,0,2,0,19,143,89,217,151,283,199,337,233,378,261,419,282,456,294,491,298,525,295,548,284,561,250,571,230,536,225,516,219,461,56,461,63,523,79,575,105,619,142,657,187,685,237,702,293,708,341,703,382,688,416,662,442,629,457,588,462,541,462,528,460,509,449,457,432,410,405,363,368,313,341,281,304,241,258,193,209,142]],"3":[432,[418,225,408,160,394,113,371,73,338,38,296,13,250,-3,197,-8,147,-3,103,10,68,34,41,64,24,101,19,143,20,163,22,185,26,228,187,228,184,196,183,177,185,159,191,146,201,138,214,135,229,138,242,146,258,178,267,243,269,265,272,312,264,339,241,349,224,345,195,326,121,417,266,559,81,559,97,700,474,700,458,561,327,424,371,410,400,380,419,337,422,286,421,261]],"4":[493,[484,172,437,172,416,0,255,0,276,172,13,172,26,284,30,298,202,690,216,700,377,700,217,322,293,322,307,425,468,425,454,322,504,322]],"5":[436,[426,220,418,163,405,114,382,72,348,38,305,12,256,-3,200,-8,149,-3,106,10,72,34,46,66,31,107,26,158,29,198,179,198,189,189,189,172,196,144,217,134,236,139,250,152,258,175,261,194,265,220,267,238,268,259,257,304,215,293,201,275,187,264,37,264,89,700,480,700,464,558,234,558,214,406,261,434,306,442,359,433,399,404,424,359,432,299,430,269,429,249]],"6":[437,[427,220,420,165,407,114,383,72,350,38,307,12,258,-3,202,-8,150,-3,107,11,72,34,46,66,32,108,28,158,31,205,69,527,81,579,104,623,138,659,181,686,231,703,287,708,335,703,376,689,411,666,437,635,453,597,458,553,456,527,449,478,289,478,294,526,286,552,269,562,255,559,243,550,229,516,216,412,262,438,301,445,340,441,372,427,398,405,424,358,433,295,432,268,430,250],[265,232,270,285,259,332,216,314,202,284,194,232,188,176,189,158,195,145,205,137,218,134,232,137,243,146,257,177]],"7":[409,[280,558,188,558,182,507,51,507,77,700,468,700,452,565,448,551,219,0,50,0]],"8":[433,[395,335,411,301,419,239,418,226,417,205,408,159,389,114,355,64,310,25,255,0,196,-8,138,0,90,24,53,63,31,114,27,138,26,167,26,189,28,205,38,256,55,299,79,334,117,362,87,392,72,427,64,485,66,516,76,564,94,606,127,651,172,685,226,707,285,714,341,707,389,686,426,653,448,606,457,545,450,482,427,428,402,394,366,364],[222,500,221,479,221,465,228,435,237,427,249,424,262,427,274,436,288,466,292,488,294,499,295,518,295,531,283,581,244,560,229,531],[259,215,261,255,260,273,254,286,245,295,233,298,221,295,210,286,194,254,190,230,188,218,185,177,192,146,201,137,213,134,227,137,238,146,254,180]],"9":[433,[193,-8,145,-3,103,11,68,34,43,65,27,103,22,148,24,174,31,222,191,222,186,175,194,148,211,138,225,141,237,151,251,185,263,286,220,262,179,255,141,259,108,273,82,295,56,342,47,405,48,432,50,452,53,481,56,504,61,535,74,586,97,628,130,662,173,688,222,703,279,708,329,704,372,690,406,668,432,637,448,597,453,549,450,495,411,174,399,122,376,78,342,42,299,14,249,-2],[278,416,285,468,291,524,290,542,285,556,276,564,263,567,249,564,238,555,222,523,219,498,215,468,213,452,210,416,211,399,217,386,226,379,239,376,264,386]],"-":[327,[46,361,333,361,314,219,27,219]],"–":[372,[44,356,376,356,360,215,28,215]],"'":[182,[78,700,238,700,191,466,64,466]],"’":[204,[169,477,155,467,37,467,109,700,271,700]],"·":[228,[46,283,53,322,74,354,105,375,142,382,172,377,196,362,211,338,216,308,209,269,188,237,157,215,121,208,90,213,66,229,51,253]],".":[228,[20,69,27,108,48,140,79,161,116,168,146,163,170,148,185,124,190,94,183,55,162,23,131,1,95,-6,64,-1,40,15,25,39]],",":[216,[45,159,189,159,102,-94,88,-105,-7,-105]],"&":[605,[391,0,368,33,284,0,200,-10,148,-6,104,7,68,28,42,58,26,96,21,141,22,153,23,172,37,231,62,280,99,322,148,362,122,407,107,440,96,493,98,519,110,572,133,618,168,656,210,685,259,702,313,708,364,703,407,688,444,662,472,629,488,588,494,541,485,473,458,418,415,371,355,325,369,303,406,245,472,335,584,264,531,186,484,127,510,89,536,50,567,0],[257,501,261,480,267,466,280,442,318,481,328,500,331,520,329,536,322,548,299,558,282,554,268,542,260,523],[286,146,278,166,273,175,225,244,196,211,187,180,190,160,200,144,218,133,242,132]],"!":[281,[124,700,286,700,213,244,87,244],[47,76,54,114,74,146,105,167,143,174,172,169,196,154,211,131,216,102,209,62,188,30,158,8,121,1,91,6,68,22,52,46]],":":[289,[92,400,99,439,120,471,151,492,188,499,218,494,242,479,257,456,262,425,255,386,234,354,203,332,167,325,136,330,112,346,97,370],[52,76,59,115,80,147,111,168,148,175,178,170,202,155,217,132,222,101,215,62,194,30,163,8,127,1,96,6,72,22,57,46]],"/":[431,[307,690,321,700,471,700,151,0,-8,0]]}},"dritta":{"alto":700,"L":{" ":[200],"A":[456,[305,121,149,121,127,0,11,0,164,700,292,700,445,0,327,0],[288,212,226,549,165,212]],"B":[462,[242,0,54,0,54,700,224,700,283,695,332,679,373,652,403,615,421,568,427,512,419,450,395,401,350,361,387,330,413,292,430,246,435,192,429,135,411,88,382,50,342,22,296,6],[170,404,226,404,262,410,290,429,307,459,313,500,307,542,290,574,262,594,226,600,170,600],[319,208,313,254,296,290,269,312,233,319,170,319,170,101,233,101,269,108,296,129,313,163]],"C":[457,[42,180,42,521,48,574,65,620,94,658,132,686,177,702,230,708,284,702,330,686,368,658,397,620,414,574,420,521,420,509,408,496,303,491,303,529,298,561,283,586,260,602,230,608,201,602,178,586,163,561,158,529,158,171,163,139,178,114,201,98,230,92,260,98,283,114,298,139,303,171,303,209,408,204,420,192,420,180,414,127,397,82,368,44,330,15,284,-2,230,-8,177,-2,132,15,94,44,65,82,48,127]],"D":[472,[54,700,237,700,290,694,336,677,374,648,403,609,420,563,426,509,426,191,420,137,403,91,374,52,336,23,290,6,237,0,54,0],[235,101,265,108,288,128,304,158,310,198,310,502,305,542,290,574,265,593,234,600,170,600,170,100]],"E":[435,[170,600,170,401,315,401,315,300,170,300,170,100,403,100,403,0,54,0,54,700,403,700,403,600]],"F":[415,[170,600,170,401,314,401,314,300,170,300,170,0,54,0,54,700,402,700,402,600]],"G":[462,[42,173,42,527,48,578,65,622,94,658,132,686,177,702,230,708,283,703,329,686,368,658,397,622,414,578,420,526,420,475,304,475,304,528,299,560,284,586,260,602,230,608,200,602,177,586,162,560,157,528,157,172,162,140,177,114,200,98,230,92,260,98,284,114,299,140,304,172,304,273,226,273,226,370,420,370,420,173,414,122,397,78,368,42,329,14,283,-2,230,-8,177,-3,132,14,94,42,65,78,48,122]],"H":[477,[423,700,423,0,307,0,307,300,170,300,170,0,54,0,54,700,170,700,170,401,307,401,307,700]],"I":[224,[54,700,170,700,170,0,54,0]],"J":[443,[17,173,17,259,133,259,133,171,138,139,152,114,174,98,202,92,230,98,252,114,267,139,272,171,272,700,388,700,388,173,382,122,365,78,336,42,299,14,254,-2,202,-8,150,-3,106,14,68,42,40,78,23,122]],"K":[477,[54,700,170,700,170,399,326,691,341,700,455,700,296,401,465,0,341,0,216,305,170,228,170,0,54,0]],"L":[415,[54,700,170,700,170,100,403,100,403,0,54,0]],"M":[538,[383,700,487,700,487,0,371,0,371,496,269,311,167,496,167,0,51,0,51,700,155,700,170,692,270,516,368,692]],"N":[507,[453,700,453,0,327,0,168,451,169,0,54,0,54,700,178,700,338,252,338,700]],"O":[467,[42,182,42,518,48,572,65,618,94,656,133,685,179,702,233,708,287,702,333,685,372,656,401,618,419,572,425,518,425,182,419,128,401,82,372,44,333,15,287,-2,233,-8,179,-2,133,15,94,44,65,82,48,128],[309,177,309,523,304,557,288,584,264,602,233,608,202,602,178,584,163,557,158,523,158,177,163,143,178,116,202,98,233,92,264,98,288,116,304,143]],"P":[457,[432,495,427,439,411,391,384,350,349,319,308,301,259,295,169,295,169,0,53,0,53,701,253,701,303,694,346,675,382,644,410,602,426,552],[316,492,310,537,294,572,267,594,234,601,169,601,169,386,234,386,267,393,294,414,310,448]],"Q":[455,[413,513,413,187,405,123,380,68,341,27,285,-1,285,-104,169,-104,169,-1,114,28,75,69,50,123,42,187,42,513,48,567,65,614,93,654,131,684,175,702,227,708,279,702,324,684,362,654,390,614,407,567],[297,525,292,558,278,585,255,602,227,608,199,602,177,585,163,558,158,525,158,175,163,142,177,115,199,98,227,92,255,98,278,115,292,142,297,175]],"R":[461,[232,301,170,301,170,0,54,0,54,700,254,700,304,694,348,674,384,644,410,602,427,553,433,496,427,438,409,389,380,350,338,318,442,0,321,0],[170,391,236,391,269,398,294,419,311,452,317,495,311,538,294,572,269,593,236,600,170,600]],"S":[434,[34,173,34,211,149,211,149,179,154,144,168,116,191,98,219,92,247,98,270,114,285,141,290,174,287,198,279,219,248,255,222,276,184,304,139,338,104,368,76,399,52,436,37,478,32,527,38,579,54,623,82,659,119,686,163,703,214,708,266,702,310,685,348,656,376,618,393,573,399,520,399,484,285,484,285,522,280,557,266,584,243,602,214,608,187,603,165,586,151,561,146,527,151,494,166,466,197,436,247,397,300,356,339,324,366,294,387,261,400,224,404,180,398,127,381,82,353,44,315,15,271,-2,219,-8,167,-2,123,14,85,42,57,79,40,122]],"T":[452,[425,600,281,600,281,0,165,0,165,600,28,600,28,700,425,700]],"U":[478,[50,194,50,700,166,700,166,182,171,146,186,117,209,98,239,92,269,98,292,117,307,146,312,182,312,700,428,700,428,194,422,137,405,88,376,48,338,17,292,-2,239,-8,186,-2,140,17,102,48,73,88,56,137]],"V":[471,[25,700,150,700,238,190,324,700,446,700,297,0,173,0]],"W":[665,[21,700,141,700,216,253,284,700,386,700,459,253,527,700,644,700,513,0,406,0,337,436,331,436,267,0,159,0]],"X":[460,[169,350,25,700,144,700,231,465,317,700,435,700,291,350,435,0,317,0,231,234,144,0,25,0]],"Y":[456,[170,289,25,700,147,700,228,423,309,700,431,700,286,289,286,1,170,1]],"Z":[406,[25,100,255,600,25,600,25,700,377,700,377,600,147,100,377,100,377,0,25,0]],"a":[434,[397,352,397,0,281,0,281,38,248,10,214,-3,173,-8,119,0,72,24,48,52,34,92,29,143,35,197,52,240,82,271,121,292,168,305,224,309,281,309,281,340,276,372,263,398,243,414,218,419,199,416,183,406,172,390,163,357,43,357,53,411,71,448,98,478,153,509,220,519,269,514,312,499,348,473,375,439,392,399],[281,160,281,222,224,222,193,217,169,204,153,181,148,150,152,123,164,104,182,92,205,88,233,93,258,107,275,130]],"b":[437,[399,357,399,154,390,88,362,36,334,12,299,-3,258,-8,208,1,168,27,162,12,150,0,46,0,46,700,162,700,162,481,212,511,258,519,299,514,333,500,362,476,382,444,395,404],[222,419,200,415,182,404,169,385,162,362,162,149,169,126,182,108,200,96,222,92,247,97,267,112,280,134,284,163,284,348,280,377,267,400,247,414]],"c":[422,[38,155,38,357,43,403,59,442,86,474,121,499,164,514,215,519,266,514,309,500,345,476,372,444,388,407,393,365,393,351,390,342,381,339,289,335,280,338,277,347,277,357,273,380,260,400,240,414,215,419,190,414,171,399,158,376,154,348,154,163,158,135,171,112,190,97,215,92,240,97,260,110,273,131,277,155,277,165,280,174,289,177,393,176,393,146,388,103,372,66,345,34,309,11,266,-3,215,-8,164,-3,121,12,86,36,59,69,43,108]],"d":[437,[391,700,391,0,287,0,278,4,269,27,228,1,179,-8,138,-3,103,12,75,36,47,88,38,154,38,357,42,404,55,444,76,476,104,500,138,514,179,519,226,510,275,479,275,700],[275,149,275,362,268,385,255,404,237,415,215,419,190,414,170,400,157,377,153,348,153,163,157,134,170,112,190,97,215,92,237,96,255,108,268,126]],"e":[426,[154,213,154,163,158,135,171,112,190,97,215,92,236,96,254,106,268,123,280,154,392,149,380,94,363,58,338,30,305,9,264,-4,215,-8,164,-3,121,11,86,36,59,68,43,108,38,154,38,357,43,403,59,442,86,474,121,499,164,514,215,519,266,514,309,499,344,474,371,442,387,402,392,357,392,213],[154,348,154,298,277,298,277,348,273,377,260,400,240,414,215,419,190,414,171,399,158,376]],"f":[291,[265,428,186,428,186,0,71,0,71,428,22,428,22,511,71,511,71,541,76,595,89,637,112,668,145,688,188,700,263,705,261,615,218,607,200,592,190,569,186,536,186,511,265,511]],"g":[431,[391,511,391,19,386,-48,369,-103,342,-148,301,-180,242,-200,167,-206,122,-205,122,-105,185,-101,222,-90,248,-72,264,-46,272,-12,276,49,244,18,213,4,175,-1,134,4,100,18,73,42,47,94,38,161,38,357,42,405,54,444,74,476,101,500,134,514,175,519,213,514,244,500,275,470,275,511],[275,169,275,348,271,377,258,400,239,414,215,419,190,414,171,399,158,376,154,348,154,169,158,141,171,118,190,104,215,99,239,104,258,118,271,141]],"h":[439,[397,352,397,0,281,0,281,343,277,375,266,399,248,414,223,419,197,414,178,398,166,373,162,340,162,0,46,0,46,700,162,700,162,472,196,501,227,515,265,519,305,514,338,500,364,476,382,442,393,401]],"i":[215,[36,652,41,680,56,703,79,718,107,723,135,718,158,703,172,680,177,652,172,624,157,601,134,586,107,581,79,586,56,601,41,624],[50,511,166,511,166,0,50,0]],"j":[211,[33,652,38,680,53,703,76,718,104,723,132,718,154,703,169,680,174,652,169,624,154,601,132,586,104,581,76,586,53,601,38,624],[-47,-108,3,-100,28,-82,41,-54,46,-16,46,511,162,511,162,-16,159,-76,149,-122,128,-158,93,-184,40,-200,-47,-206]],"k":[433,[46,700,162,700,162,322,282,511,404,511,288,335,414,0,294,0,215,243,162,164,162,0,46,0]],"l":[199,[42,700,158,700,158,0,42,0]],"m":[665,[623,347,623,0,508,0,508,339,504,373,493,398,475,414,452,419,427,414,408,398,396,373,392,340,392,0,277,0,277,339,273,373,262,398,244,414,221,419,196,414,177,398,165,373,161,340,161,0,46,0,46,511,149,511,158,508,161,499,167,481,188,498,212,510,261,519,306,512,342,491,373,452,402,486,430,505,460,516,491,519,531,514,564,499,590,474,608,439,619,397]],"n":[439,[397,352,397,0,281,0,281,343,277,375,266,399,248,414,223,419,197,414,178,398,166,373,162,340,162,0,46,0,46,511,162,511,162,472,196,501,227,515,265,519,305,514,338,500,364,476,382,442,393,401]],"o":[432,[38,155,38,356,43,402,59,442,86,474,122,499,165,514,216,519,267,514,311,499,347,474,374,442,390,402,395,356,395,155,390,108,374,69,348,36,312,12,268,-3,216,-8,165,-3,121,12,86,36,59,69,43,108],[279,164,279,348,275,376,262,399,241,414,216,419,191,414,171,400,158,377,154,348,154,164,158,135,171,112,191,98,216,93,241,98,262,112,275,135]],"p":[441,[403,357,403,155,399,107,387,67,366,35,338,11,303,-3,262,-8,215,0,166,32,166,-189,50,-189,50,511,154,511,166,499,174,487,214,511,262,519,303,514,338,500,366,476,387,443,399,404],[226,420,202,415,182,400,170,377,166,348,166,163,170,134,182,112,202,97,226,92,251,97,271,112,284,134,288,163,288,348,284,377,271,400,251,415]],"q":[441,[391,511,391,-189,275,-189,275,32,226,0,179,-8,138,-3,104,11,76,36,55,68,42,108,38,155,38,357,42,404,54,443,75,476,103,500,138,514,179,519,228,510,269,484,275,499,278,508,287,511],[275,149,275,362,268,386,255,404,237,416,215,420,190,415,170,400,157,377,153,348,153,163,157,134,170,112,190,97,215,92,237,96,255,108,268,126]],"r":[313,[305,504,285,390,247,396,225,393,200,383,180,362,166,331,162,296,162,1,46,1,46,511,162,511,162,444,189,488,218,510,255,517,279,514]],"s":[398,[28,154,136,154,145,115,158,97,179,85,204,81,227,85,245,96,256,113,260,134,257,152,247,168,219,188,198,197,165,211,113,236,72,267,51,293,39,327,35,368,40,411,55,448,80,478,113,499,153,513,200,517,248,512,290,499,324,476,349,445,364,408,370,352,264,352,257,392,244,410,226,422,203,426,180,422,162,410,150,391,146,370,150,344,185,318,205,308,235,295,274,278,306,262,332,242,356,214,372,180,377,139,372,97,356,62,330,33,295,11,253,-2,203,-6,154,-2,112,11,77,32,51,60,35,95]],"t":[282,[181,429,181,162,184,132,194,114,210,104,252,99,252,0,206,0,146,6,104,25,84,47,73,78,69,119,69,429,17,429,17,511,69,511,69,638,181,638,181,511,260,511,260,429]],"u":[438,[393,511,393,0,277,0,277,42,248,12,217,-2,178,-7,123,2,80,30,59,58,46,96,42,142,42,511,158,511,158,167,164,125,184,100,216,92,242,97,261,114,273,139,277,172,277,511]],"v":[415,[16,512,143,512,208,174,272,512,399,510,273,0,143,0]],"w":[592,[16,512,129,512,186,173,246,512,346,512,407,172,465,512,576,510,464,0,352,0,294,320,237,0,128,0]],"x":[417,[137,256,13,511,139,511,208,359,278,511,404,511,280,256,404,0,278,0,208,154,139,0,13,0]],"y":[403,[34,-104,74,-100,96,-94,113,-84,126,-66,136,-39,143,-2,13,512,136,512,202,153,266,512,390,510,253,-28,234,-90,213,-134,188,-164,154,-184,108,-195,34,-200]],"z":[368,[24,105,204,406,28,406,28,511,341,511,341,406,156,105,346,105,346,0,24,0]],"ä":[433,[397,352,397,0,281,0,281,38,248,10,214,-3,173,-8,119,0,72,24,48,52,34,92,29,143,35,197,52,240,82,271,121,292,168,305,224,309,281,309,281,340,276,372,263,398,243,414,218,419,199,416,183,406,172,390,163,357,43,357,53,411,71,448,98,478,153,509,220,519,269,514,312,499,348,473,375,439,392,399],[281,160,281,222,224,222,193,217,169,204,153,181,148,150,152,123,164,104,182,92,205,88,233,93,258,107,275,130],[232,652,237,680,252,703,275,718,303,723,331,718,354,703,368,680,373,652,368,624,353,601,330,586,303,581,275,586,252,601,237,624],[60,652,65,680,80,703,103,718,131,723,159,718,182,703,196,680,201,652,196,624,181,601,158,586,131,581,103,586,80,601,65,624]],"ö":[432,[38,155,38,356,43,402,59,442,86,474,122,499,165,514,216,519,267,514,311,499,347,474,374,442,390,402,395,356,395,155,390,108,374,69,348,36,312,12,268,-3,216,-8,165,-3,121,12,86,36,59,69,43,108],[279,164,279,348,275,376,262,399,241,414,216,419,191,414,171,400,158,377,154,348,154,164,158,135,171,112,191,98,216,93,241,98,262,112,275,135],[231,652,236,680,251,703,274,718,302,723,330,718,352,703,367,680,372,652,367,624,352,601,330,586,302,581,274,586,251,601,236,624],[59,652,64,680,79,703,102,718,130,723,158,718,180,703,195,680,200,652,195,624,180,601,158,586,130,581,102,586,79,601,64,624]],"ü":[439,[393,511,393,0,277,0,277,42,248,12,217,-2,178,-7,123,2,80,30,59,58,46,96,42,142,42,511,158,511,158,167,164,125,184,100,216,92,242,97,261,114,273,139,277,172,277,511],[232,652,237,680,252,703,275,718,303,723,331,718,354,703,368,680,373,652,368,624,353,601,330,586,303,581,275,586,252,601,237,624],[60,652,65,680,80,703,103,718,131,723,159,718,182,703,196,680,201,652,196,624,181,601,158,586,131,581,103,586,80,601,65,624]],"Ä":[456,[305,121,149,121,127,0,11,0,164,700,292,700,445,0,327,0],[288,212,226,549,165,212],[243,841,248,869,263,892,286,907,314,912,342,907,364,892,379,869,384,841,379,813,364,790,342,775,314,770,286,775,263,790,248,813],[71,841,76,869,91,892,114,907,142,912,170,907,192,892,207,869,212,841,207,813,192,790,170,775,142,770,114,775,91,790,76,813]],"Ö":[467,[42,182,42,518,48,572,65,618,94,656,133,685,179,702,233,708,287,702,333,685,372,656,401,618,419,572,425,518,425,182,419,128,401,82,372,44,333,15,287,-2,233,-8,179,-2,133,15,94,44,65,82,48,128],[309,177,309,523,304,557,288,584,264,602,233,608,202,602,178,584,163,557,158,523,158,177,163,143,178,116,202,98,233,92,264,98,288,116,304,143],[248,840,253,868,268,891,291,906,319,911,347,906,370,891,384,868,389,840,384,812,369,789,346,774,319,769,291,774,268,789,253,812],[76,840,81,868,96,891,119,906,147,911,175,906,198,891,212,868,217,840,212,812,197,789,174,774,147,769,119,774,96,789,81,812]],"Ü":[478,[50,194,50,700,166,700,166,182,171,146,186,117,209,98,239,92,269,98,292,117,307,146,312,182,312,700,428,700,428,194,422,137,405,88,376,48,338,17,292,-2,239,-8,186,-2,140,17,102,48,73,88,56,137],[254,841,259,869,274,892,297,907,325,912,353,907,376,892,390,869,395,841,390,813,375,790,352,775,325,770,297,775,274,790,259,813],[82,841,87,869,102,892,125,907,153,912,181,907,204,892,218,869,223,841,218,813,203,790,180,775,153,770,125,775,102,790,87,813]],"ß":[450,[46,493,51,556,66,609,92,652,127,683,170,702,221,708,273,702,317,686,353,658,380,620,397,574,403,521,396,460,374,413,335,376,369,345,392,306,407,258,412,201,406,142,390,93,362,53,323,24,276,6,219,0,207,0,195,12,195,87,198,96,207,99,219,100,253,107,278,130,294,165,299,213,294,261,280,296,258,319,228,328,214,328,202,340,202,407,206,416,226,419,252,425,272,442,285,471,289,509,284,551,271,582,250,602,222,609,196,603,178,584,166,553,162,511,162,0,46,1]],"à":[433,[397,352,397,0,281,0,281,38,248,10,214,-3,173,-8,119,0,72,24,48,52,34,92,29,143,35,197,52,240,82,271,121,292,168,305,224,309,281,309,281,340,276,372,263,398,243,414,218,419,199,416,183,406,172,390,163,357,43,357,53,411,71,448,98,478,153,509,220,519,269,514,312,499,348,473,375,439,392,399],[281,160,281,222,224,222,193,217,169,204,153,181,148,150,152,123,164,104,182,92,205,88,233,93,258,107,275,130],[176,575,86,700,177,700,192,692,259,575]],"è":[426,[154,213,154,163,158,135,171,112,190,97,215,92,236,96,254,106,268,123,280,154,392,149,380,94,363,58,338,30,305,9,264,-4,215,-8,164,-3,121,11,86,36,59,68,43,108,38,154,38,357,43,403,59,442,86,474,121,499,164,514,215,519,266,514,309,499,344,474,371,442,387,402,392,357,392,213],[154,348,154,298,277,298,277,348,273,377,260,400,240,414,215,419,190,414,171,399,158,376],[173,575,83,700,174,700,189,692,256,575]],"é":[426,[154,213,154,163,158,135,171,112,190,97,215,92,236,96,254,106,268,123,280,154,392,149,380,94,363,58,338,30,305,9,264,-4,215,-8,164,-3,121,11,86,36,59,68,43,108,38,154,38,357,43,403,59,442,86,474,121,499,164,514,215,519,266,514,309,499,344,474,371,442,387,402,392,357,392,213],[154,348,154,298,277,298,277,348,273,377,260,400,240,414,215,419,190,414,171,399,158,376],[217,692,232,700,323,700,233,575,150,575]],"ì":[182,[33,511,149,511,149,0,33,0],[51,575,-39,700,52,700,67,692,134,575]],"ò":[432,[38,155,38,356,43,402,59,442,86,474,122,499,165,514,216,519,267,514,311,499,347,474,374,442,390,402,395,356,395,155,390,108,374,69,348,36,312,12,268,-3,216,-8,165,-3,121,12,86,36,59,69,43,108],[279,164,279,348,275,376,262,399,241,414,216,419,191,414,171,400,158,377,154,348,154,164,158,135,171,112,191,98,216,93,241,98,262,112,275,135],[176,575,86,700,177,700,192,692,259,575]],"ù":[439,[393,511,393,0,277,0,277,42,248,12,217,-2,178,-7,123,2,80,30,59,58,46,96,42,142,42,511,158,511,158,167,164,125,184,100,216,92,242,97,261,114,273,139,277,172,277,511],[176,575,86,700,177,700,192,692,259,575]],"È":[435,[170,600,170,401,315,401,315,300,170,300,170,100,403,100,403,0,54,0,54,700,403,700,403,600],[189,764,99,889,190,889,205,881,272,764]],"0":[450,[38,183,38,517,44,571,61,618,89,658,127,687,172,705,224,711,277,705,322,687,360,658,389,618,406,571,412,517,412,183,406,129,389,82,360,42,322,13,277,-5,224,-11,172,-5,127,13,89,42,61,82,44,129],[296,176,296,524,291,559,276,586,254,604,224,610,195,604,173,586,159,559,154,524,154,176,159,141,173,114,195,96,224,90,254,96,276,114,291,141]],"1":[274,[230,700,230,0,114,0,114,582,14,562,10,653,114,700]],"2":[425,[404,100,404,0,31,0,31,100,75,160,152,266,186,317,215,363,247,423,267,476,273,522,269,558,256,585,235,602,209,608,183,602,163,586,150,559,147,526,147,475,29,475,29,530,37,580,55,623,84,659,120,686,164,703,214,708,263,702,306,685,342,656,368,619,385,573,390,521,386,471,373,422,351,371,319,317,292,275,260,229,231,189,214,166,188,131,166,100]],"3":[426,[387,218,385,172,380,134,360,74,326,29,275,1,210,-8,162,-4,121,10,86,32,59,63,41,100,32,143,30,170,27,219,143,219,146,177,148,156,156,129,169,108,187,96,210,92,232,96,250,108,263,126,271,152,275,186,276,230,274,277,269,315,261,338,248,355,231,366,210,369,170,356,111,416,247,601,37,601,37,700,385,700,385,601,262,433,306,419,338,392,363,354,378,307,385,265]],"4":[459,[443,182,396,182,396,0,280,0,280,182,17,182,17,268,161,700,286,700,151,287,280,287,280,424,396,424,396,287,443,287]],"5":[428,[400,216,399,178,396,146,388,100,371,62,344,32,309,10,268,-4,219,-8,152,2,99,30,72,60,54,98,43,144,39,184,156,184,159,154,171,120,191,99,219,92,242,96,260,108,272,127,280,153,283,182,284,217,278,281,270,304,258,322,240,332,219,336,191,331,170,316,152,279,39,279,39,700,389,700,389,600,155,600,155,394,202,426,254,437,308,427,350,398,380,352,394,290,398,256]],"6":[429,[401,216,400,188,399,151,391,104,373,65,346,34,311,10,270,-3,221,-8,154,2,101,30,74,60,56,98,46,144,40,207,39,532,44,582,61,625,88,660,125,687,168,703,219,708,267,703,308,687,343,660,370,624,386,582,391,532,391,495,275,495,275,526,271,557,258,582,240,599,219,605,194,600,174,583,160,558,156,526,156,416,194,440,234,447,277,442,314,427,346,403,380,352,396,286],[284,224,283,255,279,295,267,327,247,347,220,353,198,349,180,338,168,318,160,292,156,224,159,157,167,129,180,108,197,95,220,91,243,96,260,109,273,131,281,160]],"7":[392,[257,600,111,600,111,547,16,547,17,700,380,700,380,607,378,593,208,0,86,0]],"8":[434,[354,340,375,306,391,256,396,200,392,150,380,107,354,59,318,22,271,0,216,-8,162,0,116,22,79,58,53,106,42,150,38,200,42,255,56,301,77,336,113,366,80,394,58,427,43,472,38,523,43,576,58,620,83,659,120,688,164,706,216,712,267,706,312,688,348,660,374,621,390,576,396,523,391,474,376,429,354,396,321,367],[154,538,152,513,162,456,183,423,198,414,216,411,235,414,252,424,264,439,273,459,281,513,278,544,271,568,250,600,234,609,216,612,184,602,161,569],[281,206,279,241,272,271,264,292,252,308,235,319,216,322,197,318,180,308,168,291,160,268,152,208,158,151,166,126,178,108,196,96,216,92,237,96,255,108,268,127,276,153]],"9":[423,[384,168,379,118,362,75,334,40,298,13,254,-3,204,-8,156,-3,115,13,80,40,53,76,37,118,32,168,32,205,148,205,148,174,152,143,164,118,183,101,204,95,229,100,250,117,263,142,267,174,267,282,228,260,189,253,146,258,109,273,77,297,43,348,27,414,22,484,25,549,32,596,50,635,76,666,112,690,154,703,203,708,269,698,322,670,349,640,367,602,378,556,383,493],[267,476,264,543,252,580,232,602,204,609,181,604,163,591,150,569,142,540,140,512,140,476,145,405,153,380,166,362,183,351,204,347,226,351,244,362,256,382,263,408]],"-":[325,[27,351,298,351,298,251,27,251]],"–":[377,[27,334,351,334,351,234,27,234]],"'":[152,[17,699,134,699,121,480,29,480]],"’":[165,[92,482,0,482,47,700,165,700]],"·":[215,[37,286,42,314,57,337,80,352,108,357,136,352,158,337,173,314,178,286,173,258,158,235,136,220,108,215,80,220,57,235,42,258]],".":[211,[35,69,40,97,55,120,78,135,106,140,134,135,156,120,171,97,176,69,171,41,156,18,134,3,106,-2,78,3,55,18,40,41]],",":[199,[60,157,164,157,110,-91,31,-91]],"&":[581,[423,0,386,50,332,16,277,-3,217,-9,164,-4,119,11,82,35,54,69,38,111,32,163,40,224,62,276,98,321,148,366,117,411,96,444,83,468,72,501,69,537,74,586,90,627,116,662,150,687,191,703,239,708,287,703,330,686,366,661,393,626,410,584,416,536,408,478,384,430,347,386,295,341,317,311,336,285,392,209,448,301,536,250,496,179,457,123,479,95,506,60,550,0],[185,533,192,493,205,469,232,428,263,456,284,481,296,507,300,535,296,562,284,584,265,598,242,603,219,598,200,584,189,561],[324,133,284,185,211,280,175,242,155,208,148,172,153,140,169,114,194,97,228,91,274,101]],"!":[269,[76,700,192,700,181,236,88,236],[64,73,69,101,84,124,107,138,135,143,163,138,186,124,200,101,205,73,200,45,185,22,162,7,135,2,107,7,84,22,69,45]],":":[252,[57,404,62,432,77,455,100,470,128,475,156,470,178,455,193,432,198,404,193,376,178,353,156,338,128,333,100,338,77,353,62,376],[57,73,62,101,77,124,100,139,128,144,156,139,178,124,193,101,198,73,193,45,178,22,156,7,128,2,100,7,77,22,62,45]],"/":[386,[229,700,345,700,133,0,17,0]]}}}`);const s4={Flecknerhütte:`Fuchsbauhütte`,"Ratschingser Stub'n":`Zottel-Stub'n`,Jaufenalm:`Wolkenalm`,Enzianhütte:`Blaublumhütte`,Kalcheralm:`Kieselalm`,"Kalcher-Alm":`Kieselalm`,"Wasserfaller Alm":`Tröpferlalm`,Edelweisshütte:`Silbersternhütte`,"Panorama-Hütte":`Guckinsland-Hütte`,Saxnerhütte:`Brummelhütte`,"Bergrestaurant Rinneralm":`Rote Falte`,"Midls Kostn":`Omas Kostn`,"Pizzeria zum Sepp":`Pizzeria Zipfel`,Waldhütte:`Zapfenhütte`,"Tenne Lodges":`Heuboden Lodges`},c4=/* @__PURE__ */ new Map;for(let[e,t]of Object.entries(s4)){let n=e===`Bergrestaurant Rinneralm`?`Summit Mountain Club`:e===`Wasserfaller Alm`?`Wasserfalleralm`:e;for(let r of[e,t])c4.has(r)||c4.set(r,n),c4.set(r.toUpperCase(),c4.get(r).toUpperCase())}const l4=e=>c4.get(e)??e;new ps(1,1),hy.sasso,py.sasso;const u4=[[-19.65,7.46],[-17.57,8.46],[-15.47,9.43],[-13.29,10.19],[-11.05,10.74],[-8.76,11.11],[-6.46,11.25],[-4.15,11.17],[-1.87,10.81],[.33,10.11],[2.42,9.11],[4.34,7.84],[6.05,6.29],[7.43,4.44],[8.41,2.35]];u4.map((e,t)=>{let n=0,r=0;for(let e of[t,t+1]){let t=u4[e-1],i=u4[e];if(!t||!i)continue;let a=Math.hypot(i[0]-t[0],i[1]-t[1]);n-=(i[1]-t[1])/a,r+=(i[0]-t[0])/a}let i=Math.hypot(n,r);return[n/i,r/i]}),.5/Math.hypot(.19866666666666666,.335);const d4={x:24.85,y:{filo:[[22.6,17.2],[23.2,-8.8],[11.8,-10.6],[8.7,5.5],[8.2,13.9],[-10.2,13.9],[-10.2,17.2]],occhio:[16.5,10.6,3,2.5],sotto:3.76,sopra:4.72,piano:.14}.piano-6.2,z:.9},f4={x0:-10.4,xs:-3.1,fondo:8},p4={x0:f4.x0+d4.x,x1:f4.xs+d4.x,z0:-4.03+d4.z,z1:f4.fondo+d4.z};p4.x0,p4.x0,p4.x1,p4.z0,p4.x0,p4.x1,3.18+d4.z,p4.x1;const{w:m4,d:h4,muro:g4,h:_4,sporto:v4,colmo:y4}={w:9.2,d:4.2,muro:.4,h:2.7,sporto:.95,colmo:1.35};m4/2+v4-(h4/2+v4),Array.from({length:11},(e,t)=>{let n=.18+.82*(t+.5)/11,r=Math.sqrt(1-n*n),i=t*2.39996;return[Math.cos(i)*r,n,Math.sin(i)*r]});const b4={leggera:{grossi:0,minuti:0,chiedi:0,butta:0,tetto:0,trame:512,specchio:0,sporco:14,crosta:10,filtro:2},media:{grossi:24,minuti:8,chiedi:48,butta:130,tetto:115e3,trame:1024,specchio:128,sporco:26,crosta:20,filtro:8},alta:{grossi:45,minuti:20,chiedi:90,butta:190,tetto:7e5,trame:2048,specchio:256,sporco:45,crosta:35,filtro:16},ultra:{grossi:60,minuti:30,chiedi:110,butta:230,tetto:16e5,trame:2048,specchio:512,sporco:70,crosta:60,filtro:16}},x4=Object.keys(b4),S4=globalThis.navigator??{},C4=e=>!!globalThis.matchMedia?.(e).matches,w4=/Android|iPhone|iPad|Mobile/i.test(S4.userAgent??``)||C4(`(pointer: coarse)`)&&!C4(`(any-pointer: fine)`),T4=()=>globalThis.location&&new URLSearchParams(globalThis.location.search).get(`edifici`),E4=()=>{let e=T4()??t_.nome,t=b4[e]?e:`media`;return w4&&!T4()&&x4.indexOf(t)>1?`media`:t},e3={nome:E4(),...b4[E4()]};let t3=!1;const n3=()=>(t3=!0,e3.trame);t_.suCambio(()=>{let e=E4(),{trame:t,filtro:n}=e3;Object.assign(e3,b4[e],{nome:e},t3&&{trame:t,filtro:n})});const r3=Math.PI,i3=(e,t=e)=>{let n=document.createElement(`canvas`);return n.width=e,n.height=t,n};let a3=null;const o3=t=>{let n=[],r=n3(),o=new rt({BYTES_PER_ELEMENT:1,subarray:e=>n[e/(r*r*4)]},r,r,my.length);return o.format=s,t&&(o.colorSpace=g),o.wrapS=o.wrapT=e,o.minFilter=a,o.magFilter=i,o.generateMipmaps=!0,o.anisotropy=e3.filtro,o.userData.strati=n,o},s3=()=>a3??={colori:o3(!0),rilievi:o3(!1),pronti:{value:0}};function c3(e,t,n){let r=s3();for(let[i,a]of[[r.colori,t],[r.rilievi,n]])i.userData.strati[e]=a,i.addLayerUpdate(e),i.needsUpdate=!0;r.pronti.value=e+1}let l3=null;function*u3(){if(l3)return;let e={value:0},t=t=>{let n=new Ec().load(`./interni/`+t,()=>{e.value+=.5},void 0,()=>console.warn(`[vetri] manca `+t));return n.colorSpace=g,n.anisotropy=4,n};l3={stanze:t(n3()>1024?`stanze.webp`:`stanze-piccole.webp`),tende:t(`tende.webp`),pronte:e}}function d3(e,t,n,r,i,a,o=0){let s=Math.round(i/(o?7:11)),c=e=>[t+Math.cos(r+.25*e)*i*e,n+Math.sin(r+.25*e)*i*e+(o?0:10*e*e)];e.strokeStyle=`#4a3320`,e.lineWidth=o?1.6:3.4,e.beginPath(),e.moveTo(t,n);for(let t=.2;t<=1.01;t+=.2)e.lineTo(...c(t));if(e.stroke(),!o)for(let t=1;t<s;t++){let n=t/s;for(let o of[-1,1])W(a+t*3+o)>.12&&d3(e,...c(n),r+o*(.75+.2*W(t+a)),i*.42*(1.15-n),a+t*7+o,1)}for(let t=o?0:.35;t<=1;t+=(o?2.1:2.6)/i)for(let n of[-1,1]){let[i,s]=c(t),l=W(a+t*97+n*5),u=r+.25*t+n*(.62+.4*l),d=(o?11:14)*(.75+.5*l)*(1.1-.35*t),f=-Math.sin(u);e.strokeStyle=l>.86?`#7fa07c`:`rgb(${26+34*l+10*f},${62+52*l+16*f},${34+26*l})`,e.lineWidth=1.7,e.beginPath(),e.moveTo(i,s),e.lineTo(i+Math.cos(u)*d,s+Math.sin(u)*d),e.stroke()}}const f3=(e,t,n,r,i=3)=>{for(let a=0;a<i;a++){let i=t+11*(W(r+a)-.5)*2,o=n+8*(W(r+a*3)-.5)*2;e.fillStyle=`#a3141a`,e.beginPath(),e.arc(i,o,5,0,7),e.fill(),e.fillStyle=`rgba(255,190,180,.75)`,e.beginPath(),e.arc(i-1.5,o-1.6,1.4,0,7),e.fill()}};let p3=null;function*m3(){if(p3)return;let e=i3(gy).getContext(`2d`,{willReadFrequently:!0});e.lineCap=`round`;let t=(t,n,r,i)=>{e.save(),e.beginPath(),i(t,n),e.clip();let a=206+38*W(r);e.fillStyle=`rgb(${a+5},${a-1},${a-9})`,e.fillRect(t-4,0,n+8,256);for(let i=0;i<9;i++)e.strokeStyle=`rgba(64,40,22,${.08+.2*W(r+i)})`,e.lineWidth=.7+W(i+r),e.beginPath(),e.moveTo(t+(i+.5)/9*n,0),e.bezierCurveTo(t+(i+.5+W(i))/9*n,90,t+(i+W(i+2))/9*n,170,t+(i+.5)/9*n,256),e.stroke();e.restore(),e.beginPath(),i(t,n),e.strokeStyle=`rgba(38,22,12,.6)`,e.lineWidth=3,e.stroke()},n=t=>{e.beginPath(),t(),e.strokeStyle=`rgba(38,22,12,.8)`,e.lineWidth=5,e.stroke(),e.globalCompositeOperation=`destination-out`,e.beginPath(),t(),e.fill(),e.globalCompositeOperation=`source-over`},r=(t,n)=>e.rect(t+1.5,-4,n-3,264),o=(t,n,r)=>{e.moveTo(t,n+r),e.bezierCurveTo(t-1.5*r,n-.1*r,t-.8*r,n-1.1*r,t,n-.35*r),e.bezierCurveTo(t+.8*r,n-1.1*r,t+1.5*r,n-.1*r,t,n+r)};e.save(),e.beginPath(),e.rect(0,0,256,256),e.clip();for(let e=0;e<5;e++)t(e*51.2,51.2,e,r);for(let t=0;t<6;t++){let r=t*51.2;t%2&&n(()=>o(r,92,12)),n(()=>{e.ellipse(r,176,5,t%2?26:40,0,0,7)}),t%2||n(()=>e.arc(r,112,7,0,7))}e.restore(),e.save(),e.beginPath(),e.rect(256,0,256,256),e.clip();for(let n=0;n<5;n++)t(256+n*51.2,51.2,n+9,(t,n)=>{let r=t+n/2,i=[[-4,.46],[20,.46],[34,.3],[52,.46],[78,.47],[104,.24],[128,.2],[150,.36],[176,.47],[206,.44],[222,.28],[236,.46],[262,.46]];for(let t of[1,-1]){let a=t>0?i:[...i].reverse();a.forEach(([i,o],s)=>{if(!s&&t>0)e.moveTo(r+t*o*n,i);else{let[c,l]=a[s-1]??a[s];e.quadraticCurveTo(r+t*l*n,(c+i)/2,r+t*o*n,i)}})}e.closePath()});e.restore(),e.save(),e.beginPath(),e.rect(512,0,256,256),e.clip();for(let e=0;e<5;e++)t(512+e*51.2,51.2,e+20,r);for(let t=0;t<6;t++)n(()=>{let n=512+t*51.2;e.moveTo(n-3,62),e.lineTo(n+3,62),e.lineTo(n+5,128),e.lineTo(n+3,196),e.lineTo(n-3,196),e.lineTo(n-5,128),e.closePath()});e.restore(),e.save(),e.beginPath(),e.rect(768,0,256,256),e.clip();for(let e=0;e<5;e++)t(768+e*51.2,51.2,e+31,r);for(let t=0;t<6;t++){let r=768+t*51.2;n(()=>{e.moveTo(r,84),e.lineTo(r+13,108),e.lineTo(r,132),e.lineTo(r-13,108),e.closePath()}),n(()=>{e.rect(r-2.6,142,5.2,58)}),n(()=>e.arc(r,56,6,0,7))}e.restore(),yield;let s=(t,n)=>{let[r,i,a,o]=_y[t];e.save(),e.beginPath(),e.rect(r,i,a,o),e.clip(),e.translate(r,i),n(a,o),e.restore()};s(`ramo`,()=>d3(e,10,120,.02,232,5)),s(`ramo2`,()=>{d3(e,14,150,-.25,214,41),d3(e,14,150,.2,180,77)}),s(`cassetta`,(t,n)=>{for(let r=0;r<26;r++){let i=r/25;d3(e,24+i*(t-48),n-26+6*W(r),-r3/2+(i-.5)*1.3+.9*(W(r*3)-.5),96+96*W(r*7),r*13,r%3?1:0)}for(let r=0;r<16;r++)d3(e,20+W(r)*(t-40),n-44,r3/2+1.1*(W(r+5)-.5),44+26*W(r*2),r*17,1);for(let n=0;n<13;n++)f3(e,34+W(n*5)*(t-68),96+W(n*9)*110,n*3);for(let t of[120,300,420]){e.fillStyle=`#7a4e28`,e.beginPath(),e.ellipse(t,176,11,17,.4,0,7),e.fill(),e.strokeStyle=`rgba(40,22,10,.7)`,e.lineWidth=2;for(let n=-2;n<3;n++)e.beginPath(),e.arc(t,170+n*7,11,.3,2.8),e.stroke()}}),yield,s(`corona`,()=>{for(let t=0;t<44;t++){let n=t/44*2*r3,r=78+14*(W(t)-.5);d3(e,128+Math.cos(n)*r,128+Math.sin(n)*r,n+r3/2+.7*(W(t*3)-.5),42,t*7,1)}for(let t=0;t<9;t++){let n=t*.7+.2;f3(e,128+Math.cos(n)*80,128+Math.sin(n)*80,t,2)}e.fillStyle=`#b01c1c`;for(let t of[-1,1])e.beginPath(),e.moveTo(128,208),e.quadraticCurveTo(128+t*40,182,128+t*38,212),e.quadraticCurveTo(128+t*30,226,128,208),e.fill(),e.beginPath(),e.moveTo(128,208),e.lineTo(128+t*22,250),e.lineTo(128+t*8,246),e.fill()}),s(`festone`,t=>{for(let n=0;n<74;n++){let r=n/73,i=6+r*(t-12),a=26+58*(1-(2*r-1)**2);for(let t of[-1,1])d3(e,i,a,t*(.8+.9*W(n*3+t)),24+10*W(n),n*5+t,1)}for(let n=0;n<14;n++){let r=(n+.5)/14;e.fillStyle=`#ffe7a0`,e.beginPath(),e.arc(6+r*(t-12),30+58*(1-(2*r-1)**2)+8*(W(n)-.5),4,0,7),e.fill()}}),s(`ramaglia`,(t,n)=>{for(let n=0;n<64;n++)d3(e,n/63*t,26+70*W(n),r3/2+2*(W(n*3)-.5),46,n*11,1);for(let t=0;t<8;t++)f3(e,30+t*62,40+50*W(t*5),t*5,2)}),s(`albero`,(t,n)=>{e.fillStyle=`#4a3320`,e.fillRect(t/2-4,30,8,n-34),d3(e,t/2,40,-r3/2,34,3,1);for(let n=0;n<15;n++){let r=26+n*14.5,i=1+n*6.1;for(let a of[-1,1])for(let o=0;o<2;o++)d3(e,t/2,r,r3/2-a*(1.12-.1*o)+.1*W(n+o),i*(1-.3*o)+12,n*13+o*5+a,n>5?0:1)}for(let n=0;n<16;n++){let r=60+170*W(n*3),i=(r-20)*.32;e.fillStyle=[`#b3141c`,`#d9a93a`,`#e9e4d8`][n%3],e.beginPath(),e.arc(t/2+(W(n*7)*2-1)*i,r,6,0,7),e.fill(),e.fillStyle=`rgba(255,255,255,.7)`,e.beginPath(),e.arc(t/2+(W(n*7)*2-1)*i-2,r-2,1.8,0,7),e.fill()}}),yield,s(`pelle`,()=>{let t=e=>92+14*Math.sin(e*2+.6)+9*Math.sin(e*5)+6*Math.sin(e*11);e.fillStyle=`#ddd2be`,e.beginPath();for(let n=0;n<6.3;n+=.1)e.lineTo(128+Math.cos(n)*t(n)*.82,128+Math.sin(n)*t(n)*1.15);e.fill();for(let n=0;n<900;n++){let r=W(n)*6.28,i=Math.sqrt(W(n*3))*t(r),a=128+Math.cos(r)*i*.86,o=128+Math.sin(r)*i*1.18,s=W(n*5);e.strokeStyle=`rgba(${196+58*s},${184+60*s},${160+72*s},.8)`,e.lineWidth=2.4,e.beginPath(),e.arc(a,o,3+4*s,s*6,s*6+2.6),e.stroke()}});let c=(t,n,r)=>s(t,(t,i)=>{e.fillStyle=`#5d3b20`,e.fillRect(0,0,t,i),e.fillStyle=`#232826`,e.fillRect(11,11,t-22,i-22);for(let n=0;n<14;n++)e.fillStyle=`rgba(220,225,220,.045)`,e.beginPath(),e.ellipse(20+W(n)*(t-40),30+W(n*3)*(i-60),34,9,W(n),0,7),e.fill();e.textAlign=`center`,e.fillStyle=`#f3e9c6`,e.font=`italic 700 25px Georgia, serif`,e.fillText(n,t/2,42,t-34),e.strokeStyle=`#d9b04a`,e.lineWidth=1.6,e.beginPath(),e.moveTo(36,51),e.quadraticCurveTo(t/2,58,t-36,51),e.stroke(),e.font=`italic 17px "Segoe Print", "Comic Sans MS", cursive`,r.forEach(([n,r],i)=>{e.fillStyle=i%3==1?`#f0c9a8`:`#eef1ee`,e.textAlign=`left`,e.fillText(n,20,78+i*25,t-72),e.textAlign=`right`,e.fillText(r,t-20,78+i*25)})});c(`menu`,`Heute · Oggi`,[[`Speckknödel`,`9`],[`Gulasch`,`14`],[`Kasnocken`,`12`],[`Polenta`,`11`],[`Strudel`,`5`],[`Kaiserschmarrn`,`10`],[`Glühwein`,`4`]]),c(`menu2`,`Grüß Gott!`,[[`Bombardino`,`5`],[`Vin brulé`,`4`],[`Kakao`,`4`],[`Hugo`,`6`],[`Weißbier`,`5`],[`Schüttelbrot`,`3`],[`Marende`,`15`]]),s(`zerbino`,(t,n)=>{e.fillStyle=`#5a4630`,e.fillRect(0,0,t,n);for(let r=0;r<900;r++)e.fillStyle=W(r)>.5?`rgba(140,112,76,.5)`:`rgba(30,20,12,.45)`,e.fillRect(W(r*3)*t,W(r*7)*n,1.6,3.4);e.strokeStyle=`#2a1e12`,e.lineWidth=5,e.strokeRect(5,5,t-10,n-10);for(let r=0;r<22;r++)e.fillStyle=`rgba(232,240,250,.75)`,e.beginPath(),e.ellipse(W(r)*t,W(r*5)*n,3+5*W(r*2),2+2*W(r),0,0,7),e.fill()}),s(`carta`,(t,n)=>{e.fillStyle=`#5d3b20`,e.fillRect(0,0,t,n),e.fillStyle=`#f3eddc`,e.fillRect(9,9,t-18,n-18),e.fillStyle=`#7a1f1a`,e.font=`700 19px Georgia, serif`,e.textAlign=`center`,e.fillText(`Speisekarte`,t/2,34,t-26);for(let n=0;n<11;n++)e.fillStyle=n%4?`rgba(60,50,40,.7)`:`rgba(122,31,26,.8)`,e.fillRect(18,48+n*10.6,42+30*W(n),2.6),e.fillRect(t-28,48+n*10.6,10,2.6)}),s(`quadretti`,(t,n)=>{e.fillStyle=`#f5f0e6`,e.fillRect(0,0,t,n),e.fillStyle=`rgba(176,30,28,.55)`;for(let r=0;r<8;r+=2)e.fillRect(r*16,0,16,n),e.fillRect(0,r*16,t,16)}),s(`erba`,(t,n)=>{for(let r=0;r<70;r++){let i=14+W(r)*(t-28),a=W(r*3),o=50+66*a;e.strokeStyle=`rgb(${170+50*a},${142+40*a},${88+30*a})`,e.lineWidth=1.7,e.beginPath(),e.moveTo(i,n),e.quadraticCurveTo(i+6,n-o*.6,i+26*(a-.5)*2,n-o),e.stroke()}}),s(`legnetti`,(t,n)=>{e.fillStyle=`#20140b`,e.fillRect(0,0,t,n);for(let t=0;t<5;t++)for(let n=0;n<10;n++){let r=W(t*13+n),i=12.6+3*r,a=(n+t%2*.5)*26+3,o=t*25.6+13;e.fillStyle=`rgb(${120+50*r},${84+40*r},${54+26*r})`,e.beginPath(),e.ellipse(a,o,i+1.6,i+1,0,0,7),e.fill(),e.fillStyle=`rgb(${206+34*r},${166+30*r},${112+26*r})`,e.beginPath(),r>.6?e.ellipse(a,o,i-1,i-1.4,0,0,7):(e.moveTo(a,o),e.arc(a,o,i-1,r*9,r*9+3.6)),e.fill(),e.strokeStyle=`rgba(110,70,36,.5)`,e.lineWidth=1;for(let t of[.35,.65])e.beginPath(),e.arc(a,o,i*t,0,7),e.stroke()}}),yield;let l=e.getImageData(0,0,gy,gy).data;for(let[e,t,n,r]of Object.values(_y)){let i=0,a=0,o=0,s=0;for(let c=t;c<t+r;c+=3)for(let t=e;t<e+n;t+=3){let e=(c*gy+t)*4;l[e+3]>200&&(i+=l[e],a+=l[e+1],o+=l[e+2],s++)}if(s)for(let c=t;c<t+r;c++)for(let t=e;t<e+n;t++){let e=(c*gy+t)*4;l[e+3]<90&&(l[e]=i/s,l[e+1]=a/s,l[e+2]=o/s)}}let u=new va(new Uint8Array(l.buffer),gy,gy);u.colorSpace=g,u.minFilter=a,u.magFilter=i,u.generateMipmaps=!0,u.anisotropy=8,u.needsUpdate=!0,p3=u}let h3=null;const g3=e=>{if(h3===null){let e=i3(8).getContext(`2d`);e.font=`700 60px Georgia, serif`;let t=t=>e.measureText(t).width;h3=Math.abs(t(`𝕬`)-t(`𝖈`))>1&&Math.abs(t(`𝕬`)-t(`􏿾`))>.5}return h3?[...e].map(e=>e>=`A`&&e<=`Z`?String.fromCodePoint(120172+e.charCodeAt(0)-65):e>=`a`&&e<=`z`?String.fromCodePoint(120198+e.charCodeAt(0)-97):e).join(``):e};function _3(e,t,n,r,{fondo:i=null,colore:a=`#4a2d18`,tavola:o=!1,serif:s=!1,corsivo:c=!1,stile:l=`piena`,abete:u=!1,sotto:d=null}){let f=l4(t),p=f===`PANORAMA-HÜTTE`||f===`CHIOSCO-PANORAMA`?f.replace(`-`,` - `):f,m=l===`gotica`?g3(p):p,h=m!==p||c||p===`Waldhütte`&&!u||[`tenne`,`ZUM SEPP`,`bed & breakfast`].includes(p),g=e=>`${c?`italic `:``}${h?400:700} ${e}px ${s||l===`gotica`?`Georgia, "Noto Serif", serif`:`"Barlow Condensed", sans-serif`}`;if(i){if(e.save(),e.beginPath(),o){let t=r*.05,i=r*.24,a=(n,r,i,a)=>e.bezierCurveTo(n+(r-n)*.3,i+a*t,n+(r-n)*.7,i-a*t*.7,r,i);e.moveTo(i,t),a(i,n-i,t,.8);for(let[o,s]of[[n,1],[0,-1]]){s<0&&a(n-i,i,r-t,-.8);let c=o-s*i,l=o-s*i*.55;e.quadraticCurveTo(l,s>0?t:r-t,l,s>0?r*.24:r*.76),e.quadraticCurveTo(o,s>0?r*.3:r*.7,o-s*2,r/2),e.quadraticCurveTo(o,s>0?r*.7:r*.3,l,s>0?r*.76:r*.24),e.quadraticCurveTo(l,s>0?r-t:t,c,s>0?r-t:t)}e.closePath()}else e.rect(0,0,n,r);e.clip(),e.fillStyle=i,e.fillRect(0,0,n,r);for(let t=0;t<34;t++){e.strokeStyle=`rgba(44,26,14,${.06+.18*W(t*3)})`,e.lineWidth=.8+2*W(t);let i=r*(t+.5)/34;e.beginPath(),e.moveTo(0,i),e.bezierCurveTo(n*.3,i+r*.05*(W(t)-.5),n*.62,i-r*.06*(W(t+9)-.5),n,i+r*.03*(W(t+4)-.5)),e.stroke()}e.restore()}let _={ENZIANHÜTTE:.17,"MOUNTAIN CLUB":.085,tenne:.2,"LODGES & CHALETS":.15}[p]??0,v=t=>{e.font=g(t),_&&`letterSpacing`in e&&(e.letterSpacing=_*t+`px`)},y=p===`Kalcher-Alm`?.69:u?.76:.93,b=d?.62:1;v(100);let x=Math.min(n*y/(e.measureText(m).width/100),r*b*.86),S=u?n*.59:n/2,C=r*(d?.36:.53);if(e.textAlign=`center`,e.textBaseline=`middle`,v(x),l===`incisa`&&(e.fillStyle=`rgba(255,238,208,.55)`,e.fillText(m,S+x*.018,C+x*.024,n*y),e.fillStyle=`rgba(16,8,4,.85)`,e.fillText(m,S-x*.01,C-x*.014,n*y)),l===`rilievo`)for(let t=5;t>0;t--)e.fillStyle=`rgba(14,9,6,.55)`,e.fillText(m,S+x*.008*t,C+x*.011*t,n*y);if(e.fillStyle=a,e.fillText(m,S,C,n*y),d&&(v(x*.46),e.fillText(l===`gotica`?g3(d):d,S,r*.8,n*y)),u){e.fillStyle=`#1f6b3a`;let t=n*.11;for(let[n,i]of[[0,.22],[.2,.32],[.4,.42]])e.beginPath(),e.moveTo(t,r*(.08+n)),e.lineTo(t+r*i,r*(.44+n)),e.lineTo(t-r*i,r*(.44+n)),e.fill();e.fillStyle=`#5a3a20`,e.fillRect(t-r*.04,r*.84,r*.08,r*.13)}}let v3=null;function*y3(){yield*u3(),yield*m3(),yield*b3()}function*b3(){let e=i3(64,32).getContext(`2d`);for(let[t,n]of[[{stile:`gotica`},4],[{serif:!0},60],[{serif:!0,corsivo:!0},60],[{},60]])for(let r=0;r<60;r+=n)yield,_3(e,`ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzäöü-' 0`.slice(r,r+n),64,32,t)}function x3(){v3??=y3();let e=globalThis.requestIdleCallback??(e=>setTimeout(e,60)),t=()=>{v3.next().done||e(t,{timeout:900})};e(t,{timeout:1500})}d2.uLumi.value.length,new P,new P,new I(1,1,1);const S3={spento:!1};function C3(e,t,n=null){for(let r of e){let e=-1;r.onBeforeRender=(i,a,o,s,c)=>{if(S3.spento||o!==t())return;let l=r.userData.davanti<r.count?r.userData.davanti:r.count;n&&(l=n(r,o,c,l)),l<r.count&&(e=r.count,r.count=l)},r.onAfterRender=()=>{e>=0&&(r.count=e,e=-1)}}}function w3(e,t,n,r,i,a,o,s,c,l,u,d){let f=Math.max(3,l),p=Math.max(3,u),m,h,g=(n(c,7)-.5)*.28;for(let l=0;l<=f;l++){let u=.5-.5*Math.cos(Math.PI*l/f),_=i+(a-i)*u,v=r(Math.max(0,_-.04)),y=r(Math.min(1,_+.04)),b=r(_),x=y[0]-v[0],S=y[2]-v[2],C=Math.hypot(x,S)||1,w=x/C,T=S/C,E=(y[1]-v[1])/C,D=.15+.7*u;if(l===0||l===f){let n=l?1:-1,r=e.v(b[0],b[1]+.04*s,b[2],t,.5,D,w*n,.17,T*n,.69,4);if(!l)h=r;else for(let t=0;t<p;t++)e.idx.push(m+t,m+(t+1)%p,r);continue}let O=Math.sqrt(1-Math.abs(2*u-1)**4),ee=O*(.76+.49*n(c+l,5)),k=.5*o*O*(.62+.7*n(c,l+2)),te=g+.6*(n(c+l,9)-.5),A=e.fr.length;for(let r=0;r<p;r++){let i=r*Math.PI*2/p,a=Math.sin(i),o=Math.cos(i),f=n(c+l,r+31)-.5,m=k*(a*(1+f*.18)+te*(.55+.45*o)),h=s*ee*(.17+(o>0?.8:.41)*o+f*.13)-d*k*a*a,g=(u-.5)*1.28-E*o,_=.55+.27*Math.max(0,o)+.09*(1-Math.abs(o));e.v(b[0]-T*m,b[1]+h,b[2]+w*m,t,.5+a*.33,D,w*g-T*a,o,T*g+w*a,_,4+Math.max(0,h))}for(let t=0;t<p;t++){let n=(t+1)%p;l===1?e.idx.push(h,A+n,A+t):e.quad(m+t,m+n,A+t,A+n)}m=A}}Array.from({length:8},(e,t)=>Math.cos(t*Math.PI/4)),n_({alberi:14,altri:45},{leggera:{alberi:6,altri:0},media:{alberi:9,altri:25},ultra:{alberi:24,altri:60}});const T3=(e,t,n,r)=>{let i=e*t*4,a=new va(n===1016?new Uint16Array(i):new Float32Array(i),e,t,s,n);return a.minFilter=a.magFilter=r,a.needsUpdate=!0,a},E3={uBrezza:{value:T3(16,16,1016,i)},uBrezzaDove:{value:new P(0,0,1/112)},uPalchi:{value:T3(128,25,o,r)}};`${1.12.toFixed(2)}`,new it,new N,new P,new P,n_({foto:384},{leggera:{foto:192},media:{foto:256},ultra:{foto:512}});const e6=Math.PI;new P,new P(0,-2.2,-.3),new P(0,-2.4,-.44),[[.2,-3],[.225,-2.945],[.18,-2.9],[.06,-2.905],[-.1,-2.895],[-.19,-2.86],[-.235,-2.78],[-.255,-2.6],[-.275,-2.44],[-.285,-2.37],[-.28,-2.31],[-.29,-2.22],[-.325,-2.18],[-.37,-2.2],[-.385,-2.34],[-.375,-2.6],[-.33,-2.88],[-.22,-3],[.05,-3.03],[.2,-3]].flatMap(([e,t],n,r)=>{if(n===r.length-1)return[[e,t,n]];let i=e=>r[Math.min(r.length-1,Math.max(0,e))],a=e=>.5*(i(n)[e]+i(n+1)[e])+.0625*(i(n)[e]+i(n+1)[e]-i(n-1)[e]-i(n+2)[e]);return n>13&&n<16?[0,.16,.24,.5,.58,.84].map(i=>[e+(r[n+1][0]-e)*i,t+(r[n+1][1]-t)*i,n+i]):[[e,t,n],[a(0),a(1),n+.5]]}),[[-.42,-.6,0,1],[.42,-.6,0,3],[-.42,.6,e6,4],[.42,.6,e6,6]].map(([e,t,n,r])=>({posa:`cabina`,giacca:r,x:e,y:-3.54,z:t,giro:n,scala:.88}));function t6(e,t=!1){let n=new Ts({transparent:!0,side:2,depthWrite:!1,...e});return n.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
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
metalnessFactor*=1.-sporco;`))},n.customProgramCacheKey=()=>`vetrata`+t,n}new I(1713456),new P(0,1,0),new P,new mt,new N;const n6={lucido:[.15,.34,0,1,!0],metallo:[.6,.42,1,1],opaco:[0,.88,6,1],cemento:[0,.9,2,1],intonaco:[0,.92,8,1],legno:[0,.86,3,1],asse:[0,.86,3,0],lucidoD:[.15,.34,0,0,!0],metalloD:[.6,.42,1,0],opacoD:[0,.88,6,0],cementoD:[0,.9,2,0],sasso:[0,1,4,1],roccia:[0,1,4,1],manto:[0,.93,9,0],luce:[0,.6,5,0],acqua:[.3,.14,6,0],stoffa:[0,.75,7,1,!0]};for(let e of[`lucido`,`metallo`,`opaco`,`cemento`,`legno`,`intonaco`,`stoffa`]){let[t,n,r,,i]=n6[e];n6[e+`S`]=[t,n,r+.25,0,i]}n6.lucidoL=[.15,.34,.375,1,!0];const r6=new P,i6=e=>{let t=Math.sin(e*91.7+4.1)*43758.5453;return t-Math.floor(t)};let a6=0;function o6(e,t,n=1,r=null){let[i,a,o,s]=n6[t],c=e.attributes.position.count,l=new Uint8Array(c*4),u=new Int8Array(c*4),d=Math.round((i6(++a6)*2-1)*127);r6.set(+(n===0),+(n===1),+(n===2)),r&&r6.applyQuaternion(r);for(let e=0;e<c*4;e+=4)l[e]=i*255,l[e+1]=a*255,l[e+2]=o*16,l[e+3]=s*255,u[e]=r6.x*127,u[e+1]=r6.y*127,u[e+2]=r6.z*127,u[e+3]=d;return e.setAttribute(`mat`,new br(l,4,!0)),e.setAttribute(`fibra`,new br(u,4,!0)),t===`sasso`&&e.computeVertexNormals(),e}const s6=/* @__PURE__ */ new Map;function c6(e=!1,t=!1){let n=`${e}${t}`;if(s6.has(n))return s6.get(n);let r=new Ts({vertexColors:!0,side:e?2:0,shadowSide:e?1:null});return r.onBeforeCompile=e=>{a2(e),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
      attribute vec4 mat, fibra, bordo; flat varying vec4 vMat; varying vec4 vFib, vBor; varying vec3 vNm, vPm;${t?` attribute float ao; varying float vAO;`:``}`).replace(`#include <project_vertex>`,`#include <project_vertex>
        vMat=mat; vBor=bordo${t?`*64.`:``}; vFib=vec4(mat3(modelMatrix)*fibra.xyz,fibra.w); vNm=normalize(mat3(modelMatrix)*objectNormal); vPm=(modelMatrix*vec4(transformed,1.)).xyz;${t?` vAO=ao;`:``}`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
      flat varying vec4 vMat; varying vec4 vFib, vBor; varying vec3 vNm, vPm;${t?` varying float vAO;`:``}
      float ih(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      float in3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(ih(i),ih(i+vec3(1,0,0)),f.x),mix(ih(i+vec3(0,1,0)),ih(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(ih(i+vec3(0,0,1)),ih(i+vec3(1,0,1)),f.x),mix(ih(i+vec3(0,1,1)),ih(i+vec3(1,1,1)),f.x),f.y),f.z); }
      #define DI_LEGNO (gen==3)${o2}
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
metalnessFactor=vMat.x*(1.-posata);`).replace(`#include <opaque_fragment>`,s2(`posata`,`vPm`,`length(vViewPosition)`)+`
        #ifdef USE_FOG
        if(uGiorno.w>.01){ float acceso=fract(vMat.z*255./16.+.01); if(acceso>.32) outgoingLight+=mix(vec3(.46,.42,.35),diffuseColor.rgb*.62,smoothstep(.09,.14,dot(diffuseColor.rgb,vec3(.21,.72,.07))))*(1.-posata)*uGiorno.w; /* le lettere scure di sera diventano bianche, come le insegne giorno-notte */ else if(acceso>.15) outgoingLight+=diffuseColor.rgb*vec3(1.,.76,.47)*(.30+.16*su)*uGiorno.w; } // la stanza accesa: più chiaro quello che guarda le lampade
        #endif
        #include <opaque_fragment>`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
        normal=normalize(normal+(viewMatrix*vec4(storta*(1.-posata),0.)).xyz); if(posata>.01) normal=normalize(mix(normal,(viewMatrix*vec4(nPosata,0.)).xyz,posata));
        { float s=dot(smussa,vec4(1.)); if(s>.002){ // verso il bordo la normale si apre: è il filo di luce che hanno tutti gli spigoli veri
          vec3 dx=dFdx(-vViewPosition), dy=dFdy(-vViewPosition), Nf=normalize(cross(dx,dy)), R1=cross(dy,Nf), R2=cross(Nf,dx); float D=dot(dx,R1);
          vec3 G=(dot(smussa,dFdx(vBor))*R1+dot(smussa,dFdy(vBor))*R2)/(abs(D)>1e-12?D:1.); float g=length(G); normal=normalize(normal-G/max(1.,g)*.95*min(1.,s)); } }`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
if(gen==5) totalEmissiveRadiance+=vec3(1.,.76,.42)*1.5;`),function(e){Object.assign(e.uniforms,e4),e.fragmentShader=e.fragmentShader.replace(`#include <emissivemap_fragment>`,()=>`#include <emissivemap_fragment>
totalEmissiveRadiance+=arsoLuce;`)}(e)},r.customProgramCacheKey=()=>`corpo`+t,r.userData.inverno=t=>c6(e,t),s6.set(n,r),r}new P(0,1,0),new it,new N,new mt,new P,new P(1,1,1);const l6=Math.PI,u6=e=>new Ts({vertexColors:!0,...e}),d6={vetro:u6({metalness:.85,roughness:.08,envMapIntensity:1.7,side:2}),cristallo:u6({metalness:.4,roughness:.05,transparent:!0,opacity:.32,side:2,depthWrite:!1})};d6.cupola=t6({vertexColors:!0,metalness:.55,roughness:.06,opacity:.4,envMapIntensity:1.6}),d6.salone=t6({vertexColors:!0,side:0,metalness:.48,roughness:.085,opacity:.31,envMapIntensity:1.35}),d6.vetro.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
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
#include <opaque_fragment>`)},d6.vetro.customProgramCacheKey=()=>`finestra`,d6.neve=function(){let e=u6({metalness:0,roughness:.85,envMapIntensity:.55});return e.onBeforeCompile=e=>{a2(e),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vMondo;`).replace(`#include <project_vertex>`,`#include <project_vertex>
      { vec4 w=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        w=instanceMatrix*w;
      #endif
      vMondo=(modelMatrix*w).xyz; }`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
      varying vec3 vMondo;
      ${o2}`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
      { vec3 tinta_, nn_=neveSopra(vMondo,inverseTransformDirection(normal,viewMatrix),length(vViewPosition),tinta_); normal=normalize((viewMatrix*vec4(nn_,0.)).xyz); diffuseColor.rgb*=tinta_/vec3(.86,.875,.90); }`).replace(`#include <opaque_fragment>`,s2(`1.`,`vMondo`,`length(vViewPosition)`)+`#ifdef USE_FOG
if(uInsieme<.5)
#endif
outgoingLight+=vec3(.015,.035,.07)*(1.-smoothstep(0.,.45,dot(reflectedLight.directDiffuse,vec3(.33))));
#include <opaque_fragment>`)},e.customProgramCacheKey=()=>`neve-smossa`,e}(),new N,new mt,new P,-9*l6/180,new P,new P,new N,new mt,new P(0,1,0);const f6=[],p6=[],m6=[],h6=[],g6=[];{let e=Ey,t=(e,t,n)=>{e[0]=t*(1-n),e[1]=t*(1+n)};t(f6,Math.min(9,e.alberiVicini*.34),.3),t(p6,e.alberiVicini,.24),t(m6,Math.max(e.alberiMedi,e.alberiVicini*1.7),.25),t(h6,e.alberiLontani,.061),t(g6,e.sottobosco*.86,.16)}const _6=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)},v6=(e,t,n,r)=>[e/2048,1-(t+r)/1536,n/2048,r/1536];v6(0,0,640,1024);const y6=v6(1088,576,448,448);v6(1664,1024,256,512);const b6=v6(1280,1024,256,512),x6=v6(1544,1032,112,112);v6(0,1024,320,512);const S6={abete:[v6(640,0,448,1024),.2297,-.02,1.03],cembro:[v6(1088,0,448,576),.4044,-.02,1.02],larice:[v6(1536,0,448,1024),.2297,-.02,1.03],piccolo:[v6(320,1024,448,512),.4812,-.03,1.07],erba:[v6(1536,1160,128,160),.41,-.03,1.01],cespuglio:[v6(780,1036,488,488),.553,-.033,1.073]};var C6=class{constructor(e){this.pos=[],this.uv=[],this.nor=[],this.col=[],this.fr=[],this.idx=[],this.n=0,this.seme=e,this.ra=[],this.rami=[],this.ora=0,this.pern=[],this.pe=[0,0,1],this.fl=0,this.palchi=[]}r(){return _6(this.seme,++this.n)}palco(e){e?(this.palchi[e.i]=e,this.ora=e.num??0,this.pe=[e.y,e.i+Math.min(.9999,(e.a/6.2831853%1+1)%1),e.L]):(this.pe=[0,0,1],this.ora=0)}v(e,t,n,r,i,a,o,s,c,l,u){let d=Math.hypot(o,s,c)||1;return this.pos.push(e,t,n),this.uv.push(r[0]+i*r[2],r[1]+a*r[3]),this.nor.push(o/d,s/d,c/d),this.col.push(l*1.3,l*1.3,l*1.3),this.fr.push(u),this.ra.push(this.ora),this.pern.push(...this.pe,this.fl),this.pos.length/3-1}quad(e,t,n,r){this.idx.push(e,t,n,n,t,r)}ramo(e,t,n,r,i,a,o,s,c,l=0){let u=Math.cos(t),d=Math.sin(t),f=[],p=s?[-1,0,1]:[-1,1];for(let t of o){let o=.006+r*t,m=n+a(t)*r,h=c*(.6+.4*t);f.push(p.map(n=>this.v(u*o-d*n*i*.5,m+n*l*t*i+(s?(n?-.035:.045)*r:0),d*o+u*n*i*.5,e,(n+1)/2,.015+.97*t,u*(.3+.55*t)-d*n*.4,.8,d*(.3+.55*t)+u*n*.4,h,s&&!n?1+.8*r:1)))}for(let e=0;e+1<f.length;e++)for(let t=0;t+1<p.length;t++)this.quad(f[e][t],f[e][t+1],f[e+1][t],f[e+1][t+1])}rametto(e,t,n,r,i,a,o,s,c,l,u=0){let d=Math.cos(i),f=Math.sin(i),p=[];for(let i of[0,.5,1]){let m=a*i,h=n-s*a*i*i;p.push([-1,0,1].map(n=>{let s=n*o*.5*(i?1:.7),p=n*c*o*.5-(n?.1*o:-.04*o);return this.v(t+d*m-f*s,h+p,r+f*m+d*s,e,(n+1)/2,.12+.87*i,d*.45-f*n*.5,.75,f*.45+d*n*.5,l*(.74+.26*i),u||(n?1:1+.8*a))}))}for(let e=0;e<2;e++)for(let t=0;t<2;t++)this.quad(p[e][t],p[e][t+1],p[e+1][t],p[e+1][t+1])}sagoma([e,t,n,r],i,a,o,s=.4,c=.72,l=0){for(let u=0;u<i;u++){let d=s+u/i*Math.PI,f=Math.cos(d),p=Math.sin(d),m=u%2?-1:1,h=t*a,g=[];for(let t of[0,1])g.push([-1,0,1].map(i=>this.v(f*i*h,n+(r-n)*t,p*i*h,e,(i*m+1)/2,t,f*i+(i?0:-p*.6),.5,p*i+(i?0:f*.6),o*(.72+.32*t)*(i?1:c+.28*t),l)));for(let e of[0,1])this.quad(g[0][e],g[0][e+1],g[1][e],g[1][e+1])}}tronco(e,t,n,r,i=1){let a=[];for(let o=0;o<=e;o++){let s=o/e*Math.PI*2,c=Math.cos(s),l=Math.sin(s),u=1.38+.3*Math.sin(o/e*6.283185*4+1)*(e>8?1:.4);a.push([this.v(c*t*u*1.12,-.05,l*t*u*1.12,b6,o/e,0,c,.1,l,r*.62,0),this.v(c*t*(1.02+(u-1.38)*.18),.045,l*t*(1.02+(u-1.38)*.18),b6,o/e,.12,c,.1,l,r*.85,0),this.v(c*t*.55,n*.5,l*t*.55,b6,o/e,1,c,.15,l,r*i,0),this.v(c*.003,n,l*.003,b6,o/e,0,c,.2,l,r*i,0)])}for(let t=0;t<e;t++)for(let e=0;e+1<a[t].length;e++)this.quad(a[t][e],a[t][e+1],a[t+1][e],a[t+1][e+1])}ciuffo(e,t,n,r,i,a=!0){let o=Math.cos(e),s=Math.sin(e),c=o*t,l=s*t,u=r/2,d=(e,t,r,i,a)=>this.quad(...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([d,f])=>this.v(c-s*u*d+e*u*f,n+t*u*f,l+o*u*d+r*u*f,y6,(d+1)/2,(f+1)/2,o*.8-s*d*.3,.6+.35*f,s*.8+o*d*.3,i,a)));d(o*.92,-.3,s*.92,i,2),a&&d(o*.25,.8,s*.25,i*.8,0)}mazzetto(e,t,n,r,i,a,o,s,c,l=5,u=!0){let d=new P(r,i,a).normalize(),f=new P(0,1,0).cross(d);f.lengthSq()<1e-4&&f.set(1,0,0),f.normalize();let p=d.clone().cross(f),m=Math.hypot(e,n)||1,h=[e/m*Math.min(1,m*7),Math.max(-.5,(t-.5)*1.4),n/m*Math.min(1,m*7)];for(let r=0;r<l;r++){let i=r===l-1,a=s+r*6.283185/(l-1),m=Math.cos(a),g=Math.sin(a),_=[0,1,2].map(e=>f.getComponent(e)*m+p.getComponent(e)*g),v=[0,1,2].map(e=>-f.getComponent(e)*g+p.getComponent(e)*m),y=u?[0,.5,1]:[0,1],b=[d.x,d.y,d.z],x=i?.1:.62+.22*((r*7+3)%5)/4,S=o*(i?.86:.74),C=y.map(r=>{let a=x*(.55+.75*r),s=Math.cos(a)*r*o*.84-.06*o,l=Math.sin(a)*r*o*.84;return[-1,1].map(a=>{let u=[0,1,2].map(e=>b[e]*s+_[e]*l+v[e]*a*S*.5*(.7+.3*r)-_[e]*.1*o*r*!i),d=u.map((e,t)=>(e-b[t]*o*.28)/o*1.15+h[t]*.55);return this.v(e+u[0],t+u[1],n+u[2],y6,(a+1)/2,r,d[0],d[1]+.32,d[2],c*(.42+.8*r),.5)})});for(let e=0;e+1<C.length;e++)this.quad(C[e][0],C[e][1],C[e+1][0],C[e+1][1])}}colma(e,t,n,r){let i=e.map((i,a)=>{let o=a/(e.length-1),s=e[Math.max(0,a-1)],c=e[Math.min(e.length-1,a+1)],l=c[0]-s[0],u=c[2]-s[2],d=Math.hypot(l,u)||1,f=-u/d,p=l/d,m=Math.sqrt(Math.max(0,1-Math.abs(2*o-1)**3))*(.86+.22*_6(r,a)),h=(_6(a,r)-.5)*.3;return[[-.96,-.45],[-1.04,.05],[-.84,.52],[-.45,.86],[.05,1],[.52,.84],[.88,.48],[1.04,.02],[.96,-.45]].map(([e,r])=>{let a=(e+h*(1-e*e))*t*.5*m,s=r*n*m;return this.v(i[0]+f*a,i[1]+s,i[2]+p*a,x6,.5+e*.42,.06+.88*o,f*e*.9,.55+.45*r,p*e*.9,.8,1)})});for(let e=0;e+1<i.length;e++)for(let t=0;t<8;t++)this.quad(i[e][t],i[e][t+1],i[e+1][t],i[e+1][t+1])}cuscino(e,t,n,r,i,a,o=4,s=5,c=0){w3(this,x6,_6,e,t,n,r*1.45,i*1.02,a,o,s,c+.16)}colletto(e,t,n,r=14){let i=[[1.015,.95],[1.09,.82],[1.2,.42],[1.34,.05],[1.5,-.5]].map(([i,a,o])=>Array.from({length:r+1},(s,c)=>{let l=c%r/r*6.283185,u=Math.cos(l),d=Math.sin(l),f=o?t*i*(1+.16*Math.sin(l*2+1)+.09*Math.sin(l*5)):e*i,p=a*n*(a>0?1+.45*Math.sin(l+.7)+.14*Math.sin(l*3):1);return this.v(u*f,p,d*f,x6,.5+u*i*.2,.5+d*i*.2,u*.55,1,d*.55,.8,3.44+.14*(i-1.015)/.485)}));for(let e=0;e+1<i.length;e++)for(let t=0;t<r;t++)this.quad(i[e][t],i[e][t+1],i[e+1][t],i[e+1][t+1])}tinge(e,t,n,r){for(let i=e;i<this.col.length/3;i++)this.col[i*3]*=t,this.col[i*3+1]*=n,this.col[i*3+2]*=r}ombraDa(){this.ombra=this.idx.length}chiudi(){let e=new li,t=(e,t)=>new L(e,t);return e.setAttribute(`position`,t(this.pos,3)),e.setAttribute(`uv`,t(this.uv,2)),e.setAttribute(`normal`,t(this.nor,3)),e.setAttribute(`color`,t(this.col,3)),e.setAttribute(`fronda`,t(this.fr,1)),e.setAttribute(`ramo`,t(this.ra,1)),e.setAttribute(`perno`,t(this.pern,4)),e.setIndex(this.idx),e.userData.ombra=this.ombra,e.userData.rami=this.rami,e.userData.palchi=this.palchi,e}};C6.prototype.neve=function(e,t,n,r,i,a,o=7){let s=[[1,0],[.72,.72],[0,1]].map(([s,c],l)=>l===2?[this.v(e,t+a,n,x6,.5,.5,0,1,0,.82,0)]:Array.from({length:o},(u,d)=>{let f=d/o*6.283,p=Math.cos(f),m=Math.sin(f),h=s*(.9+.22*_6(this.seme+d,l));return this.v(e+p*r*h,t+a*c,n+m*i*h,x6,.5+p*s*.5,.5+m*s*.5,p*(1-c),.35+c,m*(1-c),.8,0)}));for(let e=0;e<o;e++){let t=(e+1)%o;this.idx.push(s[0][t],s[0][e],s[1][t],s[1][t],s[0][e],s[1][e],s[1][t],s[1][e],s[2][0])}},C6.prototype.tondo=function(e,t,n,r,i,a,o=0){let s=new P(t[0]-e[0],t[1]-e[1],t[2]-e[2]).normalize(),c=new P(0,Math.abs(s.y)>.8?0:1,+(Math.abs(s.y)>.8)).cross(s).normalize(),l=s.clone().cross(c),u=[];for(let s=0;s<=i;s++){let d=s/i*6.283,f=Math.cos(d),p=Math.sin(d),m=[c.x*f+l.x*p,c.y*f+l.y*p,c.z*f+l.z*p];u.push([[e,n,0],[t,r,1]].map(([e,t,n])=>this.v(e[0]+m[0]*t,e[1]+m[1]*t,e[2]+m[2]*t,b6,s/i,n,m[0],m[1]+.15,m[2],a,o)))}for(let e=0;e<i;e++)this.quad(u[e][0],u[e][1],u[e+1][0],u[e+1][1])},C6.prototype.arco=function(e,t,n,r,i,a,o,s,c,l=.5){let u=[];for(let d=0;d<=a;d++){let f=d/a,p=t+(n-t)*f,m=e(p),h=e(Math.max(t,p-.04)),g=e(Math.min(n,p+.04)),_=new P(g[0]-h[0],g[1]-h[1],g[2]-h[2]).normalize(),v=new P(0,1,0).cross(_);v.lengthSq()<.001&&v.set(1,0,0),v.normalize();let y=_.clone().cross(v),b=r+(i-r)*f**.8;u.push(Array.from({length:o+1},(e,t)=>{let n=t/o*6.283185,r=Math.cos(n),i=Math.sin(n),a=[v.x*r+y.x*i,v.y*r+y.y*i,v.z*r+y.z*i];return this.v(m[0]+a[0]*b,m[1]+a[1]*b,m[2]+a[2]*b,b6,t/o,f,a[0],a[1]+.15,a[2],s+(c-s)*f,l)}))}for(let e=0;e<a;e++)for(let t=0;t<o;t++)this.quad(u[e][t],u[e+1][t],u[e][t+1],u[e+1][t+1])},C6.prototype.fusto=function(e,t,n,r=1,i=1){let a=[];for(let i=0;i<=t;i++)a.push(Array.from({length:e+1},(a,o)=>{let s=o%e/e*6.283185,c=i/t,l=n(c,s),u=n(c,s+.05),d=n(Math.min(1,c+.02),s),f=n(Math.max(0,c-.02),s),p=u.map((e,t)=>e-l[t]),m=d.map((e,t)=>e-f[t]);return this.v(...l,b6,.02+.96*(1-Math.abs(2*o/e-1)),c,m[1]*p[2]-m[2]*p[1],m[2]*p[0]-m[0]*p[2],m[0]*p[1]-m[1]*p[0],r*(.7+.3*Math.min(1,c*3)),0)}));for(let n=0;n<t;n++)for(let t=0;t<e;t++)this.quad(a[n][t],a[n][t+1],a[n+1][t],a[n+1][t+1])},C6.prototype.taglio=function(e,t,n,r,i,a,o=20){let s=[0,.16,.3,.44,.58,.72,.86,.97,1],c=s.map((s,c)=>Array.from({length:o+1},(l,u)=>{let d=u%o/o*6.283185,f=(typeof i==`function`?i(d):i)*s,p=Math.cos(d)*f,m=Math.sin(d)*f,h=this.pos.length/3,g=c%2?.004:-.004,_=Math.exp(-(((d-1.1-a)%6.283)**2)*60)*s,v=this.v(e[0]+t[0]*p+n[0]*m+r[0]*g,e[1]+t[1]*p+n[1]*m+r[1]*g,e[2]+t[2]*p+n[2]*m+r[2]*g,x6,.5+Math.cos(d)*s*.45,.5+Math.sin(d)*s*.45,r[0],r[1],r[2],.8,0),y=(c>7?.32:c?c%2?.98:.72:.42)*(.88+.24*_6(u%o,c+a))*(1-.6*_);return this.tinge(h,.86*y,.62*y,.38*y),v}));for(let e=0;e+1<s.length;e++)for(let t=0;t<o;t++)this.quad(c[e][t],c[e][t+1],c[e+1][t],c[e+1][t+1])},C6.prototype.berretto=function(e,t,n,r,i,a,o,s=18,c=0,l=0){let u=[[.97,-.02],[1.04,.2],[1,.48],[.86,.74],[.6,.9],[.28,.98]].map(([u,d])=>Array.from({length:s+1},(f,p)=>{let m=p%s/s*6.283185,h=Math.cos(m),g=Math.sin(m),_=1+u*u*(.13*Math.sin(m*2+o)+.07*Math.sin(m*5+o*3)+.04*Math.sin(m*9+o)),v=d*a*(1+.34*h*u*Math.cos(o)+.34*g*u*Math.sin(o)+.1*Math.sin(m*3+u*4));return this.v(e+c*d+h*r*u*_,t+v,n+l*d+g*i*u*_,x6,.5+h*u*.44,.5+g*u*.44,h*u*(1.1-d*.6),.25+d,g*u*(1.1-d*.6),.8,0)})),d=this.v(e+c,t+a,n+l,x6,.5,.5,0,1,0,.82,0);for(let e=0;e+1<u.length;e++)for(let t=0;t<s;t++)this.quad(u[e][t],u[e][t+1],u[e+1][t],u[e+1][t+1]);for(let e=0;e<s;e++)this.idx.push(u[5][e],d,u[5][e+1])},new P(-.56,.47,.68).normalize(),new P,Array.from({length:6},()=>new et(0,-1e4,0,-99)),Array.from({length:6},()=>new P),new et(0,-1e4,0,0),new et(0,0,1,0),new M(0,1),new M(1,1),{...E3},Array.from({length:8},()=>new et(0,0,-99,0)),S6.cespuglio,S6.erba,new M(.3,0),new P,new wi({visible:!1}),new ht;let w6;const T6=/* @__PURE__ */ new Map;function E6(){if(w6!==void 0)return w6;try{w6=new Worker(new URL(
/* @vite-ignore */
new URL(`fabbrica.worker-miBXLFz6.js`,import.meta.url).href,``+import.meta.url),{type:`module`}),w6.onmessage=({data:e})=>{if(e.che===`trama`)return void nb(()=>c3(e.k,e.c,e.r));e.che===`errore`&&console.warn(`[fabbrica]`,e.testo);let t=T6.get(e.id+(e.che===`errore`?`monta`:e.che))??T6.get(e.id+`fini`);t&&t(e.che===`errore`?null:e)},w6.onerror=e=>{console.warn(`[fabbrica]`,e.message),w6=null;for(let e of[...T6.values()])e(null)};let e=n3();w6.postMessage({che:`trame`,dove:new URL(e>1024?`muri/2k/`:`muri/`,document.baseURI).href,lato:e})}catch{w6=null}return w6}typeof document<`u`&&function(e){let t=!1,n=()=>{t||(t=!0,r(),setTimeout(e,0))},r=t_.suCambio(n);setTimeout(n,6e3)}(()=>{x3(),E6()});const eb=[];let tb=!1;const nb=e=>{eb.push(e),tb||(tb=!0,setTimeout(rb,12))};function rb(){let e=performance.now();for(;eb.length&&performance.now()-e<3;){let e=performance.now(),t=eb.shift();t(),ab.length<5e3&&ab.push([t.che??`coda`,performance.now()-e])}eb.length?setTimeout(rb,16):tb=!1}const ib=async()=>{for(;eb.length||T6.size||ob;)await new Promise(e=>setTimeout(e,60))},ab=[];globalThis.__fabbrica={finito:ib,passi:ab,livello:e3};let ob=!1;new P,new P,new ho,new mt,new it,new P,new P,new N,new I;const sb=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},cb={fine:.14,volte:4,lati:36,giri:9};n_(cb,{leggera:{fine:.21,volte:2,lati:24,giri:7},media:{fine:.18,volte:3,lati:30,giri:8},ultra:{fine:.105,volte:5,lati:48,giri:12}});const lb=(e,t)=>{let n=Math.imul(e,374761393)+Math.imul(t,668265263)|0;return(((n=Math.imul(n^n>>>13,0x4bf19f61))^n>>>16)>>>0)/4294967296},ub=(e,t)=>{let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r;return i=i*i*(3-2*i),a=a*a*(3-2*a),(lb(n,r)*(1-i)+lb(n+1,r)*i)*(1-a)+(lb(n,r+1)*(1-i)+lb(n+1,r+1)*i)*a};function db(e,t=2.5){let n=/* @__PURE__ */ new Map,r=(r,i)=>{let a=r*65536+i,o=n.get(a);return o===void 0&&n.set(a,o=e.altezza(e.min[0]+r*t,e.min[1]+i*t)),o};return(n,i)=>{let a=(n-e.min[0])/t,o=(i-e.min[1])/t,s=Math.floor(a),c=Math.floor(o),l=a-s,u=o-c;return l+u<1?r(s,c)*(1-l-u)+r(s+1,c)*l+r(s,c+1)*u:r(s+1,c+1)*(l+u-1)+r(s,c+1)*(1-l)+r(s+1,c)*(1-u)}}function fb(e){if(e.matAttorno)return e.matAttorno;let t=e.materialeNeve();t.vertexColors=!0,t.transparent=!0,t.polygonOffset=!0,t.polygonOffsetFactor=-1,t.polygonOffsetUnits=-2;let n=t.onBeforeCompile;return t.onBeforeCompile=(e,r)=>{n?.call(t,e,r),e.fragmentShader=e.fragmentShader.replace(`#include <roughnessmap_fragment>`,`{ float ap_=diffuseColor.a, sf_=texture2D(uRumore,vM.xz/1.9).g*.6+texture2D(uRumore,vM.zx/.47).r*.4; diffuseColor.a=clamp(ap_+(sf_-.5)*4.4*ap_*(1.-ap_),0.,1.); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.86,.89),uFresca.x*.45); }
#include <roughnessmap_fragment>`),e.fragmentShader=e.fragmentShader.replace(`float dosso=`,`float dosso=(1.-smoothstep(.3,.85,vColor.a))*`).replace(`float campo=`,`float campo=(1.-smoothstep(.3,.85,vColor.a))*`),e.fragmentShader=e.fragmentShader.replace(`if(aspro>.075){`,`aspro=0.; if(aspro>.075){`)},t.customProgramCacheKey=()=>`neveAttorno`,e.matAttorno=t}function pb(e,t,{x:n,z:r,r:i,alto:a=.4,largo:o=1.6,zoccolo:s,vento:c=0,dolce:l=.7,orlo:u=-.012},d,f,p,m,h,g={}){let _=t(n,r),v=n*.7+r*1.3;f.forEach((f,y)=>{for(let y=0;y<d;y++){let b=y/d*6.2832,x=Math.cos(b),S=Math.sin(b),C=.5+.5*(x*-.8+S*.6),w=i*.8+f*o*(.72+.5*C+.16*Math.sin(b*2+v)+.36*(ub(x*1.7+v,S*1.7-v)-.3)),T=n+x*w,E=r+S*w,D=a*(.45+c+(.75-c)*C+.42*(ub(T*1.6,E*1.6)-.5))*Math.exp(-((f/.46)**1.7))*(1-sb(l,1,f))*(1-.3*(1-sb(0,.13,f)))+(.05*(ub(T*3.1,E*3.1)-.5)+.022*(ub(T*7.3,E*7.3)-.5))*Math.min(1,a*4)*(1-sb(.35,.9,f)),O=t(T,E),ee=s?_+s[1]-Math.max(0,w-s[0])*.95-O:0,k=Math.max(D,ee*(1-sb(.9,1,f)));p.push(T,O+.012+(u-.012)*f+k,E);let te=1-.22*(1-sb(0,.2,f));m.push(te,te,.97*te+.03,Math.max(1-sb(.42,.97,f),sb(.02,.1,k))*(1-sb(.9,1,f))),e.piste.vicina(T,E,g),h.push(g.lat,Math.max(-4,Math.min(4,g.margine)),0)}})}const mb=e=>Array.from({length:e},(t,n)=>(n/(e-1))**1.35);function hb(e,t,n,r){for(let i=0;i+1<r;i++)for(let r=0;r<n;r++){let a=t+i*n+r,o=t+i*n+(r+1)%n,s=a+n,c=o+n;e.push(a,o,s,o,c,s)}}function gb(e,t){let n=/* @__PURE__ */ new Map,r=db(e),i=cb.lati,a=mb(cb.giri),o={};for(let e of t){let t=Math.floor(e.x/200)+`,`+Math.floor(e.z/200);n.has(t)||n.set(t,[]),n.get(t).push(e)}return[...n.values()].map(t=>{let n=[],s=[],c=[],l=[];for(let u of t){let{chiuso:t}=u,d=n.length/3;if(pb(e,r,u,i,a,n,s,c,o),t)for(let e=1;e<i-1;e++)l.push(d,d+e+1,d+e);hb(l,d,i,a.length)}let u=new li;u.setAttribute(`position`,new L(n,3)),u.setAttribute(`color`,new L(s,4)),u.setAttribute(`dati`,new L(c,3)),u.setIndex(l),u.computeVertexNormals();let d=new ha(u,fb(e));d.receiveShadow=!0,d.renderOrder=-1,d.matrixAutoUpdate=!1,u.computeBoundingSphere();let f=u.boundingSphere;return d.userData.centro=[f.center.x,f.center.z,f.radius],d})}var _b=class{constructor(e){this.P=e,this.passo=e.LP,this.N=e.LW,this.o=e.L0,this.H=e.lon,this.vale=new Uint8Array(this.N*this.N).fill(1),this.spezza(e.ap)}ritaglio(){if(this.tenute){let{d:e,n:t,passo:n,da:r}=this.tenute,i=new va(e,t,t,c,o);return i.needsUpdate=!0,{t:i,n:t,passo:n,da:r}}let{passo:e,o:t,N:n,H:r}=this,i=new va(r,n,n,c,o);return i.needsUpdate=!0,{t:i,d:r,n,passo:e,da:new M(t,t)}}spezza(e){let{H:t,passo:n}=this,i=this.ritaglio(),a=i.n,o=Math.round((e.min[0]+e.max[0])/2),s=Math.round((e.min[1]+e.max[1])/2),c=new ws({vertexShader:`varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }`,fragmentShader:`
  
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
    float t=clamp((h*vale+128.)/256.,0.,1.)*65535.; gl_FragColor=vec4(floor(t/256.)/255.,mod(floor(t),256.)/255.,0.,1.); }`,depthTest:!1,depthWrite:!1,toneMapped:!1,uniforms:{uLarghe:{value:i.t},uDa:{value:i.da},uLato:{value:a},uPasso:{value:n},uQuota0:{value:e.M.h0},uVicino:{value:new et(o,s,3800,4600)}}}),l=new nt(a,a,{depthBuffer:!1,generateMipmaps:!1,minFilter:r,magFilter:r}),u=new pn,d=new hs(2,2),f=new ha(d,c),p=e.r,m=p.getRenderTarget(),h=new Uint8Array(a*a*4);f.frustumCulled=!1,u.add(f),p.setRenderTarget(l),p.render(u,new rl),p.readRenderTargetPixels(l,0,0,a,a,h),p.setRenderTarget(m);let g=!1;for(let e=0;e<4e3&&!g;e++)g=h[e*4]>0;if(g)for(let e=0;e<t.length;e++)t[e]+=(h[e*4]*256+h[e*4+1])/65535*256-128;l.dispose(),c.dispose(),d.dispose(),i.t.dispose()}*scarti(){let{N:e,H:t,vale:n,passo:r,o:i,P:a}=this,{min:o,max:s}=a.ap,c=new Float32Array(e*e),l=1e9,u=(e,a,c,u,d,f)=>{let p=n[c]+n[u]+n[d];if(p<3)return p?l:0;let m=i+e*r,h=i+a*r,g=Math.hypot(Math.max(o[0]-m,0,m-s[0]),Math.max(o[1]-h,0,h-s[1]));if(g<130||f*r>60+g*.05)return l;let _=t[d]-(t[c]+t[u])/2;return(_>0?_:-.45*_)/Math.max(.4,g*yy.scartoMonti)};for(let t=1;t<e-1;t*=2){yield;let n=t>>1;for(let r=0,i=0;r<e;r+=t,i++){i%64==63&&(yield);for(let a=i&1?0:t;a<e;a+=2*t){let o=r*e+a,s=i&1?u(a,r,o-t*e,o+t*e,o,t):u(a,r,o-t,o+t,o,t);if(n)for(let t of[-n,n])for(let i of[-n,n])a+i>=0&&r+t>=0&&a+i<e&&r+t<e&&(s=Math.max(s,c[o+t*e+i]));c[o]=s}}for(let n=t,r=0;n<e;n+=2*t,r++)for(let i=t,a=0;i<e;i+=2*t,a++){let o=n*e+i,s=r+a&1?t*e-t:t*e+t;c[o]=Math.max(u(i,n,o-s,o+s,o,t*1.41),c[o-t],c[o+t],c[o-t*e],c[o+t*e])}}return c}*maglie(e){let{N:t,H:n,passo:r,o:i,P:a}=this,{min:o,max:s}=a.ap,c=this.vale,l=(e,t)=>Math.min(e-o[0],s[0]-e,t-o[1],s[1]-t);for(let e=0;e<t;e++)for(let n=0;n<t;n++){let a=e*t+n;c[a]&&l(i+n*r,i+e*r)>60&&(c[a]=0)}let u=yield*this.scarti(),d=4e3,f=/* @__PURE__ */ new Map,p=[0,0,t-1,t-1,t-1,0,t-1,t-1,0,0,0,t-1],m=0;for(;p.length;){++m%16384==0&&(yield);let e=p.pop(),a=p.pop(),o=p.pop(),s=p.pop(),h=p.pop(),g=p.pop(),_=g+s>>1,v=h+o>>1;if(Math.abs(g-a)+Math.abs(h-e)>1&&u[v*t+_]>1){p.push(a,e,g,h,_,v,s,o,a,e,_,v);continue}if(!c[h*t+g]||!c[o*t+s]||!c[e*t+a])continue;let y=i+_*r,b=i+v*r,x=Math.floor(y/d)*64+Math.floor(b/d),S=f.get(x);S||f.set(x,S={pos:[],nor:[],idx:[],nodo:/* @__PURE__ */ new Map});let C=(e,a)=>{let o=a*t+e,s=S.nodo.get(o);if(s!==void 0)return s;let c=i+e*r,u=i+a*r,d=l(c,u),f=(e,r)=>n[Math.min(t-1,Math.max(0,r))*t+Math.min(t-1,Math.max(0,e))],p=f(e-1,a)-f(e+1,a),m=f(e,a-1)-f(e,a+1),h=Math.hypot(p,m,2*r);return s=S.pos.length/3,S.nodo.set(o,s),S.pos.push(c,n[o]-(d>30?45:d>0?5:0),u),S.nor.push(p/h,2*r/h,m/h),s},w=C(g,h),T=C(s,o),E=C(a,e);(s-g)*(e-h)-(o-h)*(a-g)<0?S.idx.push(w,T,E):S.idx.push(w,E,T)}for(let t of f.values()){let n=new li;n.setAttribute(`position`,new L(t.pos,3)),n.setAttribute(`normal`,new L(t.nor,3)),n.setIndex(t.idx),n.computeBoundingSphere();let r=new ha(n,e);r.matrixAutoUpdate=!1,yield r}this.tenute=this.ritaglio(),this.tenute.t=null,this.vale=this.H=null}};const vb=8192,yb={uRilievo:{value:null},uRilDa:{value:new M},uRilOk:{value:0},uLargo:{value:null},uLargoDa:{value:new P(0,0,1)}},bb=`
  uniform sampler2D uRilievo; uniform vec2 uRilDa; uniform float uRilOk;
  float alza_(vec3 p){ if(uRilOk<.01) return 0.; vec2 u=(p.xz-uRilDa)/${vb}.; vec2 b=abs(u-.5); if(max(b.x,b.y)>.499) return 0.;
    return (textureLod(uRilievo,u,1.).b-.5)*${14 .toFixed(1)}*uRilOk*smoothstep(260.,480.,distance(p,cameraPosition))*(1.-smoothstep(.47,.495,max(b.x,b.y))); }`,xb=`
#ifndef FINE_DETTA
#define FINE_DETTA
uniform float uFine, uPixel;
#endif

  uniform sampler2D uRilievo, uLargo; uniform vec2 uRilDa; uniform vec3 uLargoDa; uniform float uRilOk;
  // xy pendenza, z accumulo (−1…1), w quanto vale
  vec4 rilievo_(vec2 p){ vec2 u=(p-uRilDa)/${vb}., b=abs(u-.5); float ok=uRilOk*(1.-smoothstep(.47,.495,max(b.x,b.y))); if(ok<.01) return vec4(0.);
    vec4 t=texture2D(uRilievo,u); vec2 g=(t.rg-.50196)*2.; return vec4(g*abs(g)*2.5,t.a*2.-1.,ok); }
  // come sopra ma fino all'orizzonte; w qui è la cresta: sopra lo zero i crinali, sotto i canaloni
  vec4 largo_(vec2 p){ vec4 t=texture2D(uLargo,(p-uLargoDa.xy)/uLargoDa.z); vec2 g=(t.rg-.50196)*2.; vec4 L=vec4(g*abs(g)*2.5,t.a*2.-1.,t.b-.5); vec4 v=rilievo_(p); L.xyz=mix(L.xyz,v.xyz,v.w); return L; }
  // la trama si allarga con la distanza, a raddoppi che si sfumano: mai sfocata, mai a retino
  // le creste del vento stanno a chiazze: fra una e l'altra la neve è a cuscini, se no diventa un retino di righe
  float chiazze_(vec2 p, float m){ vec4 t=texture2D(uRumore,p/(m*2.6)+.17); return smoothstep(.50,.72,t.g*.62+t.a*.38); }
  vec2 ventata_(vec2 p, float dst, float soffice){
    float k=max(0.,log2(dst*uPixel/34.)), a=floor(k), f=smoothstep(.25,.75,k-a), m=13.*exp2(a); soffice=1.-(1.-soffice)*.8*chiazze_(p,m); mat2 R=mat2(.956,.292,-.292,.956); vec2 q=p; if(mod(a,2.)>.5) q=R*q+31.; vec2 q2=mod(a,2.)>.5 ? p : R*p+31.;
    if(uFine<.5) f=step(.5,f);
    vec2 g=vec2(0.), h=vec2(0.); if(f<.995) g=neveTrama(q,m,soffice); if(f>.005) h=neveTrama(q2,m*2.,soffice); if(mod(a,2.)>.5) g=g*R; else h=h*R; return mix(g,h,f); }   // il secondo disegno si legge solo dove i due si sfumano`;`${14 .toFixed(1)}`;const Sb=new it,Cb={prima63:!1};function wb(e,t){let n=e.geometry.boundingBox;if(Cb.prima63||!n||!e.matrixWorld.equals(Sb))return!0;let{min:r,max:i}=n;for(let e=0;e<6;e++){let{normal:{x:n,y:a,z:o},constant:s}=t.planes[e];if(s+n*(n>0?i.x:r.x)+a*(a>0?i.y:r.y)+o*(o>0?i.z:r.z)<-.15-Math.abs(a)*8)return!1}return!0}const Tb={senzaMonti:!1,senzaSerie:!1,dietro:0,serie:0},Eb=70**(1/63);Float32Array.from({length:64},(e,t)=>60*Eb**t);const e8=new Er,t8=new it,n8=new P,r8=/* @__PURE__ */ new WeakMap;function i8(e,t){let n=e.boundingSphere,r=n.center,i=r8.get(e);if(!i||i.r!==n.radius||i.x!==r.x||i.y!==r.y||i.z!==r.z){(i||!e.boundingBox)&&e.computeBoundingBox();let{min:t,max:a}=e.boundingBox,o=Math.hypot(a.x-t.x,a.y-t.y,a.z-t.z)/2;r8.set(e,i={r:n.radius,x:r.x,y:r.y,z:r.z,si:!e.isInstancedBufferGeometry&&Math.hypot(r.x-(t.x+a.x)/2,r.y-(t.y+a.y)/2,r.z-(t.z+a.z)/2)+n.radius<=o*1.001+.01})}if(!i.si)return 1e9;let{min:a,max:o}=e.boundingBox;return(t[1]*(a.x+o.x)+t[5]*(a.y+o.y)+t[9]*(a.z+o.z)+Math.abs(t[1])*(o.x-a.x)+Math.abs(t[5])*(o.y-a.y)+Math.abs(t[9])*(o.z-a.z))/2+t[13]}const a8=e=>!1;{let e=ha.prototype.intersectsFrustum;ha.prototype.intersectsFrustum=function(t){let n=a8(t);if(!e.call(this,t))return!1;if(!n||this.isSkinnedMesh||this.isInstancedMesh)return!0;let r=this.geometry,i=i8(r,this.matrixWorld.elements);return e8.copy(r.boundingSphere).applyMatrix4(this.matrixWorld),!Tb.senzaMonti&&null.vale&&null.nasconde(e8.center,e8.radius,i)?(Tb.dietro++,!1):this.material===null.ap.matNeve&&this.parent===null.ap.gruppoNeve&&!null.ap.boschi?.festaVicina?wb(this,t):!(null.coperti&&this.material!==null.ap.matNeve&&null.coperti.salta(this,e8.center.distanceTo(null.e)-e8.radius,i<1e9&&r.boundingBox))}}const o8=e=>{let t=e.userData.sfere??={v:-1,n:-1,a:new Float32Array(e.instanceMatrix.count*4)};if(t.v===e.instanceMatrix.version&&t.n===e.count)return t.a;let n=e.geometry;n.boundingSphere||n.computeBoundingSphere();let r=e.instanceMatrix.array,{center:i,radius:a}=n.boundingSphere,o=t.a;for(let t=0;t<e.count;t++){let e=t*16,n=Math.sqrt(Math.max(r[e]**2+r[e+1]**2+r[e+2]**2,r[e+4]**2+r[e+5]**2+r[e+6]**2,r[e+8]**2+r[e+9]**2+r[e+10]**2));n8.copy(i).applyMatrix4(t8.fromArray(r,e)),o.set([n8.x,n8.y,n8.z,n],t*4),o[t*4+3]=n?n*a:-1e9}return t.v=e.instanceMatrix.version,t.n=e.count,e.userData.davanti=e.count,o},s8=(e,t,n,r)=>{for(let i=0;i<t;i++){let a=e[n*t+i];e[n*t+i]=e[r*t+i],e[r*t+i]=a}};function c8(e,{largo:t=1.15,piu:n=.4,ordina:r=!1}={}){for(let i of e)i.frustumCulled=!0,i.intersectsFrustum=e=>{if(!i.count)return!1;if(!a8(e)||Tb.senzaSerie)return!0;let a=o8(i),o=i.count,s=i.matrixWorld,c=(r,i)=>{let o=r*4;return e8.center.set(a[o],a[o+1],a[o+2]),e8.radius=a[o+3]*t+n,e8.applyMatrix4(s),i&&(e8.radius+=1.5+.08*e8.center.distanceTo(null.e)),e.intersectsSphere(e8)};if(!r||o<8){for(let e=0;e<o;e++)if(c(e))return!0;return Tb.serie++,!1}let l=0,u=!1,d=i.userData.davanti??o,f=i.userData;f.giri=(f.giri??0)+1;for(let e=0;e<o&&!u;e++)c(e)&&(l++,e>=d&&(u=!0));if(!l)return Tb.serie++,!1;if(!u&&!(f.giri>40&&l*2<d))return!0;f.giri=0;let p=0,m=[i.instanceMatrix,i.instanceColor,...Object.values(i.geometry.attributes).filter(e=>e.isInstancedBufferAttribute)].filter(Boolean),h=0;for(let e=0;e<o;e++)if(c(e,!0)){if(e!==p){for(let t of m)s8(t.array,t.itemSize,e,p);s8(a,4,e,p),h++}p++}if(h){for(let e of m)e.needsUpdate=!0;i.userData.sfere.v=i.instanceMatrix.version}return i.userData.davanti=p,!0};return r&&C3(e,()=>null),e}const l8=new P(0,1,0),u8=new P,d8=new N,f8=new sn,p8=new P,m8=new P,h8=new P;function g8(e,t,n,r,i=f8){return i.rotation.order=`XYZ`,i.position.set(e[t],e[t+1],e[t+2]),i.rotation.set(e[t+5],e[t+4],e[t+5]*.6),i.quaternion.premultiply(d8.setFromUnitVectors(l8,u8.set(-n*.55,1,-r*.55).normalize())),i.scale.setScalar(e[t+3]),i.updateMatrix(),i.matrix}function _8(e,t,n=f8){return n.rotation.order=`YXZ`,n.position.set(e[t],e[t+1],e[t+2]),n.rotation.set(e[t+5],e[t+4],0),n.scale.setScalar(e[t+3]),n.updateMatrix(),n.matrix}var v8=class{constructor(e){this.P=e,this.di=/* @__PURE__ */ new WeakMap,this.L=[]}riquadro(e,t){let n=this.di.get(e);if(n)return n;n=[];for(let r=0;r<e.length;r+=t?7:13)n.push({x:e[r],z:e[r+2],R:e[r+3]*1.75,f:e,k:r,massi:t,H:null});return this.di.set(e,n),n}attorno(e,t,n=1){let r=this.P,i=this.L;if(i.length=0,!r.gruppi)return i;let a=n+6;for(let o=Math.floor((t-a)/80);o<=Math.floor((t+a)/80);o++)for(let s=Math.floor((e-a)/80);s<=Math.floor((e+a)/80);s++){let a=o*4096+s;for(let[o,s]of[[r.massiPer.get(a),!0],[r.affioraPer?.get(a),!1]])if(o)for(let r of this.riquadro(o,s))Math.abs(r.x-e)<r.R+n&&Math.abs(r.z-t)<r.R+n&&(r.H||this.scolpisci(r),r.alto>.1&&i.push(r))}return i}prepara(e,t){let n=this.P;if(!n.gruppi)return;let r=null,i=900;for(let a=Math.floor((t-30)/80);a<=Math.floor((t+30)/80);a++)for(let o=Math.floor((e-30)/80);o<=Math.floor((e+30)/80);o++){let s=a*4096+o;for(let[a,o]of[[n.massiPer.get(s),!0],[n.affioraPer?.get(s),!1]])if(a){for(let n of this.riquadro(a,o))if(!n.H){let a=(n.x-e)**2+(n.z-t)**2;a<i&&(i=a,r=n)}}}r&&this.scolpisci(r)}scolpisci(e){let t=this.P,{f:n,k:r,massi:i}=e,a=n[r+6],o=i?t.gruppi[a+3]:t.scogli?.[a+3];if(e.H=(/* @__PURE__ */ new Float32Array(484)).fill(-1e6),e.alto=0,!o)return;let s=i?(()=>{let[e,i]=t.sotto(n,r);return g8(n,r,e,i)})():_8(n,r),c=o.geometry,l=c.attributes.position,u=c.index?.array,d=u?u.length:l.count,f=e.H,p=-e.R,m=2*e.R/21;for(let t=0;t<d;t+=3){p8.fromBufferAttribute(l,u?u[t]:t).applyMatrix4(s),m8.fromBufferAttribute(l,u?u[t+1]:t+1).applyMatrix4(s),h8.fromBufferAttribute(l,u?u[t+2]:t+2).applyMatrix4(s);let n=(p8.x-e.x-p)/m,r=(p8.z-e.z-p)/m,i=(m8.x-e.x-p)/m,a=(m8.z-e.z-p)/m,o=(h8.x-e.x-p)/m,c=(h8.z-e.z-p)/m,d=(i-n)*(c-r)-(o-n)*(a-r);for(let[e,t,s]of[[n,r,p8.y],[i,a,m8.y],[o,c,h8.y]]){let n=Math.round(e),r=Math.round(t);n>=0&&r>=0&&n<22&&r<22&&s>f[r*22+n]&&(f[r*22+n]=s)}if(!(Math.abs(d)<1e-6))for(let e=Math.max(0,Math.ceil(Math.min(r,a,c))),t=Math.min(21,Math.floor(Math.max(r,a,c)));e<=t;e++)for(let t=Math.max(0,Math.ceil(Math.min(n,i,o))),s=Math.min(21,Math.floor(Math.max(n,i,o)));t<=s;t++){let s=((t-n)*(c-r)-(o-n)*(e-r))/d,l=((i-n)*(e-r)-(t-n)*(a-r))/d;if(s<-1e-4||l<-1e-4||s+l>1.0001)continue;let u=p8.y+(m8.y-p8.y)*s+(h8.y-p8.y)*l;u>f[e*22+t]&&(f[e*22+t]=u)}}let h=(e,n)=>t.ap.altezza(e,n),g=e.S=/* @__PURE__ */ new Float32Array(484);for(let t=0;t<22;t++)for(let n=0;n<22;n++){let r=t*22+n;f[r]<-1e5?g[r]=0:(g[r]=f[r]-h(e.x+p+n*m,e.z+p+t*m),e.alto=Math.max(e.alto,g[r]))}let _=e.orlo=/* @__PURE__ */ new Float32Array(40);e.largo=0;for(let t=0;t<40;t++){let n=Math.cos(t/40*6.2832),r=Math.sin(t/40*6.2832),i=e.R;for(;i>0&&!(this.leggi(e,g,n*i,r*i)>.12);i-=m*.3);_[t]=Math.max(0,i),e.largo=Math.max(e.largo,i)}}leggi(e,t,n,r){let i=21/(2*e.R),a=(n+e.R)*i,o=(r+e.R)*i,s=Math.floor(a),c=Math.floor(o);if(s<0||c<0||s>=21||c>=21)return-1e6;let l=a-s,u=o-c,d=c*22+s,f=t[d],p=t[d+1],m=t[d+22],h=t[d+22+1];return Math.min(f,p,m,h)<-1e5?l<.5?u<.5?f:m:u<.5?p:h:(f*(1-l)+p*l)*(1-u)+(m*(1-l)+h*l)*u}bordo(e,t,n){let r=(Math.atan2(n,t)/6.2832+1)%1*40,i=Math.floor(r),a=r-i;return e.orlo[i%40]*(1-a)+e.orlo[(i+1)%40]*a}cima(e,t){let n=-1/0;for(let r of this.attorno(e,t,0)){let i=this.leggi(r,r.H,e-r.x,t-r.z);i>-1e5&&i>n&&(n=i)}return n}dentro(e,t,n=.3,r=.28){for(let i of this.attorno(e,t,n)){if(i.alto<r)continue;let a=e-i.x,o=t-i.z,s=Math.hypot(a,o),c=this.bordo(i,a,o)+n;if(s>=c||!i.largo)continue;let l=s>.001?a/s:1,u=s>.001?o/s:0;return{x:i.x,z:i.z,nx:l,nz:u,r:c,l:s,alto:i.alto}}return null}fuori(e,t=.3,n=null,r=null){if(!this.dentro(e.x,e.z,t))return!1;let{x:i,z:a}=e,o=!1;for(let n=0;n<6&&!o;n++){let r=this.dentro(e.x,e.z,t);if(!r){o=!0;break}let i=r.r+.01+.04*n;e.x=r.x+r.nx*i,e.z=r.z+r.nz*i}if(o||=!this.dentro(e.x,e.z,t),n!==null&&(!o||Math.hypot(e.x-n,e.z-r)>.4)&&!this.dentro(n,r,0))return e.x=n,e.z=r,!0;for(let n=.4;n<12&&!o;n+=.4)for(let r=0;r<16&&!o;r++){let s=i+Math.cos(r*.3927)*n,c=a+Math.sin(r*.3927)*n;this.dentro(s,c,t)||(e.x=s,e.z=c,o=!0)}if(n!==null){let t=e.x-n,i=e.z-r,a=Math.hypot(t,i);a>.5&&(e.x=n+t/a*.5,e.z=r+i/a*.5)}return!0}sguardo(e,t){let n=0;for(let r of[.4,.6,.8,1,1.12]){let i=this.cima(t.x+(e.x-t.x)*r,t.z+(e.z-t.z)*r);i>-1e9&&(n=Math.max(n,(i+.35-t.y)/r+t.y-e.y))}n>0&&(e.y+=Math.min(n,7))}scalino(e,t,n){if(!this.attorno(e,t,.24).length)return null;let r=0,i=0,a=0;for(let o=0;o<9;o++){let s=o*.7854,c=o<8?Math.cos(s)*.24:0,l=o<8?Math.sin(s)*.24:0,u=-1e6;for(let n of this.L)u=Math.max(u,this.leggi(n,n.H,e+c-n.x,t+l-n.z));u>n+.34&&(r+=c,i+=l,a++)}if(!a)return null;let o=Math.hypot(r,i);if(o<.001){let n=this.L[0],r=e-n.x,i=t-n.z,a=Math.hypot(r,i)||1;return{nx:r/a,nz:i/a}}return{nx:-r/o,nz:-i/o}}};const y8=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},b8=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)};function x8(e,t){let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a);return(b8(n,r)*(1-o)+b8(n+1,r)*o)*(1-s)+(b8(n,r+1)*(1-o)+b8(n+1,r+1)*o)*s}function S8(e){e.computeVertexNormals();let t=e.attributes.position.array,n=e.attributes.normal.array,r=/* @__PURE__ */ new Map;for(let e=0;e<t.length;e+=3){let i=`${t[e].toFixed(3)},${t[e+1].toFixed(3)},${t[e+2].toFixed(3)}`,a=r.get(i)??[0,0,0,[]];for(let t=0;t<3;t++)a[t]+=n[e+t];a[3].push(e),r.set(i,a)}for(let[e,t,i,a]of r.values()){let r=Math.hypot(e,t,i)||1;for(let o of a)n[o]=e/r,n[o+1]=t/r,n[o+2]=i/r}}function C8({J:e,b:t}){return e.forme.map(n=>n.livelli.map(([n,r,i])=>{let a=new Uint16Array(t,n,r*5),o=new Uint16Array(t,n+r*10,i).slice(),s=new Float32Array(r*3),c=new Float32Array(r*2),l=new li;for(let t=0;t<r;t++){for(let n=0;n<3;n++)s[t*3+n]=(a[t*5+n]/65535-.5)*2*e.estensione;for(let e=0;e<2;e++)c[t*2+e]=a[t*5+3+e]/65535}return l.setAttribute(`position`,new br(s,3)),l.setAttribute(`uv`,new br(c,2)),l.setIndex(new br(o,1)),S8(l),l}))}function w8(e,{direzioni:t,tinte:n}){let r=e.paesaggio.U,i=new Ts({color:0xffffff,roughness:.92,metalness:0,envMapIntensity:.55});i.shadowSide=1,i.defines={USE_UV:``},i.onBeforeCompile=e=>{a2(e),Object.assign(e.uniforms,{uRoccia:r.uRoccia,uRumore:r.uRumore,uGneiss:{value:b5()},uNeve:{value:wy()},uNeveFine:e2,uDirezioni:{value:t},uTinte:{value:n}}),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec3 suolo, curva; varying vec3 vM, vL, vPiano, vTonda; varying float vSu; varying mat3 vG;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
        mat4 MM=modelMatrix*instanceMatrix; float gr_=length(MM[0].xyz); vG=mat3(MM)/gr_; vec3 dove_=MM[3].xyz; vTonda=vG*normal;
        vM=(MM*vec4(position,1.)).xyz; vL=position*gr_+fract(dove_*.137)*17.;                 // gli strati della trama seguono quelli scolpiti
        vPiano=normalize(vec3(-suolo.x,1.,-suolo.y)); { vec2 q_=vM.xz-dove_.xz; vSu=(vM.y-suolo.z-dot(suolo.xy,q_)-dot(curva,vec3(q_*q_,q_.x*q_.y)))*vPiano.y; }`).replace(`#include <shadowmap_vertex>`,`#if defined(USE_SHADOWMAP)
worldPosition.xyz+=normalize(vG*normal)*.08;
#endif
#include <shadowmap_vertex>`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform sampler2D uDirezioni, uTinte; varying vec3 vM, vL, vPiano, vTonda; varying float vSu; varying mat3 vG;
${f5}
${x5}
${Ty}
${o2}`).replace(`#include <color_fragment>`,`#include <color_fragment>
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
        float bordo_=1.-abs(tin.y*2.-1.), briciole=(r3.g-.5)*.7+ruvido*.8+(texture2D(uRumore,vM.xz/.43+vM.y*.7).a-.5)*.7*presso, nv=smoothstep(.40,.60,tin.y+briciole*bordo_);
        nv=max(nv,smoothstep(.80,.93,nw.y*.86+ruvido*.55+(rr.a-.5)*.22)*.94); nv=max(nv,smoothstep(.70,.84,s2.x*.42+max(0.,nw.y)*.66+(r3.a-.5)*.30)*.9*smoothstep(.22,.55,nw.y));
        nv=max(nv,smoothstep(.86,1.,nw.y*.7+.12*max(0.,dot(nw.xz,vec2(-.8,.6)))+ruvido*.8+uFresca.x*.62)*step(.004,uFresca.x));
        vec2 pf_=abs(nw.y)>.62?vM.xz:abs(nw.x)>abs(nw.z)?vM.zy:vM.xy; vec4 f1_=texture2D(uRumore,pf_/2.7), f2_=texture2D(uRumore,pf_/.47); float su=vSu+(f1_.g-.5)*.20+(f1_.a-.5)*.10+(f2_.a-.5)*.09*presso, sale=(1.-smoothstep(.0,.05,su-.20*max(0.,dot(normalize(vec3(nw.x,.001,nw.z)),vec3(-.8,0.,.6)))));   // il vento l'accumula da una parte; il bordo e' sottile, non una tenda
        vec3 cNeve, nNeve=neveSopra(vM,normalize(mix(mix(nw,normalize(vTonda),.65)+vec3(0.,.2,0.),normalize(vPiano)+nw*.30,sale)),lon,cNeve); nv=max(nv,sale);
        float umido=(1.-nv)*smoothstep(.02,.35,tin.y), ombra_=mix(tin.x,1.,max(max(sale,nv*.45),mezza*.55));
        diffuseColor.rgb=mix(sasso_*(1.-.35*umido)*mix(.72,1.,ombra_)*mix(.7,1.,smoothstep(.0,.7,vSu)),cNeve*mix(.84,1.,ombra_),nv); float posata=nv;`).replace(`#include <normal_fragment_maps>`,`normal=normalize((viewMatrix*vec4(mix(normalize(nw+vG*(dn*1.3+d2*.6+d3.zyx*vec3(-1.,1.,1.)*1.2)),nNeve,nv),0.)).xyz);`).replace(`#include <aomap_fragment>`,`reflectedLight.indirectDiffuse*=mix(.34,1.,ombra_); reflectedLight.indirectSpecular*=ombra_*.8; reflectedLight.directDiffuse*=mix(.8,1.,ombra_);`)};let a=i.onBeforeCompile;return i.onBeforeCompile=e=>{a(e),e.fragmentShader=e.fragmentShader.replace(`#include <opaque_fragment>`,s2(`posata`,`vM`,`lon`)+`#include <opaque_fragment>`)},i.customProgramCacheKey=()=>`rocce`,i}function T8(e,t,n,r){let i=C8(t),a=t.materiale??=w8(e,t);return a.userData.insieme=[0,0],[0,1,2].flatMap(t=>n.map(n=>{let o=r[t],s=i[n][t],c=new eo(s,a,o);return s.setAttribute(`suolo`,new ya(new Float32Array(o*3),3).setUsage(b)),s.setAttribute(`curva`,new ya(new Float32Array(o*3),3).setUsage(b)),c.instanceMatrix.setUsage(b),c.count=0,c.visible=!1,c.castShadow=t<2,c.receiveShadow=!0,e.scena.add(c8([c],{largo:1.3,piu:.8,ordina:!0})[0]),c}))}const E8={affiora(e,t){let n=this.affioraPiano(e,t),r;for(;!(r=n.next()).done;);return r.value},*affioraPiano(e,t){let n=t*4096+e,r=this.affioraPer.get(n);if(r)return r;let i=this.ap,a=[],o=6.4,s=e*80,c=t*80,l={},u=(e,t)=>i.altezza(e,t);for(let e=Math.floor(c/o);e*o<c+80;e++,yield)for(let t=Math.floor(s/o);t*o<s+80;t++){let n=(t+.15+.7*b8(t+13,e+5))*o,r=(e+.15+.7*b8(e+41,t+3))*o;if(n<s||r<c||n>=s+80||r>=c+80)continue;let d=Math.round((n-this.x0)/this.p),f=Math.round((r-this.z0)/this.p);if(d<3||f<3||d>=this.w-3||f>=this.h-3)continue;let p=0;for(let e=-2;e<=2;e+=2)for(let t=-2;t<=2;t+=2)p+=this.roc[(f+e)*this.w+d+t]/2295;let m=this.prato[f*this.w+d],h=b8(t+7,e+91);if(m||p<.05&&h>.3)continue;let g=u(n,r),_=u(n+4,r),v=u(n-4,r),y=u(n,r+4),b=u(n,r-4),x=(_-v)/8,S=(y-b)/8,C=Math.hypot(x,S),w=g-(_+v+y+b)/4,T=y8(.34,.62,x8(n/37+5,r/37+2));if(h>(.95*y8(.18,.6,p)+.25*p)*(.62+.38*T)*y8(.12,.45,C+w*.5)+.34*y8(.62,.95,C)*T+.26*y8(.35,.9,w)*T)continue;let E=1.5+2.6*b8(t+17,e+2)**1.6*(.35+.65*y8(.15,.7,p))+.9*y8(.8,1.4,C),D=E*1.45;if(i.piste.vicina(n,r,l),l.margine>-D-3.5||this.riva(n,r)<D+8)continue;let O=!i.paese?.occupato(n,r);for(let e=0;e<8&&O;e++){let t=n+Math.cos(e*.785)*D,a=r+Math.sin(e*.785)*D;(i.celleStrada?.has(Math.floor(t/4)*8192+Math.floor(a/4))||i.paese?.occupato(t,a))&&(O=!1)}if(!O||i.M.rifugi.some(e=>Math.hypot(e.p[0]-n,e.p[1]-r)<30+D)||i.impianti.some(e=>{let t=n-e.valle[0],i=r-e.valle[1],a=t*e.ux+i*e.uz;return a>-40&&a<e.L+40&&Math.abs(t*e.uz-i*e.ux)<9+D})||this.spazi?.some(([e,t,i])=>Math.hypot(e-n,t-r)<i+D+2)||this.acquaVicina(n,r,D+1)||a.some((e,t)=>t%13==0&&Math.hypot(a[t]-n,a[t+2]-r)<(a[t+3]+E)*.62))continue;let ee=0;for(let e=0;e<6;e++){let t=Math.cos(e*1.047)*E,i=Math.sin(e*1.047)*E;ee=Math.max(ee,g+x*t+S*i-u(n+t,r+i))}if(ee>E*.75)continue;let k=C>.6?b8(t+3,e+77)<(C>1.05?.97:.88)?0:1:w>.45&&b8(t+3,e+77)<.5?1:2,te=[.95,.32,.42][k],A=E*.95,ne=(u(n+A,r)+u(n-A,r)-2*g)/(2*A*A),re=(u(n,r+A)+u(n,r-A)-2*g)/(2*A*A),ie=(u(n+A,r+A)+u(n-A,r-A)-u(n+A,r-A)-u(n-A,r+A))/(4*A*A);a.push(n,g-Math.max(0,ee-E*.12)*.75,r,E,Math.atan2(-x,-S)+(b8(t+29,e)-.5)*(C>.35?.7:5),Math.max(-.4,Math.min(.5,Math.atan(C)-Math.atan(te))),k,x,S,g,ne,re,ie)}return r=new Float32Array(a),this.affioraPer.set(n,r),r},acquaVicina(e,t,n){for(let r=Math.floor((t-n)/80);r<=Math.floor((t+n)/80);r++)for(let i=Math.floor((e-n)/80);i<=Math.floor((e+n)/80);i++)for(let a of this.greti().get(r*4096+i)??[])if(Math.hypot(a[0]-e,a[1]-t)<n+a[2])return!0;return!1},aggiornaAffioramenti(e,t,n){if(!this.scogli)return;let r=Ey.affioramenti,i=Ey.massiVicini,a=this.giroPietre;if(a.x>1e8&&(a.lavoro=null),n||Math.hypot(e-a.x,t-a.z)>18){a.x=e,a.z=t,a.rifai=!0,a.coda=[];let n=Math.ceil(r/80),i=Math.floor(e/80),o=Math.floor(t/80);for(let s=o-n;s<=o+n;s++)for(let o=i-n;o<=i+n;o++){let n=Math.hypot((o+.5)*80-e,(s+.5)*80-t);n<r+57&&!this.affioraPer.has(s*4096+o)&&a.coda.push([n,o,s])}a.coda.sort((e,t)=>t[0]-e[0])}let o=performance.now(),s=0;for(;(a.lavoro||a.coda.length)&&(n?a.lavoro||a.coda.at(-1)[0]<420:performance.now()-o<1.2);){if(!a.lavoro){let[,e,t]=a.coda.pop();a.lavoro=this.affioraPiano(e,t)}a.lavoro.next().done&&(a.lavoro=null,s++)}if(s&&(a.nuovi+=s),!a.rifai&&!(a.nuovi&&(!a.coda.length&&!a.lavoro||a.nuovi>60)))return;a.rifai=!1,a.nuovi=0;let c=/* @__PURE__ */ new Uint16Array(9),l=new sn;for(let n=Math.floor((t-r)/80);n<=Math.floor((t+r)/80);n++)for(let a=Math.floor((e-r)/80);a<=Math.floor((e+r)/80);a++){let o=this.affioraPer.get(n*4096+a);if(o)for(let n=0;n<o.length;n+=13){let a=Math.hypot(o[n]-e,o[n+2]-t)-o[n+3];if(a>r)continue;let s=(a<i*.28?0:a<i*1.15?1:2)*3+o[n+6];for(;s<9&&c[s]>=this.scogli[s].instanceMatrix.count;)s+=3;if(s>8)continue;let u=this.scogli[s];_8(o,n,l),u.geometry.attributes.suolo.setXYZ(c[s],o[n+7],o[n+8],o[n+9]),u.geometry.attributes.curva.setXYZ(c[s],o[n+10],o[n+11],o[n+12]),u.setMatrixAt(c[s]++,l.matrix)}}this.scogli.forEach((e,t)=>{e.count=c[t],e.visible=c[t]>0,e.instanceMatrix.needsUpdate=e.geometry.attributes.suolo.needsUpdate=e.geometry.attributes.curva.needsUpdate=!0})}},ex=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},tx=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)};function nx(e,t){let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a);return(tx(n,r)*(1-o)+tx(n+1,r)*o)*(1-s)+(tx(n,r+1)*(1-o)+tx(n+1,r+1)*o)*s}const rx={massi(){let e=S5(this.ap,{piano:!0});e.userData.insieme=[0,0],this.D?.rocce?(this.gruppi=T8(this.ap,this.D.rocce,[0,1,2],[40,200,380]),this.scogli=T8(this.ap,this.D.rocce,[3,4,5],[36,170,420])):this.gruppi=[Ey.massiFacce,3,1].flatMap(t=>[[11,.78],[23,.92],[37,1.12]].map(([n,r])=>{let i=g5(n,t,r),a=t>3?40:t>1?200:380,o=new eo(i,e,a);return i.setAttribute(`suolo`,new ya(new Float32Array(a*3),3).setUsage(b)),o.instanceMatrix.setUsage(b),o.count=0,o.castShadow=t>1,o.receiveShadow=!0,o.frustumCulled=!1,this.ap.scena.add(o),o}))},semina(e,t){let n=t*4096+e,r=this.massiPer.get(n);if(r)return r;let i=this.ap,a=[],o=4.6,s=e*80,c=t*80,l={};for(let e=Math.floor(c/o);e*o<c+80;e++)for(let t=Math.floor(s/o);t*o<s+80;t++){let n=(t+tx(t+3,e))*o,r=(e+tx(e+29,t))*o;if(n<s||r<c||n>=s+80||r>=c+80)continue;let u=Math.round((n-this.x0)/this.p),d=Math.round((r-this.z0)/this.p);if(u<1||d<1||u>=this.w-1||d>=this.h-1)continue;let f=this.roc[d*this.w+u]/255,p=this.pietrisco[d*this.w+u]/255,m=tx(t+71,e+13),h=ex(.42,.68,nx(n/31+11,r/31));if(m>=f*(.12+.4*h)+p*.55*h+.0016*h||(i.piste.vicina(n,r,l),l.margine>-6||i.paese?.occupato(n,r)||i.celleStrada?.has(Math.floor(n/4)*8192+Math.floor(r/4))||this.riva(n,r)<9)||i.M.rifugi.some(e=>Math.hypot(e.p[0]-n,e.p[1]-r)<26)||i.impianti.some(e=>{let t=n-e.valle[0],i=r-e.valle[1],a=t*e.ux+i*e.uz;return a>-34&&a<e.L+34&&Math.abs(t*e.uz-i*e.ux)<8}))continue;let g=.45+tx(t,e+57)**3*(1.1+f*2.3);a.push(n,i.altezza(n,r)-g*.3,r,g,tx(t+8,e)*6.283,(tx(t,e+8)-.5)*.5,Math.floor(tx(t+5,e+23)*3))}for(let[e,t,r,o,u]of this.greti().get(n)??[]){let n=tx(e,t),d=(tx(t,e)-.5)*1.5*r,f=e+o*d,p=t+u*d;if(n>.6||f<s||p<c||f>=s+80||p>=c+80||(i.piste.vicina(f,p,l),l.margine>-3||i.paese?.occupato(f,p)||this.riva(f,p)<9))continue;let m=.22+.5*n*n*2.4;a.push(f,i.altezza(f,p)-m*.2,p,m,n*37,.2*(n-.3),Math.floor(n*97)%3)}return r=new Float32Array(a),this.massiPer.set(n,r),r},greti(){if(this.grete)return this.grete;let e=this.grete=/* @__PURE__ */ new Map;for(let t of this.D.J.torrenti)for(let n=0;n+1<t.length;n++){let[r,i,a]=t[n],[o,s,c]=t[n+1],l=Math.hypot(o-r,s-i)||1,u=Math.ceil(l/1.3);for(let t=0;t<u;t++){let n=t/u,d=r+(o-r)*n,f=i+(s-i)*n,p=Math.floor(f/80)*4096+Math.floor(d/80);if(this.inStazione?.(d,f))continue;let m=e.get(p);m||e.set(p,m=[]),m.push([d,f,a+(c-a)*n,-(s-i)/l,(o-r)/l])}}return e},sotto(e,t){let n=Math.round(e[t]*10)*1048576+Math.round(e[t+2]*10),r=this.piani??=/* @__PURE__ */ new Map,i=r.get(n);if(!i){let a=e[t],o=e[t+2],s=Math.max(.7,e[t+3]),c=this.ap;r.size>6e3&&r.clear(),r.set(n,i=[(c.altezza(a+s,o)-c.altezza(a-s,o))/(2*s),(c.altezza(a,o+s)-c.altezza(a,o-s))/(2*s),c.altezza(a,o)])}return i},regolaMassi(){this.daFare=!0,this.giroPietre&&(this.giroPietre.x=1e9)},aggiornaMassi(e,t,n){let r=Ey.massi,i=Ey.massiVicini,a=new sn,o=[0,0,0,0,0,0,0,0,0],s=[];for(let n=Math.floor((t-r)/80);n<=Math.floor((t+r)/80);n++)for(let i=Math.floor((e-r)/80);i<=Math.floor((e+r)/80);i++){let a=Math.hypot((i+.5)*80-e,(n+.5)*80-t);a<r+57&&s.push([a,i,n])}s.sort((e,t)=>e[0]-t[0]);let c=0;this.daFare=!1;for(let[,l,u]of s){if(!n&&!this.massiPer.has(u*4096+l)&&c++){this.daFare=!0;continue}let s=this.semina(l,u);for(let n=0;n<s.length;n+=7){let c=Math.hypot(s[n]-e,s[n+2]-t);if(c>r||s[n+3]<.9&&c>150)continue;let l=s[n+6]+(c<i*Math.min(.6,.14+s[n+3]*.32)&&o[s[n+6]]<40?0:c<i*(.6+s[n+3]*.6)&&o[s[n+6]+3]<200?3:6),u=this.gruppi[l];if(o[l]>=u.instanceMatrix.count)continue;let[d,f,p]=this.sotto(s,n);g8(s,n,d,f,a),u.geometry.attributes.suolo.setXYZ(o[l],d,f,p),u.setMatrixAt(o[l]++,a.matrix)}}this.gruppi.forEach((e,t)=>{e.count=o[t],e.visible=o[t]>0,e.instanceMatrix.needsUpdate=e.geometry.attributes.suolo.needsUpdate=!0})},aggiornaPiedi(e,t){let n=this.piedi??=/* @__PURE__ */ new Map,r=!1;for(let i=Math.floor(t/80)-1;i<=Math.floor(t/80)+1;i++)for(let t=Math.floor(e/80)-1;t<=Math.floor(e/80)+1;t++){let e=i*4096+t,a=this.massiPer.get(e);if(!a||n.has(e)||r)continue;let o=[];for(let e=0;e<a.length;e+=7){let t=a[e+3];t>.55&&o.push({x:a[e],z:a[e+2],r:.25*t,alto:Math.min(.55,.2*t),largo:.68+1.42*t,chiuso:!0})}o.sort((e,t)=>t.r-e.r),o.length=Math.min(o.length,26);let s=o.length?gb(this.ap,o):[];n.set(e,s);for(let e of s)this.ap.scena.add(e);r=o.length>0}for(let[r,i]of n){let a=(r%4096+6144)%4096-2048,o=Math.round((r-a)/4096);if(Math.hypot((a+.5)*80-e,(o+.5)*80-t)>260){for(let e of i)e.removeFromParent(),e.geometry.dispose();n.delete(r)}}return r},urto(e,t){if(Math.abs(e-this.centro[0])<110&&Math.abs(t-this.centro[1])<90&&this.riva(e,t)<1)return this.centro;if(this.ap.aPiedi)return null;let n=this.sagome?.dentro(e,t);return n?n.l<1?[n.x,n.z]:[e-n.nx,t-n.nz]:null}},ix=.106,ax=.006,ox=[.55,1.05],sx=Math.PI*2,{sin:cx,cos:lx}=Math;function ux(){let e=[];function t(t,n,r){let i=t.attributes.position,a=new Float32Array(i.count*3),o=new I(r);for(let e=0;e<i.count;e++)o.toArray(a,e*3);return t.deleteAttribute(`uv`),t.setAttribute(`color`,new br(a,3)),e.push(o6(t,n)),t}function n(e,n,r=!1){let i=[0];for(let e=1;e<=16;e++)!r&&(e===1||e===10)?i.push(e-.085,e,e+.085):i.push(e);let a=i.length-1,o=t(new ms(e.map(([e,t])=>new M(e,t)),a),r?`opacoD`:`asse`,n),{position:s,color:c}=o.attributes;for(let t=0;t<s.count;t++){let n=i[Math.floor(t/e.length)],[a,o,l]=e[t%e.length],u=r?0:n===1?ue.smoothstep(o,.59,1):n===10?ue.smoothstep(.6-o,0,.48):0,d=n*sx/16+u*.009*cx(22*o),f=a*(1+.044*cx(3*d)+.024*lx(7*d)-.055*u),p=f*cx(d),m=f*lx(d),h=(.19*p+.046*m+.042*a*lx(5*d))*ue.smoothstep(o,1.07,1.11);s.setXYZ(t,p+(r?-.012:0),o+h,m);let g=l*(1-.8*u)*(r?1:1+.13*lx(3*d+.4)+.19*cx(7*d-o*.2));c.setXYZ(t,c.getX(t)*g,c.getY(t)*g,c.getZ(t)*g)}let l=[],u=e.length,d=t=>e[t%u][0]===0?t%u:t;for(let e=0;e<o.index.count;e+=3){let t=d(o.index.getX(e)),n=d(o.index.getX(e+1)),r=d(o.index.getX(e+2));t!==n&&n!==r&&t!==r&&l.push(t,n,r)}o.setIndex(l),o.computeVertexNormals();let f=o.attributes.normal;for(let t=0;t<e.length;t++){let n=t+a*e.length,r=new P().fromBufferAttribute(f,t).add(new P().fromBufferAttribute(f,n)).normalize();f.setXYZ(t,r.x,r.y,r.z),f.setXYZ(n,r.x,r.y,r.z)}}n([[.085,-.24,.33],[.084,.032,.56],[.081,.14,.96],[.077,.5,.98],[.077,.55,.5],[.076,.59,.93],[.071,1,1],[.071,1.05,.58],[.07,1.1,.97],[.069,1.118,.97],[.063,1.125,1.4],[0,1.125,1.18]],8413513),n([[0,1.111,.49],[.071,1.111,.56],[.082,1.124,.78],[.077,1.147,.96],[.058,1.162,1],[.033,1.169,.99],[0,1.172,1]],0xe7f0ff,!0);for(let e of ox){let n=e<1?.083:.077;t(new ms([[n-.015,-.018],[n-.003,-.018],[n,-.015],[n,.015],[n-.003,.018],[n-.015,.018]].map(([t,n])=>new M(t,e+n)),14),`metalloD`,8423049);let r=e+.02-ax;t(new _o(.009,.013,.025,8).rotateX(Math.PI/2).translate(0,r,.071),`metalloD`,5529189),t(new gs(.025,.005,6,12).rotateY(Math.PI/2).translate(0,r,ix),`metalloD`,0xb9c2c9),t(new _o(.016,.016,.005,10).rotateX(Math.PI/2).translate(0,r,-n),`metalloD`,5068381),t(new _o(.011,.011,.011,6).rotateX(Math.PI/2).translate(0,r,-n-.006),`metalloD`,0x99a3aa),t(new _o(.006,.005,.006,8).rotateX(Math.PI/2).translate(0,r,-n-.013),`metalloD`,6450804)}return S1(e)}function dx(){let e=new _o(.07,.085,1.25,5).translate(0,.5,0),{position:t,normal:n}=e.attributes,r=new L(new Float32Array(t.count*3),3),i=new I(0xe7f0ff),a=new I(6112563);for(let e=0;e<t.count;e++){let o=n.getY(e)>.9?i:a;r.setXYZ(e,o.r,o.g,o.b),o===i&&!t.getX(e)&&!t.getZ(e)&&t.setY(e,1.172)}return e.setAttribute(`color`,r),e}function fx(e,t){let n=[],r=t.length;for(let i=0;i<r;i++){let a=t[i],o=t[(i+1)%r];if(n.push(a),!a||!o)continue;let s,c=.4;for(let t=1;t<8;t++){let n=a.clone().lerp(o,t/8),r=e.altezza(n.x,n.z);r-n.y>c&&(c=r-n.y,s=n.setY(r))}s&&e.piste.vicina(s.x,s.z).margine<-2&&n.push(s)}return n}function px(e){let t=e.length;return e.map((n,r)=>{if(!n)return null;let i=e[(r+t-1)%t]||n,a=e[(r+1)%t]||n,o=Math.atan2(i.z-a.z,a.x-i.x),s=new it().makeRotationY(o).setPosition(n);return s.scale(new P(1+.085*cx(3.41*r),1,1)),{p:n,matrice:s,anello:new P(0,0,ix).applyMatrix4(s),verso:new P(cx(o),0,lx(o)),vicino:!1}})}function mx(e){let t=[],n=[],r=[],i=[],a=[],o=[],s=new I,c=new P,l=new P,u=new P;for(let d=0;d<e.length;d++){let f=e[d],p=e[(d+1)%e.length];if(!f||!p)continue;let m=p.anello.clone().sub(f.anello),h=Math.hypot(m.x,m.z),g=Math.min(.12,h*h*(.00188+28e-5*cx(d*7))),_=new P(-m.z/h,0,m.x/h),v=new P,y=t.length/3,b=a.length/3;for(let e of ox){function o(t){return u.copy(f.anello).addScaledVector(m,t),u.y+=e-4*g*t*(1-t),u}for(let e=0;e<4;e++)o(e/4).toArray(a,a.length),o((e+1)/4).toArray(a,a.length);let d=t.length/3;function b(e,a,h){o(e);let b=e===0?f.verso:e===1?p.verso:_;b===_?(l.copy(m),l.y+=4*g*(2*e-1),v.crossVectors(_,l).normalize()):v.set(0,1,0),s.setHex(h);let x=t.length/3;for(let e=0;e<6;e++){let o=sx*e/6;if(c.copy(v).multiplyScalar(lx(o)).addScaledVector(b,cx(o)),n.push(c.x,c.y,c.z),t.push(u.x+a*c.x,u.y+a*c.y,u.z+a*c.z),r.push(s.r,s.g,s.b),y||x===d)continue;let l=x+e,f=x+(e+1)%6;i.push(l-6,f-6,l,l,f-6,f)}}let x=5328714;b(0,ax,x);let S=[[.039,.006,x],[.042,.01,9476253],[.048,.01,6055016],[.052,.009,8225930],[.084,.01,0xb0b8bd],[.087,.006,x]];for(let[e,t,n]of S)b(e/h,t,n);for(let e=1;e<8;e++)b(e/8,ax,x);for(let e=S.length-1;e>=0;e--){let[t,n,r]=S[e];b(1-t/h,n,r)}b(1,ax,x)}o.push({a:f,b:p,inizio:y,da:b,aLinea:a.length/3})}let d=new li,f=new li;d.setAttribute(`position`,new L(t,3)),d.setAttribute(`normal`,new br(Int16Array.from(n,e=>Math.round(e*32767)),3,!0)),d.setAttribute(`color`,new br(Uint8Array.from(r,e=>Math.round(e*255)),3,!0)),d.setIndex(new br(new Uint16Array(i.length*o.length),1)),f.setAttribute(`position`,new L(a,3)),f.setIndex(Array.from({length:a.length/3},(e,t)=>t));let p=new Uint16Array(i);for(let e of[d,f])e.index.setUsage(b),e.computeBoundingSphere();function m(e,t){e.setDrawRange(0,t),e.index.clearUpdateRanges(),t&&(e.index.addUpdateRange(0,t),e.index.needsUpdate=!0)}return{tubi:d,segni:f,seleziona:function(){let e=0,t=0;for(let n of o)if(n.a.vicino||n.b.vicino)for(let t=0;t<p.length;t++)d.index.array[e++]=n.inizio+p[t];else for(let e=n.da;e<n.aLinea;e++)f.index.array[t++]=e;m(d,e),m(f,t)}}}function hx(e,t){let n=px(fx(e,t)),r=n.filter(Boolean),{tubi:i,segni:a,seleziona:o}=mx(n),s=new vi,c=r.length,l=new P,u=new eo(dx(),new Ts({vertexColors:!0,roughness:.9}),c),d=new eo(ux(),c6(),c),f=new ha(i,new Ts({vertexColors:!0,metalness:.48,roughness:.42})),p=new mo(a,new to({color:3812386}));u.castShadow=d.castShadow=d.receiveShadow=f.receiveShadow=!0,s.name=`Recinto Rinneralm`,s.add(u,d,f,p);let m=new Er().setFromPoints(r.map(e=>e.p));m.radius+=1.4,u.boundingSphere=d.boundingSphere=m;let h=-1;function g(e){let t=e*e,n=h<0;for(let e of r){let r=l.distanceToSquared(e.p)<t*(e.vicino?1.16:1);r!==e.vicino&&(n=!0,e.vicino=r)}if(n){u.count=d.count=0;for(let e of r){let t=e.vicino?d:u;t.setMatrixAt(t.count++,e.matrice)}h=d.count,u.instanceMatrix.needsUpdate=d.instanceMatrix.needsUpdate=!0,u.visible=u.count>0,d.visible=h>0,o(),f.visible=i.drawRange.count>0,p.visible=a.drawRange.count>0}}return g(0),s.update=e=>{l.setFromMatrixPosition(e.matrixWorld);let t=(10+3*t_.ora.dettaglio)*e.zoom;!h&&l.distanceToSquared(m.center)>(m.radius+t)**2||g(t)},s}const gx=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)},_x=.72,vx=`
          if(uInsieme>.5){ // l'acqua appena mossa stende il riflesso in verticale: cinque altezze attorno a quella dello specchio fermo
            vec3 vW=geometryViewDir*mat3(viewMatrix), nS=normalize(mix(vec3(0.,1.,0.),geometryNormal*mat3(viewMatrix),.30)), rW=reflect(-vW,nS); float alto=abs(rW.y)/max(length(rW.xz),.01), gira=atan(rW.z,rW.x)/6.2831853, c=0.; vec3 mo=vec3(0.);
            for(int i=0;i<5;i++){ float h=max(.004,alto+(float(i)-1.6)*(.020+.10*alto)); vec4 m=textureLod(uSpecchio,vec2(gira,min(h/${_x},.985)),0.); float k=smoothstep(.10,.28,m.a)*step(h,${_x}); if(k<=0.) continue;
              vec3 n=vec3(m.g*2.-1.,0.,m.b*2.-1.); n.y=sqrt(max(.02,1.-dot(n.xz,n.xz))); vec3 al=mix(vec3(.030,.040,.032),vec3(.80,.83,.88),m.r), T=exp(-exp2((m.a-.3)/.7*9.5)*62.*(uRay+uAria.x));
              mo+=k*(al*RECIPROCAL_PI*(directionalLights[0].color*max(0.,dot(n,uSoleV))*.92+luceCielo(n,1.))*T+cieloVerso(normalize(vec3(rW.x,.05,rW.z)))*(1.-T)); c+=k; }
            radiance=radiance*(1.-c*.2)+mo*.2; }`,yx={specchio(){let t=this.quotaFuori(),[n,r]=this.centro,a=this.livello,o=/* @__PURE__ */ new Uint8Array(98304);for(let e=0;e<512;e++){let i=e/512*2*Math.PI,s=Math.cos(i),c=Math.sin(i),l=0;for(let i=130;i<45e3&&l<48;i*=1.03){let u=n+s*i,d=r+c*i,f=Math.max(Math.abs(u),Math.abs(d))<12e3?Math.max(0,this.ap.coperto(u,d)):0,p=t(u,d)+(f>.5?16:0)-i*i/127e5,m=Math.min(48,Math.ceil((p-a)/i/_x*48));if(m<=l)continue;let h=Math.max(12,i*.02),g=(t(u-h,d)-t(u+h,d))/(2*h),_=(t(u,d-h)-t(u,d+h))/(2*h),v=Math.hypot(g,1,_),y=Math.hypot(g,_),b=[(1-.92*Math.min(1,f))*(1-.8*Math.min(1,Math.max(0,(y-.75)/.5)))*255,(g/v*.5+.5)*255,(_/v*.5+.5)*255,(.3+.7*Math.min(1,Math.log2(i/62)/9.5))*255];for(;l<m;l++)o.set(b,(l*512+e)*4)}}let c=new va(o,512,48,s);return c.wrapS=e,c.magFilter=c.minFilter=i,c.needsUpdate=!0,c},lago(){let e=this.contorno,[t,n]=this.centro,r=[-2.5,0,2.5,5.5,10,18,30],i=e.length,a=[],o=[],s=[];for(let i of r)for(let[r,s]of e){let e=Math.hypot(t-r,n-s)||1,c=Math.min(.96,i/e);a.push(r+(t-r)*c,this.livello,s+(n-s)*c),o.push(i)}a.push(t,this.livello,n),o.push(45);for(let e=0;e+1<r.length;e++)for(let t=0;t<i;t++){let n=e*i+t,r=e*i+(t+1)%i,a=n+i,o=r+i;s.push(n,a,r,r,a,o)}for(let e=0;e<i;e++)s.push((r.length-1)*i+e,a.length/3-1,(r.length-1)*i+(e+1)%i);let c=new li;c.setAttribute(`position`,new L(a,3)),c.setAttribute(`riva`,new L(o,1)),c.setAttribute(`normal`,new L(a.map((e,t)=>+(t%3==1)),3)),c.setIndex(s);let l=new Ts({color:new I(.006,.034,.042),roughness:.06,metalness:0,envMapIntensity:1,side:2});l.userData.insieme=[0,0];let u={value:this.specchio()};l.onBeforeCompile=e=>{e.uniforms.uSpecchio=u,e.uniforms.uRumore=this.U.uRumore,e.uniforms.uTempo=this.U.uTempo,e.uniforms.uNeve={value:wy()},e.uniforms.uNeveFine=e2,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float riva; varying float vR; varying vec3 vM;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vR=riva; vM=position;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform sampler2D uRumore, uSpecchio; uniform float uTempo; varying float vR; varying vec3 vM;`+Ty).replace(`#include <lights_fragment_maps>`,`#include <lights_fragment_maps>`+vx).replace(`#include <color_fragment>`,`#include <color_fragment>
          vec4 r1=texture2D(uRumore,vM.xz/61.), r2=texture2D(uRumore,vM.xz/15.);
          float ghiaccio=smoothstep(9.5,5.5,vR+(r1.r-.5)*16.+(r2.g-.5)*4.), orlo=smoothstep(3.4,1.6,vR+(r2.r-.5)*5.);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.40,.49)*(.85+.3*r2.b),ghiaccio);
          // sul ghiaccio: neve portata dal vento a lingue, e le crepe chiare che corrono da una sponda all'altra
          vec2 ce=(texture2D(uRumore,vM.xz/83.+.4).rg-.5)*.5+(r2.ba-.5)*.10; float c1=abs(fract(dot(vM.xz,vec2(.031,.017))+ce.x)-.5), c2=abs(fract(dot(vM.xz,vec2(-.013,.037))+ce.y)-.5);
          float crepa=(1.-smoothstep(.002,.010,min(c1,c2)))*ghiaccio;
          float lingue=smoothstep(.50,.62,texture2D(uRumore,vec2(dot(vM.xz,vec2(.8,-.6))/90.,dot(vM.xz,vec2(.6,.8))/26.)).g+(r2.r-.5)*.25)*ghiaccio;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.74,.80),crepa*.55);
          orlo=max(orlo,lingue*.92);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.85,.93),orlo);`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
roughnessFactor=mix(mix(roughnessFactor,.32,ghiaccio),.9,orlo);`).replace(`#include <normal_fragment_maps>`,`
          { vec2 w=(texture2D(uRumore,vM.xz/17.+uTempo*vec2(.011,.008)).rg+texture2D(uRumore,vM.xz/7.-uTempo*vec2(.009,.015)).ba-1.)*.050*(1.-ghiaccio);
            w-=neveTrama(vM.xz,13.,0.)*.35*orlo; normal=normalize(normal+(viewMatrix*vec4(w.x,0.,w.y,0.)).xyz); }`)};let d=new ha(c,l);d.receiveShadow=!0,this.ap.scena.add(d);let f=[];for(let r=0;r<i;r++){let[i,a]=e[r],o=Math.hypot(i-t,a-n)||1,s=i+(i-t)/o*4.2,c=a+(a-n)/o*4.2;f.push(this.ap.piste.vicina(s,c).margine<-2?new P(s,this.ap.altezza(s,c),c):null)}this.ap.scena.add(hx(this.ap,f))},inStazione(e,t){return e>178&&e<275&&t>-1338&&t<-1215||(this.partenze??=this.ap.impianti.flatMap(e=>e.annessi.filter(e=>e.D.tipo===`partenza`).map(t=>[t.x,t.z,-e.ux,-e.uz])),this.partenze.some(([n,r,i,a])=>{let o=e-n,s=t-r,c=o*i+s*a;return Math.abs(o*a-s*i)<44&&c>-12&&c<34}))},torrenti(){let e=this.ap,t=(t,n)=>t>e.min[0]&&t<e.max[0]&&n>e.min[1]&&n<e.max[1],n=/* @__PURE__ */ new Map;for(let r of this.D.J.torrenti){let i=[];for(let e=0;e+1<r.length;e++){let[t,n,a]=r[e],[o,s,c]=r[e+1],l=Math.max(1,Math.ceil(Math.hypot(o-t,s-n)/4.5));for(let e=0;e<l;e++)i.push([t+(o-t)*e/l,n+(s-n)*e/l,a+(c-a)*e/l])}i.push(r[r.length-1]);let a=gx(r[0][0],r[0][1])*500,o=null;for(let r=0;r<i.length;r++){let[s,c,l]=i[r],u=i[Math.max(0,r-1)],d=i[Math.min(i.length-1,r+1)],f=Math.hypot(d[0]-u[0],d[1]-u[1])||1,p=-(d[1]-u[1])/f,m=(d[0]-u[0])/f;a+=r?Math.hypot(s-i[r-1][0],c-i[r-1][1]):0;let h=t(s,c),g=!h||!this.inStazione(s,c)&&e.piste.vicina(s,c).margine<-1.5&&!e.paese?.occupato(s,c)&&this.riva(s,c)>6,_=[];for(let t of[-1,0,1]){let n=s+p*t*l*1.5,r=c+m*t*l*1.5;_.push(n,h?e.altezza(n,r)+(t?.22:.12):this.quotaLontana(n,r)+.8,r)}let v=Math.floor(s/900)*4096+Math.floor(c/900),y=n.get(v);if(y||n.set(v,y={pos:[],dat:[],ver:[],idx:[]}),o&&(g||o.libero)){let e=y.pos.length/3;y.pos.push(...o.qui,..._);for(let[e,t]of[[o.lun,o.libero],[a,g]])for(let n of[-1,0,1])y.dat.push(n,e,t?1+l*1.5:0);for(let e=0;e<6;e++)y.ver.push(p,m);for(let t of[0,1])y.idx.push(e+t,e+3+t,e+t+1,e+t+1,e+3+t,e+4+t)}o={qui:_,lun:a,libero:g}}}let r=new Ts({color:new I(.02,.034,.034),roughness:.16,metalness:0,envMapIntensity:.42,transparent:!0,depthWrite:!1,side:2,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-3});r.userData.insieme=[0,0],r.onBeforeCompile=e=>{e.uniforms.uRumore=this.U.uRumore,e.uniforms.uTempo=this.U.uTempo,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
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
            vec2 w=(texture2D(uRumore,vec2(vC.y/3.4-uTempo*.36,vC.x*largo/1.9)).rg+texture2D(uRumore,vec2(vC.y/1.3-uTempo*.72,vC.x*largo/.7)).ba-1.)*.16*acqua; normal=normalize(normal+(viewMatrix*vec4(w.x,0.,w.y,0.)).xyz); }`)};for(let e of n.values()){if(!e.idx.length)continue;let t=new li;t.setAttribute(`position`,new L(e.pos,3)),t.setAttribute(`corso`,new L(e.dat,3)),t.setAttribute(`verso`,new L(e.ver,2)),t.setIndex(e.idx),t.computeVertexNormals(),t.computeBoundingSphere();let n=t.attributes.normal;for(let e=0;e<n.count;e++)n.getY(e)<0&&n.setXYZ(e,-n.getX(e),-n.getY(e),-n.getZ(e));let i=new ha(t,r);i.renderOrder=1,this.ap.scena.add(i)}}},bx=(e,t,n)=>{let r=Math.sin(e*127.1+t*311.7+n*74.7)*43758.5453;return r-Math.floor(r)};function xx(e,t,n){let r=new Float32Array(e*t);for(let i=0;i<t;i++)for(let t=0;t<e;t++)r[i*e+t]=bx(t,i,n);return(n,i)=>{let a=(n%1+1)%1*e,o=(i%1+1)%1*t,s=a|0,c=o|0,l=a-s,u=o-c,d=l*l*(3-2*l),f=u*u*(3-2*u),p=(s+1)%e,m=(c+1)%t;return(r[c*e+s]*(1-d)+r[c*e+p]*d)*(1-f)+(r[m*e+s]*(1-d)+r[m*e+p]*d)*f}}const Sx=(e,t,n,r)=>{let i=Array.from({length:r},(r,i)=>xx(e<<i,t<<i,n+i*13));return(e,t)=>{let n=0,r=.5,a=0;for(let o of i)n+=r*o(e,t),a+=r,r*=.55;return n/a}};function Cx(t,n){let r=new va(n,t,t,s);return r.wrapS=r.wrapT=e,r.magFilter=i,r.minFilter=a,r.generateMipmaps=!0,Sy(r),r.needsUpdate=!0,r}const wx=e=>Math.max(0,Math.min(255,Math.round(e*255)));function Tx(e=512){let t=[];for(let e=0;e<12;e++)for(let n=0;n<7;n++)t.push([n+.15+.7*bx(n,e,1),e+.15+.7*bx(n,e,2),bx(n,e,3),(bx(n,e,4)-.5)*1.2,(bx(n,e,5)-.5)*1.6]);let n=Sx(4,4,21,3),r=Sx(4,4,57,3),i=Sx(24,24,5,4),a=Sx(11,4,9,4),o=Sx(5,7,31,4),s=new Float32Array(e*e),c=new Float32Array(e*e),l=new Float32Array(e*e);for(let u=0;u<e;u++)for(let d=0;d<e;d++){let f=d/e,p=u/e,m=f*7+(n(f,p)-.5)*2.4,h=p*12+(r(f,p)-.5)*2.2,g=Math.floor(m),_=Math.floor(h),v=1e9,y=1e9,b=null,x=0,S=0;for(let e=-1;e<=1;e++)for(let n=-1;n<=1;n++){let r=g+n,i=_+e,a=t[(i%12+12)%12*7+(r%7+7)%7],o=m-(a[0]+r-(r%7+7)%7),s=(h-(a[1]+i-(i%12+12)%12))*1.25,c=o*o+s*s;c<v?(y=v,v=c,b=a,x=o,S=s):c<y&&(y=c)}let C=Math.min(1,(Math.sqrt(y)-Math.sqrt(v))*3.2),w=1-Math.abs(a(f,p)*2-1),T=Math.max(0,(w-.86)/.14),E=u*e+d;s[E]=.55*(b[2]+b[3]*x*.5+b[4]*S*.5)*Math.min(1,C*1.6)+.2*C+.32*i(f,p)-.22*T,l[E]=Math.max(1-C,T),c[E]=.52+(b[2]-.5)*.26+(i(f,p)-.5)*.38+(o(f,p)-.5)*.45-.17*l[E]}let u=new Uint8Array(e*e*4),d=Sx(5,9,77,4);for(let t=0;t<e;t++)for(let n=0;n<e;n++){let r=t*e+n,i=s[t*e+(n+e-2)%e],a=s[t*e+(n+2)%e],o=s[(t+e-2)%e*e+n],f=s[(t+2)%e*e+n],p=Math.max(0,(o-f)*2.6),m=n/e,h=t/e;u[r*4]=wx(c[r]),u[r*4+1]=wx(.5+(i-a)*1.1),u[r*4+2]=wx(.5+(o-f)*1.1),u[r*4+3]=wx(.5+(d(m,h)-.5)*1.5+Math.min(.32,p)+l[r]*.16-.06)}return Cx(e,u)}function Ex(e=256){let t=[Sx(8,8,101,4),Sx(8,8,202,4),Sx(16,16,303,3),Sx(32,32,404,3)],n=new Uint8Array(e*e*4);for(let r=0;r<e;r++)for(let i=0;i<e;i++)for(let a=0;a<4;a++)n[(r*e+i)*4+a]=wx((t[a](i/e,r/e)-.5)*1.5+.5);return Cx(e,n)}function e5(t=512){let n=t/4,r=t/4,o=new Uint8Array(t*r*4);for(let e=0;e<4;e++){let i=[],a=e<3?9:4;for(let t=0;t<a;t++){let n=t%2,r=e<3?(t+.5+.8*(bx(t,e,3)-.5))/a:.2+.19*t+.06*bx(t,e,3);i.push([r,.46+.52*bx(t,e,5+(e===3)),(e<3?.085:.15)*(.75+.5*bx(t,e,8)),n,.75+.5*bx(t,e,9)])}i.sort((e,t)=>e[3]-t[3]);for(let a=0;a<r;a++)for(let s=0;s<n;s++){let c=(s+.5)/n,l=(a+.5)/r,u=(a*t+e*n+s)*4,d=null,f=0,p=0;for(let e of i){let t=l/e[1];if(t>=1)continue;let n=t*13+e[0]*7,r=n-Math.floor(n),i=e[2]*(.45+.55*e[1])*(1-t)**.85*(1.12-.42*r)+.004,a=(c-e[0])/i;Math.abs(a)<1&&(d=e,f=a,p=r)}let m=e<3&&l<.2+.16*bx(s>>2,e,4);if(d){let t=l/d[1],n=bx(s,a,e);o[u]=wx((.26+.6*Math.min(1,t*1.15))*d[4]*(.62+.5*(1-p))*(.75+.5*n)),o[u+1]=wx((p<.42?.9:.15)*(.4+.9*bx(s>>1,a>>1,12))*(.6+.4*t)),o[u+2]=wx(.5+.5*f),o[u+3]=255}else o[u]=m?42:60,o[u+1]=0,o[u+2]=128,o[u+3]=m?255:0}}let c=new va(o,t,r,s);return c.wrapS=e,c.magFilter=i,c.minFilter=a,c.generateMipmaps=!0,Sy(c),c.needsUpdate=!0,c}function t5(e=256){let t=new Uint8Array(e*e*4);for(let n=0;n<e;n++)for(let r=0;r<e;r++){let i=r/e*16,a=n/e*16,o=Math.floor(i),s=Math.floor(a),c=0,l=.5;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let n=o+t,r=s+e,u=(n+16)%16,d=(r+16)%16,f=n+.15+.7*bx(u,d,7),p=r+.15+.7*bx(u,d,8),m=.55+.45*bx(u,d,9),h=(i-f)/m,g=(a-p)/m,_=1-Math.hypot(h,g);_>c&&(c=_,l=.5-h*.45+g*.45)}let u=(n*e+r)*4;t[u]=wx(c),t[u+1]=wx(l),t[u+2]=0,t[u+3]=255}return Cx(e,t)}const n5=Math.cos(.61),r5=Math.sin(.61),i5=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},a5=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)},o5=e=>Math.max(0,Math.min(255,Math.round(e)));var s5=class{constructor(e,t){this.ap=e,this.P=t,this.pezzi=[],this.coda=[],this.dove=new M(1e9,0);let n=e.M.bosco,r=n.x0,i=n.x0+(n.w-1)*n.passo;for(let e=r;e<i;e+=800)for(let t=r;t<i;t+=800)this.coda.push([t,e]);this.u={uSoglie:{value:new et},uSole:{value:e.volta?.material.uniforms?.uSole?.value??new P(-.56,.47,.68).normalize()},uNeve:{value:0}},this.m=this.materiale(),this.regola(),this.base=new li,this.base.setAttribute(`position`,new L([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3)),this.base.setAttribute(`normal`,new L([0,1,0,0,1,0,0,1,0,0,1,0],3)),this.base.setIndex([0,1,2,2,1,3])}regola(){let e=Ey.alberiLontani,t=p_.boscoLontano;this.u.uSoglie.value.set(e*.9,e*.99,t*.86,t),this.u.uNeve.value=p_.neveSulBosco,this.dove.x=1e9}materiale(){let e=new Es({map:e5(p_.tramaBosco),alphaTest:.45,...m_,side:2});return e.userData.insieme=[0,0],e.onBeforeCompile=e=>{Object.assign(e.uniforms,this.u),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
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
          diffuseColor=vec4(mix(verde,vec3(.62,.68,.78),t.g*mix(uNeve,.35,vicino)*(1.-.5*vS.z)),t.a); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.66,.73),uFresca.x*(.10+.36*smoothstep(.25,.75,t.r*.6+vS.w*.5)));`).replace(`#include <normal_fragment_maps>`,`normal=normalize((viewMatrix*vec4(vN+vDestra*lato_*.75+vec3(0.,.25*su,0.),0.)).xyz);`)},e}*pianta(e,t){let n=this.ap,r=n.M,i=this.P,a=[],o=[],s=[],c={},l=1e9,u=-1e9,d=(e,t)=>e>n.min[0]+6&&e<n.max[0]-6&&t>n.min[1]+6&&t<n.max[1]-6,f=(e,t)=>{if(!d(e,t))return n.coperto(e,t);let r=n.grezza(e,t);return n.piste.vicina(e,t,c),n.bosco(e,t,r,c.margine)},p=(e,t)=>d(e,t)?n.grezza(e,t):i.quotaLontana(e,t),m=i.LW,h=i.D.ombra,g=e+400,_=t+400,v=(g*n5+_*r5)/22,y=(_*n5-g*r5)/17,b=560/22,x=560/17;for(let n=Math.floor(y-x);n<y+x;n++,yield)for(let c=Math.floor(v-b);c<v+b;c++){let g=(c+1.15*a5(c,n))*22,_=(n+1.25*a5(n+17,c))*17,v=g*n5-_*r5,y=g*r5+_*n5;if(v<e||y<t||v>=e+800||y>=t+800||f(v,y)<.45)continue;let b=Math.min(f(v-13,y),f(v+13,y),f(v,y-13),f(v,y+13))>.4,x=p(v,y),S=(p(v+9,y)-p(v-9,y))/18,C=(p(v,y+9)-p(v,y-9))/18;if(Math.hypot(S,C)>1.45)continue;let w=x+r.h0,T=a5(c+7,n+31),E=(14+10*a5(c+41,n+11))*(1-.42*i5(1880,2080,w))*(b?1:.86),D=Math.min(m-1,Math.max(0,Math.round((y-i.L0)/i.LP)))*m+Math.min(m-1,Math.max(0,Math.round((v-i.L0)/i.LP)));a.push(v,x-1.2-(b?6*a5(c+77,n+3):0),y,E),o.push(o5(S*50+128),o5(C*50+128),h[D],o5(255*a5(c+3,n+5))),s.push(b?Math.floor(T*2.999):3,o5((b?28+6*T:13)*5),d(v,y)?0:255,o5(255*i5(.8,.95,a5(Math.floor(v/70),Math.floor(y/70)))*.75)),l=Math.min(l,x),u=Math.max(u,x+E)}if(!a.length)return;let S=new il;S.index=this.base.index;for(let e of[`position`,`normal`])S.setAttribute(e,this.base.attributes[e]);S.setAttribute(`posto`,new ya(new Float32Array(a),4)),S.setAttribute(`terra`,new ya(new Uint8Array(o),4,!0)),S.setAttribute(`segno`,new ya(new Uint8Array(s),4,!0)),S.instanceCount=a.length/4,S.boundingSphere=new Er(new P(e+400,(l+u)/2,t+400),Math.hypot(568,(u-l)/2)+20);let C=new ha(S,this.m);C.matrixAutoUpdate=!1,C.userData.tutti=d(e-7,t-7)&&d(e+800+7,t+800+7),this.ap.scena.add(C),this.pezzi.push(C),this.dove.x=1e9}aggiorna(e,t,n){if(!p_.boscoLontano){for(let e of this.pezzi)e.visible=!1;return}if(this.coda.length||this.semina){this.ordinata||=(this.coda.sort((n,r)=>Math.hypot(r[0]+400-e,r[1]+400-t)-Math.hypot(n[0]+400-e,n[1]+400-t)),!0);let r=performance.now();do this.semina??=this.pianta(...this.coda.pop()),this.semina.next().done&&(this.semina=null);while((this.semina||this.coda.length)&&(n||performance.now()-r<2))}if(Math.hypot(e-this.dove.x,t-this.dove.y)<40)return;this.dove.set(e,t);let r=this.u.uSoglie.value;for(let n of this.pezzi){let i=n.geometry.boundingSphere.center,a=Math.hypot(i.x-e,i.z-t);n.visible=a<r.w+568&&!(n.userData.tutti&&a+568<r.x)}}};const c5=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},l5=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)};function u5(e,t){let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a);return(l5(n,r)*(1-o)+l5(n+1,r)*o)*(1-s)+(l5(n,r+1)*(1-o)+l5(n+1,r+1)*o)*s}const d5=[[376,425],[408,423],[436,430],[464,442],[490,462],[510,486],[529,513],[519,520],[497,522],[466,519],[432,519],[404,514],[386,501],[375,476],[370,446]],f5=`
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
  }`;Object.assign(class{constructor(e,t){this.ap=e,this.D=t;let n=e.M;this.x0=n.x0,this.z0=n.z0,this.p=t.J.fine.passo,this.w=t.J.fine.w,this.h=t.J.fine.h,this.res=t.res,this.roc=t.roccia,this.prato=new Uint8Array(this.w*this.h);for(let[e,t,n,r]of i2)this.sgombra(e,t,Math.max(n,r)/2+30);let r=t.J.lontano;this.LW=r.w,this.LP=r.passo,this.L0=r.x0,this.lon=new Float32Array(r.w*r.w);let i=n.h0;for(let e=0;e<this.lon.length;e++)this.lon[e]=t.q[e]+500-i;this.liscia(this.lon,r.w),this.sponde(),this.U={uRoccia:{value:Tx(p_.tramaRoccia)},uRumore:{value:Ex()},uChiome:{value:t5()},uMappa:{value:null},uOrizzonte:{value:null},uMappaDa:{value:new M(this.x0-this.p/2,this.z0-this.p/2)},uMappaDim:{value:new M(this.w*this.p,this.h*this.p)},uLago:{value:new M(...this.centro)},uTempo:{value:0},uBosco:{value:this.cartaBosco()},uBoscoDa:{value:n.bosco.x0-n.bosco.passo/2},uBoscoDim:{value:n.bosco.w*n.bosco.passo},uQuota0:{value:i}},this.ombreFuori={uMonti:{value:this.U.uRumore.value},uMontiDove:{value:new et(0,1,0,40)}},this.massiPer=/* @__PURE__ */ new Map,this.affioraPer=/* @__PURE__ */ new Map,this.sagome=new v8(this),this.giroPietre={x:1e9,z:0,coda:[],nuovi:0},this.ultimo=new M(1e9,0)}cartaBosco(){let e=this.ap.M.bosco.w,t=new va(this.ap.selva,e,e,c);return t.magFilter=i,t.minFilter=a,t.generateMipmaps=!0,t.anisotropy=4,t.needsUpdate=!0,t}regola(){this.filari?.regola()}sgombra(e,t,n){let{x0:r,z0:i,p:a,w:o,h:s}=this;for(let c=Math.max(0,Math.ceil((t-n-i)/a));c<=Math.min(s-1,(t+n-i)/a);c++)for(let s=Math.max(0,Math.ceil((e-n-r)/a));s<=Math.min(o-1,(e+n-r)/a);s++){let l=Math.min(1,Math.max(0,(Math.hypot(r+s*a-e,i+c*a-t)-n*.6)/(n*.4))),u=c*o+s;this.roc[u]*=l,this.res[u]*=l,l<.5&&(this.prato[u]=1)}}liscia(e,t){let n=new Float32Array(e);for(let r=0;r<t;r++)for(let i=1;i<t-1;i++){let a=r*t+i;n[a]=(e[a-1]+2*e[a]+e[a+1])/4}for(let r=1;r<t-1;r++)for(let i=0;i<t;i++){let a=r*t+i;e[a]=(n[a-t]+2*n[a]+n[a+t])/4}}*ricuci(){let{M:e,q:t,piste:n}=this.ap,r=this.LW,i=this.lon,a=this.LP,o={},s=e=>{let t=1-e,n=e*e,r=n*e;return[t*t*t/6,(3*r-6*n+4)/6,(-3*r+3*n+3*e+1)/6,r/6]},c=Math.floor((e.x0-this.L0)/a)-4,l=Math.floor((e.z0-this.L0)/a)-4,u=Math.ceil(e.w*e.passo/a)+9,d=Math.ceil(e.h*e.passo/a)+9,f=new Float32Array(u*d);for(let e=0;e<d;e++)for(let t=0;t<u;t++)f[e*u+t]=i[(l+e)*r+c+t];let p=f;for(let e=0;e<3;e++){let e=p.slice();for(let t=1;t<d-1;t++)for(let n=1;n<u-1;n++){let r=t*u+n,i=0;for(let e=-1;e<2;e++)for(let t=-1;t<2;t++)i+=p[r+e*u+t]*(t?1:4)*(e?1:4);e[r]+=f[r]-i/36}p=e}let m=Array.from({length:e.w},(t,n)=>{let r=(e.x0+n*e.passo-this.L0)/a,i=Math.floor(r);return[i,s(r-i)]});for(let r=0;r<e.h;r++){r%24==23&&(yield);let i=Math.min(r,e.h-1-r)*e.passo,d=(e.z0+r*e.passo-this.L0)/a,f=Math.floor(d),h=s(d-f);for(let a=0;a<e.w;a++){let s=Math.min(i,Math.min(a,e.w-1-a)*e.passo);if(s>=600){a=e.w-1-Math.ceil(600/e.passo);continue}let[d,g]=m[a],_=0;for(let e=0;e<4;e++){let t=(f-1+e-l)*u+d-1-c;_+=h[e]*(p[t]*g[0]+p[t+1]*g[1]+p[t+2]*g[2]+p[t+3]*g[3])}let v=r*e.w+a,y=1-c5(480,600,s);n.vicina(e.x0+a*e.passo,e.z0+r*e.passo,o),y*=c5(-6,-16,o.margine),t[v]+=(_-t[v])*y}}}piana(e,t,n,r){let i=this.p;for(let a=Math.max(0,Math.floor((t-n-r-this.z0)/i));a<=Math.min(this.h-1,Math.ceil((t+n+r-this.z0)/i));a++)for(let o=Math.max(0,Math.floor((e-n-r-this.x0)/i));o<=Math.min(this.w-1,Math.ceil((e+n+r-this.x0)/i));o++){let s=c5(n,n+r,Math.hypot(this.x0+o*i-e,this.z0+a*i-t)),c=a*this.w+o;this.res[c]*=s,this.roc[c]*=s}}roccia(e,t){let n=(e-this.x0)/this.p,r=(t-this.z0)/this.p;if(n<0||r<0||n>=this.w-1||r>=this.h-1)return 0;let i=n|0,a=r|0,o=n-i,s=r-a,c=a*this.w+i,l=this.roc;return((l[c]*(1-o)+l[c+1]*o)*(1-s)+(l[c+this.w]*(1-o)+l[c+this.w+1]*o)*s)/255}scabro(e,t,n){if(n>-1)return 0;let r=(e-this.x0)/this.p,i=(t-this.z0)/this.p;if(r<0||i<0||r>=this.w-1||i>=this.h-1)return 0;let a=r|0,o=i|0,s=r-a,c=i-o,l=o*this.w+a,u=this.w,d=this.res,f=this.roc,p=((d[l]*(1-s)+d[l+1]*s)*(1-c)+(d[l+u]*(1-s)+d[l+u+1]*s)*c)*.1,m=((f[l]*(1-s)+f[l+1]*s)*(1-c)+(f[l+u]*(1-s)+f[l+u+1]*s)*c)/255;if(m<.04&&p===0)return 0;let h=0;if(m>=.04){let n=1-Math.abs(u5(e/9.5+3,t/9.5)*2-1),r=1-Math.abs(u5(e/4.3,t/4.3+9)*2-1);h=(n*n*1.7+r*.55-.9)*Math.min(1,m*1.3)}return(p+h)*c5(-1,-7,n)}carta(){let{w:e,h:t,p:n,x0:r,z0:o}=this,c=e*t,l=new Uint8Array(c*4),u=new Float32Array(c).fill(-99),d=new Float32Array(c);for(let i of this.ap.M.piste)for(let a=0;a+1<i.p.length;a++){let[s,c]=i.p[a],[l,f]=i.p[a+1],p=Math.hypot(l-s,f-c);if(p<.2)continue;let m=(l-s)/p,h=(f-c)/p,g=i.l?.[a]??i.w,_=i.l?(i.l[a+1]-g)/p:0,v=Math.max(g,g+_*p)/2+7;for(let i=Math.max(0,Math.floor((Math.min(c,f)-v-o)/n));i<=Math.min(t-1,Math.ceil((Math.max(c,f)+v-o)/n));i++)for(let t=Math.max(0,Math.floor((Math.min(s,l)-v-r)/n));t<=Math.min(e-1,Math.ceil((Math.max(s,l)+v-r)/n));t++){let a=r+t*n-s,l=o+i*n-c,f=Math.min(p,Math.max(0,a*m+l*h)),v=a-m*f,y=l-h*f,b=Math.hypot(v,y),x=(g+_*f)/2-b,S=i*e+t;x>u[S]&&(u[S]=x,d[S]=b*Math.sign(v*h-y*m||1))}}let f=new Float32Array(c),p=new Float32Array(c);for(let n=0;n<t;n++){let t=0;for(let r=-7;r<e;r++)r+7<e&&(t+=this.roc[n*e+r+7]),r-7-1>=0&&(t-=this.roc[n*e+r-7-1]),r>=0&&(f[n*e+r]=t/15)}for(let n=0;n<e;n++){let r=0;for(let i=-7;i<t;i++)i+7<t&&(r+=f[(i+7)*e+n]),i-7-1>=0&&(r-=f[(i-7-1)*e+n]),i>=0&&(p[i*e+n]=r/15)}this.pietrisco=p;for(let e=0;e<c;e++)l[e*4]=this.prato[e]?0:16+this.roc[e]*239/255,l[e*4+1]=Math.max(0,Math.min(255,(u[e]+6)*25.5)),l[e*4+2]=Math.max(0,Math.min(255,(d[e]/48+.5)*255)),l[e*4+3]=Math.min(255,p[e]*2.2);for(let i of this.ap.M.impianti)for(let[a,s]of[i.valle,i.monte])for(let i=Math.max(0,Math.ceil((s-38-o)/n));i<=Math.min(t-1,(s+38-o)/n);i++)for(let t=Math.max(0,Math.ceil((a-38-r)/n));t<=Math.min(e-1,(a+38-r)/n);t++){let c=(i*e+t)*4;l[c]*=c5(28,38,Math.hypot(r+t*n-a,o+i*n-s))}let m=new va(l,e,t,s);m.magFilter=i,m.minFilter=a,m.generateMipmaps=!0,m.anisotropy=4,m.needsUpdate=!0,this.U.uMappa.value=m}riva(e,t){let n=this.contorno,r=1e9,i=!1;for(let a=0,o=n.length-1;a<n.length;o=a++){let[s,c]=n[o],[l,u]=n[a],d=l-s,f=u-c,p=Math.min(1,Math.max(0,((e-s)*d+(t-c)*f)/(d*d+f*f)));r=Math.min(r,Math.hypot(e-s-d*p,t-c-f*p)),c>t!=u>t&&e<s+(t-c)/(u-c)*d&&(i=!i)}return i?-r:r}sponde(){let e=new ns(d5.map(([e,t])=>new P(e,0,t)),!0,`centripetal`);this.contorno=e.getSpacedPoints(64).slice(0,-1).map(e=>[e.x,e.z]),this.centro=this.contorno.reduce((e,[t,n])=>[e[0]+t/this.contorno.length,e[1]+n/this.contorno.length],[0,0]),this.livello=1869.4-this.ap.M.h0}scava(){let e=this.ap.M,t=this.ap.q,n=this.livello,r=d5.map(e=>e[0]),i=d5.map(e=>e[1]);for(let a=Math.floor((Math.min(...i)-34-e.z0)/e.passo);a<=Math.ceil((Math.max(...i)+34-e.z0)/e.passo);a++)for(let i=Math.floor((Math.min(...r)-34-e.x0)/e.passo);i<=Math.ceil((Math.max(...r)+34-e.x0)/e.passo);i++){let r=e.x0+i*e.passo,o=e.z0+a*e.passo,s=c5(-1,-6,this.ap.piste.vicina(r,o).margine),c=this.riva(r,o),l=a*e.w+i;if(s<=0)continue;let u=c<0?n-Math.min(2.8,.5-c*.22):c<5?Math.max(t[l],n+1.1*c5(-.5,3,c)):Math.max(t[l],n+1.1-(c-5)*.42);t[l]+=(u-t[l])*s}this.piana(this.centro[0],this.centro[1],85,25)}quotaLontana(e,t){let n=this.LW,r=Math.min(n-1.001,Math.max(0,(e-this.L0)/this.LP)),i=Math.min(n-1.001,Math.max(0,(t-this.L0)/this.LP)),a=r|0,o=i|0,s=r-a,c=i-o,l=o*n+a,u=this.lon;return(u[l]*(1-s)+u[l+1]*s)*(1-c)+(u[l+n]*(1-s)+u[l+n+1]*s)*c}materialeMontagne(e){let t=new Ts({color:0xffffff,roughness:.95,metalness:0,envMapIntensity:.55});return t.userData.insieme=[0,0],t.onBeforeCompile=t=>{for(let e of[`uRoccia`,`uRumore`,`uChiome`,`uBosco`,`uBoscoDa`,`uBoscoDim`,`uQuota0`,`uOrizzonte`])t.uniforms[e]=this.U[e];e&&Object.assign(t.uniforms,this.ombreFuori),Object.assign(t.uniforms,yb,{uNeve:{value:wy()},uGneiss:{value:b5()},uNeveFine:e2}),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vM;`+(e?`attribute vec2 aCarta; varying vec2 vCarta;`:bb)).replace(`#include <begin_vertex>`,`#include <begin_vertex>
`+(e?`vCarta=aCarta;`:`transformed.y+=alza_(position);`)+` vM=transformed;`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
        varying vec3 vM; ${e?`uniform sampler2D uOrizzonte; varying vec2 vCarta;`:``} uniform sampler2D uChiome, uBosco; uniform float uBoscoDa, uBoscoDim, uQuota0;
        ${f5+Ty+x5+xb}`).replace(`#include <color_fragment>`,`#include <color_fragment>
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
            normal=normalize((viewMatrix*vec4(normalize(nn),0.)).xyz); }`)},e&&(t.customProgramCacheKey=()=>`cinta`),t}quotaFuori(){let e=n2(this.D.orizzonte,this.ap.M.h0),t=-this.L0;return(n,r)=>Math.max(Math.abs(n),Math.abs(r))<t?this.quotaLontana(n,r):e(n,r)}*montagne(){let e=e=>{this.ap.scena.add(e),this.pezzi.push(e)};this.pezzi=[],this.lontano=new _b(this),yield;for(let t of this.lontano.maglie(this.materialeMontagne()))t&&e(t),yield;let t=this.D.orizzonte;this.U.uOrizzonte.value=t2(t.carta);for(let n of r2(t,this.ap.M.h0,(e,t)=>this.quotaLontana(e,t),this.materialeMontagne(!0)))e(n),yield}*costruisci(){yield*this.montagne(),this.filari=new s5(this.ap,this),yield,this.massi(),yield,this.lago(),this.torrenti()}aggiorna(e,t,n,r){if(this.U.uTempo.value=n??this.U.uTempo.value,this.filari.aggiorna(e,t),r||Math.hypot(e-this.ultimo.x,t-this.ultimo.y)>22?(this.ultimo.set(e,t),this.aggiornaMassi(e,t,r)):this.daFare?this.aggiornaMassi(e,t):this.aggiornaPiedi(e,t),this.aggiornaAffioramenti(e,t,r),r)for(;this.aggiornaPiedi(e,t););}}.prototype,rx,E8,yx);const p5=(e,t=0)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)};function m5(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=Math.floor(n),o=e-r,s=t-i,c=n-a,l=e=>e*e*(3-2*e),u=l(o),d=l(s),f=l(c),p=(e,t,n)=>p5(e+n*57.3,t+n*13.7),m=(e,t,n)=>e+(t-e)*n;return m(m(m(p(r,i,a),p(r+1,i,a),u),m(p(r,i+1,a),p(r+1,i+1,a),u),d),m(m(p(r,i,a+1),p(r+1,i,a+1),u),m(p(r,i+1,a+1),p(r+1,i+1,a+1),u),d),f)}const h5=(e,t,n)=>{let r=1-Math.abs(m5(e,t,n)*2-1),i=1-Math.abs(m5(e*2.3+5,t*2.3,n*2.3+9)*2-1);return r*r*.68+i*.32};function g5(e,t=9,n=1){let r=t>=8,i=new ps(1,r?t-2:t);i.deleteAttribute(`uv`),i.deleteAttribute(`normal`);let a=E1(i,1e-4),o=a.attributes.position,s=new P,c=o.count,l=new Float32Array(c),u=[],d=t=>p5(e*1.7+.3,t*3.1+1);for(let e=0;e<9;e++){let t=.95-1.7*(e+d(e))/9,n=e*2.4+d(e+20)*2.2,r=Math.sqrt(Math.max(0,1-t*t));u.push([new P(r*Math.cos(n),t,r*Math.sin(n)),.55+.33*d(e+40)])}let f=[.35*(d(1)-.5),.45*(d(2)-.5)],p=d(3)*3.1,m=Math.cos(p),h=Math.sin(p),g=.86+.34*d(5),_=e*4.7;for(let t=0;t<c;t++){s.fromBufferAttribute(o,t);let r=1,i=s.x,a=s.y,c=s.z,l=Math.exp(-9);for(let[e,t]of u){let n=i*e.x+a*e.y+c*e.z;n>.05&&(l+=Math.exp(-9*Math.min(3,t/n)))}r=-Math.log(l)/9,r*=1+.16*(m5(i*1.6+_,a*1.6,c*1.6)-.5);let p=i*r,v=a*r,y=c*r,b=(v+f[0]*p+f[1]*y+.1*m5(p*2+_,v*2,y*2))*5.2,x=b-Math.floor(b),S=p5(Math.floor(b),e)-.5,C=(1-Math.abs(a)**2)*(.1*S*Math.min(1,Math.min(x,1-x)*7)-.045*Math.max(0,1-Math.min(x,1-x)*9)),w=-.13*Math.exp(-(((p*m+y*h+.25*(d(7)-.5)+.1*(m5(p*3+_,v*3,y*3)-.5))/.055)**2))*Math.max(0,.3+a),T=r*(1+C+w+.09*(h5(p*2.4+_,v*2.4,y*2.4)-.5)+.045*(h5(p*6+_,v*6,y*6)-.5));o.setXYZ(t,i*T*1.18*g,a*T*n*.92,c*T*1.12/g)}a.computeVertexNormals();let v=a.attributes.normal;for(let e=0;e<c;e++){s.fromBufferAttribute(o,e);let t=-.8*v.getX(e)+.6*v.getZ(e),n=Math.min(1,Math.max(0,(v.getY(e)+.14*t+.3*(m5(s.x*1.7+_,s.y*1.7,s.z*1.7+4)-.5)-.5)/.3));l[e]=n}let y=a.index,b=Array.from({length:c},()=>/* @__PURE__ */ new Set);for(let e=0;e<y.count;e+=3){let t=y.getX(e),n=y.getX(e+1),r=y.getX(e+2);b[t].add(n).add(r),b[n].add(t).add(r),b[r].add(t).add(n)}let x=new Uint8Array(c);for(let e=0;e<c;e++)if(!x[e]&&l[e]>.38){let t=[e];x[e]=1;for(let e=0;e<t.length;e++)for(let n of b[t[e]])!x[n]&&l[n]>.38&&(x[n]=1,t.push(n));if(t.length<c*.06)for(let e of t)l[e]=.1}for(let e=0;e<c;e++){s.fromBufferAttribute(o,e);let t=l[e],n=t*t*(3-2*t);s.y>-.1&&o.setXYZ(e,s.x*(1+.05*n),s.y+.17*Math.sqrt(n)*(.7+.6*m5(s.x*2.2,_,s.z*2.2)),s.z*(1+.05*n))}for(let e=0;e<4&&t>1;e++){let e=o.array.slice();for(let t=0;t<c;t++){let n=.75*Math.min(1,l[t]*1.6);if(!(n<.02))for(let r=0;r<3;r++){let i=0;for(let n of b[t])i+=e[n*3+r];o.array[t*3+r]+=(i/b[t].size-e[t*3+r])*n}}}return a.setAttribute(`cappa`,new br(l,1)),r&&vy(a),a.computeVertexNormals(),a}const _5=(e,t,n)=>{let r=Math.sin(e*127.1+t*311.7+n*74.7)*43758.5453;return r-Math.floor(r)};function v5(e,t,n){let r=new Float32Array(e*t);for(let i=0;i<t;i++)for(let t=0;t<e;t++)r[i*e+t]=_5(t,i,n);return(n,i)=>{let a=(n-Math.floor(n))*e,o=(i-Math.floor(i))*t,s=a|0,c=o|0,l=a-s,u=o-c,d=l*l*(3-2*l),f=u*u*(3-2*u),p=(s+1)%e,m=(c+1)%t*e,h=c*e;return(r[h+s]*(1-d)+r[h+p]*d)*(1-f)+(r[m+s]*(1-d)+r[m+p]*d)*f}}let y5=null;function b5(t=512){if(y5)return y5;let n=v5(3,3,1),r=v5(6,5,2),o=v5(7,22,3),c=v5(16,72,4),l=v5(7,9,5),u=v5(3,8,6),d=v5(7,3,7),f=v5(90,90,8),p=v5(200,200,9),m=v5(6,9,10),h=new Float32Array(t*t),g=new Float32Array(t*t),_=new Float32Array(t*t),v=e=>1-Math.abs(e*2-1);for(let e=0;e<t;e++)for(let i=0;i<t;i++){let a=i/t,s=e/t,m=n(a,s)-.5,y=r(a,s)-.5,b=a+.06*y,x=s+.1*m+.045*y,S=e*t+i,C=o(b,x),w=c(b,x),T=Math.max(0,(v(u(b,x+.02*C))-.93)/.07),E=Math.max(0,(v(d(a+.05*C,s+.05*y))-.945)/.055),D=Math.max(T,E*.9),O=l(b+.03*C,x),ee=f(a,s),k=p(a,s);h[S]=.5*C+.09*w+.45*Math.floor(O*4)/4+.1*ee+.05*k-.5*D,_[S]=D,g[S]=.46+.42*(C-.5)+.14*(w-.5)+.34*(O-.5)+.32*(ee-.5)+.34*(k-.5)-.34*D}let y=new Uint8Array(t*t*4),b=e=>Math.max(0,Math.min(255,Math.round(e*255)));for(let e=0;e<t;e++)for(let n=0;n<t;n++){let r=e*t+n,i=h[e*t+(n+t-1)%t],a=h[e*t+(n+1)%t],o=h[(e+t-1)%t*t+n],s=h[(e+1)%t*t+n],c=m(n/t,e/t);y[r*4]=b(g[r]),y[r*4+1]=b(.5+(i-a)*1.7),y[r*4+2]=b(.5+(o-s)*1.7),y[r*4+3]=b(.45+(c-.5)*1.1-_[r]*.45)}let x=new va(y,t,t,s);return x.wrapS=x.wrapT=e,x.magFilter=i,x.minFilter=a,x.generateMipmaps=!0,Sy(x),x.needsUpdate=!0,y5=x}const x5=`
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
    return mix(c,mix(vec3(.19,.19,.20),vec3(.58,.56,.51),smoothstep(.2,.78,s.x)),m); }`;function S5(e,{neve:t=1,lato:n=0,piano:r=!1}={}){let i=e.paesaggio.U,a=new Ts({color:0xffffff,roughness:.93,metalness:0,envMapIntensity:.5,side:n});return n===0&&(a.shadowSide=1),a.onBeforeCompile=e=>{e.uniforms.uRoccia=i.uRoccia,e.uniforms.uRumore=i.uRumore,e.uniforms.uGneiss={value:b5()},e.uniforms.uNeve={value:wy()},e.uniforms.uNeveFine=e2,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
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
${f5}
${x5}
${Ty}`).replace(`#include <color_fragment>`,`#include <color_fragment>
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
        diffuseColor.rgb=mix(tintaSasso(st,marmo(vM.xz),rr.b)*piede*(1.-.45*orlo_),vec3(.87,.885,.912)*(.96+.07*rr.r),nv);`).replace(`#include <normal_fragment_maps>`,`normal=normalize(mix(normal+(viewMatrix*vec4(dn*1.5+d2.zyx*vec3(-1.,1.,1.)*.9+d3.zyx*vec3(-1.,1.,1.)*1.2,0.)).xyz, (viewMatrix*vec4(nNeve,0.)).xyz, nv));`)},a.customProgramCacheKey=()=>`pietra${t}${r}`,a}new M(.3,0),new it,new N,new mt,new P(1,1,1),new P;const C5={trame:1,puntiTrame:512,stampe:1,vento:1,archiVicini:46,archiMedi:150,archiLontani:1500,pezziVicini:26,pezziMedi:85,pezziLontani:340,macchineVicine:34,macchineMedie:120,macchineLontane:620,porteVicine:34,porteMedie:110,porteLontane:900,reti:300,corde:190,sfuma:!0,nitide:!0,attesa:210,fetta:2.2,fettaCorsa:5,corsa:1500,primo:60},w5=e=>Object.fromEntries([`archiVicini`,`archiMedi`,`pezziVicini`,`pezziMedi`,`pezziLontani`,`macchineVicine`,`macchineMedie`,`macchineLontane`,`porteVicine`,`porteMedie`,`reti`,`corde`].map(t=>[t,C5[t]*e]));n_(C5,{leggera:w5(.65),media:w5(.9),ultra:w5(1.4)});const T5={liscio:[0,.5,0,.5,0],pvc:[1,.5,0,.8,.12],gonfiato:[2,1.1,0,1,.1],zinco:[3,.55,.62,.5,0],alluminio:[4,.4,.55,.2,0],legno:[5,.62,0,1,0],neve:[6,.8,0,.75,0],materasso:[7,.9,0,1,0],gomma:[8,.3,0,.9,0],tessuto:[9,.7,0,.9,.55],rifrangente:[10,.22,0,.35,0],corda:[11,.05,0,1.2,0],vernice:[12,.9,.08,.8,0],vetro:[13,1.3,0,.4,0],oro:[14,.3,.92,.5,0],ghiaccio:[15,1.2,0,1,.35]};Object.fromEntries(Object.entries(T5).map(([e,t])=>[e,t[0]])),Object.values(T5).map(e=>e[1]),new P(-.56,.47,.68).normalize(),new I,new P,new P,new P,new P,new P,new P;const E5=(e,t,n,r,i,a,o={})=>({nome:e,motto:t,cosa:n,colori:{fondo:r,segno:i,filo:a},carattere:o}),e7={rosicone:E5(`ROSICONE`,`Ho perso, ma la pista era storta`,[`sci`,`bastoni`,`giacca`],`#c8102e`,`#ffffff`,`#141418`,{peso:800,corsivo:!0,taglio:.52}),soppressa:E5(`SOPPRESSA`,`Salumi tecnici dal 1974`,[`scarponi`,`zaino`,`sci`],`#7a1622`,`#f6d9c8`,`#e8472f`,{peso:800,passo:.02}),anatomica:E5(`ANATOMICA`,`Senti ogni osso`,[`sci`,`attacchi`,`scarponi`],`#0e5f63`,`#e9f7f2`,`#ff7a2f`,{peso:700,corsivo:!0,passo:.05}),testadura:E5(`TESTADURA`,`Provaci tu, col palo`,[`casco`,`sci`,`occhiali`],`#1b1d22`,`#ffd021`,`#1b1d22`,{peso:800,stretto:.92}),pescatore:E5(`PESCATORE`,`Prima o poi abbocchi`,[`sci`,`tavola`,`attacchi`],`#0b3f8a`,`#ffffff`,`#ffb000`,{peso:700,passo:.08}),nordovest:E5(`NORDOVEST`,`La parete sbagliata`,[`giacca`,`zaino`,`piumino`,`guanti`],`#16191d`,`#ff9d1e`,`#ffffff`,{peso:700,passo:.14}),occhiaia:E5(`OCCHIAIA`,`Dormirai a maggio`,[`occhiali`,`casco`],`#2b1a4d`,`#d7ff3f`,`#2b1a4d`,{peso:800,corsivo:!0,stretto:1.12,taglio:.3}),dainone:E5(`DAINONE`,`Cadere con dignità`,[`guanti`,`giacca`,`casco`],`#8c1c13`,`#fff3df`,`#1a1210`,{peso:800,passo:.03}),colmo:E5(`COLMO`,`Fino all’orlo`,[`giacca`,`piumino`,`lana`],`#f2b01e`,`#4a2208`,`#fff7df`,{peso:800,corsivo:!0,passo:.04}),kappao:E5(`KAPPAÒ`,`Ti rialzi domani`,[`tavola`,`casco`,`sci`],`#ff4e1f`,`#111214`,`#ffffff`,{peso:800,corsivo:!0,stretto:1.05}),bortolo:E5(`BORTOLO`,`Tavole piallate a mano, forse`,[`tavola`,`lana`,`attacchi`],`#2e4a2b`,`#f0e3c0`,`#c98a2b`,{peso:700,serif:!0,passo:.05}),leccalecca:E5(`LECCALECCA`,`Il bastoncino, quello buono`,[`bastoni`,`guanti`],`#ff3f8e`,`#ffffff`,`#ffd9ea`,{peso:700,corsivo:!1,passo:.01}),toroseduto:E5(`TORO SEDUTO`,`Ti mette a sedere`,[`bevanda`,`servizi`,`casco`],`#1746a0`,`#e6e9ee`,`#e8232a`,{peso:800,stretto:.95}),lumacone:E5(`LUMACONE`,`Energia, ma con calma`,[`bevanda`,`casco`,`tavola`],`#101510`,`#9be22d`,`#101510`,{peso:800,corsivo:!0,taglio:.6}),tecnicamente:E5(`TECNICAMENTE`,`Tecnicamente fermi`,[`scarponi`,`attacchi`,`bastoni`],`#e5e7ea`,`#1f2933`,`#ff5a1f`,{peso:700,passo:.02}),bufera:E5(`BUFERA`,`Chi ha chiuso il rifugio?`,[`sci`,`giacca`,`occhiali`],`#12324f`,`#8fe3ff`,`#ffffff`,{peso:800,corsivo:!0,passo:.1}),girello:E5(`GIRELLO`,`Alla terza uscita`,[`casco`,`occhiali`],`#f4f4f1`,`#0f7a4c`,`#f2552c`,{peso:800,stretto:1.08}),piumone:E5(`PIUMONE`,`Cinque minuti ancora`,[`piumino`,`lana`,`guanti`],`#23314a`,`#f7f2e6`,`#e8b23c`,{peso:700,serif:!0,corsivo:!0,passo:.02}),scivolino:E5(`SCIVOLINO`,`Sciolina e buccia di banana`,[`sciolina`,`servizi`,`sci`],`#ffe02e`,`#1b1b1b`,`#e4572e`,{peso:800,corsivo:!0}),nonnafuel:E5(`NONNA FUEL`,`Hai mangiato?`,[`bevanda`,`servizi`,`zaino`],`#e23b2e`,`#fff1d6`,`#7a140d`,{peso:800,passo:.02}),gelomio:E5(`GELOMIO`,`Le dita sono un’opinione`,[`guanti`,`lana`],`#d9f3ff`,`#0c5fa8`,`#ff4d6d`,{peso:800,corsivo:!0,passo:.02}),volpina:E5(`VOLPINA`,`Io non c’ero`,[`sci`,`zaino`,`giacca`],`#d9591c`,`#fff6ea`,`#23140c`,{peso:700,passo:.06}),vadopiano:E5(`VADOPIANO`,`Quattro ore di video, sempre l’ovovia`,[`camera`,`occhiali`,`zaino`],`#1f2b33`,`#35d0ba`,`#1f2b33`,{peso:700,corsivo:!0})};for(let e in e7)e7[e].id=e;const t7=Object.keys(e7),n7={};for(let e of t7)for(let t of e7[e].cosa)(n7[t]??=[]).push(e);[...t7];const r7=Math.PI,i7=r7*2,a7=(e,t,n)=>Math.min(n,Math.max(t,e)),o7=(e,t,n)=>{let r=a7((n-e)/(t-e),0,1);return r*r*(3-2*r)},s7=(e,t,n)=>Math.exp(-(((e-t)/n)**2)),c7=(e,t)=>Math.sign(e)*Math.abs(e)**t,l7=[0,10,20,30,45,60,75,90,110,130,150,180].map(e=>e*r7/180),u7=[.1,.08,.06,.04,.02,0,-.01,-.02,-.03,-.04,-.05,-.06,-.07,-.08,-.1,-.12],d7=[[20,20,20,20,20,20,20,20,20,20,20,20],[88,86,82,75,62,58,56,69,73,78,87,89],[93,94,93,91,85,77,75,84,89,99,103,107],[99,100,100,97,91,86,86,93,102,107,116,118],[108,109,107,104,96,90,89,97,104,113,120,123],[113,113,113,110,96,90,89,96,105,114,121,125],[115,115,117,110,97,90,88,95,105,114,121,125],[115,114,114,110,97,89,86,95,104,114,120,124],[114,104,105,107,97,89,84,95,102,113,120,124],[119,103,106,106,98,89,83,99,102,111,119,123],[126,108,108,108,99,89,84,99,104,108,116,119],[135,109,111,109,100,89,84,94,104,104,112,115],[139,109,111,110,99,89,84,92,99,100,108,111],[138,114,109,109,97,88,82,90,96,94,102,106],[120,115,108,103,93,85,78,86,87,85,94,97],[120,114,107,99,88,78,68,70,72,75,83,86]];function f7(e,t){e=Math.abs(Math.atan2(Math.sin(e),Math.cos(e)));let n=0,r=0;for(;n<l7.length-2&&e>l7[n+1];)n++;for(;r<u7.length-2&&t<u7[r+1];)r++;let i=a7((e-l7[n])/(l7[n+1]-l7[n]),0,1),a=a7((t-u7[r])/(u7[r+1]-u7[r]),0,1),o=e=>d7[e][n]+(d7[e][n+1]-d7[e][n])*i;return(o(r)+(o(r+1)-o(r))*a)/1e3}const p7={monte:{r:[.116,.122,.139],fronte:.0135,orecchio:-.026,nuca:-.056,cima:.88,frontino:.012,morbide:!0,rotella:!0,sigla:`CRESTA`,finitura:`opaca`,grafica:`cresta`,onda:(e,t)=>.0032*s7(Math.sin(e)*Math.sin(t),0,.2)*o7(1.5,1.2,t)+.0022*s7(Math.abs(Math.sin(e)*Math.sin(t)),.62,.1)*o7(1.45,1.1,t)-.002*o7(1.32,1.36,t),prese:[[21,.82,.026,.0074,.12,.35],[47,.86,.026,.0072,.34,.35],[84,.6,.023,.0066,.85,.2],[128,.8,.028,.0076,-.4,-.3],[157,.82,.027,.0074,-.12,-.3]]},gara:{r:[.117,.123,.142],fronte:.0145,orecchio:-.1,nuca:-.07,cima:.93,sigla:`SALETTA GS`,finitura:`lucida`,grafica:`lampo`,mentoniera:!0,scende:1.1,onda:(e,t)=>.003*s7(Math.abs(e),r7,.5)*s7(t,1.45,.3)+.0025*s7(Math.abs(e),1.65,.38)*s7(t,1.98,.28),prese:[[14,1.02,.011,.0034,0,0],[98,2.02,.0045,.0045,0,0],[84,2.02,.0045,.0045,0,0],[91,1.9,.0045,.0045,0,0],[91,2.14,.0045,.0045,0,0]]},jet:{r:[.1165,.1235,.1405],fronte:.0145,orecchio:-.092,nuca:-.062,cima:.88,scende:1.1,intero:!0,sigla:`STUBE`,finitura:`lucida`,grafica:`paramento`,bordino:.0032,onda:(e,t)=>.0022*o7(1.36,1.4,t)*o7(.7,1.1,Math.abs(e))+.0028*s7(Math.abs(e),1.62,.36)*s7(t,1.96,.3),prese:[[27,.74,.02,.0052,.3,.35],[60,.8,.02,.0052,.62,.3],[138,.8,.02,.0052,-.4,-.3]]},parco:{r:[.119,.122,.139],fronte:.015,orecchio:-.018,nuca:-.044,cima:1,morbide:!0,sigla:`LARICE`,finitura:`opaca`,grafica:`schizzi`,bordino:.0026,onda:()=>0,prese:[[38,.98,.0115,.0052,1.57,0],[90,.92,.0115,.0052,1.57,0],[142,.98,.0115,.0052,1.57,0],[64,.42,.01,.0048,.9,0],[120,.42,.01,.0048,-.9,0]]},bosco:{r:[.117,.125,.144],fronte:.0165,orecchio:-.03,nuca:-.076,cima:.84,visierina:.034,morbide:!0,rotella:!0,sigla:`BORA`,finitura:`opaca`,grafica:`curve`,onda:(e,t)=>{let n=Math.abs(Math.sin(e)*Math.sin(t));return .0052*o7(.46,.38,n)*o7(1.42,1.2,t)+.0042*s7(n,.78,.09)*o7(1.5,1.15,t)-.0032*o7(1.38,1.44,t)*o7(2.4,1.6,Math.abs(e))},prese:[[15,.84,.02,.0075,.15,.5],[45,.78,.031,.0082,.42,.4],[78,.98,.02,.0062,1,.2],[122,.8,.03,.0082,-.5,-.4],[159,.9,.025,.0076,-.12,-.4],[165,.4,.018,.006,-.1,-.2]]},visiera:{r:[.119,.123,.141],fronte:.034,orecchio:-.028,nuca:-.054,cima:.9,morbide:!0,rotella:!0,visiera:!0,sigla:`BELVEDERE`,finitura:`lucida`,grafica:`fascia`,onda:(e,t)=>.002*o7(.5,.44,Math.abs(Math.sin(e)*Math.sin(t)))*o7(1.4,1.1,t),prese:[[40,.72,.017,.0045,.25,.3],[140,.8,.02,.005,-.25,-.3]]},cuoio:{r:[.112,.118,.135],fronte:.012,orecchio:-.03,nuca:-.05,cima:.95,morbide:!0,cuoio:!0,sigla:``,finitura:`cuoio`,grafica:`nessuna`,bordino:.0034,onda:(e,t)=>{let n=Math.sin(e)*Math.sin(t);return Math.abs(n)<.84?.0085*Math.abs(Math.cos(n/.24*r7*.5*.857))**.6*o7(1.45,1.3,t):0},prese:[]},bimbo:{r:[.119,.125,.139],fronte:.0145,orecchio:-.022,nuca:-.048,cima:1,morbide:!0,orso:!0,rotella:!0,sigla:`ORSETTO`,finitura:`lucida`,grafica:`bolli`,onda:()=>0,prese:[[30,.95,.011,.005,.2,0],[150,.95,.011,.005,-.2,0]]},soccorso:{r:[.118,.123,.141],fronte:.0145,orecchio:-.028,nuca:-.062,cima:.9,morbide:!0,rotella:!0,fasce:!0,lampada:!0,frontino:.008,sigla:`SOCCORSO`,finitura:`lucida`,grafica:`nessuna`,onda:(e,t)=>.003*o7(.36,.28,Math.abs(Math.sin(e)*Math.sin(t)))*o7(1.42,1.2,t),prese:[[28,.8,.015,.0045,.2,.2],[66,.8,.018,.005,.5,.2],[114,.8,.018,.005,-.5,-.2],[152,.8,.018,.005,-.2,-.2]]}};r7/2+.92;const m7=/* @__PURE__ */ new Map;function h7(e=`monte`){let t=m7.get(e);if(t)return t;let n=p7[e]??p7.monte,[r,i,a]=n.r,o=e=>{let t=Math.abs(e);return n.fronte+(n.orecchio-n.fronte)*o7(n.scende??.94,1.36,t)+(n.nuca-n.orecchio)*o7(2,2.75,t)},s=e=>e>=0?Math.acos(Math.min(1,(e/i)**(1/n.cima))):r7/2-e/i,c=(e,t,o=0)=>{let s=Math.max(0,t-r7/2),c=s?-s*i:i*Math.cos(t)**n.cima,l=s?1-.115*s-.13*s*s:Math.sin(t),u=1+.03*Math.max(0,-Math.cos(e))*l-.05*s*Math.max(0,-Math.cos(e)),d=o+n.onda(e,Math.min(t,2.2)),f=Math.min(1,l);return[(r*l+d*f)*Math.sin(e),c+d*Math.max(0,Math.cos(Math.min(t,r7/2))),-(a*l*u+d*f)*Math.cos(e)]},l=e=>s(o(e)),u=(e,t,n=0)=>c(e,s(t),n),d=(e,t,n,r)=>{let i=[Math.sin(t)*Math.sin(e),Math.cos(t),-Math.sin(t)*Math.cos(e)],a=[Math.cos(t)*Math.sin(e),-Math.sin(t),-Math.cos(t)*Math.cos(e)],o=[Math.cos(e),0,Math.sin(e)],s=i.map((e,t)=>e+(n*a[t]+r*o[t])/.128),c=Math.hypot(...s);return[Math.atan2(s[0],-s[2]),Math.acos(s[1]/c)]},f=[];for(let e of[1,-1])for(let[t,r,i,a,o,s]of n.prese)f.push((n,c=1)=>{let l=n*i7,u=i*c7(Math.cos(l),.82),f=a*c7(Math.sin(l),.82)*(1+s*u/i),p=c*a-a,m=u+p*Math.cos(l),h=(f+p*Math.sin(l))*e,g=Math.cos(o*e),_=Math.sin(o*e);return d(e*t*r7/180,r,m*g-h*_,m*_+h*g)});return t={T:n,tipo:e,bordo:o,verso:s,punto:c,fondo:l,quota:u,prese:f,vicino:d},m7.set(e,t),t}new P(-.56,.47,.68).normalize();const g7=[1.12,2.18],_7=e=>{let t=a7((Math.abs(e)-(g7[0]+g7[1])/2)/((g7[1]-g7[0])/2),-1,1);return-.103+.052*Math.abs(t)**2.6};function v7(e,t,n,r){let i=e.quota(t,n,r),a=Math.atan2(i[0],-i[2]),o=Math.max(Math.hypot(i[0],i[2]),f7(a,n)+.0165*o7(0,.3,(e.bordo(t)+.012-n)/.06)+r);return[Math.sin(a)*o,n,-Math.cos(a)*o]}const y7={cilindro:{nome:`BORA`,alto:.0285,basso:.031,lato:1.05,angoli:7,bombo:4e-4,telaio:.0066,naso:[.017,.2],elastico:.04,colori:[`#ff5a1f`,`#ffc02e`,`#4fd08a`]},sfera:{nome:`BELVEDERE`,alto:.031,basso:.033,lato:1.08,angoli:3.4,bombo:.0075,telaio:.0058,naso:[.018,.21],elastico:.04,colori:[`#1565ff`,`#23c4ff`,`#b46bff`]},aperta:{nome:`ORIZZONTE`,alto:.0325,basso:.035,lato:1.05,angoli:4.2,bombo:.006,telaio:0,naso:[.02,.19],elastico:.042,colori:[`#c7d2dc`,`#eef3f7`,`#7fc8ff`]},calamita:{nome:`CLAC`,alto:.03,basso:.0325,lato:1.08,angoli:5,bombo:.0032,telaio:.0062,naso:[.018,.2],elastico:.04,calamite:!0,colori:[`#13a36b`,`#8be04a`,`#ffe14a`]},gara:{nome:`SALETTA`,alto:.0305,basso:.0275,lato:1.04,angoli:4.5,bombo:8e-4,telaio:.0056,naso:[.015,.19],elastico:.036,colori:[`#d61f3a`,`#ff6a3d`,`#ffc23d`]},sopra:{nome:`DUE VISTE`,alto:.0325,basso:.036,lato:.985,angoli:6,bombo:.0022,telaio:.0078,naso:[.016,.2],elastico:.042,fondo:.006,velo:.5,colori:[`#ffb765`,`#ffd9a0`,`#ffe9c9`],specchio:.12,tinta:`#c9662a`},aviatore:{nome:``,tonde:.0272,telaio:.0042,elastico:.024,cuoio:!0,velo:.34,specchio:.05,colori:[`#e9e2c6`,`#fff7dd`,`#ffffff`],tinta:`#8a6a30`},ghiacciaio:{nome:``,tonde:.0252,telaio:.0018,stanghette:!0,paraocchi:!0,velo:.95,specchio:.14,colori:[`#4a4038`,`#8a7a66`,`#b9c6d2`],tinta:`#0c0a08`},classici:{nome:``,tonde:.0278,alta:.0205,angoli:3.2,telaio:.0021,stanghette:!0,tinto:!0,velo:.93,specchio:.2,colori:[`#33404c`,`#5b6b78`,`#9fb0bd`],tinta:`#0b0d10`},sportivi:{nome:``,alto:.018,basso:.0225,lato:.8,angoli:3,bombo:.002,telaio:.0026,naso:[.018,.17],stanghette:!0,mezza:!0,colori:[`#7b2dff`,`#ff4fa3`,`#ffb13d`]}},b7=[9,5,3],x7=[18,10,6],S7=new P,C7=new P,w7=new P,T7=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},E7=(e,t,n)=>{let r=Math.max(n-Math.abs(e-t),0)/n;return Math.min(e,t)-r*r*n*.25},e9=/* @__PURE__ */ new WeakMap;function t9(e,t){let n=e9.get(e);if(n)return n;let r=t.largo>1?1.12:t.donna?.955:1,i=e.su,a=e.assB.clone().addScaledVector(i,-e.assB.dot(i)).normalize(),o=new P().crossVectors(a,i),s=e.anca.clone().addScaledVector(i,-.012),c=[0,1].map(t=>{let n=e.anche[t].clone().addScaledVector(i,.012).sub(s),c=e.ginocchia[t].clone().sub(e.anche[t]),l=c.length();c.normalize();let u=Math.max(0,c.dot(o)),d=t?-1:1;return{l,h:[n.dot(a),n.dot(i),n.dot(o)],d:[c.dot(a),c.dot(i),c.dot(o)],g:[d*.066*r,-.03-.026*u,-.031+.006*u]}});return e9.set(e,n={campo:(e,t,n,i=2,a=!1)=>{let o=e/(.156*r),s=(t-.05)/.13,l=(n+.004)/(.114*r),u=(Math.sqrt(o*o+s*s+l*l)-1)*.118*r;for(let o=0;o<2;o++){if(i!==2&&i!==o)continue;let{h:s,d:l,g:d,l:f}=c[o],p=e-s[0],m=t-s[1],h=n-s[2],g=Math.max(0,Math.min(a?.2:f*.8,p*l[0]+m*l[1]+h*l[2])),_=Math.hypot(p-l[0]*g,m-l[1]*g,h-l[2]*g);if(u=E7(u,_-(.099-.04*g/f-(a?.006*T7(.05,.12,g)+.055*(g/.2)**3:0))*r,.07),u=E7(u,Math.hypot(e-d[0],(t-d[1])*.82,n-d[2])-.08*r,.11),!a){let i=f*.78,a=s[0]+l[0]*i-d[0],o=s[1]+l[1]*i-d[1],c=s[2]+l[2]*i-.034-d[2],p=Math.max(0,Math.min(1,((e-d[0])*a+(t-d[1])*o+(n-d[2])*c)/(a*a+o*o+c*c)));u=E7(u,Math.hypot(e-d[0]-a*p,t-d[1]-o*p,n-d[2]-c*p)-(.081-.014*p)*r,.08)}}return u},O:s,X:a,su:i,Z:o,piega:Math.max(...c.map(e=>Math.hypot(Math.max(0,e.d[2]),.7*e.d[0])))}),n}function n9(e,t,n,r,i=2,a=.07,o=0){C7.subVectors(t,n);let s=C7.length();if(s<1e-5)return t;C7.divideScalar(s);let c=0;for(let n=0;n<8;n++){S7.copy(t).addScaledVector(C7,c).sub(e.O);let n=r-e.campo(S7.dot(e.X),S7.dot(e.su),S7.dot(e.Z),i),l=c;if(c=Math.min(a,Math.max(-Math.min(o,s*.8),c+n)),Math.abs(c-l)<1e-4)break}return t.addScaledVector(C7,c)}function r9(e,t,n,r,i,a=.1,o=.05){n9(e,t,n,r,2,a,o);let s=i?-1:1,c=S7.copy(t).sub(e.O).dot(e.X)*s;if(c>=0)return t;let l=w7.copy(n).sub(e.O).dot(e.X)*s;return l>0?t.lerp(n,c/(c-l)):t}function i9(e,t,n){S7.copy(t).sub(e.O);let r=S7.dot(e.X),i=S7.dot(e.su),a=S7.dot(e.Z),o=.004,s=e.campo,c=s(r+o,i,a)-s(r-o,i,a),l=s(r,i+o,a)-s(r,i-o,a),u=s(r,i,a+o)-s(r,i,a-o);return Math.abs(s(r,i,a))>.012?null:n.set(0,0,0).addScaledVector(e.X,c).addScaledVector(e.su,l).addScaledVector(e.Z,u).normalize()}function a9(e,t,n){let r=t9(e,t);if(e.seduto)return;let i=/* @__PURE__ */ new Float32Array(36),a=T7(.34,.62,r.piega),o=-.03+.046*a;for(let e=0;e<36;e++){let t=e/36*Math.PI*2,s=T7(-.3,.45-.15*a,Math.sin(t));if(!s)continue;let c=n(t).sub(r.O),l=c.dot(r.X),u=c.dot(r.su),d=c.dot(r.Z),f=0;for(;f<.19&&r.campo(l,u+f,d)<o;)f+=.008;i[e]=f*s}i=i.map((e,t)=>{let n=0;for(let e=-5;e<=5;e++)n=Math.max(n,i[(t+e+36)%36]*(1-.014*e*e));return n*T7(-.55,.55,Math.sin(t/36*Math.PI*2))});for(let e=0;e<4;e++)i=i.map((e,t)=>(i[(t+36-1)%36]+2*e+i[(t+1)%36])/4);r.alza=e=>{let t=(e/(Math.PI*2)%1+1)%1*36,n=Math.floor(t),r=t-n;return i[n%36]*(1-r)+i[(n+1)%36]*r}}function o9(e,t,n,r,i,a,o=0){if(n>.62)return i;let s=t9(e,t),c=1-T7(0,.44,n),l=Math.max(0,-Math.sin(r)),u=e.seduto?0:s.alza?.(r)??0,d=e.seduto?0:u*(1-T7(0,.62,n))-c*.034*l;if(w7.copy(a).addScaledVector(s.su,d),i.addScaledVector(s.su,d),!e.seduto){C7.subVectors(i,w7);let e=C7.length()||1;i.addScaledVector(C7,.024*T7(.02,.26,n)*(1-T7(.36,.62,n))*(.55+.45*Math.abs(Math.cos(r)))/e)}return n9(s,i,w7,.012+.006*c+o,2,e.seduto?.03:.12,.3*u*c)}function s9(e,t,n,r,i,a,o){let s=b7[r],c=x7[r],l=t9(t,n);i(e,s,c,(e,t,n)=>{let i=-Math.PI/2+(e/s)**.9*(Math.PI/2+.75),a=-Math.PI/2+t/c*Math.PI*2,o=Math.cos(i)*Math.cos(a),u=Math.sin(i),d=Math.cos(i)*Math.sin(a),f=.02,p=.36;for(let e=0;e<13;e++){let e=(f+p)/2;l.campo(o*e,u*e,d*e,2,!0)<[-.004,-.016,-.022][r]?f=e:p=e}n.copy(l.O).addScaledVector(l.X,o*f).addScaledVector(l.su,u*f).addScaledVector(l.Z,d*f)},a,o,0,!0,(e,t,n,r)=>i9(l,n,r))}const c9=(e,t,n)=>new P(e,t,n),l9=e=>Math.max(0,Math.min(1,e)),u9=e=>l9(e)**2*(3-2*l9(e)),d9=[[0,.074,.088],[.1,.092,.11],[.22,.098,.115],[.34,.089,.101],[.41,.081,.092],[.46,.076,.087],[.5,.074,.085],[.55,.074,.083],[.61,.069,.075],[.72,.076,.082],[.84,.07,.076],[.92,.079,.086],[.985,.081,.088],[1,.048,.056]],f9=[[0,.1,.22,.34,.41,.46,.5,.55,.61,.72,.84,.92,.985,1],[0,.15,.34,.41,.5,.55,.61,.72,.84,.92,.99,1],[0,.34,.48,.55,.64,.99,1]],p9=[12,8,6],m9=f9.map((e,t)=>Array.from({length:p9[t]+1},(e,n)=>{let r=-Math.PI/2+n/p9[t]*Math.PI*2;return[Math.cos(r),-Math.sin(r)]})),h9=.3;function g9(e,t,n,r,i){let a=e.anche[n].clone().addScaledVector(e.su,.03),o=e.ginocchia[n],s=e.piedi[n],c=o.clone().sub(s.p).normalize(),l=c9(0,1,0).applyQuaternion(s.q).lerp(c,t.tavola?.92:.65).normalize(),u=s.p.clone().add(c9(0,0,-.015).applyQuaternion(s.q)).clone().addScaledVector(l,t.tavola?.064:.058),d=o.clone().sub(a),f=u.clone().sub(o),p=d.length(),m=f.length();d.normalize(),f.normalize();let h=c9().crossVectors(d,f);h.lengthSq()<1e-8&&h.copy(e.assB).addScaledVector(d,-e.assB.dot(d)),h.normalize();let g=c9().crossVectors(d,h),_=c9().crossVectors(f,h),v=g.clone().add(_).normalize(),y=Math.atan2(e.assB.dot(v),e.assB.dot(h)),b=Math.cos(y),x=Math.sin(y),S=Math.sqrt(l9((1-d.dot(f))*.5)),C=Math.sqrt(1-S*S),w=t.largo>1?1.12:t.donna?.925:1,T=n?-1:1,E=c9().crossVectors(h,l).normalize(),D=c9().crossVectors(l,E),O=f9[r],ee=t9(e,t),k=c9(),te=O.map(e=>{let t=e,[n,r]=i(d9,e===.99?.985:t),a=1+(w-1)*(1-u9((t-.75)/.25)*.6);return{u:t,d:t<.55?(t-.55)*p/.55:(t-.55)*m/.45,x:n*a,z:r*a}});return{tagli:O,lati:p9[r],punto:(e,i,a)=>{let{u:s,d:c,x:p,z:y}=te[e],[w,O]=m9[r][i],A=w*T,ne=w*b-O*x,re=w*x+O*b,ie=Math.max(0,-re),j=Math.max(0,re),ae=p,oe=y;s<.41&&(ae-=Math.max(0,-A)*.01*(1-s/.41),oe+=.009*j*(1-s/.41));let se=1-u9((S-.69)/.22)*ie,ce=S*(.45+.55*ie)*se;if(s>=.34&&s<=.72){let e=s<=.4?1:s<=.46?-1:s<=.5?.9:s<.6?-.6:s<.7?.8:-.5;ae+=.006*ce*e*(.86+.25*A),oe+=.008*S*e*ie*se}if(s===.72&&(oe+=.016*ie),s===.61&&(oe+=.006*ie),(s===.61||s===.5)&&(oe+=.004*j*S),r===1&&(s===.61||s===.84)&&(ae+=.002,oe+=.003),s>.75&&s<1){let e=(s===.92?1:-.6)*(.003+.004*S)*(.78+.27*A),n=t.tavola?.006:.003;ae+=n,oe+=n+.003*j,ae+=e,oe+=e}if(s===1){let e=r===2?.68:.86;return a.copy(u).addScaledVector(D,ne*p*e).addScaledVector(E,re*y*e)}let le=.115+.155*ie*S+.018*j,ue=Math.min(0,c),M=Math.max(0,c),N=0;if(Math.abs(c)<le){let e=.5+.5*c/le;ue=-le*(1-e)**2,M=le*e*e,N=2*e*(1-e)}let P=.009*se*A*(s===.46||s===.61?-1:+(s===.92)),de=ne*ae,fe=re*oe;a.copy(o).addScaledVector(d,ue).addScaledVector(f,M);let F=Math.max(0,-ue/le),pe=Math.max(0,M/le),me=fe*(2-C)+le*S*(.52+.48*re)+.004*j*S;if(a.addScaledVector(h,de).addScaledVector(g,Math.min(1,F)*fe).addScaledVector(_,Math.min(1,pe)*fe).addScaledVector(v,N*me).addScaledVector(c<0?d:f,P),s<h9?r9(ee,a,k.copy(o).addScaledVector(d,ue),s===0?[-.004,-.022,-.034][r]:[.001,-.001,-.004][r],n):s<.47&&n9(ee,a,k.copy(o).addScaledVector(d,ue),.002,n,.075,0),s>.75){let e=u9((s-.75)/.23),t=(.01*re-.004*A)*e;a.addScaledVector(l,t),a.addScaledVector(l,(m-c)*e).addScaledVector(f,(m-c)*e).addScaledVector(D,de*e).addScaledVector(h,-de*e).addScaledVector(E,fe*e).addScaledVector(_,-fe*e)}},luce:(e,t,n,r)=>O[e]<h9?i9(ee,n,r):null}}const G=(e=0,t=0,n=0)=>new P(e,t,n),_9=G(0,1,0),v9=Math.PI/180,y9=(e,t,n)=>Math.min(n,Math.max(t,e)),b9=(e,t,n)=>{let r=y9((n-e)/(t-e),0,1);return r*r*(3-2*r)},x9=(e,t)=>{let n=0;for(;n<e.length-2&&t>e[n+1][0];)n++;let r=e[n],i=e[n+1],a=y9((t-r[0])/(i[0]-r[0]),0,1);return r.map((e,t)=>e+(i[t]-e)*a).slice(1)},S9=e=>{let t=Math.sin(e*127.1+311.7)*43758.5453;return t-Math.floor(t)},C9=1024,w9=1536,T9={giacca:[0,256,512,256],piuma:[512,256,512,256],manica:[0,512,256,256],gamba:[256,512,256,256],lente:[512,512,256,128],casco:[768,512,256,256],scarpa:[0,896,256,128],zaino:[256,896,512,128],spallaccio:[512,640,256,128],maglia:[768,896,208,128],bianco:[980,980,32,32]},E9=(e,t,n)=>[(e[0]+2+t*(e[2]-4))/C9,1-(e[1]+2+(1-n)*(e[3]-4))/w9],eS=E9(T9.bianco,.5,.5),tS=[184,70,656,600],nS=(e,t)=>[y9((e-tS[0])/tS[2],.004,.996)*.25,1-y9((t-tS[1])/tS[3],.004,.996)*256/w9];let rS=null,iS=null;if(typeof document<`u`){rS=document.createElement(`canvas`),rS.width=C9,rS.height=w9;let e=rS.getContext(`2d`);e.fillStyle=`#fff`,e.fillRect(0,0,C9,w9),iS=new go(rS),iS.colorSpace=g,iS.anisotropy=4}const aS=new Ts({vertexColors:!0,map:iS,roughness:.74,side:2});aS.onBeforeCompile=e=>{oS(e),gh(e,!1)};function oS(e){e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float lucido; varying float vL; flat varying float vBianco;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
      vL=lucido; vBianco=all(equal(uv,vec2(${eS.join(`,`)}))) ? 1. : 0.;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vL; flat varying float vBianco;`).replace(`#include <map_fragment>`,`
      if (vBianco < .5) {
        #include <map_fragment>
      }`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
roughnessFactor=vL>1.5?.16:vL>.5?.34:roughnessFactor;`).replace(`#include <metalnessmap_fragment>`,`#include <metalnessmap_fragment>
metalnessFactor=vL>1.5?.75:0.;`).replace(`#include <opaque_fragment>`,`outgoingLight+=diffuseColor.rgb*(vL>1.5?.32:vL<-.5?.3:vL>.24&&vL<.26?0.:.11);
#include <opaque_fragment>`)}const sS=()=>({P:[],N:[],U:[],Z:[],L:[],I:[]});function cS(e,t,n,r,i,a,o,s,c,l){return e.P.push(t,n,r),e.N.push(i,a,o),e.U.push(s[0],s[1]),e.Z.push(c),e.L.push(l),e.Z.length-1}const lS=G(),uS=G();function dS(e,t,n,r,i,a,o=0,s=!0,c=null){let l=n+1,u=new Float64Array((t+1)*l*3),d=new Float64Array((t+1)*l*3);for(let e=0;e<=t;e++)for(let t=0;t<=n;t++){r(e,t,lS);let n=(e*l+t)*3;u[n]=lS.x,u[n+1]=lS.y,u[n+2]=lS.z}for(let e=0;e<t;e++)for(let t=0;t<n;t++){let r=(e*l+t)*3,i=r+l*3,a=r+3,o=i+3,c=u[o]-u[r],f=u[o+1]-u[r+1],p=u[o+2]-u[r+2],m=u[a]-u[i],h=u[a+1]-u[i+1],g=u[a+2]-u[i+2],_=f*g-p*h,v=p*m-c*g,y=c*h-f*m,b=s&&t===n-1?e*l*3:a,x=s&&t===n-1?(e+1)*l*3:o;for(let e of[r,i,b,x])d[e]+=_,d[e+1]+=v,d[e+2]+=y}if(s)for(let e=0;e<=t;e++)d.copyWithin((e*l+n)*3,e*l*3,e*l*3+3);if(c)for(let e=0;e<=t;e++)for(let t=0;t<=n;t++){let n=(e*l+t)*3,r=c(e,t,lS.set(u[n],u[n+1],u[n+2]),uS);r&&(d[n]=r.x,d[n+1]=r.y,d[n+2]=r.z)}let f=/* @__PURE__ */ new Map;for(let r=0;r<t;r++)for(let t=0;t<n;t++){let n=typeof i==`function`?i(r,t):i,s=typeof o==`function`?o(n):o,c=[[r,t],[r+1,t],[r,t+1],[r+1,t+1]].map(([t,r])=>{let i=(t*l+r)*4096+n,o=f.get(i);if(o===void 0){let c=(t*l+r)*3,p=Math.hypot(d[c],d[c+1],d[c+2])||1;o=cS(e,u[c],u[c+1],u[c+2],d[c]/p,d[c+1]/p,d[c+2]/p,a?a(t,r,n):eS,n,s),f.set(i,o)}return o});e.I.push(c[0],c[1],c[2],c[1],c[3],c[2])}}function fS(e,t,n,r,i,a,o=0,s=null){let c=G().subVectors(n,t).cross(G().subVectors(i,t)).normalize(),l=[t,n,r,i].map((t,n)=>cS(e,t.x,t.y,t.z,c.x,c.y,c.z,s?s[n]:eS,a,o));e.I.push(l[0],l[1],l[2],l[0],l[2],l[3])}function pS(e,{tagli:t,lati:n,centro:r,raggi:i,assi:a,zona:o,uv:s,lucido:c=0,giro:l=-Math.PI/2,posa:u}){let d=t.length-1,f=G(),p=G(),m=G(),h=typeof t[0]==`function`?t:t.map(e=>()=>e);dS(e,d,n,(e,t,o)=>{let s=l+t/n*Math.PI*2,c=h[e](s);f.subVectors(r(Math.min(1,c+.04)),r(Math.max(0,c-.04))).normalize(),p.copy(typeof a==`function`?a(c):a),p.addScaledVector(f,-p.dot(f)).normalize(),m.crossVectors(p,f);let[d,g]=i(c,s);o.copy(r(c)).addScaledVector(p,Math.cos(s)*d).addScaledVector(m,Math.sin(s)*g),u?.(c,s,o,r(c))},o,s&&((e,t)=>s(t/n,h[e](l+t/n*Math.PI*2))),c)}function mS(e,t,n,r,i,a,o,s,c,l=0,u=-Math.PI/2){dS(e,o,s,(e,c,l)=>{let d=u+e/o*(Math.PI/2-u),f=-Math.PI/2+c/s*Math.PI*2;l.set(Math.cos(d)*Math.cos(f)*n,Math.sin(d)*r,Math.cos(d)*Math.sin(f)*i),a&&l.applyQuaternion(a),l.add(t)},c,null,l)}const hS=(e,t,n,r,i,a,o,s=0)=>{let c=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([e,o,s])=>{let c=G(e*n/2,o*r/2,s*i/2);return a&&c.applyQuaternion(a),c.add(t)});for(let[t,n,r,i]of[[4,5,6,7],[1,0,3,2],[5,1,2,6],[0,4,7,3],[7,6,2,3],[0,1,5,4]])fS(e,c[t],c[n],c[r],c[i],o,s)};function gS(e,t,n,r=.1){let i=e.distanceTo(t),a=i/(i+t.distanceTo(n)||1),o=r=>r<a?e.clone().lerp(t,r/a):t.clone().lerp(n,(r-a)/(1-a));return e=>{let t=Math.min(r,e,1-e);return o(e-t).add(o(e)).add(o(e+t)).divideScalar(3)}}const K={busto:1,braccio:2,gamba:3,viso:4,casco:5,maschera:6,berretto:7,guanto:8,scarpa:9,sci:10,bastone:11,capelli:12,sciarpa:13,zaino:14,tazza:15,tavola:16,collo:17,boccale:18,birra:19,imbottito:20},q=(e,t=0)=>K[e]*64+t,_S=.44,vS=.43,yS=.285,bS=.25,J=.13;function xS(e,t,n,r,i){let a=t.clone().sub(e),o=y9(a.length(),.08,(n+r)*.999);a.normalize();let s=(n*n-r*r+o*o)/(2*o),c=Math.sqrt(Math.max(0,n*n-s*s)),l=i.clone().addScaledVector(a,-i.dot(a));return l.lengthSq()<1e-6&&l.set(0,0,1).addScaledVector(a,-a.z),{mezzo:e.clone().addScaledVector(a,s).addScaledVector(l.normalize(),c),fine:e.clone().addScaledVector(a,o)}}const SS=new it,CS=(e,t)=>{let n=e.clone().normalize(),r=G().crossVectors(n,t).normalize(),i=G().crossVectors(r,n);return new N().setFromRotationMatrix(SS.makeBasis(r,n,i))},wS=(e,t,n)=>new N().setFromEuler(new mt(e,t,n,`YXZ`));function TS(e){let t=e.su.clone().normalize(),n=e.fr.clone().addScaledVector(t,-e.fr.dot(t)).normalize(),r=G().crossVectors(t,n),i=e.anca.clone(),a=(e.assB??G(r.x,0,r.z)).clone().normalize(),o=e.piedi.map(e=>e.p),s=[0,1].map(e=>i.clone().addScaledVector(a,e?-.092:.092));for(let e=0;e<5;e++)for(let e=0;e<2;e++){let t=s[e].distanceTo(o[e])-.86304;if(t>0){let n=o[e].clone().sub(s[e]).normalize().multiplyScalar(t);s[0].add(n),s[1].add(n),i.add(n)}}let c=[0,1].map(t=>xS(s[t],o[t],_S,vS,e.ginocchia[t]).mezzo),l=i.clone().addScaledVector(t,.47),u=[0,1].map(e=>l.clone().addScaledVector(r,e?-.168:.168).addScaledVector(t,-.01)),d=[],f=[];e.braccia.forEach((e,t)=>{let n=u[t];if(e.d){let t=n.clone().addScaledVector(e.d[0].clone().normalize(),yS);d.push(t),f.push(t.clone().addScaledVector(e.d[1].clone().normalize(),bS))}else{let r=xS(n,e.m,yS,bS,e.g??G(t?-1:1,-.5,-.4));d.push(r.mezzo),f.push(r.fine)}});let p=l.clone().addScaledVector(t,.212).addScaledVector(n,.03),m=e.qTesta??CS(t.clone().lerp(_9,.65),G(n.x,0,n.z).lengthSq()>.04?G(n.x,0,n.z):n).multiply(wS(e.testa?.[0]??0,e.testa?.[1]??0,e.testa?.[2]??0));return{...e,anca:i,su:t,fr:n,sx:r,assB:a,anche:s,cav:o,ginocchia:c,petto:l,spalle:u,gomiti:d,mani:f,testa:p,qTesta:m}}const ES=[[-.118,.022,.05,.035],[-.104,.043,.078,.05],[-.082,.058,.084,.07],[-.062,.068,.085,.085],[-.04,.074,.084,.094],[-.015,.077,.084,.098],[.012,.078,.082,.099],[.042,.078,.089,.098],[.075,.068,.08,.088],[.1,.045,.055,.062],[.116,.004,.004,.004]],eC=[[-.12,520],[-.098,488],[-.058,408],[-.032,357],[.005,291],[.03,250],[.06,172],[.12,80]],tC=[[-180,-130,-88,-60,-40,-23,-9,0,9,23,40,60,88,130,180],[-180,-110,-60,-28,0,28,60,110,180],[-180,-90,-40,0,40,90,180]],nC=[[-.118,-.102,-.084,-.064,-.05,-.034,-.02,-.004,.01,.026,.046,.07],[-.115,-.085,-.05,-.025,.006,.045,.08],[-.11,-.05,.005,.06]];function rC(e,t,n){let r=tC[n].map(e=>-e*v9),i=nC[n];dS(e,i.length-1,r.length-1,(e,a,o)=>{let s=r[a],c=i[e],[l,u,d]=x9(ES,c),f=Math.cos(s),p=f>0?u:d,m=Math.exp(-((s/.2)**2))*Math.exp(c<-.03?-(((c+.032)/.012)**2):-(((c+.032)/.034)**2)),h=Math.exp(-(((Math.abs(s)-.44)/.2)**2)-((c-.006)/.017)**2);p+=m*.024*(n<2)-h*.007*Math.max(0,f),o.set(Math.sin(s)*l,c,f*p).applyMatrix4(t)},q(`viso`),(e,t)=>nS(512+r[t]*152,x9(eC,i[e])[0]),-1)}const iC=(e,t)=>t.set(e[0]*.885,e[1]*.84+.027,-e[2]*.885-.004),aC={monte:(e,t)=>t>1.42?2:t>1.12?1:t>.92?3:0,gara:(e,t)=>Math.abs(e)>.5&&t>1&&t<1.3?1:t>1.3&&t<1.5&&Math.abs(e)>.9?3:0,parco:(e,t)=>t>1.42?2:0,bosco:(e,t)=>t>1.4?2:Math.abs(Math.sin(e)*Math.sin(t))<.4?3:0,visiera:(e,t)=>Math.abs(Math.sin(e)*Math.sin(t))<.24?1:t>1.42?2:0,bimbo:(e,t)=>+(t>1.36),soccorso:(e,t)=>+(t>1.18&&t<1.36)};function oC(e,t,n,r=`monte`){let i=h7(r),a=i.T,o=[28,14,8][n],s=[[.012,.16,.32,.46,.58,.68,.78,.88,.955,1],[.02,.36,.62,.8,.94,1],[.03,.6,1]][n],c=e=>Math.PI-e/o*Math.PI*2,l=aC[r]??aC.monte,u=e=>n===2&&a.morbide&&Math.abs(e)>1.25&&Math.abs(e)<2.1?i.verso(-.09):i.fondo(e),d=s.length-1,f=(e,n,r,a)=>iC(i.punto(e,n,r),a).applyMatrix4(t);if(dS(e,d,o,(e,t,r)=>f(c(t),s[d-e]*u(c(t)),n||s[d-e]<1?0:.002,r),(e,t)=>{let r=(s[d-e]+s[d-1-e])/2,a=Math.atan2(Math.sin(c(t+.5)),Math.cos(c(t+.5)));return!n&&s[d-e]===1?q(`casco`,2):q(`casco`,l(a,r*i.fondo(a)))},(e,t)=>E9(T9.casco,t/o,1-s[d-e]),1),dS(e,1,o,(e,t,n)=>f(c(t),e?8e-4:s[0]*u(c(t)),0,n),q(`casco`,l(0,.05)),null,1),n===2)return;let p=n?4:8;for(let r of i.prese){let i=G(),a=Array.from({length:p},(e,t)=>{let[a,o]=r((t+(n?0:.5))/p,1.12),s=f(a,o,.0016,G());return i.addScaledVector(s,1/p),s}),o=i.clone().sub(G(0,.02,0).applyMatrix4(t)).normalize(),s=G().subVectors(a[1],a[0]).cross(G().subVectors(a[2],a[0])).dot(o)>0,c=a.map(t=>cS(e,t.x,t.y,t.z,o.x,o.y,o.z,eS,q(`casco`,4),0));for(let t=1;t+1<p;t++)s?e.I.push(c[0],c[t],c[t+1]):e.I.push(c[0],c[t+1],c[t])}if(a.morbide)for(let r of[-1,1])dS(e,n?2:4,n?3:6,(e,a,o)=>{let s=e/(n?2:4),c=a/(n?3:6),l=r*(1.65-r*(c-.5)*1.06),u=_7(l),d=u+(i.bordo(l)+.01-u)*s;iC(i.quota(l,d,-.002+.006*Math.sin(Math.PI*Math.min(1,.15+s*.7))*Math.sin(Math.PI*(.1+.8*c))),o).applyMatrix4(t)},q(`casco`,2),null,0,!1);let m=a.visierina??a.frontino;if(m&&dS(e,1,n?4:10,(e,t,r)=>{let a=(.5-t/(n?4:10))*2,o=Math.max(0,Math.cos(a*1.5))**.6;f(a,i.fondo(a)+(e?-.06:.02),e?.001:.002+m*o,r)},q(`casco`,a.visierina?0:2),null,1,!1),a.orso)for(let t of[-1,1])mS(e,f(t*.92,.74,.016,G()),.021,.022,.009,null,n?3:5,n?6:10,q(`casco`,1),1);a.mentoniera&&!n&&pS(e,{tagli:[0,.12,.25,.38,.5,.62,.75,.88,1],lati:5,centro:e=>{let n=(e-.5)*Math.PI,r=Math.cos(n);return iC([.112*Math.sin(n),-.074-.03*r**.8,-.03-.142*r**.8],G()).applyMatrix4(t)},assi:G(0,1,0).transformDirection(t),raggi:e=>e>.26&&e<.74?[.0062,.0062]:[.004,.004],zona:e=>q(`casco`,e>1&&e<6?4:5),lucido:1}),a.visiera&&dS(e,n?2:5,n?6:14,(e,r,a)=>{let o=1-e/(n?2:5),s=(.5-r/(n?6:14))*2.84,c=Math.abs(s)/1.42,l=Math.exp(-((s/.2)**2)),u=.046-.034*c**3,d=u+(-.066+.02*l+.05*c**3.2-u)*o,f=i.quota(s,Math.max(d,0),.0065);iC([f[0]*(1+.04*(1-c)),d,f[2]-.007*(1-c*c)-.05*Math.max(0,-d)*Math.cos(s)],a).applyMatrix4(t)},e=>!n&&(e===0||e===4)?q(`maschera`,1):q(`maschera`),(e,t)=>E9(T9.lente,t/(n?6:14),e/(n?2:5)),e=>e===q(`maschera`)?2:1,!1)}function sC(e,t,n,r,i,a=`sfera`,o=h7(`monte`)){let s=y7[a],c=.0835*Math.max(.98,s.lato/1.07),l=i?.036:iC(o.punto(0,o.fondo(0),0),G()).y+.004,u=-.0375-(s.basso-.031)*.45,d=2/s.angoli,f=[12,6,2][n],p=n?Array.from({length:f+1},(e,t)=>t/f):[0,.03,.11,.24,.37,.44,.5,.56,.63,.76,.89,.97,1],m=n?[0,.5,1]:[0,.12,.5,.88,1],h=(e,t)=>{let[n,r]=x9(ES,t),i=Math.min(.985,Math.abs(e)/n);return r*Math.sqrt(1-i*i)},g=r&&i?.062:0,_=(e,n,a,f)=>{let p=(.5-e)*2,m=Math.abs(p),_=c*p*(1-.06*a),v=Math.exp(-((p/.17)**2)),y=Math.max(.4,(1-m**s.angoli)**d),b=.003,x=b+(l-b)*(.25+.75*y)-.002*m*m,S=b+(u-b)*y+.016*v,C=S+(x-S)*n;if(r&&!i){let e=p*1.02;return iC(o.punto(e,o.verso(.062)-(C-.004)/.118,.018*(1-a)+.0035+(.003+(s.bombo??0))*Math.sin(n*Math.PI)*(1-a)),f).applyMatrix4(t)}let w=(.0015+(s.bombo??0)*.7)*Math.sin(n*Math.PI)*(1-.5*m),T=.10700000000000001-.045*m**2.6+w,E=h(_,C)+.001,D=a?Math.min(E,T-.004):T;return g&&(D=(a?.092:.11)-.05*m**2.4-.022*n),f.set(_,C+g,D).applyMatrix4(t)},v=m.length-1,y=p.length-1;dS(e,v,y,(e,t,n)=>_(p[t],m[e],0,n),(e,t)=>!n&&s.telaio&&(e===0||e===v-1||t===0||t===y-1)?q(`maschera`,1):q(`maschera`),(e,t)=>E9(T9.lente,1-p[t],m[e]),e=>e===q(`maschera`)?2:1,!1);{let t=[...p.map(e=>[e,0]),...m.slice(1).map(e=>[1,e]),...p.slice(0,-1).reverse().map(e=>[e,1]),...m.slice(0,-1).reverse().map(e=>[0,e])];n<2&&dS(e,1,t.length-1,(e,n,r)=>_(...t[n],+!e,r),q(`maschera`,1),null,0,!1)}if(n===2)return;let b=n?5:12,x=e=>-1.14-e/b*(Math.PI*2-2.28);dS(e,n?1:3,b,(e,a,s)=>{let c=e/(n?1:3);if(!i){let e=x(a),n=Math.sin(a/b*Math.PI),i=(r?.05-.05*n:-.0285+.031*n)+(c-.5)*.04,l=o.T.morbide&&i<o.bordo(e)+.016?v7(o,e,i,.004):o.quota(e,i,.005),u=o.quota(e,i,.005);return iC(Math.hypot(l[0],l[2])>Math.hypot(u[0],u[2])?l:u,s).applyMatrix4(t)}let l=.95,u=-.012+.032*c+g*(1-.25*Math.sin(a/b*Math.PI)),d=x(a),f=Math.sqrt(Math.max(.1,1-((u-.012)/.125)**2));s.set(.104*l*f*Math.sin(d),u,.121*l*f*Math.cos(d)-.004).applyMatrix4(t)},e=>!n&&e===1?q(`maschera`,3):q(`maschera`,2),null,0,!1)}function cC(e,t,n){let r=[16,8,4][n],i=[1,2,1][n]??1;if(dS(e,i,r,(e,n,a)=>{let o=(.5-n/r)*2,s=Math.abs(o),c=Math.exp(-((o/.13)**2)),l=Math.max(0,1-Math.abs((s-.55)/.47)**2.6)**.5,u=.008-.03*l+.004*c,d=.01+.012*l-.002*c;a.set(.07*o,u+(d-u)*e/i,.0955-.04*s**2.4+.002*Math.sin(e/i*Math.PI)).applyMatrix4(t)},q(`maschera`),(e,t)=>E9(T9.lente,t/r,e/i),2,!1),n<2)for(let n of[-1,1])dS(e,1,2,(e,r,i)=>{let a=n>0?r/2:1-r/2;i.set(n*(.0705+.0105*Math.min(1,a*2)),.008+(e?.0035:-.0035)-.004*a,.055-.062*a).applyMatrix4(t)},q(`maschera`,1),null,1,!1)}function lC(e,t,n,r=`pompon`){let i=[28,14,8][n],a=e=>Math.PI-e/i*Math.PI*2,o=e=>Math.abs(Math.atan2(Math.sin(e),Math.cos(e))),s=(e,t)=>E9(T9.maglia,Math.abs(56/i*t/8%2-1),Math.abs(e%2-1)),c=(e,t,n,r)=>{let[i,a,o]=x9(ES,y9(t,-.1,.116)),s=Math.cos(e);return r.set(Math.sin(e)*(i+n),t,s*((s>0?a:o)+n))},l=e=>.04-.056*b9(.6,1.5,o(e))-.012*b9(1.7,2.9,o(e));if(r===`fascia`){let r=[6,4,2][n];return dS(e,r,i,(e,n,i)=>{let s=a(n),u=e/r*2-1,d=l(s)+.02+u*(.026+.014*Math.exp(-(((o(s)-1.6)/.6)**2)));c(s,d,.0035+.0065*Math.sqrt(Math.max(0,1-Math.abs(u)**5)),i).applyMatrix4(t)},e=>q(`berretto`,n===2||e>0&&e<r-1?0:1),s)}let u=r===`cappellino`,d=[7,4,2][n],f=u?.127:r===`marinaio`?.126:.134,p=u?.007:.0068,m=u?e=>.05-.03*b9(.7,1.8,o(e)):l;if(dS(e,d,i,(e,r,i)=>{let o=a(r),s=1-e/d,c=m(o),l=c+(f-c)*Math.cos(s*Math.PI/2)**(u?.72:.86),h=Math.max(.01,Math.sin(s*Math.PI/2))**.55,[g,_,v]=x9(ES,Math.min(.045,c+.02)),y=Math.cos(o),b=n||u?0:.0022*Math.sin(o*5+s*4)*Math.sin(s*Math.PI);i.set(Math.sin(o)*(g+p+b)*h,l,y*((y>0?_:v)+p+b+(u&&y>0?.006*Math.sin(s*Math.PI):0))*h).applyMatrix4(t)},e=>u||n?q(`berretto`):q(`berretto`,e===2?1:e===3?2:0),u?null:s),u){let r=[12,8,4][n],i=n?1:3,a=(e,n,r,i)=>{let a=e*2-1,o=a*1.1;c(o,m(o)+.002,.005,i);let s=i.x,l=.068*Math.sqrt(Math.max(0,1-Math.abs(a)**2.5))*n;i.set(s*(1+.08*n),i.y-.022*(s/.08)**2*n-.12*l+r,i.z+l).applyMatrix4(t)};dS(e,i,r,(e,t,n)=>a(1-t/r,e/i,.0015,n),q(`berretto`,1),null,0,!1),dS(e,i,r,(e,t,n)=>a(t/r,e/i,-.0015,n),q(`berretto`,1),null,0,!1),n<2&&mS(e,G(0,f+.001,0).applyMatrix4(t),.006,.004,.006,null,2,5,q(`berretto`,1));return}let h=r===`marinaio`?.044:.054,g=n===2?[[-.05,.004],[.1,.012],[1,.011]]:[[-.02,.002],[-.06,.008],[.08,.0128],[.55,.0138],[.97,.0125],[1,.006]];if(dS(e,g.length-1,i,(e,r,i)=>{let o=a(r),[s,u]=g[e];c(o,l(o)+s*h,u+(n?0:(r%2?9e-4:-9e-4)*b9(.004,.012,u)),i).applyMatrix4(t)},q(`berretto`,r===`marinaio`?0:1),s),r===`pompon`&&n<2){let r=n?5:9,i=n?8:16,a=G(0,f+.024,-.004);dS(e,r,i,(e,n,o)=>{let s=(e/r-.5)*Math.PI,c=n/i*Math.PI*2,l=.031*(1+(e&&e<r?.3*(S9(e*31+n%i*7)-.5):0));o.set(-Math.cos(s)*Math.sin(c)*l,Math.sin(s)*l,Math.cos(s)*Math.cos(c)*l).add(a).applyMatrix4(t)},q(`berretto`,2),s)}else r===`pompon`&&mS(e,G(0,f+.022,-.004).applyMatrix4(t),.031,.031,.031,null,2,5,q(`berretto`,2))}function uC(e,t,n,r,i=!1){let a=new it().compose(t.testa,t.qTesta,G(1,1,1).multiplyScalar(n.bimbo?1.16:1));i?og(e,a,n,{griglia:dS,Z:q,tab:x9,TL:ES,SY:eC,uvViso:nS,nuovoBanco:sS,V:G}):rC(e,a,r);let o=t.petto.clone().addScaledVector(t.su,.05),s=G(0,-.07,-.006).applyMatrix4(a);if(pS(e,{tagli:[0,.5,1],lati:[10,6,4][r],centro:e=>o.clone().lerp(s,e),assi:t.sx,raggi:()=>[.052,.055],zona:q(`viso`),uv:e=>nS(440+e*144,600),lucido:-1}),n.berretto?lC(e,a,r,n.berretto):oC(e,a,r,n.casco),n.maschera===`giu`||n.maschera===`su`?sC(e,a,r,n.maschera===`su`,n.berretto,n.occhiali,h7(n.casco??`monte`)):n.maschera===`occhiali`&&cC(e,a,r),!i&&n.capelli===`lunghi`){let t=[10,6,4][r];dS(e,r?1:3,t,(e,n,i)=>{let o=1-e/(r?1:3),s=Math.PI+(n/t-.5)*-3.3,c=.086+.028*o+.004*Math.sin(n*4.7)*o;i.set(c*Math.sin(s)*1.05,-.005-.165*o-.012*o*Math.abs(Math.sin(n*3.1)),c*Math.cos(s)-.006).applyMatrix4(a)},q(`capelli`),null,0,!1)}if(!i&&n.capelli===`coda`){let i=gS(G(0,-.02,-.098),G(0,-.075,-.155),G(.015,-.2,-.158),.2);pS(e,{tagli:r?[0,.5,1]:[0,.2,.45,.7,.88,1],lati:r?4:7,centro:e=>i(e).applyMatrix4(a),assi:G(1,0,0).applyQuaternion(t.qTesta),raggi:e=>{let t=.012+.026*Math.sin(Math.min(1,e*1.15)*Math.PI)*(n.bimbo?.9:1);return[e>.98?.001:t,e>.98?.001:t]},zona:q(`capelli`)})}if(n.sciarpa&&r<2){let t=r?6:14;dS(e,r?2:3,t,(e,n,i)=>{let o=e/(r?2:3),s=-.15+o*.046,c=(.5-n/t)*4.4,[l,u,d]=x9(ES,Math.max(-.1,s)),f=Math.cos(c),p=Math.exp(-((c/.3)**2))*b9(.5,1,o);i.set((l+.009)*Math.sin(c),s,f*((f>0?u:d)+.011+p*.012)).applyMatrix4(a)},q(`sciarpa`),null,0,!1)}}const dC=[[0,.188,.142],[.14,.182,.136],[.33,.162,.118],[.52,.164,.12],[.72,.19,.128],[.84,.196,.118],[.92,.15,.098],[.97,.094,.082],[1,.07,.07]],fC=[[0,.03,.035],[.07,.07,.076],[.16,.078,.082],[.34,.066,.069],[.52,.058,.061],[.62,.062,.064],[.86,.049,.051],[1,.045,.047]];function pC(e){let t=(e,t)=>n=>e+t*Math.abs(Math.cos(n)),n=e=>t=>.775-.045*Math.max(0,Math.sin(t))**3-e,r=t(.495,-.102),i=t(.66,-.13),a=e=>()=>e;return e===0?[a(0),a(.085),a(.2),a(.32),r,i,n(.03),n(0),a(.84),a(.91),a(.965),a(1)]:e===1?[a(0),a(.085),r,i,n(.03),n(0),a(.91),a(1)]:[a(0),a(.085),r,i,n(0),a(1)]}const mC=[[0,1,1,1,2,3,4,5,5,5,5],[0,1,2,3,4,5,5],[0,1,2,3,5]],hC=/* @__PURE__ */ new WeakMap;function gC(e,t){let n=hC.get(e);if(n)return n;let r=gS(e.anca.clone().addScaledVector(e.su,e.seduto?-.01:t.largo>1?-.11:-.06),e.anca.clone().addScaledVector(e.su,.18),e.petto.clone().addScaledVector(e.su,.085),.16),i=t=>e.assB.clone().lerp(e.sx,y9((t-.15)/.6,0,1)).normalize(),a=(e,n)=>{let[r,i]=x9(dC,e),a=1+(t.piuma&&e<.93?.085*Math.abs(Math.sin(e*7*Math.PI))+.02:0),o=e<.6?t.largo:1+(t.largo-1)*.5,s=t.donna&&Math.sin(n)>0?.018*Math.exp(-(((e-.66)/.1)**2))*Math.sin(n):0;return[r*a*o*(t.donna?.94:1),i*a*o+s]},o=(e,t,n=0)=>{let o=r(Math.min(1,e+.04)).sub(r(Math.max(0,e-.04))).normalize(),s=i(e);s.addScaledVector(o,-s.dot(o)).normalize();let c=G().crossVectors(s,o),[l,u]=a(e,t);return r(e).addScaledVector(s,Math.cos(t)*(l+n)).addScaledVector(c,Math.sin(t)*(u+n))};return a9(e,t,e=>o(0,e)),hC.set(e,n={centro:r,assi:i,raggi:a,punto:(n,i,a=0)=>o9(e,t,n,i,o(n,i,a),r(n),a)}),n}function _C(e,t,n,r){let i=gC(t,n),a=[18,10,6][r],o=pC(r),s=mC[r];pS(e,{tagli:o,lati:a,centro:i.centro,assi:i.assi,raggi:i.raggi,posa:(e,r,i,a)=>o9(t,n,e,r,i,a),zona:(e,t)=>{let n=-Math.PI/2+(t+.5)/a*Math.PI*2;return q(`busto`,s[e]*2+ +(Math.abs(Math.cos(n))>.86))},uv:(e,t)=>E9(n.piuma?T9.piuma:T9.giacca,e,t)});let c=t.petto.clone().addScaledVector(t.su,.055),l=[14,8,6][r],u=t.petto.clone().addScaledVector(t.su,.14).addScaledVector(t.fr,.014);pS(e,{tagli:[0,.6,1],lati:l,centro:e=>c.clone().lerp(u,e),assi:t.sx,raggi:e=>e>.9?[.066,.068]:[.08-e*.012,.078-e*.008],zona:q(`collo`)})}function vC(e,t,n,r,i){let a=r?-1:1,o=gS(t.spalle[r].clone().addScaledVector(t.sx,-a*.055).addScaledVector(t.su,-.008),t.gomiti[r],t.mani[r],.12),s=[[0,.07,.16,.24,.31,.39,.45,.5,.55,.61,.7,.79,.87,.93,1],[0,.1,.24,.31,.43,.5,.58,.79,.87,1],[0,.24,.5,.79,1]][i],c=e=>e<.24?0:e<.31?1:e<.58?2:e<.87?3:4;pS(e,{tagli:s,lati:[9,6,4][i],centro:o,assi:t.sx.clone().add(G(0,.001,0)),giro:r?-Math.PI:0,raggi:e=>{let[t,r]=x9(fC,e),i=1+(n.piuma&&e<.85&&e>.05?.1*Math.abs(Math.sin(e*6*Math.PI)):0),a=(n.largo>1?1.14:n.donna?.93:1)*i*(1-.4*y9((e-.78)/.17,0,1));return[t*a,r*a]},zona:e=>q(`braccio`,c((s[e]+s[e+1])/2)),uv:(e,t)=>E9(T9.manica,e,1-t)});let l=t.mani[r].clone().sub(t.gomiti[r]).normalize(),u=CS(l,G(-a,.2,0)),d=t.mani[r];pS(e,{tagli:[0,.45,.8,1],lati:[8,6,4][i],centro:e=>d.clone().addScaledVector(l,-.085+e*.105),assi:t.sx,raggi:e=>e<.1?[.056,.058]:e<.6?[.05,.052]:e<.9?[.043,.045]:[.024,.026],zona:e=>q(`guanto`,+(e===0))});let f=i<2&&om(t,r);if(f)return gm(e,f,dS,q(`guanto`),i);dS(e,[5,3,2][i],[8,6,4][i],bm(d,u,i),q(`guanto`)),i||dS(e,3,6,function(e,t){return(n,r,i)=>{let[a,o,s]=xm[n],c=-Tp/2+nm*r/6;i.set(o*em(c)*.001,a*.001,s*Ep(c)*.001).applyQuaternion(t).add(e)}}(d.clone().addScaledVector(l,.04).addScaledVector(t.sx,-a*.022).addScaledVector(t.fr,.032),u),q(`guanto`))}function yC(e,t,n,r,i){let{tagli:a,lati:o,punto:s,luce:c}=g9(t,n,r,i,x9),l=e=>e<.45?0:e<.6?1:e<.84?2:3;dS(e,a.length-1,o,s,(e,t)=>{let n=-Math.PI/2+(t+.5)/o*Math.PI*2,i=(r?-1:1)*Math.cos(n)>.85;return q(`gamba`,l((a[e]+a[e+1])/2)*2+ +!!i)},(e,t)=>E9(T9.gamba,hh(r,t,o),1-a[e]),0,!0,c)}function bC(e,t,n,r,i){let a=n.tavola?5:0;mh(e,t,n,r,i,dS,fS,e=>q(`scarpa`,a+e),(e,t)=>E9(T9.scarpa,e,t))}const xC=e=>fl[e.donna?`tuttofare`:e.zaino?`libero`:e.sciarpa?`slalom`:e.berretto||e.bimbo?`pista`:`gigante`],SC=e=>e.bimbo?pl:xC(e),CC=C_(`cresta`),wC=C_(`t-cresta`),TC=(e,[t,n],r)=>{let[i,a]=w_(e,t,n,r);return[i/C9,1-(C9+a)/w9]};function EC(e,t,n,r,i,a){for(let[o,s,c,l]of t)fS(e,...o.map(e=>n(G(...e))),q(r,c?0:s===B.fianco?1:l+1),c?a:1,c&&c.map(e=>TC(i,e,s===B.soletta)))}function ew(e,t,n,r,i){let a=SC(i);EC(e,[...e1(a,r),...n1(a,r,.037)],e=>(e.z+=.03,e.applyQuaternion(n).add(t)),`sci`,CC,1.25)}function tw(e,t,n,r){let i=hl[n.zaino?`direzionale`:`ognidove`],a=t.tavola,o=e=>e.applyQuaternion(a.q).add(a.p);EC(e,e1(i,r,!0),o,`tavola`,wC,1.3);for(let n of[0,1]){let s=t.piedi[n],c=a.inMano||a.libero===n,l=e=>(e.y-=J,e.z+=.03,e.applyQuaternion(s.q).add(s.p)),u=X(n);EC(e,o1(i,r,c?u*r1:0,a.inMano?Math.PI/2-u*.2:c?-Math.PI/2-.12:0,.037,!!a.inMano),c?o:l,`tavola`,wC,1)}}function nw(e,t,n,r){let i=t.mani[1],a=G(0,1,0).applyAxisAngle(G(1,0,0),-n),o=i.clone().addScaledVector(i.clone().sub(t.gomiti[1]).normalize(),.08).addScaledVector(a,.02),s=(t,n,r,i,s,c)=>pS(e,{tagli:[0,.04,.96,1],lati:c,centro:e=>o.clone().addScaledVector(a,t+e*(n-t)),assi:G(1,0,0),raggi:e=>e<.01||e>.99?[.001,.001]:[r,r],zona:i,lucido:s});s(-.085,.06,.052,q(`birra`),1,r?6:9),s(.055,.105,.057,q(`boccale`),0,r?6:9);let c=G(-1,0,0);for(let[t,n]of[[.035,.075],[-.045,.075]])hS(e,o.clone().addScaledVector(a,t).addScaledVector(c,n),.05,.016,.016,null,q(`boccale`,1),1);hS(e,o.clone().addScaledVector(a,-.005).addScaledVector(c,.1),.016,.096,.016,null,q(`boccale`,1),1)}const rw={cresta:{alto:.44,w:.132,d:.15,file:[[0,.5,.3],[.03,.86,.78],[.13,1,1],[.24,1,1.02],[.42,1,1],[.62,.98,.92],[.77,.95,.8],[.9,.84,.6],[.97,.62,.36],[1,.3,.14]],tasca:[2,6]},vetta:{alto:.49,w:.136,d:.16,file:[[0,.5,.3],[.03,.86,.8],[.12,1,1],[.24,1,1.02],[.52,.98,.98],[.76,.95,.86],[.78,1.06,1.02],[.9,1.06,1],[.98,.84,.74],[1,.4,.3]],tasca:[2,4],cappuccio:6},lampo:{alto:.39,w:.118,d:.108,file:[[0,.5,.3],[.03,.86,.8],[.13,1,1],[.3,1,1.02],[.52,.98,.98],[.7,.95,.88],[.84,.88,.7],[.93,.74,.5],[.98,.52,.28],[1,.3,.14]],tasca:[3,5]}};function iw(e,t,n,r){let i=rw[n.zaino]??rw.cresta,a=gC(t,n),o=CS(t.su,t.fr),s=a.punto(.6,-Math.PI/2,-.004),c=a.punto(.2,-Math.PI/2,0).sub(t.petto).dot(t.su),l=t.petto.clone().addScaledVector(t.su,c+.02),u=s.clone().sub(t.petto).dot(t.fr),d=r===0?i.file.map((e,t)=>t):r===1?[0,1,2,4,6,7,9]:[0,1,6,9];[16,10,6][r];let f=(e,t)=>Math.sign(e)*Math.abs(e)**t,p=r===0?[.5,.56,.63,.7,.735,.77,.86,.94,1]:r===1?[.5,.62,.735,.86,1]:[.5,.68,1],m=[...p.map(e=>(e-.5)*2*Math.PI-Math.PI),.45],h=m.length,g=[0];for(let e=1;e<p.length;e++){let t=e=>[f(Math.cos(e),.55)*i.w,f(Math.max(0,-Math.sin(e)),.7)*i.d],n=t(m[e-1]),r=t(m[e]);g.push(g[e-1]+Math.hypot(n[0]-r[0],n[1]-r[1]))}if(dS(e,d.length-1,h,(e,n,r)=>{let[a,s,c]=i.file[d[e]],p=m[n%h],g=i.tasca,_=d[e],v=Math.max(0,-Math.sin(p)),y=_>=g[0]&&_<=g[1]&&v>.62?.018:0;r.set(f(Math.cos(p),.55)*i.w*s,a*i.alto,p>0?.012:-(f(v,.7)*i.d*c+y)),p>0&&(r.x=i.w*s*.5),r.applyQuaternion(o).add(l).addScaledVector(t.fr,u)},(e,t)=>{let n=d[e],r=(m[t%h]+m[Math.min(h-1,t+1)])/2;return q(`zaino`,n<1?2:n>=(i.cappuccio??99)?1:+(n>=i.tasca[0]&&n<i.tasca[1]&&-Math.sin(r)>.62))},(e,t)=>E9(T9.zaino,t<p.length?1-g[t]/g.at(-1):+(t===h),i.file[d[e]][0])),r===2)return;let _=(n,r,i,o,s)=>{let c=new ns(n.map(([e,t])=>G(e,t,0))),l=Array.from({length:r+1},(e,t)=>{let n=c.getPoint(t/r);return[a.punto(n.x,n.y),n]});dS(e,r,3,(e,n,s)=>{let[c,u]=l[e],d=l[Math.min(r,e+1)][0].clone().sub(l[Math.max(0,e-1)][0]).normalize(),f=a.punto(u.x,u.y,.02).sub(c).normalize();u.x>.9&&f.addScaledVector(t.su,(u.x-.9)*14).normalize();let p=G().crossVectors(f,d).normalize();s.copy(c).addScaledVector(p,(n<2?-1:1)*i/2*(n===0||n===3?1:.72)).addScaledVector(f,n===0||n===3?-.003:o)},s,s===q(`zaino`,0)?(e,t)=>E9(T9.spallaccio,[0,.14,.86,1][t],e/r):null,0,!1)},v=Math.PI/2;for(let n of[-1,1])if(_([[.8,-v+n*.42],[.925,-v+n*.62],[.955,n>0?0:-Math.PI],[.9,-v+n*(Math.PI-.8)],[.76,-v+n*(Math.PI-.62)],[.6,-v+n*(Math.PI-.66)],[.47,-v+n*(Math.PI-.86)]],r?6:14,.056,.014,q(`zaino`,0)),_([[.47,-v+n*(Math.PI-.86)],[.4,-v+n*1.75],[.34,-v+n*1.1],[.3,-v+n*.7]],r?3:7,.022,.004,q(`zaino`,2)),!r)for(let r of[.32,.66]){let a=n*i.w,s=(e,s)=>G(a*.99+n*s,r*i.alto,e).applyQuaternion(o).add(l).addScaledVector(t.fr,u);hS(e,s(-i.d*.52,.004),.008,.02,i.d*.62,o,q(`zaino`,2),.3),hS(e,s(-i.d*.6,.008),.012,.027,.036,o,q(`zaino`,2),.6)}if(r)return;_([[.68,v+.62],[.67,v],[.68,v-.62]].reverse(),5,.02,.005,q(`zaino`,2));{let t=a.punto(.67,v,.007);hS(e,t,.036,.024,.01,o,q(`zaino`,3),.6)}n.zaino!==`lampo`&&(_([[.215,-.9],[.2,0],[.195,.8],[.19,v]],9,.036,.007,q(`zaino`,2)),_([[.19,v],[.195,Math.PI-.8],[.2,Math.PI],[.215,Math.PI+.9]],9,.036,.007,q(`zaino`,2)),hS(e,a.punto(.19,v,.008),.05,.034,.012,o,q(`zaino`,2),.6));let y=i.alto*.985,b=(e,n,r)=>G(e,n,r).applyQuaternion(o).add(l).addScaledVector(t.fr,u);hS(e,b(0,y+.016,-.022),.072,.008,.016,o,q(`zaino`,2));for(let t of[-1,1])hS(e,b(t*.034,y+.002,-.022),.008,.032,.016,o,q(`zaino`,2));for(let t of[-1,1]){let n=i.file[i.tasca[1]],r=n[0]*i.alto+.006;hS(e,b(t*.03,r,-(i.d*n[2]+.017)),.058,.01,.006,o,q(`zaino`,2),.3)}hS(e,b(.062,i.file[i.tasca[1]][0]*i.alto-.008,-(i.d*i.file[i.tasca[1]][2]+.016)),.006,.024,.006,o,q(`zaino`,3))}const aw={gamba:K.gamba,griglia:dS,Z:q,tubo:pS,uvQ:E9,Q:T9,lineaBusto:gC,tagliBusto:pC,bande:mC[0],tab:x9,MANICA:fC,spezzata:gS,verso:CS},ow=[K.busto,K.braccio,K.collo,K.guanto],sw=[K.viso,K.capelli,K.berretto,K.casco,K.maschera,K.sciarpa];function cw(e,t,n,r){ih(t),_C(e,t,n,r),s9(e,t,n,r,dS,q(`gamba`),(e,t)=>E9(T9.gamba,.12+.1*Math.abs(Math.sin(t)),.93));for(let i of[0,1])yC(e,t,n,i,r),vC(e,t,n,i,r),bC(e,t,n,i,r);if(uC(e,t,n,r),n.zaino&&!t.senzaZaino&&iw(e,t,n,r),t.sci?.forEach(t=>t&&ew(e,t.p,t.q,r,n)),t.bastoni?.forEach((i,a)=>i&&oh(e,i,t,a,n,r,dS,q)),t.tavola&&tw(e,t,n,r),n.boccale&&r<2&&nw(e,t,t.sorso??0,r),t.spalla){let i=t.spalla.q;for(let a of[-1,1])ew(e,t.spalla.p.clone().add(G(a*.004,0,0).applyQuaternion(i)),i.clone().multiply(new N().setFromAxisAngle(G(0,0,1),-a*Math.PI/2)),r,n)}if(t.tazza&&r<2){let n=t.mani[1].clone().addScaledVector(t.mani[1].clone().sub(t.gomiti[1]).normalize(),.075).add(G(0,.02,0));pS(e,{tagli:[0,.02,.98,1],lati:r?5:8,centro:e=>n.clone().add(G(0,-.055+e*.11,0)),assi:G(1,0,0),raggi:e=>e<.01||e>.99?[.001,.001]:[.037,.037],zona:q(`tazza`)})}if(n.imbarco){let r=e.Z.length,i=e.I,a=n.imbarco===`cabina`;e.I=e.I.filter(t=>!ow.includes(e.Z[t]>>6)&&!(a&&sw.includes(e.Z[t]>>6))),function(e,t,n,r){_g(e,t,n,r);for(let i=0;i<2;i++)bg(e,t,n,i,r),Cg(e,t,n,i,r)}(e,t,n,aw),t.pancaImbarco&&wg(e,i,r,K),a&&function(e,t,n){uC(e,t,n,0,!0)}(e,t,n)}}const lw=e=>{let t=(3+e*.33)*v9,n=e*v9-t;return{h:vS*Math.cos(t)+_S*Math.cos(n)+J,dietro:-.43*Math.sin(t)+_S*Math.sin(n)}},uw=(e,t=0,n=0)=>{let r=e*v9,i=t*v9,a=new N().setFromAxisAngle(_9,n*v9);return{su:G(-Math.sin(i),Math.cos(i)*Math.cos(r),Math.cos(i)*Math.sin(r)).applyQuaternion(a),fr:G(0,-Math.sin(r),Math.cos(r)).applyQuaternion(a)}},Y=(e,t,n,r=0,i=0)=>({p:G(e,t,n),q:wS(i,r,0)}),X=e=>e?-1:1,dw=(e,t=e)=>[e,t].map(([e,t],n)=>({d:[G(e[0]*X(n),e[1],e[2]),G(t[0]*X(n),t[1],t[2])]})),Z=(e,t,n,r,i=[1,-.5,-.4])=>({m:G(t*X(e),n,r),g:G(i[0]*X(e),i[1],i[2])}),fw=[[.13,-.98,.02],[.04,-.97,.2]],pw=(e,t,n)=>[0,1].map(r=>({p:e.mani[r].clone().addScaledVector(e.mani[r].clone().sub(e.gomiti[r]).normalize(),.055),d:G(t*X(r),.04,n).sub(e.mani[r]),piantato:!0})),mw=(e,t)=>[0,1].map(n=>t[n]&&{p:e.mani[n].clone().addScaledVector(e.mani[n].clone().sub(e.gomiti[n]).normalize(),.055),d:t[n](n)});function hw({piega:e=52,spigolo:t=0,avanti:n=30,braccia:r=[[.4,-.78,.46],[.02,-.05,1]],punta:i=null,torsione:a=0}){let o=t,s=Math.sign(o),c=o*.74*v9,l=.165+.02*Math.min(1,Math.abs(o)/40),u=lw(e),d=G(-Math.sin(c)*(u.h-J),J+Math.cos(c)*(u.h-J),-u.dietro),f=[0,1].map(e=>{let t=X(e)===-s,n=(t?.09:-.03)*Math.min(1,Math.abs(o)/35),r=wS(0,0,o*v9*(t?.94:1));return{p:G(X(e)*l,.14200000000000002,n),q:r,sci:!0}}),p=o*.74-s*Math.min(26,Math.abs(o)*.52)*1.35,m=dw(r);i!==null&&(m[i]={d:[G(X(i)*.34,-.66,.66),G(X(i)*.06,-.12,1)]});let h=new N().setFromAxisAngle(_9,a*v9);return m.forEach(e=>e.d.forEach(e=>e.applyQuaternion(h))),{...uw(n,p,a),anca:d,piedi:f,braccia:m,assB:G(Math.cos(o*.3*v9),Math.sin(o*.3*v9),0),ginocchia:[0,1].map(e=>G(-Math.sin(o*v9)*.35+X(e)*.06,.1,1)),senzaZaino:!1,rifinisci:e=>{e.sci=e.piedi.map(e=>({p:e.p.clone().add(G(0,-.13,0).applyQuaternion(e.q)),q:e.q})),e.sci.forEach(e=>e.p.y=Math.max(e.p.y,0)),e.bastoni=mw(e,[0,1].map(e=>()=>(i===e?G(X(e)*.3,-.92,.12):G(X(e)*.2-Math.sin(c)*.25,-.66,-.72)).applyQuaternion(h))),i!==null&&(e.bastoni[i].piantato=!0)}}}const gw={riposo:[()=>({...uw(3),anca:G(.03,.985,-.01),piedi:[Y(.12,J,-.01,.12),Y(-.14,J,.07,-.3)],ginocchia:[G(.1,0,1),G(-.25,0,1)],braccia:dw(fw),testa:[0,.35,0]}),()=>({...uw(2,-3),anca:G(-.025,.98,0),piedi:[Y(.15,J,.04,.25),Y(-.11,J,0,-.1)],ginocchia:[G(.2,0,1),G(-.1,0,1)],braccia:[dw(fw)[0],Z(1,.17,1.07,.03,[1,.1,-.5])],testa:[0,-.4,0]}),()=>({...uw(7),anca:G(0,.975,-.03),piedi:[Y(.13,J,0,.15),Y(-.13,J,0,-.15)],ginocchia:[G(.1,0,1),G(-.1,0,1)],braccia:[Z(0,.31,1.03,.19),Z(1,.31,1.03,.19)],testa:[.05,.15,0],rifinisci:e=>e.bastoni=pw(e,.36,.3)}),()=>({...uw(-1),anca:G(.02,.985,0),piedi:[Y(.13,J,0,.2),Y(-.13,J,.02,-.2)],ginocchia:[G(.1,0,1),G(-.1,0,1)],braccia:[Z(0,-.1,1.2,.17,[1,-.6,.2]),Z(1,-.09,1.17,.19,[1,-.6,.2])],testa:[-.03,-.2,0]})],coda:[()=>({...uw(10),anca:G(0,.955,-.05),piedi:[Y(.11,J,0),Y(-.11,J,.03)],ginocchia:[G(.05,0,1),G(-.05,0,1)],braccia:[Z(0,.27,1,.24),Z(1,.27,1.02,.22)],testa:[0,.3,0],rifinisci:e=>(aE(e),e.bastoni=pw(e,.33,.42))}),()=>({...uw(16,4),anca:G(-.03,.94,-.07),piedi:[Y(.11,J,.05),Y(-.11,J,-.02)],ginocchia:[G(.05,0,1),G(-.05,0,1)],braccia:[Z(0,.2,1.1,.32),Z(1,.22,1.08,.3)],testa:[-.05,-.55,0],rifinisci:e=>(aE(e),e.bastoni=pw(e,.24,.36))}),()=>({...uw(4),anca:G(.01,.975,-.02),piedi:[Y(.11,J,0),Y(-.11,J,0)],ginocchia:[G(.05,0,1),G(-.05,0,1)],braccia:[Z(0,.24,.9,.14),Z(1,.24,.9,.14)],testa:[.14,.05,0],rifinisci:e=>(aE(e),e.bastoni=pw(e,.3,-.45))}),()=>({...uw(5,0,12),anca:G(.03,.965,-.02),piedi:[Y(.11,J,0),Y(-.11,J,.03)],ginocchia:[G(.05,0,1),G(-.08,0,1)],braccia:[Z(0,.27,1,.2),Z(1,.2,1.09,.33,[1,-.7,0])],testa:[0,.5,.05],rifinisci:e=>{aE(e),e.bastoni=pw(e,.33,.3)}}),()=>({...uw(3),anca:G(0,.975,-.01),piedi:[Y(.11,J,.02),Y(-.11,J,0)],ginocchia:[G(.05,0,1),G(-.05,0,1)],braccia:[Z(0,.12,1.6,.16,[1,-.3,.1]),Z(1,.27,.98,.2)],testa:[.08,0,0],rifinisci:e=>{aE(e),e.bastoni=pw(e,.33,.34),e.bastoni[0]={p:G(.3,1.08,.24),d:G(.05,-1.06,.1)}}}),()=>({...uw(24,-4),anca:G(.04,.925,-.11),piedi:[Y(.11,J,0),Y(-.11,J,.06)],ginocchia:[G(.05,0,1),G(-.1,0,1)],braccia:[Z(0,.1,1.075,.36,[1,.1,0]),Z(1,.1,1.08,.34,[1,.1,0])],testa:[-.16,-.3,0],rifinisci:e=>(aE(e),e.bastoni=pw(e,.2,.4))})],parla:[()=>({...uw(6,0,8),anca:G(.02,.975,-.02),piedi:[Y(.13,J,-.02,.2),Y(-.13,J,.1,-.2)],ginocchia:[G(.1,0,1),G(-.2,0,1)],braccia:dw(fw,[[.26,-.85,.42],[-.3,.25,.9]]),testa:[0,-.25,.08]}),()=>({...uw(3),anca:G(-.02,.98,0),piedi:[Y(.12,J,0,.1),Y(-.14,J,.03,-.3)],ginocchia:[G(.1,0,1),G(-.2,0,1)],braccia:[Z(0,.19,1.07,.04,[1,0,-.6]),Z(1,.12,1.19,.27,[1,-1,0])],testa:[0,.2,-.06],tazza:!0}),()=>({...uw(1,0,-10),anca:G(0,.98,0),piedi:[Y(.14,J,.05,.3),Y(-.12,J,-.03,-.1)],ginocchia:[G(.2,0,1),G(-.1,0,1)],braccia:dw(fw,[[.45,-.2,.87],[.15,.22,.96]]),testa:[-.06,-.35,0]})],arrabbiato:[()=>({...uw(10),anca:G(0,.96,-.03),piedi:[Y(.16,J,-.05,.3),Y(-.14,J,.14,-.2)],ginocchia:[G(.2,0,1),G(-.2,0,1)],braccia:[Z(0,.19,1.05,.03,[1,.1,-.5]),{d:[G(-.5,.45,.74),G(.1,1,.15)]}],testa:[-.1,0,.1]})],seduto:[()=>_w(.66,6,[Z(0,.15,.845,.36,[1,-.4,-.5]),Z(1,.15,.845,.36,[1,-.4,-.5])],[.05,.3,0]),()=>({..._w(.66,3,[Z(0,.14,.84,.34,[1,-.3,-.5]),Z(1,.13,1.06,.3,[1,-1,0])],[0,-.45,0]),tazza:!0}),()=>_w(.66,-7,[Z(0,.17,.73,.22,[1,0,-.7]),Z(1,.17,.73,.22,[1,0,-.7])],[-.08,-.15,.06]),()=>_w(.66,11,[Z(0,.1,.86,.4,[1,-.6,-.2]),Z(1,.2,1.1,.33,[1,-1,.2])],[0,.6,.05])],curvo:[()=>_w(.66,24,[Z(0,.045,.86,.43,[1,-.35,0]),Z(1,.045,.875,.43,[1,-.35,0])],[-.05,.1,0]),()=>({..._w(.66,22,[Z(0,.19,.84,.42,[1,-.35,0]),Z(1,.1,.93,.4,[1,-.5,0])],[.08,-.5,0]),tazza:!0})],sospeso:[0,1,2].map(e=>()=>{let t=gw.cabina[e](),n=t.rifinisci;return{...t,rifinisci:e=>{aE(e),n(e)}}}),codaTavola:[0,1].map(e=>()=>iE({...uw(8+e*4,0,-16),anca:G(.03,.95,-.02),piedi:[Y(.1,J,.17,-1.05),Y(-.15,J,-.12,-.45)],ginocchia:[G(-.35,0,1),G(-.3,0,1)],braccia:e?[Z(0,.1,1.12,.26,[1,-.6,0]),Z(1,.06,1.1,.27,[1,-.6,0])]:dw(fw,[[.26,-.85,.3],[.05,-.75,.6]]),testa:[0,e?-.3:.35,0]},0)),sospesoTavola:[0,1].map(e=>()=>iE({...gw.cabina[e](),rifinisci:null,piedi:[Y(.12,J,.31,-.75),Y(-.13,.19,.24,-.1,.25)]},.5)),cabina:[.35,-.6,0].map((e,t)=>()=>({...uw(3+t*3),anca:G(0,.62,0),piedi:[Y(.11,J,.31,.05),Y(-.11,J,.29+t*.03,-.05)],ginocchia:[G(.06,.8,1),G(-.06,.8,1)],braccia:t===1?[Z(0,.19,.72,.26),Z(1,.05,.86,.3)]:[Z(0,.07,.84,.3),Z(1,.07,.86,.3)],testa:[t*.06,e,0],senzaZaino:!0,rifinisci:e=>e.bastoni=mw(e,t===1?[null,e=>G(.02,-1,.2)]:[e=>G(-.03,-1,.2),e=>G(.03,-1,.22)])})),spalla:[0,1].map(e=>()=>({...uw(5),anca:G(0,.95,0),piedi:e?[Y(.11,J,.27,0,-.18),Y(-.11,.17,-.25,0,.3)]:[Y(.13,J,-.01,.15),Y(-.13,J,.05,-.2)],ginocchia:[G(.05,0,1),G(-.05,0,1)],braccia:[e?Z(0,.24,.92,-.04):Z(0,.25,.9,.08),Z(1,.2,1.37,.27,[.7,-1,.3])],testa:[0,e?-.1:.4,0],senzaZaino:!0,rifinisci:t=>{t.bastoni=mw(t,[t=>G(.06,-.98,e?-.18:.12),null]),t.spalla={p:G(-.2,t.petto.y+.09,t.petto.z+.08),q:wS(.22,-.04,0)}}})),spallaTavola:[()=>pE(null,`tavola`),()=>pE(.25,`tavola`)],scia:[()=>hw({piega:42,avanti:30})],sciaBassa:[()=>hw({piega:70,avanti:42,braccia:[[.3,-.7,.64],[-.2,.1,.97]]})]};function _w(e,t,n,r){return{...uw(t),anca:G(0,e,0),piedi:[Y(.14,J,.4,.15),Y(-.14,J,.36,-.1)],ginocchia:[G(.12,1,.7),G(-.12,1,.7)],braccia:n,testa:r,senzaZaino:!0,seduto:e}}function vw({piega:e=48,taglio:t=0,avanti:n=20,braccia:r=null}){let i=lw(e),a=-Math.PI/2+.22,o=new N().setFromAxisAngle(_9,a),s=new N().setFromAxisAngle(G(0,0,1),t*v9*.8),c=e=>e.applyQuaternion(o).applyQuaternion(s),l={...uw(n,0),anca:G(0,i.h-.02,-i.dietro*.6),piedi:[Y(.27,J,.03,.2),Y(-.27,J,-.09,-.12)],ginocchia:[G(.25,.1,1),G(-.25,.1,1)],braccia:r??dw([[.86,-.44,.22],[.66,-.2,.7]],[[.75,-.6,.25],[.45,-.3,.84]]),testa:[0,1.15,0]};return c(l.su),c(l.fr),c(l.anca),l.assB=c(G(1,0,0)),l.piedi.forEach(e=>{c(e.p),e.q.premultiply(o).premultiply(s),e.sci=!0}),l.ginocchia.forEach(c),l.braccia.forEach(e=>{e.d?e.d.forEach(c):(c(e.m),c(e.g))}),l.tavola={p:c(G(0,.002,0)),q:s.clone()},l}const yw=[[[.1,.66,0],[.3,.92,-.1],[-1,.1,.1],[[-.4,.9,.3],[.7,.8,-.1]],[0,.08,.05],[0,-.25]],[[.1,.22,-.1],[.75,.45,-.45],[-.4,.8,.4],[[.2,.55,.2],[.75,.08,-.3]],[-.38,.3,.1],[0,-.95]],[[.14,.17,-.1],[.96,.12,-.26],[-.1,1,0],[[.45,.55,.3],[1.05,.07,-.55]],[-.42,.5,.05],[.1,-1.3]],[[.02,.2,-.06],[.4,.9,-.1],[-.9,.4,.2],[[-.1,.45,.45],[.55,.08,-.35]],[-.55,.1,.05],[0,-.45]],[[.06,.34,0],[-.2,.95,0],[-.95,0,.3],[[-.3,.1,.5],[-.5,.08,-.35]],[-.32,.02,0],[0,.1]],[[.02,.66,0],[-.25,.93,.1],[-.98,-.1,.1],[[-.25,.75,.55],[-.25,.72,-.5]],[0,.005,0],[0,0]],[[-.3,.42,0],[-.9,.42,.05],[-.42,-.9,0],[[-.98,.1,.36],[-1,.1,-.32]],[.12,.12,0],[0,.7]],[[-.36,.18,0],[-.98,.16,.05],[-.16,-.98,0],[[-1.05,.08,.48],[-1.15,.08,-.34]],[.34,.36,0],[.08,1.7]],[[.04,.46,0],[-.55,.83,0],[-.83,-.55,0],[[-.62,.09,.3],[-.42,.55,-.34]],[.2,.06,0],[0,.95]],[[.3,.24,0],[.8,.58,.1],[-.58,.8,0],[[.75,.1,.5],[.8,.1,-.52]],[-.28,.44,0],[.05,-1.2]],[[.32,.16,0],[.99,.12,0],[-.1,.99,0],[[1,.1,.72],[.8,.32,-.7]],[-.08,.86,.02],[-.12,-1.55]]];function bw(e){let[t,n,r,i,a,[o,s]]=yw[e],c=e=>G(e[0],e[1],e[2]),l=wS(o,0,s),u=wS(0,-Math.PI/2+.22,0),d=[0,1].map(e=>({p:c(a).add(G(0,J,X(e)*.27).applyQuaternion(l)),q:l.clone().multiply(u).multiply(wS(0,e?-.12:.2,0)),sci:!0}));return{anca:c(t),su:c(n),fr:c(r),assB:G(0,0,1),piedi:d,ginocchia:[G(-.4,.8,.3),G(-.4,.8,-.3)],braccia:[0,1].map(e=>({m:c(i[e]),g:G(.2,.4,X(e))})),testa:[.2,.5,.1],tavola:{p:c(a),q:l}}}function xw(e,t){let n=fy({},{t:e,causa:`scontro`,lato:1,s:Math.min(e,1)*3,...t}).caduto,r=e=>G(-e[0],e[1],-e[2]),i=r(n.su).normalize(),a=r(n.fr),o=G().crossVectors(i,a).normalize(),s=[0,1].map(e=>({p:r(n.p[e]),q:null,sci:!0}));return{anca:r(n.a),su:i,fr:a,assB:o,piedi:s,ginocchia:n.gi.map(r),braccia:[0,1].map(e=>({m:r(n.m[e]).setY(Math.max(.07,n.m[e][1])),g:r(n.g[e])})),qTesta:CS(i,a).multiply(wS(-n.te[0]*v9,-n.te[1]*v9,0)),prima:e=>e.piedi.forEach((t,i)=>{let a=r(n.sc[i]).normalize(),o=e.ginocchia[i].clone().sub(t.p).normalize().addScaledVector(a,-.3);o.addScaledVector(a,-o.dot(a)),o.lengthSq()<.01&&o.set(0,1,0).addScaledVector(a,-a.y),t.q=CS(o,a)}),rifinisci:e=>{e.sci=e.piedi.map((e,t)=>{let r=e.p.clone().add(G(0,-.13,0).applyQuaternion(e.q)),i=e.q.clone(),a=n.sganci[t];a>0&&(r.lerp(G(-((t?.82:-.82)+.12),.012,-((t?.15:.6)+y9(n.s*.16,0,1))),a),r.y+=.22*Math.sin(Math.PI*a),i.slerp(wS(0,t?.55:-.85,0),a));let o=0;for(let e of[-.78,0,.85])o=Math.min(o,G(0,0,e).applyQuaternion(i).y+r.y);return r.y-=o,{p:r,q:i}}),e.bastoni=[0,1].map(t=>{let i=e.mani[t].clone().addScaledVector(e.mani[t].clone().sub(e.gomiti[t]).normalize(),.055),a=r(n.as[t]).normalize(),o=n.cadute[t];o>0&&(i.lerp(G(X(t)*.95,.045,-(-.35+y9(n.s*.12,0,.8))),o),a.lerp(G(X(t)*.45,0,-1).normalize(),o).normalize(),i.y+=.35*Math.sin(Math.PI*o));let s=i.y+a.y*1.1;return s<.02&&(a.y+=(.02-s)/1.1),{p:i,d:a}})}}}const Sw=[{casco:`monte`,maschera:`giu`,occhiali:`cilindro`},{casco:`bosco`,maschera:`su`,occhiali:`sfera`,zaino:`cresta`},{casco:`parco`,maschera:`giu`,occhiali:`aperta`,capelli:`coda`,donna:!0},{berretto:`marinaio`,maschera:`occhiali`},{casco:`gara`,maschera:`giu`,occhiali:`gara`,sciarpa:!0},{casco:`visiera`,piuma:!0,capelli:`lunghi`,donna:!0},{casco:`bimbo`,maschera:`giu`,occhiali:`cilindro`,bimbo:!0},{berretto:`pompon`,maschera:`su`,occhiali:`sfera`,capelli:`lunghi`,donna:!0,piuma:!0},{casco:`parco`,maschera:`giu`,occhiali:`calamita`,largo:1.12,tavola:!0},{casco:`bosco`,maschera:`giu`,occhiali:`sopra`,zaino:`lampo`,largo:1.12,sciarpa:!0,tavola:!0}].map(e=>({largo:1,...e})),Cw=[`#d62828`,`#1565c0`,`#00a3a8`,`#f26b1d`,`#f4f6f8`,`#23272e`,`#7b2d8e`,`#2e8b45`,`#f2b90f`,`#d81b73`,`#8fcf2a`,`#5bb6e8`,`#8a1c2c`,`#9aa3ad`,`#163a6b`,`#ff5a5f`],ww=[`#14181f`,`#f4f6f8`,`#14181f`,`#1d2a44`,`#d62828`,`#f26b1d`,`#f4f6f8`,`#f2e205`,`#14181f`,`#40c4ff`,`#23272e`,`#163a6b`,`#e9c46a`,`#1565c0`,`#f26b1d`,`#f4f6f8`],Tw=[`#171a20`,`#171a20`,`#1f2d4d`,`#2b2f36`,`#c22b2b`,`#e8a417`,`#eceff2`,`#1769aa`,`#4b5320`,`#5a2a4a`,`#0f6f6a`,`#3a4048`],Ew=[`#eef1f4`,`#16191e`,`#c02026`,`#1c4f9c`,`#5d646e`,`#f2b90f`,`#e8578a`,`#12806a`,`#7b2d8e`,`#ff6a1a`,`#8fcf2a`,`#2aa7c9`,`#2f3a34`,`#b9c2cc`],eT=[`#ff8a1f`,`#2fa8ff`,`#e0457b`,`#9be03a`,`#c7d2dc`,`#ffc21a`,`#8a5cff`],tT=[[1.18,1.2,1.24],[1.18,1.2,1.24],[1.12,1.1,1.1],[1.25,1.3,1.36],[1,.93,.88],[.78,.66,.58],[1.15,1.17,1.2],[.5,.4,.34]],nT=[`#3a2416`,`#8a5a2b`,`#1a1512`,`#c9a15a`,`#6e2d17`,`#4a3426`],rT=/* @__PURE__ */ new Map,iT=e=>{let t=rT.get(e);return t||rT.set(e,t=new I().setRGB(...e)),t},aT=(e,t)=>e[Math.floor(S9(t)*e.length)%e.length],oT=[[`#243444`,`#e8791a`,`#ffb02e`],[`#2f4a38`,`#c9a24a`,`#ff7a1a`],[`#1f7fae`,`#dfe8ee`,`#ffd23a`],[`#23262e`,`#6a3cb0`,`#3fe0c8`],[`#d9a21c`,`#20242b`,`#d8431c`],[`#8f1a20`,`#2a2e35`,`#f4f6f8`],[`#4a5058`,`#23272d`,`#8fcf2a`],[`#1d6a63`,`#0f3b3a`,`#ffb02e`]],sT=/* @__PURE__ */ new Map,cT=(e,t)=>{let n=lT(e),r=!!Sw[t].bimbo;return r===!!Sw[n.corpo].bimbo?n:{...n,attrezzi:b_(e,r)}};function lT(e){let t=sT.get(e);if(t)return t;let n=(e%997+997)%997;Math.floor(S9(n*3.1+.7)*16);let r=Math.floor(S9(n*7.7+2.3)*8),i=Sw[r].donna,a=!i&&!Sw[r].bimbo&&S9(n*13.3+5)<.36?8+n%2:r,o=Cw[(n*7+3)%Cw.length];return t={corpo:a,giacca:o,secondo:ww[(n*7+3+(S9(n+9)<.3?5:0))%ww.length],terzo:S9(n+31)<.5?`#f4f6f8`:`#14181f`,fantasia:Sw[a].piuma?n%3?0:1:Math.floor(S9(n*5.3+4)*7),pantaloni:aT(Tw,n*2.9+1),casco:S9(n+5)<.3?o:aT(Ew,n*4.1),rigaCasco:aT(Ew,n*5.7+2),terzoCasco:aT(Ew,n*8.9+4),lente:aT(eT,n*6.7),guanti:aT([`#1b1e24`,`#1b1e24`,`#3c424c`,`#e8ebee`,o],n*8.3),attrezzi:b_(n,Sw[a].bimbo),capelli:aT(nT,n*1.7+8),pelle:aT(tT,n*3.9+6),viso:i?2:aT([0,1,3,0,1],n*2.3),posa:Math.floor(S9(n*11.3+1)*12)},sT.set(e,t),t}const uT=/* @__PURE__ */ new Map,dT=e=>{let t=uT.get(e);return t||uT.set(e,t=new I(e)),t},fT=(e,t)=>{let n=e+t,r=uT.get(n);return r||uT.set(n,r=new I(e).multiplyScalar(t)),r},pT=e=>{let t=`g`+e,n=uT.get(t);return n||uT.set(t,n=new I().setRGB(.029,.033,.042).lerp(new I(e),.12)),n};function mT(e,t){let n=t>>6,r=t&63,i=e.giacca,a=e.secondo,o=e.fantasia,s=e.divisa?.(n,r);if(s)return dT(s);if(n===K.scarpa||n===K.sci||n===K.tavola||n===K.bastone&&!r)return dT(s1(e.attrezzi,n===K.scarpa?`scarpa`:n===K.sci?`sci`:n===K.tavola?`tavola`:`bastone`,r));switch(n){case K.busto:{let t=r>>1,n=r&1;return t===0?o===4?dT(a):fT(i,.55):dT(o===1?t===5?a:t===4?e.terzo:i:o===2?t===2?a:t===3&&!n?e.terzo:i:o===3?n&&t<5||t===5?a:i:o===4?t<=2?a:i:o===5?t<=1?a:t===2?e.terzo:i:o===6&&t===4?e.terzo:i)}case K.braccio:return r===4?fT(o===1||o===3?a:i,.5):dT((o===1||o===3)&&r===0||o===2&&r===1||o===4&&r===3?a:o===5&&r===1||o===6&&r===1?e.terzo:i);case K.gamba:{let t=r>>1,n=r&1;return t===3?n?dT(e.pantaloni):pT(e.pantaloni):t===1?fT(e.pantaloni,.82):dT(e.pantaloni)}case K.viso:return iT(e.pelle);case K.collo:return fT(o===1||o===3?a:i,.72);case K.casco:return dT(r===2?`#1a1d22`:r===4?`#07080a`:r===5?`#c9ced4`:r===1?e.rigaCasco===e.casco?e.casco===`#eef1f4`?i:`#eef1f4`:e.rigaCasco:r===3?e.terzoCasco:e.casco);case K.maschera:return dT(r===0?e.lente:r===1?`#17191e`:r===2?`#23272e`:a);case K.berretto:return dT(r===0?i===e.casco?a:e.casco:r===1?a:e.terzo);case K.imbottito:{let t=r&31,n=t>=9&&t<=11?t-4:t;return n===12?fT(e.secondo,.62):n<=4?mT(e,q(`braccio`,n)):n===5?dT(e.guanti):n===6?fT(e.guanti,.61):n===7?fT(e.guanti,e.guanti===`#e8ebee`?.86:1.65):n===8?dT(e.secondo):n===13?fT(i,.48):dT(n===14?`#1a1b22`:`#a8acb0`)}case K.guanto:return r===1?fT(e.guanti,.6):dT(e.guanti);case K.bastone:return dT(`#16191e`);case K.capelli:return r?fT(e.capelli,.6+.18*r):dT(e.capelli);case K.sciarpa:return dT(e.posa%2?`#1b1f26`:a);case K.zaino:{let t=oT[(e.posa*5+e.corpo*3+e.fantasia)%oT.length];return dT(r===2?`#16191e`:t[r===3?2:r])}case K.tazza:return dT(e.posa%2?`#f4f2ec`:`#b8202a`);case K.birra:return dT(`#d98a0b`);case K.boccale:return dT(r?`#dfe6ee`:`#fff6e0`)}return dT(`#ffffff`)}function hT(e){let t=typeof e==`function`?e():e,n=TS(t);return t.prima?.(n),t.rifinisci?.(n),n}function gT(e,t,n){let r=typeof e==`function`?e():e;if(t.bimbo&&r.seduto){let e=r.seduto/.73-r.seduto;r.anca.y+=e,r.piedi.forEach(t=>t.p.y+=e*.45),r.braccia.forEach(t=>t.m&&(t.m.y+=e))}let i=TS(r);r.prima&&r.prima(i),r.rifinisci?.(i),i.spalla&&!r.sciFuori&&vh(i,xC(t),xS,yS,bS);let a=sS();if(cw(a,i,t,n),t.bimbo)for(let e=0;e<a.P.length;e++)a.P[e]*=.73;return a}function _T(e){let t=new li;return t.setAttribute(`position`,new L(e.P,3)),t.setAttribute(`normal`,new L(e.N,3)),t.setAttribute(`uv`,new L(e.U,2)),t.setAttribute(`lucido`,new L(e.L,1)),t.setIndex(e.I),t.userData.zone=e.Z,t}const vT=e=>[[CC,e.attrezzi.sci],[wC,e.attrezzi.tavola]].map(([e,t])=>{let n=C_(t);return new M((n.x-e.x)/C9,(e.y-n.y)/w9)}),yT=[.2,.55,1.05,1.6,2.05,2.55],bT={modo:`faccia`,rialzo:`ginocchio`,sci:[1],asta:[0],seme:.31,v0:9},xT={modo:`botta`,rialzo:`dondolo`,sci:[],asta:[1],seme:.62,v0:9},ST=[[.4,bT],[.95,bT],[1.7,bT],[.42,xT],[.9,xT]],CT={piega:52,avanti:30},wT=()=>[()=>hw(CT),()=>hw({spigolo:34,piega:58,avanti:32}),()=>hw({spigolo:-34,piega:58,avanti:32}),()=>hw({piega:78,avanti:46,braccia:[[.3,-.7,.64],[-.2,.1,.97]]}),...yT.map(e=>()=>xw(e)),()=>eE([[-.5,.45,.74],[.1,1,.15]]),()=>eE([[-.62,.3,.72],[.45,.75,.48]]),()=>hw({...CT,punta:0}),()=>hw({...CT,punta:1}),()=>ET(),()=>hw({spigolo:50,piega:70,avanti:36,braccia:[[.54,-.66,.5],[.14,.02,1]]}),()=>hw({spigolo:-50,piega:70,avanti:36,braccia:[[.54,-.66,.5],[.14,.02,1]]}),()=>hw({piega:32,avanti:22,braccia:[[.42,-.82,.4],[.05,-.24,.97]]}),()=>hw({...CT,torsione:-30}),()=>hw({...CT,torsione:30}),()=>ET(1),()=>ET(-1),()=>TT(1),()=>TT(-1),...ST.map(e=>()=>xw(...e))],TT=e=>hw({spigolo:40*e,piega:76,avanti:30,torsione:34*e,braccia:[[.8,-.42,.44],[.26,.06,.96]]});function ET(e=0){let t=hw({piega:44,avanti:22,braccia:[[.55,-.66+Math.abs(e)*.06,.5],[.15,-.05,1]]});return t.piedi.forEach((t,n)=>{t.p.x=X(n)*.31,t.p.z=e?X(n)*e*-.03:0,t.q=wS(0,-X(n)*.3,X(n)*(.14+(X(n)*e>0?.1:-.05)*Math.abs(e)))}),t.anca.y-=.03,t.anca.x+=e*.09,Object.assign(t,uw(22,-e*11,e*-8)),t}const eE=e=>({...hw({piega:10,avanti:10}),braccia:[Z(0,.19,1.05,.03,[1,.1,-.5]),{d:e.map(e=>G(e[0],e[1],e[2]))}],rifinisci:e=>{e.sci=e.piedi.map(e=>({p:e.p.clone().setY(0),q:e.q})),e.bastoni=mw(e,[e=>G(.25,-.85,-.45),e=>G(-.2,.85,-.45)])}}),tE=()=>dw([[.66,-.72,.2],[.55,-.62,.56]],[[.6,-.78,.1],[.3,-.7,.65]]),nE=()=>dw([[.66,-.3,.68],[.36,-.06,.93]],[[.45,-.5,.74],[.1,-.22,.97]]),rE=()=>[()=>vw({}),()=>vw({taglio:30,piega:56,avanti:10,braccia:tE()}),()=>vw({taglio:-30,piega:68,avanti:36,braccia:nE()}),()=>vw({piega:82,avanti:34}),...yT.map((e,t)=>()=>bw(t)),()=>vw({piega:14,avanti:8,braccia:[Z(0,.19,1.05,.03),{d:[G(-.5,.45,.74),G(.1,1,.15)]}]}),()=>vw({piega:14,avanti:8,braccia:[Z(0,.19,1.05,.03),{d:[G(-.62,.3,.72),G(.45,.75,.48)]}]}),()=>vw({}),()=>vw({}),()=>vw({piega:40,avanti:16}),()=>vw({taglio:46,piega:62,avanti:10,braccia:tE()}),()=>vw({taglio:-46,piega:74,avanti:42,braccia:nE()}),()=>vw({piega:30,avanti:14}),()=>vw({}),()=>vw({}),()=>vw({}),()=>vw({}),()=>vw({taglio:48,piega:68,avanti:16}),()=>vw({taglio:-48,piega:76,avanti:40}),...ST.map((e,t)=>()=>bw(6+t))],iE=(e,t)=>({...e,rifinisci:e=>{let n=e.piedi[0],r=wS(0,t,0);e.tavola={q:r,libero:1,p:n.p.clone().add(G(0,-.13,0)).sub(G(0,0,r1).applyQuaternion(r))}}}),aE=e=>e.sci=e.piedi.map(e=>({p:e.p.clone().add(G(0,-.13,0).applyQuaternion(e.q)),q:e.q})),oE=()=>[0,1].map(e=>({p:G(X(e)*.14,.14200000000000002,e?.02:-.02),q:wS(0,X(e)*.03,0),sci:!0}));function sE({avanti:e=7,fianco:t=0,anca:n=[0,.95,-.03],mani:r=null,destra:i=null,testa:a=[0,0,0],bastoni:o=[.36,.34]}){let s=r??[Z(0,.3,1.01,.22),i??Z(1,.3,1.01,.22)];return{...uw(e,t),anca:G(...n),piedi:oE(),ginocchia:[G(.06,0,1),G(-.06,0,1)],braccia:s,testa:a,senzaZaino:!1,rifinisci:e=>{aE(e),e.bastoni=pw(e,...o),i&&(e.bastoni[1]={p:e.mani[1].clone(),d:G(-.12,-1,.1)})}}}const cE=()=>[()=>sE({}),()=>sE({avanti:30,anca:[0,.88,-.14],mani:[Z(0,.1,1.08,.42,[1,-.6,-.2]),Z(1,.1,1.08,.42,[1,-.6,-.2])],testa:[-.25,0,0],bastoni:[.22,.62]}),()=>sE({testa:[0,1.05,0]}),()=>sE({testa:[-.05,-1.05,0]}),()=>sE({destra:{d:[G(-.4,-.66,.62),G(.1,.36,.93)]},testa:[.06,.25,.1]}),()=>sE({avanti:3,destra:{d:[G(-.5,.18,.85),G(-.1,.42,.9)]},testa:[-.12,-.3,0]}),()=>({...uw(58),anca:G(0,.66,-.3),piedi:oE(),ginocchia:[G(.3,0,1),G(-.3,0,1)],braccia:[Z(0,.17,.4,.2,[1,0,-.3]),Z(1,.1,.34,.16,[1,0,-.3])],testa:[.25,0,0],rifinisci:e=>{aE(e),e.bastoni=[0,1].map(e=>({p:G(X(e)*(.46+e*.1),.05,.55),d:G(X(e)*.04,0,-1)}))}}),()=>({...uw(-24),anca:G(0,.16,-.46),piedi:[0,1].map(e=>({p:G(X(e)*.2,.14200000000000002,.32+e*.09),q:wS(0,X(e)*.12,0),sci:!0})),ginocchia:[G(.12,1,.25),G(-.12,1,.25)],braccia:[Z(0,.33,.1,-.6,[1,.4,-.3]),Z(1,.24,.62,0,[1,-.6,-.2])],testa:[.05,-.2,.12],rifinisci:e=>{aE(e),e.bastoni=[0,1].map(e=>({p:G(X(e)*(.55+e*.12),.05,-.5+e*.2),d:G(X(e)*.1,0,1)}))}}),()=>({...uw(46),anca:G(0,.84,-.1),piedi:oE(),ginocchia:[G(.06,0,1),G(-.06,0,1)],braccia:[Z(0,.24,.74,-.14,[.4,.2,-1]),Z(1,.24,.74,-.14,[.4,.2,-1])],testa:[-.42,0,0],rifinisci:e=>{aE(e),e.bastoni=pw(e,.32,-.95)}}),()=>sE({destra:{d:[G(-.75,.62,.22),G(.12,1,.12)]},testa:[-.05,-.15,-.08]}),()=>sE({anca:[.085,.93,-.03],fianco:5,testa:[.02,.12,-.05]}),()=>sE({anca:[-.085,.93,-.03],fianco:-5,testa:[.02,-.12,.05]}),()=>TT(1),()=>TT(-1),()=>hw(CT)];function lE({avanti:e=6,anca:t=[0,.95,0],braccia:n=null,testa:r=[0,0,0]}){let i=wS(0,-Math.PI/2,0),a=e=>({p:G(X(e)*.27,.14200000000000002,0),q:wS(0,X(e)*.15,0),sci:!0});return{...uw(e),anca:G(...t),piedi:[a(0),a(1)],ginocchia:[G(.2,0,1),G(-.2,0,1)],braccia:n??dw([[.24,-.97,.04],[.1,-.95,.3]]),testa:r,rifinisci:e=>e.tavola={p:G(0,.002,0),q:i}}}function uE({avanti:e=-6,braccia:t=null,testa:n=[0,0,0]}){let r=wS(-.42,0,0);return{...uw(e),anca:G(0,.17,-.36),piedi:[0,1].map(e=>({p:G(X(e)*.27,.22,.3),q:r.clone().multiply(wS(0,X(e)*.15,0)),sci:!0})),ginocchia:[G(.25,1,.2),G(-.25,1,.2)],braccia:t??[Z(0,.3,.1,-.56,[1,.4,-.3]),Z(1,.3,.1,-.56,[1,.4,-.3])],testa:n,senzaZaino:!1,rifinisci:e=>e.tavola={p:G(0,.13,.33),q:r.clone().multiply(wS(0,-Math.PI/2,0))}}}const dE=()=>[()=>lE({}),()=>uE({avanti:12,braccia:[Z(0,.2,.62,.05),Z(1,.2,.62,.05)]}),()=>lE({testa:[0,1.05,0]}),()=>lE({testa:[0,-1.05,0]}),()=>lE({braccia:[Z(0,.26,.92,.08),{d:[G(-.4,-.66,.62),G(.1,.36,.93)]}],testa:[.06,.2,.1]}),()=>lE({braccia:[Z(0,.26,.92,.08),{d:[G(-.5,.18,.85),G(-.1,.42,.9)]}],testa:[-.12,-.3,0]}),()=>uE({avanti:30,braccia:[Z(0,.24,.42,.2),Z(1,.24,.42,.2)],testa:[.2,0,0]}),()=>uE({testa:[0,-.35,.1]}),()=>lE({avanti:28,anca:[0,.82,-.12],braccia:dw([[.6,-.7,.3],[.4,-.5,.75]])}),()=>lE({braccia:[Z(0,.26,.92,.08),{d:[G(-.75,.62,.22),G(.12,1,.12)]}]}),()=>lE({anca:[.1,.92,0],testa:[0,.2,0]}),()=>lE({anca:[-.1,.92,0],testa:[0,-.2,0]}),()=>vw({taglio:48,piega:68,avanti:16}),()=>vw({taglio:-48,piega:76,avanti:40}),()=>vw({})],fE=.24;function pE(e,t){let n=t===`tavola`,r=[0,1].map(t=>{let r=e===null?0:(e+t*.5)%1,i=r*2-1,[a,o,s]=e===null?[t?.03:-.01,0,0]:r<.5?[fE-4*fE*r,0,r>.34?n?.34:.13:r<.01?n?-.26:-.1:0]:[-.24+2*fE*i,Math.sin(Math.PI*i)*(n?.1:.12),(n?.46:.2)*Math.cos(Math.PI*i)];return Y(X(t)*.11,J+o+Math.max(0,s)*.07,a,X(t)*.09,s)}),i=e===null?0:Math.sin(2*Math.PI*e),a=r[0].p.z,o={...uw(e===null?4:n?6:12,-i*(n?2:5),-a*16),anca:G(i*(n?.026:.048),(n?.925:.905)+Math.abs(i)*.028,0),piedi:r,ginocchia:[G(.05,0,1),G(-.05,0,1)],senzaZaino:t,testa:[0,0,0]};return n?{...o,senzaZaino:!0,braccia:[{d:[G(.2,-.96,-a*1.5),G(.03,-.9,.3-a*1.5)]},Z(1,.33,.84,.06,[1,.1,-.7])],rifinisci:e=>{e.tavola={p:G(-.255,.97,.02+a*.1),q:wS(-.12,.04,Math.PI/2-.1),inMano:!0}}}:t?{...o,braccia:[Z(0,.25,.9,.08-a*.5),Z(1,.2,1.37,.27,[.7,-1,.3])],rifinisci:e=>{e.bastoni=mw(e,[()=>G(.06,-.98,.1-a*.6),null]),e.spalla={p:G(-.2,e.petto.y+.09,e.petto.z+.08),q:wS(.22,-.04,0)}}}:{...o,braccia:[0,1].map(e=>{let t=-X(e)*a*1.5;return{d:[G(X(e)*.2,-.96,t),G(X(e)*.03,-.9,t+.3)]}})}}const mE=e=>[...[0,1,2,3,4,5].map(t=>()=>pE(t/6,e)),()=>pE(null,e)],hE=[{corpo:0,chi:17,sci:!0},{corpo:2,chi:33,sci:!1},{corpo:4,chi:48,sci:!0},{corpo:5,chi:71,sci:!1}];hE.push({corpo:8,chi:12,sci:`tavola`});const gE=[[`busto`,12],[`braccio`,5],[`gamba`,8],[`viso`,1],[`casco`,6],[`maschera`,4],[`berretto`,3],[`guanto`,2],[`scarpa`,2],[`sci`,3],[`bastone`,2],[`capelli`,1],[`sciarpa`,1],[`zaino`,4],[`tazza`,1],[`tavola`,3],[`collo`,1],[`boccale`,2],[`birra`,1]].flatMap(([e,t])=>Array.from({length:t},(t,n)=>q(e,n)));for(let e=2;e<10;e++)gE.push(q(`scarpa`,e));gE.push(q(`sci`,3),q(`tavola`,3));const _E=new Map(gE.map((e,t)=>[e,t])),vE=/* @__PURE__ */ new WeakSet,yE=({avanti:e=4,fianco:t=0,anca:n=[0,.95,0],piedi:r=.17,braccia:i,testa:a=[0,0,0],sorso:o=0})=>({...uw(e,t),anca:G(...n),piedi:[Y(r,J,.02,.22),Y(-r,J,-.02,-.22)],ginocchia:[G(.22,0,1),G(-.22,0,1)],braccia:i,testa:a,senzaZaino:!0,rifinisci:e=>e.sorso=o}),bE=(e,t,n,r=0)=>({..._w(.66,e,t,n),rifinisci:e=>e.sorso=r}),xE=[()=>yE({fianco:7,anca:[.06,.91,0],braccia:[Z(0,.44,1.56,.12,[1,-1,-.2]),Z(1,.3,1.14,.3)],testa:[0,.25,.12]}),()=>yE({fianco:-7,anca:[-.07,.9,0],braccia:[Z(0,.32,1.1,.3),Z(1,.44,1.6,.12,[1,-1,-.2])],testa:[0,-.25,-.12]}),()=>yE({avanti:-6,anca:[0,.99,0],braccia:[Z(0,.34,1.86,.06,[1,0,-.3]),Z(1,.34,1.86,.06,[1,0,-.3])],testa:[-.22,0,0]}),()=>yE({avanti:10,anca:[0,.88,-.04],braccia:[Z(0,.04,1.28,.4),Z(1,.04,1.28,.4)],testa:[.1,0,0]}),()=>yE({avanti:0,braccia:[Z(0,.26,.94,.06),{d:[G(-.3,.5,.8),G(.12,.82,.55)]}],testa:[-.12,.15,0]}),()=>yE({avanti:-7,braccia:[Z(0,.26,.94,.02),Z(1,.06,1.46,.23,[1,-.5,0])],testa:[-.3,0,0],sorso:.95}),()=>yE({braccia:[dw(fw)[0],Z(1,.2,1.1,.26)],testa:[0,.2,.04]}),()=>bE(8,[Z(0,.15,.845,.36,[1,-.4,-.5]),Z(1,.15,.89,.36,[1,-.4,-.5])],[.04,.25,0]),()=>bE(17,[Z(0,.14,.845,.34,[1,-.3,-.5]),Z(1,.07,1.24,.3,[1,-1,0])],[.18,-.05,0],.6),()=>bE(-4,[Z(0,.15,.845,.34,[1,-.3,-.5]),{d:[G(-.32,.4,.82),G(.05,.88,.42)]}],[-.14,.2,0]),()=>yE({avanti:62,anca:[0,.8,-.2],piedi:.22,braccia:[Z(0,.21,.55,.14,[1,0,-.5]),Z(1,.21,.55,.14,[1,0,-.5])],testa:[.45,0,0],sorso:-1}),()=>yE({avanti:17,anca:[0,.93,-.03],braccia:[Z(0,.2,1.08,.4),Z(1,.24,1.1,.38)],testa:[.14,.1,.08]}),()=>yE({avanti:-5,fianco:5,braccia:[Z(0,.34,1.14,.24,[1,-1,-.2]),Z(1,.34,1.14,.24,[1,-1,-.2])],testa:[-.05,.2,.12]}),()=>yE({avanti:-3,fianco:-5,braccia:[Z(0,.12,1.15,.29,[1,-1,-.2]),Z(1,.12,1.15,.29,[1,-1,-.2])],testa:[0,-.2,-.12]})],SE=[{corpo:0,chi:3,birra:!0},{corpo:2,chi:11,birra:!0},{corpo:4,chi:26,birra:!1},{corpo:5,chi:40,birra:!0},{corpo:3,chi:57,birra:!0},{corpo:7,chi:62,birra:!1},{corpo:1,chi:75,birra:!0},{corpo:0,chi:88,birra:!1}];function CE(e,t,n){var r;if(e===`portasci`){let e=lT(t);return x1(e.attrezzi.sci,xC(Sw[e.corpo]),n)}if(e===`rastrelliera`)return r=t.startsWith(`bastoncini`)?o0(+t.at(-1)):s0(t),r.userData.zone=[],r.morphAttributes={position:[],normal:[]},r;if(e===`fila-imbottita`){let e=lT(t),r=Sw[e.corpo].bimbo?0:e.corpo,i=Sw[r].tavola&&gw[n+`Tavola`]||gw[n],a=i[e.posa%i.length]();a.pancaImbarco=n===`sospeso`;let o=_T(gT(a,{...Sw[r],imbarco:`seggiovia`,variante:t},1));return o.morphAttributes={position:[],normal:[]},o}if(e===`imbarco`){let e=lT(t),r=gw.cabina[e.posa%gw.cabina.length](),i=r.rifinisci,a=mE(!0).map(e=>e());if(hT(r).bastoni[0])for(let e of a){let t=e.rifinisci;e.rifinisci=e=>{t(e);let n=e.bastoni[0];e.bastoni[1]={p:n.p.clone().add(G(0,0,.035)),d:n.d.clone()}}}return r.sciFuori=!0,r.rifinisci=e=>{a[6].rifinisci(e),i(e)},n===`vicino`?(r.pancaImbarco=!0,wE({...Sw[e.corpo],imbarco:`cabina`,variante:t,sciPortato:e.attrezzi.sci},[...a,r],1)):wE(Sw[e.corpo],[...a,r],n)}if(e===`guida`){let e=[{berretto:`cappellino`,maschera:`occhiali`},{berretto:`fascia`,capelli:`lunghi`,donna:!0},{berretto:`marinaio`},{berretto:`fascia`,capelli:`coda`,donna:!0}][t];return wE({...Sw[t%2?7:3],zaino:!1,maschera:null,capelli:null,...e},[t<2?()=>_w(.66,-9,[Z(0,.15,1.17,.36,[.12,-1,-.1]),Z(1,.15,1.17,.36,[.12,-1,-.1])],[.06,0,0]):()=>_w(.66,-12,[Z(0,.09,.8,.27,[.2,-.6,-.6]),Z(1,.09,.8,.27,[.2,-.6,-.6])],[.04,.35,0])],n)}if(e===`festa`)return wE({...Sw[SE[t].corpo],zaino:!1,boccale:SE[t].birra},xE,n);if(e===`passo`)return wE({...Sw[hE[t].corpo],zaino:!hE[t].sci&&[`cresta`,`vetta`,`lampo`][t%3]},mE(hE[t].sci),n);let i=Sw[t];return wE(i,e===`fermo`?i.tavola?dE():cE():i.tavola?rE():wT(),n)}function wE(e,t,n){let r=TE(e,t,n),i;do i=r.next();while(!i.done);return i.value}function*TE(e,t,n){let r=_T(gT(t[0],e,n)),i=[],a=[];for(let o=1;o<t.length;o++){yield;let s=gT(t[o],e,n),c=new Float32Array(s.P),l=new Float32Array(s.N),u=r.attributes.position.array,d=r.attributes.normal.array;if(c.length!==u.length)throw Error(`mossa ${o} di un altro numero di vertici`);for(let e=0;e<c.length;e++)c[e]-=u[e],l[e]-=d[e];i.push(new br(c,3)),a.push(new br(l,3))}return r.morphTargetsRelative=!0,r.morphAttributes.position=i,r.morphAttributes.normal=a,r}new it,new N;const EE={V:G,R:v9,vestitoPer:cT,verso:CS,cadutaSci:xw,SUOLA:J,CORPI:Sw,PARTE:K,lato:X,euler:wS,inclina:uw,piede:Y,dirs:dw,mano:Z,gambe:lw,piantati:pw,impugnati:mw,conSci:aE,piediSci:oE,posaSci:hw,posaTavola:vw,fermoSci:sE,fermoTavola:lE,sedutoTavola:uE,cadutaTavola:bw,seduta:_w,mosseSci:wT,vestito:lT,materialePersona:function(e){let t=new Ts({map:iS,roughness:.74,side:2}),n={value:gE.map(t=>mT(e,t))},r={value:(e.viso??0)*.25},i={value:vT(e)},a=t.userData.sangue=u0();return t.userData.uViso=r,t.onBeforeCompile=t=>{oS(t),t.uniforms.uFiletto={value:dT(e.fantasia===0||e.divisa?e.giacca:e.fantasia===3?e.secondo:e.terzo)},t.uniforms.uTinte=n,t.uniforms.uViso=r,t.uniforms.uDisegni=i,t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
attribute float tinta; uniform vec3 uTinte[${gE.length}]; uniform float uViso; uniform vec2 uDisegni[2]; varying vec3 vTinta, vRiposo;`).replace(`#include <uv_vertex>`,`#include <uv_vertex>
#ifdef USE_MAP
 if (lucido < -0.5) vMapUv.x += uViso; else if (lucido > 1.22 && lucido < 1.28) vMapUv += uDisegni[0]; else if (lucido > 1.28 && lucido < 1.35) vMapUv += uDisegni[1];
#endif`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vTinta = uTinte[int(tinta + 0.5)]; vRiposo = position;`),function(e,t,n){e.uniforms.uFer={value:t.posti},e.uniforms.uFerT={value:t.tempi},e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>

uniform vec4 uFer[4], uFerT[4];
float fH(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float fN(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(fH(i),fH(i+vec3(1,0,0)),f.x),mix(fH(i+vec3(0,1,0)),fH(i+vec3(1,1,0)),f.x),f.y),mix(mix(fH(i+vec3(0,0,1)),fH(i+vec3(1,0,1)),f.x),mix(fH(i+vec3(0,1,1)),fH(i+vec3(1,1,1)),f.x),f.y),f.z); }
// x: quanto è bagnato, y: quanto è denso, z: il foro
vec3 ferite(vec3 P){
  vec3 o=vec3(0.);
  for(int i=0;i<4;i++) if(uFer[i].w>0.){
    vec3 q=P-uFer[i].xyz; float R0=uFer[i].w, R=R0*mix(.3,1.,uFerT[i].x), s=uFerT[i].y, cola=uFerT[i].z, tipo=uFerT[i].w;
    if(dot(q,q)>(R0*2.7+cola)*(R0*2.7+cola)) continue;
    float n=fN(P*31.+s)*.5+fN(P*74.+s)*.32+fN(P*190.)*.18, d=length(q);
    float b=tipo>1.5?0.:1.-smoothstep(R*.8,R*1.02,d+(n-.5)*R*1.25), c=tipo>1.5?0.:1.-smoothstep(R*.1,R*.75,d+(n-.5)*R*.7);
    // le colature: rivoli sottili che scendono dal bordo della macchia, ognuno lungo quanto vuole
    float g=-q.y, onda=(fN(vec3(P.y*26.,s,1.))-.5)*.013, r=fN(vec3((q.x+onda)*64.,(q.z+onda)*64.,s)), l=cola*smoothstep(.5,.92,r)+R*.6;
    float rivo=step(0.,g)*(1.-smoothstep(R*.75,R*.95,length(q.xz)))*smoothstep(.56,.66,r-.07*smoothstep(0.,l,g))*(1.-smoothstep(l*.86,l,g)); if(cola>0.){ b=max(b,rivo); c=max(c,rivo*.55); }
    // gli schizzi attorno: gocce rade, più piccole lontano
    vec3 u=P*62.+s, k=floor(u); float caso=fH(k+3.7), lon=d/(R0*2.6), rg=.12+.3*fH(k+9.1); float sp=step(caso,(tipo>1.5?.5:.24)*(1.-lon))*(1.-smoothstep(rg*.7,rg,length(fract(u)-.5-.3*(vec3(fH(k+1.),fH(k+2.),fH(k+5.))-.5)))); b=max(b,sp); c=max(c,sp*.3);
    o.x=max(o.x,b); o.y=max(o.y,c); if(tipo<.5) o.z=max(o.z,1.-smoothstep(.006,.0095,d+(n-.5)*.007));
  } return o; }
vec3 insanguina(vec3 base, vec3 f){ float luce=dot(base,vec3(.3,.5,.2)); vec3 velo=mix(base*vec3(.62,.05,.045),vec3(.30,.008,.010),.6+.2*luce), fondo=vec3(.085,.0015,.0025); return mix(mix(base,mix(velo,fondo,f.y),f.x),vec3(.006,.001,.001),f.z); }
`).replace(`#include <color_fragment>`,`#include <color_fragment>
vec3 fer=ferite(${n}); diffuseColor.rgb=insanguina(diffuseColor.rgb,fer);`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,mix(.42,.17,fer.y),fer.x*.9);`)}(t,a,`vRiposo`),gh(t,!0),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
uniform vec3 uFiletto; varying vec3 vTinta, vRiposo;`).replace(`#include <color_fragment>`,`#include <color_fragment>
      diffuseColor.rgb *= vTinta;
      if (vL>.24 && vL<.26) {
        diffuseColor.rgb = mix(diffuseColor.rgb, uFiletto, opacity - diffuseColor.a);
        diffuseColor.a = opacity;
      }`)},t.customProgramCacheKey=()=>`gente-tavolozza-7`,t},indicizza:function(e){if(!vE.has(e.attributes.tinta)){let t=new L(Array.from(e.userData.zone,e=>_E.get(e)??0),1);e.setAttribute(`tinta`,t),vE.add(t)}return e},conMosse:wE,conMosseAdagio:TE,giunti:hT,tinta:mT,vesti:function(e,t){let n=new li,r=e.userData.zone,i=new Float32Array(r.length*3);n.setIndex(e.index);for(let t of[`position`,`normal`,`uv`,`lucido`])n.setAttribute(t,e.attributes[t]);{let i=e.attributes.uv.clone(),a=e.attributes.lucido,[o,s]=vT(t);n.setAttribute(`uv`,i);for(let e=0;e<r.length;e++){let n=a.getX(e),c=n>1.22&&n<1.28?o:n>1.28&&n<1.35?s:null;c?i.setXY(e,i.getX(e)+c.x,i.getY(e)+c.y):t.viso&&r[e]>>6===K.viso&&i.setX(e,i.getX(e)+t.viso*.25)}}for(let e=0;e<r.length;e++){let n=mT(t,r[e]);i[e*3]=n.r,i[e*3+1]=n.g,i[e*3+2]=n.b}return n.setAttribute(`color`,new br(i,3)),n.userData.zone=r,n}},{V:eD,lato:tD,euler:nD,inclina:rD,mano:iD,piede:aD}=EE,oD=EE.SUOLA-.045;Object.keys({piedi:0,seduto:1,dolore:2,supino:3,ginocchio:4,parla:5,croceA:6,croceB:7,porge:8,china:9,passoA:10,passoB:11,chiama:12}).length;const sD=e=>{e.sci=[0,1].map(e=>({p:eD(tD(e)*.2,-.9,0),q:nD(0,0,0)})),e.bastoni=[0,1].map(e=>({p:eD(tD(e)*.12,-.9,-.4),d:eD(0,0,1)}))},cD=(e,t)=>[e,t].map(e=>({...aD(...e),sci:!0})),lD=({avanti:e=0,fianco:t=0,giro:n=0,anca:r,piedi:i,ginocchia:a,braccia:o,testa:s=[0,0,0]})=>({...rD(e,t,n),anca:eD(...r),piedi:cD(...i),ginocchia:a.map(e=>eD(...e)),braccia:o,testa:s,senzaZaino:!1,rifinisci:sD}),uD=[[.13,oD,.02,.12],[-.13,oD,-.02,-.12]],dD=[[.1,0,1],[-.1,0,1]],fD={anca:[0,.5,-.04],piedi:[[.17,oD,.3,.1],[-.15,.13,-.44,-.05,1.15]],ginocchia:[[.25,.7,1],[-.12,-.75,.8]]},pD=e=>{e.tavola={p:eD(0,-.9,0),q:nD(0,0,0),sotto:!0}},mD=e=>e?.tavola?hD.map(e=>()=>({...e(),rifinisci:pD})):hD,hD=[()=>lD({avanti:5,anca:[0,.95,-.02],piedi:uD,ginocchia:dD,braccia:[iD(0,.27,.86,.12),iD(1,.27,.86,.12)]}),()=>lD({avanti:-16,anca:[0,.15,-.4],piedi:[[.19,.11,.36,.25,-.45],[-.16,oD,.1,-.1]],ginocchia:[[.25,1,.2],[-.1,1,.3]],braccia:[iD(0,.34,.07,-.6,[1,.4,-.3]),iD(1,.13,.42,-.02,[1,.3,-.2])],testa:[.12,-.15,.05]}),()=>lD({avanti:24,anca:[0,.15,-.36],piedi:[[.2,.11,.4,.3,-.45],[-.16,oD,.12,-.1]],ginocchia:[[.25,1,.2],[-.1,1,.3]],braccia:[iD(0,.24,.3,.05,[1,.1,-.3]),iD(1,.02,.33,.06,[1,.3,0])],testa:[.35,.1,.06]}),()=>({...lD({anca:[0,.13,0],piedi:[[.09,.14,.82,.1,-1.35],[-.09,.14,.82,-.1,-1.35]],ginocchia:[[.1,1,0],[-.1,1,0]],braccia:[iD(0,.07,.31,-.24,[1,.1,-.1]),iD(1,.05,.33,-.18,[1,.1,-.1])],testa:[.32,0,0]}),su:eD(0,.12,-.99).normalize(),fr:eD(0,.99,.12).normalize()}),()=>lD({avanti:27,...fD,braccia:[iD(0,.13,.7,.47,[1,-.3,-.3]),iD(1,.15,.5,.49,[1,-.1,-.3])],testa:[.14,.06,.05]}),()=>lD({avanti:17,giro:-8,...fD,braccia:[iD(0,.14,.66,.46,[1,-.3,-.3]),iD(1,.26,1.02,.46,[1,-.5,-.2])],testa:[.05,-.18,.08]}),()=>lD({avanti:-2,anca:[0,.95,-.02],piedi:[[.2,oD,.02,.15],[-.2,oD,-.02,-.15]],ginocchia:dD,braccia:[iD(0,-.13,1.98,.2,[1,.1,.2]),iD(1,-.13,1.96,.24,[1,.1,.2])],testa:[-.08,0,0]}),()=>lD({avanti:-1,anca:[0,.94,-.02],piedi:[[.2,oD,.02,.15],[-.2,oD,-.02,-.15]],ginocchia:dD,braccia:[iD(0,.62,1.72,.12,[1,-.3,0]),iD(1,.62,1.72,.12,[1,-.3,0])],testa:[-.05,0,0]}),()=>lD({avanti:30,anca:[0,.86,-.16],piedi:[[.17,oD,.2,.05],[-.17,oD,-.16,-.2]],ginocchia:[[.12,0,1],[-.12,0,1]],braccia:[iD(0,.12,.82,.62,[1,-.2,-.3]),iD(1,.05,.84,.66,[1,-.2,-.3])],testa:[.08,0,0]}),()=>lD({avanti:62,anca:[0,.68,-.3],piedi:uD,ginocchia:[[.3,0,1],[-.3,0,1]],braccia:[iD(0,.17,.34,.24,[1,0,-.3]),iD(1,.13,.3,.2,[1,0,-.3])],testa:[.2,0,0]}),()=>lD({avanti:11,giro:5,anca:[.03,.93,0],piedi:[[.12,oD,.26,.05,-.22],[-.12,.14,-.26,-.05,.4]],ginocchia:dD,braccia:[iD(0,.27,.9,-.12),iD(1,.25,.98,.3)]}),()=>lD({avanti:11,giro:-5,anca:[-.03,.93,0],piedi:[[.12,.14,-.26,.05,.4],[-.12,oD,.26,-.05,-.22]],ginocchia:dD,braccia:[iD(0,.25,.98,.3),iD(1,.27,.9,-.12)]}),()=>lD({avanti:12,...fD,braccia:[iD(0,.18,.5,.42,[1,0,-.4]),iD(1,.13,1.1,.12,[1,-.6,.1])],testa:[.12,.2,-.14]})],{V:Q,SUOLA:gD,lato:_D,euler:vD,inclina:yD,mano:$,dirs:bD,posaSci:xD,posaTavola:SD,fermoSci:CD,fermoTavola:wD,sedutoTavola:TD,cadutaTavola:ED,conSci:eO,piediSci:tO,impugnati:nO,piantati:rO}=EE,iO={piega:52,avanti:30},aO=e=>e.bastoni=[0,1].map(e=>({p:Q(_D(e)*.12,-.5,-.4),d:Q(0,0,1)})),oO=e=>e.bastoni=[0,1].map(t=>({p:e.mani[t].clone(),d:Q(_D(t)*.12,-1,-.12)})),sO=({avanti:e=7,fianco:t=0,giro:n=0,anca:r=[0,.95,-.03],braccia:i,testa:a=[0,0,0],bastoni:o=aO,larghi:s=.14})=>({...yD(e,t,n),anca:Q(...r),piedi:tO().map((e,t)=>({...e,p:Q(_D(t)*s,e.p.y,e.p.z)})),ginocchia:[Q(.12,0,1),Q(-.12,0,1)],braccia:i,testa:a,senzaZaino:!1,rifinisci:e=>{eO(e),o(e)}}),cO=({anca:e,su:t,fr:n,piedi:r,punte:i,ginocchia:a,mani:o,gomiti:s=[[.6,.4,-.3],[-.6,.4,-.3]],testa:c=[0,0,0],sganciati:l=[0,0],aste:u=null})=>{let d=e=>Q(e[0],e[1],e[2]),f=d(t).normalize(),p=d(n),m=Q().crossVectors(f,p).normalize(),h=(e,t)=>{let n=e.clone().normalize(),r=Q().crossVectors(n,t).normalize();return new N().setFromRotationMatrix(new it().makeBasis(r,n,Q().crossVectors(r,n)))};return{anca:d(e),su:f,fr:Q().crossVectors(m,f).normalize(),assB:m,piedi:r.map(e=>({p:d(e),q:null,sci:!0})),ginocchia:a.map(d),braccia:o.map((e,t)=>({m:d(e),g:d(s[t])})),qTesta:h(f,p).multiply(vD(...c)),senzaZaino:!1,prima:e=>e.piedi.forEach((t,n)=>{let r=d(i[n]).normalize(),a=e.ginocchia[n].clone().sub(t.p).normalize().addScaledVector(r,-.3);a.addScaledVector(r,-a.dot(r)),a.lengthSq()<.01&&a.set(0,1,0).addScaledVector(r,-r.y),t.q=h(a,r)}),rifinisci:e=>{e.sci=e.piedi.map((e,t)=>{let n=e.p.clone().add(Q(0,-gD,0).applyQuaternion(e.q)),r=e.q.clone();l[t]&&(n=Q(...l[t].slice(0,3)),r=vD(0,l[t][3],0));let i=0;for(let e of[-.78,0,.85])i=Math.min(i,Q(0,0,e).applyQuaternion(r).y+n.y);return n.y-=i,{p:n,q:r}}),u?e.bastoni=u.map((t,n)=>{let r=t.mano?e.mani[n].clone():d(t.p),i=d(t.d).normalize(),a=r.y+i.y*1.1;return a<.02&&(i.y+=(.02-a)/1.1),{p:r,d:i}}):aO(e)}}},lO=[{p:[.95,.045,.3],d:[.4,0,-1]},{p:[-.9,.045,-.1],d:[-.5,0,1]}],uO=[{mano:1,d:[.5,-.2,-.9]},{mano:1,d:[-.5,-.2,-.9]}],dO=()=>[()=>cO({anca:[0,.72,-.12],su:[.06,.95,-.34],fr:[.05,.3,.95],piedi:[[.16,gD,.02],[-.16,gD,0]],punte:[[.05,.02,1],[-.05,0,1]],ginocchia:[[.2,.2,1],[-.2,.2,1]],mani:[[.5,1.2,.3],[-.16,1.12,.2]],testa:[-.35,.1,0],aste:uO}),()=>cO({anca:[0,.42,-.42],su:[.05,.5,-.86],fr:[0,.86,.5],piedi:[[.2,.36,.22],[-.18,.24,.28]],punte:[[.12,.55,.82],[-.1,.4,.9]],ginocchia:[[.2,1,.4],[-.2,1,.4]],mani:[[.72,.95,-.4],[-.68,1,-.35]],testa:[.3,0,0],aste:uO}),()=>cO({anca:[0,.14,-.35],su:[.08,.06,-1],fr:[.05,1,.06],piedi:[[.24,.13,.42],[-.26,.15,.34]],punte:[[.5,.75,.4],[-.6,.6,.45]],ginocchia:[[.35,1,.1],[-.3,1,.15]],mani:[[.66,.08,-.72],[-.12,.27,-.62]],gomiti:[[.4,.3,.5],[-1,.2,.2]],testa:[-.05,.45,0],sganciati:[0,[-.75,.012,.1,.9]],aste:lO}),()=>cO({anca:[.02,.14,-.35],su:[.1,.12,-1],fr:[.08,1,.1],piedi:[[.2,.13,.12],[-.26,.15,.34]],punte:[[.1,.05,1],[-.6,.6,.45]],ginocchia:[[.15,1,.1],[-.3,1,.15]],mani:[[.12,.31,-.56],[-.13,.29,-.6]],gomiti:[[1,.2,.2],[-1,.2,.2]],testa:[.35,-.35,0],sganciati:[0,[-.75,.012,.1,.9]],aste:lO}),()=>cO({anca:[0,.74,.12],su:[-.05,.98,.1],fr:[0,-.1,1],piedi:[[.16,gD,0],[-.16,gD,-.04]],punte:[[.05,0,1],[-.05,0,1]],ginocchia:[[.15,0,1],[-.15,0,1]],mani:[[.55,1.22,-.02],[-.55,1.26,.02]],gomiti:[[.6,-.2,-.8],[-.6,-.2,-.8]],testa:[-.55,0,0],aste:uO}),()=>cO({anca:[0,.42,.28],su:[0,.32,.95],fr:[0,-.95,.32],piedi:[[.2,.3,-.3],[-.2,.18,-.26]],punte:[[.1,-.35,.9],[-.1,-.2,.95]],ginocchia:[[.2,-.2,1],[-.2,-.2,1]],mani:[[.42,.42,1.05],[-.46,.5,.98]],gomiti:[[1,.3,0],[-1,.3,0]],testa:[-.5,0,0],aste:uO}),()=>cO({anca:[0,.15,.1],su:[.06,.02,1],fr:[.04,-1,.02],piedi:[[.3,.12,-.68],[-.24,.12,-.62]],punte:[[.9,-.25,-.35],[-.9,-.2,-.4]],ginocchia:[[.3,-.5,.4],[-.3,-.5,.4]],mani:[[.52,.08,.82],[-.3,.08,.3]],gomiti:[[1,.5,.1],[-1,.6,-.2]],testa:[-.12,.95,0],sganciati:[[.8,.012,-.3,-.7],0],aste:lO}),()=>cO({anca:[0,.16,.1],su:[.06,.2,.98],fr:[.04,-.98,.2],piedi:[[.3,.12,-.68],[-.3,.14,-.35]],punte:[[.9,-.25,-.35],[-.9,-.2,-.4]],ginocchia:[[.3,-.5,.4],[-1,.2,.5]],mani:[[.4,.08,.9],[-.36,.08,.52]],gomiti:[[1,.5,.1],[-1,.6,-.2]],testa:[-.55,.3,0],sganciati:[[.8,.012,-.3,-.7],0],aste:lO}),()=>cO({anca:[.12,.6,-.08],su:[.38,.88,.28],fr:[0,-.3,.95],piedi:[[.12,gD,-.06],[-.2,gD,.1]],punte:[[.25,0,1],[-.05,0,1]],ginocchia:[[.6,-.2,.8],[-.2,.2,1]],mani:[[.28,.62,.22],[-.7,1.1,.1]],gomiti:[[1,.2,0],[-1,.2,0]],testa:[.2,0,.2],aste:uO}),()=>cO({anca:[.28,.17,-.12],su:[.86,.22,-.42],fr:[.1,.35,.93],piedi:[[-.12,.13,.42],[-.22,.2,.05]],punte:[[-.35,.05,.93],[-.5,.05,.85]],ginocchia:[[.5,.4,1],[.1,1,.6]],mani:[[.2,.2,.3],[.1,.36,.22]],gomiti:[[.4,-.2,1],[-.2,1,.3]],testa:[.35,-.1,.1],sganciati:[0,[-.9,.012,-.2,.5]],aste:lO}),()=>cO({anca:[.28,.17,-.12],su:[.8,.4,-.42],fr:[.1,.35,.93],piedi:[[-.2,.13,.5],[-.2,.24,.12]],punte:[[-.35,.05,.93],[-.5,.05,.85]],ginocchia:[[.5,.4,1],[.1,1,.6]],mani:[[.14,.24,.36],[.06,.38,.28]],gomiti:[[.4,-.2,1],[-.2,1,.3]],testa:[-.2,.3,.1],sganciati:[0,[-.9,.012,-.2,.5]],aste:lO}),()=>cO({anca:[0,.16,-.4],su:[0,.94,.12],fr:[0,-.12,.99],piedi:[[.2,.13,.4],[-.2,.13,.06]],punte:[[.25,.35,.95],[-.2,.1,1]],ginocchia:[[.15,1,.2],[-.25,1,.1]],mani:[[.17,.33,.02],[.05,.34,-.03]],gomiti:[[1,.2,-.3],[-1,.3,0]],testa:[.35,.1,0],sganciati:[0,[-.8,.012,-.1,.4]],aste:lO})],fO=e=>{let t=xD({piega:34+12*e,avanti:40,braccia:[[.4,-.78,.46],[.02,-.05,1]]});t.braccia=[$(0,.15,.7,.2,[1,.2,-.4]),$(1,.34,1.02-.12*e,.4-.34*e)],t.testa=[.15,0,.1],t.anca.x-=.07;let n=t.rifinisci;return t.rifinisci=t=>{n?.(t),eO(t),t.bastoni=[{p:Q(.12,-.5,-.4),d:Q(0,0,1)},{p:t.mani[1].clone(),d:Q(-.1,-.9,-.25-.4*e)}]},t},pO=(e,t={},n=aO)=>{let r=xD({...iO,piega:58,avanti:36,...t});r.braccia=e,t.testa&&(r.testa=t.testa);let i=r.rifinisci;return r.rifinisci=e=>{i?.(e),e.sci??eO(e),n(e)},r},mO=()=>[()=>xD(iO),()=>xD({spigolo:36,piega:60,avanti:32}),()=>xD({spigolo:-36,piega:60,avanti:32}),()=>xD({piega:82,avanti:50,braccia:[[.3,-.7,.64],[-.2,.1,.97]]}),()=>CD({}),()=>sO({avanti:52,anca:[0,.6,-.26],braccia:[$(0,.12,1.12,.42,[1,.2,.3]),$(1,.12,1.12,.42,[1,.2,.3])],testa:[.45,0,0],larghi:.18}),()=>sO({avanti:66,anca:[0,.44,-.3],braccia:[$(0,.13,.86,.56,[1,.3,.2]),$(1,.12,.88,.55,[1,.3,.2])],testa:[.55,.15,0],larghi:.2}),()=>sO({avanti:14,anca:[0,.9,-.05],braccia:[$(0,.13,1.5,.3,[1,-.6,0]),$(1,.13,1.5,.3,[1,-.6,0])],testa:[-.22,0,0]}),()=>sO({avanti:4,braccia:[$(0,.07,1.46,.42,[1,-.8,0]),$(1,.07,1.46,.42,[1,-.8,0])],testa:[.02,0,0]}),()=>sO({avanti:9,giro:22,anca:[0,.92,-.04],braccia:[$(0,.02,1.4,.45,[1,-.8,0]),$(1,.13,1.41,.4,[1,-.8,0])],testa:[.04,.3,.08]}),()=>sO({avanti:14,braccia:[$(0,.3,1,.2),$(1,.13,1.56,.1,[1,-.5,.2])],testa:[.12,0,-.14]}),()=>sO({avanti:12,giro:-18,braccia:[{d:[Q(.55,-.35,.72),Q(.1,.35,.93)]},$(1,.13,1.56,.1,[1,-.5,.2])],testa:[.05,.35,-.12]}),()=>sO({avanti:3,braccia:bD([[.72,.3,.25],[.12,.97,.12]]),testa:[.02,0,0]}),...dO(),()=>fO(0),()=>fO(1),()=>pO(bD([[.8,.55,.2],[.35,.85,.4]],[[.75,.05,.5],[.4,.75,.5]])),()=>pO(bD([[.75,.05,.5],[.4,.75,.5]],[[.8,.55,.2],[.35,.85,.4]])),()=>pO(bD([[.5,-.6,.55],[.1,.1,1]]),{piega:62,torsione:38,testa:[-.05,1.5,0]},oO),()=>pO(bD([[.3,-.3,.9],[.06,.2,1]]),{piega:30,avanti:24},e=>e.bastoni=rO(e,.34,.6)),()=>pO(bD([[.35,-.85,-.3],[.1,-.75,-.6]]),{piega:62,avanti:58},e=>e.bastoni=rO(e,.36,-1.1))],hO=()=>{let e=SD,t=[$(0,.12,.88,.2,[1,.2,.3]),$(1,.12,.88,.2,[1,.2,.3])],n=e=>()=>ED(e),r=[{d:[Q(.72,.3,.25),Q(.12,.97,.12)]},{d:[Q(-.72,.3,.25),Q(-.12,.97,.12)]}];return[()=>e({}),()=>e({taglio:34,piega:60,avanti:12}),()=>e({taglio:-34,piega:66,avanti:36}),()=>e({piega:84,avanti:36}),()=>wD({}),()=>TD({avanti:46,braccia:t,testa:[.4,0,0]}),()=>TD({avanti:58,braccia:[$(0,.12,.7,.28,[1,.3,.2]),$(1,.12,.7,.28,[1,.3,.2])],testa:[.5,.1,0]}),()=>wD({avanti:12,braccia:[$(0,.13,1.5,.3,[1,-.6,0]),$(1,.13,1.5,.3,[1,-.6,0])],testa:[-.2,0,0]}),()=>wD({braccia:[$(0,.07,1.46,.42,[1,-.8,0]),$(1,.07,1.46,.42,[1,-.8,0])]}),()=>wD({avanti:10,braccia:[$(0,.02,1.4,.45,[1,-.8,0]),$(1,.13,1.41,.4,[1,-.8,0])],testa:[.04,.3,.08]}),()=>wD({avanti:14,braccia:[$(0,.3,1,.2),$(1,.13,1.56,.1,[1,-.5,.2])],testa:[.12,0,-.14]}),()=>wD({avanti:12,braccia:[{d:[Q(.55,-.35,.72),Q(.1,.35,.93)]},$(1,.13,1.56,.1,[1,-.5,.2])],testa:[.05,.35,-.12]}),()=>wD({avanti:3,braccia:r}),n(0),n(1),n(2),n(2),n(0),n(1),n(2),n(3),n(0),n(1),n(2),n(3),()=>TD({avanti:24,braccia:[$(0,.17,.35,.05,[1,.2,-.3]),$(1,-.05,.36,.04,[1,.3,0])],testa:[.3,0,0]}),()=>e({piega:34,avanti:40}),()=>e({piega:48,avanti:44}),()=>e({piega:60,avanti:28,braccia:bD([[.8,.55,.2],[.35,.85,.4]],[[.75,.05,.5],[.4,.75,.5]])}),()=>e({piega:60,avanti:28,braccia:bD([[.75,.05,.5],[.4,.75,.5]],[[.8,.55,.2],[.35,.85,.4]])}),()=>e({piega:62,avanti:26}),()=>e({piega:30,avanti:14}),()=>e({piega:66,avanti:34})]},gO=()=>[...mO(),()=>sO({avanti:6,giro:8,braccia:[{d:[Q(.18,.02,.98),Q(.02,.24,.97)]},$(1,.2,.9,.05,[1,.2,-.6])],testa:[-.02,0,0],larghi:.17}),()=>sO({avanti:11,anca:[0,.89,-.08],braccia:[$(0,.015,1.4,.56,[1,-.7,0]),$(1,.03,1.41,.58,[1,-.6,0])],testa:[.06,0,-.06],larghi:.2}),()=>sO({avanti:6,anca:[0,.89,-.09],braccia:[$(0,.015,1.52,.5,[1,-.7,0]),$(1,.03,1.53,.52,[1,-.6,0])],testa:[0,0,-.06],larghi:.2}),()=>sO({avanti:34,anca:[0,.84,-.14],braccia:[$(0,.09,.98,.52,[1,-.3,-.2]),$(1,.09,1,.52,[1,-.3,-.2])],testa:[.2,0,0],larghi:.18}),()=>sO({avanti:8,braccia:[$(0,.1,1.36,.2,[1,-.6,-.1]),$(1,.3,1,.2)],testa:[.14,.3,.16],larghi:.16}),()=>pO([$(0,.32,.98,.42),$(1,.1,1.3,.8,[1,-.5,0])],{piega:56,avanti:26},e=>e.bastoni=[0,1].map(t=>({p:e.mani[t].clone(),d:Q(_D(t)*.15,-.55,-.8)}))),()=>({...yD(20),anca:Q(0,.86,-.34),piedi:[0,1].map(e=>({p:Q(_D(e)*.33,.46,0),q:vD(0,0,0),sci:!0})),ginocchia:[Q(.4,.5,1),Q(-.4,.5,1)],braccia:[$(0,.33,.955,0,[1,.25,-.4]),$(1,.33,.955,0,[1,.25,-.4])],testa:[.02,0,0],senzaZaino:!0,rifinisci:_O}),()=>({...yD(14),anca:Q(0,.86,-.36),piedi:[0,1].map(e=>({p:Q(_D(e)*.33,.46,0),q:vD(0,0,0),sci:!0})),ginocchia:[Q(.4,.5,1),Q(-.4,.5,1)],braccia:[$(0,.33,.955,0,[1,.25,-.4]),$(1,.06,1.42,.28,[1,-.5,0])],testa:[.05,0,0],senzaZaino:!0,rifinisci:_O}),...[1,-1].map(e=>()=>sO({avanti:9,fianco:5*e,giro:19*e,anca:[.044*e,.904,-.06],larghi:.17,braccia:[0,1].map(t=>_D(t)===e?$(t,.745,1.48,.21,[1,-.8,-.4]):$(t,.11,1.16,.29,[1,-.5,-.35])),testa:[-.04,.46*e,-.06*e]}))],_O=e=>{e.sci=[0,1].map(e=>({p:Q(_D(e)*.47,.4,-.55),q:vD(0,0,_D(e)*1.45)})),e.bastoni=[0,1].map(e=>({p:Q(_D(e)*.44,.34,-1.1),d:Q(0,0,1)}))},vO={spavento:e=>e.tavola?hO():mO(),servizio:()=>gO(),soccorso:mD};onmessage=({data:{id:e,serie:t,corpo:n,lod:r}})=>{try{let i=vO[t]?EE.conMosse(n,vO[t](n),r):CE(t,n,r),a=Object.entries(i.attributes).map(([e,t])=>[e,t.itemSize,t.array]),o=i.index.array,s=Uint16Array.from(i.userData.zone),c=i.morphAttributes.position.map(e=>e.array),l=i.morphAttributes.normal.map(e=>e.array);postMessage({id:e,a,i:o,zone:s,pos:c,nor:l},[o.buffer,s.buffer,...[...a.map(e=>e[2]),...c,...l].map(e=>e.buffer)])}catch(t){postMessage({id:e,errore:String(t)})}};