/* Calendar engine. Days are integer civil day numbers (JDN); the fraction runs from midnight. */
(function(root){
'use strict';
const EPS=1e-7, fl=x=>Math.floor(x+EPS);
const STEM='甲乙丙丁戊己庚辛壬癸',BRANCH='子丑寅卯辰巳午未申酉戌亥';
const mod=(a,b)=>((a%b)+b)%b;
const gz=i=>STEM[mod(i,10)]+BRANCH[mod(i,12)];
const gzOfDay=j=>mod(j+49,60);
const gzIndex=s=>{const a=STEM.indexOf(s[0]),b=BRANCH.indexOf(s[1]);if(a<0||b<0||(a-b)%2)return -1;for(let i=a;i<60;i+=10)if(i%12===b)return i;return -1};
function jdn(y,m,d,cal){ // cal: 'J' | 'G' | undefined = switch at 1582-10-15. y astronomical
  const g=cal?cal==='G':(y>1582||(y===1582&&(m>10||(m===10&&d>=15))));
  const a=Math.floor((14-m)/12),yy=y+4800-a,mm=m+12*a-3;
  const j=d+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4);
  return g?j-Math.floor(yy/100)+Math.floor(yy/400)-32045:j-32083;
}
function civil(j,cal){ const g=cal?cal==='G':j>=2299161;let a=j+32044,b=0,c=a;
  if(g){b=Math.floor((4*a+3)/146097);c=a-Math.floor(146097*b/4)}else{c=j+32082;b=0}
  const d=Math.floor((4*c+3)/1461),e=c-Math.floor(1461*d/4),m=Math.floor((5*e+2)/153);
  return {y:(g?100*b:0)+d-4800+Math.floor(m/10),m:m+3-12*Math.floor(m/10),d:e-Math.floor((153*m+2)/5)+1,g};
}
/* ---- the modern sky: new moons and solar terms, UT, precomputed ---- */
const Sky={nm:null,st:null,nm0:0,st0:0,nmMean:null};
function setSky(o){Object.assign(Sky,o)}
// first new-moon index at or after t
function lower(a,t){let l=0,h=a.length;while(l<h){const m=(l+h)>>1;a[m]<t?l=m+1:h=m}return l}
const tzOf=p=>(p.lon==null?112.45:p.lon)/360;
/* ---- equations of centre ---- */
const XM_SUN=[449,374,299,224,135,45,-45,-135,-224,-299,-374,-449];
const XM_SUNY=[6000,5000,4000,3000,1800,600,-600,-1800,-3000,-4000,-5000,-6000]; // 盈縮分 for the length of each true term
const XM_M1=[830,726,606,471,337,202,[53,-7],-82,-224,-366,-509,-643,-748,-646];
const XM_M2=[830,726,598,464,329,195,[53,-7],-82,-225,-366,-501,-628,-740,-646];
function sunTable(rate,steps,yk,den){ // returns f(days since solstice)-> correction in parts; rate for 12 terms, mirrored
  const r=rate.concat(rate.map(x=>-x)),len=[],cum=[0],t=[0];
  for(let i=0;i<24;i++){const s=i<12?yk[i]:-yk[i-12];len.push(steps-s/den);cum.push(cum[i]+r[i]);t.push(t[i]+steps-s/den)}
  return x=>{let i=0;while(i<23&&x>=t[i+1])i++;return cum[i]+r[i]*(x-t[i])/len[i]};
}
function moonHalf(tab,half,split7){const cum=[0];let c=0;for(const v of tab){c+=Array.isArray(v)?v[0]+v[1]:v;cum.push(c)}
  return x=>{const i=Math.min(13,Math.floor(x)),f=x-i,v=tab[i];
    if(Array.isArray(v)){return f<split7?cum[i]+v[0]*f/split7:cum[i]+v[0]+v[1]*(f-split7)/(1-split7)}
    if(i===13){const L=half-13;return cum[i]+v*Math.min(1,f/L)}
    return cum[i]+v*f}}
function moon28(tab,sp){const cum=[0];let c=0;for(const v of tab){c+=Array.isArray(v)?v[0]+v[1]:v;cum.push(c)}
  const at={6:sp[0],13:sp[1],20:sp[2],27:sp[3]};
  return x=>{const i=Math.min(27,Math.floor(x)),f=x-i,v=tab[i];if(!Array.isArray(v))return cum[i]+v*f;const q=at[i];return f<q?cum[i]+v[0]*f/q:cum[i]+v[0]+v[1]*(f-q)/(1-q)}}
const eq={
 xuanming(d){const half=d.A/2,s=sunTable(XM_SUN,d.Y/24,XM_SUNY,8400),a=moonHalf(XM_M1,half,7465/8400),b=moonHalf(XM_M2,half,7465/8400);
   return (sun,anom)=>{const m=anom<half?a(anom):-b(anom-half);return (s(sun)+m)/8400}},
 dayan(d){const s=sunTable([176,138,104,73,44,16,-16,-44,-73,-104,-138,-176],d.Y/24,[2353,1845,1390,976,588,214,-214,-588,-976,-1390,-1845,-2353],3040);
   const m=moon28([297,259,220,180,139,97,[48,-6],-64,-106,-148,-189,-229,-267,[-231,-66],-289,-250,-211,-171,-130,-87,[-36,18],73,116,157,198,237,276,[165,0]],[.8885,.7773,.6658,.5546]);
   return (sun,anom)=>(s(sun)+m(anom))/3040},
 linde(d){const s=sunTable([54,46,38,38,46,54,-54,-46,-38,-38,-46,-54],d.Y/24,[722,618,514,514,618,722,-722,-618,-514,-514,-618,-722],1340);
   const m=moon28([134,117,99,78,56,33,[9,0],-14,-38,-62,-85,-104,-121,[-102,-29],-128,-115,-95,-74,-52,-28,[-4,0],20,44,68,89,108,125,[71,0]],[.8888,.7776,.6657,.5545]);
   return (sun,anom)=>(s(sun)-m(anom))/1340},
 /* Shoushi: third-degree interpolation; degrees of 365.2575 */
 shoushi(d){const A=d.A;
   const sunf=(x)=>{const Y=d.Y,h=Y/2;let t,sg;if(x<h){sg=1;t=x<88.909225?[x,0]:[h-x,1]}else{sg=-1;const z=x-h;t=z<93.712025?[z,1]:[h-z,0]}
     const u=t[0];const v=t[1]?(4870600-(27*u+22100)*u)*u/1e8:(5133200-(31*u+24600)*u)*u/1e8;return sg*v};
   const moonf=k=>(11110000-(325*k+28100)*k)*k/1e8; // k in units of 0.082 day, 0..84
   const C=A/2/0.0820; // half period in xian ≈168.01
   const half=x=>{const k=x/0.0820;return k<=84?moonf(k):moonf(Math.max(0,C-k))};
   return (sun,anom)=>{const fast=anom<A/2,x=fast?anom:anom-A/2;const q=half(x);const m=fast?q:-q;       // + = moon ahead (疾)
     const k=Math.floor(x/0.0820),g=kk=>kk<=84?moonf(kk):moonf(Math.max(0,C-kk));
     const dv=(g(k+1)-g(k))*(fast?1:-1);const v=13.36875*0.0820+dv;      // degrees in one xian
     return (sunf(sun)-m)*0.0820/v}}
};
/* ---- mean or true conjunctions and terms of a calendar p ---- */
function model(p){
  const tz=tzOf(p),Y=p.Y,M=p.M,w0=p.w0+(p.dw||0),m0=p.m0+(p.dm||0),y0=p.y0;
  const wOf=p.qi==='true'||p.qi==='modernMean'?(y=>{const k=Math.round((y-Sky.st0)*24);return Sky.st[Math.max(0,Math.min(Sky.st.length-1,k))]+.5+tz}):(y=>w0+(y-y0)*Y);
  // term n (0 = winter solstice ... 23) of sui y
  const term=p.qi==='true'?((y,n)=>{const k=Math.round((y-Sky.st0)*24)+n;return (Sky.st[k]??NaN)+.5+tz}):p.qi==='modernMean'?((y,n)=>{const a=wOf(y),b=wOf(y+1);return a+(b-a)*n/24}):((y,n)=>wOf(y)+n*Y/24);
  const day=t=>fl(t-(p.dayStart||0));
  let f=null;if(p.shuo==='table'&&p.eq)f=eq[p.eq](p);
  const conj=p.shuo==='modern'?(k=>Sky.nm[k]+.5+tz):(k=>{const t=m0+k*M;if(!f)return t;
      const sy=Math.floor((t-w0)/Y+1e-9),sun=t-w0-sy*Y,an=mod(p.a0+(t-m0),p.A);return t+f(sun,an)});
  const start=k=>{let t=conj(k);if(!isFinite(t))return NaN;t+=(p.shift||0);let d=day(t);if(p.jin){let J=p.jin;if(p.jinS){const x=mod(t-w0,Y)/Y;if(x>.25&&x<.75)J+=p.jinS*Math.sin((x-.25)*2*Math.PI)}if(t-(p.dayStart||0)-d>=J-EPS)d++}return d};
  const kNear=p.shuo==='modern'?(t=>lower(Sky.nm,t-.5-tz)):(t=>Math.floor((t-m0)/M));
  return {p,wOf,term,day,conj,start,kNear};
}
/* months of sui y: from the month holding the winter solstice to just before the next one */
function sui(md,y,cache){
  const c=cache&&cache.get(y);if(c)return c;
  const k0=ziMonth(md,y),k1=ziMonth(md,y+1),n=k1-k0,out=[];let leap=-1;
  const zq=[];for(let i=0;i<=12;i++)zq.push(md.day(i<12?md.term(y,2*i):md.term(y+1,0)));
  for(let i=0;i<n;i++){const a=md.start(k0+i),b=md.start(k0+i+1);out.push({k:k0+i,f:a,n:b-a,zq:zq.some(z=>z>=a&&z<b)})}
  if(n===13){leap=out.findIndex((m,i)=>i>0&&!m.zq);if(leap<0)leap=12}
  let b=0;out.forEach((m,i)=>{m.nozq=!m.zq;if(i===leap){m.b=mod(b-1,12);m.leap=1}else{m.b=b%12;m.leap=0;b++}});
  const r={k0,n,ms:out};if(cache)cache.set(y,r);return r;
}
function ziMonth(md,y){const w=md.day(md.wOf(y));let k=md.kNear(md.wOf(y))+2;while(md.start(k)>w)k--;while(md.start(k+1)<=w)k++;return k}
/* a calendar year: jian = branch of the first month (0 子,1 丑,2 寅,11 亥) */
function year(md,y,cache){
  const p=md.p,j=p.jian==null?2:p.jian,num=p.naming||'own',res=[];
  if(p.leap==='end'){
    const off=j===11?-1:(j===10?-2:j),a=ziMonth(md,y)+off,b=ziMonth(md,y+1)+off;
    for(let k=a;k<b;k++){const i=k-a,f=md.start(k),e=md.start(k+1),lp=i>=12;res.push({f,n:e-f,leap:lp?1:0,b:mod(j+Math.min(i,11),12),i})}
  }else{
    const s0=sui(md,y,cache),s1=sui(md,y+1,cache),sm=j>=10?sui(md,y-1,cache):null;
    if(j===0){res.push(...s0.ms)}
    else if(j<10){const st=s0.ms.findIndex(m=>m.b===j&&!m.leap),en=s1.ms.findIndex(m=>m.b===j&&!m.leap);res.push(...s0.ms.slice(st),...s1.ms.slice(0,en))}
    else{const st=sm.ms.findIndex(m=>m.b===j&&!m.leap),en=s0.ms.findIndex(m=>m.b===j&&!m.leap);res.push(...sm.ms.slice(st),...s0.ms.slice(0,en))}
  }
  return res.map(m=>({f:m.f,n:m.n,leap:m.leap,b:m.b,mo:num==='xia'?mod(m.b-2,12)+1:mod(m.b-j,12)+1,nozq:m.nozq}));
}
function terms(md,y){const o=[];for(let n=-3;n<30;n++){const yy=n<0?y-1:n>=24?y+1:y,nn=mod(n,24);o.push({n:nn,d:md.day(md.term(yy,nn)),t:md.term(yy,nn)})}return o}
root.Cal={EPS,STEM,BRANCH,mod,gz,gzOfDay,gzIndex,jdn,civil,setSky,Sky,lower,model,sui,year,terms,eq,ziMonth};
})(typeof window!=='undefined'?window:globalThis);
