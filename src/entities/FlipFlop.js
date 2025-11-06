// src/game/entities/FlipFlop.js
import {DEPTH} from "../game/constants/Depth.js";

export class FlipFlop {
    constructor(scene, x, y, speed) {
        this.scene = scene;
        this.speed = speed + 5;

        this.sprite = scene.add.sprite(x, y, 'sprites', 'FlipFlop0.png').setDepth(DEPTH.PROJECTILES);

        scene.physics.add.existing(this.sprite);

        // Add reference
        this.sprite.flipflop = this;

        this.setupAnimation();
        this.sprite.play('flipflop_spin');
    }

    setupAnimation() {
        // Only create animation once
        if (!this.scene.anims.exists('flipflop_spin')) {
            this.scene.anims.create({
                key: 'flipflop_spin',
                frames: this.scene.anims.generateFrameNames('sprites', {
                    prefix: 'FlipFlop',
                    start: 0,
                    end: 5, // 6 frames!
                    zeroPad: 0,
                    suffix: '.png'
                }),
                frameRate: 12,
                repeat: -1
            });
        }
    }

    startMoving() {
        this.sprite.body.setVelocityX(this.speed * 50);
    }

    update() {
        // SAFETY CHECK
        if (!this.sprite || !this.sprite.body) {
            return;
        }
        // Destroy when off-screen
        if (this.sprite.x > 850) {
            this.destroy();
        }
    }

    destroy() {
        if (this.sprite) {
            this.sprite.destroy();
            this.sprite = null;
        }
    }
}