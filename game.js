"use strict";
/* ============ حضارة النيل ============ */
window.__errors=[];
window.addEventListener('error',e=>window.__errors.push(String(e.message)));
const safeLS=(()=>{const mem={};let real=null;try{real=window.localStorage;real.setItem('__t','1');real.removeItem('__t');}catch(e){real=null;}
return{getItem(k){try{return real?real.getItem(k):(k in mem?mem[k]:null)}catch(e){return k in mem?mem[k]:null}},
setItem(k,v){try{if(real)real.setItem(k,String(v));else mem[k]=String(v)}catch(e){mem[k]=String(v)}},
removeItem(k){try{if(real)real.removeItem(k)}catch(e){}delete mem[k]},
get length(){try{return real?real.length:Object.keys(mem).length}catch(e){return Object.keys(mem).length}},
key(i){try{return real?real.key(i):(Object.keys(mem)[i]||null)}catch(e){return Object.keys(mem)[i]||null}}};})();
const W=44,H=44,T=34;
const SAVE='nile-civ-v70';
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let rnd=Math.random;
const TILE={WATER:0,RIVER:1,FERTILE:2,DESERT:3,HILL:4,GRASS:5};
const TCOL=['#2c6fa8','#3a86c4','#6aa84f','#d9b86a','#9a8466','#8cb862'];
const TNAME=['بحر','نهر النيل','أرض خصبة','صحراء','تلال','عشب'];
const BUILD={
 house:{n:'بيت',i:'🏠',cost:{wood:20,stone:5},cap:6,t:null,d:'يسكّن 6 أفراد',need:[]},
 farm:{n:'مزرعة',i:'🌾',cost:{wood:15},jobs:3,t:[2,5],d:'قمح وغذاء (يتأثر بالفيضان)',need:[]},
 lumber:{n:'نخيل وأخشاب',i:'🌴',cost:{food:10},jobs:2,t:[5,2],d:'يجمع الخشب',need:[]},
 quarry:{n:'محجر',i:'⛏️',cost:{wood:25},jobs:3,t:[4,3],d:'حجر للبناء',need:['mining']},
 granary:{n:'صومعة',i:'🏺',cost:{wood:30,stone:15},jobs:1,d:'تحفظ الغذاء من التلف',need:['writing']},
 market:{n:'سوق',i:'🏪',cost:{wood:40,stone:20},jobs:3,d:'ذهب من التجارة',need:['trade']},
 temple:{n:'معبد',i:'🛕',cost:{stone:60,gold:30},jobs:2,d:'ثقافة وسعادة',need:['masonry']},
 library:{n:'دار الكتابة',i:'📜',cost:{stone:40,wood:30},jobs:2,d:'علوم',need:['writing']},
 barracks:{n:'ثكنة',i:'⚔️',cost:{wood:40,stone:30},jobs:2,d:'تدريب الجنود',need:['bronze']},
 port:{n:'ميناء',i:'⛵',cost:{wood:60,stone:20},jobs:3,t:[5,2,3],near:[0,1],d:'تجارة بحرية على النهر',need:['sailing']},
 workshop:{n:'ورشة النحاسين',i:'🔨',cost:{wood:45,stone:30},jobs:3,d:'ذهب وحجر من الحِرَف',need:['bronze']},
 abusimbel:{n:'معبد أبو سمبل',i:'🗽',cost:{stone:380,gold:200},jobs:0,d:'أعجوبة: دفاع +15% وثقافة',need:['law','warfare'],unique:true},
 wall:{n:'سور',i:'🧱',cost:{stone:50},d:'يرفع الدفاع',need:['masonry']},
 fishery:{n:'مصيدة أسماك',i:'🎣',cost:{wood:25},jobs:2,t:[2,3,5,4],near:[0,1],d:'غذاء ثابت من النهر (لا يتأثر بالفيضان)',need:[]},
 school:{n:'مدرسة الكتبة',i:'🏫',cost:{wood:50,stone:40},jobs:3,d:'علوم أكثر +ثقافة',need:['writing','masonry']},
 obelisk:{n:'مسلّة',i:'🗿',cost:{stone:90,gold:40},jobs:0,d:'ثقافة دائمة',need:['masonry']},
 sphinx:{n:'أبو الهول',i:'🦁',cost:{stone:300,gold:150},jobs:0,d:'أعجوبة: ثقافة ودفاع +25%',need:['architecture','iron'],unique:true},
 lighthouse:{n:'فنار الإسكندرية',i:'🗼',cost:{stone:250,gold:120},jobs:0,d:'أعجوبة: ذهب كثير من التجارة البحرية',need:['sailing','engineering'],unique:true},
 greatlib:{n:'المكتبة الكبرى',i:'📚',cost:{stone:300,wood:100,gold:100},jobs:0,d:'أعجوبة: علوم هائلة',need:['writing','architecture'],unique:true},
 karnak:{n:'معبد الكرنك',i:'🏛️',cost:{stone:420,gold:220},jobs:0,d:'أعجوبة: ثقافة وسعادة',need:['masonry','admin'],unique:true},
 pyramid:{n:'الهرم الأكبر',i:'🔺',cost:{stone:400,wood:150,gold:200},jobs:0,d:'أعجوبة: ثقافة هائلة ونصر',need:['architecture'],unique:true}
};
const TECH={
 irrigation:{n:'الري المنظم',c:30,d:'+30% غذاء',need:[]},
 mining:{n:'التعدين',c:35,d:'يفتح المحجر',need:[]},
 writing:{n:'الكتابة الهيروغليفية',c:50,d:'دار الكتابة والصومعة',need:['irrigation']},
 masonry:{n:'البناء بالحجر',c:70,d:'المعبد والسور',need:['mining']},
 trade:{n:'التجارة',c:80,d:'السوق وقوافل التجارة',need:['writing']},
 bronze:{n:'البرونز',c:100,d:'الثكنة والجنود',need:['mining']},
 astronomy:{n:'الفلك',c:130,d:'يتنبأ بالفيضان +15% غذاء',need:['writing']},
 sailing:{n:'الملاحة',c:150,d:'الميناء',need:['trade']},
 chariot:{n:'المركبات الحربية',c:180,d:'وحدة المركبات',need:['bronze']},
 architecture:{n:'الهندسة المعمارية',c:260,d:'الهرم الأكبر',need:['masonry','astronomy']},
 iron:{n:'الحديد',c:320,d:'جنود أقوى +40%',need:['chariot']},
 medicine:{n:'الطب',c:300,d:'+2 سعة لكل بيت وأقل خسائر الوباء',need:['astronomy','irrigation']},
 engineering:{n:'الهندسة المدنية',c:340,d:'+25% حجر وأسوار أقوى',need:['masonry','chariot']},
 diplomacy:{n:'الدبلوماسية',c:420,d:'غارات أقل وعلاقات أفضل',need:['trade','iron']},
 mathematics:{n:'الرياضيات',c:450,d:'+15% علوم',need:['astronomy','architecture']},
 shipbuilding:{n:'بناء السفن',c:460,d:'الموانئ +25% ذهب',need:['sailing','engineering']},
 law:{n:'القانون',c:480,d:'+20% ثقافة وعلاقات أفضل',need:['admin']},
 warfare:{n:'فنون الحرب',c:520,d:'+15% قوة الجيش',need:['iron','chariot']},
 banking:{n:'المصارف',c:540,d:'+25% ذهب',need:['admin','mathematics']},
 philosophy:{n:'الفلسفة',c:600,d:'+30% ثقافة وعلوم',need:['law','mathematics']},
 metallurgy:{n:'علم المعادن',c:360,d:'الورش +30% ذهب وحجر',need:['bronze','mining']},
 calendar:{n:'التقويم المصري',c:500,d:'+10% غذاء',need:['astronomy','mathematics']},
 eternity:{n:'سر الخلود',c:700,d:'يفتح النصر الأكبر: كل الأعاجيب الستة',need:['philosophy','banking']},
 admin:{n:'الإدارة المركزية',c:380,d:'+40% ذهب وضرائب',need:['trade','architecture']}
};
const UNIT={
 spear:{n:'رمّاح',i:'🔱',cost:{food:20,wood:10},p:3},
 archer:{n:'رامي سهام',i:'🏹',cost:{food:25,wood:20},p:4,need:'bronze'},
 guard:{n:'حرس الفرعون',i:'👑',cost:{food:60,wood:50,gold:60},p:16,need:'iron'},
 chariot:{n:'مركبة حربية',i:'🐎',cost:{food:40,wood:40,gold:25},p:9,need:'chariot'}
};
const SEASON=[{n:'أخِت (الفيضان)',f:.35,i:'🌊'},{n:'برت (الزراعة)',f:1,i:'🌱'},{n:'شمو (الحصاد)',f:1.6,i:'🌾'}];
const EVENTS=[
 {id:'goodflood',t:'فيضان مبارك',m:'النيل وهب أرضك طمياً خصباً. +60 غذاء.',f:s=>{s.res.food+=60}},
 {id:'drought',t:'جفاف',m:'انخفض منسوب النيل. خسرت 40 غذاء.',f:s=>{s.res.food=Math.max(0,s.res.food-40)}},
 {id:'festival',t:'مهرجان أوبت',m:'احتفل الناس بالمعابد. +25 ثقافة.',f:s=>{s.res.culture+=25}},
 {id:'plague',t:'وباء',m:'مرض أصاب السكان. فقدت 8% من السكان.',f:s=>{s.pop=Math.max(5,Math.floor(s.pop*.92))}},
 {id:'treasure',t:'كنز في الصحراء',m:'عثر الكشافة على كنز. +50 ذهب.',f:s=>{s.res.gold+=50}},
 {id:'migrants',t:'مهاجرون',m:'جاءت أسرة جديدة تطلب الاستقرار. +6 سكان.',f:s=>{s.pop+=6}},
 {id:'locusts',t:'سرب جراد',m:'أكل الجراد جزءاً من المحصول. -30 غذاء.',f:s=>{s.res.food=Math.max(0,s.res.food-30)}},
 {id:'sandstorm',t:'عاصفة رملية',m:'دفنت العاصفة جزءاً من المخزون. -20 خشب و-20 حجر.',f:s=>{s.res.wood=Math.max(0,s.res.wood-20);s.res.stone=Math.max(0,s.res.stone-20)}},
 {id:'pilgrims',t:'حجاج',m:'وفد حجاج زار المعابد وترك هدايا. +30 ذهب +15 ثقافة.',f:s=>{s.res.gold+=30;s.res.culture+=15}},
 {id:'quarrybonus',t:'عرق حجر جديد',m:'اكتشف العمال عرقاً غنياً. +60 حجر.',f:s=>{s.res.stone+=60}},
 {id:'bumper',t:'موسم وفير',m:'محصول استثنائي! +80 غذاء.',f:s=>{s.res.food+=80}},
 {id:'fire',t:'حريق',m:'حريق في الأحياء الفقيرة. -15 خشب وفقدت 4% من السكان.',f:s=>{s.res.wood=Math.max(0,s.res.wood-15);s.pop=Math.max(5,Math.floor(s.pop*.96))}},
 {id:'caravan',t:'قافلة تجار',m:'قافلة غريبة باعت لك بضاعة رخيصة. +40 ذهب +20 خشب.',f:s=>{s.res.gold+=40;s.res.wood+=20}},
 {id:'ratsgrain',t:'فئران في المخازن',m:'أفسدت الفئران جزءاً من الحبوب. -25 غذاء.',f:s=>{s.res.food=Math.max(0,s.res.food-25)}},
 {id:'oracle',t:'نبوءة الكهنة',m:'تنبأ الكهنة بمستقبل مجيد. +20 ثقافة +20 علوم.',f:s=>{s.res.culture+=20;s.res.science+=20}},
 {id:'bridgecrew',t:'عمال متطوعون',m:'تطوع الأهالي لنقل الحجارة. +40 حجر +20 خشب.',f:s=>{s.res.stone+=40;s.res.wood+=20}},
 {id:'heatwave',t:'موجة حر',m:'حرّ شديد أرهق الناس. -20 غذاء و-2 سكان.',f:s=>{s.res.food=Math.max(0,s.res.food-20);s.pop=Math.max(5,s.pop-2)}},
 {id:'scribe',t:'كاتب عبقري',m:'كاتب موهوب يسرّع بحثك. +30 علوم.',f:s=>{s.res.science+=30}},
 {id:'eclipse',t:'كسوف الشمس',m:'أظلمت السماء نهاراً فدوّن الكهنة الحدث. +15 ثقافة +10 علوم.',f:s=>{s.res.culture+=15;s.res.science+=10}},
 {id:'megaflood',t:'فيضان استثنائي',m:'فيضان عظيم غمر الحقول بالطمي الخصب. +100 غذاء.',f:s=>{s.res.food+=100}},
 {id:'goldvein',t:'عرق ذهب جديد',m:'عثر المنقبون على عرق ذهب غني في الصحراء. +80 ذهب.',f:s=>{s.res.gold+=80}},
 {id:'seastorm',t:'عاصفة بحرية',m:'عاصفة ضربت المراكب فتضررت الأخشاب. -25 خشب.',f:s=>{s.res.wood=Math.max(0,s.res.wood-25)}}
];
const PERS={trader:{n:'تجار',d:'يحبون التجارة: الاتفاقيات تربح أكثر'},warlike:{n:'محاربون',d:'يغيرون كثيراً لكنهم يحترمون القوة'},proud:{n:'فخورون',d:'لا تؤثر فيهم الهدايا كثيراً'}};
const NEIGH_DEF=[
 {id:'nubia',p:'trader',n:'بلاد النوبة',i:'🏹',dir:'جنوب',x:22,y:41,base:14,grow:.07},
 {id:'hyksos',p:'warlike',n:'الهكسوس',i:'🐎',dir:'شرق',x:41,y:20,base:20,grow:.09},
 {id:'libya',p:'proud',n:'قبائل ليبيا',i:'🛡️',dir:'غرب',x:2,y:22,base:12,grow:.06}
];
let S=null;
function idx(x,y){return y*W+x}
function inb(x,y){return x>=0&&y>=0&&x<W&&y<H}
function genMap(seed){
  rnd=mulberry(seed);
  const n=[];
  const ph=[rnd()*6,rnd()*6,rnd()*6];
  const amp=2.5+rnd()*4.5,fq=.12+rnd()*.12,band=4.6+rnd()*2.2,hillT=.02+rnd()*.28,dune=rnd(),wide=1.5+rnd()*.7;
  S0style={amp,fq,band,hillT,dune,wide};
  function noise(x,y){return (Math.sin(x*.21+ph[0])+Math.sin(y*.27+ph[1])+Math.sin((x+y)*.13+ph[2]))/3}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const cx=W/2+Math.sin(y*fq+ph[0])*amp+Math.sin(y*.07+ph[1])*3;
    const d=Math.abs(x-cx);
    let t;
    if(y<3) t=TILE.WATER;
    else if(d<wide) t=TILE.RIVER;
    else if(d<band) t=noise(x,y)>-.7?TILE.FERTILE:TILE.GRASS;
    else if(d<band+3.5) t=noise(x,y)>hillT?TILE.HILL:(rnd()<.3?TILE.GRASS:TILE.DESERT);
    else t=noise(x,y)>hillT+.05?TILE.HILL:TILE.DESERT;
    if(y<7&&d<9&&t!==TILE.RIVER&&t!==TILE.WATER) t=rnd()<.7?TILE.FERTILE:TILE.GRASS;
    n.push({t,b:null,lvl:0});
  }
  return n;
}
let S0style=null;
function startNew(diff){const el=document.getElementById('seedIn');const sd=seedFrom(el?el.value:'');closeModal();newGame(sd,diff);save();renderAll();toast('🌍 بدأت حضارة جديدة (بذرة '+S.seed+')')}
function seedFrom(txt){txt=String(txt||'').trim();if(!txt)return 0;if(/^\d+$/.test(txt))return (+txt%1000000000)||1;let h=2166136261;for(const ch of txt){h^=ch.codePointAt(0);h=Math.imul(h,16777619)}return (h>>>0)%1000000000||1}
function hv(x,y){return ((x*73856093)^(y*19349663)^((S.seed||1)*83492791))>>>0}
function drawSoldier(c,u,x,y,t,k,sc,enemy,dir){
  sc=sc||1.5;dir=dir||1;const run=Math.sin(t/180+k),b=Math.abs(run)*1.4;
  c.save();c.translate(x,y);c.scale(sc*dir,sc);x=0;y=0;
  c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(0,1,u==='chariot'?13:5.5,2.2,0,0,7);c.fill();
  const skin='#e3b98a',main=enemy?{spear:'#a83232',archer:'#8a4a22',guard:'#6a2a6a',chariot:'#a83232'}[u]:{spear:'#2f6fa5',archer:'#3b8a3b',guard:'#d4a017',chariot:'#2f6fa5'}[u];
  if(u==='chariot'){
    const gl=run*2.4;
    c.fillStyle='#7a4a22';c.beginPath();c.ellipse(11,-9-b*.5,8,4.5,0,0,7);c.fill();            // horse body
    c.beginPath();c.moveTo(17,-11);c.lineTo(22,-17);c.lineTo(25,-14);c.lineTo(19,-8);c.fill(); // neck/head
    c.fillStyle='#2a1a0c';c.fillRect(17,-18,3,4);c.fillStyle=enemy?'#d33':'#fc4';c.fillRect(21,-20,2,5);   // mane + plume
    c.strokeStyle='#5a3414';c.lineWidth=1.8;for(const [lx,ph] of [[6,0],[9,Math.PI],[14,Math.PI*.5],[17,Math.PI*1.5]]){const a=Math.sin(t/110+ph)*3;c.beginPath();c.moveTo(lx,-6);c.lineTo(lx+a,0);c.stroke()}
    c.strokeStyle='#4a3018';c.lineWidth=1.3;c.beginPath();c.moveTo(18,-7);c.lineTo(2,-6);c.stroke();                // pole
    c.fillStyle=main;c.fillRect(-9,-12,12,7);c.fillStyle='#d8b377';c.fillRect(-9,-8,12,1.4);                         // cart box
    const wa=t/90;c.strokeStyle='#3a2410';c.lineWidth=1.4;c.beginPath();c.arc(-3,-3,4,0,7);c.stroke();for(let q=0;q<4;q++){c.beginPath();c.moveTo(-3,-3);c.lineTo(-3+Math.cos(wa+q*1.57)*4,-3+Math.sin(wa+q*1.57)*4);c.stroke()}
    c.fillStyle=skin;c.beginPath();c.arc(-4,-17,2.4,0,7);c.fill();c.fillStyle=enemy?'#6a1a1a':'#c0912a';c.fillRect(-6.5,-20,5,2);c.fillStyle='#f4f0e0';c.fillRect(-6,-15,4,4);
    c.strokeStyle='#ddd';c.lineWidth=1;c.beginPath();c.moveTo(-1,-13);c.lineTo(5,-20+gl*.2);c.stroke();
    c.restore();return}
  const leg=run*2;
  c.fillStyle=skin;c.fillRect(-2.6+leg*.5,-3,2,3.5);c.fillRect(.7-leg*.5,-3,2,3.5);
  c.fillStyle='#f4f0e0';c.beginPath();c.moveTo(-3.6,-8-b);c.lineTo(3.6,-8-b);c.lineTo(4.4,-3-b*.4);c.lineTo(-4.4,-3-b*.4);c.fill();   // kilt
  c.fillStyle=main;c.fillRect(-3.4,-13-b,6.8,6);                                                                   // torso
  c.fillStyle=skin;c.beginPath();c.arc(0,-16.2-b,2.7,0,7);c.fill();
  if(u==='spear'){
    c.fillStyle=enemy?'#6a2020':'#8a5a22';c.fillRect(-2.8,-19.4-b,5.6,2);                                          // cap
    c.strokeStyle='#8a6a3a';c.lineWidth=1.4;c.beginPath();c.moveTo(6,1);c.lineTo(6,-23-b);c.stroke();c.fillStyle='#d6d6dc';c.beginPath();c.moveTo(6,-27-b);c.lineTo(4.4,-22-b);c.lineTo(7.6,-22-b);c.fill();
    c.fillStyle='#b8793a';c.strokeStyle='#4a3018';c.lineWidth=.8;c.beginPath();c.ellipse(-5.2,-9-b,3,5,0,0,7);c.fill();c.stroke();c.fillStyle='#f3d28a';c.fillRect(-5.8,-12-b,1.2,6)}
  else if(u==='archer'){
    c.fillStyle=enemy?'#3a2410':'#2a2a2a';c.fillRect(-3,-19.2-b,6,2.2);c.fillRect(-3.4,-18-b,1.4,5);                // wig
    c.strokeStyle='#6b4a22';c.lineWidth=1.6;c.beginPath();c.arc(6,-10-b,7,-1.3,1.3);c.stroke();c.strokeStyle='#eee';c.lineWidth=.6;c.beginPath();c.moveTo(6+7*Math.cos(-1.3),-10-b+7*Math.sin(-1.3));c.lineTo(6+7*Math.cos(1.3),-10-b+7*Math.sin(1.3));c.stroke();
    c.fillStyle='#6b4a22';c.fillRect(-6.5,-12-b,2.6,6);c.fillStyle='#ccc';c.fillRect(-6.3,-13-b,.8,1.4);c.fillRect(-5.2,-13-b,.8,1.4)}   // quiver
  else if(u==='guard'){
    c.fillStyle='#e8d070';c.beginPath();c.moveTo(-3.4,-19.6-b);c.lineTo(3.4,-19.6-b);c.lineTo(4.4,-12-b);c.lineTo(2.8,-14-b);c.lineTo(-2.8,-14-b);c.lineTo(-4.4,-12-b);c.fill();
    c.fillStyle='#1d3f8a';c.fillRect(-3,-15-b,.9,3);c.fillRect(2.1,-15-b,.9,3);c.fillRect(-3.4,-8.5-b,6.8,1.6);
    c.fillStyle='#ffd36b';c.fillRect(-3.4,-13-b,6.8,1.5);                                                          // collar
    c.strokeStyle='#d4a017';c.lineWidth=1.6;c.beginPath();c.moveTo(6.2,1);c.lineTo(6.2,-20-b);c.stroke();c.fillStyle='#fff3b0';c.beginPath();c.arc(6.2,-21.4-b,2,0,7);c.fill();
    c.fillStyle='#f4f0e0';c.strokeStyle='#d4a017';c.lineWidth=1;c.beginPath();c.ellipse(-5.3,-9-b,3.2,5.5,0,0,7);c.fill();c.stroke()}
  c.restore();
}
function drawWorker(c,tool,x,y,t,k){
  const sw=Math.sin(t/200+k),b=Math.abs(sw)*1.2;c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(x,y,4,1.6,0,0,7);c.fill();
  const bend=tool==='hoe'?Math.abs(sw)*2:0;
  c.fillStyle='#f3d9a4';c.beginPath();c.arc(x+bend,y-11-b+bend*.6,2.3,0,7);c.fill();
  c.fillStyle=tool==='rod'?'#e8e0c8':'#d8c8a0';c.fillRect(x-2.5+bend*.5,y-9-b+bend*.5,5,7);c.fillStyle='#f1c40f';c.fillRect(x-3+bend,y-13.5-b+bend*.6,6,1.6);
  c.fillStyle='#4a3018';c.fillRect(x-2.5,y-2,2,2.5);c.fillRect(x+.5,y-2,2,2.5);
  c.strokeStyle='#6b4a22';c.lineWidth=1.3;c.beginPath();
  if(tool==='hoe'){c.moveTo(x+3,y-8);c.lineTo(x+7+sw*2,y);c.stroke();c.strokeStyle='#999';c.beginPath();c.moveTo(x+7+sw*2,y);c.lineTo(x+9+sw*2,y)}
  else if(tool==='axe'||tool==='pick'){const a=-1.2+sw*1.1;c.moveTo(x+2,y-8);c.lineTo(x+2+Math.cos(a)*9,y-8+Math.sin(a)*9);c.stroke();c.strokeStyle='#aaa';c.lineWidth=2;c.beginPath();c.moveTo(x+2+Math.cos(a)*9,y-8+Math.sin(a)*9);c.lineTo(x+2+Math.cos(a+.5)*10,y-8+Math.sin(a+.5)*10)}
  else{c.moveTo(x+2,y-8);c.lineTo(x+11,y-17);c.stroke();c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=.6;c.beginPath();c.moveTo(x+11,y-17);c.lineTo(x+11,y-8+sw)}
  c.stroke();
}
function drawCity(c,x,y,col,conq,t,k){
  const w=T*1.9,h=T*1.3,l=x-w/2,tp=y-h/2;c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(x,y+h/2,w*.55,6,0,0,7);c.fill();
  c.fillStyle='#b9a27a';c.fillRect(l,tp+h*.35,w,h*.65);c.fillStyle='#8c7650';for(let i=0;i<7;i++)c.fillRect(l+i*(w/7)+1,tp+h*.35-5,w/7-3,6);
  c.fillStyle='#8c7650';c.fillRect(l,tp+h*.85,w,3);
  for(let i=0;i<3;i++){c.fillStyle=['#d8b377','#cfa266','#e0c08a'][i];c.fillRect(l+6+i*w*.28,tp+h*.5,w*.2,h*.3);c.fillStyle=col;c.fillRect(l+6+i*w*.28,tp+h*.5-3,w*.2,4);c.fillStyle='#3a2410';c.fillRect(l+6+i*w*.28+w*.07,tp+h*.62,w*.06,h*.18)}
  c.fillStyle='#a58d64';c.fillRect(l-4,tp+h*.1,9,h*.9);c.fillRect(l+w-5,tp+h*.1,9,h*.9);c.fillStyle='#7a6642';c.fillRect(l-6,tp+h*.1-4,13,5);c.fillRect(l+w-7,tp+h*.1-4,13,5);
  const wv=Math.sin(t/260+k)*2.2;c.strokeStyle='#4a3018';c.lineWidth=1.5;c.beginPath();c.moveTo(l+w/2,tp+h*.35);c.lineTo(l+w/2,tp-6);c.stroke();c.fillStyle=conq?'#2f9f4f':col;c.beginPath();c.moveTo(l+w/2,tp-6);c.lineTo(l+w/2+13+wv,tp-2);c.lineTo(l+w/2,tp+3);c.fill();
}
let BATTLE=null;
function drawCamel(c,x,y,t,ph,dir,col){c.save();c.translate(x,y+Math.sin(t/160+ph)*1.5);c.scale(dir,1);c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(0,9,10,3,0,0,7);c.fill();
 c.fillStyle='#b98b4a';c.fillRect(-8,0,16,7);c.beginPath();c.arc(-2,-1,5,Math.PI,0);c.arc(4,-1,4,Math.PI,0);c.fill();
 const l=Math.sin(t/120+ph)*2;c.fillRect(-7+l,6,2,6);c.fillRect(-2-l,6,2,6);c.fillRect(2+l,6,2,6);c.fillRect(6-l,6,2,6);
 c.fillRect(7,-6,3,8);c.beginPath();c.ellipse(11,-6,3.2,2,0,0,7);c.fill();c.fillStyle=col;c.fillRect(-5,-5,9,4);c.fillStyle='#e8d9b0';c.fillRect(-4,-9,7,4);c.restore()}
function drawCaravan(c,ax,ay,bx,by,t,u,col,n){const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1;
 for(let k=0;k<n;k++){let v=(u-k*.035+2)%1;const out=((Math.floor((t/9000+k*0)))%2)===0;const x=ax+dx*v,y=ay+dy*v;drawCamel(c,x,y-4,t,k*1.3,dx>=0?1:-1,col);
  c.fillStyle='rgba(214,185,130,'+(.25)+')';for(let q=1;q<4;q++){c.beginPath();c.arc(x-Math.sign(dx)*(q*7)+Math.sin(t/200+q)*2,y+6-q*2,3+q*.8,0,7);c.fill()}}}
function drawBattle(c,time){if(!BATTLE)return;if(BATTLE.t0===null)BATTLE.t0=time;const e=(time-BATTLE.t0)/1000;if(e>5){BATTLE=null;return}
 const cx=(S.cx+.5)*T,cy=(S.cy+.5)*T;c.save();
 const ang=BATTLE.a,rx=cx+Math.cos(ang)*T*5,ry=cy+Math.sin(ang)*T*5;
 const KS=['spear','archer','chariot','spear','guard','archer','spear','chariot'];
 for(let i=0;i<8;i++){const d=Math.min(1,e/2.5);const px=rx+(cx+Math.cos(ang)*T*2.2-rx)*d+Math.sin(i*2.1)*T*.8,py=ry+(cy+Math.sin(ang)*T*2.2-ry)*d+Math.cos(i*1.7)*T*.8;drawSoldier(c,KS[i],px,py,time,i,1.35,true,Math.cos(ang)>0?-1:1)}
 const DS=['guard','spear','archer','spear','chariot','spear'];
 for(let i=0;i<6;i++){const px=cx+Math.cos(ang)*T*1.6+Math.sin(i*1.9)*T*.7,py=cy+Math.sin(ang)*T*1.6+Math.cos(i*2.3)*T*.7;drawSoldier(c,DS[i],px,py,time,i+3,1.35,false,Math.cos(ang)>0?1:-1)}
 if(e>1.5){const mx=cx+Math.cos(ang)*T*2,my=cy+Math.sin(ang)*T*2;for(let i=0;i<5;i++){const ph=(time/200+i*1.3)%2;c.fillStyle='rgba(255,'+(200-i*20)+',80,'+(1-ph/2)+')';c.beginPath();c.arc(mx+Math.sin(i*3+time/50)*T*.7,my-ph*8+Math.cos(i*2)*T*.5,3+ph*3,0,7);c.fill()}
  c.fillStyle='rgba(120,100,80,.25)';for(let i=0;i<4;i++){c.beginPath();c.arc(mx+Math.sin(i*2+time/400)*T,my-6-e*3%20,10+i*3,0,7);c.fill()}}
 c.font='bold 16px sans-serif';c.textAlign='center';c.fillStyle='#ff6a4a';c.strokeStyle='#000';c.lineWidth=3;const msg=BATTLE.win?'صدّينا الغارة!':'غارة على المدينة!';c.strokeText('⚔ '+msg,cx,cy-T*4.2);c.fillText('⚔ '+msg,cx,cy-T*4.2);c.restore()}
function terraform(b,x,y){
  const near=(r,f)=>{let n=0;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const X=x+dx,Y=y+dy;if(!inb(X,Y))continue;if(Math.hypot(dx,dy)>r+.3)continue;if(f(S.tiles[idx(X,Y)],X,Y))n++}return n};
  if(b==='sphinx'){const n=near(3,(t,X,Y)=>{if(t.t===TILE.DESERT&&!t.b){t.t=TILE.GRASS;t.green=1;return true}});if(n){addLog('أبو الهول يحرس الرمال: اخضرّت '+n+' خانة صحراوية حوله.');toast('🌿 اخضرّت '+n+' خانة حول أبو الهول')}}
  else if(b==='abusimbel'){let c=0;near(4,(t,X,Y)=>{if(c<3&&t.t===TILE.DESERT&&!t.b&&!t.r&&Math.hypot(X-x,Y-y)>1.5&&rnd()<.4){t.r='oasis';c++;return true}});if(c<2)near(5,(t,X,Y)=>{if(c<3&&t.t===TILE.DESERT&&!t.b&&!t.r){t.r='oasis';c++;return true}});if(c){addLog('ظهرت '+c+' واحات حول معبد أبو سمبل.');toast('🌴 ظهرت '+c+' واحات جديدة')}}
  else if(b==='pyramid'){const n=near(3,(t,X,Y)=>{if(t.t===TILE.DESERT){t.sacred=1;return true}});let g=0;near(4,(t,X,Y)=>{if(g<2&&(t.t===TILE.DESERT||t.t===TILE.HILL)&&!t.b&&!t.r&&Math.hypot(X-x,Y-y)>1.5){t.r='gold';g++;return true}});addLog('الهرم يقدّس الأرض حوله'+(g?' وكُشف الذهب في '+g+' خانات':'')+'.');toast('✨ أرض مقدسة حول الهرم')}
}
function wonderFx(c,time){
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=S.tiles[idx(x,y)];const b=t.b;if(!b)continue;
    if(b==='pyramid'){const cx=(x+.5)*T,cy=(y+.5)*T;const g=c.createRadialGradient(cx,cy,T*.5,cx,cy,T*3.3);const a=.22+.08*Math.sin(time/700);g.addColorStop(0,'rgba(255,215,110,'+a+')');g.addColorStop(1,'rgba(255,215,110,0)');c.fillStyle=g;c.fillRect(cx-T*3.4,cy-T*3.4,T*6.8,T*6.8)}
    else if(b==='karnak'){const dx=Math.sign(S.cx-x),dy=Math.sign(S.cy-y);let px=x,py=y;const pts=[];while(px!==S.cx&&pts.length<14){px+=dx;pts.push([px,py])}while(py!==S.cy&&pts.length<24){py+=dy;pts.push([px,py])}
      pts.forEach(([ax,ay],i)=>{if(i<1||t===S.tiles[idx(ax,ay)])return;const tt=S.tiles[idx(ax,ay)];if(tt.b||tt.t===TILE.WATER||tt.t===TILE.RIVER)return;const horiz=ax!==px||py===y;for(const sgn of [-1,1]){const sx=(ax+.5)*T+(horiz?0:sgn*T*.32),sy=(ay+.5)*T+(horiz?sgn*T*.32:0);c.fillStyle='#b89a62';c.fillRect(sx-3,sy-2,6,5);c.fillStyle='#9a7e4c';c.fillRect(sx-2,sy-5,4,4)}})}
    else if(b==='lighthouse'){const cx=(x+.5)*T,cy=(y+.5)*T;for(let k=0;k<2;k++){const a=time/2600+k*Math.PI,rx=cx+Math.cos(a)*T*2.4,ry=cy+Math.sin(a)*T*1.2;c.save();c.translate(rx,ry);c.fillStyle='#6a4a22';c.beginPath();c.moveTo(-9,3);c.lineTo(9,3);c.lineTo(6,9);c.lineTo(-6,9);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(0,3);c.lineTo(0,-12);c.lineTo(Math.cos(a)>0?10:-10,2);c.fill();c.restore()}
      c.strokeStyle='rgba(255,255,255,.18)';c.setLineDash([5,6]);c.beginPath();c.ellipse(cx,cy,T*2.4,T*1.2,0,0,7);c.stroke();c.setLineDash([])}
    else if(b==='sphinx'){const cx=(x+.5)*T,cy=(y+.5)*T;c.fillStyle='rgba(120,200,90,.10)';c.beginPath();c.arc(cx,cy,T*3.2,0,7);c.fill()}
  }
}
function drawRing(c,time){let wn=0,x0=99,y0=99,x1=-1,y1=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const b=S.tiles[idx(x,y)].b;if(!b)continue;if(b==='wall')wn++;if(Math.abs(x-S.cx)+Math.abs(y-S.cy)>12)continue;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(wn<4||x1<0)return;x0=(x0-1)*T;y0=(y0-1)*T;x1=(x1+2)*T;y1=(y1+2)*T;const lvl=wn>=16?3:wn>=8?2:1;
 const col=[['#a98a5a','#7d643c'],['#b9b3a2','#8a8472'],['#d8d0b8','#9c9478']][lvl-1],th=[5,7,9][lvl-1];
 c.save();c.lineJoin='round';c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=th+3;c.strokeRect(x0+2,y0+3,x1-x0,y1-y0);
 c.strokeStyle=col[1];c.lineWidth=th+2;c.strokeRect(x0,y0,x1-x0,y1-y0);c.strokeStyle=col[0];c.lineWidth=th-1;c.strokeRect(x0,y0,x1-x0,y1-y0);
 c.fillStyle=col[1];const step=14;const cren=(ax,ay,bx,by)=>{const L=Math.hypot(bx-ax,by-ay);for(let d=0;d<L;d+=step){const px=ax+(bx-ax)*d/L,py=ay+(by-ay)*d/L;c.fillRect(px-2,py-th/2-3,4,3)}};
 cren(x0,y0,x1,y0);cren(x0,y1,x1,y1);cren(x0,y0,x0,y1);cren(x1,y0,x1,y1);
 if(lvl>=2){for(const [tx,ty] of [[x0,y0],[x1,y0],[x0,y1],[x1,y1]]){c.fillStyle=col[0];c.fillRect(tx-9,ty-12,18,20);c.fillStyle=col[1];for(let k=0;k<3;k++)c.fillRect(tx-9+k*7,ty-16,4,5);c.fillRect(tx-2,ty-4,4,8)}}
 const gx=(x0+x1)/2,gy=y1;c.fillStyle='#4a3018';c.fillRect(gx-9,gy-8,18,14);c.fillStyle=col[1];c.fillRect(gx-12,gy-12,24,5);
 if(lvl>=3){for(const [tx,ty] of [[(x0+x1)/2,y0],[x0,(y0+y1)/2],[x1,(y0+y1)/2]]){c.fillStyle=col[0];c.fillRect(tx-7,ty-10,14,16);c.fillStyle=col[1];c.fillRect(tx-7,ty-13,4,4);c.fillRect(tx+3,ty-13,4,4);c.strokeStyle='#4a3018';c.lineWidth=1.5;c.beginPath();c.moveTo(tx,ty-10);c.lineTo(tx,ty-22);c.stroke();c.fillStyle='#c33';const w=Math.sin(time/250+tx)*2;c.beginPath();c.moveTo(tx,ty-22);c.lineTo(tx+9+w,ty-19);c.lineTo(tx,ty-16);c.fill()}}
 c.restore()}
function drawPalm(c,x,y,t,k){const sw=Math.sin(t/700+k)*2;c.strokeStyle='#6b4a22';c.lineWidth=2.5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+1+sw*.4,y-9,x+sw,y-17);c.stroke();c.strokeStyle='#2f8f3a';c.lineWidth=2;for(let a=-2;a<=2;a++){c.beginPath();c.moveTo(x+sw,y-17);c.quadraticCurveTo(x+sw+a*6,y-22+Math.abs(a)*2,x+sw+a*9,y-14+Math.abs(a)*3+sw*.3);c.stroke()}c.fillStyle='#a8742a';c.beginPath();c.arc(x+sw-1,y-16,1.5,0,7);c.fill()}
function drawReeds(c,x,y,t,k){c.strokeStyle='#4f7a2a';c.lineWidth=1.6;for(let i=0;i<5;i++){const bx=x+i*3-6,sw=Math.sin(t/500+k+i)*1.5;c.beginPath();c.moveTo(bx,y);c.quadraticCurveTo(bx+sw*.5,y-7,bx+sw,y-13-(i%3)*2);c.stroke();if(i%2===0){c.fillStyle='#7a5530';c.fillRect(bx+sw-1,y-16-(i%3)*2,2,4)}}}
let DIFF=1;
function newGame(seed,diff){setTimeout(()=>{if(S&&S.day<5&&S.coach===undefined)S.coach=0},0);
  if(diff!==undefined)DIFF=diff;
  seed=seed||((Math.random()*1e9)|0);
  const tiles=genMap(seed);
  S={seed,diff:DIFF,hist:[],day:0,pop:12,res:{food:140,wood:90,stone:40,gold:40,science:0,culture:0},
     tiles,techs:{},research:null,rp:0,army:{spear:2,archer:0,chariot:0,guard:0},
     events:[],log:[],caravans:{},neigh:NEIGH_DEF.map(d=>({id:d.id,str:d.base,rel:50,tribute:0,conquered:false})),
     speed:1,wonder:false,score:0,raidIn:90,built:0,seenIntro:false,
     flags:{}};
  let sx=Math.floor(W/2),sy=14;
  for(let y=10;y<30;y++){let ok=false;for(let x=sx-9;x<sx+9;x++){if(tiles[idx(x,y)].t===TILE.FERTILE||tiles[idx(x,y)].t===TILE.GRASS){sx=x;sy=y;ok=true;break}}if(ok)break}
  S.cx=sx;S.cy=sy;
  {const want=[['gold',[3,4],7],['cedar',[5],6],['oasis',[3],4]];
   for(const [k,types,n] of want){let c=0,tries=0;while(c<n&&tries<2000){tries++;const x=2+((rnd()*(W-4))|0),y=6+((rnd()*(H-9))|0);const t=tiles[idx(x,y)];if(!t.r&&!t.b&&types.includes(t.t)&&Math.hypot(x-sx,y-sy)>2&&(k!=='oasis'||true)){t.r=k;if(k==='oasis')t.t=TILE.FERTILE;c++}}}}
  placeInitial();
  addLog('بدأت قريتك على ضفة النيل. ابنِ المزارع والبيوت واحرص على الغذاء.');
}
function placeInitial(){
  const spots=[[0,0,'house'],[1,0,'house'],[0,1,'farm'],[-1,0,'farm'],[0,-1,'lumber']];
  for(const [dx,dy,b] of spots){
    let x=S.cx+dx,y=S.cy+dy;
    if(inb(x,y)&&canPlace(b,x,y,true)) S.tiles[idx(x,y)].b=b;
  }
}
function hist(m){S.hist=S.hist||[];S.hist.unshift('سنة '+(Math.floor(S.day/360)+1)+' يوم '+(S.day%360)+': '+m)}
function addLog(m){S.log.unshift('يوم '+S.day+': '+m);if(S.log.length>60)S.log.pop()}
function fmt(n){n=Math.floor(n);return n>=10000?(n/1000).toFixed(1)+'k':String(n)}
function countB(b){let c=0;for(const t of S.tiles)if(t.b===b)c++;return c}
function hasTech(k){return !!S.techs[k]}
function afford(cost){for(const k in cost)if(S.res[k]<cost[k])return false;return true}
function pay(cost){for(const k in cost)S.res[k]-=cost[k]}
function costStr(c){const ic={food:'🌾',wood:'🪵',stone:'🪨',gold:'🪙',science:'🔬',culture:'🎭'};return Object.keys(c).map(k=>ic[k]+c[k]).join(' ')}
function adj(x,y,types){for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(inb(nx,ny)&&types.includes(S.tiles[idx(nx,ny)].t))return true}return false}
function canPlace(b,x,y,free){
  const t=S.tiles[idx(x,y)];
  if(t.b)return false;
  if(t.t===TILE.WATER||t.t===TILE.RIVER)return false;
  const d=BUILD[b];
  if(d.t&&!d.t.includes(t.t))return false;
  if(d.near&&!adj(x,y,d.near))return false;
  if(d.unique&&countB(b)>0)return false;
  if(!free){let near=false;for(let dy=-3;dy<=3&&!near;dy++)for(let dx=-3;dx<=3;dx++){const nx=x+dx,ny=y+dy;if(inb(nx,ny)&&S.tiles[idx(nx,ny)].b){near=true;break}}if(!near)return false}
  return true;
}
function whyNot(b,x,y){
  const t=S.tiles[idx(x,y)],d=BUILD[b];
  if(t.b)return 'المكان مشغول';
  if(t.t<=1)return 'لا يمكن البناء على الماء';
  if(d.t&&!d.t.includes(t.t))return 'الأرض غير مناسبة: '+d.n+' يحتاج '+d.t.map(i=>TNAME[i]).join(' أو ');
  if(d.near&&!adj(x,y,d.near))return 'يجب أن يكون بجوار النهر';
  if(d.unique&&countB(b)>0)return 'مبني بالفعل';
  if(!canPlace(b,x,y,false))return 'ابنِ بالقرب من مبانيك الحالية';
  return '';
}
const QUESTS=[
 {id:'q1',t:'ابنِ 3 مزارع',c:()=>countB('farm')>=3,r:{wood:60}},
 {id:'q2',t:'ابنِ 4 بيوت',c:()=>countB('house')>=4,r:{stone:40}},
 {id:'q3',t:'اكتشف تقنية واحدة',c:()=>Object.keys(S.techs).length>=1,r:{gold:40}},
 {id:'q4',t:'ابلغ 40 نسمة',c:()=>S.pop>=40,r:{food:100,wood:60}},
 {id:'q5',t:'ابنِ ثكنة ودرّب 5 جنود',c:()=>countB('barracks')>0&&totalArmy()>=5,r:{gold:60}},
 {id:'q6',t:'أرسل قافلة تجارة',c:()=>Object.values(S.caravans).some(v=>v>0),r:{gold:80,stone:50}},
 {id:'q7',t:'ابلغ 120 نسمة',c:()=>S.pop>=120,r:{gold:100,stone:100}},
 {id:'q8',t:'ادخل المملكة الوسطى',c:()=>era()>=2,r:{gold:200,culture:50}},
 {id:'q9',t:'اخضع جاراً',c:()=>S.neigh.some(n=>n.conquered),r:{gold:300,stone:200}},
 {id:'q10',t:'ابنِ الهرم الأكبر',c:()=>countB('pyramid')>0,r:{gold:500,culture:300}},
 {id:'q11',t:'ابنِ مدرسة ومصيدة أسماك',c:()=>countB('school')>0&&countB('fishery')>0,r:{gold:120,wood:100}},
 {id:'q12',t:'اكتشف 8 تقنيات',c:()=>Object.keys(S.techs).length>=8,r:{gold:150,stone:120}},
 {id:'q13',t:'تحالف مع جار',c:()=>S.neigh.some(n=>n.ally||n.conquered),r:{gold:200}},
 {id:'q14',t:'أصدر سياستين',c:()=>Object.keys(pols()).length>=2,r:{culture:100,gold:100}},
 {id:'q15',t:'ابنِ أعجوبتين',c:()=>['pyramid','sphinx','lighthouse','greatlib','karnak'].filter(b=>countB(b)>0).length>=2,r:{gold:600,culture:300}},
 {id:'q16',t:'ابلغ 300 نسمة',c:()=>S.pop>=300,r:{gold:300,food:300}},
 {id:'q17',t:'ارفع تدريب الجيش للمستوى 3',c:()=>(S.upg||0)>=3,r:{gold:300,stone:200}},
 {id:'q18',t:'اجمع 1500 ثقافة',c:()=>S.res.culture>=1500,r:{gold:400}},
 {id:'q19',t:'ادخل العصر الذهبي',c:()=>era()>=4,r:{gold:600,culture:400}},
 {id:'q20',t:'ابنِ الأعاجيب الخمس',c:()=>['pyramid','sphinx','lighthouse','greatlib','karnak'].every(b=>countB(b)>0),r:{gold:2000,culture:1000}},
];
const ACH=[
 {id:'a1',t:'🌱 البداية',d:'عش 100 يوم',c:()=>S.day>=100},
 {id:'a2',t:'👥 مدينة',d:'200 نسمة',c:()=>S.pop>=200},
 {id:'a3',t:'📚 عالِم',d:'6 اكتشافات',c:()=>Object.keys(S.techs).length>=6},
 {id:'a4',t:'🏺 أمين الخزينة',d:'1000 ذهب',c:()=>S.res.gold>=1000},
 {id:'a5',t:'🎭 راعي الفنون',d:'500 ثقافة',c:()=>S.res.culture>=500},
 {id:'a6',t:'🛡️ المدافع',d:'صد 3 هجمات',c:()=>(S.flags.repelled||0)>=3},
 {id:'a7',t:'👑 الفرعون',d:'أخضع الجيران الثلاثة',c:()=>S.neigh.every(n=>n.conquered)},
 {id:'a9',t:'🌟 النصر الأكبر',d:'ابنِ الأعاجيب الستة بعد سر الخلود',c:()=>!!S.grand},
 {id:'a8',t:'⏳ الخلود',d:'عش 3 سنوات (1080 يوم)',c:()=>S.day>=1080}
];
ACH.push(
 {id:'n1',t:'🏺 الورع',d:'ابلغ بركة المستوى 3 من إلهك',c:()=>!!S.god&&faithTier()>=3,r:30},
 {id:'n2',t:'🔺 باني الأهرام',d:'أكمل الهرم الأكبر (12 طبقة)',c:()=>(S.pyr||0)>=12,r:40},
 {id:'n3',t:'🗺️ سيد مصر',d:'اضمم كل مقاطعات مصر',c:()=>!!S.prov&&Object.keys(PROV).every(k=>S.prov[k]),r:60},
 {id:'n4',t:'⛵ أمير البحار',d:'امتلك 4 سفن',c:()=>(S.ships||0)>=4,r:20},
 {id:'n5',t:'🎖️ القائد الأعلى',d:'اوصل بقائدك للمستوى 6',c:()=>!!S.gen&&S.gen.lvl>=6,r:30},
 {id:'n6',t:'📖 سلالة حاكمة',d:'تعاقب 3 حكام',c:()=>(S.line||[]).length>=3,r:25},
 {id:'n7',t:'📜 راوي القصص',d:'أنهِ 5 قصص أحداث',c:()=>(S.chainDone||[]).length>=5,r:25},
 {id:'n8',t:'🎆 صاحب المهرجانات',d:'احضر عيداً في مدينتك',c:()=>S.fest0!==undefined,r:15},
 {id:'n9',t:'💰 الثري',d:'3000 ذهب',c:()=>S.res.gold>=3000,r:30},
 {id:'n10',t:'🌍 قوة عظمى',d:'500 نسمة',c:()=>S.pop>=500,r:40}
);
function checkQuests(){
  S.q=S.q||{};S.ach=S.ach||{};
  const q=QUESTS.find(x=>!S.q[x.id]);
  if(q&&q.c()){S.q[q.id]=1;for(const k in q.r)S.res[k]+=q.r[k];addLog('أنجزت مهمة: '+q.t);hist('أنجزت: '+q.t);toast('✅ مهمة: '+q.t+' | جائزة '+costStr(q.r));sfx('win')}
  for(const a of ACH)if(!S.ach[a.id]&&a.c()){S.ach[a.id]=1;if(a.r)S.res.culture+=a.r;toast('🏅 إنجاز: '+a.t+(a.r?' (+'+a.r+' ثقافة)':''));addLog('إنجاز: '+a.t);sfx('win');S.medalNew=1}
}
const WINS=[
 {id:'cul',t:'نصر الثقافة',d:'اجمع 3000 ثقافة',c:()=>S.res.culture>=3000},
 {id:'con',t:'نصر الفتوحات',d:'اخضع الجيران الثلاثة',c:()=>S.neigh.every(n=>n.conquered)},
 {id:'pop',t:'نصر العمران',d:'اوصل لـ 600 نسمة',c:()=>S.pop>=600}
];
function checkWin(){S.won=S.won||{};for(const w of WINS)if(!S.won[w.id]&&w.c()){S.won[w.id]=1;hist(w.t);sfx('win');showModal('<h2>🏆 '+w.t+'!</h2><p>حققت: '+w.d+'<br>نقاطك: <b>'+S.score+'</b> في '+S.day+' يوم.</p><button onclick="closeModal()">أكمل اللعب</button>')}}
function curQuest(){return QUESTS.find(x=>!(S.q&&S.q[x.id]))}
let AC=null,muted=false;
let musicT=null,musicOn=safeLS.getItem('nile-music')!=='0';
let fontScale=+(safeLS.getItem('nile-font')||100);
function setFont(d){fontScale=Math.max(80,Math.min(140,fontScale+d*10));safeLS.setItem('nile-font',fontScale);document.documentElement.style.fontSize=(fontScale/100*16)+'px';document.getElementById('panel').style.fontSize=(fontScale/100)+'em';toast('حجم الخط '+fontScale+'%')}
const ERASC=[[293.7,329.6,370,440,493.9,587.3],[261.6,293.7,311.1,392,415.3,523.3],[220,246.9,261.6,329.6,349.2,440],[293.7,311.1,392,440,466.2,587.3],[329.6,370,415.3,493.9,554.4,659.3],[261.6,329.6,392,493.9,523.3,659.3]];
let ambN=null,ambG=null;
function startMusic(){
  if(musicT)return;
  try{
    AC=AC||new (window.AudioContext||window.webkitAudioContext)();
    const len=AC.sampleRate*2,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);let l=0;for(let i=0;i<len;i++){l=(l+0.02*(Math.random()*2-1))/1.02;d[i]=l*3}
    ambN=AC.createBufferSource();ambN.buffer=buf;ambN.loop=true;const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=500;bp.Q.value=.4;ambG=AC.createGain();ambG.gain.value=.0;
    const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=.12;lg.gain.value=.012;lfo.connect(lg);lg.connect(ambG.gain);lfo.start();
    ambN.connect(bp);bp.connect(ambG);ambG.connect(AC.destination);ambN.start();
    let i=0,tick2=0;
    musicT=setInterval(()=>{
      tick2++;
      if(ambG)ambG.gain.value=(muted||!musicOn||!S||S.speed===0)?0:.022;
      if(muted||!musicOn||!AC||!S||S.speed===0)return;
      const t=AC.currentTime,sc=ERASC[Math.min(5,era())];
      const o=AC.createOscillator(),g=AC.createGain();
      o.type=era()>=3?'triangle':'sine';o.frequency.value=sc[(i*3+((Math.random()*3)|0))%sc.length]*(Math.random()<.2?.5:1);i++;
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.035,t+.3);g.gain.exponentialRampToValueAtTime(.0001,t+2.2);
      o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+2.3);
      if(tick2%7===3){const dn=((S.day%16)/16);if(Math.sin(dn*Math.PI*2)>=-.1){const b=AC.createOscillator(),bg=AC.createGain();b.type='sine';b.frequency.setValueAtTime(2200,t);b.frequency.exponentialRampToValueAtTime(3300,t+.12);b.frequency.exponentialRampToValueAtTime(2600,t+.25);bg.gain.setValueAtTime(.0001,t);bg.gain.exponentialRampToValueAtTime(.015,t+.04);bg.gain.exponentialRampToValueAtTime(.0001,t+.3);b.connect(bg);bg.connect(AC.destination);b.start(t);b.stop(t+.32)}}
    },1100);
  }catch(e){}
}
document.addEventListener('pointerdown',startMusic,{once:true});
const MEL={win:[523,659,784,1047],tech:[392,523,659,784],event:[440,554,659],alarm:[220,185,220,185],build:[330,440],bad:[200,120],click:[400],gift:[523,659]};
function sfx(k){
  if(muted)return;
  try{
    AC=AC||new (window.AudioContext||window.webkitAudioContext)();
    const notes=MEL[k]||[300];const t0=AC.currentTime;
    notes.forEach((f,i)=>{const t=t0+i*.11,o=AC.createOscillator(),g=AC.createGain();
      o.type=(k==='bad'||k==='alarm')?'sawtooth':'triangle';o.frequency.setValueAtTime(f,t);
      g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);
      o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.24)});
  }catch(e){}
}
const POL={
 agr:{n:'سياسة زراعية',i:'🌾',d:'+20% غذاء',c:60},
 mil:{n:'سياسة عسكرية',i:'🗡️',d:'+25% قوة الجيش وغارات أقل',c:80},
 sci:{n:'رعاية الكتبة',i:'📜',d:'+30% علوم',c:80},
 mer:{n:'سياسة تجارية',i:'🪙',d:'+30% ذهب',c:90},
 pie:{n:'تقوى وعبادة',i:'🛕',d:'+40% ثقافة',c:70}
};
function pols(){S.pol=S.pol||{};return S.pol}
function polSlots(){return 1+era()}
function hasPol(k){return !!pols()[k]}
function togglePol(k){const p=pols();if(p[k]){delete p[k];addLog('ألغيت '+POL[k].n);return}if(Object.keys(p).length>=polSlots()){toast('❌ لا توجد خانات سياسة كافية. تطور لعصر أعلى');return}if(S.res.culture<POL[k].c){toast('❌ تحتاج '+POL[k].c+' ثقافة');return}S.res.culture-=POL[k].c;p[k]=1;addLog('أصدرت '+POL[k].n);sfx('win')}
function housing(){return 10+countB('house')*(BUILD.house.cap+(hasTech('medicine')?2:0))+countB('temple')*2}
function jobsTotal(){let j=0;for(const t of S.tiles)if(t.b&&BUILD[t.b].jobs)j+=BUILD[t.b].jobs;return j}
function workerRatio(){const j=jobsTotal();if(!j)return 1;return Math.min(1,S.pop*.6/j)}
function seasonIdx(){return Math.floor((S.day%360)/120)}
function powerOf(a){
  let p=(a.spear||0)*UNIT.spear.p+(a.archer||0)*UNIT.archer.p+(a.chariot||0)*UNIT.chariot.p+(a.guard||0)*UNIT.guard.p;
  if(hasTech('iron'))p*=1.4;
  if(hasPol('mil'))p*=1.25;
  p*=1+(S.upg||0)*.1;if(hasTech('warfare'))p*=1.15;
  if(S.gen)p*=1+S.gen.lvl*.06;
  p*=godMul().p;
  return p;
}
function defense(){return godMul().d*(S.gen&&S.gen.trait==='def'?1.1:1)*(TRAITS[ensureRuler().trait].dm||1)*(powerOf(S.army)*(1+countB('wall')*.08)+S.pop*.15)*(countB('sphinx')?1.25:1)*(countB('abusimbel')?1.15:1)*(1+(S.fort||0)*.1)}
function era(){const n=Object.keys(S.techs).length;return n>=19?5:n>=13?4:n>=9?3:n>=5?2:n>=2?1:0}
const ERA=['قرية ما قبل الأسرات','المملكة القديمة','المملكة الوسطى','الإمبراطورية الحديثة','العصر الذهبي','عصر الحكمة'];
function happy(){
  let h=50;h+=countB('temple')*4+countB('obelisk')*3+(countB('karnak')?8:0)+(countB('sphinx')?5:0)+(countB('abusimbel')?4:0)+(countB('pyramid')?5:0);
  if(S.pop>=housing()*.97)h-=10;if(S.res.food<30)h-=15;else if(S.res.food>200)h+=4;
  if(S.flags&&S.flags.lastRaid!==undefined&&S.day-S.flags.lastRaid<40)h-=12;
  if(hasPol('pie'))h+=5;h+=3*(S.flags.marriages||0);if(hasTech('medicine'))h+=3;if(hasTech('law'))h+=3;
  return Math.max(0,Math.min(100,Math.round(h)));
}
function happyFace(h){return h>=70?'😄':h>=45?'🙂':h>=30?'😟':'😡'}
function rates(){
  const wr=workerRatio(),sf=SEASON[seasonIdx()].f;
  let food=0,wood=0,stone=0,gold=0,sci=0,cul=0;
  const irr=hasTech('irrigation')?1.3:1,ast=(hasTech('astronomy')?1.15:1)*(hasTech('calendar')?1.1:1),adm=hasTech('admin')?1.4:1;
  const gran=countB('granary');
  for(const t of S.tiles){
    if(!t.b)continue;
    const lv=1+t.lvl*.5;
    switch(t.b){
      case 'farm':{const bonus=(adj2(t,[TILE.RIVER])?1.3:1)*(t.r==='oasis'?1.5:1);food+=2.5*sf*irr*ast*wr*bonus*lv;break}
      case 'lumber':wood+=2.2*wr*lv*(t.r==='cedar'?2:1);break;
      case 'quarry':stone+=2*wr*lv*(hasTech('engineering')?1.25:1);if(t.r==='gold')gold+=2.5*wr*lv;break;
      case 'market':gold+=1.4*wr*adm*lv;break;
      case 'library':sci+=1.5*wr*lv;break;
      case 'temple':cul+=1.2*wr*lv;gold+=.2;break;
      case 'port':gold+=1.8*wr*adm*lv;food+=.8*wr;break;
      case 'pyramid':cul+=6;break;
      case 'fishery':food+=2.3*wr*lv;break;
      case 'school':sci+=2.2*wr*lv;cul+=.4;break;
      case 'obelisk':cul+=1.6;break;
      case 'sphinx':cul+=4;break;
      case 'lighthouse':gold+=4;break;
      case 'greatlib':sci+=6;break;
      case 'karnak':cul+=7;break;
      case 'workshop':{const mt=hasTech('metallurgy')?1.3:1;gold+=1.1*wr*lv*mt;stone+=.8*wr*lv*mt;break}
      case 'abusimbel':cul+=5;break;
    }
  }
  sci+=.5+S.pop*.015+countB('library')*.3;
  gold+=S.pop*.04*adm;
  if(hasTech('mathematics'))sci*=1.15;if(hasTech('banking'))gold*=1.25;if(hasTech('law'))cul*=1.2;if(hasTech('philosophy')){cul*=1.3;sci*=1.3}if(hasTech('shipbuilding'))gold+=countB('port')*.5;
  if(S.storm&&S.day<S.storm){food*=.9;wood*=.9;stone*=.9}
  {const hk=happy();if(hk<30){gold*=.85;sci*=.9}else if(hk>=70){cul*=1.1;gold*=1.05}}
  if(hasPol('agr')&&food>0)food*=1.2;if(hasPol('sci'))sci*=1.3;if(hasPol('mer'))gold*=1.3;if(hasPol('pie'))cul*=1.4;
  if(countB('lighthouse'))gold+=1.2*Object.values(S.caravans).filter(v=>v>0).length;if(countB('karnak'))cul+=2;if(countB('pyramid'))cul+=1.5;
  for(const k in S.caravans)if(S.caravans[k]>0){gold+=2.5;const g=GOODS[k];if(g){const dm=nOf(k),m=(dm&&dm.deal>S.day)?1.5:1;gold+=(g.gold||0)*m;sci+=(g.sci||0)*m;cul+=(g.cul||0)*m}}
  for(const n of S.neigh)if(n.deal>S.day&&!n.conquered)gold+=NEIGH_DEF.find(d=>d.id===n.id).p==='trader'?6:4;
  for(const n of S.neigh)if(n.conquered)gold+=2.2;
  {const tr=TRAITS[ensureRuler().trait];if(tr.g)gold*=tr.g;if(tr.s)sci*=tr.s;if(tr.c)cul*=tr.c;if(tr.f&&food>0)food*=tr.f;if(tr.w){wood*=tr.w;stone*=tr.w}}
  if(S.fest&&S.day<S.fest.until){cul*=1.25;gold*=1.1}
  if(S.treaty&&S.day<S.treaty)gold*=1.12;
  {const pr=provBonus();food+=pr.f;gold+=pr.g;stone+=pr.s;cul+=pr.c;sci+=pr.sc}
  {const gm=godMul();food*=gm.f;gold*=gm.g;cul*=gm.c;sci*=gm.s;wood*=gm.w;stone*=gm.w}
  {const L=S.pyr||0;cul+=(L>=4?1:0)+(L>=8?2:0)+(L>=12?5:0);gold+=(L>=8?1.5:0)+(L>=12?3:0)}
  if(S.ships)gold+=S.ships*2.2*(countB('lighthouse')?1.25:1);
  const eat=S.pop*.2*[.85,1,1.15][S.diff===undefined?1:S.diff];
  food-=eat;
  food-=Math.max(0,S.res.food-80*(1+gran))*.012;// spoilage
  return{food,wood,stone,gold,sci,cul,eat};
}
const TRAITS={
 builder:{n:'البنّاء',i:'🏗️',w:1.15},
 warrior:{n:'المحارب',i:'⚔️',dm:1.2},
 scholar:{n:'العالِم',i:'📚',s:1.2},
 merchant:{n:'التاجر',i:'💰',g:1.18},
 pious:{n:'الورِع',i:'🏺',c:1.2},
 farmer:{n:'راعي الأرض',i:'🌾',f:1.12}
};
const TDESC=k=>({builder:'+15% خشب وحجر',warrior:'+20% دفاع',scholar:'+20% علوم',merchant:'+18% ذهب',pious:'+20% ثقافة',farmer:'+12% غذاء'})[k];
const RN1=['خوفو','تحتمس','رمسيس','أحمس','سنوسرت','أمنحتب','منتوحتب','سيتي','بيبي','مرنبتاح','حتشبسوت','نفرتاري'];
const RN2=['الأول','الثاني','الثالث','الأكبر','المنتصر','العادل','المهيب'];
function pickRuler(born,k){const tk=Object.keys(TRAITS);const r={name:RN1[(rnd()*RN1.length)|0]+' '+RN2[(rnd()*RN2.length)|0],trait:tk[(rnd()*tk.length)|0],born:born,until:born+85+((rnd()*35)|0),skin:(rnd()*3)|0,crown:(rnd()*3)|0,beard:rnd()<.7,eye:(rnd()*3)|0,fem:rnd()<.2};return r}
function ensureRuler(){if(!S.ruler){S.ruler=pickRuler(S.day);S.ruler.born=S.day;S.ruler.until=S.day+90;S.line=[]}return S.ruler}
function drawPharaoh(c,w,h,r,t){
 c.save();const sk=['#c68a54','#a9703f','#d9a572'][r.skin%3];
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3b2a5a');g.addColorStop(1,'#7a4a2a');c.fillStyle=g;c.fillRect(0,0,w,h);
 c.fillStyle='rgba(255,210,120,.18)';c.beginPath();c.arc(w/2,h*.45,h*.42,0,7);c.fill();
 c.translate(w/2,h*.55);const u=h/100;
 c.fillStyle=sk;c.beginPath();c.ellipse(0,42*u,38*u,18*u,0,Math.PI,0);c.fill();
 c.fillStyle='#e8c13d';c.beginPath();c.ellipse(0,30*u,26*u,10*u,0,0,Math.PI);c.fill();
 c.strokeStyle='#2a6fb5';c.lineWidth=3*u;c.beginPath();c.ellipse(0,30*u,22*u,7*u,0,0,Math.PI);c.stroke();
 c.fillStyle=r.gen?'#7a2a2a':'#e8c13d';c.beginPath();c.moveTo(-22*u,-26*u);c.lineTo(22*u,-26*u);c.lineTo(30*u,34*u);c.lineTo(14*u,34*u);c.lineTo(14*u,6*u);c.lineTo(-14*u,6*u);c.lineTo(-14*u,34*u);c.lineTo(-30*u,34*u);c.closePath();c.fill();
 c.strokeStyle='#2a6fb5';c.lineWidth=1.6*u;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(i*7*u,-26*u);c.lineTo(i*9*u,-20*u);c.stroke()}
 c.fillStyle=sk;c.beginPath();c.ellipse(0,-6*u,16*u,21*u,0,0,7);c.fill();
 c.fillStyle='#fff';c.beginPath();c.ellipse(-6.5*u,-9*u,3.6*u,2*u,0,0,7);c.ellipse(6.5*u,-9*u,3.6*u,2*u,0,0,7);c.fill();
 const ey=['#2a1a0a','#1d3a2a','#3a2a1a'][r.eye%3];c.fillStyle=ey;c.beginPath();c.arc(-6.5*u,-9*u,1.5*u,0,7);c.arc(6.5*u,-9*u,1.5*u,0,7);c.fill();
 c.strokeStyle='#111';c.lineWidth=1.8*u;c.beginPath();c.moveTo(-12*u,-9*u);c.lineTo(-18*u,-8*u);c.moveTo(12*u,-9*u);c.lineTo(18*u,-8*u);c.moveTo(-11*u,-13*u);c.lineTo(-2*u,-12.5*u);c.moveTo(11*u,-13*u);c.lineTo(2*u,-12.5*u);c.stroke();
 c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1.2*u;c.beginPath();c.moveTo(0,-8*u);c.lineTo(-1.5*u,0);c.lineTo(1.5*u,0);c.stroke();
 c.strokeStyle=r.fem?'#b0303a':'#6a2a1a';c.lineWidth=2.2*u;c.beginPath();c.moveTo(-5*u,7*u);c.quadraticCurveTo(0,9.5*u,5*u,7*u);c.stroke();
 if(r.beard&&!r.fem){c.fillStyle='#2a6fb5';c.fillRect(-2.5*u,13*u,5*u,14*u);c.fillStyle='#e8c13d';c.fillRect(-2.5*u,25*u,5*u,2*u)}
 const cr=r.gen?3:r.crown%3;
 if(cr===0){c.fillStyle='#f4efe0';c.beginPath();c.moveTo(-8*u,-26*u);c.quadraticCurveTo(-10*u,-44*u,0,-58*u);c.quadraticCurveTo(10*u,-44*u,8*u,-26*u);c.fill();c.fillStyle='#e8c13d';c.beginPath();c.arc(0,-58*u,2.6*u,0,7);c.fill()}
 else if(cr===1){c.fillStyle='#c0392b';c.fillRect(-10*u,-40*u,20*u,14*u);c.fillRect(-2*u,-52*u,4*u,12*u);c.fillStyle='#e8c13d';c.fillRect(-10*u,-30*u,20*u,3*u)}
 else if(cr===3){c.fillStyle='#b5812c';c.beginPath();c.ellipse(0,-26*u,19*u,16*u,0,Math.PI,0);c.fill();c.fillStyle='#d9a84a';c.fillRect(-19*u,-27*u,38*u,4*u);c.fillStyle='#c0392b';c.beginPath();c.moveTo(-3*u,-41*u);c.quadraticCurveTo(0,-62*u,16*u,-50*u);c.quadraticCurveTo(6*u,-52*u,3*u,-41*u);c.fill();c.fillStyle='#8a5a1a';c.fillRect(-2*u,-27*u,4*u,12*u)}
 else{c.fillStyle='#e8c13d';c.beginPath();c.moveTo(-20*u,-26*u);c.lineTo(-16*u,-38*u);c.lineTo(-8*u,-30*u);c.lineTo(0,-42*u);c.lineTo(8*u,-30*u);c.lineTo(16*u,-38*u);c.lineTo(20*u,-26*u);c.fill()}
 c.fillStyle='#2e9a4a';c.beginPath();c.arc(0,-27*u,2.6*u,0,7);c.fill();
 c.restore()}
function portraitURL(r,w,h){const cv=document.createElement('canvas');cv.width=w;cv.height=h;drawPharaoh(cv.getContext('2d'),w,h,r);return cv.toDataURL()}
function ageOf(r){return Math.floor(18+(S.day-r.born)/6)}
function rulerCard(r,extra){const tr=TRAITS[r.trait];return '<div style="display:flex;gap:10px;align-items:center;text-align:right"><img src="'+portraitURL(r,120,140)+'" width="96" height="112" style="border-radius:12px;border:2px solid #e8c13d;flex:none"><div><b style="font-size:17px">'+(r.fem?'الملكة ':'الفرعون ')+r.name+'</b><div class="small">'+tr.i+' '+tr.n+' · '+TDESC(r.trait)+'</div>'+(extra||'')+'</div></div>'}
function showRuler(){const r=ensureRuler();const left=Math.max(0,r.until-S.day);
 const hist2=(S.line||[]).slice(-6).reverse().map(d=>'<div class="small" style="padding:3px 0;border-bottom:1px solid #5a4630">'+TRAITS[d.trait].i+' '+d.name+' · حكم '+(d.to-d.from)+' يوماً</div>').join('');
 showModal('<h2>👑 الحاكم والأسرة</h2>'+rulerCard(r,'<div class="small">العمر '+ageOf(r)+' سنة · تولى يوم '+r.born+'<br>يتبقى نحو '+left+' يوماً من الحكم</div>')+'<h3 style="margin:10px 0 4px">🕰️ سلسلة الأسرة ('+((S.line||[]).length+1)+' حاكم)</h3>'+(hist2||'<div class="small">أول حاكم في الأسرة.</div>')+(S.fest&&S.day<S.fest.until?'<p class="small">🎆 مهرجان جارٍ: '+S.fest.n+' (+25% ثقافة، +10% ذهب)</p>':'')+'<button onclick="closeModal()">إغلاق</button>')}
function dynTick(){
 const r=ensureRuler();
 if(S.day>=r.until&&$('#modal').style.display!=='flex'){
  S.heirPending=1;const a=pickRuler(S.day),b=pickRuler(S.day);let g=0;while(b.trait===a.trait&&g++<9)b.trait=Object.keys(TRAITS)[(rnd()*6)|0];
  window.__heirs=[a,b];
  S.speed=0;
  showModal('<h2>⚰️ رحل الفرعون '+r.name+'</h2><p class="small">انتهى عهده بعد '+(S.day-r.born)+' يوماً. اختر الوريث:</p><div style="display:grid;gap:8px">'+[a,b].map((h,i)=>'<button onclick="crown('+i+')" style="text-align:right;padding:8px">'+rulerCard(h)+'</button>').join('')+'</div>');
 }
 const dm=S.day%360;
 if(!S.fest||S.day>=S.fest.until){
  if(dm===100&&S.fest0!==S.day){S.fest0=S.day;S.fest={n:'عيد وفاء النيل',until:S.day+14,ico:'🏺'};S.res.food+=20;addLog('🎆 بدأ عيد وفاء النيل: ثقافة وذهب أعلى لمدة 14 يوماً');hist('عيد وفاء النيل');toast('🎆 عيد وفاء النيل! الشوارع مزينة بالفوانيس')}
  else if(dm===300&&S.fest0!==S.day){S.fest0=S.day;S.fest={n:'عيد الحصاد',until:S.day+14,ico:'🌾'};S.res.food+=35;addLog('🎆 بدأ عيد الحصاد: ثقافة وذهب أعلى لمدة 14 يوماً');hist('عيد الحصاد');toast('🎆 عيد الحصاد! وليمة في المدينة')}
 }
}
function crown(i){const h=(window.__heirs||[])[i];if(!h)return;const old=S.ruler;S.line=S.line||[];S.line.push({name:old.name,trait:old.trait,from:old.born,to:S.day});if(S.line.length>30)S.line.shift();
 S.ruler=h;S.ruler.born=S.day;S.heirPending=0;S.res.culture+=15;addLog('👑 تُوِّج '+h.name+' ('+TRAITS[h.trait].n+')');hist('تتويج '+h.name);sfx('win');closeModal();S.speed=1;renderAll();save()}
function drawFest(time){
 if(!S.fest||S.day>=S.fest.until)return;
 const cx=S.cx*T+T/2,cy=S.cy*T+T/2,n=7;
 for(let k=0;k<3;k++){const ang=k*2.1+.4,R=T*(3+k*1.3),x1=cx+Math.cos(ang)*R,y1=cy+Math.sin(ang)*R*.8,x2=cx+Math.cos(ang+1.5)*R,y2=cy+Math.sin(ang+1.5)*R*.8;
  ctx.strokeStyle='rgba(60,40,20,.8)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x1,y1);ctx.quadraticCurveTo((x1+x2)/2,(y1+y2)/2+14,x2,y2);ctx.stroke();
  for(let i=1;i<n;i++){const f=i/n,px=x1+(x2-x1)*f,py=y1+(y2-y1)*f+Math.sin(f*Math.PI)*8+Math.sin(time/500+i+k)*1.6;
   const col=['#ff5a3c','#ffd36b','#6bd0ff','#9fe39a','#e08aff'][(i+k)%5];
   ctx.save();ctx.globalCompositeOperation='lighter';const gl=ctx.createRadialGradient(px,py+4,1,px,py+4,13);gl.addColorStop(0,col);gl.addColorStop(1,'rgba(0,0,0,0)');ctx.globalAlpha=.55+.25*Math.sin(time/300+i*2);ctx.fillStyle=gl;ctx.beginPath();ctx.arc(px,py+4,13,0,7);ctx.fill();ctx.restore();
   ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(px,py+4,3.2,4.4,0,0,7);ctx.fill();ctx.fillStyle='#3a2a1a';ctx.fillRect(px-2,py-.5,4,1.6)}}
 for(let i=0;i<9;i++){const p=((time/6000+i*.113)%1),px=cx+Math.sin(i*2.7+p*4)*T*5+(i-4)*T*.6,py=cy-T*1-p*T*9;ctx.globalAlpha=Math.sin(p*Math.PI);ctx.fillStyle='#ffb347';ctx.fillRect(px-3,py-4,6,8);ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,170,60,.35)';ctx.beginPath();ctx.arc(px,py,10,0,7);ctx.fill();ctx.restore();ctx.globalAlpha=1}
}
function sceneURL(kind,seed){
 const cv=document.createElement('canvas');cv.width=640;cv.height=190;const c=cv.getContext('2d');
 const pal={plague:['#2f3b2a','#8a9a4a'],envoy:['#2b6cb0','#f6c97a'],famine:['#6a3a1a','#e8b050'],relief:['#2b6cb0','#ffe9a0'],feast:['#3b1f5a','#ff9a3c'],eclipse:['#0a0a22','#4a3a6a']}[kind];
 let g=c.createLinearGradient(0,0,0,130);g.addColorStop(0,pal[0]);g.addColorStop(1,pal[1]);c.fillStyle=g;c.fillRect(0,0,640,190);
 c.fillStyle=kind==='plague'?'rgba(200,220,120,.35)':'rgba(255,240,190,.8)';c.beginPath();c.arc(520,45,24,0,7);c.fill();
 c.fillStyle=kind==='famine'?'#b98a4c':kind==='plague'?'#4a5a30':'#d6b070';c.fillRect(0,130,640,60);
 c.fillStyle='rgba(0,0,0,.12)';for(let i=0;i<14;i++)c.fillRect(i*50+(i%3)*9,150+(i%4)*9,36,3);
 const hut=(x,y,w,col)=>{c.fillStyle=col;c.fillRect(x,y,w,w*.7);c.fillStyle='#5a3a1a';c.fillRect(x-4,y-5,w+8,7);c.fillStyle='#2a1a0a';c.fillRect(x+w*.38,y+w*.28,w*.24,w*.42)};
 const man=(x,y,col,sick)=>{c.fillStyle=sick?'#8aa060':'#e0b080';c.beginPath();c.arc(x,y-14,5,0,7);c.fill();c.fillStyle=col;c.fillRect(x-5,y-9,10,16);c.fillStyle='#3a2a1a';c.fillRect(x-4,y+7,3,7);c.fillRect(x+1,y+7,3,7)};
 if(kind==='plague'){for(let i=0;i<4;i++)hut(40+i*120,95,64,'#a08a60');
  for(let i=0;i<7;i++)man(60+i*80,150+(i%2)*10,'#8a7a5a',true);
  c.fillStyle='rgba(120,160,60,.25)';for(let i=0;i<5;i++){c.beginPath();c.ellipse(100+i*120,90+(i%2)*14,70,18,0,0,7);c.fill()}
  c.fillStyle='#222';for(let i=0;i<20;i++)c.fillRect(30+((i*97)%580),70+((i*53)%80),2,2);
  c.fillStyle='#e8c13d';c.font='bold 30px sans-serif';c.fillText('☠',300,60)}
 else if(kind==='eclipse'){c.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<40;i++)c.fillRect((i*83)%640,(i*37)%100,1.5,1.5);const g2=c.createRadialGradient(320,62,18,320,62,70);g2.addColorStop(0,'rgba(255,240,200,.95)');g2.addColorStop(.35,'rgba(255,200,120,.45)');g2.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g2;c.fillRect(220,0,200,140);c.fillStyle='#050510';c.beginPath();c.arc(320,62,22,0,7);c.fill();for(let i=0;i<5;i++)hut(60+i*120,110,56,'#6a5a40');for(let i=0;i<6;i++)man(80+i*100,158,'#4a4a5a',false)}
 else if(kind==='envoy'){c.fillStyle='#f4efe0';for(let i=0;i<3;i++){c.beginPath();c.moveTo(80+i*150,128);c.lineTo(130+i*150,70);c.lineTo(180+i*150,128);c.fill()}
  c.fillStyle='#c0392b';c.fillRect(300,60,3,70);c.fillRect(303,60,34,18);
  for(let i=0;i<5;i++)man(120+i*90,155,['#c0392b','#2c3e50','#8e44ad','#16a085','#f1c40f'][i],false);
  c.fillStyle='#e8c13d';c.fillRect(480,140,28,22);c.fillStyle='#fff3b0';c.fillRect(484,144,20,4)}
 else if(kind==='famine'){c.fillStyle='#8a5a2a';c.fillRect(0,128,640,8);c.strokeStyle='rgba(60,30,10,.7)';c.lineWidth=2;for(let i=0;i<12;i++){c.beginPath();c.moveTo(20+i*52,140);c.lineTo(34+i*52,160);c.lineTo(22+i*52,180);c.stroke()}
  hut(60,100,70,'#b09060');hut(450,100,70,'#b09060');for(let i=0;i<3;i++)man(240+i*60,160,'#6a5a3a',true);
  c.fillStyle='#d9c080';for(let i=0;i<5;i++){c.beginPath();c.moveTo(300+i*10,128);c.lineTo(306+i*10,100);c.lineTo(310+i*10,128);c.fill()}}
 else{c.fillStyle='#2b9ad6';c.fillRect(0,125,640,65);c.strokeStyle='rgba(255,255,255,.35)';for(let i=0;i<9;i++){c.beginPath();c.moveTo(i*80,140+(i%3)*14);c.quadraticCurveTo(i*80+30,132+(i%3)*14,i*80+60,140+(i%3)*14);c.stroke()}
  c.fillStyle='#fff';c.beginPath();c.moveTo(300,60);c.lineTo(300,118);c.lineTo(350,118);c.fill();c.fillStyle='#6a3a1a';c.fillRect(285,118,80,8);
  c.fillStyle='#3a8a3a';for(let i=0;i<6;i++)c.fillRect(30+i*20,100,5,28);for(let i=0;i<6;i++)c.fillRect(520+i*18,100,5,28);
  if(kind==='feast'){c.fillStyle='#ffd36b';for(let i=0;i<16;i++){c.beginPath();c.arc(30+i*38,40+(i%3)*18,5,0,7);c.fill()}}}
 return cv.toDataURL()}
const CHAINS={
 plague:[
  s=>({k:'plague',t:'🤒 حمى غامضة في الميناء',m:'ظهرت حمى بين العمال القادمين من السفن. الناس خائفون والكهنة منقسمون.',ch:[
   ['الحجر الصحي على الميناء (-40 ذهب)',s=>{if(s.res.gold<40)return{msg:'لا يكفي الذهب'};s.res.gold-=40;s.chain.q=1;return{msg:'أُغلق الميناء وعُزل المرضى',next:1}}],
   ['تجاهل الأمر',s=>{s.chain.q=0;return{msg:'استمرت الحياة كالمعتاد',next:1}}]]}),
  s=>s.chain.q?{k:'relief',t:'🙏 انحسرت الحمى',m:'الحجر الصحي أنقذ المدينة. فقدنا القليل فقط. الأطباء ينتظرون تكريمك.',ch:[
   ['كرّم الأطباء (-20 ذهب +40 ثقافة)',s=>{s.res.gold=Math.max(0,s.res.gold-20);s.res.culture+=40;return{msg:'كُرّم الأطباء'}}],
   ['اكتفِ بالشكر (+10 ثقافة)',s=>{s.res.culture+=10;return{msg:'انتهت الأزمة'}}]]}:
   {k:'plague',t:'☠️ الوباء ينتشر',m:'الحمى تفشت في الأحياء. مات كثيرون، والبيوت مغلقة.',ch:[
   ['استعن بالمعالجين (-60 ذهب، تخسر 3 سكان)',s=>{if(s.res.gold<60)return{msg:'لا يكفي الذهب'};s.res.gold-=60;s.pop=Math.max(3,s.pop-3);return{msg:'تراجع الوباء'}}],
   ['انتظر حتى يزول (تخسر 15% من السكان)',s=>{s.pop=Math.max(3,Math.floor(s.pop*.85));return{msg:'مات كثيرون قبل أن يزول'}}]]}
 ],
 envoy:[
  s=>({k:'envoy',t:'🐪 سفير أجنبي يصل بهدايا',m:'قافلة من بلاد بعيدة تحمل سفيراً وهدايا. يطلب لقاءك.',ch:[
   ['استقبله بحفاوة (+30 ذهب +10 ثقافة)',s=>{s.res.gold+=30;s.res.culture+=10;return{msg:'عاد السفير سعيداً',next:1}}],
   ['اصرفه بأدب',s=>({msg:'انصرف السفير'})]]}),
  s=>({k:'envoy',t:'📜 عرض معاهدة تجارية',m:'عاد السفير يعرض معاهدة تجارية: ذهب أكثر لمدة 60 يوماً مقابل رسوم.',ch:[
   ['وقّع المعاهدة (-40 ذهب، +12% ذهب لـ60 يوماً)',s=>{if(s.res.gold<40)return{msg:'لا يكفي الذهب'};s.res.gold-=40;s.treaty=s.day+60;return{msg:'تم توقيع المعاهدة'}}],
   ['ارفض',s=>({msg:'رُفضت المعاهدة'})]]})
 ],
 famine:[
  s=>({k:'famine',t:'🏜️ فيضان ضعيف',m:'النيل لم يفيض كفاية هذا العام. الحقول جافة وخزائن الغلال تنفد.',ch:[
   ['اشترِ قمحاً من الجيران (-80 ذهب +90 غذاء)',s=>{if(s.res.gold<80)return{msg:'لا يكفي الذهب'};s.res.gold-=80;s.res.food+=90;s.chain.b=1;return{msg:'وصلت شحنة القمح',next:1}}],
   ['اصبر وقنّن الطعام',s=>{s.res.food*=.75;s.chain.b=0;return{msg:'قُنّن الطعام',next:1}}]]}),
  s=>({k:s.chain.b?'feast':'relief',t:'🌊 عاد الفيضان',m:s.chain.b?'عاد الفيضان عالياً. أنقذك القمح المشترى، والناس يحتفلون.':'عاد النيل أخيراً. صبر شعبك أُثمر وسيُعاد الزرع.',ch:[
   [s.chain.b?'أقِم وليمة (+25 ثقافة -30 غذاء)':'ابدأ الزراعة (+50 غذاء)',s=>{if(s.chain.b){s.res.culture+=25;s.res.food=Math.max(0,s.res.food-30)}else s.res.food+=50;return{msg:'انتهت الأزمة'}}],
   ['أكمل العمل (+20 ذهب)',s=>{s.res.gold+=20;return{msg:'انتهت الأزمة'}}]]})
 ],
 rebel:[
  s=>({k:'famine',t:'✊ تذمّر في الأحياء الفقيرة',m:'العمال يشتكون من الضرائب وغلاء الخبز، والهمسات تنتشر في الأسواق.',ch:[
   ['وزّع الخبز مجاناً (-50 غذاء +10 ثقافة)',s=>{if(s.res.food<50)return{msg:'لا يكفي الغذاء'};s.res.food-=50;s.res.culture+=10;s.chain.b=1;return{msg:'هدأ الناس',next:1}}],
   ['أرسل الحرس لتفريقهم',s=>{s.chain.b=0;return{msg:'فُرّق التجمع بالقوة',next:1}}]]}),
  s=>s.chain.b?{k:'feast',t:'🎉 الشعب يشكرك',m:'الناس ممتنون. الحرفيون يقدمون هدايا تعبيراً عن الولاء.',ch:[['اقبل الهدايا (+60 ذهب)',s=>{s.res.gold+=60;return{msg:'قُبلت الهدايا'}}],['وزّعها على الفقراء (+40 ثقافة)',s=>{s.res.culture+=40;return{msg:'ازداد حب الناس لك'}}]]}:
   {k:'plague',t:'🔥 اندلعت ثورة',m:'اشتعلت الأحياء وحُرقت بعض المخازن. عليك أن تقرر الآن.',ch:[
   ['فاوض الزعماء (-50 ذهب)',s=>{if(s.res.gold<50)return{msg:'لا يكفي الذهب'};s.res.gold-=50;return{msg:'انتهت الثورة بالتفاوض'}}],
   ['اسحقها بالجيش (تخسر 3 سكان و30 غذاء)',s=>{s.pop=Math.max(3,s.pop-3);s.res.food=Math.max(0,s.res.food-30);return{msg:'سُحقت الثورة'}}]]}
 ],
 builder:[
  s=>({k:'envoy',t:'🏗️ مهندس عبقري يطلب دعماً',m:'مهندس شاب يعرض بناء قناة جديدة تزيد الغلة، ويطلب ذهباً وخشباً لبدء العمل.',ch:[
   ['موّله (-60 ذهب -40 خشب)',s=>{if(s.res.gold<60||s.res.wood<40)return{msg:'لا يكفي الذهب أو الخشب'};s.res.gold-=60;s.res.wood-=40;return{msg:'بدأ العمل في القناة',next:1}}],
   ['ارفض',s=>({msg:'غادر المهندس'})]]}),
  s=>({k:'relief',t:'🌊 اكتملت القناة',m:'القناة الجديدة تسقي أرضاً واسعة. الحصاد سيكون وفيراً.',ch:[
   ['افتتحها باحتفال (+120 غذاء +20 ثقافة)',s=>{s.res.food+=120;s.res.culture+=20;return{msg:'افتُتحت القناة'}}],
   ['استثمر الفائض (+80 ذهب +60 غذاء)',s=>{s.res.gold+=80;s.res.food+=60;return{msg:'ربحت من الفائض'}}]]})
 ],
 eclipse:[
  s=>({k:'eclipse',t:'🌑 كسوف الشمس',m:'اختفت الشمس في وضح النهار! الكهنة يقولون إنها علامة غضب الآلهة.',ch:[
   ['قدّم قرباناً في المعبد (-40 ذهب)',s=>{if(s.res.gold<40)return{msg:'لا يكفي الذهب'};s.res.gold-=40;s.chain.b=1;return{msg:'قُدّم القربان',next:1}}],
   ['طمئن الناس أنه ظاهرة طبيعية',s=>{s.chain.b=0;s.res.science+=30;return{msg:'سجّل العلماء الظاهرة (+30 علوم)',next:1}}]]}),
  s=>({k:s.chain.b?'feast':'relief',t:s.chain.b?'🏺 رضيت الآلهة':'📜 دوّن الكتبة الحدث',m:s.chain.b?'عادت الشمس وهدأ الناس. ازداد الإيمان بالمعبد.':'سجلات الكتبة ستفيد الأجيال القادمة في الفلك.',ch:[
   [s.chain.b?'(+50 ثقافة)':'(+40 علوم +20 ثقافة)',s=>{if(s.chain.b)s.res.culture+=50;else{s.res.science+=40;s.res.culture+=20}return{msg:'انتهى الحدث'}}],
   ['(+30 ذهب)',s=>{s.res.gold+=30;return{msg:'انتهى الحدث'}}]]})
 ]
};
function showChain(){
 const c=S.chain;if(!c)return;const st=CHAINS[c.id][c.st](S);window.__stage=st;
 showModal('<h2>'+st.t+'</h2><p>'+st.m+'</p><div style="display:grid;gap:8px">'+st.ch.map((x,i)=>'<button onclick="chainPick('+i+')">'+x[0]+'</button>').join('')+'</div>');
 try{const mb=$('#mbox');const old=mb.querySelector('canvas');const im=document.createElement('img');im.src=sceneURL(st.k);im.style.cssText='width:100%;height:auto;border-radius:10px;margin-bottom:8px;display:block';if(old)old.replaceWith(im);else mb.insertBefore(im,mb.firstChild)}catch(e){}
 sfx('event')}
function chainPick(i){
 const st=window.__stage;if(!st||!S.chain)return;const r=st.ch[i][1](S)||{};
 if(r.msg&&/لا يكفي/.test(r.msg)){toast('⚠️ '+r.msg);return}
 closeModal();toast('📜 '+(r.msg||''));addLog('📜 '+st.t.replace(/^\S+\s/,'')+': '+(r.msg||''));
 if(r.next!==undefined){S.chain.st=r.next;S.chain.at=S.day+10}else{hist('انتهت قصة: '+st.t.replace(/^\S+\s/,''));S.chainDone=S.chainDone||[];S.chainDone.push(S.chain.id);S.chain=null;S.chainNext=S.day+50}
 S.speed=1;renderAll();save()}
function chainTick(){
 if($('#modal').style.display==='flex')return;
 if(S.chain){if(S.day>=S.chain.at){S.chain.at=S.day+1;S.speed=0;showChain()}return}
 if(S.day>40&&S.day>=(S.chainNext||0)&&S.day%11===0&&!curDec){const ids=Object.keys(CHAINS);const dn=S.chainDone||[];let id=ids[(rnd()*ids.length)|0];if(dn.length&&id===dn[dn.length-1])id=ids[(ids.indexOf(id)+1)%ids.length];S.chain={id:id,st:0,at:S.day};S.speed=0;showChain()}
}
function showTechMap(){
 const dep={};const dp=k=>dep[k]!==undefined?dep[k]:(dep[k]=TECH[k].need.length?1+Math.max(...TECH[k].need.map(dp)):0);Object.keys(TECH).forEach(dp);
 const cols=[];for(const k in TECH){(cols[dep[k]]=cols[dep[k]]||[]).push(k)}
 const CW=136,RH=62,NW=118,NH=44,mx=Math.max(...cols.map(c=>c.length));
 const W2=cols.length*CW+10,H2=mx*RH+10;const pos={};
 cols.forEach((c,ci)=>c.forEach((k,ri)=>{pos[k]={x:W2-(ci+1)*CW+5+(CW-NW)/2-5,y:5+ri*RH+(mx-c.length)*RH/2}}));
 window.__tm={pos,NW,NH};
 showModal('<h2>🗺️ خريطة التقنيات</h2><div class="small" style="margin-bottom:4px">🟩 مكتشفة · 🟨 قيد البحث · 🟦 متاحة · ⬜ مقفلة. اضغط على تقنية.</div><div id="tmwrap" style="overflow:auto;max-height:52vh;border-radius:10px;background:#1b1410"><canvas id="tmc" width="'+W2*2+'" height="'+H2*2+'" style="width:'+W2+'px;height:'+H2+'px;display:block"></canvas></div><div id="tminfo" class="small" style="margin-top:8px;min-height:44px"></div><button onclick="closeModal()">إغلاق</button>');
 const cv=$('#tmc'),c=cv.getContext('2d');c.scale(2,2);
 const st=k=>S.techs[k]?'done':S.research===k?'cur':TECH[k].need.every(n=>S.techs[n])?'av':'lock';
 const col={done:['#2f7a3a','#9fe39a'],cur:['#8a6a10','#ffd36b'],av:['#1f4f80','#8fc7ff'],lock:['#3a3a3a','#888']};
 c.strokeStyle='rgba(200,170,110,.5)';c.lineWidth=1.6;
 for(const k in TECH)for(const n of TECH[k].need){const a=pos[n],b=pos[k];c.beginPath();c.moveTo(a.x,a.y+NH/2);c.bezierCurveTo(a.x-40,a.y+NH/2,b.x+NW+40,b.y+NH/2,b.x+NW,b.y+NH/2);c.stroke()}
 c.textAlign='center';c.textBaseline='middle';
 for(const k in TECH){const p=pos[k],s2=st(k),cc=col[s2];c.fillStyle=cc[0];c.strokeStyle=cc[1];c.lineWidth=2;c.beginPath();c.roundRect?c.roundRect(p.x,p.y,NW,NH,9):c.rect(p.x,p.y,NW,NH);c.fill();c.stroke();
  c.fillStyle='#fff';c.font='bold 12px sans-serif';let n=TECH[k].n;if(n.length>16)n=n.slice(0,15)+'…';c.fillText(n,p.x+NW/2,p.y+16);c.font='11px sans-serif';c.fillStyle=cc[1];c.fillText(s2==='done'?'✔ تم':s2==='cur'?'جارٍ '+Math.floor((S.rp||0)/TECH[k].c*100)+'%':TECH[k].c+' علم',p.x+NW/2,p.y+32)}
 cv.onclick=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*(W2/r.width),y=(e.clientY-r.top)*(H2/r.height);
  for(const k in TECH){const p=pos[k];if(x>=p.x&&x<=p.x+NW&&y>=p.y&&y<=p.y+NH){const s2=st(k);
   $('#tminfo').innerHTML='<b>'+TECH[k].n+'</b> · '+TECH[k].d+(TECH[k].need.length?'<br>يتطلب: '+TECH[k].need.map(n=>TECH[n].n).join('، '):'')+(s2==='av'?'<br><button onclick="doResearch(\''+k+'\');closeModal();toast(\'🔬 بدأ البحث\')">ابدأ البحث</button>':s2==='lock'?'<br>⛔ أكمل المتطلبات أولاً':s2==='done'?'<br>✅ مكتشفة':'<br>⏳ قيد البحث');return}}}}
const GN=['خالد','عمرو','بيبي','تحوت','مينا','أمون','بن','سيتو','حور','نخت','رع','كامس'],GT=['الشجاع','الحصين','الثابت','الصارم','النسر','الأسد'];
const GTR={atk:{n:'المهاجم',i:'⚔️',d:'+8% قوة الهجوم على الجيران'},def:{n:'المدافع',i:'🛡️',d:'+10% دفاع المدينة'}};
function newGen(){const k=rnd()<.5?'atk':'def';return{name:GN[(rnd()*GN.length)|0]+' '+GT[(rnd()*GT.length)|0],trait:k,lvl:1,xp:0,skin:(rnd()*3)|0,eye:(rnd()*3)|0,beard:rnd()<.8,crown:0,fem:false,gen:true,born:S.day,until:1e9}}
function genTick(){if(!S.gen&&(countB('barracks')>0||totalArmy()>=3)){S.gen=newGen();addLog('🎖️ عُيّن القائد '+S.gen.name);toast('🎖️ قائد جديد للجيش: '+S.gen.name)}}
function genNeed(g){return 40*g.lvl}
function genXp(n){if(!S.gen)return;S.gen.xp+=n;while(S.gen.lvl<6&&S.gen.xp>=genNeed(S.gen)){S.gen.xp-=genNeed(S.gen);S.gen.lvl++;addLog('🎖️ ارتقى '+S.gen.name+' إلى المستوى '+S.gen.lvl);toast('🎖️ ترقى القائد إلى المستوى '+S.gen.lvl);hist('ترقية القائد '+S.gen.name)}}
function genLose(){if(!S.gen)return;if(rnd()<.35){addLog('⚰️ سقط القائد '+S.gen.name+' في المعركة');hist('سقوط القائد '+S.gen.name);S.gen=null;S.genDead=(S.genDead||0)+1}else genXp(5)}
function showGen(){if(!S.gen){showModal('<h2>🎖️ القائد</h2><p>لا يوجد قائد بعد. ابنِ ثكنة أو درّب 3 جنود وسيُعيَّن قائد للجيش.'+(S.genDead?'<br>سقط '+S.genDead+' قادة سابقاً.':'')+'</p><button onclick="closeModal()">إغلاق</button>');return}
 const g=S.gen,t=GTR[g.trait];
 showModal('<h2>🎖️ القائد</h2><div style="display:flex;gap:10px;align-items:center;text-align:right"><img src="'+portraitURL(g,120,140)+'" width="96" height="112" style="border-radius:12px;border:2px solid #c0392b;flex:none"><div><b style="font-size:17px">القائد '+g.name+'</b><div class="small">'+t.i+' '+t.n+' · '+t.d+'</div><div class="small">المستوى '+g.lvl+' · +'+g.lvl*6+'% قوة الجيش</div><div style="background:#3a2a1a;border-radius:6px;height:10px;margin-top:6px"><div style="background:#e8c13d;height:10px;border-radius:6px;width:'+(g.lvl>=6?100:Math.floor(g.xp/genNeed(g)*100))+'%"></div></div><div class="small">'+(g.lvl>=6?'أعلى مستوى':'خبرة '+g.xp+'/'+genNeed(g))+'</div></div></div><p class="small">يكسب خبرة من صد الغارات (+10) وإخضاع الجيران (+25). قد يسقط في الهزيمة (35%).'+(S.genDead?' قادة سقطوا: '+S.genDead:'')+'</p><button onclick="closeModal()">إغلاق</button>')}
let _rp=null,_rpk=null;
function riverPath(){const k=S.seed+':'+S.tiles.length;if(_rp&&_rpk===k)return _rp;let px=null;const pts=[];
 for(let y=0;y<H;y++){let best=null,bd=1e9;for(let x=0;x<W;x++){if(S.tiles[idx(x,y)].t<=1){const d=px===null?Math.abs(x-S.cx):Math.abs(x-px);if(d<bd){bd=d;best=x}}}
  if(best!==null){px=best;pts.push([best,y])}}
 _rp=pts;_rpk=k;return pts}
function shipCap(){return countB('port')*2}
function showFleet(){const n=S.ships||0,cap=shipCap();
 showModal('<h2>⛵ أسطول النيل</h2><div style="text-align:center"><canvas id="flc" width="640" height="190" style="width:100%;border-radius:10px"></canvas></div><p>السفن: <b>'+n+'/'+cap+'</b> (كل ميناء يتسع لسفينتين). كل سفينة تجلب <b>+2.2 ذهب</b> يومياً'+(countB('lighthouse')?' (+25% بوجود المنارة)':'')+'.<br><span class="small">العاصفة قد تُغرق سفينة، والمنارة تحمي الأسطول.</span></p>'+(cap?'<button onclick="buyShip()">⚓ ابنِ سفينة (60 ذهب + 50 خشب)</button>':'<p class="small">ابنِ ميناءً أولاً.</p>')+'<button onclick="closeModal()">إغلاق</button>');
 try{const c=$('#flc').getContext('2d');const t=performance.now();const g=c.createLinearGradient(0,0,0,190);g.addColorStop(0,'#2b6cb0');g.addColorStop(.55,'#f6c97a');g.addColorStop(.56,'#2b9ad6');g.addColorStop(1,'#124a7a');c.fillStyle=g;c.fillRect(0,0,640,190);
  c.fillStyle='rgba(255,240,190,.9)';c.beginPath();c.arc(540,45,22,0,7);c.fill();
  for(let i=0;i<Math.max(1,Math.min(n,4));i++)sailShip(c,90+i*140,118+(i%2)*14,1.5,t/400+i,i);
 }catch(e){}}
function buyShip(){if(S.res.gold<60||S.res.wood<50){toast('⚠️ لا يكفي الذهب أو الخشب');return}if((S.ships||0)>=shipCap()){toast('⚠️ الموانئ ممتلئة. ابنِ ميناءً جديداً');return}
 S.res.gold-=60;S.res.wood-=50;S.ships=(S.ships||0)+1;sfx('build');toast('⛵ انضمت سفينة جديدة');addLog('⛵ سفينة جديدة في الأسطول ('+S.ships+')');renderAll();save();showFleet()}
function fleetTick(){if(!S.ships)return;if(S.day%45===0&&!countB('lighthouse')&&rnd()<.25){S.ships--;addLog('🌪️ عاصفة أغرقت سفينة');toast('🌪️ عاصفة أغرقت إحدى السفن!');hist('غرق سفينة')}}
function sailShip(c,x,y,sc,t,i){
 c.save();c.translate(x,y);c.scale(sc,sc);const bob=Math.sin(t*1.3)*1.8;c.translate(0,bob);
 c.fillStyle='rgba(255,255,255,.45)';c.beginPath();c.ellipse(-18,10,16,2.4,0,0,7);c.ellipse(-30,11,9,1.6,0,0,7);c.fill();
 c.fillStyle='#6a3a1a';c.beginPath();c.moveTo(-17,0);c.quadraticCurveTo(0,13,20,-2);c.lineTo(17,-5);c.lineTo(-14,-5);c.closePath();c.fill();
 c.fillStyle='#d9a84a';c.fillRect(-14,-6,31,2);
 c.fillStyle='#3a2410';c.fillRect(0,-30,2,26);
 c.fillStyle=['#f6f1e0','#f6f1e0','#f4e0b0'][i%3];c.beginPath();c.moveTo(2,-30);c.quadraticCurveTo(18+Math.sin(t)*2,-18,2,-7);c.closePath();c.fill();
 c.fillStyle='#c0392b';c.fillRect(5,-23,6,2);
 c.fillStyle='#2a6fb5';c.beginPath();c.moveTo(2,-30);c.lineTo(10,-28);c.lineTo(2,-26);c.fill();
 c.restore()}
function drawFleet(time){
 const n=S.ships||0;if(!n)return;const P=riverPath();if(P.length<4)return;
 for(let i=0;i<n;i++){const ph=(time/(14000+i%3*2500)+i*.31)%2,u=ph<1?ph:2-ph,dir=ph<1?1:-1;
  const f=u*(P.length-1),k=Math.floor(f),a=P[k],b=P[Math.min(P.length-1,k+1)],r=f-k;
  const x=(a[0]+.5+(b[0]-a[0])*r)*T,y=(a[1]+.5+(b[1]-a[1])*r)*T;
  ctx.save();ctx.translate(x,y);if(dir<0)ctx.scale(-1,1);ctx.translate(-x,-y);sailShip(ctx,x,y+6,.8,time/450+i,i);ctx.restore()}
}
const PROV={
 memphis:{n:'منف',x:340,y:140,str:0,adj:['delta','fayum','sinai','thebes'],r:'عاصمتك',b:{g:0}},
 delta:{n:'الدلتا',x:320,y:62,str:12,adj:['memphis'],r:'+3 غذاء/يوم',b:{f:3}},
 fayum:{n:'الفيوم',x:262,y:178,str:18,adj:['memphis','siwa'],r:'+2 غذاء +1 ثقافة',b:{f:2,c:1}},
 sinai:{n:'سيناء',x:480,y:122,str:26,adj:['memphis'],r:'+3 حجر +1 علوم',b:{s:3,sc:1}},
 siwa:{n:'واحة سيوة',x:120,y:150,str:30,adj:['fayum'],r:'+2 علوم +1 ثقافة',b:{sc:2,c:1}},
 thebes:{n:'طيبة',x:402,y:262,str:36,adj:['memphis','aswan'],r:'+3 ثقافة +1 ذهب',b:{c:3,g:1}},
 aswan:{n:'أسوان',x:425,y:326,str:48,adj:['thebes','nubiaP'],r:'+2 حجر +2 ذهب',b:{s:2,g:2}},
 nubiaP:{n:'النوبة العليا',x:420,y:386,str:62,adj:['aswan'],r:'+5 ذهب',b:{g:5}}
};
function provs(){if(!S.prov)S.prov={memphis:1};return S.prov}
function provBonus(){const o={f:0,g:0,s:0,c:0,sc:0};if(!S.prov)return o;for(const k in S.prov){const b=PROV[k]&&PROV[k].b;if(b)for(const q in b)o[q]+=b[q]}return o}
function provStr(k){return Math.floor(PROV[k].str*(1+S.day*.0015))}
function provCan(k){const P=provs();if(P[k])return false;return PROV[k].adj.some(a=>P[a])}
let _pSel=null;
function showEgypt(sel){_pSel=sel||null;
 showModal('<h2>🗺️ خريطة مصر</h2><canvas id="egc" width="640" height="440" style="width:100%;border-radius:10px;background:#1b1410"></canvas><div id="egi" class="small" style="margin:8px 0;min-height:70px"></div><button onclick="closeModal()">إغلاق</button>');
 const cv=$('#egc');drawEgypt(cv);
 cv.onclick=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*(640/r.width),y=(e.clientY-r.top)*(440/r.height);let hit=null,bd=34;for(const k in PROV){const d=Math.hypot(PROV[k].x-x,PROV[k].y-y);if(d<bd){bd=d;hit=k}}if(hit){_pSel=hit;drawEgypt(cv);provInfo()}};
 if(_pSel)provInfo()}
function drawEgypt(cv){const c=cv.getContext('2d'),P=provs();
 let g=c.createLinearGradient(0,0,0,440);g.addColorStop(0,'#1d5f9a');g.addColorStop(.12,'#2b84c4');g.addColorStop(.14,'#d9b878');g.addColorStop(1,'#c49858');c.fillStyle=g;c.fillRect(0,0,640,440);
 c.fillStyle='#2b6cb0';c.beginPath();c.moveTo(640,60);c.lineTo(640,300);c.quadraticCurveTo(570,200,560,120);c.quadraticCurveTo(580,80,640,60);c.fill();
 c.fillStyle='rgba(120,80,30,.15)';for(let i=0;i<30;i++){c.beginPath();c.ellipse((i*97)%640,150+((i*61)%280),22,5,0,0,7);c.fill()}
 c.strokeStyle='#2b9ad6';c.lineWidth=11;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(418,440);c.lineTo(425,338);c.lineTo(402,262);c.lineTo(352,190);c.lineTo(340,140);c.lineTo(332,100);c.stroke();
 c.lineWidth=5;for(const d of [-60,-30,0,30,60]){c.beginPath();c.moveTo(332,100);c.lineTo(332+d,66);c.lineTo(332+d*1.4,58);c.stroke()}
 c.fillStyle='#4a9a3a';c.globalAlpha=.55;c.beginPath();c.ellipse(330,82,92,32,0,0,7);c.fill();for(const [x,y] of [[352,190],[402,262],[425,338]]){c.beginPath();c.ellipse(x,y,22,45,0,0,7);c.fill()}c.globalAlpha=1;
 c.setLineDash([6,6]);c.strokeStyle='rgba(60,30,10,.5)';c.lineWidth=2;for(const k in PROV)for(const a of PROV[k].adj){if(k<a){c.beginPath();c.moveTo(PROV[k].x,PROV[k].y);c.lineTo(PROV[a].x,PROV[a].y);c.stroke()}}c.setLineDash([]);
 c.textAlign='center';c.textBaseline='middle';
 for(const k in PROV){const p=PROV[k],own=!!P[k],can=provCan(k);
  const col=own?'#3a9a4a':can?'#e8742a':'#6a6a6a';
  if(_pSel===k){c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(p.x,p.y,27,0,7);c.stroke()}
  c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.arc(p.x+2,p.y+3,22,0,7);c.fill();
  c.fillStyle=col;c.beginPath();c.arc(p.x,p.y,22,0,7);c.fill();c.strokeStyle=own?'#d9ffd0':'#fff3d0';c.lineWidth=2.5;c.stroke();
  if(own&&k!=='memphis'){const u=unrest(k)/100;c.strokeStyle=u>=.7?'#ff3b3b':u>=.4?'#ffd24a':'#7be07b';c.lineWidth=5;c.beginPath();c.arc(p.x,p.y,27,-1.57,-1.57+6.28*Math.max(.04,u));c.stroke();if(garr(k)){c.font='12px sans-serif';c.fillStyle='#fff';c.fillText('🛡️'.repeat(garr(k)),p.x,p.y-33)}}
  c.fillStyle='#fff';c.font='18px sans-serif';c.fillText(k==='memphis'?'👑':own?'🏛️':can?'⚔️':'🔒',p.x,p.y+1);
  c.font='bold 13px sans-serif';c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.7)';c.strokeText(p.n,p.x,p.y+36);c.fillStyle='#fff';c.fillText(p.n,p.x,p.y+36)}
 c.font='12px sans-serif';c.fillStyle='#fff';c.fillText('البحر المتوسط',100,24);c.fillText('البحر الأحمر',600,190)}
function provInfo(){const k=_pSel;if(!k)return;const p=PROV[k],P=provs(),el=$('#egi');if(!el)return;
 let h='<b>'+p.n+'</b> · '+p.r;
 if(P[k]){h+='<br>✅ تحت حكمك';if(k!=='memphis'){const u=Math.floor(unrest(k)),g=garr(k);h+='<br>التوتر: <b style="color:'+(u>=70?'#f55':u>=40?'#eb4':'#7c7')+'">'+u+'%</b> <span style="display:inline-block;width:90px;height:8px;background:#3a2a1a;border-radius:4px;vertical-align:middle"><span style="display:block;height:8px;border-radius:4px;width:'+u+'%;background:'+(u>=70?'#e33':u>=40?'#eb4':'#6b6')+'"></span></span><br>الحامية: '+'🛡️'.repeat(g)+'⬜'.repeat(3-g)+'<br>'+(g<3?'<button onclick="buyGarr(\''+k+'\')">🛡️ حامية '+(g+1)+' ('+garrCost(k)+' ذهب)</button>':'')+'<button onclick="calmProv(\''+k+'\')">🕊️ تهدئة (25 ذهب + 15 غذاء، -35%)</button>'}}
 else if(provCan(k)){const my=Math.floor(powerOf(S.army)),th=provStr(k);h+='<br>قوة المدافعين: <b>'+th+'</b> · قوة جيشك: <b>'+my+'</b>'+(totalArmy()<4?'<br>⚠️ تحتاج جيشاً من 4 جنود على الأقل':'')+'<br><button onclick="attackProv(\''+k+'\')">⚔️ غزو '+p.n+'</button>'}
 else h+='<br>🔒 اغزُ مقاطعة مجاورة أولاً';
 el.innerHTML=h}
function attackProv0(k){if(!provCan(k))return;if(totalArmy()<4){toast('❌ جيشك صغير جداً');return}
 const my=powerOf(S.army)*(.85+rnd()*.35)*(S.gen&&S.gen.trait==='atk'?1.08:1)*(window.__pm||1),th=provStr(k)*(.9+rnd()*.3);const nm=PROV[k].n;
 if(my>th){provs()[k]=1;for(const u in S.army)S.army[u]=Math.floor(S.army[u]*.8);genXp(20);S.res.gold+=Math.floor(th*3);S.res.culture+=20;addLog('🗺️ ضممت '+nm+' إلى مملكتك');hist('ضم '+nm);toast('🏆 ضممت '+nm+'!');sfx('win');BATTLE={t0:null,a:Math.random()*6.28,win:true}}
 else{for(const u in S.army)S.army[u]=Math.floor(S.army[u]*.6);genLose();addLog('هُزمت أمام '+nm);toast('💀 هُزم جيشك في '+nm);PROV[k].str*=1.04;BATTLE={t0:null,a:Math.random()*6.28,win:false}}
 renderAll();save();showEgypt(k)}
const GODS={
 ra:{n:'رع',t:'إله الشمس',c:['#f6a21a','#7a2a10'],tiers:['+10% غذاء','+8% ذهب','+10% غذاء إضافية']},
 isis:{n:'إيزيس',t:'إلهة السحر والأمومة',c:['#5aa0e0','#2a2a6a'],tiers:['+12% ثقافة','+10% علوم','+12% ثقافة إضافية']},
 osiris:{n:'أوزوريس',t:'إله البعث',c:['#4a9a5a','#1a3a2a'],tiers:['+8% غذاء','+8% ثقافة','+10% ذهب']},
 ptah:{n:'بتاح',t:'إله الحرفيين',c:['#8a8a9a','#2a2a3a'],tiers:['+12% خشب وحجر','+8% ذهب','+12% خشب وحجر إضافية']},
 horus:{n:'حورس',t:'إله الحرب والسماء',c:['#d04a3a','#3a1a1a'],tiers:['+10% دفاع','+10% قوة الجيش','+10% دفاع إضافية']}
};
const FTH=[40,120,260];
function faith(){return S.faith||0}
function faithTier(){const f=faith();return f>=FTH[2]?3:f>=FTH[1]?2:f>=FTH[0]?1:0}
function godMul(){const o={f:1,g:1,c:1,s:1,w:1,p:1,d:1};if(!S.god)return o;const t=faithTier();
 const A={
  ra:[()=>o.f*=1.10,()=>o.g*=1.08,()=>o.f*=1.10],
  isis:[()=>o.c*=1.12,()=>o.s*=1.10,()=>o.c*=1.12],
  osiris:[()=>o.f*=1.08,()=>o.c*=1.08,()=>o.g*=1.10],
  ptah:[()=>o.w*=1.12,()=>o.g*=1.08,()=>o.w*=1.12],
  horus:[()=>o.d*=1.10,()=>o.p*=1.10,()=>o.d*=1.10]}[S.god];
 for(let i=0;i<t;i++)A[i]();return o}
function faithTick(){if(!S.god)return;S.faith=(S.faith||0)+.1+countB('temple')*.3*(S.fest&&S.day<S.fest.until?2:1);const t=faithTier();if(t>(S.ftier||0)){S.ftier=t;addLog('🏺 '+GODS[S.god].n+' منحك بركة المستوى '+t+': '+GODS[S.god].tiers[t-1]);toast('🏺 بركة جديدة من '+GODS[S.god].n+'!');hist('بركة '+GODS[S.god].n+' '+t);sfx('win')}}
function drawGod(c,w,h,k){const g=GODS[k],u=h/100;c.save();
 const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,g.c[0]);bg.addColorStop(1,g.c[1]);c.fillStyle=bg;c.fillRect(0,0,w,h);
 c.fillStyle='rgba(255,230,160,.22)';for(let i=0;i<4;i++){c.beginPath();c.arc(w/2,h*.5,h*(.2+i*.1),0,7);c.fill()}
 c.translate(w/2,h*.6);
 const skin=k==='osiris'?'#5aa86a':k==='ptah'?'#4a7ab0':'#c68a54';
 c.fillStyle=skin;c.beginPath();c.ellipse(0,44*u,36*u,20*u,0,Math.PI,0);c.fill();
 c.fillStyle='#e8c13d';c.beginPath();c.ellipse(0,30*u,26*u,9*u,0,0,Math.PI);c.fill();
 c.strokeStyle='#2a6fb5';c.lineWidth=3*u;c.beginPath();c.ellipse(0,30*u,21*u,6*u,0,0,Math.PI);c.stroke();
 const falcon=k==='ra'||k==='horus';
 c.fillStyle=falcon?'#5a3a1a':skin;c.beginPath();c.ellipse(0,-6*u,falcon?15*u:16*u,21*u,0,0,7);c.fill();
 if(falcon){c.fillStyle='#e8c13d';c.beginPath();c.moveTo(-5*u,-4*u);c.lineTo(5*u,-4*u);c.lineTo(0,14*u);c.closePath();c.fill();c.fillStyle='#111';c.fillRect(-3*u,-3*u,6*u,1.5*u);
  c.fillStyle='#fff';c.beginPath();c.arc(-8*u,-10*u,3.4*u,0,7);c.arc(8*u,-10*u,3.4*u,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.arc(-8*u,-10*u,1.6*u,0,7);c.arc(8*u,-10*u,1.6*u,0,7);c.fill();
  c.strokeStyle='#111';c.lineWidth=2*u;c.beginPath();c.moveTo(-8*u,-6*u);c.lineTo(-10*u,4*u);c.moveTo(8*u,-6*u);c.lineTo(10*u,4*u);c.stroke()}
 else{c.fillStyle='#fff';c.beginPath();c.ellipse(-6.5*u,-9*u,3.6*u,2*u,0,0,7);c.ellipse(6.5*u,-9*u,3.6*u,2*u,0,0,7);c.fill();c.fillStyle='#222';c.beginPath();c.arc(-6.5*u,-9*u,1.5*u,0,7);c.arc(6.5*u,-9*u,1.5*u,0,7);c.fill();
  c.strokeStyle='#111';c.lineWidth=1.8*u;c.beginPath();c.moveTo(-12*u,-9*u);c.lineTo(-18*u,-8*u);c.moveTo(12*u,-9*u);c.lineTo(18*u,-8*u);c.stroke();
  c.strokeStyle='#6a2a1a';c.lineWidth=2*u;c.beginPath();c.moveTo(-5*u,7*u);c.quadraticCurveTo(0,9*u,5*u,7*u);c.stroke()}
 if(k==='ra'){c.fillStyle='#e8c13d';c.fillRect(-16*u,-28*u,32*u,5*u);c.fillStyle='#d4301a';c.beginPath();c.arc(0,-42*u,15*u,0,7);c.fill();c.strokeStyle='#ffd36b';c.lineWidth=2*u;c.stroke();c.fillStyle='#2e9a4a';c.beginPath();c.arc(0,-26*u,2.6*u,0,7);c.fill()}
 else if(k==='isis'){c.fillStyle='#222';c.fillRect(-18*u,-30*u,36*u,8*u);c.fillStyle='#c0392b';c.beginPath();c.moveTo(-9*u,-30*u);c.lineTo(9*u,-30*u);c.lineTo(9*u,-50*u);c.lineTo(-2*u,-50*u);c.lineTo(-2*u,-42*u);c.lineTo(-9*u,-42*u);c.closePath();c.fill();c.fillStyle='#e8c13d';c.fillRect(-18*u,-24*u,36*u,2*u)}
 else if(k==='osiris'){c.fillStyle='#f4efe0';c.beginPath();c.moveTo(-10*u,-26*u);c.quadraticCurveTo(-12*u,-48*u,0,-60*u);c.quadraticCurveTo(12*u,-48*u,10*u,-26*u);c.fill();c.fillStyle='#e04a3a';c.fillRect(-12*u,-48*u,3*u,18*u);c.fillRect(9*u,-48*u,3*u,18*u);c.fillStyle='#2a6fb5';c.fillRect(-2.5*u,13*u,5*u,14*u)}
 else if(k==='ptah'){c.fillStyle='#2a6fb5';c.beginPath();c.ellipse(0,-22*u,17*u,12*u,0,Math.PI,0);c.fill();c.fillStyle='#2a6fb5';c.fillRect(-2.5*u,13*u,5*u,14*u)}
 else{c.fillStyle='#f4efe0';c.beginPath();c.moveTo(-9*u,-26*u);c.quadraticCurveTo(-11*u,-46*u,0,-56*u);c.quadraticCurveTo(11*u,-46*u,9*u,-26*u);c.fill();c.fillStyle='#c0392b';c.fillRect(-14*u,-34*u,28*u,8*u);c.fillStyle='#e8c13d';c.fillRect(-14*u,-28*u,28*u,2*u)}
 c.restore()}
function godURL(k,w,h){const cv=document.createElement('canvas');cv.width=w;cv.height=h;drawGod(cv.getContext('2d'),w,h,k);return cv.toDataURL()}
function showFaith(){
 if(!S.god){showModal('<h2>🏺 اختر إلهك الراعي</h2><p class="small">لكل إله ثلاث بركات تُفتح بالإيمان. الإيمان يزيد كل يوم بالمعابد وبالقرابين. تغيير الإله لاحقاً يكلّف نصف إيمانك.</p><div style="display:grid;gap:8px">'+Object.keys(GODS).map(k=>'<button onclick="chooseGod(\''+k+'\')" style="text-align:right;padding:6px"><div style="display:flex;gap:10px;align-items:center"><img src="'+godURL(k,90,100)+'" width="64" height="72" style="border-radius:8px;flex:none"><div><b>'+GODS[k].n+'</b> · '+GODS[k].t+'<div class="small">'+GODS[k].tiers.join(' ، ')+'</div></div></div></button>').join('')+'</div><button onclick="closeModal()">لاحقاً</button>');return}
 const g=GODS[S.god],f=Math.floor(faith()),t=faithTier(),nx=t<3?FTH[t]:null;
 const cd=Math.max(0,(S.ritualAt||0)-S.day);
 showModal('<h2>🏺 المعبد</h2><div style="display:flex;gap:10px;align-items:center;text-align:right"><img src="'+godURL(S.god,120,140)+'" width="96" height="112" style="border-radius:12px;border:2px solid #e8c13d;flex:none"><div><b style="font-size:17px">'+g.n+'</b><div class="small">'+g.t+'</div><div class="small">الإيمان: <b>'+f+'</b>'+(nx?' / '+nx:' (الأعلى)')+'</div><div style="background:#3a2a1a;border-radius:6px;height:10px;margin-top:6px"><div style="background:#e8c13d;height:10px;border-radius:6px;width:'+(nx?Math.min(100,Math.floor((f-(t?FTH[t-1]:0))/(nx-(t?FTH[t-1]:0))*100)):100)+'%"></div></div><div class="small">معابد: '+countB('temple')+' (+0.3 إيمان/يوم لكل معبد)</div></div></div>'+
 '<div style="text-align:right;margin:8px 0">'+g.tiers.map((x,i)=>'<div class="small" style="padding:3px 0;opacity:'+(t>i?1:.5)+'">'+(t>i?'✅':'🔒')+' بركة '+(i+1)+' ('+FTH[i]+'): '+x+'</div>').join('')+'</div>'+
 '<button onclick="doRitual()"'+(cd?' disabled style="opacity:.5"':'')+'>🔥 قدّم قرباناً (30 ذهب + 10 غذاء → +8 إيمان)'+(cd?' · بعد '+cd+' يوم':'')+'</button><button onclick="changeGod()">🔄 غيّر الإله (تخسر نصف الإيمان)</button><button onclick="closeModal()">إغلاق</button>')}
function chooseGod(k){S.god=k;S.faith=S.faith||0;S.ftier=faithTier();addLog('🏺 اخترت '+GODS[k].n+' إلهاً راعياً');hist('الإله الراعي '+GODS[k].n);sfx('win');renderAll();save();showFaith()}
function changeGod(){S.god=null;S.faith=Math.floor((S.faith||0)/2);S.ftier=0;showFaith()}
function doRitual(){if((S.ritualAt||0)>S.day){toast('⏳ القربان القادم بعد أيام');return}if(S.res.gold<30||S.res.food<10){toast('⚠️ لا يكفي الذهب أو الغذاء');return}
 S.res.gold-=30;S.res.food-=10;S.faith=(S.faith||0)+8;S.ritualAt=S.day+6;toast('🔥 قُبل قربانك');addLog('🔥 قربان لـ'+GODS[S.god].n);faithTick();renderAll();save();showFaith()}
const PYR_COST={stone:25,wood:8,gold:10};
function pyrDraw(cv,t,L){const c=cv.getContext('2d'),W2=cv.width,H2=cv.height;
 const g=c.createLinearGradient(0,0,0,H2);g.addColorStop(0,'#2b6cb0');g.addColorStop(.5,'#f6c97a');g.addColorStop(.62,'#d9b070');g.addColorStop(1,'#b88a48');c.fillStyle=g;c.fillRect(0,0,W2,H2);
 c.fillStyle='rgba(255,240,190,.9)';c.beginPath();c.arc(W2-70,48,24,0,7);c.fill();
 c.fillStyle='#c9a060';c.beginPath();c.moveTo(0,H2*.62);c.quadraticCurveTo(120,H2*.5,260,H2*.62);c.lineTo(260,H2);c.lineTo(0,H2);c.fill();
 const base=W2/2,gy=H2-36,N=12,bw=300,lh=(H2-100)/N;
 if(L<N){c.fillStyle='#d9c090';c.beginPath();c.moveTo(base+bw/2,gy);c.lineTo(base+bw/2+90,gy);c.lineTo(base+bw/2-(L*bw/N/2)-4,gy-L*lh);c.closePath();c.fill()}
 for(let i=0;i<Math.max(L,0);i++){const w=bw*(1-i/N),y=gy-(i+1)*lh;
  c.fillStyle=i%2?'#e0c27a':'#d4b36a';c.fillRect(base-w/2,y,w,lh+.5);
  c.fillStyle='rgba(255,255,255,.18)';c.fillRect(base-w/2,y,w,2);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(base,y,w/2,lh+.5);
  c.strokeStyle='rgba(90,60,20,.35)';c.lineWidth=1;for(let k=1;k<Math.floor(w/28);k++){c.beginPath();c.moveTo(base-w/2+k*28,y);c.lineTo(base-w/2+k*28,y+lh);c.stroke()}}
 if(L>=N){c.fillStyle='#ffd36b';c.beginPath();c.moveTo(base-bw/(N)/2,gy-N*lh);c.lineTo(base,gy-N*lh-18);c.lineTo(base+bw/N/2,gy-N*lh);c.fill()}
 else{// scaffolding
  const topw=bw*(1-L/N);c.strokeStyle='#6a4a22';c.lineWidth=2;c.beginPath();c.moveTo(base-topw/2,gy-L*lh);c.lineTo(base-topw/2,gy-(L+1)*lh-6);c.moveTo(base+topw/2,gy-L*lh);c.lineTo(base+topw/2,gy-(L+1)*lh-6);c.moveTo(base-topw/2,gy-(L+1)*lh-6);c.lineTo(base+topw/2,gy-(L+1)*lh-6);c.stroke()}
 const nw=L<N?5:2;for(let i=0;i<nw;i++){const p=((t/3500+i/nw)%1),x=base+bw/2+80-p*(90+L*bw/N/2),y=gy-p*L*lh;
  c.fillStyle='#d0a870';c.fillRect(x-6,y-8,12,8);c.fillStyle='#e0b080';c.beginPath();c.arc(x-12,y-12,3.2,0,7);c.fill();c.fillStyle=['#c0392b','#f1c40f','#ecf0f1'][i%3];c.fillRect(x-14,y-9,5,9);c.strokeStyle='#5a3a1a';c.beginPath();c.moveTo(x-9,y-6);c.lineTo(x-6,y-4);c.stroke()}
 c.fillStyle='rgba(0,0,0,.22)';c.fillRect(0,gy,W2,3);
 for(let i=0;i<4;i++){const x=40+i*35;c.fillStyle='#8a5a2a';c.fillRect(x,gy-14,3,14);c.fillStyle='#3a8a3a';c.fillRect(x-7,gy-20,17,5)}}
function showPyr(){const L=S.pyr||0,N=12;
 const ok=S.res.stone>=PYR_COST.stone&&S.res.wood>=PYR_COST.wood&&S.res.gold>=PYR_COST.gold;
 const tiers=[[4,'+1 ثقافة/يوم'],[8,'+2 ثقافة +1.5 ذهب/يوم'],[12,'+5 ثقافة +3 ذهب/يوم +100 ثقافة فورية']];
 showModal('<h2>🔺 مشروع الهرم الأكبر</h2><canvas id="pyc" width="640" height="300" style="width:100%;border-radius:10px"></canvas><p>الطبقات: <b>'+L+'/'+N+'</b></p><div style="text-align:right">'+tiers.map(x=>'<div class="small" style="padding:2px 0;opacity:'+(L>=x[0]?1:.55)+'">'+(L>=x[0]?'✅':'🔒')+' عند '+x[0]+' طبقات: '+x[1]+'</div>').join('')+'</div>'+(L<N?'<button onclick="buildPyr()"'+(ok?'':' style="opacity:.6"')+'>🧱 ابنِ طبقة ('+PYR_COST.stone+' حجر + '+PYR_COST.wood+' خشب + '+PYR_COST.gold+' ذهب)</button>':'<p>🏆 اكتمل الهرم الأكبر!</p>')+'<button onclick="closeModal()">إغلاق</button>');
 const cv=$('#pyc');if(!cv)return;pyrDraw(cv,performance.now(),L);
 const iv=setInterval(()=>{const q=$('#pyc');if(!q||q!==cv){clearInterval(iv);return}pyrDraw(cv,performance.now(),S.pyr||0)},90)}
function buildPyr(){const L=S.pyr||0;if(L>=12)return;if(S.res.stone<PYR_COST.stone||S.res.wood<PYR_COST.wood||S.res.gold<PYR_COST.gold){toast('⚠️ لا تكفي الموارد (حجر/خشب/ذهب)');return}
 S.res.stone-=PYR_COST.stone;S.res.wood-=PYR_COST.wood;S.res.gold-=PYR_COST.gold;S.pyr=L+1;sfx('build');
 if(S.pyr===4||S.pyr===8)toast('🔺 بركة جديدة من الهرم ('+S.pyr+' طبقات)');
 if(S.pyr===12){S.res.culture+=100;addLog('🔺 اكتمل الهرم الأكبر!');hist('اكتمال الهرم الأكبر');toast('🏆 اكتمل الهرم الأكبر!');sfx('win')}
 renderAll();save();showPyr()}
const RANKS=[[0,'فلاح'],[3,'كاتب'],[6,'وزير'],[9,'قائد'],[12,'أمير'],[16,'فرعون عظيم'],[20,'إله حي']];
function rankOf(n){let r=RANKS[0];for(const x of RANKS)if(n>=x[0])r=x;return r}
function drawMedal(c,x,y,a,got,i){
 const tier=i%3,cols=[['#e8a860','#8a4a1a'],['#f0f0f8','#7a7a90'],['#ffe27a','#a8761a']][tier];
 c.save();c.translate(x,y);
 c.fillStyle=got?['#c0392b','#2a6fb5','#2e9a4a'][i%3]:'#444';c.beginPath();c.moveTo(-14,-52);c.lineTo(-4,-12);c.lineTo(-22,-12);c.closePath();c.fill();c.beginPath();c.moveTo(14,-52);c.lineTo(4,-12);c.lineTo(22,-12);c.closePath();c.fill();
 const g=c.createRadialGradient(-8,-8,4,0,0,36);if(got){g.addColorStop(0,cols[0]);g.addColorStop(1,cols[1])}else{g.addColorStop(0,'#555');g.addColorStop(1,'#2a2a2a')}
 c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.arc(2,4,33,0,7);c.fill();
 c.fillStyle=g;c.beginPath();c.arc(0,0,33,0,7);c.fill();c.strokeStyle=got?'rgba(255,255,255,.7)':'#666';c.lineWidth=2.5;c.stroke();c.beginPath();c.arc(0,0,26,0,7);c.strokeStyle=got?'rgba(80,40,0,.4)':'#3a3a3a';c.lineWidth=1.5;c.stroke();
 const ic=Array.from(a.t)[0]==='\u200d'?'':(a.t.split(' ')[0]);
 c.textAlign='center';c.textBaseline='middle';c.font='26px sans-serif';c.globalAlpha=got?1:.35;c.fillText(got?ic:'🔒',0,2);c.globalAlpha=1;
 if(got){c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(-10,-14,10,5,-.6,0,7);c.fill()}
 c.restore()}
function showMedals(){S.ach=S.ach||{};S.medalNew=0;
 const n=ACH.filter(a=>S.ach[a.id]).length,rk=rankOf(n),nx=RANKS.find(x=>x[0]>n);
 const cols=4,cw=160,rh=140,rows=Math.ceil(ACH.length/cols);
 showModal('<h2>🏅 قاعة الأوسمة ('+n+'/'+ACH.length+')</h2><div style="background:linear-gradient(90deg,#6a3a8a,#c0392b);border-radius:10px;padding:8px;margin-bottom:8px"><b style="font-size:17px">🎖️ رتبتك: '+rk[1]+'</b><div class="small">'+(nx?'الرتبة التالية «'+nx[1]+'» عند '+nx[0]+' أوسمة':'أعلى رتبة!')+'</div></div><div style="max-height:38vh;overflow:auto;border-radius:10px;background:#1b1410"><canvas id="mdc" width="'+cols*cw+'" height="'+rows*rh+'" style="width:100%;display:block"></canvas></div><div id="mdi" class="small" style="margin:8px 0;min-height:38px">اضغط على وسام لرؤية شرطه.</div><button onclick="closeModal()">إغلاق</button>');
 const cv=$('#mdc'),c=cv.getContext('2d');
 ACH.forEach((a,i)=>{const col=i%cols,row=(i/cols)|0,x=col*cw+cw/2,y=row*rh+66;drawMedal(c,x,y,a,!!S.ach[a.id],i);
  c.textAlign='center';c.textBaseline='middle';c.font='bold 13px sans-serif';c.fillStyle=S.ach[a.id]?'#fff':'#888';c.fillText(a.t.split(' ').slice(1).join(' ').slice(0,16),x,row*rh+122)});
 cv.onclick=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*(cv.width/r.width),y=(e.clientY-r.top)*(cv.height/r.height);const col=Math.floor(x/cw),row=Math.floor(y/rh),i=row*cols+col;const a=ACH[i];if(a&&col<cols)$('#mdi').innerHTML='<b>'+a.t+'</b> · '+a.d+(S.ach[a.id]?' ✅':' 🔒')+(a.r?' · جائزة +'+a.r+' ثقافة':'')}}
const FORM=[{n:'حائط الدروع',i:'🛡️',d:'يهزم الكرّ بالخيالة'},{n:'الكرّ بالخيالة',i:'🐎',d:'يهزم الكمين'},{n:'الكمين',i:'🏹',d:'يهزم حائط الدروع'}];
function stanceOf(key){let h=0;for(const ch of String(key))h=(h*31+ch.charCodeAt(0))>>>0;return (h+Math.floor(S.day/30))%3}
function beats(a,b){return (b-a+3)%3===1}
function scouted(key){return S.scout&&S.scout[key]===Math.floor(S.day/30)}
let _plan=null;
function planBattle(kind,key){
 if(navigator.webdriver&&!window.__forcePlan){kind==='n'?doAttack0(key):attackProv0(key);return}
 _plan={kind,key};
 const nm=kind==='n'?(NEIGH_DEF.find(d=>d.id===key)||{n:key}).n:PROV[key].n;
 const th=kind==='n'?Math.floor(S.neigh.find(q=>q.id===key).str):provStr(key);
 const sc=scouted(key),st=stanceOf(key);
 showModal('<h2>⚔️ خطة المعركة: '+nm+'</h2><canvas id="plc" width="640" height="150" style="width:100%;border-radius:10px;background:#3a2a1a"></canvas><p class="small">قوتك: <b>'+Math.floor(powerOf(S.army))+'</b> · قوتهم: <b>'+th+'</b><br>'+(sc?'🔎 الكشافة أكدت: العدو سيتخذ «<b>'+FORM[st].n+'</b>»':'🔎 تشكيل العدو مجهول. أرسل كشافة لتعرفه (15 ذهب).')+'<br>النتيجة: تشكيل يهزم تشكيل العدو = +30% قوة، ويهزمه العدو = -20%.</p><div style="display:grid;gap:6px">'+FORM.map((f,i)=>'<button onclick="pickForm('+i+')">'+f.i+' '+f.n+'<span class="small"> · '+f.d+'</span></button>').join('')+(sc?'':'<button onclick="scoutEnemy()">🔎 أرسل كشافة (15 ذهب)</button>')+'<button onclick="closeModal()">تراجع</button></div>');
 const cv=$('#plc');if(cv)drawForms(cv)}
function drawForms(cv){const c=cv.getContext('2d');c.fillStyle='#4a3a22';c.fillRect(0,0,640,150);c.fillStyle='rgba(255,255,255,.08)';for(let i=0;i<20;i++)c.fillRect((i*71)%640,10+(i*37)%130,30,2);
 const t=0;
 for(let r=0;r<2;r++)for(let k=0;k<5;k++)drawSoldier(c,'spear',34+k*26,78+r*30,t,k,1.1,false,1);
 for(let k=0;k<4;k++)drawSoldier(c,'chariot',280+k*28+(k%2)*10,60+k*14,t,k,1,false,1);
 for(let k=0;k<3;k++)drawSoldier(c,'archer',470+k*14,34+k*8,t,k,1.1,false,1);for(let k=0;k<3;k++)drawSoldier(c,'archer',470+k*14,128-k*8,t,k,1.1,false,1);drawSoldier(c,'guard',560,82,t,1,1.2,false,1);
 c.fillStyle='#ffd36b';c.font='bold 13px sans-serif';c.textAlign='center';c.fillText('حائط الدروع',90,18);c.fillText('الكرّ بالخيالة',340,18);c.fillText('الكمين',540,18)}
function scoutEnemy(){if(!_plan)return;if(S.res.gold<15){toast('❌ تحتاج 15 ذهب');return}S.res.gold-=15;S.scout=S.scout||{};S.scout[_plan.key]=Math.floor(S.day/30);toast('🔎 عادت الكشافة بالخبر');renderAll();planBattle(_plan.kind,_plan.key)}
function pickForm(i){if(!_plan)return;const st=stanceOf(_plan.key);const m=beats(i,st)?1.3:beats(st,i)?.8:1;const p=_plan;_plan=null;closeModal();
 toast((m>1?'🎯 نجحت خطتك! +30% قوة':m<1?'⚠️ العدو توقع خطتك: -20% قوة':'⚖️ تشكيلان متكافئان')+' · العدو: '+FORM[st].n);
 window.__pm=m;try{p.kind==='n'?doAttack0(p.key):attackProv0(p.key)}finally{window.__pm=1}}
function doAttack(id){planBattle('n',id)}
function attackProv(k){if(!provCan(k))return;if(totalArmy()<4){toast('❌ جيشك صغير جداً');return}planBattle('p',k)}
const HOSP_COST=[{gold:60,stone:20},{gold:110,stone:35,wood:20},{gold:180,stone:60,wood:30},{gold:280,stone:90,wood:50},{gold:420,stone:130,wood:70}];
const HOSP_NAME=['بدون مستشفى','بيت الأطباء','معبد الشفاء','مدرسة الطب','مستشفى المدينة','دار الحياة للطب'];
const PLAGUES=['حمّى الوادي','الطاعون الأصفر','وباء الفئران','حمّى المستنقعات'];
function hospLv(){return S.hosp||0}
function plgCut(){return Math.max(.12,1-hospLv()*.17-(S.plague&&S.plague.quar?.3:0)-(S.god==='isis'||S.god==='sekhmet'?.1:0))}
function plagueTick(){
 if(!S.plague){if(S.day<45||(S.plagueNext||0)>S.day)return;
  const crowd=Math.min(1.6,S.pop/Math.max(10,housing())+.3);const p=.006*crowd*(1-hospLv()*.1);
  if(Math.random()<p){const len=14+Math.floor(Math.random()*12);S.plague={n:PLAGUES[Math.floor(Math.random()*4)],start:S.day,end:S.day+len,quar:0,dead:0,hist:[]};
   addLog('☠️ اندلع '+S.plague.n+' في المدينة!');hist('اندلاع '+S.plague.n);toast('☠️ اندلع '+S.plague.n+'! افتح المستشفى');sfx('bad');if(S.speed>1)S.speed=1}
  return}
 const P=S.plague;if(S.day>=P.end){addLog('💚 انتهى '+P.n+' وهلك '+P.dead+' من السكان');if(hospLv()>0){S.res.culture+=Math.floor(P.dead*.5+5)}toast('💚 انتهى الوباء');S.plagueNext=S.day+60+Math.floor(Math.random()*60);S.plagueLog=S.plagueLog||[];S.plagueLog.unshift({n:P.n,d:P.dead,day:P.start});S.plagueLog=S.plagueLog.slice(0,6);S.plague=null;return}
 const peak=1-Math.abs((S.day-P.start)/(P.end-P.start)-.4)*1.4;const loss=Math.max(0,S.pop*.012*Math.max(.2,peak)*plgCut());
 P.acc=(P.acc||0)+loss;const k=Math.floor(P.acc);if(k>0){P.acc-=k;S.pop=Math.max(3,S.pop-k);P.dead+=k}
 P.hist.push(Math.round(loss*10));if(P.hist.length>40)P.hist.shift();S.res.gold-=.15*S.pop*.1}
function buildHosp(){const L=hospLv();if(L>=5){toast('المستشفى في أعلى مستوى');return}const c=HOSP_COST[L];
 for(const k in c)if(S.res[k]<c[k]){toast('⚠️ الموارد لا تكفي');return}
 for(const k in c)S.res[k]-=c[k];S.hosp=L+1;sfx('build');addLog('🏥 ارتقى المستشفى إلى '+HOSP_NAME[S.hosp]);if(S.hosp===5)hist('دار الحياة للطب');renderAll();save();showHosp()}
function quarantine(){if(!S.plague||S.plague.quar){return}if(S.res.gold<40||S.res.food<20){toast('⚠️ لا يكفي الذهب أو الغذاء');return}
 S.res.gold-=40;S.res.food-=20;S.plague.quar=1;toast('🚧 فُرض الحجر الصحي');addLog('🚧 حجر صحي ضد '+S.plague.n);renderAll();save();showHosp()}
function hospSVG(L){const b=['#8a6a3a','#9a7a44','#a88a50','#b89a5c','#c8aa68','#e0c27a'][L];
 let o='<svg viewBox="0 0 300 110" width="100%" style="border-radius:10px;background:linear-gradient(#2b6cb0,#f6c97a 70%,#d9b070)"><rect y="88" width="300" height="22" fill="#c9a060"/>';
 const w=60+L*28,x=150-w/2;o+='<rect x="'+x+'" y="'+(70-L*7)+'" width="'+w+'" height="'+(18+L*7)+'" fill="'+b+'" stroke="#5a3a1a"/>';
 if(L>0){o+='<rect x="'+(144)+'" y="'+(62-L*7)+'" width="12" height="'+(L*7+8)+'" fill="#2a8a4a"/><rect x="'+(138)+'" y="'+(70-L*7-6)+'" width="24" height="12" fill="#2a8a4a"/>';
  for(let i=0;i<L;i++){o+='<rect x="'+(x+8+i*((w-24)/Math.max(1,L)))+'" y="'+(80)+'" width="9" height="8" fill="#3a2a1a"/>'}}
 else o+='<text x="150" y="60" text-anchor="middle" fill="#fff" font-size="12">لا مستشفى</text>';
 return o+'</svg>'}
function showHosp(){const L=hospLv(),P=S.plague,c=L<5?HOSP_COST[L]:null;
 const nm={gold:'ذهب',stone:'حجر',wood:'خشب'};
 let h='<h2>🏥 المستشفى والأوبئة</h2>'+hospSVG(L)+'<div class="small" style="margin:6px 0">المستوى: <b>'+L+'/5</b> · '+HOSP_NAME[L]+' · يقلل خسائر الوباء '+Math.round((1-plgCut())*100)+'%</div>';
 if(P){const mx=Math.max(1,...P.hist);h+='<div class="card" style="border:2px solid #b33;text-align:right"><b>☠️ '+P.n+' (نشط)</b><div class="small">اليوم '+(S.day-P.start)+' من '+(P.end-P.start)+' · الوفيات: <b>'+P.dead+'</b>'+(P.quar?' · 🚧 حجر صحي':'')+'</div><svg viewBox="0 0 200 40" width="100%"><rect width="200" height="40" fill="#2a1a1a" rx="4"/>'+P.hist.map((v,i)=>'<rect x="'+(i*5)+'" y="'+(40-v/mx*36)+'" width="4" height="'+(v/mx*36)+'" fill="#e24"/>').join('')+'</svg>'+(P.quar?'':'<button onclick="quarantine()">🚧 حجر صحي (40 ذهب + 20 غذاء، -30% وفيات)</button>')+'</div>'}
 else{h+='<div class="small" style="margin:6px 0">💚 لا يوجد وباء الآن. الاكتظاظ يرفع الخطر، والمستشفى يخفضه.'+(S.plagueNext>S.day?' (آمن لحوالي '+(S.plagueNext-S.day)+' يوم)':'')+'</div>'}
 if(c)h+='<button onclick="buildHosp()">⬆️ ترقية إلى «'+HOSP_NAME[L+1]+'» ('+Object.keys(c).map(k=>c[k]+' '+nm[k]).join('، ')+')</button>';else h+='<div class="small">✅ أعلى مستوى</div>';
 if(S.plagueLog&&S.plagueLog.length)h+='<div class="small" style="text-align:right;margin-top:6px"><b>سجل الأوبئة:</b><br>'+S.plagueLog.map(x=>'☠️ '+x.n+' (يوم '+x.day+'): '+x.d+' وفاة').join('<br>')+'</div>';
 showModal(h+'<button onclick="closeModal()">إغلاق</button>')}
function plgBadge(){let e=document.getElementById('plgb');if(!S.plague){if(e)e.style.display='none';return}
 if(!e){e=document.createElement('div');e.id='plgb';e.style.cssText='position:fixed;top:92px;left:8px;z-index:20;background:#8a1a1a;color:#fff;padding:3px 8px;border-radius:14px;font-size:12px;border:1px solid #f66;cursor:pointer';e.onclick=showHosp;document.body.appendChild(e)}
 e.style.display='block';e.textContent='☠️ '+S.plague.n+' · '+S.plague.dead}
function unrest(k){S.unr=S.unr||{};return S.unr[k]||0}
function garr(k){S.garr=S.garr||{};return S.garr[k]||0}
function garrCost(k){return 40*(garr(k)+1)}
function buyGarr(k){const P=provs();if(!P[k]||k==='memphis')return;if(garr(k)>=3){toast('الحامية في أعلى مستوى');return}const c=garrCost(k);if(S.res.gold<c){toast('⚠️ الذهب لا يكفي');return}
 S.res.gold-=c;S.garr[k]=garr(k)+1;sfx('build');addLog('🛡️ حامية في '+PROV[k].n+' (مستوى '+S.garr[k]+')');renderAll();save();showEgypt(k)}
function calmProv(k){const P=provs();if(!P[k]||k==='memphis')return;if(S.res.gold<25||S.res.food<15){toast('⚠️ لا يكفي الذهب أو الغذاء');return}
 S.res.gold-=25;S.res.food-=15;S.unr[k]=Math.max(0,unrest(k)-35);toast('🕊️ هدأت '+PROV[k].n);renderAll();save();showEgypt(k)}
function revoltTick(){const P=provs();S.unr=S.unr||{};S.garr=S.garr||{};
 for(const k in P){if(k==='memphis')continue;
  let d=.9-garr(k)*.3-(happy()>=65?.35:0)+(happy()<35?.5:0)+(S.plague?.2:0)-((S.gen&&S.gen.trait==='def')?.1:0);
  if(d<-.3)d=-.3;S.unr[k]=Math.max(0,Math.min(100,unrest(k)+d));
  if(unrest(k)>=70&&!(S.unrW&&S.unrW[k]&&S.day-S.unrW[k]<25)){S.unrW=S.unrW||{};S.unrW[k]=S.day;toast('⚠️ توتر عالٍ في '+PROV[k].n);addLog('⚠️ تململ في '+PROV[k].n+' قد ينتهي بثورة')}
  if(unrest(k)>=100){const def=powerOf(S.army)*(1+garr(k)*.25);const rebel=PROV[k].str*1.1;
   if(def>rebel*1.2){S.unr[k]=40;for(const u in S.army)S.army[u]=Math.floor(S.army[u]*.93);addLog('🛡️ جيشك أخمد ثورة في '+PROV[k].n);toast('🛡️ أُخمدت ثورة '+PROV[k].n);genXp&&genXp(8)}
   else{delete P[k];S.unr[k]=0;S.garr[k]=0;S.res.culture=Math.max(0,S.res.culture-15);addLog('🔥 ثارت '+PROV[k].n+' وخرجت من حكمك!');hist('ثورة في '+PROV[k].n);toast('🔥 ثارت '+PROV[k].n+'!');sfx('bad');if(S.speed>1)S.speed=1}}}}
const TR={
 kush:{n:'كوش (النوبة)',x:330,y:380,g:3,f:0,gold:'ذهب وعاج',cost:80,risk:.12,col:'#d9a030'},
 punt:{n:'بونت',x:560,y:350,g:2,f:2,gold:'بخور وعطور',cost:140,risk:.2,col:'#c05aa0'},
 canaan:{n:'كنعان',x:470,y:90,g:3,f:1,gold:'زيت وخمور',cost:100,risk:.1,col:'#5aa0c0'},
 crete:{n:'كريت',x:200,y:50,g:4,f:0,gold:'فخار وفضة',cost:180,risk:.15,col:'#5ac07a'},
 babylon:{n:'بابل',x:590,y:120,g:6,f:0,gold:'قصدير وأقمشة',cost:320,risk:.25,col:'#c0605a'}};
const TR_PATH={kush:[[330,380],[345,300],[352,190],[340,140]],punt:[[560,350],[480,300],[418,230],[352,190],[340,140]],canaan:[[470,90],[420,110],[340,140]],crete:[[200,50],[270,90],[340,140]],babylon:[[590,120],[520,100],[430,110],[340,140]]};
function trLv(k){S.trade=S.trade||{};return S.trade[k]||0}
function trRate(k){const L=trLv(k);if(!L)return 0;return TR[k].g*L*.6*(1+countB('market')*.04)*(S.treaty?1.1:1)*(S.cvAt&&S.day<S.cvAt?.6:1)}
function trFood(k){return TR[k].f*trLv(k)*.3}
function trCost(k){return Math.floor(TR[k].cost*(trLv(k)+1)*(trLv(k)?1.3:1))}
function trUnlocked(k){return S.pop>=({kush:15,canaan:20,crete:30,punt:40,babylon:60})[k]}
function buyRoute(k){if(!trUnlocked(k)){toast('🔒 تحتاج سكاناً أكثر');return}const L=trLv(k);if(L>=3){toast('الطريق في أعلى مستوى');return}const c=trCost(k);if(S.res.gold<c){toast('⚠️ الذهب لا يكفي');return}
 S.res.gold-=c;S.trade[k]=L+1;S.res.culture+=L?3:10;sfx('build');addLog('🐪 '+(L?'ترقية':'فتح')+' طريق التجارة إلى '+TR[k].n);if(!L)hist('طريق تجارة إلى '+TR[k].n);renderAll();save();showTrade(k)}
function tradeIncome(){let g=0,f=0;for(const k in TR){g+=trRate(k);f+=trFood(k)}g=Math.min(g,3+S.pop*.07);f=Math.min(f,1+S.pop*.02);return {g,f}}
function tradeTick(){S.trade=S.trade||{};const inc=tradeIncome();S.res.gold+=inc.g;S.res.food+=inc.f;
 for(const k in TR){if(trLv(k)&&!(S.cvAt&&S.day<S.cvAt)&&Math.random()<TR[k].risk*.012*(1-Math.min(.6,defense()/4000))){S.cvAt=S.day+10;const loss=Math.floor(trRate(k)*8);S.res.gold=Math.max(0,S.res.gold-loss);addLog('🏴‍☠️ لصوص هاجموا قافلة '+TR[k].n+' (-'+loss+' ذهب)');toast('🏴‍☠️ هجوم على قافلة '+TR[k].n);sfx('bad');break}}}
let _trSel=null,_trRaf=0;
function showTrade(sel){_trSel=sel||_trSel;const inc=tradeIncome();
 showModal('<h2>🐪 طرق التجارة</h2><canvas id="trc" width="640" height="420" style="width:100%;border-radius:10px;background:#1b1410"></canvas><div class="small" style="margin:6px 0">دخل التجارة: <b>+'+inc.g.toFixed(1)+' ذهب/يوم</b>'+(inc.f?' · +'+inc.f.toFixed(1)+' غذاء':'')+(S.cvAt&&S.day<S.cvAt?' · ⚠️ اللصوص يضعفون القوافل':'')+'</div><div id="tri" class="small" style="min-height:60px"></div><button onclick="closeModal()">إغلاق</button>');
 const cv=$('#trc');cv.onclick=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*(640/r.width),y=(e.clientY-r.top)*(420/r.height);let hit=null,bd=40;for(const k in TR){const d=Math.hypot(TR[k].x-x,TR[k].y-y);if(d<bd){bd=d;hit=k}}if(hit){_trSel=hit;trInfo()}};
 trInfo();cancelAnimationFrame(_trRaf);const t0=performance.now();
 const loop=()=>{const c2=$('#trc');if(!c2||$('#modal').style.display==='none')return;drawTrade(c2,(performance.now()-t0)/1000);_trRaf=requestAnimationFrame(loop)};loop()}
function trInfo(){const k=_trSel,el=$('#tri');if(!el)return;if(!k){el.innerHTML='اضغط على مدينة لفتح طريق تجارة إليها.';return}const t=TR[k],L=trLv(k);
 el.innerHTML='<b>'+t.n+'</b> · '+t.gold+' · مستوى '+L+'/3'+(L?' · +'+trRate(k).toFixed(1)+' ذهب/يوم':'')+'<br>خطر اللصوص: '+Math.round(t.risk*100)+'%'+(trUnlocked(k)?'':' · 🔒 يتطلب '+({kush:15,canaan:20,crete:30,punt:40,babylon:60})[k]+' نسمة')+(L<3?'<br><button onclick="buyRoute(\''+k+'\')">'+(L?'⬆️ ترقية القافلة':'🐪 فتح الطريق')+' ('+trCost(k)+' ذهب)</button>':'')}
function drawTrade(cv,t){const c=cv.getContext('2d');
 let g=c.createLinearGradient(0,0,0,420);g.addColorStop(0,'#2b6cb0');g.addColorStop(.2,'#d9b878');g.addColorStop(1,'#b88a48');c.fillStyle=g;c.fillRect(0,0,640,420);
 c.fillStyle='rgba(120,80,30,.14)';for(let i=0;i<26;i++){c.beginPath();c.ellipse((i*89)%640,120+((i*57)%290),24,5,0,0,7);c.fill()}
 c.strokeStyle='#2b9ad6';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(335,420);c.lineTo(345,300);c.lineTo(352,190);c.lineTo(340,140);c.stroke();
 for(const k in TR){const P=TR_PATH[k],L=trLv(k);c.setLineDash(L?[]:[5,6]);c.strokeStyle=L?TR[k].col:'rgba(60,30,10,.45)';c.lineWidth=L?3+L:2;c.beginPath();c.moveTo(P[0][0],P[0][1]);for(const q of P)c.lineTo(q[0],q[1]);c.stroke();c.setLineDash([]);
  for(let i=0;i<L*2;i++){const u=((t*.12*(1+L*.1)+i/(L*2))%1);const seg=u*(P.length-1),a=Math.floor(seg),f=seg-a;const x=P[a][0]+(P[a+1][0]-P[a][0])*f,y=P[a][1]+(P[a+1][1]-P[a][1])*f;
   c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x,y+6,9,3,0,0,7);c.fill();c.fillStyle=TR[k].col;c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.arc(x,y,6,0,7);c.fill();c.stroke();c.font='12px sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText('🐪',x,y-9)}}
 c.textAlign='center';c.textBaseline='middle';
 const nodes=[['memphis',340,140,'منف','#3a9a4a']].concat(Object.keys(TR).map(k=>[k,TR[k].x,TR[k].y,TR[k].n,trLv(k)?TR[k].col:trUnlocked(k)?'#e8742a':'#6a6a6a']));
 for(const [k,x,y,n,col] of nodes){if(_trSel===k){c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(x,y,24,0,7);c.stroke()}
  c.fillStyle=col;c.beginPath();c.arc(x,y,18,0,7);c.fill();c.strokeStyle='#fff3d0';c.lineWidth=2;c.stroke();c.fillStyle='#fff';c.font='16px sans-serif';c.fillText(k==='memphis'?'👑':trLv(k)?'🏺':trUnlocked(k)?'➕':'🔒',x,y+1);
  c.font='bold 12px sans-serif';c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.7)';c.strokeText(n,x,y+30);c.fillStyle='#fff';c.fillText(n,x,y+30)}}
let OS=null,_osRaf=0;
function virtue(){const rv=(S.hist||[]).filter(x=>/ثورة/.test(x)).length;return Math.max(15,Math.min(95,Math.round(30+Math.min(35,S.res.culture/25)+countB('temple')*2+hospLv()*4+(S.pyr||0)*1.5+(S.god?4:0)-rv*5-((S.plagueLog||[]).length)*1)))}
function osRewards(h){return [{c:0,f:0,g:0,t:'قلبك أثقل من الريشة. التهمتك عمت آكلة القلوب! (لا مكافأة)'},{c:10,f:2,g:30,t:'نجوت بشق الأنفس.'},{c:30,f:6,g:70,t:'قلبك أخف من الريشة تقريباً. أوزيريس راضٍ.'},{c:70,f:14,g:140,t:'قلبك أخف من ريشة ماعت! تدخل حقول الإيارو.'}][h]}
function osStart(){const cd=(S.osAt||0)-S.day;if(cd>0){toast('⏳ المحاكمة القادمة بعد '+cd+' يوم');return}
 const v=virtue();OS={v,r:0,hits:0,pos:0,dir:1,sp:.9,done:false,zone:.1+v/100*.3,zc:.2+Math.random()*.6,res:[]};osShow()}
function osShow(){const v=OS.v;
 showModal('<h2>⚖️ محاكمة أوزيريس</h2><div class="small">وزن قلبك: <b>فضيلتك '+v+'/100</b> (ثقافة، معابد، مستشفى، هرم، بلا ثورات). أوقف الميزان داخل المنطقة الخضراء 3 مرات. كلما زادت فضيلتك اتسعت المنطقة.</div><canvas id="osc" width="600" height="220" style="width:100%;border-radius:10px;background:#1b1410"></canvas><div id="osi" class="small" style="min-height:40px"></div><button id="osb" onclick="osStop()">⚖️ أوقف الميزان</button><button onclick="osClose()">إغلاق</button>');
 cancelAnimationFrame(_osRaf);let last=performance.now();
 const loop=t=>{const c=$('#osc');if(!c||!OS||OS.done)return;const dt=Math.min(.05,(t-last)/1000);last=t;OS.pos+=OS.dir*OS.sp*dt*(1+OS.r*.25);if(OS.pos>=1){OS.pos=1;OS.dir=-1}if(OS.pos<=0){OS.pos=0;OS.dir=1}drawOS(c);_osRaf=requestAnimationFrame(loop)};_osRaf=requestAnimationFrame(loop);osText()}
function osText(){const e=$('#osi');if(e)e.innerHTML='المحاولة '+(Math.min(3,OS.r+1))+'/3 · نجاح: '+OS.hits+' '+OS.res.map(x=>x?'✅':'❌').join(' ')}
function osStop(){if(!OS||OS.done)return;const ok=Math.abs(OS.pos-OS.zc)<=OS.zone/2;OS.res.push(ok);if(ok)OS.hits++;OS.r++;sfx(ok?'win':'bad');
 if(OS.r>=3){OS.done=true;cancelAnimationFrame(_osRaf);osFinish()}else{OS.zc=.15+Math.random()*.7;OS.pos=Math.random()<.5?0:1;OS.dir=OS.pos?-1:1;osText()}}
function osFinish(){const R=osRewards(OS.hits);S.res.culture+=R.c;S.faith=(S.faith||0)+R.f;S.res.gold+=R.g;S.osAt=S.day+60;S.osBest=Math.max(S.osBest||0,OS.hits);
 addLog('⚖️ محاكمة أوزيريس: '+OS.hits+'/3');if(OS.hits===3)hist('قلب أخف من ريشة ماعت');
 const h=OS.hits;showModal('<h2>⚖️ الحكم</h2><svg viewBox="0 0 300 140" width="100%" style="border-radius:10px;background:linear-gradient(#3a2a5a,#e8b86a)"><rect x="148" y="20" width="4" height="100" fill="#5a3a1a"/><g transform="rotate('+((3-h)*-5)+' 150 28)"><rect x="60" y="26" width="180" height="4" fill="#5a3a1a"/><ellipse cx="70" cy="'+(40+(3-h)*0)+'" rx="22" ry="5" fill="#e8c13d"/><ellipse cx="230" cy="40" rx="22" ry="5" fill="#e8c13d"/><text x="70" y="38" font-size="22" text-anchor="middle">🪶</text><text x="230" y="38" font-size="22" text-anchor="middle">'+(h>=2?'🫀':'🖤')+'</text></g><rect x="110" y="120" width="80" height="8" fill="#5a3a1a"/></svg><p><b>'+h+'/3</b> · '+R.t+'</p><p class="small">+'+R.c+' ثقافة · +'+R.f+' إيمان · +'+R.g+' ذهب</p><button onclick="closeModal()">إغلاق</button>');OS=null;renderAll();save()}
function osClose(){cancelAnimationFrame(_osRaf);OS=null;closeModal()}
function drawOS(cv){const c=cv.getContext('2d');
 let g=c.createLinearGradient(0,0,0,220);g.addColorStop(0,'#2a1a4a');g.addColorStop(1,'#a87a3a');c.fillStyle=g;c.fillRect(0,0,600,220);
 c.fillStyle='rgba(255,230,160,.8)';for(let i=0;i<30;i++){c.fillRect((i*83)%600,(i*47)%100,2,2)}
 c.font='38px sans-serif';c.textAlign='center';c.fillText('🪶',60,70);c.fillText('🫀',540,70);
 const x0=60,x1=540,y=150;c.fillStyle='#3a2a1a';c.fillRect(x0,y-14,x1-x0,28);c.strokeStyle='#e8c13d';c.lineWidth=2;c.strokeRect(x0,y-14,x1-x0,28);
 c.fillStyle='rgba(60,200,90,.85)';const zw=OS.zone*(x1-x0);c.fillRect(x0+OS.zc*(x1-x0)-zw/2,y-14,zw,28);
 const nx=x0+OS.pos*(x1-x0);c.fillStyle='#fff';c.beginPath();c.moveTo(nx,y-26);c.lineTo(nx-9,y-42);c.lineTo(nx+9,y-42);c.fill();c.fillRect(nx-2,y-26,4,52);
 c.font='13px sans-serif';c.fillStyle='#fff';c.fillText('ريشة ماعت',60,100);c.fillText('قلبك',540,100);c.fillText('فضيلتك: '+OS.v,300,24)}
let RH=null,_rhRaf=0;
const RH_LANES=['🥁','🎺','🪘'],RH_COL=['#e8742a','#e8c13d','#5ac0e8'];
function rhStart(){const cd=(S.rhAt||0)-S.day;if(cd>0){toast('⏳ الاحتفال القادم بعد '+cd+' يوم');return}
 const notes=[];let t=1.6;const n=28+Math.min(14,Math.floor(S.res.culture/150));let seed=(S.seed||7)+S.day;const rn=()=>{seed=(seed*9301+49297)%233280;return seed/233280};
 for(let i=0;i<n;i++){notes.push({t,l:Math.floor(rn()*3),res:0});t+=.55+rn()*.45}
 RH={notes,T:0,hit:0,miss:0,combo:0,best:0,done:false,end:t+1.2,fb:'',fbT:0};rhShow()}
function rhShow(){
 showModal('<h2>🥁 موكب الاحتفال</h2><div class="small">اضغط الطبلة المناسبة لحظة وصول النغمة إلى الخط الذهبي. 70% دقة = احتفال ملكي لمدة 20 يوماً.</div><canvas id="rhc" width="600" height="360" style="width:100%;border-radius:10px;background:#1b1410"></canvas><div style="display:flex;gap:6px;margin-top:6px">'+RH_LANES.map((x,i)=>'<button style="flex:1;font-size:26px;padding:14px 0;background:'+RH_COL[i]+'" onpointerdown="rhTap('+i+')">'+x+'</button>').join('')+'</div><button onclick="rhClose()">إلغاء</button>');
 cancelAnimationFrame(_rhRaf);let last=performance.now();
 const loop=t=>{const c=$('#rhc');if(!c||!RH||RH.done)return;const dt=Math.min(.05,(t-last)/1000);last=t;rhStep(dt);if(RH&&!RH.done){drawRH(c);_rhRaf=requestAnimationFrame(loop)}};_rhRaf=requestAnimationFrame(loop)}
function rhStep(dt){RH.T+=dt;for(const n of RH.notes)if(!n.res&&RH.T-n.t>.28){n.res=-1;RH.miss++;RH.combo=0;RH.fb='فاتت';RH.fbT=RH.T}
 if(RH.T>=RH.end)rhFinish()}
function rhTap(l){if(!RH||RH.done)return;let best=null,bd=.28;for(const n of RH.notes)if(!n.res&&n.l===l){const d=Math.abs(RH.T-n.t);if(d<bd){bd=d;best=n}}
 if(best){best.res=1;RH.hit++;RH.combo++;RH.best=Math.max(RH.best,RH.combo);RH.fb=bd<.1?'ممتاز!':'جيد';RH.fbT=RH.T;sfx('build')}else{RH.combo=0;RH.fb='خطأ';RH.fbT=RH.T}}
function rhFinish(){if(!RH||RH.done)return;RH.done=true;cancelAnimationFrame(_rhRaf);const tot=RH.notes.length,acc=RH.hit/tot,pct=Math.round(acc*100);
 S.rhAt=S.day+40;S.rhBest=Math.max(S.rhBest||0,pct);const cul=Math.floor(acc*60),gold=Math.floor(acc*100);S.res.culture+=cul;S.res.gold+=gold;let extra='';
 if(acc>=.7){S.fest={n:'موكب الاحتفال الملكي',until:S.day+20,ico:'🥁'};extra='<p><b>🎉 احتفال ملكي لمدة 20 يوماً!</b> (يزيد الرضا والإيمان)</p>'}
 addLog('🥁 موكب الاحتفال: دقة '+pct+'%');if(pct>=95)hist('موكب احتفال مثالي');
 const stars=acc>=.95?3:acc>=.8?2:acc>=.7?1:0;
 showModal('<h2>🥁 انتهى الموكب</h2><div style="font-size:40px">'+'⭐'.repeat(stars)+'☆'.repeat(3-stars)+'</div><p>الدقة: <b>'+pct+'%</b> · أفضل تتابع: <b>'+RH.best+'</b> · أخطأت: '+RH.miss+'</p>'+extra+'<p class="small">+'+cul+' ثقافة · +'+gold+' ذهب</p><button onclick="closeModal()">إغلاق</button>');RH=null;renderAll();save()}
function rhClose(){cancelAnimationFrame(_rhRaf);RH=null;closeModal()}
function drawRH(cv){const c=cv.getContext('2d');
 let g=c.createLinearGradient(0,0,0,360);g.addColorStop(0,'#3a1a4a');g.addColorStop(1,'#a8602a');c.fillStyle=g;c.fillRect(0,0,600,360);
 const lw=160,x0=60,hy=300,spd=170;
 for(let i=0;i<3;i++){c.fillStyle='rgba(255,255,255,.06)';c.fillRect(x0+(2-i)*(lw+10),0,lw,360);c.fillStyle=RH_COL[i];c.globalAlpha=.35;c.fillRect(x0+(2-i)*(lw+10),hy-8,lw,16);c.globalAlpha=1}
 c.strokeStyle='#ffd36b';c.lineWidth=3;c.beginPath();c.moveTo(x0,hy);c.lineTo(x0+3*lw+20,hy);c.stroke();
 c.textAlign='center';c.textBaseline='middle';c.font='28px sans-serif';
 for(const n of RH.notes){if(n.res===1)continue;const y=hy-(n.t-RH.T)*spd;if(y<-30||y>370)continue;c.globalAlpha=n.res===-1?.3:1;c.fillStyle=RH_COL[n.l];c.beginPath();c.arc(x0+(2-n.l)*(lw+10)+lw/2,y,22,0,7);c.fill();c.fillStyle='#fff';c.fillText(RH_LANES[n.l],x0+(2-n.l)*(lw+10)+lw/2,y+1);c.globalAlpha=1}
 c.font='bold 16px sans-serif';c.fillStyle='#fff';c.fillText('تتابع '+RH.combo+'  ·  إصابات '+RH.hit+'/'+RH.notes.length,300,22);
 if(RH.T-RH.fbT<.6){c.font='bold 26px sans-serif';c.fillStyle=RH.fb==='ممتاز!'?'#7bff7b':RH.fb==='جيد'?'#ffd36b':'#ff6b6b';c.fillText(RH.fb,300,hy-60)}}
const SPY_M={steal:{n:'سرقة الخزائن',i:'💰',d:'تسرق ذهباً وغذاء',days:8},sab:{n:'تخريب الجيش',i:'🔥',d:'يضعف قوة العدو 20%',days:10},bribe:{n:'رشوة الحكام',i:'🤝',d:'+25 علاقة (سلام)',days:7},disc:{n:'إشعال الفتنة',i:'🗡️',d:'-18 علاقة وإضعاف 10% دون كشفك',days:9}};
function spyCount(){return S.spies||0}
function spyBusy(){return (S.ops||[]).length}
function spyCost(){return 50+spyCount()*15}
function trainSpy(){if(spyCount()>=8){toast('أقصى عدد جواسيس');return}if(S.res.gold<spyCost()){toast('⚠️ الذهب لا يكفي');return}
 S.res.gold-=spyCost();S.spies=spyCount()+1;sfx('build');addLog('🕵️ جاسوس جديد انضم لشبكتك');renderAll();save();showSpy()}
function spyChance(id,kind){const n=S.neigh.find(x=>x.id===id);const base=.5+spyCount()*.04+countB('library')*.02-n.str*.004-(kind==='sab'?.08:0);return Math.max(.2,Math.min(.9,base))}
function sendSpy(id,kind){const n=S.neigh.find(x=>x.id===id);if(!n||n.conquered){toast('الهدف غير متاح');return}if(spyBusy()>=spyCount()){toast('⚠️ كل جواسيسك في مهام');return}
 S.ops=S.ops||[];S.ops.push({id,kind,start:S.day,end:S.day+SPY_M[kind].days});sfx('build');addLog('🕵️ أرسلت جاسوساً: '+SPY_M[kind].n+' ('+n.id+')');renderAll();save();showSpy()}
function spyTick(){if(!S.ops||!S.ops.length)return;const keep=[];
 for(const o of S.ops){if(S.day<o.end){keep.push(o);continue}
  const n=S.neigh.find(x=>x.id===o.id),nm=(NEIGH_DEF.find(d=>d.id===o.id)||{}).n||o.id;
  if(!n||n.conquered)continue;
  if(Math.random()<spyChance(o.id,o.kind)){
   if(o.kind==='steal'){const g=Math.floor(n.str*5+10),f=Math.floor(n.str*2);S.res.gold+=g;S.res.food+=f;addLog('🕵️ نجحت السرقة من '+nm+': +'+g+' ذهب +'+f+' غذاء');toast('🕵️ سرقة ناجحة من '+nm)}
   else if(o.kind==='sab'){n.str=Math.max(3,Math.floor(n.str*.8));addLog('🔥 خُرّب جيش '+nm+' (قوة '+n.str+')');toast('🔥 تخريب ناجح في '+nm)}
   else if(o.kind==='bribe'){n.rel=Math.min(100,n.rel+25);addLog('🤝 رشوة ناجحة في '+nm+' (علاقة '+n.rel+')');toast('🤝 تحسنت علاقتك بـ'+nm)}
   else{n.rel=Math.max(0,n.rel-18);n.str=Math.max(3,Math.floor(n.str*.9));addLog('🗡️ فتنة في '+nm);toast('🗡️ الفتنة أضعفت '+nm)}
   S.spyWin=(S.spyWin||0)+1;S.res.culture+=3}
  else{S.spies=Math.max(0,spyCount()-1);if(o.kind==='steal'||o.kind==='sab'||o.kind==='disc')n.rel=Math.max(0,n.rel-10);addLog('☠️ كُشف جاسوسك في '+nm+' وأُعدم');toast('☠️ فُضح جاسوسك في '+nm);sfx('bad')}}
 S.ops=keep.slice(0,spyCount())}
function spySVG(){const ns=S.neigh.map(n=>({n,d:NEIGH_DEF.find(x=>x.id===n.id)}));
 let o='<svg viewBox="0 0 300 120" width="100%" style="border-radius:10px;background:radial-gradient(#2a2a3a,#0e0e18)"><circle cx="150" cy="95" r="11" fill="#3a9a4a"/><text x="150" y="99" font-size="12" text-anchor="middle">👑</text>';
 ns.forEach((e,i)=>{const x=50+i*100,y=30;const act=(S.ops||[]).some(z=>z.id===e.n.id);o+='<line x1="150" y1="95" x2="'+x+'" y2="'+y+'" stroke="'+(act?'#ff5':'#555')+'" stroke-width="2" stroke-dasharray="'+(act?'4 3':'2 6')+'"'+(act?'><animate attributeName="stroke-dashoffset" from="0" to="-14" dur="1s" repeatCount="indefinite"/></line>':'/>')+'<circle cx="'+x+'" cy="'+y+'" r="15" fill="'+(e.n.conquered?'#3a9a4a':'#8a3a3a')+'"/><text x="'+x+'" y="'+(y+5)+'" font-size="15" text-anchor="middle">'+e.d.i+'</text><text x="'+x+'" y="'+(y+28)+'" font-size="9" fill="#ddd" text-anchor="middle">'+e.d.n+'</text>'});
 return o+'</svg>'}
function showSpy(){const free=spyCount()-spyBusy();
 let h='<h2>🕵️ شبكة الجواسيس</h2>'+spySVG()+'<div class="small" style="margin:6px 0">الجواسيس: <b>'+spyCount()+'/8</b> · متاح: <b>'+free+'</b> · نجاح المهام: '+(S.spyWin||0)+'</div><button onclick="trainSpy()">🕵️ درّب جاسوساً ('+spyCost()+' ذهب)</button>';
 if(S.ops&&S.ops.length)h+='<div class="card" style="text-align:right"><b>المهام الجارية</b>'+S.ops.map(o=>'<div class="small">'+SPY_M[o.kind].i+' '+SPY_M[o.kind].n+' · '+((NEIGH_DEF.find(d=>d.id===o.id)||{}).n)+' · باقٍ '+Math.max(0,o.end-S.day)+' يوم</div>').join('')+'</div>';
 for(const n of S.neigh){const d=NEIGH_DEF.find(x=>x.id===n.id);if(n.conquered)continue;
  h+='<div class="card" style="text-align:right"><b>'+d.i+' '+d.n+'</b> <span class="small">قوة '+Math.floor(n.str)+' · علاقة '+Math.floor(n.rel)+'</span><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">'+Object.keys(SPY_M).map(k=>'<button style="flex:1 1 45%;font-size:12px" onclick="sendSpy(\''+n.id+'\',\''+k+'\')" '+(free<1?'disabled':'')+'>'+SPY_M[k].i+' '+SPY_M[k].n+'<br><span class="small">'+SPY_M[k].d+' · نجاح '+Math.round(spyChance(n.id,k)*100)+'%</span></button>').join('')+'</div></div>'}
 showModal(h+'<button onclick="closeModal()">إغلاق</button>')}
let NV=null,_nvRaf=0;
function nvStart(){const cd=(S.nvAt||0)-S.day;if(cd>0){toast('⏳ الغزو القادم بعد '+cd+' يوم');return}
 const sh=S.ships||0;let seed=(S.seed||3)*7+S.day;const rn=()=>{seed=(seed*9301+49297)%233280;return seed/233280};
 const en=[];let t=1;const n=22+Math.min(10,Math.floor(S.day/60));for(let i=0;i<n;i++){const big=rn()<.28;en.push({t,x:50+rn()*500,y:-30,hp:big?2:1,big,sp:big?30:46+rn()*20,dead:0,leak:0});t+=.9+rn()*.7}
 NV={en,T:0,sh,cool:0,kills:0,leaks:0,fx:[],done:false,end:t+9,msg:''};nvShow()}
function nvRadius(){return 38+(NV.sh||0)*4}
function nvCd(){return Math.max(.25,.75-(NV.sh||0)*.06)}
function nvShow(){
 showModal('<h2>⚓ غزو شعوب البحر</h2><div class="small">اضغط على سفن العدو لإطلاق وابل السهام قبل أن تصل إلى شاطئ الدلتا. سفنك: <b>'+(NV.sh)+'</b> (تزيد المدى وسرعة الإطلاق).</div><canvas id="nvc" width="600" height="380" style="width:100%;border-radius:10px;background:#0b2a4a;touch-action:none"></canvas><button onclick="nvClose()">انسحاب</button>');
 const cv=$('#nvc');cv.onpointerdown=e=>{const r=cv.getBoundingClientRect();nvFire((e.clientX-r.left)*(600/r.width),(e.clientY-r.top)*(380/r.height))};
 cancelAnimationFrame(_nvRaf);let last=performance.now();
 const loop=t=>{const c=$('#nvc');if(!c||!NV||NV.done)return;const dt=Math.min(.05,(t-last)/1000);last=t;nvStep(dt);if(NV&&!NV.done){drawNV(c);_nvRaf=requestAnimationFrame(loop)}};_nvRaf=requestAnimationFrame(loop)}
function nvFire(x,y){if(!NV||NV.done||NV.cool>0)return;NV.cool=nvCd();const R=nvRadius();NV.fx.push({x,y,r:0,R,t:0});let hit=0;
 for(const e of NV.en){if(e.dead||e.leak||NV.T<e.t)continue;if(Math.hypot(e.x-x,e.y-y)<=R){e.hp--;hit++;if(e.hp<=0){e.dead=1;NV.kills++;NV.fx.push({x:e.x,y:e.y,r:0,R:26,t:0,boom:1})}}}
 if(hit)sfx('build')}
function nvStep(dt){NV.T+=dt;NV.cool=Math.max(0,NV.cool-dt);for(const e of NV.en){if(e.dead||e.leak||NV.T<e.t)continue;e.y+=e.sp*dt;e.x+=Math.sin((NV.T+e.t)*1.3)*12*dt;if(e.y>=322){e.leak=1;NV.leaks++;NV.msg='تسلل سفينة!';NV.fx.push({x:e.x,y:322,r:0,R:30,t:0,leak:1})}}
 for(const f of NV.fx){f.t+=dt;f.r=Math.min(f.R,f.t*f.R*4)}NV.fx=NV.fx.filter(f=>f.t<.5);
 if(NV.T>=NV.end||NV.en.every(e=>e.dead||e.leak))nvFinish()}
function nvFinish(){if(!NV||NV.done)return;NV.done=true;cancelAnimationFrame(_nvRaf);const tot=NV.en.length,k=NV.kills,l=NV.leaks;
 const gold=k*8,cul=Math.floor(k*1.5)+(l===0?30:0),lossPop=Math.min(Math.floor(S.pop*.04),l),lossG=l*10;
 S.res.gold=Math.max(0,S.res.gold+gold-lossG);S.res.culture+=cul;S.pop=Math.max(3,S.pop-lossPop);S.nvAt=S.day+40;S.nvBest=Math.max(S.nvBest||0,k);
 let sank='';if(l>=tot*.4&&(S.ships||0)>0){S.ships--;sank='<p>⚠️ فقدت سفينة في المعركة</p>'}
 addLog('⚓ صدّ شعوب البحر: '+k+'/'+tot+(l?' · تسلل '+l:' · بلا تسلل'));if(l===0)hist('صدّ شعوب البحر دون خسائر');
 const stars=l===0?3:l<=3?2:l<tot*.4?1:0;
 showModal('<h2>⚓ انتهت المعركة</h2><div style="font-size:40px">'+'⭐'.repeat(stars)+'☆'.repeat(3-stars)+'</div><p>أُغرقت <b>'+k+'/'+tot+'</b> سفينة · تسلل <b>'+l+'</b></p>'+sank+'<p class="small">+'+gold+' ذهب '+(lossG?'· -'+lossG+' ذهب (نهب) ':'')+'· +'+cul+' ثقافة'+(lossPop?' · -'+lossPop+' نسمة':'')+'</p><button onclick="closeModal()">إغلاق</button>');NV=null;renderAll();save()}
function nvClose(){cancelAnimationFrame(_nvRaf);if(NV)S.nvAt=S.day+10;NV=null;closeModal()}
function drawNV(cv){const c=cv.getContext('2d');
 let g=c.createLinearGradient(0,0,0,380);g.addColorStop(0,'#0b2a4a');g.addColorStop(.85,'#1b6a9a');g.addColorStop(.86,'#d9b878');g.addColorStop(1,'#b88a48');c.fillStyle=g;c.fillRect(0,0,600,380);
 c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=2;for(let i=0;i<14;i++){const y=(i*29+NV.T*14)%320;c.beginPath();for(let x=0;x<=600;x+=20)c.lineTo(x,y+Math.sin(x/30+NV.T*2+i)*3);c.stroke()}
 c.textAlign='center';c.textBaseline='middle';
 for(const e of NV.en){if(e.dead||e.leak||NV.T<e.t)continue;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(e.x,e.y+10,e.big?26:18,6,0,0,7);c.fill();c.fillStyle=e.big?'#7a2a2a':'#8a5a3a';c.beginPath();c.moveTo(e.x-(e.big?26:18),e.y);c.lineTo(e.x+(e.big?26:18),e.y);c.lineTo(e.x+(e.big?16:11),e.y+12);c.lineTo(e.x-(e.big?16:11),e.y+12);c.fill();c.fillStyle='#e8dcc0';c.fillRect(e.x-1,e.y-(e.big?24:16),2,(e.big?24:16));c.beginPath();c.moveTo(e.x+1,e.y-(e.big?24:16));c.lineTo(e.x+(e.big?16:11),e.y-6);c.lineTo(e.x+1,e.y-4);c.fill();if(e.big&&e.hp===1){c.fillStyle='#f55';c.fillRect(e.x-10,e.y-30,10,3)}}
 for(const f of NV.fx){c.globalAlpha=1-f.t*2;c.strokeStyle=f.leak?'#f44':f.boom?'#ffb040':'#fff6c0';c.lineWidth=f.boom?5:3;c.beginPath();c.arc(f.x,f.y,f.r,0,7);c.stroke();if(!f.boom&&!f.leak){c.fillStyle='rgba(255,240,180,.15)';c.fill()}c.globalAlpha=1}
 for(let i=0;i<Math.max(1,NV.sh);i++){const x=70+i*(460/Math.max(1,NV.sh)),y=345;c.fillStyle='#e0c27a';c.beginPath();c.moveTo(x-20,y);c.lineTo(x+20,y);c.lineTo(x+12,y+14);c.lineTo(x-12,y+14);c.fill();c.fillStyle='#fff';c.fillRect(x-1,y-20,2,20);c.beginPath();c.moveTo(x+1,y-20);c.lineTo(x+14,y-8);c.lineTo(x+1,y-6);c.fill()}
 c.font='bold 14px sans-serif';c.fillStyle='#fff';c.fillText('أُغرق: '+NV.kills+' · تسلل: '+NV.leaks+' · '+(NV.cool>0?'⏳ تعبئة':'🏹 جاهز'),300,18);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(0,322,600,2)}
const MKG={wheat:{n:'قمح',i:'🌾',b:8,v:.06,col:'#e8c13d'},linen:{n:'كتان',i:'🧵',b:14,v:.08,col:'#8ad0e8'},papyrus:{n:'بردي',i:'📜',b:20,v:.1,col:'#7bc96f'},incense:{n:'بخور',i:'🪔',b:34,v:.14,col:'#c06bd1'}};
function mkInit(){if(!S.mk){S.mk={p:{},h:{},news:'',nu:0};for(const k in MKG){S.mk.p[k]=MKG[k].b;S.mk.h[k]=[MKG[k].b]}}if(!S.inv)S.inv={wheat:0,linen:0,papyrus:0,incense:0,cost:{wheat:0,linen:0,papyrus:0,incense:0}};if(!S.mkProfit)S.mkProfit=0}
function mkCap(){return 40+countB('granary')*20+countB('market')*10}
function mkTick(){mkInit();const M=S.mk,sn=seasonIdx();
 if(S.day>=(M.nu||0)){M.nu=S.day+25+Math.floor(Math.random()*20);const ks=Object.keys(MKG),k=ks[Math.floor(Math.random()*ks.length)],up=Math.random()<.5;M.shock={k,m:up?1.7:.55,end:S.day+12};
  M.news=(up?'📈 طلب مرتفع على ':'📉 وفرة في ')+MKG[k].n+(up?' (ارتفاع الأسعار)':' (انخفاض الأسعار)');addLog('🏛️ سوق المقايضة: '+M.news)}
 for(const k in MKG){const g=MKG[k];let tgt=g.b;if(k==='wheat')tgt*=[1.5,1,.65][sn];if(k==='linen')tgt*=[1,.85,1.1][sn];
  if(M.shock&&M.shock.k===k&&S.day<M.shock.end)tgt*=M.shock.m;
  let p=M.p[k];p+=(tgt-p)*.12+(Math.random()-.5)*2*g.v*p;p=Math.max(g.b*.35,Math.min(g.b*3,p));M.p[k]=p;
  if(S.day%2===0){M.h[k].push(p);if(M.h[k].length>40)M.h[k].shift()}}}
function invTotal(){return Object.keys(MKG).reduce((a,k)=>a+S.inv[k],0)}
function mkBuy(k,q){mkInit();q=q||5;const p=Math.round(S.mk.p[k]*1.04),space=mkCap()-invTotal(),n=Math.min(q,space);if(n<=0){toast('⚠️ المخزن ممتلئ');return}if(S.res.gold<p*n){toast('⚠️ الذهب لا يكفي');return}
 const old=S.inv[k]*S.inv.cost[k];S.res.gold-=p*n;S.inv[k]+=n;S.inv.cost[k]=(old+p*n)/S.inv[k];S.mk.p[k]*=1+.02*n/5;sfx('build');renderAll();showMarket()}
function mkSell(k,q){mkInit();q=q||5;const n=Math.min(q,S.inv[k]);if(n<=0){toast('لا تملك '+MKG[k].n);return}const p=Math.round(S.mk.p[k]*.94);
 const prof=Math.round((p-S.inv.cost[k])*n);S.res.gold+=p*n;S.inv[k]-=n;S.mk.p[k]=Math.max(MKG[k].b*.35,S.mk.p[k]*(1-.02*n/5));if(!S.inv[k])S.inv.cost[k]=0;S.mkProfit+=prof;if(prof>0)S.res.culture+=Math.floor(prof/40);sfx(prof>=0?'win':'bad');
 if(prof>=100)addLog('💰 ربحت '+prof+' ذهب من تجارة '+MKG[k].n);if(S.mkProfit>=1000&&!S.flags.mkTycoon){S.flags.mkTycoon=1;hist('أصبح تاجراً كبيراً');toast('🏆 تاجر كبير! أرباحك 1000')}renderAll();showMarket()}
function mkChart(){let o='<svg viewBox="0 0 300 120" width="100%" style="border-radius:10px;background:#1b1410">';
 for(const k in MKG){const h=S.mk.h[k],g=MKG[k],lo=g.b*.3,hi=g.b*3;const pts=h.map((v,i)=>(8+i*(284/39))+','+(112-(Math.log(v/lo)/Math.log(hi/lo))*100)).join(' ');o+='<polyline points="'+pts+'" fill="none" stroke="'+g.col+'" stroke-width="2"/>'}
 return o+'</svg>'}
function showMarket(){mkInit();const M=S.mk;
 let h='<h2>🏛️ سوق المقايضة</h2>'+mkChart()+'<div class="small" style="margin:6px 0">'+Object.keys(MKG).map(k=>'<span style="color:'+MKG[k].col+'">■ '+MKG[k].n+'</span>').join(' ')+'</div>'+(M.news?'<div class="small">'+M.news+'</div>':'')+'<div class="small">المخزن: <b>'+invTotal()+'/'+mkCap()+'</b> · إجمالي الأرباح: <b style="color:'+(S.mkProfit>=0?'#7c7':'#f66')+'">'+S.mkProfit+'</b></div>';
 for(const k in MKG){const g=MKG[k],p=Math.round(M.p[k]),h2=M.h[k],pr=h2.length>1?h2[h2.length-2]:p,d=p-Math.round(pr),own=S.inv[k];
  h2&&(h+='<div class="card" style="text-align:right"><div style="display:flex;justify-content:space-between"><b>'+g.i+' '+g.n+'</b><span><b>'+p+'</b> ذهب <span style="color:'+(d>0?'#7c7':d<0?'#f66':'#aaa')+'">'+(d>0?'▲':d<0?'▼':'■')+Math.abs(d)+'</span></span></div><div class="small">عندك: '+own+(own?' (متوسط الشراء '+Math.round(S.inv.cost[k])+')':'')+'</div><div style="display:flex;gap:4px;margin-top:4px"><button style="flex:1" onclick="mkBuy(\''+k+'\',5)">شراء 5</button><button style="flex:1" onclick="mkSell(\''+k+'\',5)">بيع 5</button><button style="flex:1" onclick="mkSell(\''+k+'\',99)">بيع الكل</button></div></div>')}
 showModal(h+'<button onclick="closeModal()">إغلاق</button>')}
const EXD={sinai:{n:'سيناء',i:'💎',loot:'فيروز ونحاس',x:70,y:30,need:0,gold:150,stone:30,cul:20,col:'#5ac0c0'},hammamat:{n:'وادي الحمامات',i:'🪨',loot:'ذهب وجرانيت',x:48,y:62,need:20,gold:260,stone:60,cul:30,col:'#e8c13d'},punt:{n:'أرض بونت',i:'🌴',loot:'بخور وأبنوس',x:84,y:78,need:40,gold:380,stone:20,cul:60,col:'#c06bd1'}};
const EXS=[
 {t:'🏜️ عاصفة رملية',m:'هبّت عاصفة رملية على القافلة وسط الوادي.',o:[['⛺ احتموا وانتظروا (آمن، يستهلك مؤن)',{sup:-18,mor:2}],['🚶 واصلوا السير (خطر)',{risk:.45,win:{mor:6},lose:{mor:-18,men:1,sup:-8}}],['🧭 دليل محلي يعرف الطريق (20 ذهب)',{gold:20,sup:-4,mor:4}]]},
 {t:'🐍 بئر مسموم',m:'وجدتم بئراً قد يكون مسموماً والمؤن تنفد.',o:[['💧 اشربوا منه (خطر)',{risk:.4,win:{sup:20,mor:4},lose:{men:2,mor:-14}}],['🪣 احفروا بئراً جديدة (آمن، بطيء)',{sup:-6,mor:-3}],['🔙 ارجعوا للبئر السابقة',{sup:-14,mor:-6}]]},
 {t:'🏹 قطّاع طرق',m:'ظهرت جماعة مسلحة تتربص بالقافلة.',o:[['⚔️ قاتلوهم (خطر)',{risk:.4+0,win:{mor:10,loot:15},lose:{men:3,mor:-16,loot:-20}},'army'],['💰 ادفعوا فدية (30 ذهب)',{gold:30,mor:-4}],['🌙 تسللوا ليلاً',{risk:.5,win:{mor:6},lose:{men:1,sup:-10,mor:-8}}]]},
 {t:'⛰️ منجم غني',m:'اكتشفتم عرقاً غنياً في الجبل.',o:[['⛏️ استخرجوا بأقصى طاقة (خطر انهيار)',{risk:.35,win:{loot:40,mor:6},lose:{men:2,loot:10,mor:-12}}],['🪓 استخرجوا بحذر',{loot:18,sup:-8}],['🧭 سجلوا الموقع للعودة',{loot:6,cul:8}]]}];
let EX=null;
function exCan(k){return S.pop>=EXD[k].need}
function exStart(k){const cd=(S.exAt||0)-S.day;if(cd>0){toast('⏳ البعثة القادمة بعد '+cd+' يوم');return}if(!exCan(k)){toast('🔒 تحتاج '+EXD[k].need+' نسمة');return}if(S.res.gold<40||S.res.food<30){toast('⚠️ البعثة تحتاج 40 ذهب و30 غذاء');return}
 S.res.gold-=40;S.res.food-=30;const arm=Math.min(1,totalArmy()/30);EX={k,st:0,mor:70,sup:80,men:12,loot:0,arm,log:[],seq:EXS.map((x,i)=>i).sort(()=>Math.random()-.5).slice(0,3).concat([3]),done:false};exShow()}
function exShow(){const d=EXD[EX.k],e=EXS[EX.seq[EX.st]];
 const bar=(v,c)=>'<div style="background:#3a2a1a;border-radius:5px;height:8px;width:90px;display:inline-block;vertical-align:middle"><div style="background:'+c+';height:8px;border-radius:5px;width:'+Math.max(0,Math.min(100,v))+'%"></div></div>';
 let svg='<svg viewBox="0 0 100 100" width="100%" height="110" style="border-radius:10px;background:linear-gradient(#f6c97a,#d9b070)"><path d="M0 70 Q25 55 50 68 T100 62 V100 H0Z" fill="#c49858"/><circle cx="18" cy="70" r="3" fill="#3a9a4a"/>';
 for(const k in EXD){const q=EXD[k];svg+='<circle cx="'+q.x+'" cy="'+q.y+'" r="5" fill="'+(k===EX.k?q.col:'#8a8a8a')+'"/>'}
 const dd=EXD[EX.k],f=(EX.st+1)/5;svg+='<line x1="18" y1="70" x2="'+dd.x+'" y2="'+dd.y+'" stroke="#5a3a1a" stroke-dasharray="3 2"/><text x="'+(18+(dd.x-18)*f)+'" y="'+(70+(dd.y-70)*f)+'" font-size="9" text-anchor="middle">🐪</text></svg>';
 showModal('<h2>'+d.i+' بعثة '+d.n+'</h2>'+svg+'<div class="small" style="margin:6px 0">المعنويات '+bar(EX.mor,'#7bc96f')+' · المؤن '+bar(EX.sup,'#e8c13d')+' · الرجال: <b>'+EX.men+'</b> · الغنيمة: <b>'+EX.loot+'</b></div><div class="card" style="text-align:right"><b>'+e.t+'</b> <span class="small">(مرحلة '+(EX.st+1)+'/4)</span><div class="small">'+e.m+'</div></div>'+e.o.map((o,i)=>'<button onclick="exPick('+i+')">'+o[0]+'</button>').join('')+'<button onclick="exAbort()">⛔ إلغاء البعثة</button>')}
function exApply(o,res){const g=res||o;if(g.sup)EX.sup=Math.min(100,EX.sup+g.sup);if(g.mor)EX.mor=Math.min(100,EX.mor+g.mor);if(g.men)EX.men=Math.max(1,EX.men-g.men);if(g.loot)EX.loot=Math.max(0,EX.loot+g.loot);if(g.cul)S.res.culture+=g.cul}
function exPick(i){if(!EX||EX.done)return;const e=EXS[EX.seq[EX.st]],o=e.o[i][1];
 if(o.gold){if(S.res.gold<o.gold){toast('⚠️ الذهب لا يكفي');return}S.res.gold-=o.gold}
 if(o.risk!==undefined){let r=o.risk;if(e.o[i][2]==='army')r=Math.max(.15,r-EX.arm*.25);r-=EX.mor>=80?.08:0;const win=Math.random()>r;exApply(o,win?o.win:o.lose);EX.log.push((win?'✅ ':'❌ ')+e.t)}
 else{exApply(o);EX.log.push('➖ '+e.t)}
 EX.sup=Math.max(0,EX.sup);if(EX.sup<=0){EX.mor-=15;EX.men=Math.max(1,EX.men-1)}
 EX.st++;if(EX.st>=4||EX.mor<=0)exFinish();else exShow()}
function exAbort(){if(!EX)return;exFinish(true)}
function exFinish(ab){if(!EX)return;EX.done=true;const d=EXD[EX.k],f=Math.max(.2,(EX.mor/100)*.5+(EX.men/12)*.5)*(ab?.3:1);
 const gold=Math.floor((d.gold*f+EX.loot*2)*.7),stone=Math.floor(d.stone*f+EX.loot*.3),cul=Math.floor(d.cul*f);
 S.res.gold+=gold;S.res.stone+=stone;S.res.culture+=cul;S.exAt=S.day+30;S.exN=(S.exN||0)+1;S.exBest=Math.max(S.exBest||0,gold);
 const lost=12-EX.men;if(lost>0&&S.pop>8)S.pop=Math.max(3,S.pop-Math.floor(lost/3));
 addLog('🐪 بعثة '+d.n+': +'+gold+' ذهب +'+stone+' حجر'+(lost?' وفقدت '+lost+' رجل':''));if(EX.k==='punt'&&!ab)hist('بعثة ناجحة إلى بونت');
 const stars=f>=.85?3:f>=.6?2:f>=.35?1:0;
 showModal('<h2>'+d.i+' عادت البعثة</h2><div style="font-size:40px">'+'⭐'.repeat(stars)+'☆'.repeat(3-stars)+'</div><div class="small" style="text-align:right">'+EX.log.join('<br>')+'</div><p>الغنيمة: <b>'+gold+'</b> ذهب · <b>'+stone+'</b> حجر · '+cul+' ثقافة'+(lost?'<br>خسائر: '+lost+' رجل':'')+'</p><button onclick="closeModal()">إغلاق</button>');EX=null;renderAll();save()}
function showExped(){const cd=(S.exAt||0)-S.day;
 showModal('<h2>🐪 بعثات الصحراء</h2><div class="small">أرسل بعثة (40 ذهب + 30 غذاء). 4 مراحل بقرارات خطرة. المعنويات والمؤن والرجال تحدد الغنيمة. أخذت '+(S.exN||0)+' بعثة'+(cd>0?' · ⏳ القادمة بعد '+cd+' يوم':'')+'</div>'+Object.keys(EXD).map(k=>{const d=EXD[k];return '<button onclick="exStart(\''+k+'\')" '+(cd>0||!exCan(k)?'disabled style="opacity:.5"':'')+' style="text-align:right"><b>'+d.i+' '+d.n+'</b> · '+d.loot+'<div class="small">غنيمة حتى ~'+d.gold+' ذهب'+(exCan(k)?'':' · 🔒 '+d.need+' نسمة')+'</div></button>'}).join('')+'<button onclick="closeModal()">إغلاق</button>')}
const TOMB_COST=[{gold:80,stone:60},{gold:140,stone:100},{gold:220,stone:150},{gold:340,stone:220},{gold:520,stone:320}];
const TOMB_N=['مقبرة غير مبنية','حجرة الدفن','ممر الحرس','قاعة الكنوز','رسوم الآخرة','مقبرة ملكية كاملة'];
function tIdx(){ensureRuler();return (S.line||[]).length}
function tombs(){S.tl=S.tl||{};S.tt=S.tt||{};return S.tl}
function tLv(i){return tombs()[i]||0}
function tTrap(i){tombs();return S.tt[i]||0}
function tombSum(){tombs();let a=0;for(const k in S.tl)a+=S.tl[k];return a}
function tombBuy(){const i=tIdx(),L=tLv(i);if(L>=5){toast('المقبرة مكتملة');return}const c=TOMB_COST[L];if(S.res.gold<c.gold||S.res.stone<c.stone){toast('⚠️ الموارد لا تكفي');return}
 S.res.gold-=c.gold;S.res.stone-=c.stone;S.tl[i]=L+1;S.res.culture+=8+L*4;sfx('build');addLog('⚰️ توسعة مقبرة '+ensureRuler().name+': '+TOMB_N[L+1]);if(L+1===5)hist('اكتمال مقبرة '+ensureRuler().name);renderAll();save();showTomb()}
function tombTrap(){const i=tIdx(),t=tTrap(i);if(t>=3){toast('الفخاخ في أعلى مستوى');return}const c=60*(t+1);if(S.res.gold<c){toast('⚠️ الذهب لا يكفي');return}S.res.gold-=c;S.tt[i]=t+1;sfx('build');renderAll();save();showTomb()}
function tombTick(){tombs();const sum=tombSum();if(!sum)return;S.res.culture+=sum*.06;S.res.gold+=sum*.08;
 if(S.day%15===0){for(const k in S.tl){if(S.tl[k]>=2&&Math.random()<.12*(1-(S.tt[k]||0)*.28)){const loss=Math.floor(S.tl[k]*18);S.res.gold=Math.max(0,S.res.gold-loss);addLog('🦹 لصوص نهبوا مقبرة (-'+loss+' ذهب)');toast('🦹 لصوص المقابر!');break}}}}
function tombSVG(L,T){
 let o='<svg viewBox="0 0 300 150" width="100%" style="border-radius:10px"><defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6c97a"/><stop offset="1" stop-color="#c49858"/></linearGradient></defs><rect width="300" height="150" fill="url(#tg)"/><path d="M0 60 L70 18 L130 48 L200 10 L300 55 V150 H0Z" fill="#a8783a"/><path d="M0 80 L300 80 V150 H0Z" fill="#6a4a22"/><rect x="40" y="70" width="14" height="10" fill="#2a1a0a"/><text x="47" y="66" font-size="10" text-anchor="middle">🚪</text>';
 const ch=[[70,92,40,26,'⚰️'],[118,92,40,26,'🛡️'],[166,92,40,26,'💰'],[214,92,40,26,'🖼️'],[214,122,40,20,'✨']];
 o+='<path d="M47 80 V100" stroke="#2a1a0a" stroke-width="5"/>';
 ch.forEach((c,i)=>{const on=L>i;o+='<rect x="'+c[0]+'" y="'+c[1]+'" width="'+c[2]+'" height="'+c[3]+'" rx="3" fill="'+(on?'#3a2a1a':'#4a3418')+'" stroke="'+(on?'#e8c13d':'#6a4a22')+'" stroke-width="'+(on?2:1)+'" opacity="'+(on?1:.5)+'"/>'+(on?'<text x="'+(c[0]+c[2]/2)+'" y="'+(c[1]+c[3]/2+5)+'" font-size="14" text-anchor="middle">'+c[4]+'</text>':'')});
 o+='<path d="M47 100 H214 V122" stroke="#2a1a0a" stroke-width="4" fill="none" opacity=".7"/>';
 for(let i=0;i<T;i++)o+='<text x="'+(100+i*40)+'" y="112" font-size="12" text-anchor="middle">🪤</text>';
 return o+'</svg>'}
function showTomb(){const i=tIdx(),L=tLv(i),T=tTrap(i),c=L<5?TOMB_COST[L]:null,r=ensureRuler();tombs();
 let h='<h2>⚰️ وادي الملوك</h2>'+tombSVG(L,T)+'<div class="small" style="margin:6px 0">مقبرة <b>'+r.name+'</b>: '+TOMB_N[L]+' ('+L+'/5) · الفخاخ: '+'🪤'.repeat(T)+'⬜'.repeat(3-T)+'</div><div class="small">كل مستوى مبني في كل المقابر يمنح ثقافة وذهباً يومياً (حجاج). المقابر الغنية تجذب اللصوص.</div>';
 if(c)h+='<button onclick="tombBuy()">⛏️ '+TOMB_N[L+1]+' ('+c.gold+' ذهب + '+c.stone+' حجر)</button>';
 if(T<3)h+='<button onclick="tombTrap()">🪤 فخاخ ضد اللصوص ('+60*(T+1)+' ذهب)</button>';
 const prev=Object.keys(S.tl).filter(k=>+k!==i&&S.tl[k]>0).map(k=>{const d=(S.line||[])[+k];return '<div class="small" style="padding:3px 0;border-bottom:1px solid #5a4630">⚰️ '+(d?d.name:'حاكم')+' · '+TOMB_N[S.tl[k]]+'</div>'}).join('');
 h+='<div class="small" style="margin-top:6px">إجمالي مستويات الوادي: <b>'+tombSum()+'</b> · +'+(tombSum()*.06).toFixed(2)+' ثقافة و +'+(tombSum()*.08).toFixed(2)+' ذهب يومياً</div>'+(prev?'<div style="text-align:right;margin-top:6px"><b>مقابر الأسلاف</b>'+prev+'</div>':'');
 showModal(h+'<button onclick="closeModal()">إغلاق</button>')}
const GLY=['🦅','🐍','🌾','🏺','👁️','🐂','🪶','☀️'];
let SC=null;
function litLv(){return Math.floor((S.lit||0)/10)}
function scStart(){const cd=(S.scAt||0)-S.day;if(cd>0){toast('⏳ الدرس القادم بعد '+cd+' يوم');return}
 const n=6+Math.min(2,Math.floor(litLv()/3));const g=GLY.slice(0,n);let deck=g.concat(g).map((x,i)=>({g:x,up:0,ok:0}));
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 SC={deck,first:-1,lock:false,moves:0,max:n*2+4,pairs:0,n,done:false};scShow()}
function scShow(){
 showModal('<h2>📜 مدرسة الكتبة</h2><div class="small">طابق رموز الهيروغليفية. المستوى الحالي للكتابة: <b>'+litLv()+'</b> (يزيد العلوم والذهب كل يوم). الحركات: <b id="scm">'+(SC.max-SC.moves)+'</b></div><div id="scg" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0"></div><button onclick="scClose()">إنهاء</button>');scDraw()}
function scDraw(){const e=$('#scg');if(!e)return;e.innerHTML=SC.deck.map((c,i)=>'<button onclick="scFlip('+i+')" style="font-size:28px;height:62px;padding:0;background:'+(c.ok?'#3a7a3a':c.up?'#e8d8a0':'#6b4f2a')+'">'+(c.up||c.ok?c.g:'📜')+'</button>').join('');const m=$('#scm');if(m)m.textContent=SC.max-SC.moves}
function scFlip(i){if(!SC||SC.done||SC.lock)return;const c=SC.deck[i];if(c.up||c.ok)return;c.up=1;
 if(SC.first<0){SC.first=i;scDraw();return}
 const a=SC.deck[SC.first];SC.moves++;
 if(a.g===c.g){a.ok=c.ok=1;a.up=c.up=0;SC.pairs++;SC.first=-1;sfx('build');scDraw();if(SC.pairs===SC.n)scFinish(true);else if(SC.moves>=SC.max)scFinish(false)}
 else{SC.lock=true;scDraw();const f=SC.first;SC.first=-1;setTimeout(()=>{if(!SC)return;a.up=0;c.up=0;SC.lock=false;scDraw();if(SC.moves>=SC.max)scFinish(false)},SC.fast?0:650)}}
function scFinish(win){if(!SC||SC.done)return;SC.done=true;const left=SC.max-SC.moves,part=SC.pairs/SC.n;
 const stars=win?(left>=4?3:left>=2?2:1):(part>=.5?1:0);const gain=stars*4+(win?2:0);S.lit=Math.min(100,(S.lit||0)+gain);S.scAt=S.day+25;S.res.science+=gain*6;S.res.culture+=gain*2;
 addLog('📜 مدرسة الكتبة: '+(win?'أتممت المطابقة':'لم تكتمل')+' (+'+gain+' كتابة)');if(litLv()>=5&&!S.flags.scribe){S.flags.scribe=1;hist('ازدهار مدرسة الكتبة')}
 const nm=SC;SC=null;showModal('<h2>📜 انتهى الدرس</h2><div style="font-size:40px">'+'⭐'.repeat(stars)+'☆'.repeat(3-stars)+'</div><p>'+(win?'أتممت كل الأزواج':'أزواج: '+nm.pairs+'/'+nm.n)+' · حركات: '+nm.moves+'</p><p class="small">+'+gain+' نقطة كتابة (المستوى '+litLv()+') · +'+gain*6+' علوم · +'+gain*2+' ثقافة</p><button onclick="closeModal()">إغلاق</button>');renderAll();save()}
function scClose(){if(SC&&SC.pairs>0)scFinish(false);else{SC=null;closeModal()}}
function scribeTick(){const L=litLv();if(!L)return;S.res.science+=L*.12;S.res.gold+=L*.1}
function stormTick(){
 if(!S.khm){if(S.day<30||(S.khmNext||0)>S.day)return;const sn=seasonIdx();if(Math.random()<(sn===1?.016:.006)){const len=6+Math.floor(Math.random()*7);S.khm={start:S.day,end:S.day+len,sev:.6+Math.random()*.8,shel:0,lost:0};
   addLog('🌪️ عاصفة خماسين تضرب المدينة!');hist('عاصفة خماسين');toast('🌪️ عاصفة خماسين! اتخذ قراراً');sfx('bad');if(S.speed>1)S.speed=1;setTimeout(()=>{if(S.khm&&!S.khm.shown){S.khm.shown=1;showStorm()}},300)}return}
 const P=S.khm;if(S.day>=P.end){addLog('☀️ انتهت العاصفة. خسرت '+Math.floor(P.lost)+' من الموارد');toast('☀️ هدأت العاصفة');S.khmNext=S.day+50+Math.floor(Math.random()*50);S.khmLog=(S.khmLog||0)+1;S.khm=null;return}
 const f=P.shel?.45:1,lf=P.sev*f;const lw=Math.min(S.res.wood,.5*lf*(1+S.pop/40)),lfd=Math.min(S.res.food,.6*lf*(1+S.pop/30));S.res.wood-=lw;S.res.food-=lfd;P.lost+=lw+lfd;
 if(countB('farm')&&Math.random()<.04*lf){S.res.food=Math.max(0,S.res.food-8);P.lost+=8}}
function shelterStorm(){if(!S.khm||S.khm.shel){return}if(S.res.food<25||S.res.wood<10){toast('⚠️ لا يكفي الغذاء أو الخشب');return}S.res.food-=25;S.res.wood-=10;S.khm.shel=1;toast('⛺ احتمى الناس');addLog('⛺ احتماء من الخماسين');renderAll();save();showStorm()}
function showStorm(){const P=S.khm;
 if(!P){showModal('<h2>🌪️ الخماسين</h2><p class="small">لا توجد عاصفة الآن. تهب الخماسين غالباً في موسم الزراعة وتتلف الغذاء والخشب. الاحتماء يقلل الخسائر.</p><p class="small">عواصف مرت: '+(S.khmLog||0)+'</p><button onclick="closeModal()">إغلاق</button>');return}
 const left=Math.max(0,P.end-S.day);
 showModal('<h2>🌪️ عاصفة خماسين</h2><svg viewBox="0 0 300 110" width="100%" style="border-radius:10px"><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8782a"/><stop offset="1" stop-color="#7a4a1a"/></linearGradient></defs><rect width="300" height="110" fill="url(#sg)"/><path d="M0 85 Q60 60 110 80 T220 78 T300 82 V110 H0Z" fill="#5a3a12"/>'+Array.from({length:14},(_,i)=>'<line x1="'+(i*23%300)+'" y1="'+(8+i*7%90)+'" x2="'+(i*23%300+34)+'" y2="'+(8+i*7%90+3)+'" stroke="#f3d9a0" stroke-width="2" opacity=".7"><animate attributeName="x1" from="-40" to="300" dur="'+(1+i%4*.4)+'s" repeatCount="indefinite"/><animate attributeName="x2" from="-6" to="334" dur="'+(1+i%4*.4)+'s" repeatCount="indefinite"/></line>').join('')+'</svg><div class="small" style="margin:6px 0">الشدة: <b>'+(P.sev>1.1?'عنيفة':P.sev>.8?'قوية':'متوسطة')+'</b> · تبقى '+left+' يوم · خسائر حتى الآن: <b>'+Math.floor(P.lost)+'</b>'+(P.shel?' · ⛺ محتمون':'')+'</div>'+(P.shel?'':'<button onclick="shelterStorm()">⛺ احتموا وأغلقوا المخازن (25 غذاء + 10 خشب، خسائر أقل 55%)</button>')+'<button onclick="closeModal()">تحمّل العاصفة</button>')}
function stormBadge(){let e=document.getElementById('stmb');if(!S.khm){if(e)e.style.display='none';return}
 if(!e){e=document.createElement('div');e.id='stmb';e.style.cssText='position:fixed;top:120px;left:8px;z-index:20;background:#8a5a1a;color:#fff;padding:3px 8px;border-radius:14px;font-size:12px;border:1px solid #f3d9a0;cursor:pointer';e.onclick=showStorm;document.body.appendChild(e)}
 e.style.display='block';e.textContent='🌪️ خماسين · '+Math.max(0,S.khm.end-S.day)+'ي'}
function drawStorm(ctx,VW,VH,time){const P=S.khm;if(!P)return;const k=Math.min(1,(S.day-P.start+1)/2,(P.end-S.day)/2+.2)*Math.min(1,P.sev);
 ctx.fillStyle='rgba(200,130,50,'+(.28*k+.05*Math.sin(time/500))+')';ctx.fillRect(0,0,VW,VH);
 ctx.strokeStyle='rgba(245,220,160,'+(.55*k)+')';ctx.lineWidth=1.6;ctx.beginPath();for(let i=0;i<90;i++){const rx=((i*113+time*(.6+i%5*.12))%(VW+120))-60,ry=(i*59+Math.sin(time/700+i)*18)%VH;ctx.moveTo(rx,ry);ctx.lineTo(rx+26+i%4*6,ry+3)}ctx.stroke()}
const DECREES=[
 {n:'إعفاء ضريبي',i:'📜',d:'+8 ثقافة، تخسر 60 ذهب',f:s=>{s.res.gold=Math.max(0,s.res.gold-60);s.res.culture+=8;s.res.food+=25},ok:s=>s.res.gold>=60},
 {n:'جباية الحصاد',i:'🌾',d:'+70 غذاء و+30 ذهب، -6 ثقافة',f:s=>{s.res.food+=70;s.res.gold+=30;s.res.culture=Math.max(0,s.res.culture-6)},ok:s=>true},
 {n:'مشاريع عامة',i:'🏗️',d:'+40 حجر +40 خشب، تكلف 50 ذهب',f:s=>{s.res.stone+=40;s.res.wood+=40;s.res.gold-=50},ok:s=>s.res.gold>=50},
 {n:'عشور المعابد',i:'🏺',d:'+10 إيمان و+12 ثقافة، تكلف 40 غذاء',f:s=>{s.faith=(s.faith||0)+10;s.res.culture+=12;s.res.food-=40},ok:s=>s.res.food>=40},
 {n:'تجنيد عام',i:'⚔️',d:'+3 رماة و+3 حراس، تكلف 60 غذاء و30 ذهب',f:s=>{s.army=s.army||{};s.army.archer=(s.army.archer||0)+3;s.army.guard=(s.army.guard||0)+3;s.res.food-=60;s.res.gold-=30},ok:s=>s.res.food>=60&&s.res.gold>=30},
 {n:'عفو ملكي',i:'🕊️',d:'يهدئ الأقاليم (-25 توتر) وتكلف 40 ذهب',f:s=>{s.unr=s.unr||{};for(const k in s.unr)s.unr[k]=Math.max(0,s.unr[k]-25);s.res.gold-=40;s.res.culture+=4},ok:s=>s.res.gold>=40},
 {n:'مكافأة العلماء',i:'🔭',d:'+60 علوم، تكلف 70 ذهب',f:s=>{s.res.science+=60;s.res.gold-=70},ok:s=>s.res.gold>=70},
 {n:'احتفال شعبي',i:'🎉',d:'عيد 10 أيام، تكلف 50 غذاء و20 ذهب',f:s=>{s.fest={n:'احتفال المرسوم الملكي',until:s.day+10,ico:'🎉'};s.res.food-=50;s.res.gold-=20},ok:s=>s.res.food>=50&&s.res.gold>=20}];
function decNew(){let seed=(S.seed||5)*31+S.day;const rn=()=>{seed=(seed*9301+49297)%233280;return seed/233280};const idx=DECREES.map((x,i)=>i).sort((a,b)=>rn()-.5);S.decOpt=idx.slice(0,3)}
function decReady(){return S.day>=(S.decAt||0)+20}
function decPick(i){if(!decReady())return;const D=DECREES[S.decOpt[i]];if(!D.ok(S)){toast('⚠️ الموارد لا تكفي لهذا المرسوم');return}
 D.f(S);S.decAt=S.day;S.decN=(S.decN||0)+1;S.decOpt=null;addLog('📜 مرسوم ملكي: '+D.n);if(S.decN===10)hist('عشرة مراسيم ملكية');sfx('win');toast('📜 صدر المرسوم: '+D.n);renderAll();save();closeModal()}
function showDecree(){const r=ensureRuler();
 if(!decReady()){const w=(S.decAt||0)+20-S.day;showModal('<h2>📜 المراسيم الملكية</h2><p class="small">أصدر '+(S.decN||0)+' مرسوماً. المرسوم القادم بعد '+w+' يوماً.</p><button onclick="closeModal()">إغلاق</button>');return}
 if(!S.decOpt)decNew();
 showModal('<h2>📜 مرسوم الفرعون '+r.name+'</h2><svg viewBox="0 0 300 70" width="100%" style="border-radius:10px;background:#3a2a1a"><rect x="30" y="10" width="240" height="50" rx="6" fill="#f3e2b0" stroke="#8a6a3a" stroke-width="3"/><rect x="22" y="6" width="12" height="58" rx="5" fill="#c9a24b"/><rect x="266" y="6" width="12" height="58" rx="5" fill="#c9a24b"/>'+[0,1,2,3,4,5].map(i=>'<text x="'+(60+i*36)+'" y="42" font-size="22" text-anchor="middle">'+['🦅','🐍','☀️','🌾','🏺','🪶'][i]+'</text>').join('')+'</svg><div class="small" style="margin:6px 0">اختر مرسوماً واحداً. لا يصدر غيره قبل 20 يوماً.</div>'+S.decOpt.map((k,i)=>{const D=DECREES[k];return '<button onclick="decPick('+i+')" style="text-align:right'+(D.ok(S)?'':';opacity:.5')+'"><b>'+D.i+' '+D.n+'</b><div class="small">'+D.d+'</div></button>'}).join('')+'<button onclick="closeModal()">لاحقاً</button>')}
function decTick(){if(S.day>=30&&decReady()&&!S.decToast){S.decToast=1;toast('📜 مرسوم ملكي متاح (القائمة)');addLog('📜 يمكنك إصدار مرسوم ملكي')}if(!decReady())S.decToast=0}
let _tref=null;
function adj2(t,types){const i=S.tiles.indexOf(t);const x=i%W,y=(i/W)|0;return adj(x,y,types)}
function tick(){
  const r=rates();
  S.res.food+=r.food;S.res.wood+=r.wood;S.res.stone+=r.stone;S.res.gold+=r.gold;S.res.science+=r.sci;S.res.culture+=r.cul;
  if(S.res.food<0){S.res.food=0;const loss=Math.max(1,Math.floor(S.pop*.04));S.pop=Math.max(3,S.pop-loss);if(!S.flags.starve||S.day-S.flags.starve>15){S.flags.starve=S.day;addLog('مجاعة! مات بعض السكان. ابنِ مزارع.');toast('⚠️ مجاعة في المدينة!')}}
  else if(S.pop<housing()&&S.res.food>25){S.pop+=Math.max(1,Math.floor(S.pop*.006+.25))}
  if(S.pop>housing())S.pop=Math.max(housing(),S.pop-1);
  for(const k of ['wood','stone'])if(S.res[k]>9999)S.res[k]=9999;
  if(S.research){S.rp+=Math.max(0,S.res.science);S.res.science=0;const c=TECH[S.research].c;if(S.rp>=c){S.techs[S.research]=true;addLog('اكتشفت: '+TECH[S.research].n);sfx('tech');hist('اكتشاف '+TECH[S.research].n);toast('🔬 تم اكتشاف '+TECH[S.research].n);S.rp-=c;S.research=null;if(era()>S.lastEra){S.lastEra=era();hist('دخلت عصر '+ERA[era()]);showModal('<h2>عصر جديد!</h2><p>دخلت حضارتك: <b>'+ERA[era()]+'</b></p><button onclick="closeModal()">متابعة</button>')}}}
  S.day++;
  try{dynTick();chainTick();genTick();fleetTick();faithTick();plagueTick();plgBadge();revoltTick();tradeTick();spyTick();mkTick();tombTick();scribeTick();stormTick();stormBadge();decTick()}catch(e){}
  if(S.day%7===0){let shown=0;const lst=[];for(let i=0;i<S.tiles.length;i++){const b=S.tiles[i].b;if(b&&['farm','market','library','quarry','lumber','temple','school','port','fishery','workshop'].includes(b))lst.push(i)}
    const pk=S.day*7919;for(let q=0;q<Math.min(3,lst.length);q++){const i=lst[(pk+q*131)%lst.length],b=S.tiles[i].b,lv=1+S.tiles[i].lvl*.5;const o={farm:['#9fe39a',2.5],lumber:['#d8a96a',2.2],quarry:['#c9c9d0',2],market:['#ffd36b',1.4],library:['#8fc7ff',1.5],temple:['#e0a0ff',1.2],school:['#8fc7ff',2.2],port:['#ffd36b',1.8],fishery:['#9fe39a',2.3],workshop:['#ffd36b',1.1]}[b];fxText(i%W,(i/W)|0,'+'+Math.round(o[1]*lv*7),o[0])}}
  if(S.pop<=3&&S.res.food<=0&&!S.flags.collapsed&&S.day>60){S.flags.collapsed=1;hist('انهارت المدينة');S.speed=0;showModal('<h2>🏚️ انهارت المدينة</h2><p>الجوع قضى على معظم السكان. تعلّم من الدرس: ابنِ المزارع والمصائد مبكراً وخزّن الغذاء.</p><p class="small">النقاط: '+S.score+'</p><button onclick="closeModal();S.flags.collapsed=0;S.res.food+=80;S.pop+=8;S.speed=1">إنقاذ المدينة (مساعدة من النهر +80 غذاء)</button><button onclick="closeModal();newGame(0,S.diff);renderAll();save()">ابدأ من جديد</button>')}
  if(S.day%10===0){S.stat=S.stat||[];S.stat.push([S.day,Math.floor(S.pop),Math.floor(S.res.food),Math.floor(S.res.gold),Math.floor(S.res.culture)]);if(S.stat.length>150)S.stat.shift()}
  if(S.day%28===0&&rnd()<.75){const e=EVENTS[(rnd()*EVENTS.length)|0];e.f(S);addLog(e.t+': '+e.m);toast('📜 '+e.t);sfx('event')}
  if(S.day%47===0&&S.day>30&&!curDec&&$('#modal').style.display!=='flex'){const d=DECISIONS[(rnd()*DECISIONS.length)|0];curDec=d;showModal('<h2>📜 '+d.t+'</h2><p>'+d.m+'</p><button onclick="decide(0)">'+d.a[0]+'</button><button onclick="decide(1)">'+d.b[0]+'</button>')}
  checkQuests();checkWin();checkHistory();campCheck();
  for(const n of S.neigh){if(!n.conquered){n.str+=NEIGH_DEF.find(d=>d.id===n.id).grow*(1+era()*.3)}}
  for(const n of S.neigh){if(!n.conquered&&!n.ally&&n.rel>40&&S.day%30===0)n.rel-=1}
  if(S.day%90===45){S.storm=S.day+8;addLog('عاصفة رملية تقترب');toast('🌪️ عاصفة رملية: الإنتاج أقل 10%')}
  S.raidIn--;
  if(S.raidIn<=0){raid()}
  if(!S.wonder&&countB('pyramid')>0){S.wonder=true;showModal('<h2>🔺 الهرم الأكبر!</h2><p>خلّدت اسمك عبر العصور. حضارتك أصبحت أسطورة. يمكنك الاستمرار في التوسع.</p><button onclick="closeModal()">متابعة</button>')}
  if(!S.grand&&hasTech('eternity')&&['pyramid','sphinx','lighthouse','greatlib','karnak','abusimbel'].every(b=>countB(b)>0)){S.grand=true;S.res.culture+=500;showModal('<h2>🌟 النصر الأكبر!</h2><p>اكتملت الأعاجيب الستة وكشفت سر الخلود. حضارة النيل خالدة إلى الأبد. يمكنك الاستمرار.</p><button onclick="closeModal()">متابعة</button>')}
  S.score=Math.floor(S.pop*2+S.res.culture*.5+Object.keys(S.techs).length*30+S.neigh.filter(n=>n.conquered).length*150+(S.wonder?500:0)+(S.grand?1500:0));
}
function raid(){
  const live=S.neigh.filter(n=>!n.conquered&&!n.ally&&!n.married&&!(n.pact>S.day));
  S.raidIn=70+((rnd()*60)|0);
  if(!live.length)return;
  const n=live[(rnd()*live.length)|0];
  const pw=NEIGH_DEF.find(d=>d.id===n.id).p;if(pw==='warlike'&&powerOf(S.army)>n.str*1.2&&rnd()<.4){addLog('الهكسوس رأوا قوة جيشك وتراجعوا.');return}
  const atk=n.str*(pw==='warlike'?1.1:1)*(.8+rnd()*.5)*(.6+era()*.25)*[.7,1,1.4][S.diff===undefined?1:S.diff]*(hasPol('mil')?.85:1)*(hasTech('diplomacy')?.85:1);
  const def=defense();
  if(S.day<40){addLog('كشافة '+NEIGH_DEF.find(d=>d.id===n.id).n+' رصدوا قريتك ثم انسحبوا.');return}
  if(S.caravans[n.id]>0&&n.rel>60&&rnd()<.6){addLog(NEIGH_DEF.find(d=>d.id===n.id).n+' احترموا علاقة التجارة وعادوا.');return}
  if(S.day>=70&&atk>def*1.1&&rnd()<.4&&$('#modal').style.display!=='flex'){const c=Math.min(S.res.gold,Math.floor(40+n.str*1.2));S.raidIn=45;
    showModal('<h2>👑 رسول من '+nName(n.id)+'</h2><p>يطالبك ملكهم بجزية قدرها <b>'+c+' ذهب</b> وإلا زحف جيشه إليك. قوتهم '+Math.floor(atk)+' ودفاعك '+Math.floor(def)+'.</p><button onclick="tribute(\''+n.id+'\',1)">ادفع الجزية</button><button onclick="tribute(\''+n.id+'\',0)">ارفض واستعد</button>');return}
  if(def>=atk){
    genXp(10);addLog('هجوم من '+NEIGH_DEF.find(d=>d.id===n.id).n+' تم صده! (دفاعك '+Math.floor(def)+' ضد '+Math.floor(atk)+')');toast('🛡️ صددت الهجوم!');BATTLE={t0:null,a:Math.random()*6.28,win:true};
    S.res.culture+=10;S.flags.repelled=(S.flags.repelled||0)+1;
    const lost=Math.floor(powerOf(S.army)*0.1);if(S.army.spear>0&&lost>2)S.army.spear--;
  }else{
    const lf=Math.min(S.res.food,Math.floor(S.res.food*.35)),lg=Math.min(S.res.gold,Math.floor(S.res.gold*.35)),lw=Math.floor(S.res.wood*.2);
    BATTLE={t0:null,a:Math.random()*6.28,win:false};S.flags.lastRaid=S.day;S.res.food-=lf;S.res.gold-=lg;S.res.wood-=lw;
    const dead=Math.floor(S.pop*.06);S.pop=Math.max(3,S.pop-dead);
    for(const u in S.army)S.army[u]=Math.floor(S.army[u]*.6);
    addLog('نهب '+NEIGH_DEF.find(d=>d.id===n.id).n+' قريتك! خسرت '+lf+' غذاء و'+lg+' ذهب.');
    sfx('alarm');showModal('<h2>⚔️ غارة!</h2><p>هاجمك <b>'+NEIGH_DEF.find(d=>d.id===n.id).n+'</b> (قوة '+Math.floor(atk)+') ودفاعك '+Math.floor(def)+'.<br>خسرت '+lf+' غذاء و'+lg+' ذهب و'+dead+' من السكان.<br>درّب جنوداً وابنِ أسواراً.</p><button onclick="closeModal()">حسناً</button>');
  }
}
const HISTORY=[
 {id:'h1',day:180,t:'📜 أخبار من الشرق',m:'يتحدث التجار عن قبائل الهكسوس وهم يجمعون خيولهم عند حدود الدلتا.',o:[['أرسل هدية دبلوماسية (-60 ذهب، علاقة +25)',s=>{if(s.res.gold<60)return 0;s.res.gold-=60;const n=s.neigh.find(q=>q.id==='hyksos');n.rel=Math.min(100,n.rel+25);return 1}],['حصّن الحدود (-50 حجر، دفاع +10%)',s=>{if(s.res.stone<50)return 0;s.res.stone-=50;s.fort=(s.fort||0)+1;return 1}],['تجاهل الأمر',s=>1]]},
 {id:'h2',day:420,t:'☀️ سنوات الجفاف',m:'انخفض الفيضان سنتين متتاليتين. الناس قلقون على المخازن.',o:[['افتح المخازن للشعب (-80 غذاء، +30 ثقافة)',s=>{if(s.res.food<80)return 0;s.res.food-=80;s.res.culture+=30;return 1}],['استورد القمح (-100 ذهب، +130 غذاء)',s=>{if(s.res.gold<100)return 0;s.res.gold-=100;s.res.food+=130;return 1}],['صلاة للنيل (+15 ثقافة، -40 غذاء)',s=>{s.res.culture+=15;s.res.food=Math.max(0,s.res.food-40);return 1}]]},
 {id:'h3',day:650,t:'🏹 حرب النوبة',m:'اضطراب على الحدود الجنوبية. النوبة تطلب موقفك.',o:[['ادعم النوبة (-70 ذهب، علاقة +20 وتحالف محتمل)',s=>{if(s.res.gold<70)return 0;s.res.gold-=70;const n=s.neigh.find(q=>q.id==='nubia');n.rel=Math.min(100,n.rel+20);return 1}],['استأجر مرتزقة (-120 ذهب، +4 رماح)',s=>{if(s.res.gold<120)return 0;s.res.gold-=120;s.army.spear+=4;return 1}],['ابقَ على الحياد',s=>1]]},
 {id:'h4',day:900,t:'🌟 العصر الذهبي',m:'ازدهرت المدن وامتلأت الأسواق. الكهنة يطلبون احتفالاً كبيراً.',o:[['أقم احتفالاً كبيراً (-150 ذهب، +120 ثقافة)',s=>{if(s.res.gold<150)return 0;s.res.gold-=150;s.res.culture+=120;return 1}],['استثمر في المدارس (-100 ذهب، +90 علوم)',s=>{if(s.res.gold<100)return 0;s.res.gold-=100;s.res.science+=90;return 1}],['وفّر الخزينة (+40 ذهب)',s=>{s.res.gold+=40;return 1}]]},
 {id:'h5',day:1200,t:'🏛️ وصية الفرعون',m:'الفرعون المسن يختار طريق المستقبل لمصر.',o:[['مصر للتجارة (+200 ذهب)',s=>{s.res.gold+=200;return 1}],['مصر للحكمة (+150 علوم، +60 ثقافة)',s=>{s.res.science+=150;s.res.culture+=60;return 1}],['مصر للقوة (+5 جنود حرس وعربات)',s=>{s.army.guard=(s.army.guard||0)+2;s.army.chariot+=3;return 1}]]}
];
function histPick(id,i){const h=HISTORY.find(q=>q.id===id);if(!h)return;const ok=h.o[i][1](S);if(!ok){toast('❌ الموارد لا تكفي لهذا الخيار');return}S.hdone=S.hdone||{};S.hdone[id]=1;hist(h.t.replace(/^\S+ /,''));addLog(h.t+': '+h.o[i][0].replace(/\s*\(.*\)/,''));closeModal();sfx('event');renderTop()}
function checkHistory(){S.hdone=S.hdone||{};if($('#modal').style.display==='flex')return;const h=HISTORY.find(q=>S.day>=q.day&&!S.hdone[q.id]);if(!h)return;S.speed=Math.min(S.speed,1);showModal('<h2>'+h.t+'</h2><p>'+h.m+'</p>'+h.o.map((o,i)=>'<button onclick="histPick(\''+h.id+'\','+i+')">'+o[0]+'</button>').join(''))}
const DECISIONS=[
 {t:'حاكم محلي يطلب العون',m:'حاكم إقليمي يطلب قمحاً لشعبه الجائع ويعد بالولاء.',a:['أعطه 50 غذاء (+30 ثقافة +20 ذهب)',s=>{if(s.res.food<50)return false;s.res.food-=50;s.res.culture+=30;s.res.gold+=20;return true}],b:['ارفض',s=>true]},
 {t:'اكتشاف أثري',m:'عمال وجدوا مقبرة قديمة. هل تحفر بحثاً عن كنوز؟',a:['احفر (+70 ذهب، -5 غذاء)',s=>{if(s.res.food<5)return false;s.res.food-=5;s.res.gold+=70;return true}],b:['احترم المقبرة (+25 ثقافة)',s=>{s.res.culture+=25;return true}]},
 {t:'معلم زائر',m:'عالم من بلاد بعيدة يعرض تعليم كتبتك مقابل أجر.',a:['ادفع 40 ذهب (+60 علوم)',s=>{if(s.res.gold<40)return false;s.res.gold-=40;s.res.science+=60;return true}],b:['اعتذر',s=>true]},
 {t:'نزاع على الأرض',m:'فلاحان يتنازعان على حقل قرب النهر.',a:['احكم بالعدل (+15 ثقافة)',s=>{s.res.culture+=15;return true}],b:['خذ رشوة (+30 ذهب، -10 ثقافة)',s=>{s.res.gold+=30;s.res.culture=Math.max(0,s.res.culture-10);return true}]},
 {t:'طلب الكهنة',m:'كهنة آمون يطلبون ذهباً لتجديد المعبد الكبير.',a:['ادفع 40 ذهب (+40 ثقافة)',s=>{if(s.res.gold<40)return false;s.res.gold-=40;s.res.culture+=40;return true}],b:['ارفض (-10 ثقافة)',s=>{s.res.culture=Math.max(0,s.res.culture-10);return true}]},
 {t:'قافلة غريبة',m:'تجار من الشرق يعرضون بيع أحجار نادرة.',a:['اشترِ بـ 50 ذهب (+120 حجر)',s=>{if(s.res.gold<50)return false;s.res.gold-=50;s.res.stone+=120;return true}],b:['اطردهم',s=>true]},
 {t:'لاجئون',m:'مجموعة جائعة تطلب اللجوء.',a:['استقبلهم (-30 غذاء، +10 سكان)',s=>{if(s.res.food<30)return false;s.res.food-=30;s.pop+=10;return true}],b:['ارفض',s=>true]},
 {t:'جنود مرتزقة',m:'مرتزقة يعرضون خدماتهم.',a:['استأجرهم بـ 60 ذهب (+4 رماح)',s=>{if(s.res.gold<60)return false;s.res.gold-=60;s.army.spear+=4;return true}],b:['لا شكراً',s=>true]},
 {t:'مهندس طموح',m:'مهندس يقترح قناة ري جديدة.',a:['موّل المشروع (40 خشب، 30 حجر: +60 غذاء)',s=>{if(s.res.wood<40||s.res.stone<30)return false;s.res.wood-=40;s.res.stone-=30;s.res.food+=60;return true}],b:['أجّله',s=>true]}
];
let curDec=null;
window.decide=function(i){const d=curDec;if(!d)return;const ch=i===0?d.a:d.b;const ok=ch[1](S);closeModal();curDec=null;if(ok){addLog('قرار: '+d.t+' - '+ch[0].split(' (')[0]);sfx('build')}else toast('❌ الموارد لا تكفي');renderTop()};
function doBuild(b,x,y){
  const why=whyNot(b,x,y);
  if(why){toast('❌ '+why);return false}
  const d=BUILD[b];
  if(!hasAll(d.need)){toast('🔒 تحتاج بحث: '+d.need.map(k=>TECH[k].n).join(' + '));return false}
  if(!afford(d.cost)){toast('❌ الموارد لا تكفي: '+costStr(d.cost));return false}
  pay(d.cost);S.tiles[idx(x,y)].b=b;S.tiles[idx(x,y)].bt=performance.now();S.built++;if(['sphinx','abusimbel','pyramid'].includes(b))terraform(b,x,y);sfx('build');fxText(x,y,'🔨 '+d.n,'#fff');
  addLog('بنيت '+d.n);if(d.unique||['temple','barracks','port','library'].includes(b)&&countB(b)===1)hist('بنيت أول '+d.n);
  if(S.built===3&&!S.flags.tut2){S.flags.tut2=1;toast('💡 البيوت تزيد السكان والمزارع تطعمهم. افتح تبويب الأبحاث!')}
  return true;
}
function hasAll(a){return a.every(k=>hasTech(k))}
function doDemolish(x,y){const t=S.tiles[idx(x,y)];if(!t.b)return;const d=BUILD[t.b];for(const k in d.cost)S.res[k]+=Math.floor(d.cost[k]*.4);t.b=null;t.lvl=0;addLog('هدمت '+d.n)}
function doUpgrade(x,y){
  const t=S.tiles[idx(x,y)];if(!t.b||t.b==='pyramid'||t.b==='wall'||t.b==='house'){toast('لا يمكن تطوير هذا المبنى');return}
  if(t.lvl>=3){toast('أعلى مستوى');return}
  const c={wood:40*(t.lvl+1),stone:30*(t.lvl+1),gold:20*(t.lvl+1)};
  if(!afford(c)){toast('❌ التطوير يحتاج '+costStr(c));return}
  pay(c);t.lvl++;addLog('طوّرت '+BUILD[t.b].n+' للمستوى '+(t.lvl+1));toast('⬆️ تم التطوير');
}
function doResearch(k){
  const d=TECH[k];
  if(hasTech(k)||S.research===k)return;
  if(!d.need.every(hasTech)){toast('🔒 يحتاج: '+d.need.map(q=>TECH[q].n).join(' + '));return}
  S.research=k;S.rp=S.rp;toast('🔬 بدأ البحث: '+d.n);
}
function doTrain(u){
  const d=UNIT[u];
  if(d.need&&!hasTech(d.need)){toast('🔒 يحتاج بحث: '+TECH[d.need].n);return}
  if(!countB('barracks')){toast('🔒 ابنِ ثكنة أولاً');return}
  if(!afford(d.cost)){toast('❌ '+costStr(d.cost));return}
  if(totalArmy()>=countB('barracks')*12+4){toast('❌ ثكناتك ممتلئة. ابنِ ثكنة أخرى');return}
  pay(d.cost);S.army[u]=(S.army[u]||0)+1;
}
function upgCost(){const l=(S.upg||0);return {gold:80*(l+1),wood:40*(l+1),stone:30*(l+1)}}
function doUpgArmy(){S.upg=S.upg||0;if(S.upg>=5){toast('أعلى مستوى تدريب');return}const c=upgCost();if(!afford(c)){toast('❌ '+costStr(c));return}pay(c);S.upg++;addLog('رفعت تدريب الجيش للمستوى '+S.upg);sfx('win')}
function totalArmy(){return S.army.spear+S.army.archer+S.army.chariot+(S.army.guard||0)}
function doCaravan(id){
  if(!hasTech('trade')){toast('🔒 يحتاج بحث التجارة');return}
  if(S.caravans[id]>0){toast('قافلة نشطة بالفعل');return}
  if(S.res.gold<40){toast('❌ تحتاج 40 ذهب');return}
  S.res.gold-=40;S.caravans[id]=1;const n=S.neigh.find(q=>q.id===id);n.rel=Math.min(100,n.rel+20);
  addLog('أرسلت قافلة إلى '+NEIGH_DEF.find(d=>d.id===id).n);toast('🐫 القافلة انطلقت: +2.5 ذهب يومياً');
}
function doGift(id){if(S.res.gold<50){toast('❌ تحتاج 50 ذهب');return}const n=S.neigh.find(q=>q.id===id);S.res.gold-=50;n.rel=Math.min(100,n.rel+(NEIGH_DEF.find(d=>d.id===id).p==='proud'?8:15));addLog('أرسلت هدية إلى '+NEIGH_DEF.find(d=>d.id===id).n);toast('🎁 تحسنت العلاقة')}
function doAlly(id){const n=S.neigh.find(q=>q.id===id);if(n.ally){toast('حلفاء بالفعل');return}if(!hasTech('trade')){toast('🔒 يحتاج بحث التجارة');return}if(n.rel<70){toast('❌ العلاقة يجب أن تكون 70+ (أرسل هدايا وقوافل)');return}if(S.res.gold<120){toast('❌ تحتاج 120 ذهب');return}S.res.gold-=120;n.ally=true;addLog('تحالفت مع '+NEIGH_DEF.find(d=>d.id===id).n);hist('تحالف مع '+NEIGH_DEF.find(d=>d.id===id).n);toast('🤝 تحالف! لن يغيروا عليك');sfx('win')}
function doTribute(id){const n=S.neigh.find(q=>q.id===id);if(n.ally||n.conquered)return;if(powerOf(S.army)<n.str*1.1){toast('❌ جيشك أضعف من أن تفرض جزية');return}const g=Math.floor(n.str*4);S.res.gold+=g;n.rel=Math.max(0,n.rel-25);toast('💰 دفعوا جزية '+g+' ذهب');addLog('فرضت جزية على '+NEIGH_DEF.find(d=>d.id===id).n)}
const GOODS={nubia:{n:'ذهب وأبنوس',i:'🪙',gold:1.5,t:'+1.5 ذهب/يوم'},hyksos:{n:'نحاس وخيول',i:'🐎',sci:.8,t:'+0.8 علوم/يوم'},libya:{n:'بخور وزيت',i:'🕯️',cul:1,t:'+1 ثقافة/يوم'}};
function nOf(id){return S.neigh.find(q=>q.id===id)}
function nName(id){return NEIGH_DEF.find(d=>d.id===id).n}
function doEnvoy(id){const n=nOf(id);if(n.conquered)return;if(S.res.gold<30){toast('❌ تحتاج 30 ذهب');return}S.res.gold-=30;n.rel=Math.min(100,n.rel+8);const mood=n.rel>=70?'ودّي جداً':n.rel>=45?'محايد':'متوتر';const fut=(n.pact>S.day)?'ملتزم بالمعاهدة':(n.rel<40?'قد يغير عليك قريباً':'لا يخطط للهجوم');addLog('مبعوثك إلى '+nName(id)+': مزاجهم '+mood+' ('+fut+'). قوتهم ~'+Math.floor(n.str/5)*5);toast('📨 عاد المبعوث: '+mood+' / '+fut)}
function doDeal(id){const n=nOf(id);if(n.conquered)return;if(!hasTech('trade')){toast('🔒 يحتاج بحث التجارة');return}if(n.deal>S.day){toast('الاتفاقية سارية بالفعل');return}if(n.rel<50){toast('❌ العلاقة يجب أن تكون 50+');return}if(S.res.gold<60){toast('❌ تحتاج 60 ذهب');return}S.res.gold-=60;n.deal=S.day+90;const g=NEIGH_DEF.find(d=>d.id===id).p==='trader'?6:4;addLog('وقّعت اتفاقية تجارية مع '+nName(id)+' لمدة 90 يوماً (+'+g+' ذهب يومياً)');toast('📜 اتفاقية تجارية: +'+g+' ذهب يومياً')}
function doMarry(id){const n=nOf(id);if(n.conquered||n.married)return;if(n.rel<55){toast('❌ العلاقة يجب أن تكون 55+');return}if(S.res.gold<120||S.res.culture<40){toast('❌ تحتاج 120 ذهب و40 ثقافة');return}
 S.res.gold-=120;S.res.culture-=40;n.married=true;n.rel=100;n.pact=Math.max(n.pact||0,S.day+240);S.flags.marriages=(S.flags.marriages||0)+1;addLog('زواج ملكي مع '+nName(id)+'! تحالف الدم يحميك.');toast('💍 زواج ملكي مع '+nName(id));sfx('event');
 showModal('<h2>💍 زواج ملكي</h2><p>زُفّت أميرة '+nName(id)+' إلى قصرك في موكب احتفالي. العلاقة صارت كاملة، ومعاهدة سلام لمدة 240 يوماً، والشعب أكثر رضا. لكن من يخون هذا الرباط سيدفع الثمن.</p><button onclick="closeModal()">عاشت الأميرة!</button>');renderAll()}
window.tribute=function(id,pay){closeModal();const n=nOf(id);if(!n)return;if(pay){const c=Math.min(S.res.gold,Math.floor(40+n.str*1.2));S.res.gold-=c;n.rel=Math.min(100,n.rel+5);addLog('دفعت '+c+' ذهب جزية إلى '+nName(id)+' لتجنب الحرب.');toast('💰 دفعت '+c+' ذهب')}
 else{n.rel=Math.max(0,n.rel-12);S.raidIn=Math.min(S.raidIn,18);addLog('رفضت جزية '+nName(id)+'. استعد للحرب!');toast('⚔️ رفضت الجزية، الحرب قريبة')}renderAll()};
function doPact(id){const n=nOf(id);if(n.conquered||n.ally)return;if(n.pact>S.day){toast('المعاهدة سارية بالفعل');return}if(n.rel<60){toast('❌ العلاقة يجب أن تكون 60+');return}if(S.res.gold<80){toast('❌ تحتاج 80 ذهب');return}S.res.gold-=80;n.pact=S.day+150;addLog('وقّعت معاهدة عدم اعتداء مع '+nName(id)+' لمدة 150 يوماً');toast('🕊️ معاهدة عدم اعتداء')}
function doSpy(id){const n=nOf(id);if(n.conquered)return;if(S.res.gold<60){toast('❌ تحتاج 60 ذهب');return}S.res.gold-=60;const ch=.55+(hasTech('writing')?.1:0)+(hasTech('diplomacy')?.1:0)-(n.str>60?.1:0);if(rnd()<ch){const loot=Math.min(120,Math.floor(20+n.str*1.5));S.res.gold+=loot;addLog('جواسيسك في '+nName(id)+' نجحوا: سرقوا '+loot+' ذهب. القوة الحقيقية '+Math.floor(n.str));toast('🕵️ نجحت المهمة: +'+loot+' ذهب');sfx('win')}else{n.rel=Math.max(0,n.rel-20);addLog('اكتشف '+nName(id)+' جواسيسك! تدهورت العلاقة.');toast('⚠️ فُضح الجواسيس: العلاقة -20')}}
function doAttack0(id){
  const n=S.neigh.find(q=>q.id===id);if(n.conquered)return;
  if(n.pact>S.day||n.ally){n.pact=0;n.ally=false;n.rel=Math.max(0,n.rel-40);for(const o of S.neigh)if(o.id!==id)o.rel=Math.max(0,o.rel-10);if(n.married){n.married=false;n.rel=0;S.flags.marriages=Math.max(0,(S.flags.marriages||1)-1);addLog('خنت الأميرة! العار يلاحقك.')}addLog('نقضت عهدك مع '+nName(id)+'! الجيران لا يثقون بك الآن.')}
  if(totalArmy()<4){toast('❌ جيشك صغير جداً');return}
  const my=powerOf(S.army)*(.85+rnd()*.35)*(S.gen&&S.gen.trait==='atk'?1.08:1)*(window.__pm||1);const th=n.str*(.9+rnd()*.3)*1.15;
  const nm=NEIGH_DEF.find(d=>d.id===id).n;
  if(my>th){
    genXp(25);
    n.conquered=true;S.res.gold+=Math.floor(n.str*10);S.res.food+=Math.floor(n.str*6);S.pop+=Math.floor(n.str*.8);
    for(const u in S.army)S.army[u]=Math.floor(S.army[u]*.75);
    addLog('انتصرت على '+nm+'!');hist('أخضعت '+nm);showBattle(nm,my,th,true,'<h2>🏆 نصر!</h2><p>أخضعت <b>'+nm+'</b> وأصبحت تدفع لك الجزية يومياً.<br>غنمت '+Math.floor(n.str*10)+' ذهب.</p><button onclick="closeModal()">رائع</button>');
  }else{
    for(const u in S.army)S.army[u]=Math.floor(S.army[u]*.4);
    genLose();
    n.str*=1.05;addLog('هُزم جيشك أمام '+nm);showBattle(nm,my,th,false,'<h2>💀 هزيمة</h2><p>قوتهم كانت '+Math.floor(th)+' وقوتك '+Math.floor(my)+'. فقدت معظم الجيش.</p><button onclick="closeModal()">حسناً</button>');
  }
}
function rr(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function tri(c,a,b,d,col){c.fillStyle=col;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.closePath();c.fill()}
function drawBuilding(c,b,px,py,lvl,time){
  const k=T/34;c.save();c.translate(px,py);c.scale(k,k);
  switch(b){
  case 'house':rr(c,6,14,22,15,'#d8b377');rr(c,6,12,22,4,'#b98d52');rr(c,14,19,6,10,'#4a3018');rr(c,8,18,4,4,'#4a3018');rr(c,23,18,3,4,'#4a3018');break;
  case 'farm':{const sn=seasonIdx();rr(c,3,5,28,26,sn===0?'#4a6f8f':'#7a5a2e');const gc=sn===1?'#8fcf5a':sn===2?'#e0b030':'#4f9a3a',hc=sn===1?'#b8e07a':sn===2?'#f6d860':'#6fb6d8';for(let i=0;i<4;i++){rr(c,5,8+i*6,24,3,sn===0?'#5f93b8':gc);for(let j=0;j<5;j++)rr(c,7+j*5,(sn===2?5:7)+i*6,2,sn===2?5:2,hc)}if(sn===0){c.fillStyle='rgba(255,255,255,.25)';c.fillRect(4,6,26,2);c.fillRect(4,20,26,2)}break}
  case 'lumber':for(const [x,y,h] of [[10,26,16],[22,28,19],[16,18,13]]){c.strokeStyle='#6b4a22';c.lineWidth=2.5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+2,y-h/2,x,y-h);c.stroke();c.fillStyle='#2f8a3a';for(let a=0;a<5;a++){c.beginPath();c.ellipse(x+Math.cos(a*1.26)*5,y-h+Math.sin(a*1.26)*2.5,5,2,a*1.26*.4,0,7);c.fill()}}break;
  case 'quarry':tri(c,[4,30],[16,10],[28,30],'#8d8d93');tri(c,[16,30],[24,16],[32,30],'#a9a9b0');rr(c,5,28,24,3,'#5c5c62');c.strokeStyle='#5b3a1a';c.lineWidth=2;c.beginPath();c.moveTo(8,8);c.lineTo(15,17);c.stroke();break;
  case 'granary':c.fillStyle='#c98f58';c.beginPath();c.ellipse(17,22,11,9,0,0,7);c.fill();c.fillStyle='#a8703c';c.beginPath();c.ellipse(17,13,9,6,0,Math.PI,0);c.fill();rr(c,14,24,6,6,'#4a3018');break;
  case 'market':rr(c,5,16,24,14,'#e7d2a2');for(let i=0;i<6;i++)rr(c,5+i*4,10,4,8,i%2?'#f3f3f3':'#c0392b');rr(c,8,22,5,5,'#e2a43b');rr(c,19,22,5,5,'#3b8fd1');break;
  case 'temple':rr(c,4,26,26,4,'#cfc6b0');tri(c,[3,14],[17,4],[31,14],'#b9ae92');rr(c,5,13,24,3,'#d8cfb8');for(let i=0;i<5;i++)rr(c,7+i*5,16,3,10,'#efe6cf');rr(c,15,5,4,3,'#d6b24a');break;
  case 'workshop':rr(c,5,14,24,16,'#b5651d');rr(c,3,10,28,5,'#6b3a12');rr(c,10,19,6,11,'#3a2410');c.fillStyle='#ff9d2e';c.beginPath();c.arc(25,22,3,0,7);c.fill();rr(c,22,6,4,6,'#555');break;
  case 'abusimbel':rr(c,2,10,30,20,'#d9b66a');for(let i=0;i<4;i++){rr(c,5+i*7,14,5,15,'#c49a4a');rr(c,6+i*7,10,3,5,'#e8cf8c')}rr(c,2,8,30,3,'#a87c32');break;
  case 'library':rr(c,5,12,24,18,'#e8d7ae');rr(c,5,10,24,4,'#2f6fa5');rr(c,8,17,4,8,'#8a6a3a');rr(c,15,17,4,8,'#8a6a3a');rr(c,22,17,4,8,'#8a6a3a');c.fillStyle='#fff';c.fillRect(13,6,8,4);break;
  case 'barracks':rr(c,4,14,26,16,'#9a7b55');rr(c,4,10,5,6,'#8a6b45');rr(c,13,10,5,6,'#8a6b45');rr(c,25,10,5,6,'#8a6b45');rr(c,14,21,6,9,'#3a2814');rr(c,16,2,1.6,10,'#5a3a1a');tri(c,[17.6,2],[27,5],[17.6,8],'#c0392b');break;
  case 'port':rr(c,2,22,30,4,'#8a5a2b');for(let i=0;i<5;i++)rr(c,4+i*6,26,2,6,'#6b4423');c.fillStyle='#7b4a22';c.beginPath();c.moveTo(8,18);c.lineTo(26,18);c.lineTo(23,23);c.lineTo(11,23);c.fill();rr(c,16,6,1.5,12,'#4a2f14');tri(c,[17.5,6],[26,15],[17.5,16],'#f5efe0');break;
  case 'wall':for(let r=0;r<3;r++)for(let q=0;q<3;q++){rr(c,3+q*9+(r%2)*4,8+r*8,8,7,(r+q)%2?'#a39a88':'#b8af9c')}break;
  case 'pyramid':tri(c,[2,30],[17,3],[32,30],'#e0b84a');tri(c,[17,3],[32,30],[17,30],'#b8902f');c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=1;for(let i=1;i<5;i++){c.beginPath();c.moveTo(2+i*2.7,30-i*5.4);c.lineTo(32-i*2.7,30-i*5.4);c.stroke()}tri(c,[17,3],[19,8],[15,8],'#fff2b0');break;
  case 'fishery':rr(c,3,18,28,12,'#2f78b8');rr(c,6,10,12,10,'#c9a36a');tri(c,[4,11],[12,4],[20,11],'#8a6a3a');c.fillStyle='#fff';c.beginPath();c.ellipse(25,24,4,2,0,0,7);c.fill();tri(c,[28,24],[32,21],[32,27],'#fff');break;
  case 'school':rr(c,5,12,24,18,'#e1c58f');tri(c,[3,13],[17,5],[31,13],'#2f6fa5');c.strokeStyle='#d6b24a';c.lineWidth=2;c.beginPath();c.ellipse(17,20,3,3,0,0,7);c.moveTo(17,23);c.lineTo(17,29);c.moveTo(13,26);c.lineTo(21,26);c.stroke();break;
  case 'obelisk':tri(c,[17,2],[22,8],[12,8],'#e6c860');rr(c,12,8,10,21,'#b8b0a0');rr(c,10,28,14,3,'#8c8578');break;
  case 'sphinx':rr(c,5,20,25,9,'#d4ac55');c.fillStyle='#d4ac55';c.beginPath();c.arc(9,15,6,0,7);c.fill();rr(c,7,19,6,6,'#d4ac55');rr(c,6,10,6,3,'#2f6fa5');rr(c,26,22,6,7,'#b8902f');rr(c,5,28,27,2,'#a87f2c');break;
  case 'lighthouse':tri(c,[11,30],[17,6],[23,30],'#e8e2d0');rr(c,13,6,8,5,'#b8b0a0');c.fillStyle='#ffd36b';c.beginPath();c.arc(17,4,3,0,7);c.fill();rr(c,9,28,16,3,'#7a7466');break;
  case 'greatlib':rr(c,3,14,28,16,'#e8d7ae');tri(c,[2,15],[17,4],[32,15],'#2f6fa5');for(let i=0;i<6;i++)rr(c,5+i*4.5,16,2.5,12,'#fff');rr(c,15,20,4,10,'#8a6a3a');c.fillStyle='#d6b24a';c.fillRect(15,8,4,3);break;
  case 'karnak':rr(c,2,24,30,6,'#cdbf9a');for(let i=0;i<6;i++){rr(c,4+i*5,8,3.5,17,'#d9c9a0');rr(c,3+i*5,6,5.5,3,'#b8a678')}rr(c,2,5,30,3,'#a89868');break;
  default:c.font='24px serif';c.fillText('?',17,20);
  }
  if(lvl>0){c.fillStyle='#ffd36b';c.font='bold 9px sans-serif';c.textAlign='center';c.fillText('★'.repeat(lvl),17,9);
    c.strokeStyle='#6b4a22';c.lineWidth=1.3;c.beginPath();c.moveTo(30,30);c.lineTo(30,4);c.stroke();
    const wv=Math.sin(time/250)*1.8;c.fillStyle=lvl>=3?'#ffd36b':lvl===2?'#2f6fa5':'#c0392b';c.beginPath();c.moveTo(30,4);c.lineTo(22+wv,6.5);c.lineTo(30,9);c.fill();
    if(lvl>=2){c.strokeStyle='rgba(255,211,107,.8)';c.lineWidth=1.4;c.strokeRect(2.5,2.5,29,28)}
    if(lvl>=3){c.fillStyle='rgba(255,230,140,'+(.12+Math.sin(time/400)*.05)+')';c.fillRect(0,0,34,34)}}
  c.restore();
}
function showBattle(nm,my,th,win,resHtml){
  showModal('<h2>⚔️ معركة ضد '+nm+'</h2><canvas id="bt" width="320" height="130" style="width:100%;background:#7a6a3e;border-radius:8px"></canvas><div id="bres" style="display:none">'+resHtml+'</div>');
  const cvb=document.getElementById('bt');if(!cvb)return;const c=cvb.getContext('2d');
  const n1=Math.max(4,Math.min(26,Math.round(my/3))),n2=Math.max(4,Math.min(26,Math.round(th/3)));
  let t0=null;
  function f(ts){
    if(!document.getElementById('bt'))return;
    if(t0===null)t0=ts;const p=Math.min(1,(ts-t0)/2600);
    c.fillStyle='#7a6a3e';c.fillRect(0,0,320,130);
    c.fillStyle='rgba(0,0,0,.08)';for(let i=0;i<8;i++)c.fillRect(i*45,0,20,130);
    const drawArmy=(n,left,alive,col)=>{for(let i=0;i<n;i++){const col2=i%6,row=(i/6)|0;if(i>=Math.ceil(n*alive))continue;const adv=Math.sin(Math.min(1,p*1.8)*Math.PI/2)*(60-col2*3);const x=left?20+col2*14+adv:300-col2*14-adv;const y=14+row*24+Math.sin(ts/90+i)*2;c.fillStyle=col;c.fillRect(x-3,y,6,10);c.fillStyle='#f3d9a4';c.beginPath();c.arc(x,y-2,3,0,7);c.fill();c.strokeStyle='#ddd';c.lineWidth=1.5;c.beginPath();c.moveTo(x+(left?3:-3),y+2);c.lineTo(x+(left?10:-10),y-3);c.stroke()}}
    const la=win?1-.25*p:1-.9*p,ra=win?1-.95*p:1-.25*p;
    drawArmy(n1,true,Math.max(.05,la),'#2f6fa5');drawArmy(n2,false,Math.max(.05,ra),'#b03a2e');
    if(p>.4&&p<1){c.fillStyle='rgba(255,230,150,.8)';for(let i=0;i<4;i++){c.beginPath();c.arc(150+Math.random()*30,20+Math.random()*90,3,0,7);c.fill()}}
    if(p<1)requestAnimationFrame(f);else{const r=document.getElementById('bres');if(r)r.style.display='block'}
  }
  requestAnimationFrame(f);
}
function save(){try{const si=document.getElementById('sv');if(si){si.style.opacity=1;setTimeout(()=>si.style.opacity=0,900)}const o=JSON.parse(JSON.stringify(S));safeLS.setItem(SAVE,JSON.stringify(o))}catch(e){}}
function load(){try{const s=safeLS.getItem(SAVE);if(!s)return false;S=JSON.parse(s);if(!S.tiles||S.tiles.length!==W*H)return false;rnd=mulberry((S.seed||1)+S.day);S.lastEra=era();return true}catch(e){return false}}
function dynCount(){return +(safeLS.getItem('nile-dyn')||0)}
function doDynasty(){
  if(S.score<2000){toast('تحتاج 2000 نقطة لبدء أسرة جديدة');return}
  showModal('<h2>👑 أسرة جديدة</h2><p>نقاطك '+S.score+'. ابدأ حضارة جديدة تحتفظ بإرث أسرتك: +25% موارد البداية و+1 رماح لكل أسرة. ستفقد التقدم الحالي (احفظه في خانة).</p><button onclick="closeModal();startDynasty()">ابدأ الأسرة '+(dynCount()+2)+'</button><button onclick="closeModal()">إلغاء</button>');
}
function startDynasty(){const d=dynCount()+1;safeLS.setItem('nile-dyn',d);const df=S.diff;newGame(0,df);for(const k of ['food','wood','stone','gold'])S.res[k]=Math.floor(S.res[k]*(1+.25*d));S.army.spear+=d;S.dyn=d;hist('بدأت الأسرة '+(d+1));renderAll();save();toast('👑 بدأت الأسرة '+(d+1))}
function slotKey(i){return 'nile-civ-slot'+i}
function slotSave(i){try{safeLS.setItem(slotKey(i),JSON.stringify(S));toast('💾 حُفظت في الخانة '+i)}catch(e){toast('❌ تعذر الحفظ')}}
function slotLoad(i){const v=safeLS.getItem(slotKey(i));if(!v){toast('الخانة '+i+' فارغة');return}try{const o=JSON.parse(v);if(!o.tiles||o.tiles.length!==W*H)throw 0;S=o;rnd=mulberry((S.seed||1)+S.day);S.lastEra=era();S.speed=S.speed||1;renderAll();toast('📂 تم تحميل الخانة '+i)}catch(e){toast('❌ ملف الحفظ تالف')}}
function slotInfo(i){const v=safeLS.getItem(slotKey(i));if(!v)return 'فارغة';try{const o=JSON.parse(v);return 'يوم '+o.day+' | '+Math.floor(o.pop)+' نسمة | ⭐'+o.score}catch(e){return 'تالفة'}}
const $=s=>document.querySelector(s);
const top$=$('#top'),panel=$('#panel'),tabs=$('#tabs'),cv=$('#cv'),ctx=cv.getContext('2d');
let tab=null,sel=null,selTile=null;
function buzz(n){try{navigator.vibrate&&navigator.vibrate(n)}catch(_){}}
function toast(m){buzz(/❌|⚠️/.test(m)?[30,40,30]:12);if(/❌|⚠️/.test(m))sfx('bad');const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast._t);toast._t=setTimeout(()=>t.style.display='none',2600)}
function modalArt(h){
  const m=h.match(/^<h2>\s*([^\s<]+)/);const e=m?m[1]:'';
  let kind='nile';if(e.startsWith('⚔'))kind='war';else if(e.startsWith('🔺')||e.startsWith('🌟')||e.startsWith('🏆')||e.startsWith('👑'))kind='pyr';else if(e.startsWith('🏚'))kind='ruin';else if(e.startsWith('📜')||e.startsWith('🏺'))kind='papyrus';else if(e.startsWith('🌍'))kind='nile';
  if(/^<h2>\s*(عصر|مرحب)/.test(h)||!e)return '';
  const cv=document.createElement('canvas');cv.width=640;cv.height=170;cv.style.cssText='width:100%;height:auto;border-radius:10px;margin-bottom:8px;display:block';const c=cv.getContext('2d');
  const sky={nile:['#2b6cb0','#f6c97a'],war:['#4a1a1a','#e8742a'],pyr:['#6a3a8a','#ffd27a'],ruin:['#3a3a46','#a89070'],papyrus:['#c9a45a','#f3e2b0']}[kind];
  let g=c.createLinearGradient(0,0,0,110);g.addColorStop(0,sky[0]);g.addColorStop(1,sky[1]);c.fillStyle=g;c.fillRect(0,0,640,170);
  c.fillStyle=kind==='ruin'?'#bbb':'#fff3b0';c.beginPath();c.arc(500,70,kind==='war'?34:26,0,7);c.fill();
  if(kind!=='ruin'){c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.arc(500,70,48,0,7);c.fill()}
  c.fillStyle='#caa468';c.beginPath();c.moveTo(0,120);for(let x=0;x<=640;x+=40)c.lineTo(x,108+Math.sin(x*.03)*10);c.lineTo(640,170);c.lineTo(0,170);c.fill();
  if(kind==='pyr'||kind==='nile'||kind==='papyrus'){const pyr=(x,w,hh,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x,118);c.lineTo(x+w/2,118-hh);c.lineTo(x+w,118);c.fill();c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.moveTo(x+w/2,118-hh);c.lineTo(x+w,118);c.lineTo(x+w/2,118);c.fill()};pyr(60,130,kind==='pyr'?85:60,'#d9b46a');pyr(170,90,kind==='pyr'?55:40,'#cfa65e');if(kind==='pyr')pyr(250,60,38,'#c79c52')}
  if(kind==='ruin'){c.fillStyle='#8a7550';for(let i=0;i<6;i++){c.fillRect(80+i*70,100-(i%3)*12,22,40+(i%3)*12);c.fillRect(75+i*70,98-(i%3)*12,32,6)}c.fillStyle='rgba(60,60,70,.35)';for(let i=0;i<7;i++){c.beginPath();c.arc(40+i*95,60+Math.sin(i)*14,40,0,7);c.fill()}}
  if(kind==='war'){c.fillStyle='#1a0808';for(let i=0;i<14;i++){const x=40+i*34,y=140+Math.sin(i)*6;c.fillRect(x,y-22,6,22);c.beginPath();c.arc(x+3,y-26,4,0,7);c.fill();c.fillRect(x+9,y-40,2,40);c.beginPath();c.moveTo(x+8,y-40);c.lineTo(x+10,y-48);c.lineTo(x+12,y-40);c.fill()}
    for(let i=0;i<5;i++){c.fillStyle='rgba(255,'+(120+i*20)+',40,.8)';c.beginPath();c.moveTo(420+i*40,125);c.quadraticCurveTo(425+i*40,95-i*4,430+i*40,125);c.fill()}}
  else{c.fillStyle='#2f7fc4';c.fillRect(0,128,640,42);c.fillStyle='rgba(255,230,160,.35)';for(let i=0;i<10;i++)c.fillRect(380+i*8,132+i*3,30-i*2,2);
    c.fillStyle='#6a4a22';c.beginPath();c.moveTo(250,150);c.lineTo(330,150);c.lineTo(318,160);c.lineTo(262,160);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(290,150);c.lineTo(290,112);c.lineTo(320,148);c.fill();
    for(const px of [30,590,560]){c.strokeStyle='#4a3018';c.lineWidth=4;c.beginPath();c.moveTo(px,170);c.quadraticCurveTo(px+8,130,px+4,100);c.stroke();c.fillStyle='#2e8b3a';for(let k=0;k<6;k++){c.beginPath();c.ellipse(px+4+Math.cos(k*1.05)*16,100+Math.sin(k*1.05)*7-4,16,4,k*1.05,0,7);c.fill()}}}
  return cv}
function showModal(h){$('#mbox').innerHTML=h;try{const a=modalArt(h);if(a)$('#mbox').insertBefore(a,$('#mbox').firstChild)}catch(e){}$('#modal').style.display='flex'}
function closeModal(){$('#modal').style.display='none'}
const TABS=[['build','🏗️ بناء'],['tech','🔬 أبحاث'],['army','⚔️ جيش'],['trade','🌍 جيران'],['pol','👑 حكم'],['log','📜 سجل'],['menu','⚙️']];
tabs.innerHTML=TABS.map(t=>'<button data-t="'+t[0]+'">'+t[1]+'</button>').join('');
tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.t;tab=(tab===t)?null:t;renderPanel(true)});
function esc(t){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderTop(){
  document.documentElement.style.setProperty('--bh',$('#bar').offsetHeight+'px');
  const hh=top$.offsetHeight+6;$('#spd').style.top=hh+'px';$('#info').style.top=hh+'px';$('#toast').style.top=(hh+40)+'px';
  const r=rates(),s=SEASON[seasonIdx()];
  const f=(v)=>(v>=0?'+':'')+v.toFixed(1);
  top$.innerHTML=campChip()+'<span class="r era">🏛️ '+(S.cityName?esc(S.cityName)+' · ':'')+ERA[era()]+'</span><span class="r">'+s.i+' '+s.n+'</span><span class="r">📅 '+(Math.floor(S.day/360)+1)+'/'+(S.day%360)+'</span>'
  +'<span class="r">👥 '+Math.floor(S.pop)+'/'+housing()+'</span><span class="r" title="رضا الشعب">'+happyFace(happy())+' '+happy()+'</span>'
  +'<span class="r">🌾 '+fmt(S.res.food)+' <small>'+f(r.food)+'</small></span><span class="r">🪵 '+fmt(S.res.wood)+'</span><span class="r">🪨 '+fmt(S.res.stone)+'</span><span class="r">🪙 '+fmt(S.res.gold)+'</span><span class="r">🎭 '+fmt(S.res.culture)+'</span><span class="r">⭐ '+S.score+(S.dyn?' 👑'+S.dyn:'')+'</span>'+(curQuest()?'<span class="r" style="color:#9fe39a">🎯 '+curQuest().t+'</span>':'');
}
function drawUnits(){
  document.querySelectorAll('canvas.uic').forEach(cn=>{const c=cn.getContext('2d'),k=cn.dataset.u;c.clearRect(0,0,40,34);
    c.fillStyle='#f3d9a4';c.beginPath();c.arc(14,9,5,0,7);c.fill();
    if(k==='spear'){c.fillStyle='#2f6fa5';c.fillRect(10,14,9,13);c.strokeStyle='#cfcfcf';c.lineWidth=2;c.beginPath();c.moveTo(26,4);c.lineTo(26,32);c.stroke();c.fillStyle='#eee';c.beginPath();c.moveTo(26,0);c.lineTo(29,6);c.lineTo(23,6);c.fill()}
    else if(k==='archer'){c.fillStyle='#3d8f5a';c.fillRect(10,14,9,13);c.strokeStyle='#8a5a2b';c.lineWidth=2;c.beginPath();c.arc(26,17,10,-1.2,1.2);c.stroke();c.strokeStyle='#ddd';c.lineWidth=1;c.beginPath();c.moveTo(26+10*Math.cos(-1.2),17+10*Math.sin(-1.2));c.lineTo(26+10*Math.cos(1.2),17+10*Math.sin(1.2));c.stroke()}
    else if(k==='chariot'){c.fillStyle='#8a5a2b';c.fillRect(3,16,22,8);c.fillStyle='#222';c.beginPath();c.arc(9,27,5,0,7);c.arc(22,27,5,0,7);c.fill();c.fillStyle='#b8782f';c.beginPath();c.ellipse(32,18,7,5,0,0,7);c.fill()}
    else{c.fillStyle='#d6b24a';c.fillRect(10,14,9,13);c.fillStyle='#2f6fa5';c.fillRect(8,3,13,4);c.strokeStyle='#fff';c.lineWidth=1.5;c.strokeRect(24,10,9,13)}
  })
}
function showStats(){
  const st=S.stat||[];const ser=[[1,'#7bc96f','السكان'],[2,'#e8c13d','الغذاء'],[3,'#ffffff','الذهب'],[4,'#c06bd1','الثقافة']];
  const cur=st.length?st[st.length-1]:null;
  showModal('<h2>📈 الإحصائيات</h2><canvas id="stbig" width="640" height="300" style="width:100%;border-radius:10px;background:#1b1410"></canvas><div id="stleg" class="small" style="margin-top:6px;display:flex;flex-wrap:wrap;gap:8px;justify-content:center"></div><button onclick="closeModal()">إغلاق</button>');
  const c=document.getElementById('stbig'),g=c.getContext('2d');
  g.strokeStyle='rgba(255,255,255,.1)';g.lineWidth=1;g.fillStyle='#c9a24b';g.font='14px sans-serif';
  for(let i=0;i<=4;i++){const y=20+i*65;g.beginPath();g.moveTo(40,y);g.lineTo(630,y);g.stroke()}
  if(st.length<2){g.textAlign='center';g.fillText('سيظهر الرسم بعد 20 يوماً من اللعب',340,150);return}
  const x0=40,w=590;
  g.textAlign='center';for(let k=0;k<=4;k++){const idx=Math.round(k/4*(st.length-1));g.fillText('ي'+st[idx][0],x0+k/4*w,292)}
  const leg=document.getElementById('stleg');
  for(const [i,col,nm] of ser){let mx=1;for(const r of st)mx=Math.max(mx,r[i]);
    g.strokeStyle=col;g.lineWidth=2.4;g.beginPath();st.forEach((r,k)=>{const x=x0+k/(st.length-1)*w,y=280-r[i]/mx*255;k?g.lineTo(x,y):g.moveTo(x,y)});g.stroke();
    const lx=x0+w,ly=280-st[st.length-1][i]/mx*255;g.fillStyle=col;g.beginPath();g.arc(lx,ly,4,0,7);g.fill();
    leg.insertAdjacentHTML('beforeend','<span style="color:'+col+'">● '+nm+': '+cur[i]+' (الذروة '+mx+')</span>')}
  g.fillStyle='#c9a24b';g.textAlign='left';g.fillText('كل خط مقيس على ذروته',46,16)
}
function drawStats(){
  const c=document.getElementById('stc');if(!c)return;const g=c.getContext('2d');g.clearRect(0,0,300,120);
  const st=S.stat||[];g.fillStyle='#1b1410';g.fillRect(0,0,300,120);
  if(st.length<2){g.fillStyle='#c9a24b';g.font='12px sans-serif';g.fillText('سيظهر الرسم بعد 20 يوماً',90,60);return}
  const series=[[1,'#7bc96f','السكان'],[2,'#e8c13d','الغذاء'],[3,'#ffffff','الذهب'],[4,'#c06bd1','الثقافة']];
  for(const [i,col] of series){let mx=1;for(const r of st)mx=Math.max(mx,r[i]);g.strokeStyle=col;g.lineWidth=1.6;g.beginPath();st.forEach((r,k)=>{const x=k/(st.length-1)*290+5,y=112-r[i]/mx*100;k?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}
}
function nextHint(){
  const r=rates(),hs=housing();
  if(S.pop<=hs&&r.food<0.5)return 'غذاؤك لا يكفي. ابنِ مزرعة أو مصيدة أسماك قرب النهر.';
  if(S.pop>hs-3)return 'السكن يمتلئ. ابنِ بيتاً قبل أن يتوقف النمو.';
  if(!S.research&&Object.keys(TECH).some(k=>!hasTech(k)&&TECH[k].need.every(hasTech)))return 'لا يوجد بحث جارٍ. افتح تبويب الأبحاث واختر تقنية.';
  if(!countB('library')&&hasTech('writing'))return 'ابنِ دار الكتابة لتسريع الأبحاث.';
  if(!countB('market')&&hasTech('trade'))return 'ابنِ سوقاً للحصول على الذهب.';
  if(!countB('barracks')&&hasTech('bronze')&&S.day>60)return 'ابنِ ثكنة ودرّب جنوداً قبل الغارات.';
  const un=['pyramid','sphinx','lighthouse','greatlib','karnak','abusimbel'].find(b=>!countB(b)&&hasAll(BUILD[b].need));
  if(un)return 'يمكنك الآن بناء '+BUILD[un].n+' ('+costStr(BUILD[un].cost)+').';
  return 'كل شيء مستقر. وسّع الأراضي ووطّد التجارة مع الجيران.';
}
function renderPanel(force){
  for(const b of tabs.children)b.classList.toggle('on',b.dataset.t===tab);
  if(!tab){panel.classList.remove('open');return}
  panel.classList.add('open');
  let h='';
  if(tab==='build'){
    h='<div class="grid"><div class="card" style="flex-basis:100%"><b>💡 نصيحة</b><div class="small">'+nextHint()+'</div></div>'+Object.keys(BUILD).map(k=>{const d=BUILD[k],ok=hasAll(d.need);
      return '<div class="card'+(sel===k?' sel':'')+'" data-b="'+k+'"><b>'+d.i+' '+d.n+'</b><div class="small">'+d.d+'</div><div class="small">'+costStr(d.cost)+'</div>'+(ok?'':'<div class="small">🔒 '+d.need.map(q=>TECH[q].n).join(' + ')+'</div>')+'</div>'}).join('')+'</div><div class="small" style="margin-top:6px">اختر مبنى ثم المس خانة على الخريطة. المس مبنى قائم للتطوير أو الهدم.</div>';
  }else if(tab==='tech'){
    h='<div class="grid">'+Object.keys(TECH).map(k=>{const d=TECH[k],have=hasTech(k),cur=S.research===k,can=d.need.every(hasTech);
      return '<div class="card"><b>'+(have?'✅ ':cur?'⏳ ':can?'🔬 ':'🔒 ')+d.n+'</b><div class="small">'+d.d+'</div><div class="small">تكلفة: '+d.c+' علوم</div>'+(cur?'<div class="bar"><i style="width:'+Math.min(100,S.rp/d.c*100)+'%"></i></div>':'')+(have?'':(cur?'':'<button '+(can?'':'disabled')+' data-r="'+k+'">ابحث</button>'))+'</div>'}).join('')+'</div>';
  }else if(tab==='army'){
    h='<div class="card" style="flex-basis:100%"><b>🎖️ تدريب الجيش: مستوى '+(S.upg||0)+'/5</b> <span class="small">(+10% قوة لكل مستوى)</span><button data-up="1">رفع المستوى: '+((S.upg||0)>=5?'الأقصى':costStr(upgCost()))+'</button></div><div class="small">قوة الجيش: '+Math.floor(powerOf(S.army))+' | الدفاع الكلي: '+Math.floor(defense())+' | الثكنات: '+countB('barracks')+' (سعة '+(countB('barracks')*12+4)+')</div><div class="grid">'+Object.keys(UNIT).map(k=>{const d=UNIT[k];
      return '<div class="card"><canvas class="uic" data-u="'+k+'" width="40" height="34" style="float:left;margin-left:6px"></canvas><b>'+d.n+' ×'+(S.army[k]||0)+'</b><div class="small">قوة '+d.p+' | '+costStr(d.cost)+'</div><button data-u="'+k+'">تدريب</button></div>'}).join('')+'</div>';
  }else if(tab==='trade'){
    h='<div class="grid">'+S.neigh.map(n=>{const d=NEIGH_DEF.find(q=>q.id===n.id);
      return '<div class="card"><b>'+d.i+' '+d.n+'</b> <span class="small">('+d.dir+')</span><div class="small">'+PERS[d.p].n+': '+PERS[d.p].d+'</div><div class="small">سلعة التجارة: '+(GOODS[n.id]?GOODS[n.id].i+' '+GOODS[n.id].n+(S.caravans[n.id]>0?' ✅ '+GOODS[n.id].t+((n.deal>S.day)?' (×1.5 اتفاقية)':''):' (تتطلب قافلة)'):'')+'</div><div class="small">القوة: '+Math.floor(n.str)+' | العلاقة: '+Math.floor(n.rel)+'</div>'+(n.conquered?'<div class="small">✅ تحت سيطرتك (+2.2 ذهب/يوم)</div>':'<button data-c="'+n.id+'">'+(S.caravans[n.id]?'قافلة نشطة 🐫':'🐫 قافلة تجارة (40 ذهب)')+'</button><button data-g="'+n.id+'">🎁 هدية (50)</button><button data-al="'+n.id+'">'+(n.ally?'🤝 حليف':'🤝 تحالف (120)')+'</button><button data-tr="'+n.id+'">💰 فرض جزية</button><button data-env="'+n.id+'">📨 مبعوث (30)</button><button data-dl="'+n.id+'">'+(n.deal>S.day?'📜 اتفاقية سارية ('+(n.deal-S.day)+' ي)':'📜 اتفاقية تجارية (60)')+'</button><button data-pc="'+n.id+'">'+(n.pact>S.day?'🕊️ معاهدة سارية ('+(n.pact-S.day)+' ي)':'🕊️ معاهدة عدم اعتداء (80)')+'</button><button data-mr="'+n.id+'">'+(n.married?'💍 صهر ملكي':'💍 زواج ملكي (120 ذهب + 40 ثقافة)')+'</button><button data-sp="'+n.id+'">🕵️ جاسوس (60)</button><button data-a="'+n.id+'">⚔️ هجوم</button>')+'</div>'}).join('')+'</div>';
  }else if(tab==='pol'){
    h='<div class="small">خانات السياسة: '+Object.keys(pols()).length+'/'+polSlots()+' (تزيد مع العصور). السياسة تُشترى بالثقافة وتبقى فعالة حتى تلغيها.</div><div class="grid">'+Object.keys(POL).map(k=>{const d=POL[k];return '<div class="card'+(hasPol(k)?' sel':'')+'"><b>'+d.i+' '+d.n+'</b><div class="small">'+d.d+'</div><div class="small">🎭 '+d.c+'</div><button data-p="'+k+'">'+(hasPol(k)?'إلغاء':'إصدار')+'</button></div>'}).join('')+'</div>';
  }else if(tab==='log'){
    h='<div class="card" style="flex-basis:100%"><b>📖 دفتر التاريخ</b><div class="small">'+((S.hist||[]).join('<br>')||'لا أحداث بعد')+'</div></div><div class="small" style="margin-top:6px"><b>السجل:</b><br>'+S.log.map(x=>'• '+x).join('<br>')+'</div>';
  }else if(tab==='menu'){
    h='<div class="grid"><div class="card"><b>⚙️ القائمة</b><button data-m="help">كيف ألعب؟</button><button data-m="mute">'+(muted?'🔇 تشغيل الصوت':'🔊 كتم الصوت')+'</button><button data-m="cname">✏️ اسم المدينة</button><button data-m="ach">🏆 الإنجازات</button><button data-m="tree">🌳 شجرة التقنيات</button><button data-m="camp">🎖️ الحملة</button><button data-m="card">📤 بطاقة النتيجة</button><button data-m="ruler">👑 الحاكم والأسرة</button><button data-m="pyr">🔺 مشروع الهرم الأكبر</button><button data-m="faith">🏺 المعبد والآلهة</button><button data-m="egypt">🗺️ خريطة مصر</button><button data-m="decree">📜 المراسيم الملكية</button><button data-m="dist">🏘️ الأحياء</button><button data-m="won">🏛️ معرض العجائب</button><button data-m="pano">🌅 بانوراما المدينة</button><button data-m="wx">🌦️ الطقس</button><button data-m="tact">⚔️ معركة تكتيكية</button><button data-m="chron">📖 سجل الأحداث</button><button data-m="flood">🌊 فيضان النيل</button><button data-m="spy">🕵️ الجواسيس</button><button data-m="score">🏆 تقييم الحضارة</button><button data-m="storm">🌪️ الخماسين</button><button data-m="scribe">📜 مدرسة الكتبة</button><button data-m="tomb">⚰️ وادي الملوك</button><button data-m="exped">🐪 بعثات الصحراء</button><button data-m="market">🏛️ سوق المقايضة</button><button data-m="naval">⚓ غزو شعوب البحر</button><button data-m="spy">🕵️ الجواسيس</button><button data-m="rhythm">🥁 موكب الاحتفال</button><button data-m="osiris">⚖️ محاكمة أوزيريس</button><button data-m="trade">🐪 طرق التجارة</button><button data-m="hosp">🏥 المستشفى والأوبئة</button><button data-m="fleet">⛵ الأسطول</button><button data-m="gen">🎖️ القائد</button><button data-m="tmap">🗺️ خريطة التقنيات</button><button data-m="stats">📈 الإحصائيات</button><button data-m="score">🏅 تفاصيل النقاط</button><button data-m="save">حفظ الآن</button><button data-m="new">لعبة جديدة</button><button data-m="dyn">👑 أسرة جديدة (2000 نقطة)</button><div class="small">رضا الشعب: '+happy()+'/100 (المعابد والمسلات تزيده، الجوع والاكتظاظ والغارات تنقصه)</div><div class="small">بذرة الخريطة: '+S.seed+'</div><div class="small">الصعوبة الحالية: '+['سهل','عادي','صعب'][S.diff===undefined?1:S.diff]+'</div></div><div class="card"><b>💾 خانات الحفظ</b>'+[1,2,3].map(i=>'<div class="small">'+i+': '+slotInfo(i)+'</div><div style="display:flex;gap:4px"><button data-slot="'+i+'" data-act="s">حفظ</button><button data-slot="'+i+'" data-act="l">تحميل</button></div>').join('')+'</div><div class="card" style="flex-basis:100%"><b>📊 الإحصاءات</b><canvas id="stc" width="300" height="120" style="width:100%;border-radius:6px"></canvas><div class="small"><span style="color:#7bc96f">■ السكان</span> <span style="color:#e8c13d">■ الغذاء</span> <span style="color:#fff">■ الذهب</span> <span style="color:#c06bd1">■ الثقافة</span></div></div><div class="card"><b>⚙️ الإعدادات</b><button data-m="music">'+(musicOn?'🎵 الموسيقى: تعمل':'🎵 الموسيقى: متوقفة')+'</button><button data-m="fontp">🔠 تكبير الخط</button><button data-m="fontm">🔡 تصغير الخط</button></div><div class="card"><b>🏆 النتيجة: '+S.score+'</b><div class="small">أيام: '+S.day+' | سكان: '+Math.floor(S.pop)+' | علوم: '+Object.keys(S.techs).length+'/'+Object.keys(TECH).length+'</div></div></div><div class="card" style="flex-basis:100%"><b>🏆 شروط النصر</b><div class="small">'+WINS.map(w=>(S.won&&S.won[w.id]?'✅ ':'⬜ ')+w.t+': '+w.d).join('<br>')+'</div></div><div class="card" style="flex-basis:100%"><b>🏅 الإنجازات</b><div class="small">'+ACH.map(a=>(S.ach&&S.ach[a.id]?'✅ ':'⬜ ')+a.t+' ('+a.d+')').join('<br>')+'</div></div></div>';
  }
  const sc=panel.scrollTop;panel.innerHTML=h;panel.scrollTop=sc;if(tab==='menu')drawStats();if(tab==='army')drawUnits();
}
panel.addEventListener('click',e=>{
  const c=e.target.closest('[data-b]');if(c){sel=(sel===c.dataset.b)?null:c.dataset.b;selTile=null;renderPanel();return}
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.r){doResearch(b.dataset.r)}
  else if(b.dataset.u){doTrain(b.dataset.u)}
  else if(b.dataset.p){togglePol(b.dataset.p)}
  else if(b.dataset.up){doUpgArmy()}
  else if(b.dataset.m==='dyn'){doDynasty()}
  else if(b.dataset.slot){const sl=b.dataset.slot;if(b.dataset.act==='s'){slotSave(sl)}else{slotLoad(sl)}}
  else if(b.dataset.c){doCaravan(b.dataset.c)}
  else if(b.dataset.a){doAttack(b.dataset.a)}
  else if(b.dataset.g){doGift(b.dataset.g)}
  else if(b.dataset.env){doEnvoy(b.dataset.env)}
  else if(b.dataset.dl){doDeal(b.dataset.dl)}
  else if(b.dataset.pc){doPact(b.dataset.pc)}
  else if(b.dataset.mr){doMarry(b.dataset.mr)}
  else if(b.dataset.sp){doSpy(b.dataset.sp)}
  else if(b.dataset.al){doAlly(b.dataset.al)}
  else if(b.dataset.tr){doTribute(b.dataset.tr)}
  else if(b.dataset.m==='help')showTut(0);
  else if(b.dataset.m==='mute'){muted=!muted}
  else if(b.dataset.m==='music'){musicOn=!musicOn;safeLS.setItem('nile-music',musicOn?1:0)}
  else if(b.dataset.m==='fontp'){setFont(1)}
  else if(b.dataset.m==='fontm'){setFont(-1)}
  else if(b.dataset.m==='cname'){const v=prompt('اسم مدينتك (حتى 14 حرفاً):',S.cityName||'');if(v!==null){S.cityName=v.trim().slice(0,14);save();renderTop();toast('🏛️ '+(S.cityName||'بلا اسم'))}}
  else if(b.dataset.m==='ach'){showMedals();return}
  else if(b.dataset.m==='ach_old'){S.ach=S.ach||{};const done=ACH.filter(a=>S.ach[a.id]).length;showModal('<h2>🏆 الإنجازات ('+done+'/'+ACH.length+')</h2><div style="text-align:right">'+ACH.map(a=>'<div style="padding:5px 0;border-bottom:1px solid #5a4630;opacity:'+(S.ach[a.id]?1:.5)+'"><b>'+(S.ach[a.id]?'✅ ':'🔒 ')+a.t+'</b><div class="small">'+a.d+'</div></div>').join('')+'</div><button onclick="closeModal()">إغلاق</button>')}
  else if(b.dataset.m==='tree'){const dep={};const dp=k=>dep[k]!==undefined?dep[k]:(dep[k]=TECH[k].need.length?1+Math.max(...TECH[k].need.map(dp)):0);Object.keys(TECH).forEach(dp);const mx=Math.max(...Object.values(dep));let h2='<h2>🌳 شجرة التقنيات</h2><div style="text-align:right;max-height:60vh;overflow:auto">';for(let l=0;l<=mx;l++){const ks=Object.keys(TECH).filter(k=>dep[k]===l);if(!ks.length)continue;h2+='<div class="small" style="margin-top:6px"><b>المستوى '+(l+1)+'</b></div>'+ks.map(k=>{const st=hasTech(k)?'✅':S.research===k?'⏳':TECH[k].need.every(hasTech)?'🔬':'🔒';return '<div style="padding:3px 0;border-bottom:1px solid #4a3822">'+st+' <b>'+TECH[k].n+'</b> <span class="small">('+TECH[k].c+')'+(TECH[k].need.length?' ← '+TECH[k].need.map(q=>TECH[q].n).join(' + '):'')+'</span></div>'}).join('')}h2+='</div><button onclick="closeModal()">إغلاق</button>';showModal(h2)}
  else if(b.dataset.m==='ruler'){showRuler()}
  else if(b.dataset.m==='tmap'){showTechMap()}
  else if(b.dataset.m==='gen'){showGen()}
  else if(b.dataset.m==='fleet'){showFleet()}
  else if(b.dataset.m==='egypt'){showEgypt()}
  else if(b.dataset.m==='faith'){showFaith()}
  else if(b.dataset.m==='pyr'){showPyr()}else if(b.dataset.m==='hosp'){showHosp()}else if(b.dataset.m==='trade'){showTrade()}else if(b.dataset.m==='osiris'){osStart()}else if(b.dataset.m==='rhythm'){rhStart()}else if(b.dataset.m==='spy'){showSpy()}else if(b.dataset.m==='naval'){nvStart()}else if(b.dataset.m==='market'){showMarket()}else if(b.dataset.m==='exped'){showExped()}else if(b.dataset.m==='tomb'){showTomb()}else if(b.dataset.m==='scribe'){scStart()}else if(b.dataset.m==='storm'){showStorm()}else if(b.dataset.m==='decree'){showDecree()}
  else if(b.dataset.m==='stats'){showStats()}
  else if(b.dataset.m==='camp'){showCamp()}
  else if(b.dataset.m==='card'){showCardPreview()}
  else if(b.dataset.m==='score'){const tc=Object.keys(S.techs).length,cq=S.neigh.filter(n=>n.conquered).length;const rows=[['السكان',Math.floor(S.pop*2)],['الثقافة',Math.floor(S.res.culture*.5)],['الاكتشافات ('+tc+')',tc*30],['الجيران المهزومون ('+cq+')',cq*150],['الهرم الأكبر',S.wonder?500:0],['النصر الأكبر',S.grand?1500:0]];showModal('<h2>🏅 تفاصيل النقاط</h2><div style="text-align:right">'+rows.map(r=>'<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid #5a4630"><b>'+r[1]+'</b><span>'+r[0]+'</span></div>').join('')+'</div><p>المجموع: <b>'+S.score+'</b></p><button onclick="closeModal()">إغلاق</button>')}
  else if(b.dataset.m==='save'){save();toast('💾 تم الحفظ')}
  else if(b.dataset.m==='new'){showModal('<h2>🌍 لعبة جديدة</h2><p>سيُمسح التقدم الحالي (احفظ في خانة أولاً). اكتب اسماً أو رقماً لتوليد خريطة محددة، أو اتركه فارغاً لخريطة عشوائية.</p><input id="seedIn" placeholder="بذرة الخريطة (اختياري)" maxlength="20" style="width:90%;padding:8px;border-radius:8px;border:1px solid #c9a24a;background:#2a1d10;color:#f5e6c4;text-align:center;margin-bottom:6px"><div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap"><button onclick="startNew(0)">🙂 سهل</button><button onclick="startNew(1)">⚖️ عادي</button><button onclick="startNew(2)">💀 صعب</button></div><button onclick="document.getElementById(\'seedIn\').value=Math.floor(Math.random()*99999)">🎲 بذرة عشوائية</button><button onclick="closeModal()">إلغاء</button>')}
  renderTop();renderPanel();
});
const TUT=[
 ['🌾 الغذاء أولاً','افتح تبويب «بناء»، اختر «مزرعة»، ثم المس خانة خضراء بجوار النهر. بدون غذاء يموت السكان.'],
 ['🏠 السكان','ابنِ بيوتاً لزيادة السعة. كل بيت يسكّن 6. السكان يعملون في المزارع والمحاجر.'],
 ['🔬 الأبحاث','افتح تبويب «أبحاث» وابدأ «الري المنظم». الأبحاث تفتح مباني جديدة وعصوراً.'],
 ['⚔️ الدفاع','الجيران يغيرون عليك. ابنِ ثكنة ودرّب جنوداً، أو تحالف معهم بالهدايا والقوافل.'],
 ['🎯 المهام','تابع المهمة الخضراء في الشريط العلوي. كل مهمة تعطيك جائزة. حظاً موفقاً أيها الفرعون!']
];
function showTut(i){if(i>=TUT.length){closeModal();return}showModal('<h2>'+TUT[i][0]+'</h2><p>'+TUT[i][1]+'</p><div class="small">'+(i+1)+'/'+TUT.length+'</div><button onclick="showTut('+(i+1)+')">'+(i+1<TUT.length?'التالي':'ابدأ اللعب')+'</button><button onclick="closeModal()">تخطي</button>')}
const COACH=[
 {t:'اضغط تبويب «بناء» في الأسفل',sel:()=>'#tabs [data-t=build]',ok:()=>tab==='build'},
 {t:'اختر «مزرعة» من القائمة',sel:()=>'[data-b=farm]',ok:()=>sel==='farm'||countB('farm')>(S.coachBase||0)},
 {t:'المس خانة خضراء بجانب النهر لتبني المزرعة',sel:()=>null,ok:()=>countB('farm')>(S.coachBase||0),base:()=>countB('farm')},
 {t:'ممتاز! الآن اختر «بيت» وابنِه لزيادة السكان',sel:()=>'[data-b=house]',ok:()=>countB('house')>(S.coachBase||0),base:()=>countB('house')},
 {t:'افتح تبويب «أبحاث» وابدأ أول تقنية',sel:()=>'#tabs [data-t=tech]',ok:()=>tab==='tech'}
];
let coachHi=null,coachBn=null,coachLast=-2;
function coachTick(){
  if(!S||S.coach===undefined||S.coach<0)return;
  if(S.coach>=COACH.length){S.coach=-1;if(coachBn)coachBn.remove();if(coachHi)coachHi.remove();coachBn=coachHi=null;toast('🎓 انتهى الدليل. حظاً موفقاً أيها الفرعون!');return}
  if($('#modal').style.display==='flex'){if(coachBn)coachBn.style.display='none';if(coachHi)coachHi.style.display='none';return}
  const st=COACH[S.coach];
  if(S.coachBase===undefined&&st.base)S.coachBase=st.base();
  if(st.ok()){S.coach++;S.coachBase=undefined;coachLast=-2;sfx&&sfx('event');return}
  if(!coachBn){coachBn=document.createElement('div');coachBn.id='coachBn';coachBn.style.cssText='position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 140px);z-index:40;background:#2a1d10ee;color:#fff3d0;border:2px solid #c9a24b;border-radius:12px;padding:8px 12px;font-size:14px;text-align:center;pointer-events:none;box-shadow:0 4px 14px #0008';document.body.appendChild(coachBn);
    coachHi=document.createElement('div');coachHi.style.cssText='position:fixed;z-index:41;border:3px solid #ffd36b;border-radius:10px;pointer-events:none;box-shadow:0 0 14px #ffd36b';document.body.appendChild(coachHi);
    const sk=document.createElement('button');sk.textContent='تخطي';sk.style.cssText='pointer-events:auto;margin-top:4px;background:#c9a24b;border:0;border-radius:8px;padding:2px 10px;font-family:inherit;min-height:44px;min-width:44px';sk.onclick=()=>{S.coach=-1;coachBn.remove();coachHi.remove();coachBn=coachHi=null};coachBn.appendChild(document.createElement('div'));coachBn.sk=sk;coachBn.appendChild(sk)}
  coachBn.style.display='block';coachBn.firstChild.textContent='🎓 الخطوة '+(S.coach+1)+'/'+COACH.length+': '+st.t;
  const q=st.sel();const el=q?document.querySelector(q):null;
  if(el){const r=el.getBoundingClientRect();coachHi.style.display='block';coachHi.style.left=(r.left-3)+'px';coachHi.style.top=(r.top-3)+'px';coachHi.style.width=(r.width+6)+'px';coachHi.style.height=(r.height+6)+'px';coachHi.style.opacity=.55+.45*Math.sin(performance.now()/220)}else coachHi.style.display='none';
}
setInterval(()=>{try{coachTick()}catch(e){}},250);
const WONDERS=['pyramid','sphinx','lighthouse','greatlib','karnak','abusimbel'];
const CAMPS=[
 {id:'c1',i:'🌾',n:'نجاة القرية',d:'ابنِ قرية صغيرة على النيل وحافظ عليها حية وتنمو.',limit:240,seed:1101,setup:()=>{},
  tiers:[['سكان 30',()=>S.pop>=30],['سكان 45 وغذاء 150',()=>S.pop>=45&&S.res.food>=150],['سكان 60',()=>S.pop>=60]]},
 {id:'c2',i:'🛡️',n:'درع الدلتا',d:'الهكسوس يزحفون. صُدّ غاراتهم واحمِ مدينتك، ثم اسحقهم إن استطعت.',limit:360,seed:2202,
  setup:()=>{for(const k of ['irrigation','mining','writing','masonry','bronze'])S.techs[k]=true;S.army={spear:8,archer:4,chariot:0,guard:0};S.res.wood=200;S.res.stone=120;S.res.gold=120;S.raidIn=35;const h=nOf('hyksos');h.str=45;h.rel=10},
  tiers:[['سكان 25 في النهاية',()=>S.pop>=25],['صدّ غارتين',()=>(S.flags.repelled||0)>=2],['احتل الهكسوس',()=>nOf('hyksos').conquered]]},
 {id:'c3',i:'🐫',n:'ملتقى القوافل',d:'حوّل مدينتك إلى مركز تجارة تربط كل الجيران بالقوافل.',limit:300,seed:3303,
  setup:()=>{for(const k of ['irrigation','mining','writing','trade','masonry'])S.techs[k]=true;S.res.gold=300;S.res.wood=250;S.res.stone=120},
  tiers:[['قافلتان نشطتان',()=>Object.values(S.caravans).filter(v=>v>0).length>=2],['ذهب 600',()=>S.res.gold>=600],['3 قوافل وذهب 2500',()=>Object.values(S.caravans).filter(v=>v>0).length>=3&&S.res.gold>=2500]]},
 {id:'c4',i:'🔺',n:'سباق العجائب',d:'موارد وفيرة وزمن قصير: شيّد أكبر عدد من عجائب الدنيا.',limit:400,seed:4404,
  setup:()=>{for(const k of ['irrigation','mining','writing','masonry','trade','bronze','astronomy','architecture','sailing','medicine','engineering','metallurgy','admin','law','chariot','iron','warfare'])S.techs[k]=true;S.res.wood=3000;S.res.stone=5000;S.res.gold=3000;S.res.food=400;S.pop=24},
  tiers:[['عجيبة واحدة',()=>WONDERS.filter(b=>countB(b)>0).length>=1],['3 عجائب',()=>WONDERS.filter(b=>countB(b)>0).length>=3],['5 عجائب',()=>WONDERS.filter(b=>countB(b)>0).length>=5]]},
 {id:'c5',i:'👑',n:'الفرعون الأعظم',d:'عشرون شهراً لتبني إمبراطورية بأعلى نقاط ممكنة.',limit:600,seed:5505,setup:()=>{},
  tiers:[['نقاط 450',()=>S.score>=450],['نقاط 1000',()=>S.score>=1000],['نقاط 2000',()=>S.score>=2000]]}
];
function campBest(){try{return JSON.parse(safeLS.getItem('nile-camp')||'{}')}catch(e){return {}}}
function campStars(){const c=CAMPS.find(x=>x.id===S.camp.id);return c.tiers.filter(t=>t[1]()).length}
function campChip(){if(!S||!S.camp)return '';return '<span class="r" style="background:#5a3a8a">🎖️ '+(S.camp.done?'انتهت':S.day+'/'+S.camp.limit)+' '+'⭐'.repeat(campStars())+'</span>'}
function startCamp(id){const c=CAMPS.find(x=>x.id===id);closeModal();newGame(c.seed,1);S.coach=id==='c1'?undefined:-1;c.setup();S.camp={id,limit:c.limit,done:false};S.cityName=c.n;S.seenIntro=true;
  if(id==='c4'){S.flags.camp4=1}
  save();renderAll();showModal('<h2>'+c.i+' '+c.n+'</h2><p>'+c.d+'</p><p>الحد الزمني: <b>'+c.limit+' يوماً</b></p>'+c.tiers.map((t,i)=>'<div class="small">'+'⭐'.repeat(i+1)+' '+t[0]+'</div>').join('')+'<button onclick="closeModal()">ابدأ المهمة</button>')}
function showCamp(){const b=campBest();showModal('<h2>🎖️ الحملة</h2><p class="small">اختر مهمة. تبدأ لعبة جديدة (احفظ تقدمك الحالي أولاً).</p>'+CAMPS.map(c=>'<div class="card"><b>'+c.i+' '+c.n+'</b> <span class="small">'+('⭐'.repeat(b[c.id]||0)||'—')+'</span><div class="small">'+c.d+'</div><button onclick="startCamp(\''+c.id+'\')">ابدأ ('+c.limit+' يوم)</button></div>').join('')+'<button onclick="closeModal()">إغلاق</button>')}
function campCheck(){if(!S.camp||S.camp.done)return;const c=CAMPS.find(x=>x.id===S.camp.id);const st=campStars();
  if(S.day>=S.camp.limit||st===3){S.camp.done=true;S.camp.stars=st;S.speed=0;const b=campBest();if((b[c.id]||0)<st){b[c.id]=st;safeLS.setItem('nile-camp',JSON.stringify(b))}
   sfx&&sfx(st?'event':'alarm');
   showModal('<h2>'+(st?'🏆':'🏚️')+' '+c.n+'</h2><p>'+(st===3?'إنجاز كامل!':st?'أنجزت المهمة.':'لم تحقق الهدف الأول. حاول مرة أخرى.')+'</p><div style="font-size:34px;text-align:center">'+('⭐'.repeat(st)||'—')+'</div>'+c.tiers.map((t,i)=>'<div class="small">'+(t[1]()?'✅':'⬜')+' '+t[0]+'</div>').join('')+'<button onclick="shareCard()">📤 شارك بطاقة النتيجة</button><button onclick="showCamp()">الحملة</button><button onclick="closeModal()">متابعة اللعب</button>')}}
function makeCard(){const c=document.createElement('canvas');c.width=640;c.height=360;const g=c.getContext('2d');
  const gr=g.createLinearGradient(0,0,0,360);gr.addColorStop(0,'#3a2a6a');gr.addColorStop(.55,'#f0a860');gr.addColorStop(1,'#caa468');g.fillStyle=gr;g.fillRect(0,0,640,360);
  g.fillStyle='#fff3b0';g.beginPath();g.arc(520,110,36,0,7);g.fill();
  const pyr=(x,w,h,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(x,300);g.lineTo(x+w/2,300-h);g.lineTo(x+w,300);g.fill();g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.moveTo(x+w/2,300-h);g.lineTo(x+w,300);g.lineTo(x+w/2,300);g.fill()};pyr(330,170,110,'#d9b46a');pyr(460,120,75,'#cfa65e');
  g.fillStyle='#2f7fc4';g.fillRect(0,300,640,60);g.fillStyle='rgba(255,230,160,.4)';for(let i=0;i<8;i++)g.fillRect(380+i*10,306+i*3,40-i*3,2);
  g.fillStyle='rgba(20,12,6,.55)';g.fillRect(20,20,340,260);g.textAlign='right';g.direction='rtl';g.fillStyle='#ffe9a8';g.font='bold 30px sans-serif';g.fillText(S.cityName||'مدينتي',345,62);
  g.font='18px sans-serif';g.fillStyle='#fff';const rows=[['العصر',ERA[era()]],['اليوم',S.day],['السكان',Math.floor(S.pop)],['النقاط',S.score],['العجائب',WONDERS.filter(b=>countB(b)>0).length+'/6']];
  rows.forEach((r,i)=>{g.fillText(r[0]+': '+r[1],345,100+i*30)});
  if(S.camp){const cp=CAMPS.find(x=>x.id===S.camp.id);g.fillStyle='#ffd36b';g.font='bold 20px sans-serif';g.fillText(cp.n+' '+'★'.repeat(S.camp.stars!==undefined?S.camp.stars:campStars()),345,268)}
  g.textAlign='left';g.fillStyle='rgba(255,255,255,.9)';g.font='bold 16px sans-serif';g.fillText('حضارة النيل',24,344);return c}
function shareCard(){const c=makeCard();c.toBlob(async b=>{const f=new File([b],'nile-civ-card.png',{type:'image/png'});try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'حضارة النيل',text:'شاهد مدينتي في حضارة النيل!'});return}}catch(e){if(e&&e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='nile-civ-card.png';document.body.appendChild(a);a.click();a.remove();toast('📥 تم حفظ البطاقة')})}
function showCardPreview(){const c=makeCard();c.style.cssText='width:100%;border-radius:10px';showModal('<h2>📤 بطاقة النتيجة</h2><div id="cardwrap"></div><button onclick="shareCard()">شارك / احفظ الصورة</button><button onclick="closeModal()">إغلاق</button>');document.getElementById('cardwrap').appendChild(c)}
function showHelp(){showModal('<h2>🏺 حضارة النيل</h2><p>ابدأ بقرية صغيرة على ضفة النيل وابنِ حضارة عظيمة.</p><p>🌾 <b>الغذاء:</b> المزارع تنتج أكثر في موسم الحصاد وأقل وقت الفيضان. خزّن واحذر المجاعة.<br>🏠 <b>السكان:</b> يحتاجون بيوتاً. كل بيت يسكّن 6.<br>🔬 <b>الأبحاث:</b> تفتح مباني ووحدات وعصوراً جديدة.<br>⚔️ <b>الجيش:</b> الجيران يغيرون عليك. ابنِ ثكنة وأسواراً.<br>🐫 <b>التجارة:</b> قوافل تجلب ذهباً وتحسّن العلاقات.<br>🔺 <b>الهدف:</b> ابنِ الهرم الأكبر وأخضع جيرانك.</p><p class="small">اسحب الخريطة بإصبعك، وقرّب بإصبعين أو بعجلة الماوس.</p><button onclick="closeModal()">فهمت</button>')}
$('#spd').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.speed=+b.dataset.s;for(const x of $('#spd').children)x.classList.toggle('on',x===b)});
let cam={x:0,y:0,z:1},DPR=1,VW=0,VH=0;
function resize(){DPR=Math.min(window.devicePixelRatio||1,1.5);VW=innerWidth;VH=innerHeight;cv.width=VW*DPR;cv.height=VH*DPR;}
addEventListener('resize',resize);
function centerCam(x,y){cam.x=(x+.5)*T-VW/2/cam.z;cam.y=(y+.5)*T-VH/2/cam.z}
function s2t(px,py){return [Math.floor((px/cam.z+cam.x)/T),Math.floor((py/cam.z+cam.y)/T)]}
let roadsC=null,roadsT=0;
const FX=[];let terr=null,terrT=0,floodM=null,floodSeed=null;
function fxText(x,y,txt,col){FX.push({x:x*T+T/2,y:y*T+T/2,t:txt,c:col||'#ffd36b',a:0})}
function adjN(x,y,r,types){for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const nx=x+dx,ny=y+dy;if(inb(nx,ny)&&types.includes(S.tiles[idx(nx,ny)].t))return true}return false}
function draw(time){
  ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.fillStyle='#1b3a5a';ctx.fillRect(0,0,VW,VH);
  ctx.save();ctx.scale(cam.z,cam.z);ctx.translate(-cam.x,-cam.y);
  const x0=Math.max(0,Math.floor(cam.x/T)),y0=Math.max(0,Math.floor(cam.y/T)),x1=Math.min(W-1,Math.ceil((cam.x+VW/cam.z)/T)),y1=Math.min(H-1,Math.ceil((cam.y+VH/cam.z)/T));
  const phase=time/900;const veg=[];
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const t=S.tiles[idx(x,y)];
    const h=hv(x,y),px=x*T,py=y*T;
    ctx.fillStyle=TCOL[t.t];ctx.fillRect(px,py,T+.5,T+.5);
    ctx.fillStyle=(h&3)===0?'rgba(255,255,255,.05)':(h&3)===1?'rgba(0,0,0,.05)':'rgba(0,0,0,0)';ctx.fillRect(px,py,T+.5,T+.5);
    if(t.t<=1){
      const o=Math.sin(phase+x*.9+y*.5)*3;ctx.fillStyle='rgba(255,255,255,.14)';ctx.fillRect(px+6+o,py+10,T*.5,2);ctx.fillRect(px+3-o,py+22,T*.4,2);
      ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1.2;ctx.beginPath();for(let i=0;i<2;i++){const yy=py+8+i*14,ph2=phase*1.3+x*.7+i;ctx.moveTo(px,yy+Math.sin(ph2)*2);ctx.quadraticCurveTo(px+T*.5,yy+Math.sin(ph2+1.5)*3,px+T,yy+Math.sin(ph2+3)*2)}ctx.stroke();
      if(Math.sin(time/260+h%97)>.965){ctx.fillStyle='rgba(255,255,230,.9)';const gx=px+4+(h%24),gy=py+4+((h>>5)%24);ctx.fillRect(gx,gy,2,2);ctx.fillRect(gx-2,gy+.5,6,1);ctx.fillRect(gx+.5,gy-2,1,6)}
      for(const [dx,dy,ex,ey,ew,eh] of [[0,-1,0,0,T,4],[0,1,0,T-4,T,4],[-1,0,0,0,4,T],[1,0,T-4,0,4,T]]){const nx=x+dx,ny=y+dy;if(inb(nx,ny)&&S.tiles[idx(nx,ny)].t>1){ctx.fillStyle='rgba(235,245,255,'+(.22+Math.sin(phase*1.5+x+y)*.08)+')';ctx.fillRect(px+ex,py+ey,ew,eh)}}
    }
    else if(t.t===TILE.HILL){
      ctx.fillStyle='rgba(0,0,0,.14)';ctx.fillRect(px,py+T*.72,T,T*.28);
      const hh=T*(.62+(h%4)*.06);ctx.fillStyle='#8a7455';ctx.beginPath();ctx.moveTo(px+2,py+T-3);ctx.lineTo(px+T/2,py+T-3-hh);ctx.lineTo(px+T-2,py+T-3);ctx.fill();
      ctx.fillStyle='#b39c78';ctx.beginPath();ctx.moveTo(px+2,py+T-3);ctx.lineTo(px+T/2,py+T-3-hh);ctx.lineTo(px+T/2+2,py+T-3);ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.moveTo(px+T/2,py+T-3-hh);ctx.lineTo(px+T/2+4,py+T-3-hh+7);ctx.lineTo(px+T/2-3,py+T-3-hh+7);ctx.fill();
    }
    else if(t.t===TILE.DESERT){
      if(h%5===0){ctx.fillStyle='rgba(120,80,20,.22)';ctx.fillRect(px+8,py+14,10,3)}
      if(h%3===0){const g=ctx.createLinearGradient(px,py+T*.4,px,py+T);g.addColorStop(0,'rgba(255,240,190,.28)');g.addColorStop(1,'rgba(150,100,30,.28)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(px+T/2+((h>>3)%9)-4,py+T*.7,T*.42,T*.2,0,Math.PI,0);ctx.lineTo(px+T*.1,py+T*.7);ctx.fill();ctx.strokeStyle='rgba(150,100,30,.4)';ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(px+T/2+((h>>3)%9)-4,py+T*.7,T*.42,T*.2,0,Math.PI,0);ctx.stroke()}
      if(h%11===0&&!t.b&&!t.r){ctx.fillStyle='#8d8575';ctx.beginPath();ctx.ellipse(px+T*.5,py+T*.7,6,4,0,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.ellipse(px+T*.45,py+T*.66,3,2,0,0,7);ctx.fill()}
    }
    else if(t.t===TILE.GRASS||t.t===TILE.FERTILE){
      if(t.t===TILE.FERTILE){ctx.fillStyle='rgba(30,90,20,.18)';ctx.fillRect(px+3,py+T-8,T-6,2);ctx.fillRect(px+3,py+T-16,T-6,2)}
      if(!t.b&&!t.r){
        const nearR=adj(x,y,[1]);
        if(h%8===0)veg.push([0,px+T*.5,py+T*.85,h%7]);
        else if(nearR&&h%3===0)veg.push([1,px+T*.5,py+T*.9,h%5]);
        else if(h%6===1){ctx.fillStyle='rgba(30,70,20,.5)';ctx.fillRect(px+8,py+22,2,5);ctx.fillRect(px+13,py+20,2,6);ctx.fillRect(px+18,py+23,2,4);ctx.fillStyle=['#f4d03f','#e8e8e8','#e07aa0'][h%3];ctx.fillRect(px+12,py+19,3,3)}
      }
    }
    if(t.t>1){for(const [dx,dy,ex,ey,ew,eh] of [[0,-1,0,0,T,3],[0,1,0,T-3,T,3],[-1,0,0,0,3,T],[1,0,T-3,0,3,T]]){const nx=x+dx,ny=y+dy;if(inb(nx,ny)&&S.tiles[idx(nx,ny)].t<=1){ctx.fillStyle='rgba(60,40,10,.3)';ctx.fillRect(px+ex,py+ey,ew,eh);ctx.fillStyle='rgba(235,215,150,.35)';if(dx)ctx.fillRect(px+(dx<0?3:T-6),py,3,T);else ctx.fillRect(px,py+(dy<0?3:T-6),T,3)}}}
  }
  for(const v of veg){if(v[0]===0)drawPalm(ctx,v[1],v[2],time,v[3]);else drawReeds(ctx,v[1],v[2],time,v[3])}
  const sn=seasonIdx();
  if(!floodM||floodSeed!==S.seed){floodSeed=S.seed;floodM=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(adjN(x,y,2,[1]))floodM[idx(x,y)]=1}
  if(sn===0){const lvl=Math.sin(((S.day%120)/120)*Math.PI);const fl=.08+.34*lvl+Math.sin(time/700)*.03;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t=S.tiles[idx(x,y)];if(t.t===TILE.FERTILE&&floodM[idx(x,y)]){ctx.fillStyle='rgba(70,150,230,'+fl+')';ctx.fillRect(x*T,y*T,T,T);if(lvl>.25){ctx.strokeStyle='rgba(220,240,255,'+(.35*lvl)+')';ctx.lineWidth=1.2;const ph=(time/900+x*.7+y*.4)%1;ctx.beginPath();ctx.ellipse(x*T+T*.5,y*T+T*.55,4+ph*10,1.5+ph*3,0,0,7);ctx.stroke()}}}}
  else if(sn===2){ctx.fillStyle='rgba(240,200,60,.16)';for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t=S.tiles[idx(x,y)];if(t.t===TILE.FERTILE)ctx.fillRect(x*T,y*T,T,T)}}
  if(!roadsC||time-roadsT>900){roadsT=time;roadsC=[];const bs=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(S.tiles[idx(x,y)].b&&S.tiles[idx(x,y)].b!=='wall')bs.push([x,y]);
    for(let i=0;i<bs.length;i++){let best=-1,bd=99;for(let j=0;j<bs.length;j++){if(i===j)continue;const d=Math.abs(bs[i][0]-bs[j][0])+Math.abs(bs[i][1]-bs[j][1]);if(d<bd){bd=d;best=j}}if(best>=0&&bd<=6)roadsC.push([bs[i],bs[best]])}
    const cb=[S.cx,S.cy];for(const b of bs){if(Math.abs(b[0]-cb[0])+Math.abs(b[1]-cb[1])<=9)roadsC.push([b,cb])}}
  ctx.lineCap='round';ctx.lineJoin='round';
  for(const pass of [0,1]){ctx.strokeStyle=pass?'#c9a56a':'#8a6a3a';ctx.lineWidth=pass?5:8;ctx.beginPath();for(const [a,b] of roadsC){const ax=(a[0]+.5)*T,ay=(a[1]+.5)*T,bx=(b[0]+.5)*T,by=(b[1]+.5)*T;ctx.moveTo(ax,ay);ctx.lineTo(bx,ay);ctx.lineTo(bx,by)}ctx.stroke()}
  ctx.lineCap='butt';
  ctx.fillStyle='rgba(255,230,150,.10)';
  if(!terr||time-terrT>700){terr=new Uint8Array(W*H);terrT=time;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(S.tiles[idx(x,y)].b)for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const nx=x+dx,ny=y+dy;if(inb(nx,ny))terr[idx(nx,ny)]=1}}
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(terr[idx(x,y)]&&S.tiles[idx(x,y)].t>1)ctx.fillRect(x*T,y*T,T,T)}
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t=S.tiles[idx(x,y)];if(t.r&&!t.b){ctx.font='16px serif';ctx.fillText(t.r==='gold'?'💎':t.r==='cedar'?'🌲':'💧',x*T+T/2,y*T+T/2);ctx.fillStyle='rgba(255,255,255,'+(.15+Math.sin(time/400+x)*.1)+')';ctx.beginPath();ctx.arc(x*T+T/2,y*T+T/2,T*.42,0,7);ctx.fill()}else if(t.r&&t.b){ctx.fillStyle='#ffd36b';ctx.beginPath();ctx.arc(x*T+T-5,y*T+5,3,0,7);ctx.fill()}}
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const t=S.tiles[idx(x,y)];
    if(t.b){
      ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.ellipse(x*T+T/2+2,y*T+T-3,T*.4,T*.1,0,0,7);ctx.fill();
      const el=t.bt?time-t.bt:99999;
      if(el>=0&&el<1700){const f=el/1700;ctx.save();ctx.beginPath();ctx.rect(x*T,y*T+T*(1-f),T,T*f+1);ctx.clip();drawBuilding(ctx,t.b,x*T,y*T,t.lvl,time);ctx.restore();
        ctx.strokeStyle='#8a6a3a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x*T+3,y*T+T-2);ctx.lineTo(x*T+3,y*T+4);ctx.moveTo(x*T+T-3,y*T+T-2);ctx.lineTo(x*T+T-3,y*T+4);ctx.moveTo(x*T+3,y*T+T*.4);ctx.lineTo(x*T+T-3,y*T+T*.4);ctx.moveTo(x*T+3,y*T+T*.75);ctx.lineTo(x*T+T-3,y*T+T*.75);ctx.stroke();
        for(let q=0;q<4;q++){const k=((el/500+q*.27)%1);ctx.fillStyle='rgba(220,200,160,'+(.5*(1-k))+')';ctx.beginPath();ctx.arc(x*T+6+q*7+Math.sin(q+el/200)*3,y*T+T-4-k*18,2+k*3,0,7);ctx.fill()}
        drawWorker(ctx,'pick',x*T+T*.15,y*T+T-1,time,x+y)}
      else{drawBuilding(ctx,t.b,x*T,y*T,t.lvl,time);
        {const bx=x*T,by=y*T,sd=x*7+y*13;
        if(t.b==='workshop'){for(let k=0;k<4;k++){const ph=((time/1400)+k*.25+sd)%1;ctx.fillStyle='rgba(90,90,95,'+(.5*(1-ph))+')';ctx.beginPath();ctx.arc(bx+T*.72+Math.sin(ph*6+k)*3,by+T*.2-ph*T*.9,2.5+ph*5,0,7);ctx.fill()}const gl=.5+Math.sin(time/120+sd)*.5;ctx.fillStyle='rgba(255,150,40,'+(.35+gl*.4)+')';ctx.fillRect(bx+T*.2,by+T*.62,5,4)}
        else if(t.b==='market'){for(let k=0;k<3;k++){const px=bx+T*.5+Math.sin(time/900+k*2.1+sd)*T*.38,py=by+T*.9+Math.sin(k*1.7)*3;ctx.fillStyle=['#c0392b','#2980b9','#27ae60'][k];ctx.fillRect(px-2,py-7,4,7);ctx.fillStyle='#e0b080';ctx.beginPath();ctx.arc(px,py-9,2.2,0,7);ctx.fill()}}
        else if(t.b==='temple'){for(let k=0;k<3;k++){const ph=((time/2200)+k*.33+sd)%1;ctx.fillStyle='rgba(235,225,255,'+(.45*(1-ph))+')';ctx.beginPath();ctx.arc(bx+T*.5+Math.sin(ph*7+k*2)*4,by+T*.15-ph*T*.8,1.8+ph*3.5,0,7);ctx.fill()}}
        else if(t.b==='quarry'){const ph=(time/700+sd)%1;ctx.fillStyle='rgba(210,200,180,'+(.6*(1-ph))+')';for(let k=0;k<4;k++){ctx.beginPath();ctx.arc(bx+T*.3+k*5+ph*6,by+T*.75-ph*10-k%2*3,1.5+ph*2,0,7);ctx.fill()}}
        else if(t.b==='port'||t.b==='fishery'){for(let k=0;k<2;k++){const gx=bx+T*.5+Math.cos(time/1300+k*3+sd)*T*.9,gy=by+T*.1+Math.sin(time/1000+k*2)*T*.35;ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();const fl=Math.sin(time/110+k)*2;ctx.moveTo(gx-4,gy+fl);ctx.lineTo(gx,gy);ctx.lineTo(gx+4,gy+fl);ctx.stroke()}}
        else if(t.b==='library'||t.b==='school'||t.b==='greatlib'){const nt=typeof dayLight==='function'?0:0;ctx.fillStyle='rgba(255,230,140,'+(.35+Math.sin(time/700+sd)*.15)+')';ctx.fillRect(bx+T*.3,by+T*.55,4,5);ctx.fillRect(bx+T*.6,by+T*.55,4,5)}
        else if(t.b==='barracks'){const w=Math.sin(time/300+sd)*2;ctx.strokeStyle='#4a3018';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(bx+T*.85,by+T*.9);ctx.lineTo(bx+T*.85,by+T*.3);ctx.stroke();ctx.fillStyle='#b32';ctx.beginPath();ctx.moveTo(bx+T*.85,by+T*.3);ctx.lineTo(bx+T*.85+9+w,by+T*.38);ctx.lineTo(bx+T*.85,by+T*.46);ctx.fill()}
        else if(t.b==='farm'){const sw=Math.sin(time/500+sd)*3;ctx.fillStyle='#e0b080';ctx.beginPath();ctx.arc(bx+T*.3+sw,by+T*.6,2,0,7);ctx.fill();ctx.fillStyle='#8a6a3a';ctx.fillRect(bx+T*.3+sw-2,by+T*.6+2,4,5)}}
        if(t.b==='lighthouse'){const a=time/700;ctx.save();ctx.translate(x*T+T/2,y*T+7);ctx.globalCompositeOperation='lighter';for(const sgn of [1,-1]){const g=ctx.createLinearGradient(0,0,sgn*T*3*Math.cos(a),T*3*Math.sin(a)*.3);g.addColorStop(0,'rgba(255,240,150,.55)');g.addColorStop(1,'rgba(255,240,150,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(sgn*T*3*Math.cos(a)-4,T*3*Math.sin(a)*.3-5);ctx.lineTo(sgn*T*3*Math.cos(a)+4,T*3*Math.sin(a)*.3+5);ctx.fill()}ctx.restore()}
        else if(t.b==='pyramid'){const sp=Math.max(0,Math.sin(time/500));ctx.fillStyle='rgba(255,255,220,'+sp+')';const gx=x*T+T/2,gy=y*T+6;ctx.fillRect(gx-1,gy-5*sp,2,10*sp);ctx.fillRect(gx-5*sp,gy-1,10*sp,2)}
        else if(t.b==='karnak'||t.b==='sphinx'||t.b==='abusimbel'){for(const fx of [.2,.8]){const fl=Math.sin(time/90+fx*9)*1.5;ctx.fillStyle='#ff9d2e';ctx.beginPath();ctx.ellipse(x*T+T*fx,y*T+T-6,2.2,3.5+fl,0,0,7);ctx.fill();ctx.fillStyle='#ffe27a';ctx.beginPath();ctx.ellipse(x*T+T*fx,y*T+T-5.5,1,2,0,0,7);ctx.fill()}}
        if(S.pop>8&&seasonIdx()!==0||t.b==='lumber'||t.b==='quarry'){if(t.b==='farm'&&seasonIdx()!==0)drawWorker(ctx,'hoe',x*T+T*.5,y*T+T-1,time,x*3+y);else if(t.b==='lumber')drawWorker(ctx,'axe',x*T+T*.78,y*T+T-1,time,x+y*2);else if(t.b==='quarry')drawWorker(ctx,'pick',x*T+T*.2,y*T+T-1,time,x*2+y);else if(t.b==='fishery')drawWorker(ctx,'rod',x*T+T*.5,y*T+T-1,time,x+y)}}
    }
  }
  drawRing(ctx,time);wonderFx(ctx,time);
  drawBattle(ctx,time);
  for(const n of S.neigh){const d=NEIGH_DEF.find(q=>q.id===n.id);drawCity(ctx,d.x*T+T/2,d.y*T+T/2,{nubia:'#c07a2c',hyksos:'#8a2a9a',libya:'#2a8a9a'}[n.id]||'#b33',n.conquered,time,d.x);ctx.font='bold 13px serif';ctx.textAlign='center';ctx.font='bold 11px sans-serif';ctx.fillStyle='#fff';ctx.strokeStyle='#000';ctx.lineWidth=3;ctx.strokeText(d.n,d.x*T+T/2,d.y*T-T*1.1);ctx.fillText(d.n,d.x*T+T/2,d.y*T-T*1.1)}
  ctx.font=Math.floor(T*.9)+'px serif';ctx.fillText('🌊',(W/2)*T,1.5*T);
  for(const n of S.neigh){if(S.caravans[n.id]>0){const d=NEIGH_DEF.find(q=>q.id===n.id);ctx.strokeStyle='rgba(255,220,120,.6)';ctx.setLineDash([6,6]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo((S.cx+.5)*T,(S.cy+.5)*T);ctx.lineTo((d.x+.5)*T,(d.y+.5)*T);ctx.stroke();ctx.setLineDash([]);const u=(time/9000+d.x*.01)%1;drawCaravan(ctx,(S.cx+.5)*T,(S.cy+.5)*T,(d.x+.5)*T,(d.y+.5)*T,time,u,{nubia:'#c07a2c',hyksos:'#8a2a9a',libya:'#2a8a9a'}[n.id]||'#b33',Math.min(4,1+S.caravans[n.id]));}}
  const ns=1+countB('port')*2;
  for(let i=0;i<Math.min(ns,12);i++){
    const cxr=W/2;const yy=((time/(2600+i*400)+i*.23)%1)*(H-6)+4;const xx=cxr+Math.sin(yy*.19+((S.seed||1)%6))*5+Math.sin(yy*.07)*3+((i%2)?.3:-.3);
    if(S.tiles[idx(Math.min(W-1,Math.max(0,Math.round(xx))),Math.min(H-1,Math.floor(yy)))].t>1)continue;
    ctx.fillStyle='#7b4a22';ctx.beginPath();ctx.moveTo(xx*T+T/2-9,yy*T+T/2+3);ctx.lineTo(xx*T+T/2+9,yy*T+T/2+3);ctx.lineTo(xx*T+T/2+6,yy*T+T/2+8);ctx.lineTo(xx*T+T/2-6,yy*T+T/2+8);ctx.fill();ctx.fillStyle='#f5efe0';ctx.beginPath();ctx.moveTo(xx*T+T/2,yy*T+T/2-9);ctx.lineTo(xx*T+T/2+8,yy*T+T/2+2);ctx.lineTo(xx*T+T/2,yy*T+T/2+2);ctx.fill();
  }
  {const home=(()=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(S.tiles[idx(x,y)].b==='barracks')return [x,y];return [S.cx,S.cy]})();
   const list=[];for(const u of ['guard','chariot','archer','spear'])for(let i=0;i<Math.min(S.army[u]||0,5);i++)list.push(u);
   list.slice(0,14).forEach((u,i)=>{const row=Math.floor(i/5),col=i%5;const px=(home[0]+.5)*T+(col-2)*19+Math.sin(time/1400+i)*5,py=(home[1]+1.15)*T+row*16;drawSoldier(ctx,u,px,py,time,i,1.35)})}
  const bl=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t=S.tiles[idx(x,y)];if(t.b&&t.b!=='wall')bl.push([x,y])}
  const nv=Math.min(bl.length,Math.floor(S.pop/6));
  for(let i=0;i<nv;i++){
    const a=bl[(i*7)%bl.length],b=bl[(i*13+5)%bl.length];
    const p=((time/(4000+i%5*900)+i*.37)%2);const u=p<1?p:2-p;
    const vx=(a[0]+.5+(b[0]-a[0])*u)*T,vy=(a[1]+.5+(b[1]-a[1])*u)*T+Math.sin(time/120+i)*1.5;
    ctx.fillStyle='#f3d9a4';ctx.beginPath();ctx.arc(vx,vy-3,2.5,0,7);ctx.fill();ctx.fillStyle=['#c0392b','#2c3e50','#f1c40f','#ecf0f1'][i%4];ctx.fillRect(vx-2,vy-1,4,6);
  }
  if(S.storm&&S.day<S.storm){const bx=((time/12)%(VW+400))-200;const g=ctx.createLinearGradient(bx-200,0,bx+200,0);g.addColorStop(0,'rgba(190,140,60,0)');g.addColorStop(.5,'rgba(190,140,60,.45)');g.addColorStop(1,'rgba(190,140,60,0)');ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle=g;ctx.fillRect(bx-200,0,400,VH);
    ctx.fillStyle='rgba(200,150,70,.22)';ctx.fillRect(0,0,VW,VH);ctx.fillStyle='rgba(235,200,130,.55)';for(let i=0;i<70;i++){const px=((i*97+time*(.35+i%5*.12))%(VW+60))-30,py=(i*53+Math.sin(time/500+i)*14)%VH;ctx.fillRect(px,py,10+i%4*6,1.5)}ctx.restore()}
  for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.a+=1;ctx.globalAlpha=Math.max(0,1-f.a/50);ctx.fillStyle=f.c;ctx.font='bold 14px sans-serif';ctx.strokeStyle='#000';ctx.lineWidth=3;ctx.strokeText(f.t,f.x,f.y-f.a*.6);ctx.fillText(f.t,f.x,f.y-f.a*.6);ctx.globalAlpha=1;if(f.a>50)FX.splice(i,1)}
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t=S.tiles[idx(x,y)];if(t.b==='house'||t.b==='barracks'){const k=((time/40+x*17+y*29)%60)/60;ctx.fillStyle='rgba(220,220,220,'+(0.4*(1-k))+')';ctx.beginPath();ctx.arc(x*T+T*.7+Math.sin(k*6+x)*2,y*T+T*.25-k*14,2+k*3,0,7);ctx.fill()}}
  try{drawFest(time)}catch(e){}
  try{drawFleet(time)}catch(e){}
  if(selTile){const [sx,sy]=selTile;ctx.strokeStyle='#ffd36b';ctx.lineWidth=3;ctx.strokeRect(sx*T+1,sy*T+1,T-2,T-2)}
  if(sel&&hover){const [hx,hy]=hover;if(inb(hx,hy)){const ok=!whyNot(sel,hx,hy);ctx.fillStyle=ok?'rgba(80,255,80,.35)':'rgba(255,60,60,.35)';ctx.fillRect(hx*T,hy*T,T,T)}}
  ctx.restore();
  {const sn2=seasonIdx();
   if(sn2===0&&(Math.floor(S.day/9)%3===1)){ctx.strokeStyle='rgba(190,215,255,.45)';ctx.lineWidth=1.2;ctx.beginPath();for(let i=0;i<70;i++){const rx=((i*97+time*.35)%(VW+60))-30,ry=((i*53+time*.9)%(VH+40))-20;ctx.moveTo(rx,ry);ctx.lineTo(rx-4,ry+12)}ctx.stroke();ctx.fillStyle='rgba(60,80,120,.12)';ctx.fillRect(0,0,VW,VH)}
   else if(sn2===2){ctx.fillStyle='rgba(255,225,140,.55)';for(let i=0;i<26;i++){const rx=((i*131+time*.02*(1+i%3))%(VW+20))-10,ry=(i*71+Math.sin(time/900+i)*14)%VH;ctx.fillRect(rx,ry,2,2)}}
   else if(sn2===1&&(Math.floor(S.day/11)%4===2)){ctx.fillStyle='rgba(235,235,235,.10)';ctx.fillRect(0,0,VW,VH)}}
  try{drawStorm(ctx,VW,VH,time)}catch(e){}
  const dn=((S.day+(time/1000*S.speed||0))%16)/16;const dark=Math.max(0,Math.sin(dn*Math.PI*2)*-.4);
  if(dark>0){ctx.fillStyle='rgba(10,10,50,'+dark+')';ctx.fillRect(0,0,VW,VH);
    if(dark>.08){const k=Math.min(1,dark/.3);for(let i=0;i<45;i++){const sx=(i*149)%VW,sy=(i*83)%(VH*.45);ctx.fillStyle='rgba(255,255,230,'+(k*(.4+.5*Math.abs(Math.sin(time/600+i))))+')';ctx.fillRect(sx,sy,i%5===0?2.2:1.4,i%5===0?2.2:1.4)}
      ctx.fillStyle='rgba(245,245,225,'+k+')';ctx.beginPath();ctx.arc(VW-50,150,15,0,7);ctx.fill();ctx.fillStyle='rgba(20,20,60,'+(k*.9)+')';ctx.beginPath();ctx.arc(VW-44,146,13,0,7);ctx.fill()}
    ctx.save();ctx.scale(cam.z,cam.z);ctx.translate(-cam.x,-cam.y);ctx.globalCompositeOperation='lighter';
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t=S.tiles[idx(x,y)];if(t.b&&t.b!=='wall'&&t.b!=='farm'){const g=ctx.createRadialGradient(x*T+T/2,y*T+T/2,2,x*T+T/2,y*T+T/2,T*.9);g.addColorStop(0,'rgba(255,170,60,'+(dark*2.2*(.85+.15*Math.sin(time/130+x*5+y*3)))+')');g.addColorStop(1,'rgba(255,170,60,0)');ctx.fillStyle=g;ctx.fillRect(x*T-T,y*T-T,T*3,T*3);ctx.fillStyle='rgba(255,230,120,'+Math.min(1,dark*3)+')';ctx.fillRect(x*T+T*.28,y*T+T*.5,4,5);ctx.fillRect(x*T+T*.62,y*T+T*.5,4,5)}}
    ctx.restore()}
}
let hover=null,last=0,acc=0;
document.addEventListener('DOMContentLoaded',()=>{});
function miniTap(e){const r=e.target.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;centerCam(x,y);clampCam();e.stopPropagation()}
function mini(){const mc=document.getElementById('mm');if(!mc)return;const m=mc.getContext('2d');const fr=14+era()*3;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=S.tiles[idx(x,y)];m.fillStyle=t.b?'#fff':TCOL[t.t];m.fillRect(x*2,y*2,2,2);if(Math.hypot(x-S.cx,y-S.cy)>fr&&!t.b){m.fillStyle='rgba(15,10,5,.55)';m.fillRect(x*2,y*2,2,2)}}
 for(const n of S.neigh){const d=NEIGH_DEF.find(q=>q.id===n.id);m.fillStyle=n.conquered?'#6fcf6f':n.ally?'#6fb6ff':'#ff5a4a';m.beginPath();m.arc(d.x*2+1,d.y*2+1,3,0,7);m.fill();m.strokeStyle='#000';m.lineWidth=.8;m.stroke()}
 m.strokeStyle='#ffd36b';m.lineWidth=1;m.strokeRect(cam.x/T*2,cam.y/T*2,VW/cam.z/T*2,VH/cam.z/T*2)}
function loop(t){
  const dt=Math.min(.25,(t-last)/1000||0);last=t;
  if(S.speed>0){acc+=dt*S.speed;while(acc>=1){acc-=1;tick();}}
  draw(t);if(!loop._m||t-loop._m>500){loop._m=t;mini()}
  if(!loop._n||t-loop._n>400){loop._n=t;renderTop();if(tab==='tech'||tab==='army'||tab==='trade')renderPanelLight()}
  requestAnimationFrame(loop);
}
let _lastPanelKey='';
function renderPanelLight(){const k=tab+Math.floor(S.day/5)+S.research;if(k!==_lastPanelKey&&!panel.matches(':active')){_lastPanelKey=k;renderPanel()}}
const pts=new Map();let drag=null,pinch=null,moved=0;
cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===1){drag={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y};moved=0}else if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),z:cam.z};drag=null}});
cv.addEventListener('pointermove',e=>{
  if(!pts.has(e.pointerId)){hover=s2t(e.clientX,e.clientY);return}
  pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pts.size===2&&pinch){const [a,b]=[...pts.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);setZoom(pinch.z*d/pinch.d,(a[0]+b[0])/2,(a[1]+b[1])/2);moved=99}
  else if(drag&&pts.size===1){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));if(moved>8){cam.x=drag.cx-dx/cam.z;cam.y=drag.cy-dy/cam.z;clampCam()}}
  hover=s2t(e.clientX,e.clientY);
});
function endP(e){const was=pts.size;pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(was===1&&moved<=8&&drag){onTap(e.clientX,e.clientY)}if(pts.size===0)drag=null}
cv.addEventListener('pointerup',endP);cv.addEventListener('pointercancel',e=>{pts.delete(e.pointerId);pinch=null;drag=null});
cv.addEventListener('wheel',e=>{e.preventDefault();setZoom(cam.z*(e.deltaY<0?1.12:.89),e.clientX,e.clientY)},{passive:false});
function setZoom(z,px,py){z=Math.max(.45,Math.min(2.6,z));const [wx,wy]=[px/cam.z+cam.x,py/cam.z+cam.y];cam.z=z;cam.x=wx-px/z;cam.y=wy-py/z;clampCam()}
function clampCam(){const mx=W*T-VW/cam.z+T*2,my=H*T-VH/cam.z+T*2;cam.x=Math.max(-T*2,Math.min(mx,cam.x));cam.y=Math.max(-T*2,Math.min(my,cam.y))}
function onTap(px,py){
  const [x,y]=s2t(px,py);if(!inb(x,y))return;
  hover=[x,y];
  if(sel){if(doBuild(sel,x,y)){renderTop();} selTile=null;hideInfo();return}
  selTile=[x,y];showTileInfo(x,y);
}
function hideInfo(){$('#info').style.display='none'}
function showTileInfo(x,y){
  const t=S.tiles[idx(x,y)],i=$('#info');
  let h='<b>'+TNAME[t.t]+'</b>';
  if(t.b){const d=BUILD[t.b];h+='<br>'+d.i+' '+d.n+(t.lvl?' ★'+t.lvl:'');const lv2=1+t.lvl*.5,wr2=workerRatio();const PR={farm:['غذاء',2.5],lumber:['خشب',2.2],quarry:['حجر',2],market:['ذهب',1.4],library:['علوم',1.5],temple:['ثقافة',1.2],school:['علوم',2.2],port:['ذهب',1.8],fishery:['غذاء',2.3],workshop:['ذهب',1.1]}[t.b];
    if(PR)h+='<br><span class="small">الإنتاج: ~'+(PR[1]*lv2*wr2).toFixed(1)+' '+PR[0]+' يومياً</span>';
    h+='<br><span class="small">'+d.d+(d.jobs?' | وظائف: '+d.jobs:'')+' | كفاءة العمال: '+Math.floor(workerRatio()*100)+'%</span>';
    h+='<br><button onclick="up('+x+','+y+')" style="margin-top:4px">⬆️ تطوير</button> <button onclick="dem('+x+','+y+')">🗑️ هدم</button>'}
  else h+='<br><span class="small">فارغة'+(t.t===TILE.FERTILE?' (ممتازة للمزارع)':t.t===TILE.HILL?' (مناسبة للمحجر)':'')+'</span>';
  i.innerHTML=h;i.style.display='block';
}
function up(x,y){doUpgrade(x,y);showTileInfo(x,y);renderTop()}
function dem(x,y){doDemolish(x,y);hideInfo();selTile=null;renderTop()}
function renderAll(){renderTop();renderPanel();centerCam(S.cx,S.cy)}
let SPLASH_OK=true;
function showSplash(force){
  if(!force&&(navigator.webdriver||SPLASH_OK===false))return;
  const d=document.createElement('div');d.id='splash';d.style.cssText='position:fixed;inset:0;z-index:50;background:#1b0f2e;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;transition:opacity .6s';
  const c=document.createElement('canvas');c.style.cssText='position:absolute;inset:0;width:100%;height:100%';d.appendChild(c);
  d.insertAdjacentHTML('beforeend','<div style="position:relative;text-align:center;padding:0 20px 8vh;color:#fff3d0;font-family:inherit"><div style="font-size:46px;font-weight:bold;text-shadow:0 3px 12px #000;letter-spacing:1px">حضارة النيل</div><div style="font-size:15px;opacity:.9;margin:6px 0 18px;text-shadow:0 2px 6px #000">من قرية على ضفة النيل إلى إمبراطورية</div><button id="splashGo" style="font-size:20px;padding:12px 34px;border-radius:14px;border:2px solid #ffd36b;background:linear-gradient(#e0a93a,#b97d1a);color:#2a1a05;font-weight:bold;cursor:pointer">ابدأ الرحلة</button></div>');
  document.body.appendChild(d);
  const W2=c.width=innerWidth*Math.min(2,devicePixelRatio||1),H2=c.height=innerHeight*Math.min(2,devicePixelRatio||1),g=c.getContext('2d');
  let raf;const t0=performance.now();
  function frame(){const t=(performance.now()-t0)/1000;
    const sk=g.createLinearGradient(0,0,0,H2*.62);sk.addColorStop(0,'#2a1650');sk.addColorStop(.45,'#b0476a');sk.addColorStop(.8,'#f59a4a');sk.addColorStop(1,'#ffd78a');g.fillStyle=sk;g.fillRect(0,0,W2,H2);
    g.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<40;i++){const sx=(i*137.5)%W2,sy=(i*71)%(H2*.3);g.globalAlpha=.3+.5*Math.abs(Math.sin(t*1.5+i));g.fillRect(sx,sy,2,2)}g.globalAlpha=1;
    const sunY=H2*.5+Math.sin(t*.3)*6,sr=W2*.13;const sg=g.createRadialGradient(W2*.5,sunY,sr*.2,W2*.5,sunY,sr*2.2);sg.addColorStop(0,'rgba(255,240,180,1)');sg.addColorStop(.35,'rgba(255,200,110,.7)');sg.addColorStop(1,'rgba(255,150,80,0)');g.fillStyle=sg;g.fillRect(0,0,W2,H2);g.fillStyle='#fff1b8';g.beginPath();g.arc(W2*.5,sunY,sr*.6,0,7);g.fill();
    const hy=H2*.62;
    for(const [px,pw,ph,col] of [[.2,.28,.22,'#8d5a3c'],[.52,.38,.3,'#a46a42'],[.8,.22,.16,'#7a4a34']]){const cx=W2*px,w=W2*pw,h=H2*ph;g.fillStyle=col;g.beginPath();g.moveTo(cx-w/2,hy);g.lineTo(cx,hy-h);g.lineTo(cx+w/2,hy);g.fill();g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.moveTo(cx,hy-h);g.lineTo(cx+w/2,hy);g.lineTo(cx+w*.05,hy);g.fill();g.fillStyle='rgba(255,220,150,.25)';g.beginPath();g.moveTo(cx-w/2,hy);g.lineTo(cx,hy-h);g.lineTo(cx-w*.05,hy);g.fill()}
    const wg=g.createLinearGradient(0,hy,0,H2);wg.addColorStop(0,'#e8a060');wg.addColorStop(.25,'#3a5f9a');wg.addColorStop(1,'#14284a');g.fillStyle=wg;g.fillRect(0,hy,W2,H2-hy);
    for(let i=0;i<26;i++){const yy=hy+8+i*i*(H2-hy)/700+i*4,ww=sr*(1.4-i*.045)*(.8+Math.sin(t*2+i)*.2);g.fillStyle='rgba(255,225,150,'+Math.max(0,.55-i*.02)+')';g.fillRect(W2*.5-ww/2+Math.sin(t*1.6+i*.7)*8,yy,Math.max(4,ww),3)}
    g.fillStyle='#10200f';for(const [px,hh] of [[.07,.2],[.93,.17]]){const x=W2*px,y=hy+4;g.strokeStyle='#10200f';g.lineWidth=5;g.beginPath();g.moveTo(x,y+H2*.1);g.quadraticCurveTo(x+4,y-H2*hh*.4,x+Math.sin(t)*3,y-H2*hh);g.stroke();for(let a=-3;a<=3;a++){g.beginPath();g.moveTo(x+Math.sin(t)*3,y-H2*hh);g.quadraticCurveTo(x+a*W2*.03,y-H2*hh-H2*.04,x+a*W2*.055,y-H2*hh+H2*.03+Math.abs(a)*4);g.stroke()}}
    g.fillStyle='#2a1608';const bx=((t*18)%(W2+200))-100;g.beginPath();g.moveTo(bx-30,hy+H2*.12);g.lineTo(bx+30,hy+H2*.12);g.lineTo(bx+20,hy+H2*.145);g.lineTo(bx-20,hy+H2*.145);g.fill();g.fillStyle='#f4e4c0';g.beginPath();g.moveTo(bx,hy+H2*.12);g.lineTo(bx,hy+H2*.06);g.lineTo(bx+22,hy+H2*.115);g.fill();
    raf=requestAnimationFrame(frame)}
  frame();
  document.getElementById('splashGo').onclick=()=>{cancelAnimationFrame(raf);d.style.opacity=0;setTimeout(()=>d.remove(),650);startMusic();sfx('win')};
}
function init(){
  resize();if(fontScale!==100){document.getElementById('panel').style.fontSize=(fontScale/100)+'em'}
  document.getElementById('mm').addEventListener('pointerdown',e=>{miniTap(e);e.preventDefault()});
  if(!load()){newGame()}
  if(S.lastEra===undefined)S.lastEra=era();
  cam.z=VW<600?1:1.1;
  renderAll();
  for(const x of $('#spd').children)x.classList.toggle('on',+x.dataset.s===S.speed);
  setInterval(save,8000);
  SPLASH_OK=!S.seenIntro;showSplash(/[?&]splash=1/.test(location.search));
  if(!S.seenIntro){S.seenIntro=true;showTut(0)}
  requestAnimationFrame(loop);
}
window.__civ={showDecree,decPick,decReady,decTick,DECREES,stormTick,shelterStorm,showStorm,scStart,scFlip,scFinish,litLv,getSC:()=>SC,scribeTick,showTomb,tombBuy,tombTrap,tombTick,tombSum,tLv,showExped,exStart,exPick,exAbort,getEX:()=>EX,showMarket,mkBuy,mkSell,mkTick,mkInit,MKG,nvStart,nvFire,nvStep,nvFinish,getNV:()=>NV,showSpy,trainSpy,sendSpy,spyTick,spyChance,rhStart,rhTap,rhStep,rhFinish,getRH:()=>RH,osStart,osStop,virtue,osFinish,getOS:()=>OS,showTrade,buyRoute,tradeTick,tradeIncome,trLv,TR,revoltTick,buyGarr,calmProv,unrest,garr,showHosp,buildHosp,quarantine,plagueTick,plgCut,planBattle,pickForm,stanceOf,beats,doAttack0,attackProv0,showMedals,ACH,showPyr,buildPyr,showFaith,chooseGod,doRitual,godMul,faithTick,GODS,showEgypt,attackProv,provCan,provBonus,PROV,showFleet,buyShip,fleetTick,riverPath,showGen,genXp,genLose,genTick,showTechMap,chainTick,chainPick,showChain,CHAINS,sceneURL,showRuler,crown,dynTick,ensureRuler,TRAITS,get S(){return S},tick,doBuild,doTrain,doResearch,doCaravan,doAttack,doEnvoy,doDeal,doPact,doSpy,doAlly,doGift,doTribute,newGame,rates,housing,defense,canPlace,save,load,renderAll,setTab(t){tab=t;renderPanel()},setSel(b){sel=b;renderPanel()}};
document.addEventListener('keydown',e=>{
  if(!S||e.ctrlKey||e.metaKey||e.altKey)return;const tg=e.target&&e.target.tagName;if(tg==='INPUT'||tg==='TEXTAREA')return;
  const modalOpen=$('#modal').style.display==='flex';
  if(e.key==='Escape'){if(modalOpen&&!$('#mbox').querySelector('[onclick*="histPick"]'))closeModal();else if(!modalOpen){tab=null;renderPanel(true)}return}
  if(modalOpen)return;
  const spd=n=>{S.speed=n;for(const x of $('#spd').children)x.classList.toggle('on',+x.dataset.s===S.speed)};
  const k=e.key.toLowerCase(),pan=T*1.2/cam.z*1.5;
  if(k===' '){spd(S.speed?0:1);e.preventDefault()}
  else if(k==='1')spd(1);else if(k==='2')spd(3);else if(k==='3')spd(8);else if(k==='0')spd(0);
  else if(k==='arrowleft'||k==='a'){cam.x-=pan;clampCam()}else if(k==='arrowright'||k==='d'){cam.x+=pan;clampCam()}
  else if(k==='arrowup'||k==='w'){cam.y-=pan;clampCam();e.preventDefault()}else if(k==='arrowdown'||k==='s'){cam.y+=pan;clampCam();e.preventDefault()}
  else if(k==='+'||k==='='){setZoom(cam.z*1.15,VW/2,VH/2)}else if(k==='-'){setZoom(cam.z/1.15,VW/2,VH/2)}
  else{const m={b:'build',t:'tech',r:'tech',j:'army',n:'trade',p:'pol',l:'log',m:'menu'}[k];if(m){tab=(tab===m)?null:m;renderPanel(true)}}
});
init();
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.speed>0){S._rs=S.speed;S.speed=0}else if(!document.hidden&&S._rs){S.speed=S._rs;S._rs=0}});
