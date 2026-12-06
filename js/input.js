class InputHandler {
    constructor({ onDirection, onStart, isRunning }) {
        this.onDirection = onDirection;
        this.onStart = onStart;
        this.isRunning = isRunning;

        this.touchStartX = 0;
        this.touchStartY = 0;

        this.initKeyboard();
        this.initTouch();
    }

    initKeyboard() {
        window.addEventListener("keydown", (e) => {
            if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
                e.preventDefault();
            }

            if (!this.isRunning() && e.key === "Enter") {
                this.onStart();
                return;
            }

            const keyMap = {
                ArrowUp: "UP", w: "UP", W: "UP",
                ArrowDown: "DOWN", s: "DOWN", S: "DOWN",
                ArrowLeft: "LEFT", a: "LEFT", A: "LEFT",
                ArrowRight: "RIGHT", d: "RIGHT", D: "RIGHT"
            };

            if (keyMap[e.key]) {
                this.onDirection(keyMap[e.key]);
            }
        });
    }

    initTouch() {
        document.addEventListener("touchstart", (e) => {
            if (!this.isRunning()) return;
            this.touchStartX = e.touches[0].clientX;
            this.touchStartY = e.touches[0].clientY;
        }, { passive: true });

        document.addEventListener("touchmove", (e) => {
            if (!this.isRunning()) return;
            e.preventDefault();

            const touchEndX = e.touches[0].clientX;
            const touchEndY = e.touches[0].clientY;

            const diffX = touchEndX - this.touchStartX;
            const diffY = touchEndY - this.touchStartY;

            if (Math.abs(diffX) > CONFIG.SWIPE_THRESHOLD || Math.abs(diffY) > CONFIG.SWIPE_THRESHOLD) {
                if (Math.abs(diffX) > Math.abs(diffY)) {
                    this.onDirection(diffX > 0 ? "RIGHT" : "LEFT");
                } else {
                    this.onDirection(diffY > 0 ? "DOWN" : "UP");
                }
                this.touchStartX = touchEndX;
                this.touchStartY = touchEndY;
            }
        }, { passive: false });
    }
}
