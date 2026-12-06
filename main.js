import * as THREE from 'three';

const mount = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xefa58c);
scene.fog = new THREE.Fog(0xefa58c, 75, 250);
const camera = new THREE.PerspectiveCamera( sixty(), innerWidth/innerHeight, .1, 500);
function sixty(){return 62}
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setSize(innerWidth,innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.15;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffd9c1,0x344052,2.0));
const sun=new THREE.DirectionalLight(0xffd1a1,3.0);sun.position.set(-45,80,30);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-100;sun.shadow.camera.right=100;sun.shadow.camera.top=100;sun.shadow.camera.bottom=-100;scene.add(sun);

const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const groundMat=mat(0x788477), roadMat=mat(0x30343d), sidewalkMat=mat(0xbab4a8), white=mat(0xf2e8d5);
const asphaltLine=mat(0xe5d5a0), glass= new THREE.MeshStandardMaterial({color:0x8dc8d3,roughness:.22,metalness:.2});
const world=new THREE.Group();scene.add(world);
function box(parent,x,y,z,sx,sy,sz,material,cast=true){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m}
box(world,0,-.7,0,260,1.2,260,groundMat,false);
// City blocks and streets
const buildings=[];
for(let gx=-4;gx<=4;gx++) for(let gz=-4;gz<=4;gz++){
  if(Math.abs(gx)<=1&&Math.abs(gz)<=1) continue;
  const cx=gx*27,cz=gz*27;
  box(world,cx,.05,cz,21,.2,21,sidewalkMat,false);
  const h=8+Math.random()*27,w=8+Math.random()*7,d=8+Math.random()*7;
  const palette=[0xd6b49b,0x9eabb6,0xc9c2b2,0x8c9eaa,0xe1c6a5,0x777e91];
  const building=box(world,cx+(Math.random()-.5)*3,h/2,cz+(Math.random()-.5)*3,w,h,d,mat(palette[Math.floor(Math.random()*palette.length)]));
  buildings.push(building);
  // roof details
  if(Math.random()>.45) box(world,building.position.x,h+.5,building.position.z,2,1.2,2,mat(0x59616b));
  // windows on front and side
  const winMat=new THREE.MeshStandardMaterial({color:0x87c5d1,emissive:0x24444d,roughness:.25,metalness:.2});
  for(let yy=2.4;yy<h-1;yy+=3.3){
    for(let xx=-w/2+1.4;xx<w/2-1;xx+=2.6){
      box(world,building.position.x+xx,yy,building.position.z+d/2+.015,1.15,1.5,.08,winMat,false);
      box(world,building.position.x+w/2+.015,yy,building.position.z+xx, .08,1.5,1.15,winMat,false);
    }
  }
}
// Roads in grid
for(let i=-4;i<=4;i++){
 const p=i*27;
 box(world,p,.02,0,6,.08,260,roadMat,false);box(world,0,.02,p,260,.08,6,roadMat,false);
 for(let z=-125;z<125;z+=9) box(world,p,.075,z, .12,.025,3,asphaltLine,false);
 for(let x=-125;x<125;x+=9) box(world,x,.075,p,3,.025,.12,asphaltLine,false);
}
// city park, palms
for(let i=0;i<35;i++){
 const x=(Math.random()-.5)*210,z=(Math.random()-.5)*210;
 if(Math.abs(x%27)<5||Math.abs(z%27)<5) continue;
 const trunk= new THREE.Mesh(new THREE.CylinderGeometry(.18,.3,3,7),mat(0x75513a));trunk.position.set(x,1.5,z);trunk.castShadow=true;world.add(trunk);
 for(let a=0;a<6;a++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.35,3,5),mat(0x34745b));leaf.position.set(x+Math.cos(a*Math.PI/3)*1.1,3.3,z+Math.sin(a*Math.PI/3)*1.1);leaf.rotation.z=-Math.cos(a*Math.PI/3)*.8;leaf.rotation.x=Math.sin(a*Math.PI/3)*.8;world.add(leaf)}
}
// decorative waterfront strip
const waterMat=new THREE.MeshStandardMaterial({color:0x398b9b,roughness:.25,metalness:.25});
box(world,118,-.1,0,14,.25,260,waterMat,false);

// Player
const player=new THREE.Group();scene.add(player);
const skin=mat(0xc98f6d), shirt=mat(0x292e49), pants=mat(0x222632), shoe=mat(0x15171c);
const torso=box(player,0,1.35,0,.72,.9,.42,shirt);const head=new THREE.Mesh(new THREE.SphereGeometry(.27,16,12),skin);head.position.y=2.05;head.castShadow=true;player.add(head);
const legL=box(player,-.2,.48,0,.24,.75,.28,pants),legR=box(player,.2,.48,0,.24,.75,.28,pants);
box(player,-.2,.1,.06,.27,.18,.42,shoe);box(player,.2,.1,.06,.27,.18,.42,shoe);
const armL=box(player,-.49,1.35,0,.2,.75,.22,skin),armR=box(player,.49,1.35,0,.2,.75,.22,skin);
player.position.set(0,0,0);

// Cars
const cars=[];
const carColors=[0xe7e8e9,0x1769a6,0xc63e4c,0x242a35,0xd5a52e,0x39a18b,0xeeeecc];
function makeCar(x,z,rot=0,color=carColors[Math.floor(Math.random()*carColors.length)]){
 const g=new THREE.Group();world.add(g);g.position.set(x,0,z);g.rotation.y=rot;
 const body=box(g,0,.72,0,2.15,.72,4.1,mat(color,.35,.35));
 box(g,0,1.28,-.25,1.72,.72,2.1,glass);
 box(g,0,1.05,1.55,1.8,.22,.1,mat(0x33343b));
 for(const xx of [-1.08,1.08])for(const zz of [-1.35,1.35]){
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.24,16),mat(0x15171c));wheel.rotation.z=Math.PI/2;wheel.position.set(xx,.4,zz);wheel.castShadow=true;g.add(wheel);
 }
 const lights=mat(0xffe8b0);box(g,-.72,.8,2.06,.35,.18,.05,lights,false);box(g,.72,.8,2.06,.35,.18,.05,lights,false);
 cars.push({group:g,speed:0,occupied:false});return cars[cars.length-1];
}
for(let i=0;i<20;i++){const axis=Math.random()>.5;const lane=(Math.floor(Math.random()*8)-4)*27;const offset=(Math.random()-.5)*210;makeCar(axis?lane:offset,axis?offset:lane,axis?0:Math.PI/2)}
const myCar=makeCar(5,2,.15,0xe6e9ed);

// NPCs
const npcs=[];
const npcColors=[0x7c3f62,0x306a70,0x8b6336,0x384b80,0x596d49,0xa04e43];
for(let i=0;i<42;i++){
 const g=new THREE.Group();world.add(g);
 const x=(Math.random()-.5)*205,z=(Math.random()-.5)*205;
 g.position.set(x,0,z);
 const c=mat(npcColors[i%npcColors.length]),nSkin=mat(0xb98061+Math.floor(Math.random()*0x202020));
 box(g,0,1.25,0,.55,.8,.35,c);const h=new THREE.Mesh(new THREE.SphereGeometry(.23,12,10),nSkin);h.position.y=1.85;g.add(h);
 box(g,-.15,.42,0,.18,.65,.2,mat(0x30313a));box(g,.15,.42,0,.18,.65,.2,mat(0x30313a));
 npcs.push({group:g,dir:Math.random()*Math.PI*2,turn:Math.random()*4,angry:0});
}
// Mission marker
const marker=new THREE.Group();scene.add(marker);marker.position.set(27,0,27);
const ring=new THREE.Mesh(new THREE.TorusGeometry(2.1,.14,8,32),mat(0xffd05d,.3,.3));ring.rotation.x=Math.PI/2;ring.position.y=.12;marker.add(ring);
const beam=new THREE.Mesh(new THREE.CylinderGeometry(.15,.7,5,16,1,true),new THREE.MeshBasicMaterial({color:0xffc34f,transparent:true,opacity:.2,side:THREE.DoubleSide}));beam.position.y=2.5;marker.add(beam);

// Police units (stylized patrol cars)
const police=[];
for(let i=0;i<3;i++){const p=makeCar(-85+i*18,90,Math.PI/2,0xeeeeef);box(p.group,-.3,1.72,-.2,.45,.13,.45,mat(0x276dff),false);box(p.group,.3,1.72,-.2,.45,.13,.45,mat(0xff3e53),false);police.push(p)}
const keys={};let activeCar=null,money=500,wanted=0,missionDone=false,toastTimer=0,jailed=false;
const $=id=>document.getElementById(id);
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');toastTimer=3}
function updateHUD(){$('money').textContent='$ '+money.toLocaleString('en-US');$('status').textContent=jailed?'Qamoqda':activeCar?'Haydayapti':'Piyoda';$('wanted').textContent='★'.repeat(wanted)+'☆'.repeat(5-wanted)}
function getPlayerPos(){return activeCar?activeCar.group.position:player.position}
function nearCar(){let best=null,dist=4.5;for(const c of cars){if(c===activeCar)continue;const d=c.group.position.distanceTo(player.position);if(d<dist){dist=d;best=c}}return best}
function enterExit(){if(jailed)return;if(activeCar){player.position.copy(activeCar.group.position);player.position.y=0;activeCar.occupied=false;activeCar=null;toast('Mashinadan tushdingiz');}else{const c=nearCar();if(c){activeCar=c;c.occupied=true;toast('Mashinaga o‘tirdingiz. Haydang!')}else toast('Yaqinda mashina yo‘q');}updateHUD()}
function interact(){if(jailed){jailed=false;wanted=0;toast('Qamoqdan chiqdingiz. Omad!');updateHUD();return}
 const p=getPlayerPos();if(p.distanceTo(marker.position)<7){if(!missionDone){missionDone=true;money+=250;toast('Topshiriq bajarildi! +$250');$('mission-title').textContent='Keyingi manzil';$('mission-text').textContent='Shaharni aylaning, mashina toping va yangi joylarni kashf qiling.';$('mission-reward').textContent='Mukofot: bajarildi';$('mission-btn').textContent='BAJARILDI';$('mission-btn').disabled=true;}else{money+=50;toast('Kichik ish bajarildi! +$50')}updateHUD();return}
 let closest=null,dist=4;for(const n of npcs){const d=n.group.position.distanceTo(p);if(d<dist){dist=d;closest=n}}
 if(closest){closest.angry=4;wanted=Math.min(5,wanted+1);toast('Janjal boshlandi! Politsiya ogohlantirildi.');updateHUD()}else{money+=10;toast('Ko‘cha ishi: +$10');updateHUD()}
}
$('mission-btn').addEventListener('click',()=>toast('Sariq belgiga boring va F tugmasini bosing.'));
window.addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.repeat)return;if(e.key.toLowerCase()==='e')enterExit();if(e.key.toLowerCase()==='f')interact();if(e.key.toLowerCase()==='r'&&activeCar){activeCar.group.position.set(player.position.x,0,player.position.z);activeCar.speed=0;toast('Mashina tiklandi')}});
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false))});
document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('pointerdown',()=>b.dataset.action==='e'?enterExit():interact()));
let yaw=0;let cameraTarget=new THREE.Vector3();
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$('toast').classList.remove('show')}
 marker.rotation.y+=dt*.7;ring.scale.setScalar(1+Math.sin(performance.now()*.003)*.08);
 if(!jailed){
  if(activeCar){
   const c=activeCar;const accel=(keys.w?1:0)-(keys.s?1:0);c.speed+=accel*dt*18;c.speed*=Math.pow(.985,dt*60);c.speed=THREE.MathUtils.clamp(c.speed,-12,27);
   const steer=(keys.a?1:0)-(keys.d?1:0);c.group.rotation.y+=steer*dt*(.8+Math.abs(c.speed)*.035)*(c.speed<0?-1:1);
   c.group.position.x+=Math.sin(c.group.rotation.y)*c.speed*dt;c.group.position.z+=Math.cos(c.group.rotation.y)*c.speed*dt;
   player.position.copy(c.group.position);
  }else{
   const forward=(keys.w?1:0)-(keys.s?1:0),side=(keys.d?1:0)-(keys.a?1:0);
   const speed=keys.shift?12:7;const dir=new THREE.Vector3(side,0,forward);
   if(dir.length()>0){dir.normalize().applyAxisAngle(new THREE.Vector3(0,1,0),yaw);player.position.addScaledVector(dir,speed*dt);player.rotation.y=Math.atan2(dir.x,dir.z)}
   if(keys[' ']&&player.position.y===0)player.userData.jump=5;
   if(player.userData.jump>0){player.position.y+=player.userData.jump*dt;player.userData.jump-=18*dt;if(player.position.y<0)player.position.y=0}
  }
 }
 const pos=getPlayerPos();pos.x=THREE.MathUtils.clamp(pos.x,-124,124);pos.z=THREE.MathUtils.clamp(pos.z,-124,124);
 for(const n of npcs){n.turn-=dt;if(n.turn<=0){n.dir+=(Math.random()-.5)*2;n.turn=2+Math.random()*4}if(n.angry>0)n.angry-=dt;else{n.group.position.x+=Math.sin(n.dir)*dt*.8;n.group.position.z+=Math.cos(n.dir)*dt*.8}}
 if(wanted>0){for(const p of police){const target=pos.clone().sub(p.group.position);const d=target.length();if(d>3){target.normalize();p.group.position.addScaledVector(target,dt*(5+wanted));p.group.rotation.y=Math.atan2(target.x,target.z)}else if(d<4&&!jailed){jailed=true;activeCar=null;wanted=0;toast('Politsiya sizni ushladi. Qamoqdasiz! F tugmasi bilan chiqish mumkin.');updateHUD()}}}
 // smooth follow camera
 const desired=new THREE.Vector3(pos.x+Math.sin(yaw)*10, pos.y+8.5, pos.z+Math.cos(yaw)*10+12);
 camera.position.lerp(desired,1-Math.pow(.001,dt));cameraTarget.set(pos.x,pos.y+1.2,pos.z);camera.lookAt(cameraTarget);
 renderer.render(scene,camera);
}
const clock=new THREE.Clock();animate();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8))});
