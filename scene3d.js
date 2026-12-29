/* حضارة النيل — خريطة 3D حقيقية Three.js + أصول CC0 (../shared3d) من بيانات S.tiles الحقيقية:
   نهر متموج، أرض خصبة، صحراء، تلال، ومبانٍ مجسمة فوق خلاياها. الكاميرا تتبع مركز اللعبة S.cx/S.cy.
   المباني على خلايا البناء فقط، والناس/القوافل في المفتوح — لا شخصية تحت مبنى. */
(function(){'use strict';if(!window.THREE)return;
var KEY='nileCiv3D',on=localStorage.getItem(KEY)!=='0';
var cv2=document.getElementById('cv');
var btn=document.createElement('button');btn.id='btn3d';btn.textContent='🧊 3D';
btn.style.cssText='position:fixed;z-index:99990;top:calc(96px + env(safe-area-inset-top));inset-inline-start:10px;min-width:56px;min-height:44px;border-radius:14px;border:2px solid rgba(255,255,255,.5);background:rgba(42,29,16,.88);color:#ffd36b;font-weight:900;font-size:15px;padding:6px 10px';
document.body.appendChild(btn);
var renderer,scene,camera,world=null,worldKey='',frames=0,t0=performance.now(),waterMats=[],boats=[],people=[];
var W=44,H=44;
function mat(c,r){return new THREE.MeshStandardMaterial({color:c,roughness:r==null?.85:r,metalness:.05})}
function box(w,h,d,c,x,y,z,p){var o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==='object'?c:mat(c));o.position.set(x||0,y||0,z||0);o.castShadow=true;o.receiveShadow=true;(p||scene).add(o);return o}
function hash(x,y){var n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)}
function building(kind,x,z,lvl){
 var g=new THREE.Group();g.position.set(x,0,z);var s=1+(lvl||0)*.18;
 var plaster=window.Shared3D?Shared3D.mat('plaster',0xf2e2c4,1,1):mat(0xe8d9b8);
 var wood=window.Shared3D?Shared3D.mat('wood',0xffffff,1,1):mat(0x8a5a2e);
 if(kind==='pyramid'||kind==='wonder'){var p=new THREE.Mesh(new THREE.ConeGeometry(1.15,1.5,4),window.Shared3D?Shared3D.mat('sand',0xf0d9a0,2,2):mat(0xe6c98a));p.rotation.y=Math.PI/4;p.position.y=.75;p.castShadow=true;g.add(p)}
 else if(kind==='temple'||kind==='shrine'){box(.9,.16,.9,plaster,0,.08,0,g);[-.32,.32].forEach(function(dx){[-.32,.32].forEach(function(dz){var c=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,.85,10),plaster);c.position.set(dx,.58,dz);c.castShadow=true;g.add(c)})});box(1,.14,1,0xc9a24b,0,1.08,0,g)}
 else if(kind==='farm'||kind==='field'){box(.92,.07,.92,0x7ab648,0,.04,0,g);for(var i=0;i<4;i++)box(.9,.05,.1,0x5a8f36,0,.1,-.33+i*.22,g)}
 else if(kind==='granary'||kind==='store'){var silo=new THREE.Mesh(new THREE.CylinderGeometry(.34,.38,.95,12),plaster);silo.position.y=.48;silo.castShadow=true;g.add(silo);var cap=new THREE.Mesh(new THREE.ConeGeometry(.42,.34,12),wood);cap.position.y=1.12;g.add(cap)}
 else if(kind==='barracks'||kind==='fort'||kind==='wall'){box(.9,.75,.9,window.Shared3D?Shared3D.mat('brick',0xd8b490,1,1):mat(0xb98a5a),0,.38,0,g);box(.98,.14,.98,0x8a5a2e,0,.83,0,g);box(.08,.7,.08,0x5a3a1e,0,1.2,0,g);box(.42,.24,.03,0xc0392b,.22,1.42,0,g)}
 else{box(.72,.55,.72,plaster,0,.28,0,g);var roof=new THREE.Mesh(new THREE.ConeGeometry(.62,.4,4),window.Shared3D?Shared3D.mat('roof',0xe8c9a0,1,1):mat(0xa86a3a));roof.rotation.y=Math.PI/4;roof.position.y=.76;roof.castShadow=true;g.add(roof);box(.2,.34,.04,0x4a2e16,0,.2,.37,g)}
 g.scale.setScalar(s);world.add(g);return g}
function buildWorld(S){
 if(world)scene.remove(world);world=new THREE.Group();scene.add(world);waterMats=[];boats=[];people=[];
 var sand=window.Shared3D?Shared3D.mat('sand',0xf4e3b2,30,30):mat(0xd9b86a);
 var grass=window.Shared3D?Shared3D.mat('grass',0xbfe3a0,30,30):mat(0x6aa84f);
 var rock=window.Shared3D?Shared3D.mat('rock',0xe8d8b8,2,2):mat(0x9a8466);
 var base=new THREE.Mesh(new THREE.PlaneGeometry(W+30,H+30),sand);base.rotation.x=-Math.PI/2;base.position.set(W/2,-.12,H/2);base.receiveShadow=true;world.add(base);
 if(!S||!S.tiles)return;
 var riverCells=[];
 for(var y=0;y<H;y++)for(var x=0;x<W;x++){
  var cell=S.tiles[y*W+x];if(!cell)continue;var t=cell.t;
  if(t===0||t===1){var wm=new THREE.MeshStandardMaterial({color:t===0?0x1d5f8f:0x2a86c4,roughness:.15,metalness:.35,transparent:true,opacity:.94});
    var wmesh=box(1.02,.1,1.02,wm,x,-.02,y,world);wmesh.castShadow=false;waterMats.push(wm);if(t===1)riverCells.push([x,y])}
  else if(t===2||t===5){box(1.02,.12,1.02,grass,x,.0,y,world)}
  else if(t===4){var hill=new THREE.Mesh(new THREE.ConeGeometry(.7,.55+hash(x,y)*.45,7),rock);hill.position.set(x,.4,y);hill.castShadow=true;hill.receiveShadow=true;world.add(hill)}
  else{box(1.02,.06,1.02,sand,x,-.02,y,world)}
  if(cell.b)building(String(cell.b),x,y,cell.lvl);
  else if((t===2||t===5)&&hash(x*3,y*7)>.86&&window.Shared3D){
    (function(xx,zz){Shared3D.model('palm',function(g){g.position.set(xx,0,zz);g.scale.setScalar(.85);world.add(g)})})(x,y)}
  else if(t===3&&hash(x*5,y*3)>.93&&window.Shared3D){
    (function(xx,zz){Shared3D.model('cliff',function(g){g.position.set(xx,0,zz);g.scale.setScalar(2);world.add(g)})})(x,y)}
 }
 // مراكب شراعية على النهر الحقيقي
 for(var i=0;i<Math.min(6,riverCells.length);i++){
  var rc=riverCells[Math.floor(riverCells.length*(i+1)/7)]||[W/2,i*6];
  var boat=new THREE.Group();box(.34,.16,1.1,0x7a4a22,0,.12,0,boat);box(.05,1.0,.05,0x5a3a1e,0,.65,0,boat);
  var sail=box(.03,.72,.62,0xfff6e0,.03,.72,0,boat);sail.rotation.y=.25;
  boat.position.set(rc[0],.05,rc[1]);boat.userData={x:rc[0],z:rc[1],ph:i*1.7};world.add(boat);boats.push(boat)}
 // ناس في المفتوح قرب المركز (لا تحت مبانٍ)
 var cx=S.cx||W/2,cy=S.cy||H/2;
 for(var j=0;j<10;j++){var a=j/10*Math.PI*2,px=cx+Math.cos(a)*4.5,pz=cy+Math.sin(a)*4.5;
  var cell2=S.tiles[Math.round(pz)*W+Math.round(px)];if(cell2&&cell2.b)continue;
  var p=new THREE.Group();box(.2,.5,.24,0x2a4a7a,0,.25,0,p);box(.4,.5,.3,j%2?0xe8e0cc:0xc9a24b,0,.72,0,p);
  var hd=new THREE.Mesh(new THREE.SphereGeometry(.19,12,10),mat(0xc98a5a,.6));hd.position.y=1.14;p.add(hd);
  p.position.set(px,0,pz);p.userData={x:px,z:pz,ph:j};world.add(p);people.push(p)}
}
function init(){
 renderer=new THREE.WebGLRenderer({antialias:true});renderer.domElement.id='gl3d';
 renderer.domElement.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none';
 document.body.appendChild(renderer.domElement);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
 scene=new THREE.Scene();scene.background=new THREE.Color(0x9fd4ef);scene.fog=new THREE.Fog(0xcfe8f5,45,110);
 camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,220);
 scene.add(new THREE.HemisphereLight(0xfff2d8,0x8a6a3a,1.25));
 var sun=new THREE.DirectionalLight(0xffe9bb,2.4);sun.position.set(30,42,14);sun.castShadow=true;
 sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-30;sun.shadow.camera.right=30;sun.shadow.camera.top=30;sun.shadow.camera.bottom=-30;scene.add(sun);
 // أهرامات بعيدة على الأفق
 [[-8,-6,7],[W+9,-4,9],[W+6,H+8,6]].forEach(function(p){var pyr=new THREE.Mesh(new THREE.ConeGeometry(p[2],p[2]*.75,4),mat(0xe6c98a));pyr.rotation.y=Math.PI/4;pyr.position.set(p[0],p[2]*.37,p[1]);scene.add(pyr)});
 if(window.Shared3D){Shared3D.env(scene,renderer,'day',.65,false);Shared3D.credits();Shared3D.adaptive(renderer)}
 resize();addEventListener('resize',resize);apply();requestAnimationFrame(loop);
}
function resize(){if(!renderer)return;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
function apply(){btn.textContent=on?'🧊 3D':'🖼 2D';if(renderer)renderer.domElement.style.display=on?'block':'none';
 if(cv2)cv2.style.visibility=on?'hidden':'visible';localStorage.setItem(KEY,on?'1':'0');
 var md=document.getElementById('modal');if(md)md.style.background=on?'rgba(0,0,0,.38)':''}
btn.addEventListener('click',function(){on=!on;apply()});
function loop(now){requestAnimationFrame(loop);if(!on||!renderer)return;frames++;
 var t=(now-t0)/1000,S=null;try{S=window.__civ&&window.__civ.S}catch(e){}
 var key=S&&S.tiles?(S.tiles.map(function(c){return c.t+(c.b?'B':'')}).join('').length+'-'+S.tiles.filter(function(c){return c.b}).length+'-'+(S.day||0)):'none';
 // إعادة بناء عند تغيّر المباني/اليوم فقط
 var bkey=S&&S.tiles?S.tiles.map(function(c,i){return c.b?i+':'+c.b:''}).join('|'):'none';
 if(bkey!==worldKey){worldKey=bkey;buildWorld(S)}
 waterMats.forEach(function(m,i){m.color.offsetHSL(0,0,Math.sin(t*1.6+i)*.0006)});
 boats.forEach(function(b){b.position.y=.05+Math.sin(t*1.8+b.userData.ph)*.05;b.position.z=b.userData.z+Math.sin(t*.25+b.userData.ph)*1.6;b.rotation.z=Math.sin(t*1.4+b.userData.ph)*.05});
 people.forEach(function(p){p.position.y=Math.abs(Math.sin(t*5+p.userData.ph))*.06;p.rotation.y=Math.sin(t*.8+p.userData.ph)*.8});
 var cx=(S&&S.cx!=null)?S.cx:W/2,cy=(S&&S.cy!=null)?S.cy:H/2;
 camera.position.lerp(new THREE.Vector3(cx+Math.sin(t*.05)*3,26,cy+19),.045);
 camera.lookAt(cx,0,cy-2);
 renderer.render(scene,camera);
}
window.__scene3d={get frames(){return frames},get on(){return on}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
