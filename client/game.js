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

// CAMERA COLLISION
const cameraBoxes = [];  // walls and roofs
const cameraRounds = []; // trunks and leaves
let cameraDistanceNow = null;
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

    // Shapes that block the camera: the walls, then the roof
    cameraBoxes.push({ x, z, halfW: width / 2, halfD: depth / 2, bottom: 0, top: height });
    const roofHalf = width * 0.8 * Math.SQRT1_2;
    cameraBoxes.push({ x, z, halfW: roofHalf, halfD: roofHalf, bottom: height, top: height + 2 });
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

    // The camera is blocked by both the trunk and the leaves
    cameraRounds.push({ x, z, bottom: 0, top: 4, r0: 0.7, r1: 0.5 });
    cameraRounds.push({ x, z, bottom: 3, top: 11, r0: 3, r1: 0 });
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

// How far along a line (0 to 1) the camera can go before hitting a box
function hitBox(from, dx, dy, dz, box, pad) {
  let enter = 0;
  let exit = 1;

  for (let axis = 0; axis < 3; axis++) {
    let start, dir, min, max;

    if (axis === 0) {
      start = from.x; dir = dx;
      min = box.x - box.halfW - pad; max = box.x + box.halfW + pad;
    } else if (axis === 1) {
      start = from.y; dir = dy;
      min = box.bottom - pad; max = box.top + pad;
    } else {
      start = from.z; dir = dz;
      min = box.z - box.halfD - pad; max = box.z + box.halfD + pad;
    }

    if (Math.abs(dir) < 1e-8) {
      if (start < min || start > max) return 1;
      continue;
    }

    const a = (min - start) / dir;
    const b = (max - start) / dir;
    enter = Math.max(enter, Math.min(a, b));
    exit = Math.min(exit, Math.max(a, b));

    if (enter > exit) return 1;
  }

  return enter;
}

// Same test for trunks (cylinders) and leaves (cones)
function hitRound(from, dx, dy, dz, shape, pad) {
  const bottom = shape.bottom - pad;
  const slope = (shape.r1 - shape.r0) / (shape.top - shape.bottom);
  let top = shape.top + pad;

  let enter = 0;
  let exit = 1;

  if (Math.abs(dy) < 1e-8) {
    if (from.y < bottom || from.y > top) return 1;
  } else {
    const a = (bottom - from.y) / dy;
    const b = (top - from.y) / dy;
    enter = Math.max(0, Math.min(a, b));
    exit = Math.min(1, Math.max(a, b));
    if (enter > exit) return 1;
  }

  const ox = from.x - shape.x;
  const oz = from.z - shape.z;
  // Radius of the shape (plus padding) at the line's starting height
  const r = shape.r0 + pad + slope * (from.y - shape.bottom);
  const dr = slope * dy;

  // Inside the shape when A*t*t + B*t + C <= 0
  const A = dx * dx + dz * dz - dr * dr;
  const B = 2 * (ox * dx + oz * dz - r * dr);
  const C = ox * ox + oz * oz - r * r;

  if (A * enter * enter + B * enter + C <= 0 && r + dr * enter >= 0) return enter;

  let first = 1;

  if (Math.abs(A) < 1e-8) {
    if (Math.abs(B) > 1e-8) {
      const t = -C / B;
      if (t >= enter && t <= exit && r + dr * t >= 0) first = t;
    }
  } else {
    const disc = B * B - 4 * A * C;
    if (disc < 0) return 1;
    const root = Math.sqrt(disc);

    for (let sign = -1; sign <= 1; sign += 2) {
      const t = (-B + sign * root) / (2 * A);
      if (t >= enter && t <= exit && r + dr * t >= 0 && t < first) first = t;
    }
  }

  return first;
}

// Fraction of the line from "from" to "to" that is clear of obstacles.
// skipInside ignores shapes whose padding already surrounds the start point.
function clearFraction(from, to, pad, skipInside) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dz = to.z - from.z;
  const reach = Math.sqrt(dx * dx + dz * dz) + pad;
  let nearest = 1;

  for (let i = 0; i < cameraBoxes.length; i++) {
    const box = cameraBoxes[i];

    // Skip anything too far away to matter
    if (
      Math.abs(box.x - from.x) > reach + box.halfW ||
      Math.abs(box.z - from.z) > reach + box.halfD
    ) continue;

    const t = hitBox(from, dx, dy, dz, box, pad);
    if (skipInside && t === 0) continue;
    if (t < nearest) nearest = t;
  }

  for (let i = 0; i < cameraRounds.length; i++) {
    const shape = cameraRounds[i];

    if (
      Math.abs(shape.x - from.x) > reach + shape.r0 ||
      Math.abs(shape.z - from.z) > reach + shape.r0
    ) continue;

    const t = hitRound(from, dx, dy, dz, shape, pad);
    if (skipInside && t === 0) continue;
    if (t < nearest) nearest = t;
  }

  return nearest;
}

// Reused every frame so iPhone memory isn't churned
let cameraPivot, cameraFollow, cameraGoal;

function updateCamera(delta) {
  if (!cameraPivot) {
    cameraPivot = new THREE.Vector3();
    cameraGoal = new THREE.Vector3();
    cameraFollow = camera.position.clone();
  }

  // The point on the player that the camera looks at
  cameraPivot.set(player.position.x, player.position.y + 1.1, player.position.z);

  // Normal camera position (same distance, height and smoothing as before)
  cameraGoal.set(
    player.position.x + Math.sin(cameraRotation) * 10,
    player.position.y + 5 + cameraLookY * 5,
    player.position.z + Math.cos(cameraRotation) * 10
  );
  cameraFollow.lerp(cameraGoal, 0.08);

  const dx = cameraFollow.x - cameraPivot.x;
  const dy = cameraFollow.y - cameraPivot.y;
  const dz = cameraFollow.z - cameraPivot.z;
  const length = Math.sqrt(dx * dx + dy * dy + dz * dz);

  // Where we would like to be (roomy), and the limit we must not pass
  const comfort = length * clearFraction(cameraPivot, cameraFollow, 0.6, true);
  const limit = length * clearFraction(cameraPivot, cameraFollow, 0.25, false);

  if (cameraDistanceNow === null) cameraDistanceNow = length;

  // Move in quickly, move back out gently
  const rate = comfort < cameraDistanceNow ? 14 : 4;
  cameraDistanceNow += (comfort - cameraDistanceNow) * (1 - Math.exp(-rate * delta));
  cameraDistanceNow = Math.min(cameraDistanceNow, limit);

  const fraction = length > 0 ? cameraDistanceNow / length : 0;

  // When squeezed close, rise up and look over the player's head
  const flat = Math.sqrt(dx * dx + dz * dz) * fraction;
  const lift = (Math.max(0, 3 - flat) / 3) * 2.2;

  cameraGoal.set(
    cameraPivot.x + dx * fraction,
    cameraPivot.y + dy * fraction + lift,
    cameraPivot.z + dz * fraction
  );

  // Make sure rising did not push the camera into a roof or leaves
  const safe = lift > 0 ? clearFraction(cameraPivot, cameraGoal, 0.25, false) : 1;

  camera.position.set(
    cameraPivot.x + (cameraGoal.x - cameraPivot.x) * safe,
    cameraPivot.y + (cameraGoal.y - cameraPivot.y) * safe,
    cameraPivot.z + (cameraGoal.z - cameraPivot.z) * safe
  );
  camera.lookAt(cameraPivot);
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
  // FOLLOW CAMERA
  updateCamera(delta);

  renderer.render(scene, camera);
  }
