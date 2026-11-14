export const codigoVertexGLSL = `
    attribute vec2 a_position;
    attribute float a_state;

    varying float u_state;

    void main() 
    {
        u_state = a_state;
        gl_Position = vec4(a_position, 0.0, 1.0); 
    }
`;

export const codigoFragmentGLSL = `
    precision mediump float;

    varying float u_state;

    void main() 
    {
        gl_FragColor = vec4(vec3(u_state), 1.0);
    }
`;