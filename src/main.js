let lastUpdateTime = 0;
const updateInterval = 150;
let n = 50;
let isRunning = false;

let useSeed = false;
let seed = 42;
let limiar = 0.6;

const canvas = document.querySelector("#gl-canvas");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const gl = canvas.getContext("webgl2");
gl.viewport(0, 0, canvas.width, canvas.height);

const jogo_da_vida = new AutomatoCelular(gl, n);

function applyRandom() {
    if (useSeed) {
        jogo_da_vida.randomize({ seed: seed, limiar: limiar });
    } else {
        jogo_da_vida.randomize({ seed: 0, limiar: limiar });
    }
}

setupInterface({
    onPlayPause: () => {
        isRunning = !isRunning;
        lastUpdateTime = performance.now();
        updateUIPlayState(isRunning);
    },
    onStep: () => {
        if (!isRunning) {
            jogo_da_vida.updateState();
        }
    },
    onReset: () => {
        isRunning = false;
        jogo_da_vida.cellStates.fill(0.0);
        jogo_da_vida.neighborsCounts.fill(0);
        updateUIPlayState(isRunning);
    },
    onPresetChange: (presetKey) => {
        lastUpdateTime = performance.now();
        if (presetKey === "random") {
            applyRandom();
        } else if (PRESETS[presetKey]) {
            jogo_da_vida.loadPreset(PRESETS[presetKey]);
        }
    },
    onSizeChange: (newN) => {
        n = newN;
        jogo_da_vida.resize(newN);
    },
    onSeedChange: (params) => {
        useSeed = params.useSeed;
        seed = params.seed;
    }
});

canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    const ndcX = (px / canvas.width) * 2 - 1;
    const ndcY = -((py / canvas.height) * 2 - 1);

    const totalN = jogo_da_vida.n;
    const startX = - totalN * jogo_da_vida.cellWidth / 2;
    const startY = totalN * jogo_da_vida.cellHeight / 2;
    const endX = startX + totalN * jogo_da_vida.cellWidth;
    const endY = startY - totalN * jogo_da_vida.cellHeight;

    if (ndcX >= startX && ndcX < endX && ndcY <= startY && ndcY > endY) {
        const col = Math.floor((ndcX - startX) / jogo_da_vida.cellWidth);
        const row = Math.floor((startY - ndcY) / jogo_da_vida.cellHeight);
        if (row >= 0 && row < totalN && col >= 0 && col < totalN) {
            const i = row * totalN + col;
            const newState = (jogo_da_vida.cellStates[i] === 1.0) ? 0.0 : 1.0;
            jogo_da_vida._setCellState(row, col, newState);
        }
    }
});

jogo_da_vida.loadPreset(PRESETS.glider);

window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    gl.viewport(0, 0, canvas.width, canvas.height);
    jogo_da_vida.cellWidth = 0.9 / n;
    jogo_da_vida.cellHeight = 0.9 / n * (canvas.width / canvas.height);
    jogo_da_vida._createElements();
});

function loop(currentTime) {
    gl.clearColor(0.2, 0.2, 0.2, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    jogo_da_vida.render();

    if (isRunning && currentTime - lastUpdateTime >= updateInterval) {
        jogo_da_vida.updateState();
        lastUpdateTime = currentTime;
    }

    requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
