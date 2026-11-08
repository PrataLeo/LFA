const codigoVertexGLSL = `
    attribute vec2 a_position;
    attribute float a_state;

    varying float u_state;

    void main() 
    {
        u_state = a_state;
        gl_Position = vec4(a_position, 0.0, 1.0); 
    }
`;

const codigoFragmentGLSL = `
    precision mediump float;

    varying float u_state;

    void main() 
    {
        gl_FragColor = vec4(vec3(u_state), 1.0);
    }
`;

export default class AutomatoCelular
{
    constructor(gl, n, width, height)
    {
        this.gl = gl;
        this.n = n;
        this.totalCells = n * n;

        this.cellWidth = 0.9 / n;
        this.cellHeight = 0.9 / n * (width / height);

        this.program = this._createProgram(codigoVertexGLSL, codigoFragmentGLSL);
        this.gl.useProgram(this.program);

        this._createElements();

        this.cellStates = new Float32Array(this.totalCells);
        this.vertexStates = new Float32Array(this.totalCells * 4);

        this.stateBuffer = gl.createBuffer();
    }

    _createElements()
    {
        const n = this.n;
        const gl = this.gl;
        
        const positions = new Float32Array(this.totalCells* 8);
        const indices = new Uint32Array(this.totalCells * 6);

        const startX = - n * this.cellWidth / 2;
        const startY = n * this.cellHeight / 2;

        for (let row = 0; row < n; row++)
            for (let col = 0; col < n; col++)
            {
                const i = row * n + col;
                
                const left = startX + col * this.cellWidth;
                const right = left + this.cellWidth;
                const top = startY - row * this.cellHeight;
                const bottom = top - this.cellHeight;

                const v_offset = i * 8;
                positions[v_offset + 0] = left;   positions[v_offset + 1] = bottom;
                positions[v_offset + 2] = right;  positions[v_offset + 3] = bottom;
                positions[v_offset + 4] = left;   positions[v_offset + 5] = top;
                positions[v_offset + 6] = right;  positions[v_offset + 7] = top;

                const i_offset = i * 6;
                const vertex_offset = i * 4;
                indices[i_offset + 0] = vertex_offset + 0;
                indices[i_offset + 1] = vertex_offset + 1;
                indices[i_offset + 2] = vertex_offset + 2;

                indices[i_offset + 3] = vertex_offset + 2;
                indices[i_offset + 4] = vertex_offset + 1;
                indices[i_offset + 5] = vertex_offset + 3;
            }

        const posBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

        const posLoc = gl.getAttribLocation(this.program, "a_position");
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

        const indexBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    }

    randomize({seed = 0, limiar = 0.6} = {})
    {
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
        
        for (let i = 0; i < this.totalCells; i++)
        {
            let randomized = randomizerLehmer(seed);
            this.cellStates[i] = randomized.value >= limiar ? 1.0 : 0.0;
            seed = randomized.seed;
        }
    }

    render()
    {
        const gl = this.gl;

        for (let i = 0; i < this.totalCells; i++)
        {
            const state = this.cellStates[i];
            const v_offset = i * 4;
            this.vertexStates[v_offset + 0] = state;
            this.vertexStates[v_offset + 1] = state;
            this.vertexStates[v_offset + 2] = state;
            this.vertexStates[v_offset + 3] = state;
        }

        gl.bindBuffer(gl.ARRAY_BUFFER, this.stateBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, this.vertexStates, gl.DYNAMIC_DRAW);

        const stateLoc = gl.getAttribLocation(this.program, "a_state");
        gl.enableVertexAttribArray(stateLoc);
        gl.vertexAttribPointer(stateLoc, 1, gl.FLOAT, false, 0, 0);

        gl.drawElements(gl.TRIANGLES, this.totalCells * 6, gl.UNSIGNED_INT, 0);
    }

    updateState()
    {
        let newCellStates = new Float32Array(this.totalCells);

        for (let row = 0; row < this.n; row++)
        {
            for (let col = 0; col < this.n; col++)
            {
                let i = row * this.n + col;

                let aliveNeighbors = 0;

                const rPrev = (row - 1 + this.n) % this.n;
                const rNext = (row + 1) % this.n;
                const cPrev = (col - 1 + this.n) % this.n;
                const cNext = (col + 1) % this.n;

                aliveNeighbors = this.cellStates[rPrev * this.n + cPrev] +
                                 this.cellStates[rPrev * this.n + col] +
                                 this.cellStates[rPrev * this.n + cNext] +
                                 this.cellStates[row * this.n + cPrev] +
                                 this.cellStates[row * this.n + cNext] +
                                 this.cellStates[rNext * this.n + cPrev] +
                                 this.cellStates[rNext * this.n + col] +
                                 this.cellStates[rNext * this.n + cNext];

                if (this.cellStates[i] === 1.0)
                    if (aliveNeighbors < 2 || aliveNeighbors > 3)
                        newCellStates[i] = 0.0;
                    else
                        newCellStates[i] = 1.0;
                else
                    if (aliveNeighbors === 3)
                        newCellStates[i] = 1.0;
                    else
                        newCellStates[i] = 0.0;
            }
        }

        this.cellStates = newCellStates;
    }

    _createProgram(vertCode, fragCode)
    {
        const gl = this.gl;

        const vert = gl.createShader(gl.VERTEX_SHADER);
        gl.shaderSource(vert, vertCode);
        gl.compileShader(vert);

        const frag = gl.createShader(gl.FRAGMENT_SHADER);
        gl.shaderSource(frag, fragCode);
        gl.compileShader(frag);

        const program = gl.createProgram();
        gl.attachShader(program, vert);
        gl.attachShader(program, frag);

        gl.linkProgram(program);

        return program;
    }
}