function setupInterface({ onPlayPause, onStep, onPresetChange, onSizeChange, onReset, onSeedChange }) {
    const btnPlay = document.getElementById("btn-play");
    const btnStep = document.getElementById("btn-step");
    const btnReset = document.getElementById("btn-reset");
    const presetSelect = document.getElementById("preset-select");
    const inputN = document.getElementById("input-n");
    const checkSeed = document.getElementById("check-seed");
    const inputSeed = document.getElementById("input-seed");

    if (btnPlay) {
        btnPlay.addEventListener("click", onPlayPause);
    }

    if (btnStep) {
        btnStep.addEventListener("click", onStep);
    }

    if (btnReset) {
        btnReset.addEventListener("click", onReset);
    }

    if (presetSelect) {
        presetSelect.addEventListener("change", (e) => {
            if (onPresetChange) onPresetChange(e.target.value);
        });
    }

    if (inputN) {
        inputN.addEventListener("change", (e) => {
            const val = Math.max(5, Math.min(200, parseInt(e.target.value, 10) || 50));
            inputN.value = val;
            if (onSizeChange) onSizeChange(val);
        });
    }

    function emitSeed() {
        if (inputSeed) inputSeed.disabled = !checkSeed.checked;
        if (onSeedChange) {
            const useSeed = checkSeed.checked;
            const seedVal = parseInt(inputSeed.value, 10) || 0;
            onSeedChange({ useSeed, seed: seedVal });
        }
    }

    if (checkSeed) {
        checkSeed.addEventListener("change", emitSeed);
    }

    if (inputSeed) {
        inputSeed.addEventListener("input", emitSeed);
    }
}

function updateUIPlayState(isRunning) {
    const btnPlay = document.getElementById("btn-play");
    if (btnPlay) {
        btnPlay.textContent = isRunning ? "Pausar" : "Iniciar";
    }
}
