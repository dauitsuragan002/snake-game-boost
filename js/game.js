class SnakeGame {
    constructor() {
        this.canvas = document.getElementById("gameCanvas");
        this.ctx = this.canvas.getContext("2d");
        this.scoreEl = document.getElementById("score");
        this.highScoreEl = document.getElementById("highScore");
        this.overlay = document.getElementById("overlay");
        this.statusTitle = document.getElementById("statusTitle");
        this.statusDesc = document.getElementById("statusDesc");
        this.startBtn = document.getElementById("startBtn");

        this.canvas.width = CONFIG.CANVAS_SIZE;
        this.canvas.height = CONFIG.CANVAS_SIZE;
        this.tileCount = CONFIG.CANVAS_SIZE / CONFIG.GRID_SIZE;

        this.snake = [];
        this.food = {};
        this.dx = 0;
        this.dy = 0;
        this.directionQueue = [];
        this.score = 0;
        this.highScore = this.loadHighScore();
        this.isRunning = false;
        this.gameInterval = null;

        this.highScoreEl.textContent = this.highScore;

        this.input = new InputHandler({
            onDirection: (dir) => this.queueDirection(dir),
            onStart: () => this.start(),
            isRunning: () => this.isRunning
        });

        this.startBtn.addEventListener("click", () => this.start());
        this.drawBackground();
    }

    loadHighScore() {
        try {
            return parseInt(localStorage.getItem(CONFIG.STORAGE_KEY), 10) || 0;
        } catch {
            return 0;
        }
    }

    saveHighScore(value) {
        try {
            localStorage.setItem(CONFIG.STORAGE_KEY, value);
        } catch {
            // Жергілікті жады бұғатталса, қате шығармау
        }
    }

    start() {
        this.snake = [
            { x: 10, y: 10 },
            { x: 9, y: 10 },
            { x: 8, y: 10 }
        ];
        this.dx = 1;
        this.dy = 0;
        this.directionQueue = [];
        this.score = 0;
        this.scoreEl.textContent = this.score;
        this.isRunning = true;
        this.overlay.classList.add("hidden");

        this.spawnFood();

        if (this.gameInterval) clearInterval(this.gameInterval);
        this.gameInterval = setInterval(() => this.loop(), CONFIG.GAME_SPEED);
    }

    spawnFood() {
        let valid = false;
        while (!valid) {
            this.food = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
            valid = !this.snake.some(part => part.x === this.food.x && part.y === this.food.y);
        }
    }

    queueDirection(dir) {
        if (!this.isRunning || this.directionQueue.length >= 2) return;

        const lastDir = this.directionQueue.length > 0
            ? this.directionQueue[this.directionQueue.length - 1]
            : { dx: this.dx, dy: this.dy };

        const moves = {
            UP: { dx: 0, dy: -1, invalidDy: 1 },
            DOWN: { dx: 0, dy: 1, invalidDy: -1 },
            LEFT: { dx: -1, dy: 0, invalidDx: 1 },
            RIGHT: { dx: 1, dy: 0, invalidDx: -1 }
        };

        const move = moves[dir];
        if (!move) return;

        if (move.dy !== undefined && lastDir.dy !== move.invalidDy && lastDir.dy !== move.dy) {
            this.directionQueue.push({ dx: move.dx, dy: move.dy });
        } else if (move.dx !== undefined && lastDir.dx !== move.invalidDx && lastDir.dx !== move.dx) {
            this.directionQueue.push({ dx: move.dx, dy: move.dy });
        }
    }

    loop() {
        this.update();
        if (this.isRunning) {
            this.draw();
        }
    }

    update() {
        if (this.directionQueue.length > 0) {
            const nextDir = this.directionQueue.shift();
            this.dx = nextDir.dx;
            this.dy = nextDir.dy;
        }

        const head = { x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy };

        // Қабырғаға немесе өзіне соғылуын тексеру
        const hitWall = head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount;
        const hitSelf = this.snake.some(part => part.x === head.x && part.y === head.y);

        if (hitWall || hitSelf) {
            this.gameOver();
            return;
        }

        this.snake.unshift(head);

        if (head.x === this.food.x && head.y === this.food.y) {
            this.updateScore(CONFIG.POINTS_PER_FOOD);
            this.spawnFood();
        } else {
            this.snake.pop();
        }
    }

    updateScore(points) {
        this.score += points;
        this.scoreEl.textContent = this.score;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.highScoreEl.textContent = this.highScore;
            this.saveHighScore(this.highScore);
        }
    }

    draw() {
        this.drawBackground();
        this.drawFood();
        this.drawSnake();
    }

    drawBackground() {
        const size = CONFIG.GRID_SIZE;
        this.ctx.fillStyle = CONFIG.COLORS.BACKGROUND;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.strokeStyle = CONFIG.COLORS.GRID;
        this.ctx.lineWidth = 0.5;
        for (let i = 0; i < this.tileCount; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * size, 0);
            this.ctx.lineTo(i * size, this.canvas.height);
            this.ctx.stroke();

            this.ctx.beginPath();
            this.ctx.moveTo(0, i * size);
            this.ctx.lineTo(this.canvas.width, i * size);
            this.ctx.stroke();
        }
    }

    drawFood() {
        const size = CONFIG.GRID_SIZE;
        this.ctx.fillStyle = CONFIG.COLORS.FOOD;
        this.ctx.beginPath();
        this.ctx.arc(
            this.food.x * size + size / 2,
            this.food.y * size + size / 2,
            size / 2 - 2,
            0,
            Math.PI * 2
        );
        this.ctx.fill();
    }

    drawSnake() {
        const size = CONFIG.GRID_SIZE;
        this.snake.forEach((part, index) => {
            this.ctx.fillStyle = index === 0 ? CONFIG.COLORS.SNAKE_HEAD : CONFIG.COLORS.SNAKE_BODY;
            this.ctx.fillRect(
                part.x * size + 1,
                part.y * size + 1,
                size - 2,
                size - 2
            );
        });
    }

    gameOver() {
        this.isRunning = false;
        clearInterval(this.gameInterval);
        this.statusTitle.textContent = "Ойын аяқталды!";
        this.statusTitle.classList.add("game-over");
        this.statusDesc.textContent = `Сіздің жинаған ұпайыңыз: ${this.score}`;
        this.startBtn.textContent = "Қайта ойнау";
        this.overlay.classList.remove("hidden");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    new SnakeGame();
});
