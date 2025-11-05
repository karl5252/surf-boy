import Phaser from 'phaser'
import {Player} from "../entities/Player.js";
import {Obstacle} from "../entities/Obstacle.js";
import {DEPTH} from "../game/constants/Depth.js";
import {logger} from "../utils/Logger.js";

export default class GameScene extends Phaser.Scene {
    constructor() {
        super('game')
        this.maxSpeed = 10;
        this.minSpeed = 0;
        this.speed = 0;
    }

    create() {
        // add looped wave sprite above the water
        this.wave = this.add
            .tileSprite(400, 355, 800, 100, 'wave')
            .setOrigin(0.5, 0.5)
            .setScrollFactor(0)
            .setDepth(DEPTH.WATER_SURFACE);
        this.setupBackground();
        this.setupWater();
        this.setupClouds();
        this.obstaclesGroup = this.physics.add.group();
        this.projectilesGroup = this.physics.add.group();
        this.obstacles = [];
        this.projectiles = [];

        this.player = new Player(this, 200, 500);
        // TODO:
        // refactor
        // add collisions -  harmful and beneficial
        // add score
        // add distance traveled
        // add winning condition (if any hehe)
        // add game over condition- trip over three times
        // add restart option
        // add sound effects and background music

        // Setup collision
        this.physics.add.overlap(
            this.player.sprite,
            this.obstaclesGroup,
            this.handleObstacleCollision,
            null,
            this
        );

        // Spawn obstacles periodically
        this.obstacleTimer = this.time.addEvent({
            delay: 2000,
            callback: this.spawnObstacle,
            callbackScope: this,
            loop: true
        });

        this.physics.add.overlap(
            this.projectilesGroup,
            this.obstaclesGroup,
            this.handleProjectileObstacleCollision,
            null,
            this
        );

    }

    setupClouds() {
        this.cloudSprites = [
            {texture: 'sprites', frame: 'cloud0.png'},
            {texture: 'sprites', frame: 'cloud1.png'}
        ]

        const cloudCount = 10;
        for (let i = 0; i < cloudCount; i++) {
            const cloudX = Phaser.Math.Between(0, 800);
            const cloudY = Phaser.Math.Between(50, 200);
            const pick = Phaser.Math.RND.pick(this.cloudSprites);
            const cloud = this.add.container(cloudX, cloudY).setDepth(DEPTH.CLOUD);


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
        this.add.rectangle(400, 650, 800, 600, 0x0691bd).setDepth(DEPTH.WATER);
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
                delay: Phaser.Math.Between(0, 3000),
            });
        }
    }

    setupBackground() {
        // set bright blue background
        this.cameras.main.setBackgroundColor(0x87ceeb);
    }

    spawnObstacle() {
        const types = ['SeagullFly', 'WindSurfer', 'SeagullFly', 'Seaweed', 'Sub', 'Buoy', 'Shark', 'Ball', 'Wave'];
        const randomType = Phaser.Utils.Array.GetRandom(types);
        const randomY = Phaser.Math.Between(400, 580);

        const obstacle = new Obstacle(
            this,
            850, // Spawn off right side
            randomY,
            randomType,
            this.player.getSpeed()
        );

        this.obstacles.push(obstacle);
        this.obstaclesGroup.add(obstacle.sprite);

        obstacle.startMoving(this.player.getSpeed());
    }

    handleObstacleCollision(playerSprite, obstacleSprite) {
        const obstacle = obstacleSprite.obstacle;
        const player = this.player;

        if (obstacle) {
            logger.info("Player collided with obstacle")
            obstacle.onCollision(player);
        }
    }

    handleProjectileObstacleCollision(projectileSprite, obstacleSprite) {
        const obstacle = obstacleSprite.obstacle;
        const projectile = projectileSprite.flipflop;
        logger.info("Projectile hit obstacle", {
            obstacleType: obstacle?.type,
            obstacleHP: obstacle?.hitpoints,
            projectileSpeed: projectile?.speed
        });
        if (obstacle && projectile) {
            obstacle.takeDamage(1);
            projectile.destroy(); // Flip flop is consumed [heh]
        }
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

        // Update obstacles
        this.obstacles = this.obstacles.filter(obs => {
            obs.update();
            return obs.sprite && obs.sprite.active;
        });

    }

}
