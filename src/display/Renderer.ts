// src/display/Renderer.ts

import { CONFIG } from '../config';
import { Ship } from '../engine/Ship';
import { Asteroid } from '../engine/Asteroid';
import { Bullet } from '../engine/Bullet';
import { Vector2D } from '../engine/Vector2D';

export class Renderer {
    private ctx: CanvasRenderingContext2D;

    constructor(ctx: CanvasRenderingContext2D) {
        this.ctx = ctx;
        this.ctx.strokeStyle = CONFIG.COLOR_WHITE;
        this.ctx.lineWidth = CONFIG.LINE_WIDTH;
    }

    clear(): void {
        this.ctx.fillStyle = CONFIG.COLOR_BLACK;
        this.ctx.fillRect(0, 0, CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT);
    }

    drawShip(ship: Ship, frameCount: number): void {
        // Clignotement si invulnérable (toutes les 6 frames pour être nerveux)
        if (ship.isInvulnerable && Math.floor(frameCount / 6) % 2 === 0) return;

        this.ctx.save();
        this.ctx.translate(ship.pos.x, ship.pos.y);
        this.ctx.rotate(ship.angle);
        this.ctx.beginPath();
        this.ctx.moveTo(ship.radius, 0);
        this.ctx.lineTo(-ship.radius, ship.radius / 1.5);
        this.ctx.lineTo(-ship.radius, -ship.radius / 1.5);
        this.ctx.closePath();
        this.ctx.stroke();

        if (ship.isThrusting) {
            this.ctx.beginPath();
            this.ctx.moveTo(-ship.radius, 0);
            this.ctx.lineTo(-ship.radius - 10, 0);
            this.ctx.stroke();
        }
        this.ctx.restore();
    }

    // Explosion style Lunar Lander (Onde de choc circulaire)
    drawExplosion(pos: Vector2D, radius: number): void {
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
        this.ctx.setLineDash([5, 5]); // Optionnel: effet discontinu pour l'onde
        this.ctx.stroke();
        this.ctx.restore();
    }

    drawAsteroid(asteroid: Asteroid): void {
        this.ctx.save();
        this.ctx.translate(asteroid.pos.x, asteroid.pos.y);
        this.ctx.beginPath();
        this.ctx.moveTo(asteroid.vertices[0].x, asteroid.vertices[0].y);
        for (let i = 1; i < asteroid.vertices.length; i++) {
            this.ctx.lineTo(asteroid.vertices[i].x, asteroid.vertices[i].y);
        }
        this.ctx.closePath();
        this.ctx.stroke();
        this.ctx.restore();
    }

    drawBullet(bullet: Bullet): void {
        this.ctx.fillStyle = CONFIG.COLOR_WHITE;
        this.ctx.beginPath();
        this.ctx.arc(bullet.pos.x, bullet.pos.y, bullet.radius, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawHUD(score: number, lives: number, level: number): void {
        this.ctx.fillStyle = CONFIG.COLOR_WHITE;
        this.ctx.font = '20px monospace';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(`SCORE: ${score}`, 20, 35);
        this.ctx.fillText(`LIVES: ${lives}`, 20, 65);
        this.ctx.fillText(`LEVEL: ${level}`, 20, 95);
    }

    drawMenu(): void {
        this.drawCenteredText("ASTEROIDS", 70, -60);
        this.drawCenteredText("DIFFICULTY: 1", 25, 10);
        this.drawCenteredText("PRESS ENTER TO START", 20, 80);
    }

    drawLevelSplash(level: number): void {
        // Style "Mire" de Lunar Lander
        this.ctx.save();
        this.ctx.strokeStyle = CONFIG.COLOR_WHITE;
        this.ctx.strokeRect(CONFIG.SCREEN_WIDTH / 2 - 200, CONFIG.SCREEN_HEIGHT / 2 - 100, 400, 200);
        this.drawCenteredText(`LEVEL ${level}`, 50, -20);
        this.drawCenteredText("PRESS ENTER TO LAUNCH", 18, 40);
        this.ctx.restore();
    }

    drawGameOver(): void {
        this.drawCenteredText("GAME OVER", 70, -20);
        this.drawCenteredText("PRESS ENTER TO RESTART", 20, 50);
    }

    drawVictoryAnimation(frame: number): void {
        const hue = (frame * 2) % 360;
        this.ctx.strokeStyle = `hsl(${hue}, 100%, 50%)`;
        this.drawCenteredText("MISSION ACCOMPLISHED", 50, -30);
        this.drawCenteredText("YOU SAVED THE SECTOR", 25, 30);
        this.drawCenteredText("PRESS ENTER TO RETURN", 15, 90);
        this.ctx.strokeStyle = CONFIG.COLOR_WHITE;
    }

    private drawCenteredText(text: string, size: number, offsetY: number): void {
        this.ctx.fillStyle = this.ctx.strokeStyle;
        this.ctx.font = `${size}px monospace`;
        this.ctx.textAlign = 'center';
        this.ctx.fillText(text, CONFIG.SCREEN_WIDTH / 2, CONFIG.SCREEN_HEIGHT / 2 + offsetY);
    }
}