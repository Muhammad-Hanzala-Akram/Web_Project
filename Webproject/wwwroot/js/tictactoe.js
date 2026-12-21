(function () {
    const LINES = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    let board, current, gameOver, moveCounter, startTime, busy, resultSent;
    const tally = { X: 0, O: 0, D: 0 };

    const boardEl = document.getElementById("tttBoard");
    const statusEl = document.getElementById("tttStatus");
    const modeSelect = document.getElementById("tttMode");
    const diffSelect = document.getElementById("tttDifficulty");
    const diffLabel = document.getElementById("tttDiffLabel");
    const restartBtn = document.getElementById("tttRestartBtn");

    const isPve = () => modeSelect.value === "pve";
    const nameOf = p => (p === "X" ? "Player 1 (X)" : (isPve() ? "Computer (O)" : "Player 2 (O)"));

    function buildBoard() {
        boardEl.innerHTML = "";
        for (let i = 0; i < 9; i++) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "ttt-cell";
            b.dataset.index = i;
            b.setAttribute("aria-label", "Cell " + (i + 1));
            b.addEventListener("click", () => play(i));
            boardEl.appendChild(b);
        }
    }

    function initGame() {
        board = Array(9).fill("");
        current = "X";
        gameOver = false;
        busy = false;
        resultSent = false;
        moveCounter = 0;
        startTime = Date.now();
        diffLabel.style.display = isPve() ? "" : "none";
        statusEl.classList.remove("over");
        statusEl.textContent = nameOf("X") + " turn";
        render();

        if (window.GameBridge) {
            window.GameBridge.startSession("TicTacToe", { mode: modeSelect.value, difficulty: diffSelect.value });
        }
    }

    function render(winLine) {
        boardEl.querySelectorAll(".ttt-cell").forEach((cell, i) => {
            cell.textContent = board[i];
            cell.className = "ttt-cell" + (board[i] ? " " + board[i].toLowerCase() : "");
            if (winLine && winLine.includes(i)) cell.classList.add("win");
            cell.disabled = gameOver || !!board[i];
        });
    }

    function winnerOf(b) {
        for (const line of LINES) {
            const [a, c, d] = line;
            if (b[a] && b[a] === b[c] && b[a] === b[d]) return { player: b[a], line };
        }
        return null;
    }

    function play(i) {
        if (gameOver || busy || board[i]) return;
        if (isPve() && current === "O") return;
        place(i);
    }

    function place(i) {
        board[i] = current;
        moveCounter++;

        const win = winnerOf(board);
        if (win) return finish(win.player, win.line);
        if (board.every(Boolean)) return finish(null, null);

        current = current === "X" ? "O" : "X";
        statusEl.textContent = nameOf(current) + (isPve() && current === "O" ? " is thinking..." : " turn");
        render();

        if (isPve() && current === "O") {
            busy = true;
            setTimeout(() => { busy = false; place(computerChoice()); }, 450);
        }
    }

    function finish(winner, line) {
        gameOver = true;
        statusEl.classList.add("over");
        if (winner) {
            tally[winner]++;
            statusEl.textContent = nameOf(winner) + " wins!";
        } else {
            tally.D++;
            statusEl.textContent = "It's a draw!";
        }
        document.getElementById("tttWinsX").textContent = tally.X;
        document.getElementById("tttWinsO").textContent = tally.O;
        document.getElementById("tttDraws").textContent = tally.D;
        render(line);
        submit(winner);
    }

    function submit(winner) {
        if (resultSent || !window.GameBridge) return;
        resultSent = true;
        const outcome = winner === "X" ? "Win" : (winner === "O" ? "Loss" : "Draw");
        const score = outcome === "Win" ? Math.max(100, 600 - moveCounter * 30) : (outcome === "Draw" ? 25 : 10);
        const duration = Math.max(2, Math.floor((Date.now() - startTime) / 1000));
        window.GameBridge.submitResult("TicTacToe", outcome, score, moveCounter, duration);
    }

    // ---- Computer ----
    function emptyCells(b) {
        return b.map((v, i) => (v ? -1 : i)).filter(i => i >= 0);
    }

    function minimax(b, player, depth) {
        const w = winnerOf(b);
        if (w) return w.player === "O" ? 10 - depth : depth - 10;
        const empties = emptyCells(b);
        if (!empties.length) return 0;

        let best = player === "O" ? -Infinity : Infinity;
        for (const i of empties) {
            b[i] = player;
            const s = minimax(b, player === "O" ? "X" : "O", depth + 1);
            b[i] = "";
            best = player === "O" ? Math.max(best, s) : Math.min(best, s);
        }
        return best;
    }

    function computerChoice() {
        const empties = emptyCells(board);
        if (diffSelect.value === "easy") {
            return empties[Math.floor(Math.random() * empties.length)];
        }
        let bestScore = -Infinity, bestMoves = [];
        for (const i of empties) {
            board[i] = "O";
            const s = minimax(board, "X", 1);
            board[i] = "";
            if (s > bestScore) { bestScore = s; bestMoves = [i]; }
            else if (s === bestScore) bestMoves.push(i);
        }
        return bestMoves[Math.floor(Math.random() * bestMoves.length)];
    }

    // ---- Keyboard ----
    document.addEventListener("keydown", function (e) {
        if (/^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
        const cells = boardEl.querySelectorAll(".ttt-cell");

        if (e.key >= "1" && e.key <= "9") { play(Number(e.key) - 1); return; }
        if (e.key.toLowerCase() === "r") { initGame(); return; }

        const idx = Array.prototype.indexOf.call(cells, document.activeElement);
        const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 };
        if (moves[e.key] !== undefined) {
            e.preventDefault();
            const next = (idx < 0 ? 4 : idx) + (idx < 0 ? 0 : moves[e.key]);
            if (next >= 0 && next < 9 && !((e.key === "ArrowLeft" && idx % 3 === 0) || (e.key === "ArrowRight" && idx % 3 === 2))) {
                cells[next].focus();
            }
        }
    });

    restartBtn.addEventListener("click", initGame);
    modeSelect.addEventListener("change", initGame);
    diffSelect.addEventListener("change", initGame);

    buildBoard();
    initGame();
})();
