/* Dua pejalan kaki yang digambar dari kontur vektor. Koordinat lokal diukur dari jalan.
   Saat menopang tubuh, telapak kaki bergerak relatif terhadap panggul secepat laju jalan. */
window.crossLightWalkers=function(c,tools,t,clock,returning,night){
'use strict';
const {box,oval,dot,line,poly,path,gradient,clamp,smooth,TAU}=tools;
const {sin,cos,atan2,hypot,PI}=Math;
const ink='#11172b';
function shadow(x,y,s,lean){
 c.save();c.translate(x,y);c.scale(s,s);
 const g=c.createRadialGradient(0,0,1,0,0,61);g.addColorStop(0,'#04081edd');g.addColorStop(1,'#07091e00');
 c.scale(1.3,.158);oval(0,0,61,61,g);c.restore();
 poly('#090e2542',x-18*s,y,x+15*s,y,x+16*s+lean*106,y+84*s,x-40*s+lean*106,y+84*s);
}
// Cari posisi lutut dengan panjang paha dan betis tetap.
function knee(hx,hy,x,y){
 const a=51,b=52,dx=x-hx,dy=y-hy,len=clamp(.1,hypot(dx,dy),a+b);
 const u=(a*a-b*b+len*len)/(2*len),v=Math.sqrt(Math.max(0,a*a-u*u));
 return [hx+dx*u/len+dy*v/len,hy+dy*u/len-dx*v/len];
}
function sleeve(x,y,x2,y2,r1,r2,fill,shade,edge){
 const a=atan2(y2-y,x2-x),d=hypot(y2-y,x2-x);
 c.save();c.translate(x,y);c.rotate(a);
 poly(fill,0,-r1,d*.72,-r2-1,d,-r2,d,r2,d*.76,r2+1,0,r1);
 dot(0,0,r1,fill);dot(d,0,r2,fill);
 poly(shade,0,r1*.3,d*.72,r2*.4,d,r2,d*.76,r2+1,0,r1);
 line(0,-r1+1,d*.69,-r2,edge,.95);
 c.restore();
}
function shoe(x,y,angle,near,main){
 c.save();c.translate(x,y);c.rotate(angle);
 const sole=near?'#fbf6e7':'#acabc6',upper=near?(main?'#e2e4ea':'#252843'):(main?'#8186aa':'#151629');
 line(0,-9,0,1,near?'#e5e3f5':'#a6a2b3',10);
 line(-5,-5,5,-5,'#383a57',1.8);
 path('M-7 -2 Q-6 -5 -3 -3 L2 -1 L5 -4 L11 2 L19 5 Q22 7 19 9 L-7 9 Q-9 3 -7 -2Z',upper,ink,1.2);
 path('M-8 6 Q-3 5 4 7 L15 7 L21 5 Q23 8 19 10 L-7 10 Z',sole,ink,.9);
 path('M-7 0 L-4 -1 L3 5 L-7 4 Z',main?'#4b5274':'#ff8558');
 line(3,3,10,0,main?'#536170':'#f2e4d6',1.1);line(7,4,12,2,main?'#536170':'#f2e4d6',1);
 c.restore();
}
function traverse(t,start,end,from,to,cycles,scale,flip){
 const duration=end-start,r=.36;
 let p=clamp(0,t-start,duration);
 const acc=p<r?p*p/(2*r):p>duration-r?duration-r-(duration-p)**2/(2*r):p-r/2;
 const amount=acc/(duration-r);
 const speed=smooth(Math.min(p,duration-p)/r);
 const reverse=returning!==flip;
 const position=reverse?1-amount:amount;
 const heading=(reverse?-1:1)*(t>7.54?-1:1);
 const phase=amount*cycles;
 return {x:from+position*(to-from),speed,phase,heading,stride:(to-from)/cycles/scale};
}
function person(a,y,scale,main){
 const {x,speed:m,phase,heading,stride}=a;
 const tick=TAU*phase,walk=cos(tick),bounce=m*2.6*cos(tick*2)+sin(clock*2.65)*.72;
 const hipY=-104+bounce;
 const turn=smooth(1-Math.abs(t-7.54)/.28);
 shadow(x,y,scale,(x-550)/180);
 const warm=main?'#ffb98b':'#c88163', skin=main?'#d97657':'#8a4a46';
 const jacket=main?'#c4fa60':'#fc8256';
 const fold=main?'#6aaf55':'#b84643',rim=main?'#eeffaf':'#ffbf81';
 const mid=main?'#a9df4d':'#ee603d';
 c.save();c.translate(x,y);c.scale(scale*heading,scale);
 function leg(near){
   const p=(phase+(near?0:.5))%1;
   const swing=p>.5?(p-.5)*2:0;
   const lean=p<=.5?.25-p:-.25*cos(swing*PI);
   const fx=lean*stride*m+(near?9:-8)*(1-m);
   const lift=sin(swing*PI)*(20+6*cos(swing*PI));
   const fy=-10-lift*m;
   const angle=m*(p>.5?.56*sin(TAU*swing):-.18*cos(p*TAU));
   const hx=near?-2:1;
   let [kx,ky]=knee(hx,hipY,fx,fy);
   const trouser=main?(near?'#323758':'#191d35'):(near?'#b9b0bb':'#746f88');
   const shade=main?(near?'#1c213e':'#101529'):(near?'#938b9f':'#595975');
   const seam=main?'#737499':'#ebd3bf';
   if(fy>-13)oval(fx+5,-.3,18,2.8,'#09102980');
   shoe(fx,fy,angle,near,main);
   sleeve(hx,hipY,kx,ky,15.4,11.6,trouser,shade,seam);
   const nx=fx+(kx-fx)*.12,ny=fy+(ky-fy)*.12;
   sleeve(kx,ky,nx,ny,11.65,8.25,trouser,shade,seam);
   c.save();c.translate(nx,ny);c.rotate(atan2(fy-ky,fx-kx)-Math.PI/2);
   poly(shade,-8,-11,8,-14,8,1,-8,1,-9,-3);
   box(-8,-2,16,4,main?'#151933':'#716e87',1);
   line(5,-5,7,-11,seam,.8);
   c.restore();
   if(near){
    line(kx-6,ky-1,kx+2,ky+1,shade,1.6);
    line(hx+6,hipY+5,kx+8,ky-5,main?'#52587b':'#d5b9ac',1.3);
   }
 }
 function arm(near){
   const shoulderX=near?-2:6,shoulderY=-157+bounce;
   const a=(near?-1:1)*m*walk*.66-.15;
   const b=a+.43+.1*m;
   const ex=shoulderX+sin(a)*32,ey=shoulderY+cos(a)*32;
   const wx=ex+sin(b)*29,wy=ey+cos(b)*29;
   const fab=near?jacket:fold;
   const shadows=near?fold:main?'#4a7c47':'#7d3746';
   c.save();c.translate(wx,wy);c.rotate(-b);
   box(-4,0,9,13,near?warm:skin,4);oval(3.6,6,2,4,skin,-.4);
   line(1,8,1,11,skin,.9);c.restore();
   sleeve(shoulderX,shoulderY,ex,ey,10.8,9,fab,shadows,near?rim:fold);
   sleeve(ex,ey,wx,wy,9,6.3,fab,shadows,near?rim:fold);
   c.save();c.translate(wx,wy);c.rotate(-b);
   box(-6,-4,13,6,main?'#273152':'#773143',2);line(-6,-7,6,-7,shadows,2);
   if(near)line(-5,-14,3,-20,mid,2);
   c.restore();
 }
 leg(false);arm(false);leg(true);
 c.save();c.translate(0,bounce);c.rotate(.045*m);
 // Jaket, tudung dan pinggang.
 path('M-13 -167 Q1 -177 15 -166 Q21 -156 19 -136 L21 -113 L18 -104 Q4 -96 -20 -101 L-23 -108 L-16 -137 Z',jacket,ink,1.35);
 path('M-16 -164 L0 -147 L-3 -119 L15 -110 L1 -112 L-6 -109 L-20 -104 L-16 -140 Z',mid);
 path('M-22 -111 Q-2 -107 20 -114 L20 -104 Q-3 -99 -21 -103 Z',fold);
 path('M-21 -105 Q0 -101 19 -108 L18 -101 Q-4 -96 -21 -100 Z',main?'#172238':'#773047');
 path('M14 -164 Q22 -148 17 -131 L20 -115',null,rim,2);
 line(11,-162,15,-108,fold,1.1);line(9,-127,1,-119,fold,1.8);
 // Tali dan tas punggung bergoyang mengikuti langkah.
 c.save();c.translate(-18,-145+sin(2*tick)*m*1.8);c.rotate(.1+.035*walk*m);
 path('M-4 -20 Q-17 -23 -20 -10 L-25 17 Q-24 30 -15 31 L0 33 Q8 24 7 10 L7 -16 Z',main?'#2b324b':'#343854',ink,2);
 path('M-8 -17 Q-15 -16 -17 -10 L-21 16 L-8 18 L-3 -14 Z','#4f5578');
 box(-24,3,17,21,'#181e36',4);line(-20,7,-10,8,'#777ca0',1.4);
 box(-18,12,6,4,main?'#b9f66c':'#ff9c6a',1);
 path('M-9 -19 Q-7 -27 2 -23',null,ink,3);
 line(-19,-10,-23,0,'#ffbb91',1.4);c.restore();
 path('M-13 -165 Q0 -177 12 -165 Q21 -142 -10 -126',null,'#182039',5);
 path('M-14 -165 Q0 -176 10 -165',null,'#656485',1.8);
 // Kepala, headphone dan rambut.
 c.save();c.translate(5+turn*1.8,-187);c.rotate(.05+.018*sin(tick*2));
 box(-8,3,14,20,skin,4);
 if(main){
  c.save();c.translate(-9,-5);c.rotate(.16*sin(tick*2)*m+.09*sin(clock*3));
  path('M0 0 Q-10 -9 -17 7 Q-20 15 -36 12 Q-32 21 -18 18 Q-8 17 -5 9 L2 5 Z','#151831');
  path('M-1 1 Q-7 -5 -15 8 Q-23 14 -30 13',null,'#775265',1.4);
  box(-4,-2,4,8,'#e7e977',2);c.restore();
 }
 path('M-12 -6 Q-11 -18 2 -17 Q13 -16 14 -6 L18 0 L14 2 L13 9 Q11 15 2 12 L-7 6 L-11 3 Z',warm,ink,1);
 path('M-9 6 L-8 0 L2 11 Q10 15 13 8 Q14 16 4 15 L-6 12 Z',main?'#d56f54':'#30243a');
 line(13,5,10,5.4,'#8d4040',.95);dot(10,-3,1.2,ink);
 line(7,-6,12,-6.3,ink,1.15);
 path('M-8 9 Q-19 4 -14 -10 Q-12 -22 2 -22 Q15 -21 16 -12 L14 -9 L7 -11 L1 -5 L-2 4 L-4 10 Z','#15192f');
 path('M-13 -10 Q-7 -22 10 -16',null,'#744b60',1.6);
 oval(-1,1,3.8,4.5,warm);
 if(main){
  path('M-12 -2 Q-8 -24 4 -19 Q9 -15 4 -3',null,'#404561',3);
  dot(-2,0,6.6,ink);dot(-2,0,5,'#515879');dot(-2,0,2.7,'#baf569');
  path('M1 -18 Q10 -21 14 -13 Q18 -11 19 -9 Q12 -9 6 -13 Z','#15192f');
 }else{
  path('M-15 -7 Q-16 -26 1 -25 Q15 -25 16 -11 L-11 -5 Z','#fbab53',ink,1);
  path('M-16 -10 L15 -16 L18 -10 L-15 -4 Z','#f37949',ink,1);
  line(-11,-10,12,-15,'#ffbf67',1.2);
 }
 c.restore();
 path('M-16 -177 Q-30 -170 -22 -158 L-11 -162 L9 -167 L13 -174 L10 -178 Q0 -173 -16 -177 Z',jacket,ink,1.3);
 path('M-21 -164 Q-8 -171 10 -174 Q-4 -164 -21 -161Z',fold);
 path('M-18 -175 L-6 -173 L4 -174',null,rim,1.7);
 line(9,-167,13,-150,ink,1.25);
 c.restore();arm(true);
 c.restore();
}
person(traverse(t,1.02,5.76,275,726,5.25,.76,true),489,.76,false);
person(traverse(t,.12,5.42,286,760,4,1.06,false),548,1.06,true);
};
