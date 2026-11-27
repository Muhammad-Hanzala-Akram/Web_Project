window.GameBridge = {
    submitResult: async function (gameName, outcome, score, movesCount, durationSeconds) {
        const payload = {
            gameName: gameName,
            outcome: outcome,
            score: score,
            movesCount: movesCount,
            durationSeconds: durationSeconds,
            userId: 1
        };

        try {
            const response = await fetch('/api/scores/save', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await response.json();
            console.log("[Saved to SQL Server]", data);
        } catch (err) {
            console.error("[Score Save Failed]", err);
        }
    }
};