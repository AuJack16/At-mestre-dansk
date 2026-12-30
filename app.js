{
"use strict";
const {U,G,K,R,I,V,P,A,AN,IMG,O}=DATA,$=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],app=$('#app');
const LV=['A1','A2','B1','B2','C1'],LVN={A1:'First steps, from zero',A2:'Everyday Danish',B1:'Getting around on your own',B2:'Opinions, work and society',C1:'Nuance, style and ideas'};
const GI=Object.fromEntries(G.map((g,i)=>[g.id,i])),KI=Object.fromEntries(K.map((k,i)=>[k.id,i])),RI=Object.fromEntries(R.map((r,i)=>[r.id,i]));

/* ---------- text helpers ---------- */
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const md=t=>esc(t).replace(/\*\*\*(.+?)\*\*\*/g,'<b lang="da">$1</b>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<i lang="da">$1</i>');
const plain=t=>String(t).replace(/\*/g,'');
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const norm=t=>t.toLowerCase().replace(/[.,!?;:»«"“”…]/g,'').replace(/é/g,'e').replace(/\s+/g,' ').trim();
const ascii=t=>norm(t).replace(/æ/g,'ae').replace(/ø/g,'oe').replace(/å/g,'aa');
const info=t=>esc(t).replace(/^(en|et)(?= · )/,(m)=>`<span class="g-${m}">${m}</span>`);
const gender=w=>/^(en|et) · /.test(w[1])?w[1].slice(0,2):'';
const day=(d=new Date())=>Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);

/* ---------- cards: everything that can be learnt ---------- */
const C={},hash=t=>{let h=5381;for(const c of t)h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)};
U.forEach((u,i)=>{u.i=i;u.k='u-'+hash(u.da);u.wi=u.W.map(w=>{const id='w'+hash(u.da+w[0]);C[id]={id,k:'w',u:i,da:w[0],inf:w[1],en:w[2],g:gender(w)};return id});
  u.si=u.S.map(s=>{const id='s'+hash(s[0]);C[id]={id,k:'s',u:i,da:s[0],en:s[1]};return id});
  u.xi=u.gr.flatMap(g=>G[GI[g]].b.filter(b=>b[0]==='x').map(b=>'x'+hash(b[1]+b[2])))});
G.forEach((g,i)=>g.b.forEach(b=>{if(b[0]==='x'){const id='x'+hash(b[1]+b[2]);C[id]={id,k:'x',gi:i,bad:b[1],da:b[2],en:b[3]||''}}}));
const LINES=U.flatMap(u=>u.t.map(l=>l));

/* ---------- memory ---------- */
const KEY='at-mestre-dansk',GAP=[0,1,3,7,16,35,75,150];
const OK=O.flatMap(o=>o.p.map(p=>(p.k=p[0]+'|'+p[2],p)));
const fresh=()=>({v:2,c:{},e:{},days:{},done:{},mw:{},min:10,theme:'light',fs:17});
let S=fresh(),canSave=true;
const txt=t=>String(t??'').slice(0,300);
const clean=o=>{const r=fresh(),n=x=>Number.isFinite(x)&&x>=0;if(!o||typeof o!=='object')return r;
  if([5,10,15,20].includes(o.min))r.min=o.min;if(['light','dark','auto'].includes(o.theme))r.theme=o.theme;if([15,17,19,21].includes(o.fs))r.fs=o.fs;
  const old=U.filter(u=>u.lv!=='A1');if(o.v===1){if(o.start>0&&old[o.start])r.start=old[o.start].k}else if(U.some(u=>u.k===o.start))r.start=o.start;if(o.en===0)r.en=0;
  for(const k of Object.keys(o.mw||{}).slice(0,5000)){const w=o.mw[k];if(k!=='__proto__'&&Array.isArray(w)&&w[0])r.mw[txt(k)]=[txt(w[0]),txt(w[1]),txt(w[2])]}
  for(const k in o.c||{}){const c=o.c[k];if((C[k]||(k.startsWith('m:')&&Object.hasOwn(r.mw,k.slice(2))))&&Array.isArray(c)&&c.length===4&&c.every(n)&&c[0]>=1)r.c[k]=[Math.min(c[0]|0,GAP.length-1),...c.slice(1)]}
  for(const {k} of OK){const c=Object.hasOwn(o.e||{},k)&&o.e[k];if(Array.isArray(c)&&c.length===3&&c.every(n))r.e[k]=c}
  for(const k in o.days||{})if(/^\d{5}$/.test(k)&&n(o.days[k]))r.days[k]=o.days[k];
  for(const k in o.done||{})if(o.v===1&&/^t\d+$/.test(k)){if(old[k.slice(1)])r.done[old[k.slice(1)].k]=1}else if(/^[a-zæøå0-9-]{1,40}$/i.test(k))r.done[k]=1;return r};
try{const s=localStorage.getItem(KEY);if(s)S=clean(JSON.parse(s))}catch(e){canSave=false}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));canSave=true}catch(e){canSave=false}};
const card=id=>C[id]||(id.startsWith('m:')&&S.mw[id.slice(2)]?(w=>({id,k:'w',my:1,da:w[0],inf:w[1],en:w[2],g:gender(w)}))(S.mw[id.slice(2)]):null);
const known=id=>!!S.c[id];
const grade=(id,ok)=>{const o=S.c[id],b=!o?1:ok?Math.min(o[0]+1,GAP.length-1):1;S.c[id]=[b,day()+GAP[b],(o?o[2]:0)+1,(o?o[3]:0)+(ok?0:1)];save()};
const look=()=>{const d=S.theme==='dark'||(S.theme==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches);d?document.documentElement.dataset.theme='dark':delete document.documentElement.dataset.theme;document.documentElement.style.setProperty('--fs',S.fs+'px');$('meta[name=theme-color]').content=d?'#0f1c2b':'#1d4670';$$('.thm').forEach(b=>{b.innerHTML=sv(d?IC.sol:IC.maane);b.title=d?'Light theme':'Dark theme';b.setAttribute('aria-label',d?'Switch to the light theme':'Switch to the dark theme')})};

/* ---------- audio: an index, and a few files that hold all the recordings ---------- */
let AX=null;const au=new Audio(),BC='at-mestre-dansk-lyd',BL={},BP={};let url='',tok=0;
const axp=fetch('audio.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{AX=d;const m={};for(const k in d.i){const l=k.toLowerCase();if(!m[l]||d.i[k][3])m[l]=d.i[k]}AX.l=m;caches.open(BC).then(async c=>{const k=new Set(d.b.map(b=>b[0]));for(const r of await c.keys())if(!k.has(r.url.split('/').pop()))c.delete(r)}).catch(()=>{})}).catch(()=>{AX={b:[],i:{},l:{}}});
const clip=t=>{t=plain(t).trim();return AX&&(AX.i[t]||AX.l[t.toLowerCase()])||null};
const bundle=n=>BL[n]?Promise.resolve(BL[n]):BP[n]??=(async()=>{const f=AX.b[n][0];let c=null,r=null;try{c=await caches.open(BC);r=await c.match(f)}catch(e){}
  if(!r){r=await fetch(f);if(!r.ok)throw 0;if(c)try{await c.put(f,r.clone())}catch(e){}}
  const b=await r.blob();if(b.size<AX.b[n][1])throw 0;return BL[n]=b})().catch(e=>{delete BP[n];throw e});
const have=async()=>{let n=0;try{const c=await caches.open(BC);for(const[f]of AX.b)if(await c.match(f))n++}catch(e){}return n};
const piece=async a=>{const[b,o,l]=a;if(BL[b])return BL[b].slice(o,o+l,'audio/mpeg');
  let c=null;try{c=await(await caches.open(BC)).match(AX.b[b][0])}catch(e){}
  if(!c&&!BP[b]){try{const r=await fetch(AX.b[b][0],{headers:{Range:`bytes=${o}-${o+l-1}`}});if(r.status===206){const x=await r.blob();if(x.size===l){setTimeout(()=>bundle(b).catch(()=>{}),1500);return new Blob([x],{type:'audio/mpeg'})}}}catch(e){}}
  return(await bundle(b)).slice(o,o+l,'audio/mpeg')};
const play=(t,slow,btn)=>new Promise(async res=>{const me=++tok;au.pause();$$('[data-play].on').forEach(b=>b.classList.remove('on'));if(!AX)await axp;const a=clip(t);if(!a)return res(false);
  try{const b=await piece(a);if(me!==tok)return res(false);if(url)URL.revokeObjectURL(url);au.src=url=URL.createObjectURL(b);au.preservesPitch=true;au.playbackRate=au.defaultPlaybackRate=slow?.65:1;btn?.classList.add('on');
    const end=ok=>{btn?.classList.remove('on');res(ok)};au.onended=()=>end(true);au.onerror=()=>end(false);au.onpause=()=>{if(!au.ended)end(false)};await au.play()}
  catch(e){btn?.classList.remove('on');if(me===tok&&e?.name!=='NotAllowedError'&&e?.name!=='AbortError')toast('The recording could not be loaded. Check your connection.');res(false)}});
const ICO='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9.500v5a1 1 0 0 0 1 1h3.200l4.600 3.800a1 1 0 0 0 1.600-.8v-13a1 1 0 0 0-1.600-.8L7.200 8.500H4a1 1 0 0 0-1 1z"/><path d="M16.300 8.300a5 5 0 0 1 0 7.400M18.800 5.600a9 9 0 0 1 0 12.800" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const spk=t=>{const c=clip(t);return c?`<button class="ply${c[3]?' nat':''}" data-play="${esc(plain(t))}" aria-label="Listen: ${esc(plain(t))}${c[3]?' (a person)':''}">${ICO}</button>`:'<span class="nop"></span>'};
const both=t=>clip(t)?`<div class="row">${spk(t)}<button data-slow="${esc(t)}">Slow</button></div>`:'';
document.addEventListener('click',e=>{const b=e.target.closest('[data-play],[data-slow]');if(b)return void play(b.dataset.play??b.dataset.slow,b.dataset.slow!==undefined,b);
  const a=e.target.closest('[data-add]');if(a){const[d,f,n]=JSON.parse(a.dataset.add);toggle(d,f,n);const on=isMine(d,n);a.setAttribute('aria-pressed',on);a.textContent=a.classList.contains('add')?(on?'✓':'+'):(on?'✓ In my words':'+ My words');toast(on?`“${d}” is in Mine ord`:`“${d}” removed`)}});
let tt;const toast=t=>{let x=$('#toast');if(!x){x=document.createElement('div');x.id='toast';x.setAttribute('role','status');x.style.cssText='position:fixed;z-index:20;left:50%;bottom:calc(92px + env(safe-area-inset-bottom));transform:translateX(-50%);background:var(--ink);color:var(--bg);padding:10px 18px;border-radius:8px;max-width:90vw;font-weight:600';document.body.append(x)}x.textContent=t;x.hidden=false;clearTimeout(tt);tt=setTimeout(()=>x.hidden=true,2600)};
/* my words */
const mk=(d,n)=>`${d}|${n}`.slice(0,120),isMine=(d,n)=>Object.hasOwn(S.mw,mk(d,n));
const toggle=(d,f,n)=>{const k=mk(d,n);if(isMine(d,n)){delete S.mw[k];delete S.c['m:'+k]}else S.mw[k]=[d,f,n];save()};
const addb=(d,f,n,long)=>`<button class="${long?'btn':'add'}" data-add="${esc(JSON.stringify([d,f,n]))}" aria-pressed="${isMine(d,n)}" aria-label="${long?'':`Add ${esc(d)} to my words`}">${long?(isMine(d,n)?'✓ In my words':'+ My words'):(isMine(d,n)?'✓':'+')}</button>`;

/* ---------- shared pieces ---------- */
const word=(d,f,e,ad=1)=>`<li>${spk(d)}<div><b lang="da">${esc(d)}</b><span class="f">${info(f)}</span><span class="e">${md(e)}</span></div>${ad?addb(d,f,plain(e)):''}</li>`;
const exm=(d,e)=>`<div class="ex">${spk(d)}<div><div class="d" lang="da">${md(d).replace(/<i lang="da">/g,'<i>')}</div><div class="t">${md(e)}</div></div></div>`;
const table=r=>{const hd=r.length>1;return`<div class="tw"><table>${r.map((x,i)=>`<tr>${x.map(c=>i||!hd?`<td>${md(c)}</td>`:`<th scope="col">${md(c)}</th>`).join('')}</tr>`).join('')}</table></div>`};
const cap=f=>{const c=IMG[f];return c?[c[1]&&esc(c[1]),`<i>${esc(c[0])}</i>`,c[2]&&esc(c[2])].filter(Boolean).join(', ')+`. ${esc(c[3])}`:''};
const fig=(f,cls='')=>IMG[f]?`<figure class="${cls}"><img src="${f}" alt="${esc(IMG[f][0])}" loading="lazy"><figcaption>${cap(f)}</figcaption></figure>`:'';
const small=new Set(['andersen.jpg','faeroeerne.jpg','jacobsen.jpg','bang.jpg','pontoppidan.jpg','jensen.jpg']);
/* mouth drawings: front view of the lips and a cut through the head, both computed from a few numbers per sound */
const MS={ // jaw 0-1, round 0-1, spread 0-1, tongue: points from tip to root (x: 0 teeth - 100 throat wall, y: 0 roof - 100 floor)
 i:{j:.12,r:0,s:1,t:[[9,44],[15,20],[29,2],[46,6],[62,30],[74,60],[78,92]],g:[31,-6]},
 y:{j:.12,r:.95,s:0,t:[[9,44],[15,20],[29,2],[46,6],[62,30],[74,60],[78,92]],g:[31,-6]},
 e:{j:.28,r:0,s:.8,t:[[8,52],[16,31],[30,15],[46,18],[62,38],[74,64],[78,92]],g:[33,3]},
 'ø':{j:.28,r:.85,s:0,t:[[8,52],[16,31],[30,15],[46,18],[62,38],[74,64],[78,92]],g:[33,3]},
 'æ':{j:.5,r:0,s:.6,t:[[8,62],[16,45],[31,30],[48,32],[64,47],[76,67],[80,92]],g:[34,17]},
 a:{j:.72,r:0,s:.35,t:[[8,72],[17,60],[33,49],[50,48],[66,55],[78,70],[82,92]],g:[40,34]},
 u:{j:.14,r:1,s:0,t:[[16,66],[26,50],[42,32],[60,10],[74,13],[84,40],[84,92]],g:[70,2]},
 o:{j:.27,r:.9,s:0,t:[[16,68],[26,55],[42,40],[60,24],[74,25],[84,46],[85,92]],g:[70,12]},
 'å':{j:.45,r:.72,s:0,t:[[15,72],[26,63],[42,52],[60,40],[75,38],[86,54],[87,92]],g:[76,26]},
 d:{j:.3,r:0,s:.2,t:[[3,58],[11,34],[23,17],[42,30],[60,24],[76,40],[84,92]],g:[20,6]},
 r:{j:.42,r:.1,s:0,t:[[14,76],[26,66],[42,54],[62,42],[82,40],[99,62],[93,94]],g:[103,60]},
 t:{j:.12,r:0,s:.3,t:[[5,12],[9,2],[24,22],[44,32],[62,44],[75,66],[80,92]],g:[8,2]}
};
const mspl=(p,c)=>{let d=`${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;const n=p.length;for(let i=0;i<n-1;i++){const a=p[i-1]||p[i],b=p[i],e=p[i+1],f=p[i+2]||e,k=(c||1)/6;d+=`C${(b[0]+(e[0]-a[0])*k).toFixed(1)} ${(b[1]+(e[1]-a[1])*k).toFixed(1)} ${(e[0]-(f[0]-b[0])*k).toFixed(1)} ${(e[1]-(f[1]-b[1])*k).toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}`}return d};
const laeb=k=>{const m=MS[k],w=52+m.s*12-m.r*34,h=3.5+m.j*30+m.r*4,W=w+13+m.r*4,U=h+13+m.r*5,L=h+16+m.r*5,cx=90,cy=70;
 const iw=w,ih=h;
 return `<svg viewBox="0 0 180 140" class="mo" role="img" aria-label="Lips from the front">
 <path class="lip" d="M${cx-W} ${cy}C${cx-W*.62} ${cy-U*.95} ${cx-W*.3} ${cy-U*1.15} ${cx} ${cy-U*.88}C${cx+W*.3} ${cy-U*1.15} ${cx+W*.62} ${cy-U*.95} ${cx+W} ${cy}C${cx+W*.6} ${cy+L*1.12} ${cx+W*.25} ${cy+L*1.2} ${cx} ${cy+L*1.2}C${cx-W*.25} ${cy+L*1.2} ${cx-W*.6} ${cy+L*1.12} ${cx-W} ${cy}Z"/>
 <clipPath id="c-${k}"><path d="M${cx-iw} ${cy}C${cx-iw*.55} ${cy-ih*1.3} ${cx+iw*.55} ${cy-ih*1.3} ${cx+iw} ${cy}C${cx+iw*.55} ${cy+ih*1.35} ${cx-iw*.55} ${cy+ih*1.35} ${cx-iw} ${cy}Z"/></clipPath>
 <g clip-path="url(#c-${k})"><rect class="cav" x="0" y="0" width="180" height="140"/><ellipse class="ton" cx="${cx}" cy="${cy+ih*1.0+6}" rx="${iw*.62}" ry="${ih*.55+5}"/><rect class="too" x="${cx-iw*.72}" y="${cy-ih-14}" width="${iw*1.44}" height="${14+Math.min(9,ih*.45+2)*(1-m.r*.7)}" rx="4"/></g></svg>`};
const profil=k=>{const m=MS[k],J=m.j*22,R=m.r*9,X=x=>58+x*1.02,Y=y=>62+y*.78;
 const T=m.t.map(([x,y])=>[X(x),Y(y)+m.j*6]);
 const P=`M74 6C58 14 50 24 47 34C42 44 32 52 30 58C29 63 34 65 40 66L43 72C${40-R} 74 ${36-R} 78 ${36-R} 82C${37-R} 87 ${42-R} 89 ${48-R*.7} 88L58 84L58 ${100+J}L${48-R*.7} ${97+J}C${41-R} ${96+J} ${37-R} ${100+J} ${38-R} ${105+J}C${39-R} ${110+J} 42 ${112+J} 43 ${116+J}C38 ${126+J} 40 ${142+J} 54 ${147+J}C74 ${152+J*.9} 100 ${152+J*.6} 112 ${160+J*.4}`;
 return `<svg viewBox="14 0 200 200" class="mo" role="img" aria-label="Cut through the head from the side: lips to the left, throat to the right">
 <path class="skin" d="${P}C120 172 122 186 122 200L200 200Q212 200 212 188L212 18Q212 6 200 6Z"/><path class="ol" d="${P}C120 172 122 186 122 200"/>
 <path class="cav" d="M58 84L60 72L66 63C70 57 78 54 88 53C104 50 120 54 134 64C142 70 146 76 148 84C156 78 156 60 150 46C164 52 172 72 172 100L170 200L146 200C146 180 144 168 140 160L70 ${132+J*.7}L58 ${118+J}L58 ${100+J}Z"/>
 <path class="ton" d="M${mspl(T)}L${T[6][0].toFixed(1)} 200L130 200C128 180 122 160 106 ${148+J*.6}C90 ${142+J*.6} 72 ${136+J} 62 ${122+J}Z" />
 <path class="too" d="M52 73L60 72L58 88L54 89Z"/><path class="too" d="M52 ${113+J}L60 ${114+J}L58 ${98+J}L54 ${97+J}Z"/>
 <path class="lip" d="M43 72C${40-R} 74 ${35-R} 78 ${35-R} 82C${36-R} 88 ${42-R} 90 ${47-R*.7} 88C${52-R*.4} 86 53 80 52 74Z"/>
 <path class="lip" d="M${47-R*.7} ${97+J}C${41-R} ${95+J} ${36-R} ${99+J} ${37-R} ${105+J}C${38-R} ${111+J} 42 ${113+J} 46 ${114+J}L52 ${112+J}C54 ${106+J} ${52-R*.3} ${100+J} ${47-R*.7} ${97+J}Z"/>
 <path class="out" d="M60 72C62 60 74 54 88 53C104 50 120 54 134 64C142 70 146 76 148 84"/><circle class="spot" cx="${X(m.g[0]).toFixed(0)}" cy="${(Y(m.g[1])+m.j*4).toFixed(0)}" r="8"/></svg>`};
const mcard=b=>{const[,k,ti,l,t,j,n]=b;return `<div class="mc"><div class="mh"><h3 lang="da">${esc(ti)}</h3>${clip('§'+ti)?`${spk('§'+ti)}<span class="soft small">the letter, said by a person</span>`:''}</div><div class="ms">${laeb(k)}${profil(k)}</div><dl><dt>Lips</dt><dd>${md(l)}</dd><dt>Tongue</dt><dd>${md(t)}</dd><dt>Jaw</dt><dd>${md(j)}</dd><dt>Near</dt><dd>${md(n)}</dd></dl></div>`};
const stodsvg=()=>{const w=(x0,y,f)=>{let d='';for(let i=0;i<=150;i++){const u=i/150;d+=(i?'L':'M')+(x0+u*300).toFixed(1)+' '+(y-Math.sin(i*.9)*24*Math.sin(Math.PI*Math.min(1,u*1.04))**.5*f(u)).toFixed(1)}return `<path d="${d}" fill="none" stroke="var(--sea)" stroke-width="2.4" stroke-linejoin="round"/>`};
  return `<svg class="dial" viewBox="0 0 420 170" role="img" aria-label="The voice as a wave: in hun it runs evenly, in hund it is squeezed almost to nothing and comes back"><text x="8" y="50" lang="da">hun</text><text x="8" y="130" lang="da">hund</text>${w(80,45,()=>1)}${w(80,125,u=>1-.88*Math.exp(-(((u-.6)/.09)**2)))}<circle cx="260" cy="125" r="17" fill="var(--gold)" fill-opacity=".35" stroke="var(--gold)" stroke-width="2"/><text x="284" y="164" class="dn">the squeeze: stød</text></svg>`};
const dial=()=>{const L=['otte','fem over otte','ti over otte','kvart over otte','tyve over otte','fem i halv ni','halv ni','fem over halv ni','tyve i ni','kvart i ni','ti i ni','fem i ni'],p=(a,r)=>[(230+r*Math.sin(a*Math.PI/6)).toFixed(1),(150-r*Math.cos(a*Math.PI/6)).toFixed(1)];
  return `<svg class="dial" viewBox="-25 0 510 300" role="img" aria-label="Clock face from eight to nine: over on the right, i on the left, halv ni at the bottom"><path d="M230 45a105 105 0 0 1 0 210z" fill="var(--sand)"/><path d="M230 45a105 105 0 0 0 0 210z" fill="var(--mist)"/><circle cx="230" cy="150" r="105" fill="none" stroke="var(--deep)" stroke-width="3"/>${L.map((s,i)=>{const[a,b]=p(i,105),[c,d]=p(i,i%3?95:88),[x,y]=p(i,118);return`<path d="M${a} ${b}L${c} ${d}" stroke="var(--deep)" stroke-width="${i%3?2:4}"/><text x="${x}" y="${+y+(i===0?-1:i===6?12:5)}" text-anchor="${i%6?i<6?'start':'end':'middle'}"${i%3?'':' font-weight="700"'} lang="da">${s}</text>`}).join('')}<text x="282" y="156" text-anchor="middle" class="dw" lang="da">over</text><text x="178" y="156" text-anchor="middle" class="dw" lang="da">i</text></svg>`};
const blocks=B=>{let h='',i=0;while(i<B.length){const b=B[i],k=b[0];
    if(k==='W'||k==='w'){h+='<ul class="li">';while(i<B.length&&(B[i][0]==='W'||B[i][0]==='w')){const x=B[i++];h+=x[0]==='W'?word(x[1],x[2],x[3]):`<li>${spk(x[1])}<div><b lang="da">${esc(x[1])}</b><span class="e">${esc(x[2])}</span></div>${clip(x[1])?`<button class="slo" data-slow="${esc(x[1])}" aria-label="Listen slowly: ${esc(x[1])}">Slow</button>`:''}</li>`}h+='</ul>';continue}
    if(k==='n'){h+='<div class="num">';while(i<B.length&&B[i][0]==='n'){const x=B[i++];h+=`<button data-play="${esc(x[2])}"${clip(x[2])?.[3]?' class="nat"':''} aria-label="Listen: ${esc(x[1])}, ${esc(x[2])}"><b${x[1].length>6?' class="s"':''}>${esc(x[1])}</b><span lang="da">${esc(x[2])}</span>${x[3]?`<small>${md(x[3])}</small>`:''}</button>`}h+='</div>';continue}
    if(k==='ur'){h+=dial();i++;continue}
    if(k==='m'){h+=mcard(b);i++;continue}
    if(k==='stod'){h+=stodsvg();i++;continue}
    h+=k==='h'?`<h2>${md(b[1])}</h2>`:k==='p'?`<p>${md(b[1])}</p>`:k==='>'?exm(b[1],b[2]):k==='|'?table(b[1]):k==='!'?`<div class="tip">${md(b[1])}</div>`:k==='x'?`<div class="xw"><span class="w" lang="da">${md(b[1])}</span><span class="r" lang="da">${md(b[2])}</span>${b[3]?`<span class="soft">${md(b[3])}</span>`:''}</div>`:k==='i'?fig(b[1],small.has(b[1])?'sm':''):k==='l'?(b[1][0]==='#'?`<p><a class="btn" href="${esc(b[1])}">${esc(b[2])} ›</a></p>`:`<p><a class="btn" href="${esc(b[1])}" target="_blank" rel="noopener">${esc(b[2])} ↗</a></p>`):k==='@'?`<p class="soft small">Based on: ${md(b[1])}</p>`:'';i++}return h};
const head=(da,en,back)=>`<header class="top1">${back?`<a class="back" href="${back[0]}">‹ ${back[1]}</a>`:''}<h1 lang="da">${esc(da)}</h1><p class="soft">${md(en)}</p></header>`;
const page=h=>{app.innerHTML=`<div class="in">${h}</div>`};
const lvb=l=>`<span class="lv">${l}</span>`;
const quizq=(q,n,en)=>{const o=shuf([q[1],q[2],q[3]]);return`<div class="q" data-q="${esc(q[1])}"><p${en?'':' lang="da"'}>${n+1}. ${esc(q[0])}</p><div class="opts">${o.map(x=>`<button lang="da" data-o="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>`};
const quizon=(root,done)=>{let left=$$('.q',root).length,good=0;$$('.q',root).forEach(q=>q.onclick=e=>{const b=e.target.closest('[data-o]');if(!b||b.disabled)return;const ok=b.dataset.o===q.dataset.q;$$('button',q).forEach(x=>{x.disabled=true;if(x.dataset.o===q.dataset.q)x.classList.add('ok')});if(ok)good++;else b.classList.add('no');if(!--left&&done)done(good)})};
/* a text or a dialogue, line by line */
const story=(L,dia,who)=>`<div class="row" style="margin:14px 0"><button class="go" data-all>▶ Listen to all</button><button data-en aria-pressed="${S.en!==0}">${S.en===0?'Show English':'Hide English'}</button></div><div class="story${S.en===0?' noen':''}">${L.map((l,i)=>`<div class="ln${dia&&i%2?' b':''}" data-l="${i}">${spk(l[0])}<div class="d" lang="da">${esc(l[0])}</div><div class="t">${esc(l[1])}</div></div>`).join('')}</div>`;
const storyon=(root,L)=>{const box=$('.story',root),en=$('[data-en]',root),all=$('[data-all]',root);let run=0;
  en.onclick=()=>{S.en=S.en===0?1:0;if(S.en)delete S.en;save();box.classList.toggle('noen',S.en===0);en.textContent=S.en===0?'Show English':'Hide English'};
  all.onclick=async()=>{if(run){run=0;tok++;au.pause();all.textContent='▶ Listen to all';$$('.ln.on',root).forEach(x=>x.classList.remove('on'));return}const me=run=Date.now();all.textContent='■ Stop';
    for(let i=0;i<L.length&&run===me&&root.isConnected;i++){if(!clip(L[i][0]))continue;const x=$(`[data-l="${i}"]`,root);x.classList.add('on');x.scrollIntoView({block:'nearest',behavior:'smooth'});const ok=await play(L[i][0]);x.classList.remove('on');if(!ok&&run===me)break;await new Promise(r=>setTimeout(r,350))}
    if(run===me){run=0;all.textContent='▶ Listen to all'}}};

/* ---------- today's plan ---------- */
const LIM={5:[8,4,2],10:[14,7,3],15:[20,10,4],20:[28,13,5]};
const unitDone=u=>[...u.wi,...u.si].every(known)&&S.done[u.k];
const share=u=>{const a=[...u.wi,...u.si];return(a.filter(known).length+(S.done[u.k]?3:0))/(a.length+3)};
const current=()=>{const s=Math.max(0,U.findIndex(u=>u.k===S.start));return U.slice(s).find(u=>!unitDone(u))||U.find(u=>!unitDone(u))||null};
const plan=(o={})=>{const[cap,nw,ns]=LIM[S.min],t=day(),q=[];
  let due=o.miss?missed():Object.keys(S.c).filter(k=>S.c[k][1]<=t&&card(k)&&(!o.u||(card(k).u===o.u.i))).sort((a,b)=>S.c[a][1]-S.c[b][1]||S.c[a][0]-S.c[b][0]);
  const total=due.length;due=due.slice(0,o.miss?20:cap);const u=o.miss?null:o.u||current(),half=total>cap?.5:1;
  const words=u?u.wi.filter(k=>!known(k)).slice(0,Math.ceil(nw*half)):[],wl=u?u.wi.filter(k=>!known(k)).length:0;
  const sent=u&&u.wi.filter(known).length+words.length>=u.wi.length*.4?u.si.filter(k=>!known(k)).slice(0,ns):[];
  const mine=o.miss||o.u?[]:Object.keys(S.mw).map(k=>'m:'+k).filter(k=>!known(k)).slice(0,4);
  const rule=u?u.xi.filter(k=>!known(k)).slice(0,2):[];
  const text=u&&wl<=words.length&&!S.done[u.k]&&u.si.filter(k=>!known(k)).length<=sent.length?u:null;
  return{due,total,words,sent,mine,rule,text,u,extra:o.u&&!due.length&&!words.length&&!sent.length&&!text?shuf([...u.wi,...u.si]).slice(0,14):[]}};
const missed=()=>Object.keys(S.c).filter(k=>S.c[k][3]>0&&S.c[k][0]<4&&card(k)).sort((a,b)=>S.c[b][3]-S.c[a][3]);
const kind=(x,b,n)=>x.k==='x'?'fix':x.k==='s'?(b<=1?'build':b===2?'gap':b===3?'dict':['build','gap','dict','say'][n%4]):(b<=1?'hear':b===2?(x.g&&n%2?'gender':'pick'):b===3?'type':['type','pick','gender','hear'][n%4]);
const steps=p=>{const q=[],add=(t,k,id,first)=>q.push({t,k,id,first});let t=0;
  p.due.forEach((id,j)=>{const x=card(id);let k=kind(x,S.c[id][0],S.c[id][2]);if(k==='gender'&&!x.g)k='type';add(j*1.1,k,id)});
  [...p.mine,...p.words].forEach((id,i)=>{const x=card(id),s=2+i*2.6;add(s,'intro',id);add(s+3.3,x.g&&i%2?'gender':'hear',id,1);add(s+8.6,i%3?'pick':'type',id);if(i%2)add(s+13,'type',id)});
  const s0=2+(p.words.length+p.mine.length)*1.7;
  p.rule.forEach((id,i)=>{add(s0+i*4,'fix',id,1)});
  p.sent.forEach((id,i)=>{const s=s0+3+i*3.4;add(s,'intro',id);add(s+1.6,'build',id,1);add(s+7,i%2?'gap':'dict',id)});
  p.extra.forEach((id,i)=>{const x=card(id);add(i,x.k==='s'?['build','gap','dict','say'][i%4]:['type','hear','pick',x.g?'gender':'type'][i%4],id)});
  q.sort((a,b)=>a.t-b.t);if(p.text)q.push({k:'text',id:p.text.k,u:p.text});return q};
const mins=p=>Math.max(1,Math.round((p.due.length*11+(p.words.length+p.mine.length)*38+p.sent.length*50+p.rule.length*14+(p.text?90:0)+p.extra.length*13)/60));

/* ---------- a session ---------- */
const run=(p,back='#hjem')=>{const q=steps(p);if(!q.length){location.hash=back;return}
  document.body.classList.add('busy');let i=0,sec=0,last=Date.now(),key=null,cut=false,spent=0,gone=false;const miss=new Set(),seen=new Set(),redo=new Set();
  const tick=()=>{const n=Date.now(),d=Math.min(45,(n-last)/1000);sec+=d;spent+=d;last=n};
  const log=()=>{tick();if(sec>=1&&seen.size){S.days[day()]=Math.round((S.days[day()]||0)+sec);sec=0;save()}};
  const onkey=e=>{if(e.target.tagName==='INPUT'&&e.key!=='Enter')return;key?.(e)};
  const quit=()=>{if(gone)return;gone=true;log();document.removeEventListener('keydown',onkey);removeEventListener('hashchange',quit);document.body.classList.remove('busy');tok++;au.pause()};
  document.addEventListener('keydown',onkey);
  app.innerHTML='<div class="ses"><div class="stop"><button class="ply" id="x" aria-label="Close the session">✕</button><div class="bar" role="progressbar" aria-label="Progress"><i style="width:0"></i></div></div><div class="stage" id="st"></div><div class="foot" id="ft"></div></div>';
  setTimeout(()=>addEventListener('hashchange',quit),0);
  const leave=h=>{quit();if(location.hash===h)route();else location.hash=h};
  $('#x').onclick=()=>leave(back);const st=$('#st'),ft=$('#ft');
  const foot=(h,c='')=>{ft.className='foot '+c;ft.innerHTML=`<div>${h}</div>`};
  const next=()=>{tick();i++;if(!cut&&spent>S.min*75){cut=true;for(let j=q.length-1;j>=i;j--)if(!seen.has(q[j].id))q.splice(j,1)}i<q.length?step():end()};
  const go=(l='Continue')=>{const b=$('#go');b.textContent=l;b.disabled=false;b.onclick=next;key=e=>{if(e.key==='Enter'){e.preventDefault();b.click()}};b.focus({preventScroll:true})};
  const result=(s,ok,h,ttl)=>{const id=s.id,before=S.c[id]?[...S.c[id]]:null,counts=!redo.has(id)&&(s.first||(before&&before[1]<=day()));
    if(counts){grade(id,ok);redo.add(id)}else if(!ok&&before&&!redo.has(id)){grade(id,false);redo.add(id)}
    seen.add(id);if(!ok)miss.add(id);let again=null;if(!ok&&(s.n||0)<2){again={...s,first:0,n:(s.n||0)+1};q.splice(Math.min(q.length,i+4),0,again)}
    foot(`<div class="msg" role="status"><h3>${ok?(ttl||'Rigtigt!'):'Ikke helt'}</h3>${h}</div>${ok?'':'<button class="txt" id="fix">I was right</button>'}<button class="go" id="go"></button>`,ok?'ok':'no');
    if(!ok)$('#fix').onclick=()=>{if(before)S.c[id]=before;else delete S.c[id];grade(id,true);redo.add(id);if(again){const n=q.indexOf(again);if(n>=0)q.splice(n,1)}miss.delete(id);next()};go()};
  const full=x=>`<b lang="da">${esc(x.da)}</b>${x.inf?` <span class="soft small">${info(x.inf)}</span>`:''}<br>${esc(x.en)}`;
  const choose=(s,o,r,h,say)=>{const el=$('.opts',st);el.innerHTML=o.map(x=>`<button>${x}</button>`).join('');const B=[...el.children],pick=n=>{if(B[0].disabled)return;B.forEach(b=>b.disabled=true);B[r].classList.add('ok');if(n!==r)B[n].classList.add('no');if(say)play(say);result(s,n===r,h)};
    B.forEach((b,n)=>b.onclick=()=>pick(n));foot('<span class="soft">Choose an answer</span>');key=e=>{const n=+e.key-1;if(B[n])pick(n)}};
  const others=(x,f)=>{const pool=shuf(Object.values(C).filter(y=>y.k==='w'&&y.da!==x.da&&y.en!==x.en&&(x.my||Math.abs(y.u-x.u)<4)&&!!y.g===!!x.g)),o=[];for(const y of pool){if(o.every(z=>f(z)!==f(y))&&f(y)!==f(x))o.push(y);if(o.length===2)break}return o};
  const typed=(s,x,goal,ask,top)=>{const alts=[goal,...(x.g&&x.k==='w'?[x.g+' '+goal]:[]),...(/^at /.test(goal)?[goal.slice(3)]:x.inf&&/, har |, er /.test(x.inf)?['at '+goal]:[])];
    st.innerHTML=`<p class="ask">${ask}</p>${top}<input type="text" id="in" lang="da" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="Your answer" enterkeyhint="done"><div class="keys">${['æ','ø','å'].map(c=>`<button data-c="${c}">${c}</button>`).join('')}</div>`;
    foot('<button class="txt" id="dk">I don\'t remember</button><button class="go" id="go" disabled>Check</button>');const a=$('#in');
    $('.keys',st).onclick=e=>{const c=e.target.dataset.c;if(!c||a.disabled)return;const n=a.selectionStart;a.setRangeText(c,n,a.selectionEnd,'end');a.focus();a.oninput()};
    a.oninput=()=>$('#go').disabled=!a.value.trim();
    const chk=no=>{if(a.disabled||(!no&&!a.value.trim()))return;a.disabled=true;const v=norm(a.value),ok=!no&&alts.some(g=>norm(g)===v),near=!no&&!ok&&alts.some(g=>ascii(g)===ascii(v)||ascii(g).replace(/ae/g,'a').replace(/oe/g,'o').replace(/aa/g,'a')===v);if(clip(x.da))play(x.da);result(s,ok||near,(near?'<span class="soft">Mind the letters æ, ø and å.</span><br>':'')+full(x))};
    $('#go').onclick=()=>chk();$('#dk').onclick=()=>chk(1);key=e=>{if(e.key==='Enter'){e.preventDefault();chk()}};a.focus()};
  const gapOf=x=>{const w=x.da.split(' '),c=w.map((y,n)=>[norm(y),n]).filter(([y,n])=>y.length>3&&n>0&&/^[a-zæøåé]+$/.test(y));return c.length?c[(S.c[x.id]?.[2]||0)%c.length]:null};
  const E={
    intro(s,x){seen.add(s.id);st.innerHTML=`<p class="ask">${x.k==='s'?'New sentence':x.my?'One of your words':'New word'}</p><div class="card"><div class="big" lang="da"${x.k==='s'?' style="font-size:clamp(25px,5.500vw,33px)"':''}>${x.g?`<span class="g-${x.g}">${x.g}</span> `:''}${esc(x.da)}</div>${x.inf?`<div class="soft">${info(x.inf)}</div>`:''}<div style="font-size:1.15em">${esc(x.en)}</div>${both(x.da)}</div>`;
      foot(`<span class="msg soft">${clip(x.da)?'Listen, then say it out loud twice.':'Read it out loud twice.'}</span><button class="go" id="go"></button>`);go('Næste');play(x.da)},
    hear(s,x){if(!clip(x.da))return E.read(s,x);const o=shuf([x,...others(x,y=>y.en)]);st.innerHTML=`<p class="ask">Listen: what does it mean?</p><div class="card">${both(x.da)}</div><div class="opts"></div>`;choose(s,o.map(y=>esc(y.en)),o.indexOf(x),full(x));play(x.da)},
    read(s,x){const o=shuf([x,...others(x,y=>y.en)]);st.innerHTML=`<p class="ask">What does it mean?</p><div class="card"><div class="big" lang="da">${esc(x.da)}</div></div><div class="opts"></div>`;choose(s,o.map(y=>esc(y.en)),o.indexOf(x),full(x),x.da)},
    pick(s,x){const o=shuf([x,...others(x,y=>y.da)]);st.innerHTML=`<p class="ask">How do you say it in Danish?</p><p class="big">${esc(x.en)}</p><div class="opts"></div>`;choose(s,o.map(y=>`<span lang="da">${y.g?y.g+' ':''}${esc(y.da)}</span>`),o.indexOf(x),full(x),x.da)},
    gender(s,x){st.innerHTML=`<p class="ask">En or et?</p><div class="card"><div class="big" lang="da">… ${esc(x.da)}</div><div class="soft">${esc(x.en)}</div></div><div class="opts two"></div>`;choose(s,['en','et'],x.g==='en'?0:1,full(x),x.da)},
    type(s,x){typed(s,x,x.da,'Write it in Danish',`<p class="big">${esc(x.en)}</p>`)},
    dict(s,x){const g=gapOf(x);if(!clip(x.da)||!g)return E.build(s,x);const w=x.da.split(' ');typed(s,{...x,g:'',inf:''},g[0],'Listen and write the missing word',`<div class="card">${both(x.da)}<div class="da" lang="da" style="font-size:1.4em">${w.map((y,n)=>n===g[1]?'<b>_____</b>':esc(y)).join(' ')}</div><div class="soft">${esc(x.en)}</div></div>`);play(x.da)},
    gap(s,x){const g=gapOf(x);if(!g)return E.build(s,x);const pool=shuf([...new Set(LINES.concat(Object.values(C).filter(y=>y.k==='s').map(y=>[y.da])).flatMap(l=>l[0].split(' ').slice(1).map(norm)))].filter(y=>/^[a-zæøå]+$/.test(y)&&y!==g[0]&&Math.abs(y.length-g[0].length)<3&&y.length>3&&y.slice(-2)!==g[0].slice(-2))).slice(0,2);const o=shuf([g[0],...pool]);
      st.innerHTML=`<p class="ask">Which word is missing?</p><div class="card"><div class="da" lang="da" style="font-size:1.45em">${x.da.split(' ').map((y,n)=>n===g[1]?'<b>_____</b>':esc(y)).join(' ')}</div><div class="soft">${esc(x.en)}</div></div><div class="opts"></div>`;choose(s,o.map(y=>`<span lang="da">${esc(y)}</span>`),o.indexOf(g[0]),full(x),x.da)},
    build(s,x){const w=x.da.split(' '),ch=w.length>9?w.reduce((a,y,n)=>{n%2?a[a.length-1]+=' '+y:a.push(y);return a},[]):w,order=shuf(ch.map((_,n)=>n));let a=[];
      st.innerHTML=`<p class="ask">Put the sentence together</p><p style="font-size:1.25em;font-weight:700">${esc(x.en)}</p><div class="slot" aria-live="polite" aria-label="Your sentence"></div><div class="tiles"></div>`;foot(`${clip(x.da)?spk(x.da):''}<button class="go" id="go" disabled>Check</button>`);
      const slot=$('.slot',st),ti=$('.tiles',st),lab=n=>esc(ch[n].replace(/[.!?]$/,'')),draw=()=>{slot.innerHTML=a.map((n,k)=>`<button class="tile" lang="da" data-k="${k}">${lab(n)}</button>`).join('');ti.innerHTML=order.map(n=>`<button class="tile" lang="da" data-n="${n}"${a.includes(n)?' disabled':''}>${lab(n)}</button>`).join('');$('#go').disabled=a.length<ch.length};
      ti.onclick=e=>{const b=e.target.closest('[data-n]');if(b&&!b.disabled){a.push(+b.dataset.n);draw()}};slot.onclick=e=>{const b=e.target.closest('[data-k]');if(b){a.splice(+b.dataset.k,1);draw()}};
      const chk=()=>{if(a.length<ch.length)return;ti.onclick=slot.onclick=null;const ok=norm(a.map(n=>ch[n]).join(' '))===norm(x.da);play(x.da);result(s,ok,full(x))};$('#go').onclick=chk;
      key=e=>{if(e.key==='Enter'){e.preventDefault();chk()}else if(e.key==='Backspace'){a.pop();draw()}};draw()},
    fix(s,x){const o=shuf([x.da,x.bad]);st.innerHTML=`<p class="ask">Grammar: which one is correct?</p><p class="soft">${esc(G[x.gi].en)}</p><div class="opts"></div>`;choose(s,o.map(y=>`<span lang="da">${md(y)}</span>`),o.indexOf(x.da),`<b lang="da">${md(x.da)}</b><br>${md(x.en)} <a href="#g/${G[x.gi].id}">Read the rule</a>`)},
    say(s,x){st.innerHTML=`<p class="ask">Say it in Danish, then listen</p><p class="big" style="font-size:clamp(24px,5vw,32px)">${esc(x.en)}</p><div id="sol"></div>`;foot('<button class="go" id="go">Show the answer</button>');
      const show=()=>{$('#sol').innerHTML=`<div class="card"><div class="big" lang="da" style="font-size:clamp(24px,5vw,32px)">${esc(x.da)}</div>${both(x.da)}${recb()}</div>`;recon($('#sol'));play(x.da);foot('<span class="msg soft">Did you say it like that?</span><button id="bad">Not yet</button><button class="go" id="ok">Yes</button>');$('#ok').onclick=()=>result(s,true,full(x));$('#bad').onclick=()=>result(s,false,full(x));key=e=>{if(e.key==='1')$('#ok').click();if(e.key==='2')$('#bad').click()}};$('#go').onclick=show;key=e=>{if(e.key==='Enter'){e.preventDefault();show()}}},
    text(s){const u=s.u;seen.add(s.id);st.style.justifyContent='flex-start';st.innerHTML=`<p class="ask">Read and listen</p><h2 lang="da">${esc(u.T[0])}</h2><p class="soft">${esc(u.T[1])}</p>${story(u.t,u.d)}${u.Q.map((q,n)=>quizq(q,n,u.lv==='A1')).join('')}`;storyon(st,u.t);foot('<span class="msg soft">Answer the questions to finish.</span><button class="go" id="go" disabled>Continue</button>');quizon(st,n=>{S.done[u.k]=1;save();foot(`<div class="msg"><h3>${n} of ${u.Q.length}</h3></div><button class="go" id="go"></button>`,'ok');go()})}};
  const step=()=>{const s=q[i],x=s.k==='text'?null:card(s.id);tok++;au.pause();st.style.justifyContent='';$('.stop .bar i').style.width=Math.round(i/q.length*100)+'%';scrollTo(0,0);if(s.k!=='text'&&!x)return next();E[s.k](s,x)};
  const end=()=>{log();const n=[...seen].filter(k=>known(k)).length;st.style.justifyContent='';$('.stop .bar i').style.width='100%';key=null;
    st.innerHTML=`<div class="card">${IMG['mere.jpg']?'<img src="mere.jpg" alt="" style="width:100%;max-height:230px;object-fit:cover;border-radius:8px">':''}<h2 lang="da">Godt gået!</h2><p>${n} ${n===1?'item':'items'} practised${miss.size?`, ${miss.size} to look at again`:', no mistakes'}.</p><p class="soft">${streak()} ${streak()===1?'day':'days'} in a row</p></div>`;
    foot('<button id="mo">One more round</button><button class="go" id="go">Finish</button>');$('#go').onclick=()=>leave(back);$('#mo').onclick=()=>{quit();run(plan(p.o||{}),back)};key=e=>{if(e.key==='Enter')$('#go').click()};$('#go').focus({preventScroll:true})};
  step()};
/* record your own voice and compare; nothing leaves the device */
const recb=()=>window.MediaRecorder&&navigator.mediaDevices?.getUserMedia?'<div class="row"><button data-rec>● Record yourself</button><button data-mine hidden>Play mine</button></div>':'';
const recon=root=>{const b=$('[data-rec]',root),m=$('[data-mine]',root);if(!b)return;let r=null,u='',tm;const a=new Audio();m.onclick=()=>{tok++;au.pause();a.src=u;a.play().catch(()=>{})};
  b.onclick=async()=>{if(r){r.stop();return}try{tok++;au.pause();const s=await navigator.mediaDevices.getUserMedia({audio:true}),c=[];r=new MediaRecorder(s);r.ondataavailable=e=>c.push(e.data);r.onstop=()=>{clearTimeout(tm);s.getTracks().forEach(t=>t.stop());if(u)URL.revokeObjectURL(u);u=URL.createObjectURL(new Blob(c,{type:r.mimeType}));r=null;b.textContent='● Record again';m.hidden=false;m.click()};r.start();b.textContent='■ Stop';tm=setTimeout(()=>r?.stop(),12000)}catch(e){r=null;toast('The microphone is not available. Allow it in the browser settings.')}}};
const streak=()=>{let d=day(),n=0;if(!S.days[d])d--;while(S.days[d]){n++;d--}return n};

/* ---------- pages ---------- */
const home=()=>{const p=plan(),u=p.u,n=p.words.length+p.sent.length+p.mine.length,w=Object.keys(S.c).filter(k=>card(k)?.k==='w').length,first=!Object.keys(S.c).length&&S.start===undefined;
  const wd=(ws=>ws[day()%ws.length])(Object.values(C).filter(x=>x.k==='w'));
  app.innerHTML=`<section class="hero"><img src="hero.jpg" alt="${esc(IMG['hero.jpg'][0])}" fetchpriority="high"><div class="in"><h1 lang="da">At mestre dansk</h1><p>${first?'Danish from A1 to C1, a little every day.':u?`Next: <b lang="da">${esc(u.da)}</b><br>${esc(u.en)}`:'You have been through every lesson. Keep reviewing.'}</p>
    ${first?'':`<button class="go" id="start">${p.due.length||n||p.text?`Dagens lektion · ${mins(p)} min`:'Øv lidt mere'}</button>`}</div></section><div class="in">
    ${first?`<section><h2 lang="da">Hvor begynder du?</h2><p class="soft">New to Danish? Choose A1. Otherwise read the sentences and start at the first one that makes you stop and think. You can change it later in Mere.</p><div class="grid">${[['A1',''],['A2','Jeg har boet i Danmark i tre måneder, og jeg cykler på arbejde.'],['B1','Da vi kom frem, var butikken lukket, så vi måtte vente til næste dag.'],['B2','Selvom forslaget blev kritiseret, blev det vedtaget med et snævert flertal.'],['C1','Havde han vidst, hvad det ville koste ham, var han næppe gået ind i sagen.']].map(([l,t])=>`<button class="tl" data-lv="${l}"><h3>${l} <small>${LVN[l]}</small></h3>${t?`<span lang="da">${t}</span>`:'<span>I have never studied Danish.</span>'}</button>`).join('')}</div></section>`
    :`<div class="stats"><div><b>${streak()}</b>${streak()===1?'day':'days'} in a row</div><div><b>${w}</b>words started</div><div><b>${U.filter(unitDone).length}/${U.length}</b>lessons finished</div><div><b>${p.total}</b>to review today</div></div>`}
    ${u&&!first?`<section class="sec"><h2 lang="da">Videre herfra</h2><div class="grid">${U.slice(u.i,u.i+3).map(utile).join('')}</div></section>`:''}
    <section class="sec"><h2 lang="da">Dagens ord</h2><ul class="li">${word(wd.da,wd.inf,wd.en)}</ul></section>
    <section class="sec"><h2 lang="da">Gå på opdagelse</h2><div class="grid">${[['#kultur','kbh2.jpg','Kultur','Copenhagen, history, literature, LEGO'],['#laesning','lektioner.jpg','Læsning','Five stories to read and listen to'],['#udtale','sprog.jpg','Udtale','The alphabet and the sounds']].map(([h,f,d,e])=>`<a class="tl pic" href="${h}"><img src="${f}" alt="" loading="lazy"><div><h3 lang="da">${d}</h3><span class="soft">${e}</span></div></a>`).join('')}</div></section>
    <p class="credit">Top: ${cap('hero.jpg')}</p></div>`;
  $('#start')?.addEventListener('click',()=>{const x=plan();if(steps(x).length)run(x);else{const all=Object.keys(S.c).filter(card);run({due:[],words:[],sent:[],mine:[],rule:[],text:null,extra:shuf(all).slice(0,14)})}});
  $$('[data-lv]').forEach(b=>b.onclick=()=>{S.start=U.find(u=>u.lv===b.dataset.lv).k;save();home();scrollTo(0,0)})};
const utile=u=>`<a class="tl" href="#l/${u.i+1}"><h3 lang="da">${u.i+1}. ${esc(u.da)}</h3><span class="soft">${esc(u.en)}</span><div class="bar"><i style="width:${Math.round(share(u)*100)}%"></i></div></a>`;
const lessons=()=>{page(head('Lektioner',`${U.length} lessons from A1 to C1. Each has words, short sentences, a text or dialogue, and questions.`)+`<p class="row" style="margin-top:14px"><a class="btn" href="#laesning">Læsning: five longer texts</a></p>`+LV.map(l=>`<section class="sec" id="${l}"><h2>${l} <span class="soft" style="font-size:.7em">${LVN[l]}</span></h2><div class="grid">${U.filter(u=>u.lv===l).map(utile).join('')}</div></section>`).join(''))};
const lesson=n=>{const u=U[n-1];if(!u)return lessons();page(head(u.da,u.en,['#lektioner','Lektioner'])+`<p style="margin-top:10px">${lvb(u.lv)} ${md(u.bl)}</p><p class="row" style="margin:18px 0"><button class="go" id="pr">Practise this lesson</button></p>
    <section class="sec"><h2 lang="da">Ord</h2><ul class="li">${u.W.map(w=>word(...w)).join('')}</ul></section>
    <section class="sec"><h2 lang="da">Sætninger</h2><p class="soft">${u.lv==='A1'?'Listen, then say each one out loud. A green dot means a person is speaking.':'Recorded by people reading everyday Danish.'}</p>${u.S.map(s=>exm(...s)).join('')}</section>
    <section class="sec" id="tx"><h2 lang="da">${esc(u.T[0])}</h2><p class="soft">${esc(u.T[1])}</p>${story(u.t,u.d)}${u.Q.map((q,n)=>quizq(q,n,u.lv==='A1')).join('')}<p id="qr" class="q" role="status"></p></section>
    <section class="sec"><h2 lang="da">Grammatik</h2><div class="grid">${u.gr.map(g=>gtile(G[GI[g]])).join('')}</div></section>
    <div class="pn">${n>1?`<a class="btn" href="#l/${n-1}">‹ ${esc(U[n-2].da)}</a>`:'<span></span>'}${n<U.length?`<a class="btn" href="#l/${+n+1}">${esc(U[n].da)} ›</a>`:''}</div>`);
  $('#pr').onclick=()=>run({...plan({u}),o:{u}},'#l/'+n);storyon($('#tx'),u.t);quizon($('#tx'),g=>{S.done[u.k]=1;save();$('#qr').textContent=`${g} of ${u.Q.length} correct.`})};
const reading=()=>page(head('Læsning','Longer texts, from an easy retelling to Johannes V. Jensen. Every sentence can be played.',['#lektioner','Lektioner'])+`<div class="grid">${R.map(r=>`<a class="tl" href="#laes/${r.id}"><h3 lang="da">${esc(r.da)}</h3><span class="soft">${esc(r.en)}</span><span>${lvb(r.lv)} ${S.done['r-'+r.id]?'✓ read':''}</span></a>`).join('')}</div>`);
const reader=id=>{const r=R[RI[id]];if(!r)return reading();page(head(r.da,r.en,['#laesning','Læsning'])+`<p style="margin-top:10px">${lvb(r.lv)} ${md(r.intro)}</p><section class="sec"><h2 lang="da">Ord</h2><ul class="li">${r.W.map(w=>word(...w)).join('')}</ul></section><section class="sec" id="tx"><h2 lang="da">Tekst</h2>${story(r.s,0)}${r.Q.map((q,n)=>quizq(q,n)).join('')}<p id="qr" class="q" role="status"></p></section>`);
  storyon($('#tx'),r.s);quizon($('#tx'),g=>{S.done['r-'+r.id]=1;save();$('#qr').textContent=`${g} of ${r.Q.length} correct.`})};

const GG=[...new Set(G.map(g=>g.g))],GE={Begyndelsen:'Start here',Substantiver:'Nouns',Adjektiver:'Adjectives',Pronominer:'Pronouns',Verber:'Verbs','Sætningen':'The sentence','Småord':'Small words',Avanceret:'Advanced'};
const gtile=g=>`<a class="tl" href="#g/${g.id}"><h3 lang="da">${esc(g.da)}</h3><span class="soft">${esc(g.en)}</span><span style="margin-top:4px">${lvb(g.lv)}${S.done['g-'+g.id]?' ✓':''}</span></a>`;
const grammar=()=>{page(head('Grammatik',`${G.length} topics, explained step by step, with examples you can listen to.`)+`<div class="tabs" id="gl">${['All',...LV].map((l,i)=>`<button aria-pressed="${!i}" data-l="${l}">${l}</button>`).join('')}<a href="#verber">Verber: the irregular verbs</a></div><div id="gb"></div>`);
  const draw=l=>{$('#gb').innerHTML=GG.map(g=>{const t=G.filter(x=>x.g===g&&(l==='All'||x.lv===l));return t.length?`<section class="sec"><h2 lang="da">${esc(g)} <span class="soft" style="font-size:.7em">${GE[g]||''}</span></h2><div class="grid">${t.map(gtile).join('')}</div></section>`:''}).join('')};draw('All');
  $('#gl').onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('#gl button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw(b.dataset.l)}};
const topic=id=>{const i=GI[id],g=G[i];if(!g)return grammar();const xs=g.b.filter(b=>b[0]==='x'),us=U.filter(u=>u.gr.includes(id)),ex=g.b.filter(b=>b[0]==='>'&&b[1].split(' ').length>3&&b[1].split(' ').length<13);
  page(head(g.da,g.en,['#grammatik','Grammatik'])+`<p style="margin-top:8px">${lvb(g.lv)}</p><article class="art">${blocks(g.b)}</article>
    <section class="sec" id="ov"><h2 lang="da">Øvelser</h2><p class="soft">Choose the correct sentence, then rebuild some of the examples.</p><div id="oq"></div></section>
    ${us.length?`<section class="sec"><h2 lang="da">Brug det i en lektion</h2><div class="grid">${us.map(utile).join('')}</div></section>`:''}
    <div class="pn">${i?`<a class="btn" href="#g/${G[i-1].id}">‹ ${esc(G[i-1].da)}</a>`:'<span></span>'}${i<G.length-1?`<a class="btn" href="#g/${G[i+1].id}">${esc(G[i+1].da)} ›</a>`:''}</div>`);
  const oq=$('#oq');oq.innerHTML=xs.map((b,n)=>{const o=shuf([b[1],b[2]]);return`<div class="q" data-q="${esc(b[2])}"><p>${n+1}. Which one is correct?</p><div class="opts">${o.map(x=>`<button lang="da" data-o="${esc(x)}">${md(x)}</button>`).join('')}</div></div>`}).join('')+shuf(ex).slice(0,3).map((b,n)=>{const w=plain(b[1]).split(' ');return`<div class="q bq" data-s="${esc(plain(b[1]))}"><p style="font-family:inherit;font-size:1em">${xs.length+n+1}. ${esc(plain(b[2]))}</p><div class="slot"></div><div class="tiles">${shuf(w).map(x=>`<button class="tile" lang="da">${esc(x.replace(/[.,!?]+$/,''))}</button>`).join('')}</div></div>`}).join('');
  $$('.q[data-q]',oq).forEach(q=>q.onclick=e=>{const b=e.target.closest('[data-o]');if(!b||b.disabled)return;$$('button',q).forEach(x=>{x.disabled=true;if(x.dataset.o===q.dataset.q)x.classList.add('ok')});if(b.dataset.o!==q.dataset.q)b.classList.add('no');const c='x'+hash(xs.find(x=>x[2]===q.dataset.q)[1]+q.dataset.q);if(C[c])grade(c,b.dataset.o===q.dataset.q);S.done['g-'+id]=1;save()});
  $$('.bq',oq).forEach(q=>{const sl=$('.slot',q),ti=$('.tiles',q);q.onclick=e=>{const b=e.target.closest('.tile');if(!b||q.dataset.done)return;(b.parentNode===ti?sl:ti).append(b);if(!ti.children.length){const ok=norm($$('.tile',sl).map(x=>x.textContent).join(' '))===norm(q.dataset.s);if(ok){q.dataset.done=1;$$('.tile',sl).forEach(x=>x.style.borderColor='var(--ok)');sl.insertAdjacentHTML('beforeend',spk(q.dataset.s));play(q.dataset.s);S.done['g-'+id]=1;save()}else toast('Not yet: tap a word to move it back')}}})};
const verbs=()=>{const n=V.reduce((a,g)=>a+g.v.length,0);page(head('Verber',`${n} verbs grouped by the way their vowel changes. Learn a family, not a list. The speaker says all four forms.`,['#grammatik','Grammatik'])+`<p style="margin:14px 0"><input type="search" id="vq" placeholder="Find a verb, in Danish or English" aria-label="Find a verb"></p><p class="row"><button id="vh" aria-pressed="false">Hide past forms</button></p><div id="vb"></div><div class="tip">The rest are regular. Most take <b>-ede</b>, <b>har -et</b> (<i lang="da">arbejde, arbejdede, har arbejdet</i>), a large group takes <b>-te</b>, <b>har -t</b> (<i lang="da">læse, læste, har læst</i>). <a href="#g/past">More on the past tense</a></div>`);
  const draw=f=>{f=norm(f);$('#vb').innerHTML=V.map(g=>{const v=g.v.filter(x=>!f||x.some(y=>norm(y).includes(f)));return v.length?`<section class="sec"><h2>${esc(g.t)}</h2><p class="soft">${esc(g.n)}</p><div class="vb hd"><i></i><span>infinitive</span><span>present</span><span>past</span><span>perfect</span><span></span></div>${v.map(x=>`<div class="vb">${spk(`${x[0]}, ${x[1]}, ${x[2]}, ${x[3]}.`)}<span lang="da"><b>${esc(x[0])}</b></span><span lang="da">${esc(x[1])}</span><span class="pa" lang="da">${esc(x[2])}</span><span class="pa" lang="da">${esc(x[3])}</span><span class="e">${esc(x[4])}</span></div>`).join('')}</section>`:''}).join('')||'<p class="soft" style="margin-top:20px">No verb found. Try the dictionary in Ordforråd.</p>'};draw('');
  $('#vq').oninput=e=>draw(e.target.value);$('#vh').onclick=e=>{const on=$('#vb').classList.toggle('hid');e.target.setAttribute('aria-pressed',on);e.target.textContent=on?'Show past forms':'Hide past forms'};$('#vb').onclick=e=>e.target.closest('.pa')?.classList.toggle('show')};

/* pronunciation */
const uTabs=t=>{const L=[['','Alfabetet'],...P.map(p=>[p.id,p.da])];L.splice(2,0,['lyt','Hvad hører du?']);return`<div class="tabs">${L.map(([i,n])=>`<a href="#udtale${i?'/'+i:''}"${t===i?' aria-current="page"':''} lang="da">${esc(n)}</a>`).join('')}</div>`};
/* the ear-training game: hear one word of a pair, say which one it was */
const vox=w=>{const v=[w,w+'#2',w+'#3'].filter(k=>AX.i[k]?.[3]);return v.length?v:[w]};
const got=p=>(S.e[p.k]?.[2]||0)>1,heard=L=>L.filter(got).length;
const OP=OK.filter((p,i)=>OK.findIndex(q=>q.k===p.k)===i);
const pcmp=p=>`<div class="cmp">${[0,2].map(j=>`<div>${spk(p[j])}<span><b lang="da">${esc(p[j])}</b><br><span class="soft small">${esc(p[j+1])}</span></span></div>`).join('')}</div>`;
const ear=id=>{const o=O.find(x=>x.id===id),tb=uTabs('lyt'),n=OP.length;
  if(!o){const miss=OP.filter(p=>S.e[p.k]&&!S.e[p.k][2]).length;page(head('Hvad hører du?','Train your ear with words that sound almost the same',['#udtale','Udtale'])+tb+`<p style="max-width:66ch;margin-top:16px">You hear one word and choose which of the two it was. Sounds that you cannot tell apart are very hard to say, so train your ear first. The words are said by different people, because in real life everybody sounds a little different.</p>
    <div class="row" style="margin:18px 0 6px"><button class="go" id="mix">▶ Mixed round, 10 words</button><span class="soft">${heard(OP)} of ${n} pairs safe${miss?`, ${miss} missed last time`:''}</span></div>
    <div class="grid">${O.map(x=>{const h=heard(x.p);return`<a class="tl" href="#udtale/lyt/${x.id}"><h3 lang="da">${esc(x.da)}</h3><span class="soft">${esc(x.en)}</span><span lang="da">${x.p.slice(0,2).map(p=>`${esc(p[0])} / ${esc(p[2])}`).join(', ')}</span><div class="bar" role="img" aria-label="${h} of ${x.p.length} pairs safe"><i style="width:${Math.round(h/x.p.length*100)}%"></i></div></a>`}).join('')}</div>
    <p class="soft small" style="margin-top:14px">A pair counts as safe when you hear it right twice in a row.</p>`);
    $('#mix').onclick=()=>game(OP,'');return}
  const nx=O[(O.indexOf(o)+1)%O.length];page(head(o.da,o.en,['#udtale/lyt','Hvad hører du?'])+`<div class="tip" style="max-width:70ch">${md(o.tip)}</div><div class="row" style="margin:18px 0"><button class="go" id="beg">▶ Start, 10 words</button><span class="soft">${heard(o.p)} of ${o.p.length} pairs safe</span></div>
    <section class="sec"><h2>Listen first</h2><div class="prs">${o.p.map(p=>`<div class="pr${got(p)?' got':''}">${pcmp(p)}<p class="soft small">${md(p[4])}.</p></div>`).join('')}</div></section>
    <div class="pn"><a class="btn" href="#udtale/lyt">‹ All the groups</a><a class="btn" href="#udtale/lyt/${nx.id}">${esc(nx.da)} ›</a></div>`);$('#beg').onclick=()=>game(o.p,o.id)};
const game=(L,id)=>{const N=10,w=p=>{const e=S.e[p.k];return Math.random()+(!e?1:!e[2]?2:e[2]===1?.8:0)};let q=[],i=0,good=0,key=null,t0=0,lv='';const miss=new Set();
  while(q.length<N){const r=shuf(L.map(p=>[w(p),p]).sort((a,b)=>b[0]-a[0]).slice(0,N-q.length).map(x=>x[1]));if(q.length&&r.length>1&&r[0]===q[q.length-1])r.push(r.shift());q.push(...r)}
  const onkey=e=>{if(!$('#ear')?.isConnected)return document.removeEventListener('keydown',onkey);if(!e.ctrlKey&&!e.metaKey&&!e.altKey)key?.(e)};document.addEventListener('keydown',onkey);
  page(`<div id="ear"><div class="stop"><button class="ply" id="x" aria-label="Close the game">✕</button><div class="bar" role="progressbar" aria-label="Progress"><i style="width:0"></i></div></div><div id="eq"></div></div>`);scrollTo(0,0);const st=$('#eq');$('#x').onclick=()=>route();
  const step=()=>{$('#ear .bar i').style.width=i/N*100+'%';const p=q[i],ti=Math.random()<.5?0:2,V=vox(p[ti]),v=V.length>1?shuf(V.filter(x=>x!==lv))[0]:V[0];lv=v;t0=Date.now();
    st.innerHTML=`<p class="ask">Which word do you hear?</p><div class="row ec"><button class="ply big" data-play="${esc(v)}" aria-label="Listen again">${ICO}</button><button data-slow="${esc(v)}">Slow</button></div><div class="two2">${[0,2].map(j=>`<button class="ch" data-n="${j}"><b lang="da">${esc(p[j])}</b><span>${esc(p[j+1])}</span></button>`).join('')}</div><div id="ef" aria-live="polite"></div>`;
    const pick=j=>{const B=$$('.ch',st);if(B[0].disabled)return;const ok=j===ti,e=S.e[p.k]||[0,0,0];S.e[p.k]=[e[0]+1,e[1]+(ok?1:0),ok?e[2]+1:0];S.days[day()]=Math.round((S.days[day()]||0)+Math.min(30,Math.max(1,(Date.now()-t0)/1000)));save();ok?good++:miss.add(p);
      B.forEach(b=>{b.disabled=true;if(+b.dataset.n===ti)b.classList.add('ok');else if(!ok)b.classList.add('no')});
      $('#ef').innerHTML=`<div class="ev ${ok?'ok':'no'}"><h3 lang="da">${ok?'Rigtigt!':'Ikke helt'}</h3><p>${ok?'':`It was <b lang="da">${esc(p[ti])}</b>. `}${md(p[4][0].toUpperCase()+p[4].slice(1))}.</p>${pcmp(p)}<button class="go" id="nx">${i<N-1?'Næste':'See the result'}</button></div>`;
      const nx=$('#nx');nx.onclick=()=>{++i<N?step():end()};nx.focus({preventScroll:true});$('#ef').scrollIntoView({block:'nearest',behavior:'smooth'});if(!ok)play(v)};
    $('.two2',st).onclick=e=>{const b=e.target.closest('.ch');if(b)pick(+b.dataset.n)};
    key=e=>{if(e.key==='1')pick(0);else if(e.key==='2')pick(2);else if(e.key===' '&&!e.target.closest?.('button')){e.preventDefault();play(v)}};scrollTo(0,0);play(v,0,$('.ply.big',st))};
  const end=()=>{key=null;tok++;au.pause();$('#ear .bar i').style.width='100%';st.innerHTML=`<div class="ev"><h2 lang="da">${good===N?'Perfekt!':good>=N*.7?'Godt gået!':'Bliv ved!'}</h2><p style="font-size:1.2em">${good} of ${N} heard right.</p>${miss.size?`<p class="soft">Listen to these again:</p>${[...miss].map(p=>`<div class="pr">${pcmp(p)}<p class="soft small">${md(p[4])}.</p></div>`).join('')}`:''}<div class="row" style="margin-top:16px"><button class="go" id="ag">One more round</button><button id="bk">Finish</button></div></div>`;$('#ag').onclick=()=>game(L,id);$('#bk').onclick=()=>route();scrollTo(0,0)};
  step()};
const sound=t=>{if(t==='lyt'||t.startsWith('lyt/'))return ear(t.slice(4));const tabs=uTabs(t);
  const p=P.find(x=>x.id===t);
  if(p){const i=P.indexOf(p);page(head(p.da,p.en,['#udtale','Udtale'])+tabs+`<article class="art">${blocks(p.b)}</article><section class="sec"><h2 lang="da">Hør dig selv</h2><p class="soft">Play a word above, record yourself, and compare. The recording stays on your device.</p><div style="margin-top:10px" id="rc">${recb()||'<p>This browser cannot record.</p>'}</div></section><div class="pn"><a class="btn" href="#udtale${i?'/'+P[i-1].id:''}">‹ ${i?esc(P[i-1].da):'Alfabetet'}</a>${i<P.length-1?`<a class="btn" href="#udtale/${P[i+1].id}">${esc(P[i+1].da)} ›</a>`:''}</div>`);recon($('#rc'));return}
  page(head('Udtale','The alphabet and the sounds of Danish')+tabs+`<h2 lang="da" style="margin-top:22px">Alfabetet</h2><p style="max-width:66ch">Danish has 29 letters: the English ones plus <b>æ, ø, å</b>, which come at the very end of the alphabet and of every dictionary. The top button says the <b>name</b> of the letter, the lower one a <b>word</b> that uses it. All letter names are recordings of a person spelling.</p>
    <div class="abc">${Object.entries(A).map(([l,w])=>`<div><div class="big1"><span lang="da">${l}${l.toLowerCase()}</span>${spk('§'+l)}</div><div class="soft small">name: <b lang="da">${esc(AN[l])}</b></div><div class="wd">${spk(w)}<span><b lang="da">${esc(w)}</b><br><span class="soft small">${esc(AE[w])}</span></span></div></div>`).join('')}</div>
    <div class="tip" style="margin-top:22px"><b>C, q, w, x and z</b> appear almost only in names and loan words. <b>W</b> is called <i lang="da">dobbelt-ve</i> and sounds like v. <b>Aa</b> is the old spelling of å and lives on in names: <i lang="da">Aarhus, Aalborg</i>.</div><p class="row" style="margin-top:16px"><a class="btn" href="#udtale/munden">Munden: shape the sounds ›</a><a class="btn" href="#udtale/lyt">Hvad hører du? Train your ear ›</a><a class="btn" href="#udtale/tal">Tallene: the numbers ›</a></p>`)};
const AE={abe:'monkey',bog:'book',cykel:'bicycle',dag:'day',eventyr:'fairy tale',fisk:'fish',gade:'street',hus:'house',is:'ice',jul:'Christmas',kat:'cat',lys:'light',mor:'mother',nat:'night',ost:'cheese',pige:'girl',quiz:'quiz','rød':'red',sol:'sun',te:'tea',ur:'clock',vand:'water',weekend:'weekend',xylofon:'xylophone',yoghurt:'yoghurt',zebra:'zebra','æble':'apple','øl':'beer','ål':'eel'};

/* vocabulary */
let DIC=null,dp=null;const loadD=()=>DIC?Promise.resolve(DIC):dp??=fetch('dict.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{DIC=d.map(r=>({w:r[0],p:r[1],g:r[2],f:r[3],i:r[4],e:r[5],z:r[6],l:r[0].toLowerCase(),fl:', '+r[3].toLowerCase()+',',el:r[5].toLowerCase()}));DIC.n=new Set(DIC.map(x=>x.w)).size;return DIC}).catch(e=>{dp=null;throw e});
const POS={n:'noun',v:'verb',adj:'adjective',adv:'adverb',pron:'pronoun',conj:'conjunction',prep:'preposition',num:'number',intj:'interjection',name:'name',phrase:'phrase',det:'determiner',proverb:'proverb'};
const dinf=x=>x.p==='n'&&x.g?`${x.g} · ${x.f}`:x.p==='adj'&&x.f?`adj · ${x.f}`:x.f||POS[x.p]||x.p;
const dcard=x=>{const q=encodeURIComponent(x.w);return`<div class="dc">${spk(x.w)}<div><b lang="da">${esc(x.w)}</b> <span class="soft small">${x.g?`<span class="g-${x.g}">${x.g}</span> · `:''}${POS[x.p]||esc(x.p)}${x.i?` · ${esc(x.i)}`:''}</span>${x.f?`<div class="soft small" lang="da" style="font-size:1em">${esc(x.f)}</div>`:''}<div class="m">${esc(x.e)}</div></div><span></span><div class="row">${addb(x.w,dinf(x),x.e.split(';')[0].slice(0,140),1)}<a class="btn" href="https://ordnet.dk/ddo/ordbog?query=${q}" target="_blank" rel="noopener">Listen in DDO ↗</a><a class="btn" href="https://ordnet.dk/ods/ordbog?query=${q}" target="_blank" rel="noopener" title="Ordbog over det danske Sprog: historical meanings, 1700-1950">ODS ↗</a></div></div>`};
const dfind=q=>{q=q.toLowerCase().trim();if(!q)return[];const a=q.replace(/^(en|et|at|to|a|an|the) (?=.)/,''),wb=new RegExp('(^|[^a-z])'+a.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^a-z]|$)'),fo=t=>t.replace(/æ/g,'ae').replace(/ø/g,'o').replace(/å/g,'a'),fa=fo(a);
  const o=[];for(const x of DIC){let s=x.l===a||x.l===q?100:x.fl.includes(' '+a+',')?70:fo(x.l)===fa?66:x.l.startsWith(a)?40:wb.test(x.el)?(new RegExp('(^|[;,] |^to )(to |a |an |the )?'+a.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'( \\(|[;,]|$)').test(x.el)?56:28):a.length>3&&x.l.includes(a)?14:0;if(s)o.push([s+x.z,x])}
  return o.sort((m,n)=>n[0]-m[0]||m[1].l.length-n[1].l.length).map(x=>x[1])};
const more=(el,L,f,n=40)=>{let i=0;el.innerHTML='<div></div><p style="margin-top:16px"><button>Show more</button></p>';const box=el.firstChild,b=$('button',el.lastChild),add=()=>{box.insertAdjacentHTML('beforeend',L.slice(i,i+=n).map(f).join(''));b.hidden=i>=L.length};b.onclick=add;add()};
const vocab=(t='')=>{const T=[['','Temaer','Themes'],['ordbog','Ordbog','Dictionary'],['vendinger','Faste vendinger','Idioms'],['mine','Mine ord','My words']],tabs=`<div class="tabs">${T.map(x=>`<a href="#ord${x[0]?'/'+x[0]:''}"${t===x[0]?' aria-current="page"':''}>${x[1]}</a>`).join('')}</div>`;
  if(t==='ordbog'){page(head('Ordforråd','Dictionary: search in Danish or English')+tabs+`<input type="search" id="dq" placeholder="Write a Danish or English word" aria-label="Search the dictionary" autocapitalize="none"><div class="tabs" id="dl">${['Most common','Nouns','Verbs','Adjectives','Random'].map(x=>`<button data-m="${x}" aria-pressed="false">${x}</button>`).join('')}</div><p class="soft small" id="dn">Loading the dictionary…</p><div id="dr"></div>`);
    loadD().then(()=>{if(!$('#dr'))return;const nt=`${DIC.n.toLocaleString('en')} words. A green dot means a recording of a person. For the other words, “Listen in DDO” opens Den Danske Ordbog, where you can hear them.`;
      const seen=new Set(),com=DIC.filter(x=>x.z>0).sort((a,b)=>b.z-a.z).filter(x=>!seen.has(x.w+x.p)&&seen.add(x.w+x.p));
      const mode=m=>{$$('#dl button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));$('#dn').textContent=nt;const L=m==='Random'?shuf(com.slice(0,8000)):m==='Nouns'?com.filter(x=>x.p==='n'):m==='Verbs'?com.filter(x=>x.p==='v'):m==='Adjectives'?com.filter(x=>x.p==='adj'):com;more($('#dr'),L,dcard)};
      const go=()=>{const q=$('#dq').value;if(!q.trim())return mode('Most common');$$('#dl button').forEach(b=>b.setAttribute('aria-pressed',false));const L=dfind(q);$('#dn').textContent=L.length?`${L.length} ${L.length===1?'result':'results'}`:'Nothing found. Try the basic form, or look it up in DDO:';if(L.length)more($('#dr'),L,dcard,25);else $('#dr').innerHTML=`<p><a class="btn" target="_blank" rel="noopener" href="https://ordnet.dk/ddo/ordbog?query=${encodeURIComponent(q.trim())}">Open DDO ↗</a></p>`};
      let tm;$('#dq').oninput=()=>{clearTimeout(tm);tm=setTimeout(go,140)};$('#dl').onclick=e=>{const b=e.target.closest('button');if(b){$('#dq').value='';mode(b.dataset.m)}};mode('Most common')}).catch(()=>{if($('#dn'))$('#dn').textContent='The dictionary could not be loaded. Check your connection and open the page again.'});return}
  if(t==='vendinger'){page(head('Ordforråd','Idioms: what they say, and what they mean')+tabs+['B1','B2','C1'].map(l=>`<section class="sec"><h2>${l}</h2>${I.filter(x=>x[0]===l).map(x=>`<div class="ex">${spk(x[4])}<div><div class="d" lang="da"><b>${esc(x[1])}</b></div><div>${esc(x[3])}</div><div class="t">word for word: ${esc(x[2])}</div><div class="d" lang="da" style="font-size:1.1em;margin-top:4px">${esc(x[4])}</div><div style="margin-top:6px">${addb(x[1],'expression',x[3],1)}</div></div></div>`).join('')}</section>`).join(''));return}
  if(t==='mine'){const L=Object.entries(S.mw);page(head('Ordforråd','The words you have collected')+tabs+(L.length?`<p class="soft">They come back in your daily lessons.</p><p class="row" style="margin:14px 0"><button class="go" id="mp">Practise my words</button></p><ul class="li">${L.reverse().map(([k,w])=>word(...w)).join('')}</ul>`:`<div class="tip">Nothing here yet. Press <b>+</b> next to any word, in a lesson, on a culture page or in the dictionary, and it lands here.</div><p><a class="btn" href="#ord/ordbog">Open the dictionary</a></p>`));
    $('#mp')?.addEventListener('click',()=>{const ids=L.map(x=>'m:'+x[0]);run({due:ids.filter(k=>known(k)).slice(0,14),words:[],sent:[],mine:ids.filter(k=>!known(k)).slice(0,8),rule:[],text:null,extra:[]},'#ord/mine')});return}
  if(t){const u=U[+t.replace('tema','')-1];if(u){page(head(u.da,u.en,['#ord','Ordforråd'])+`<p style="margin-top:8px">${lvb(u.lv)}</p><ul class="li">${u.W.map(w=>word(...w)).join('')}</ul><p style="margin-top:20px"><a class="btn" href="#l/${u.i+1}">Go to the lesson</a></p>`);return}const k=K[KI[t.replace('kultur-','')]];if(k){page(head(k.da,k.en,['#ord','Ordforråd'])+`<ul class="li">${k.b.filter(b=>b[0]==='W').map(b=>word(b[1],b[2],b[3])).join('')}</ul><p style="margin-top:20px"><a class="btn" href="#k/${k.id}">Read the page</a></p>`);return}}
  page(head('Ordforråd','Words by theme, a dictionary, idioms and your own list')+tabs+LV.map(l=>`<section class="sec"><h2>${l}</h2><div class="grid">${U.filter(u=>u.lv===l).map(u=>`<a class="tl" href="#ord/tema${u.i+1}"><h3 lang="da">${esc(u.da)}</h3><span class="soft">${u.W.length} words · ${esc(u.en)}</span></a>`).join('')}</div></section>`).join('')+`<section class="sec"><h2 lang="da">Kulturord</h2><div class="grid">${K.filter(k=>k.b.some(b=>b[0]==='W')).map(k=>`<a class="tl" href="#ord/kultur-${k.id}"><h3 lang="da">${esc(k.da)}</h3><span class="soft">${k.b.filter(b=>b[0]==='W').length} words</span></a>`).join('')}</div></section>`)};

/* culture */
const KG=[['København',['kbh','byen']],['Historie og samfund',['historie','rigsfaellesskabet','samfund','grundloven','skolen','hojskolen','grundtvig']],['Litteratur',['holberg','andersen','litteratur','jensen','nutid']],['Hverdag, natur og design',['skagen','natur','traditioner','skik','lego']]];
const culture=()=>page(head('Kultur','Copenhagen, history, society, literature and LEGO')+KG.map(([t,ids])=>`<section class="sec"><h2 lang="da">${t}</h2><div class="grid">${ids.map(i=>K[KI[i]]).filter(Boolean).map(k=>`<a class="tl${k.im?' pic':''}" href="#k/${k.id}">${k.im?`<img src="${k.im}" alt="" loading="lazy"><div>`:''}<h3 lang="da">${esc(k.da)}</h3><span class="soft">${esc(k.en)}</span>${k.im?'</div>':''}</a>`).join('')}</div></section>`).join(''));
const cpage=id=>{const k=K[KI[id]];if(!k)return culture();const o=KG.flatMap(g=>g[1]),i=o.indexOf(id);page(head(k.da,k.en,['#kultur','Kultur'])+(k.im?fig(k.im,small.has(k.im)?'sm':''):'')+`<article class="art">${blocks(k.b)}</article><div class="pn">${i>0?`<a class="btn" href="#k/${o[i-1]}">‹ ${esc(K[KI[o[i-1]]].da)}</a>`:'<span></span>'}${i<o.length-1?`<a class="btn" href="#k/${o[i+1]}">${esc(K[KI[o[i+1]]].da)} ›</a>`:''}</div>`)};

/* one search for everything */
let lastq='';const search=()=>{page(head('Søg','Words, sentences, verbs, grammar and culture in one place')+`<p style="margin-top:14px"><input type="search" id="sq" placeholder="Danish or English" aria-label="Search everything" value="${esc(lastq)}" autocapitalize="none"></p><div id="sr"></div>`);
  const hit=(t,q)=>norm(plain(t)).includes(q),go=()=>{lastq=$('#sq').value;const q=norm(lastq),el=$('#sr');if(q.length<2){el.innerHTML='<p class="soft" style="margin-top:14px">Write at least two letters.</p>';return}
    const g=G.map(x=>[hit(x.da+' '+x.en,q)?3:x.b.some(b=>b.some(c=>typeof c==='string'&&hit(c,q)))?1:0,x]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).slice(0,6),k=K.map(x=>[hit(x.da+' '+x.en,q)?3:x.b.some(b=>b.some(c=>typeof c==='string'&&hit(c,q)))?1:0,x]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).slice(0,6);
    const sm=[...Object.values(C).filter(x=>x.k==='s').map(x=>[x.da,x.en]),...LINES,...R.flatMap(r=>r.s),...G.flatMap(x=>x.b.filter(b=>b[0]==='>').map(b=>[b[1],b[2]]))].filter(x=>hit(x[0],q)||hit(x[1],q)).slice(0,8),vb=V.flatMap(x=>x.v).filter(x=>x.some(y=>norm(y).split(/[ ,]+/).includes(q))).slice(0,4),id=I.filter(x=>hit(x[1]+' '+x[3],q)).slice(0,4);
    const sec=(t,h)=>h?`<section class="sec"><h2 lang="da">${t}</h2>${h}</section>`:'';
    el.innerHTML='<div id="sd"></div>'+sec('Verber',vb.map(x=>exm(`${x[0]}, ${x[1]}, ${x[2]}, ${x[3]}.`,x[4])).join(''))+sec('Sætninger',sm.map(x=>exm(...x)).join(''))+sec('Faste vendinger',id.map(x=>`<p style="margin:8px 0"><b lang="da">${esc(x[1])}</b>: ${esc(x[3])}</p>`).join(''))+sec('Grammatik',g.length?`<div class="grid">${g.map(x=>gtile(x[1])).join('')}</div>`:'')+sec('Kultur',k.length?`<div class="grid">${k.map(x=>`<a class="tl" href="#k/${x[1].id}"><h3 lang="da">${esc(x[1].da)}</h3><span class="soft">${esc(x[1].en)}</span></a>`).join('')}</div>`:'')||'';
    loadD().then(()=>{const d=$('#sd');if(!d||norm($('#sq').value)!==q)return;const L=dfind(lastq);d.innerHTML=L.length?`<section class="sec"><h2 lang="da">Ordbog</h2><div id="sx"></div></section>`:'<p class="soft" style="margin-top:14px">Not in the dictionary.</p>';if(L.length)more($('#sx'),L,dcard,5)}).catch(()=>{})};
  let tm;$('#sq').oninput=()=>{clearTimeout(tm);tm=setTimeout(go,160)};go();if(!lastq)$('#sq').focus()};

/* more: progress, settings, about */
const settings=()=>{const m=missed(),t=day(),wk=[...Array(7)].map((_,i)=>t-6+i),mx=Math.max(600,...wk.map(d=>S.days[d]||0));
  page(head('Mere','Progress, settings and about the app')+`<section class="sec"><h2 lang="da">Fremskridt</h2><div class="wk">${wk.map(d=>`<div>${S.days[d]?Math.max(1,Math.round(S.days[d]/60))+'′':''}<i style="height:${Math.round((S.days[d]||0)/mx*80)}px"></i>${'SMTWTFS'[new Date(d*864e5).getUTCDay()]}</div>`).join('')}</div>
    <div class="grid">${LV.map(l=>{const a=U.filter(u=>u.lv===l),w=a.flatMap(u=>u.wi),n=w.filter(known).length;return`<div class="tl"><h3>${l}</h3><span class="soft">${n} of ${w.length} words · ${a.filter(unitDone).length} of ${a.length} lessons</span><div class="bar"><i style="width:${Math.round(n/w.length*100)}%"></i></div></div>`}).join('')}</div></section>
    <section class="sec"><h2 lang="da">Dine fejl</h2>${m.length?`<p class="soft">${m.length} ${m.length===1?'item':'items'} you got wrong and have not yet mastered.</p><p class="row" style="margin:12px 0"><button class="go" id="mf">Practise my mistakes</button></p><ul class="li">${m.slice(0,12).map(k=>{const x=card(k);return x.k==='x'?`<li><span class="nop"></span><div><b lang="da">${md(x.da)}</b><span class="e">${md(x.en)}</span></div></li>`:word(x.da,x.inf||'',x.en,0)}).join('')}</ul>`:'<p class="soft">No open mistakes. They will show up here with a button to practise them.</p>'}</section>
    <section class="sec"><h2 lang="da">Indstillinger</h2><div class="set">
      <div><label for="s1">Length of a daily lesson</label><select id="s1">${[5,10,15,20].map(n=>`<option value="${n}"${S.min===n?' selected':''}>${n} minutes</option>`).join('')}</select></div>
      <div><label for="s2">Where new lessons begin</label><select id="s2">${U.map(u=>`<option value="${u.k}"${(S.start||U[0].k)===u.k?' selected':''}>${u.lv} · ${u.i+1}. ${esc(u.da)}</option>`).join('')}</select></div>
      <div><label for="s4">Text size</label><select id="s4">${[[15,'Small'],[17,'Normal'],[19,'Large'],[21,'Very large']].map(([v,l])=>`<option value="${v}"${S.fs===v?' selected':''}>${l}</option>`).join('')}</select></div></div></section>
    <section class="sec"><h2 lang="da">Uden internet</h2><p id="of" class="soft">Checking…</p><p style="margin-top:10px"><button id="ob" hidden>Download all recordings</button></p><p class="soft small" style="margin-top:8px">To install the app: on a phone, open the browser menu and choose “Add to Home Screen”. On a computer, use the install icon in the address bar.</p></section>
    <section class="sec"><h2 lang="da">Sikkerhedskopi</h2><p class="soft">Your progress is stored only in this browser. Save a copy to move it to another device.${canSave?'':' <b>This browser is not letting the app save.</b>'}</p><p class="row" style="margin-top:10px"><button id="ex">Save a copy</button><button id="im">Load a copy</button><input type="file" id="fi" accept="application/json,.json" hidden><button class="txt" id="rs">Start over</button></p></section>
    <section class="sec sources"><h2 lang="da">Om appen</h2><p style="max-width:70ch">“<i lang="da">Det er så skønt at lære som at leve</i>”, it is as lovely to learn as to live, says Jens Peter Jacobsen in <i lang="da">Niels Lyhne</i>.</p>
      <h3 style="margin-top:18px">Voices</h3><ul><li>Green dot: recordings of people, from <a href="https://huggingface.co/datasets/CoRal-project/coral-tts">CoRal-TTS</a> and <a href="https://huggingface.co/datasets/alexandrainst/nst-da">NST Danish</a>, both CC0.</li><li>No dot: a synthetic Danish voice (<a href="https://huggingface.co/CoRal-project/roest-v3-chatterbox-500m">Røst v3</a>, CoRal project), each clip checked by speech recognition against its text.</li><li>Den Danske Ordbog and Ordbog over det danske Sprog are opened on <a href="https://ordnet.dk">ordnet.dk</a>, the site of Det Danske Sprog- og Litteraturselskab. Nothing is copied from them.</li></ul>
      <h3 style="margin-top:18px">Dictionary</h3><ul><li>From the English <a href="https://en.wiktionary.org">Wiktionary</a>, through <a href="https://kaikki.org">kaikki.org</a>, licence <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. The file dict.json is shared under the same licence.</li></ul>
      <h3 style="margin-top:18px">Songs</h3><ul><li>N.F.S. Grundtvig, from <a href="https://xn--grundtvigsvrker-7lb.dk/">Grundtvigs Værker</a>, Aarhus University, CC0. Spelling modernised and translated for this app.</li></ul>
      <h3 style="margin-top:18px">Pictures</h3><ul>${Object.entries(IMG).map(([f,c])=>`<li>${cap(f)} <a href="${esc(c[4])}">Source</a>, ${esc(c[5])}.</li>`).join('')}</ul>
      <h3 style="margin-top:18px">Fonts</h3><ul><li>EB Garamond and Nunito Sans, SIL Open Font License.</li></ul></section>`);
  $('#mf')?.addEventListener('click',()=>run({...plan({miss:1}),o:{miss:1}},'#mere'));
  $('#s1').onchange=e=>{S.min=+e.target.value;save()};$('#s2').onchange=e=>{S.start=e.target.value;save()};$('#s4').onchange=e=>{S.fs=+e.target.value;save();look()};
  axp.then(async()=>{const of=$('#of'),ob=$('#ob'),mb=n=>Math.round(n/1e6),tot=AX.b.reduce((a,b)=>a+b[1],0),n=await have();if(!of.isConnected)return;if(!AX.b.length){of.textContent='The recordings are not available.';return}
    if(n===AX.b.length){of.textContent='All recordings are on this device. The app works without internet.';return}of.textContent=`Lessons, grammar and dictionary already work without internet. The recordings take ${mb(tot)} MB; ${n} of ${AX.b.length} parts are on this device.`;ob.hidden=false;
    ob.onclick=async()=>{ob.disabled=true;try{for(let i=0;i<AX.b.length;i++){ob.textContent=`Downloading ${i+1} of ${AX.b.length}…`;await bundle(i)}of.textContent='All recordings are on this device. The app works without internet.';ob.hidden=true;navigator.storage?.persist?.()}catch(e){ob.textContent='Try again';ob.disabled=false;toast('The download stopped. Check your connection.')}}});
  $('#ex').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='at-mestre-dansk.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
  $('#im').onclick=()=>$('#fi').click();$('#fi').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const o=JSON.parse(await f.text());if(o?.v!==1||typeof o.c!=='object')throw 0;S=clean(o);save();look();settings();toast('Your copy is loaded')}catch(x){toast('This file is not a copy made by the app')}};
  let sure=0;$('#rs').onclick=e=>{if(!sure){sure=1;e.target.textContent='Press again to delete all progress';setTimeout(()=>{sure=0;if(e.target.isConnected)e.target.textContent='Start over'},4000);return}S=fresh();save();look();location.hash='#hjem'}};

/* ---------- navigation ---------- */
const sv=p=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC={hjem:'<path d="M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10"/>',lektioner:'<path d="M4 6l8-3 8 3-8 3zM7 8v6c2 2 8 2 10 0V8M20 6v7"/>',grammatik:'<path d="M5 4h13v16H6a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1zM4 18a2 2 0 0 1 2-2h12M8 8h6"/>',udtale:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',ord:'<path d="M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5"/>',kultur:'<path d="M3 20h18M5 20V9l7-5 7 5v11M9 20v-6h6v6"/>',soeg:'<circle cx="11" cy="11" r="6.500"/><path d="M16 16l5 5"/>',mere:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.600"/><circle cx="8" cy="17" r="2.600"/>',sol:'<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12h2.500M19 12h2.500M5.300 5.300l1.700 1.700M17 17l1.700 1.700M18.700 5.300L17 7M7 17l-1.700 1.700"/>',maane:'<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>'};
$('#nav').innerHTML=[['hjem','Hjem'],['lektioner','Lektioner'],['grammatik','Grammatik'],['udtale','Udtale'],['ord','Ordforråd'],['kultur','Kultur'],['soeg','Søg',1],['mere','Mere',1]].map(([h,l,pc])=>`<a href="#${h}"${pc?' class="pc"':''}>${sv(IC[h])}<span>${l}</span></a>`).join('')+'<button class="pc thm"></button>';
$('#tools').innerHTML=`<a href="#soeg" aria-label="Søg">${sv(IC.soeg)}</a><a href="#mere" aria-label="Mere">${sv(IC.mere)}</a><button class="thm"></button>`;
/* sun and moon: one tap between the light and the dark theme */
$$('.thm').forEach(b=>b.onclick=()=>{S.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';save();look()});
const SEC={l:'lektioner',laesning:'lektioner',laes:'lektioner',g:'grammatik',verber:'grammatik',k:'kultur'};
const route=()=>{let h;try{h=decodeURIComponent(location.hash.slice(1))||'hjem'}catch(e){h='hjem'}const[a,...r]=h.split('/'),x=r.join('/');tok++;au.pause();
  ({hjem:home,lektioner:lessons,l:()=>lesson(+x),laesning:reading,laes:()=>reader(x),grammatik:grammar,g:()=>topic(x),verber:verbs,udtale:()=>sound(x),ord:()=>vocab(x),kultur:culture,k:()=>cpage(x),soeg:search,mere:settings}[a]||home)();
  const s=SEC[a]||a;$$('#nav a').forEach(n=>n.getAttribute('href')==='#'+s?n.setAttribute('aria-current','page'):n.removeAttribute('aria-current'));document.title=(app.querySelector('h1')?.textContent||'')+(a==='hjem'?'':' · At mestre dansk');scrollTo(0,0)};
look();matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',look);
addEventListener('hashchange',route);axp.then(route);
if('serviceWorker'in navigator&&location.protocol==='https:'||location.hostname==='localhost')navigator.serviceWorker?.register('sw.js').catch(()=>{});
}
