const codigoVertexGLSL = `
    attribute vec2 a_position;

    void main() 
    {
        gl_Position = vec4(a_position, 0.0, 1.0); 
    }
`;

const codigoFragmentGLSL = `
    precision mediump float;

    uniform float u_state;

    void main() 
    {
        vec3 color = vec3(0.0, 0.0, 0.0);
        if (u_state == 1.0) 
        {
            color = vec3(1.0, 1.0, 1.0);
        } 
        
        gl_FragColor = vec4(color, 1.0);
    }
`;


main();

function randomizerLehmer(seed)
{
    let  c1 = 7 ** 5;
    let c2 = 0;
    let c3 = (2 ** 31) - 1;

    if(seed == 0.0)
    {
        const buffer = new Uint32Array(1);
        window.crypto.getRandomValues(buffer);
        seed = (buffer[0] % (c3 - 1)) + 1;
    }

    let result = (c1 * seed + c2) % c3;

    return {
        seed: result, 
        value: result / c3
    };
}

function calculatePosition(i, n) 
{
    const row = Math.floor(i / n);
    const col = i % n;

    return {
        row: row,
        col:  col
    };
}


function createVertices(n, vertices, cellWidth, cellHeight)
{
    var position;

    for (let i = 0; i < (n + 1) ** 2; i++)
    {
        position = calculatePosition(i, n + 1);

        const offset = i * 2;

        vertices[offset + 0] = -cellWidth * n/2 + cellWidth * position.col;
        vertices[offset + 1] = cellHeight * n/2 - cellHeight * position.row;
    }
}


function createElementos(n, vertices, elementos)
{
    var position;

    for (let i = 0; i < n ** 2; i++)
    {
        position = calculatePosition(i, n);

        const tl = position.row * (n + 1) + position.col;
        const tr = tl + 1;
        const bl = (position.row + 1) * (n + 1) + position.col;
        const br = bl + 1;

        const offset = i * 8;

        elementos[offset + 0] = vertices[bl * 2];     
        elementos[offset + 1] = vertices[bl * 2 + 1];
        elementos[offset + 2] = vertices[br * 2];     
        elementos[offset + 3] = vertices[br * 2 + 1];
        elementos[offset + 4] = vertices[tl * 2];     
        elementos[offset + 5] = vertices[tl * 2 + 1];
        elementos[offset + 6] = vertices[tr * 2];     
        elementos[offset + 7] = vertices[tr * 2 + 1];
    }
}


function drawScene(gl, limiar, seed, program, n, cellWidth, cellHeight)
{
    let vertices = new Float32Array(((n + 1) ** 2) * 2);
    let elementos = new Float32Array((n ** 2) * 8);

    createVertices(n, vertices, cellWidth, cellHeight);

    createElementos(n, vertices, elementos);

    const positionBuffer = gl.createBuffer();

    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, elementos, gl.STATIC_DRAW);

    const positionAttributeLocation = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(positionAttributeLocation);
    gl.vertexAttribPointer(positionAttributeLocation, 2, gl.FLOAT, false, 0, 0);

    const stateLocation = gl.getUniformLocation(program, "u_state");

    for (let i = 0; i < n ** 2; i++) 
    {
        let result = randomizerLehmer(seed);

        seed = result.seed;
        let value = result.value;

        let estado = value >= limiar? 1.0 : 0.0;

        gl.uniform1f(stateLocation, estado);
        gl.drawArrays(gl.TRIANGLE_STRIP, i * 4, 4);
    }
}



function main() 
{
    const canvas = document.querySelector("#gl-canvas");

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const aspect = canvas.width / canvas.height;
    const cellWidth = 0.05;
    const cellHeight = 0.05 * aspect;

    const gl = canvas.getContext("webgl");

    gl.viewport(0, 0, canvas.width, canvas.height);

    gl.clearColor(0.6, 0.0, 1.0, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    if (gl === null) {
        alert(
        "Unable to initialize WebGL. Your browser or machine may not support it.",
        );
        return;
    }

    const vertexShader = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vertexShader, codigoVertexGLSL);
    gl.compileShader(vertexShader);

    const fragmentShader = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(fragmentShader, codigoFragmentGLSL);
    gl.compileShader(fragmentShader);

    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);

    gl.linkProgram(program);

    gl.useProgram(program);

    let n = 10;
    let limiar = 0.6;
    let seed = 42;

    drawScene(gl, limiar, seed, program, n, cellWidth, cellHeight);
}