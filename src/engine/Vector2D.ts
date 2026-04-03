// src/engine/Vector2D.ts

export class Vector2D {
    // Déclaration explicite des propriétés pour éviter l'erreur TS1294
    public x: number;
    public y: number;

    constructor(x: number = 0, y: number = 0) {
        this.x = x;
        this.y = y;
    }

    static fromAngle(angle: number, magnitude: number = 1): Vector2D {
        return new Vector2D(
            Math.cos(angle) * magnitude,
            Math.sin(angle) * magnitude
        );
    }

    static dist(v1: Vector2D, v2: Vector2D): number {
        return Math.sqrt(Math.pow(v1.x - v2.x, 2) + Math.pow(v1.y - v2.y, 2));
    }

    copy(): Vector2D {
        return new Vector2D(this.x, this.y);
    }

    add(v: Vector2D): Vector2D {
        this.x += v.x;
        this.y += v.y;
        return this;
    }

    sub(v: Vector2D): Vector2D {
        this.x -= v.x;
        this.y -= v.y;
        return this;
    }

    mult(n: number): Vector2D {
        this.x *= n;
        this.y *= n;
        return this;
    }

    magSq(): number {
        return this.x * this.x + this.y * this.y;
    }

    wrap(width: number, height: number): void {
        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;
    }
}