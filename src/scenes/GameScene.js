import Phaser from 'phaser'
import {Player} from "../entities/Player.js";

export default class GameScene extends Phaser.Scene {
    constructor() {
        super('game')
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
        this.player = new Player(this, 200, 500);
        // TODO:
        // add obstacles
        // make obstacles zap to the left depending on player speed
        // add collisions -  harmful and beneficial
        // add score
        // add timer
        // add winning condition (if any hehe)
        // add game over condition
        // add restart option
        // add sound effects and background music

        this.cursors = this.input.keyboard.createCursorKeys();

    }

    setupClouds() {
        this.cloudSprites = [
            {texture: 'sprites', frame: 'cloud0.png'},
            {texture: 'sprites', frame: 'cloud1.png'}
        ]

        const cloudCount = 5;
        for (let i = 0; i < cloudCount; i++) {
            const cloudX = Phaser.Math.Between(0, 800);
            const cloudY = Phaser.Math.Between(50, 200);
            const pick = Phaser.Math.RND.pick(this.cloudSprites);
            const cloud = this.add.container(cloudX, cloudY);


            let img;
            if (pick.frame) {
                if (this.textures.exists(pick.texture)) {
                    img = this.add.sprite(0, 0, pick.texture, pick.frame);
                }
            } else {
                if (this.textures.exists(pick.texture)) {
                    img = this.add.image(0, 0, pick.texture);
                }
            }

            if (img) {
                img.setScale(Phaser.Math.FloatBetween(0.6, 1.2));
                img.setOrigin(0.5, 0.5);
                cloud.add(img);
            } else {
                // fallback: proceduralna chmura z kółek
                for (let j = 0; j < Phaser.Math.Between(3, 6); j++) {
                    const circleX = Phaser.Math.Between(-30, 30);
                    const circleY = Phaser.Math.Between(-20, 20);
                    const circleRadius = Phaser.Math.Between(20, 40);
                    const circle = this.add.ellipse(circleX, circleY, circleRadius * 2, circleRadius * 2, 0xffffff);
                    cloud.add(circle);
                }
            }

            this.tweens.add({
                targets: cloud,
                x: 900,
                duration: Phaser.Math.Between(40000, 60000),
                ease: 'Linear',
                repeat: -1,
                delay: i * 4000,
                onRepeat: () => {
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
        this.player.update();
        this.wave.tilePositionX += this.player.getSpeed();

        if (this.projectiles) {
            this.projectiles = this.projectiles.filter(proj => {
                proj.update();
                return proj.sprite && proj.sprite.active;
            });
        }

    }

}
