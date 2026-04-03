// src/main.ts

import './style.css';
import { CONFIG } from './config';
import { Ship } from './engine/Ship';
import { Asteroid, type AsteroidType } from './engine/Asteroid';
import { Bullet } from './engine/Bullet';
import { Keyboard } from './input/Keyboard';
import { Renderer } from './display/Renderer';
import { CollisionSystem } from './engine/CollisionSystem';
import { Vector2D } from './engine/Vector2D';

type GameState = 'MENU' | 'START_LEVEL' | 'PLAYING' | 'EXPLODING' | 'GAME_OVER' | 'VICTORY';

class Game {
    private canvas: HTMLCanvasElement;
    private renderer: Renderer;
    private keyboard: Keyboard;
    private ship: Ship | null = null;
    private asteroids: Asteroid[] = [];
    private bullets: Bullet[] = [];

    private state: GameState = 'MENU';
    private score: number = 0;
    private lives: number = CONFIG.INITIAL_LIVES;
    private level: number = 1;

    private explosionRadius: number = 0;
    private explosionPos: Vector2D = new Vector2D();
    private animationFrame: number = 0;

    constructor() {
        this.canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
        this.canvas.width = CONFIG.SCREEN_WIDTH;
        this.canvas.height = CONFIG.SCREEN_HEIGHT;
        this.renderer = new Renderer(this.canvas.getContext('2d')!);
        this.keyboard = new Keyboard();
        this.gameLoop();
    }

    private initLevel(): void {
        this.asteroids = [];
        this.bullets = [];
        const levelIdx = Math.min(this.level - 1, CONFIG.DIFFICULTY.ROCKS_COUNT.length - 1);
        const count = CONFIG.DIFFICULTY.ROCKS_COUNT[levelIdx];
        const speed = CONFIG.DIFFICULTY.ROCKS_SPEED[levelIdx];
        const center = new Vector2D(CONFIG.SCREEN_WIDTH / 2, CONFIG.SCREEN_HEIGHT / 2);

        for (let i = 0; i < count; i++) {
            const pos = new Vector2D(Math.random() * CONFIG.SCREEN_WIDTH, Math.random() * CONFIG.SCREEN_HEIGHT);
            if (Vector2D.dist(pos, center) < 150) { i--; continue; }
            this.asteroids.push(new Asteroid(pos, 'BIG', speed));
        }
    }

    private spawnShip(): void {
        this.ship = new Ship();
        this.ship.isInvulnerable = true;
        setTimeout(() => {
            if (this.ship) this.ship.isInvulnerable = false;
        }, CONFIG.INVULNERABILITY_DURATION);
    }

    private startExplosion(pos: Vector2D): void {
        this.explosionPos = new Vector2D(pos.x, pos.y);
        this.explosionRadius = 0;
        this.state = 'EXPLODING';
        this.ship = null;
    }

    private splitAsteroid(asteroid: Asteroid): void {
        const config = CONFIG.ASTEROID_SIZES[asteroid.type];
        const baseSpeed = CONFIG.DIFFICULTY.ROCKS_SPEED[Math.min(this.level - 1, 3)];

        if (config.nextType) {
            const nextType = config.nextType as AsteroidType;
            const nextSizeCfg = CONFIG.ASTEROID_SIZES[nextType];
            const fragmentSpeed = baseSpeed * nextSizeCfg.speedMult;

            for (let i = 0; i < config.fragments; i++) {
                const angle = Math.random() * Math.PI * 2;
                const newVel = Vector2D.fromAngle(angle, fragmentSpeed);
                this.asteroids.push(new Asteroid(asteroid.pos, nextType, baseSpeed, newVel));
            }
        }
    }

    private update(): void {
        this.animationFrame++;

        switch (this.state) {
            case 'MENU':
                if (this.keyboard.isDown('Enter')) {
                    this.score = 0;
                    this.lives = CONFIG.INITIAL_LIVES;
                    this.level = 1;
                    this.state = 'START_LEVEL';
                }
                break;

            case 'START_LEVEL':
                this.initLevel();
                if (this.keyboard.isDown('Enter')) {
                    this.spawnShip();
                    this.state = 'PLAYING';
                }
                break;

            case 'PLAYING':
                this.handleInput();

                let shipStartPos: Vector2D | null = null;
                if (this.ship) {
                    shipStartPos = new Vector2D(this.ship.pos.x, this.ship.pos.y);
                    this.ship.update();
                }

                this.bullets.forEach(b => b.update());
                this.bullets = this.bullets.filter(b => !b.isDead);
                this.asteroids.forEach(a => a.update());

                for (let i = this.asteroids.length - 1; i >= 0; i--) {
                    const a = this.asteroids[i];

                    // Collision continue (Segment vs Cercle)
                    if (this.ship && shipStartPos && !this.ship.isInvulnerable) {
                        const hit = CollisionSystem.checkContinuousCollision(
                            shipStartPos,
                            this.ship.pos,
                            a.pos,
                            this.ship.radius + a.radius
                        );
                        if (hit) {
                            this.lives--;
                            this.startExplosion(this.ship.pos);
                            return;
                        }
                    }

                    // Collision Projectiles vs Astéroïde
                    for (let j = this.bullets.length - 1; j >= 0; j--) {
                        if (CollisionSystem.checkCircleCollision(this.bullets[j].pos, this.bullets[j].radius, a.pos, a.radius)) {
                            this.bullets.splice(j, 1);
                            this.splitAsteroid(a);
                            this.asteroids.splice(i, 1);
                            this.score += 10;
                            break;
                        }
                    }
                }

                if (this.asteroids.length === 0) {
                    if (this.level >= CONFIG.MAX_LEVEL) this.state = 'VICTORY';
                    else {
                        this.level++;
                        this.state = 'START_LEVEL';
                    }
                }
                break;

            case 'EXPLODING':
                this.explosionRadius += 5;
                if (this.explosionRadius > 180) {
                    if (this.lives <= 0) {
                        this.state = 'GAME_OVER';
                    } else {
                        this.spawnShip();
                        this.state = 'PLAYING';
                    }
                }
                break;

            case 'GAME_OVER':
            case 'VICTORY':
                if (this.keyboard.isDown('Enter')) this.state = 'MENU';
                break;
        }
    }

    private handleInput(): void {
        if (!this.ship) return;
        if (this.keyboard.isDown('ArrowLeft')) this.ship.rotate(-1);
        if (this.keyboard.isDown('ArrowRight')) this.ship.rotate(1);
        this.ship.isThrusting = this.keyboard.isDown('ArrowUp');
        if (this.keyboard.isDown('Space') && this.bullets.length < 8) {
            this.bullets.push(new Bullet(this.ship.pos, this.ship.angle));
        }
    }

    private gameLoop(): void {
        this.update();
        this.renderer.clear();

        if (this.state === 'MENU') {
            this.renderer.drawMenu();
        } else if (this.state === 'START_LEVEL') {
            this.renderer.drawLevelSplash(this.level);
        } else if (this.state === 'GAME_OVER') {
            this.renderer.drawGameOver();
        } else if (this.state === 'VICTORY') {
            this.renderer.drawVictoryAnimation(this.animationFrame);
        } else {
            if (this.ship) this.renderer.drawShip(this.ship, this.animationFrame);
            this.asteroids.forEach(a => this.renderer.drawAsteroid(a));
            this.bullets.forEach(b => this.renderer.drawBullet(b));
            if (this.state === 'EXPLODING') {
                this.renderer.drawExplosion(this.explosionPos, this.explosionRadius);
            }
            this.renderer.drawHUD(this.score, this.lives, this.level);
        }

        requestAnimationFrame(() => this.gameLoop());
    }
}

new Game();