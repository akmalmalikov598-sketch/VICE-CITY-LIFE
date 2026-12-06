import * as THREE from 'three';

const $ = id => document.getElementById(id);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf4a98d);
scene.fog = new THREE.Fog(0xd99a91, 125, 390);
const camera = new THREE.PerspectiveCamera(58, innerWidth/innerHeight, .1, 900);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.22;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.22;
$('game').appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffddc5,0x344052,2.0));
const sun = new THREE.DirectionalLight(0xffd1a4,3);
sun.position.set(-55,90,45); sun.castShadow=true;
sun.shadow.mapSize.set(3072,3072);
sun.shadow.bias = -0.00018;
sun.shadow.normalBias = 0.025;
sun.shadow.camera.left=-145; sun.shadow.camera.right=145;
sun.shadow.camera.top=145; sun.shadow.camera.bottom=-145;
scene.add(sun);
// Cinematic sunset sky dome with a warm horizon-to-violet gradient.
const skyGeo = new THREE.SphereGeometry(520,32,20);
const skyMat = new THREE.ShaderMaterial({
 side:THREE.BackSide, depthWrite:false,
 vertexShader:`varying vec3 vWorld; void main(){vec4 w=modelMatrix*vec4(position,1.0);vWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec3 vWorld; void main(){float h=normalize(vWorld).y;vec3 low=vec3(0.98,0.55,0.43);vec3 mid=vec3(0.91,0.48,0.53);vec3 high=vec3(0.22,0.25,0.43);float a=smoothstep(-0.12,0.22,h);float b=smoothstep(0.18,0.72,h);vec3 c=mix(low,mid,a);c=mix(c,high,b);gl_FragColor=vec4(c,1.0);}`
});
const sky=new THREE.Mesh(skyGeo,skyMat);sky.position.y=0;scene.add(sky);
const sunDisc=new THREE.Mesh(new THREE.SphereGeometry(7,24,16),new THREE.MeshBasicMaterial({color:0xffd6a0}));
sunDisc.position.set(-115,48,-210);scene.add(sunDisc);

const mat=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const world=new THREE.Group(); scene.add(world);
function box(parent,x,y,z,sx,sy,sz,material,shadow=true){
 const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);
 o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o;
}
box(world,0,-.65,0,310,1.2,310,mat(0x748475),false);
const road=mat(0x30343d), pavement=mat(0xb9b2a5), line=mat(0xe2d39f);
const glass=new THREE.MeshStandardMaterial({color:0x91cbd6,roughness:.16,metalness:.28,envMapIntensity:1.25});
const warmWindow=new THREE.MeshStandardMaterial({color:0xffc58e,emissive:0x6b351b,emissiveIntensity:.28,roughness:.3});
const buildingMats=[0xd6b49b,0x9eabb6,0xc9c2b2,0x8c9eaa,0xe1c6a5,0x777e91,0xb68f91].map(c=>mat(c));
const buildings=[], interiors=[];
for(let gx=-4;gx<=4;gx++) for(let gz=-4;gz<=4;gz++){
 if(Math.abs(gx)<=1&&Math.abs(gz)<=1) continue;
 const cx=gx*29,cz=gz*29;
 box(world,cx,0,cz,23,.18,23,pavement,false);
 const w=9+Math.random()*7,d=9+Math.random()*7,h=12+Math.random()*35;
 const bx=cx+(Math.random()-.5)*3,bz=cz+(Math.random()-.5)*3;
 const b=box(world,bx,h/2,bz,w,h,d,buildingMats[Math.floor(Math.random()*buildingMats.length)]);
 buildings.push(b);
 // Architectural roof crown, facade bands and corner pilasters add a denser skyline silhouette.
 const stoneTrim=mat(0xf0d4b4,.72), darkTrim=mat(0x5d5661,.62);
 box(world,bx,h+.22,bz,w+.65,.42,d+.65,stoneTrim,false);
 box(world,bx,h*.58,bz+d/2+.055,w,.22,.12,darkTrim,false);
 for(const sx of [-1,1]) for(const sz of [-1,1])
  box(world,bx+sx*(w/2-.24),h/2,bz+sz*(d/2-.24),.22,h,.22,stoneTrim,false);
 // Occasional rooftop mechanical structures and illuminated signage panels.
 if(h>22){
  box(world,bx,h+.85,bz,w*.34,1.3,d*.32,darkTrim,false);
  box(world,bx,h*.72,bz+d/2+.12,w*.48,.65,.09,mat(0xf2a16e,.35,.15),false);
 }

 // Windows
 for(let y=2.5;y<h-1;y+=3.2) for(let x=-w/2+1.2;x<w/2-1;x+=2.5){
  box(world,bx+x,y,bz+d/2+.02,1.05,1.45,.07,Math.random()>.72?warmWindow:glass,false);
  box(world,bx+w/2+.02,y,bz+x, .07,1.45,1.05,Math.random()>.72?warmWindow:glass,false);
 }
 // A usable entrance portal on the front of each building
 const doorMat=mat(0x6b455e,.4);
 const door=box(world,bx,h>20?1.15:.85,bz+d/2+.12,2.0,h>20?2.3:1.7,.18,doorMat,false);
 interiors.push({door,building:b,name:['Mehmonxona','Savdo markazi','Ofis binosi','Kafe','Kvartira'][Math.floor(Math.random()*5)],inside:false});
}
for(let i=-4;i<=4;i++){
 const p=i*29;
 box(world,p,.02,0,7,.08,310,road,false);
 box(world,0,.02,p,310,.08,7,road,false);
 for(let v=-150;v<150;v+=10){box(world,p,.075,v,.12,.02,3.5,line,false);box(world,v,.075,p,3.5,.02,.12,line,false)}
}
// Palm trees and park props
for(let i=0;i<75;i++){
 const x=(Math.random()-.5)*270,z=(Math.random()-.5)*270;
 if(Math.abs(x%29)<5||Math.abs(z%29)<5)continue;
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16,.26,3.2,7),mat(0x79543b));trunk.position.set(x,1.6,z);world.add(trunk);
 for(let a=0;a<6;a++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.35,3.2,5),mat(0x34745b));leaf.position.set(x+Math.cos(a*Math.PI/3)*1.1,3.5,z+Math.sin(a*Math.PI/3)*1.1);leaf.rotation.z=-Math.cos(a*Math.PI/3)*.75;leaf.rotation.x=Math.sin(a*Math.PI/3)*.75;world.add(leaf)}
}
// Warm street lamps along major avenues.
for(let i=-3;i<=3;i++){
 for(let j=-3;j<=3;j++){
  if(Math.abs(i)+Math.abs(j)>5) continue;
  const x=i*29+5,z=j*29+5;
  const pole= new THREE.Mesh(new THREE.CylinderGeometry(.08,.12,5,8),mat(0x45464a));pole.position.set(x,2.5,z);world.add(pole);
  const arm=box(world,x+.65,4.85,z,1.4,.12,.12,mat(0x45464a),false);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.22,8,8),new THREE.MeshBasicMaterial({color:0xffdba0}));bulb.position.set(x+1.25,4.7,z);world.add(bulb);
 }
}
// Waterfront
const waterMat=new THREE.MeshStandardMaterial({color:0x267f91,roughness:.19,metalness:.38});
const water=box(world,135,-.15,0,18,.3,310,waterMat,false);
for(let i=0;i<36;i++){
 const ripple=new THREE.Mesh(new THREE.BoxGeometry(.035,.012,2+Math.random()*5),new THREE.MeshBasicMaterial({color:0x8ed2d1,transparent:true,opacity:.22}));
 ripple.position.set(127+Math.random()*15,.025,(Math.random()-.5)*300);world.add(ripple);
}


// Reusable furnished interior scene: entering a building now moves the player into a visible room.
const interiorWorld = new THREE.Group();
scene.add(interiorWorld);
interiorWorld.visible = false;
const wallMat = mat(0xd9d0c4), floorMat = mat(0x75675d), trimMat = mat(0x473d3a);
box(interiorWorld,0,-.15,0,22,.3,22,floorMat,false);
box(interiorWorld,0,5.1,-11,22,10,.35,wallMat,false);
box(interiorWorld,-11,5.1,0,.35,10,22,wallMat,false);
box(interiorWorld,11,5.1,0,.35,10,22,wallMat,false);
box(interiorWorld,0,5.1,11,22,10,.35,wallMat,false);
box(interiorWorld,0,10,0,22,.3,22,wallMat,false);
// Interior windows, reception counter, sofa, tables, lamps and plants.
const interiorWindow = new THREE.MeshStandardMaterial({color:0x80b8c4,emissive:0x172e39,roughness:.25});
box(interiorWorld,-5,3.2,-10.78,4,2.6,.08,interiorWindow,false);
box(interiorWorld,0,.65,-6,7,1.3,1.1,trimMat);
box(interiorWorld,-5,.55,2,3.4,.8,1.3,mat(0x526b79));
box(interiorWorld,-5,1.2,2,3.4,.25,1.3,mat(0x8e9b9e));
box(interiorWorld,4,.45,-1,2.4,.9,1.4,mat(0x8b6548));
box(interiorWorld,4,.95,-1,2.5,.12,1.5,mat(0xc6a17a));
for (const x of [-8,8]) {
 const lamp = new THREE.PointLight(0xffd6a0,18,14); lamp.position.set(x,4,4); interiorWorld.add(lamp);
 const shade = new THREE.Mesh(new THREE.CylinderGeometry(.45,.65,.35,12),mat(0xf3d59b));shade.position.set(x,4.8,4);interiorWorld.add(shade);
}
for (const x of [-8,8]) {
 const pot = new THREE.Mesh(new THREE.CylinderGeometry(.45,.35,.7,10),mat(0x9b6547));pot.position.set(x,.35,-7);interiorWorld.add(pot);
 const plant = new THREE.Mesh(new THREE.SphereGeometry(.8,10,8),mat(0x3c7956));plant.position.set(x,1.3,-7);interiorWorld.add(plant);
}
const interiorExit = new THREE.Mesh(new THREE.TorusGeometry(1.2,.12,8,24),mat(0x63d9ff));interiorExit.position.set(0,1.3,9.8);interiorWorld.add(interiorExit);

// Player character
const player=new THREE.Group();scene.add(player);
const skin=mat(0xc58b6b), clothes=mat(0x30334e), trousers=mat(0x242b38), shoes=mat(0x11151d);
box(player,0,1.35,0,.72,.9,.42,clothes);
const head=new THREE.Mesh(new THREE.SphereGeometry(.27,16,12),skin);head.position.y=2.05;player.add(head);
box(player,-.2,.48,0,.24,.75,.28,trousers);box(player,.2,.48,0,.24,.75,.28,trousers);
box(player,-.2,.1,.06,.27,.18,.42,shoes);box(player,.2,.1,.06,.27,.18,.42,shoes);
box(player,-.49,1.35,0,.2,.75,.22,skin);box(player,.49,1.35,0,.2,.75,.22,skin);
player.position.set(0,0,0);

// Vehicle factory
const cars=[],carColors=[0xe7e8e9,0x1769a6,0xc63e4c,0x242a35,0xd5a52e,0x39a18b,0xeeeecc,0x764b9c];
function makeCar(x,z,rot=0,color=carColors[Math.floor(Math.random()*carColors.length)],name='Sedan',price=0){
 const g=new THREE.Group();world.add(g);g.position.set(x,0,z);g.rotation.y=rot;
 box(g,0,.72,0,2.15,.72,4.1,mat(color,.35,.35));
 box(g,0,1.28,-.25,1.72,.72,2.1,glass);
 for(const xx of [-1.08,1.08])for(const zz of [-1.35,1.35]){
  const w=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.24,16),mat(0x14171b));w.rotation.z=Math.PI/2;w.position.set(xx,.4,zz);g.add(w);
 }
 const light=mat(0xffe9b5);box(g,-.72,.8,2.06,.35,.18,.05,light,false);box(g,.72,.8,2.06,.35,.18,.05,light,false);
 const c={group:g,speed:0,occupied:false,name,price,owned:price===0};cars.push(c);return c;
}
for(let i=0;i<24;i++){const axis=Math.random()>.5,lane=(Math.floor(Math.random()*8)-4)*29,offset=(Math.random()-.5)*245;makeCar(axis?lane:offset,axis?offset:lane,axis?0:Math.PI/2)}
// Ambient traffic: the city now has moving civilian vehicles on its avenue lanes.
const ambientTraffic=cars.slice(0,24).map((car,i)=>({car,axis:Math.abs(car.group.rotation.y)<.1?'z':'x',direction:1,speed:3.2+(i%5)*.7}));
const starterCar=makeCar(5,2,.15,0xe6e9ed,'Sport Sedan',0);
const dealershipCars=[
 {name:'City Compact',price:800,color:0x45a6a0},
 {name:'Sunset Coupe',price:1800,color:0xd94b70},
 {name:'Executive Sedan',price:3500,color:0xe6e8eb},
 {name:'Night Runner',price:6000,color:0x272d3b}
];

// NPC citizens
const npcs=[],npcColors=[0x7c3f62,0x306a70,0x8b6336,0x384b80,0x596d49,0xa04e43,0xb2a1a0];
for(let i=0;i<56;i++){
 const g=new THREE.Group();world.add(g);
 g.position.set((Math.random()-.5)*240,0,(Math.random()-.5)*240);
 box(g,0,1.2,0,.55,.8,.35,mat(npcColors[i%npcColors.length]));
 const h=new THREE.Mesh(new THREE.SphereGeometry(.23,12,10),mat(0xb98061+Math.floor(Math.random()*0x202020)));h.position.y=1.82;g.add(h);
 box(g,-.15,.4,0,.18,.65,.2,mat(0x30313a));box(g,.15,.4,0,.18,.65,.2,mat(0x30313a));
 npcs.push({group:g,dir:Math.random()*6.28,turn:2+Math.random()*4,anger:0,name:['Alex','Mia','Daniel','Sofia','Jasur','Lola'][i%6]});
}

// Mission marker and map points
const marker=new THREE.Group();scene.add(marker);marker.position.set(29,0,29);
const ring=new THREE.Mesh(new THREE.TorusGeometry(2.1,.14,8,32),mat(0xffd05d,.3,.3));ring.rotation.x=Math.PI/2;ring.position.y=.12;marker.add(ring);
const beam=new THREE.Mesh(new THREE.CylinderGeometry(.15,.7,5,16,1,true),new THREE.MeshBasicMaterial({color:0xffc34f,transparent:true,opacity:.2,side:THREE.DoubleSide}));beam.position.y=2.5;marker.add(beam);
const shopMarker=new THREE.Group();scene.add(shopMarker);shopMarker.position.set(-58,0,29);
const shopRing=new THREE.Mesh(new THREE.TorusGeometry(2,.12,8,32),mat(0x63d9ff));shopRing.rotation.x=Math.PI/2;shopRing.position.y=.1;shopMarker.add(shopRing);

// Game state and save data
let cash=500,wanted=0,activeCar=null,missionDone=false,jailed=false,inside=null,toastTime=0;
let inventory=['Telefon','Hamyon'];let currentJob=null;let jobProgress=0;let jobCooldown=0;
const saveKey='vice-city-life-save-v1';
function showToast(msg){$('toast').textContent=msg;$('toast').classList.add('show');toastTime=2.7}
function updateHUD(){
 $('cash').textContent='$'+cash.toLocaleString('en-US');
 $('mode').textContent=jailed?'QAMOQDA':inside?'BINODA':activeCar?'HAYDAYAPTI':'PIYODA';
 $('stars').textContent='★'.repeat(wanted)+'☆'.repeat(5-wanted);
}
function saveGame(){
 const data={cash,wanted,missionDone,inventory,player:{x:player.position.x,z:player.position.z}};
 localStorage.setItem(saveKey,JSON.stringify(data));showToast('O‘yin saqlandi!');
}
function loadGame(){
 try{const d=JSON.parse(localStorage.getItem(saveKey)||'null');if(!d)return;cash=d.cash??cash;wanted=d.wanted??0;missionDone=!!d.missionDone;inventory=d.inventory||inventory;player.position.set(d.player?.x||0,0,d.player?.z||0);updateHUD();}catch{}
}
loadGame();
function getPos(){return activeCar?activeCar.group.position:player.position}
function nearestCar(){
 let found=null,dist=5;
 for(const c of cars){if(c===activeCar)continue;const d=c.group.position.distanceTo(player.position);if(d<dist){found=c;dist=d}}
 return found;
}
function enterExitCar(){
 if(jailed||inside)return;
 if(activeCar){player.position.copy(activeCar.group.position);activeCar.occupied=false;activeCar=null;showToast('Mashinadan tushdingiz');}
 else{const c=nearestCar();if(c){activeCar=c;c.occupied=true;showToast(c.name+' ga o‘tirdingiz');}else showToast('Yaqin atrofda mashina yo‘q');}
 updateHUD();
}
function openDialog(tag,title,html){
 $('dialogTag').textContent=tag;$('dialogTitle').textContent=title;$('dialogBody').innerHTML=html;$('dialog').classList.remove('hidden');
}
function closeDialog(){$('dialog').classList.add('hidden')}
$('closeDialog').onclick=closeDialog;
function missionInteract(){
 if(!missionDone){missionDone=true;cash+=250;$('missionName').textContent='Shahar erkinligi';$('missionDesc').textContent='Endi shaharni o‘rganing, ish toping va o‘z avtomobilingizni sotib oling.';$('missionPay').textContent='Bajarildi: +$250';$('missionStart').textContent='BAJARILDI';showToast('Birinchi topshiriq bajarildi! +$250');}
 else{cash+=75;showToast('Yetkazib berish ishi: +$75');}
 updateHUD();saveGame();
}
function startJob(type){
 if(currentJob){showToast('Avval joriy ishni tugating');return}
 currentJob=type;jobProgress=0;
 const target=type==='Kuryer'?3:type==='Taksi'?2:1;
 openDialog('ISH BOSHLANDI',type,`<p>${type} ishi boshlandi. Xarita bo‘ylab ${target} ta ko‘k belgini toping. Belgiga yaqinlashib F bosing.</p><button class="action" id="jobOk">TUSHUNDIM</button>`);
 setTimeout(()=>{const b=$('jobOk');if(b)b.onclick=closeDialog},0);
 showToast(type+' ishi boshlandi');
}
function completeJob(){
 const rewards={Kuryer:350,Taksi:450,Tozalash:200};
 cash+=rewards[currentJob]||200;showToast(currentJob+' ishi tugadi! +$'+(rewards[currentJob]||200));
 currentJob=null;jobProgress=0;updateHUD();saveGame();
}

function attackNearby(){
 if(jailed||inside||activeCar){showToast('Bu yerda hujum qilib bo‘lmaydi');return}
 let target=null,dist=3.2;
 for(const n of npcs){const d=n.group.position.distanceTo(player.position);if(d<dist){target=n;dist=d}}
 if(!target){showToast('Yaqinda odam yo‘q');return}
 target.anger=10;
 const away=target.group.position.clone().sub(player.position).normalize();
 target.group.position.addScaledVector(away,1.5);
 wanted=Math.min(5,wanted+1);
 showToast('Janjal boshlandi! Guvohlar politsiyani chaqirishi mumkin.');
 updateHUD();
}

function useNearby(){
 if(jailed){jailed=false;wanted=0;player.position.set(0,0,0);showToast('Qamoqdan chiqdingiz');updateHUD();return}
 if(inside){if(player.position.distanceTo(new THREE.Vector3(0,0,9))<4){inside=null;interiorWorld.visible=false;world.visible=true;player.position.set(insideExit.x,0,insideExit.z);showToast('Binodan tashqariga chiqdingiz');updateHUD()}else showToast('Chiqish eshigi tomon boring');return}
 const p=getPos();
 if(p.distanceTo(marker.position)<7){missionInteract();return}
 if(p.distanceTo(shopMarker.position)<8){openDialog('AVTOSALON','Mashina sotib olish',dealershipCars.map((c,i)=>`<div class="item"><b>${c.name}</b><small>Narxi: $${c.price}</small><br><button class="action" data-buy="${i}">SOTIB OLISH</button></div>`).join(''));document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>buyCar(+b.dataset.buy));return}
 if(currentJob){jobProgress++;if(jobProgress>= (currentJob==='Kuryer'?3:currentJob==='Taksi'?2:1))completeJob();else showToast('Ish davom etmoqda: '+jobProgress);return}
 let closest=null,dist=4.5;
 for(const n of npcs){const d=n.group.position.distanceTo(p);if(d<dist){dist=d;closest=n}}
 if(closest){openDialog('SHAHAR AHOLISI',closest.name,`<p>Salom! Men ${closest.name}. Shaharda ehtiyot bo‘ling, bu yerda turli ishlar va imkoniyatlar bor.</p><button class="action" id="talk">XAYRLASHISH</button><button class="action" id="argue">JANJAL BOSHLASH</button>`);$('talk').onclick=closeDialog;$('argue').onclick=()=>{closest.anger=8;wanted=Math.min(5,wanted+1);closeDialog();showToast('Janjal boshlandi! Politsiya xabardor qilindi.');updateHUD()};return}
 let nearestDoor=null,doorDist=5;
 for(const it of interiors){const d=it.door.position.distanceTo(p);if(d<doorDist){doorDist=d;nearestDoor=it}}
 if(nearestDoor){insideExit={x:p.x,z:p.z-3};inside=nearestDoor;world.visible=false;interiorWorld.visible=true;player.position.set(0,0,5);activeCar=null;openDialog('BINOGA KIRISH',nearestDoor.name,`<p>${nearestDoor.name} ichidasiz. Xona ichida yurishingiz mumkin. Eshik yoniga borib F bosing.</p><button class="action" id="exitBuilding">TASHQARIGA CHIQISH</button>`);$('exitBuilding').onclick=()=>{closeDialog();inside=null;interiorWorld.visible=false;world.visible=true;player.position.set(insideExit.x,0,insideExit.z);updateHUD()};updateHUD();return}
 cash+=10;showToast('Mayda yumush: +$10');updateHUD();
}
let insideExit={x:0,z:0};
function buyCar(i){
 const item=dealershipCars[i];if(cash<item.price){showToast('Pul yetarli emas');return}
 cash-=item.price;const c=makeCar(player.position.x+5,player.position.z+2,player.rotation.y,item.color,item.name,item.price);c.owned=true;
 closeDialog();showToast(item.name+' sotib olindi!');updateHUD();saveGame();
}
function openJobs(){openDialog('KASB VA DAROMAD','Ish tanlang',`<div class="item"><b>Kuryer</b><small>3 ta buyurtma • $350</small><br><button class="action" data-job="Kuryer">BOSHLASH</button></div><div class="item"><b>Taksi haydovchisi</b><small>2 ta yo‘lovchi • $450</small><br><button class="action" data-job="Taksi">BOSHLASH</button></div><div class="item"><b>Ko‘cha tozalash</b><small>1 ta hudud • $200</small><br><button class="action" data-job="Tozalash">BOSHLASH</button></div>`);document.querySelectorAll('[data-job]').forEach(b=>b.onclick=()=>startJob(b.dataset.job))}
function openInventory(){openDialog('SHAXSIY BUYUMLAR','Jihozlar',`<p>${inventory.map(x=>'• '+x).join('<br>')}</p><p>Keyingi yangilanishlarda jihozlar tizimi kengaytiriladi.</p>`)}
document.querySelectorAll('[data-ui]').forEach(b=>b.onclick=()=>{const a=b.dataset.ui;if(a==='shop')useNearby();if(a==='jobs')openJobs();if(a==='inventory')openInventory();if(a==='save')saveGame()});
$('missionStart').onclick=()=>showToast('Sariq belgiga boring va F bosing.');

// Controls
const keys={};
window.addEventListener('keydown',e=>{
 keys[e.key.toLowerCase()]=true;
 if(e.repeat)return;
 if(e.key.toLowerCase()==='e')enterExitCar();
 if(e.key.toLowerCase()==='f')useNearby();
 if(e.key.toLowerCase()==='g')attackNearby();
 if(e.key.toLowerCase()==='r'&&activeCar){activeCar.group.position.set(player.position.x,0,player.position.z);activeCar.speed=0;showToast('Mashina tiklandi')}
 if(e.key==='Escape')closeDialog();
});
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false))});
document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('pointerdown',()=>b.dataset.action==='e'?enterExitCar():b.dataset.action==='g'?attackNearby():useNearby()));

// Police chase
const police=[];
for(let i=0;i<3;i++){
 const p=makeCar(-90+i*18,100,Math.PI/2,0xeceff1,'Politsiya',0);
 box(p.group,-.3,1.72,-.2,.45,.13,.45,mat(0x276dff),false);box(p.group,.3,1.72,-.2,.45,.13,.45,mat(0xff3e53),false);police.push(p);
}
let yaw=0;
const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 if(toastTime>0){toastTime-=dt;if(toastTime<=0)$('toast').classList.remove('show')}
 marker.rotation.y+=dt*.7;ring.scale.setScalar(1+Math.sin(performance.now()*.003)*.08);
 shopMarker.rotation.y-=dt*.5;
 if(!jailed&&!inside){
  if(activeCar){
   const c=activeCar,acc=(keys.w?1:0)-(keys.s?1:0);
   c.speed+=acc*dt*17;c.speed*=Math.pow(.986,dt*60);c.speed=THREE.MathUtils.clamp(c.speed,-12,26);
   const steer=(keys.a?1:0)-(keys.d?1:0);
   c.group.rotation.y+=steer*dt*(.8+Math.abs(c.speed)*.035)*(c.speed<0?-1:1);
   c.group.position.x+=Math.sin(c.group.rotation.y)*c.speed*dt;
   c.group.position.z+=Math.cos(c.group.rotation.y)*c.speed*dt;
   player.position.copy(c.group.position);
  }else{
   const f=(keys.w?1:0)-(keys.s?1:0),s=(keys.d?1:0)-(keys.a?1:0);
   const dir=new THREE.Vector3(s,0,f);
   if(dir.lengthSq()>0){dir.normalize();dir.applyAxisAngle(new THREE.Vector3(0,1,0),yaw);player.position.addScaledVector(dir,(keys.shift?11:6.5)*dt);player.rotation.y=Math.atan2(dir.x,dir.z)}
   if(keys[' ']&&player.position.y===0)player.userData.jump=5.5;
   if(player.userData.jump>0){player.position.y+=player.userData.jump*dt;player.userData.jump-=18*dt;if(player.position.y<0)player.position.y=0}
  }
 }
 const pos=getPos();pos.x=THREE.MathUtils.clamp(pos.x,-150,150);pos.z=THREE.MathUtils.clamp(pos.z,-150,150);
 // Civilian traffic cruises continuously and wraps around the playable city grid.
 for(const t of ambientTraffic){
  const g=t.car.group;
  if(t.car===activeCar||t.car.occupied) continue;
  if(t.axis==='z'){g.position.z+=t.speed*dt*t.direction;if(g.position.z>148)g.position.z=-148;if(g.position.z< -148)g.position.z=148;}
  else{g.position.x+=t.speed*dt*t.direction;if(g.position.x>148)g.position.x=-148;if(g.position.x< -148)g.position.x=148;}
 }
 for(const n of npcs){
  n.turn-=dt;
  if(n.turn<=0){n.dir+=(Math.random()-.5)*2;n.turn=2+Math.random()*4}
  if(n.anger>0){n.anger-=dt;n.group.position.x+=Math.sin(n.dir)*dt*1.5;n.group.position.z+=Math.cos(n.dir)*dt*1.5}
  else{n.group.position.x+=Math.sin(n.dir)*dt*.65;n.group.position.z+=Math.cos(n.dir)*dt*.65}
 }
 if(wanted>0&&!jailed){
  for(const p of police){
   const v=pos.clone().sub(p.group.position),d=v.length();
   if(d>4){v.normalize();p.group.position.addScaledVector(v,dt*(4+wanted*1.1));p.group.rotation.y=Math.atan2(v.x,v.z)}
   else if(d<4.2){jailed=true;activeCar=null;wanted=0;showToast('Politsiya sizni qo‘lga oldi! F bosib qamoqdan chiqing.');updateHUD()}
  }
 }
 const desired=new THREE.Vector3(pos.x+Math.sin(yaw)*10,pos.y+8.5,pos.z+Math.cos(yaw)*12+8);
 camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(pos.x,pos.y+1.15,pos.z);
 renderer.render(scene,camera);
}
animate();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2))});
