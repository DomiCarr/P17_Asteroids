// src/engine/Bullet.ts

import { Vector2D } from './Vector2D';
import { CONFIG } from '../config';

export class Bullet {
    public pos: Vector2D;
    public vel: Vector2D;
    public life: number = CONFIG.BULLET_LIFE;
    public radius: number = 2;

    constructor(pos: Vector2D, angle: number) {
        this.pos = pos.copy();
        this.vel = Vector2D.fromAngle(angle, CONFIG.BULLET_SPEED);
    }

    update(): void {
        this.pos.add(this.vel);
        this.pos.wrap(CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT);
        this.life--;
    }

    get isDead(): boolean {
        return this.life <= 0;
    }
}