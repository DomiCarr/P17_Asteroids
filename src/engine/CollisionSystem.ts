// src/engine/CollisionSystem.ts

import { Vector2D } from './Vector2D';

export class CollisionSystem {
    static checkCircleCollision(p1: Vector2D, r1: number, p2: Vector2D, r2: number): boolean {
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        return Math.sqrt(dx * dx + dy * dy) < r1 + r2;
    }

    static checkContinuousCollision(start: Vector2D, end: Vector2D, objPos: Vector2D, combinedRadius: number): boolean {
        const lineX = end.x - start.x;
        const lineY = end.y - start.y;
        const lenSq = lineX * lineX + lineY * lineY;

        if (lenSq === 0) {
            const dx = start.x - objPos.x;
            const dy = start.y - objPos.y;
            return Math.sqrt(dx * dx + dy * dy) < combinedRadius;
        }

        let t = ((objPos.x - start.x) * lineX + (objPos.y - start.y) * lineY) / lenSq;
        t = Math.max(0, Math.min(1, t));

        const closestX = start.x + t * lineX;
        const closestY = start.y + t * lineY;

        const distSq = Math.pow(objPos.x - closestX, 2) + Math.pow(objPos.y - closestY, 2);
        return distSq < combinedRadius * combinedRadius;
    }
}