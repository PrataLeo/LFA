import AutomatoCelular from "./AutomatoCelular.js";

main();


function main() 
{

    const canvas = document.querySelector("#gl-canvas");

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const gl = canvas.getContext("webgl2");

    gl.viewport(0, 0, canvas.width, canvas.height);

    if (gl === null) {
        alert(
        "Unable to initialize WebGL. Your browser or machine may not support it.",
        );
        return;
    }

    let useSeed = false;
    let random = true;

    let n = 50;
    let limiar = 0.6;
    let seed = 42;

    let jogo_da_vida = new AutomatoCelular(gl, n, canvas.width, canvas.height);

    if (jogo_da_vida === null)
    {
        alert("Unable to initialize AutomatoCelular.");
        return;
    }

    console.log("Cell width:", jogo_da_vida.cellWidth, "Cell height:", jogo_da_vida.cellHeight);

    if (random)
        if (useSeed)
        {
            jogo_da_vida.randomize({seed: seed,
                                    limiar: limiar});
        }else
            jogo_da_vida.randomize({limiar: limiar});
    else
        jogo_da_vida.cellStates.fill(0.0);
    
    let lastUpdateTime = 0;
    const updateInterval = 150;

    let numEpochs = 100;
    let currentEpoch = 0;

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