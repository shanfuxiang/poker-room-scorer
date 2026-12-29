(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))s(a);new MutationObserver(a=>{for(const l of a)if(l.type==="childList")for(const d of l.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&s(d)}).observe(document,{childList:!0,subtree:!0});function n(a){const l={};return a.integrity&&(l.integrity=a.integrity),a.referrerPolicy&&(l.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?l.credentials="include":a.crossOrigin==="anonymous"?l.credentials="omit":l.credentials="same-origin",l}function s(a){if(a.ep)return;a.ep=!0;const l=n(a);fetch(a.href,l)}})();var Xe={};(function t(e,n,s,a){var l=!!(e.Worker&&e.Blob&&e.Promise&&e.OffscreenCanvas&&e.OffscreenCanvasRenderingContext2D&&e.HTMLCanvasElement&&e.HTMLCanvasElement.prototype.transferControlToOffscreen&&e.URL&&e.URL.createObjectURL),d=typeof Path2D=="function"&&typeof DOMMatrix=="function",k=(function(){if(!e.OffscreenCanvas)return!1;try{var o=new OffscreenCanvas(1,1),r=o.getContext("2d");r.fillRect(0,0,1,1);var f=o.transferToImageBitmap();r.createPattern(f,"no-repeat")}catch{return!1}return!0})();function L(){}function w(o){var r=n.exports.Promise,f=r!==void 0?r:e.Promise;return typeof f=="function"?new f(o):(o(L,L),null)}var p=(function(o,r){return{transform:function(f){if(o)return f;if(r.has(f))return r.get(f);var m=new OffscreenCanvas(f.width,f.height),g=m.getContext("2d");return g.drawImage(f,0,0),r.set(f,m),m},clear:function(){r.clear()}}})(k,new Map),C=(function(){var o=Math.floor(16.666666666666668),r,f,m={},g=0;return typeof requestAnimationFrame=="function"&&typeof cancelAnimationFrame=="function"?(r=function($){var I=Math.random();return m[I]=requestAnimationFrame(function v(M){g===M||g+o-1<M?(g=M,delete m[I],$()):m[I]=requestAnimationFrame(v)}),I},f=function($){m[$]&&cancelAnimationFrame(m[$])}):(r=function($){return setTimeout($,o)},f=function($){return clearTimeout($)}),{frame:r,cancel:f}})(),D=(function(){var o,r,f={};function m(g){function $(I,v){g.postMessage({options:I||{},callback:v})}g.init=function(v){var M=v.transferControlToOffscreen();g.postMessage({canvas:M},[M])},g.fire=function(v,M,_){if(r)return $(v,null),r;var V=Math.random().toString(36).slice(2);return r=w(function(F){function q(Q){Q.data.callback===V&&(delete f[V],g.removeEventListener("message",q),r=null,p.clear(),_(),F())}g.addEventListener("message",q),$(v,V),f[V]=q.bind(null,{data:{callback:V}})}),r},g.reset=function(){g.postMessage({reset:!0});for(var v in f)f[v](),delete f[v]}}return function(){if(o)return o;if(!s&&l){var g=["var CONFETTI, SIZE = {}, module = {};","("+t.toString()+")(this, module, true, SIZE);","onmessage = function(msg) {","  if (msg.data.options) {","    CONFETTI(msg.data.options).then(function () {","      if (msg.data.callback) {","        postMessage({ callback: msg.data.callback });","      }","    });","  } else if (msg.data.reset) {","    CONFETTI && CONFETTI.reset();","  } else if (msg.data.resize) {","    SIZE.width = msg.data.resize.width;","    SIZE.height = msg.data.resize.height;","  } else if (msg.data.canvas) {","    SIZE.width = msg.data.canvas.width;","    SIZE.height = msg.data.canvas.height;","    CONFETTI = module.exports.create(msg.data.canvas);","  }","}"].join(`
`);try{o=new Worker(URL.createObjectURL(new Blob([g])))}catch($){return typeof console<"u"&&typeof console.warn=="function"&&console.warn("🎊 Could not load worker",$),null}m(o)}return o}})(),N={particleCount:50,angle:90,spread:45,startVelocity:45,decay:.9,gravity:1,drift:0,ticks:200,x:.5,y:.5,shapes:["square","circle"],zIndex:100,colors:["#26ccff","#a25afd","#ff5e7e","#88ff5a","#fcff42","#ffa62d","#ff36ff"],disableForReducedMotion:!1,scalar:1};function i(o,r){return r?r(o):o}function j(o){return o!=null}function E(o,r,f){return i(o&&j(o[r])?o[r]:N[r],f)}function y(o){return o<0?0:Math.floor(o)}function P(o,r){return Math.floor(Math.random()*(r-o))+o}function R(o){return parseInt(o,16)}function O(o){return o.map(u)}function u(o){var r=String(o).replace(/[^0-9a-f]/gi,"");return r.length<6&&(r=r[0]+r[0]+r[1]+r[1]+r[2]+r[2]),{r:R(r.substring(0,2)),g:R(r.substring(2,4)),b:R(r.substring(4,6))}}function A(o){var r=E(o,"origin",Object);return r.x=E(r,"x",Number),r.y=E(r,"y",Number),r}function se(o){o.width=document.documentElement.clientWidth,o.height=document.documentElement.clientHeight}function le(o){var r=o.getBoundingClientRect();o.width=r.width,o.height=r.height}function U(o){var r=document.createElement("canvas");return r.style.position="fixed",r.style.top="0px",r.style.left="0px",r.style.pointerEvents="none",r.style.zIndex=o,r}function re(o,r,f,m,g,$,I,v,M){o.save(),o.translate(r,f),o.rotate($),o.scale(m,g),o.arc(0,0,1,I,v,M),o.restore()}function Be(o){var r=o.angle*(Math.PI/180),f=o.spread*(Math.PI/180);return{x:o.x,y:o.y,wobble:Math.random()*10,wobbleSpeed:Math.min(.11,Math.random()*.1+.05),velocity:o.startVelocity*.5+Math.random()*o.startVelocity,angle2D:-r+(.5*f-Math.random()*f),tiltAngle:(Math.random()*(.75-.25)+.25)*Math.PI,color:o.color,shape:o.shape,tick:0,totalTicks:o.ticks,decay:o.decay,drift:o.drift,random:Math.random()+2,tiltSin:0,tiltCos:0,wobbleX:0,wobbleY:0,gravity:o.gravity*3,ovalScalar:.6,scalar:o.scalar,flat:o.flat}}function xe(o,r){r.x+=Math.cos(r.angle2D)*r.velocity+r.drift,r.y+=Math.sin(r.angle2D)*r.velocity+r.gravity,r.velocity*=r.decay,r.flat?(r.wobble=0,r.wobbleX=r.x+10*r.scalar,r.wobbleY=r.y+10*r.scalar,r.tiltSin=0,r.tiltCos=0,r.random=1):(r.wobble+=r.wobbleSpeed,r.wobbleX=r.x+10*r.scalar*Math.cos(r.wobble),r.wobbleY=r.y+10*r.scalar*Math.sin(r.wobble),r.tiltAngle+=.1,r.tiltSin=Math.sin(r.tiltAngle),r.tiltCos=Math.cos(r.tiltAngle),r.random=Math.random()+2);var f=r.tick++/r.totalTicks,m=r.x+r.random*r.tiltCos,g=r.y+r.random*r.tiltSin,$=r.wobbleX+r.random*r.tiltCos,I=r.wobbleY+r.random*r.tiltSin;if(o.fillStyle="rgba("+r.color.r+", "+r.color.g+", "+r.color.b+", "+(1-f)+")",o.beginPath(),d&&r.shape.type==="path"&&typeof r.shape.path=="string"&&Array.isArray(r.shape.matrix))o.fill(Ge(r.shape.path,r.shape.matrix,r.x,r.y,Math.abs($-m)*.1,Math.abs(I-g)*.1,Math.PI/10*r.wobble));else if(r.shape.type==="bitmap"){var v=Math.PI/10*r.wobble,M=Math.abs($-m)*.1,_=Math.abs(I-g)*.1,V=r.shape.bitmap.width*r.scalar,F=r.shape.bitmap.height*r.scalar,q=new DOMMatrix([Math.cos(v)*M,Math.sin(v)*M,-Math.sin(v)*_,Math.cos(v)*_,r.x,r.y]);q.multiplySelf(new DOMMatrix(r.shape.matrix));var Q=o.createPattern(p.transform(r.shape.bitmap),"no-repeat");Q.setTransform(q),o.globalAlpha=1-f,o.fillStyle=Q,o.fillRect(r.x-V/2,r.y-F/2,V,F),o.globalAlpha=1}else if(r.shape==="circle")o.ellipse?o.ellipse(r.x,r.y,Math.abs($-m)*r.ovalScalar,Math.abs(I-g)*r.ovalScalar,Math.PI/10*r.wobble,0,2*Math.PI):re(o,r.x,r.y,Math.abs($-m)*r.ovalScalar,Math.abs(I-g)*r.ovalScalar,Math.PI/10*r.wobble,0,2*Math.PI);else if(r.shape==="star")for(var T=Math.PI/2*3,K=4*r.scalar,ne=8*r.scalar,oe=r.x,ue=r.y,he=5,de=Math.PI/he;he--;)oe=r.x+Math.cos(T)*ne,ue=r.y+Math.sin(T)*ne,o.lineTo(oe,ue),T+=de,oe=r.x+Math.cos(T)*K,ue=r.y+Math.sin(T)*K,o.lineTo(oe,ue),T+=de;else o.moveTo(Math.floor(r.x),Math.floor(r.y)),o.lineTo(Math.floor(r.wobbleX),Math.floor(g)),o.lineTo(Math.floor($),Math.floor(I)),o.lineTo(Math.floor(m),Math.floor(r.wobbleY));return o.closePath(),o.fill(),r.tick<r.totalTicks}function Ae(o,r,f,m,g){var $=r.slice(),I=o.getContext("2d"),v,M,_=w(function(V){function F(){v=M=null,I.clearRect(0,0,m.width,m.height),p.clear(),g(),V()}function q(){s&&!(m.width===a.width&&m.height===a.height)&&(m.width=o.width=a.width,m.height=o.height=a.height),!m.width&&!m.height&&(f(o),m.width=o.width,m.height=o.height),I.clearRect(0,0,m.width,m.height),$=$.filter(function(Q){return xe(I,Q)}),$.length?v=C.frame(q):F()}v=C.frame(q),M=F});return{addFettis:function(V){return $=$.concat(V),_},canvas:o,promise:_,reset:function(){v&&C.cancel(v),M&&M()}}}function Ee(o,r){var f=!o,m=!!E(r||{},"resize"),g=!1,$=E(r,"disableForReducedMotion",Boolean),I=l&&!!E(r||{},"useWorker"),v=I?D():null,M=f?se:le,_=o&&v?!!o.__confetti_initialized:!1,V=typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion)").matches,F;function q(T,K,ne){for(var oe=E(T,"particleCount",y),ue=E(T,"angle",Number),he=E(T,"spread",Number),de=E(T,"startVelocity",Number),wt=E(T,"decay",Number),$t=E(T,"gravity",Number),Et=E(T,"drift",Number),at=E(T,"colors",O),It=E(T,"ticks",Number),st=E(T,"shapes"),Mt=E(T,"scalar"),Ct=!!E(T,"flat"),lt=A(T),dt=oe,Je=[],St=o.width*lt.x,Lt=o.height*lt.y;dt--;)Je.push(Be({x:St,y:Lt,angle:ue,spread:he,startVelocity:de,color:at[dt%at.length],shape:st[P(0,st.length)],ticks:It,decay:wt,gravity:$t,drift:Et,scalar:Mt,flat:Ct}));return F?F.addFettis(Je):(F=Ae(o,Je,M,K,ne),F.promise)}function Q(T){var K=$||E(T,"disableForReducedMotion",Boolean),ne=E(T,"zIndex",Number);if(K&&V)return w(function(de){de()});f&&F?o=F.canvas:f&&!o&&(o=U(ne),document.body.appendChild(o)),m&&!_&&M(o);var oe={width:o.width,height:o.height};v&&!_&&v.init(o),_=!0,v&&(o.__confetti_initialized=!0);function ue(){if(v){var de={getBoundingClientRect:function(){if(!f)return o.getBoundingClientRect()}};M(de),v.postMessage({resize:{width:de.width,height:de.height}});return}oe.width=oe.height=null}function he(){F=null,m&&(g=!1,e.removeEventListener("resize",ue)),f&&o&&(document.body.contains(o)&&document.body.removeChild(o),o=null,_=!1)}return m&&!g&&(g=!0,e.addEventListener("resize",ue,!1)),v?v.fire(T,oe,he):q(T,oe,he)}return Q.reset=function(){v&&v.reset(),F&&F.reset()},Q}var Ie;function je(){return Ie||(Ie=Ee(null,{useWorker:!0,resize:!0})),Ie}function Ge(o,r,f,m,g,$,I){var v=new Path2D(o),M=new Path2D;M.addPath(v,new DOMMatrix(r));var _=new Path2D;return _.addPath(M,new DOMMatrix([Math.cos(I)*g,Math.sin(I)*g,-Math.sin(I)*$,Math.cos(I)*$,f,m])),_}function h(o){if(!d)throw new Error("path confetti are not supported in this browser");var r,f;typeof o=="string"?r=o:(r=o.path,f=o.matrix);var m=new Path2D(r),g=document.createElement("canvas"),$=g.getContext("2d");if(!f){for(var I=1e3,v=I,M=I,_=0,V=0,F,q,Q=0;Q<I;Q+=2)for(var T=0;T<I;T+=2)$.isPointInPath(m,Q,T,"nonzero")&&(v=Math.min(v,Q),M=Math.min(M,T),_=Math.max(_,Q),V=Math.max(V,T));F=_-v,q=V-M;var K=10,ne=Math.min(K/F,K/q);f=[ne,0,0,ne,-Math.round(F/2+v)*ne,-Math.round(q/2+M)*ne]}return{type:"path",path:r,matrix:f}}function W(o){var r,f=1,m="#000000",g='"Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji", "EmojiOne Color", "Android Emoji", "Twemoji Mozilla", "system emoji", sans-serif';typeof o=="string"?r=o:(r=o.text,f="scalar"in o?o.scalar:f,g="fontFamily"in o?o.fontFamily:g,m="color"in o?o.color:m);var $=10*f,I=""+$+"px "+g,v=new OffscreenCanvas($,$),M=v.getContext("2d");M.font=I;var _=M.measureText(r),V=Math.ceil(_.actualBoundingBoxRight+_.actualBoundingBoxLeft),F=Math.ceil(_.actualBoundingBoxAscent+_.actualBoundingBoxDescent),q=2,Q=_.actualBoundingBoxLeft+q,T=_.actualBoundingBoxAscent+q;V+=q+q,F+=q+q,v=new OffscreenCanvas(V,F),M=v.getContext("2d"),M.font=I,M.fillStyle=m,M.fillText(r,Q,T);var K=1/f;return{type:"bitmap",bitmap:v.transferToImageBitmap(),matrix:[K,0,0,K,-V*K/2,-F*K/2]}}n.exports=function(){return je().apply(this,arguments)},n.exports.reset=function(){je().reset()},n.exports.create=Ee,n.exports.shapeFromPath=h,n.exports.shapeFromText=W})((function(){return typeof window<"u"?window:typeof self<"u"?self:this||{}})(),Xe,!1);const Tt=Xe.exports;Xe.exports.create;const me=[{id:"bunny",label:"软萌兔",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#bfdbfe"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg1)"/><ellipse cx="23.5" cy="18" rx="5.2" ry="12.5" fill="#ffffff" stroke="#334155" stroke-width="2"/><ellipse cx="40.5" cy="18" rx="5.2" ry="12.5" fill="#ffffff" stroke="#334155" stroke-width="2"/><ellipse cx="23.5" cy="18.5" rx="2.4" ry="7.2" fill="#fbcfe8"/><ellipse cx="40.5" cy="18.5" rx="2.4" ry="7.2" fill="#fbcfe8"/><circle cx="32" cy="37" r="15.5" fill="#ffffff" stroke="#334155" stroke-width="2"/><circle cx="26.5" cy="35" r="2.3" fill="#0f172a"/><circle cx="37.5" cy="35" r="2.3" fill="#0f172a"/><circle cx="27.3" cy="34.2" r="0.8" fill="#fff"/><circle cx="38.3" cy="34.2" r="0.8" fill="#fff"/><ellipse cx="22" cy="39.5" rx="3" ry="1.8" fill="#fda4af" opacity="0.75"/><ellipse cx="42" cy="39.5" rx="3" ry="1.8" fill="#fda4af" opacity="0.75"/><path d="M29.2 39.5 Q32 42 34.8 39.5" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round"/><circle cx="47" cy="51.5" r="8.5" fill="#fde047" stroke="#334155" stroke-width="1.8"/><circle cx="44.5" cy="50" r="1.3" fill="#0f172a"/><circle cx="49.5" cy="50" r="1.3" fill="#0f172a"/><path d="M46 52.5 l1 1.6 l1-1.6" fill="#f97316"/></svg>'},{id:"boss",label:"牌神哥",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="100%" stop-color="#fde68a"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg2)"/><path d="M12 60 C12 46 21 41 32 41 C43 41 52 46 52 60" fill="#1e293b"/><path d="M26.5 41 L32 54 L37.5 41" fill="#ffffff"/><path d="M30 43 L32 53 L34 43 Z" fill="#dc2626"/><circle cx="32" cy="27" r="13.5" fill="#fed7aa" stroke="#78350f" stroke-width="1.8"/><path d="M18.5 24 C19.5 12.5 44.5 12.5 45.5 24 C40 18.5 24 18.5 18.5 24 Z" fill="#0f172a"/><rect x="20.5" y="23" width="9.5" height="6" rx="2.4" fill="#0f172a"/><rect x="34" y="23" width="9.5" height="6" rx="2.4" fill="#0f172a"/><line x1="30" y1="25.5" x2="34" y2="25.5" stroke="#0f172a" stroke-width="2"/><path d="M22.5 24.8 L25.5 24.8" stroke="#94a3b8" stroke-width="1.2" stroke-linecap="round"/><path d="M36 24.8 L39 24.8" stroke="#94a3b8" stroke-width="1.2" stroke-linecap="round"/><path d="M27.8 33.8 Q32 36.8 36.2 33.8" fill="none" stroke="#78350f" stroke-width="2" stroke-linecap="round"/></svg>'},{id:"shiba",label:"招财柴",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffedd5"/><stop offset="100%" stop-color="#fed7aa"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg3)"/><polygon points="15,28 20,10 30,22" fill="#f59e0b" stroke="#78350f" stroke-width="1.8" stroke-linejoin="round"/><polygon points="49,28 44,10 34,22" fill="#f59e0b" stroke="#78350f" stroke-width="1.8" stroke-linejoin="round"/><circle cx="32" cy="36.5" r="16.5" fill="#f59e0b" stroke="#78350f" stroke-width="1.8"/><ellipse cx="32" cy="42" rx="12.5" ry="10.5" fill="#fffbeb"/><circle cx="25.5" cy="33" r="2.3" fill="#0f172a"/><circle cx="38.5" cy="33" r="2.3" fill="#0f172a"/><circle cx="26.2" cy="32.2" r="0.8" fill="#fff"/><circle cx="39.2" cy="32.2" r="0.8" fill="#fff"/><ellipse cx="25.5" cy="28.5" rx="2.3" ry="1.3" fill="#fffbeb"/><ellipse cx="38.5" cy="28.5" rx="2.3" ry="1.3" fill="#fffbeb"/><ellipse cx="32" cy="38.5" rx="3" ry="2.2" fill="#0f172a"/><path d="M28.5 42.5 Q32 45.5 35.5 42.5" fill="none" stroke="#78350f" stroke-width="1.9" stroke-linecap="round"/></svg>'},{id:"cat",label:"布偶猫",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fce7f3"/><stop offset="100%" stop-color="#fbcfe8"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg4)"/><polygon points="16,30 20,12 31,23" fill="#ffffff" stroke="#831843" stroke-width="1.9" stroke-linejoin="round"/><polygon points="48,30 44,12 33,23" fill="#ffffff" stroke="#831843" stroke-width="1.9" stroke-linejoin="round"/><polygon points="19.5,26.5 21.5,16.5 28,23" fill="#f9a8d4"/><polygon points="44.5,26.5 42.5,16.5 36,23" fill="#f9a8d4"/><circle cx="32" cy="37.5" r="15.5" fill="#ffffff" stroke="#831843" stroke-width="1.9"/><circle cx="26" cy="35.5" r="2.5" fill="#0284c7"/><circle cx="38" cy="35.5" r="2.5" fill="#0284c7"/><circle cx="26.8" cy="34.6" r="0.9" fill="#fff"/><circle cx="38.8" cy="34.6" r="0.9" fill="#fff"/><ellipse cx="21.5" cy="40" rx="2.8" ry="1.7" fill="#f472b6" opacity="0.65"/><ellipse cx="42.5" cy="40" rx="2.8" ry="1.7" fill="#f472b6" opacity="0.65"/><path d="M29 40 Q32 42.8 35 40" fill="none" stroke="#831843" stroke-width="1.9" stroke-linecap="round"/></svg>'},{id:"panda",label:"滚滚",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#dcfce7"/><stop offset="100%" stop-color="#bbf7d0"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg5)"/><circle cx="18.5" cy="21" r="7" fill="#1e293b"/><circle cx="45.5" cy="21" r="7" fill="#1e293b"/><circle cx="32" cy="36" r="16" fill="#ffffff" stroke="#1e293b" stroke-width="2"/><ellipse cx="25" cy="35" rx="4.5" ry="5.5" transform="rotate(-15 25 35)" fill="#1e293b"/><ellipse cx="39" cy="35" rx="4.5" ry="5.5" transform="rotate(15 39 35)" fill="#1e293b"/><circle cx="25.5" cy="34" r="1.7" fill="#ffffff"/><circle cx="38.5" cy="34" r="1.7" fill="#ffffff"/><ellipse cx="32" cy="40.5" rx="2.6" ry="1.8" fill="#1e293b"/><path d="M29 43.5 Q32 46 35 43.5" fill="none" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round"/></svg>'},{id:"fox",label:"灵狐",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg6" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ede9fe"/><stop offset="100%" stop-color="#ddd6fe"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg6)"/><polygon points="15,30 20,12 31,24" fill="#ea580c" stroke="#7c2d12" stroke-width="1.9" stroke-linejoin="round"/><polygon points="49,30 44,12 33,24" fill="#ea580c" stroke="#7c2d12" stroke-width="1.9" stroke-linejoin="round"/><ellipse cx="32" cy="37.5" rx="17" ry="14" fill="#ea580c" stroke="#7c2d12" stroke-width="1.9"/><path d="M16 39.5 Q24 35.5 32 49.5 Q40 35.5 48 39.5 Q44 51.5 32 51.5 Q20 51.5 16 39.5 Z" fill="#ffffff"/><circle cx="25.5" cy="34.5" r="2.2" fill="#0f172a"/><circle cx="38.5" cy="34.5" r="2.2" fill="#0f172a"/><circle cx="32" cy="43.5" r="2.5" fill="#0f172a"/></svg>'},{id:"spade",label:"黑桃A",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg7" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0e7ff"/><stop offset="100%" stop-color="#c7d2fe"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg7)"/><rect x="15" y="10" width="34" height="44" rx="6" fill="#ffffff" stroke="#312e81" stroke-width="2"/><text x="21" y="22" font-size="12" font-weight="bold" fill="#1e1b4b">A</text><text x="32" y="42" text-anchor="middle" font-size="22" fill="#1e1b4b">♠</text></svg>'},{id:"heart",label:"红桃A",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg8" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffe4e6"/><stop offset="100%" stop-color="#fecdd3"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg8)"/><rect x="15" y="10" width="34" height="44" rx="6" fill="#ffffff" stroke="#9f1239" stroke-width="2"/><text x="21" y="22" font-size="12" font-weight="bold" fill="#e11d48">A</text><text x="32" y="42" text-anchor="middle" font-size="22" fill="#e11d48">♥</text></svg>'}];function ve(t){return(me.find(e=>e.id===t)||me[0]).svg}function ut(t){return me[Math.abs(t)%me.length].id}/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bt=[["path",{d:"M8 3 4 7l4 4"}],["path",{d:"M4 7h16"}],["path",{d:"m16 21 4-4-4-4"}],["path",{d:"M20 17H4"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const At=[["path",{d:"m9 18 6-6-6-6"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jt=[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rt=[["path",{d:"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"}],["path",{d:"M5 21h14"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pt=[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["polyline",{points:"7 10 12 15 17 10"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ot=[["path",{d:"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _t=[["path",{d:"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"}],["path",{d:"M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66"}],["path",{d:"m18 15-2-2"}],["path",{d:"m15 18-2-2"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nt=[["path",{d:"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}],["path",{d:"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ft=[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ht=[["path",{d:"M10 12h11"}],["path",{d:"M10 18h11"}],["path",{d:"M10 6h11"}],["path",{d:"M4 10h2"}],["path",{d:"M4 6h1v4"}],["path",{d:"M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ut=[["circle",{cx:"13.5",cy:"6.5",r:".5",fill:"currentColor"}],["circle",{cx:"17.5",cy:"10.5",r:".5",fill:"currentColor"}],["circle",{cx:"8.5",cy:"7.5",r:".5",fill:"currentColor"}],["circle",{cx:"6.5",cy:"12.5",r:".5",fill:"currentColor"}],["path",{d:"M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vt=[["rect",{width:"5",height:"5",x:"3",y:"3",rx:"1"}],["rect",{width:"5",height:"5",x:"16",y:"3",rx:"1"}],["rect",{width:"5",height:"5",x:"3",y:"16",rx:"1"}],["path",{d:"M21 16h-3a2 2 0 0 0-2 2v3"}],["path",{d:"M21 21v.01"}],["path",{d:"M12 7v3a2 2 0 0 1-2 2H7"}],["path",{d:"M3 12h.01"}],["path",{d:"M12 3h.01"}],["path",{d:"M12 16v.01"}],["path",{d:"M16 12h1"}],["path",{d:"M21 12v.01"}],["path",{d:"M12 21v-1"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qt=[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zt=[["path",{d:"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"}],["path",{d:"m21.854 2.147-10.94 10.939"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dt=[["line",{x1:"21",x2:"14",y1:"4",y2:"4"}],["line",{x1:"10",x2:"3",y1:"4",y2:"4"}],["line",{x1:"21",x2:"12",y1:"12",y2:"12"}],["line",{x1:"8",x2:"3",y1:"12",y2:"12"}],["line",{x1:"21",x2:"16",y1:"20",y2:"20"}],["line",{x1:"12",x2:"3",y1:"20",y2:"20"}],["line",{x1:"14",x2:"14",y1:"2",y2:"6"}],["line",{x1:"8",x2:"8",y1:"10",y2:"14"}],["line",{x1:"16",x2:"16",y1:"18",y2:"22"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gt=[["path",{d:"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"}],["path",{d:"M20 3v4"}],["path",{d:"M22 5h-4"}],["path",{d:"M4 17v2"}],["path",{d:"M5 18H3"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jt=[["polyline",{points:"22 7 13.5 15.5 8.5 10.5 2 17"}],["polyline",{points:"16 7 22 7 22 13"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qt=[["path",{d:"M6 9H4.5a2.5 2.5 0 0 1 0-5H6"}],["path",{d:"M18 9h1.5a2.5 2.5 0 0 0 0-5H18"}],["path",{d:"M4 22h16"}],["path",{d:"M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"}],["path",{d:"M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"}],["path",{d:"M18 2H6v7a6 6 0 0 0 12 0V2Z"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wt=[["path",{d:"M11.5 15H7a4 4 0 0 0-4 4v2"}],["path",{d:"M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"}],["circle",{cx:"10",cy:"7",r:"4"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zt=[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}],["circle",{cx:"9",cy:"7",r:"4"}],["line",{x1:"19",x2:"19",y1:"8",y2:"14"}],["line",{x1:"22",x2:"16",y1:"11",y2:"11"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kt=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["path",{d:"M16 9a5 5 0 0 1 0 6"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yt=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["line",{x1:"22",x2:"16",y1:"9",y2:"15"}],["line",{x1:"16",x2:"22",y1:"9",y2:"15"}]];/**
 * @license lucide v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xt=[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]],er={Home:Nt,QrCode:Vt,SlidersHorizontal:Dt,UserPlus:Zt,UserPen:Wt,Volume2:Kt,VolumeX:Yt,Crown:Rt,ArrowLeftRight:Bt,Sparkles:Gt,ListOrdered:Ht,TrendingUp:Jt,Trophy:Qt,Flame:Ot,HeartHandshake:_t,RotateCcw:qt,Copy:jt,Download:Pt,Palette:Ut,ChevronRight:At,Send:zt,Layers:Ft,X:Xt};function S(t,e=16,n="",s=2){const a=er[t];if(!Array.isArray(a))return"";const l=a.map(([d,k])=>{const L=Object.entries(k||{}).map(([w,p])=>`${w}="${String(p)}"`).join(" ");return`<${d} ${L}></${d}>`}).join("");return`<svg xmlns="http://www.w3.org/2000/svg" width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${s}" stroke-linecap="round" stroke-linejoin="round" class="inline-block shrink-0 ${n}" aria-hidden="true">${l}</svg>`}const Qe="poker_cn_profile_v1",ft="poker_cn_recent_rooms_v1",pt="poker_cn_theme_v1",Me=[{id:"indigo",name:"典雅蓝韵",swatch:"#3b38c2",desc:"经典清爽"},{id:"jade",name:"翡翠牌桌",swatch:"#0e6f56",desc:"牌室质感"},{id:"dark",name:"暗夜黑金",swatch:"#d4a64a",desc:"夜战护眼"}],bt=["炸弹","春天","双上","关门","翻倍","单下","买马","清一色"],tr=new Set(["炸弹","春天","双上","清一色"]),Ve=["var(--chart-1)","var(--chart-2)","var(--chart-3)","var(--chart-4)","var(--chart-5)","var(--chart-6)"];function et(t){try{return localStorage.getItem(t)}catch{return null}}function qe(t,e){try{localStorage.setItem(t,e)}catch{}}let ke=et(pt)||"indigo";function ze(t){ke=Me.some(e=>e.id===t)?t:"indigo",document.documentElement.setAttribute("data-theme",ke),qe(pt,ke)}ze(ke);function rr(){const t=et(Qe);if(t)try{const n=JSON.parse(t);if(n&&n.id)return n}catch{}const e={id:"p_"+Date.now().toString(36)+"_"+Math.random().toString(36).slice(2,7),name:"",avatar:ut(Math.floor(Math.random()*me.length))};return qe(Qe,JSON.stringify(e)),e}function Ne(){qe(Qe,JSON.stringify(b))}function nr(){const t=et(ft);if(!t)return[];try{const e=JSON.parse(t);return Array.isArray(e)?e:[]}catch{return[]}}function Fe(t){!t||!t.roomCode||(pe=pe.filter(e=>e.roomCode!==t.roomCode),pe.unshift({roomCode:t.roomCode,name:t.name,seatsCount:(t.seats||[]).length,updatedAt:Date.now()}),pe=pe.slice(0,10),qe(ft,JSON.stringify(pe)))}const b=rr();let pe=nr(),We={lanOrigin:null,port:null},ie=or(),c=null,Y=ie?"loading_room":"lobby",ge=null,Ce=!1,Ze=null,_e=null,be=!0,Ke={},Re="log",Se=null,it=null,ae=!1;function or(){const e=(new URLSearchParams(window.location.search).get("room")||"").trim();return/^[0-9]{6,10}$/.test(e)?e:null}function tt(t){const e=new URL(window.location.href);t?e.searchParams.set("room",t):e.searchParams.delete("room"),window.history.replaceState({},"",e.toString()),ie=t}function ar(t){const e=window.location;return`${(e.hostname==="localhost"||e.hostname==="127.0.0.1")&&We.lanOrigin?We.lanOrigin:e.origin}/?room=${encodeURIComponent(t)}`}function He(t){const e=String(t||"");return e.length===8?`${e.slice(0,4)} ${e.slice(4)}`:e}function B(t){return Math.round((Number(t)||0)*100)/100}function z(t){const e=B(t);return e>0?"+"+e:e<0?String(e):"0"}function x(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function rt(t){const e=new Date(t);return`${String(e.getHours()).padStart(2,"0")}:${String(e.getMinutes()).padStart(2,"0")}`}function Z(t){const e=B(t);return e===0?"var(--ink-muted)":(c?c.redPositive!==!1:!0)?e>0?"var(--pos-red)":"var(--neg-green)":e>0?"var(--neg-green)":"var(--pos-red)"}function ce(){return(c==null?void 0:c.seats)||[]}function $e(){return(c==null?void 0:c.transfers)||[]}function we(t){return ce().find(e=>e.id===t)}function ee(t){const e=we(t);return e?e.name:"已离座"}function Te(){return!!(c&&c.hostId===b.id)}async function te(t,e={}){const n=await fetch(t,{headers:{"Content-Type":"application/json",...e.headers||{}},...e}),s=await n.json().catch(()=>({}));if(!n.ok)throw new Error(s.error||`请求失败 (${n.status})`);return s}function sr(t,e){try{const n=e[b.id]||0,s=(t==null?void 0:t.tag)&&tr.has(t.tag);(n>=15||s)&&Tt({particleCount:s?65:42,spread:62,startVelocity:32,origin:{y:.72},colors:["#f59e0b","#e5423b","#3b38c2","#10b981","#fde047"],disableForReducedMotion:!0})}catch{}}let fe=null;function G(t){if(be)try{const e=window.AudioContext||window.webkitAudioContext;if(!e)return;fe||(fe=new e),fe.state==="suspended"&&fe.resume();const n=fe.currentTime,s=fe.createOscillator(),a=fe.createGain();s.connect(a),a.connect(fe.destination),t==="give"?(s.type="triangle",s.frequency.setValueAtTime(587.3,n),s.frequency.exponentialRampToValueAtTime(987.7,n+.09),a.gain.setValueAtTime(.08,n),a.gain.exponentialRampToValueAtTime(.001,n+.16),s.start(n),s.stop(n+.16)):t==="tap"?(s.type="sine",s.frequency.setValueAtTime(740,n),a.gain.setValueAtTime(.022,n),a.gain.exponentialRampToValueAtTime(.001,n+.032),s.start(n),s.stop(n+.032)):(s.type="sine",s.frequency.setValueAtTime(420,n),s.frequency.exponentialRampToValueAtTime(260,n+.09),a.gain.setValueAtTime(.06,n),a.gain.exponentialRampToValueAtTime(.001,n+.12),s.start(n),s.stop(n+.12))}catch{}}function Oe(t){if(be){G("give");try{if("speechSynthesis"in window){window.speechSynthesis.cancel();const e=new SpeechSynthesisUtterance(t);e.lang="zh-CN",e.rate=1.08,e.volume=.95,window.speechSynthesis.speak(e)}}catch{}}}function lr(t){const e=(t==null?void 0:t.items)||[];if(e.length)if(e.length===1){const n=e[0];Oe(`${ee(n.fromId)} 给 ${ee(n.toId)} ${n.amount} 分`)}else{const n=B(e.reduce((l,d)=>l+Number(d.amount||0),0)),s=e.every(l=>l.fromId===e[0].fromId),a=e.every(l=>l.toId===e[0].toId);Oe(s?`${ee(e[0].fromId)} 批量给分，共 ${n} 分`:a?`${ee(e[0].toId)} 收分，共 ${n} 分`:`已记录 ${e.length} 笔给分`)}}function De(){const t={};for(const e of ce())t[e.id]=0;for(const e of $e())for(const n of e.items||[])t[n.fromId]===void 0&&(t[n.fromId]=0),t[n.toId]===void 0&&(t[n.toId]=0),t[n.fromId]=B(t[n.fromId]-Number(n.amount||0)),t[n.toId]=B(t[n.toId]+Number(n.amount||0));return t}function mt(){const t=De(),e={};for(const n of ce())e[n.id]={score:B(t[n.id]||0),inCount:0,outCount:0,maxIn:0,streak:0,bestStreak:0,lastDelta:null};for(const n of $e()){const s={};for(const a of n.items||[])s[a.fromId]=B((s[a.fromId]||0)-Number(a.amount||0)),s[a.toId]=B((s[a.toId]||0)+Number(a.amount||0));for(const[a,l]of Object.entries(s)){const d=e[a];d&&(d.lastDelta=l,l>0?(d.inCount++,l>d.maxIn&&(d.maxIn=l),d.streak=d.streak>0?d.streak+1:1,d.streak>d.bestStreak&&(d.bestStreak=d.streak)):l<0&&(d.outCount++,d.streak=d.streak<0?d.streak-1:-1))}}return e}function dr(){const t={};for(const n of ce())t[n.id]=0;const e=[{...t}];for(const n of $e()){for(const s of n.items||[])t[s.fromId]!==void 0&&(t[s.fromId]=B(t[s.fromId]-Number(s.amount||0))),t[s.toId]!==void 0&&(t[s.toId]=B(t[s.toId]+Number(s.amount||0)));e.push({...t})}return e}function ir(t){if(!t.length)return"";if(t.length===1)return`M ${t[0][0].toFixed(1)} ${t[0][1].toFixed(1)}`;if(t.length===2)return`M ${t[0][0].toFixed(1)} ${t[0][1].toFixed(1)} L ${t[1][0].toFixed(1)} ${t[1][1].toFixed(1)}`;let e=`M ${t[0][0].toFixed(1)} ${t[0][1].toFixed(1)}`;for(let n=0;n<t.length-1;n++){const s=t[Math.max(0,n-1)],a=t[n],l=t[n+1],d=t[Math.min(t.length-1,n+2)],k=a[0]+(l[0]-s[0])/6,L=a[1]+(l[1]-s[1])/6,w=l[0]-(d[0]-a[0])/6,p=l[1]-(d[1]-a[1])/6;e+=` C ${k.toFixed(1)} ${L.toFixed(1)}, ${w.toFixed(1)} ${p.toFixed(1)}, ${l[0].toFixed(1)} ${l[1].toFixed(1)}`}return e}function vt(){if(clearTimeout(Ze),clearInterval(_e),Ze=null,_e=null,Ce=!1,ge){try{ge.onclose=null,ge.close()}catch{}ge=null}}function Ue(t){if(vt(),!t)return;const n=`${window.location.protocol==="https:"?"wss:":"ws:"}//${window.location.host}/ws?room=${encodeURIComponent(t)}&playerId=${encodeURIComponent(b.id)}`,s=new WebSocket(n);ge=s,s.onopen=()=>{Ce=!0,J(),_e=setInterval(()=>{if(s.readyState===1)try{s.send(JSON.stringify({type:"ping"}))}catch{}},2e4)},s.onmessage=a=>{try{const l=JSON.parse(a.data);if(l.type==="room_state"&&l.room)c=l.room,Fe(c),J();else if(l.type==="transfer_added"&&l.room){c=l.room,Fe(c);const d=l.transfer;if(d&&d.items){const k={};for(const L of d.items)k[L.fromId]=B((k[L.fromId]||0)-Number(L.amount||0)),k[L.toId]=B((k[L.toId]||0)+Number(L.amount||0));Ke=k,lr(d),sr(d,k),setTimeout(()=>{Ke={}},1750)}Se=null,J()}else l.type==="presence"&&c&&(c.onlineIds=l.onlineIds||[],J())}catch{}},s.onclose=()=>{Ce=!1,clearInterval(_e),_e=null,Y==="room"&&ie===t&&(J(),Ze=setTimeout(()=>{Y==="room"&&ie===t&&Ue(t)},2e3))}}document.addEventListener("visibilitychange",()=>{document.visibilityState==="visible"&&Y==="room"&&ie&&(!ge||ge.readyState!==1)&&Ue(ie)});async function cr(t,e){if(!ae){ae=!0,J();try{b.name=t.trim().slice(0,16)||"房主",b.avatar=e||b.avatar,Ne(),c=(await te("/api/rooms",{method:"POST",body:JSON.stringify({playerId:b.id,playerName:b.name,avatar:b.avatar})})).room,Fe(c),tt(c.roomCode),Y="room",Ue(c.roomCode),J(),Le()}catch(n){H(n.message||"创建房间失败")}finally{ae=!1,J()}}}async function Ye(t){Y="loading_room",tt(t),J();try{c=(await te(`/api/rooms/${encodeURIComponent(t)}`)).room,(c.seats||[]).some(s=>s.id===b.id)?(Fe(c),Y="room",Ue(t)):Y="invite_join",J()}catch{c=null,Y="not_found",J()}}async function ur(t,e,n){var s;if(!ae){ae=!0,J();try{b.name=e.trim().slice(0,16)||`玩家${(((s=c==null?void 0:c.seats)==null?void 0:s.length)||0)+1}`,b.avatar=n||b.avatar,Ne(),c=(await te(`/api/rooms/${encodeURIComponent(t)}/join`,{method:"POST",body:JSON.stringify({playerId:b.id,playerName:b.name,avatar:b.avatar})})).room,Fe(c),Y="room",Ue(t),H(`已入座 ${c.name}`)}catch(a){H(a.message||"加入房间失败")}finally{ae=!1,J()}}}function nt(){vt(),c=null,tt(null),Y="lobby",J()}async function yt(t,e){if(!c)return!1;try{return await te(`/api/rooms/${encodeURIComponent(c.roomCode)}/transfers`,{method:"POST",body:JSON.stringify({createdBy:b.id,items:t,tag:e})}),!0}catch(n){return H(n.message||"给分失败"),!1}}async function xt(t){if(!(!c||!t))try{await te(`/api/rooms/${encodeURIComponent(c.roomCode)}/transfers/${encodeURIComponent(t)}?actorId=${encodeURIComponent(b.id)}`,{method:"DELETE"}),G("undo"),H("已撤回该笔给分")}catch(e){H(e.message||"撤回失败")}}function ht(){const t=Me.findIndex(n=>n.id===ke),e=Me[(t+1)%Me.length];ze(e.id),G("tap"),H(`已切换皮肤：${e.name}`),J()}function ot(){if(document.getElementById("overlay"))return;const t=document.createElement("div");t.innerHTML=`
    <div id="overlay" class="hidden fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      style="background: rgba(10, 14, 24, 0.54); backdrop-filter: blur(4px);">
      <div id="sheet" class="w-full max-w-[460px] card-surface rounded-t-3xl sm:rounded-3xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl sheet-in">
        <div class="pt-2.5 pb-0.5 flex justify-center sm:hidden">
          <div class="w-10 h-1 rounded-full" style="background: var(--border-soft)"></div>
        </div>
        <div class="px-4 py-3 border-b flex items-center justify-between gap-2 shrink-0" style="border-color: var(--border-soft)">
          <h2 id="sheet-title" class="text-base font-bold truncate">操作</h2>
          <button id="sheet-close" type="button" class="btn-press w-8 h-8 rounded-full flex items-center justify-center" style="background: var(--surface-subtle); color: var(--ink-muted)" aria-label="关闭">${S("X",15)}</button>
        </div>
        <div id="sheet-body" class="p-4 overflow-y-auto space-y-4"></div>
        <div id="sheet-footer" class="hidden px-4 py-3 border-t flex items-center justify-end gap-2 shrink-0" style="border-color: var(--border-soft); background: var(--surface-subtle)"></div>
      </div>
    </div>
    <div id="toast" class="hidden fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full text-xs font-semibold shadow-xl whitespace-nowrap" style="background: var(--ink); color: var(--surface)"></div>
  `,document.body.appendChild(t),document.getElementById("sheet-close").addEventListener("click",X),document.getElementById("overlay").addEventListener("click",e=>{e.target===e.currentTarget&&X()})}function H(t){ot();const e=document.getElementById("toast");e.textContent=t,e.classList.remove("hidden"),clearTimeout(it),it=setTimeout(()=>e.classList.add("hidden"),2400)}function ye(t,e,n){ot(),document.getElementById("sheet-title").textContent=t,document.getElementById("sheet-body").innerHTML=e;const s=document.getElementById("sheet-footer");n?(s.innerHTML=n,s.classList.remove("hidden")):(s.innerHTML="",s.classList.add("hidden")),document.getElementById("overlay").classList.remove("hidden")}function X(){const t=document.getElementById("overlay");t&&t.classList.add("hidden")}async function gt(t,e){try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(t),H(e||"已复制");return}}catch{}try{const n=document.createElement("textarea");n.value=t,n.style.position="fixed",n.style.opacity="0",document.body.appendChild(n),n.select(),document.execCommand("copy"),document.body.removeChild(n),H(e||"已复制")}catch{ye("请手动复制",`<textarea readonly rows="5" class="w-full p-3 rounded-xl text-xs border" style="background: var(--surface-subtle); border-color: var(--border-soft)">${x(t)}</textarea>`,"")}}function J(){ot();const t=document.getElementById("app");if(Y==="loading_room"){t.innerHTML=`
      <div class="phone-shell min-h-screen sm:min-h-[680px] flex flex-col items-center justify-center max-w-[460px] mx-auto sm:rounded-[30px] sm:border p-6 text-center gap-3" style="border-color: var(--border-soft)">
        <div class="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-xl" style="background: var(--brand-soft); color: var(--brand)">♠</div>
        <div class="text-sm font-semibold">正在进入房间 ${x(ie||"")}…</div>
      </div>
    `;return}if(Y==="not_found"){t.innerHTML=`
      <div class="phone-shell min-h-screen sm:min-h-[680px] flex flex-col items-center justify-center max-w-[460px] mx-auto sm:rounded-[30px] sm:border p-6 text-center gap-4" style="border-color: var(--border-soft)">
        <div class="w-12 h-12 rounded-2xl flex items-center justify-center" style="background: var(--pos-red-soft); color: var(--pos-red)">${S("X",22)}</div>
        <div class="text-base font-bold">未找到房间 ${x(ie||"")}</div>
        <p class="text-xs" style="color: var(--ink-muted)">请核对 8 位房间号是否正确，或返回大厅创建新房间</p>
        <button id="btn-back-lobby" type="button" class="btn-press btn-brand px-5 py-2.5 rounded-xl text-sm font-bold">返回房间大厅</button>
      </div>
    `,document.getElementById("btn-back-lobby").addEventListener("click",nt);return}if(Y==="invite_join"&&c){pr(t);return}if(Y==="room"&&c){br(t);return}fr(t)}function fr(t){let e=b.avatar;const n=()=>{t.innerHTML=`
      <div class="phone-shell min-h-screen sm:min-h-[680px] flex flex-col max-w-[460px] mx-auto sm:rounded-[30px] sm:border overflow-hidden" style="border-color: var(--border-soft)">
        <header class="hero-header rounded-b-[28px] px-5 pt-6 pb-8 select-none">
          <!-- Floating decorative mini cards -->
          <div class="absolute right-4 top-5 pointer-events-none opacity-15 flex -space-x-3" aria-hidden="true">
            <div class="w-11 h-14 rounded-xl border border-white/50 bg-white/15 flex flex-col items-center justify-center text-sm font-bold -rotate-12">♠A</div>
            <div class="w-11 h-14 rounded-xl border border-white/50 bg-white/15 flex flex-col items-center justify-center text-sm font-bold rotate-6 translate-y-1">♥K</div>
          </div>

          <div class="relative z-10 flex items-start justify-between gap-2">
            <div class="space-y-1.5">
              <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full glass-pill text-xs font-medium">
                ${S("Sparkles",12)}
                <span>免登录 · 扫码实时联机</span>
              </div>
              <h1 class="text-2xl font-extrabold tracking-tight pt-0.5">多人打牌记分</h1>
              <p class="text-xs opacity-80">4 台手机毫秒同步 · 语音播报 · 清爽无广告</p>
            </div>
            <button id="btn-lobby-theme" type="button" title="切换皮肤主题"
              class="btn-press glass-pill w-9 h-9 rounded-full flex items-center justify-center shrink-0" aria-label="切换皮肤">
              ${S("Palette",17)}
            </button>
          </div>
        </header>

        <main class="flex-1 px-4 -mt-4 pb-5 space-y-3.5 relative z-10">
          <!-- My Profile + Create Room Card -->
          <section class="kpi-bridge rounded-2xl p-4 space-y-3.5">
            <div class="flex items-center gap-3">
              <div class="w-13 h-13 rounded-2xl overflow-hidden border-2 shadow-sm shrink-0" style="border-color: var(--brand)">
                ${ve(e)}
              </div>
              <div class="flex-1 min-w-0">
                <label class="text-xs font-medium block mb-1" style="color: var(--ink-muted)">我的牌桌昵称</label>
                <input id="lobby-name-inp" type="text" maxlength="16" value="${x(b.name)}" placeholder="输入昵称（如：祥、林66）"
                  class="w-full px-3.5 py-2 rounded-xl text-sm font-bold border focus:outline-none"
                  style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
              </div>
            </div>

            <div class="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
              ${me.map(l=>`
                <button type="button" data-lav="${l.id}" class="btn-lav btn-press p-1 rounded-2xl border-2 shrink-0 transition-transform ${e===l.id?"scale-105":"opacity-80 hover:opacity-100"}"
                  style="${e===l.id?"border-color: var(--brand); background: var(--brand-soft)":"border-color: transparent; background: var(--surface-subtle)"}">
                  <div class="w-9 h-9 rounded-xl overflow-hidden">${l.svg}</div>
                </button>
              `).join("")}
            </div>

            <button id="btn-create-room" type="button" ${ae?"disabled":""}
              class="btn-press btn-brand w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2">
              ${S("QrCode",17)}
              <span>${ae?"正在创建房间…":"创建新房间（生成二维码）"}</span>
            </button>
          </section>

          <!-- Join Room by Code -->
          <section class="card-surface rounded-2xl p-4 space-y-2.5">
            <div class="text-sm font-bold flex items-center gap-1.5">
              <span>输入 8 位房号加入</span>
            </div>
            <div class="flex items-center gap-2">
              <input id="join-code-inp" type="text" inputmode="numeric" maxlength="10" placeholder="例如 24719250"
                class="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl text-sm font-bold tracking-wider num border focus:outline-none"
                style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
              <button id="btn-join-code" type="button" ${ae?"disabled":""}
                class="btn-press btn-soft-brand px-4 py-2.5 rounded-xl text-sm font-bold shrink-0">
                进房
              </button>
            </div>
          </section>

          <!-- Theme Quick Picker -->
          <section class="card-surface rounded-2xl p-3.5 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 text-xs font-semibold" style="color: var(--ink-muted)">
              ${S("Palette",15)}
              <span>牌桌皮肤</span>
            </div>
            <div class="flex items-center gap-1.5">
              ${Me.map(l=>`
                <button type="button" data-pick-theme="${l.id}"
                  class="btn-pick-theme btn-press px-2.5 py-1 rounded-full text-xs font-semibold border flex items-center gap-1.5"
                  style="${ke===l.id?"border-color: var(--brand); background: var(--brand-soft); color: var(--brand)":"border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)"}">
                  <span class="w-2.5 h-2.5 rounded-full" style="background: ${l.swatch}"></span>
                  <span>${l.name}</span>
                </button>
              `).join("")}
            </div>
          </section>

          <!-- Recent Rooms -->
          ${pe.length>0?`
            <section class="card-surface rounded-2xl p-4 space-y-2.5">
              <div class="flex items-center justify-between">
                <span class="text-sm font-bold">最近去过的房间</span>
                <span class="text-xs" style="color: var(--ink-muted)">点击秒进</span>
              </div>
              <div class="space-y-2">
                ${pe.slice(0,6).map(l=>`
                  <button type="button" data-reenter="${x(l.roomCode)}"
                    class="btn-reenter btn-press w-full p-3 rounded-xl border text-left flex items-center justify-between gap-2"
                    style="background: var(--surface-subtle); border-color: var(--border-soft)">
                    <div class="min-w-0">
                      <div class="text-sm font-bold truncate">${x(l.name)}</div>
                      <div class="text-xs mt-0.5 num" style="color: var(--ink-muted)">房号 ${x(He(l.roomCode))} · ${l.seatsCount} 人</div>
                    </div>
                    <span class="inline-flex items-center gap-0.5 text-xs font-bold shrink-0" style="color: var(--brand)">进入 ${S("ChevronRight",14)}</span>
                  </button>
                `).join("")}
              </div>
            </section>
          `:""}
        </main>
      </div>
    `;const s=document.getElementById("lobby-name-inp");document.getElementById("btn-lobby-theme").addEventListener("click",ht),t.querySelectorAll(".btn-pick-theme").forEach(l=>{l.addEventListener("click",()=>{ze(l.dataset.pickTheme),G("tap"),n()})}),t.querySelectorAll(".btn-lav").forEach(l=>{l.addEventListener("click",()=>{b.name=s.value.trim(),e=l.dataset.lav,b.avatar=e,Ne(),G("tap"),n()})}),document.getElementById("btn-create-room").addEventListener("click",()=>{const l=s.value.trim()||"房主";cr(l,e)});const a=()=>{const l=(document.getElementById("join-code-inp").value||"").replace(/\D/g,"");if(l.length<6||l.length>10){H("请输入 6–10 位数字房间号");return}b.name=s.value.trim(),b.avatar=e,Ne(),Ye(l)};document.getElementById("btn-join-code").addEventListener("click",a),document.getElementById("join-code-inp").addEventListener("keydown",l=>{l.key==="Enter"&&a()}),t.querySelectorAll(".btn-reenter").forEach(l=>{l.addEventListener("click",()=>Ye(l.dataset.reenter))})};n()}function pr(t){let e=b.avatar;const n=()=>{const s=c.seats||[];t.innerHTML=`
      <div class="phone-shell min-h-screen sm:min-h-[680px] flex flex-col max-w-[460px] mx-auto sm:rounded-[30px] sm:border overflow-hidden" style="border-color: var(--border-soft)">
        <header class="hero-header rounded-b-[28px] px-5 pt-7 pb-10 text-center space-y-1.5">
          <div class="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full glass-pill text-xs font-semibold num">
            <span>房号 ${x(He(c.roomCode))}</span>
            <span>·</span>
            <span>${s.length} 人在座</span>
          </div>
          <h1 class="text-xl font-extrabold tracking-tight pt-1">${x(c.name)}</h1>
          <p class="text-xs opacity-85">填好昵称选个头像，马上同桌同步记分</p>
        </header>

        <main class="flex-1 px-4 -mt-5 pb-6 flex flex-col justify-start relative z-10">
          <section class="kpi-bridge rounded-2xl p-5 space-y-4">
            <div class="flex items-center justify-center -space-x-2">
              ${s.slice(0,6).map(d=>`
                <div class="w-12 h-12 rounded-2xl overflow-hidden border-2 shadow-sm" style="border-color: var(--surface)" title="${x(d.name)}">${ve(d.avatar)}</div>
              `).join("")}
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-medium block" style="color: var(--ink-muted)">输入你的昵称</label>
              <input id="invite-name-inp" type="text" maxlength="16" value="${x(b.name)}" placeholder="如：玩家${s.length+1}"
                class="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold border focus:outline-none"
                style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
            </div>

            <div class="space-y-1.5">
              <span class="text-xs font-medium block" style="color: var(--ink-muted)">选择头像</span>
              <div class="grid grid-cols-4 gap-2">
                ${me.map(d=>`
                  <button type="button" data-iav="${d.id}" class="btn-iav btn-press p-1.5 rounded-2xl border-2 flex flex-col items-center gap-1"
                    style="${e===d.id?"border-color: var(--brand); background: var(--brand-soft)":"border-color: transparent; background: var(--surface-subtle)"}">
                    <div class="w-10 h-10 rounded-xl overflow-hidden">${d.svg}</div>
                    <span class="text-xs" style="color: var(--ink-muted)">${d.label}</span>
                  </button>
                `).join("")}
              </div>
            </div>

            <button id="btn-confirm-join" type="button" ${ae?"disabled":""}
              class="btn-press btn-brand w-full py-3 rounded-xl text-sm font-bold">
              ${ae?"正在入座…":"立即入座"}
            </button>
            <button id="btn-cancel-join" type="button" class="w-full text-center text-xs font-medium hover:underline" style="color: var(--ink-muted)">
              返回大厅
            </button>
          </section>
        </main>
      </div>
    `;const a=document.getElementById("invite-name-inp");t.querySelectorAll(".btn-iav").forEach(d=>{d.addEventListener("click",()=>{b.name=a.value.trim(),e=d.dataset.iav,G("tap"),n()})});const l=()=>ur(c.roomCode,a.value.trim(),e);document.getElementById("btn-confirm-join").addEventListener("click",l),a.addEventListener("keydown",d=>{d.key==="Enter"&&l()}),document.getElementById("btn-cancel-join").addEventListener("click",nt)};n()}function br(t){const e=ce(),n=$e(),s=new Set(c.onlineIds||[]),a=mt(),l=Math.max(1,...e.map(y=>{var P;return Math.abs(((P=a[y.id])==null?void 0:P.score)||0)})),k=[...e].sort((y,P)=>{var R,O;return(((R=a[P.id])==null?void 0:R.score)||0)-(((O=a[y.id])==null?void 0:O.score)||0)})[0],L=k?a[k.id].score:0,w=L>0?k.id:null,p=B(e.reduce((y,P)=>{var R;return y+(((R=a[P.id])==null?void 0:R.score)||0)},0)),C=Math.abs(p)<.01,D=n.length?n[n.length-1]:null,N=!!(D&&(D.createdBy===b.id||Te()));t.innerHTML=`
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
            ${S("Home",17)}
          </button>

          <button id="btn-open-qr-top" type="button" title="点击显示房间二维码"
            class="btn-press flex-1 min-w-0 flex flex-col items-center px-2 py-0.5 rounded-xl hover:bg-black/10">
            <h1 class="text-base font-extrabold tracking-tight truncate max-w-full">${x(c.name)}</h1>
            <span class="text-xs opacity-85 flex items-center gap-1.5 mt-0.5">
              <span class="w-2 h-2 rounded-full inline-block ${Ce?"pulse-dot":""}" style="background: ${Ce?"#4ade80":"#fbbf24"}"></span>
              <span>${Ce?`${e.length} 人在座 · 实时联机`:"正在重连…"}</span>
            </span>
          </button>

          <div class="glass-pill flex items-center rounded-full h-9 px-1">
            <button id="btn-theme-cycle" type="button" title="切换皮肤主题"
              class="btn-press w-8 h-7 rounded-full flex items-center justify-center hover:bg-black/10" aria-label="切换皮肤">
              ${S("Palette",15)}
            </button>
            <span class="w-px h-3.5 bg-current opacity-25"></span>
            <button id="btn-room-menu" type="button" title="房间设置"
              class="btn-press w-8 h-7 rounded-full flex items-center justify-center hover:bg-black/10" aria-label="房间设置">
              ${S("SlidersHorizontal",15)}
            </button>
          </div>
        </div>
      </header>

      <!-- FLOATING OVERLAP KPI BRIDGE CARD -->
      <div class="px-3.5 -mt-8 relative z-20">
        <div class="kpi-bridge rounded-2xl p-1.5 grid grid-cols-3 divide-x" style="border-color: var(--border-soft)">
          <button id="kpi-rounds" type="button" class="btn-press px-2.5 py-2 text-left rounded-xl hover:opacity-85">
            <div class="text-xs flex items-center gap-1" style="color: var(--ink-muted)">
              ${S("ListOrdered",13)}
              <span>已记笔数</span>
            </div>
            <div class="text-sm font-extrabold num mt-1 truncate">${n.length} 笔</div>
          </button>

          <button id="kpi-leader" type="button" class="btn-press px-2.5 py-2 text-left rounded-xl hover:opacity-85" style="border-color: var(--border-soft)">
            <div class="text-xs flex items-center gap-1" style="color: var(--ink-muted)">
              <span style="color: var(--amber)">${S("Crown",13)}</span>
              <span>当前领跑</span>
            </div>
            <div class="text-sm font-extrabold num mt-1 truncate">${w?`${x(k.name)} ${z(L)}`:"旗鼓相当"}</div>
          </button>

          <button id="kpi-qr" type="button" class="btn-press px-2.5 py-2 text-left rounded-xl hover:opacity-85" style="border-color: var(--border-soft)">
            <div class="text-xs flex items-center gap-1" style="color: var(--brand)">
              ${S("QrCode",13)}
              <span class="font-semibold">扫码进房</span>
            </div>
            <div class="text-sm font-extrabold num mt-1 truncate" style="color: var(--brand)">显示二维码</div>
          </button>
        </div>
      </div>

      <!-- SUB-TOOLBAR -->
      <div class="px-4 pt-3.5 pb-1.5 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <button id="btn-add-seat" type="button"
            class="btn-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border"
            style="background: var(--surface); border-color: var(--border-soft); color: var(--ink)">
            <span style="color: var(--brand)">${S("UserPlus",14)}</span>
            <span>添加玩家</span>
          </button>
          <button id="btn-my-profile" type="button"
            class="btn-press inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium border"
            style="background: var(--surface); border-color: var(--border-soft); color: var(--ink-muted)">
            ${S("UserPen",13)}
            <span>改名</span>
          </button>
        </div>

        <button id="btn-voice-toggle" type="button" role="switch" aria-checked="${be}"
          class="inline-flex items-center gap-2 text-xs font-medium">
          <span class="inline-flex items-center gap-1" style="color: var(--ink-muted)">
            ${S(be?"Volume2":"VolumeX",14)}
            <span>语音播报</span>
          </span>
          <span class="switch-track ${be?"on":""}">
            <span class="switch-thumb"></span>
          </span>
        </button>
      </div>

      <!-- COLUMN LABELS -->
      <div class="grid grid-cols-[1fr_76px_82px] sm:grid-cols-[1fr_88px_88px] items-center px-6 sm:px-7 pt-2 pb-1.5 gap-1.5 sm:gap-2 text-xs font-medium select-none" style="color: var(--ink-muted)">
        <div>玩家</div>
        <div class="text-center">得分</div>
        <div class="text-right pr-2">操作</div>
      </div>

      <!-- PLAYER CARDS + LIVE FEED -->
      <main class="flex-1 px-3.5 pb-4 space-y-2.5">
        <div class="space-y-2.5">
          ${e.map(y=>{const P=a[y.id]||{score:0,streak:0,lastDelta:null},R=y.id===b.id,O=y.id===c.hostId,u=w===y.id,A=s.has(y.id),se=Z(P.score),le=Ke[y.id],U=P.score===0?0:Math.max(8,Math.round(Math.abs(P.score)/l*100));let re="";R?re='<span class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-[1px] rounded-full text-xs leading-tight font-bold shadow-xs whitespace-nowrap" style="background: var(--brand); color: var(--brand-ink)">自己</span>':O&&(re='<span class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-[1px] rounded-full text-xs leading-tight font-bold badge-host shadow-xs whitespace-nowrap">房主</span>');let Be=y.isVirtual?"代记位":A?"在线":"离线",xe=`<span class="text-xs inline-flex items-center gap-1" style="color: var(--ink-muted)">${y.isVirtual?"":`<span class="w-1.5 h-1.5 rounded-full inline-block" style="background:${A?"var(--neg-green)":"var(--border-soft)"}"></span>`}${R&&O?"房主 · ":""}${Be}</span>`;return P.streak>=2?xe=`<span class="text-xs font-semibold inline-flex items-center gap-0.5" style="color: var(--amber)">${S("Flame",12)} ${P.streak}连收</span>`:P.lastDelta!==null&&(xe=`<span class="text-xs num" style="color: var(--ink-muted)">上笔 <strong style="color:${Z(P.lastDelta)}">${z(P.lastDelta)}</strong></span>`),`
              <article class="player-card ${R?"player-card-self":""} ${u&&!R?"player-card-leader":""} rounded-2xl relative overflow-hidden">
                <div class="grid grid-cols-[1fr_76px_82px] sm:grid-cols-[1fr_88px_88px] items-center px-3 sm:px-3.5 py-3.5 gap-1.5 sm:gap-2">
                  <button type="button" data-seat-profile="${x(y.id)}" class="btn-seat-profile flex items-center gap-2.5 sm:gap-3 min-w-0 text-left focus:outline-none group">
                    <div class="relative w-12 h-12 rounded-2xl shrink-0 border-2 shadow-xs" style="border-color: ${!y.isVirtual&&A?"color-mix(in srgb, var(--neg-green) 55%, var(--border-soft))":"var(--border-soft)"}">
                      <div class="w-full h-full rounded-[14px] overflow-hidden">${ve(y.avatar)}</div>
                      ${u?`
                        <span title="当前领跑" class="absolute -top-2 -left-1.5 w-5 h-5 rounded-full border flex items-center justify-center shadow-xs" style="background: var(--surface); border-color: var(--gold-ring); color: var(--amber)">
                          ${S("Crown",12)}
                        </span>
                      `:""}
                      ${re}
                    </div>
                    <div class="min-w-0 flex-1 space-y-0.5">
                      <div class="text-sm font-extrabold truncate group-hover:underline">${x(y.name)}</div>
                      <div class="truncate">${xe}</div>
                    </div>
                  </button>

                  <div class="text-center relative">
                    <div class="text-2xl font-extrabold num tracking-tight leading-none ${le?"score-bump":""}" style="color: ${se}">${z(P.score)}</div>
                    ${le?`<span class="delta-pop absolute -top-4 left-1/2 px-2 py-0.5 rounded-full text-xs font-extrabold num border shadow-sm pointer-events-none whitespace-nowrap" style="background: var(--surface); border-color: var(--border-soft); color:${Z(le)}">${z(le)}</span>`:""}
                  </div>

                  <div class="flex justify-end">
                    ${R?`<button type="button" id="btn-batch-give" ${e.length<2?"disabled":""} class="btn-press btn-brand w-[82px] sm:w-[86px] py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1">${S("Layers",13)}<span>批量</span></button>`:`<button type="button" data-give-to="${x(y.id)}" class="btn-give btn-press btn-brand w-[82px] sm:w-[86px] py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1">${S("Send",13)}<span>给分</span></button>`}
                  </div>
                </div>
                <div class="h-[3px] w-full" style="background: var(--surface-subtle)">
                  <div class="h-full transition-all duration-300 rounded-r-full" style="width:${U}%; background:${se}; opacity:${P.score===0?0:.78};"></div>
                </div>
              </article>
            `}).join("")}
        </div>

        <!-- LIVE ACTIVITY FEED CARD -->
        <section class="pt-1.5">
          <div class="card-surface rounded-2xl overflow-hidden">
            <div class="px-3.5 py-2.5 border-b flex items-center justify-between gap-2" style="border-color: var(--border-soft)">
              <div class="flex items-center gap-2 min-w-0">
                <span class="w-2 h-2 rounded-full shrink-0" style="background: ${C?"var(--neg-green)":"var(--amber)"}"></span>
                <span class="text-xs font-bold truncate">${C?"牌桌动态 · 账目零和平衡":`牌桌动态 · 差额 ${z(p)}`}</span>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                ${N?`<button id="btn-feed-undo" type="button" class="btn-press inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-semibold" style="background: var(--pos-red-soft); color: var(--pos-red)">${S("RotateCcw",12)}<span>撤回</span></button>`:""}
                <button id="btn-feed-more" type="button" class="text-xs font-semibold hover:underline" style="color: var(--brand)">全部</button>
              </div>
            </div>
            <div class="p-3">
              ${n.length===0?`<div class="py-2 text-center space-y-2.5">
                    <div class="text-xs leading-relaxed" style="color: var(--ink-muted)">
                      ${e.length<4?`当前 ${e.length} 人在座，点下方展示房间二维码让牌友微信扫码即进！`:"四位牌友已就位，打完一手点右侧「给分」或「批量」即可全桌秒同步。"}
                    </div>
                    <button id="btn-feed-qr" type="button" class="btn-press btn-soft-brand px-4 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
                      ${S("QrCode",14)}
                      <span>打开房间二维码（${x(He(c.roomCode))}）</span>
                    </button>
                  </div>`:`<div class="divide-y" style="border-color: var(--border-soft)">
                    ${n.slice(-3).reverse().map((y,P)=>{const R=n.length-1-P,O=y.items||[];let u="";if(O.length===1){const A=O[0];u=`<strong>${x(ee(A.fromId))}</strong> <span style="color: var(--ink-muted)">给</span> <strong>${x(ee(A.toId))}</strong> <strong class="num" style="color:${Z(A.amount)}">${A.amount}分</strong>`}else{const A=B(O.reduce((U,re)=>U+Number(re.amount||0),0)),se=O.every(U=>U.fromId===O[0].fromId),le=O.every(U=>U.toId===O[0].toId);se?u=`<strong>${x(ee(O[0].fromId))}</strong> <span style="color: var(--ink-muted)">批量给 ${O.length} 人</span> <strong class="num" style="color:${Z(-A)}">共 ${A}分</strong>`:le?u=`<strong>${x(ee(O[0].toId))}</strong> <span style="color: var(--ink-muted)">收 ${O.length} 人</span> <strong class="num" style="color:${Z(A)}">+${A}分</strong>`:u=`<span>多人互转 ${O.length} 笔</span>`}return`
                        <div class="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2 text-xs">
                          <div class="flex items-center gap-1.5 min-w-0 truncate">
                            <span class="px-1.5 py-0.5 rounded-md font-bold num shrink-0" style="background: var(--surface-subtle); color: var(--ink-muted)">#${R+1}</span>
                            <span class="truncate">${u}</span>
                            ${y.tag?`<span class="px-1.5 py-0.5 rounded-full font-semibold shrink-0" style="background: var(--brand-soft); color: var(--brand)">${x(y.tag)}</span>`:""}
                          </div>
                          <span class="num shrink-0" style="color: var(--ink-muted)">${rt(y.createdAt)}</span>
                        </div>
                      `}).join("")}
                  </div>`}
            </div>
          </div>
        </section>
      </main>

      <!-- GLASSMORPHIC STICKY BOTTOM DOCK -->
      <footer class="sticky bottom-0 z-20 px-3.5 py-3 border-t flex items-center gap-2.5" style="background: color-mix(in srgb, var(--surface) 92%, transparent); border-color: var(--border-soft); backdrop-filter: blur(12px)">
        <button id="btn-details" type="button"
          class="btn-press flex-1 py-2.5 px-4 rounded-xl border-2 text-sm font-bold flex items-center justify-center gap-2"
          style="border-color: var(--brand); color: var(--brand); background: var(--surface)">
          ${S("ListOrdered",16)}
          <span>给分详情</span>
          ${n.length>0?`<span class="text-xs px-1.5 py-0.5 rounded-full num" style="background: var(--brand-soft)">${n.length} 笔</span>`:""}
        </button>

        <button id="btn-dock-trend" type="button" title="积分走势与榜单"
          class="btn-press btn-soft-brand py-2.5 px-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 shrink-0">
          ${S("TrendingUp",16)}
          <span>走势</span>
        </button>
      </footer>
    </div>
  `,document.getElementById("btn-home").addEventListener("click",nt),document.getElementById("btn-open-qr-top").addEventListener("click",Le),document.getElementById("kpi-qr").addEventListener("click",Le);const i=document.getElementById("btn-feed-qr");i&&i.addEventListener("click",Le),document.getElementById("btn-theme-cycle").addEventListener("click",ht),document.getElementById("btn-room-menu").addEventListener("click",kt),document.getElementById("kpi-rounds").addEventListener("click",()=>Pe("log")),document.getElementById("kpi-leader").addEventListener("click",()=>Pe("trend")),document.getElementById("btn-details").addEventListener("click",()=>Pe("log")),document.getElementById("btn-dock-trend").addEventListener("click",()=>Pe("trend")),document.getElementById("btn-feed-more").addEventListener("click",()=>Pe("log"));const j=document.getElementById("btn-feed-undo");j&&D&&j.addEventListener("click",()=>xt(D.id)),document.getElementById("btn-add-seat").addEventListener("click",xr),document.getElementById("btn-my-profile").addEventListener("click",()=>ct(b.id)),document.getElementById("btn-voice-toggle").addEventListener("click",()=>{be=!be,J(),be?Oe("语音播报已开启"):H("语音播报已关闭")});const E=document.getElementById("btn-batch-give");E&&E.addEventListener("click",()=>vr("give")),t.querySelectorAll(".btn-give").forEach(y=>{y.addEventListener("click",()=>mr(b.id,y.dataset.giveTo))}),t.querySelectorAll(".btn-seat-profile").forEach(y=>{y.addEventListener("click",()=>ct(y.dataset.seatProfile))})}function Le(){if(!c)return;const t=ar(c.roomCode),e=`/api/qr?text=${encodeURIComponent(t)}`;ye("邀请牌友扫码进房",`
      <div class="space-y-3.5">
        <!-- Branded Poster Card -->
        <div class="qr-poster rounded-3xl p-5 text-center space-y-3.5 shadow-lg">
          <div class="space-y-0.5">
            <div class="text-xs opacity-80">♠ ♥ ♣ ♦ 多人实时联机记分</div>
            <div class="text-lg font-extrabold tracking-tight">${x(c.name)}</div>
          </div>

          <div class="inline-block p-3.5 rounded-2xl bg-white shadow-md">
            <img src="${e}" alt="房间二维码" class="w-44 h-44 block" />
          </div>

          <div class="space-y-0.5">
            <div class="text-xs opacity-80">8 位房间号</div>
            <div class="text-2xl font-extrabold tracking-widest num">${x(He(c.roomCode))}</div>
          </div>
        </div>

        <div class="p-2.5 rounded-xl border text-xs break-all font-mono text-center" style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink-muted)">
          ${x(t)}
        </div>
      </div>
    `,`<button type="button" id="btn-qr-copy" class="btn-press btn-brand w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5">${S("Copy",14)}<span>复制链接发给微信群</span></button>`),document.getElementById("btn-qr-copy").addEventListener("click",()=>{gt(`【${c.name}】房间号：${c.roomCode}
点开直接进房同步记分：${t}`,"已复制房间链接")})}function mr(t,e){let n=t,s=e,a="",l="",d=!1;const k=[1,2,5,10,20,50],L=()=>{const w=De(),p=we(n),C=we(s);if(!p||!C){X();return}const D=B(w[n]||0),N=B(w[s]||0),i=B(Number(a)||0);ye("单人给分",`
        <div class="space-y-3.5">
          <div class="p-3.5 rounded-2xl border flex items-center justify-between gap-2" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <div class="flex items-center gap-2.5 min-w-0 flex-1">
              <div class="w-10 h-10 rounded-xl overflow-hidden border shrink-0" style="border-color: var(--border-soft)">${ve(p.avatar)}</div>
              <div class="min-w-0">
                <div class="text-xs font-extrabold truncate">${x(p.name)}</div>
                <div id="preview-from-bal" class="text-xs num mt-0.5" style="color: var(--ink-muted)">
                  ${z(D)}${i>0?` → <strong style="color:${Z(D-i)}">${z(D-i)}</strong>`:""}
                </div>
              </div>
            </div>

            <button type="button" id="btn-swap-dir" title="互换出分/收分方向"
              class="btn-press btn-soft-brand px-2.5 py-1.5 rounded-full text-xs font-bold shrink-0 inline-flex items-center gap-1">
              <span>给</span>
              ${S("ArrowLeftRight",13)}
            </button>

            <div class="flex items-center justify-end gap-2.5 min-w-0 flex-1 text-right">
              <div class="min-w-0">
                <div class="text-xs font-extrabold truncate">${x(C.name)}</div>
                <div id="preview-to-bal" class="text-xs num mt-0.5" style="color: var(--ink-muted)">
                  ${z(N)}${i>0?` → <strong style="color:${Z(N+i)}">${z(N+i)}</strong>`:""}
                </div>
              </div>
              <div class="w-10 h-10 rounded-xl overflow-hidden border shrink-0" style="border-color: var(--border-soft)">${ve(C.avatar)}</div>
            </div>
          </div>

          <div class="px-4 py-3 rounded-2xl border-2 flex items-baseline justify-between gap-2" style="border-color: var(--brand); background: var(--surface-subtle)">
            <span class="text-xs font-semibold" style="color: var(--ink-muted)">给分分值</span>
            <div class="flex items-baseline gap-1.5">
              <input id="give-amount-input" type="text" inputmode="decimal" value="${x(a)}" placeholder="0"
                class="w-32 text-right text-3xl font-extrabold num bg-transparent focus:outline-none" style="color: var(--ink)" />
              <span class="text-xs font-medium" style="color: var(--ink-muted)">分</span>
            </div>
          </div>

          <div class="flex items-center gap-1.5 flex-wrap">
            ${k.map(u=>`
              <button type="button" data-preset="${u}" class="btn-preset btn-press flex-1 min-w-[44px] py-1.5 rounded-xl text-xs font-bold border" style="border-color: var(--border-soft); background: var(--surface-subtle)">+${u}</button>
            `).join("")}
            <button type="button" id="btn-double-val" class="btn-press px-2.5 py-1.5 rounded-xl text-xs font-extrabold badge-host">×2</button>
          </div>

          <div class="grid grid-cols-4 gap-2 select-none">
            ${["1","2","3","⌫","4","5","6","清零","7","8","9",".","0","00"].map(u=>{const A=u==="⌫"||u==="清零";return`
                <button type="button" data-key="${u}" class="btn-key btn-press ${u==="0"?"col-span-2":""} h-11 rounded-xl font-bold ${A?"text-xs":"keypad-key text-base"}"
                  style="${A?"background: var(--surface-subtle); color: var(--ink-muted)":""}">${u}</button>
              `}).join("")}
            <button type="button" id="btn-confirm-give" ${i<=0||d?"disabled":""}
              class="btn-press btn-brand h-11 rounded-xl text-sm font-bold">
              ${d?"…":"确认"}
            </button>
          </div>

          <div class="flex items-center gap-1.5 flex-wrap pt-0.5">
            <span class="text-xs" style="color: var(--ink-muted)">牌型:</span>
            ${bt.slice(0,6).map(u=>`
              <button type="button" data-g-tag="${u}" class="btn-g-tag btn-press px-2.5 py-1 rounded-full text-xs font-semibold border"
                style="${l===u?"background: var(--brand); color: var(--brand-ink); border-color: transparent":"border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)"}">${u}</button>
            `).join("")}
          </div>
        </div>
      `,"");const j=document.getElementById("give-amount-input"),E=document.getElementById("btn-confirm-give"),y=document.getElementById("preview-from-bal"),P=document.getElementById("preview-to-bal"),R=()=>{j.value=a;const u=B(Number(a)||0);E.disabled=!(u>0)||d,y&&(y.innerHTML=`${z(D)}${u>0?` → <strong style="color:${Z(D-u)}">${z(D-u)}</strong>`:""}`),P&&(P.innerHTML=`${z(N)}${u>0?` → <strong style="color:${Z(N+u)}">${z(N+u)}</strong>`:""}`)};j.addEventListener("input",()=>{a=j.value.replace(/[^\d.]/g,"");const u=a.split(".");u.length>2&&(a=u[0]+"."+u.slice(1).join("")),R()}),j.addEventListener("keydown",u=>{u.key==="Enter"&&B(Number(a)||0)>0&&O()}),document.getElementById("btn-swap-dir").addEventListener("click",()=>{[n,s]=[s,n],G("tap"),L()}),document.querySelectorAll(".btn-preset").forEach(u=>{u.addEventListener("click",()=>{a=String(B((Number(a)||0)+Number(u.dataset.preset))),G("tap"),R()})}),document.getElementById("btn-double-val").addEventListener("click",()=>{const u=B(Number(a)||0);u>0&&(a=String(B(u*2)),G("tap"),R())}),document.querySelectorAll(".btn-key").forEach(u=>{u.addEventListener("click",()=>{const A=u.dataset.key;A==="⌫"?a=a.slice(0,-1):A==="清零"?a="":A==="."?a.includes(".")||(a=(a||"0")+"."):(a===""||a==="0")&&(A==="0"||A==="00")?a="0":a.length<7&&(a=a==="0"?A:a+A),G("tap"),R()})}),document.querySelectorAll(".btn-g-tag").forEach(u=>{u.addEventListener("click",()=>{l=l===u.dataset.gTag?"":u.dataset.gTag,G("tap"),L()})});const O=async()=>{const u=B(Number(a)||0);if(u<=0||d)return;d=!0,R();const A=await yt([{fromId:n,toId:s,amount:u}],l);d=!1,A?X():R()};E.addEventListener("click",O)};L()}function vr(t){let e=t;const n=ce().filter(k=>k.id!==b.id),s={};n.forEach(k=>{s[k.id]=""});let a="",l=!1;const d=()=>{const k=we(b.id);if(!k){X();return}const L=De(),w=B(L[b.id]||0),p=B(n.reduce((i,j)=>i+Math.max(0,B(Number(s[j.id])||0)),0)),C=e==="give",D=B(w+(C?-p:p));ye(C?"批量给分":"赢家一键收分",`
        <div class="space-y-3.5">
          <div class="grid grid-cols-2 gap-1 p-1 rounded-2xl border text-xs" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <button type="button" data-bmode="give" class="btn-bmode py-2 rounded-xl font-bold"
              style="${C?"background: var(--surface); color: var(--ink)":"color: var(--ink-muted)"}">我给大家分（支出）</button>
            <button type="button" data-bmode="collect" class="btn-bmode py-2 rounded-xl font-bold"
              style="${C?"color: var(--ink-muted)":"background: var(--surface); color: var(--ink)"}">大家给我分（收分）</button>
          </div>

          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="shrink-0" style="color: var(--ink-muted)">全员同分:</span>
            <div class="flex items-center gap-1.5 flex-wrap justify-end">
              ${[1,2,5,10,20].map(i=>`
                <button type="button" data-uni="${i}" class="btn-uni btn-press px-2.5 py-1 rounded-lg border font-bold" style="border-color: var(--border-soft); background: var(--surface-subtle)">${i}</button>
              `).join("")}
              <button type="button" id="btn-uni-clear" class="btn-press px-2 py-1 rounded-lg" style="background: var(--surface-subtle); color: var(--ink-muted)">清零</button>
            </div>
          </div>

          <div class="space-y-2">
            ${n.map(i=>`
              <div class="p-2.5 rounded-2xl border flex items-center justify-between gap-2" style="border-color: var(--border-soft); background: var(--surface-subtle)">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-9 h-9 rounded-xl overflow-hidden border shrink-0" style="border-color: var(--border-soft)">${ve(i.avatar)}</div>
                  <div class="min-w-0">
                    <div class="text-sm font-bold truncate">${x(i.name)}</div>
                    <div class="text-xs num" style="color: var(--ink-muted)">当前 ${z(L[i.id]||0)}</div>
                  </div>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  ${[1,5,10].map(j=>`
                    <button type="button" data-b-add-id="${x(i.id)}" data-b-add-val="${j}" class="btn-b-add btn-press px-2 py-1 rounded-lg border text-xs font-semibold" style="border-color: var(--border-soft); background: var(--surface); color: var(--ink-muted)">+${j}</button>
                  `).join("")}
                  <input type="number" step="any" min="0" data-b-inp="${x(i.id)}" value="${x(s[i.id])}" placeholder="0"
                    class="b-inp w-16 h-8 px-2 rounded-lg text-center text-sm font-extrabold num border focus:outline-none"
                    style="background: var(--surface); border-color: var(--border-soft); color: var(--ink)" />
                </div>
              </div>
            `).join("")}
          </div>

          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="text-xs" style="color: var(--ink-muted)">牌型:</span>
            ${bt.slice(0,6).map(i=>`
              <button type="button" data-bt="${i}" class="btn-bt btn-press px-2.5 py-1 rounded-full text-xs font-semibold border"
                style="${a===i?"background: var(--brand); color: var(--brand-ink); border-color: transparent":"border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)"}">${i}</button>
            `).join("")}
          </div>
        </div>
      `,`
        <div class="mr-auto text-xs space-y-0.5">
          <div>
            <span style="color: var(--ink-muted)">${x(k.name)} 合计：</span>
            <strong id="batch-total-text" class="text-sm num" style="color:${Z(C?-p:p)}">${p>0?z(C?-p:p):"0"} 分</strong>
          </div>
          <div id="batch-after-text" class="num" style="color: var(--ink-muted)">给分后 ${z(D)} 分</div>
        </div>
        <button type="button" id="btn-batch-submit" ${p<=0||l?"disabled":""} class="btn-press btn-brand px-5 py-2.5 rounded-xl text-xs font-bold">
          ${l?"提交中…":C?"确认给分":"确认收分"}
        </button>
      `);const N=()=>{const i=B(n.reduce((R,O)=>R+Math.max(0,B(Number(s[O.id])||0)),0)),j=B(w+(C?-i:i)),E=document.getElementById("batch-total-text"),y=document.getElementById("batch-after-text"),P=document.getElementById("btn-batch-submit");E&&(E.textContent=`${i>0?z(C?-i:i):"0"} 分`,E.style.color=Z(C?-i:i)),y&&(y.textContent=`给分后 ${z(j)} 分`),P&&(P.disabled=!(i>0)||l)};document.querySelectorAll(".btn-bmode").forEach(i=>{i.addEventListener("click",()=>{e=i.dataset.bmode,G("tap"),d()})}),document.querySelectorAll(".btn-uni").forEach(i=>{i.addEventListener("click",()=>{n.forEach(j=>{s[j.id]=i.dataset.uni}),G("tap"),d()})}),document.getElementById("btn-uni-clear").addEventListener("click",()=>{n.forEach(i=>{s[i.id]=""}),G("tap"),d()}),document.querySelectorAll(".btn-b-add").forEach(i=>{i.addEventListener("click",()=>{const j=i.dataset.bAddId;s[j]=String(B((Number(s[j])||0)+Number(i.dataset.bAddVal))),G("tap"),d()})}),document.querySelectorAll(".b-inp").forEach(i=>{i.addEventListener("input",()=>{s[i.dataset.bInp]=i.value,N()})}),document.querySelectorAll(".btn-bt").forEach(i=>{i.addEventListener("click",()=>{a=a===i.dataset.bt?"":i.dataset.bt,G("tap"),d()})}),document.getElementById("btn-batch-submit").addEventListener("click",async()=>{if(l)return;const i=[];if(n.forEach(E=>{const y=B(Number(s[E.id])||0);y>0&&i.push(C?{fromId:b.id,toId:E.id,amount:y}:{fromId:E.id,toId:b.id,amount:y})}),!i.length)return;l=!0,N();const j=await yt(i,a);l=!1,j?X():N()})};d()}function Pe(t){t&&(Re=t);let e="";const n=()=>{const s=ce(),a=$e();let l="",d="";if(Re==="log"){const w=a.map((p,C)=>({tx:p,idx:C})).filter(({tx:p})=>!e||(p.items||[]).some(C=>C.fromId===e||C.toId===e)).reverse();l=`
        <div class="space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              <button type="button" data-fp="" class="btn-fp btn-press px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap border"
                style="${e?"border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)":"background: var(--brand); color: var(--brand-ink); border-color: transparent"}">全部</button>
              ${s.map(p=>`
                <button type="button" data-fp="${x(p.id)}" class="btn-fp btn-press px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap border"
                  style="${e===p.id?"background: var(--brand); color: var(--brand-ink); border-color: transparent":"border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)"}">${x(p.name)}</button>
              `).join("")}
            </div>
            <button type="button" id="btn-export-csv" class="btn-press inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border shrink-0" style="border-color: var(--border-soft); background: var(--surface)">
              ${S("Download",12)}<span>CSV</span>
            </button>
          </div>

          ${w.length===0?'<div class="text-center py-10 text-xs" style="color: var(--ink-muted)">暂无给分记录</div>':`<div class="space-y-2">${w.map(({tx:p,idx:C})=>{const D=p.createdBy===b.id||Te();return`
                  <div class="p-3 rounded-2xl border space-y-2" style="background: var(--surface-subtle); border-color: var(--border-soft)">
                    <div class="flex items-center justify-between gap-2 text-xs" style="color: var(--ink-muted)">
                      <div class="flex items-center gap-1.5">
                        <span class="px-1.5 py-0.5 rounded-md font-bold num" style="background: var(--surface); color: var(--ink)">#${C+1}</span>
                        <span class="num">${rt(p.createdAt)}</span>
                        ${p.tag?`<span class="px-2 py-0.5 rounded-full font-semibold" style="background: var(--brand-soft); color: var(--brand)">${x(p.tag)}</span>`:""}
                      </div>
                      ${D?`<button type="button" data-del-tx="${x(p.id)}" class="btn-del-tx inline-flex items-center gap-1 font-semibold hover:underline" style="color: var(--pos-red)">${S("RotateCcw",12)}<span>撤回</span></button>`:""}
                    </div>
                    <div class="space-y-1.5">
                      ${(p.items||[]).map(N=>{const i=we(N.fromId),j=we(N.toId);return`
                          <div class="flex items-center justify-between gap-2 text-xs sm:text-sm">
                            <div class="flex items-center gap-1.5 min-w-0">
                              ${i?`<span class="w-5 h-5 rounded-md overflow-hidden shrink-0 inline-block">${ve(i.avatar)}</span>`:""}
                              <strong class="truncate">${x(ee(N.fromId))}</strong>
                              <span class="text-xs" style="color: var(--ink-muted)">→</span>
                              ${j?`<span class="w-5 h-5 rounded-md overflow-hidden shrink-0 inline-block">${ve(j.avatar)}</span>`:""}
                              <strong class="truncate">${x(ee(N.toId))}</strong>
                            </div>
                            <span class="font-extrabold num shrink-0" style="color:${Z(N.amount)}">${N.amount} 分</span>
                          </div>
                        `}).join("")}
                    </div>
                  </div>
                `}).join("")}</div>`}
        </div>
      `,d=`
        <button type="button" id="btn-copy-score-summary" class="btn-press btn-brand w-full py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5">
          ${S("Copy",14)}<span>复制本场积分榜战报</span>
        </button>
      `}else l=yr();ye("给分详情",`
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-1 p-1 rounded-2xl border text-xs" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <button type="button" data-dtab="log" class="btn-dtab py-2 rounded-xl font-bold inline-flex items-center justify-center gap-1.5"
              style="${Re==="log"?"background: var(--surface); color: var(--ink)":"color: var(--ink-muted)"}">${S("ListOrdered",14)}<span>给分流水 (${a.length})</span></button>
            <button type="button" data-dtab="trend" class="btn-dtab py-2 rounded-xl font-bold inline-flex items-center justify-center gap-1.5"
              style="${Re==="trend"?"background: var(--surface); color: var(--ink)":"color: var(--ink-muted)"}">${S("TrendingUp",14)}<span>走势与榜单</span></button>
          </div>
          ${l}
        </div>
      `,d),document.querySelectorAll(".btn-dtab").forEach(w=>{w.addEventListener("click",()=>{Re=w.dataset.dtab,G("tap"),n()})}),document.querySelectorAll(".btn-fp").forEach(w=>{w.addEventListener("click",()=>{e=w.dataset.fp,G("tap"),n()})}),document.querySelectorAll(".btn-del-tx").forEach(w=>{w.addEventListener("click",async()=>{await xt(w.dataset.delTx),setTimeout(()=>n(),220)})});const k=document.getElementById("btn-export-csv");k&&k.addEventListener("click",gr);const L=document.getElementById("btn-copy-score-summary");L&&L.addEventListener("click",()=>gt(hr(),"已复制积分战报")),document.querySelectorAll(".mini-chart-hit").forEach(w=>{const p=()=>{const C=Number(w.dataset.step);Se!==C&&(Se=C,n())};w.addEventListener("click",p),w.addEventListener("mouseenter",p)})};n()}function yr(){const t=ce(),e=dr();if(e.length<=1)return'<div class="text-center py-10 text-xs" style="color: var(--ink-muted)">记录至少 1 笔给分后生成平滑积分曲线与趣味榜单</div>';const n=e.length,s=Se!==null&&Se<n?Se:n-1,a=420,l=216,d={top:18,right:16,bottom:28,left:40},k=a-d.left-d.right,L=l-d.top-d.bottom;let w=0,p=0;e.forEach(h=>t.forEach(W=>{const o=h[W.id]||0;o<w&&(w=o),o>p&&(p=o)})),w===p&&(w=-10,p=10);const C=p-w,D=w-C*.16,N=p+C*.16,i=h=>d.left+h/(n-1)*k,j=h=>d.top+(N-h)/(N-D)*L;let E="";for(let h=0;h<=4;h++){const W=B(D+(N-D)*h/4),o=j(W);E+=`<line x1="${d.left}" y1="${o}" x2="${a-d.right}" y2="${o}" stroke="var(--border-soft)" stroke-dasharray="3 3" />
             <text x="${d.left-6}" y="${o+4}" text-anchor="end" fill="var(--ink-muted)" font-size="12">${Math.round(W)}</text>`}const y=j(0),P=`<line x1="${d.left}" y1="${y}" x2="${a-d.right}" y2="${y}" stroke="var(--ink-muted)" stroke-opacity="0.45" />`;let R="";t.forEach((h,W)=>{const o=Ve[W%Ve.length],r=e.map((m,g)=>[i(g),j(m[h.id]||0)]),f=ir(r);R+=`<path d="${f}" fill="none" stroke="${o}" stroke-width="2.6" stroke-linecap="round" />`,R+=`<circle cx="${r[s][0].toFixed(1)}" cy="${r[s][1].toFixed(1)}" r="4.8" fill="${o}" stroke="var(--surface)" stroke-width="2.2" />`});const O=Math.max(1,Math.ceil((n-1)/6));let u="";for(let h=0;h<n;h++)(h===0||h===n-1||h%O===0)&&(u+=`<text x="${i(h)}" y="${l-6}" text-anchor="middle" fill="var(--ink-muted)" font-size="12">${h===0?"起点":"#"+h}</text>`);const A=k/Math.max(1,n-1);let se="";for(let h=0;h<n;h++)se+=`<rect data-step="${h}" x="${Math.max(d.left,i(h)-A/2)}" y="${d.top}" width="${Math.max(14,A)}" height="${L}" fill="transparent" class="mini-chart-hit cursor-pointer" />`;const le=t.map((h,W)=>`
    <span class="inline-flex items-center gap-1 text-xs num">
      <span class="w-2.5 h-2.5 rounded-full" style="background:${Ve[W%Ve.length]}"></span>
      <span style="color: var(--ink-muted)">${x(h.name)}</span>
      <strong>${z(e[s][h.id]||0)}</strong>
    </span>
  `).join(""),U=mt(),re=[...t].sort((h,W)=>U[W.id].score-U[h.id].score),Be=[...t].sort((h,W)=>U[W.id].maxIn-U[h.id].maxIn),xe=[...t].sort((h,W)=>U[W.id].bestStreak-U[h.id].bestStreak),Ae=re[0],Ee=re[re.length-1],Ie=Be[0],je=xe[0],Ge=[{icon:"Trophy",label:"当前MVP",name:Ae.name,val:`${z(U[Ae.id].score)} 分`,color:Z(U[Ae.id].score)},{icon:"Sparkles",label:"单笔最猛",name:Ie.name,val:`+${U[Ie.id].maxIn} 分`,color:"var(--brand)"},{icon:"Flame",label:"最长连收",name:je.name,val:`${U[je.id].bestStreak} 连收`,color:"var(--amber)"},{icon:"HeartHandshake",label:"牌桌慈善",name:Ee.name,val:`${z(U[Ee.id].score)} 分`,color:Z(U[Ee.id].score)}];return`
    <div class="space-y-3.5">
      <div class="p-3 rounded-2xl border space-y-1.5" style="background: var(--surface-subtle); border-color: var(--border-soft)">
        <div class="text-xs font-bold">${s===0?"开局起点":`第 ${s} 笔累计（点图查看任意局次）`}</div>
        <div class="flex items-center gap-x-3 gap-y-1 flex-wrap">${le}</div>
      </div>
      <svg viewBox="0 0 ${a} ${l}" class="w-full h-auto block select-none">
        ${E}
        ${P}
        <line x1="${i(s)}" y1="${d.top}" x2="${i(s)}" y2="${l-d.bottom}" stroke="var(--brand)" stroke-opacity="0.45" stroke-dasharray="3 3" />
        ${R}
        ${u}
        ${se}
      </svg>
      <div class="grid grid-cols-2 gap-2">
        ${Ge.map(h=>`
          <div class="p-3 rounded-2xl border space-y-1.5" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <div class="text-xs flex items-center gap-1" style="color: var(--ink-muted)">
              <span style="color:${h.color}">${S(h.icon,13)}</span>
              <span>${h.label}</span>
            </div>
            <div class="flex items-baseline justify-between gap-1">
              <span class="text-xs font-bold truncate">${x(h.name)}</span>
              <span class="text-xs font-extrabold num shrink-0" style="color:${h.color}">${h.val}</span>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `}function ct(t){const e=we(t);if(!e)return;const n=e.id===b.id||e.isVirtual&&Te();let s=e.avatar;const a=()=>{if(ye(n?"修改昵称与头像":"玩家信息",`
        <div class="space-y-4">
          <label class="block space-y-1.5">
            <span class="text-xs font-medium" style="color: var(--ink-muted)">昵称</span>
            <input id="edit-seat-name" type="text" maxlength="16" ${n?"":"disabled"} value="${x(e.name)}"
              class="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold border focus:outline-none"
              style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
          </label>
          ${n?`
            <div class="space-y-1.5">
              <span class="text-xs font-medium" style="color: var(--ink-muted)">选择头像</span>
              <div class="grid grid-cols-4 gap-2">
                ${me.map(d=>`
                  <button type="button" data-pick-av="${d.id}" class="btn-pick-av btn-press p-1.5 rounded-2xl border-2 flex flex-col items-center gap-1"
                    style="${s===d.id?"border-color: var(--brand); background: var(--brand-soft)":"border-color: transparent; background: var(--surface-subtle)"}">
                    <div class="w-11 h-11 rounded-xl overflow-hidden">${d.svg}</div>
                    <span class="text-xs" style="color: var(--ink-muted)">${d.label}</span>
                  </button>
                `).join("")}
              </div>
            </div>
          `:'<div class="text-xs" style="color: var(--ink-muted)">其他在线牌友可在自己手机上修改昵称与头像。</div>'}
        </div>
      `,n?`
          ${e.isVirtual&&Te()?'<button type="button" id="btn-rm-seat" class="mr-auto px-3 py-2 rounded-xl text-xs font-semibold" style="background: var(--pos-red-soft); color: var(--pos-red)">移出座位</button>':""}
          <button type="button" id="btn-s-cancel" class="px-3.5 py-2 rounded-xl text-xs border" style="border-color: var(--border-soft); background: var(--surface)">取消</button>
          <button type="button" id="btn-s-save" class="btn-press btn-brand px-5 py-2 rounded-xl text-xs font-bold">保存</button>
        `:""),!n)return;document.querySelectorAll(".btn-pick-av").forEach(d=>{d.addEventListener("click",()=>{const k=document.getElementById("edit-seat-name").value.trim();k&&(e.name=k),s=d.dataset.pickAv,G("tap"),a()})});const l=document.getElementById("btn-rm-seat");l&&l.addEventListener("click",async()=>{try{await te(`/api/rooms/${encodeURIComponent(c.roomCode)}/seats/${encodeURIComponent(e.id)}?actorId=${encodeURIComponent(b.id)}`,{method:"DELETE"}),H("已移出该座位"),X()}catch(d){H(d.message||"移出失败")}}),document.getElementById("btn-s-cancel").addEventListener("click",X),document.getElementById("btn-s-save").addEventListener("click",async()=>{const d=document.getElementById("edit-seat-name").value.trim()||e.name;try{await te(`/api/rooms/${encodeURIComponent(c.roomCode)}/seats/${encodeURIComponent(e.id)}`,{method:"PATCH",body:JSON.stringify({actorId:b.id,name:d,avatar:s})}),e.id===b.id&&(b.name=d,b.avatar=s,Ne()),H("资料已同步"),X()}catch(k){H(k.message||"保存失败")}})};a()}function xr(){if(!Te()){Le();return}const t=ce(),e=`玩家${t.length+1}`,n=ut(t.length);ye("添加玩家（扫码或代记）",`
      <div class="space-y-3">
        <button type="button" id="btn-switch-qr" class="btn-press btn-soft-brand w-full py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5">
          ${S("QrCode",14)}<span>让牌友扫码自己入座（推荐）</span>
        </button>
        <div class="text-xs text-center" style="color: var(--ink-muted)">—— 或直接添加线下代记座位 ——</div>
        <label class="block space-y-1.5">
          <span class="text-xs font-medium" style="color: var(--ink-muted)">代记玩家昵称</span>
          <input id="new-seat-name" type="text" maxlength="16" value="${e}"
            class="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold border focus:outline-none"
            style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
        </label>
      </div>
    `,`
      <button type="button" id="btn-add-cancel" class="px-3.5 py-2 rounded-xl text-xs border" style="border-color: var(--border-soft); background: var(--surface)">取消</button>
      <button type="button" id="btn-add-confirm" class="btn-press btn-brand px-5 py-2 rounded-xl text-xs font-bold">添加代记位</button>
    `),document.getElementById("btn-switch-qr").addEventListener("click",Le);const s=document.getElementById("new-seat-name"),a=async()=>{const l=s.value.trim()||e;try{await te(`/api/rooms/${encodeURIComponent(c.roomCode)}/seats`,{method:"POST",body:JSON.stringify({actorId:b.id,name:l,avatar:n})}),H(`已添加代记座位「${l}」`),X()}catch(d){H(d.message||"添加失败")}};document.getElementById("btn-add-cancel").addEventListener("click",X),document.getElementById("btn-add-confirm").addEventListener("click",a),s.addEventListener("keydown",l=>{l.key==="Enter"&&a()})}function kt(){const t=Te();ye("房间与主题设置",`
      <div class="space-y-4 text-xs">
        <!-- Theme Picker -->
        <div class="p-3.5 rounded-2xl border space-y-2.5" style="background: var(--surface-subtle); border-color: var(--border-soft)">
          <div class="font-bold flex items-center gap-1.5">${S("Palette",14)}<span>牌桌皮肤（仅自己生效）</span></div>
          <div class="grid grid-cols-3 gap-2">
            ${Me.map(e=>`
              <button type="button" data-stheme="${e.id}" class="btn-stheme btn-press p-2.5 rounded-xl border-2 text-left space-y-1"
                style="${ke===e.id?"border-color: var(--brand); background: var(--surface)":"border-color: transparent; background: var(--surface)"}">
                <span class="w-4 h-4 rounded-full inline-block" style="background: ${e.swatch}"></span>
                <div class="font-bold">${e.name}</div>
                <div style="color: var(--ink-muted)">${e.desc}</div>
              </button>
            `).join("")}
          </div>
        </div>

        <!-- Room Info -->
        <div class="p-3.5 rounded-2xl border space-y-2" style="background: var(--surface-subtle); border-color: var(--border-soft)">
          <div class="flex items-center justify-between">
            <span class="font-bold">房间号</span>
            <span class="font-extrabold text-sm num" style="color: var(--brand)">${x(He(c.roomCode))}</span>
          </div>
          <div class="flex items-center gap-2">
            <input id="set-room-name" type="text" maxlength="32" ${t?"":"disabled"} value="${x(c.name)}"
              class="flex-1 min-w-0 px-3 py-2 rounded-xl text-sm font-semibold border"
              style="background: var(--surface); border-color: var(--border-soft); color: var(--ink)" />
            ${t?'<button type="button" id="btn-save-rname" class="btn-press btn-brand px-3.5 py-2 rounded-xl font-bold">改名</button>':""}
          </div>
        </div>

        ${t?`
          <div class="p-3.5 rounded-2xl border space-y-3" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <label class="flex items-center justify-between cursor-pointer">
              <span class="font-semibold">颜色习惯：红正绿负（牌桌默认）</span>
              <input id="opt-red-pos" type="checkbox" ${c.redPositive!==!1?"checked":""} />
            </label>
            <div class="pt-2.5 border-t flex items-center justify-between gap-2" style="border-color: var(--border-soft)">
              <div>
                <div class="font-bold">开启新一轮（全体积分归零）</div>
                <div class="mt-0.5" style="color: var(--ink-muted)">当前第 ${c.epoch||1} 轮 · 保留所有座位</div>
              </div>
              <button type="button" id="btn-reset-epoch" class="btn-press px-3 py-1.5 rounded-lg font-bold shrink-0" style="background: var(--pos-red-soft); color: var(--pos-red)">清零重开</button>
            </div>
          </div>
        `:'<div class="p-3 rounded-xl border text-center" style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink-muted)">房间改名与清零重开由房主操作</div>'}
      </div>
    `,""),document.querySelectorAll(".btn-stheme").forEach(e=>{e.addEventListener("click",()=>{ze(e.dataset.stheme),G("tap"),J(),kt()})}),t&&(document.getElementById("btn-save-rname").addEventListener("click",async()=>{const e=document.getElementById("set-room-name").value.trim();if(e)try{await te(`/api/rooms/${encodeURIComponent(c.roomCode)}/settings`,{method:"PATCH",body:JSON.stringify({actorId:b.id,name:e})}),H("房间名已更新")}catch(n){H(n.message||"修改失败")}}),document.getElementById("opt-red-pos").addEventListener("change",async e=>{try{await te(`/api/rooms/${encodeURIComponent(c.roomCode)}/settings`,{method:"PATCH",body:JSON.stringify({actorId:b.id,redPositive:e.target.checked})})}catch(n){H(n.message||"修改失败")}}),document.getElementById("btn-reset-epoch").addEventListener("click",async()=>{try{await te(`/api/rooms/${encodeURIComponent(c.roomCode)}/settings`,{method:"PATCH",body:JSON.stringify({actorId:b.id,resetEpoch:!0})}),X(),H("已开启新一轮，全员积分已归零")}catch(e){H(e.message||"操作失败")}}))}function hr(){const t=De(),e=[...ce()].sort((s,a)=>(t[a.id]||0)-(t[s.id]||0)),n=[`【${c.name} 积分战报】`,`房间号：${c.roomCode} | 第 ${c.epoch||1} 轮 | 共 ${$e().length} 笔给分`,"————————————"];return e.forEach((s,a)=>{n.push(`第${a+1}名 ${s.name}：${z(t[s.id]||0)} 分`)}),n.join(`
`)}function gr(){const t=$e();if(!t.length){H("暂无流水可导出");return}const e=[["序号","时间","出分方","收分方","分值","牌型标签"]];t.forEach((d,k)=>{(d.items||[]).forEach(L=>{e.push([k+1,rt(d.createdAt),ee(L.fromId),ee(L.toId),L.amount,d.tag||""])})});const n="\uFEFF"+e.map(d=>d.join(",")).join(`
`),s=new Blob([n],{type:"text/csv;charset=utf-8"}),a=URL.createObjectURL(s),l=document.createElement("a");l.href=a,l.download=`${c.name}_给分明细.csv`,document.body.appendChild(l),l.click(),document.body.removeChild(l),URL.revokeObjectURL(a),H("已导出 CSV 明细")}document.addEventListener("keydown",t=>{t.key==="Escape"&&X()});async function kr(){try{We=await te("/api/server-info")}catch{}ie?await Ye(ie):J()}kr();
