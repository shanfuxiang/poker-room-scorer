(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))a(o);new MutationObserver(o=>{for(const i of o)if(i.type==="childList")for(const d of i.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&a(d)}).observe(document,{childList:!0,subtree:!0});function n(o){const i={};return o.integrity&&(i.integrity=o.integrity),o.referrerPolicy&&(i.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?i.credentials="include":o.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function a(o){if(o.ep)return;o.ep=!0;const i=n(o);fetch(o.href,i)}})();var ft={};(function e(t,n,a,o){var i=!!(t.Worker&&t.Blob&&t.Promise&&t.OffscreenCanvas&&t.OffscreenCanvasRenderingContext2D&&t.HTMLCanvasElement&&t.HTMLCanvasElement.prototype.transferControlToOffscreen&&t.URL&&t.URL.createObjectURL),d=typeof Path2D=="function"&&typeof DOMMatrix=="function",x=(function(){if(!t.OffscreenCanvas)return!1;try{var s=new OffscreenCanvas(1,1),r=s.getContext("2d");r.fillRect(0,0,1,1);var y=s.transferToImageBitmap();r.createPattern(y,"no-repeat")}catch{return!1}return!0})();function b(){}function E(s){var r=n.exports.Promise,y=r!==void 0?r:t.Promise;return typeof y=="function"?new y(s):(s(b,b),null)}var f=(function(s,r){return{transform:function(y){if(s)return y;if(r.has(y))return r.get(y);var w=new OffscreenCanvas(y.width,y.height),C=w.getContext("2d");return C.drawImage(y,0,0),r.set(y,w),w},clear:function(){r.clear()}}})(x,new Map),m=(function(){var s=Math.floor(16.666666666666668),r,y,w={},C=0;return typeof requestAnimationFrame=="function"&&typeof cancelAnimationFrame=="function"?(r=function(P){var j=Math.random();return w[j]=requestAnimationFrame(function M(N){C===N||C+s-1<N?(C=N,delete w[j],P()):w[j]=requestAnimationFrame(M)}),j},y=function(P){w[P]&&cancelAnimationFrame(w[P])}):(r=function(P){return setTimeout(P,s)},y=function(P){return clearTimeout(P)}),{frame:r,cancel:y}})(),v=(function(){var s,r,y={};function w(C){function P(j,M){C.postMessage({options:j||{},callback:M})}C.init=function(M){var N=M.transferControlToOffscreen();C.postMessage({canvas:N},[N])},C.fire=function(M,N,V){if(r)return P(M,null),r;var Y=Math.random().toString(36).slice(2);return r=E(function(A){function O(U){U.data.callback===Y&&(delete y[Y],C.removeEventListener("message",O),r=null,f.clear(),V(),A())}C.addEventListener("message",O),P(M,Y),y[Y]=O.bind(null,{data:{callback:Y}})}),r},C.reset=function(){C.postMessage({reset:!0});for(var M in y)y[M](),delete y[M]}}return function(){if(s)return s;if(!a&&i){var C=["var CONFETTI, SIZE = {}, module = {};","("+e.toString()+")(this, module, true, SIZE);","onmessage = function(msg) {","  if (msg.data.options) {","    CONFETTI(msg.data.options).then(function () {","      if (msg.data.callback) {","        postMessage({ callback: msg.data.callback });","      }","    });","  } else if (msg.data.reset) {","    CONFETTI && CONFETTI.reset();","  } else if (msg.data.resize) {","    SIZE.width = msg.data.resize.width;","    SIZE.height = msg.data.resize.height;","  } else if (msg.data.canvas) {","    SIZE.width = msg.data.canvas.width;","    SIZE.height = msg.data.canvas.height;","    CONFETTI = module.exports.create(msg.data.canvas);","  }","}"].join(`
`);try{s=new Worker(URL.createObjectURL(new Blob([C])))}catch(P){return typeof console<"u"&&typeof console.warn=="function"&&console.warn("🎊 Could not load worker",P),null}w(s)}return s}})(),H={particleCount:50,angle:90,spread:45,startVelocity:45,decay:.9,gravity:1,drift:0,ticks:200,x:.5,y:.5,shapes:["square","circle"],zIndex:100,colors:["#26ccff","#a25afd","#ff5e7e","#88ff5a","#fcff42","#ffa62d","#ff36ff"],disableForReducedMotion:!1,scalar:1};function D(s,r){return r?r(s):s}function Z(s){return s!=null}function B(s,r,y){return D(s&&Z(s[r])?s[r]:H[r],y)}function te(s){return s<0?0:Math.floor(s)}function K(s,r){return Math.floor(Math.random()*(r-s))+s}function J(s){return parseInt(s,16)}function l(s){return s.map(c)}function c(s){var r=String(s).replace(/[^0-9a-f]/gi,"");return r.length<6&&(r=r[0]+r[0]+r[1]+r[1]+r[2]+r[2]),{r:J(r.substring(0,2)),g:J(r.substring(2,4)),b:J(r.substring(4,6))}}function p(s){var r=B(s,"origin",Object);return r.x=B(r,"x",Number),r.y=B(r,"y",Number),r}function L(s){s.width=document.documentElement.clientWidth,s.height=document.documentElement.clientHeight}function I(s){var r=s.getBoundingClientRect();s.width=r.width,s.height=r.height}function k(s){var r=document.createElement("canvas");return r.style.position="fixed",r.style.top="0px",r.style.left="0px",r.style.pointerEvents="none",r.style.zIndex=s,r}function h(s,r,y,w,C,P,j,M,N){s.save(),s.translate(r,y),s.rotate(P),s.scale(w,C),s.arc(0,0,1,j,M,N),s.restore()}function F(s){var r=s.angle*(Math.PI/180),y=s.spread*(Math.PI/180);return{x:s.x,y:s.y,wobble:Math.random()*10,wobbleSpeed:Math.min(.11,Math.random()*.1+.05),velocity:s.startVelocity*.5+Math.random()*s.startVelocity,angle2D:-r+(.5*y-Math.random()*y),tiltAngle:(Math.random()*(.75-.25)+.25)*Math.PI,color:s.color,shape:s.shape,tick:0,totalTicks:s.ticks,decay:s.decay,drift:s.drift,random:Math.random()+2,tiltSin:0,tiltCos:0,wobbleX:0,wobbleY:0,gravity:s.gravity*3,ovalScalar:.6,scalar:s.scalar,flat:s.flat}}function se(s,r){r.x+=Math.cos(r.angle2D)*r.velocity+r.drift,r.y+=Math.sin(r.angle2D)*r.velocity+r.gravity,r.velocity*=r.decay,r.flat?(r.wobble=0,r.wobbleX=r.x+10*r.scalar,r.wobbleY=r.y+10*r.scalar,r.tiltSin=0,r.tiltCos=0,r.random=1):(r.wobble+=r.wobbleSpeed,r.wobbleX=r.x+10*r.scalar*Math.cos(r.wobble),r.wobbleY=r.y+10*r.scalar*Math.sin(r.wobble),r.tiltAngle+=.1,r.tiltSin=Math.sin(r.tiltAngle),r.tiltCos=Math.cos(r.tiltAngle),r.random=Math.random()+2);var y=r.tick++/r.totalTicks,w=r.x+r.random*r.tiltCos,C=r.y+r.random*r.tiltSin,P=r.wobbleX+r.random*r.tiltCos,j=r.wobbleY+r.random*r.tiltSin;if(s.fillStyle="rgba("+r.color.r+", "+r.color.g+", "+r.color.b+", "+(1-y)+")",s.beginPath(),d&&r.shape.type==="path"&&typeof r.shape.path=="string"&&Array.isArray(r.shape.matrix))s.fill(ne(r.shape.path,r.shape.matrix,r.x,r.y,Math.abs(P-w)*.1,Math.abs(j-C)*.1,Math.PI/10*r.wobble));else if(r.shape.type==="bitmap"){var M=Math.PI/10*r.wobble,N=Math.abs(P-w)*.1,V=Math.abs(j-C)*.1,Y=r.shape.bitmap.width*r.scalar,A=r.shape.bitmap.height*r.scalar,O=new DOMMatrix([Math.cos(M)*N,Math.sin(M)*N,-Math.sin(M)*V,Math.cos(M)*V,r.x,r.y]);O.multiplySelf(new DOMMatrix(r.shape.matrix));var U=s.createPattern(f.transform(r.shape.bitmap),"no-repeat");U.setTransform(O),s.globalAlpha=1-y,s.fillStyle=U,s.fillRect(r.x-Y/2,r.y-A/2,Y,A),s.globalAlpha=1}else if(r.shape==="circle")s.ellipse?s.ellipse(r.x,r.y,Math.abs(P-w)*r.ovalScalar,Math.abs(j-C)*r.ovalScalar,Math.PI/10*r.wobble,0,2*Math.PI):h(s,r.x,r.y,Math.abs(P-w)*r.ovalScalar,Math.abs(j-C)*r.ovalScalar,Math.PI/10*r.wobble,0,2*Math.PI);else if(r.shape==="star")for(var _=Math.PI/2*3,ae=4*r.scalar,de=8*r.scalar,ie=r.x,pe=r.y,Le=5,ge=Math.PI/Le;Le--;)ie=r.x+Math.cos(_)*de,pe=r.y+Math.sin(_)*de,s.lineTo(ie,pe),_+=ge,ie=r.x+Math.cos(_)*ae,pe=r.y+Math.sin(_)*ae,s.lineTo(ie,pe),_+=ge;else s.moveTo(Math.floor(r.x),Math.floor(r.y)),s.lineTo(Math.floor(r.wobbleX),Math.floor(C)),s.lineTo(Math.floor(P),Math.floor(j)),s.lineTo(Math.floor(w),Math.floor(r.wobbleY));return s.closePath(),s.fill(),r.tick<r.totalTicks}function oe(s,r,y,w,C){var P=r.slice(),j=s.getContext("2d"),M,N,V=E(function(Y){function A(){M=N=null,j.clearRect(0,0,w.width,w.height),f.clear(),C(),Y()}function O(){a&&!(w.width===o.width&&w.height===o.height)&&(w.width=s.width=o.width,w.height=s.height=o.height),!w.width&&!w.height&&(y(s),w.width=s.width,w.height=s.height),j.clearRect(0,0,w.width,w.height),P=P.filter(function(U){return se(j,U)}),P.length?M=m.frame(O):A()}M=m.frame(O),N=A});return{addFettis:function(Y){return P=P.concat(Y),V},canvas:s,promise:V,reset:function(){M&&m.cancel(M),N&&N()}}}function W(s,r){var y=!s,w=!!B(r||{},"resize"),C=!1,P=B(r,"disableForReducedMotion",Boolean),j=i&&!!B(r||{},"useWorker"),M=j?v():null,N=y?L:I,V=s&&M?!!s.__confetti_initialized:!1,Y=typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion)").matches,A;function O(_,ae,de){for(var ie=B(_,"particleCount",te),pe=B(_,"angle",Number),Le=B(_,"spread",Number),ge=B(_,"startVelocity",Number),Ht=B(_,"decay",Number),Ft=B(_,"gravity",Number),Dt=B(_,"drift",Number),ht=B(_,"colors",l),qt=B(_,"ticks",Number),gt=B(_,"shapes"),Vt=B(_,"scalar"),Ot=!!B(_,"flat"),kt=p(_),$t=ie,rt=[],Ut=s.width*kt.x,zt=s.height*kt.y;$t--;)rt.push(F({x:Ut,y:zt,angle:pe,spread:Le,startVelocity:ge,color:ht[$t%ht.length],shape:gt[K(0,gt.length)],ticks:qt,decay:Ht,gravity:Ft,drift:Dt,scalar:Vt,flat:Ot}));return A?A.addFettis(rt):(A=oe(s,rt,N,ae,de),A.promise)}function U(_){var ae=P||B(_,"disableForReducedMotion",Boolean),de=B(_,"zIndex",Number);if(ae&&Y)return E(function(ge){ge()});y&&A?s=A.canvas:y&&!s&&(s=k(de),document.body.appendChild(s)),w&&!V&&N(s);var ie={width:s.width,height:s.height};M&&!V&&M.init(s),V=!0,M&&(s.__confetti_initialized=!0);function pe(){if(M){var ge={getBoundingClientRect:function(){if(!y)return s.getBoundingClientRect()}};N(ge),M.postMessage({resize:{width:ge.width,height:ge.height}});return}ie.width=ie.height=null}function Le(){A=null,w&&(C=!1,t.removeEventListener("resize",pe)),y&&s&&(document.body.contains(s)&&document.body.removeChild(s),s=null,V=!1)}return w&&!C&&(C=!0,t.addEventListener("resize",pe,!1)),M?M.fire(_,ie,Le):O(_,ie,Le)}return U.reset=function(){M&&M.reset(),A&&A.reset()},U}var ue;function he(){return ue||(ue=W(null,{useWorker:!0,resize:!0})),ue}function ne(s,r,y,w,C,P,j){var M=new Path2D(s),N=new Path2D;N.addPath(M,new DOMMatrix(r));var V=new Path2D;return V.addPath(N,new DOMMatrix([Math.cos(j)*C,Math.sin(j)*C,-Math.sin(j)*P,Math.cos(j)*P,y,w])),V}function g(s){if(!d)throw new Error("path confetti are not supported in this browser");var r,y;typeof s=="string"?r=s:(r=s.path,y=s.matrix);var w=new Path2D(r),C=document.createElement("canvas"),P=C.getContext("2d");if(!y){for(var j=1e3,M=j,N=j,V=0,Y=0,A,O,U=0;U<j;U+=2)for(var _=0;_<j;_+=2)P.isPointInPath(w,U,_,"nonzero")&&(M=Math.min(M,U),N=Math.min(N,_),V=Math.max(V,U),Y=Math.max(Y,_));A=V-M,O=Y-N;var ae=10,de=Math.min(ae/A,ae/O);y=[de,0,0,de,-Math.round(A/2+M)*de,-Math.round(O/2+N)*de]}return{type:"path",path:r,matrix:y}}function z(s){var r,y=1,w="#000000",C='"Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji", "EmojiOne Color", "Android Emoji", "Twemoji Mozilla", "system emoji", sans-serif';typeof s=="string"?r=s:(r=s.text,y="scalar"in s?s.scalar:y,C="fontFamily"in s?s.fontFamily:C,w="color"in s?s.color:w);var P=10*y,j=""+P+"px "+C,M=new OffscreenCanvas(P,P),N=M.getContext("2d");N.font=j;var V=N.measureText(r),Y=Math.ceil(V.actualBoundingBoxRight+V.actualBoundingBoxLeft),A=Math.ceil(V.actualBoundingBoxAscent+V.actualBoundingBoxDescent),O=2,U=V.actualBoundingBoxLeft+O,_=V.actualBoundingBoxAscent+O;Y+=O+O,A+=O+O,M=new OffscreenCanvas(Y,A),N=M.getContext("2d"),N.font=j,N.fillStyle=w,N.fillText(r,U,_);var ae=1/y;return{type:"bitmap",bitmap:M.transferToImageBitmap(),matrix:[ae,0,0,ae,-Y*ae/2,-A*ae/2]}}n.exports=function(){return he().apply(this,arguments)},n.exports.reset=function(){he().reset()},n.exports.create=W,n.exports.shapeFromPath=g,n.exports.shapeFromText=z})((function(){return typeof window<"u"?window:typeof self<"u"?self:this||{}})(),ft,!1);const Gt=ft.exports;ft.exports.create;const Ce=[{id:"bunny",label:"软萌兔",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#bfdbfe"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg1)"/><ellipse cx="23.5" cy="18" rx="5.2" ry="12.5" fill="#ffffff" stroke="#334155" stroke-width="2"/><ellipse cx="40.5" cy="18" rx="5.2" ry="12.5" fill="#ffffff" stroke="#334155" stroke-width="2"/><ellipse cx="23.5" cy="18.5" rx="2.4" ry="7.2" fill="#fbcfe8"/><ellipse cx="40.5" cy="18.5" rx="2.4" ry="7.2" fill="#fbcfe8"/><circle cx="32" cy="37" r="15.5" fill="#ffffff" stroke="#334155" stroke-width="2"/><circle cx="26.5" cy="35" r="2.3" fill="#0f172a"/><circle cx="37.5" cy="35" r="2.3" fill="#0f172a"/><circle cx="27.3" cy="34.2" r="0.8" fill="#fff"/><circle cx="38.3" cy="34.2" r="0.8" fill="#fff"/><ellipse cx="22" cy="39.5" rx="3" ry="1.8" fill="#fda4af" opacity="0.75"/><ellipse cx="42" cy="39.5" rx="3" ry="1.8" fill="#fda4af" opacity="0.75"/><path d="M29.2 39.5 Q32 42 34.8 39.5" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round"/><circle cx="47" cy="51.5" r="8.5" fill="#fde047" stroke="#334155" stroke-width="1.8"/><circle cx="44.5" cy="50" r="1.3" fill="#0f172a"/><circle cx="49.5" cy="50" r="1.3" fill="#0f172a"/><path d="M46 52.5 l1 1.6 l1-1.6" fill="#f97316"/></svg>'},{id:"boss",label:"牌神哥",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="100%" stop-color="#fde68a"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg2)"/><path d="M12 60 C12 46 21 41 32 41 C43 41 52 46 52 60" fill="#1e293b"/><path d="M26.5 41 L32 54 L37.5 41" fill="#ffffff"/><path d="M30 43 L32 53 L34 43 Z" fill="#dc2626"/><circle cx="32" cy="27" r="13.5" fill="#fed7aa" stroke="#78350f" stroke-width="1.8"/><path d="M18.5 24 C19.5 12.5 44.5 12.5 45.5 24 C40 18.5 24 18.5 18.5 24 Z" fill="#0f172a"/><rect x="20.5" y="23" width="9.5" height="6" rx="2.4" fill="#0f172a"/><rect x="34" y="23" width="9.5" height="6" rx="2.4" fill="#0f172a"/><line x1="30" y1="25.5" x2="34" y2="25.5" stroke="#0f172a" stroke-width="2"/><path d="M22.5 24.8 L25.5 24.8" stroke="#94a3b8" stroke-width="1.2" stroke-linecap="round"/><path d="M36 24.8 L39 24.8" stroke="#94a3b8" stroke-width="1.2" stroke-linecap="round"/><path d="M27.8 33.8 Q32 36.8 36.2 33.8" fill="none" stroke="#78350f" stroke-width="2" stroke-linecap="round"/></svg>'},{id:"shiba",label:"招财柴",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffedd5"/><stop offset="100%" stop-color="#fed7aa"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg3)"/><polygon points="15,28 20,10 30,22" fill="#f59e0b" stroke="#78350f" stroke-width="1.8" stroke-linejoin="round"/><polygon points="49,28 44,10 34,22" fill="#f59e0b" stroke="#78350f" stroke-width="1.8" stroke-linejoin="round"/><circle cx="32" cy="36.5" r="16.5" fill="#f59e0b" stroke="#78350f" stroke-width="1.8"/><ellipse cx="32" cy="42" rx="12.5" ry="10.5" fill="#fffbeb"/><circle cx="25.5" cy="33" r="2.3" fill="#0f172a"/><circle cx="38.5" cy="33" r="2.3" fill="#0f172a"/><circle cx="26.2" cy="32.2" r="0.8" fill="#fff"/><circle cx="39.2" cy="32.2" r="0.8" fill="#fff"/><ellipse cx="25.5" cy="28.5" rx="2.3" ry="1.3" fill="#fffbeb"/><ellipse cx="38.5" cy="28.5" rx="2.3" ry="1.3" fill="#fffbeb"/><ellipse cx="32" cy="38.5" rx="3" ry="2.2" fill="#0f172a"/><path d="M28.5 42.5 Q32 45.5 35.5 42.5" fill="none" stroke="#78350f" stroke-width="1.9" stroke-linecap="round"/></svg>'},{id:"cat",label:"布偶猫",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fce7f3"/><stop offset="100%" stop-color="#fbcfe8"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg4)"/><polygon points="16,30 20,12 31,23" fill="#ffffff" stroke="#831843" stroke-width="1.9" stroke-linejoin="round"/><polygon points="48,30 44,12 33,23" fill="#ffffff" stroke="#831843" stroke-width="1.9" stroke-linejoin="round"/><polygon points="19.5,26.5 21.5,16.5 28,23" fill="#f9a8d4"/><polygon points="44.5,26.5 42.5,16.5 36,23" fill="#f9a8d4"/><circle cx="32" cy="37.5" r="15.5" fill="#ffffff" stroke="#831843" stroke-width="1.9"/><circle cx="26" cy="35.5" r="2.5" fill="#0284c7"/><circle cx="38" cy="35.5" r="2.5" fill="#0284c7"/><circle cx="26.8" cy="34.6" r="0.9" fill="#fff"/><circle cx="38.8" cy="34.6" r="0.9" fill="#fff"/><ellipse cx="21.5" cy="40" rx="2.8" ry="1.7" fill="#f472b6" opacity="0.65"/><ellipse cx="42.5" cy="40" rx="2.8" ry="1.7" fill="#f472b6" opacity="0.65"/><path d="M29 40 Q32 42.8 35 40" fill="none" stroke="#831843" stroke-width="1.9" stroke-linecap="round"/></svg>'},{id:"panda",label:"滚滚",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#dcfce7"/><stop offset="100%" stop-color="#bbf7d0"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg5)"/><circle cx="18.5" cy="21" r="7" fill="#1e293b"/><circle cx="45.5" cy="21" r="7" fill="#1e293b"/><circle cx="32" cy="36" r="16" fill="#ffffff" stroke="#1e293b" stroke-width="2"/><ellipse cx="25" cy="35" rx="4.5" ry="5.5" transform="rotate(-15 25 35)" fill="#1e293b"/><ellipse cx="39" cy="35" rx="4.5" ry="5.5" transform="rotate(15 39 35)" fill="#1e293b"/><circle cx="25.5" cy="34" r="1.7" fill="#ffffff"/><circle cx="38.5" cy="34" r="1.7" fill="#ffffff"/><ellipse cx="32" cy="40.5" rx="2.6" ry="1.8" fill="#1e293b"/><path d="M29 43.5 Q32 46 35 43.5" fill="none" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round"/></svg>'},{id:"fox",label:"灵狐",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg6" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ede9fe"/><stop offset="100%" stop-color="#ddd6fe"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg6)"/><polygon points="15,30 20,12 31,24" fill="#ea580c" stroke="#7c2d12" stroke-width="1.9" stroke-linejoin="round"/><polygon points="49,30 44,12 33,24" fill="#ea580c" stroke="#7c2d12" stroke-width="1.9" stroke-linejoin="round"/><ellipse cx="32" cy="37.5" rx="17" ry="14" fill="#ea580c" stroke="#7c2d12" stroke-width="1.9"/><path d="M16 39.5 Q24 35.5 32 49.5 Q40 35.5 48 39.5 Q44 51.5 32 51.5 Q20 51.5 16 39.5 Z" fill="#ffffff"/><circle cx="25.5" cy="34.5" r="2.2" fill="#0f172a"/><circle cx="38.5" cy="34.5" r="2.2" fill="#0f172a"/><circle cx="32" cy="43.5" r="2.5" fill="#0f172a"/></svg>'},{id:"spade",label:"黑桃A",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg7" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0e7ff"/><stop offset="100%" stop-color="#c7d2fe"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg7)"/><rect x="15" y="10" width="34" height="44" rx="6" fill="#ffffff" stroke="#312e81" stroke-width="2"/><text x="21" y="22" font-size="12" font-weight="bold" fill="#1e1b4b">A</text><text x="32" y="42" text-anchor="middle" font-size="22" fill="#1e1b4b">♠</text></svg>'},{id:"heart",label:"红桃A",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg8" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffe4e6"/><stop offset="100%" stop-color="#fecdd3"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg8)"/><rect x="15" y="10" width="34" height="44" rx="6" fill="#ffffff" stroke="#9f1239" stroke-width="2"/><text x="21" y="22" font-size="12" font-weight="bold" fill="#e11d48">A</text><text x="32" y="42" text-anchor="middle" font-size="22" fill="#e11d48">♥</text></svg>'}];function ye(e){return(Ce.find(t=>t.id===e)||Ce[0]).svg}function Ct(e){return Ce[Math.abs(e)%Ce.length].id}/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wt=[["path",{d:"M8 3 4 7l4 4"}],["path",{d:"M4 7h16"}],["path",{d:"m16 21 4-4-4-4"}],["path",{d:"M20 17H4"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yt=[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0"}],["path",{d:"M22 8c0-2.3-.8-4.3-2-6"}],["path",{d:"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"}],["path",{d:"M4 2C2.8 3.7 2 5.7 2 8"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jt=[["path",{d:"m9 18 6-6-6-6"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qt=[["circle",{cx:"8",cy:"8",r:"6"}],["path",{d:"M18.09 10.37A6 6 0 1 1 10.34 18"}],["path",{d:"M7 6h1v4"}],["path",{d:"m16.71 13.88.7.71-2.82 2.82"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zt=[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kt=[["path",{d:"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"}],["path",{d:"M5 21h14"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xt=[["rect",{width:"12",height:"12",x:"2",y:"10",rx:"2",ry:"2"}],["path",{d:"m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"}],["path",{d:"M6 18h.01"}],["path",{d:"M10 14h.01"}],["path",{d:"M15 6h.01"}],["path",{d:"M18 9h.01"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const en=[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["polyline",{points:"7 10 12 15 17 10"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tn=[["path",{d:"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nn=[["path",{d:"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"}],["path",{d:"M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66"}],["path",{d:"m18 15-2-2"}],["path",{d:"m15 18-2-2"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rn=[["path",{d:"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}],["path",{d:"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const on=[["path",{d:"M10.3 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10l-3.1-3.1a2 2 0 0 0-2.814.014L6 21"}],["path",{d:"m14 19 3 3v-5.5"}],["path",{d:"m17 22 3-3"}],["circle",{cx:"9",cy:"9",r:"2"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sn=[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const an=[["path",{d:"M10 12h11"}],["path",{d:"M10 18h11"}],["path",{d:"M10 6h11"}],["path",{d:"M4 10h2"}],["path",{d:"M4 6h1v4"}],["path",{d:"M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ln=[["circle",{cx:"13.5",cy:"6.5",r:".5",fill:"currentColor"}],["circle",{cx:"17.5",cy:"10.5",r:".5",fill:"currentColor"}],["circle",{cx:"8.5",cy:"7.5",r:".5",fill:"currentColor"}],["circle",{cx:"6.5",cy:"12.5",r:".5",fill:"currentColor"}],["path",{d:"M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dn=[["rect",{width:"5",height:"5",x:"3",y:"3",rx:"1"}],["rect",{width:"5",height:"5",x:"16",y:"3",rx:"1"}],["rect",{width:"5",height:"5",x:"3",y:"16",rx:"1"}],["path",{d:"M21 16h-3a2 2 0 0 0-2 2v3"}],["path",{d:"M21 21v.01"}],["path",{d:"M12 7v3a2 2 0 0 1-2 2H7"}],["path",{d:"M3 12h.01"}],["path",{d:"M12 3h.01"}],["path",{d:"M12 16v.01"}],["path",{d:"M16 12h1"}],["path",{d:"M21 12v.01"}],["path",{d:"M12 21v-1"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cn=[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const un=[["path",{d:"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"}],["path",{d:"m21.854 2.147-10.94 10.939"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fn=[["path",{d:"m18 14 4 4-4 4"}],["path",{d:"m18 2 4 4-4 4"}],["path",{d:"M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22"}],["path",{d:"M2 6h1.972a4 4 0 0 1 3.6 2.2"}],["path",{d:"M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pn=[["line",{x1:"21",x2:"14",y1:"4",y2:"4"}],["line",{x1:"10",x2:"3",y1:"4",y2:"4"}],["line",{x1:"21",x2:"12",y1:"12",y2:"12"}],["line",{x1:"8",x2:"3",y1:"12",y2:"12"}],["line",{x1:"21",x2:"16",y1:"20",y2:"20"}],["line",{x1:"12",x2:"3",y1:"20",y2:"20"}],["line",{x1:"14",x2:"14",y1:"2",y2:"6"}],["line",{x1:"8",x2:"8",y1:"10",y2:"14"}],["line",{x1:"16",x2:"16",y1:"18",y2:"22"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bn=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M8 14s1.5 2 4 2 4-2 4-2"}],["line",{x1:"9",x2:"9.01",y1:"9",y2:"9"}],["line",{x1:"15",x2:"15.01",y1:"9",y2:"9"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mn=[["path",{d:"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"}],["path",{d:"M20 3v4"}],["path",{d:"M22 5h-4"}],["path",{d:"M4 17v2"}],["path",{d:"M5 18H3"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vn=[["polyline",{points:"14.5 17.5 3 6 3 3 6 3 17.5 14.5"}],["line",{x1:"13",x2:"19",y1:"19",y2:"13"}],["line",{x1:"16",x2:"20",y1:"16",y2:"20"}],["line",{x1:"19",x2:"21",y1:"21",y2:"19"}],["polyline",{points:"14.5 6.5 18 3 21 3 21 6 17.5 9.5"}],["line",{x1:"5",x2:"9",y1:"14",y2:"18"}],["line",{x1:"7",x2:"4",y1:"17",y2:"20"}],["line",{x1:"3",x2:"5",y1:"19",y2:"21"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xn=[["polyline",{points:"22 7 13.5 15.5 8.5 10.5 2 17"}],["polyline",{points:"16 7 22 7 22 13"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yn=[["path",{d:"M6 9H4.5a2.5 2.5 0 0 1 0-5H6"}],["path",{d:"M18 9h1.5a2.5 2.5 0 0 0 0-5H18"}],["path",{d:"M4 22h16"}],["path",{d:"M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"}],["path",{d:"M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"}],["path",{d:"M18 2H6v7a6 6 0 0 0 12 0V2Z"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hn=[["path",{d:"M11.5 15H7a4 4 0 0 0-4 4v2"}],["path",{d:"M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"}],["circle",{cx:"10",cy:"7",r:"4"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gn=[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}],["circle",{cx:"9",cy:"7",r:"4"}],["line",{x1:"19",x2:"19",y1:"8",y2:"14"}],["line",{x1:"22",x2:"16",y1:"11",y2:"11"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kn=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["path",{d:"M16 9a5 5 0 0 1 0 6"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $n=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["line",{x1:"22",x2:"16",y1:"9",y2:"15"}],["line",{x1:"16",x2:"22",y1:"9",y2:"15"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wn=[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const En=[["path",{d:"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"}]],In={Home:rn,QrCode:dn,SlidersHorizontal:pn,UserPlus:gn,UserPen:hn,Volume2:kn,VolumeX:$n,Crown:Kt,ArrowLeftRight:Wt,Sparkles:mn,ListOrdered:an,TrendingUp:xn,Trophy:yn,Flame:tn,HeartHandshake:nn,RotateCcw:cn,Copy:Zt,Download:en,Palette:ln,ChevronRight:Jt,Send:un,Layers:sn,X:wn,Dices:Xt,Smile:bn,Coins:Qt,ImageDown:on,BellRing:Yt,Swords:vn,Zap:En,Shuffle:fn};function T(e,t=16,n="",a=2){const o=In[e];if(!Array.isArray(o))return"";const i=o.map(([d,x])=>{const b=Object.entries(x||{}).map(([E,f])=>`${E}="${String(f)}"`).join(" ");return`<${d} ${b}></${d}>`}).join("");return`<svg xmlns="http://www.w3.org/2000/svg" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${a}" stroke-linecap="round" stroke-linejoin="round" class="inline-block shrink-0 ${n}" aria-hidden="true">${i}</svg>`}function pt(e,t,n,a){const o={};if(!e.length||n.length<3)return o;const i={};for(const f of n)if(f.tag==="炸弹"){const m={};for(const v of f.items||[])m[v.fromId]=(m[v.fromId]||0)-Number(v.amount||0),m[v.toId]=(m[v.toId]||0)+Number(v.amount||0);for(const[v,H]of Object.entries(m))H>0&&(i[v]=(i[v]||0)+1)}const d={};e.forEach(f=>{d[f.id]=0});for(const f of a||[])for(const m of e){const v=f[m.id]||0;v<d[m.id]&&(d[m.id]=v)}const x=[...e].sort((f,m)=>{var v,H;return(((v=t[m.id])==null?void 0:v.score)||0)-(((H=t[f.id])==null?void 0:H.score)||0)}),b=x[0],E=x[x.length-1];for(const f of e){const m=t[f.id];m&&(m.streak>=3?o[f.id]={text:"连胜战神",tone:"amber"}:(i[f.id]||0)>=2?o[f.id]={text:"炸弹狂魔",tone:"red"}:d[f.id]<=-10&&m.score>0?o[f.id]={text:"翻盘大王",tone:"brand"}:b&&f.id===b.id&&m.score>=15?o[f.id]={text:"牌桌收割机",tone:"amber"}:b&&f.id===b.id&&m.score>0?o[f.id]={text:"暂居赌神",tone:"amber"}:E&&f.id===E.id&&m.score<=-15?o[f.id]={text:"慈善大使",tone:"green"}:m.inCount+m.outCount>=3&&Math.abs(m.score)<=5&&(o[f.id]={text:"稳如泰山",tone:"muted"}))}return o}function Mn(e,t,n){var x;if(!t.length)return null;const o=[...t].sort((b,E)=>{var f,m;return(((f=n[E.id])==null?void 0:f.score)||0)-(((m=n[b.id])==null?void 0:m.score)||0)})[0],i=o&&((x=n[o.id])==null?void 0:x.score)||0,d=t.find(b=>{var E,f;return(((E=n[b.id])==null?void 0:E.streak)||0)>=3&&(((f=n[b.id])==null?void 0:f.lastDelta)||0)>0});if(d){const b=n[d.id].streak;return{speech:`${d.name} ${b}连收，势不可挡！`,toast:`🔥 ${d.name} 达成 ${b} 连收！`,confetti:!0}}return o&&i>0&&e&&o.id!==e?{speech:`新晋榜首诞生！${o.name} 反超登顶！`,toast:`👑 ${o.name} 逆袭登顶第 1 名！`,confetti:!0}:null}const wt={indigo:{bg:"#f3f5fc",card:"#ffffff",subtle:"#f5f7fd",border:"#e2e7f4",brand1:"#3b38c2",brand2:"#252194",brandInk:"#ffffff",ink:"#141928",muted:"#667085",pos:"#e5423b",neg:"#109e85",amber:"#d97706",amberBg:"#fef3c7",series:["#3b38c2","#e5423b","#109e85","#d97706","#8b5cf6","#0284c7"]},jade:{bg:"#f2f6f4",card:"#ffffff",subtle:"#f3f8f6",border:"#dce8e2",brand1:"#0e6f56",brand2:"#074535",brandInk:"#ffffff",ink:"#13221c",muted:"#5c7369",pos:"#dc3f38",neg:"#0f9d7e",amber:"#b45309",amberBg:"#fef3c7",series:["#0e6f56","#dc3f38","#2563eb","#d97706","#7c3aed","#0891b2"]},dark:{bg:"#0c0f17",card:"#161c29",subtle:"#1d2436",border:"#293347",brand1:"#d4a64a",brand2:"#9a6f1f",brandInk:"#141108",ink:"#f2f5fa",muted:"#94a3b8",pos:"#f87171",neg:"#34d399",amber:"#fbbf24",amberBg:"rgba(251,191,36,0.18)",series:["#e6b85c","#f87171","#34d399","#60a5fa","#c084fc","#2dd4bf"]}};function Fe(e,t,n,a,o,i){const d=Math.min(i,a/2,o/2);e.beginPath(),e.moveTo(t+d,n),e.arcTo(t+a,n,t+a,n+o,d),e.arcTo(t+a,n+o,t,n+o,d),e.arcTo(t,n+o,t,n,d),e.arcTo(t,n,t+a,n,d),e.closePath()}function Et(e){const t=Math.round((Number(e)||0)*100)/100;return t>0?`+${t}`:String(t)}function Sn({room:e,seats:t,metrics:n,series:a,titles:o,themeId:i}){var he;const d=wt[i]||wt.indigo,x=e.redPositive!==!1,b=ne=>ne===0?d.muted:x?ne>0?d.pos:d.neg:ne>0?d.neg:d.pos,E=[...t].sort((ne,g)=>{var z,s;return(((z=n[g.id])==null?void 0:z.score)||0)-(((s=n[ne.id])==null?void 0:s.score)||0)}),f=E.length,m=a.length>1,v=840,H=228,D=112,Z=74+f*86,B=m?280:0,K=H+D+Z+B+78+76,J=document.createElement("canvas");J.width=v,J.height=K;const l=J.getContext("2d");l.fillStyle=d.bg,l.fillRect(0,0,v,K);const c=l.createLinearGradient(0,0,v,H);c.addColorStop(0,d.brand1),c.addColorStop(1,d.brand2),l.fillStyle=c,l.beginPath(),l.moveTo(0,0),l.lineTo(v,0),l.lineTo(v,H-36),l.quadraticCurveTo(v/2,H+22,0,H-36),l.closePath(),l.fill(),l.save(),l.fillStyle=d.brandInk,l.globalAlpha=.08,l.font="bold 92px sans-serif",l.fillText("♠",48,130),l.fillText("♥",680,108),l.fillText("♦",735,190),l.restore(),l.fillStyle=d.brandInk,l.textAlign="center",l.font='600 22px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif',l.globalAlpha=.85,l.fillText("♠ ♥ ♣ ♦  牌 局 战 绩 海 报",v/2,62),l.globalAlpha=1,l.font='800 42px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif',l.fillText(e.name||`多人-${e.roomCode} 房间`,v/2,122);const p=new Date,L=`${p.getFullYear()}-${String(p.getMonth()+1).padStart(2,"0")}-${String(p.getDate()).padStart(2,"0")} ${String(p.getHours()).padStart(2,"0")}:${String(p.getMinutes()).padStart(2,"0")}`;l.font='500 22px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif',l.globalAlpha=.85,l.fillText(`房号 ${e.roomCode}  ·  第 ${e.epoch||1} 轮  ·  共 ${(e.transfers||[]).length} 笔  ·  ${L}`,v/2,166),l.globalAlpha=1;const I=44,k=v-I*2;let h=H-36;const F=E[0],se=F&&((he=n[F.id])==null?void 0:he.score)||0;Fe(l,I,h,k,D,24),l.fillStyle=d.card,l.fill(),l.lineWidth=2,l.strokeStyle=d.amber,l.stroke(),l.textAlign="left",l.fillStyle=d.amber,l.font='700 22px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif',l.fillText("👑 本场领跑 MVP",I+28,h+42),l.fillStyle=d.ink,l.font='800 34px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';const oe=F&&o[F.id]?` · ${o[F.id].text}`:"";l.fillText(F?`${F.name}${oe}`:"旗鼓相当",I+28,h+86),l.textAlign="right",l.fillStyle=b(se),l.font='800 44px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif',l.fillText(`${Et(se)} 分`,I+k-28,h+74),h+=D+24,Fe(l,I,h,k,Z,24),l.fillStyle=d.card,l.fill(),l.lineWidth=1.5,l.strokeStyle=d.border,l.stroke(),l.textAlign="left",l.fillStyle=d.muted,l.font='700 22px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif',l.fillText("实时积分榜",I+28,h+46),l.textAlign="right",l.fillText("总得分",I+k-28,h+46);let W=h+70;const ue=["🥇","🥈","🥉"];if(E.forEach((ne,g)=>{const z=n[ne.id]||{score:0,inCount:0,outCount:0},s=o[ne.id];Fe(l,I+20,W,k-40,72,16),l.fillStyle=d.subtle,l.fill(),l.textAlign="center",l.fillStyle=d.ink,l.font='700 28px -apple-system, "PingFang SC", sans-serif',l.fillText(ue[g]||`#${g+1}`,I+54,W+46),l.textAlign="left",l.fillStyle=d.ink,l.font='700 26px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';const r=ne.name.slice(0,10);l.fillText(r,I+90,W+36);const y=l.measureText(r).width;if(s){l.font='700 18px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';const w=l.measureText(s.text).width+20;Fe(l,I+98+y,W+14,w,28,14),l.fillStyle=d.amberBg,l.fill(),l.fillStyle=d.amber,l.fillText(s.text,I+108+y,W+34)}l.fillStyle=d.muted,l.font='500 19px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif',l.fillText(`收分 ${z.inCount} 次 · 出分 ${z.outCount} 次`,I+90,W+61),l.textAlign="right",l.fillStyle=b(z.score),l.font='800 34px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif',l.fillText(Et(z.score),I+k-36,W+48),W+=86}),h+=Z+24,m){Fe(l,I,h,k,B,24),l.fillStyle=d.card,l.fill(),l.lineWidth=1.5,l.strokeStyle=d.border,l.stroke(),l.textAlign="left",l.fillStyle=d.muted,l.font='700 22px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif',l.fillText("积分走势曲线",I+28,h+42);let ne=I+k-28;l.font='600 18px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';for(let A=t.length-1;A>=0;A--){const U=t[A].name.slice(0,6),_=l.measureText(U).width;l.textAlign="right",l.fillStyle=d.muted,l.fillText(U,ne,h+40),l.fillStyle=d.series[A%d.series.length],l.beginPath(),l.arc(ne-_-10,h+34,5,0,Math.PI*2),l.fill(),ne-=_+32}const g=I+64,z=h+66,s=k-96,r=B-102,y=a.length;let w=0,C=0;a.forEach(A=>t.forEach(O=>{const U=A[O.id]||0;U<w&&(w=U),U>C&&(C=U)})),w===C&&(w=-10,C=10);const P=C-w,j=w-P*.14,M=C+P*.14,N=A=>g+A/(y-1)*s,V=A=>z+(M-A)/(M-j)*r;l.strokeStyle=d.border,l.lineWidth=1,l.setLineDash([4,4]),l.font="500 17px sans-serif",l.fillStyle=d.muted,l.textAlign="right";for(let A=0;A<=3;A++){const O=j+(M-j)*A/3,U=V(O);l.beginPath(),l.moveTo(g,U),l.lineTo(g+s,U),l.stroke(),l.fillText(String(Math.round(O)),g-10,U+5)}l.setLineDash([]);const Y=V(0);l.strokeStyle=d.muted,l.globalAlpha=.45,l.beginPath(),l.moveTo(g,Y),l.lineTo(g+s,Y),l.stroke(),l.globalAlpha=1,t.forEach((A,O)=>{l.strokeStyle=d.series[O%d.series.length],l.lineWidth=3.5,l.lineJoin="round",l.lineCap="round",l.beginPath(),a.forEach((ae,de)=>{const ie=N(de),pe=V(ae[A.id]||0);de===0?l.moveTo(ie,pe):l.lineTo(ie,pe)}),l.stroke();const U=N(y-1),_=V(a[y-1][A.id]||0);l.fillStyle=d.series[O%d.series.length],l.beginPath(),l.arc(U,_,6,0,Math.PI*2),l.fill()}),h+=B+24}return l.textAlign="center",l.fillStyle=d.muted,l.font='600 20px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif',l.fillText("多人打牌记分房间 · 实时联机同步",v/2,h+34),J.toDataURL("image/png")}const ot="poker_cn_profile_v1",Lt="poker_cn_recent_rooms_v1",Tt="poker_cn_theme_v1",ve="__POT__",Be=[{id:"indigo",name:"典雅蓝韵",swatch:"#3b38c2",desc:"经典清爽"},{id:"jade",name:"翡翠牌桌",swatch:"#0e6f56",desc:"牌室质感"},{id:"dark",name:"暗夜黑金",swatch:"#d4a64a",desc:"夜战护眼"}],At=["炸弹","春天","双上","关门","翻倍","单下","买马","清一色"],Cn=new Set(["炸弹","春天","双上","清一色"]),It=[{emoji:"⏰",text:"快点出牌，花儿都谢了！"},{emoji:"💣",text:"小心，我有炸弹预警！"},{emoji:"👏",text:"这手牌打得漂亮！"},{emoji:"🙏",text:"各位大佬求轻虐…"},{emoji:"😂",text:"哈哈哈这把稳了！"},{emoji:"🔥",text:"手感火热，再来一局！"}],Mt=[{emoji:"⏰",label:"催出牌",text:"催你快点出牌呀！",kind:"poke"},{emoji:"🌹",label:"送鲜花",text:"送你一朵小红花",kind:"poke"},{emoji:"🍅",label:"扔番茄",text:"向你扔了个大番茄",kind:"poke"},{emoji:"👍",label:"竖大拇指",text:"为你这手神操作点赞",kind:"poke"}],Ye=["var(--chart-1)","var(--chart-2)","var(--chart-3)","var(--chart-4)","var(--chart-5)","var(--chart-6)"];function bt(e){try{return localStorage.getItem(e)}catch{return null}}function Ke(e,t){try{localStorage.setItem(e,t)}catch{}}let Se=bt(Tt)||"indigo";function Xe(e){Se=Be.some(t=>t.id===e)?e:"indigo",document.documentElement.setAttribute("data-theme",Se),Ke(Tt,Se)}Xe(Se);function Ln(){const e=bt(ot);if(e)try{const n=JSON.parse(e);if(n&&n.id)return n}catch{}const t={id:"p_"+Date.now().toString(36)+"_"+Math.random().toString(36).slice(2,7),name:"",avatar:Ct(Math.floor(Math.random()*Ce.length))};return Ke(ot,JSON.stringify(t)),t}function Ve(){Ke(ot,JSON.stringify(S))}function Tn(){const e=bt(Lt);if(!e)return[];try{const t=JSON.parse(e);return Array.isArray(t)?t:[]}catch{return[]}}function Ne(e){!e||!e.roomCode||(Ie=Ie.filter(t=>t.roomCode!==e.roomCode),Ie.unshift({roomCode:e.roomCode,name:e.name,seatsCount:(e.seats||[]).length,updatedAt:Date.now()}),Ie=Ie.slice(0,10),Ke(Lt,JSON.stringify(Ie)))}const S=Ln();let Ie=Tn(),st={lanOrigin:null,port:null},ke=An(),u=null,ce=ke?"loading_room":"lobby",Te=null,Pe=!1,at=null,qe=null,Me=!0,lt={},Ze={},De="log",je=null,St=null,xe=!1,mt=null;function An(){const t=(new URLSearchParams(window.location.search).get("room")||"").trim();return/^[0-9]{6,10}$/.test(t)?t:null}function vt(e){const t=new URL(window.location.href);e?t.searchParams.set("room",e):t.searchParams.delete("room"),window.history.replaceState({},"",t.toString()),ke=e}function Bn(e){const t=window.location;return`${(t.hostname==="localhost"||t.hostname==="127.0.0.1")&&st.lanOrigin?st.lanOrigin:t.origin}/?room=${encodeURIComponent(e)}`}function ze(e){const t=String(e||"");return t.length===8?`${t.slice(0,4)} ${t.slice(4)}`:t}function R(e){return Math.round((Number(e)||0)*100)/100}function Q(e){const t=R(e);return t>0?"+"+t:t<0?String(t):"0"}function $(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function xt(e){const t=new Date(e);return`${String(t.getHours()).padStart(2,"0")}:${String(t.getMinutes()).padStart(2,"0")}`}function re(e){const t=R(e);return t===0?"var(--ink-muted)":(u?u.redPositive!==!1:!0)?t>0?"var(--pos-red)":"var(--neg-green)":t>0?"var(--neg-green)":"var(--pos-red)"}function we(){return(u==null?void 0:u.seats)||[]}function _e(){return(u==null?void 0:u.transfers)||[]}function $e(e){return we().find(t=>t.id===e)}function le(e){if(e===ve)return"公池锅底";const t=$e(e);return t?t.name:"已离座"}function He(){return!!(u&&u.hostId===S.id)}async function be(e,t={}){const n=await fetch(e,{headers:{"Content-Type":"application/json",...t.headers||{}},...t}),a=await n.json().catch(()=>({}));if(!n.ok)throw new Error(a.error||`请求失败 (${n.status})`);return a}function dt(e=!1){try{Gt({particleCount:e?70:42,spread:e?72:58,startVelocity:32,origin:{y:.72},colors:["#f59e0b","#e5423b","#3b38c2","#10b981","#fde047"],disableForReducedMotion:!0})}catch{}}let Ee=null;function q(e){if(Me)try{const t=window.AudioContext||window.webkitAudioContext;if(!t)return;Ee||(Ee=new t),Ee.state==="suspended"&&Ee.resume();const n=Ee.currentTime,a=Ee.createOscillator(),o=Ee.createGain();a.connect(o),o.connect(Ee.destination),e==="give"?(a.type="triangle",a.frequency.setValueAtTime(587.3,n),a.frequency.exponentialRampToValueAtTime(987.7,n+.09),o.gain.setValueAtTime(.08,n),o.gain.exponentialRampToValueAtTime(.001,n+.16),a.start(n),a.stop(n+.16)):e==="poke"?(a.type="sine",a.frequency.setValueAtTime(880,n),a.frequency.setValueAtTime(1174,n+.07),o.gain.setValueAtTime(.07,n),o.gain.exponentialRampToValueAtTime(.001,n+.18),a.start(n),a.stop(n+.18)):e==="dice"?(a.type="square",a.frequency.setValueAtTime(320,n),a.frequency.exponentialRampToValueAtTime(640,n+.11),o.gain.setValueAtTime(.035,n),o.gain.exponentialRampToValueAtTime(.001,n+.14),a.start(n),a.stop(n+.14)):e==="tap"?(a.type="sine",a.frequency.setValueAtTime(740,n),o.gain.setValueAtTime(.022,n),o.gain.exponentialRampToValueAtTime(.001,n+.032),a.start(n),a.stop(n+.032)):(a.type="sine",a.frequency.setValueAtTime(420,n),a.frequency.exponentialRampToValueAtTime(260,n+.09),o.gain.setValueAtTime(.06,n),o.gain.exponentialRampToValueAtTime(.001,n+.12),a.start(n),a.stop(n+.12))}catch{}}function me(e){if(Me)try{if("speechSynthesis"in window){window.speechSynthesis.cancel();const t=new SpeechSynthesisUtterance(e);t.lang="zh-CN",t.rate=1.08,t.volume=.95,window.speechSynthesis.speak(t)}}catch{}}function Pn(e,t){if(q("give"),t&&t.speech){me(t.speech);return}const n=(e==null?void 0:e.items)||[];if(n.length){if(n.every(a=>a.toId===ve)){const a=R(n.reduce((o,i)=>o+Number(i.amount||0),0));me(`下锅底，公池增加 ${a} 分`);return}if(n.length===1&&n[0].fromId===ve){me(`${le(n[0].toId)} 收走全部锅底 ${n[0].amount} 分！`);return}if(n.length===1){const a=n[0];me(`${le(a.fromId)} 给 ${le(a.toId)} ${a.amount} 分`)}else{const a=R(n.reduce((d,x)=>d+Number(x.amount||0),0)),o=n.every(d=>d.fromId===n[0].fromId),i=n.every(d=>d.toId===n[0].toId);me(o?`${le(n[0].fromId)} 批量给分，共 ${a} 分`:i?`${le(n[0].toId)} 收分，共 ${a} 分`:`已记录 ${n.length} 笔给分`)}}}function Oe(e,t){nt();const n=document.getElementById("barrage-stage");if(!n)return;const a=document.createElement("div");for(a.className="barrage-pill px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 max-w-[92vw] shadow-lg",a.innerHTML=`<span class="text-sm leading-none">${$(e)}</span><span class="truncate">${$(t)}</span>`,n.appendChild(a);n.children.length>3;)n.removeChild(n.firstChild);setTimeout(()=>{a.remove()},3500)}function jn(e,t=56){const n={1:[[50,50]],2:[[28,28],[72,72]],3:[[28,28],[50,50],[72,72]],4:[[28,28],[72,28],[28,72],[72,72]],5:[[28,28],[72,28],[50,50],[28,72],[72,72]],6:[[28,25],[72,25],[28,50],[72,50],[28,75],[72,75]]},a=n[e]||n[1],o=e===1||e===4?"#e5423b":"#1e293b";return`
    <svg width="${t}" height="${t}" viewBox="0 0 100 100" class="inline-block dice-tumble">
      <rect x="4" y="4" width="92" height="92" rx="20" fill="#ffffff" stroke="#cbd5e1" stroke-width="4"/>
      ${a.map(([i,d])=>`<circle cx="${i}" cy="${d}" r="${e===1?13:9}" fill="${o}"/>`).join("")}
    </svg>
  `}function et(e=u){const t={[ve]:0};for(const n of(e==null?void 0:e.seats)||[])t[n.id]=0;for(const n of(e==null?void 0:e.transfers)||[])for(const a of n.items||[])t[a.fromId]===void 0&&(t[a.fromId]=0),t[a.toId]===void 0&&(t[a.toId]=0),t[a.fromId]=R(t[a.fromId]-Number(a.amount||0)),t[a.toId]=R(t[a.toId]+Number(a.amount||0));return t}function Rn(e=u){const t=et(e),n=(e==null?void 0:e.seats)||[];if(!n.length)return null;const a=[...n].sort((o,i)=>(t[i.id]||0)-(t[o.id]||0));return(t[a[0].id]||0)>0?a[0].id:null}function Ge(e=u){const t=et(e),n={};for(const a of(e==null?void 0:e.seats)||[])n[a.id]={score:R(t[a.id]||0),inCount:0,outCount:0,maxIn:0,streak:0,bestStreak:0,lastDelta:null};for(const a of(e==null?void 0:e.transfers)||[]){const o={};for(const i of a.items||[])o[i.fromId]=R((o[i.fromId]||0)-Number(i.amount||0)),o[i.toId]=R((o[i.toId]||0)+Number(i.amount||0));for(const[i,d]of Object.entries(o)){const x=n[i];x&&(x.lastDelta=d,d>0?(x.inCount++,d>x.maxIn&&(x.maxIn=d),x.streak=x.streak>0?x.streak+1:1,x.streak>x.bestStreak&&(x.bestStreak=x.streak)):d<0&&(x.outCount++,x.streak=x.streak<0?x.streak-1:-1))}}return n}function tt(e=u){const t={};for(const a of(e==null?void 0:e.seats)||[])t[a.id]=0;const n=[{...t}];for(const a of(e==null?void 0:e.transfers)||[]){for(const o of a.items||[])t[o.fromId]!==void 0&&(t[o.fromId]=R(t[o.fromId]-Number(o.amount||0))),t[o.toId]!==void 0&&(t[o.toId]=R(t[o.toId]+Number(o.amount||0)));n.push({...t})}return n}function Nn(e){if(!e.length)return"";if(e.length===1)return`M ${e[0][0].toFixed(1)} ${e[0][1].toFixed(1)}`;if(e.length===2)return`M ${e[0][0].toFixed(1)} ${e[0][1].toFixed(1)} L ${e[1][0].toFixed(1)} ${e[1][1].toFixed(1)}`;let t=`M ${e[0][0].toFixed(1)} ${e[0][1].toFixed(1)}`;for(let n=0;n<e.length-1;n++){const a=e[Math.max(0,n-1)],o=e[n],i=e[n+1],d=e[Math.min(e.length-1,n+2)],x=o[0]+(i[0]-a[0])/6,b=o[1]+(i[1]-a[1])/6,E=i[0]-(d[0]-o[0])/6,f=i[1]-(d[1]-o[1])/6;t+=` C ${x.toFixed(1)} ${b.toFixed(1)}, ${E.toFixed(1)} ${f.toFixed(1)}, ${i[0].toFixed(1)} ${i[1].toFixed(1)}`}return t}function Bt(){if(clearTimeout(at),clearInterval(qe),at=null,qe=null,Pe=!1,Te){try{Te.onclose=null,Te.close()}catch{}Te=null}}function We(e){if(Bt(),!e)return;const n=`${window.location.protocol==="https:"?"wss:":"ws:"}//${window.location.host}/ws?room=${encodeURIComponent(e)}&playerId=${encodeURIComponent(S.id)}`,a=new WebSocket(n);Te=a,a.onopen=()=>{Pe=!0,ee(),qe=setInterval(()=>{if(a.readyState===1)try{a.send(JSON.stringify({type:"ping"}))}catch{}},2e4)},a.onmessage=o=>{try{const i=JSON.parse(o.data);if(i.type==="room_state"&&i.room)u=i.room,Ne(u),ee();else if(i.type==="transfer_added"&&i.room){const d=Rn(u);u=i.room,Ne(u);const x=i.transfer,b={};if(x&&x.items){for(const m of x.items)b[m.fromId]=R((b[m.fromId]||0)-Number(m.amount||0)),b[m.toId]=R((b[m.toId]||0)+Number(m.amount||0));lt=b;const E=Ge(u),f=Mn(d,u.seats||[],E);if(Pn(x,f),f)Oe("✨",f.toast),dt(!0);else{const m=b[S.id]||0,v=x.tag&&Cn.has(x.tag)||x.items.length===1&&x.items[0].fromId===ve;(m>=15||v)&&dt(v)}setTimeout(()=>{lt={}},1750)}je=null,ee()}else i.type==="presence"&&u?(u.onlineIds=i.onlineIds||[],ee()):i.type==="table_interact"&&i.event?_n(i.event):i.type==="tool_result"&&Hn(i)}catch{}},a.onclose=()=>{Pe=!1,clearInterval(qe),qe=null,ce==="room"&&ke===e&&(ee(),at=setTimeout(()=>{ce==="room"&&ke===e&&We(e)},2e3))}}function _n(e){var t;if(q("poke"),e.targetId){if(Ze[e.targetId]={emoji:e.emoji,key:e.id},ee(),setTimeout(()=>{var n;((n=Ze[e.targetId])==null?void 0:n.key)===e.id&&delete Ze[e.targetId]},1850),Oe(e.emoji,`${e.actorName} → ${e.targetName}：${e.text}`),e.targetId===S.id&&e.emoji==="⏰"){try{(t=navigator.vibrate)==null||t.call(navigator,[90,50,90])}catch{}me(`${e.actorName} 催你快点出牌啦！`)}}else Oe(e.emoji,`${e.actorName}：${e.text}`)}function Hn(e){if(mt=e,e.room&&(u=e.room,Ne(u)),q("dice"),e.tool==="draw_dealer"){Oe("🎯",`${e.actorName} 发起抽庄 → 恭喜【${e.winnerName}】中签${e.assignDealer?"（已戴庄家徽章）":""}！`),me(`恭喜 ${e.winnerName} 抽中本局庄家！`),dt(!1),ee();const t=document.getElementById("tool-live-result");t&&(t.innerHTML=it(e))}else if(e.tool==="roll_dice"){const t=e.dice.join(" + ");Oe("🎲",`${e.actorName} 摇出了 ${e.sum} 点${e.dice.length>1?` (${t})`:""}`),me(`${e.actorName} 摇出了 ${e.sum} 点`);const n=document.getElementById("tool-live-result");n&&(n.innerHTML=it(e))}}function it(e){if(!e)return"";if(e.tool==="roll_dice")return`
      <div class="p-4 rounded-2xl border text-center space-y-2.5" style="background: var(--surface-subtle); border-color: var(--brand)">
        <div class="text-xs font-semibold" style="color: var(--ink-muted)">${$(e.actorName)} 摇出的点数（全桌同步）</div>
        <div class="flex items-center justify-center gap-3">
          ${(e.dice||[]).map(t=>jn(t,58)).join("")}
        </div>
        <div class="text-lg font-extrabold num" style="color: var(--brand)">合计 ${e.sum} 点</div>
      </div>
    `;if(e.tool==="draw_dealer"){const t=$e(e.winnerId);return`
      <div class="p-4 rounded-2xl border text-center space-y-2" style="background: var(--surface-subtle); border-color: var(--amber)">
        <div class="text-xs font-semibold" style="color: var(--amber)">🎯 全桌同步抽庄结果</div>
        <div class="flex items-center justify-center gap-2.5">
          ${t?`<div class="w-11 h-11 rounded-2xl overflow-hidden border-2" style="border-color: var(--amber)">${ye(t.avatar)}</div>`:""}
          <div class="text-xl font-extrabold">${$(e.winnerName)}</div>
        </div>
        <div class="text-xs" style="color: var(--ink-muted)">${e.assignDealer?"已自动佩戴「庄」徽章":"仅随机点名，未改动庄家"}</div>
      </div>
    `}return""}document.addEventListener("visibilitychange",()=>{document.visibilityState==="visible"&&ce==="room"&&ke&&(!Te||Te.readyState!==1)&&We(ke)});async function Fn(e,t){if(!xe){xe=!0,ee();try{S.name=e.trim().slice(0,16)||"房主",S.avatar=t||S.avatar,Ve(),u=(await be("/api/rooms",{method:"POST",body:JSON.stringify({playerId:S.id,playerName:S.name,avatar:S.avatar})})).room,Ne(u),vt(u.roomCode),ce="room",We(u.roomCode),ee(),Re()}catch(n){G(n.message||"创建房间失败")}finally{xe=!1,ee()}}}async function ct(e){ce="loading_room",vt(e),ee();try{u=(await be(`/api/rooms/${encodeURIComponent(e)}`)).room,(u.seats||[]).some(a=>a.id===S.id)?(Ne(u),ce="room",We(e)):ce="invite_join",ee()}catch{u=null,ce="not_found",ee()}}async function Dn(e,t,n){var a;if(!xe){xe=!0,ee();try{S.name=t.trim().slice(0,16)||`玩家${(((a=u==null?void 0:u.seats)==null?void 0:a.length)||0)+1}`,S.avatar=n||S.avatar,Ve(),u=(await be(`/api/rooms/${encodeURIComponent(e)}/join`,{method:"POST",body:JSON.stringify({playerId:S.id,playerName:S.name,avatar:S.avatar})})).room,Ne(u),ce="room",We(e),G(`已入座 ${u.name}`)}catch(o){G(o.message||"加入房间失败")}finally{xe=!1,ee()}}}function yt(){Bt(),u=null,mt=null,vt(null),ce="lobby",ee()}async function Ue(e,t){if(!u)return!1;try{return await be(`/api/rooms/${encodeURIComponent(u.roomCode)}/transfers`,{method:"POST",body:JSON.stringify({createdBy:S.id,items:e,tag:t})}),!0}catch(n){return G(n.message||"记分失败"),!1}}async function Pt(e){if(!(!u||!e))try{await be(`/api/rooms/${encodeURIComponent(u.roomCode)}/transfers/${encodeURIComponent(e)}?actorId=${encodeURIComponent(S.id)}`,{method:"DELETE"}),q("undo"),G("已撤回该笔记录")}catch(t){G(t.message||"撤回失败")}}async function ut(e){if(u)try{await be(`/api/rooms/${encodeURIComponent(u.roomCode)}/interact`,{method:"POST",body:JSON.stringify({actorId:S.id,...e})})}catch(t){G(t.message||"发送失败")}}async function Je(e,t={}){if(u)try{await be(`/api/rooms/${encodeURIComponent(u.roomCode)}/tool`,{method:"POST",body:JSON.stringify({actorId:S.id,action:e,...t})})}catch(n){G(n.message||"操作失败")}}async function Ae(e){if(!u)return!1;try{return await be(`/api/rooms/${encodeURIComponent(u.roomCode)}/settings`,{method:"PATCH",body:JSON.stringify({actorId:S.id,...e})}),!0}catch(t){return G(t.message||"设置保存失败"),!1}}function jt(){const e=Be.findIndex(n=>n.id===Se),t=Be[(e+1)%Be.length];Xe(t.id),q("tap"),G(`已切换皮肤：${t.name}`),ee()}function nt(){if(document.getElementById("overlay"))return;const e=document.createElement("div");e.innerHTML=`
    <div id="barrage-stage" class="fixed top-4 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-1.5 pointer-events-none w-full max-w-[440px] px-3"></div>
    <div id="overlay" class="hidden fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      style="background: rgba(10, 14, 24, 0.54); backdrop-filter: blur(4px);">
      <div id="sheet" class="w-full max-w-[460px] card-surface rounded-t-3xl sm:rounded-3xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl sheet-in">
        <div class="pt-2.5 pb-0.5 flex justify-center sm:hidden">
          <div class="w-10 h-1 rounded-full" style="background: var(--border-soft)"></div>
        </div>
        <div class="px-4 py-3 border-b flex items-center justify-between gap-2 shrink-0" style="border-color: var(--border-soft)">
          <h2 id="sheet-title" class="text-base font-bold truncate">操作</h2>
          <button id="sheet-close" type="button" class="btn-press w-8 h-8 rounded-full flex items-center justify-center" style="background: var(--surface-subtle); color: var(--ink-muted)" aria-label="关闭">${T("X",15)}</button>
        </div>
        <div id="sheet-body" class="p-4 overflow-y-auto space-y-4"></div>
        <div id="sheet-footer" class="hidden px-4 py-3 border-t flex items-center justify-end gap-2 shrink-0" style="border-color: var(--border-soft); background: var(--surface-subtle)"></div>
      </div>
    </div>
    <div id="toast" class="hidden fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full text-xs font-semibold shadow-xl whitespace-nowrap" style="background: var(--ink); color: var(--surface)"></div>
  `,document.body.appendChild(e),document.getElementById("sheet-close").addEventListener("click",X),document.getElementById("overlay").addEventListener("click",t=>{t.target===t.currentTarget&&X()})}function G(e){nt();const t=document.getElementById("toast");t.textContent=e,t.classList.remove("hidden"),clearTimeout(St),St=setTimeout(()=>t.classList.add("hidden"),2400)}function fe(e,t,n){nt(),document.getElementById("sheet-title").textContent=e,document.getElementById("sheet-body").innerHTML=t;const a=document.getElementById("sheet-footer");n?(a.innerHTML=n,a.classList.remove("hidden")):(a.innerHTML="",a.classList.add("hidden")),document.getElementById("overlay").classList.remove("hidden")}function X(){const e=document.getElementById("overlay");e&&e.classList.add("hidden")}async function Rt(e,t){try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(e),G(t||"已复制");return}}catch{}try{const n=document.createElement("textarea");n.value=e,n.style.position="fixed",n.style.opacity="0",document.body.appendChild(n),n.select(),document.execCommand("copy"),document.body.removeChild(n),G(t||"已复制")}catch{fe("请手动复制",`<textarea readonly rows="5" class="w-full p-3 rounded-xl text-xs border" style="background: var(--surface-subtle); border-color: var(--border-soft)">${$(e)}</textarea>`,"")}}function ee(){nt();const e=document.getElementById("app");if(ce==="loading_room"){e.innerHTML=`
      <div class="phone-shell min-h-screen sm:min-h-[680px] flex flex-col items-center justify-center max-w-[460px] mx-auto sm:rounded-[30px] sm:border p-6 text-center gap-3" style="border-color: var(--border-soft)">
        <div class="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-xl" style="background: var(--brand-soft); color: var(--brand)">♠</div>
        <div class="text-sm font-semibold">正在进入房间 ${$(ke||"")}…</div>
      </div>
    `;return}if(ce==="not_found"){e.innerHTML=`
      <div class="phone-shell min-h-screen sm:min-h-[680px] flex flex-col items-center justify-center max-w-[460px] mx-auto sm:rounded-[30px] sm:border p-6 text-center gap-4" style="border-color: var(--border-soft)">
        <div class="w-12 h-12 rounded-2xl flex items-center justify-center" style="background: var(--pos-red-soft); color: var(--pos-red)">${T("X",22)}</div>
        <div class="text-base font-bold">未找到房间 ${$(ke||"")}</div>
        <p class="text-xs" style="color: var(--ink-muted)">请核对 8 位房间号是否正确，或返回大厅创建新房间</p>
        <button id="btn-back-lobby" type="button" class="btn-press btn-brand px-5 py-2.5 rounded-xl text-sm font-bold">返回房间大厅</button>
      </div>
    `,document.getElementById("btn-back-lobby").addEventListener("click",yt);return}if(ce==="invite_join"&&u){Vn(e);return}if(ce==="room"&&u){Un(e);return}qn(e)}function qn(e){let t=S.avatar;const n=()=>{e.innerHTML=`
      <div class="phone-shell min-h-screen sm:min-h-[680px] flex flex-col max-w-[460px] mx-auto sm:rounded-[30px] sm:border overflow-hidden" style="border-color: var(--border-soft)">
        <header class="hero-header rounded-b-[28px] px-5 pt-6 pb-8 select-none">
          <div class="absolute right-4 top-5 pointer-events-none opacity-15 flex -space-x-3" aria-hidden="true">
            <div class="w-11 h-14 rounded-xl border border-white/50 bg-white/15 flex flex-col items-center justify-center text-sm font-bold -rotate-12">♠A</div>
            <div class="w-11 h-14 rounded-xl border border-white/50 bg-white/15 flex flex-col items-center justify-center text-sm font-bold rotate-6 translate-y-1">♥K</div>
          </div>

          <div class="relative z-10 flex items-start justify-between gap-2">
            <div class="space-y-1.5">
              <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full glass-pill text-xs font-medium">
                ${T("Sparkles",12)}
                <span>免登录 · 扫码实时联机</span>
              </div>
              <h1 class="text-2xl font-extrabold tracking-tight pt-0.5">多人打牌记分</h1>
              <p class="text-xs opacity-80">4 台手机毫秒同步 · 语音播报 · 趣味互动</p>
            </div>
            <button id="btn-lobby-theme" type="button" title="切换皮肤主题"
              class="btn-press glass-pill w-9 h-9 rounded-full flex items-center justify-center shrink-0" aria-label="切换皮肤">
              ${T("Palette",17)}
            </button>
          </div>
        </header>

        <main class="flex-1 px-4 -mt-4 pb-5 space-y-3.5 relative z-10">
          <section class="kpi-bridge rounded-2xl p-4 space-y-3.5">
            <div class="flex items-center gap-3">
              <div class="w-13 h-13 rounded-2xl overflow-hidden border-2 shadow-sm shrink-0" style="border-color: var(--brand)">
                ${ye(t)}
              </div>
              <div class="flex-1 min-w-0">
                <label class="text-xs font-medium block mb-1" style="color: var(--ink-muted)">我的牌桌昵称</label>
                <input id="lobby-name-inp" type="text" maxlength="16" value="${$(S.name)}" placeholder="输入昵称（如：祥、林66）"
                  class="w-full px-3.5 py-2 rounded-xl text-sm font-bold border focus:outline-none"
                  style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
              </div>
            </div>

            <div class="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
              ${Ce.map(i=>`
                <button type="button" data-lav="${i.id}" class="btn-lav btn-press p-1 rounded-2xl border-2 shrink-0 transition-transform ${t===i.id?"scale-105":"opacity-80 hover:opacity-100"}"
                  style="${t===i.id?"border-color: var(--brand); background: var(--brand-soft)":"border-color: transparent; background: var(--surface-subtle)"}">
                  <div class="w-9 h-9 rounded-xl overflow-hidden">${i.svg}</div>
                </button>
              `).join("")}
            </div>

            <button id="btn-create-room" type="button" ${xe?"disabled":""}
              class="btn-press btn-brand w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2">
              ${T("QrCode",17)}
              <span>${xe?"正在创建房间…":"创建新房间（生成二维码）"}</span>
            </button>
          </section>

          <section class="card-surface rounded-2xl p-4 space-y-2.5">
            <div class="text-sm font-bold">输入 8 位房号加入</div>
            <div class="flex items-center gap-2">
              <input id="join-code-inp" type="text" inputmode="numeric" maxlength="10" placeholder="例如 24719250"
                class="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl text-sm font-bold tracking-wider num border focus:outline-none"
                style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
              <button id="btn-join-code" type="button" ${xe?"disabled":""}
                class="btn-press btn-soft-brand px-4 py-2.5 rounded-xl text-sm font-bold shrink-0">
                进房
              </button>
            </div>
          </section>

          <section class="card-surface rounded-2xl p-3.5 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 text-xs font-semibold" style="color: var(--ink-muted)">
              ${T("Palette",15)}
              <span>牌桌皮肤</span>
            </div>
            <div class="flex items-center gap-1.5">
              ${Be.map(i=>`
                <button type="button" data-pick-theme="${i.id}"
                  class="btn-pick-theme btn-press px-2.5 py-1 rounded-full text-xs font-semibold border flex items-center gap-1.5"
                  style="${Se===i.id?"border-color: var(--brand); background: var(--brand-soft); color: var(--brand)":"border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)"}">
                  <span class="w-2.5 h-2.5 rounded-full" style="background: ${i.swatch}"></span>
                  <span>${i.name}</span>
                </button>
              `).join("")}
            </div>
          </section>

          ${Ie.length>0?`
            <section class="card-surface rounded-2xl p-4 space-y-2.5">
              <div class="flex items-center justify-between">
                <span class="text-sm font-bold">最近去过的房间</span>
                <span class="text-xs" style="color: var(--ink-muted)">点击秒进</span>
              </div>
              <div class="space-y-2">
                ${Ie.slice(0,6).map(i=>`
                  <button type="button" data-reenter="${$(i.roomCode)}"
                    class="btn-reenter btn-press w-full p-3 rounded-xl border text-left flex items-center justify-between gap-2"
                    style="background: var(--surface-subtle); border-color: var(--border-soft)">
                    <div class="min-w-0">
                      <div class="text-sm font-bold truncate">${$(i.name)}</div>
                      <div class="text-xs mt-0.5 num" style="color: var(--ink-muted)">房号 ${$(ze(i.roomCode))} · ${i.seatsCount} 人</div>
                    </div>
                    <span class="inline-flex items-center gap-0.5 text-xs font-bold shrink-0" style="color: var(--brand)">进入 ${T("ChevronRight",14)}</span>
                  </button>
                `).join("")}
              </div>
            </section>
          `:""}
        </main>
      </div>
    `;const a=document.getElementById("lobby-name-inp");document.getElementById("btn-lobby-theme").addEventListener("click",jt),e.querySelectorAll(".btn-pick-theme").forEach(i=>{i.addEventListener("click",()=>{Xe(i.dataset.pickTheme),q("tap"),n()})}),e.querySelectorAll(".btn-lav").forEach(i=>{i.addEventListener("click",()=>{S.name=a.value.trim(),t=i.dataset.lav,S.avatar=t,Ve(),q("tap"),n()})}),document.getElementById("btn-create-room").addEventListener("click",()=>{Fn(a.value.trim()||"房主",t)});const o=()=>{const i=(document.getElementById("join-code-inp").value||"").replace(/\D/g,"");if(i.length<6||i.length>10){G("请输入 6–10 位数字房间号");return}S.name=a.value.trim(),S.avatar=t,Ve(),ct(i)};document.getElementById("btn-join-code").addEventListener("click",o),document.getElementById("join-code-inp").addEventListener("keydown",i=>{i.key==="Enter"&&o()}),e.querySelectorAll(".btn-reenter").forEach(i=>{i.addEventListener("click",()=>ct(i.dataset.reenter))})};n()}function Vn(e){let t=S.avatar;const n=()=>{const a=u.seats||[];e.innerHTML=`
      <div class="phone-shell min-h-screen sm:min-h-[680px] flex flex-col max-w-[460px] mx-auto sm:rounded-[30px] sm:border overflow-hidden" style="border-color: var(--border-soft)">
        <header class="hero-header rounded-b-[28px] px-5 pt-7 pb-10 text-center space-y-1.5">
          <div class="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full glass-pill text-xs font-semibold num">
            <span>房号 ${$(ze(u.roomCode))}</span>
            <span>·</span>
            <span>${a.length} 人在座</span>
          </div>
          <h1 class="text-xl font-extrabold tracking-tight pt-1">${$(u.name)}</h1>
          <p class="text-xs opacity-85">填好昵称选个头像，马上同桌同步记分</p>
        </header>

        <main class="flex-1 px-4 -mt-5 pb-6 flex flex-col justify-start relative z-10">
          <section class="kpi-bridge rounded-2xl p-5 space-y-4">
            <div class="flex items-center justify-center -space-x-2">
              ${a.slice(0,6).map(d=>`
                <div class="w-12 h-12 rounded-2xl overflow-hidden border-2 shadow-sm" style="border-color: var(--surface)" title="${$(d.name)}">${ye(d.avatar)}</div>
              `).join("")}
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-medium block" style="color: var(--ink-muted)">输入你的昵称</label>
              <input id="invite-name-inp" type="text" maxlength="16" value="${$(S.name)}" placeholder="如：玩家${a.length+1}"
                class="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold border focus:outline-none"
                style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
            </div>

            <div class="space-y-1.5">
              <span class="text-xs font-medium block" style="color: var(--ink-muted)">选择头像</span>
              <div class="grid grid-cols-4 gap-2">
                ${Ce.map(d=>`
                  <button type="button" data-iav="${d.id}" class="btn-iav btn-press p-1.5 rounded-2xl border-2 flex flex-col items-center gap-1"
                    style="${t===d.id?"border-color: var(--brand); background: var(--brand-soft)":"border-color: transparent; background: var(--surface-subtle)"}">
                    <div class="w-10 h-10 rounded-xl overflow-hidden">${d.svg}</div>
                    <span class="text-xs" style="color: var(--ink-muted)">${d.label}</span>
                  </button>
                `).join("")}
              </div>
            </div>

            <button id="btn-confirm-join" type="button" ${xe?"disabled":""}
              class="btn-press btn-brand w-full py-3 rounded-xl text-sm font-bold">
              ${xe?"正在入座…":"立即入座"}
            </button>
            <button id="btn-cancel-join" type="button" class="w-full text-center text-xs font-medium hover:underline" style="color: var(--ink-muted)">
              返回大厅
            </button>
          </section>
        </main>
      </div>
    `;const o=document.getElementById("invite-name-inp");e.querySelectorAll(".btn-iav").forEach(d=>{d.addEventListener("click",()=>{S.name=o.value.trim(),t=d.dataset.iav,q("tap"),n()})});const i=()=>Dn(u.roomCode,o.value.trim(),t);document.getElementById("btn-confirm-join").addEventListener("click",i),o.addEventListener("keydown",d=>{d.key==="Enter"&&i()}),document.getElementById("btn-cancel-join").addEventListener("click",yt)};n()}function On(e){if(!e)return"";const t={amber:"background: var(--amber-soft); color: var(--amber);",red:"background: var(--pos-red-soft); color: var(--pos-red);",green:"background: var(--neg-green-soft); color: var(--neg-green);",brand:"background: var(--brand-soft); color: var(--brand);",muted:"background: var(--surface-subtle); color: var(--ink-muted);"};return`<span class="px-1.5 py-[1px] rounded-md text-xs font-bold leading-tight shrink-0" style="${t[e.tone]||t.muted}">${$(e.text)}</span>`}function Un(e){const t=we(),n=_e(),a=new Set(u.onlineIds||[]),o=Ge(),i=tt(),d=pt(t,o,n,i),x=Math.max(1,...t.map(p=>{var L;return Math.abs(((L=o[p.id])==null?void 0:L.score)||0)})),E=[...t].sort((p,L)=>{var I,k;return(((I=o[L.id])==null?void 0:I.score)||0)-(((k=o[p.id])==null?void 0:k.score)||0)})[0],f=E?o[E.id].score:0,m=f>0?E.id:null,v=R(u.potBalance||0),H=!!(u.potEnabled||v>0),D=R(t.reduce((p,L)=>{var I;return p+(((I=o[L.id])==null?void 0:I.score)||0)},0)+v),Z=Math.abs(D)<.01,B=n.length?n[n.length-1]:null,te=!!(B&&(B.createdBy===S.id||He()));e.innerHTML=`
    <div class="phone-shell min-h-screen sm:min-h-0 flex flex-col max-w-[460px] mx-auto sm:rounded-[30px] sm:border overflow-hidden" style="border-color: var(--border-soft)">

      <!-- CURVED HERO HEADER -->
      <header class="hero-header rounded-b-[28px] px-4 pt-3.5 pb-12 select-none">
        <svg class="absolute inset-0 w-full h-full pointer-events-none opacity-[0.06]" aria-hidden="true" viewBox="0 0 460 150" preserveAspectRatio="xMidYMid slice">
          <text x="26" y="70" font-size="54" fill="currentColor" transform="rotate(-14 26 70)">♠</text>
          <text x="148" y="132" font-size="44" fill="currentColor" transform="rotate(10 148 132)">♥</text>
          <text x="310" y="54" font-size="48" fill="currentColor" transform="rotate(16 310 54)">♣</text>
          <text x="405" y="128" font-size="54" fill="currentColor" transform="rotate(-12 405 128)">♦</text>
        </svg>

        <div class="relative z-10 flex items-center justify-between gap-2">
          <button id="btn-home" type="button" title="返回房间大厅"
            class="btn-press glass-pill w-9 h-9 rounded-full flex items-center justify-center focus:outline-none" aria-label="房间大厅">
            ${T("Home",17)}
          </button>

          <button id="btn-open-qr-top" type="button" title="点击显示房间二维码"
            class="btn-press flex-1 min-w-0 flex flex-col items-center px-2 py-0.5 rounded-xl hover:bg-black/10">
            <h1 class="text-base font-extrabold tracking-tight truncate max-w-full">${$(u.name)}</h1>
            <span class="text-xs opacity-85 flex items-center gap-1.5 mt-0.5">
              <span class="w-2 h-2 rounded-full inline-block ${Pe?"pulse-dot":""}" style="background: ${Pe?"#4ade80":"#fbbf24"}"></span>
              <span>${Pe?`${t.length} 人在座 · 实时联机`:"正在重连…"}</span>
            </span>
          </button>

          <div class="glass-pill flex items-center rounded-full h-9 px-1">
            <button id="btn-theme-cycle" type="button" title="切换皮肤主题"
              class="btn-press w-8 h-7 rounded-full flex items-center justify-center hover:bg-black/10" aria-label="切换皮肤">
              ${T("Palette",15)}
            </button>
            <span class="w-px h-3.5 bg-current opacity-25"></span>
            <button id="btn-room-menu" type="button" title="房间设置"
              class="btn-press w-8 h-7 rounded-full flex items-center justify-center hover:bg-black/10" aria-label="房间设置">
              ${T("SlidersHorizontal",15)}
            </button>
          </div>
        </div>
      </header>

      <!-- FLOATING OVERLAP KPI BRIDGE CARD -->
      <div class="px-3.5 -mt-8 relative z-20">
        <div class="kpi-bridge rounded-2xl p-1.5 grid grid-cols-3 divide-x" style="border-color: var(--border-soft)">
          <button id="kpi-rounds" type="button" class="btn-press px-2.5 py-2 text-left rounded-xl hover:opacity-85">
            <div class="text-xs flex items-center gap-1" style="color: var(--ink-muted)">
              ${T("ListOrdered",13)}
              <span>已记笔数</span>
            </div>
            <div class="text-sm font-extrabold num mt-1 truncate">${n.length} 笔</div>
          </button>

          <button id="kpi-leader" type="button" class="btn-press px-2.5 py-2 text-left rounded-xl hover:opacity-85" style="border-color: var(--border-soft)">
            <div class="text-xs flex items-center gap-1" style="color: var(--ink-muted)">
              <span style="color: var(--amber)">${T("Crown",13)}</span>
              <span>当前领跑</span>
            </div>
            <div class="text-sm font-extrabold num mt-1 truncate">${m?`${$(E.name)} ${Q(f)}`:"旗鼓相当"}</div>
          </button>

          <button id="kpi-qr" type="button" class="btn-press px-2.5 py-2 text-left rounded-xl hover:opacity-85" style="border-color: var(--border-soft)">
            <div class="text-xs flex items-center gap-1" style="color: var(--brand)">
              ${T("QrCode",13)}
              <span class="font-semibold">扫码进房</span>
            </div>
            <div class="text-sm font-extrabold num mt-1 truncate" style="color: var(--brand)">显示二维码</div>
          </button>
        </div>
      </div>

      <!-- COMPACT ACTION & FUN TOOLBAR -->
      <div class="px-3.5 pt-3 pb-1 flex items-center justify-between gap-1.5">
        <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          <button id="btn-add-seat" type="button"
            class="btn-press inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border shrink-0"
            style="background: var(--surface); border-color: var(--border-soft); color: var(--ink)">
            <span style="color: var(--brand)">${T("UserPlus",13)}</span>
            <span>加人</span>
          </button>
          <button id="btn-barrage-sheet" type="button"
            class="btn-press inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border shrink-0"
            style="background: var(--surface); border-color: var(--border-soft); color: var(--ink)">
            <span style="color: var(--pos-red)">${T("Smile",13)}</span>
            <span>弹幕</span>
          </button>
          <button id="btn-tools-sheet" type="button"
            class="btn-press inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border shrink-0"
            style="background: var(--surface); border-color: var(--border-soft); color: var(--ink)">
            <span style="color: var(--amber)">${T("Dices",13)}</span>
            <span>抽庄/骰子</span>
          </button>
        </div>

        <button id="btn-voice-toggle" type="button" role="switch" aria-checked="${Me}"
          class="inline-flex items-center gap-1.5 text-xs font-medium shrink-0">
          <span style="color: var(--ink-muted)">${T(Me?"Volume2":"VolumeX",14)}</span>
          <span class="switch-track ${Me?"on":""}">
            <span class="switch-thumb"></span>
          </span>
        </button>
      </div>

      <!-- OPTIONAL PUBLIC POT / 锅底 BAR -->
      ${H?`
        <div class="px-3.5 pt-2">
          <div class="pot-banner rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="w-8 h-8 rounded-xl flex items-center justify-center" style="background: var(--amber-soft); color: var(--amber)">${T("Coins",17)}</span>
              <div>
                <div class="text-xs font-semibold" style="color: var(--amber)">公池锅底</div>
                <div class="text-base font-extrabold num leading-tight">${v} 分</div>
              </div>
            </div>
            <div class="flex items-center gap-1.5 flex-wrap">
              ${[1,2,5].map(p=>`
                <button type="button" data-pot-ante="${p}" class="btn-pot-ante btn-press px-2 py-1.5 rounded-lg text-xs font-bold border" style="background: var(--surface); border-color: var(--border-soft)">全员+${p}</button>
              `).join("")}
              <button type="button" id="btn-pot-sweep" ${v<=0?"disabled":""} class="btn-press btn-brand px-2.5 py-1.5 rounded-lg text-xs font-bold">收锅底</button>
            </div>
          </div>
        </div>
      `:""}

      <!-- COLUMN LABELS -->
      <div class="grid grid-cols-[1fr_72px_82px] sm:grid-cols-[1fr_84px_88px] items-center px-6 sm:px-7 pt-2.5 pb-1.5 gap-1.5 sm:gap-2 text-xs font-medium select-none" style="color: var(--ink-muted)">
        <div>玩家 · 点头像互动</div>
        <div class="text-center">得分</div>
        <div class="text-right pr-2">操作</div>
      </div>

      <!-- PLAYER CARDS + LIVE FEED -->
      <main class="flex-1 px-3.5 pb-4 space-y-2.5">
        <div class="space-y-2.5">
          ${t.map(p=>{const L=o[p.id]||{score:0,streak:0,lastDelta:null},I=p.id===S.id,k=p.id===u.hostId,h=p.id===u.dealerId,F=m===p.id,se=a.has(p.id),oe=re(L.score),W=lt[p.id],ue=Ze[p.id],he=d[p.id],ne=L.score===0?0:Math.max(8,Math.round(Math.abs(L.score)/x*100));let g="";I?g='<span class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-[1px] rounded-full text-xs leading-tight font-bold shadow-xs whitespace-nowrap" style="background: var(--brand); color: var(--brand-ink)">自己</span>':k&&(g='<span class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-[1px] rounded-full text-xs leading-tight font-bold badge-host shadow-xs whitespace-nowrap">房主</span>');let z=p.isVirtual?"代记位":se?"在线":"离线",s=`<span class="text-xs inline-flex items-center gap-1" style="color: var(--ink-muted)">${p.isVirtual?"":`<span class="w-1.5 h-1.5 rounded-full inline-block" style="background:${se?"var(--neg-green)":"var(--border-soft)"}"></span>`}${I&&k?"房主 · ":""}${z}</span>`;return L.streak>=2?s=`<span class="text-xs font-semibold inline-flex items-center gap-0.5" style="color: var(--amber)">${T("Flame",12)} ${L.streak}连收</span>`:L.lastDelta!==null&&(s=`<span class="text-xs num" style="color: var(--ink-muted)">上笔 <strong style="color:${re(L.lastDelta)}">${Q(L.lastDelta)}</strong></span>`),`
              <article class="player-card ${I?"player-card-self":""} ${F&&!I?"player-card-leader":""} rounded-2xl relative overflow-hidden">
                ${ue?`<div class="prop-burst absolute left-1/2 top-1/2 text-3xl pointer-events-none z-30 select-none">${$(ue.emoji)}</div>`:""}
                <div class="grid grid-cols-[1fr_72px_82px] sm:grid-cols-[1fr_84px_88px] items-center px-3 sm:px-3.5 py-3.5 gap-1.5 sm:gap-2">
                  <button type="button" data-seat-profile="${$(p.id)}" class="btn-seat-profile flex items-center gap-2.5 sm:gap-3 min-w-0 text-left focus:outline-none group">
                    <div class="relative w-12 h-12 rounded-2xl shrink-0 border-2 shadow-xs" style="border-color: ${!p.isVirtual&&se?"color-mix(in srgb, var(--neg-green) 55%, var(--border-soft))":"var(--border-soft)"}">
                      <div class="w-full h-full rounded-[14px] overflow-hidden">${ye(p.avatar)}</div>
                      ${F?`
                        <span title="当前领跑" class="absolute -top-2 -left-1.5 w-5 h-5 rounded-full border flex items-center justify-center shadow-xs" style="background: var(--surface); border-color: var(--gold-ring); color: var(--amber)">
                          ${T("Crown",12)}
                        </span>
                      `:""}
                      ${h?`
                        <span title="当前庄家" class="absolute -top-2 -right-1.5 w-5 h-5 rounded-full text-xs font-extrabold flex items-center justify-center shadow-xs badge-host">庄</span>
                      `:""}
                      ${g}
                    </div>
                    <div class="min-w-0 flex-1 space-y-0.5">
                      <div class="flex items-center gap-1.5 min-w-0">
                        <span class="text-sm font-extrabold truncate group-hover:underline">${$(p.name)}</span>
                        ${On(he)}
                      </div>
                      <div class="truncate">${s}</div>
                    </div>
                  </button>

                  <div class="text-center relative">
                    <div class="text-2xl font-extrabold num tracking-tight leading-none ${W?"score-bump":""}" style="color: ${oe}">${Q(L.score)}</div>
                    ${W?`<span class="delta-pop absolute -top-4 left-1/2 px-2 py-0.5 rounded-full text-xs font-extrabold num border shadow-sm pointer-events-none whitespace-nowrap" style="background: var(--surface); border-color: var(--border-soft); color:${re(W)}">${Q(W)}</span>`:""}
                  </div>

                  <div class="flex justify-end">
                    ${I?`<button type="button" id="btn-batch-give" ${t.length<2?"disabled":""} class="btn-press btn-brand w-[82px] sm:w-[86px] py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1">${T("Layers",13)}<span>批量</span></button>`:`<button type="button" data-give-to="${$(p.id)}" class="btn-give btn-press btn-brand w-[82px] sm:w-[86px] py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1">${T("Send",13)}<span>给分</span></button>`}
                  </div>
                </div>
                <div class="h-[3px] w-full" style="background: var(--surface-subtle)">
                  <div class="h-full transition-all duration-300 rounded-r-full" style="width:${ne}%; background:${oe}; opacity:${L.score===0?0:.78};"></div>
                </div>
              </article>
            `}).join("")}
        </div>

        <!-- LIVE ACTIVITY FEED CARD -->
        <section class="pt-1.5">
          <div class="card-surface rounded-2xl overflow-hidden">
            <div class="px-3.5 py-2.5 border-b flex items-center justify-between gap-2" style="border-color: var(--border-soft)">
              <div class="flex items-center gap-2 min-w-0">
                <span class="w-2 h-2 rounded-full shrink-0" style="background: ${Z?"var(--neg-green)":"var(--amber)"}"></span>
                <span class="text-xs font-bold truncate">${Z?"牌桌动态 · 账目零和平衡":`牌桌动态 · 差额 ${Q(D)}`}</span>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                ${te?`<button id="btn-feed-undo" type="button" class="btn-press inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-semibold" style="background: var(--pos-red-soft); color: var(--pos-red)">${T("RotateCcw",12)}<span>撤回</span></button>`:""}
                <button id="btn-feed-more" type="button" class="text-xs font-semibold hover:underline" style="color: var(--brand)">全部</button>
              </div>
            </div>
            <div class="p-3">
              ${n.length===0?`<div class="py-2 text-center space-y-2.5">
                    <div class="text-xs leading-relaxed" style="color: var(--ink-muted)">
                      ${t.length<4?`当前 ${t.length} 人在座，点下方展示房间二维码让牌友扫码秒进！`:"四位牌友已就位！点头像可催牌/扔番茄，点「抽庄/骰子」可全桌开奖。"}
                    </div>
                    <button id="btn-feed-qr" type="button" class="btn-press btn-soft-brand px-4 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
                      ${T("QrCode",14)}
                      <span>打开房间二维码（${$(ze(u.roomCode))}）</span>
                    </button>
                  </div>`:`<div class="divide-y" style="border-color: var(--border-soft)">
                    ${n.slice(-3).reverse().map((p,L)=>{const I=n.length-1-L,k=p.items||[];let h="";if(k.every(F=>F.toId===ve))h=`<span>下锅底 → <strong>🪙 公池锅底</strong> <strong class="num" style="color:var(--amber)">+${R(k.reduce((se,oe)=>se+Number(oe.amount||0),0))}分</strong></span>`;else if(k.length===1&&k[0].fromId===ve)h=`<strong>${$(le(k[0].toId))}</strong> <span style="color: var(--ink-muted)">收走锅底</span> <strong class="num" style="color:${re(k[0].amount)}">+${k[0].amount}分</strong>`;else if(k.length===1){const F=k[0];h=`<strong>${$(le(F.fromId))}</strong> <span style="color: var(--ink-muted)">给</span> <strong>${$(le(F.toId))}</strong> <strong class="num" style="color:${re(F.amount)}">${F.amount}分</strong>`}else{const F=R(k.reduce((W,ue)=>W+Number(ue.amount||0),0)),se=k.every(W=>W.fromId===k[0].fromId),oe=k.every(W=>W.toId===k[0].toId);se?h=`<strong>${$(le(k[0].fromId))}</strong> <span style="color: var(--ink-muted)">批量给 ${k.length} 人</span> <strong class="num" style="color:${re(-F)}">共 ${F}分</strong>`:oe?h=`<strong>${$(le(k[0].toId))}</strong> <span style="color: var(--ink-muted)">收 ${k.length} 人</span> <strong class="num" style="color:${re(F)}">+${F}分</strong>`:h=`<span>多人互转 ${k.length} 笔</span>`}return`
                        <div class="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2 text-xs">
                          <div class="flex items-center gap-1.5 min-w-0 truncate">
                            <span class="px-1.5 py-0.5 rounded-md font-bold num shrink-0" style="background: var(--surface-subtle); color: var(--ink-muted)">#${I+1}</span>
                            <span class="truncate">${h}</span>
                            ${p.tag?`<span class="px-1.5 py-0.5 rounded-full font-semibold shrink-0" style="background: var(--brand-soft); color: var(--brand)">${$(p.tag)}</span>`:""}
                          </div>
                          <span class="num shrink-0" style="color: var(--ink-muted)">${xt(p.createdAt)}</span>
                        </div>
                      `}).join("")}
                  </div>`}
            </div>
          </div>
        </section>
      </main>

      <!-- GLASSMORPHIC STICKY BOTTOM DOCK -->
      <footer class="sticky bottom-0 z-20 px-3.5 py-3 border-t flex items-center gap-2" style="background: color-mix(in srgb, var(--surface) 92%, transparent); border-color: var(--border-soft); backdrop-filter: blur(12px)">
        <button id="btn-details" type="button"
          class="btn-press flex-1 py-2.5 px-3.5 rounded-xl border-2 text-sm font-bold flex items-center justify-center gap-1.5"
          style="border-color: var(--brand); color: var(--brand); background: var(--surface)">
          ${T("ListOrdered",16)}
          <span>给分详情</span>
          ${n.length>0?`<span class="text-xs px-1.5 py-0.5 rounded-full num" style="background: var(--brand-soft)">${n.length}</span>`:""}
        </button>

        <button id="btn-dock-poster" type="button" title="生成战绩海报图"
          class="btn-press btn-soft-brand py-2.5 px-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 shrink-0">
          ${T("ImageDown",16)}
          <span>战报图</span>
        </button>
      </footer>
    </div>
  `,document.getElementById("btn-home").addEventListener("click",yt),document.getElementById("btn-open-qr-top").addEventListener("click",Re),document.getElementById("kpi-qr").addEventListener("click",Re);const K=document.getElementById("btn-feed-qr");K&&K.addEventListener("click",Re),document.getElementById("btn-theme-cycle").addEventListener("click",jt),document.getElementById("btn-room-menu").addEventListener("click",_t),document.getElementById("kpi-rounds").addEventListener("click",()=>Qe("log")),document.getElementById("kpi-leader").addEventListener("click",()=>Qe("trend")),document.getElementById("btn-details").addEventListener("click",()=>Qe("log")),document.getElementById("btn-dock-poster").addEventListener("click",Nt),document.getElementById("btn-feed-more").addEventListener("click",()=>Qe("log"));const J=document.getElementById("btn-feed-undo");J&&B&&J.addEventListener("click",()=>Pt(B.id)),document.getElementById("btn-add-seat").addEventListener("click",Kn),document.getElementById("btn-barrage-sheet").addEventListener("click",zn),document.getElementById("btn-tools-sheet").addEventListener("click",Gn),document.getElementById("btn-voice-toggle").addEventListener("click",()=>{Me=!Me,ee(),Me?me("语音播报已开启"):G("语音播报已关闭")}),e.querySelectorAll(".btn-pot-ante").forEach(p=>{p.addEventListener("click",async()=>{const L=Number(p.dataset.potAnte),I=t.map(k=>({fromId:k.id,toId:ve,amount:L}));await Ue(I,"锅底")})});const l=document.getElementById("btn-pot-sweep");l&&l.addEventListener("click",Wn);const c=document.getElementById("btn-batch-give");c&&c.addEventListener("click",()=>Jn("give")),e.querySelectorAll(".btn-give").forEach(p=>{p.addEventListener("click",()=>Yn(S.id,p.dataset.giveTo))}),e.querySelectorAll(".btn-seat-profile").forEach(p=>{p.addEventListener("click",()=>Zn(p.dataset.seatProfile))})}function zn(){fe("全桌弹幕互动",`
      <div class="space-y-3.5">
        <p class="text-xs" style="color: var(--ink-muted)">点一下立刻同步飘在全桌 4 台手机屏幕上，活跃牌桌气氛！</p>
        <div class="grid grid-cols-2 gap-2">
          ${It.map((t,n)=>`
            <button type="button" data-qbar="${n}" class="btn-qbar btn-press p-3 rounded-2xl border text-left flex items-center gap-2"
              style="background: var(--surface-subtle); border-color: var(--border-soft)">
              <span class="text-lg shrink-0">${t.emoji}</span>
              <span class="text-xs font-semibold leading-snug">${$(t.text)}</span>
            </button>
          `).join("")}
        </div>

        <div class="flex items-center gap-2 pt-1">
          <input id="custom-barrage-inp" type="text" maxlength="32" placeholder="自定义弹幕（最多 32 字）"
            class="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl text-sm border focus:outline-none"
            style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
          <button id="btn-send-custom-barrage" type="button" class="btn-press btn-brand px-4 py-2.5 rounded-xl text-xs font-bold shrink-0">发射</button>
        </div>
      </div>
    `,""),document.querySelectorAll(".btn-qbar").forEach(t=>{t.addEventListener("click",async()=>{const n=It[Number(t.dataset.qbar)];n&&(await ut({kind:"barrage",emoji:n.emoji,text:n.text}),X())})});const e=async()=>{const n=(document.getElementById("custom-barrage-inp").value||"").trim();n&&(await ut({kind:"barrage",emoji:"💬",text:n}),X())};document.getElementById("btn-send-custom-barrage").addEventListener("click",e),document.getElementById("custom-barrage-inp").addEventListener("keydown",t=>{t.key==="Enter"&&e()})}function Gn(){const e=()=>{fe("牌桌趣味小工具",`
        <div class="space-y-4">
          <div id="tool-live-result">${it(mt)}</div>

          <!-- Lucky Dealer Draw -->
          <div class="p-3.5 rounded-2xl border space-y-2.5" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <div class="flex items-center justify-between">
              <div class="text-xs font-bold flex items-center gap-1.5">
                <span style="color: var(--amber)">${T("Shuffle",15)}</span>
                <span>全桌同步随机抽庄 / 抽先手</span>
              </div>
              <span class="text-xs" style="color: var(--ink-muted)">当前庄：${u.dealerId?$(le(u.dealerId)):"未设"}</span>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <button type="button" id="btn-draw-assign" class="btn-press btn-brand py-2.5 rounded-xl text-xs font-bold">随机抽庄家</button>
              <button type="button" id="btn-draw-only" class="btn-press btn-soft-brand py-2.5 rounded-xl text-xs font-bold">随机点名（买奶茶）</button>
            </div>
          </div>

          <!-- Synchronized Dice Roll -->
          <div class="p-3.5 rounded-2xl border space-y-2.5" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <div class="text-xs font-bold flex items-center gap-1.5">
              <span style="color: var(--brand)">${T("Dices",15)}</span>
              <span>全桌同步摇骰子（决定座次/惩罚）</span>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <button type="button" id="btn-roll-1" class="btn-press py-2.5 rounded-xl text-xs font-bold border" style="background: var(--surface); border-color: var(--border-soft)">🎲 摇 1 颗骰子</button>
              <button type="button" id="btn-roll-2" class="btn-press py-2.5 rounded-xl text-xs font-bold border" style="background: var(--surface); border-color: var(--border-soft)">🎲🎲 摇 2 颗骰子</button>
            </div>
          </div>

          <!-- Public Pot Mode Toggle -->
          <div class="p-3.5 rounded-2xl border flex items-center justify-between gap-3" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <div>
              <div class="text-xs font-bold flex items-center gap-1.5">
                <span style="color: var(--amber)">${T("Coins",15)}</span>
                <span>开启公池 / 锅底栏</span>
              </div>
              <div class="text-xs mt-0.5" style="color: var(--ink-muted)">适合炸金花/彩头局：全员一键下锅底，赢家一键收走</div>
            </div>
            <button id="btn-toggle-pot" type="button" role="switch" aria-checked="${!!u.potEnabled}" class="shrink-0">
              <span class="switch-track ${u.potEnabled?"on":""}">
                <span class="switch-thumb"></span>
              </span>
            </button>
          </div>
        </div>
      `,""),document.getElementById("btn-draw-assign").addEventListener("click",()=>Je("draw_dealer",{assignDealer:!0})),document.getElementById("btn-draw-only").addEventListener("click",()=>Je("draw_dealer",{assignDealer:!1})),document.getElementById("btn-roll-1").addEventListener("click",()=>Je("roll_dice",{count:1})),document.getElementById("btn-roll-2").addEventListener("click",()=>Je("roll_dice",{count:2})),document.getElementById("btn-toggle-pot").addEventListener("click",async()=>{await Ae({potEnabled:!u.potEnabled})&&(u.potEnabled=!u.potEnabled,q("tap"),e())})};e()}function Wn(){const e=R((u==null?void 0:u.potBalance)||0);if(e<=0){G("当前锅底为 0");return}const t=we();let n=S.id;const a=()=>{fe(`收走锅底（共 ${e} 分）`,`
        <div class="space-y-3">
          <p class="text-xs" style="color: var(--ink-muted)">选择本手赢家，将公池内的 <strong>${e} 分</strong> 全部收走：</p>
          <div class="grid grid-cols-2 gap-2">
            ${t.map(o=>`
              <button type="button" data-sweep-id="${$(o.id)}" class="btn-sweep-pick btn-press p-2.5 rounded-2xl border-2 flex items-center gap-2 text-left"
                style="${n===o.id?"border-color: var(--brand); background: var(--brand-soft)":"border-color: var(--border-soft); background: var(--surface-subtle)"}">
                <div class="w-9 h-9 rounded-xl overflow-hidden shrink-0">${ye(o.avatar)}</div>
                <span class="text-xs font-bold truncate">${$(o.name)}</span>
              </button>
            `).join("")}
          </div>
        </div>
      `,`
        <button type="button" id="btn-sweep-cancel" class="px-3.5 py-2 rounded-xl text-xs border" style="border-color: var(--border-soft); background: var(--surface)">取消</button>
        <button type="button" id="btn-sweep-ok" class="btn-press btn-brand px-5 py-2 rounded-xl text-xs font-bold">确认收走 ${e} 分</button>
      `),document.querySelectorAll(".btn-sweep-pick").forEach(o=>{o.addEventListener("click",()=>{n=o.dataset.sweepId,q("tap"),a()})}),document.getElementById("btn-sweep-cancel").addEventListener("click",X),document.getElementById("btn-sweep-ok").addEventListener("click",async()=>{await Ue([{fromId:ve,toId:n,amount:e}],"收锅底")&&X()})};a()}function Nt(){const e=we(),t=Ge(),n=tt(),a=pt(e,t,_e(),n),o=Sn({room:u,seats:e,metrics:t,series:n,titles:a,themeId:Se});fe("牌局战绩海报",`
      <div class="space-y-3 text-center">
        <div class="rounded-2xl overflow-hidden border shadow-md" style="border-color: var(--border-soft)">
          <img src="${o}" alt="牌局战绩海报" class="w-full h-auto block" />
        </div>
        <p class="text-xs" style="color: var(--ink-muted)">手机端可<strong>长按上方图片</strong>保存或直接转发到微信群炫耀！</p>
      </div>
    `,`<button type="button" id="btn-download-poster" class="btn-press btn-brand w-full py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5">${T("Download",14)}<span>保存高清 PNG 海报</span></button>`),document.getElementById("btn-download-poster").addEventListener("click",()=>{const i=document.createElement("a");i.href=o,i.download=`${u.name}_战绩海报.png`,document.body.appendChild(i),i.click(),document.body.removeChild(i),G("已开始保存战绩海报")})}function Re(){if(!u)return;const e=Bn(u.roomCode),t=`/api/qr?text=${encodeURIComponent(e)}`;fe("邀请牌友扫码进房",`
      <div class="space-y-3.5">
        <div class="qr-poster rounded-3xl p-5 text-center space-y-3.5 shadow-lg">
          <div class="space-y-0.5">
            <div class="text-xs opacity-80">♠ ♥ ♣ ♦ 多人实时联机记分</div>
            <div class="text-lg font-extrabold tracking-tight">${$(u.name)}</div>
          </div>
          <div class="inline-block p-3.5 rounded-2xl bg-white shadow-md">
            <img src="${t}" alt="房间二维码" class="w-44 h-44 block" />
          </div>
          <div class="space-y-0.5">
            <div class="text-xs opacity-80">8 位房间号</div>
            <div class="text-2xl font-extrabold tracking-widest num">${$(ze(u.roomCode))}</div>
          </div>
        </div>
        <div class="p-2.5 rounded-xl border text-xs break-all font-mono text-center" style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink-muted)">
          ${$(e)}
        </div>
      </div>
    `,`<button type="button" id="btn-qr-copy" class="btn-press btn-brand w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5">${T("Copy",14)}<span>复制链接发给微信群</span></button>`),document.getElementById("btn-qr-copy").addEventListener("click",()=>{Rt(`【${u.name}】房间号：${u.roomCode}
点开直接进房同步记分：${e}`,"已复制房间链接")})}function Yn(e,t){let n=e,a=t,o="",i="",d=!1;const x=[1,2,5,10,20,50],b=()=>{const E=et(),f=$e(n),m=$e(a);if(!f||!m){X();return}const v=R(E[n]||0),H=R(E[a]||0),D=R(Number(o)||0);fe("单人给分",`
        <div class="space-y-3.5">
          <div class="p-3.5 rounded-2xl border flex items-center justify-between gap-2" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <div class="flex items-center gap-2.5 min-w-0 flex-1">
              <div class="w-10 h-10 rounded-xl overflow-hidden border shrink-0" style="border-color: var(--border-soft)">${ye(f.avatar)}</div>
              <div class="min-w-0">
                <div class="text-xs font-extrabold truncate">${$(f.name)}</div>
                <div id="preview-from-bal" class="text-xs num mt-0.5" style="color: var(--ink-muted)">
                  ${Q(v)}${D>0?` → <strong style="color:${re(v-D)}">${Q(v-D)}</strong>`:""}
                </div>
              </div>
            </div>

            <button type="button" id="btn-swap-dir" title="互换出分/收分方向"
              class="btn-press btn-soft-brand px-2.5 py-1.5 rounded-full text-xs font-bold shrink-0 inline-flex items-center gap-1">
              <span>给</span>
              ${T("ArrowLeftRight",13)}
            </button>

            <div class="flex items-center justify-end gap-2.5 min-w-0 flex-1 text-right">
              <div class="min-w-0">
                <div class="text-xs font-extrabold truncate">${$(m.name)}</div>
                <div id="preview-to-bal" class="text-xs num mt-0.5" style="color: var(--ink-muted)">
                  ${Q(H)}${D>0?` → <strong style="color:${re(H+D)}">${Q(H+D)}</strong>`:""}
                </div>
              </div>
              <div class="w-10 h-10 rounded-xl overflow-hidden border shrink-0" style="border-color: var(--border-soft)">${ye(m.avatar)}</div>
            </div>
          </div>

          <div class="px-4 py-3 rounded-2xl border-2 flex items-baseline justify-between gap-2" style="border-color: var(--brand); background: var(--surface-subtle)">
            <span class="text-xs font-semibold" style="color: var(--ink-muted)">给分分值</span>
            <div class="flex items-baseline gap-1.5">
              <input id="give-amount-input" type="text" inputmode="decimal" value="${$(o)}" placeholder="0"
                class="w-32 text-right text-3xl font-extrabold num bg-transparent focus:outline-none" style="color: var(--ink)" />
              <span class="text-xs font-medium" style="color: var(--ink-muted)">分</span>
            </div>
          </div>

          <div class="flex items-center gap-1.5 flex-wrap">
            ${x.map(c=>`
              <button type="button" data-preset="${c}" class="btn-preset btn-press flex-1 min-w-[44px] py-1.5 rounded-xl text-xs font-bold border" style="border-color: var(--border-soft); background: var(--surface-subtle)">+${c}</button>
            `).join("")}
            <button type="button" id="btn-double-val" class="btn-press px-2.5 py-1.5 rounded-xl text-xs font-extrabold badge-host">×2</button>
          </div>

          <div class="grid grid-cols-4 gap-2 select-none">
            ${["1","2","3","⌫","4","5","6","清零","7","8","9",".","0","00"].map(c=>{const p=c==="⌫"||c==="清零";return`
                <button type="button" data-key="${c}" class="btn-key btn-press ${c==="0"?"col-span-2":""} h-11 rounded-xl font-bold ${p?"text-xs":"keypad-key text-base"}"
                  style="${p?"background: var(--surface-subtle); color: var(--ink-muted)":""}">${c}</button>
              `}).join("")}
            <button type="button" id="btn-confirm-give" ${D<=0||d?"disabled":""}
              class="btn-press btn-brand h-11 rounded-xl text-sm font-bold">
              ${d?"…":"确认"}
            </button>
          </div>

          <div class="flex items-center gap-1.5 flex-wrap pt-0.5">
            <span class="text-xs" style="color: var(--ink-muted)">牌型:</span>
            ${At.slice(0,6).map(c=>`
              <button type="button" data-g-tag="${c}" class="btn-g-tag btn-press px-2.5 py-1 rounded-full text-xs font-semibold border"
                style="${i===c?"background: var(--brand); color: var(--brand-ink); border-color: transparent":"border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)"}">${c}</button>
            `).join("")}
          </div>
        </div>
      `,"");const Z=document.getElementById("give-amount-input"),B=document.getElementById("btn-confirm-give"),te=document.getElementById("preview-from-bal"),K=document.getElementById("preview-to-bal"),J=()=>{Z.value=o;const c=R(Number(o)||0);B.disabled=!(c>0)||d,te&&(te.innerHTML=`${Q(v)}${c>0?` → <strong style="color:${re(v-c)}">${Q(v-c)}</strong>`:""}`),K&&(K.innerHTML=`${Q(H)}${c>0?` → <strong style="color:${re(H+c)}">${Q(H+c)}</strong>`:""}`)};Z.addEventListener("input",()=>{o=Z.value.replace(/[^\d.]/g,"");const c=o.split(".");c.length>2&&(o=c[0]+"."+c.slice(1).join("")),J()}),Z.addEventListener("keydown",c=>{c.key==="Enter"&&R(Number(o)||0)>0&&l()}),document.getElementById("btn-swap-dir").addEventListener("click",()=>{[n,a]=[a,n],q("tap"),b()}),document.querySelectorAll(".btn-preset").forEach(c=>{c.addEventListener("click",()=>{o=String(R((Number(o)||0)+Number(c.dataset.preset))),q("tap"),J()})}),document.getElementById("btn-double-val").addEventListener("click",()=>{const c=R(Number(o)||0);c>0&&(o=String(R(c*2)),q("tap"),J())}),document.querySelectorAll(".btn-key").forEach(c=>{c.addEventListener("click",()=>{const p=c.dataset.key;p==="⌫"?o=o.slice(0,-1):p==="清零"?o="":p==="."?o.includes(".")||(o=(o||"0")+"."):(o===""||o==="0")&&(p==="0"||p==="00")?o="0":o.length<7&&(o=o==="0"?p:o+p),q("tap"),J()})}),document.querySelectorAll(".btn-g-tag").forEach(c=>{c.addEventListener("click",()=>{i=i===c.dataset.gTag?"":c.dataset.gTag,q("tap"),b()})});const l=async()=>{const c=R(Number(o)||0);if(c<=0||d)return;d=!0,J();const p=await Ue([{fromId:n,toId:a,amount:c}],i);d=!1,p?X():J()};B.addEventListener("click",l)};b()}function Jn(e){let t=e;const n=we(),a=n.filter(H=>H.id!==S.id),o={};a.forEach(H=>{o[H.id]=""});let i="",d=!1,x=u.dealerId&&$e(u.dealerId)?u.dealerId:S.id,b=!0,E=2,f=0,m=!1;const v=()=>{const H=$e(S.id);if(!H){X();return}const D=et(),Z=R(D[S.id]||0),B=`
      <div class="grid grid-cols-3 gap-1 p-1 rounded-2xl border text-xs" style="background: var(--surface-subtle); border-color: var(--border-soft)">
        <button type="button" data-bmode="give" class="btn-bmode py-2 rounded-xl font-bold"
          style="${t==="give"?"background: var(--surface); color: var(--ink)":"color: var(--ink-muted)"}">我给大家分</button>
        <button type="button" data-bmode="collect" class="btn-bmode py-2 rounded-xl font-bold"
          style="${t==="collect"?"background: var(--surface); color: var(--ink)":"color: var(--ink-muted)"}">大家给我分</button>
        <button type="button" data-bmode="ovt" class="btn-bmode py-2 rounded-xl font-bold inline-flex items-center justify-center gap-1"
          style="${t==="ovt"?"background: var(--surface); color: var(--ink)":"color: var(--ink-muted)"}">${T("Swords",13)}<span>1v3快算</span></button>
      </div>
    `;if(t==="ovt"){const c=n.filter(h=>h.id!==x),p=Math.pow(2,f)*(m?2:1),L=R(Math.max(0,Number(E)||0)*p),I=R((b?1:-1)*L*c.length),k=R((b?-1:1)*L);fe("1v3 翻倍快算（斗地主/独打）",`
          <div class="space-y-3.5">
            ${B}
            <div class="space-y-1.5">
              <div class="text-xs font-medium" style="color: var(--ink-muted)">1. 选择本局地主 / 庄家</div>
              <div class="grid grid-cols-2 gap-2">
                ${n.map(h=>{const F=h.id===x;return`
                    <button type="button" data-ovt-ll="${$(h.id)}" class="btn-ovt-ll btn-press p-2.5 rounded-xl border-2 flex items-center justify-between gap-2 text-left"
                      style="${F?"border-color: var(--brand); background: var(--brand-soft)":"border-color: var(--border-soft); background: var(--surface-subtle)"}">
                      <div class="flex items-center gap-2 min-w-0">
                        <div class="w-8 h-8 rounded-lg overflow-hidden shrink-0">${ye(h.avatar)}</div>
                        <span class="text-xs font-bold truncate">${$(h.name)}</span>
                      </div>
                      <span class="text-xs font-extrabold num shrink-0" style="color:${re(F?I:k)}">${Q(F?I:k)}</span>
                    </button>
                  `}).join("")}
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <button type="button" data-ovt-win="1" class="btn-ovt-win btn-press py-2.5 rounded-xl text-xs font-bold border-2"
                style="${b?"border-color: var(--pos-red); background: var(--pos-red-soft); color: var(--pos-red)":"border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)"}">庄家胜（1收多）</button>
              <button type="button" data-ovt-win="0" class="btn-ovt-win btn-press py-2.5 rounded-xl text-xs font-bold border-2"
                style="${b?"border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)":"border-color: var(--neg-green); background: var(--neg-green-soft); color: var(--neg-green)"}">闲家胜（1赔多）</button>
            </div>

            <div class="p-3 rounded-2xl border space-y-2.5" style="background: var(--surface-subtle); border-color: var(--border-soft)">
              <div class="flex items-center justify-between gap-2 text-xs">
                <span style="color: var(--ink-muted)">底分:</span>
                <div class="flex items-center gap-1 flex-wrap">
                  ${[1,2,3,5,10].map(h=>`
                    <button type="button" data-ovt-base="${h}" class="btn-ovt-base btn-press px-2.5 py-1 rounded-lg font-bold border"
                      style="${Number(E)===h?"background: var(--brand); color: var(--brand-ink); border-color: transparent":"background: var(--surface); border-color: var(--border-soft)"}">${h}</button>
                  `).join("")}
                </div>
              </div>
              <div class="flex items-center justify-between gap-2 text-xs pt-2 border-t" style="border-color: var(--border-soft)">
                <div class="inline-flex items-center gap-1.5">
                  <span style="color: var(--ink-muted)">💣 炸弹:</span>
                  <button type="button" id="btn-ovt-bminus" class="w-6 h-6 rounded-lg border font-bold" style="background: var(--surface); border-color: var(--border-soft)">−</button>
                  <span class="font-extrabold num min-w-[18px] text-center">${f}</span>
                  <button type="button" id="btn-ovt-bplus" class="w-6 h-6 rounded-lg border font-bold" style="background: var(--surface); border-color: var(--border-soft)">+</button>
                </div>
                <button type="button" id="btn-ovt-spring" class="btn-press px-3 py-1 rounded-lg font-bold border"
                  style="${m?"background: var(--brand); color: var(--brand-ink); border-color: transparent":"background: var(--surface); border-color: var(--border-soft)"}">🌸 春天 ×2</button>
              </div>
            </div>
          </div>
        `,`
          <div class="mr-auto text-xs">
            <span style="color: var(--ink-muted)">总倍数 ×${p} · 庄家</span>
            <strong class="text-sm num ml-1" style="color:${re(I)}">${Q(I)} 分</strong>
          </div>
          <button type="button" id="btn-ovt-submit" ${L<=0||d?"disabled":""} class="btn-press btn-brand px-5 py-2.5 rounded-xl text-xs font-bold">
            ${d?"提交中…":"一键记分"}
          </button>
        `),document.querySelectorAll(".btn-bmode").forEach(h=>{h.addEventListener("click",()=>{t=h.dataset.bmode,q("tap"),v()})}),document.querySelectorAll(".btn-ovt-ll").forEach(h=>{h.addEventListener("click",()=>{x=h.dataset.ovtLl,q("tap"),v()})}),document.querySelectorAll(".btn-ovt-win").forEach(h=>{h.addEventListener("click",()=>{b=h.dataset.ovtWin==="1",q("tap"),v()})}),document.querySelectorAll(".btn-ovt-base").forEach(h=>{h.addEventListener("click",()=>{E=Number(h.dataset.ovtBase),q("tap"),v()})}),document.getElementById("btn-ovt-bminus").addEventListener("click",()=>{f=Math.max(0,f-1),q("tap"),v()}),document.getElementById("btn-ovt-bplus").addEventListener("click",()=>{f=Math.min(8,f+1),q("tap"),v()}),document.getElementById("btn-ovt-spring").addEventListener("click",()=>{m=!m,q("tap"),v()}),document.getElementById("btn-ovt-submit").addEventListener("click",async()=>{if(L<=0||d)return;const h=c.map(oe=>b?{fromId:oe.id,toId:x,amount:L}:{fromId:x,toId:oe.id,amount:L}),F=m?"春天":f>0?"炸弹":"";d=!0,v();const se=await Ue(h,F);d=!1,se?X():v()});return}const te=R(a.reduce((c,p)=>c+Math.max(0,R(Number(o[p.id])||0)),0)),K=t==="give",J=R(Z+(K?-te:te));fe(K?"批量给分":"赢家一键收分",`
        <div class="space-y-3.5">
          ${B}

          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="shrink-0" style="color: var(--ink-muted)">全员同分:</span>
            <div class="flex items-center gap-1.5 flex-wrap justify-end">
              ${[1,2,5,10,20].map(c=>`
                <button type="button" data-uni="${c}" class="btn-uni btn-press px-2.5 py-1 rounded-lg border font-bold" style="border-color: var(--border-soft); background: var(--surface-subtle)">${c}</button>
              `).join("")}
              <button type="button" id="btn-uni-clear" class="btn-press px-2 py-1 rounded-lg" style="background: var(--surface-subtle); color: var(--ink-muted)">清零</button>
            </div>
          </div>

          <div class="space-y-2">
            ${a.map(c=>`
              <div class="p-2.5 rounded-2xl border flex items-center justify-between gap-2" style="border-color: var(--border-soft); background: var(--surface-subtle)">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-9 h-9 rounded-xl overflow-hidden border shrink-0" style="border-color: var(--border-soft)">${ye(c.avatar)}</div>
                  <div class="min-w-0">
                    <div class="text-sm font-bold truncate">${$(c.name)}</div>
                    <div class="text-xs num" style="color: var(--ink-muted)">当前 ${Q(D[c.id]||0)}</div>
                  </div>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  ${[1,5,10].map(p=>`
                    <button type="button" data-b-add-id="${$(c.id)}" data-b-add-val="${p}" class="btn-b-add btn-press px-2 py-1 rounded-lg border text-xs font-semibold" style="border-color: var(--border-soft); background: var(--surface); color: var(--ink-muted)">+${p}</button>
                  `).join("")}
                  <input type="number" step="any" min="0" data-b-inp="${$(c.id)}" value="${$(o[c.id])}" placeholder="0"
                    class="b-inp w-16 h-8 px-2 rounded-lg text-center text-sm font-extrabold num border focus:outline-none"
                    style="background: var(--surface); border-color: var(--border-soft); color: var(--ink)" />
                </div>
              </div>
            `).join("")}
          </div>

          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="text-xs" style="color: var(--ink-muted)">牌型:</span>
            ${At.slice(0,6).map(c=>`
              <button type="button" data-bt="${c}" class="btn-bt btn-press px-2.5 py-1 rounded-full text-xs font-semibold border"
                style="${i===c?"background: var(--brand); color: var(--brand-ink); border-color: transparent":"border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)"}">${c}</button>
            `).join("")}
          </div>
        </div>
      `,`
        <div class="mr-auto text-xs space-y-0.5">
          <div>
            <span style="color: var(--ink-muted)">${$(H.name)} 合计：</span>
            <strong id="batch-total-text" class="text-sm num" style="color:${re(K?-te:te)}">${te>0?Q(K?-te:te):"0"} 分</strong>
          </div>
          <div id="batch-after-text" class="num" style="color: var(--ink-muted)">给分后 ${Q(J)} 分</div>
        </div>
        <button type="button" id="btn-batch-submit" ${te<=0||d?"disabled":""} class="btn-press btn-brand px-5 py-2.5 rounded-xl text-xs font-bold">
          ${d?"提交中…":K?"确认给分":"确认收分"}
        </button>
      `);const l=()=>{const c=R(a.reduce((h,F)=>h+Math.max(0,R(Number(o[F.id])||0)),0)),p=R(Z+(K?-c:c)),L=document.getElementById("batch-total-text"),I=document.getElementById("batch-after-text"),k=document.getElementById("btn-batch-submit");L&&(L.textContent=`${c>0?Q(K?-c:c):"0"} 分`,L.style.color=re(K?-c:c)),I&&(I.textContent=`给分后 ${Q(p)} 分`),k&&(k.disabled=!(c>0)||d)};document.querySelectorAll(".btn-bmode").forEach(c=>{c.addEventListener("click",()=>{t=c.dataset.bmode,q("tap"),v()})}),document.querySelectorAll(".btn-uni").forEach(c=>{c.addEventListener("click",()=>{a.forEach(p=>{o[p.id]=c.dataset.uni}),q("tap"),v()})}),document.getElementById("btn-uni-clear").addEventListener("click",()=>{a.forEach(c=>{o[c.id]=""}),q("tap"),v()}),document.querySelectorAll(".btn-b-add").forEach(c=>{c.addEventListener("click",()=>{const p=c.dataset.bAddId;o[p]=String(R((Number(o[p])||0)+Number(c.dataset.bAddVal))),q("tap"),v()})}),document.querySelectorAll(".b-inp").forEach(c=>{c.addEventListener("input",()=>{o[c.dataset.bInp]=c.value,l()})}),document.querySelectorAll(".btn-bt").forEach(c=>{c.addEventListener("click",()=>{i=i===c.dataset.bt?"":c.dataset.bt,q("tap"),v()})}),document.getElementById("btn-batch-submit").addEventListener("click",async()=>{if(d)return;const c=[];if(a.forEach(L=>{const I=R(Number(o[L.id])||0);I>0&&c.push(K?{fromId:S.id,toId:L.id,amount:I}:{fromId:L.id,toId:S.id,amount:I})}),!c.length)return;d=!0,l();const p=await Ue(c,i);d=!1,p?X():l()})};v()}function Qe(e){e&&(De=e);let t="";const n=()=>{const a=we(),o=_e();let i="",d="";if(De==="log"){const f=o.map((m,v)=>({tx:m,idx:v})).filter(({tx:m})=>!t||(m.items||[]).some(v=>v.fromId===t||v.toId===t)).reverse();i=`
        <div class="space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              <button type="button" data-fp="" class="btn-fp btn-press px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap border"
                style="${t?"border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)":"background: var(--brand); color: var(--brand-ink); border-color: transparent"}">全部</button>
              ${a.map(m=>`
                <button type="button" data-fp="${$(m.id)}" class="btn-fp btn-press px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap border"
                  style="${t===m.id?"background: var(--brand); color: var(--brand-ink); border-color: transparent":"border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)"}">${$(m.name)}</button>
              `).join("")}
            </div>
            <button type="button" id="btn-export-csv" class="btn-press inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border shrink-0" style="border-color: var(--border-soft); background: var(--surface)">
              ${T("Download",12)}<span>CSV</span>
            </button>
          </div>

          ${f.length===0?'<div class="text-center py-10 text-xs" style="color: var(--ink-muted)">暂无给分记录</div>':`<div class="space-y-2">${f.map(({tx:m,idx:v})=>{const H=m.createdBy===S.id||He();return`
                  <div class="p-3 rounded-2xl border space-y-2" style="background: var(--surface-subtle); border-color: var(--border-soft)">
                    <div class="flex items-center justify-between gap-2 text-xs" style="color: var(--ink-muted)">
                      <div class="flex items-center gap-1.5">
                        <span class="px-1.5 py-0.5 rounded-md font-bold num" style="background: var(--surface); color: var(--ink)">#${v+1}</span>
                        <span class="num">${xt(m.createdAt)}</span>
                        ${m.tag?`<span class="px-2 py-0.5 rounded-full font-semibold" style="background: var(--brand-soft); color: var(--brand)">${$(m.tag)}</span>`:""}
                      </div>
                      ${H?`<button type="button" data-del-tx="${$(m.id)}" class="btn-del-tx inline-flex items-center gap-1 font-semibold hover:underline" style="color: var(--pos-red)">${T("RotateCcw",12)}<span>撤回</span></button>`:""}
                    </div>
                    <div class="space-y-1.5">
                      ${(m.items||[]).map(D=>{const Z=$e(D.fromId),B=$e(D.toId);return`
                          <div class="flex items-center justify-between gap-2 text-xs sm:text-sm">
                            <div class="flex items-center gap-1.5 min-w-0">
                              ${Z?`<span class="w-5 h-5 rounded-md overflow-hidden shrink-0 inline-block">${ye(Z.avatar)}</span>`:D.fromId===ve?"<span>🪙</span>":""}
                              <strong class="truncate">${$(le(D.fromId))}</strong>
                              <span class="text-xs" style="color: var(--ink-muted)">→</span>
                              ${B?`<span class="w-5 h-5 rounded-md overflow-hidden shrink-0 inline-block">${ye(B.avatar)}</span>`:D.toId===ve?"<span>🪙</span>":""}
                              <strong class="truncate">${$(le(D.toId))}</strong>
                            </div>
                            <span class="font-extrabold num shrink-0" style="color:${re(D.amount)}">${D.amount} 分</span>
                          </div>
                        `}).join("")}
                    </div>
                  </div>
                `}).join("")}</div>`}
        </div>
      `,d=`
        <button type="button" id="btn-copy-score-summary" class="btn-press btn-soft-brand flex-1 py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5">
          ${T("Copy",14)}<span>复制文字战报</span>
        </button>
        <button type="button" id="btn-open-poster-from-details" class="btn-press btn-brand flex-1 py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5">
          ${T("ImageDown",14)}<span>生成战绩海报图</span>
        </button>
      `}else i=Qn(),d=`
        <button type="button" id="btn-open-poster-from-details" class="btn-press btn-brand w-full py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5">
          ${T("ImageDown",14)}<span>生成战绩海报图发微信群</span>
        </button>
      `;fe("给分详情",`
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-1 p-1 rounded-2xl border text-xs" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <button type="button" data-dtab="log" class="btn-dtab py-2 rounded-xl font-bold inline-flex items-center justify-center gap-1.5"
              style="${De==="log"?"background: var(--surface); color: var(--ink)":"color: var(--ink-muted)"}">${T("ListOrdered",14)}<span>给分流水 (${o.length})</span></button>
            <button type="button" data-dtab="trend" class="btn-dtab py-2 rounded-xl font-bold inline-flex items-center justify-center gap-1.5"
              style="${De==="trend"?"background: var(--surface); color: var(--ink)":"color: var(--ink-muted)"}">${T("TrendingUp",14)}<span>走势与榜单</span></button>
          </div>
          ${i}
        </div>
      `,d),document.querySelectorAll(".btn-dtab").forEach(f=>{f.addEventListener("click",()=>{De=f.dataset.dtab,q("tap"),n()})}),document.querySelectorAll(".btn-fp").forEach(f=>{f.addEventListener("click",()=>{t=f.dataset.fp,q("tap"),n()})}),document.querySelectorAll(".btn-del-tx").forEach(f=>{f.addEventListener("click",async()=>{await Pt(f.dataset.delTx),setTimeout(()=>n(),220)})});const x=document.getElementById("btn-export-csv");x&&x.addEventListener("click",er);const b=document.getElementById("btn-copy-score-summary");b&&b.addEventListener("click",()=>Rt(Xn(),"已复制积分战报"));const E=document.getElementById("btn-open-poster-from-details");E&&E.addEventListener("click",Nt),document.querySelectorAll(".mini-chart-hit").forEach(f=>{const m=()=>{const v=Number(f.dataset.step);je!==v&&(je=v,n())};f.addEventListener("click",m),f.addEventListener("mouseenter",m)})};n()}function Qn(){const e=we(),t=tt();if(t.length<=1)return'<div class="text-center py-10 text-xs" style="color: var(--ink-muted)">记录至少 1 笔给分后生成平滑积分曲线与趣味榜单</div>';const n=t.length,a=je!==null&&je<n?je:n-1,o=420,i=216,d={top:18,right:16,bottom:28,left:40},x=o-d.left-d.right,b=i-d.top-d.bottom;let E=0,f=0;t.forEach(g=>e.forEach(z=>{const s=g[z.id]||0;s<E&&(E=s),s>f&&(f=s)})),E===f&&(E=-10,f=10);const m=f-E,v=E-m*.16,H=f+m*.16,D=g=>d.left+g/(n-1)*x,Z=g=>d.top+(H-g)/(H-v)*b;let B="";for(let g=0;g<=4;g++){const z=R(v+(H-v)*g/4),s=Z(z);B+=`<line x1="${d.left}" y1="${s}" x2="${o-d.right}" y2="${s}" stroke="var(--border-soft)" stroke-dasharray="3 3" />
             <text x="${d.left-6}" y="${s+4}" text-anchor="end" fill="var(--ink-muted)" font-size="12">${Math.round(z)}</text>`}const te=Z(0),K=`<line x1="${d.left}" y1="${te}" x2="${o-d.right}" y2="${te}" stroke="var(--ink-muted)" stroke-opacity="0.45" />`;let J="";e.forEach((g,z)=>{const s=Ye[z%Ye.length],r=t.map((w,C)=>[D(C),Z(w[g.id]||0)]),y=Nn(r);J+=`<path d="${y}" fill="none" stroke="${s}" stroke-width="2.6" stroke-linecap="round" />`,J+=`<circle cx="${r[a][0].toFixed(1)}" cy="${r[a][1].toFixed(1)}" r="4.8" fill="${s}" stroke="var(--surface)" stroke-width="2.2" />`});const l=Math.max(1,Math.ceil((n-1)/6));let c="";for(let g=0;g<n;g++)(g===0||g===n-1||g%l===0)&&(c+=`<text x="${D(g)}" y="${i-6}" text-anchor="middle" fill="var(--ink-muted)" font-size="12">${g===0?"起点":"#"+g}</text>`);const p=x/Math.max(1,n-1);let L="";for(let g=0;g<n;g++)L+=`<rect data-step="${g}" x="${Math.max(d.left,D(g)-p/2)}" y="${d.top}" width="${Math.max(14,p)}" height="${b}" fill="transparent" class="mini-chart-hit cursor-pointer" />`;const I=e.map((g,z)=>`
    <span class="inline-flex items-center gap-1 text-xs num">
      <span class="w-2.5 h-2.5 rounded-full" style="background:${Ye[z%Ye.length]}"></span>
      <span style="color: var(--ink-muted)">${$(g.name)}</span>
      <strong>${Q(t[a][g.id]||0)}</strong>
    </span>
  `).join(""),k=Ge(),h=[...e].sort((g,z)=>k[z.id].score-k[g.id].score),F=[...e].sort((g,z)=>k[z.id].maxIn-k[g.id].maxIn),se=[...e].sort((g,z)=>k[z.id].bestStreak-k[g.id].bestStreak),oe=h[0],W=h[h.length-1],ue=F[0],he=se[0],ne=[{icon:"Trophy",label:"当前MVP",name:oe.name,val:`${Q(k[oe.id].score)} 分`,color:re(k[oe.id].score)},{icon:"Sparkles",label:"单笔最猛",name:ue.name,val:`+${k[ue.id].maxIn} 分`,color:"var(--brand)"},{icon:"Flame",label:"最长连收",name:he.name,val:`${k[he.id].bestStreak} 连收`,color:"var(--amber)"},{icon:"HeartHandshake",label:"牌桌慈善",name:W.name,val:`${Q(k[W.id].score)} 分`,color:re(k[W.id].score)}];return`
    <div class="space-y-3.5">
      <div class="p-3 rounded-2xl border space-y-1.5" style="background: var(--surface-subtle); border-color: var(--border-soft)">
        <div class="text-xs font-bold">${a===0?"开局起点":`第 ${a} 笔累计（点图查看任意局次）`}</div>
        <div class="flex items-center gap-x-3 gap-y-1 flex-wrap">${I}</div>
      </div>
      <svg viewBox="0 0 ${o} ${i}" class="w-full h-auto block select-none">
        ${B}
        ${K}
        <line x1="${D(a)}" y1="${d.top}" x2="${D(a)}" y2="${i-d.bottom}" stroke="var(--brand)" stroke-opacity="0.45" stroke-dasharray="3 3" />
        ${J}
        ${c}
        ${L}
      </svg>
      <div class="grid grid-cols-2 gap-2">
        ${ne.map(g=>`
          <div class="p-3 rounded-2xl border space-y-1.5" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <div class="text-xs flex items-center gap-1" style="color: var(--ink-muted)">
              <span style="color:${g.color}">${T(g.icon,13)}</span>
              <span>${g.label}</span>
            </div>
            <div class="flex items-baseline justify-between gap-1">
              <span class="text-xs font-bold truncate">${$(g.name)}</span>
              <span class="text-xs font-extrabold num shrink-0" style="color:${g.color}">${g.val}</span>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `}function Zn(e){const t=$e(e);if(!t)return;const n=t.id===S.id,a=n||t.isVirtual&&He(),o=u.dealerId===t.id;let i=t.avatar;const d=()=>{if(fe(n?"我的资料与庄家标记":`与 ${t.name} 互动`,`
        <div class="space-y-4">
          ${n?"":`
            <!-- Fun Interactive Props for Other Players -->
            <div class="space-y-2">
              <div class="text-xs font-semibold" style="color: var(--ink-muted)">趣味互动（对方手机实时弹出）</div>
              <div class="grid grid-cols-4 gap-2">
                ${Mt.map((b,E)=>`
                  <button type="button" data-poke-idx="${E}" class="btn-poke btn-press p-2.5 rounded-2xl border flex flex-col items-center gap-1"
                    style="background: var(--surface-subtle); border-color: var(--border-soft)">
                    <span class="text-2xl leading-none">${b.emoji}</span>
                    <span class="text-xs font-semibold">${b.label}</span>
                  </button>
                `).join("")}
              </div>
            </div>
          `}

          <!-- Dealer quick button -->
          <div class="flex items-center justify-between p-3 rounded-2xl border text-xs" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <div>
              <div class="font-bold">${o?"当前已是本局「庄家」":`将 ${$(t.name)} 设为「庄家」`}</div>
              <div style="color: var(--ink-muted)">头像右上角会显示金色「庄」徽章</div>
            </div>
            <button type="button" id="btn-set-dealer" class="btn-press px-3 py-1.5 rounded-xl font-bold ${o?"badge-host":"btn-soft-brand"}">
              ${o?"取消庄":"设为庄"}
            </button>
          </div>

          ${a?`
            <label class="block space-y-1.5">
              <span class="text-xs font-medium" style="color: var(--ink-muted)">修改昵称</span>
              <input id="edit-seat-name" type="text" maxlength="16" value="${$(t.name)}"
                class="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold border focus:outline-none"
                style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
            </label>
            <div class="space-y-1.5">
              <span class="text-xs font-medium" style="color: var(--ink-muted)">更换头像</span>
              <div class="grid grid-cols-4 gap-2">
                ${Ce.map(b=>`
                  <button type="button" data-pick-av="${b.id}" class="btn-pick-av btn-press p-1.5 rounded-2xl border-2 flex flex-col items-center gap-1"
                    style="${i===b.id?"border-color: var(--brand); background: var(--brand-soft)":"border-color: transparent; background: var(--surface-subtle)"}">
                    <div class="w-11 h-11 rounded-xl overflow-hidden">${b.svg}</div>
                    <span class="text-xs" style="color: var(--ink-muted)">${b.label}</span>
                  </button>
                `).join("")}
              </div>
            </div>
          `:""}
        </div>
      `,a?`
          ${t.isVirtual&&He()?'<button type="button" id="btn-rm-seat" class="mr-auto px-3 py-2 rounded-xl text-xs font-semibold" style="background: var(--pos-red-soft); color: var(--pos-red)">移出座位</button>':""}
          <button type="button" id="btn-s-cancel" class="px-3.5 py-2 rounded-xl text-xs border" style="border-color: var(--border-soft); background: var(--surface)">取消</button>
          <button type="button" id="btn-s-save" class="btn-press btn-brand px-5 py-2 rounded-xl text-xs font-bold">保存资料</button>
        `:""),document.querySelectorAll(".btn-poke").forEach(b=>{b.addEventListener("click",async()=>{const E=Mt[Number(b.dataset.pokeIdx)];E&&(await ut({kind:"poke",emoji:E.emoji,text:E.text,targetId:t.id}),X())})}),document.getElementById("btn-set-dealer").addEventListener("click",async()=>{await Ae({dealerId:o?null:t.id}),q("tap"),X(),G(o?"已取消庄家标记":`已将「${t.name}」设为庄家`)}),!a)return;document.querySelectorAll(".btn-pick-av").forEach(b=>{b.addEventListener("click",()=>{const E=document.getElementById("edit-seat-name").value.trim();E&&(t.name=E),i=b.dataset.pickAv,q("tap"),d()})});const x=document.getElementById("btn-rm-seat");x&&x.addEventListener("click",async()=>{try{await be(`/api/rooms/${encodeURIComponent(u.roomCode)}/seats/${encodeURIComponent(t.id)}?actorId=${encodeURIComponent(S.id)}`,{method:"DELETE"}),G("已移出该座位"),X()}catch(b){G(b.message||"移出失败")}}),document.getElementById("btn-s-cancel").addEventListener("click",X),document.getElementById("btn-s-save").addEventListener("click",async()=>{const b=document.getElementById("edit-seat-name").value.trim()||t.name;try{await be(`/api/rooms/${encodeURIComponent(u.roomCode)}/seats/${encodeURIComponent(t.id)}`,{method:"PATCH",body:JSON.stringify({actorId:S.id,name:b,avatar:i})}),t.id===S.id&&(S.name=b,S.avatar=i,Ve()),G("资料已同步"),X()}catch(E){G(E.message||"保存失败")}})};d()}function Kn(){if(!He()){Re();return}const e=we(),t=`玩家${e.length+1}`,n=Ct(e.length);fe("添加玩家（扫码或代记）",`
      <div class="space-y-3">
        <button type="button" id="btn-switch-qr" class="btn-press btn-soft-brand w-full py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5">
          ${T("QrCode",14)}<span>让牌友扫码自己入座（推荐）</span>
        </button>
        <div class="text-xs text-center" style="color: var(--ink-muted)">—— 或直接添加线下代记座位 ——</div>
        <label class="block space-y-1.5">
          <span class="text-xs font-medium" style="color: var(--ink-muted)">代记玩家昵称</span>
          <input id="new-seat-name" type="text" maxlength="16" value="${t}"
            class="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold border focus:outline-none"
            style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
        </label>
      </div>
    `,`
      <button type="button" id="btn-add-cancel" class="px-3.5 py-2 rounded-xl text-xs border" style="border-color: var(--border-soft); background: var(--surface)">取消</button>
      <button type="button" id="btn-add-confirm" class="btn-press btn-brand px-5 py-2 rounded-xl text-xs font-bold">添加代记位</button>
    `),document.getElementById("btn-switch-qr").addEventListener("click",Re);const a=document.getElementById("new-seat-name"),o=async()=>{const i=a.value.trim()||t;try{await be(`/api/rooms/${encodeURIComponent(u.roomCode)}/seats`,{method:"POST",body:JSON.stringify({actorId:S.id,name:i,avatar:n})}),G(`已添加代记座位「${i}」`),X()}catch(d){G(d.message||"添加失败")}};document.getElementById("btn-add-cancel").addEventListener("click",X),document.getElementById("btn-add-confirm").addEventListener("click",o),a.addEventListener("keydown",i=>{i.key==="Enter"&&o()})}function _t(){const e=He();fe("房间与主题设置",`
      <div class="space-y-4 text-xs">
        <div class="p-3.5 rounded-2xl border space-y-2.5" style="background: var(--surface-subtle); border-color: var(--border-soft)">
          <div class="font-bold flex items-center gap-1.5">${T("Palette",14)}<span>牌桌皮肤（仅自己生效）</span></div>
          <div class="grid grid-cols-3 gap-2">
            ${Be.map(t=>`
              <button type="button" data-stheme="${t.id}" class="btn-stheme btn-press p-2.5 rounded-xl border-2 text-left space-y-1"
                style="${Se===t.id?"border-color: var(--brand); background: var(--surface)":"border-color: transparent; background: var(--surface)"}">
                <span class="w-4 h-4 rounded-full inline-block" style="background: ${t.swatch}"></span>
                <div class="font-bold">${t.name}</div>
                <div style="color: var(--ink-muted)">${t.desc}</div>
              </button>
            `).join("")}
          </div>
        </div>

        <div class="p-3.5 rounded-2xl border space-y-2" style="background: var(--surface-subtle); border-color: var(--border-soft)">
          <div class="flex items-center justify-between">
            <span class="font-bold">房间号</span>
            <span class="font-extrabold text-sm num" style="color: var(--brand)">${$(ze(u.roomCode))}</span>
          </div>
          <div class="flex items-center gap-2">
            <input id="set-room-name" type="text" maxlength="32" ${e?"":"disabled"} value="${$(u.name)}"
              class="flex-1 min-w-0 px-3 py-2 rounded-xl text-sm font-semibold border"
              style="background: var(--surface); border-color: var(--border-soft); color: var(--ink)" />
            ${e?'<button type="button" id="btn-save-rname" class="btn-press btn-brand px-3.5 py-2 rounded-xl font-bold">改名</button>':""}
          </div>
        </div>

        <div class="p-3.5 rounded-2xl border space-y-3" style="background: var(--surface-subtle); border-color: var(--border-soft)">
          <label class="flex items-center justify-between cursor-pointer">
            <span class="font-semibold">显示公池 / 锅底栏（全员同步）</span>
            <input id="opt-pot-enabled" type="checkbox" ${u.potEnabled?"checked":""} />
          </label>
          ${e?`
            <label class="flex items-center justify-between cursor-pointer pt-2.5 border-t" style="border-color: var(--border-soft)">
              <span class="font-semibold">颜色习惯：红正绿负（牌桌默认）</span>
              <input id="opt-red-pos" type="checkbox" ${u.redPositive!==!1?"checked":""} />
            </label>
            <div class="pt-2.5 border-t flex items-center justify-between gap-2" style="border-color: var(--border-soft)">
              <div>
                <div class="font-bold">开启新一轮（全体积分与锅底归零）</div>
                <div class="mt-0.5" style="color: var(--ink-muted)">当前第 ${u.epoch||1} 轮 · 保留所有座位</div>
              </div>
              <button type="button" id="btn-reset-epoch" class="btn-press px-3 py-1.5 rounded-lg font-bold shrink-0" style="background: var(--pos-red-soft); color: var(--pos-red)">清零重开</button>
            </div>
          `:""}
        </div>
      </div>
    `,""),document.querySelectorAll(".btn-stheme").forEach(t=>{t.addEventListener("click",()=>{Xe(t.dataset.stheme),q("tap"),ee(),_t()})}),document.getElementById("opt-pot-enabled").addEventListener("change",async t=>{await Ae({potEnabled:t.target.checked})}),e&&(document.getElementById("btn-save-rname").addEventListener("click",async()=>{const t=document.getElementById("set-room-name").value.trim();t&&await Ae({name:t})&&G("房间名已更新")}),document.getElementById("opt-red-pos").addEventListener("change",async t=>{await Ae({redPositive:t.target.checked})}),document.getElementById("btn-reset-epoch").addEventListener("click",async()=>{await Ae({resetEpoch:!0})&&(X(),G("已开启新一轮，全员积分已归零"))}))}function Xn(){const e=we(),t=Ge(),n=pt(e,t,_e(),tt()),a=[...e].sort((i,d)=>{var x,b;return(((x=t[d.id])==null?void 0:x.score)||0)-(((b=t[i.id])==null?void 0:b.score)||0)}),o=[`【${u.name} 积分战报】`,`房间号：${u.roomCode} | 第 ${u.epoch||1} 轮 | 共 ${_e().length} 笔给分`,"————————————"];return a.forEach((i,d)=>{var b;const x=n[i.id]?` [${n[i.id].text}]`:"";o.push(`第${d+1}名 ${i.name}${x}：${Q(((b=t[i.id])==null?void 0:b.score)||0)} 分`)}),o.join(`
`)}function er(){const e=_e();if(!e.length){G("暂无流水可导出");return}const t=[["序号","时间","出分方","收分方","分值","牌型标签"]];e.forEach((d,x)=>{(d.items||[]).forEach(b=>{t.push([x+1,xt(d.createdAt),le(b.fromId),le(b.toId),b.amount,d.tag||""])})});const n="\uFEFF"+t.map(d=>d.join(",")).join(`
`),a=new Blob([n],{type:"text/csv;charset=utf-8"}),o=URL.createObjectURL(a),i=document.createElement("a");i.href=o,i.download=`${u.name}_给分明细.csv`,document.body.appendChild(i),i.click(),document.body.removeChild(i),URL.revokeObjectURL(o),G("已导出 CSV 明细")}document.addEventListener("keydown",e=>{e.key==="Escape"&&X()});async function tr(){try{st=await be("/api/server-info")}catch{}ke?await ct(ke):ee()}tr();
