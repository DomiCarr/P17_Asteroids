// src/config.ts

export const CONFIG = {
    SCREEN_WIDTH: 1024,
    SCREEN_HEIGHT: 768,
    LINE_WIDTH: 2,
    COLOR_WHITE: '#FFFFFF',
    COLOR_BLACK: '#000000',

    // Physics
    ROTATION_SPEED: 0.1,
    THRUST_POWER: 0.15,
    BULLET_SPEED: 7,
    BULLET_LIFE: 60,

    // Gameplay
    INITIAL_LIVES: 3,
    MAX_LEVEL: 4,
    INVULNERABILITY_DURATION: 3000,

    // Difficulté (Vos réglages)
    DIFFICULTY: {
        ROCKS_COUNT: [1, 2, 4, 8],
        ROCKS_SPEED: [1, 1.4, 1.8, 2.2]
    },

    // Vitesse selon la taille (Arcade style)
    ASTEROID_SIZES: {
        BIG: { radius: 50, fragments: 2, nextType: 'MEDIUM', speedMult: 1.0 },
        MEDIUM: { radius: 25, fragments: 3, nextType: 'SMALL', speedMult: 1.5 },
        SMALL: { radius: 12, fragments: 0, nextType: null, speedMult: 2.0 }
    }
} as const;