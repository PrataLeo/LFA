import AutomatoCelular from "./AutomatoCelular.js";
import { PRESETS } from "./presets.js";


let lastUpdateTime = 0;
const updateInterval = 150;

let numEpochs = 300;
let currentEpoch = 0;

let useSeed = false;
let random = true;

let n = 50;
let limiar = 0.6;
let seed = 42;

const canvas = document.querySelector("#gl-canvas");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const gl = canvas.getContext("webgl2");
gl.viewport(0, 0, canvas.width, canvas.height);

const presetSelect = document.getElementById("preset-select");

const jogo_da_vida = new AutomatoCelular(gl, n);

presetSelect.addEventListener("change", (event) => {
    if(event.target.value === "random") {
        randomConfiguration();
        jogo_da_vida.render();
        currentEpoch = 0; 
        return;
    }
    const selectedPreset = PRESETS[event.target.value];

    if (selectedPreset) {
        jogo_da_vida.loadPreset(selectedPreset);
        jogo_da_vida.render();
        currentEpoch = 0; 
    }
})

main();

function randomConfiguration()
{
    if (random)
        if (useSeed)
        {
            jogo_da_vida.randomize({seed: seed,
                                    limiar: limiar});
        }
        else
            jogo_da_vida.randomize({limiar: limiar});
    else
        jogo_da_vida.cellStates.fill(0.0);
}

function main() 
{
    if (gl === null) {
        alert("Unable to initialize WebGL. Your browser or machine may not support it.",);
        return;
    }

    if (jogo_da_vida === null)
    {
        alert("Unable to initialize AutomatoCelular.");
        return;
    }

    randomConfiguration();

    console.log("Cell width:", jogo_da_vida.cellWidth, "Cell height:", jogo_da_vida.cellHeight);

    console.log("Initial state:", jogo_da_vida.cellStates);

    function loop(currentTime)
    {
        if (currentEpoch < numEpochs)
        {
            gl.clearColor(0.6, 0.0, 1.0, 1.0);
            gl.clear(gl.COLOR_BUFFER_BIT);

            jogo_da_vida.render();
            
            if (currentTime - lastUpdateTime >= updateInterval)
            {
                jogo_da_vida.updateState();
                lastUpdateTime = currentTime;
                currentEpoch++;
            }
        }
        else
        {
            console.log("Final state:", jogo_da_vida.cellStates);

            return;
        }

        requestAnimationFrame(loop);
    }
    
    requestAnimationFrame(loop);
}