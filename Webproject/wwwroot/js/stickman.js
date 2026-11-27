(function () {
    const canvas = document.getElementById("fightCanvas");
    const ctx = canvas.getContext("2d");
    const p1HpEl = document.getElementById("p1Hp");
    const p2HpEl = document.getElementById("p2Hp");
    const timerEl = document.getElementById("fightTimer");
    const bannerEl = document.getElementById("fightBanner");
    const modeSelect = document.getElementById("fightMode");
    const p2Label = document.getElementById("p2Label");
    const restartBtn = document.getElementById("restartFightBtn");

    const GROUND_Y = 345;
    const GRAVITY = 0.65;
    const keys = {};
    let gameOver = false;
    let timeLeft = 60;
    let timerInterval = null;
    let startTime = Date.now();
    let totalHits = 0;

    function createFighter(x, color, facing) {
        return {
            x: x,
            y: GROUND_Y,
            vx: 0,
            vy: 0,
            color: color,
            facing: facing,
            hp: 100,
            blocking: false,
            attackType: null,
            attackTimer: 0,
            hitRegistered: false,
            cooldown: 0
        };
    }

    let p1, p2;

    function initMatch() {
        p1 = createFighter(200, "#38bdf8", 1);
        p2 = createFighter(700, "#f43f5e", -1);
        gameOver = false;
        timeLeft = 60;
        totalHits = 0;
        startTime = Date.now();
        bannerEl.classList.add("hidden");
        p2Label.textContent = modeSelect.value === "pve" ? "CPU (Red)" : "Player 2 (Red)";
        updateHud();

        if (timerInterval) clearInterval(timerInterval);
        timerInterval = setInterval(function () {
            if (gameOver) return;
            timeLeft--;
            timerEl.textContent = timeLeft;
            if (timeLeft <= 0) {
                endMatch(p1.hp >= p2.hp ? "Player 1 Wins by Time!" : "Player 2 Wins by Time!");
            }
        }, 1000);
    }

    function updateHud() {
        p1HpEl.style.width = Math.max(0, p1.hp) + "%";
        p2HpEl.style.width = Math.max(0, p2.hp) + "%";
        timerEl.textContent = timeLeft;
    }

    function triggerAttack(fighter, type) {
        if (fighter.cooldown > 0 || fighter.blocking) return;
        fighter.attackType = type;
        fighter.attackTimer = type === "punch" ? 12 : 18;
        fighter.cooldown = type === "punch" ? 20 : 30;
        fighter.hitRegistered = false;
    }

    function handleInputs() {
        p1.vx = 0;
        p1.blocking = Boolean(keys["KeyS"]);
        if (!p1.blocking) {
            if (keys["KeyA"]) { p1.vx = -5; p1.facing = -1; }
            if (keys["KeyD"]) { p1.vx = 5; p1.facing = 1; }
            if (keys["KeyW"] && p1.y >= GROUND_Y) { p1.vy = -13; }
            if (keys["KeyF"]) triggerAttack(p1, "punch");
            if (keys["KeyG"]) triggerAttack(p1, "kick");
        }

        if (modeSelect.value === "pvp") {
            p2.vx = 0;
            p2.blocking = Boolean(keys["ArrowDown"]);
            if (!p2.blocking) {
                if (keys["ArrowLeft"]) { p2.vx = -5; p2.facing = -1; }
                if (keys["ArrowRight"]) { p2.vx = 5; p2.facing = 1; }
                if (keys["ArrowUp"] && p2.y >= GROUND_Y) { p2.vy = -13; }
                if (keys["KeyK"]) triggerAttack(p2, "punch");
                if (keys["KeyL"]) triggerAttack(p2, "kick");
            }
        } else {
            runCpuAi();
        }
    }

    function runCpuAi() {
        const dist = p1.x - p2.x;
        p2.facing = dist >= 0 ? 1 : -1;
        p2.vx = 0;
        p2.blocking = false;

        if (Math.abs(dist) > 75) {
            p2.vx = p2.facing * 3.6;
        } else {
            if (p1.attackTimer > 0 && Math.random() < 0.45) {
                p2.blocking = true;
            } else if (p2.cooldown === 0 && Math.random() < 0.08) {
                triggerAttack(p2, Math.random() < 0.6 ? "punch" : "kick");
            }
        }
    }

    function updateFighter(attacker, defender) {
        attacker.x += attacker.vx;
        attacker.y += attacker.vy;
        if (attacker.y < GROUND_Y) {
            attacker.vy += GRAVITY;
        } else {
            attacker.y = GROUND_Y;
            attacker.vy = 0;
        }

        if (attacker.x < 40) attacker.x = 40;
        if (attacker.x > canvas.width - 40) attacker.x = canvas.width - 40;

        if (attacker.cooldown > 0) attacker.cooldown--;

        if (attacker.attackTimer > 0) {
            attacker.attackTimer--;
            const reach = attacker.attackType === "punch" ? 65 : 80;
            const dx = defender.x - attacker.x;
            const inFront = (attacker.facing === 1 && dx > 0 && dx <= reach) ||
                (attacker.facing === -1 && dx < 0 && Math.abs(dx) <= reach);

            if (!attacker.hitRegistered && inFront && Math.abs(attacker.y - defender.y) < 50) {
                attacker.hitRegistered = true;
                totalHits++;
                let dmg = attacker.attackType === "punch" ? 8 : 13;
                if (defender.blocking) dmg = Math.ceil(dmg * 0.25);
                defender.hp -= dmg;
                defender.x += attacker.facing * (defender.blocking ? 6 : 18);
                updateHud();

                if (defender.hp <= 0) {
                    const winner = attacker === p1 ? "Player 1 Wins!" : (modeSelect.value === "pve" ? "CPU Wins!" : "Player 2 Wins!");
                    endMatch(winner);
                }
            }
            if (attacker.attackTimer === 0) attacker.attackType = null;
        }
    }

    function drawStickman(f) {
        ctx.strokeStyle = f.color;
        ctx.lineWidth = 4;
        ctx.lineCap = "round";

        const headY = f.y - 85;
        ctx.beginPath();
        ctx.arc(f.x, headY, 14, 0, Math.PI * 2);
        ctx.stroke();

        // Body
        ctx.beginPath();
        ctx.moveTo(f.x, headY + 14);
        ctx.lineTo(f.x, f.y - 35);
        ctx.stroke();

        // Arms
        ctx.beginPath();
        ctx.moveTo(f.x, headY + 26);
        if (f.blocking) {
            ctx.lineTo(f.x + f.facing * 18, headY + 12);
            ctx.lineTo(f.x + f.facing * 18, headY + 34);
        } else if (f.attackType === "punch") {
            ctx.lineTo(f.x + f.facing * 55, headY + 24);
        } else {
            ctx.lineTo(f.x + f.facing * 22, headY + 42);
        }
        ctx.stroke();

        // Legs
        ctx.beginPath();
        ctx.moveTo(f.x, f.y - 35);
        ctx.lineTo(f.x - 16, f.y);
        ctx.moveTo(f.x, f.y - 35);
        if (f.attackType === "kick") {
            ctx.lineTo(f.x + f.facing * 65, f.y - 35);
        } else {
            ctx.lineTo(f.x + 16, f.y);
        }
        ctx.stroke();
    }

    function endMatch(message) {
        gameOver = true;
        clearInterval(timerInterval);
        bannerEl.textContent = message;
        bannerEl.classList.remove("hidden");

        const duration = Math.floor((Date.now() - startTime) / 1000);
        const p1Won = p1.hp > p2.hp;
        const score = p1Won ? Math.max(100, p1.hp * 5 + timeLeft * 3) : 50;
        window.GameBridge.submitResult("StickmanFight", p1Won ? "Win" : "Loss", score, totalHits, duration);
    }

    function loop() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (!gameOver) {
            handleInputs();
            updateFighter(p1, p2);
            updateFighter(p2, p1);
        }
        drawStickman(p1);
        drawStickman(p2);
        requestAnimationFrame(loop);
    }

    window.addEventListener("keydown", function (e) { keys[e.code] = true; });
    window.addEventListener("keyup", function (e) { keys[e.code] = false; });
    restartBtn.addEventListener("click", initMatch);
    modeSelect.addEventListener("change", initMatch);

    initMatch();
    loop();
})();