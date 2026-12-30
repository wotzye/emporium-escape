'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(h)=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstElementChild};
const attesa=ms=>new Promise(r=>setTimeout(r,ms)),caso=n=>Math.floor(Math.random()*n);
let L=PAGINA.lingua;const T=(it,en)=>L==='it'?it:en;
const CH='emporium-'+PAGINA.gioco;let S;
const nuovo=()=>({p:0,a:0,ad:{},t:0,nome:'',fatto:0});
try{S=Object.assign(nuovo(),JSON.parse(localStorage.getItem(CH)||'{}'))}catch(e){S=nuovo()}
const salva=()=>{try{localStorage.setItem(CH,JSON.stringify(S))}catch(e){}};
// ---- suono
let AC,muto=false,buf={},ambG;
const SU=['click','coin','drop','ghost','curse','nero','no','crate','restore','pop1','n0','n1','n2','n3','n4'];
function audio(){if(AC){AC.state!=='running'&&AC.resume();return}
  const K=window.AudioContext||window.webkitAudioContext;if(!K)return;AC=new K();
  SU.forEach(n=>fetch('../snd/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b,x=>buf[n]=x,()=>{})).catch(()=>{}));
  ambG=AC.createGain();ambG.gain.value=muto?0:.05;ambG.connect(AC.destination);const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=PAGINA.gioco==='macelleria'?230:620;f.connect(ambG);
  (PAGINA.gioco==='macelleria'?[55,55.4,82.2,110.6]:[130.8,196,261.9,329.2]).forEach((h,i)=>{const o=AC.createOscillator(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();o.type=i%2?'sawtooth':'triangle';o.frequency.value=h;g.gain.value=.3;l.frequency.value=.05+.037*i;lg.gain.value=.22;l.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(f);o.start();l.start()})}
function suona(n,v=1,r=1){if(!AC||muto||!buf[n])return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=buf[n];s.playbackRate.value=r;g.gain.value=v*.7;s.connect(g);g.connect(AC.destination);s.start()}
function bip(f,d=.09,v=.08,t='square'){if(!AC||muto)return;const o=AC.createOscillator(),g=AC.createGain();o.type=t;o.frequency.value=f;g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume()});
const vibra=x=>{try{navigator.vibrate&&navigator.vibrate(x)}catch(e){}};
// ---- scena
const app=$('#app');let scena,campo,pulisci=[];
function misura(){if(!scena)return;const w=app.clientWidth,h=app.clientHeight,W=Math.max(w,h*.6);scena.style.width=W+'px'}
addEventListener('resize',misura);
function sfondo(n,buia){const v=scena;scena=el(`<div class="scena${buia?' buia':''}"><img src="../img/${n}.webp?de147b" alt=""></div>`);app.prepend(scena);misura();if(v){v.style.opacity=0;setTimeout(()=>v.remove(),800)}return scena}
function toast(t,ms=2600){$('.toast')?.remove();const e=el(`<div class="toast" role="status">${t}</div>`);app.append(e);setTimeout(()=>e.remove(),ms)}
function no(e,t){suona('no',.8);vibra(60);if(e){e.classList.remove('scossa');void e.offsetWidth;e.classList.add('scossa')}t&&toast(t)}
function foglio(h,bott=T('Avanti','Next')){return new Promise(r=>{const d=el(`<div class="dlg"><div class="foglio">${h}<div class="riga">${[].concat(bott).map((b,i)=>`<button class="b${i?' s':''}" data-i="${i}">${b}</button>`).join('')}</div></div></div>`);app.append(d);d.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;audio();suona('click',.6);const v=$('input',d)?.value;d.remove();r(v!==undefined?[+b.dataset.i,v]:+b.dataset.i)})})}
const ORN='<div class="orn">❦</div>';
function testata(){
  $('.alto')?.remove();const n=GIOCO.prove.length,p=GIOCO.prove[S.p];
  const a=el(`<div class="alto"><img src="../img/logo.webp?de147b" alt="Emporium Escape"><div class="t">${T(...p.titolo)}<small>${T('Prova','Trial')} ${S.p+1} ${T('di','of')} ${n}</small></div><button id="ai"></button><button id="su" aria-label="${T('Suono','Sound')}">${muto?'🔇':'🔊'}</button></div>`);
  app.append(a);const ai=$('#ai',a),agg=()=>{ai.textContent=`${T('Aiuto','Hint')} ${3-S.a}`;ai.disabled=!p.aiuto||(S.a>=3&&!S.ad[S.p])};agg();
  ai.onclick=async()=>{const h=`<h2>${T('Aiuto','Hint')}</h2><p>${T(...(p.aiuto))}</p>`;
    if(!S.ad[S.p]){const k=3-S.a;if(await foglio(`<h2>${T('Usare un aiuto?','Use a hint?')}</h2><p>${k===1?T('È <b>l’ultimo</b> che avete.','It is <b>the last one</b> you have.'):T(`Ve ne restano <b>${k}</b> per tutto il gioco.`,`You have <b>${k}</b> left for the whole game.`)}</p>`,[T('Sì','Yes'),'No']))return;S.a++;S.ad[S.p]=1;salva();agg()}
    foglio(h,'OK')};
  $('#su',a).onclick=e=>{muto=!muto;if(ambG)ambG.gain.value=muto?0:.05;e.target.textContent=muto?'🔇':'🔊'}}
function pronto(cons){campo?.remove();campo=el(`<div class="campo">${cons?`<div class="cons">${cons}</div>`:''}</div>`);app.append(campo);return campo}
function metti(h){const e=el(h);campo.append(e);return e}
const ogni=(f,ms)=>{const i=setInterval(f,ms);pulisci.push(()=>clearInterval(i));return i};
function anim(f){let v=1,t=performance.now();const g=n=>{if(!v)return;const d=Math.min(.05,(n-t)/1000);t=n;f(d,n);requestAnimationFrame(g)};requestAnimationFrame(g);const s=()=>{v=0};pulisci.push(s);return s}
let orol;
async function gioca(){
  clearInterval(orol);orol=setInterval(()=>{if(!document.hidden&&!S.fatto){S.t++;S.t%5||salva()}},1000);
  while(S.p<GIOCO.prove.length){
    const p=GIOCO.prove[S.p];sfondo(p.fondo,p.buia);campo?.remove();testata();
    await foglio(`<h2>${T(...p.titolo)}</h2>${ORN}${T(...p.prima)}`,T('Cominciamo','Let’s start'));
    await new Promise(r=>{let u=0;p.gioca(()=>{if(!u){u=1;r()}})});
    pulisci.forEach(f=>f());pulisci=[];S.p++;salva();
    if(p.dopo){suona('restore',.8);await foglio(ORN+T(...p.dopo))}
  }
  S.fatto=S.fatto||Date.now();salva();clearInterval(orol);fine()}
// ---- attestato
const dataT=d=>new Date(d).toLocaleDateString(L==='it'?'it-IT':'en-GB',{day:'numeric',month:'long',year:'numeric'});
function codice(){const d=new Date(S.fatto),g=String(d.getDate()).padStart(2,'0')+String(d.getMonth()+1).padStart(2,'0'),A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let h=2166136261;for(const c of GIOCO.sigla+g+S.nome.trim().toLowerCase())h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;let s='';for(let i=0;i<4;i++){s+=A[h%32];h=Math.floor(h/32)}return GIOCO.sigla+'-'+g+'-'+s}
const carica=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
function spezza(c,t,w){const o=[];let l='';for(const p of t.split(' ')){const n=l?l+' '+p:p;if(c.measureText(n).width>w&&l){o.push(l);l=p}else l=n}o.push(l);return o}
async function attestato(){
  await Promise.all(['60px G','60px F','italic 60px F','60px FS','60px AM'].map(f=>document.fonts.load(f,'Aà')));
  const [sf,ca,si,lo]=await Promise.all([GIOCO.fine.fondo,'carta','sigillo','logo'].map(n=>carica('../img/'+n+'.webp?de147b')));
  const k=document.createElement('canvas');k.width=1080;k.height=1920;const c=k.getContext('2d');
  c.drawImage(sf,0,40*sf.height/1400,sf.width,sf.width*16/9>sf.height?sf.height-40*sf.height/1400:sf.width*16/9,0,0,1080,1920);
  c.fillStyle='#05040b88';c.fillRect(0,0,1080,1920);c.textAlign='center';
  c.shadowColor='#000';c.shadowBlur=18;c.font='74px AM';const tw=c.measureText('EMPORIUM ESCAPE').width,lx=540-(tw+202)/2;c.drawImage(lo,lx,24,172,172);c.fillStyle='#fff';c.textAlign='left';c.fillText('EMPORIUM ESCAPE',lx+202,137);c.textAlign='center';c.shadowBlur=40;c.drawImage(ca,60,215,960,1500);c.shadowBlur=0;
  const R='#7d0d14',N='#2a1509';let y=400;const t=(s,f,col,h)=>{c.font=f;c.fillStyle=col;for(const r of spezza(c,s,770)){c.fillText(r,540,y);y+=h}};
  t(T(...GIOCO.fine.titolo),'112px G',R,108);y+=4;t(T(...GIOCO.nome),'60px FS',N,72);y+=16;t('❦','56px F',R,92);
  t(T('Si certifica che il gruppo','This certifies that'),'italic 50px F',N,112);let q=108;c.font=q+'px G';while(q>44&&c.measureText(S.nome).width>770){q-=4;c.font=q+'px G'}c.fillStyle=R;c.fillText(S.nome,540,y);y+=88;
  t(T(...GIOCO.fine.frase),'italic 49px F',N,60);y+=26;
  c.fillStyle=R;c.beginPath();const bx=130,by=y-22,bw=820,bh=250;c.roundRect?c.roundRect(bx,by,bw,bh,26):c.rect(bx,by,bw,bh);c.fill();y+=52;t(T('Mostrate questa immagine quando venite a giocare: tutto il gruppo riceverà un piccolo gadget!','Show this picture when you come to play: the whole group will receive a small gift!'),'52px F','#fff3da',66);
  c.drawImage(si,694,1412,258,258);c.textAlign='left';c.fillStyle=N;c.font='40px F';const m=Math.max(1,Math.round(S.t/60));
  [[T('Data','Date'),dataT(S.fatto)],[T('Tempo','Time'),m+' min'],[T('Codice','Code'),codice()]].forEach((r,i)=>{c.font='italic 38px F';c.fillText(r[0]+':',140,1506+i*58);c.font='42px FS';c.fillText(r[1],140+(L==='it'?142:112),1506+i*58)});
  c.textAlign='center';c.fillStyle='#ffe2a0';c.font='52px F';c.shadowColor='#000';c.shadowBlur=14;c.fillText('emporiumescape.com',540,1820);return k}
// ---- invito ai giochi dello studio: solo su Android, con provenienza tracciata
const APP={odd:['com.oddemporium.cursedmerge','Odd Emporium',['Unisci oggetti maledetti e spezza gli incantesimi dei clienti.','Merge cursed objects and break your customers’ spells.']],lumaca:['com.oddemporium.snailopolis',['Lumacittà','Snailopolis'],['Costruisci una città sul guscio di una lumaca in viaggio verso la Luna.','Build a city on a snail’s shell, on its way to the Moon.']]};
function invito(){if(!/Android/i.test(navigator.userAgent))return'';
  return `<div class="inv"><h3>${T('Vi è piaciuto?','Did you like it?')}</h3><p>${T('L’Emporio continua sul vostro telefono, gratis.','The Emporium goes on, on your phone, for free.')}</p>${GIOCO.app.map(k=>{const a=APP[k],n=Array.isArray(a[1])?T(...a[1]):a[1];return`<a class="app" target="_blank" rel="noopener" href="https://play.google.com/store/apps/details?id=${a[0]}&referrer=${encodeURIComponent('utm_source=minigioco&utm_medium=attestato&utm_campaign='+PAGINA.gioco)}"><img src="../img/app-${k}.webp?de147b" alt=""><span><b>${n}</b>${T(...a[2])}</span><u>${T('Scarica','Get it')}</u></a>`}).join('')}<small>${T('Con pubblicità e acquisti facoltativi.','With ads and optional purchases.')}</small></div>`}
async function fine(){
  $('.alto')?.remove();campo?.remove();$$('.fine,.dlg').forEach(e=>e.remove());sfondo(GIOCO.fine.fondo,1);
  if(!S.nome){let n='';while(!n.trim()){const r=await foglio(`<h1>${T(...GIOCO.fine.titolo)}</h1>${ORN}${T(...GIOCO.fine.testo)}<p>${T('Che nome scriviamo sull’attestato?','What name shall we write on the certificate?')}</p><input maxlength="24" placeholder="${T('Nome del gruppo','Group name')}" autocomplete="off" enterkeyhint="done">`,T('Ecco il nome','That’s our name'));n=r[1];if(!n.trim())toast(T('Scrivete un nome per il gruppo','Please write a group name'))}S.nome=n.trim().slice(0,24);salva()}
  suona('restore');const k=await attestato(),bl=await new Promise(r=>k.toBlob(r,'image/jpeg',.9)),nf=T('attestato','certificate')+'-'+PAGINA.gioco+'.jpg',f=new File([bl],nf,{type:'image/jpeg'}),u=URL.createObjectURL(bl);
  const mob=matchMedia('(pointer:coarse)').matches,sh=mob&&navigator.canShare&&navigator.canShare({files:[f]}),ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const d=el(`<div class="fine"><img class="att" alt="${T('Attestato','Certificate')} ${codice()}" src="${u}"><p>${T('<b>Salvate questa immagine</b> e mostratela quando venite a giocare: tutto il gruppo riceverà un piccolo gadget.','<b>Save this picture</b> and show it when you come to play: the whole group will receive a small gift.')}</p><div class="riga"><button class="b" id="sv">${T('Salva sul telefono','Save to phone')}</button>${sh&&!ios?`<button class="b s" id="cd">${T('Manda al gruppo','Send to group')}</button>`:''}</div><p style="font-size:17px;opacity:.85">${ios?T('Nel menu che si apre toccate «Salva immagine».','In the menu that opens, tap “Save Image”.')+' ':''}${T('Se non funziona, tenete premuto sull’attestato oppure fate uno screenshot.','If it doesn’t work, press and hold the certificate or take a screenshot.')}</p>${invito()}<button class="b s" id="ri" style="font-size:18px;min-height:44px;margin-top:4px">${T('Gioca da capo','Play again')}</button></div>`);
  app.append(d);const cond=()=>navigator.share({files:[f]}).catch(()=>{}),scar=()=>{const a=document.createElement('a');a.href=u;a.download=nf;document.body.append(a);a.click();a.remove();toast(T('Immagine salvata nei download','Picture saved to downloads'))};
  $('#sv',d).onclick=()=>ios&&sh?cond():scar();$('#cd',d)&&($('#cd',d).onclick=cond);
  $('#ri',d).onclick=async()=>{if(await foglio(`<h2>${T('Ricominciare?','Start again?')}</h2><p>${T('Prima salvate l’attestato: ricominciando si cancella.','Save the certificate first: starting again will erase it.')}</p>`,[T('Ricomincia','Start again'),T('Annulla','Cancel')]))return;S=nuovo();salva();URL.revokeObjectURL(u);d.remove();inizio()}}
// ---- inizio
async function inizio(){
  document.documentElement.lang=L;sfondo(GIOCO.fondo);if(!$('.velo'))app.append(el('<div class="velo"></div>'));if(S.fatto)return fine();
  const rip=S.p>0;const p=foglio(`<div class="ins"><img src="../img/logo.webp?de147b" alt=""><span>Emporium<br>Escape</span></div><div class="lingue"><button data-l="it" class="${L==='it'?'on':''}">Italiano</button><button data-l="en" class="${L==='en'?'on':''}">English</button></div><h1>${T(...GIOCO.titolo)}</h1><h2>${T(...GIOCO.nome)}</h2>${rip?`<p>${T('Avevate già cominciato. Riprendiamo da dove eravate?','You had already started. Shall we carry on from there?')}</p>`:T(...GIOCO.intro)}`,rip?[T('Riprendi','Carry on'),T('Da capo','Restart')]:T('Entriamo nel gioco','Let’s play'));
  $$('.lingue button').forEach(b=>b.onclick=e=>{e.stopPropagation();if(b.dataset.l===L)return;L=b.dataset.l;$('.dlg').remove();inizio()});
  if(await p===1){S=nuovo();salva()}
  gioca()}
