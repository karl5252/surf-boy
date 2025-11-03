import Phaser from 'phaser'

export default class HelloWorldScene extends Phaser.Scene {
    constructor() {
        super('hello-world')
    }

    preload() {
        this.load.setPath('assets');
        this.load.atlas('sprites', 'sprites/surfboy.png', 'sprites/surfboy.json');
        this.load.image('wave', 'level/wave.png');


    }

    create() {
        // set bright blue background
        this.cameras.main.setBackgroundColor(0x87ceeb);
        // add a deep blue rectangle at the bottom representing water
        this.add.rectangle(400, 650, 800, 600, 0x0691bd);
        // add looped wave sprite above the water
        this.add.tileSprite(400, 355, 800, 100, 'wave').setOrigin(0.5, 0.5).setScrollFactor(0);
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



        const surfBoy = this.add.sprite(400, 500, 'sprites', 'SurfBoy_move0.png');
        // make surfboy react to arrows keys to move left and right
        this.cursors = this.input.keyboard.createCursorKeys();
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
        // move surfBoy up and down slowly to simulate floating on water
        this.floatTween = this.tweens.add({
            targets: surfBoy,
            y: 520,
            duration: 2500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

    }

    update() {
        // Simple left/right movement
        if (this.cursors.left.isDown) {
            this.surfBoy.x -= 5;
        }
        else if (this.cursors.right.isDown) {
            this.surfBoy.x += 5;
        }
        // Simple up/down movement
        if (this.cursors.up.isDown) {
            this.floatTween.pause();
            this.surfBoy.y -= 5;
        }
        else if (this.cursors.down.isDown) {
            this.floatTween.pause();
            this.surfBoy.y += 5;
        }

        // Keep player on screen
        this.surfBoy.x = Phaser.Math.Clamp(this.surfBoy.x, 50, 750);
        this.surfBoy.y = Phaser.Math.Clamp(this.surfBoy.y, 320, 580);
    }

}
