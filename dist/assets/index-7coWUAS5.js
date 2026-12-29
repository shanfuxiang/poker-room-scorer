(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))r(n);new MutationObserver(n=>{for(const s of n)if(s.type==="childList")for(const a of s.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&r(a)}).observe(document,{childList:!0,subtree:!0});function o(n){const s={};return n.integrity&&(s.integrity=n.integrity),n.referrerPolicy&&(s.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?s.credentials="include":n.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function r(n){if(n.ep)return;n.ep=!0;const s=o(n);fetch(n.href,s)}})();const Q=[{id:"bunny",label:"软萌兔",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#bfdbfe"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg1)"/><ellipse cx="23.5" cy="18" rx="5.2" ry="12.5" fill="#ffffff" stroke="#334155" stroke-width="2"/><ellipse cx="40.5" cy="18" rx="5.2" ry="12.5" fill="#ffffff" stroke="#334155" stroke-width="2"/><ellipse cx="23.5" cy="18.5" rx="2.4" ry="7.2" fill="#fbcfe8"/><ellipse cx="40.5" cy="18.5" rx="2.4" ry="7.2" fill="#fbcfe8"/><circle cx="32" cy="37" r="15.5" fill="#ffffff" stroke="#334155" stroke-width="2"/><circle cx="26.5" cy="35" r="2.3" fill="#0f172a"/><circle cx="37.5" cy="35" r="2.3" fill="#0f172a"/><circle cx="27.3" cy="34.2" r="0.8" fill="#fff"/><circle cx="38.3" cy="34.2" r="0.8" fill="#fff"/><ellipse cx="22" cy="39.5" rx="3" ry="1.8" fill="#fda4af" opacity="0.75"/><ellipse cx="42" cy="39.5" rx="3" ry="1.8" fill="#fda4af" opacity="0.75"/><path d="M29.2 39.5 Q32 42 34.8 39.5" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round"/><circle cx="47" cy="51.5" r="8.5" fill="#fde047" stroke="#334155" stroke-width="1.8"/><circle cx="44.5" cy="50" r="1.3" fill="#0f172a"/><circle cx="49.5" cy="50" r="1.3" fill="#0f172a"/><path d="M46 52.5 l1 1.6 l1-1.6" fill="#f97316"/></svg>'},{id:"boss",label:"牌神哥",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="100%" stop-color="#fde68a"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg2)"/><path d="M12 60 C12 46 21 41 32 41 C43 41 52 46 52 60" fill="#1e293b"/><path d="M26.5 41 L32 54 L37.5 41" fill="#ffffff"/><path d="M30 43 L32 53 L34 43 Z" fill="#dc2626"/><circle cx="32" cy="27" r="13.5" fill="#fed7aa" stroke="#78350f" stroke-width="1.8"/><path d="M18.5 24 C19.5 12.5 44.5 12.5 45.5 24 C40 18.5 24 18.5 18.5 24 Z" fill="#0f172a"/><rect x="20.5" y="23" width="9.5" height="6" rx="2.4" fill="#0f172a"/><rect x="34" y="23" width="9.5" height="6" rx="2.4" fill="#0f172a"/><line x1="30" y1="25.5" x2="34" y2="25.5" stroke="#0f172a" stroke-width="2"/><path d="M22.5 24.8 L25.5 24.8" stroke="#94a3b8" stroke-width="1.2" stroke-linecap="round"/><path d="M36 24.8 L39 24.8" stroke="#94a3b8" stroke-width="1.2" stroke-linecap="round"/><path d="M27.8 33.8 Q32 36.8 36.2 33.8" fill="none" stroke="#78350f" stroke-width="2" stroke-linecap="round"/></svg>'},{id:"shiba",label:"招财柴",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffedd5"/><stop offset="100%" stop-color="#fed7aa"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg3)"/><polygon points="15,28 20,10 30,22" fill="#f59e0b" stroke="#78350f" stroke-width="1.8" stroke-linejoin="round"/><polygon points="49,28 44,10 34,22" fill="#f59e0b" stroke="#78350f" stroke-width="1.8" stroke-linejoin="round"/><circle cx="32" cy="36.5" r="16.5" fill="#f59e0b" stroke="#78350f" stroke-width="1.8"/><ellipse cx="32" cy="42" rx="12.5" ry="10.5" fill="#fffbeb"/><circle cx="25.5" cy="33" r="2.3" fill="#0f172a"/><circle cx="38.5" cy="33" r="2.3" fill="#0f172a"/><circle cx="26.2" cy="32.2" r="0.8" fill="#fff"/><circle cx="39.2" cy="32.2" r="0.8" fill="#fff"/><ellipse cx="25.5" cy="28.5" rx="2.3" ry="1.3" fill="#fffbeb"/><ellipse cx="38.5" cy="28.5" rx="2.3" ry="1.3" fill="#fffbeb"/><ellipse cx="32" cy="38.5" rx="3" ry="2.2" fill="#0f172a"/><path d="M28.5 42.5 Q32 45.5 35.5 42.5" fill="none" stroke="#78350f" stroke-width="1.9" stroke-linecap="round"/></svg>'},{id:"cat",label:"布偶猫",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fce7f3"/><stop offset="100%" stop-color="#fbcfe8"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg4)"/><polygon points="16,30 20,12 31,23" fill="#ffffff" stroke="#831843" stroke-width="1.9" stroke-linejoin="round"/><polygon points="48,30 44,12 33,23" fill="#ffffff" stroke="#831843" stroke-width="1.9" stroke-linejoin="round"/><polygon points="19.5,26.5 21.5,16.5 28,23" fill="#f9a8d4"/><polygon points="44.5,26.5 42.5,16.5 36,23" fill="#f9a8d4"/><circle cx="32" cy="37.5" r="15.5" fill="#ffffff" stroke="#831843" stroke-width="1.9"/><circle cx="26" cy="35.5" r="2.5" fill="#0284c7"/><circle cx="38" cy="35.5" r="2.5" fill="#0284c7"/><circle cx="26.8" cy="34.6" r="0.9" fill="#fff"/><circle cx="38.8" cy="34.6" r="0.9" fill="#fff"/><ellipse cx="21.5" cy="40" rx="2.8" ry="1.7" fill="#f472b6" opacity="0.65"/><ellipse cx="42.5" cy="40" rx="2.8" ry="1.7" fill="#f472b6" opacity="0.65"/><path d="M29 40 Q32 42.8 35 40" fill="none" stroke="#831843" stroke-width="1.9" stroke-linecap="round"/></svg>'},{id:"panda",label:"滚滚",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#dcfce7"/><stop offset="100%" stop-color="#bbf7d0"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg5)"/><circle cx="18.5" cy="21" r="7" fill="#1e293b"/><circle cx="45.5" cy="21" r="7" fill="#1e293b"/><circle cx="32" cy="36" r="16" fill="#ffffff" stroke="#1e293b" stroke-width="2"/><ellipse cx="25" cy="35" rx="4.5" ry="5.5" transform="rotate(-15 25 35)" fill="#1e293b"/><ellipse cx="39" cy="35" rx="4.5" ry="5.5" transform="rotate(15 39 35)" fill="#1e293b"/><circle cx="25.5" cy="34" r="1.7" fill="#ffffff"/><circle cx="38.5" cy="34" r="1.7" fill="#ffffff"/><ellipse cx="32" cy="40.5" rx="2.6" ry="1.8" fill="#1e293b"/><path d="M29 43.5 Q32 46 35 43.5" fill="none" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round"/></svg>'},{id:"fox",label:"灵狐",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg6" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ede9fe"/><stop offset="100%" stop-color="#ddd6fe"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg6)"/><polygon points="15,30 20,12 31,24" fill="#ea580c" stroke="#7c2d12" stroke-width="1.9" stroke-linejoin="round"/><polygon points="49,30 44,12 33,24" fill="#ea580c" stroke="#7c2d12" stroke-width="1.9" stroke-linejoin="round"/><ellipse cx="32" cy="37.5" rx="17" ry="14" fill="#ea580c" stroke="#7c2d12" stroke-width="1.9"/><path d="M16 39.5 Q24 35.5 32 49.5 Q40 35.5 48 39.5 Q44 51.5 32 51.5 Q20 51.5 16 39.5 Z" fill="#ffffff"/><circle cx="25.5" cy="34.5" r="2.2" fill="#0f172a"/><circle cx="38.5" cy="34.5" r="2.2" fill="#0f172a"/><circle cx="32" cy="43.5" r="2.5" fill="#0f172a"/></svg>'},{id:"spade",label:"黑桃A",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg7" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0e7ff"/><stop offset="100%" stop-color="#c7d2fe"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg7)"/><rect x="15" y="10" width="34" height="44" rx="6" fill="#ffffff" stroke="#312e81" stroke-width="2"/><text x="21" y="22" font-size="12" font-weight="bold" fill="#1e1b4b">A</text><text x="32" y="42" text-anchor="middle" font-size="22" fill="#1e1b4b">♠</text></svg>'},{id:"heart",label:"红桃A",svg:'<svg viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="av_bg8" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffe4e6"/><stop offset="100%" stop-color="#fecdd3"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#av_bg8)"/><rect x="15" y="10" width="34" height="44" rx="6" fill="#ffffff" stroke="#9f1239" stroke-width="2"/><text x="21" y="22" font-size="12" font-weight="bold" fill="#e11d48">A</text><text x="32" y="42" text-anchor="middle" font-size="22" fill="#e11d48">♥</text></svg>'}];function W(t){return(Q.find(e=>e.id===t)||Q[0]).svg}function Ae(t){return Q[Math.abs(t)%Q.length].id}const ye="poker_cn_profile_v1",Me="poker_cn_recent_rooms_v1",_e=["炸弹","春天","双上","关门","翻倍","单下","买马","清一色"],fe=["var(--chart-1)","var(--chart-2)","var(--chart-3)","var(--chart-4)","var(--chart-5)","var(--chart-6)"];function Re(t){try{return localStorage.getItem(t)}catch{return null}}function $e(t,e){try{localStorage.setItem(t,e)}catch{}}function Ge(){const t=Re(ye);if(t)try{const o=JSON.parse(t);if(o&&o.id)return o}catch{}const e={id:"p_"+Date.now().toString(36)+"_"+Math.random().toString(36).slice(2,7),name:"",avatar:Ae(Math.floor(Math.random()*Q.length))};return $e(ye,JSON.stringify(e)),e}function de(){$e(ye,JSON.stringify(c))}function Je(){const t=Re(Me);if(!t)return[];try{const e=JSON.parse(t);return Array.isArray(e)?e:[]}catch{return[]}}function ie(t){!t||!t.roomCode||(J=J.filter(e=>e.roomCode!==t.roomCode),J.unshift({roomCode:t.roomCode,name:t.name,seatsCount:(t.seats||[]).length,updatedAt:Date.now()}),J=J.slice(0,10),$e(Me,JSON.stringify(J)))}const c=Ge();let J=Je(),ge={lanOrigin:null,port:null},V=Fe(),d=null,R=V?"loading_room":"lobby",Z=null,ce=!1,he=null,le=null,F=!0,ke={},se="log",oe=null,je=null,P=!1;function Fe(){const e=(new URLSearchParams(window.location.search).get("room")||"").trim();return/^[0-9]{6,10}$/.test(e)?e:null}function Ee(t){const e=new URL(window.location.href);t?e.searchParams.set("room",t):e.searchParams.delete("room"),window.history.replaceState({},"",e.toString()),V=t}function Qe(t){const e=window.location;return`${(e.hostname==="localhost"||e.hostname==="127.0.0.1")&&ge.lanOrigin?ge.lanOrigin:e.origin}/?room=${encodeURIComponent(t)}`}function m(t){return Math.round((Number(t)||0)*100)/100}function L(t){const e=m(t);return e>0?"+"+e:e<0?String(e):"0"}function u(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ie(t){const e=new Date(t);return`${String(e.getHours()).padStart(2,"0")}:${String(e.getMinutes()).padStart(2,"0")}`}function M(t){const e=m(t);return e===0?"var(--ink-muted)":(d?d.redPositive!==!1:!0)?e>0?"var(--pos-red)":"var(--neg-green)":e>0?"var(--neg-green)":"var(--pos-red)"}function H(){return(d==null?void 0:d.seats)||[]}function te(){return(d==null?void 0:d.transfers)||[]}function ee(t){return H().find(e=>e.id===t)}function O(t){const e=ee(t);return e?e.name:"已离座"}function re(){return!!(d&&d.hostId===c.id)}async function q(t,e={}){const o=await fetch(t,{headers:{"Content-Type":"application/json",...e.headers||{}},...e}),r=await o.json().catch(()=>({}));if(!o.ok)throw new Error(r.error||`请求失败 (${o.status})`);return r}let G=null;function j(t){if(F)try{const e=window.AudioContext||window.webkitAudioContext;if(!e)return;G||(G=new e),G.state==="suspended"&&G.resume();const o=G.currentTime,r=G.createOscillator(),n=G.createGain();r.connect(n),n.connect(G.destination),t==="give"?(r.type="triangle",r.frequency.setValueAtTime(587.3,o),r.frequency.exponentialRampToValueAtTime(987.7,o+.09),n.gain.setValueAtTime(.08,o),n.gain.exponentialRampToValueAtTime(.001,o+.16),r.start(o),r.stop(o+.16)):t==="tap"?(r.type="sine",r.frequency.setValueAtTime(720,o),n.gain.setValueAtTime(.024,o),n.gain.exponentialRampToValueAtTime(.001,o+.035),r.start(o),r.stop(o+.035)):(r.type="sine",r.frequency.setValueAtTime(420,o),r.frequency.exponentialRampToValueAtTime(260,o+.09),n.gain.setValueAtTime(.06,o),n.gain.exponentialRampToValueAtTime(.001,o+.12),r.start(o),r.stop(o+.12))}catch{}}function ae(t){if(F){j("give");try{if("speechSynthesis"in window){window.speechSynthesis.cancel();const e=new SpeechSynthesisUtterance(t);e.lang="zh-CN",e.rate=1.08,e.volume=.95,window.speechSynthesis.speak(e)}}catch{}}}function We(t){const e=(t==null?void 0:t.items)||[];if(e.length)if(e.length===1){const o=e[0];ae(`${O(o.fromId)} 给 ${O(o.toId)} ${o.amount} 分`)}else{const o=m(e.reduce((s,a)=>s+Number(a.amount||0),0)),r=e.every(s=>s.fromId===e[0].fromId),n=e.every(s=>s.toId===e[0].toId);ae(r?`${O(e[0].fromId)} 批量给分，共 ${o} 分`:n?`${O(e[0].toId)} 收分，共 ${o} 分`:`已记录 ${e.length} 笔给分`)}}function be(){const t={};for(const e of H())t[e.id]=0;for(const e of te())for(const o of e.items||[])t[o.fromId]===void 0&&(t[o.fromId]=0),t[o.toId]===void 0&&(t[o.toId]=0),t[o.fromId]=m(t[o.fromId]-Number(o.amount||0)),t[o.toId]=m(t[o.toId]+Number(o.amount||0));return t}function Ne(){const t=be(),e={};for(const o of H())e[o.id]={score:m(t[o.id]||0),inCount:0,outCount:0,maxIn:0,streak:0,bestStreak:0,lastDelta:null};for(const o of te()){const r={};for(const n of o.items||[])r[n.fromId]=m((r[n.fromId]||0)-Number(n.amount||0)),r[n.toId]=m((r[n.toId]||0)+Number(n.amount||0));for(const[n,s]of Object.entries(r)){const a=e[n];a&&(a.lastDelta=s,s>0?(a.inCount++,s>a.maxIn&&(a.maxIn=s),a.streak=a.streak>0?a.streak+1:1,a.streak>a.bestStreak&&(a.bestStreak=a.streak)):s<0&&(a.outCount++,a.streak=a.streak<0?a.streak-1:-1))}}return e}function Ye(){const t={};for(const o of H())t[o.id]=0;const e=[{...t}];for(const o of te()){for(const r of o.items||[])t[r.fromId]!==void 0&&(t[r.fromId]=m(t[r.fromId]-Number(r.amount||0))),t[r.toId]!==void 0&&(t[r.toId]=m(t[r.toId]+Number(r.amount||0)));e.push({...t})}return e}function Oe(){if(clearTimeout(he),clearInterval(le),he=null,le=null,ce=!1,Z){try{Z.onclose=null,Z.close()}catch{}Z=null}}function ue(t){if(Oe(),!t)return;const o=`${window.location.protocol==="https:"?"wss:":"ws:"}//${window.location.host}/ws?room=${encodeURIComponent(t)}&playerId=${encodeURIComponent(c.id)}`,r=new WebSocket(o);Z=r,r.onopen=()=>{ce=!0,A(),le=setInterval(()=>{if(r.readyState===1)try{r.send(JSON.stringify({type:"ping"}))}catch{}},2e4)},r.onmessage=n=>{try{const s=JSON.parse(n.data);if(s.type==="room_state"&&s.room)d=s.room,ie(d),A();else if(s.type==="transfer_added"&&s.room){d=s.room,ie(d);const a=s.transfer;if(a&&a.items){const v={};for(const w of a.items)v[w.fromId]=m((v[w.fromId]||0)-Number(w.amount||0)),v[w.toId]=m((v[w.toId]||0)+Number(w.amount||0));ke=v,We(a),setTimeout(()=>{ke={}},1650)}oe=null,A()}else s.type==="presence"&&d&&(d.onlineIds=s.onlineIds||[],A())}catch{}},r.onclose=()=>{ce=!1,clearInterval(le),le=null,R==="room"&&V===t&&(A(),he=setTimeout(()=>{R==="room"&&V===t&&ue(t)},2e3))}}document.addEventListener("visibilitychange",()=>{document.visibilityState==="visible"&&R==="room"&&V&&(!Z||Z.readyState!==1)&&ue(V)});async function Ke(t,e){if(!P){P=!0,A();try{c.name=t.trim().slice(0,16)||"房主",c.avatar=e||c.avatar,de(),d=(await q("/api/rooms",{method:"POST",body:JSON.stringify({playerId:c.id,playerName:c.name,avatar:c.avatar})})).room,ie(d),Ee(d.roomCode),R="room",ue(d.roomCode),A(),X()}catch(o){S(o.message||"创建房间失败")}finally{P=!1,A()}}}async function we(t){R="loading_room",Ee(t),A();try{d=(await q(`/api/rooms/${encodeURIComponent(t)}`)).room,(d.seats||[]).some(r=>r.id===c.id)?(ie(d),R="room",ue(t)):R="invite_join",A()}catch{d=null,R="not_found",A()}}async function Ze(t,e,o){var r;if(!P){P=!0,A();try{c.name=e.trim().slice(0,16)||`玩家${(((r=d==null?void 0:d.seats)==null?void 0:r.length)||0)+1}`,c.avatar=o||c.avatar,de(),d=(await q(`/api/rooms/${encodeURIComponent(t)}/join`,{method:"POST",body:JSON.stringify({playerId:c.id,playerName:c.name,avatar:c.avatar})})).room,ie(d),R="room",ue(t),S(`已加入 ${d.name}`)}catch(n){S(n.message||"加入房间失败")}finally{P=!1,A()}}}function Se(){Oe(),d=null,Ee(null),R="lobby",A()}async function qe(t,e){if(!d)return!1;try{return await q(`/api/rooms/${encodeURIComponent(d.roomCode)}/transfers`,{method:"POST",body:JSON.stringify({createdBy:c.id,items:t,tag:e})}),!0}catch(o){return S(o.message||"给分失败"),!1}}async function Ue(t){if(!(!d||!t))try{await q(`/api/rooms/${encodeURIComponent(d.roomCode)}/transfers/${encodeURIComponent(t)}?actorId=${encodeURIComponent(c.id)}`,{method:"DELETE"}),j("undo"),S("已撤回该笔给分")}catch(e){S(e.message||"撤回失败")}}function Le(){if(document.getElementById("overlay"))return;const t=document.createElement("div");t.innerHTML=`
    <div id="overlay" class="hidden fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      style="background: rgba(15, 23, 42, 0.48); backdrop-filter: blur(3px);">
      <div id="sheet" class="w-full max-w-[460px] card-surface rounded-t-3xl sm:rounded-3xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl sheet-in">
        <div class="pt-2.5 pb-0.5 flex justify-center sm:hidden">
          <div class="w-10 h-1 rounded-full" style="background: var(--border-soft)"></div>
        </div>
        <div class="px-4 py-3 border-b flex items-center justify-between gap-2 shrink-0" style="border-color: var(--border-soft)">
          <h2 id="sheet-title" class="text-base font-bold truncate">操作</h2>
          <button id="sheet-close" type="button" class="btn-press w-8 h-8 rounded-full flex items-center justify-center text-xs" style="background: var(--surface-subtle); color: var(--ink-muted)" aria-label="关闭">✕</button>
        </div>
        <div id="sheet-body" class="p-4 overflow-y-auto space-y-4"></div>
        <div id="sheet-footer" class="hidden px-4 py-3 border-t flex items-center justify-end gap-2 shrink-0" style="border-color: var(--border-soft); background: var(--surface-subtle)"></div>
      </div>
    </div>
    <div id="toast" class="hidden fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full text-xs font-semibold shadow-xl whitespace-nowrap" style="background: var(--ink); color: var(--surface)"></div>
  `,document.body.appendChild(t),document.getElementById("sheet-close").addEventListener("click",N),document.getElementById("overlay").addEventListener("click",e=>{e.target===e.currentTarget&&N()})}function S(t){Le();const e=document.getElementById("toast");e.textContent=t,e.classList.remove("hidden"),clearTimeout(je),je=setTimeout(()=>e.classList.add("hidden"),2400)}function Y(t,e,o){Le(),document.getElementById("sheet-title").textContent=t,document.getElementById("sheet-body").innerHTML=e;const r=document.getElementById("sheet-footer");o?(r.innerHTML=o,r.classList.remove("hidden")):(r.innerHTML="",r.classList.add("hidden")),document.getElementById("overlay").classList.remove("hidden")}function N(){const t=document.getElementById("overlay");t&&t.classList.add("hidden")}async function Pe(t,e){try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(t),S(e||"已复制");return}}catch{}try{const o=document.createElement("textarea");o.value=t,o.style.position="fixed",o.style.opacity="0",document.body.appendChild(o),o.select(),document.execCommand("copy"),document.body.removeChild(o),S(e||"已复制")}catch{Y("请手动复制",`<textarea readonly rows="5" class="w-full p-3 rounded-xl text-xs border" style="background: var(--surface-subtle); border-color: var(--border-soft)">${u(t)}</textarea>`,"")}}function A(){Le();const t=document.getElementById("app");if(R==="loading_room"){t.innerHTML=`
      <div class="phone-shell min-h-screen sm:min-h-[680px] flex flex-col items-center justify-center max-w-[460px] mx-auto sm:rounded-[28px] sm:border p-6 text-center gap-3" style="border-color: var(--border-soft)">
        <div class="w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-lg" style="background: var(--brand-soft); color: var(--brand)">♠</div>
        <div class="text-sm font-semibold">正在连接房间 ${u(V||"")}…</div>
      </div>
    `;return}if(R==="not_found"){t.innerHTML=`
      <div class="phone-shell min-h-screen sm:min-h-[680px] flex flex-col items-center justify-center max-w-[460px] mx-auto sm:rounded-[28px] sm:border p-6 text-center gap-4" style="border-color: var(--border-soft)">
        <div class="text-base font-bold">未找到房间 ${u(V||"")}</div>
        <p class="text-xs" style="color: var(--ink-muted)">请核对 8 位房间号是否正确，或返回大厅创建新房间</p>
        <button id="btn-back-lobby" type="button" class="btn-press btn-brand px-5 py-2.5 rounded-xl text-sm font-bold">返回房间大厅</button>
      </div>
    `,document.getElementById("btn-back-lobby").addEventListener("click",Se);return}if(R==="invite_join"&&d){et(t);return}if(R==="room"&&d){tt(t);return}Xe(t)}function Xe(t){let e=c.avatar;const o=()=>{t.innerHTML=`
      <div class="phone-shell min-h-screen sm:min-h-[680px] flex flex-col max-w-[460px] mx-auto sm:rounded-[28px] sm:border overflow-hidden" style="border-color: var(--border-soft)">
        <header class="hero-header px-5 pt-6 pb-7 select-none">
          <svg class="absolute inset-0 w-full h-full pointer-events-none opacity-[0.07]" aria-hidden="true" viewBox="0 0 460 150" preserveAspectRatio="xMidYMid slice">
            <text x="24" y="68" font-size="52" fill="currentColor" transform="rotate(-14 24 68)">♠</text>
            <text x="152" y="132" font-size="44" fill="currentColor" transform="rotate(10 152 132)">♥</text>
            <text x="315" y="54" font-size="48" fill="currentColor" transform="rotate(16 315 54)">♣</text>
            <text x="405" y="128" font-size="54" fill="currentColor" transform="rotate(-12 405 128)">♦</text>
          </svg>
          <div class="relative z-10 space-y-1">
            <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full glass-pill text-xs font-medium">
              <span>♠ ♥ ♣ ♦</span>
              <span>国内直连 · 免登录即开即用</span>
            </div>
            <h1 class="text-xl font-extrabold tracking-tight pt-1">多人打牌记分房间</h1>
            <p class="text-xs opacity-80">4 人扫码进同房 · 毫秒同步给分 · 中文语音播报</p>
          </div>
        </header>

        <main class="flex-1 px-4 py-4 space-y-4">
          <!-- My Profile + Create Room -->
          <section class="card-surface rounded-2xl p-4 space-y-3.5">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-2xl overflow-hidden border shrink-0" style="border-color: var(--border-soft)">${W(e)}</div>
              <div class="flex-1 min-w-0">
                <label class="text-xs font-medium block mb-1" style="color: var(--ink-muted)">我的牌桌昵称</label>
                <input id="lobby-name-inp" type="text" maxlength="16" value="${u(c.name)}" placeholder="输入昵称（如：祥、林66）"
                  class="w-full px-3 py-2 rounded-xl text-sm font-semibold border focus:outline-none"
                  style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
              </div>
            </div>

            <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              ${Q.map(s=>`
                <button type="button" data-lav="${s.id}" class="btn-lav btn-press p-1 rounded-xl border shrink-0"
                  style="${e===s.id?"border-color: var(--brand); background: var(--brand-soft)":"border-color: var(--border-soft); background: var(--surface-subtle)"}">
                  <div class="w-8 h-8 rounded-lg overflow-hidden">${s.svg}</div>
                </button>
              `).join("")}
            </div>

            <button id="btn-create-room" type="button" ${P?"disabled":""}
              class="btn-press btn-brand w-full py-3 rounded-xl text-sm font-bold">
              ${P?"正在建房…":"创建新房间（自动生成二维码）"}
            </button>
          </section>

          <!-- Join Room by Code -->
          <section class="card-surface rounded-2xl p-4 space-y-2.5">
            <div class="text-sm font-bold">输入 8 位房号加入</div>
            <div class="flex items-center gap-2">
              <input id="join-code-inp" type="text" inputmode="numeric" maxlength="10" placeholder="输入房间号（如 24719250）"
                class="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl text-sm font-semibold num border focus:outline-none"
                style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
              <button id="btn-join-code" type="button" ${P?"disabled":""}
                class="btn-press btn-brand px-4 py-2.5 rounded-xl text-sm font-bold shrink-0">
                进房
              </button>
            </div>
          </section>

          <!-- Recent Rooms -->
          ${J.length>0?`
            <section class="card-surface rounded-2xl p-4 space-y-2.5">
              <div class="flex items-center justify-between">
                <span class="text-sm font-bold">最近去过的房间</span>
                <span class="text-xs" style="color: var(--ink-muted)">点击快速重进</span>
              </div>
              <div class="space-y-2">
                ${J.slice(0,6).map(s=>`
                  <button type="button" data-reenter="${u(s.roomCode)}"
                    class="btn-reenter btn-press w-full p-3 rounded-xl border text-left flex items-center justify-between gap-2"
                    style="background: var(--surface-subtle); border-color: var(--border-soft)">
                    <div class="min-w-0">
                      <div class="text-sm font-bold truncate">${u(s.name)}</div>
                      <div class="text-xs mt-0.5 num" style="color: var(--ink-muted)">房号 ${u(s.roomCode)} · ${s.seatsCount} 人</div>
                    </div>
                    <span class="text-xs font-bold shrink-0" style="color: var(--brand)">进入 →</span>
                  </button>
                `).join("")}
              </div>
            </section>
          `:""}
        </main>
      </div>
    `;const r=document.getElementById("lobby-name-inp");t.querySelectorAll(".btn-lav").forEach(s=>{s.addEventListener("click",()=>{c.name=r.value.trim(),e=s.dataset.lav,c.avatar=e,de(),j("tap"),o()})}),document.getElementById("btn-create-room").addEventListener("click",()=>{const s=r.value.trim()||"房主";Ke(s,e)});const n=()=>{const s=(document.getElementById("join-code-inp").value||"").replace(/\D/g,"");if(s.length<6||s.length>10){S("请输入 6–10 位数字房间号");return}c.name=r.value.trim(),c.avatar=e,de(),we(s)};document.getElementById("btn-join-code").addEventListener("click",n),document.getElementById("join-code-inp").addEventListener("keydown",s=>{s.key==="Enter"&&n()}),t.querySelectorAll(".btn-reenter").forEach(s=>{s.addEventListener("click",()=>we(s.dataset.reenter))})};o()}function et(t){let e=c.avatar;const o=()=>{const r=d.seats||[];t.innerHTML=`
      <div class="phone-shell min-h-screen sm:min-h-[680px] flex flex-col max-w-[460px] mx-auto sm:rounded-[28px] sm:border overflow-hidden" style="border-color: var(--border-soft)">
        <header class="hero-header px-5 pt-7 pb-7 text-center space-y-1.5">
          <div class="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full glass-pill text-xs font-semibold">
            <span>房号 ${u(d.roomCode)}</span>
            <span>·</span>
            <span>已有 ${r.length} 人在座</span>
          </div>
          <h1 class="text-xl font-extrabold tracking-tight pt-1">${u(d.name)}</h1>
          <p class="text-xs opacity-85">填个昵称即可入座，与牌友同步记分</p>
        </header>

        <main class="flex-1 p-4 flex flex-col justify-center space-y-4">
          <section class="card-surface rounded-2xl p-5 space-y-4">
            <div class="flex items-center justify-center -space-x-2">
              ${r.slice(0,6).map(a=>`
                <div class="w-11 h-11 rounded-2xl overflow-hidden border-2 shadow-xs" style="border-color: var(--surface)" title="${u(a.name)}">${W(a.avatar)}</div>
              `).join("")}
            </div>

            <div class="space-y-2">
              <label class="text-xs font-medium block" style="color: var(--ink-muted)">输入你的昵称</label>
              <input id="invite-name-inp" type="text" maxlength="16" value="${u(c.name)}" placeholder="如：玩家${r.length+1}"
                class="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold border focus:outline-none"
                style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
            </div>

            <div class="space-y-1.5">
              <span class="text-xs font-medium block" style="color: var(--ink-muted)">选个头像</span>
              <div class="grid grid-cols-4 gap-2">
                ${Q.map(a=>`
                  <button type="button" data-iav="${a.id}" class="btn-iav btn-press p-1.5 rounded-xl border flex flex-col items-center gap-1"
                    style="${e===a.id?"border-color: var(--brand); background: var(--brand-soft)":"border-color: var(--border-soft); background: var(--surface-subtle)"}">
                    <div class="w-10 h-10 rounded-lg overflow-hidden">${a.svg}</div>
                    <span class="text-xs" style="color: var(--ink-muted)">${a.label}</span>
                  </button>
                `).join("")}
              </div>
            </div>

            <button id="btn-confirm-join" type="button" ${P?"disabled":""}
              class="btn-press btn-brand w-full py-3 rounded-xl text-sm font-bold">
              ${P?"正在入座…":"立即入座"}
            </button>
            <button id="btn-cancel-join" type="button" class="w-full text-center text-xs font-medium hover:underline" style="color: var(--ink-muted)">
              返回大厅
            </button>
          </section>
        </main>
      </div>
    `;const n=document.getElementById("invite-name-inp");t.querySelectorAll(".btn-iav").forEach(a=>{a.addEventListener("click",()=>{c.name=n.value.trim(),e=a.dataset.iav,j("tap"),o()})});const s=()=>{Ze(d.roomCode,n.value.trim(),e)};document.getElementById("btn-confirm-join").addEventListener("click",s),n.addEventListener("keydown",a=>{a.key==="Enter"&&s()}),document.getElementById("btn-cancel-join").addEventListener("click",Se)};o()}function tt(t){const e=H(),o=te(),r=new Set(d.onlineIds||[]),n=Ne(),s=Math.max(1,...e.map(f=>{var h;return Math.abs(((h=n[f.id])==null?void 0:h.score)||0)})),v=[...e].sort((f,h)=>{var $,E;return((($=n[h.id])==null?void 0:$.score)||0)-(((E=n[f.id])==null?void 0:E.score)||0)})[0],w=v?n[v.id].score:0,x=w>0?v.id:null,p=m(e.reduce((f,h)=>{var $;return f+((($=n[h.id])==null?void 0:$.score)||0)},0)),y=Math.abs(p)<.01,B=o.length?o[o.length-1]:null,I=!!(B&&(B.createdBy===c.id||re()));t.innerHTML=`
    <div class="phone-shell min-h-screen sm:min-h-0 flex flex-col max-w-[460px] mx-auto sm:rounded-[28px] sm:border overflow-hidden" style="border-color: var(--border-soft)">

      <!-- HERO ROOM HEADER -->
      <header class="hero-header px-4 pt-3.5 pb-5 select-none">
        <svg class="absolute inset-0 w-full h-full pointer-events-none opacity-[0.07]" aria-hidden="true" viewBox="0 0 460 150" preserveAspectRatio="xMidYMid slice">
          <text x="28" y="68" font-size="52" fill="currentColor" transform="rotate(-14 28 68)">♠</text>
          <text x="148" y="132" font-size="44" fill="currentColor" transform="rotate(10 148 132)">♥</text>
          <text x="310" y="54" font-size="48" fill="currentColor" transform="rotate(16 310 54)">♣</text>
          <text x="405" y="128" font-size="54" fill="currentColor" transform="rotate(-12 405 128)">♦</text>
        </svg>

        <div class="relative z-10 flex items-center justify-between gap-2">
          <button id="btn-home" type="button" title="返回房间大厅"
            class="btn-press glass-pill w-9 h-9 rounded-full flex items-center justify-center focus:outline-none" aria-label="房间大厅">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 10.5L12 3l9 7.5"></path>
              <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"></path>
              <path d="M9.5 21v-5.5h5V21"></path>
            </svg>
          </button>

          <button id="btn-open-qr-top" type="button" title="点击显示房间二维码邀请牌友"
            class="btn-press flex-1 min-w-0 flex flex-col items-center px-2 py-0.5 rounded-xl hover:bg-black/10">
            <h1 class="text-base font-bold tracking-tight truncate max-w-full">${u(d.name)}</h1>
            <span class="text-xs opacity-85 flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full inline-block" style="background: ${ce?"#4ade80":"#fbbf24"}"></span>
              <span>${ce?`${e.length} 人在座 · 实时联机`:"正在重连…"}</span>
            </span>
          </button>

          <div class="glass-pill flex items-center rounded-full h-9 px-1">
            <button id="btn-room-menu" type="button" title="房间设置"
              class="btn-press w-8 h-7 rounded-full flex items-center justify-center hover:bg-black/10" aria-label="房间设置">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="5.5" cy="12" r="1.9"></circle>
                <circle cx="12" cy="12" r="2.1"></circle>
                <circle cx="18.5" cy="12" r="1.9"></circle>
              </svg>
            </button>
            <span class="w-px h-3.5 bg-current opacity-25"></span>
            <button id="btn-open-qr" type="button" title="扫码邀请牌友"
              class="btn-press w-8 h-7 rounded-full flex items-center justify-center hover:bg-black/10" aria-label="扫码邀请">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
                <path d="M14 14h3v3h-3zM19 19h2v2h-2zM14 19h3"></path>
              </svg>
            </button>
          </div>
        </div>

        <!-- 3-Cell Live Summary Strip -->
        <div class="relative z-10 mt-3.5 grid grid-cols-3 gap-2">
          <button id="kpi-rounds" type="button" class="btn-press glass-pill rounded-xl px-2.5 py-2 text-left">
            <div class="text-xs opacity-75 leading-tight">已记笔数</div>
            <div class="text-sm font-bold num mt-0.5 truncate">${o.length} 笔</div>
          </button>
          <button id="kpi-leader" type="button" class="btn-press glass-pill rounded-xl px-2.5 py-2 text-left">
            <div class="text-xs opacity-75 leading-tight">当前领跑</div>
            <div class="text-sm font-bold num mt-0.5 truncate">${x?`${u(v.name)} ${L(w)}`:"旗鼓相当"}</div>
          </button>
          <button id="kpi-qr" type="button" class="btn-press glass-pill rounded-xl px-2.5 py-2 text-left">
            <div class="text-xs opacity-75 leading-tight">扫码进房</div>
            <div class="text-sm font-bold num mt-0.5 truncate">显示二维码</div>
          </button>
        </div>
      </header>

      <!-- SUB-TOOLBAR -->
      <div class="px-4 py-2.5 border-b flex items-center justify-between gap-2" style="background: var(--surface); border-color: var(--border-soft)">
        <div class="flex items-center gap-2">
          <button id="btn-add-seat" type="button"
            class="btn-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium"
            style="background: var(--surface-subtle); color: var(--ink)">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
              <circle cx="12" cy="12" r="9"></circle>
              <line x1="12" y1="8" x2="12" y2="16"></line>
              <line x1="8" y1="12" x2="16" y2="12"></line>
            </svg>
            <span>添加玩家</span>
          </button>
          <button id="btn-my-profile" type="button"
            class="btn-press px-2.5 py-1.5 rounded-lg text-xs font-medium"
            style="background: var(--surface-subtle); color: var(--ink-muted)">
            改名换头像
          </button>
        </div>

        <button id="btn-voice-toggle" type="button" role="switch" aria-checked="${F}"
          class="inline-flex items-center gap-2 text-xs font-medium">
          <span class="inline-flex items-center gap-1" style="color: var(--ink-muted)">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="opacity: ${F?"1":"0.35"}">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
            </svg>
            <span>语音播报</span>
          </span>
          <span class="switch-track ${F?"on":""}">
            <span class="switch-thumb"></span>
          </span>
        </button>
      </div>

      <!-- COLUMN LABELS -->
      <div class="grid grid-cols-[1fr_76px_78px] sm:grid-cols-[1fr_88px_86px] items-center px-6 sm:px-7 pt-3 pb-1.5 gap-1.5 sm:gap-2 text-xs font-medium select-none" style="color: var(--ink-muted)">
        <div>玩家</div>
        <div class="text-center">得分</div>
        <div class="text-right pr-2">操作</div>
      </div>

      <!-- PLAYER LIST + LIVE FEED -->
      <main class="flex-1 px-3.5 pb-4 space-y-2.5">
        <div class="space-y-2.5">
          ${e.map(f=>{const h=n[f.id]||{score:0,inCount:0,streak:0,lastDelta:null},$=f.id===c.id,E=f.id===d.hostId,i=x===f.id,k=r.has(f.id),D=M(h.score),K=ke[f.id],C=h.score===0?0:Math.max(8,Math.round(Math.abs(h.score)/s*100));let z="";$?z='<span class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1.5 py-[1px] rounded-full text-xs leading-tight font-bold shadow-xs whitespace-nowrap" style="background: var(--brand); color: var(--brand-ink)">自己</span>':E&&(z='<span class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1.5 py-[1px] rounded-full text-xs leading-tight font-bold badge-host shadow-xs whitespace-nowrap">房主</span>');let me=f.isVirtual?"代记位":k?"在线":"离线",ne=`<span class="text-xs inline-flex items-center gap-1" style="color: var(--ink-muted)">${f.isVirtual?"":`<span class="w-1.5 h-1.5 rounded-full inline-block" style="background:${k?"var(--neg-green)":"var(--border-soft)"}"></span>`}${$&&E?"房主 · ":""}${me}</span>`;return h.streak>=2?ne=`<span class="text-xs font-medium" style="color: var(--amber)">${h.streak} 连收 · 胜${h.inCount}</span>`:h.lastDelta!==null&&(ne=`<span class="text-xs num" style="color: var(--ink-muted)">上笔 <strong style="color:${M(h.lastDelta)}">${L(h.lastDelta)}</strong></span>`),`
              <article class="player-card ${$?"player-card-self":""} ${i&&!$?"player-card-leader":""} rounded-2xl relative overflow-hidden">
                <div class="grid grid-cols-[1fr_76px_78px] sm:grid-cols-[1fr_88px_86px] items-center px-3 sm:px-3.5 py-3.5 gap-1.5 sm:gap-2">
                  <button type="button" data-seat-profile="${u(f.id)}" class="btn-seat-profile flex items-center gap-2.5 sm:gap-3 min-w-0 text-left focus:outline-none group">
                    <div class="relative w-11 h-11 sm:w-12 sm:h-12 rounded-2xl shrink-0 border shadow-xs" style="border-color: var(--border-soft)">
                      <div class="w-full h-full rounded-2xl overflow-hidden">${W(f.avatar)}</div>
                      ${i?`
                        <span title="当前领跑" class="absolute -top-2 -left-1.5 w-5 h-5 rounded-full border flex items-center justify-center shadow-xs" style="background: var(--surface); border-color: var(--border-soft); color: var(--amber)">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M3 17l2-10 5 4 2-6 2 6 5-4 2 10H3zm0 2h18v2H3v-2z"/></svg>
                        </span>
                      `:""}
                      ${z}
                    </div>
                    <div class="min-w-0 flex-1 space-y-0.5">
                      <div class="text-sm font-bold truncate group-hover:underline">${u(f.name)}</div>
                      <div class="truncate">${ne}</div>
                    </div>
                  </button>

                  <div class="text-center relative">
                    <div class="text-xl sm:text-2xl font-extrabold num tracking-tight leading-none" style="color: ${D}">${L(h.score)}</div>
                    ${K?`<span class="delta-pop absolute -top-4 left-1/2 px-1.5 py-0.5 rounded-full text-xs font-bold num border shadow-sm pointer-events-none whitespace-nowrap" style="background: var(--surface); border-color: var(--border-soft); color:${M(K)}">${L(K)}</span>`:""}
                  </div>

                  <div class="flex justify-end">
                    ${$?`<button type="button" id="btn-batch-give" ${e.length<2?"disabled":""} class="btn-press btn-brand w-[76px] sm:w-[82px] py-2 rounded-xl text-xs font-bold">批量给分</button>`:`<button type="button" data-give-to="${u(f.id)}" class="btn-give btn-press btn-brand w-[76px] sm:w-[82px] py-2 rounded-xl text-xs font-bold">给分</button>`}
                  </div>
                </div>
                <div class="h-[2.5px] w-full" style="background: var(--surface-subtle)">
                  <div class="h-full transition-all duration-300" style="width:${C}%; background:${D}; opacity:${h.score===0?0:.72};"></div>
                </div>
              </article>
            `}).join("")}
        </div>

        <!-- LIVE ACTIVITY FEED CARD -->
        <section class="pt-2">
          <div class="card-surface rounded-2xl overflow-hidden">
            <div class="px-3.5 py-2.5 border-b flex items-center justify-between gap-2" style="border-color: var(--border-soft)">
              <div class="flex items-center gap-2 min-w-0">
                <span class="w-2 h-2 rounded-full shrink-0" style="background: ${y?"var(--neg-green)":"var(--amber)"}"></span>
                <span class="text-xs font-semibold truncate">${y?"牌桌动态 · 账目零和平衡":`牌桌动态 · 差额 ${L(p)}`}</span>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                ${I?'<button id="btn-feed-undo" type="button" class="btn-press px-2 py-0.5 rounded-md text-xs font-semibold" style="background: var(--pos-red-soft); color: var(--pos-red)">撤回上笔</button>':""}
                <button id="btn-feed-more" type="button" class="text-xs font-semibold hover:underline" style="color: var(--brand)">全部明细</button>
              </div>
            </div>
            <div class="p-3">
              ${o.length===0?`<div class="py-2 text-center space-y-2.5">
                    <div class="text-xs leading-relaxed" style="color: var(--ink-muted)">
                      ${e.length<4?`当前 ${e.length} 人在座，点下方显示二维码让牌友扫码秒进，或点「添加玩家」加代记座位。`:"牌友已就位！打完一手点右侧「给分」或「批量给分」，全桌实时同步并语音播报。"}
                    </div>
                    <button id="btn-feed-qr" type="button" class="btn-press px-3.5 py-1.5 rounded-lg text-xs font-bold" style="background: var(--brand-soft); color: var(--brand)">
                      显示房间二维码邀请牌友（房号 ${u(d.roomCode)}）
                    </button>
                  </div>`:`<div class="divide-y" style="border-color: var(--border-soft)">
                    ${o.slice(-3).reverse().map((f,h)=>{const $=o.length-1-h,E=f.items||[];let i="";if(E.length===1){const k=E[0];i=`<strong>${u(O(k.fromId))}</strong> <span style="color: var(--ink-muted)">给</span> <strong>${u(O(k.toId))}</strong> <strong class="num" style="color:${M(k.amount)}">${k.amount}分</strong>`}else{const k=m(E.reduce((C,z)=>C+Number(z.amount||0),0)),D=E.every(C=>C.fromId===E[0].fromId),K=E.every(C=>C.toId===E[0].toId);D?i=`<strong>${u(O(E[0].fromId))}</strong> <span style="color: var(--ink-muted)">批量给 ${E.length} 人</span> <strong class="num" style="color:${M(-k)}">共 ${k}分</strong>`:K?i=`<strong>${u(O(E[0].toId))}</strong> <span style="color: var(--ink-muted)">收 ${E.length} 人</span> <strong class="num" style="color:${M(k)}">+${k}分</strong>`:i=`<span>多人互转 ${E.length} 笔</span>`}return`
                        <div class="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2 text-xs">
                          <div class="flex items-center gap-1.5 min-w-0 truncate">
                            <span class="px-1.5 py-0.5 rounded font-semibold num shrink-0" style="background: var(--surface-subtle); color: var(--ink-muted)">#${$+1}</span>
                            <span class="truncate">${i}</span>
                            ${f.tag?`<span class="px-1.5 py-0.5 rounded-full font-medium shrink-0" style="background: var(--brand-soft); color: var(--brand)">${u(f.tag)}</span>`:""}
                          </div>
                          <span class="num shrink-0" style="color: var(--ink-muted)">${Ie(f.createdAt)}</span>
                        </div>
                      `}).join("")}
                  </div>`}
            </div>
          </div>
        </section>
      </main>

      <!-- STICKY BOTTOM BUTTON: 给分详情 -->
      <footer class="sticky bottom-0 z-20 px-3.5 py-3 border-t" style="background: color-mix(in srgb, var(--surface) 94%, transparent); border-color: var(--border-soft); backdrop-filter: blur(10px)">
        <button id="btn-details" type="button"
          class="btn-press w-full py-2.5 px-4 rounded-xl border text-sm font-bold flex items-center justify-center gap-2"
          style="border-color: var(--brand); color: var(--brand); background: var(--surface)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round">
            <path d="M8 6h13"></path>
            <path d="M8 12h13"></path>
            <path d="M8 18h13"></path>
            <circle cx="3.5" cy="6" r="1"></circle>
            <circle cx="3.5" cy="12" r="1"></circle>
            <circle cx="3.5" cy="18" r="1"></circle>
          </svg>
          <span>给分详情</span>
          ${o.length>0?`<span class="text-xs px-1.5 py-0.5 rounded-full num" style="background: var(--brand-soft)">${o.length} 笔</span>`:""}
        </button>
      </footer>
    </div>
  `,document.getElementById("btn-home").addEventListener("click",Se),document.getElementById("btn-open-qr-top").addEventListener("click",X),document.getElementById("btn-open-qr").addEventListener("click",X),document.getElementById("kpi-qr").addEventListener("click",X);const l=document.getElementById("btn-feed-qr");l&&l.addEventListener("click",X),document.getElementById("btn-room-menu").addEventListener("click",at),document.getElementById("kpi-rounds").addEventListener("click",()=>pe("log")),document.getElementById("kpi-leader").addEventListener("click",()=>pe("trend")),document.getElementById("btn-details").addEventListener("click",()=>pe("log")),document.getElementById("btn-feed-more").addEventListener("click",()=>pe("log"));const g=document.getElementById("btn-feed-undo");g&&B&&g.addEventListener("click",()=>Ue(B.id)),document.getElementById("btn-add-seat").addEventListener("click",st),document.getElementById("btn-my-profile").addEventListener("click",()=>Te(c.id)),document.getElementById("btn-voice-toggle").addEventListener("click",()=>{F=!F,A(),F?ae("语音播报已开启"):S("语音播报已关闭")});const T=document.getElementById("btn-batch-give");T&&T.addEventListener("click",()=>rt("give")),t.querySelectorAll(".btn-give").forEach(f=>{f.addEventListener("click",()=>ot(c.id,f.dataset.giveTo))}),t.querySelectorAll(".btn-seat-profile").forEach(f=>{f.addEventListener("click",()=>Te(f.dataset.seatProfile))})}function X(){if(!d)return;const t=Qe(d.roomCode),e=`/api/qr?text=${encodeURIComponent(t)}`;Y("扫码邀请牌友进房",`
      <div class="flex flex-col items-center text-center space-y-3">
        <div class="p-3 rounded-2xl bg-white border shadow-xs" style="border-color: var(--border-soft)">
          <img src="${e}" alt="房间二维码" class="w-48 h-48 block" />
        </div>
        <div class="space-y-1">
          <div class="text-xs" style="color: var(--ink-muted)">房间号（可直接输入加入）</div>
          <div class="text-2xl font-extrabold tracking-widest num" style="color: var(--brand)">${u(d.roomCode)}</div>
        </div>
        <div class="w-full p-2.5 rounded-xl border text-xs break-all font-mono" style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink-muted)">
          ${u(t)}
        </div>
        <p class="text-xs" style="color: var(--ink-muted)">同 Wi-Fi 下手机微信/相机扫码即进，免登录实时同步</p>
      </div>
    `,'<button type="button" id="btn-qr-copy" class="btn-press btn-brand w-full py-2.5 rounded-xl text-xs font-bold">复制链接发给微信群</button>'),document.getElementById("btn-qr-copy").addEventListener("click",()=>{Pe(`【${d.name}】房间号：${d.roomCode}
点开直接进房同步记分：${t}`,"已复制房间链接")})}function ot(t,e){let o=t,r=e,n="",s="",a=!1;const v=[1,2,5,10,20,50],w=()=>{const x=be(),p=ee(o),y=ee(r);if(!p||!y){N();return}const B=m(x[o]||0),I=m(x[r]||0),l=m(Number(n)||0);Y("单人给分",`
        <div class="space-y-3.5">
          <div class="p-3.5 rounded-2xl border flex items-center justify-between gap-2" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <div class="flex items-center gap-2.5 min-w-0 flex-1">
              <div class="w-10 h-10 rounded-xl overflow-hidden border shrink-0" style="border-color: var(--border-soft)">${W(p.avatar)}</div>
              <div class="min-w-0">
                <div class="text-xs font-bold truncate">${u(p.name)}</div>
                <div id="preview-from-bal" class="text-xs num mt-0.5" style="color: var(--ink-muted)">
                  ${L(B)}${l>0?` → <strong style="color:${M(B-l)}">${L(B-l)}</strong>`:""}
                </div>
              </div>
            </div>

            <button type="button" id="btn-swap-dir" title="互换出分/收分方向"
              class="btn-press px-2.5 py-1.5 rounded-full text-xs font-bold shrink-0 flex items-center gap-1"
              style="background: var(--brand-soft); color: var(--brand)">
              <span>给 →</span>
              <span class="opacity-70">⇄</span>
            </button>

            <div class="flex items-center justify-end gap-2.5 min-w-0 flex-1 text-right">
              <div class="min-w-0">
                <div class="text-xs font-bold truncate">${u(y.name)}</div>
                <div id="preview-to-bal" class="text-xs num mt-0.5" style="color: var(--ink-muted)">
                  ${L(I)}${l>0?` → <strong style="color:${M(I+l)}">${L(I+l)}</strong>`:""}
                </div>
              </div>
              <div class="w-10 h-10 rounded-xl overflow-hidden border shrink-0" style="border-color: var(--border-soft)">${W(y.avatar)}</div>
            </div>
          </div>

          <div class="px-4 py-3 rounded-2xl border-2 flex items-baseline justify-between gap-2" style="border-color: var(--brand); background: var(--surface-subtle)">
            <span class="text-xs font-medium" style="color: var(--ink-muted)">给分分值</span>
            <div class="flex items-baseline gap-1.5">
              <input id="give-amount-input" type="text" inputmode="decimal" value="${u(n)}" placeholder="0"
                class="w-32 text-right text-3xl font-extrabold num bg-transparent focus:outline-none" style="color: var(--ink)" />
              <span class="text-xs" style="color: var(--ink-muted)">分</span>
            </div>
          </div>

          <div class="flex items-center gap-1.5 flex-wrap">
            ${v.map(i=>`
              <button type="button" data-preset="${i}" class="btn-preset btn-press flex-1 min-w-[44px] py-1.5 rounded-xl text-xs font-bold border" style="border-color: var(--border-soft); background: var(--surface-subtle)">+${i}</button>
            `).join("")}
            <button type="button" id="btn-double-val" class="btn-press px-2.5 py-1.5 rounded-xl text-xs font-bold badge-host">×2</button>
          </div>

          <div class="grid grid-cols-4 gap-2 select-none">
            ${["1","2","3","⌫","4","5","6","清零","7","8","9",".","0","00"].map(i=>{const k=i==="⌫"||i==="清零";return`
                <button type="button" data-key="${i}" class="btn-key btn-press ${i==="0"?"col-span-2":""} h-11 rounded-xl font-bold ${k?"text-xs":"keypad-key text-base"}"
                  style="${k?"background: var(--surface-subtle); color: var(--ink-muted)":""}">${i}</button>
              `}).join("")}
            <button type="button" id="btn-confirm-give" ${l<=0||a?"disabled":""}
              class="btn-press btn-brand h-11 rounded-xl text-sm font-bold">
              ${a?"…":"确认"}
            </button>
          </div>

          <div class="flex items-center gap-1.5 flex-wrap pt-0.5">
            <span class="text-xs" style="color: var(--ink-muted)">牌型:</span>
            ${_e.slice(0,6).map(i=>`
              <button type="button" data-g-tag="${i}" class="btn-g-tag btn-press px-2.5 py-1 rounded-full text-xs font-medium border"
                style="${s===i?"background: var(--brand); color: var(--brand-ink); border-color: transparent":"border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)"}">${i}</button>
            `).join("")}
          </div>
        </div>
      `,"");const g=document.getElementById("give-amount-input"),T=document.getElementById("btn-confirm-give"),f=document.getElementById("preview-from-bal"),h=document.getElementById("preview-to-bal"),$=()=>{g.value=n;const i=m(Number(n)||0);T.disabled=!(i>0)||a,f&&(f.innerHTML=`${L(B)}${i>0?` → <strong style="color:${M(B-i)}">${L(B-i)}</strong>`:""}`),h&&(h.innerHTML=`${L(I)}${i>0?` → <strong style="color:${M(I+i)}">${L(I+i)}</strong>`:""}`)};g.addEventListener("input",()=>{n=g.value.replace(/[^\d.]/g,"");const i=n.split(".");i.length>2&&(n=i[0]+"."+i.slice(1).join("")),$()}),g.addEventListener("keydown",i=>{i.key==="Enter"&&m(Number(n)||0)>0&&E()}),document.getElementById("btn-swap-dir").addEventListener("click",()=>{[o,r]=[r,o],j("tap"),w()}),document.querySelectorAll(".btn-preset").forEach(i=>{i.addEventListener("click",()=>{n=String(m((Number(n)||0)+Number(i.dataset.preset))),j("tap"),$()})}),document.getElementById("btn-double-val").addEventListener("click",()=>{const i=m(Number(n)||0);i>0&&(n=String(m(i*2)),j("tap"),$())}),document.querySelectorAll(".btn-key").forEach(i=>{i.addEventListener("click",()=>{const k=i.dataset.key;k==="⌫"?n=n.slice(0,-1):k==="清零"?n="":k==="."?n.includes(".")||(n=(n||"0")+"."):(n===""||n==="0")&&(k==="0"||k==="00")?n="0":n.length<7&&(n=n==="0"?k:n+k),j("tap"),$()})}),document.querySelectorAll(".btn-g-tag").forEach(i=>{i.addEventListener("click",()=>{s=s===i.dataset.gTag?"":i.dataset.gTag,j("tap"),w()})});const E=async()=>{const i=m(Number(n)||0);if(i<=0||a)return;a=!0,$();const k=await qe([{fromId:o,toId:r,amount:i}],s);a=!1,k?N():$()};T.addEventListener("click",E)};w()}function rt(t){let e=t;const o=H().filter(v=>v.id!==c.id),r={};o.forEach(v=>{r[v.id]=""});let n="",s=!1;const a=()=>{const v=ee(c.id);if(!v){N();return}const w=be(),x=m(w[c.id]||0),p=m(o.reduce((l,g)=>l+Math.max(0,m(Number(r[g.id])||0)),0)),y=e==="give",B=m(x+(y?-p:p));Y(y?"批量给分":"赢家一键收分",`
        <div class="space-y-3.5">
          <div class="grid grid-cols-2 gap-1 p-1 rounded-2xl border text-xs" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <button type="button" data-bmode="give" class="btn-bmode py-2 rounded-xl font-bold"
              style="${y?"background: var(--surface); color: var(--ink)":"color: var(--ink-muted)"}">我给大家分（支出）</button>
            <button type="button" data-bmode="collect" class="btn-bmode py-2 rounded-xl font-bold"
              style="${y?"color: var(--ink-muted)":"background: var(--surface); color: var(--ink)"}">大家给我分（收分）</button>
          </div>

          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="shrink-0" style="color: var(--ink-muted)">全员同分:</span>
            <div class="flex items-center gap-1.5 flex-wrap justify-end">
              ${[1,2,5,10,20].map(l=>`
                <button type="button" data-uni="${l}" class="btn-uni btn-press px-2.5 py-1 rounded-lg border font-bold" style="border-color: var(--border-soft); background: var(--surface-subtle)">${l}</button>
              `).join("")}
              <button type="button" id="btn-uni-clear" class="btn-press px-2 py-1 rounded-lg" style="background: var(--surface-subtle); color: var(--ink-muted)">清零</button>
            </div>
          </div>

          <div class="space-y-2">
            ${o.map(l=>`
              <div class="p-2.5 rounded-2xl border flex items-center justify-between gap-2" style="border-color: var(--border-soft); background: var(--surface-subtle)">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-9 h-9 rounded-xl overflow-hidden border shrink-0" style="border-color: var(--border-soft)">${W(l.avatar)}</div>
                  <div class="min-w-0">
                    <div class="text-sm font-bold truncate">${u(l.name)}</div>
                    <div class="text-xs num" style="color: var(--ink-muted)">当前 ${L(w[l.id]||0)}</div>
                  </div>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  ${[1,5,10].map(g=>`
                    <button type="button" data-b-add-id="${u(l.id)}" data-b-add-val="${g}" class="btn-b-add btn-press px-2 py-1 rounded-lg border text-xs font-semibold" style="border-color: var(--border-soft); background: var(--surface); color: var(--ink-muted)">+${g}</button>
                  `).join("")}
                  <input type="number" step="any" min="0" data-b-inp="${u(l.id)}" value="${u(r[l.id])}" placeholder="0"
                    class="b-inp w-16 h-8 px-2 rounded-lg text-center text-sm font-extrabold num border focus:outline-none"
                    style="background: var(--surface); border-color: var(--border-soft); color: var(--ink)" />
                </div>
              </div>
            `).join("")}
          </div>

          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="text-xs" style="color: var(--ink-muted)">牌型:</span>
            ${_e.slice(0,6).map(l=>`
              <button type="button" data-bt="${l}" class="btn-bt btn-press px-2.5 py-1 rounded-full text-xs font-medium border"
                style="${n===l?"background: var(--brand); color: var(--brand-ink); border-color: transparent":"border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)"}">${l}</button>
            `).join("")}
          </div>
        </div>
      `,`
        <div class="mr-auto text-xs space-y-0.5">
          <div>
            <span style="color: var(--ink-muted)">${u(v.name)} 合计：</span>
            <strong id="batch-total-text" class="text-sm num" style="color:${M(y?-p:p)}">${p>0?L(y?-p:p):"0"} 分</strong>
          </div>
          <div id="batch-after-text" class="num" style="color: var(--ink-muted)">给分后 ${L(B)} 分</div>
        </div>
        <button type="button" id="btn-batch-submit" ${p<=0||s?"disabled":""} class="btn-press btn-brand px-5 py-2.5 rounded-xl text-xs font-bold">
          ${s?"提交中…":y?"确认给分":"确认收分"}
        </button>
      `);const I=()=>{const l=m(o.reduce(($,E)=>$+Math.max(0,m(Number(r[E.id])||0)),0)),g=m(x+(y?-l:l)),T=document.getElementById("batch-total-text"),f=document.getElementById("batch-after-text"),h=document.getElementById("btn-batch-submit");T&&(T.textContent=`${l>0?L(y?-l:l):"0"} 分`,T.style.color=M(y?-l:l)),f&&(f.textContent=`给分后 ${L(g)} 分`),h&&(h.disabled=!(l>0)||s)};document.querySelectorAll(".btn-bmode").forEach(l=>{l.addEventListener("click",()=>{e=l.dataset.bmode,j("tap"),a()})}),document.querySelectorAll(".btn-uni").forEach(l=>{l.addEventListener("click",()=>{o.forEach(g=>{r[g.id]=l.dataset.uni}),j("tap"),a()})}),document.getElementById("btn-uni-clear").addEventListener("click",()=>{o.forEach(l=>{r[l.id]=""}),j("tap"),a()}),document.querySelectorAll(".btn-b-add").forEach(l=>{l.addEventListener("click",()=>{const g=l.dataset.bAddId;r[g]=String(m((Number(r[g])||0)+Number(l.dataset.bAddVal))),j("tap"),a()})}),document.querySelectorAll(".b-inp").forEach(l=>{l.addEventListener("input",()=>{r[l.dataset.bInp]=l.value,I()})}),document.querySelectorAll(".btn-bt").forEach(l=>{l.addEventListener("click",()=>{n=n===l.dataset.bt?"":l.dataset.bt,j("tap"),a()})}),document.getElementById("btn-batch-submit").addEventListener("click",async()=>{if(s)return;const l=[];if(o.forEach(T=>{const f=m(Number(r[T.id])||0);f>0&&l.push(y?{fromId:c.id,toId:T.id,amount:f}:{fromId:T.id,toId:c.id,amount:f})}),!l.length)return;s=!0,I();const g=await qe(l,n);s=!1,g?N():I()})};a()}function pe(t){t&&(se=t);let e="";const o=()=>{const r=H(),n=te();let s="",a="";if(se==="log"){const x=n.map((p,y)=>({tx:p,idx:y})).filter(({tx:p})=>!e||(p.items||[]).some(y=>y.fromId===e||y.toId===e)).reverse();s=`
        <div class="space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              <button type="button" data-fp="" class="btn-fp btn-press px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap border"
                style="${e?"border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)":"background: var(--brand); color: var(--brand-ink); border-color: transparent"}">全部</button>
              ${r.map(p=>`
                <button type="button" data-fp="${u(p.id)}" class="btn-fp btn-press px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap border"
                  style="${e===p.id?"background: var(--brand); color: var(--brand-ink); border-color: transparent":"border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)"}">${u(p.name)}</button>
              `).join("")}
            </div>
            <button type="button" id="btn-export-csv" class="btn-press px-2.5 py-1 rounded-lg text-xs font-medium border shrink-0" style="border-color: var(--border-soft); background: var(--surface)">导出CSV</button>
          </div>

          ${x.length===0?'<div class="text-center py-10 text-xs" style="color: var(--ink-muted)">暂无给分记录</div>':`<div class="space-y-2">${x.map(({tx:p,idx:y})=>{const B=p.createdBy===c.id||re();return`
                  <div class="p-3 rounded-2xl border space-y-2" style="background: var(--surface-subtle); border-color: var(--border-soft)">
                    <div class="flex items-center justify-between gap-2 text-xs" style="color: var(--ink-muted)">
                      <div class="flex items-center gap-1.5">
                        <span class="px-1.5 py-0.5 rounded font-bold num" style="background: var(--surface); color: var(--ink)">#${y+1}</span>
                        <span class="num">${Ie(p.createdAt)}</span>
                        ${p.tag?`<span class="px-2 py-0.5 rounded-full font-medium" style="background: var(--brand-soft); color: var(--brand)">${u(p.tag)}</span>`:""}
                      </div>
                      ${B?`<button type="button" data-del-tx="${u(p.id)}" class="btn-del-tx font-medium hover:underline" style="color: var(--pos-red)">撤回此笔</button>`:""}
                    </div>
                    <div class="space-y-1.5">
                      ${(p.items||[]).map(I=>{const l=ee(I.fromId),g=ee(I.toId);return`
                          <div class="flex items-center justify-between gap-2 text-xs sm:text-sm">
                            <div class="flex items-center gap-1.5 min-w-0">
                              ${l?`<span class="w-5 h-5 rounded-md overflow-hidden shrink-0 inline-block">${W(l.avatar)}</span>`:""}
                              <strong class="truncate">${u(O(I.fromId))}</strong>
                              <span class="text-xs" style="color: var(--ink-muted)">→</span>
                              ${g?`<span class="w-5 h-5 rounded-md overflow-hidden shrink-0 inline-block">${W(g.avatar)}</span>`:""}
                              <strong class="truncate">${u(O(I.toId))}</strong>
                            </div>
                            <span class="font-extrabold num shrink-0" style="color:${M(I.amount)}">${I.amount} 分</span>
                          </div>
                        `}).join("")}
                    </div>
                  </div>
                `}).join("")}</div>`}
        </div>
      `,a=`
        <button type="button" id="btn-copy-score-summary" class="btn-press btn-brand w-full py-2.5 rounded-xl text-xs font-bold">
          复制本场积分榜战报
        </button>
      `}else s=nt();Y("给分详情",`
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-1 p-1 rounded-2xl border text-xs" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <button type="button" data-dtab="log" class="btn-dtab py-2 rounded-xl font-bold"
              style="${se==="log"?"background: var(--surface); color: var(--ink)":"color: var(--ink-muted)"}">给分流水 (${n.length})</button>
            <button type="button" data-dtab="trend" class="btn-dtab py-2 rounded-xl font-bold"
              style="${se==="trend"?"background: var(--surface); color: var(--ink)":"color: var(--ink-muted)"}">走势与榜单</button>
          </div>
          ${s}
        </div>
      `,a),document.querySelectorAll(".btn-dtab").forEach(x=>{x.addEventListener("click",()=>{se=x.dataset.dtab,j("tap"),o()})}),document.querySelectorAll(".btn-fp").forEach(x=>{x.addEventListener("click",()=>{e=x.dataset.fp,j("tap"),o()})}),document.querySelectorAll(".btn-del-tx").forEach(x=>{x.addEventListener("click",async()=>{await Ue(x.dataset.delTx),setTimeout(()=>o(),220)})});const v=document.getElementById("btn-export-csv");v&&v.addEventListener("click",dt);const w=document.getElementById("btn-copy-score-summary");w&&w.addEventListener("click",()=>Pe(lt(),"已复制积分战报")),document.querySelectorAll(".mini-chart-hit").forEach(x=>{const p=()=>{const y=Number(x.dataset.step);oe!==y&&(oe=y,o())};x.addEventListener("click",p),x.addEventListener("mouseenter",p)})};o()}function nt(){const t=H(),e=Ye();if(e.length<=1)return'<div class="text-center py-10 text-xs" style="color: var(--ink-muted)">记录至少 1 笔给分后生成积分走势与榜单</div>';const o=e.length,r=oe!==null&&oe<o?oe:o-1,n=420,s=210,a={top:18,right:16,bottom:26,left:40},v=n-a.left-a.right,w=s-a.top-a.bottom;let x=0,p=0;e.forEach(b=>t.forEach(_=>{const U=b[_.id]||0;U<x&&(x=U),U>p&&(p=U)})),x===p&&(x=-10,p=10);const y=p-x,B=x-y*.14,I=p+y*.14,l=b=>a.left+b/(o-1)*v,g=b=>a.top+(I-b)/(I-B)*w;let T="";for(let b=0;b<=4;b++){const _=m(B+(I-B)*b/4),U=g(_);T+=`<line x1="${a.left}" y1="${U}" x2="${n-a.right}" y2="${U}" stroke="var(--border-soft)" stroke-dasharray="3 3" />
             <text x="${a.left-6}" y="${U+4}" text-anchor="end" fill="var(--ink-muted)" font-size="12">${Math.round(_)}</text>`}const f=g(0),h=`<line x1="${a.left}" y1="${f}" x2="${n-a.right}" y2="${f}" stroke="var(--ink-muted)" stroke-opacity="0.45" />`;let $="";t.forEach((b,_)=>{const U=fe[_%fe.length],He=e.map((ze,De)=>`${l(De).toFixed(1)},${g(ze[b.id]||0).toFixed(1)}`).join(" ");$+=`<polyline fill="none" stroke="${U}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" points="${He}" />`,$+=`<circle cx="${l(r).toFixed(1)}" cy="${g(e[r][b.id]||0).toFixed(1)}" r="4.5" fill="${U}" stroke="var(--surface)" stroke-width="2" />`});const E=Math.max(1,Math.ceil((o-1)/6));let i="";for(let b=0;b<o;b++)(b===0||b===o-1||b%E===0)&&(i+=`<text x="${l(b)}" y="${s-6}" text-anchor="middle" fill="var(--ink-muted)" font-size="12">${b===0?"起点":"#"+b}</text>`);const k=v/Math.max(1,o-1);let D="";for(let b=0;b<o;b++)D+=`<rect data-step="${b}" x="${Math.max(a.left,l(b)-k/2)}" y="${a.top}" width="${Math.max(14,k)}" height="${w}" fill="transparent" class="mini-chart-hit cursor-pointer" />`;const K=t.map((b,_)=>`
    <span class="inline-flex items-center gap-1 text-xs num">
      <span class="w-2 h-2 rounded-full" style="background:${fe[_%fe.length]}"></span>
      <span style="color: var(--ink-muted)">${u(b.name)}</span>
      <strong>${L(e[r][b.id]||0)}</strong>
    </span>
  `).join(""),C=Ne(),z=[...t].sort((b,_)=>C[_.id].score-C[b.id].score),me=[...t].sort((b,_)=>C[_.id].maxIn-C[b.id].maxIn),ne=[...t].sort((b,_)=>C[_.id].bestStreak-C[b.id].bestStreak),ve=z[0],xe=z[z.length-1],Ce=me[0],Be=ne[0],Ve=[{label:"当前MVP",name:ve.name,val:`${L(C[ve.id].score)} 分`,color:M(C[ve.id].score)},{label:"单笔最猛",name:Ce.name,val:`+${C[Ce.id].maxIn} 分`,color:"var(--brand)"},{label:"最长连收",name:Be.name,val:`${C[Be.id].bestStreak} 连收`,color:"var(--amber)"},{label:"牌桌慈善",name:xe.name,val:`${L(C[xe.id].score)} 分`,color:M(C[xe.id].score)}];return`
    <div class="space-y-3.5">
      <div class="p-3 rounded-2xl border space-y-1.5" style="background: var(--surface-subtle); border-color: var(--border-soft)">
        <div class="text-xs font-bold">${r===0?"开局起点":`第 ${r} 笔累计（点图切换局次）`}</div>
        <div class="flex items-center gap-x-3 gap-y-1 flex-wrap">${K}</div>
      </div>
      <svg viewBox="0 0 ${n} ${s}" class="w-full h-auto block select-none">
        ${T}
        ${h}
        <line x1="${l(r)}" y1="${a.top}" x2="${l(r)}" y2="${s-a.bottom}" stroke="var(--brand)" stroke-opacity="0.45" stroke-dasharray="3 3" />
        ${$}
        ${i}
        ${D}
      </svg>
      <div class="grid grid-cols-2 gap-2">
        ${Ve.map(b=>`
          <div class="p-2.5 rounded-2xl border" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <div class="text-xs" style="color: var(--ink-muted)">${b.label}</div>
            <div class="flex items-baseline justify-between gap-1 mt-1">
              <span class="text-xs font-bold truncate">${u(b.name)}</span>
              <span class="text-xs font-extrabold num shrink-0" style="color:${b.color}">${b.val}</span>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `}function Te(t){const e=ee(t);if(!e)return;const o=e.id===c.id||e.isVirtual&&re();let r=e.avatar;const n=()=>{if(Y(o?"修改昵称与头像":"玩家信息",`
        <div class="space-y-4">
          <label class="block space-y-1.5">
            <span class="text-xs font-medium" style="color: var(--ink-muted)">昵称</span>
            <input id="edit-seat-name" type="text" maxlength="16" ${o?"":"disabled"} value="${u(e.name)}"
              class="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium border focus:outline-none"
              style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
          </label>
          ${o?`
            <div class="space-y-1.5">
              <span class="text-xs font-medium" style="color: var(--ink-muted)">选择头像</span>
              <div class="grid grid-cols-4 gap-2">
                ${Q.map(a=>`
                  <button type="button" data-pick-av="${a.id}" class="btn-pick-av btn-press p-1.5 rounded-2xl border flex flex-col items-center gap-1"
                    style="${r===a.id?"border-color: var(--brand); background: var(--brand-soft)":"border-color: var(--border-soft); background: var(--surface-subtle)"}">
                    <div class="w-11 h-11 rounded-xl overflow-hidden">${a.svg}</div>
                    <span class="text-xs" style="color: var(--ink-muted)">${a.label}</span>
                  </button>
                `).join("")}
              </div>
            </div>
          `:'<div class="text-xs" style="color: var(--ink-muted)">其他在线牌友可在自己手机上修改昵称与头像。</div>'}
        </div>
      `,o?`
          ${e.isVirtual&&re()?'<button type="button" id="btn-rm-seat" class="mr-auto px-3 py-2 rounded-xl text-xs font-semibold" style="background: var(--pos-red-soft); color: var(--pos-red)">移出座位</button>':""}
          <button type="button" id="btn-s-cancel" class="px-3.5 py-2 rounded-xl text-xs border" style="border-color: var(--border-soft); background: var(--surface)">取消</button>
          <button type="button" id="btn-s-save" class="btn-press btn-brand px-5 py-2 rounded-xl text-xs font-bold">保存</button>
        `:""),!o)return;document.querySelectorAll(".btn-pick-av").forEach(a=>{a.addEventListener("click",()=>{const v=document.getElementById("edit-seat-name").value.trim();v&&(e.name=v),r=a.dataset.pickAv,j("tap"),n()})});const s=document.getElementById("btn-rm-seat");s&&s.addEventListener("click",async()=>{try{await q(`/api/rooms/${encodeURIComponent(d.roomCode)}/seats/${encodeURIComponent(e.id)}?actorId=${encodeURIComponent(c.id)}`,{method:"DELETE"}),S("已移出该座位"),N()}catch(a){S(a.message||"移出失败")}}),document.getElementById("btn-s-cancel").addEventListener("click",N),document.getElementById("btn-s-save").addEventListener("click",async()=>{const a=document.getElementById("edit-seat-name").value.trim()||e.name;try{await q(`/api/rooms/${encodeURIComponent(d.roomCode)}/seats/${encodeURIComponent(e.id)}`,{method:"PATCH",body:JSON.stringify({actorId:c.id,name:a,avatar:r})}),e.id===c.id&&(c.name=a,c.avatar=r,de()),S("资料已同步"),N()}catch(v){S(v.message||"保存失败")}})};n()}function st(){if(!re()){X();return}const t=H(),e=`玩家${t.length+1}`,o=Ae(t.length);Y("添加玩家（扫码或代记）",`
      <div class="space-y-3">
        <button type="button" id="btn-switch-qr" class="btn-press w-full py-2.5 rounded-xl text-xs font-bold" style="background: var(--brand-soft); color: var(--brand)">
          让牌友扫码自己入座（推荐） →
        </button>
        <div class="text-xs text-center" style="color: var(--ink-muted)">—— 或直接添加线下代记座位 ——</div>
        <label class="block space-y-1.5">
          <span class="text-xs font-medium" style="color: var(--ink-muted)">代记玩家昵称</span>
          <input id="new-seat-name" type="text" maxlength="16" value="${e}"
            class="w-full px-3.5 py-2.5 rounded-xl text-sm border focus:outline-none"
            style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
        </label>
      </div>
    `,`
      <button type="button" id="btn-add-cancel" class="px-3.5 py-2 rounded-xl text-xs border" style="border-color: var(--border-soft); background: var(--surface)">取消</button>
      <button type="button" id="btn-add-confirm" class="btn-press btn-brand px-5 py-2 rounded-xl text-xs font-bold">添加代记位</button>
    `),document.getElementById("btn-switch-qr").addEventListener("click",X);const r=document.getElementById("new-seat-name"),n=async()=>{const s=r.value.trim()||e;try{await q(`/api/rooms/${encodeURIComponent(d.roomCode)}/seats`,{method:"POST",body:JSON.stringify({actorId:c.id,name:s,avatar:o})}),S(`已添加代记座位「${s}」`),N()}catch(a){S(a.message||"添加失败")}};document.getElementById("btn-add-cancel").addEventListener("click",N),document.getElementById("btn-add-confirm").addEventListener("click",n),r.addEventListener("keydown",s=>{s.key==="Enter"&&n()})}function at(){const t=re();Y("房间设置",`
      <div class="space-y-4 text-xs">
        <div class="p-3.5 rounded-2xl border space-y-2" style="background: var(--surface-subtle); border-color: var(--border-soft)">
          <div class="flex items-center justify-between">
            <span class="font-bold">房间号</span>
            <span class="font-extrabold text-sm num" style="color: var(--brand)">${u(d.roomCode)}</span>
          </div>
          <div class="flex items-center gap-2">
            <input id="set-room-name" type="text" maxlength="32" ${t?"":"disabled"} value="${u(d.name)}"
              class="flex-1 min-w-0 px-3 py-2 rounded-xl text-sm border"
              style="background: var(--surface); border-color: var(--border-soft); color: var(--ink)" />
            ${t?'<button type="button" id="btn-save-rname" class="btn-press btn-brand px-3.5 py-2 rounded-xl font-bold">改名</button>':""}
          </div>
        </div>

        ${t?`
          <div class="p-3.5 rounded-2xl border space-y-3" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <label class="flex items-center justify-between cursor-pointer">
              <span class="font-medium">颜色习惯：红正绿负（牌桌默认）</span>
              <input id="opt-red-pos" type="checkbox" ${d.redPositive!==!1?"checked":""} />
            </label>
            <div class="pt-2 border-t flex items-center justify-between gap-2" style="border-color: var(--border-soft)">
              <div>
                <div class="font-semibold">开启新一轮（全体积分归零）</div>
                <div class="mt-0.5" style="color: var(--ink-muted)">当前第 ${d.epoch||1} 轮 · 保留所有座位</div>
              </div>
              <button type="button" id="btn-reset-epoch" class="btn-press px-3 py-1.5 rounded-lg font-bold shrink-0" style="background: var(--pos-red-soft); color: var(--pos-red)">清零重开</button>
            </div>
          </div>
        `:'<div class="p-3 rounded-xl border text-center" style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink-muted)">房间改名与清零重开由房主操作</div>'}
      </div>
    `,""),t&&(document.getElementById("btn-save-rname").addEventListener("click",async()=>{const e=document.getElementById("set-room-name").value.trim();if(e)try{await q(`/api/rooms/${encodeURIComponent(d.roomCode)}/settings`,{method:"PATCH",body:JSON.stringify({actorId:c.id,name:e})}),S("房间名已更新")}catch(o){S(o.message||"修改失败")}}),document.getElementById("opt-red-pos").addEventListener("change",async e=>{try{await q(`/api/rooms/${encodeURIComponent(d.roomCode)}/settings`,{method:"PATCH",body:JSON.stringify({actorId:c.id,redPositive:e.target.checked})})}catch(o){S(o.message||"修改失败")}}),document.getElementById("btn-reset-epoch").addEventListener("click",async()=>{try{await q(`/api/rooms/${encodeURIComponent(d.roomCode)}/settings`,{method:"PATCH",body:JSON.stringify({actorId:c.id,resetEpoch:!0})}),N(),S("已开启新一轮，全员积分已归零")}catch(e){S(e.message||"操作失败")}}))}function lt(){const t=be(),e=[...H()].sort((r,n)=>(t[n.id]||0)-(t[r.id]||0)),o=[`【${d.name} 积分战报】`,`房间号：${d.roomCode} | 第 ${d.epoch||1} 轮 | 共 ${te().length} 笔给分`,"————————————"];return e.forEach((r,n)=>{o.push(`第${n+1}名 ${r.name}：${L(t[r.id]||0)} 分`)}),o.join(`
`)}function dt(){const t=te();if(!t.length){S("暂无流水可导出");return}const e=[["序号","时间","出分方","收分方","分值","牌型标签"]];t.forEach((a,v)=>{(a.items||[]).forEach(w=>{e.push([v+1,Ie(a.createdAt),O(w.fromId),O(w.toId),w.amount,a.tag||""])})});const o="\uFEFF"+e.map(a=>a.join(",")).join(`
`),r=new Blob([o],{type:"text/csv;charset=utf-8"}),n=URL.createObjectURL(r),s=document.createElement("a");s.href=n,s.download=`${d.name}_给分明细.csv`,document.body.appendChild(s),s.click(),document.body.removeChild(s),URL.revokeObjectURL(n),S("已导出 CSV 明细")}document.addEventListener("keydown",t=>{t.key==="Escape"&&N()});async function it(){try{ge=await q("/api/server-info")}catch{}V?await we(V):A()}it();
