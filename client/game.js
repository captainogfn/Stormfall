// STORMFALL - CLEAN GAME VERSION

let scene, camera, renderer, player, clock;
let keys = {};
let gameStarted = false;

// Loot chests. Empty until chests are added to the world.
const chests = [];
// OBJECTS THE PLAYER CANNOT WALK THROUGH
const solidObjects = []; // buildings (rectangles)
const solidCircles = []; // tree trunks (circles)
const PLAYER_RADIUS = 0.6;
let playerSpeed = 8;
let verticalVelocity = 0;
let grounded = true;

let mobileJoystick = {
  active: false,
  x: 0,
  y: 0
};

let mobileButtons = {
  jump: false,
  sprint: false
};

// MOBILE CONTROLS
const mobileUI = document.createElement("div");

mobileUI.innerHTML = `
  <div id="joystick" style="
    position:fixed;
    left:25px;
    bottom:30px;
    width:125px;
    height:125px;
    border-radius:50%;
    background:#ffffff44;
    border:3px solid white;
    touch-action:none;
    z-index:100;
  ">
    <div id="stick" style="
      position:absolute;
      left:35px;
      top:35px;
      width:48px;
      height:48px;
      border-radius:50%;
      background:#ffffffbb;
    "></div>
  </div>

  <button id="jump" style="
    position:fixed;
    right:25px;
    bottom:35px;
    z-index:100;
  ">JUMP</button>

  <button id="sprint" style="
    position:fixed;
    right:25px;
    bottom:110px;
    z-index:100;
  ">RUN</button>
`;

document.body.appendChild(mobileUI);
mobileUI.style.display = "none";

const joystick = document.getElementById("joystick");
const stick = document.getElementById("stick");

function moveStick(e) {
  const rect = joystick.getBoundingClientRect();

  let x = e.clientX - rect.left - 62.5;
  let y = e.clientY - rect.top - 62.5;

  const distance = Math.sqrt(x*x + y*y);
  const max = 42;

  if (distance > max) {
    x = x / distance * max;
    y = y / distance * max;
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

joystick.addEventListener("pointerdown", e => {
  mobileJoystick.active = true;
  joystick.setPointerCapture(e.pointerId);
  moveStick(e);
});

joystick.addEventListener("pointermove", e => {
  if (mobileJoystick.active) moveStick(e);
});

joystick.addEventListener("pointerup", resetStick);
joystick.addEventListener("pointercancel", resetStick);

document.getElementById("jump").addEventListener("pointerdown", () => {
  mobileButtons.jump = true;
});

document.getElementById("jump").addEventListener("pointerup", () => {
  mobileButtons.jump = false;
});

document.getElementById("jump").addEventListener("pointercancel", () => {
  mobileButtons.jump = false;
});

document.getElementById("sprint").addEventListener("pointerdown", () => {
  mobileButtons.sprint = true;
});

document.getElementById("sprint").addEventListener("pointerup", () => {
  mobileButtons.sprint = false;
});

document.getElementById("sprint").addEventListener("pointercancel", () => {
  mobileButtons.sprint = false;
});
// MOBILE CAMERA LOOK
let cameraRotation = 0;
let cameraLookY = 0;
let cameraTouchX = 0;
let cameraTouchY = 0;
let cameraDragging = false;

// Attach camera-look controls. Called once the renderer exists.
function setupCameraLook() {
  renderer.domElement.style.touchAction = "none";

  renderer.domElement.addEventListener("pointerdown", e => {
    if (e.clientX > window.innerWidth * 0.35) {
      cameraDragging = true;
      cameraTouchX = e.clientX;
      cameraTouchY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    }
  });

  renderer.domElement.addEventListener("pointermove", e => {
    if (!cameraDragging) return;

    cameraRotation -= (e.clientX - cameraTouchX) * 0.005;
    cameraLookY += (e.clientY - cameraTouchY) * 0.005;

    cameraLookY = Math.max(-0.5, Math.min(0.8, cameraLookY));

    cameraTouchX = e.clientX;
    cameraTouchY = e.clientY;
  });

  renderer.domElement.addEventListener("pointerup", () => {
    cameraDragging = false;
  });

  renderer.domElement.addEventListener("pointercancel", () => {
    cameraDragging = false;
  });
}

// START GAME
function startGame() {
  if (gameStarted) return;

  if (typeof THREE === "undefined") {
    alert("Three.js did not load. Check your internet connection and script tags.");
    return;
  }

  gameStarted = true;

  document.getElementById("header").style.display = "none";
  document.getElementById("menu").style.display = "none";
  document.getElementById("game").style.display = "block";

  mobileUI.style.display = "block";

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
  setupCameraLook();

  clock = new THREE.Clock();

  // LIGHTING
  const sunlight = new THREE.DirectionalLight(0xffffff, 2);
  sunlight.position.set(50, 100, 50);
  scene.add(sunlight);

  scene.add(
    new THREE.HemisphereLight(0xffffff, 0x557744, 2)
  );

  // ISLAND
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(400, 400),
    new THREE.MeshStandardMaterial({ color: 0x75b94d })
  );

  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // OCEAN
  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(2000, 2000),
    new THREE.MeshStandardMaterial({ color: 0x268acb })
  );

  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -1;
  scene.add(ocean);

  // PLAYER
  player = new THREE.Group();

  const skin = new THREE.MeshStandardMaterial({
    color: 0xe4aa7b
  });

  const outfit = new THREE.MeshStandardMaterial({
    color: 0x2467b2
  });

  const dark = new THREE.MeshStandardMaterial({
    color: 0x243344
  });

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

  // BUILDINGS
  function building(x, z, width, depth, height, color) {
    const house = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      new THREE.MeshStandardMaterial({ color })
    );

    house.position.set(x, height / 2, z);
    scene.add(house);

    solidObjects.push({ x, z, width, depth });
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

  // TREES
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

    // Only the trunk is solid, so you can walk under the leaves
    solidCircles.push({ x, z, radius: 0.7 });
  }

  for (let i = 0; i < 45; i++) {
    const x = Math.random() * 300 - 150;
    const z = Math.random() * 300 - 150;

    if (Math.abs(x) > 45 || Math.abs(z) > 45) {
      tree(x, z);
    }
  }

  // CAMERA
  player.position.set(0, 0, 0);
  camera.position.set(0, 5, 10);
  camera.lookAt(0, 1, 0);

  // KEYBOARD
  window.addEventListener("keydown", e => {
    keys[e.key.toLowerCase()] = true;
  });

  window.addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false;
  });

  window.addEventListener("resize", resize);

  animate();
}

// RESIZE
function resize() {
  if (!camera || !renderer) return;

  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
}
// OPEN NEARBY LOOT CHESTS
function openNearbyChest() {
  for (const chest of chests) {
    if (chest.opened) continue;

    const distance = player.position.distanceTo(chest.object.position);

    if (distance < 5) {
      chest.opened = true;
      chest.object.children[1].rotation.x = -1;

      const weapons = ["Rifle", "Scatter", "Pickaxe"];
      const weapon = weapons[Math.floor(Math.random() * weapons.length)];

      alert("You found a " + weapon + "!");
      break;
    }
  }
}

window.addEventListener("keydown", e => {
  if (e.key.toLowerCase() === "e") {
    openNearbyChest();
  }
});
// COLLISION: push the player out of anything solid.
// Only the overlap is removed, so the player slides along walls and trunks.
function resolveCollisions(position) {
  // BUILDINGS
  for (let i = 0; i < solidObjects.length; i++) {
    const box = solidObjects[i];
    const halfW = box.width / 2;
    const halfD = box.depth / 2;
    const offsetX = position.x - box.x;
    const offsetZ = position.z - box.z;

    // Skip buildings that are too far away to touch
    if (
      Math.abs(offsetX) >= halfW + PLAYER_RADIUS ||
      Math.abs(offsetZ) >= halfD + PLAYER_RADIUS
    ) continue;

    // Distance from the player to the closest point on the building
    const dx = offsetX - Math.max(-halfW, Math.min(halfW, offsetX));
    const dz = offsetZ - Math.max(-halfD, Math.min(halfD, offsetZ));
    const distSq = dx * dx + dz * dz;

    if (distSq >= PLAYER_RADIUS * PLAYER_RADIUS) continue;

    if (distSq > 0) {
      const dist = Math.sqrt(distSq);
      const push = (PLAYER_RADIUS - dist) / dist;
      position.x += dx * push;
      position.z += dz * push;
    } else if (halfW - Math.abs(offsetX) < halfD - Math.abs(offsetZ)) {
      // Center is inside: exit through the nearest side wall
      position.x = box.x + (Math.sign(offsetX) || 1) * (halfW + PLAYER_RADIUS);
    } else {
      // Center is inside: exit through the nearest front or back wall
      position.z = box.z + (Math.sign(offsetZ) || 1) * (halfD + PLAYER_RADIUS);
    }
  }

  // TREES
  for (let i = 0; i < solidCircles.length; i++) {
    const circle = solidCircles[i];
    const dx = position.x - circle.x;
    const dz = position.z - circle.z;
    const minDist = circle.radius + PLAYER_RADIUS;
    const distSq = dx * dx + dz * dz;

    if (distSq >= minDist * minDist) continue;

    const dist = Math.sqrt(distSq);

    if (dist > 0) {
      const push = (minDist - dist) / dist;
      position.x += dx * push;
      position.z += dz * push;
    } else {
      position.x += minDist;
    }
  }
}

// GAME LOOP
function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  // MOVEMENT
  let moveX = 0;
  let moveZ = 0;

  if (keys.w || keys.arrowup) moveZ -= 1;
  if (keys.s || keys.arrowdown) moveZ += 1;
  if (keys.a || keys.arrowleft) moveX -= 1;
  if (keys.d || keys.arrowright) moveX += 1;

  moveX += mobileJoystick.x;
  moveZ += mobileJoystick.y;

  const length = Math.sqrt(moveX * moveX + moveZ * moveZ);

  if (length > 1) {
    moveX /= length;
    moveZ /= length;
  }

  const speed = mobileButtons.sprint
    ? playerSpeed * 1.6
    : playerSpeed;

  // Turn the input so "forward" means away from the camera
  const cos = Math.cos(cameraRotation);
  const sin = Math.sin(cameraRotation);
  const worldX = moveX * cos + moveZ * sin;
  const worldZ = moveZ * cos - moveX * sin;

  player.position.x += worldX * speed * delta;
  player.position.z += worldZ * speed * delta;

  // Stop the player entering buildings and trees
  resolveCollisions(player.position);

  // JUMP
  if ((keys[" "] || mobileButtons.jump) && grounded) {
    verticalVelocity = 8;
    grounded = false;
  }

  verticalVelocity -= 20 * delta;
  player.position.y += verticalVelocity * delta;

  if (player.position.y <= 0) {
    player.position.y = 0;
    verticalVelocity = 0;
    grounded = true;
  }

  // TURN PLAYER
  if (length > 0.1) {
    player.rotation.y = Math.atan2(worldX, worldZ);
  }

  // ISLAND BOUNDARIES
  player.position.x = THREE.MathUtils.clamp(
    player.position.x, -190, 190
  );

  player.position.z = THREE.MathUtils.clamp(
    player.position.z, -190, 190
  );
const target = new THREE.Vector3(
  player.position.x,
  player.position.y + 1,
  player.position.z
);
  // FOLLOW CAMERA
const cameraDistance = 10;
const cameraHeight = 5;

const cameraTarget = new THREE.Vector3(
  player.position.x + Math.sin(cameraRotation) * cameraDistance,
  player.position.y + cameraHeight + cameraLookY * 5,
  player.position.z + Math.cos(cameraRotation) * cameraDistance
);

camera.position.lerp(cameraTarget, 0.08);
 camera.lookAt(target);
renderer.render(scene, camera);
  }
