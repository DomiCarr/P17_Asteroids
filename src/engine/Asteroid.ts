// src/engine/Asteroid.ts

import { Vector2D } from './Vector2D';
import { CONFIG } from '../config';

export type AsteroidType = 'BIG' | 'MEDIUM' | 'SMALL';

export class Asteroid {
    public pos: Vector2D;
    public vel: Vector2D;
    public radius: number;
    public type: AsteroidType;
    public vertices: Vector2D[] = [];

    constructor(pos: Vector2D, type: AsteroidType, baseLevelSpeed: number, velocity?: Vector2D) {
        this.pos = pos.copy();
        this.type = type;
        const sizeCfg = CONFIG.ASTEROID_SIZES[type];
        this.radius = sizeCfg.radius;

        if (velocity) {
            this.vel = velocity.copy();
        } else {
            const angle = Math.random() * Math.PI * 2;
            // On applique le multiplicateur de vitesse selon la taille
            const finalSpeed = baseLevelSpeed * sizeCfg.speedMult;
            this.vel = Vector2D.fromAngle(angle, finalSpeed);
        }

        this.generateShape();
    }

    private generateShape(): void {
        const points = 8;
        for (let i = 0; i < points; i++) {
            const angle = (i / points) * Math.PI * 2;
            const r = this.radius * (0.8 + Math.random() * 0.4);
            this.vertices.push(new Vector2D(Math.cos(angle) * r, Math.sin(angle) * r));
        }
    }

    update(): void {
        this.pos.add(this.vel);
        this.pos.wrap(CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT);
    }
}