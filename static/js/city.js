/* CrossLight AI · Ilustrasi kota, lampu, dan jalur penyeberangan.
   Koordinat panggung mengikuti bidang 1.000 x 600. Latar digambar sekali per ukuran. */
(() => {
'use strict';
const canvas = document.querySelector('#city');
const ctx = canvas.getContext('2d', {alpha:false});
const bg = document.createElement('canvas');
let c=ctx, night=false, left=0, bottom=600, width=1000, scale=1, px=1, time=2.36;
const TAU=Math.PI*2, sin=Math.sin, cos=Math.cos;
const clamp=(a,v,b)=>Math.max(a,Math.min(v,b));
const smooth=v=>(v=clamp(0,v,1),v*v*(3-2*v));
const rgba=(rgb,a)=>'rgba('+rgb+','+a+')';
const pick=(day,dark)=>night?dark:day;
let seed=17;
function random(){seed=seed*16807%2147483647;return (seed-1)/2147483646}
function gradient(x,y,u,v,stops){
 const g=c.createLinearGradient(x,y,u,v);for(const item of stops)g.addColorStop(item[0],item[1]);return g;
}
const vertical=(y,h,stops)=>gradient(0,y,0,h,stops);
function box(x,y,w,h,color,r=0){
 c.fillStyle=color;if(!r){c.fillRect(x,y,w,h);return}
 c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
}
function oval(x,y,rx,ry,color,tilt=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,tilt,0,TAU);c.fill();
}
function dot(x,y,r,color){oval(x,y,r,r,color)}
function glow(x,y,r,color,alpha){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,rgba(color,alpha));g.addColorStop(.34,rgba(color,alpha*.46));g.addColorStop(1,rgba(color,0));
 box(x-r,y-r,r*2,r*2,g);
}
function line(x,y,u,v,col,w=1,cap='round'){
 c.lineCap=cap;c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
}
function poly(col,...p){
 c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1]);
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill();
}
function path(data,fill,stroke=null,w=1){
 const p=new Path2D(data);
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
}
function arcwire(x,y,a,b,x2,y2,col,w){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(a,b,x2,y2);c.stroke();
}
const api={box,oval,dot,glow,line,poly,path,gradient,vertical,clamp,smooth,TAU};
function sky(){
 box(-1800,-130,4000,820,vertical(-20,395,night?
  [[0,'#070e21'],[.42,'#183065'],[.68,'#3e5a91'],[1,'#9670a5']]:
  [[0,'#101a3c'],[.32,'#5b5198'],[.55,'#bf719e'],[.78,'#ff9c81'],[1,'#ffce94']]));
 glow(580,night?195:310,352,night?'82,175,248':'255,140,93',.45);
 const sx=567,sy=night?167:266;
 for(let i=0;i<220;i++){
  const x=random()*1400-100,y=random()*(night?275:145),r=.3+random()*.8;
  dot(x,y,r,rgba('244,243,255',.15+random()*.64));
  if(i%27===0){line(x-3,y,x+3,y,'#fff9',.7);line(x,y-3,x,y+3,'#fff9',.7)}
 }
 if(night){
  glow(sx,sy,112,'158,209,255',.38);
  dot(sx,sy,39,'#e1f5ff');dot(sx+12,sy-8,34,'#bddffe');
  for(let n=0;n<8;n++){const a=n*1.84;dot(sx+sin(a)*26,sy+cos(a)*24,2+random()*3,'#7c9dce38')}
 }else{
  glow(sx,sy,205,'255,188,103',.92);
  glow(sx,sy,103,'255,204,131',.9);
  oval(sx,sy,72,72,vertical(sy-72,sy+67,[[0,'#fffed0'],[.42,'#ffe79e'],[1,'#ffb376']]));
  for(let i=0;i<6;i++){
   const y=sy+i*9,dx=Math.sqrt(72*72-(i*9)**2);
   box(sx-dx,y,2*dx,.8+i*.57,'#ff966797');
  }
 }
 // Lapisan awan yang menerima cahaya dari cakrawala.
 for(let i=0;i<35;i++){
  const x=50+random()*1000,y=50+random()*225,l=20+random()*115;
  poly(pick('#ffc2b131','#92a4f229'),x,y,x+l*.2,y-2,x+l*.46,y-3,x+l*.56,y-6,x+l*.64,y-6,x+l*.72,y-2,x+l,y);
  line(x+l*.16,y+3,x+l*.74,y+2,pick('#ffb7a643','#a2caff25'),.8);
 }
 for(let i=0;i<2;i++){
  c.beginPath();c.moveTo(-300,450);
  for(let x=-300;x<1700;x+=12)c.lineTo(x,309+sin(x*.016)*17+sin(x*.043)*8+random()*8+i*24);
  c.lineTo(1700,450);c.closePath();c.fillStyle=pick(['#ad6e8e85','#915d8999'][i],['#364c85','#243e78'][i]);c.fill();
 }
}
function block(x,y,w,depth,type=0){
 const bottom=427,h=bottom-y;
 const palette=night?['#2c4679','#203367','#18254e','#0e1731']:['#9f688c','#674e80','#323362','#151e3b'];
 const colors=night?['#253968','#182955','#111e41','#0b1227']:['#755381','#433766','#242750','#111933'];
 const dark=colors[depth],fg=palette[depth];
 const face=x>570?x:x+w*.79;
 const edge=night?'#6b92ba99':'#ffac8d90';
 const side=w*.21;
 if(type===1){
  box(x+w*.13,y-9,w*.75,14,dark);box(x+w*.25,y-16,w*.48,17,fg);
  line(x+w/2,y-16,x+w/2,y-37,fg,1.4);dot(x+w/2,y-37,1.35,'#ff968e');
 }else if(type===2){
  poly(dark,x,y,x+w,y-23,x+w,y+12,x,y+4);
  line(x+w,y-23,x+w,y,edge,1);
  box(x+w*.35,y-15,w*.08,20,dark);
 }else{
  for(let i=0;i<3;i++){
   let a=random();box(x+a*w*.65,y-3-random()*6,w*(.13+random()*.14),11,dark);
  }
 }
 box(x,y,w,h,vertical(y,bottom,[[0,fg],[1,dark]]));
 box(face,y,side,h,depth<2?pick('#ffb4a52c','#92beff1c'):pick('#ed91a127','#609aff20'));
 line(face,y,face+side,y,edge,1.1);line(x>570?face:face+side,y,x>570?face:face+side,y+h,edge,.85);
 if(depth===0)return;
 const dx=depth===1?5:depth===2?8:11,dy=depth===1?7:depth===2?12:16;
 for(let p=y+6;p<407;p+=dy){
  if(type===2)box(x+1,p-2,w-2,dy*.68,'#050d2929');
  for(let a=x+3;a<x+w-dx*.65;a+=dx){
   if(random()<.35)continue;
   const tone=random(), lit=[pick('#ffc785','#ffd181'),'#ffc895','#ff9e79','#9aaee0','#819bd5','#fed6b1'][Math.floor(random()*6)];
   const tint=tone<.34?lit+(random()>.56?'ee':'89'):'#0e173640';
   box(a,p,dx*(type===2?.8:.48),dy*(type===2?.25:.35),tint,.4);
  }
 }
 if(depth>=2){
  if(type===2)line(x+w*.72,y-11,x+w*.72,y+h,edge,1.5);
  if(type===1)box(x+3,y+2,w-6,2,'#9df4fe91',1);
  if(type===3){
   box(x+w-7,y+25,4,58,pick('#fc948fc9','#6db4ffdf'));
   for(let i=1;i<6;i++)box(x+w-7,y+25+i*9,5,2,dark);
  }
 }
}
function buildings(){
 for(let l=0;l<2;l++){
  let x=0;
  while(x<1450){
   const w=(l+1)*(9+random()*20);
   const height=20+random()*66+Math.abs(x-550)*.15;
   block(x,365-height+l*22,w,l,Math.floor(random()*5));
   x+=w+4*random();
  }
 }
 const landmarks=[
  [66,185,65,2,0],[158,126,87,2,2],[240,197,47,2,1],[306,150,54,2,1],
  [364,232,56,2,0],[426,271,31,2,2],[459,307,38,2,3],[515,309,27,2,0],
  [592,287,52,2,2],[656,217,63,2,1],[726,154,63,2,2],[780,196,56,2,1],
  [879,62,72,2,3],[967,125,59,2,1],[1038,179,81,2,2],
  [125,272,86,3,2],[199,219,74,3,0],[288,297,67,3,3],[355,342,85,3,0],
  [608,348,80,3,0],[723,245,68,3,3],[781,311,76,3,0],[916,173,109,3,2],
  [1011,217,140,3,1],[1152,196,75,3,2],[1219,213,112,3,2]
 ];
 for(const b of landmarks)block(...b);
 // Menara observasi dan antena yang terlihat dari jembatan.
 const x=402,y=183;
 poly(pick('#52436b','#233565'),x-9,365,x-1,y+32,x+1,y+32,x+9,365);
 line(x,y,x,y+46,'#574367',2.2);dot(x,y-2,1.7,'#ffa08e');
 poly('#403464',x-13,y+46,x+13,y+46,x+4,y+53,x-4,y+53);
 box(x-10,y+41,20,4,'#433562');box(x-10,y+44,20,1.8,'#ffbc79');
 box(x-6,y+37,12,4,'#57436b');
 glow(560,316,180,pick('255,154,108','95,150,252'),.36);
 box(-200,310,1650,136,vertical(310,440,[[0,'#10152800'],[.9,'#1a1c38dd'],[1,'#181e3b']]));
}
function foliage(x,y,r){
 const color=pick('#111b34','#0b1729');
 line(x,y,x,y+r*1.7,color,r*.18);
 for(let i=0;i<50;i++){
  const ang=random()*TAU,d=r*Math.sqrt(random());
  const cx=x+cos(ang)*d*1.2,cy=y+sin(ang)*d;
  dot(cx,cy,r*(.25+random()*.25),i<14?pick('#342947','#182a4d'):color);
  for(let j=0;j<8;j++)dot(cx+r*(random()-.5),cy+r*(random()-.5),random()*3,color);
 }
}
function lamp(x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);
 const col='#111932';box(-3,6,6,195,col,2);box(-5,175,10,28,col,2);
 path('M-1 32 Q-1 1 24 2 L55 2',null,col,5);
 path('M36 5 L44 0 L78 0 L83 5 Z',col);
 line(44,5,79,5,'#ffefbb',3);
 glow(60,5,42,'255,183,100',.44);glow(60,5,14,'255,206,132',.6);
 poly('#ffcd8f09',43,6,76,6,126,197,-16,197);
 c.restore();
}
function street(){
 const metal='#101a32';
 // Garis utilitas, pagar pembatas, dan lampu-lampu jalan.
 for(let i=0;i<3;i++){
  arcwire(620,-94+i*16,835,94+i*14,1036,104+i*20,'#0a112590',1.2+i*.4);
 }
 arcwire(690,-90,881,82,1010,44,'#0812259e',1.5);
 for(let i=0;i<2;i++)arcwire(32,53+i*12,252,176+i*7,392,129+i*10,'#0c153288',1.6);
 line(389,116,389,356,'#162143',3);line(375,127,403,127,'#162143',4);
 for(let i=0;i<36;i++){
  let x=100+random()*1000,y=367+random()*27;
  let light=pick('#ffbc83','#a9d9fb');
  dot(x,y,random()*2+.5,light);glow(x,y,9,'253,157,106',.23);
 }
 foliage(248,336,54);foliage(705,363,27);foliage(895,342,40);foliage(1000,307,89);
 lamp(323,214,1);lamp(644,296,.59);lamp(895,259,.76);
 for(let x=90;x<1450;x+=75){
  box(x,380,5,43,metal);box(x+1,381,2,7,'#ec987ca1');box(x-3,414,11,7,metal);
 }
 box(-300,382,1800,5,metal);box(-300,382,1800,1,'#7882aaa0');box(-300,405,1800,3,metal);
 box(-300,419,1800,8,'#0c152b');
 box(-300,427,1800,24,vertical(427,452,[[0,'#41425f'],[1,'#777091']]));
 for(let x=-150;x<1550;x+=68)line(x,427,x+(x-550)*.055,451,'#11173398',1);
 box(-300,447,1800,11,'#131d37');box(-300,446,1800,2,pick('#d29a8e','#7995bd'));
 for(let i=0;i<24;i++)box(i*72,450,23,4,i%2===0?'#d6a568ab':'#49587988',1);
 const road=vertical(456,618,[[0,pick('#463e5e','#25345c')],[.5,'#242642'],[1,'#101831']]);
 box(-1800,457,3900,800,road);
 glow(535,461,250,pick('255,135,100','119,184,255'),.2);
 line(-30,469,1570,469,'#efbf86a0',1.8);
 line(-30,472,1570,472,'#e1be8c63',1.2);
 // Proyeksi marka zebra cross menuju titik hilang di tengah ilustrasi.
 for(let i=0;i<10;i++){
  const a=292+50*i,b=a+32;
  const q=540+(a-540)*2.03,r=540+(b-540)*2.03;
  const paint=vertical(468,610,[[0,pick('#dbc4ba','#abc5dc')],[.39,pick('#aca8c0','#818eb7')],[1,'#4a5378']]);
  poly(paint,a,467,b,467,r,598,q,598);
  line(a,467,b,467,pick('#ffebcc','#d6f1ff'),1.5);
  line(q,598,r,598,'#0d112b8c',3);
 }
 // Refleksi tipis dan butiran aspal.
 for(let i=0;i<2900;i++){
  let x=random()*1250-80,y=458+random()*160;
  const color=random()>.55?'#d7e2ff20':'#100e282b';
  box(x,y,random()*6+.3,.45+random()*.74,color);
 }
 for(let i=0;i<100;i++){
  let p=random(),x=548+(random()-.5)*(70+120*p);
  box(x,461+p*125,random()*44+.5,random()*1.4,pick('#ffaf7743','#75aaff42'));
 }
 line(-10,574,1600,574,'#241e3b5c',1.4);
 for(let i=0;i<450;i++){
  const x=random()*1300,y=446+random()*175;
  line(x,y,x+random()*28,y,'#0f153128',random()*1.2+.3);
 }
}
function pole(){
 const x=852;
 c.save();c.translate(x,0);
 poly('#0a102b77',-17,443,17,443,219,563,154,559);
 box(-10,88,20,355,gradient(-10,0,10,0,[[0,'#fdaf7f'],[.08,'#64617a'],[.21,'#41465d'],[.5,'#20273c'],[.8,'#11182c'],[1,'#364161']]),3);
 box(-12,84,24,9,'#161e38',4);line(-7,85,8,85,'#848ba6',1.7);
 for(let i=0;i<6;i++){
  let y=353+i*14;poly(i%2?'#171e31':'#edab42',-10,y,10,y-8,10,y+5,-10,y+13);
 }
 box(-15,415,30,26,'#10182c',3);box(-22,437,44,7,'#10182d',2);box(-17,437,34,1.5,'#4c5269');
 box(-12,318,24,22,'#131a2b',3);box(-8,320,16,18,'#eca359',3);dot(0,329,5.6,'#302841');dot(0,329,3.6,'#7989a0');
 for(let y of [144,260]){
  box(-59,y,58,12,'#0e162b',4);box(-15,y-1,30,16,'#1e273f',4);
  box(-12,y+1,25,2,'#555777',1);
  dot(-8,y+7,2,'#797b91');
 }
 c.translate(-87,99);
 // Panel indikator, pelindung cahaya dan sisi kotak.
 box(-56,-3,115,188,'#11172b',14);
 box(-60,-2,111,185,gradient(-60,0,48,180,[[0,'#ffbe89'],[.08,'#986c72'],[.42,'#3f435d'],[1,'#2a344f']]),13);
 box(-57,1,105,180,'#0b1321',11);box(-53,6,97,169,'#212935',9);
 box(-50,10,91,64,'#060f17',6);box(-50,79,91,93,'#060f17',6);
 box(-48,12,87,60,'#09151c',5);box(-48,81,87,89,'#09151c',5);
 for(const y of [7,175])for(const x of [-51,42])dot(x,y,1.6,'#778191');
 path('M-63 10 L-50 -7 L54 -7 L44 10 Z','#21293d','#4c4a66',1);
 box(-63,7,107,5,'#060e1c',3);
 line(-57,76,44,76,'#48536b',1.7);
 for(let i=0;i<3;i++)line(53,19+i*5,53,22+i*5,'#48465c',2);
 c.restore();
}
const digits=['1111110','0110000','1101101','1111001','0110011','1011011','1011111','1110000','1111111','1111011'];
function digit(x,y,n,color){
 const pairs=[[0,0,18,0],[18,0,18,17],[18,17,18,34],[0,34,18,34],[0,17,0,34],[0,0,0,17],[0,17,18,17]];
 pairs.forEach(([a,b,d,e],i)=>{
  const on=digits[n][i]==='1';
  const len=Math.max(d-a,e-b);
  for(let j=1;j<=6;j++){
   const p=(j-.5)/6;
   dot(x+a+p*(d-a),y+b+p*(e-b),2.2,on?color:'#223131');
  }
 });
}
function light(t,go){
 const x=760,y=224;
 const rgb=go?'68,255,170':'255,86,71',color=go?'#71ffbd':'#ff665c';
 const remain=Math.ceil((go?6:8.4)-t);
 c.save();c.translate(x,y);
 glow(1,2,82,rgb,.18);glow(1,-82,58,rgb,.11);
 c.shadowBlur=9;c.shadowColor=color;
 digit(-23,-99,0,color);digit(6,-99,Math.max(1,remain),color);
 const step=go?sin(time*7.6):0;
 dot(4,-27,6.8,color);line(0,-15,-3,1,color,11);
 if(go){
  const f=step*14;
  line(-3,1,f,26,color,6.6);line(-3,1,3-f*.74,14,color,7);line(3-f*.74,14,-f,26,color,6.5);
  line(0,-14,9-7*step,-5,color,6);line(9-7*step,-5,14-8*step,-2+step*3,color,5.4);
  line(-2,-14,-10+step*6,-9,color,5.8);line(-10+step*6,-9,-16+step*7,0,color,5.3);
 }else{
  line(-3,0,-6,25,color,7);line(0,0,4,25,color,7);
  line(-5,-14,-12,-9,color,6);line(-12,-9,-12,4,color,5);
  line(2,-14,9,-8,color,6);line(9,-8,9,4,color,5);
 }
 c.shadowBlur=0;
 for(let i=-42;i<42;i+=3.3)box(i,-108,.7,134,'#0b152530');
 for(let j=-108;j<32;j+=3.3)box(-42,j,82,.7,'#0a14253c');
 c.restore();
 for(let i=0;i<22;i++){
  const p=i/22,xx=760+112*p+sin(13*i)*p*41;
  box(xx,461+p*114,15+cos(3*i)*13,.7+1.3*sin(i)**2,rgba(rgb,.3*(1-p)));
 }
}
function ambience(t){
 for(let i=0;i<45;i++){
  const x=(i*139)%965+sin(.6*t+i)*4, y=12+(i*67)%(night?232:145);
  dot(x,y,.75+sin(i*8)*.35,rgba('241,245,255',.44+.32*sin(t*1.8+i)));
 }
 for(let i=0;i<5;i++){
  const x=63+(t*12+374-i*15)%1040,y=142+sin(t*.44+i*.45)*6+Math.abs(i-2)*6;
  const d=sin(t*4-i*.65)*2.5,r=6-i*.43;
  if(!night){
   arcwire(x-r,y+d,x-2,y-1,x,y+2,'#281e45cc',1.45);
   arcwire(x,y+2,x+2,y,x+r,y+d,'#281e45cc',1.45);
  }
 }
 for(let i=0;i<28;i++){
  const x=240+((i*119+t*(3+i%7))%770),y=380+sin(t*.46+i*5)*26+(i%5)*11;
  dot(x,y,.75+(i%5)*.18,rgba('255,221,148',.29+.26*sin(t*2+i)));
 }
}
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 px=Math.min(2,window.devicePixelRatio||1);
 canvas.width=Math.round(px*w);canvas.height=Math.round(px*h);
 bg.width=canvas.width;bg.height=canvas.height;
 scale=h/600;
 // Layar kecil berpusat pada zebra cross.
 width=w/scale;
 left=w<=960?555-width*.5:548-width*.709;
 left=Math.max(left,908-width);
 if(w>1680)left=548-(w*.5+345)/scale;
 c=bg.getContext('2d',{alpha:false});c.setTransform(px*scale,0,0,px*scale,-left*scale*px,0);
 seed=871;sky();buildings();street();pole();
 c=ctx;paint();
}
function paint(){
 const t=time%8.4,go=t<6,turn=Math.floor(time/8.4)%2===1;
 c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);
 c.setTransform(px*scale,0,0,px*scale,-left*scale*px,0);
 ambience(time);
 light(t,go);
 window.crossLightWalkers(c,api,t,time,turn,night);
}
let running=true,visible=true,frame=0,last=0;
function loop(now){
 if(!running||!visible||document.hidden){frame=0;last=0;return}
 if(!last)last=now;
 if(now-last>=1000/40){
  time+=Math.min(.06,(now-last)/1000);last=now;paint();
 }
 frame=requestAnimationFrame(loop);
}
function refresh(){if(!frame&&running&&visible&&!document.hidden)frame=requestAnimationFrame(loop)}
const pause=document.querySelector('#pause'),theme=document.querySelector('#theme');
function setMotion(value){
 running=value;
 pause.setAttribute('aria-label',value?'Jeda animasi':'Putar animasi');
 pause.setAttribute('title',pause.getAttribute('aria-label'));
 pause.classList.toggle('paused',!running);refresh();
}
function setTimeOfDay(value){
 night=value;document.body.classList.toggle('night',night);
 theme.setAttribute('aria-pressed',String(night));
 theme.title=night?'Ubah ke senja':'Ubah ke malam';
 theme.setAttribute('aria-label',theme.title);
 theme.querySelector('span').textContent=night?'Senja':'Malam';
 resize();
}
function remember(key,value){try{localStorage.setItem('crosslight.'+key,String(value))}catch(_){}}
function read(key){try{return localStorage.getItem('crosslight.'+key)}catch(_){return null}}
const preference=matchMedia('(prefers-reduced-motion: reduce)');
setTimeOfDay(read('night')==='true');
setMotion(!preference.matches&&read('motion')!=='false');
pause.addEventListener('click',()=>{setMotion(!running);remember('motion',running)});
theme.addEventListener('click',()=>{setTimeOfDay(!night);remember('night',night)});
preference.addEventListener('change',()=>setMotion(!preference.matches));
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;refresh()}).observe(canvas);
document.addEventListener('visibilitychange',refresh);
})();
