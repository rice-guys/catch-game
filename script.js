const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");   // the "paintbrush"

const player = { x: 280, y: canvas.height - 5, width: 80, height: 5, speed: 960};
const keys = {};   // remembers which keys are held down
const blockSize = 10;

let blocks = [];
let elapsed = 0;
let poisoned = false;
let score = 0;
let misses = 0;
let gameOver = false;
let allTimeHigh = Number(localStorage.getItem("highScore"));
let spawnTimer = 0;

document.addEventListener("keydown", (event) => {
  keys[event.key] = true;
});

document.addEventListener("keyup", (event) => {
  keys[event.key] = false;
});

function spawnBlock(elapsed) {
  poisoned = Math.random() < 0.2;
  blocks.push({ x: Math.random() * (canvas.width - blockSize), y: 0, size: blockSize, speed: 120 + 24 * Math.trunc(elapsed / 10), poisoned: poisoned});
}

function isTouching(player, block) {
    if (block.y + blockSize >= canvas.height - player.height &&
        player.x < block.x + block.size &&
        block.x < player.x + player.width) {
            return true;
        }
        return false;
}

function update(dt) {
  if (!gameOver) {
    if (keys["ArrowRight"] && player.x + player.width < canvas. width) {
      player.x += player.speed * dt;
    }
    if (keys["ArrowLeft"] && player.x > 0) {
      player.x -= player.speed * dt;
    }

    for (const block of blocks) {
      block.y += block.speed * dt;

      if (block.poisoned && isTouching(player, block)) {
          score -= 1;
      }
      if (!block.poisoned && isTouching(player, block)) {
          score += 1;
      }
      if (block.y + block.size >= canvas.height && !block.poisoned && !isTouching(player, block)) {
        misses ++;
      }
    }

    elapsed += dt;
    spawnTimer += dt;
    if (spawnTimer >= 0.5) {
      spawnBlock(elapsed);
      spawnTimer -= 0.5;
    }

    blocks = blocks.filter((block) => block.y + block.size < canvas.height); // changed from block.y < canvas.height
    blocks = blocks.filter((block) => !isTouching(player, block));

    if (misses >= 3) {
      gameOver = true;
    }
  }

  else {
    if (keys["Enter"])
    {
      blocks = [];
      elapsed = 0;
      poisoned = false;
      score = 0;
      misses = 0;
      gameOver = false;
      spawnTimer = 0;
    }
  }
}

function draw() {
  if (!gameOver) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "lightblue";
    ctx.fillRect(player.x, canvas.height - player.height, player.width, player.height);

    ctx.fillStyle = "white";
    ctx.font = "20px sans-serif";
    ctx.fillText(`Score: ${score}`, 10, 25);
    ctx.fillStyle = "red"
    ctx.fillText(`Misses: ${misses}/3`, 10, 50);
    
    for (const block of blocks)
    {
      if (block.poisoned) {
          ctx.fillStyle = "red";
      }
      else {
          ctx.fillStyle = "green";
      }
      ctx.fillRect(block.x, block.y, block.size, block.size);
    }
  }
  else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (score > Number(allTimeHigh)) {
      localStorage.setItem("highScore", score);
      allTimeHigh = score;
    }
    ctx.fillStyle = "red";
    ctx.font = "20px sans-serif";
    ctx.fillText("GAME OVER", 10, 25);
    ctx.fillText(`Final score: ${score}`, 10, 50);
    ctx.fillText(`All time high score: ${allTimeHigh}`, 10, 75);
    ctx.fillText("Press ENTER to restart", 10, 100);
  }
}

let lastTime = 0;

function loop(time) {
  const dt = Math.min((time - lastTime) / 1000, 0.05);   // seconds since last frame
  lastTime = time;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
