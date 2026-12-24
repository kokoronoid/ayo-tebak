(()=>{
const SDK='https://www.gstatic.com/firebasejs/13.5.1/';
const cfg=window.FIREBASE_CONFIG;
let kunci=null,sampai=0,sembunyi,user=null,masuk=null,keluar=null,tulis=null,tunda,pesan='',tukar=null;

window.gambarAkun=()=>{
  const box=document.getElementById('akun');if(!box)return;
  box.innerHTML='<button type="button"></button><div class="gelembung"><p></p><small></small></div>';
  const [btn,gel]=box.children,[p,info]=gel.children;
  p.textContent='Login dan Simpan agar prosesmu tidak sia sia';
  info.textContent=pesan||(user?'Masuk sebagai '+(user.displayName||user.email):'');
  btn.textContent=user?'Keluar':'🔐 Masuk';
  // gelembung muncul 6 detik, muncul lagi kalau ada info baru
  const isi=pesan+'|'+(user?user.uid:'');
  if(isi!==kunci){kunci=isi;sampai=Date.now()+6000}
  clearTimeout(sembunyi);
  const sisa=sampai-Date.now();
  if(sisa<=0)gel.remove();
  else sembunyi=setTimeout(()=>{gel.classList.add('hilang');setTimeout(()=>gel.remove(),500)},sisa);
  btn.onclick=()=>{
    if(user)return keluar();
    kunci=null;
    if(location.protocol==='file:'){pesan='Login cuma bisa dari alamat web (GitHub Pages)';return gambarAkun()}
    if(!masuk){pesan=cfg?'Login belum siap, cek internet lalu muat ulang':'Login belum diaktifkan developer';return gambarAkun()}
    masuk().catch(()=>{pesan='Login gagal, coba lagi';gambarAkun()});
  };
};

const baca=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const catat=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const data=()=>({prog,extra,token,waktu:Number(baca(KEY+'-waktu'))||0});
const total=d=>d.prog.reduce((a,b)=>a+b,0);
function pakai(d){
  prog=d.prog;extra=d.extra;token=d.token;
  catat(KEY,JSON.stringify(prog));catat(KEY+'-nyawa',JSON.stringify(extra));catat(KEY+'-tips',JSON.stringify(token));catat(KEY+'-waktu',d.waktu);
  if(document.querySelector('.logo'))home();
}

if(cfg)(async()=>{
  const [A,U,F]=await Promise.all(['app','auth','firestore'].map(m=>import(SDK+'firebase-'+m+'.js')));
  const app=A.initializeApp(cfg),auth=U.getAuth(app),db=F.getFirestore(app);
  masuk=()=>U.signInWithPopup(auth,new U.GoogleAuthProvider());
  keluar=()=>U.signOut(auth);
  let siap=false;
  const kirim=()=>F.setDoc(F.doc(db,'pemain',user.uid),data())
    .then(()=>{pesan='';gambarAkun()})
    .catch(()=>{pesan='Belum tersimpan online, cek internet';gambarAkun()});
  tulis=()=>{if(user&&siap){clearTimeout(tunda);tunda=setTimeout(kirim,500)}};
  // kode donasi: dibuat developer di koleksi "kode", sekali pakai
  tukar=kode=>{
    if(!user||!siap)return Promise.reject('masuk');
    const ref=F.doc(db,'kode',kode);
    return F.runTransaction(db,async tx=>{
      const k=await tx.get(ref),n=k.exists()&&!k.data().dipakai?Number(k.data().token):0;
      if(!(n>0))throw 'salah';
      tx.update(ref,{dipakai:user.uid});
      return n;
    });
  };
  U.onAuthStateChanged(auth,async u=>{
    user=u;siap=false;pesan='';clearTimeout(tunda);gambarAkun();
    if(!u)return;
    try{
      const snap=await F.getDoc(F.doc(db,'pemain',u.uid)),pemilik=baca(KEY+'-uid');
      const lokal=data(),awan=snap.exists()?snap.data():null;
      // akun yang sama: ambil yang terbaru. Pertama kali di HP ini: ambil yang paling jauh.
      if(pemilik&&pemilik!==u.uid)pakai(awan||{prog:[0,0,0,0,0],extra:{lives:[3,3,3,3,3],ganti:{},used:[]},token:3,waktu:0});
      else if(awan&&(pemilik===u.uid?awan.waktu>lokal.waktu:total(awan)>=total(lokal)))pakai(awan);
      catat(KEY+'-uid',u.uid);siap=true;tulis();
    }catch(e){pesan='Gagal ambil progres, muat ulang halamannya';gambarAkun()}
  });
})().catch(()=>{pesan='Login belum siap, cek internet lalu muat ulang';gambarAkun()});

window.idAkun=()=>user?.uid;
window.tukarKode=k=>tukar?tukar(k):Promise.reject('masuk');
window.simpanAwan=()=>{catat(KEY+'-waktu',Date.now());tulis&&tulis()};
gambarAkun();
})();
