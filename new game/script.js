
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");
const bestElement = document.getElementById("best");
const overlay = document.getElementById("overlay");
const message = document.getElementById("message");

const grid = 20;
const cells = canvas.width / grid;

let snake, food, dx, dy, score;
let timer = null;
let running = false;
let paused = false;

let best = Number(localStorage.getItem("snakeBest")) || 0;
bestElement.textContent = best;

function randomFood() {
    let position;

    do {
        position = {
            x: Math.floor(Math.random() * cells),
            y: Math.floor(Math.random() * cells)
        };
    } while (snake.some(part =>
        part.x === position.x && part.y === position.y
    ));

    return position;
}

function startGame() {
    clearInterval(timer);

    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];

    dx = 1;
    dy = 0;
    score = 0;

    scoreElement.textContent = score;
    food = randomFood();

    running = true;
    paused = false;

    overlay.classList.add("hidden");

    timer = setInterval(update, Number(
        document.getElementById("difficulty").value
    ));

    draw();
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Grid
    ctx.strokeStyle = "#14251e";
    ctx.lineWidth = 1;

    for (let i = 0; i <= canvas.width; i += grid) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
    }

    // Food
    ctx.shadowBlur = 18;
    ctx.shadowColor = "#ff304f";
    ctx.fillStyle = "#ff304f";

    ctx.beginPath();
    ctx.arc(
        food.x * grid + grid / 2,
        food.y * grid + grid / 2,
        7, 0, Math.PI * 2
    );
    ctx.fill();

    // Snake
    snake.forEach((part, index) => {
        ctx.shadowColor = "#39ff88";
        ctx.shadowBlur = 15;
        ctx.fillStyle = index === 0 ? "#ffffff" : "#39ff88";

        ctx.fillRect(
            part.x * grid + 2,
            part.y * grid + 2,
            grid - 4,
            grid - 4
        );
    });

    ctx.shadowBlur = 0;
}

function update() {
    if (!running || paused) return;

    const head = {
        x: snake[0].x + dx,
        y: snake[0].y + dy
    };

    // Wall collision
    if (
        head.x < 0 || head.x >= cells ||
        head.y < 0 || head.y >= cells
    ) {
        gameOver();
        return;
    }

    const eating = head.x === food.x && head.y === food.y;

    // Body collision
    const body = eating ? snake : snake.slice(0, -1);

    if (body.some(part =>
        part.x === head.x && part.y === head.y
    )) {
        gameOver();
        return;
    }

    snake.unshift(head);

    if (eating) {
        score += 10;
        scoreElement.textContent = score;

        if (score > best) {
            best = score;
            bestElement.textContent = best;
            localStorage.setItem("snakeBest", best);
        }

        food = randomFood();

        // Gradually increase speed
        const base = Number(
            document.getElementById("difficulty").value
        );

        clearInterval(timer);
        timer = setInterval(update, Math.max(40, base - score));
    } else {
        snake.pop();
    }

    draw();
}

function gameOver() {
    running = false;
    clearInterval(timer);

    message.textContent = "GAME OVER!";
    document.getElementById("startBtn").textContent = "PLAY AGAIN";
    overlay.classList.remove("hidden");
}

function changeDirection(x, y) {
    if (!running || paused) return;

    if (x === -dx && y === -dy) return;

    dx = x;
    dy = y;
}

document.addEventListener("keydown", e => {
    const key = e.key.toLowerCase();

    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
        e.preventDefault();
    }

    if (key === "arrowup" || key === "w") changeDirection(0, -1);
    if (key === "arrowdown" || key === "s") changeDirection(0, 1);
    if (key === "arrowleft" || key === "a") changeDirection(-1, 0);
    if (key === "arrowright" || key === "d") changeDirection(1, 0);

    if (key === " ") togglePause();
    if (key === "enter" && !running) startGame();
});

function togglePause() {
    if (!running) return;

    paused = !paused;

    if (paused) {
        message.textContent = "PAUSED";
        document.getElementById("startBtn").textContent = "RESUME";
        overlay.classList.remove("hidden");
    } else {
        overlay.classList.add("hidden");
    }
}

document.getElementById("startBtn").onclick = () => {
    if (running && paused) {
        togglePause();
    } else {
        startGame();
    }
};

document.getElementById("pauseBtn").onclick = togglePause;

document.getElementById("up").onclick = () => changeDirection(0, -1);
document.getElementById("down").onclick = () => changeDirection(0, 1);
document.getElementById("left").onclick = () => changeDirection(-1, 0);
document.getElementById("right").onclick = () => changeDirection(1, 0);

// Initial screen
ctx.fillStyle = "#07120f";
ctx.fillRect(0, 0, canvas.width, canvas.height);
