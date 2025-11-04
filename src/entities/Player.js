// src/game/entities/Player.js
import {KeyboardInputProvider} from '../InputProvider.js'

export class Player {
    constructor(scene, x, y) {
        this.scene = scene;

        // Create sprite
        this.sprite = scene.add.sprite(x, y, 'sprites', 'SurfBoy_move0.png');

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

        this.sprite.play('swim');
    }

    update() {
        const intent = this.inputProvider.getIntent();

        this.handleSpeed(intent);
        this.handleVerticalMovement(intent);
        this.handleShooting(intent);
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
        // TODO: Create flip flop projectile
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
}