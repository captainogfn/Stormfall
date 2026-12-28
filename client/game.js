
let scene, camera, renderer, player, clock;
let keys = {};
let gameStarted = false;
let playerSpeed = 8;

function startGame() {
  if (gameStarted) return;
  gameStarted = true;

  document.getElementById("header").style.display = "none";
  document.getElementById("menu").style.display = "none";
  document.getElementById("game").style.display = "block";

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb);
  scene.fog = new THREE.Fog(0x87ceeb, 100, 450);

  camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  document.getElementById("game").appendChild(renderer.domElement);

  clock = new THREE.Clock();

  const sunlight = new THREE.DirectionalLight(0xffffff, 2);
  sunlight.position.set(50, 100, 50);
  scene.add(sunlight);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x557744, 2));

  // Island ground
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(400, 400),
    new THREE.MeshStandardMaterial({ color: 0x75b94d })
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // Ocean
  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(2000, 2000),
    new THREE.MeshStandardMaterial({ color: 0x268acb })
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -1;
  scene.add(ocean);

  // Player character
  player = new THREE.Group();

  const skin = new THREE.MeshStandardMaterial({ color: 0xe4aa7b });
  const outfit = new THREE.MeshStandardMaterial({ color: 0x2467b2 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x243344 });

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 1.1, 0.45),
    outfit
  );
  body.position.y = 1.35;
  player.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 16, 16),
    skin
  );
  head.position.y = 2.15;
  player.add(head);

  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.85, 0.35),
      dark
    );
    leg.position.set(side * 0.23, 0.42, 0);
    player.add(leg);

    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.9, 0.3),
      outfit
    );
    arm.position.set(side * 0.55, 1.35, 0);
    player.add(arm);
  }

  scene.add(player);

  // Buildings
  function building(x, z, width, depth, height, color) {
    const house = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      new THREE.MeshStandardMaterial({ color })
    );
    house.position.set(x, height / 2, z);
    scene.add(house);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(width * 0.8, 2, 4),
      new THREE.MeshStandardMaterial({ color: 0x633d2b })
    );
    roof.position.set(x, height + 1, z);
    roof.rotation.y = Math.PI / 4;
    scene.add(roof);
  }

  building(-20, -20, 12, 10, 8, 0xd9c39a);
  building(20, -25, 14, 12, 9, 0xb9c4cf);
  building(35, 20, 10, 10, 7, 0xd6a16a);
  building(-35, 25, 15, 12, 10, 0xc6d0d9);

  // Trees
  function tree(x, z) {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.7, 4),
      new THREE.MeshStandardMaterial({ color: 0x754522 })
    );
    trunk.position.set(x, 2, z);
    scene.add(trunk);

    const leaves = new THREE.Mesh(
      new THREE.ConeGeometry(3, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x247a35 })
    );
    leaves.position.set(x, 7, z);
    scene.add(leaves);
  }

  for (let i = 0; i < 45; i++) {
    const x = Math.random() * 300 - 150;
    const z = Math.random() * 300 - 150;
    if (Math.abs(x) > 45 || Math.abs(z) > 45) tree(x, z);
  }

  // Camera starting position
  player.position.set(0, 0, 0);
  camera.position.set(0, 5, 10);
  camera.lookAt(player.position.x, 1, player.position.z);

  window.addEventListener("keydown", e => {
    keys[e.key.toLowerCase()] = true;
  });

  window.addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false;
  });

  window.addEventListener("resize", resize);

  animate();
}

function resize() {
  if (!camera || !renderer) return;

  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  // Keyboard movement
let moveX = 0;
let moveZ = 0;

// Keyboard movement
let moveX = 0;
let moveZ = 0;

if (keys.w || keys.arrowup) moveZ -= 1;
if (keys.s || keys.arrowdown) moveZ += 1;
if (keys.a || keys.arrowleft) moveX -= 1;
if (keys.d || keys.arrowright) moveX += 1;

// Touchscreen joystick
moveX += mobileJoystick.x;
moveZ += mobileJoystick.y;

// Normalize movement
const length = Math.sqrt(moveX * moveX + moveZ * moveZ);

if (length > 1) {
  moveX /= length;
  moveZ /= length;
}

// Sprint
const speed = mobileButtons.sprint
  ? playerSpeed * 1.6
  : playerSpeed;

player.position.x += moveX * speed * delta;
player.position.z += moveZ * speed * delta;

// Turn character toward movement
if (length > 0.1) {
  player.rotation.y = Math.atan2(moveX, moveZ);
}
// Touchscreen joystick
moveX += mobileJoystick.x;
moveZ += mobileJoystick.y;

// Normalize movement
const length = Math.sqrt(moveX * moveX + moveZ * moveZ);

if (length > 1) {
  moveX /= length;
  moveZ /= length;
}

// Sprint
const speed = mobileButtons.sprint
  ? playerSpeed * 1.6
  : playerSpeed;

player.position.x += moveX * speed * delta;
player.position.z += moveZ * speed * delta;

// Turn character toward movement
if (length > 0.1) {
  player.rotation.y = Math.atan2(moveX, moveZ);
}

  player.position.x = THREE.MathUtils.clamp(player.position.x, -190, 190);
  player.position.z = THREE.MathUtils.clamp(player.position.z, -190, 190);

  const target = new THREE.Vector3(
    player.position.x,
    1,
    player.position.z
  );

  const cameraTarget = new THREE.Vector3(
    player.position.x,
    5,
    player.position.z + 10
  );

  camera.position.lerp(cameraTarget, 0.08);
  camera.lookAt(target);

  renderer.render(scene, camera);
}
// STORMFALL MOBILE CONTROLS

let mobileJoystick = {
  active: false,
  x: 0,
  y: 0
};

let mobileButtons = {
  jump: false,
  sprint: false
};

const mobileUI = document.createElement("div");

mobileUI.innerHTML = `
  <div id="joystick"
    style="
      position:fixed;
      left:35px;
      bottom:45px;
      width:125px;
      height:125px;
      border-radius:50%;
      background:#ffffff44;
      border:3px solid white;
      touch-action:none;
      z-index:10;">
    <div id="stick"
      style="
        position:absolute;
        width:48px;
        height:48px;
        left:35px;
        top:35px;
        border-radius:50%;
        background:#ffffffbb;">
    </div>
  </div>

  <button id="jump"
    style="position:fixed;right:35px;bottom:55px;z-index:10;">
    JUMP
  </button>

  <button id="sprint"
    style="position:fixed;right:35px;bottom:125px;z-index:10;">
    RUN
  </button>
`;

document.body.appendChild(mobileUI);

const joystick = document.getElementById("joystick");
const stick = document.getElementById("stick");

joystick.addEventListener("pointerdown", e => {
  mobileJoystick.active = true;
  joystick.setPointerCapture(e.pointerId);
  moveStick(e);
});

joystick.addEventListener("pointermove", e => {
  if (mobileJoystick.active) moveStick(e);
});

function moveStick(e) {
  const rect = joystick.getBoundingClientRect();

  let x = e.clientX - rect.left - 62.5;
  let y = e.clientY - rect.top - 62.5;

  const length = Math.sqrt(x*x + y*y);
  const max = 42;

  if (length > max) {
    x = x / length * max;
    y = y / length * max;
  }

  mobileJoystick.x = x / max;
  mobileJoystick.y = y / max;

  stick.style.left = `${35 + x}px`;
  stick.style.top = `${35 + y}px`;
}

function resetStick() {
  mobileJoystick.active = false;
  mobileJoystick.x = 0;
  mobileJoystick.y = 0;
  stick.style.left = "35px";
  stick.style.top = "35px";
}

joystick.addEventListener("pointerup", resetStick);
joystick.addEventListener("pointercancel", resetStick);

document.getElementById("jump").addEventListener("pointerdown", () => {
  mobileButtons.jump = true;
});

document.getElementById("jump").addEventListener("pointerup", () => {
  mobileButtons.jump = false;
});

document.getElementById("sprint").addEventListener("pointerdown", () => {
  mobileButtons.sprint = true;
});

document.getElementById("sprint").addEventListener("pointerup", () => {
  mobileButtons.sprint = false;
});
// STORMFALL MOBILE CONTROLS
let mobileJoystick = {
  active: false,
  x: 0,
  y: 0
};

let mobileButtons = {
  jump: false,
  sprint: false
};

const mobileUI = document.createElement("div");

mobileUI.innerHTML = `
  <div id="joystick" style="
    position:fixed;left:35px;bottom:45px;
    width:125px;height:125px;border-radius:50%;
    background:#ffffff44;border:3px solid white;
    touch-action:none;z-index:10;">
    <div id="stick" style="
      position:absolute;width:48px;height:48px;
      left:35px;top:35px;border-radius:50%;
      background:#ffffffbb;"></div>
  </div>
  <button id="jump" style="position:fixed;right:35px;bottom:55px;z-index:10;">JUMP</button>
  <button id="sprint" style="position:fixed;right:35px;bottom:125px;z-index:10;">RUN</button>
`;

document.body.appendChild(mobileUI);
mobileUI.style.display = "none";

const joystick = document.getElementById("joystick");
const stick = document.getElementById("stick");

joystick.addEventListener("pointerdown", e => {
  mobileJoystick.active = true;
  joystick.setPointerCapture(e.pointerId);
  moveStick(e);
});

joystick.addEventListener("pointermove", e => {
  if (mobileJoystick.active) moveStick(e);
});

function moveStick(e) {
  const rect = joystick.getBoundingClientRect();
  let x = e.clientX - rect.left - 62.5;
  let y = e.clientY - rect.top - 62.5;
  const length = Math.sqrt(x*x + y*y);
  const max = 42;

  if (length > max) {
    x = x / length * max;
    y = y / length * max;
  }

  mobileJoystick.x = x / max;
  mobileJoystick.y = y / max;
  stick.style.left = `${35 + x}px`;
  stick.style.top = `${35 + y}px`;
}

function resetStick() {
  mobileJoystick.active = false;
  mobileJoystick.x = 0;
  mobileJoystick.y = 0;
  stick.style.left = "35px";
  stick.style.top = "35px";
}

joystick.addEventListener("pointerup", resetStick);
joystick.addEventListener("pointercancel", resetStick);

document.getElementById("jump").addEventListener("pointerdown", () => {
  mobileButtons.jump = true;
});
document.getElementById("jump").addEventListener("pointerup", () => {
  mobileButtons.jump = false;
});
document.getElementById("sprint").addEventListener("pointerdown", () => {
  mobileButtons.sprint = true;
});
document.getElementById("sprint").addEventListener("pointerup", () => {
  mobileButtons.sprint = false;
});
