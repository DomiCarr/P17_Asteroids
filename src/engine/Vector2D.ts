// src/engine/Vector2D.ts

/**
 * Basic 2D Vector math utility
 */
export class Vector2D {
    constructor(public x: number = 0, public y: number = 0) { }

    add(v: Vector2D): Vector2D {
        this.x += v.x;
        this.y += v.y;
        return this;
    }

    mult(n: number): Vector2D {
        this.x *= n;
        this.y *= n;
        return this;
    }

    copy(): Vector2D {
        return new Vector2D(this.x, this.y);
    }

    wrap(width: number, height: number): void {
        if (this.x < 0) this.x = width;
        else if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        else if (this.y > height) this.y = 0;
    }

    static fromAngle(angle: number, length: number): Vector2D {
        return new Vector2D(Math.cos(angle) * length, Math.sin(angle) * length);
    }

    static dist(v1: Vector2D, v2: Vector2D): number {
        return Math.sqrt((v1.x - v2.x) ** 2 + (v1.y - v2.y) ** 2);
    }
}