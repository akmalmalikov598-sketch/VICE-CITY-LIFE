
import * as THREE from "three";

const loading = document.getElementById("loading");
const errorBox = document.getElementById("error");

function showError(error) {
  console.error(error);
  if (errorBox) {
    errorBox.style.display = "block";
    errorBox.textContent = "O‘yin xatosi: " + error.message;
  }
  if (loading) loading.style.display = "none";
}

window.addEventListener("error", (event) => {
  showError(event.error || new Error(event.message));
});

window.addEventListener("unhandledrejection", (event) => {
  showError(event.reason instanceof Error
    ? event.reason
    : new Error(String(event.reason)));
});

try {
  const canvas = document.getElementById("gameCanvas");

  if (!canvas) {
    throw new Error("gameCanvas topilmadi");
  }

  const style = document.createElement("style");
  style.textContent = `
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #87ceeb;
      font-family: Arial, sans-serif;
    }
    #gameCanvas {
      width: 100%;
      height: 100%;
      display: block;
      touch-action: none;
    }
    #loading {
      position: fixed;
      inset: 0;
      z-index: 100;
      background: #101820;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
    }
    #loading h1 { color: #35d0ff; letter-spacing: 3px; }
    #error {
      display: none;
      position: fixed;
      z-index: 200;
      left: 10px;
      right: 10px;
      bottom: 10px;
      padding: 14px;
      color: white;
      background: #991b1b;
      border-radius: 8px;
    }
    #hud {
      position: fixed;
      z-index: 10;
      top: 15px;
      left: 15px;
      color: white;
      background: #101820cc;
      padding: 14px;
      border-radius: 10px;
      line-height: 1.7;
      pointer-events: none;
    }
    #controls {
      position: fixed;
      z-index: 10;
      bottom: 25px;
      left: 20px;
      display: grid;
      grid-template-columns: 55px 55px 55px;
      gap: 6px;
    }
    #controls button, #action {
      border: 1px solid #ffffff80;
      border-radius: 12px;
      background: #101820bb;
      color: white;
      font-size: 20px;
      width: 55px;
      height: 55px;
      touch-action: none;
    }
    #action {
      position: fixed;
      right: 20px;
      bottom: 35px;
      width: 75px;
      height: 75px;
      font-size: 14px;
    }
    #controls button:active, #action:active {
      background: #168bd1;
    }
    @media (min-width: 900px) {
      #controls, #action { opacity: .65; }
    }
  `;
  document.head.appendChild(style);

  const hud = document.createElement("div");
  hud.id = "hud";
  hud.innerHTML = `
    <b>VICE CITY LIFE</b><br>
    💵 Pul: $<span id="money">500</span><br>
    ❤️ Sog‘liq: <span id="health">100</span><br>
    🚶 Holat: <span id="status">Piyoda</span><br>
    <small>WASD — yurish | E — mashina</small>
  `;
  document.body.appendChild(hud);

  const controls = document.createElement("div");
  controls.id = "controls";
  controls.innerHTML = `
    <span></span><button data-key="KeyW">▲</button><span></span>
    <button data-key="KeyA">◀</button>
    <button data-key="KeyS">▼</button>
    <button data-key="KeyD">▶</button>
  `;
  document.body.appendChild(controls);

  const action = document.createElement("button");
  action.id = "action";
  action.textContent = "E / AKSIYA";
  document.body.appendChild(action);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb);
  scene.fog = new THREE.Fog(0x87ceeb, 100, 450);

  const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance"
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x53634b, 2));

  const sunlight = new THREE.DirectionalLight(0xffffff, 2);
  sunlight.position.set(80, 120, 50);
  sunlight.castShadow = true;
  scene.add(sunlight);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1000, 1000),
    new THREE.MeshStandardMaterial({ color: 0x59a65b })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const roadMaterial = new THREE.MeshStandardMaterial({
    color: 0x30343b
  });

  const roadLineMaterial = new THREE.MeshStandardMaterial({
    color: 0xf5dc70
  });

  function makeRoad(x, z, width, depth) {
    const road = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.12, depth),
      roadMaterial
    );
    road.position.set(x, 0.06, z);
    road.receiveShadow = true;
    scene.add(road);

    if (width > depth) {
      for (let i = -width / 2 + 3; i < width / 2; i += 8) {
        const line = new THREE.Mesh(
          new THREE.BoxGeometry(3, 0.025, 0.16),
          roadLineMaterial
        );
        line.position.set(x + i, 0.13, z);
        scene.add(line);
      }
    }
  }

  for (let i = -400; i <= 400; i += 80) {
    makeRoad(i, 0, 18, 850);
    makeRoad(0, i, 850, 18);
  }

  const buildingColors = [
    0xe5ad8a, 0xe9d9b4, 0xc1d5d9,
    0xd5a6a6, 0xb7c5a2, 0xf0d5a3
  ];

  function makeBuilding(x, z) {
    const width = 18 + Math.random() * 22;
    const depth = 18 + Math.random() * 22;
    const height = 15 + Math.random() * 65;

    const building = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      new THREE.MeshStandardMaterial({
        color: buildingColors[
          Math.floor(Math.random() * buildingColors.length)
        ],
        roughness: 0.8
      })
    );

    building.position.set(x, height / 2, z);
    building.castShadow = true;
    building.receiveShadow = true;
    scene.add(building);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.5, 1, depth + 0.5),
      new THREE.MeshStandardMaterial({ color: 0x777777 })
    );
    roof.position.set(x, height + 0.5, z);
    scene.add(roof);
  }

  for (let x = -360; x <= 360; x += 45) {
    for (let z = -360; z <= 360; z += 45) {
      if (Math.abs(x % 80) < 20 || Math.abs(z % 80) < 20) {
        continue;
      }
      makeBuilding(x + Math.random() * 10, z + Math.random() * 10);
    }
  }

  const player = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.55, 1.1, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0x1769aa })
  );
  body.position.y = 1.15;
  body.castShadow = true;
  player.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xe0ac82 })
  );
  head.position.y = 2.15;
  head.castShadow = true;
  player.add(head);

  player.position.set(5, 0, 5);
  scene.add(player);

  function makeCar(x, z, color) {
    const car = new THREE.Group();

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 1, 2.1),
      new THREE.MeshStandardMaterial({ color, metalness: 0.25 })
    );
    base.position.y = 0.8;
    base.castShadow = true;
    car.add(base);

    const top = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.85, 1.8),
      new THREE.MeshStandardMaterial({ color: 0xb8d9e8 })
    );
    top.position.set(-0.2, 1.65, 0);
    car.add(top);

    const wheels = [];
    for (const wx of [-1.35, 1.35]) {
      for (const wz of [-1.05, 1.05]) {
        const wheel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.48, 0.48, 0.3, 16),
          new THREE.MeshStandardMaterial({ color: 0x171717 })
        );
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(wx, 0.48, wz);
        car.add(wheel);
        wheels.push(wheel);
      }
    }

    car.position.set(x, 0, z);
    car.userData.wheels = wheels;
    scene.add(car);
    return car;
  }

  const cars = [
    makeCar(12, 14, 0xe53e3e),
    makeCar(-35, 22, 0x2374d8),
    makeCar(45, -20, 0xf0d12f),
    makeCar(-65, -55, 0xeeeeee)
  ];

  const keys = {};
  const clock = new THREE.Clock();

  let money = 500;
  let health = 100;
  let inCar = false;
  let currentCar = null;
  let cameraAngle = 0;
  let cameraDistance = 12;
  let cameraHeight = 7;

  function updateHUD() {
    document.getElementById("money").textContent = money;
    document.getElementById("health").textContent = health;
    document.getElementById("status").textContent =
      inCar ? "Mashina ichida" : "Piyoda";
  }

  window.addEventListener("keydown", (event) => {
    keys[event.code] = true;

    if (event.code === "KeyE" && !event.repeat) {
      toggleCar();
    }
  });

  window.addEventListener("keyup", (event) => {
    keys[event.code] = false;
  });

  document.querySelectorAll("[data-key]").forEach((button) => {
    const key = button.dataset.key;

    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      keys[key] = true;
      button.setPointerCapture(event.pointerId);
    });

    const release = () => {
      keys[key] = false;
    };

    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  });

  action.addEventListener("click", toggleCar);

  function toggleCar() {
    if (!inCar) {
      let nearest = null;
      let nearestDistance = 6;

      for (const car of cars) {
        const distance = player.position.distanceTo(car.position);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = car;
        }
      }

      if (nearest) {
        currentCar = nearest;
        inCar = true;
      }
    } else {
      inCar = false;
      player.position.copy(currentCar.position);
      player.position.x += 3;
      currentCar = null;
    }

    updateHUD();
  }

  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  renderer.domElement.addEventListener("pointerdown", (event) => {
    dragging = true;
    lastX = event.clientX;
    lastY = event.clientY;
  });

  window.addEventListener("pointerup", () => {
    dragging = false;
  });

  window.addEventListener("pointermove", (event) => {
    if (!dragging) return;

    cameraAngle -= (event.clientX - lastX) * 0.005;
    cameraHeight += (event.clientY - lastY) * 0.025;
    cameraHeight = THREE.MathUtils.clamp(cameraHeight, 3, 18);

    lastX = event.clientX;
    lastY = event.clientY;
  });

  renderer.domElement.addEventListener("wheel", (event) => {
    cameraDistance += event.deltaY * 0.01;
    cameraDistance = THREE.MathUtils.clamp(cameraDistance, 5, 25);
  });

  function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    let moveX = 0;
    let moveZ = 0;

    if (keys.KeyW || keys.ArrowUp) moveZ -= 1;
    if (keys.KeyS || keys.ArrowDown) moveZ += 1;
    if (keys.KeyA || keys.ArrowLeft) moveX -= 1;
    if (keys.KeyD || keys.ArrowRight) moveX += 1;

    const moving = Math.abs(moveX) + Math.abs(moveZ) > 0;

    if (moving) {
      const length = Math.hypot(moveX, moveZ);
      moveX /= length;
      moveZ /= length;

      const speed = inCar ? 24 : 7;
      const sin = Math.sin(cameraAngle);
      const cos = Math.cos(cameraAngle);

      const dx = (moveX * cos + moveZ * sin) * speed * delta;
      const dz = (-moveX * sin + moveZ * cos) * speed * delta;

      if (inCar && currentCar) {
        currentCar.position.x += dx;
        currentCar.position.z += dz;
        currentCar.rotation.y = Math.atan2(dx, dz);
        currentCar.userData.wheels.forEach(wheel => {
          wheel.rotation.z += speed * delta;
        });
        player.position.copy(currentCar.position);
      } else {
        player.position.x += dx;
        player.position.z += dz;
        player.rotation.y = Math.atan2(dx, dz);
      }
    }

    const target = inCar && currentCar
      ? currentCar.position
      : player.position;

    const cameraX = target.x + Math.sin(cameraAngle) * cameraDistance;
    const cameraZ = target.z + Math.cos(cameraAngle) * cameraDistance;

    camera.position.set(
      cameraX,
      target.y + cameraHeight,
      cameraZ
    );

    camera.lookAt(target.x, target.y + 1, target.z);

    renderer.render(scene, camera);
  }

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  });

  updateHUD();
  animate();

  if (loading) loading.style.display = "none";

} catch (error) {
  showError(error);
}
