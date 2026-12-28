const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");

document.body.appendChild(canvas);

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const player = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  speed: 4,
  size: 18,
  color: "#36aaff"
};

const keys = {};

window.addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;
});

window.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

function update() {
  if (keys.w || keys.arrowup) player.y -= player.speed;
  if (keys.s || keys.arrowdown) player.y += player.speed;
  if (keys.a || keys.arrowleft) player.x -= player.speed;
  if (keys.d || keys.arrowright) player.x += player.speed;

  player.x = Math.max(0, Math.min(canvas.width, player.x));
  player.y = Math.max(0, Math.min(canvas.height, player.y));
}

function draw() {
  ctx.fillStyle = "#7cba54";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#333333";
  ctx.fillRect(100, 100, 180, 100);

  ctx.fillStyle = "#36aaff";
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.size, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "white";
  ctx.font = "18px Arial";
  ctx.fillText("STORMFALL", 20, 30);
  ctx.fillText("WASD / Arrow keys to move", 20, 55);
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

loop();
