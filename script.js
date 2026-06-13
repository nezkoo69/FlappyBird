const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");

const birdImage = new Image();
birdImage.src = "assets/bird.png";

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

const bird = {
    x: 150,
    y: window.innerHeight / 2,
    width: 70,
    height: 55,
    velocity: 0
};

const gravity = 0.5;
const jumpForce = -8;

let pipes = [];
let score = 0;
let gameOver = false;

let countdown = 3;
let gameStarted = false;
let showGo = false;

function createPipe() {

    const gap = 220;

    const topHeight =
        Math.random() *
        (canvas.height - 450) +
        100;

    pipes.push({
        x: canvas.width,
        width: 80,
        topHeight: topHeight,
        bottomY: topHeight + gap,
        passed: false
    });
}

function jump() {

    if (gameOver) {
        location.reload();
        return;
    }

    if (!gameStarted) return;

    bird.velocity = jumpForce;
}

document.addEventListener("keydown", e => {
    if (e.code === "Space") {
        e.preventDefault();
        jump();
    }
});

canvas.addEventListener("click", jump);

function startCountdown() {

    const timer = setInterval(() => {

        countdown--;

        if (countdown <= 0) {

            clearInterval(timer);

            showGo = true;

            setTimeout(() => {
                showGo = false;
                gameStarted = true;
            }, 800);
        }

    }, 1000);
}

function update() {

    if (gameOver) return;
    if (!gameStarted) return;

    bird.velocity += gravity;
    bird.y += bird.velocity;

    // Collision plafond / sol
    if (
        bird.y - bird.height / 2 < 0 ||
        bird.y + bird.height / 2 > canvas.height - 50
    ) {
        endGame();
    }

    if (
        pipes.length === 0 ||
        pipes[pipes.length - 1].x < canvas.width - 350
    ) {
        createPipe();
    }

    pipes.forEach(pipe => {

        pipe.x -= 4;

        // Collision tuyaux
        if (
            bird.x + bird.width / 2 > pipe.x &&
            bird.x - bird.width / 2 < pipe.x + pipe.width
        ) {

            if (
                bird.y - bird.height / 2 < pipe.topHeight ||
                bird.y + bird.height / 2 > pipe.bottomY
            ) {
                endGame();
            }
        }

        // Score
        if (
            !pipe.passed &&
            pipe.x + pipe.width < bird.x
        ) {
            pipe.passed = true;
            score++;
            scoreElement.textContent = score;
        }
    });

    pipes = pipes.filter(
        pipe => pipe.x + pipe.width > 0
    );
}

function drawBackground() {

    ctx.fillStyle = "#87CEEB";
    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    // Nuages
    ctx.fillStyle = "rgba(255,255,255,0.8)";

    for (let i = 0; i < 6; i++) {

        const x =
            ((i * 350) + (Date.now() / 80))
            % (canvas.width + 400);

        ctx.beginPath();
        ctx.arc(x, 100, 30, 0, Math.PI * 2);
        ctx.arc(x + 30, 90, 40, 0, Math.PI * 2);
        ctx.arc(x + 60, 100, 30, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawBird() {

    if (!birdImage.complete) return;

    ctx.save();

    const rotation = Math.max(
        -0.4,
        Math.min(bird.velocity * 0.05, 1)
    );

    ctx.translate(bird.x, bird.y);
    ctx.rotate(rotation);

    ctx.drawImage(
        birdImage,
        -bird.width / 2,
        -bird.height / 2,
        bird.width,
        bird.height
    );

    ctx.restore();
}

function drawPipes() {

    pipes.forEach(pipe => {

        ctx.fillStyle = "#2ecc71";

        ctx.fillRect(
            pipe.x,
            0,
            pipe.width,
            pipe.topHeight
        );

        ctx.fillRect(
            pipe.x,
            pipe.bottomY,
            pipe.width,
            canvas.height
        );

        // Bordures
        ctx.fillStyle = "#27ae60";

        ctx.fillRect(
            pipe.x - 5,
            pipe.topHeight - 20,
            pipe.width + 10,
            20
        );

        ctx.fillRect(
            pipe.x - 5,
            pipe.bottomY,
            pipe.width + 10,
            20
        );
    });
}

function drawGround() {

    ctx.fillStyle = "#c2b280";

    ctx.fillRect(
        0,
        canvas.height - 50,
        canvas.width,
        50
    );
}

function drawCountdown() {

    if (!gameStarted && !showGo) {

        ctx.fillStyle = "rgba(0,0,0,0.4)";
        ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        ctx.fillStyle = "white";
        ctx.textAlign = "center";

        ctx.font = "120px Arial";

        ctx.fillText(
            countdown,
            canvas.width / 2,
            canvas.height / 2
        );

        ctx.font = "35px Arial";

        ctx.fillText(
            "Prépare-toi !",
            canvas.width / 2,
            canvas.height / 2 + 80
        );
    }

    if (showGo) {

        ctx.fillStyle = "rgba(0,0,0,0.4)";
        ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        ctx.fillStyle = "#00ff66";
        ctx.textAlign = "center";
        ctx.font = "140px Arial";

        ctx.fillText(
            "GO !",
            canvas.width / 2,
            canvas.height / 2
        );
    }
}

function drawGameOver() {

    if (!gameOver) return;

    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    ctx.fillStyle = "white";
    ctx.textAlign = "center";

    ctx.font = "70px Arial";

    ctx.fillText(
        "GAME OVER",
        canvas.width / 2,
        canvas.height / 2
    );

    ctx.font = "30px Arial";

    ctx.fillText(
        "Clique ou ESPACE pour recommencer",
        canvas.width / 2,
        canvas.height / 2 + 60
    );
}

function draw() {

    drawBackground();
    drawPipes();
    drawGround();
    drawBird();
    drawCountdown();
    drawGameOver();
}

function endGame() {
    gameOver = true;
}

function gameLoop() {

    update();
    draw();

    requestAnimationFrame(gameLoop);
}

birdImage.onload = () => {
    startCountdown();
    gameLoop();
};