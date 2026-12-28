let canvas, ctx;
let player;
let keys = {};
let gameStarted = false;

function startGame() {
  if (gameStarted) return;
  gameStarted = true;

  document.querySelector("main").style.display = "none";
  document.querySelector("header").style.display = "none";

  canvas = document.createElement("canvas");
  ctx = canvas.getContext("2d");
  document.body.appendChild(canvas);

  canvas.style.position = "fixed";
  canvas.style.inset = "0";
  canvas.style.width = "100%";
  canvas.style.height = "100%";

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  resize();
  window.addEventListener("resize", resize);

  player = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    speed: 4,
    size: 18
  };

  window.addEventListener("keydown", e => {
    keys[e.key.toLowerCase()] = true;
  });

  window.addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false;
  });

  loop();
}

function update() {
  if (keys.w || keys.arrowup) player.y -= player.speed;
  if (keys.s || keys.arrowdown) player.y += player.speed;
  if (keys.a || keys.arrowleft) player.x -= player.speed;
  if (keys.d || keys.arrowright) player.x += player.speed;
}

function draw() {
  ctx.fillStyle = "#78b84a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#555";
  ctx.fillRect(100, 100, 180, 100);

  ctx.fillStyle = "#36aaff";
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.size, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "white";
  ctx.font = "20px Arial";
  ctx.fillText("STORMFALL", 20, 35);
}

function loop() {
  if (!gameStarted) return;
  update();
  draw();
  requestAnimationFrame(loop);
}
