(function () {
    let piles = [3, 4, 5];
    let currentPlayer = 1;
    let selectedPile = -1;
    let selectedCount = 0;
    let gameOver = false;
    let moveCounter = 0;
    let startTime = Date.now();

    const boardEl = document.getElementById("nimBoard");
    const statusEl = document.getElementById("nimStatus");
    const selectionInfoEl = document.getElementById("selectionInfo");
    const confirmBtn = document.getElementById("confirmMoveBtn");
    const modeSelect = document.getElementById("nimMode");
    const ruleSelect = document.getElementById("nimRule");
    const restartBtn = document.getElementById("nimRestartBtn");

    function initGame() {
        piles = [3, 4, 5];
        currentPlayer = 1;
        selectedPile = -1;
        selectedCount = 0;
        gameOver = false;
        moveCounter = 0;
        startTime = Date.now();
        confirmBtn.disabled = true;
        statusEl.textContent = "Player 1's Turn";
        selectionInfoEl.textContent = "Select stones from a single pile";
        renderBoard();
    }

    function renderBoard() {
        boardEl.innerHTML = "";
        for (let p = 0; p < piles.length; p++) {
            const pileDiv = document.createElement("div");
            pileDiv.className = "pile";

            const label = document.createElement("div");
            label.className = "pile-label";
            label.textContent = "Pile " + (p + 1) + " (" + piles[p] + ")";
            pileDiv.appendChild(label);

            const stonesRow = document.createElement("div");
            stonesRow.className = "stones-row";

            for (let s = 0; s < piles[p]; s++) {
                const stone = document.createElement("button");
                stone.type = "button";
                stone.className = "stone";
                if (selectedPile === p && s < selectedCount) {
                    stone.classList.add("selected");
                }
                stone.onclick = function () {
                    handleStoneClick(p, s + 1);
                };
                stonesRow.appendChild(stone);
            }

            pileDiv.appendChild(stonesRow);
            boardEl.appendChild(pileDiv);
        }
    }

    function handleStoneClick(pileIndex, count) {
        if (gameOver) return;
        if (modeSelect.value === "pve" && currentPlayer === 2) return;

        if (selectedPile === pileIndex && selectedCount === count) {
            selectedPile = -1;
            selectedCount = 0;
            confirmBtn.disabled = true;
            selectionInfoEl.textContent = "Select stones from a single pile";
        } else {
            selectedPile = pileIndex;
            selectedCount = count;
            confirmBtn.disabled = false;
            selectionInfoEl.textContent = "Remove " + count + " from Pile " + (pileIndex + 1);
        }
        renderBoard();
    }

    function totalStones() {
        let sum = 0;
        for (let i = 0; i < piles.length; i++) {
            sum += piles[i];
        }
        return sum;
    }

    function applyMove(pileIndex, count) {
        piles[pileIndex] -= count;
        moveCounter++;
        selectedPile = -1;
        selectedCount = 0;
        confirmBtn.disabled = true;

        if (totalStones() === 0) {
            gameOver = true;
            const isMisere = ruleSelect.value === "misere";
            const winner = isMisere ? (currentPlayer === 1 ? 2 : 1) : currentPlayer;
            const winnerName = (modeSelect.value === "pve" && winner === 2) ? "Computer" : "Player " + winner;
            statusEl.textContent = winnerName + " Wins!";
            selectionInfoEl.textContent = "Game Over";
            renderBoard();

            const duration = Math.floor((Date.now() - startTime) / 1000);
            const outcome = winner === 1 ? "Win" : "Loss";
            const score = winner === 1 ? Math.max(100, 500 - moveCounter * 20) : 50;
            if (window.GameBridge) {
                window.GameBridge.submitResult("Nim", outcome, score, moveCounter, duration);
            }
            return;
        }

        currentPlayer = currentPlayer === 1 ? 2 : 1;
        statusEl.textContent = (modeSelect.value === "pve" && currentPlayer === 2)
            ? "Computer's Turn..."
            : "Player " + currentPlayer + "'s Turn";
        selectionInfoEl.textContent = "Select stones from a single pile";
        renderBoard();

        if (modeSelect.value === "pve" && currentPlayer === 2 && !gameOver) {
            setTimeout(computerMove, 500);
        }
    }

    function computerMove() {
        const isMisere = ruleSelect.value === "misere";
        let heapsGreaterThanOne = 0;
        let nonZeroHeaps = 0;

        for (let i = 0; i < piles.length; i++) {
            if (piles[i] > 0) nonZeroHeaps++;
            if (piles[i] > 1) heapsGreaterThanOne++;
        }

        if (isMisere && heapsGreaterThanOne <= 1) {
            for (let i = 0; i < piles.length; i++) {
                if (piles[i] > 1) {
                    const leaveOne = nonZeroHeaps % 2 === 1;
                    const removeCount = leaveOne ? piles[i] - 1 : piles[i];
                    applyMove(i, removeCount);
                    return;
                }
            }
        }

        let nimSum = 0;
        for (let i = 0; i < piles.length; i++) {
            nimSum ^= piles[i];
        }

        for (let i = 0; i < piles.length; i++) {
            const target = piles[i] ^ nimSum;
            if (target < piles[i]) {
                applyMove(i, piles[i] - target);
                return;
            }
        }

        for (let i = 0; i < piles.length; i++) {
            if (piles[i] > 0) {
                applyMove(i, 1);
                return;
            }
        }
    }

    confirmBtn.addEventListener("click", function () {
        if (selectedPile !== -1 && selectedCount > 0) {
            applyMove(selectedPile, selectedCount);
        }
    });

    restartBtn.addEventListener("click", initGame);
    modeSelect.addEventListener("change", initGame);
    ruleSelect.addEventListener("change", initGame);

    initGame();
})();