import { codigoVertexGLSL, codigoFragmentGLSL } from "./shaders.js";
import { randomizerLehmer } from "./presets.js";

export default class AutomatoCelular
{
    constructor(gl, n)
    {
        this.gl = gl;

        this.program = this._createProgram(codigoVertexGLSL, codigoFragmentGLSL);
        this.gl.useProgram(this.program);

        this.stateBuffer = gl.createBuffer();
        this.posBuffer = gl.createBuffer();
        this.indexBuffer = gl.createBuffer();

        this.resize(n);
    }

    resize(newN)
    {
        this.n = newN;
        this.totalCells = newN * newN;

        this.cellWidth = 0.9 / newN;
        this.cellHeight = 0.9 / newN * (this.gl.canvas.width / this.gl.canvas.height);

        this.cellStates = new Float32Array(this.totalCells);
        this.cellStates.fill(0.0);

        this.neighborsCounts = new Uint8Array(this.totalCells);
        this.neighborsCounts.fill(0);

        this.vertexStates = new Float32Array(this.totalCells * 4);  
        
        this._createElements();
    }

    loadPreset(pattern)
    {
        const n = this.n;
        this.cellStates.fill(0.0);
        this.neighborsCounts.fill(0);

        const center = Math.floor(n / 2);

        for (const [rowOffset, colOffset] of pattern)
        {
            const row = ((center + rowOffset) % n + n) % n;
            const col = ((center + colOffset) % n + n) % n;

            this._setCellState(row, col, 1.0);
        }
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

        gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

        const posLoc = gl.getAttribLocation(this.program, "a_position");
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    }

    randomize({seed = 0, limiar = 0.6} = {})
    {        
        for (let i = 0; i < this.totalCells; i++)
        {
            let randomized = randomizerLehmer(seed);

            const newState = (randomized.value >= limiar) ? 1.0 : 0.0;
            const row = Math.floor(i / this.n);
            const col = i % this.n;

            this._setCellState(row, col, newState);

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

    _setCellState(row, col, newState)
    {
        const n = this.n;
        const i = row * n + col;

        if (this.cellStates[i] === newState)
            return;

        this.cellStates[i] = newState;

        const delta = (newState === 1.0) ? 1 : -1;

        const rPrev = (row - 1 + n) % n;
        const rNext = (row + 1) % n;
        const cPrev = (col - 1 + n) % n;
        const cNext = (col + 1) % n;

        this.neighborsCounts[rPrev * n + cPrev] += delta;
        this.neighborsCounts[rPrev * n + col] += delta;
        this.neighborsCounts[rPrev * n + cNext] += delta;
        this.neighborsCounts[row * n + cPrev] += delta;
        this.neighborsCounts[row * n + cNext] += delta;
        this.neighborsCounts[rNext * n + cPrev] += delta;
        this.neighborsCounts[rNext * n + col] += delta;
        this.neighborsCounts[rNext * n + cNext] += delta;
    }

    updateState()
    {
        const n = this.n;
        const changes = [];

        for (let i = 0; i < this.totalCells; i++)
        {
            const count = this.neighborsCounts[i];
            const isAlive = this.cellStates[i] === 1.0;

            if (isAlive && (count < 2 || count > 3))
                changes.push(i);
            else if (!isAlive && count === 3)
                changes.push(i);
        }

        for (const index of changes)
        {
            const row = Math.floor(index / n);
            const col = index % n;
            const newState = (this.cellStates[index] === 1.0) ? 0.0 : 1.0

            this._setCellState(row, col, newState);
        }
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