// src/game/entities/Player.js
import {KeyboardInputProvider} from '../InputProvider.js'
import {FlipFlop} from "./FlipFlop.js";

export class Player {
    constructor(scene, x, y) {
        this.scene = scene;

        // Create sprite
        this.sprite = scene.add.sprite(x, y, 'sprites', 'SurfBoy_paddling0.png');

        // Player owns its input
        this.inputProvider = new KeyboardInputProvider(scene);

        // Speed system
        this.speed = 2;
        this.maxSpeed = 10;
        this.minSpeed = 0.5;

        // Shooting cooldown
        this.canShoot = true;
        this.shootCooldown = 500; // ms between shots

        this.setupAnimations();
    }

    setupAnimations() {
        this.scene.anims.create({
            key: 'swim',
            frames: this.scene.anims.generateFrameNames('sprites', {
                prefix: 'SurfBoy_move',
                start: 0,
                end: 1,
                zeroPad: 0,
                suffix: '.png'
            }),
            frameRate: 2,
            repeat: -1
        });

        this.scene.anims.create({
            key: 'paddle',
            frames: this.scene.anims.generateFrameNames('sprites', {
                prefix: 'SurfBoy_paddling',
                start: 0,
                end: 1,
                zeroPad: 0,
                suffix: '.png'
            }),
            frameRate: 2,
            repeat: -1
        });

        this.scene.anims.create({
            key: 'throw_flipflop',
            frames: this.scene.anims.generateFrameNames('sprites', {
                prefix: 'SurfBoy_shoot',
                start: 0,
                end: 0,
                zeroPad: 0,
                suffix: '.png'
            }),
            frameRate: 4,
            repeat: 0
        });

        this.scene.anims.create({
            key: 'jump',
            frames: this.scene.anims.generateFrameNames('sprites', {
                prefix: 'SurfBoy_jump',
                start: 0,
                end: 1,
                zeroPad: 0,
                suffix: '.png'
            }),
            frameRate: 2,
            repeat: 0
        });

        this.scene.anims.create({
            key: 'land',
            frames: this.scene.anims.generateFrameNames('sprites', {
                prefix: 'SurfBoy_fall',
                start: 0,
                end: 1,
                zeroPad: 0,
                suffix: '.png'
            }),
            frameRate: 2,
            repeat: 0
        });

        this.scene.anims.create({
            key: 'trip',
            frames: this.scene.anims.generateFrameNames('sprites', {
                prefix: 'SurfBoy_trip',
                start: 0,
                end: 1,
                zeroPad: 0,
                suffix: '.png'
            }),
            frameRate: 2,
            repeat: 0
        });

        this.scene.anims.create({
            key: 'recover',
            frames: this.scene.anims.generateFrameNames('sprites', {
                prefix: 'SurfBoy_getup',
                start: 0,
                end: 0,
                zeroPad: 0,
                suffix: '.png'
            }),
            frameRate: 2,
            repeat: 0
        });

        this.scene.anims.create({
            key: 'loose',
            frames: this.scene.anims.generateFrameNames('sprites', {
                prefix: 'SurfBoy_loose',
                start: 0,
                end: 1,
                zeroPad: 0,
                suffix: '.png'
            }),
            frameRate: 2,
            repeat: -1
        });

        this.scene.anims.create({
            key: 'celebrate',
            frames: this.scene.anims.generateFrameNames('sprites', {
                prefix: 'SurfBoy_celebrate',
                start: 0,
                end: 1,
                zeroPad: 0,
                suffix: '.png'
            }),
            frameRate: 2,
            repeat: -1

        });

        this.sprite.play('swim');
    }

    update() {
        const intent = this.inputProvider.getIntent();

        this.handleSpeed(intent);
        this.handleVerticalMovement(intent);
        this.handleShooting(intent);
        this.updateMovementAnimation();
        this.clampPosition();
    }

    handleSpeed(intent) {
        // Right = accelerate
        if (intent.moveX > 0) {
            this.speed = Math.min(this.speed + 0.2, this.maxSpeed);
        }
        // Left = brake
        else if (intent.moveX < 0) {
            this.speed = Math.max(this.speed - 0.3, this.minSpeed);
        }
        // Natural slowdown
        else {
            this.speed = Math.max(this.speed - 0.05, this.minSpeed);
        }
    }

    updateMovementAnimation() {
        const currentAnim = this.sprite.anims.currentAnim?.key;

        // Don't interrupt special animations
        if (['throw_flipflop', 'jump', 'land', 'trip', 'recover'].includes(currentAnim)) {
            return;
        }

        // Simple speed-based animation
        if (this.speed < 3) {
            if (currentAnim !== 'paddle') {
                this.sprite.play('paddle');
            }
        } else {
            if (currentAnim !== 'swim') {
                this.sprite.play('recover');
                this.sprite.play('swim');
            }
        }
    }

    handleVerticalMovement(intent) {
        this.sprite.y += intent.moveY * 5;
    }

    handleShooting(intent) {
        if (intent.fire && this.canShoot) {
            this.throwFlipFlop();

            this.canShoot = false;
            this.scene.time.delayedCall(this.shootCooldown, () => {
                this.canShoot = true;
            });
        }
    }

    throwFlipFlop() {
        console.log('Throwing flip flop!');
        this.sprite.play('throw_flipflop');
        this.sprite.once('animationcomplete', () => {
            this.sprite.play('swim');
        });

        // Create projectile
        const flipFlop = new FlipFlop(
            this.scene,
            this.sprite.x + 30, // Spawn in front of player
            this.sprite.y,
            this.speed
        );

        // Add to scene's projectiles array
        if (!this.scene.projectiles) {
            this.scene.projectiles = [];
        }
        this.scene.projectiles.push(flipFlop);
    }

    clampPosition() {
        // eslint-disable-next-line no-undef
        this.sprite.x = Phaser.Math.Clamp(this.sprite.x, 50, 750);
        // eslint-disable-next-line no-undef
        this.sprite.y = Phaser.Math.Clamp(this.sprite.y, 380, 580);
    }

    getSpeed() {
        return this.speed;
    }

    playDeathAnimation() {
        const fallRepeat = Math.floor(this.speed / 2); // Faster = more falls

        this.sprite.play('land');
        this.sprite.anims.currentAnim.repeat = fallRepeat;

        this.sprite.once('animationcomplete', () => {
            this.sprite.play('trip');

            this.sprite.once('animationcomplete', () => {
                this.sprite.play('loose');

                this.scene.time.delayedCall(1500, () => {
                    this.sprite.stop();

                });
            });
        });
    }
}