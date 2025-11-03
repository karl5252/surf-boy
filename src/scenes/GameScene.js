import Phaser from 'phaser'

export default class GameScene extends Phaser.Scene {
    constructor() {
        super('hello-world')
        this.maxSpeed = 10;
        this.minSpeed = 0;
        this.speed = 0;
    }

    create() {
        // add looped wave sprite above the water
        this.wave = this.add.tileSprite(400, 355, 800, 100, 'wave').setOrigin(0.5, 0.5).setScrollFactor(0);
        this.setupBackground();
        this.setupWater();
        this.setupClouds();
        this.setupPlayer();

        // TODO:
        // add obstacles
        // make obstacles zap to the left depedning on player speed
        // add collisions -  harmful and beneficial
        // add score
        // add timer
        // add winning condition (if any hehe)
        // add game over condition
        // add restart option
        // add sound effects and background music

        this.cursors = this.input.keyboard.createCursorKeys();

    }

    setupPlayer() {
        const surfBoy = this.add.sprite(200, 500, 'sprites', 'SurfBoy_move0.png');
        this.surfBoy = surfBoy;

        // create surfBoy swimming animation
        this.anims.create({
            key: 'swim',
            frames: this.anims.generateFrameNames('sprites', {
                prefix: 'SurfBoy_move',
                start: 0,
                end: 1,
                zeroPad: 0,
                suffix: '.png'
            }),
            frameRate: 2,
            repeat: -1
        });

        surfBoy.play('swim');
    }

    setupClouds() {
        // add clouds from the left to right using clusters of white circles
        for (let i = 0; i < 5; i++) {
            const cloudX = Phaser.Math.Between(0, 800);
            const cloudY = Phaser.Math.Between(50, 200);
            const cloud = this.add.container(cloudX, cloudY);
            for (let j = 0; j < Phaser.Math.Between(3, 6); j++) {
                const circleX = Phaser.Math.Between(-30, 30);
                const circleY = Phaser.Math.Between(-20, 20);
                const circleRadius = Phaser.Math.Between(20, 40);
                const circle = this.add.ellipse(circleX, circleY, circleRadius * 2, circleRadius * 2, 0xffffff);
                cloud.add(circle);
            }
            this.tweens.add({
                targets: cloud,
                x: 900,
                duration: Phaser.Math.Between(40000, 60000),
                ease: 'Linear',
                repeat: -1,
                delay: i * 4000,
                onComplete: () => {
                    cloud.x = -100;
                }
            });
        }
    }

    setupWater() {
        // add a deep blue rectangle at the bottom representing water
        this.add.rectangle(400, 650, 800, 600, 0x0691bd);
        // add on the water tiny specks of white to represent sunlight reflecting off the water
        for (let i = 0; i < 100; i++) {
            const speckX = Phaser.Math.Between(0, 800);
            const speckY = Phaser.Math.Between(400, 600);
            const speck = this.add.ellipse(speckX, speckY, 2, 2, 0xffffff);
            this.tweens.add({
                targets: speck,
                alpha: 0,
                duration: Phaser.Math.Between(1000, 3000),
                yoyo: true,
                repeat: -1,
                delay: Phaser.Math.Between(0, 3000)
            });
        }
    }

    setupBackground() {
        // set bright blue background
        this.cameras.main.setBackgroundColor(0x87ceeb);
    }

    update() {
        // Simple left/right movement
        // Accelerate/decelerate
        if (this.cursors.right.isDown) {
            this.speed = Math.min(this.speed + 0.2, this.maxSpeed);
            this.surfBoy.x += this.speed;
        } else if (this.cursors.left.isDown) {
            this.speed = Math.max(this.speed - 0.3, this.minSpeed);
            this.surfBoy.x -= this.speed;
        }
        this.wave.tilePositionX += this.speed;

        // Simple up/down movement
        if (this.cursors.up.isDown) {
            this.surfBoy.y -= 5;
        }
        else if (this.cursors.down.isDown) {
            this.surfBoy.y += 5;
        }

        // Keep player on screen
        this.surfBoy.x = Phaser.Math.Clamp(this.surfBoy.x, 50, 550);
        this.surfBoy.y = Phaser.Math.Clamp(this.surfBoy.y, 320, 580);
    }

}
