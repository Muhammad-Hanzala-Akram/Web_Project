window.GameBridge = {
    currentSessionId: null,

    startSession: async function (gameName, initialState = {}) {
        try {
            const response = await fetch('/api/scores/session/start', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    gameName: gameName,
                    userId: 1,
                    initialStateJson: JSON.stringify(initialState)
                })
            });
            if (response.ok) {
                const data = await response.json();
                this.currentSessionId = data.sessionId;
                console.log("[Session Started]", this.currentSessionId);
            }
        } catch (err) {
            console.error("[Session Start Failed]", err);
        }
    },

    submitResult: async function (gameName, outcome, score, movesCount, durationSeconds) {
        const payload = {
            sessionId: this.currentSessionId,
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
            if (!response.ok) {
                console.warn("[Validation Rejected]", data);
                return;
            }
            console.log("[Verified Score Saved]", data);
            this.currentSessionId = null;
        } catch (err) {
            console.error("[Score Save Failed]", err);
        }
    }
};