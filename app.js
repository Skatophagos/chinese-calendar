{
'use strict';
const C=window.Cal,{mod,gz,gzOfDay,gzIndex,jdn,civil}=C,$=id=>document.getElementById(id);
let EN=false;const T=(z,e)=>EN?e:z;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store={get(k){try{return localStorage.getItem('calbench-'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('calbench-'+k,v)}catch(e){}}};
const NUM=['','一','二','三','四','五','六','七','八','九','十','十一','十二'];
const cn=n=>{if(n<=10)return NUM[n]||'〇';if(n<20)return '十'+(n%10?NUM[n%10]:'');if(n<100)return NUM[Math.floor(n/10)]+'十'+(n%10?NUM[n%10]:'');const r=n%100;return NUM[Math.floor(n/100)]+'百'+(r?(r<10?'零':'')+(r<20&&r>=10?'一':'')+cn(r):'')};
const dayName=n=>n<=10?'初'+NUM[n]:n<20?'十'+NUM[n-10]:n===20?'二十':n<30?'廿'+NUM[n-20]:n===30?'三十':'三十一';
const TERMS=['冬至','小寒','大寒','立春','雨水','驚蟄','春分','清明','穀雨','立夏','小滿','芒種','夏至','小暑','大暑','立秋','處暑','白露','秋分','寒露','霜降','立冬','小雪','大雪'];
const TEN=['Winter solstice','Lesser cold','Greater cold','Start of spring','Rain water','Insects stir','Spring equinox','Clear bright','Grain rain','Start of summer','Lesser fullness','Grain in ear','Summer solstice','Lesser heat','Greater heat','Start of autumn','End of heat','White dew','Autumn equinox','Cold dew','Frost descends','Start of winter','Lesser snow','Greater snow'];
const SP='jiǎ yǐ bǐng dīng wù jǐ gēng xīn rén guǐ'.split(' '),BP='zǐ chǒu yín mǎo chén sì wǔ wèi shēn yǒu xū hài'.split(' ');
const py=i=>SP[mod(i,10)]+BP[mod(i,12)],WD=()=>T('日一二三四五六'.split(''),['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']);
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const ys=y=>EN?(y<=0?(1-y)+' BC':'AD '+y):(y<=0?'前'+(1-y):''+y),yl=y=>EN?ys(y):(y<=0?'公元前'+(1-y)+'年':'公元'+y+'年');
const ds=j=>{const c=civil(j);return EN?`${c.d} ${MON[c.m-1]} ${ys(c.y)}`:`${yl(c.y)}${c.m}月${c.d}日`};
const parseYear=s=>{s=String(s).trim().replace(/\s/g,'');let m;if(m=s.match(/^(?:公元)?前(\d+)年?$/)||s.match(/^(\d+)bce?$/i)||s.match(/^bce?(\d+)$/i))return 1-+m[1];if(m=s.match(/^(?:公元|ad)?(\d+)(?:年|ad|ce)?$/i))return +m[1];if(m=s.match(/^-(\d+)$/))return -+m[1];return null};
let D,CAL={},REG=[],REGM={},MD=new Map(),EC=new Map();

/* ---------- data ---------- */
function unpack(d){
  const i16=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Int16Array(u.buffer)};
  const poly=(c,x)=>c.reduce((a,b)=>a*x+b,0);
  const a=i16(d.nm.d),nm=new Float64Array(a.length);for(let i=0;i<a.length;i++)nm[i]=poly(d.nm.c,i)+a[i]*d.nm.k;
  const b=i16(d.st.d),st=new Float64Array(b.length);for(let i=0;i<b.length;i++)st[i]=poly(d.st.c[i%24],(i-44400)/44400)+b[i]*d.st.k;
  C.setSky({nm,st,st0:d.st.y0});
  let k=0;for(const e of d.ec){k+=e[0];EC.set(k,e.slice(1))}
}
/* which calendar a regime used in a year */
const until=(...a)=>y=>{for(let i=0;i<a.length;i+=2)if(y<=a[i])return a[i+1];return null};
const sixteen=()=>'jingchu';
const USE={秦:()=>'zhuanxuh',楚:()=>'zhuanxuh',西漢:until(-104,'zhuanxuh',30,'santong'),新:()=>'santong',東漢:until(84,'santong',220,'sifen'),曹魏:until(236,'sifen',300,'jingchu'),蜀漢:()=>'sifen',孫吳:until(222,'sifen',300,'qianxiang'),西晉:sixteen,東晉:sixteen,漢趙:sixteen,前趙:sixteen,後趙:sixteen,成漢:sixteen,前涼:sixteen,冉魏:sixteen,代:sixteen,前秦:sixteen,前燕:sixteen,後燕:sixteen,西燕:sixteen,後秦:()=>'sanji',西秦:sixteen,後涼:sixteen,翟魏:sixteen,南涼:sixteen,北涼:until(411,'jingchu',500,'yuanshi'),南燕:sixteen,西涼:sixteen,桓楚:sixteen,胡夏:sixteen,北燕:sixteen,
劉宋:until(444,'jingchu',600,'yuanjia'),南齊:()=>'yuanjia',南梁:until(509,'yuanjia',600,'daming'),陳:()=>'daming',北魏:until(451,'jingchu',522,'yuanshi',600,'zhengguang'),東魏:until(539,'zhengguang',600,'xinghe'),西魏:()=>'zhengguang',北齊:until(550,'xinghe',600,'tianbao'),北周:until(558,'zhengguang',565,null,578,'tianhe',600,'daxiang'),隋:until(583,'daxiang',596,'kaihuang',620,'daye'),
唐:until(618,'daye',664,'wuyin',728,'linde',761,'dayan',783,'wuji',806,'zhengyuan',821,null,892,'xuanming',910,'chongxuan'),武周:()=>'linde',後梁:()=>'chongxuan',後唐:()=>'chongxuan',後晉:()=>'chongxuan',後漢:()=>'chongxuan',後周:until(955,'chongxuan',970,'qintian'),
北宋:until(963,'qintian',982,'yingtian',1000,'qianyuan',1023,'yitian',1064,'chongtian',1067,'mingtian',1074,'chongtian',1093,'fengyuan',1102,'guantian',1105,'zhantian',1130,'jiyuan'),南宋:until(1135,'jiyuan',1167,'tongyuan',1176,'qiandao',1190,'chunxi',1198,'huiyuan',1207,null,1251,'kaixi',1252,'chunyou',1270,'huitian',1276,'chengtian'),金:y=>y>=1182?'cxdaming':null,蒙古:y=>y>=1182?'cxdaming':null,元:until(1280,'cxdaming',1400,'shoushi'),明:()=>'datong',南明:()=>'datong',明鄭:()=>'datong',後金:()=>'datong',清:until(1644,'datong'),
v_sz:()=>'sky',v_yin:()=>'yin',v_zx:()=>'zhuanxu'};
const VIRT=[
 {id:'v_sz',zh:'商周（實際天象，建寅）',en:'Shāng–Zhōu (actual sky, first month 寅)',a:-1400,b:-722},
 {id:'v_cq',zh:'魯國春秋曆（復原）',en:'Spring and Autumn, Lǔ (reconstruction)',a:-721,b:-479},
 {id:'v_yin',zh:'戰國（殷曆）',en:'Warring States (Yīn calendar)',a:-478,b:-221},
 {id:'v_zx',zh:'秦國（顓頊曆）',en:'State of Qín (Zhuānxū calendar)',a:-305,b:-220},
 {id:'v_tp',zh:'太平天國（天曆）',en:'Tàipíng (Heavenly calendar)',a:1852,b:1868},
 {id:'v_now',zh:'民國以來（農曆）',en:'Since 1912 (agricultural calendar)',a:1912,b:2200}];
function modelOf(p,key){if(key&&MD.has(key))return MD.get(key);const m={md:C.model(p),ca:new Map()};if(key)MD.set(key,m);return m}
const calYear=(id,y,p)=>{const m=modelOf(p||CAL[id].p,p?null:id);return C.year(m.md,y,m.ca)};
function regYear(id,y){
  const r=REGM[id];if(!r)return null;
  if(id==='v_sz'||id==='v_yin'||id==='v_zx'){if(y<r.a||y>r.b)return null;return {ms:calYear({v_sz:'sky',v_yin:'yin',v_zx:'zhuanxu'}[id],y).map(m=>({...m}))}}
  if(id==='v_now'){if(y<r.a||y>r.b)return null;const k=y<1929?'now116':'now120',p=Object.assign({},CAL.sky.p,{lon:y<1929?116.39:120});return {ms:C.year(modelOf(p,k).md,y,modelOf(p,k).ca).map(m=>({...m}))}}
  if(id==='v_tp'){if(y<r.a||y>r.b)return null;let f=jdn(1852,2,3)+(y-1852)*366;return {dz:1,ms:Array.from({length:12},(_,i)=>{const n=i%2?30:31,m={f,n,mo:i+1,leap:0,b:mod(i+2,12)};f+=n;return m})}}
  const rec=r.m.get(y);if(!rec)return null;const ms=[];
  for(const q of rec){let f=q[1],c=0;for(let i=0;i<q[2].length;i++){const n=q[2].charCodeAt(i)-87;let mo,lp=0;
      if(q[5]){mo=q[5][i];if(mo<0){lp=1;mo=-mo}if(q[6])f=q[6][i]}else if(i===q[4]){lp=1;mo=c}else{c=i?c%12+1:q[3];mo=c}
      if(!ms.some(m=>m.f===f))ms.push({f,n,mo,leap:lp});f+=n}}
  ms.sort((a,b)=>a.f-b.f);return {ms}}
function jianOf(id,y){if(id==='新'||(id==='曹魏'&&y>=237&&y<=239))return 1;return 2}
function branchOf(id,y,m){if(m.b!=null)return m.b;if(m.mo===21)return 1;if(m.mo===22)return 2;if(m.mo>=30)return mod(m.mo-30,12);if(id==='武周'||(id==='唐'&&y===689&&0))return m.mo===1?0:mod(m.mo+1,12);if(id==='v_cq')return null;return mod(m.mo+jianOf(id,y)-1,12)}
function mname(m,id,y){
  if(m.mo===21)return T('臘月','Làyuè 臘');if(m.mo===22)return T('一月','Yīyuè 一');
  if(m.mo>=30)return T('建'+C.BRANCH[m.mo-30]+'月','Month '+C.BRANCH[m.mo-30]);
  if(m.leap&&(id==='v_cq'||id==='v_yin'||['zhou','lu','yin','xia','huangdi'].includes(id)))return T('閏月','Leap month');
  if(m.leap&&m.mo===9&&y<=-103&&['秦','西漢','楚','v_zx','zhuanxu','zhuanxuh'].includes(id))return T('後九月','Later month 9');
  return EN?(m.leap?'Leap ':'Month ')+m.mo:(m.leap?'閏':'')+(m.mo===1?'正':NUM[m.mo])+'月'}
/* ---------- reign names ---------- */
const rn=(id)=>REGM[id]?REGM[id].zh.replace(/（.*/,''):id,short=id=>id==='新'?'新':rn(id).replace(/^[東西南北前後](?=[漢晉齊魏周宋遼梁唐燕趙秦涼蜀])/,'');
const eraFull=e=>e[2]&&e[2]!=='（無年號）'?e[1]+e[2]:e[1];
function eraYear(n){return n===1?'元年':cn(n)+'年'}
const eraN=(e,y)=>e[0]==='唐'&&e[1]==='肅宗'&&e[2]==='（無年號）'?1:y-e[5];
function erasIn(id,a,b){const o=[];for(const e of D.era){if(e[0]!==id||e[4]<a||e[3]>b)continue;o.push(e)}return o}
function kingsAt(list,y){return D.kings[list].filter(k=>y>=k[1]&&y<=k[2]).map(k=>k[0]+eraYear(y-k[1]+1))}
function yearTitle(id,y,ms){
  if(id==='v_sz'){const o=[];if(y<-840){const a=kingsAt('project',y).map(s=>/至|、/.test(s)?s.replace(/(元|[一二三四五六七八九十]+)年$/,'時期'):s);return a.join(' ')||T('商','Shāng')}return kingsAt('zhou',y).join(' ')}
  if(id==='v_cq')return [...kingsAt('zhou',y),...kingsAt('lu',y)].join(' ');
  if(id==='v_yin')return [...kingsAt('zhou',y),...kingsAt('lu',y)].join(' ')||kingsAt('qin',y).join(' ');
  if(id==='v_zx')return kingsAt('qin',y).join(' ');
  if(id==='v_tp')return '太平天國'+gz(y-4)+eraYear(y-1850);
  if(id==='v_now')return y<1950?'中華民國'+eraYear(y-1911):yl(y);
  const es=erasIn(id,ms[0].f,ms[ms.length-1].f+ms[ms.length-1].n-1),seen=new Set(),o=[];let last='';
  for(const e of es){const n=eraN(e,y);if(n<1)continue;const full=eraFull(e),k=e[1]===last&&e[2]&&e[2]!=='（無年號）'?e[2]:full;if(seen.has(full+n))continue;seen.add(full+n);o.push((o.length?'':short(id))+k+eraYear(n));last=e[1]}
  return o.join(' ')||rn(id)}
function regsAt(y){return REG.filter(r=>r.a!=null?y>=r.a&&y<=r.b:r.m.has(y))}
function dateIn(id,j){ // month and day of civil day j in a regime
  const y0=civil(j).y;for(const y of [y0,y0+1,y0-1]){const r=regYear(id,y);if(!r)continue;for(const m of r.ms)if(j>=m.f&&j<m.f+m.n)return {y,m,d:j-m.f+1,r}}return null}
function dateText(id,j){const q=dateIn(id,j);if(!q)return '';let t='';const e=D.era.filter(e=>e[0]===id&&j>=e[3]&&j<=e[4]).map(e=>eraFull(e)+eraYear(eraN(e,q.y))).filter(s=>!/undefined/.test(s));
  if(id[0]==='v')t=yearTitle(id,q.y,q.r.ms);else t=short(id)+(e[0]||'');return t+(EN?', '+mname(q.m,id,q.y).toLowerCase()+', day '+q.d:mname(q.m,id,q.y)+dayName(q.d))}

/* ---------- almanac table ---------- */
function termsFor(a,b,md){const o=[],y0=civil(a).y;for(let y=y0-1;y<=y0+2;y++)for(let n=0;n<24;n++){const t=md.term(y,n),d=md.day(t);if(d>=a&&d<b)o.push({n,d,t})}return o}
const SWAP={4:5,5:4,7:8,8:7},HANT=(n,o)=>o.han&&SWAP[n]!=null?SWAP[n]:n;
const SKY0=()=>modelOf(CAL.sky.p,'sky').md;
function monthGZ(ms,o){const yg=mod(o.y-4,60),b=ms.map(m=>branchOf(o.id,o.y,m));if(b.some(x=>x==null))return ms.map(()=>'');const base=yg%5*12+2,z=ms.findIndex((m,i)=>b[i]===2&&!m.leap);
  if(z<0)return b.map(x=>gz(base+mod(x-2,12)));const step=ms.map(()=>0);for(let i=z+1;i<ms.length;i++)step[i]=step[i-1]+(ms[i].leap?0:mod(b[i]-b[i-1],12));for(let i=z-1;i>=0;i--)step[i]=step[i+1]-(ms[i+1].leap?0:mod(b[i+1]-b[i],12));return step.map(x=>gz(base+x))}
function almanac(ms,o){ // o:{id,y,dz,md,sel,ref,tz,nm}
  const a=ms[0].f,b=ms[ms.length-1].f+ms[ms.length-1].n,tz=o.tz??112.45/360,md=o.md||SKY0(),max=Math.max(30,...ms.map(m=>m.n));
  const te=new Map();for(const t of termsFor(a,b,md))(te.get(t.d)||te.set(t.d,[]).get(t.d)).push(t);
  const ph=new Map();for(let k=C.lower(C.Sky.nm,a-2);C.Sky.nm[k]<b+1;k++){const t=C.Sky.nm[k]+.5+tz;ph.set(Math.floor(t),['',t%1,k]);const f=t+14.765+.0;ph.set('f'+Math.floor(fullMoon(k)+.5+tz),['f',(fullMoon(k)+.5+tz)%1])}
  let h='<table class="alm"><thead><tr><th class="m">'+T('月','Month')+'</th>';for(let i=1;i<=max;i++)h+=`<th>${EN?i:(i<=10?'初'+NUM[i]:i<20?'十'+NUM[i-10]:i===20?'二十':i<30?'廿'+NUM[i-20]:i===30?'三十':'卅一')}</th>`;h+=`<th class="q">${T('節氣與日食','Solar terms, eclipses')}</th></tr></thead><tbody>`;
  const mgz=monthGZ(ms,o);ms.forEach((m,i)=>{const mg=mgz[i];
    const df=o.ref&&!o.ref.has(m.f);let q=[];h+=`<tr class="${df?'df':''}"><th class="m" scope="row"><b>${esc(mname(m,o.id,o.y))}</b><span>${mg} ${m.n>30?T('大','31'):m.n===30?T('大','30'):T('小','29')}</span></th>`;
    for(let d=0;d<max;d++){if(d>=m.n){h+='<td></td>';continue}const j=m.f+d,c=civil(j),g=gz(gzOfDay(j)+(o.dz||0)),t=te.get(j),p=ph.get(j),f=ph.get('f'+j);
      if(t)for(const x of t)q.push(`${gz(gzOfDay(j)+(o.dz||0))} ${T(TERMS[HANT(x.n,o)],TEN[HANT(x.n,o)])}`);if(p&&EC.has(p[2])){const e=EC.get(p[2]),mx=Math.max(...e);if(mx>=5)q.push(`<b class="red">${g} ${T('日食','Solar eclipse')} ${(mx/100).toFixed(2)}</b>`)}
      h+=`<td class="${d?'':'s '}${t?'z ':''}${j===o.sel?'on':''}"><button data-j="${j}" aria-label="${ds(j)}"><span class="gz">${g[0]}<br>${g[1]}</span><span class="d${c.d===1?' j':''}">${c.d===1?'('+c.m+')':c.d}</span>${p?`<i style="left:${(p[1]*100).toFixed(0)}%"></i>`:''}${f?`<i class="f" style="left:${(f[1]*100).toFixed(0)}%"></i>`:''}</button></td>`}
    h+=`<td class="q">${q.join('<br>')}</td></tr>`});
  return h+'</tbody></table>'}
/* full moon after new moon k: mean position corrected with the neighbouring new moons and the Moon's and Sun's anomaly (a few hours at worst) */
function fullMoon(k){const a=C.Sky.nm[k],T=(a-2451545)/36525,r=Math.PI/180,kk=(a+14.765-2451550.09766)/29.530588861,K=Math.round(kk-.5)+.5,t=K/1236.85;
  const Mm=(201.5643+385.81693528*K+.0107582*t*t)*r,Ms=(2.5534+29.1053567*K)*r,F=(160.7108+390.67050284*K-.0016118*t*t)*r;
  const jde=2451550.09766+29.530588861*K+.00015437*t*t-.40614*Math.sin(Mm)+.17302*Math.sin(Ms)+.01614*Math.sin(2*Mm)+.01043*Math.sin(2*F)+.00734*Math.sin(Mm-Ms)-.00515*Math.sin(Mm+Ms);
  const y=2000+T*100,u=(y-1820)/100,dT=y>1600?60:(-20+32*u*u);return jde-dT/86400}
const KEY=()=>T('紅字：每月初一。<u>紅線</u>：當日有節氣。<i></i>實際合朔<i class="f"></i>實際望，橫向位置就是當天的時刻。點任何一天看詳情。','Red: first day of the month. <u>Underlined</u>: a solar term falls on this day. <i></i>actual new moon<i class="f"></i>actual full moon; the position across the cell is the time of day. Select a day for details.');

/* ---------- year view ---------- */
const S={view:'year',y:-103,reg:'西漢',j:null,b:{id:'santong',y:-103,o:{},v:'西漢'},f:null,c:{y:-573,on:null},ef:'all'};
function pickReg(y,keep){const l=regsAt(y);if(!l.length)return null;if(l.some(r=>r.id===keep))return keep;const pri=['西漢','東漢','曹魏','西晉','東晉','劉宋','南齊','南梁','陳','隋','唐','後梁','後唐','後晉','後漢','後周','北宋','南宋','元','明','清','v_now','秦','v_cq','v_yin','v_sz'];for(const p of pri)if(l.some(r=>r.id===p))return p;return l[0].id}
function bookPage(y,id){for(const [v,a,b,off,k] of D.seg)if(y>=a&&y<=b){if(v==='秦漢'&&id&&!['秦','西漢','新','東漢','楚'].includes(id))continue;return `《中華通曆·${v}》${y-off+k}頁`}
  const L={曹魏:['魏晉南北朝上',211,220,265],蜀漢:['魏晉南北朝上',166,221,263],孫吳:['魏晉南北朝上',124,222,280],西晉:['魏晉南北朝上',106,265,316],東晉:['魏晉南北朝上',106,317,420],後秦:['魏晉南北朝上',69,384,417],北涼:['魏晉南北朝上',48,397,439],隋:['隋唐五代',572,581,617],唐:['隋唐五代',571,618,906],武周:['隋唐五代',571,690,704],後梁:['隋唐五代',570,907,923],後唐:['隋唐五代',570,923,936],後晉:['隋唐五代',570,936,946],後漢:['隋唐五代',570,947,950],後周:['隋唐五代',570,951,960],北宋:['宋遼金元上',951,960,1126],南宋:['宋遼金元上',950,1127,1279],遼:['宋遼金元上',576,907,1125],明:['明清',1359,1368,1644],南明:['明清',1358,1645,1661],後金:['明清',1311,1616,1643],清:['明清',1309,1644,1911],v_tp:['明清',1246,1851,1868]}[id];
  if(L&&y>=L[2]&&y<=L[3])return `《中華通曆·${L[0]}》${y-L[1]-7}頁`;if(id==='v_now'){if(y<=1949)return `《中華通曆·近現代》${y-1809-7}頁`;if(y<=2100)return `《中華通曆·近現代》${y-1806-7}頁`}return ''}
function drawYear(){
  const y=S.y,id=S.reg=pickReg(y,S.reg);$('yi').value=ys(y);
  if(!id){$('yt').textContent=yl(y);$('ys').textContent=T('這一年沒有資料。範圍是前1401年至2200年。','No data for this year. The range is 1401 BC to AD 2200.');$('yr').innerHTML=$('ytab').innerHTML=$('yday').innerHTML='';return}
  const r=regYear(id,y),ms=r.ms,u=USE[id]&&USE[id](y),cal=u&&CAL[u];
  $('yt').textContent=yearTitle(id,y,ms);
  const end=ms[ms.length-1],bits=[gz(y-4)+(EN?' ('+py(y-4)+')':''),`${ds(ms[0].f)} – ${ds(end.f+end.n-1)}`];
  const pg=bookPage(y,id);if(pg)bits.push(pg);
  $('ys').innerHTML=bits.map(esc).join(EN?'; ':'　')+(cal&&u!=='sky'?`　<a href="#bench" id="tob">${T('用'+cal.zh+'推演','Recompute with the '+cal.en+' calendar')}</a>`:'');
  if($('tob'))$('tob').onclick=()=>{S.b={id:u,y,o:(id==='新'?{jian:1}:{}),v:id}};
  if(id==='v_sz'&&y<-840){$('ys').innerHTML+=`<br>${T('王年據夏商周斷代工程；《通曆》作','Reigns follow the Xia–Shang–Zhou Project; the book has ')}${esc(kingsAt('tongli',y).join(' '))}${T('','.')}`}
  $('yr').innerHTML=regsAt(y).map(q=>`<button data-r="${esc(q.id)}" aria-pressed="${q.id===id}">${esc(EN?q.en:q.zh)}</button>`).join('');
  const md=cal?modelOf(CAL[u].p,u).md:SKY0();if(S.j==null||S.j<ms[0].f||S.j>=end.f+end.n)S.j=ms[0].f;
  $('ytab').innerHTML=almanac(ms,{id,y,dz:r.dz,han:u==='santong',md:id==='v_now'?modelOf(null,y<1929?'now116':'now120').md:md,sel:S.j,tz:id==='v_now'||y>=1645?(y<1929?116.4:120)/360:null});$('ykey').innerHTML=KEY();drawDay()}
function drawDay(){
  const j=S.j,g=gzOfDay(j),c=civil(j),tz=112.45/360,k=C.lower(C.Sky.nm,j+.5-tz)-1,age=j+.5-(C.Sky.nm[k]+.5+tz),r=regYear(S.reg,S.y),dz=r&&r.dz||0;
  const other=regsAt(c.y).concat(regsAt(c.y+1)).filter((q,i,a)=>q.id!==S.reg&&a.findIndex(x=>x.id===q.id)===i).map(q=>[q,dateText(q.id,j)]).filter(x=>x[1]);
  const alt=c.g?civil(j,'J'):civil(j,'G');
  $('yday').innerHTML=`<div class="day"><div class="big">${gz(g+dz)}</div><div><h3 style="margin-top:0">${esc(dateText(S.reg,j))}</h3><dl><dt>${T('公曆','Western date')}</dt><dd>${ds(j)} ${T('星期','')}${WD()[mod(j+1,7)]}${T(c.g?'（格里曆）':'（儒略曆）',c.g?' (Gregorian)':' (Julian)')}</dd>
  <dt>${c.g?T('儒略曆','Julian calendar'):T('格里曆逆推','Proleptic Gregorian')}</dt><dd>${EN?`${alt.d} ${MON[alt.m-1]} ${ys(alt.y)}`:`${yl(alt.y)}${alt.m}月${alt.d}日`}</dd>
  <dt>${T('干支','Sexagenary day')}</dt><dd>${gz(g+dz)} ${py(g+dz)}${EN?', no. ':'，第'}${mod(g+dz,60)+1}${T('','')}</dd><dt>${T('儒略日','Julian day number')}</dt><dd>${j}</dd><dt>${T('正午月齡','Moon’s age at noon')}</dt><dd>${age.toFixed(1)} ${T('日（現代推算）','days (modern computation)')}</dd></dl>
  ${other.length?`<p class="small dim" style="margin:12px 0 0">${T('同一天，別處怎麼寫','The same day elsewhere')}</p><ul class="same">${other.map(([q,t])=>`<li><button data-go="${esc(q.id)}">${esc(t)}</button></li>`).join('')}</ul>`:''}</div></div>`}
function stepYear(d){let y=S.y+d;if(y<-1400)y=-1400;if(y>2200)y=2200;S.y=y;S.j=null;drawYear()}

/* ---------- bench ---------- */
const optCal=(sel,skip)=>{const G=[['sky',T('現代','Modern')],['huangdi',T('先秦至漢','To the Hàn')],['qianxiang',T('魏晉南北朝','Wèi to Suí')],['kaihuang',T('隋唐五代','Suí, Táng, Five Dynasties')],['yingtian',T('宋金元明','Sòng to Míng')]];let h='',open=0;for(const c of D.cals){const g=G.find(x=>x[0]===c.id);if(g){h+=(open?'</optgroup>':'')+`<optgroup label="${g[1]}">`;open=1}h+=`<option value="${c.id}"${c.id===sel?' selected':''}>${EN?c.en+' '+c.zh:c.zh}</option>`}return h+'</optgroup>'};
const benchP=()=>Object.assign({},CAL[S.b.id].p,S.b.o);
const changed=()=>Object.keys(S.b.o).filter(k=>S.b.o[k]!==(CAL[S.b.id].p[k]??({dw:0,dm:0,shift:0,dayStart:0,jin:null,naming:'own'})[k]));
const sel=(id,v,o)=>`<select id="${id}">${o.map(([a,b])=>`<option value="${a}"${String(a)===String(v)?' selected':''}>${b}</option>`).join('')}</select>`;
function drawCtl(){
  const c=CAL[S.b.id],p=benchP(),row=(z,e,h)=>`<label><span>${T(z,e)}</span>${h}</label>`,rng=(id,v,a,b,s)=>`<input type="range" id="${id}" min="${a}" max="${b}" step="${s}" value="${v}">`,fr=q=>q?`${q[0]}/${q[1]}`:'';
  const shu=[['mean',T('平朔','Mean new moon')]];if(c.p.eq&&!c.borrowed)shu.push(['table',T('定朔（本曆表）','True, this calendar’s own tables')]);shu.push(['ss',T('定朔（借授時三差）','True, Shòushí equations')],['modern',T('現代推算','Modern computation')]);
  const sv=p.shuo==='table'?(p.eq==='shoushi'&&(c.borrowed||!['shoushi','datong'].includes(c.id))?'ss':'table'):p.shuo;
  $('ctl').innerHTML=row('曆法','Calendar',`<select id="k-id">${optCal(S.b.id)}</select>`)+`<p class="small dim" style="margin:0">${EN?esc(c.useEn)+(c.by?'. By '+esc(c.by):''):(c.by?esc(c.by)+'。':'')+esc(c.use)}${c.borrowed?T('。朔差表未輸入，借用授時曆的算式。','. Its own lunar tables are not entered; the Shòushí equations stand in.'):''}</p>
  ${row('歲實（日）'+(p.Yq&&S.b.o.Y==null&&p.shuo!=='modern'?' = '+fr(c.p.Yq):''),'Year length, days'+(p.Yq&&S.b.o.Y==null&&p.shuo!=='modern'?' = '+fr(c.p.Yq):''),`<input id="k-Y" inputmode="decimal" value="${+p.Y.toFixed(7)}">`)}
  ${row('朔策（日）'+(p.Mq&&S.b.o.M==null&&p.shuo!=='modern'?' = '+fr(c.p.Mq):''),'Month length, days'+(p.Mq&&S.b.o.M==null&&p.shuo!=='modern'?' = '+fr(c.p.Mq):''),`<input id="k-M" inputmode="decimal" value="${+p.M.toFixed(7)}">`)}
  ${row(`冬至移動：<b id="l-dw">${(p.dw||0).toFixed(2)}</b> 日`,`Move the solstice: <b id="l-dw">${(p.dw||0).toFixed(2)}</b> days`,rng('k-dw',p.dw||0,-15,15,.05))}
  ${row(`合朔移動：<b id="l-dm">${(p.dm||0).toFixed(2)}</b> 日`,`Move the new moon: <b id="l-dm">${(p.dm||0).toFixed(2)}</b> days`,rng('k-dm',p.dm||0,-2,2,.01))}
  <div class="two">${row('歲首','First month',sel('k-jian',p.jian,[[0,T('建子','子 (solstice)')],[1,T('建丑','丑')],[2,T('建寅','寅')],[11,T('建亥','亥')],[10,T('建戌','戌')]]))}${row('月序','Month numbers',sel('k-naming',p.naming||'own',[['own',T('自歲首起正月','First month = 1')],['xia',T('仍用夏正','Keep the 寅 count')]]))}</div>
  ${row('置閏','Leap month',sel('k-leap',p.leap,[['zq',T('無中氣之月置閏','Month without a major term')],['end',T('歲終置閏','At the end of the year')]]))}
  <div class="two">${row('朔','New moon',sel('k-shuo',sv,shu))}${row('氣','Solar terms',sel('k-qi',p.qi,[['mean',T('平氣','Mean')],['modernMean',T('實測冬至平分','Real solstice, even')],['true',T('定氣（現代）','True (modern)')]]))}</div>
  ${row(`進朔：<b id="l-jin">${p.jin?p.jin.toFixed(2):T('不用','off')}</b>`,`Push the first day on if the moon is later than <b id="l-jin">${p.jin?p.jin.toFixed(2):'off'}</b>`,rng('k-jin',p.jin||1,.5,1,.01))}
  ${row(`月首後移：<b id="l-shift">${(p.shift||0).toFixed(1)}</b> 日（朏為月首約 1.5）`,`Start the month later by <b id="l-shift">${(p.shift||0).toFixed(1)}</b> days (first crescent ≈ 1.5)`,rng('k-shift',p.shift||0,0,3,.1))}
  <div class="two">${row('日界','Day begins',sel('k-dayStart',p.dayStart||0,[[0,T('夜半','Midnight')],[.25,T('平旦','Dawn (6:00)')],[.5,T('日中','Noon')],[-.25,T('前日昏時','Dusk before')]]))}${row('經度（現代項）','Longitude (modern)',`<input id="k-lon" inputmode="decimal" value="${p.lon??112.45}">`)}</div>
  <button id="k-reset"${changed().length?'':' disabled'}>${T('還原本曆','Restore this calendar')}</button>`;
}
function bindCtl(){
  $('ctl').addEventListener('input',e=>{const k=e.target.id.slice(2);if(['dw','dm','jin','shift'].includes(k)){let v=+e.target.value;if(k==='jin')v=v>=1?null:v;S.b.o[k]=v;const l=$('l-'+k);if(l)l.textContent=k==='jin'?(v?v.toFixed(2):T('不用','off')):v.toFixed(k==='shift'?1:2);$('k-reset').disabled=false;clearTimeout(bindCtl.t);bindCtl.t=setTimeout(()=>drawBench(1),60)}});
  $('ctl').addEventListener('change',e=>{const k=e.target.id.slice(2),v=e.target.value;if(['dw','dm','jin','shift'].includes(k))return;
    if(k==='id'){S.b.id=v;S.b.o={};const u=defaultYear(v);if(u&&!(S.b.y>=u[0]&&S.b.y<=u[1])){S.b.y=u[2];S.b.v=u[3]}}
    else if(k==='shuo'){const c=CAL[S.b.id];if(v==='ss')Object.assign(S.b.o,{shuo:'table',eq:'shoushi',A:27.5546,a0:c.p.eq==='shoushi'?c.p.a0:D.ap[c.id]});else{delete S.b.o.eq;delete S.b.o.A;delete S.b.o.a0;S.b.o.shuo=v}}
    else if(k==='jian'||k==='dayStart')S.b.o[k]=+v;else if(k==='Y'||k==='M'||k==='lon'){const n=evalNum(v);if(n==null||(k==='Y'&&(n<300||n>430))||(k==='M'&&(n<25||n>35))||(k==='lon'&&Math.abs(n)>180)){say(T('這個數值用不了。歲實請在300到430之間，朔策在25到35之間，也可以寫成分數，例如 1461/4。','That value will not work. Year length: 300 to 430; month length: 25 to 35. Fractions such as 1461/4 are fine.'));drawCtl();return}S.b.o[k]=n}else S.b.o[k]=v;
    say('');drawBench()});
  $('ctl').addEventListener('click',e=>{if(e.target.id==='k-reset'){S.b.o={};drawBench()}})}
const evalNum=s=>{const m=String(s).trim().match(/^(-?[\d.]+)(?:\s*\/\s*([\d.]+))?$/);if(!m)return null;const v=m[2]?+m[1]/+m[2]:+m[1];return isFinite(v)?v:null};
function defaultYear(id){for(const r of Object.keys(USE)){const R=REGM[r];if(!R)continue;const L=R.a!=null?[R.a,R.b]:[...R.m.keys()].sort((a,b)=>a-b);const ysx=R.a!=null?Array.from({length:R.b-R.a+1},(_,i)=>R.a+i):L;const u=ysx.filter(y=>USE[r](y)===id);if(u.length&&id!=='sky'&&id!=='jingchu')return [u[0],u[u.length-1],u[Math.min(2,u.length-1)],r];if(u.length&&id==='jingchu'&&r==='西晉')return [u[0],u[u.length-1],u[2],r]}if(id==='sky')return [-1400,2200,-1045,'v_sz'];return [-480,-221,-374,'v_yin']}
function drawBench(light){
  const p=benchP(),y=S.b.y,c=CAL[S.b.id],ch=changed();if(!light)drawCtl();$('bi').value=ys(y);
  const L=regsAt(y);if(!L.some(r=>r.id===S.b.v)&&S.b.v!=='sky')S.b.v=pickReg(y,S.b.v)||'sky';
  $('bv').innerHTML=L.map(r=>`<option value="${esc(r.id)}"${r.id===S.b.v?' selected':''}>${esc(EN?r.en:r.zh)}</option>`).join('')+`<option value="sky"${S.b.v==='sky'?' selected':''}>${T('實際天象','The actual sky')}</option>`;
  const bm=modelOf(p);let ms;try{ms=C.year(bm.md,y,bm.ca)}catch(e){ms=null}
  $('bt').textContent=(ch.length?T('改過的','Modified '):'')+(EN?c.en:c.zh)+T('推得','')+' '+yl(y)+(EN?'':'　'+gz(y-4));
  if(!ms||!ms.length||ms.some(m=>!(m.n>0&&m.n<60))){$('bs').innerHTML='';$('btab').innerHTML=`<p>${T('這組參數排不出這一年。請把數值調近一些，或按「還原本曆」。','These settings do not produce a year here. Move the values closer or restore the calendar.')}</p>`;return}
  const R=S.b.v==='sky'?{ms:calYear('sky',y,Object.assign({},CAL.sky.p,{jian:p.jian}))}:regYear(S.b.v,y);const near=[y-1,y,y+1].flatMap(q=>{const r=S.b.v==='sky'?{ms:calYear('sky',q)}:regYear(S.b.v,q);return r?r.ms:[]}),ref=new Set(near.map(m=>m.f)),ok=ms.filter(m=>ref.has(m.f)).length;
  const lp=ms.find(m=>m.leap),rl=R&&R.ms.find(m=>m.leap),skyset=new Set([y-1,y,y+1].flatMap(q=>calYear('sky',q)).map(m=>m.f)),sk=ms.filter(m=>skyset.has(m.f)).length;
  $('bs').innerHTML=[[`${ok}/${ms.length}`,T('個月朔日與對照相同','months begin on the same day')],[lp?mname(lp,S.b.id,y):T('無閏','no leap'),T('推得的閏月','leap month here')],[rl?mname(rl,S.b.v,y):T('無閏','no leap'),T('對照的閏月','leap month there')],[`${sk}/${ms.length}`,T('個月合實際合朔','match the real new moon')]].map(([a,b])=>`<div><b>${esc(a)}</b>${b}</div>`).join('');
  $('btab').innerHTML=almanac(ms,{id:S.b.id,y,md:bm.md,ref,sel:null,han:S.b.id==='santong'});drawSteps(p,y,c,ch,bm,ms);clearTimeout(drawBench.t);drawBench.t=setTimeout(()=>drawDrift(p,c,bm,y),light?120:0);
  const rr=$('rr');if(rr.dataset.l!==String(EN)+REG.length){rr.innerHTML=REG.map(r=>`<option value="${esc(r.id)}">${esc(EN?r.en:r.zh)}</option>`).join('');rr.dataset.l=String(EN)+REG.length}if(!light&&S.b.v!=='sky'){rr.value=S.b.v;setRange()}$('rs').innerHTML=''}
function setRange(){const r=REGM[$('rr').value];if(!r)return;const l=r.a!=null?[r.a,r.b]:[Math.min(...r.m.keys()),Math.max(...r.m.keys())];let u=[];for(let y=l[0];y<=l[1];y++)if(USE[r.id]&&USE[r.id](y)===S.b.id)u.push(y);if(!u.length)u=l;$('ra').value=ys(u[0]);$('rb').value=ys(u[u.length-1])}
function bigFloor(a,b){let q=a/b;if(a<0n&&q*b!==a)q-=1n;return q}
function drawSteps(p,y,c,ch,bm,ms){
  const md=bm.md,o=[],w=md.wOf(y),k=C.ziMonth(md,y),m=md.conj(k),f=(t,n=4)=>{const d=Math.floor(t+1e-7);return gz(gzOfDay(d))+T('日','')+' '+(t-d<0?0:t-d).toFixed(n).slice(1)};
  const frac=t=>{const d=Math.floor(t+1e-7),h=(t-d)*24;return `${String(Math.floor(h+1e-6)).padStart(2,'0')}:${String(Math.floor((h%1)*60+1e-6)).padStart(2,'0')}`};
  const plain=!ch.some(x=>['Y','M','dw','dm'].includes(x))&&p.shuo!=='modern'&&p.qi==='mean';
  if(plain&&c.N&&!['shoushi','datong'].includes(c.id)){const N=BigInt(c.N[0]+(y-c.N[1])),[Yn,Yd]=c.p.Yq.map(BigInt),[Mn,Md]=c.p.Mq.map(BigInt),A=N*Yn,day=bigFloor(A,Yd),rem=A-day*Yd,big=((day%60n)+60n)%60n,num=A*Md,den=Yd,months=bigFloor(num,den*Mn),ageN=num-months*den*Mn,age=Number(ageN)/Number(den)/Number(Md);
    const yj=c.id==='yuanjia';
    o.push([T('上元積年','Years since the superior epoch'),N.toLocaleString('en')],[T('積日 = 積年 × 歲實','Days = years × year length'),`${N} × ${Yn}/${Yd} = ${day.toLocaleString('en')} ${T('日，小餘','days, remainder')} ${rem}/${Yd}`],[T('大餘（除以六十）','Remainder mod 60'),`${big}${c.id==='jiyuan'?T('，起己卯',', counted from 己卯'):T('，起甲子',', counted from 甲子')} → ${gz(Number(big)+(c.id==='jiyuan'?15:0))}${yj?T('（元嘉曆以雨水為氣首，這是雨水日）',' (Yuánjiā counts from Rain water, so this is the day of Rain water)'):''}`],[T('積月與月齡','Months elapsed, moon’s age'),`${months.toLocaleString('en')} ${T('月，餘','months, plus')} ${age.toFixed(4)} ${T('日','days')}`])}
  else if(plain){o.push([T('起算點','Epoch'),`${ds(Math.floor(c.p.w0+1e-7))} ${gz(gzOfDay(Math.floor(c.p.w0+1e-7)))} ${frac(c.p.w0)} ${T('冬至','solstice')}`])}
  if(ch.length)o.push([T('改動了','Changed'),ch.filter(k=>!['A','a0','eq'].includes(k)).map(k=>`${({Y:T('歲實','year length'),M:T('朔策','month length'),dw:T('冬至','solstice'),dm:T('合朔','new moon'),jian:T('歲首','first month'),naming:T('月序','month numbers'),leap:T('置閏','leap rule'),shuo:T('朔法','new-moon method'),qi:T('氣法','solar terms'),jin:T('進朔','advance rule'),shift:T('月首','month start'),dayStart:T('日界','day boundary'),lon:T('經度','longitude')})[k]||k}`).join(T('、',', '))]);
  o.push([T('天正冬至','Winter solstice'),`${f(w)}（${frac(w)}）${ds(Math.floor(w+1e-7))}`],[T('天正月合朔','New moon of the solstice month'),`${f(m)}（${frac(m)}）${ds(md.start(k))}${md.start(k)>md.day(m)?T('，進一日',', pushed on one day'):''}`]);
  const s=C.sui(md,y,bm.ca);if(p.leap==='zq')o.push([T('置閏','Leap month'),s.n===13?(()=>{const l=s.ms.find(x=>x.leap);return T(`兩冬至之間十三個月，${ds(l.f)}起的一個月沒有中氣，置閏。`,`Thirteen months between the solstices; the one starting ${ds(l.f)} has no major term and becomes the leap month.`)})():T('兩冬至之間十二個月，不閏。','Twelve months between the solstices; no leap month.')]);
  else o.push([T('置閏','Leap month'),ms.length===13?T('這一年十三個月，閏在歲終。','Thirteen months; the leap month closes the year.'):T('這一年十二個月。','Twelve months.')]);
  $('steps').innerHTML=o.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}
let driftLast=null;
function drawDrift(p,c,bm,y){driftLast=[p,c,bm,y];const el=$('drift'),W=el.clientWidth||700,H=270,L=34,R=8,TT=16,B=30,x=v=>L+(v+1400)/3600*(W-L-R),lim=6,yy=d=>TT+(lim-Math.max(-lim,Math.min(lim,d)))/(2*lim)*(H-TT-B),md=bm.md,tz=112.45/360,A=[],Q=[];
  for(let v=-1380;v<=2180;v+=20){if(p.shuo!=='modern'){const k0=md.kNear(md.wOf(v)),ks=k0-55;let s=0,n=0;const t0=md.conj(ks);let q=C.lower(C.Sky.nm,t0-.5-tz-15);if(Math.abs(C.Sky.nm[q+1]+.5+tz-t0)<Math.abs(C.Sky.nm[q]+.5+tz-t0))q++;for(let i=0;i<111;i+=1){const a=md.conj(ks+i),b=C.Sky.nm[q+i]+.5+tz;if(isFinite(a-b)){s+=a-b;n++}}if(n)A.push([v,s/n])}
    if(p.qi==='mean'){const k=Math.round((v-C.Sky.st0)*24);let d=md.wOf(v)-(C.Sky.st[k]+.5+tz);Q.push([v,d])}}
  const path=a=>{let s='',pen=0;for(const [v,d] of a){if(Math.abs(d)>lim){pen=0;continue}s+=(pen?'L':'M')+x(v).toFixed(1)+' '+yy(d).toFixed(1);pen=1}return s};
  const span=defaultYear(c.id);let h='';if(span&&c.id!=='sky')h+=`<rect x="${x(span[0])}" y="${TT}" width="${Math.max(3,x(span[1])-x(span[0]))}" height="${H-TT-B}" fill="var(--soft)"/>`;
  for(let d=-6;d<=6;d+=2)h+=`<line x1="${L}" x2="${W-R}" y1="${yy(d)}" y2="${yy(d)}" stroke="var(--line)" stroke-width="${d?.6:1.6}"/><text x="${L-6}" y="${yy(d)+4}" text-anchor="end">${d>0?'+'+d:d}</text>`;
  for(let v=-1000;v<=2000;v+=W<520?1000:500)h+=`<text x="${x(v)}" y="${H-8}" text-anchor="middle">${v===0?T('公元元年','AD 1'):EN?(v<0?-v+' BC':v):(v<0?'前'+-v:v)}</text>`;
  h+=`<line x1="${x(y)}" x2="${x(y)}" y1="${TT}" y2="${H-B}" stroke="var(--ink)" stroke-dasharray="3 3"/><path d="${path(Q)}" fill="none" stroke="var(--band)" stroke-width="2.5" style="stroke:light-dark(#1b3a70,#8fb0ee)"/><path d="${path(A)}" fill="none" stroke="var(--red)" stroke-width="2.5"/>`;
  const lab=(a,t,col,pos)=>{const ins=a.filter(q=>Math.abs(q[1])<5.4);if(!ins.length)return '';const q=ins[Math.floor(ins.length*pos)],up=ins[ins.length-1][1]>ins[0][1];let r=(pos<.5)===up;if(x(q[0])<130)r=false;else if(x(q[0])>W-130)r=true;return `<text x="${x(q[0])+(r?-8:8)}" y="${yy(q[1])+(pos<.5?-9:18)}" text-anchor="${r?'end':'start'}" style="fill:${col};font-weight:600">${t}</text>`};
  h+=lab(Q,T('冬至','Solstice'),'light-dark(#1b3a70,#8fb0ee)',.15)+lab(A,T('合朔（平均）','New moon (average)'),'var(--red)',.85);
  if(p.shuo==='modern'&&p.qi!=='mean')h+=`<text x="${W/2}" y="${H/2-10}" text-anchor="middle">${T('這裡用的就是實際天象，沒有誤差可畫。','This setting is the sky itself; there is no error to draw.')}</text>`;
  el.setAttribute('viewBox',`0 0 ${W} ${H}`);el.innerHTML=h}
function scoreRange(){
  const id=$('rr').value,a=parseYear($('ra').value),b=parseYear($('rb').value);if(a==null||b==null||a>b){say(T('年份請寫成「前104」或「618」這樣。','Write years like “104 BC” or “618”.'));return}say('');
  const bm=modelOf(benchP());let t=0,ok=0,ly=0,lk=0,bad=[];for(let y=a;y<=b;y++){const r=regYear(id,y);if(!r)continue;const s=new Set([y-1,y,y+1].flatMap(q=>C.year(bm.md,q,bm.ca)).map(m=>m.f));let e=0;for(const m of r.ms){t++;if(s.has(m.f))ok++;else e++}
    const l=r.ms.find(m=>m.leap),L=[y-1,y,y+1].flatMap(q=>C.year(bm.md,q,bm.ca)).filter(m=>m.leap).map(m=>m.f);if(l){ly++;if(L.includes(l.f))lk++;else e=e||.1}if(e)bad.push(y)}
  $('rs').innerHTML=t?`<div class="sum"><div><b>${(100*ok/t).toFixed(2)}%</b>${T(`${t} 個月，合 ${ok} 個`,`${ok} of ${t} months agree`)}</div><div><b>${lk}/${ly}</b>${T('閏月位置相同','leap months in the same place')}</div></div>${bad.length?`<p class="small dim">${T('有出入的年份','Years that differ')}${bad.length>60?T('（前60個）',' (first 60)'):''}</p><div class="chips">${bad.slice(0,60).map(y=>`<button data-by="${y}">${ys(y)}</button>`).join('')}</div>`:`<p>${T('全部相同。','All the same.')}</p>`}`:`<p>${T('這段時間沒有這個朝代的資料。','No data for this regime in that span.')}</p>`}

/* ---------- find ---------- */
const PH=[['1-30','任意','Any'],['1-1','朔','First day'],['1-10','初吉（初一至初十）','初吉 (days 1–10)'],['1-8','初吉（四分月相）','初吉 (four-quarter view)'],['8-15','既生霸（四分月相）','既生霸 (four-quarter)'],['15-23','既望（四分月相）','既望 (four-quarter)'],['23-30','既死霸（四分月相）','既死霸 (four-quarter)'],['14-17','望','Full moon'],['29-30','晦','Last day']];
const FEX=[{zh:'兮甲盤＋虢季子白盤',en:'Xī Jiǎ pán + Guó Jìzǐ Bái pán',k:'sky',j:0,a:-899,b:-770,t:1,c:[[5,3,'23-30','庚寅','兮甲盤'],[12,1,'1-10','丁亥','虢季子白盤']]},{zh:'《春秋》隱公三年二月己巳日食',en:'Eclipse of Duke Yǐn 3',k:'v_cq',a:-721,b:-479,t:0,c:[[3,2,'1-1','己巳','']]}];
function initFind(){const e=FEX[0];S.f={k:e.k,j:e.j,a:e.a,b:e.b,t:e.t,c:e.c.map(x=>x.slice())}}
function drawFind(){if(!S.f)initFind();const F=S.f;
  $('fx').innerHTML=`<span class="small dim">${T('例子','Examples')}</span>`+FEX.slice(0,2).map((e,i)=>`<button data-x="${i}">${EN?e.en:e.zh}</button>`).join('');
  $('fc').innerHTML=F.c.map((c,i)=>{const [d0,d1]=c[2].split('-');return `<div data-i="${i}"><label>${T('王年','Reign year')}<input data-f="0" value="${c[0]}" inputmode="numeric"></label><label>${T('月','Month')}<select data-f="1"><option value="0">${T('任意','Any')}</option>${Array.from({length:12},(_,m)=>`<option value="${m+1}"${c[1]==m+1?' selected':''}>${EN?m+1:(m?NUM[m+1]:'正')+'月'}</option>`).join('')}<option value="13"${c[1]==13?' selected':''}>${T('閏月','Leap')}</option></select></label><label>${T('月相','Phase')}<select data-f="2">${PH.map(p=>`<option value="${p[0]}"${p[0]===c[2]?' selected':''}>${EN?p[2]:p[1]}</option>`).join('')}${PH.some(p=>p[0]===c[2])?'':`<option value="${c[2]}" selected>${T('自訂','Custom')}</option>`}</select></label><label>${T('初幾到初幾','Day from – to')}<span class="step"><input data-f="3" value="${d0}" style="width:56px"> – <input data-f="4" value="${d1}" style="width:56px"></span></label><label>${T('干支','Sexagenary day')}<input data-f="5" value="${esc(c[3])}" placeholder="${T('不限','any')}"></label><label>${T('出處','Source')}<input data-f="6" value="${esc(c[4]||'')}" style="width:150px"></label><button data-del="${i}">${T('刪','Remove')}</button></div>`}).join('');
  $('fk').innerHTML=`<optgroup label="${T('推算','Computed')}">${D.cals.map(c=>`<option value="${c.id}"${c.id===F.k?' selected':''}>${EN?c.en+' '+c.zh:c.zh}</option>`).join('')}</optgroup><optgroup label="${T('歷代行用曆','Calendars as used')}">${REG.map(r=>`<option value="${esc(r.id)}"${r.id===F.k?' selected':''}>${esc(EN?r.en:r.zh)}</option>`).join('')}</optgroup>`;
  const own=CAL[F.k];$('fjl').hidden=!own;$('fj').innerHTML=[0,1,2,11].map(j=>`<option value="${j}"${(F.j??(own&&own.p.jian))===j?' selected':''}>${T('建','')}${C.BRANCH[j]}</option>`).join('');
  $('f0').value=ys(F.a);$('f1').value=ys(F.b);$('ft').value=F.t}
function runFind(){const F=S.f,a=F.a,b=F.b,R=[];if(b-a>3700){return}
  const cs=F.c.map(c=>{const [x,y]=c[2].split('-').map(Number),g=c[3].trim()?gzIndex([...c[3].trim()].slice(0,2).join('')):null;return {n:+c[0]||1,mo:+c[1],x,y,g,raw:c}});
  if(!cs.length){say(T('先加一條曆日。','Add a date first.'));return}if(cs.some(c=>c.g===-1)){say(T('干支寫得不對，例如要寫「庚寅」。','A sexagenary day is not valid. Write it like 庚寅.'));return}say('');
  const cal=CAL[F.k],p=cal&&Object.assign({},cal.p,{jian:F.j??cal.p.jian}),bm=cal&&modelOf(p),yc=new Map(),get=y=>{if(!yc.has(y)){let ms=null;try{ms=cal?(y<-1400||y>2198?null:C.year(bm.md,y,bm.ca)):(regYear(F.k,y)||{}).ms}catch(e){}yc.set(y,ms)}return yc.get(y)};
  for(let y=a;y<=b;y++){const hit=[];for(const c of cs){const ms=get(y+c.n-1);if(!ms)break;let f=null;for(const m of ms){if(c.mo===13?!m.leap:(c.mo&&(m.mo!==c.mo||(m.leap&&0))))continue;
        if(c.g==null){f=f||[m,c.x,0];continue}for(let t=0;t<=F.t&&!f;t++)for(const s of t?[-t,t]:[0]){const d=mod(c.g-gzOfDay(m.f+s),60)+1;if(d>=c.x&&d<=Math.min(c.y,m.n)){f=[m,d,s];break}}if(f)break}
      if(!f)break;hit.push([c,f,y+c.n-1])}if(hit.length===cs.length)R.push([y,hit])}
  $('fr').innerHTML=`<h3>${R.length?T(`合得上的元年有 ${R.length} 個`,`${R.length} possible first year${R.length>1?'s':''}`):T('沒有一年全部合上','No year fits every date')}</h3>${R.length?'':`<p>${T('可以把容差放到 ±1，或換一個歲首、月相定義再試。','Try a tolerance of ±1, another first month, or another reading of the lunar phase.')}</p>`}<div class="res">${R.slice(0,200).map(([y,h])=>`<div><button data-fy="${y}">${yl(y)}</button><div>${h.map(([c,[m,d,s],yy])=>`${c.raw[4]?esc(c.raw[4])+T('：',': '):''}${EN?`year ${c.n} = ${ys(yy)}, ${mname(m,F.k,yy).toLowerCase()} (begins ${gz(gzOfDay(m.f))})`:`${c.n===1?'元':cn(c.n)}年＝${ys(yy)}年，${mname(m,F.k,yy)}${gz(gzOfDay(m.f))}朔`}${c.g!=null?T(`，${gz(c.g)}為${dayName(d)}`,`, ${gz(c.g)} is day ${d}`):''}${s?T(`（朔移${s>0?'+':''}${s}日）`,` (month moved ${s>0?'+':''}${s} day)`):''}${c.g!=null?T('，','; ')+ds(m.f+s+d-1):''}`).join('<br>')}</div></div>`).join('')}</div>`}

/* ---------- compare ---------- */
function cmpDefault(y){const o=['sky'];if(y<-220)o.push(...(y<-478?['v_cq']:[]),'zhou','lu','yin','xia','zhuanxu');else{for(const r of regsAt(y))o.push(r.id);const u=new Set(regsAt(y).map(r=>USE[r.id]&&USE[r.id](y)).filter(Boolean));for(const x of u)if(x!=='sky')o.push(x)}return [...new Set(o)].slice(0,9)}
function drawCmp(){const y=S.c.y;$('ci').value=ys(y);$('cs').textContent=gz(y-4)+(EN?' ('+py(y-4)+')':'年')+'　'+regsAt(y).slice(0,4).map(r=>{const q=regYear(r.id,y);return yearTitle(r.id,y,q.ms)}).join(T('　','; '));
  if(!S.c.on||S.c.auto!==false){S.c.on=cmpDefault(y)}
  const pool=[...new Set([...S.c.on,...cmpDefault(y),...regsAt(y).map(r=>r.id),...D.cals.map(c=>c.id)])],nm=id=>CAL[id]?(EN?CAL[id].en:(id==='sky'?'實際天象':CAL[id].zh)):(EN?REGM[id].en:REGM[id].zh);
  $('cc').innerHTML=pool.slice(0,60).map(id=>`<button data-c="${esc(id)}" aria-pressed="${S.c.on.includes(id)}">${esc(nm(id))}</button>`).join('');
  const sk=[y-1,y,y+1].flatMap(q=>calYear('sky',q)),col=S.c.on.map(id=>{const get=q=>{try{return CAL[id]?calYear(id,q):(regYear(id,q)||{}).ms||[]}catch(e){return []}};return {id,ms:[y-1,y,y+1].flatMap(q=>get(q).map(m=>({...m,y:q})))}});
  const a=col.reduce((s,c)=>{const f=c.ms.find(m=>m.y===y);return f?Math.min(s,f.f):s},1e9),b=col.reduce((s,c)=>{const l=c.ms.filter(m=>m.y===y).pop();return l?Math.max(s,l.f):s},0);
  const rows=sk.filter(m=>m.f>=a-3&&m.f<=b+3);
  $('ctab').innerHTML=`<table class="cmp"><thead><tr>${col.map(c=>`<th>${esc(nm(c.id))}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${col.map(c=>{const m=c.ms.find(m=>Math.abs(m.f-r.f)<12);if(!m)return '<td></td>';const off=m.f-r.f;return `<td class="${off?'o ':''}${m.leap?'lp':''}"${m.y===y?'':' style="opacity:.55"'}>${esc(mname(m,c.id,m.y))}<br><span class="gz">${gz(gzOfDay(m.f))}</span> ${m.n===30?T('大','30'):T('小','29')}${c.id==='sky'?`<br><span class="small dim">${(()=>{const q=civil(m.f);return EN?q.d+' '+MON[q.m-1]:q.m+'月'+q.d+'日'})()}</span>`:off?`<br><span class="small">${off>0?'+':''}${off}</span>`:''}</td>`}).join('')}</tr>`).join('')}</tbody></table>`}

/* ---------- book ---------- */
function drawBook(){let t=0,o=0;const rows=D.cals.filter(c=>c.st.length).map(c=>{const a=c.st.reduce((s,x)=>s+x.t,0),b=c.st.reduce((s,x)=>s+x.ok,0);if(c.st[0].src==='B'){t+=a;o+=b}return [c,a,b,c.st[0].src]});const E=D.err,pc=(100*o/t).toFixed(1),fmt=n=>n.toLocaleString('en');
  $('bh').textContent=T(`可以重推的 ${fmt(t)} 個月，公式推得出 ${pc}%`,`Formulas reproduce ${pc}% of ${fmt(t)} printed months`);
  $('bp1').textContent=T('《中華通曆》現有的八冊，三千八百多張年表都從掃描頁識讀過：讀出每月朔日的干支，再與程式按各曆原來的歲實、朔策、上元積年推得的朔日逐月對照。這本書自己也是用電腦排出來的，王雙懷在前言裡說，1990年起就請楊振江幫忙編寫復原曆法、排印日曆的程式。','More than 3,800 year tables in the eight available volumes of Zhōnghuá tōnglì were read from the scans: the sexagenary name of each first day, then compared month by month with what each calendar gives from its own year length, month length and superior epoch. The book was itself laid out by computer: Wáng Shuānghuái says in the preface that Yáng Zhènjiāng helped him write the programs from 1990 on.');
  $('bp2').innerHTML=T('實心：用本曆自己的法數。斜線：平朔用本曆，遲疾盈縮的差數借用授時曆。標 * 的，書缺那一冊，改與法鼓時間資料庫相比，不算進上面的總數。每部曆法都按行用的全部年份計，改曆交接的年份也在內。戊寅曆645年以前用定朔，它的差數表沒有輸入，只能按平朔推，所以偏低。','Solid: the calendar’s own rules. Hatched: its own mean motions with the Shòushí equations standing in. An asterisk marks calendars whose volume is missing; those are scored against the DILA time database and left out of the total above. Every calendar is scored over its whole period of use, including the years when one calendar gave way to the next. Wùyín used true new moons before 645; its tables have not been entered, so only mean new moons are computed and its score is low.');
  $('bars').innerHTML=rows.map(([c,a,b,s])=>{const v=b/a;return `<div class="bar"><button data-cal="${c.id}">${esc(EN?c.en+' '+c.zh:c.zh)}${s==='H'?' *':''}</button><div><span class="${c.borrowed?'b':''}" style="width:${Math.max(0,(v-.8)/.2*100).toFixed(1)}%"></span></div><small>${(100*v).toFixed(v===1?0:2)}%　${fmt(b)}/${fmt(a)}</small></div>`}).join('')+`<p class="small dim" style="margin-top:6px">${T('橫條從 80% 起畫。','Bars start at 80%.')}</p>`;
  const K=[['all',T('全部','All')],['row',T('多印一行','Extra row')],['leap',T('閏月印錯','Wrong leap month')],['day',T('朔日疑誤','Doubtful first day')],['diff',T('推法不同','Different reckoning')],['s',T('與《三千五百年曆日天象》同誤','Shared with an earlier handbook')]];
  $('eh').textContent=T(`書中 ${E.length} 處要留意`,`${E.length} places in the book to watch`);$('ep').textContent=T('每一處都回到掃描頁目驗過。其中十三處與廖育棟所列《三千五百年曆日天象》勘誤相同或由它而來，看來《通曆》這些地方承襲了那部書。','Each was checked by eye on the scanned page. Thirteen coincide with, or follow from, misprints that Yuk Tung Liu lists for Zhāng Péiyú’s 3500-year tables, so the book seems to have taken those places from it.');
  $('ef').innerHTML=K.map(([k,l])=>`<button data-k="${k}" aria-pressed="${S.ef===k}">${l}</button>`).join('');
  $('el').innerHTML=E.filter(e=>S.ef==='all'||(S.ef==='s'?e.s:e.t===S.ef)).map(e=>`<li><span><button data-ey="${e.y}">${yl(e.y)}</button><br><span class="small dim">${esc(e.v)} ${T(e.p+'頁','p. '+e.p)}</span></span><span>${esc(EN?e.en:e.zh)}</span></li>`).join('')}
const ABOUT=()=>T(`
<h2>這個程式怎麼推曆</h2>
<h3>年曆從哪裡來</h3><p>前221年到1911年的朔閏，以法鼓文理學院的時間規範資料庫為底本，與《中華通曆》、廖育棟「公曆和農曆日期對照」的朔閏表和本程式的推算互校；兩家以上與底本不合時從多數，共改了64個月。春秋時期用《通曆》所載魯曆復原表，其中11個月按該表自己的朔策改正。商周、戰國、1912年以後由程式直接推算。</p>
<h3>法數從哪裡來</h3><p>歲實、朔策與上元積年以《通曆》附錄的數據表核過隋唐各曆；其餘各曆的常數，用「上元積年推得的冬至和朔，必須落在當年實際冬至與朔附近」來驗。會天曆的上元積年 11,356,129 是由常數反推的，未見原書。統天曆、觀象曆、調元曆、賈俊大明曆（遼）沒有收。</p>
<h3>定朔怎麼算</h3><p>麟德、大衍、宣明三曆用各自的日躔、月離表，授時、大統用平立定三差。其他唐宋曆的差數表還沒有輸入，平朔用本曆，差數借授時曆，所以只能當近似。進朔一律取小餘四分之三；大衍取 0.80，宣明春分後略減，是對照史日試出來的。</p>
<h3>天象</h3><p>合朔、節氣與日食用 Swiss Ephemeris 預先算好（前1500年至2200年），時刻換到洛陽，1645年以後換到北京，1929年以後用東經120度。日食的食分取西安、洛陽、南京、北京四地之最大。公元前一千年以前，地球自轉的推算誤差可達十幾分鐘以上，合朔靠近半夜的日子不能全信。望的時刻是近似值。</p>
<h3>還缺什麼</h3><p>手上缺《通曆》的魏晉南北朝下冊、宋遼金元下冊。2050年以後印得太淡，有九頁讀不出，另外十四頁讀得不穩，都沒有算進核對。書中的節氣干支、日食和腳注沒有核對。魯國春秋曆是復原，不是實錄；商周用實際天象排成夏正、無中氣置閏，也不是當時的曆；和《通曆》相比，7,789個月裡朔日98.8%相同，但《通曆》這一段的閏月另有排法，我沒能還原，所以月份名稱只有89.7%相同。金文月相的定點說、四分說各家不同，考年頁的日數可以自己改。</p>
<h3>出處</h3><ul><li>王雙懷編著《中華通曆》，陝西師範大學出版總社，2018年。</li><li><a href="https://github.com/DILA-edu/Authority-Databases">DILA Authority Databases</a>（時間規範資料庫），CC BY-SA 3.0；本頁的朔閏表與年號表由此改編，同樣以 CC BY-SA 授權。</li><li><a href="https://ytliu0.github.io/ChineseCalendar/index_chinese.html">廖育棟：公曆和農曆日期對照</a>，用其古六曆曆元說明、朔閏表與勘誤互校。</li><li>相馬充關於宣明曆的論文（國立天文台），核宣明曆日躔、月離表。</li><li>Swiss Ephemeris。</li><li>程式碼與資料：<a href="https://github.com/Skatophagos/chinese-calendar">github.com/Skatophagos/chinese-calendar</a></li></ul>`,`
<h2>How the bench works</h2>
<h3>Where the year tables come from</h3><p>For 221 BC to 1911 the base is the DILA time authority database, checked against Zhōnghuá tōnglì, Yuk Tung Liu’s calendar tables and this program’s own results. Where two or more of these agreed against the base, the majority was followed: 64 months in all. The Spring and Autumn table is the reconstruction printed in the book, with eleven months put back on that table’s own rule. Shāng and Zhōu, the Warring States and everything after 1912 are computed directly.</p>
<h3>Where the constants come from</h3><p>The Suí and Táng constants were checked against the book’s appendix. For the rest the test is that the solstice and new moon worked out from the superior epoch must fall close to the real ones. The epoch of the Huìtiān calendar (11,356,129 years) was recovered from its constants, not read in a source. The Tǒngtiān 統天, Guānxiàng 觀象, Tiáoyuán 調元 and Liáo Dàmíng 大明 calendars are not included.</p>
<h3>True new moons</h3><p>Líndé, Dàyǎn and Xuānmíng use their own solar and lunar tables; Shòushí and Dàtǒng use their third-degree equations. The other Táng and Sòng tables have not been entered, so those calendars use their own mean motions with the Shòushí equations and are approximations. The advance rule is set at three quarters of a day; 0.80 for Dàyǎn and the small seasonal change for Xuānmíng were found by trial against the historical dates.</p>
<h3>The sky</h3><p>New moons, solar terms and eclipses were computed in advance with the Swiss Ephemeris for 1500 BC to AD 2200, in Luòyáng time, Běijīng time from 1645 and 120° E from 1929. Eclipse magnitude is the greatest of Xī’ān, Luòyáng, Nánjīng and Běijīng. Before about 1000 BC the Earth’s rotation is uncertain by a quarter of an hour or more, so new moons near midnight cannot be fully trusted. Full moons are approximate.</p>
<h3>What is missing</h3><p>Two volumes of the book were not available: the second on the Wèi to the Southern and Northern Dynasties, and the second on Sòng to Yuán. Pages after 2050 are printed very faintly: nine could not be read and fourteen more only unreliably, and none of them count in the check. The book’s solar terms, eclipses and footnotes were not checked. The Spring and Autumn calendar is a reconstruction, and the Shāng–Zhōu pages are the real sky set out with a 寅 first month and a leap month wherever a month lacks a mid-term, not a calendar of the time. Against the book, 98.8% of 7,789 month starts fall on the same day, but the book places its leap months here by a rule that could not be recovered, so only 89.7% of month names match. Scholars read the bronze-inscription lunar phases differently; the day ranges on the search page can be edited.</p>
<h3>Sources</h3><ul><li>Wáng Shuānghuái, ed., <i>Zhōnghuá tōnglì</i> 中華通曆 (Shaanxi Normal University, 2018).</li><li><a href="https://github.com/DILA-edu/Authority-Databases">DILA Authority Databases</a>, CC BY-SA 3.0. The year and era tables here are adapted from it and carry the same licence.</li><li><a href="https://ytliu0.github.io/ChineseCalendar/">Yuk Tung Liu, Conversion between Western and Chinese calendar</a>: epochs of the six ancient calendars, tables and errata used for checking.</li><li>Mitsuru Sôma’s paper on the Senmyō calendar (NAOJ), used to check the Xuānmíng tables.</li><li>Swiss Ephemeris.</li><li>Source code and data: <a href="https://github.com/Skatophagos/chinese-calendar">github.com/Skatophagos/chinese-calendar</a></li></ul>`);

/* ---------- search box ---------- */
let FOLD={};const fold=s=>[...s].map(c=>FOLD[c]||c).join('');
const cnNum=s=>{if(/^\d+$/.test(s))return +s;if(s==='元'||s==='正')return 1;s=s.replace('廿','二十').replace('卅','三十').replace('初','');let n=0,c=0;for(const ch of s){const i='〇一二三四五六七八九'.indexOf(ch);if(i>0)c=i;else if(ch==='十'){n+=(c||1)*10;c=0}else if(ch==='百'){n+=(c||1)*100;c=0}else if(ch!=='零'&&ch!=='〇')return null}return n+c};
const say=s=>{$('msg').hidden=!s;$('msg').innerHTML=s};
function findEra(name){const q=fold(name),o=[];for(const e of D.era){const full=[rn(e[0]),short(e[0])].flatMap(d=>[e[2],...e[6]].map(x=>d+e[1]+(x==='（無年號）'?'':x))).map(fold),bare=[e[2],...e[6],e[1]+e[2],e[1]].map(fold);let s=0;if(bare.includes(q))s=e[6].map(fold).includes(q)?2.95:3;else if(full.some(f=>f===q||f===q+'帝'))s=3;else if(full.some(f=>f.replace(/帝/g,'')===q.replace(/帝/g,'')))s=2.5;else if(full.some(f=>{let i=0;for(const c of f)if(c===q[i])i++;return i===q.length})&&q.length>=2)s=1;if(s)o.push([s,e])}
  const m=Math.max(0,...o.map(x=>x[0]));return o.filter(x=>x[0]>m-.1).sort((a,b)=>b[0]-a[0]).map(x=>x[1])}
function search(raw){
  const s=raw.trim().replace(/[\s　]+/g,'');if(!s)return;let m;say('');
  if(m=s.match(/^(?:jd|jdn|儒略日)[:：]?(\d{5,8})(?:\.\d+)?$/i)){return goDay(+m[1])}
  if(m=raw.trim().match(/^(?:公元|AD\s*)?(前|-|BC\s*|公元前)?\s*(\d{1,4})\s*(BCE?|AD|CE)?\s*(?:[-\/.年]\s*(\d{1,2}))(?:\s*[-\/.月]\s*(\d{1,2})\s*日?)?$/i)){const bc=m[1]||/^B/i.test(m[3]||''),y=bc?(m[1]==='-'?-+m[2]:1-+m[2]):+m[2];if(m[4]>=1&&m[4]<=12)return goDay(jdn(y,+m[4],+(m[5]||1)))}
  const y=parseYear(s);if(y!=null)return goYear(y);
  if(m=s.match(/^(.+?)(元|\d+|[一二三四五六七八九十百廿卅]+)[年載载](?:(閏|闰|後|后)?(正|臘|腊|元|\d+|[一二三四五六七八九十]+|建[子丑寅卯辰巳午未申酉戌亥])月)?(.*)$/)){
    const n=cnNum(m[2]);let nm=m[1],c=[];const g0=nm.match(/^(中華民國|中华民国|民國|民国|太平天國|太平天国)/);if(g0){const ny=(/太平/.test(g0[1])?1850:1911)+n;S.reg=/太平/.test(g0[1])?'v_tp':'v_now';return goYear(ny)}if(/^秦?始皇帝?$/.test(nm)&&n<=26)nm='秦王政';for(const L of ['zhou','lu','qin','project'])for(const k of D.kings[L]){const f=fold(k[0]),q=fold(nm);if(f===q||f.slice(1)===q)c.push({id:L==='project'?'v_sz':L==='lu'?'v_cq':L==='qin'?(k[1]+n-1>-220?null:'v_zx'):(k[1]+n-1<=-722?'v_sz':k[1]+n-1<=-479?'v_cq':'v_yin'),y:k[1]+n-1,t:k[0],ok:k[1]+n-1<=k[2]})}
    c=c.filter(x=>x.id);const er=findEra(nm).map(e=>({id:e[0],y:e[5]+n,t:short(e[0])+eraFull(e),e,ok:(()=>{const r=regYear(e[0],e[5]+n);return !!r&&r.ms[0].f<=e[4]&&r.ms[r.ms.length-1].f+30>=e[3]})()}));
    if(c.some(x=>x.ok)&&!D.era.some(e=>fold(e[2])===fold(nm)||fold(e[1])===fold(nm)&&e[1].length>2))er.length=0;let all=c.concat(er);if(all.some(x=>x.ok))all=all.filter(x=>x.ok);if(!all.length)return say(T(`找不到「${esc(nm)}」這個年號或君主。`,`No era or ruler called “${esc(nm)}”.`));
    const uniq=all.filter((x,i)=>all.findIndex(z=>z.id===x.id&&z.y===x.y)===i);
    const go=x=>{S.y=x.y;S.reg=x.id;S.j=null;const r=regYear(x.id,x.y);if(r&&!m[4]&&x.e&&x.e[3]>r.ms[0].f&&x.e[3]<r.ms[r.ms.length-1].f+30)S.j=x.e[3];if(r&&m[4]){const lp=!!m[3],mo=/臘|腊/.test(m[4])?(r.ms.some(q=>q.mo===21)?21:12):m[4][0]==='建'?30+C.BRANCH.indexOf(m[4][1]):m[4]==='一'&&r.ms.some(q=>q.mo===22)?22:cnNum(m[4]),q=r.ms.find(q=>q.mo===mo&&!!q.leap===lp)||(mo>=30?r.ms.find(q=>!q.leap&&branchOf(x.id,x.y,q)===mo-30):null);if(!q)say(T(`這一年沒有${lp?'閏':''}${m[4]}月。`,`That year has no ${lp?'leap ':''}month ${mo}.`));else{S.j=q.f;const d=m[5].replace(/日$/,'');if(d){const g=d.length>=2?gzIndex(d):-1;if(d==='朔')S.j=q.f;else if(d==='晦')S.j=q.f+q.n-1;else if(d==='望')S.j=q.f+14;else if(g>=0){const k=mod(g-gzOfDay(q.f)-(r.dz||0),60);if(k<q.n)S.j=q.f+k;else say(T(`${mname(q,x.id,x.y)}${gz(gzOfDay(q.f))}朔，這個月裡沒有${esc(d)}日。`,`That month begins on ${gz(gzOfDay(q.f))} and contains no ${esc(d)} day.`))}else{const k=cnNum(d);if(k>=1&&k<=q.n)S.j=q.f+k-1}}}}show('year')};
    go(uniq[0]);if(uniq.length>1){say(T('同名的還有：','Others with this name: ')+uniq.slice(1,9).map((x,i)=>`<button data-u="${i+1}">${esc(x.t+eraYear(n))} ${ys(x.y)}</button>`).join(' '));$('msg').querySelectorAll('button').forEach(b=>b.onclick=()=>go(uniq[+b.dataset.u]))}return}
  if(gzIndex(s)>=0)return say(T('只有干支定不了哪一天。請加上年月，或到「考年」頁檢索。','A sexagenary name alone does not fix a day. Add a year and month, or use Find a year.'));
  say(T('看不懂這個寫法。可以寫「貞觀元年三月乙巳」「前104」「1715-5-3」「儒略日2451545」。','Could not read that. Try “貞觀元年三月乙巳”, “104 BC”, “1715-5-3” or “JD 2451545”.'))}
function goYear(y){if(y<-1400||y>2200){say(T('範圍是前1401年至2200年。','The range is 1401 BC to AD 2200.'));return}S.y=y;S.j=null;show('year')}
function goDay(j){const c=civil(j);if(c.y<-1399||c.y>2199){say(T('範圍是前1401年至2200年。','The range is 1401 BC to AD 2200.'));return}for(const y of [c.y,c.y-1,c.y+1])for(const r of [pickReg(y,S.reg),...regsAt(y).map(r=>r.id)]){if(!r)continue;const q=regYear(r,y);if(q&&q.ms.some(m=>j>=m.f&&j<m.f+m.n)){S.y=y;S.reg=r;S.j=j;return show('year')}}S.y=c.y;show('year')}

/* ---------- shell ---------- */
const VIEWS=['year','bench','find','compare','book','about'];
function hash(){const h=location.hash.slice(1);let m=h.match(/^(en-|zh-)?([a-z]+)(?:-(bc|ad)(\d+))?$/);if(!m)return false;if(m[1])setLang(m[1]==='en-',1);if(!VIEWS.includes(m[2]))return false;if(m[3]){const y=m[3]==='bc'?1-+m[4]:+m[4];if(m[2]==='bench')S.b.y=y;else if(m[2]==='compare')S.c.y=y;else{S.y=y;S.j=null}}S.view=m[2];return true}
function show(v){S.view=v;const want='#'+v;if(location.hash!==want&&!location.hash.match(new RegExp('^#(en-|zh-)?'+v)))location.hash=want;render()}
function render(){for(const v of VIEWS)$('v-'+v).hidden=v!==S.view;document.querySelectorAll('#nav a').forEach(a=>a.getAttribute('href')==='#'+S.view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  ({year:drawYear,bench:()=>drawBench(),find:()=>{drawFind();runFind()},compare:drawCmp,book:drawBook,about:()=>{$('ab').innerHTML=ABOUT()}})[S.view]()}
function setLang(en,quiet){EN=en;document.documentElement.lang=en?'en':'zh-Hant';store.set('lang',en?'en':'zh');document.querySelectorAll('[data-en]').forEach(e=>{if(e.dataset.zh==null)e.dataset.zh=e.textContent;e.textContent=en?e.dataset.en:e.dataset.zh});$('lang').textContent=en?'中文':'English';$('q').placeholder=en?'貞觀元年三月乙巳, 104 BC, 1715-5-3':'貞觀元年三月乙巳';
  $('ex').innerHTML=T('例如','For example ')+['太初元年','貞觀十九年九月庚辰','建武九年',EN?'104 BC':'前104','1715-5-3','儒略日2451545'].map(x=>` <button type="button" data-q="${x}">${x}</button>`).join('');if(!quiet&&D)render()}
const yearBox=(inp,prev,next,get,set)=>{$(inp).addEventListener('change',()=>{const y=parseYear($(inp).value);if(y==null||y<-1400||y>2200){say(T('年份請寫成「前104」或「618」，範圍前1401至2200。','Write a year like “104 BC” or “618”, from 1401 BC to 2200.'));$(inp).value=ys(get());return}say('');set(y)});$(prev).onclick=()=>set(Math.max(-1400,get()-1));$(next).onclick=()=>set(Math.min(2200,get()+1))};
function start(d){D=d;unpack(d);for(const c of d.cals)CAL[c.id]=c;for(const r of VIRT.slice(0,4))REG.push(r);for(const r of d.reg){r.m=new Map();for(const y of r.y)(r.m.get(y[0])||r.m.set(y[0],[]).get(y[0])).push(y);REG.push(r)}REG.push(...VIRT.slice(4));
  const cq=VIRT[1];cq.m=new Map(d.chunqiu.map(y=>[y[0],[y]]));cq.a0=cq.a;delete cq.a;delete cq.b;for(const r of REG)REGM[r.id]=r;
  const a=[...d.t2s];for(let i=0;i<a.length;i+=2)FOLD[a[i]]=a[i+1];
  $('loading').remove();bindCtl();
  $('qf').addEventListener('submit',e=>{e.preventDefault();search($('q').value)});$('ex').addEventListener('click',e=>{const q=e.target.dataset.q;if(q){$('q').value=q;search(q)}});$('lang').onclick=()=>setLang(!EN);
  yearBox('yi','yp','yn',()=>S.y,y=>{S.y=y;S.j=null;drawYear()});yearBox('bi','bp','bn',()=>S.b.y,y=>{S.b.y=y;drawBench()});yearBox('ci','cp','cn',()=>S.c.y,y=>{S.c.y=y;drawCmp()});
  $('yr').addEventListener('click',e=>{const r=e.target.dataset.r;if(r){S.reg=r;drawYear()}});$('ytab').addEventListener('click',e=>{const b=e.target.closest('[data-j]');if(!b)return;const o=$('ytab').querySelector('.on');if(o)o.classList.remove('on');b.parentNode.classList.add('on');S.j=+b.dataset.j;drawDay()});
  $('yday').addEventListener('click',e=>{const r=e.target.dataset.go;if(r){const q=dateIn(r,S.j);S.reg=r;S.y=q.y;drawYear()}});
  $('btab').addEventListener('click',e=>{const b=e.target.closest('[data-j]');if(b)goDay(+b.dataset.j)});$('bv').onchange=()=>{S.b.v=$('bv').value;drawBench()};$('rr').onchange=setRange;$('rg').onclick=scoreRange;$('rs').addEventListener('click',e=>{const y=e.target.dataset.by;if(y!=null){S.b.y=+y;S.b.v=$('rr').value;drawBench();$('v-bench').scrollIntoView()}});
  $('fx').addEventListener('click',e=>{const i=e.target.dataset.x;if(i!=null){const x=FEX[+i];S.f={k:x.k,j:x.j,a:x.a,b:x.b,t:x.t,c:x.c.map(c=>c.slice())};drawFind();runFind()}});
  $('fc').addEventListener('change',e=>{const i=e.target.closest('[data-i]')?.dataset.i,f=e.target.dataset.f;if(f==null)return;const c=S.f.c[+i],v=e.target.value;if(f==='0')c[0]=Math.max(1,cnNum(v)||1);else if(f==='1')c[1]=+v;else if(f==='2'){c[2]=v;drawFind()}else if(f==='3'||f==='4'){const r=c[2].split('-').map(Number);r[f-3]=Math.max(1,Math.min(30,+v||1));c[2]=r.join('-')}else if(f==='5')c[3]=v.trim();else c[4]=v});
  $('fc').addEventListener('click',e=>{const d=e.target.dataset.del;if(d!=null){S.f.c.splice(+d,1);drawFind()}});$('fa').onclick=()=>{S.f.c.push([1,0,'1-30','','']);drawFind()};$('fk').onchange=()=>{S.f.k=$('fk').value;S.f.j=CAL[S.f.k]?CAL[S.f.k].p.jian:null;drawFind()};$('fj').onchange=()=>{S.f.j=+$('fj').value};$('ft').onchange=()=>{S.f.t=+$('ft').value};
  $('f0').onchange=$('f1').onchange=()=>{const a=parseYear($('f0').value),b=parseYear($('f1').value);if(a!=null&&b!=null&&a<=b){S.f.a=Math.max(-1400,a);S.f.b=Math.min(2190,b);say('')}else say(T('年份請寫成「前827」或「618」。','Write years like “827 BC” or “618”.'))};$('fg').onclick=runFind;
  $('fr').addEventListener('click',e=>{const y=e.target.dataset.fy;if(y==null)return;const k=S.f.k;if(CAL[k]){S.b={id:k,y:+y,o:S.f.j!=null&&S.f.j!==CAL[k].p.jian?{jian:S.f.j}:{},v:'sky'};show('bench')}else{S.reg=k;S.y=+y;S.j=null;show('year')}});
  $('cc').addEventListener('click',e=>{const c=e.target.dataset.c;if(!c)return;S.c.auto=false;const i=S.c.on.indexOf(c);i<0?S.c.on.push(c):S.c.on.splice(i,1);if(!S.c.on.length)S.c.auto=true;drawCmp()});
  $('bars').addEventListener('click',e=>{const c=e.target.dataset.cal;if(c){const u=defaultYear(c);S.b={id:c,y:u[2],o:{},v:u[3]};show('bench')}});$('ef').addEventListener('click',e=>{const k=e.target.dataset.k;if(k){S.ef=k;drawBook()}});$('el').addEventListener('click',e=>{const y=e.target.dataset.ey;if(y!=null){S.reg=+y===1852?'v_tp':S.reg;goYear(+y)}});
  addEventListener('hashchange',()=>{if(hash())render()});const rz=new ResizeObserver(()=>{if(S.view==='bench'&&driftLast)drawDrift(...driftLast)});rz.observe($('drift'));
  hash();render();
  /* keep what the reader has set when a new version of the page replaces this one */
  const hot=window.claude?.hot;hot?.snapshot?.(()=>JSON.parse(JSON.stringify(S)));hot?.ready?.(d=>{if(d&&VIEWS.includes(d.view)&&REGM[d.reg]){Object.assign(S,d);render()}})}
setLang(store.get('lang')==='en',1);hash();
if(window.CAL_DATA)start(window.CAL_DATA);else fetch('data.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(start).catch(e=>{$('loading').textContent=T('資料檔載入失敗，請重新整理頁面。','The data file did not load. Reload the page.');console.error(e)});
}
