import {ObstacleTypes} from "../game/types/ObstacleTypes.js";
import {DEPTH} from "../game/constants/Depth.js";
import {logger} from "../utils/Logger.js";

export class Obstacle {
    constructor(scene, x, y, type, speed) {
        this.scene = scene;
        this.type = type;
        this.speed = speed;


        // Get obstacle config
        this.config = ObstacleTypes[type];

        if (!this.config) {
            console.error(`No config found for obstacle type: ${type}`);
            return;
        }

        // health
        this.hitpoints = this.config.hitpoints;
        this.maxHitpoints = this.config.hitpoints;

        // Create sprite
        this.sprite = scene.add.sprite(x, y, 'sprites', this.config.frames[0]).setDepth(DEPTH.OBSTACLES);

        // Physics - CRITICAL!
        scene.physics.add.existing(this.sprite);

        // Set initial collider
        this.updateCollider();

        // Setup animation if multi-frame
        if (this.config.frames.length > 1) {
            this.setupAnimation();
        }

        // Store reference
        this.sprite.obstacle = this; // Back-reference for collision handling
    }

    setupAnimation() {
        const animKey = `obstacle_${this.type}`;

        if (!this.scene.anims.exists(animKey)) {
            this.scene.anims.create({
                key: animKey,
                frames: this.config.frames.map(frame => ({
                    key: 'sprites',
                    frame: frame
                })),
                frameRate: this.config.frameRate || 4,
                repeat: -1
            });
        }

        this.sprite.play(animKey);

        // Update collider on frame change if needed
        if (this.config.dynamicCollider) {
            this.sprite.on('animationupdate', () => {
                this.updateCollider();
            });
        }
    }

    updateCollider() {
        const frame = this.sprite.frame.name;
        const colliderConfig = this.config.colliders[frame] || this.config.colliders.default;

        if (colliderConfig) {
            // Set size first
            this.sprite.body.setSize(
                colliderConfig.width || this.sprite.width,
                colliderConfig.height || this.sprite.height
            );

            // THEN set offset separately
            if (colliderConfig.offsetX !== undefined || colliderConfig.offsetY !== undefined) {
                this.sprite.body.setOffset(
                    colliderConfig.offsetX || 0,
                    colliderConfig.offsetY || 0
                );
            }

            this.sprite.body.enable = colliderConfig.enabled !== false;
        }
    }

    startMoving(speed) {
        this.sprite.body.setVelocityX(-speed * 50);
    }

    onCollision(player) {
        if (this.config.harmful) {
            player.takeDamage(this.config.damage || 1);
            this.destroy();
        } else if (this.config.powerup) {
            this.scene.boostBaseSpeed(0.3);
            player.catchWave();
            this.destroy();
        }
    }

    takeDamage(damage = 1) {
        if (!this.sprite) {
            return;
        }

        logger.info(`${this.type} took ${damage} damage. HP: ${this.hitpoints} -> ${this.hitpoints - damage}`);

        this.hitpoints -= damage;

        // Cancel previous flash timer if exists
        if (this.flashTimer) {
            this.flashTimer.remove();
        }

        // Visual feedback - flash white
        this.sprite.setTint(0xffffff);

        this.flashTimer = this.scene.time.delayedCall(100, () => {
            if (this.sprite && this.sprite.active) {
                this.sprite.clearTint();
            }
            this.flashTimer = null;
        });

        // Check if destroyed
        if (this.hitpoints <= 0) {
            this.onDestroyed();
        }
    }

    onDestroyed() {
        // TODO: Play destruction animation/particles
        logger.info(`${this.type} destroyed!`);
        this.destroy();
    }

    update() {

        // SAFETY CHECK
        if (!this.sprite || !this.sprite.body) {
            return;
        }

        const currentSpeed = this.scene.getObstacleSpeed();
        this.sprite.body.setVelocityX(-currentSpeed * 50);
        // Destroy when off-screen
        if (this.sprite.x < -100) {
            this.destroy();
        }
    }

    destroy() {
        // Clean up for that bloody timer!
        if (this.flashTimer) {
            this.flashTimer.remove();
            this.flashTimer = null;
        }
        // safe delete
        if (this.sprite) {
            this.sprite.destroy();
            this.sprite = null;
        }
    }

// TODO: fix obstacle speed handling when player died and obstacle was spawned immidiatelly afterwards

}