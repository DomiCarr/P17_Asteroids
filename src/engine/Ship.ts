// src/engine/Ship.ts

import { Vector2D } from './Vector2D';
import { CONFIG } from '../config';

export class Ship {
    public pos: Vector2D;
    public vel: Vector2D;
    public angle: number = -Math.PI / 2;
    public radius: number = 15;
    public isThrusting: boolean = false;
    public isInvulnerable: boolean = false;

    constructor() {
        this.pos = new Vector2D(CONFIG.SCREEN_WIDTH / 2, CONFIG.SCREEN_HEIGHT / 2);
        this.vel = new Vector2D(0, 0);
    }

    rotate(dir: number): void {
        this.angle += dir * CONFIG.ROTATION_SPEED;
    }

    update(): void {
        if (this.isThrusting) {
            const thrust = Vector2D.fromAngle(this.angle, CONFIG.THRUST_POWER);
            this.vel.add(thrust);
        }

        this.pos.add(this.vel);
        this.vel.mult(0.99); // Friction

        // IMPORTANT: Vérifiez que votre méthode wrap ne renvoie pas un nouvel objet {}
        // mais modifie bien l'instance actuelle de Vector2D
        this.pos.wrap(CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT);
    }
}