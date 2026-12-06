
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// ==========================================
// VICE CITY LIFE — ASOSIY O'YIN DVIGATELI
// ==========================================

const VERSION = '1.0.0';
document.title = 'VICE CITY LIFE';

const style = document.createElement('style');
style.textContent = `
*{box-sizing:border-box}
body{margin:0;overflow:hidden;background:#101820;color:white;font-family:Arial,sans-serif}
#gameCanvas{position:fixed;inset:0;width:100%;height:100%;display:block}
#gameHUD{position:fixed;inset:0;pointer-events:none}
.hudbox{background:#101820dd;padding:12px 16px;border:1px solid #ffffff30;border-radius:10px}
#money{position:absolute;top:15px;right:15px;font-weight:bold;color:#4dff9b}
#health{position:absolute;top:15px;left:15px}
#mission{position:absolute;top:75px;left:15px;max-width:270px}
#controls{position:absolute;bottom:20px;left:20px;display:flex;gap:10px;pointer-events:auto}
#controls button,#mobile button{background:#182a3d;color:white;border:1px solid #ffffff50;border-radius:12px;padding:14px;font-size:16px}
#mobile{position:absolute;bottom:20px;right:20px;display:grid;grid-template-columns:repeat(3,52px);gap:5px;pointer-events:auto}
#mobile button{padding:12px}
#notice{position:absolute;top:45%;left:50%;transform:translate(-50%,-50%);background:#101820dd;padding:15px 25px;border-radius:10px;display:none}
#help{position:absolute;bottom:15px;left:50%;transform:translateX(-50%);font-size:12px;color:white;background:#101820aa;padding:8px;border-radius:8px}
button{cursor:pointer}
@media(max-width:600px){#help{display:none}#controls{bottom:165px;left:10px}#mobile{right:10px;bottom:15px}}
`;
document.head.appendChild(style);

let canvas = document.querySelector('#gameCanvas');
if (!canvas) {
  canvas = document.createElement('canvas');
  canvas.id = 'gameCanvas';
  document.body.appendChild(canvas);
}

const hud = document.createElement('div');
hud.id = 'gameHUD';
hud.innerHTML = `
  <div id="health" class="hudbox">❤️ Sog'liq: <span id="healthValue">100</span></div>
  <div id="money" class="hudbox">💵 $<span id="moneyValue">500</span></div>
  <div id="mission" class="hudbox">📍 <b>Vazifa</b><br>Shaharni o'rganing.</div>
  <div id="notice"></div>
  <div id="controls">
    <button id="enterBtn">🚘 Mashina</button>
    <button id="missionBtn">📋 Vazifa</button>
  </div>
  <div id="mobile">
    <button data-key="w">▲</button>
    <button data-key="w">↑</button>
    <button data-key="e">E</button>
    <button data-key="a">◀</button>
    <button data-key="s">▼</button>
    <button data-key="d">▶</button>
  </div>
  <div id="help">WASD — yurish | E — mashinaga kirish/chiqish | Sichqoncha — kamerani aylantirish</div>
`;
document.body.appendChild(hud);

// SAHNA
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8fc5df);
scene.fog = new THREE.Fog(0x8fc5df, 70, 240);

const camera = new THREE.PerspectiveCamera(
  65, window.innerWidth / window.innerHeight, 0.1, 1000
);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// YORUG'LIK
scene.add(new THREE.HemisphereLight(0xffffff, 0x52645b, 2));

const sun = new THREE.DirectionalLight(0xffffff, 2.5);
sun.position.set(40, 70, 30);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);

// MATERIALLAR
const materials = {
  grass: new THREE.MeshStandardMaterial({color:0x50804c}),
  road: new THREE.MeshStandardMaterial({color:0x30343a}),
  line: new THREE.MeshStandardMaterial({color:0xf6df8a}),
  building: [
    0xb9a6a0, 0xc4b89a, 0x9daeb2, 0xd1c1a4, 0x8c9da9
  ].map(c => new THREE.MeshStandardMaterial({color:c})),
  player: new THREE.MeshStandardMaterial({color:0x237bd1}),
  skin: new THREE.MeshStandardMaterial({color:0xdba77d})
};

function box(parent, x,y,z, sx,sy,sz, material) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(sx,sy,sz), material
  );
  mesh.position.set(x,y,z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// YER
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(500,500),
  materials.grass
);
ground.rotation.x = -Math.PI/2;
ground.position.y = -0.08;
ground.receiveShadow = true;
scene.add(ground);

// YO'LLAR
for (let i=-4; i<=4; i++) {
  box(scene, i*24, 0, 0, 9, .08, 500, materials.road);
  box(scene, 0, 0, i*24, 500, .08, 9, materials.road);
}

// YO'L CHIZIQLARI
for(let i=-9;i<=9;i++){
  for(let j=-9;j<=9;j++){
    box(scene,i*24,.055,j*24, .18,.02,4,materials.line);
    box(scene,i*24,.055,j*24, 4,.02,.18,materials.line);
  }
}

// SHAHAR BINOLARI
const buildings = [];
for(let x=-9;x<=9;x++){
  for(let z=-9;z<=9;z++){
    if(Math.abs(x%2)===0 && Math.abs(z%2)===0) continue;
    if(Math.abs(x%2)===1 && Math.abs(z%2)===1) continue;

    const bx=x*24+(Math.random()-.5)*5;
    const bz=z*24+(Math.random()-.5)*5;
    const width=9+Math.random()*5;
    const height=7+Math.random()*32;
    const depth=9+Math.random()*5;
    const mat=materials.building[
      Math.floor(Math.random()*materials.building.length)
    ];

    const building=box(
      scene,bx,height/2,bz,width,height,depth,mat
    );
    buildings.push(building);

    // Derazalar
    const windowMat=new THREE.MeshStandardMaterial({
      color:0x8dd5e8,
      emissive:0x183c4b,
      roughness:.4
    });

    for(let floor=2;floor<height-1;floor+=3){
      for(let side=-1;side<=1;side+=2){
        box(
          scene,
          bx+side*(width/2+.02),
          floor,
          bz,
          .05,1.3,1.5,
          windowMat
        );
      }
    }
  }
}

// O'YINCHI
const player = new THREE.Group();
const body=box(player,0,1,0,.8,1.5,.45,materials.player);
const head=new THREE.Mesh(
  new THREE.SphereGeometry(.36,16,16),
  materials.skin
);
head.position.y=2;
player.add(head);
scene.add(player);
player.position.set(0,0,0);

// MASHINALAR
const cars=[];
const carColors=[0xe33e36,0x2875cc,0xe7d54a,0x25282e,0xececec];

function createCar(x,z,color){
  const car=new THREE.Group();
  const paint=new THREE.MeshStandardMaterial({color,metalness:.35,roughness:.35});
  box(car,0,.65,0,2.2,.7,4,paint);
  box(car,0,1.2,-.25,1.8,.8,2,paint);

  const glass=new THREE.MeshStandardMaterial({
    color:0x75b5ca,metalness:.3,roughness:.15
  });
  box(car,0,1.22,.8,1.6,.65,.08,glass);

  const tireMat=new THREE.MeshStandardMaterial({color:0x171717});
  for(const xx of [-1,1]){
    for(const zz of [-1.3,1.3]){
      const wheel=new THREE.Mesh(
        new THREE.CylinderGeometry(.38,.38,.25,16),
        tireMat
      );
      wheel.rotation.z=Math.PI/2;
      wheel.position.set(xx*1.1,.38,zz);
      car.add(wheel);
    }
  }

  car.position.set(x,0,z);
  scene.add(car);
  cars.push({mesh:car,speed:0,occupied:false});
  return car;
}

createCar(5,5,carColors[0]);
createCar(40,5,carColors[1]);
createCar(-45,-25,carColors[2]);
createCar(25,50,carColors[3]);
createCar(-60,50,carColors[4]);

// O'YINCHI HOLATI
let money=500;
let health=100;
let currentCar=null;
let missionIndex=0;
let missionComplete=false;

const missions=[
  'Shahar markaziga boring.',
  'Yaqin atrofdagi mashinaga o‘tiring.',
  'Ko‘chalarni aylanib chiqing.',
  'Yangi joylarni kashf eting!'
];

function message(text){
  const el=document.getElementById('notice');
  el.textContent=text;
  el.style.display='block';
  clearTimeout(message.timer);
  message.timer=setTimeout(()=>el.style.display='none',2500);
}

function updateHUD(){
  document.getElementById('moneyValue').textContent=money;
  document.getElementById('healthValue').textContent=health;
  document.getElementById('mission').innerHTML=
    '📍 <b>Vazifa</b><br>'+missions[missionIndex];
}

// BOSHQARUV
const keys={};
window.addEventListener('keydown',e=>{
  keys[e.key.toLowerCase()]=true;
  if(e.key.toLowerCase()==='e') toggleCar();
});
window.addEventListener('keyup',e=>{
  keys[e.key.toLowerCase()]=false;
});

document.querySelectorAll('[data-key]').forEach(btn=>{
  const key=btn.dataset.key;
  btn.addEventListener('pointerdown',e=>{
    e.preventDefault();
    keys[key]=true;
  });
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>{
    btn.addEventListener(ev,()=>keys[key]=false);
  });
});

document.getElementById('enterBtn').onclick=toggleCar;

function nearestCar(){
  let nearest=null;
  let distance=5;
  for(const car of cars){
    const d=car.mesh.position.distanceTo(player.position);
    if(d<distance){distance=d;nearest=car;}
  }
  return nearest;
}

function toggleCar(){
  if(currentCar){
    player.position.copy(currentCar.mesh.position);
    player.position.x+=3;
    player.visible=true;
    currentCar.occupied=false;
    currentCar=null;
    message('Siz mashinadan tushdingiz.');
    return;
  }

  const car=nearestCar();
  if(!car){
    message('Yaqinda mashina yo‘q.');
    return;
  }
  currentCar=car;
  car.occupied=true;
  player.visible=false;
  message('Mashinaga o‘tirdingiz!');
  if(missionIndex===1) completeMission();
}

// KAMERA
let cameraAngle=0;
let cameraDistance=9;
let dragging=false;
let lastX=0,lastY=0;

renderer.domElement.addEventListener('pointerdown',e=>{
  dragging=true;
  lastX=e.clientX;
  lastY=e.clientY;
});
window.addEventListener('pointerup',()=>dragging=false);
window.addEventListener('pointermove',e=>{
  if(!dragging)return;
  cameraAngle-=(e.clientX-lastX)*.005;
  cameraDistance=Math.max(4,Math.min(20,cameraDistance+(e.clientY-lastY)*.025));
  lastX=e.clientX;
  lastY=e.clientY;
});
window.addEventListener('wheel',e=>{
  cameraDistance=Math.max(4,Math.min(25,cameraDistance+e.deltaY*.01));
});

// VAZIFA
document.getElementById('missionBtn').onclick=()=>{
  message('Vazifa: '+missions[missionIndex]);
};

function completeMission(){
  money+=250;
  missionIndex=Math.min(missionIndex+1,missions.length-1);
  updateHUD();
  message('Vazifa bajarildi! +$250');
}

// O'YIN SIKLI
const clock=new THREE.Clock();
const forward=new THREE.Vector3();
const cameraTarget=new THREE.Vector3();

function animate(){
  requestAnimationFrame(animate);
  const delta=Math.min(clock.getDelta(),.05);

  if(currentCar){
    const car=currentCar.mesh;
    const acceleration=(keys.w?1:0)-(keys.s?1:0);
    currentCar.speed+=acceleration*delta*13;
    currentCar.speed*=Math.pow(.96,delta*60);
    currentCar.speed=THREE.MathUtils.clamp(currentCar.speed,-12,28);

    if(keys.a)car.rotation.y+=delta*1.8*(currentCar.speed>=0?1:-1);
    if(keys.d)car.rotation.y-=delta*1.8*(currentCar.speed>=0?1:-1);

    car.translateZ(-currentCar.speed*delta);
    player.position.copy(car.position);
    cameraTarget.copy(car.position);
  }else{
    let moving=false;
    const direction=new THREE.Vector3(
      (keys.d?1:0)-(keys.a?1:0),
      0,
      (keys.s?1:0)-(keys.w?1:0)
    );

    if(direction.lengthSq()>0){
      direction.normalize();
      const angle=Math.atan2(direction.x,direction.z);
      player.rotation.y=angle;
      player.position.addScaledVector(direction,delta*7);
      moving=true;
    }
    cameraTarget.copy(player.position);
  }

  camera.position.set(
    cameraTarget.x+Math.sin(cameraAngle)*cameraDistance,
    cameraTarget.y+5,
    cameraTarget.z+Math.cos(cameraAngle)*cameraDistance
  );
  camera.lookAt(cameraTarget.x,cameraTarget.y+1,cameraTarget.z);

  renderer.render(scene,camera);
}

window.addEventListener('resize',()=>{
  camera.aspect=window.innerWidth/window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth,window.innerHeight);
});

updateHUD();
animate();

console.log('VICE CITY LIFE ishga tushdi. Versiya:',VERSION);
