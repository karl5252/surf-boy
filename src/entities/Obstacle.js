import {ObstacleTypes} from "../game/types/ObstacleTypes.js";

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
        this.sprite = scene.add.sprite(x, y, 'sprites', this.config.frames[0]);
        console.log(`Created sprite at ${x}, ${y} with frame ${this.config.frames[0]}`);

        // Physics - CRITICAL!
        scene.physics.add.existing(this.sprite);
        this.sprite.body.setVelocityX(-speed * 50); // Move left

        console.log(`Set velocity to: ${-speed * 50}`);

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
            this.sprite.body.setSize(
                colliderConfig.width,
                colliderConfig.height,
                colliderConfig.offsetX || 0,
                colliderConfig.offsetY || 0
            );
            this.sprite.body.enable = colliderConfig.enabled !== false;
        }
    }

    onCollision(player) {
        if (this.config.harmful) {
            player.takeDamage(this.config.damage || 1);
            this.destroy();
        } else if (this.config.powerup) {
            // Wave - push up and speed boost
            player.sprite.y -= 50;
            player.speed = Math.min(player.speed + 2, player.maxSpeed);
            this.destroy();
        }
    }

    takeDamage(damage = 1) {
        this.hitpoints -= damage;

        // Visual feedback - flash white
        this.sprite.setTint(0xffffff);
        this.scene.time.delayedCall(100, () => {
            this.sprite.clearTint();
        });

        // Check if destroyed
        if (this.hitpoints <= 0) {
            this.onDestroyed();
        }
    }

    onDestroyed() {
        // TODO: Play destruction animation/particles
        console.log(`${this.type} destroyed!`);
        this.destroy();
    }

    update() {
        // Destroy when off-screen
        if (this.sprite.x < -100) {
            this.destroy();
        }
    }

    destroy() {
        this.sprite.destroy();
    }


}