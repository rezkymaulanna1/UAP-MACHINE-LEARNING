/* Aplikasi CrossLight AI. Demo memakai hasil yang diekspor, versi Flask memprediksi di mesin lokal. */
(() => {
'use strict';
const $=id=>document.getElementById(id), $$=sel=>[...document.querySelectorAll(sel)];
const config=JSON.parse($('config').textContent);
const {info,metrik,matriks,demo,contoh}=config;
const models=['fokus','cnn','mobile'];
const colors=['#ff827e','#64eab3','#88efc4','#ffd084','#b4bfe4'];
const pct=v=>v.toLocaleString('id-ID',{style:'percent',minimumFractionDigits:1,maximumFractionDigits:1});
const pct2=v=>v.toLocaleString('id-ID',{style:'percent',minimumFractionDigits:2,maximumFractionDigits:2});
const num=v=>v.toLocaleString('id-ID');
const decimal=v=>v.toFixed(3).replace('.',',');
const sum=values=>values.reduce((a,b)=>a+b,0);
const labelModel=k=>info.nama_model[k];
const isReduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function go(section){$(section).scrollIntoView({behavior:isReduced()?'instant':'smooth',block:'start'})}
let toastJob;
function notify(text){
  $('toast').textContent=text;$('toast').hidden=false;
  clearTimeout(toastJob);toastJob=setTimeout(()=>$('toast').hidden=true,3200);
}
function error(text=''){$('error').textContent=text;$('error').hidden=!text}
function menu(open){
  $('menu').setAttribute('aria-expanded',String(open));
  $('menu').setAttribute('aria-label',open?'Tutup menu':'Buka menu');
  $('nav').classList.toggle('open',open);
}
$('menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
function currentSection(){
  let visible='beranda';
  for(const id of ['analisis','performa'])if($(id).getBoundingClientRect().top<145)visible=id;
  if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-3)visible='performa';
  for(const link of $$('#nav a')){
    if(link.hash==='#'+visible)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',currentSection,{passive:true});
window.addEventListener('resize',currentSection);currentSection();
for(const btn of $$('[data-open]'))btn.onclick=()=>$(btn.dataset.open).showModal();
for(const btn of $$('[data-close]'))btn.onclick=()=>btn.closest('dialog').close();
for(const dialog of $$('dialog'))dialog.addEventListener('click',e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
});
function pressed(list,attr,v){
  list.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset[attr]===String(v))));
}
const pictures=$$('[data-id]'),views=$$('[data-view]'),bars=$$('.bar');
let current=null,result=null,view='asli',ticket=0,displayJob=0;
const source=i=>demo?config.photos[i]:'/contoh/'+i;
pictures.forEach((btn,i)=>{btn.querySelector('img').src=source(i);btn.onclick=()=>pick(i)});
const originalName=s=>s.id===null?s.name:'Label asli · '+contoh[s.id].kelas;
function photo(src,info){
  return {...info,src,cache:new Map(),area:null};
}
function switchPhoto(next){
  const old=current;current=next;
  if(old?.id===null)URL.revokeObjectURL(old.src);
  pressed(pictures,'id',next.id);
  $('stage').style.setProperty('--blur','url("'+next.src+'")');
  analyze();
}
function pick(i){
  switchPhoto(photo(source(i),{id:i,name:contoh[i].asal}));
}
function loadImage(url){
  return new Promise((resolve,reject)=>{
    const image=new Image();
    image.onload=()=>resolve(image);
    image.onerror=()=>reject(new Error('Berkas tidak dapat dibaca sebagai foto.'));
    image.src=url;
  });
}
async function upload(file){
  if(!file)return;
  try{
    if(!file.size||file.size>10*1024**2)throw new Error('Pilih foto berukuran maksimal 10 MiB.');
    if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('Berkas harus berupa JPG, PNG atau WebP.');
    const src=URL.createObjectURL(file);
    try{
      const im=await loadImage(src);
      if(Math.min(im.width,im.height)<32||im.width*im.height>20000000)throw new Error('Batas foto 20 megapiksel, dengan setiap sisi minimal 32 piksel.');
    }catch(e){URL.revokeObjectURL(src);throw e}
    switchPhoto(photo(src,{file,id:null,name:file.name}));
    go('analisis');
  }catch(e){
    error(e.message+' Foto sebelumnya tetap ditampilkan.');go('analisis');
  }
}
if(!demo){
  for(const b of $$('[data-upload]'))b.onclick=()=>$('file').click();
  $('file').onchange=e=>{const f=e.target.files[0];e.target.value='';upload(f)};
  const stage=$('stage');
  stage.ondragover=e=>{e.preventDefault();stage.classList.add('drag')};
  stage.ondragleave=e=>{if(!stage.contains(e.relatedTarget))stage.classList.remove('drag')};
  stage.ondrop=e=>{e.preventDefault();stage.classList.remove('drag');upload(e.dataTransfer.files[0])};
}
$('try').onclick=()=>{if(current?.id!==1)pick(1);go('analisis')};
$('model').onchange=()=>analyze();

async function requestResult(s,k){
  if(demo)return config.samples[s.id][k];
  if(!s.file){
    if(!s.blob)s.blob=fetch(s.src).then(r=>{if(!r.ok)throw new Error('Contoh tidak ditemukan.');return r.blob()});
    s.file=await s.blob;
  }
  const body=new FormData();body.append('foto',s.file,'foto');body.append('model',k);
  const response=await fetch('/api/predict',{method:'POST',body});
  if(!response.ok){
    const msg=await response.json().catch(()=>({}));
    throw new Error(msg.error||'Model tidak dapat dijalankan. Cek terminal server dan coba lagi.');
  }
  return response.json();
}
function getResult(s,k){
  if(!s.cache.has(k)){
    const job=requestResult(s,k).catch(e=>{s.cache.delete(k);throw e});
    s.cache.set(k,job);
  }
  return s.cache.get(k);
}
function paintSymbol(id){
  const walk='<circle fill="currentColor" cx="32" cy="10" r="5"/><path d="m16 32 4-11 11-3 8 9 6 2m-15-10-5 16 9 6 3 12m-12-18-5 11-10 6"/>';
  const stop='<circle fill="currentColor" cx="28" cy="10" r="5"/><path d="M28 20v15m-11-1V22l6-3h10l6 3v12m-15-1-1 19m9-19 1 19"/>';
  const counter='<circle cx="28" cy="31" r="17"/><path d="M28 20v12l7 4M24 7h8m-4 0v6m15 3-3 3"/>';
  const both='<g transform="translate(-2 10) scale(.82)">'+walk+'</g><g transform="translate(25 -1) scale(.54)" style="color:#ffd084">'+counter+'</g>';
  const none='<circle cx="28" cy="29" r="18"/><path d="m15 16 26 26"/>';
  $('led').innerHTML=id<0?'':'<svg viewBox="0 0 56 60" fill="none" stroke="currentColor" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round">'+[stop,walk,both,counter,none][id]+'</svg>';
}
function controls(loading,valid){
  $('stage').classList.toggle('busy',loading);
  $('outcome').setAttribute('aria-busy',String(loading));
  for(const b of views)b.disabled=(b.dataset.view!=='asli'&&!valid);
  $('save').disabled=$('compare').disabled=!valid;
}
function setStatus(text,state=''){
  $('status').textContent=text;$('status').dataset.state=state;
}
function reset(){
  error();result=null;
  $('outcome').style.setProperty('--category','#b4bed5');
  $('outcome').style.setProperty('--halo','#31496950');
  paintSymbol(-1);setStatus('Memuat');
  $('method').textContent=labelModel($('model').value);
  $('label').textContent='Membaca foto…';$('score').textContent='—';
  $('detail').textContent='Menyiapkan masukan dan peta Grad-CAM.';
  for(const row of bars){
    row.querySelector('b').textContent='—';row.querySelector('i').style.width='0';
    row.classList.remove('high');
  }
}
async function analyze(){
  const stamp=++ticket,k=$('model').value,s=current;
  const nextView=view;
  reset();controls(true,false);showPhoto('asli');
  try{
    const r=await getResult(s,k);
    if(stamp!==ticket)return;
    result=r;
    $('outcome').style.setProperty('--category',colors[r.id]);
    $('outcome').style.setProperty('--halo',colors[r.id]+'28');
    $('label').textContent=r.kelas;
    $('score').textContent=pct(r.skor);
    $('method').textContent=labelModel(r.model);
    paintSymbol(r.id);
    const ref=s.id,ok=ref===r.id;
    setStatus(ref===null?'Foto sendiri':ok?'Sesuai label':'Beda label',ref===null?'':ok?'ok':'warn');
    $('detail').textContent=(ref===null?'Belum ada label acuan. ':ok?'Prediksi sesuai dengan label contoh. ':'Label asli foto ini adalah '+contoh[ref].kelas+'. ')+'Skor softmax yang tinggi masih bisa keliru.';
    bars.forEach((row,i)=>{
      row.querySelector('b').textContent=pct(r.probabilitas[i]);
      row.querySelector('i').style.width=(100*r.probabilitas[i])+'%';
      row.classList.toggle('high',r.id===i);
    });
    controls(false,true);showPhoto(nextView);
  }catch(e){
    if(stamp!==ticket)return;
    controls(false,false);setStatus('Gagal','warn');
    $('label').textContent='Foto belum diproses';
    $('detail').textContent='Coba pilih ulang foto atau pilih model lain.';
    error(e.message==='Failed to fetch'?'Server lokal tidak terhubung. Periksa terminal VS Code.':e.message);
  }
}
// Posisi kotak mengikuti pita selebar 876 dan setinggi 365 piksel di notebook.
async function areaPhoto(s,r){
  if(s.area&&s.area.k===r.model)return s.area.src;
  const im=await loadImage(s.src),cn=document.createElement('canvas');
  const scale=Math.min(1,1600/Math.max(im.width,im.height));
  cn.width=Math.round(im.width*scale);cn.height=Math.round(im.height*scale);
  const pen=cn.getContext('2d'),w=cn.width,h=cn.height;
  const band=Math.min(h,Math.round(im.width*160/384)*h/im.height);
  pen.drawImage(im,0,0,w,h);pen.fillStyle='#050a1fb8';pen.fillRect(0,band,w,h-band);
  pen.strokeStyle='#c4f96b';pen.lineWidth=Math.max(1.7,w/430);pen.strokeRect(1,1,w-2,band-1);
  if(r.kotak.length){
    r.kotak.forEach(([x,y,a,b],i)=>{
      pen.strokeStyle=['#ff8165','#65ffbf','#ffe779'][Math.floor(i/3)];
      pen.strokeRect(x*w/876,y*band/365,a*w/876,b*band/365);
    });
  }
  const uri=cn.toDataURL('image/jpeg',.96);s.area={k:r.model,src:uri};return uri;
}
function note(v,r){
  if(v==='asli')return demo?'Pilih foto lain untuk membandingkan hasilnya.':'Tarik foto ke sini atau unggah JPG, PNG, atau WebP hingga 10 MiB.';
  if(v==='area')return r.kotak.length?'Kotak berwarna menunjukkan kandidat yang disusun menjadi mosaik. Area bisa bertumpuk.':'Pita atas di dalam garis hijau dipakai sebagai masukan model.';
  if(v==='masukan')return r.model==='fokus'?'Sembilan cuplikan kontras disusun menjadi satu mosaik berukuran 96 × 144 piksel.':'Panorama diperkecil menjadi 384 × 160 piksel.';
  if(!r.aktif)return 'Peta ini tidak menunjukkan respons positif untuk kelas terpilih.';
  return r.model==='mobile'?'Warna hangat menunjukkan respons cabang detail MobileNetV2.':'Warna hangat menandai bagian masukan yang mendukung prediksi. Posisi ini bisa meleset.';
}
async function showPhoto(mode){
  const id=++displayJob,s=current,r=result;
  if(mode!=='asli'&&!r)return;
  view=mode;
  pressed(views,'view',view);
  const title=views.find(b=>b.dataset.view===mode).textContent;
  let url=s.src;
  if(mode==='area'){
    try{url=await areaPhoto(s,r)}catch(e){error(e.message);return}
  }else if(mode!=='asli')url=r[mode];
  if(id!==displayJob)return;
  const image=$('scene');
  if(image.getAttribute('src')!==url){
    image.classList.remove('loaded');image.src=url;
    void image.offsetWidth;image.classList.add('loaded');
  }
  image.alt=title+' · '+s.name;
  $('caption').textContent=mode==='asli'?originalName(s):title+' · '+labelModel(r.model);
  $('hint').textContent=note(mode,r);
}
views.forEach(b=>b.onclick=()=>showPhoto(b.dataset.view));
$('enlarge').onclick=()=>{
  $('zoom-image').src=$('scene').src;$('zoom-title').textContent=$('caption').textContent;
  $('zoom-text').textContent=$('hint').textContent;$('zoom').showModal();
};
$('compare').onclick=()=>{
  const s=current, container=$('compare-rows');
  $('compare-source').textContent=originalName(s);container.replaceChildren();
  $('comparison').showModal();
  for(const k of models){
    const card=document.createElement('div');card.className='compare-row';
    const left=document.createElement('div'),name=document.createElement('span'),title=document.createElement('b'),score=document.createElement('strong');
    name.textContent=labelModel(k);title.textContent='Memproses…';left.append(name,title);card.append(left,score);container.append(card);
    getResult(s,k).then(r=>{title.textContent=r.kelas;score.textContent=pct(r.skor);score.style.color=colors[r.id]})
      .catch(()=>{title.textContent='Hasil belum tersedia'});
  }
};
// Berkas PNG dirender di peramban sehingga foto tidak ditulis ke folder server.
$('save').onclick=async()=>{
  const s=current,r=result;
  if(!r)return;
  try{
    const [im,cam]=await Promise.all([loadImage(s.src),loadImage(r.gradcam)]);
    const png=document.createElement('canvas');png.width=1440;png.height=974;
    const p=png.getContext('2d');
    const accent='#c4f96b',white='#f4f6fd',muted='#b9c7da',ink='#0a1020';
    function rect(x,y,w,h,fill,rad=0){p.fillStyle=fill;p.beginPath();p.roundRect(x,y,w,h,rad);p.fill()}
    function text(str,x,y,size,color=white,bold=false,align='left',max=1250){
      p.font=(bold?'bold ':'')+size+'px Arial, sans-serif';p.fillStyle=color;p.textAlign=align;p.fillText(str,x,y,max);
    }
    function put(img,x,y,w,h){
      rect(x,y,w,h,'#070c16',14);
      const s=Math.min(w/img.width,h/img.height),a=img.width*s,b=img.height*s;
      p.drawImage(img,x+(w-a)*.5,y+(h-b)*.5,a,b);
    }
    rect(0,0,1440,974,ink);rect(0,0,1440,9,accent);rect(52,128,1336,700,'#141d31',24);
    text('CrossLight AI',58,81,46,accent,true);
    text('ANALISIS FOTO   /   '+labelModel(r.model).toUpperCase(),1380,73,24,muted,true,'right');
    text('Foto asli',86,187,25,white,true);text('Grad-CAM',500,187,25,white,true);
    put(im,86,215,382,365);put(cam,500,215,240,365);
    text('PREDIKSI MODEL',86,643,20,muted,true);
    text(r.kelas,85,709,42,colors[r.id],true,'left',648);
    text(s.id===null?'Foto unggahan tanpa label acuan':originalName(s),86,771,24,muted,false,'left',643);
    text('Skor tiap kelas',812,188,27,white,true);
    r.probabilitas.forEach((v,i)=>{
      const y=268+i*112,col=i===r.id?colors[i]:muted;
      text(info.label[i],812,y,24,col,true,'left',410);text(pct(v),1342,y,24,col,true,'right');
      rect(812,y+22,530,13,'#2e3c57',7);
      if(v>0)rect(812,y+22,530*v,13,i===r.id?colors[i]:'#7386ab',7);
    });
    text('Skor softmax belum dikalibrasi. Warna hangat pada Grad-CAM menunjukkan dukungan terhadap kelas prediksi.',58,889,23,muted);
    text('Hanya untuk demonstrasi akademik. Jangan gunakan untuk memutuskan kapan menyeberang.',58,935,23,white,true);
    png.toBlob(blob=>{
      if(!blob){notify('Ringkasan gagal dibuat.');return}
      const url=URL.createObjectURL(blob),link=document.createElement('a');
      link.href=url;link.download='CrossLight_'+r.model+'_'+info.kode[r.id]+'.png';link.click();
      setTimeout(()=>URL.revokeObjectURL(url),5000);notify('Ringkasan PNG siap disimpan.');
    });
  }catch(e){notify('Gambar belum siap. Coba lagi setelah foto tampil.')}
};
const attrBtns=$$('[data-attr]'),modelBtns=$$('[data-net]');
const desc={
  akurasi:'Proporsi seluruh foto uji yang diprediksi dengan benar.',
  F1_makro:'Rata-rata F1 dari kelima kelas. F1 menyeimbangkan presisi dan recall.',
  presisi_makro:'Untuk tiap kelas, berapa persen prediksi model yang benar? Nilai dirata-ratakan untuk lima kelas.',
  recall_makro:'Untuk tiap kelas, berapa persen foto yang berhasil dikenali? Nilai dirata-ratakan untuk lima kelas.'
};
$('performanceIntro').textContent=num(sum(Object.values(info.data)))+' foto unik · 5 kelas · '+num(info.data.test)+' foto uji';
const win=metrik[info.pilihan];
$('winner').textContent=win.model+' dipilih berdasarkan F1 makro validasi tertinggi ('+decimal(win.F1_val)+'). Pada data uji, '+win.benar+' dari '+info.data.test+' prediksi benar.';
function metric(attr){
  pressed(attrBtns,'attr',attr);$('metric-desc').textContent=desc[attr];
  modelBtns.forEach(b=>{
    const v=metrik[b.dataset.net][attr];
    b.querySelector('b').textContent=attr==='F1_makro'?decimal(v):pct2(v);
    b.querySelector('i').style.width=v*100+'%';
  });
}
function matrix(k){
  const m=matriks[k],heat=$('heat'),labels=['Merah','Hijau','Hijau + angka','Angka saja','Tanpa sinyal'];
  pressed(modelBtns,'net',k);$('matrix-select').value=k;heat.replaceChildren();
  const span=(name,parent=heat)=>{const el=document.createElement('span');el.textContent=name;parent.append(el);return el};
  span('Asli / hasil');['M','H','H+','A','Ø'].forEach((n,j)=>span(n).title=labels[j]);
  let largest=-1,focus;
  m.forEach((row,i)=>{
    span(labels[i]);
    const total=sum(row);
    row.forEach((n,j)=>{
      const b=document.createElement('button'),f=total?n/total:0;
      const tone=i===j?[111,229,177]:[243,153,121],start=[31,43,64];
      const mix=Math.pow(f,.61);
      b.style.backgroundColor='rgb('+tone.map((c,id)=>Math.round(start[id]+(c-start[id])*mix)).join(',')+')';
      b.style.color=mix>.57?'#091325':n?'#edf5fc':'#94a6bf';
      b.textContent=n;
      const msg=n+' dari '+total+' foto kelas '+labels[i]+(i===j?' dikenali dengan benar':' diprediksi sebagai '+labels[j])+' ('+pct(f)+').';
      b.title=msg;b.setAttribute('aria-label',msg);b.setAttribute('aria-pressed','false');
      b.onclick=()=>{
        for(const item of heat.querySelectorAll('button.active')){item.classList.remove('active');item.setAttribute('aria-pressed','false')}
        b.classList.add('active');b.setAttribute('aria-pressed','true');$('explain').textContent=msg;
      };
      if(i!==j&&n>largest){largest=n;focus=b}
      heat.append(b);
    });
  });
  focus.click();
}
attrBtns.forEach(b=>b.onclick=()=>metric(b.dataset.attr));
modelBtns.forEach(b=>b.onclick=()=>matrix(b.dataset.net));
$('matrix-select').onchange=e=>matrix(e.target.value);
metric('akurasi');matrix(info.pilihan);pick(0);
})();
