// src/input/Keyborad.ts

export class Keyboard {
    private keys: Map<string, boolean> = new Map();

    constructor() {
        window.addEventListener('keydown', (e) => this.keys.set(e.code, true));
        window.addEventListener('keyup', (e) => this.keys.set(e.code, false));
    }

    isDown(code: string): boolean {
        return this.keys.get(code) || false;
    }
}