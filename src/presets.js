export const PRESETS = {
    blinker: [
        [0, 0], [0, 1], [0, 2]
    ],
    glider: [
        [0, 1],
        [1, 2],
        [2, 0], [2, 1], [2, 2]
    ],
    lwss: [
        [0, 1], [0, 4],
        [1, 0],
        [2, 0], [2, 4],
        [3, 0], [3, 1], [3, 2], [3, 3]
    ]
};

export function randomizerLehmer(seed)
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