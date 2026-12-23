// Musik chill, efek klik, dan setelan suara (dibuat langsung oleh browser, tanpa file audio)
(()=>{
const K='tebakrupa-suara';
let s={musik:50,efek:100,m:true,e:true};
try{Object.assign(s,JSON.parse(localStorage.getItem(K)))}catch(e){}
let ctx,mus,sfx,next=0,bar=0;
const vol=()=>{if(!ctx)return;mus.gain.value=s.m?s.musik/100*.7:0;sfx.gain.value=s.e?s.efek/100:0};
function siap(){
  if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    mus=ctx.createGain();sfx=ctx.createGain();
    const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;
    mus.connect(lp).connect(ctx.destination);sfx.connect(ctx.destination);vol();
    setInterval(jadwal,250);
  }
  if(ctx.state!=='running'&&!document.hidden)ctx.resume();
  return ctx;
}
function nada(f,t,d,v,jenis='sine',ke=mus,serang=.02){
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.type=jenis;o.frequency.value=f;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+serang);
  g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g).connect(ke);o.start(t);o.stop(t+d);
}
// Fmaj7, Em7, Dm7, Cmaj7: nada pertama = bass
const AKOR=[[87.3,174.6,220,261.6,329.6],[82.4,164.8,196,246.9,293.7],[73.4,146.8,174.6,220,261.6],[65.4,130.8,164.8,196,246.9]];
const MELODI=[523.3,587.3,659.3,784,880];
function jadwal(){
  if(!s.m||ctx.state!=='running'||ctx.currentTime<next-.5)return;
  const t=Math.max(next,ctx.currentTime+.05),[bass,...akor]=AKOR[bar++%4];
  nada(bass,t,3.4,.22,'sine',mus,.2);
  akor.forEach((f,i)=>nada(f,t+i*.05,3.6,.07,'triangle',mus,.5));
  [.8,1.6,2.4].forEach(j=>{if(Math.random()<.6){const f=MELODI[Math.random()*5|0];nada(f,t+j,1.1,.08);nada(f,t+j+.4,.8,.03)}});
  next=t+3.2;
}
const klik=()=>{siap();nada(880,ctx.currentTime,.08,.14,'sine',sfx,.004)};
window.Suara={ctx:siap,get sfx(){return sfx}};
document.addEventListener('pointerdown',siap);
document.addEventListener('keydown',siap);
document.addEventListener('click',e=>{if(e.target.closest('button,a'))klik()},true);
document.addEventListener('visibilitychange',()=>{if(ctx)document.hidden?ctx.suspend():ctx.resume()});

const gir=document.createElement('button');
gir.type='button';gir.className='gir';gir.textContent='⚙️';gir.setAttribute('aria-label','Setelan suara');
gir.onclick=()=>{
  const l=document.createElement('div');l.className='tutup';
  const baris=(nama,k,on)=>`<div class="setel"><span>${nama}</span><button type="button" data-on="${on}"></button><input type="range" min="0" max="100" data-k="${k}" value="${s[k]}" aria-label="Volume ${nama}"></div>`;
  l.innerHTML=`<div class="kuis"><h2>Setelan suara</h2>${baris('Musik','musik','m')}${baris('Efek suara','efek','e')}<button type="button" class="primary">Tutup</button></div>`;
  const simpan=()=>{vol();try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}};
  l.querySelectorAll('[data-on]').forEach(b=>{const k=b.dataset.on,tulis=()=>b.textContent=s[k]?'🔊 Nyala':'🔇 Mati';tulis();b.onclick=()=>{s[k]=!s[k];tulis();simpan()}});
  l.querySelectorAll('input').forEach(i=>{i.oninput=()=>{s[i.dataset.k]=+i.value;simpan()};i.onchange=klik});
  l.querySelector('.primary').onclick=()=>{l.classList.add('pergi');setTimeout(()=>l.remove(),200)};
  document.body.append(l);
};
document.body.append(gir);
})();
