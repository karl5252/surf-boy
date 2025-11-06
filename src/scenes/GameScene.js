import Phaser from 'phaser'
import {Player} from "../entities/Player.js";
import {Obstacle} from "../entities/Obstacle.js";
import {DEPTH} from "../game/constants/Depth.js";
import {logger} from "../utils/Logger.js";
import {EventNames} from "../events/EventNames.js";
import {EventBus} from "../EventBus.js";
import {GameUI} from "../ui/GameUi.js";
import {DeviceDetection} from "../utils/DeviceDetection.js";

export default class GameScene extends Phaser.Scene {
    constructor() {
        super('game')
        this.lives = 3;
        this.score = 0;
        this.maxSpeed = 12;
        this.minSpeed = 0;
        this.speed = 0;

        this.baseGameSpeed = 2.0; // Multiplier that increases over time think of ti as difficulty
        this.maxBaseSpeed = 8.0;
        this.distance = 0; // Meters traveled
        this.lastSpeedIncrease = 0;

        this.isPaused = false;
    }

    create() {

        this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)
        this.escKey.on('down', () => {
            this.handlePauseToggle()
        })

        // Q quits to menu (only when paused)
        this.quitKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q)
        this.quitKey.on('down', () => {
            if (this.isPaused) {
                this.quitToMainMenu()
            }
        })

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
        // add particle effects for splashes and collisions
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
        this.obstacleSpawnDelay = 2000;
        this.minSpawnDelay = 800;

        this.obstacleTimer = this.time.addEvent({
            delay: this.obstacleSpawnDelay,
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
        // events
        EventBus.on(EventNames.PLAYER_HIT, this.handlePlayerHit, this);
        EventBus.on(EventNames.ENEMY_DESTROYED, this.handleEnemyDestroyed, this);
        // particles
        this.setupParticles();

        // ui
        this.gameUI = new GameUI(this);

        // music
        this.music = this.sound.add('bgm', {loop: true, volume: 0.5});
        this.music.play();

        this.sfx = {
            surf: this.sound.add('surf', {volume: 0.4}),
            wavecatch: this.sound.add('wavecatch', {volume: 0.4}),
            hit: this.sound.add('hit', {volume: 0.4}),
            throw: this.sound.add('throw', {volume: 0.3}),
            paddle: this.sound.add('paddle', {volume: 0.6}),
            loose: this.sound.add('loose', {volume: 0.6})
        }

    }

    handlePauseToggle() {
        this.isPaused = !this.isPaused

        if (this.isPaused) {
            this.physics.pause();
            this.tweens.pauseAll();
            this.time.paused = true;

            // Disable player input
            this.player.inputProvider.disableInput(999999); // Huge number = indefinite

            EventBus.emit(EventNames.PAUSE_ON);
            logger.debug('⏸ Game paused');
        } else {
            this.physics.resume();
            this.tweens.resumeAll();
            this.time.paused = false;

            // Re-enable player input
            this.player.inputProvider.inputDisabledUntil = 0;

            EventBus.emit(EventNames.PAUSE_OFF);
            logger.debug('▶ Game resumed');
        }
    }

    quitToMainMenu() {

        // CRITICAL FIX: Unpause before quitting
        if (this.isPaused) {
            this.isPaused = false
            this.physics.resume()
            this.tweens.resumeAll()
            this.time.paused = false
        }

        // Remove keyboard listeners BEFORE transitioning
        if (this.escKey) {
            this.escKey.removeAllListeners()
            this.escKey = null
        }
        if (this.quitKey) {
            this.quitKey.removeAllListeners()
            this.quitKey = null
        }

        // Stop physics (now that it's unpaused)
        this.physics.pause()
        this.shutdown()
        this.scene.stop('game')
        this.scene.start('menu')
        logger.info('Returned to main menu from game scene')
    }


    setupClouds() {
        this.cloudSprites = [
            {texture: 'sprites', frame: 'cloud0.png'},
            {texture: 'sprites', frame: 'cloud1.png'},
            {texture: 'sprites', frame: 'cloud2.png'},
            {texture: 'sprites', frame: 'cloud3.png'}
        ]

        const cloudCount = 13;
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
            const speck = this.add.ellipse(speckX, speckY, 2, 2, 0xffffff).setDepth(DEPTH.LIGHT_SPECKLES);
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
        if (this.sfx?.hit) {
            this.sfx.hit.play();
        }
        const obstacle = obstacleSprite.obstacle;
        const player = this.player;

        if (obstacle) {
            logger.info("Player collided with obstacle", {
                type: obstacle.type,
                harmful: obstacle.config.harmful
            });

            this.createSplash(
                obstacleSprite.x,
                obstacleSprite.y,
                obstacle.config.harmful ? 0xff4444 : 0x44ff44
            );

            // Only reset speed on HARMFUL collisions
            if (obstacle.config.harmful) {
                this.resetBaseSpeed();
            }

            obstacle.onCollision(player);
        }
    }

    handleProjectileObstacleCollision(projectileSprite, obstacleSprite) {
        if (this.sfx?.hit) {
            this.sfx.hit.play();
        }
        const obstacle = obstacleSprite.obstacle;
        const projectile = projectileSprite.flipflop;
        logger.info("Projectile hit obstacle", {
            obstacleType: obstacle?.type,
            obstacleHP: obstacle?.hitpoints,
            projectileSpeed: projectile?.speed
        });
        if (obstacle && projectile) {
            this.createSplash(obstacleSprite.x, obstacleSprite.y, 0xffff00);

            obstacle.takeDamage(1);
            projectile.destroy(); // Flip flop is consumed [heh]
        }
    }

    handlePlayerHit() {
        if (this.lives <= 0) return; // Already game over

        this.lives--;

        // Emit for UI
        logger.info('Player lost a life', {livesRemaining: this.lives});

        EventBus.emit(EventNames.PLAYER_LIVES_CHANGED, {lives: this.lives});

        // Check game over
        if (this.lives <= 0) {
            this.triggerGameOver();
        }
    }

    handleEnemyDestroyed(data) {
        const points = data.points || 100;
        this.score += points;
        EventBus.emit(EventNames.SCORE_UPDATED, {score: this.score});
    }

    triggerGameOver() {
        if (this.sfx?.loose) {
            this.sfx.loose.play();
        }
        logger.info('Game Over!', {
            finalScore: this.score,
            finalDistance: Math.floor(this.distance)
        });

        this.isPaused = true;
        this.physics.pause();
        this.tweens.pauseAll();
        this.time.paused = true;
        this.player.inputProvider.disableInput(999999);

        if (this.escKey) {
            this.escKey.removeAllListeners()
            this.escKey = null
        }
        // Mobile: tap anywhere to return to menu
        if (DeviceDetection.isMobile(this.sys.game)) {
            logger.info('Mobile device - tap to continue');
            this.input.once('pointerdown', () => {
                this.quitToMainMenu();
            });
        }

        // Save score locally
        const currentBest = parseInt(localStorage.getItem('surfboy_topscore')) || 0;
        const isNewBest = this.score > currentBest;

        if (isNewBest) {
            localStorage.setItem('surfboy_topscore', this.score.toString());
            logger.info('NEW BEST SCORE!', {score: this.score});
        }

        EventBus.emit(EventNames.GAME_OVER, {
            score: this.score,
            distance: Math.floor(this.distance),
            isNewBest: isNewBest,
            previousBest: currentBest
        });
    }


    update(time, delta) {
        if (this.isPaused) {
            return;
        }

        const oldDistance = Math.floor(this.distance);
        this.distance += (this.baseGameSpeed * delta / 100);  // Increase distance based on speed and time
        const newDistance = Math.floor(this.distance);

        // Update score based on distance traveled
        if (newDistance > oldDistance) {
            this.score += (newDistance - oldDistance);
        }

        // Increase base speed every 100m
        if (Math.floor(this.distance / 100) > this.lastSpeedIncrease) {
            this.baseGameSpeed = Math.min(this.baseGameSpeed + 0.3, this.maxBaseSpeed);
            this.lastSpeedIncrease = Math.floor(this.distance / 100);

            logger.info('Difficulty increased!', {
                baseSpeed: this.baseGameSpeed,
                playerMaxSpeed: this.player.maxSpeed,
                distance: Math.floor(this.distance)
            });
            // INCREASE PLAYER'S MAX SPEED TOO
            this.player.increaseMaxSpeed(0.5);

            this.updateSpawnRate();  // Adjust spawn rate based on new distance

        }
        this.player.update();
        this.wave.tilePositionX += this.baseGameSpeed * 2;

        // Update projectiles - SAFE FILTERING
        if (this.projectiles) {
            this.projectiles = this.projectiles.filter(proj => {
                if (!proj.sprite || !proj.sprite.active) {
                    return false;
                }
                proj.update();
                return proj.sprite && proj.sprite.active;
            });
        }

        // Update obstacles - SAFE FILTERING
        this.obstacles = this.obstacles.filter(obs => {
            // Check if sprite exists and is active BEFORE updating
            if (!obs.sprite || !obs.sprite.active || !obs.sprite.body) {
                return false;
            }
            obs.update();
            return obs.sprite && obs.sprite.active;
        });

        if (this.time.now % 100 < 20) {
            EventBus.emit(EventNames.DISTANCE_UPDATED, {distance: this.distance});
            EventBus.emit(EventNames.SPEED_UPDATED, {speed: this.player.getSpeed()});
            EventBus.emit(EventNames.SCORE_UPDATED, {score: this.score});
        }

    }

    getObstacleSpeed() {
        // Base speed + small player contribution (10%)
        return this.baseGameSpeed + (this.player.getSpeed() * 0.1);
    }

    boostBaseSpeed(amount) {
        this.baseGameSpeed += amount;
        this.baseGameSpeed = Math.min(this.baseGameSpeed, this.maxBaseSpeed); // Respect cap!
        logger.info('Base game speed boosted!', {newBaseSpeed: this.baseGameSpeed});
    }

    resetBaseSpeed() {
        logger.info('Resetting base speed', {
            from: this.baseGameSpeed,
            to: 2.0
        });
        this.baseGameSpeed = 2.0;
        this.lastSpeedIncrease = Math.floor(this.distance / 100); // Sync milestone!
    }

    updateSpawnRate() {
        const distanceKm = Math.floor(this.distance / 100);
        let newDelay;

        // Distance-based spawn rates
        if (distanceKm < 5) {
            newDelay = 2000; // 0-500m: Easy (0.5 obstacles/sec)
        } else if (distanceKm < 10) {
            newDelay = 1600; // 500-1000m: Medium (0.625/sec)
        } else if (distanceKm < 20) {
            newDelay = 1200; // 1000-2000m: Hard (0.83/sec)
        } else if (distanceKm < 30) {
            newDelay = 1000; // 2000-3000m: Very Hard (1/sec)
        } else {
            newDelay = 800; // 3000m+: Insane (1.25/sec)
        }

        if (newDelay !== this.obstacleSpawnDelay) {
            this.obstacleSpawnDelay = newDelay;

            logger.info('Spawn rate tier changed!', {
                distance: distanceKm * 100,
                delay: newDelay
            });
        }
    }

    shutdown() {
        EventBus.off(EventNames.PLAYER_HIT, this.handlePlayerHit, this);
        EventBus.off(EventNames.ENEMY_DESTROYED, this.handleEnemyDestroyed, this);

        if (this.gameUI) {
            this.gameUI.destroy();
            this.gameUI = null;
        }

        // Destroy player (important!)
        if (this.player) {
            if (this.player.sprite) {
                this.player.sprite.destroy();
            }
            this.player = null;
        }

        // Clear arrays
        this.obstacles = [];
        this.projectiles = [];

        // Reset game state to constructor defaults
        this.lives = 3;
        this.score = 0;
        this.distance = 0;
        this.baseGameSpeed = 2.0;
        this.lastSpeedIncrease = 0;
        this.isPaused = false;

        if (this.music) {
            this.music.stop();
            this.music = null;
        }

        this.sfx = null

        logger.info('GameScene shutdown complete');
    }

    setupParticles() {
        const graphics = this.add.graphics();
        graphics.fillStyle(0xffffff, 1);

        const cx = 4, cy = 4;
        const spikes = 5;
        const outerRadius = 4;
        const innerRadius = 1.8;
        let rot = Math.PI / 2 * 3;
        const step = Math.PI / spikes;

        graphics.beginPath();
        graphics.moveTo(cx, cy - outerRadius);
        for (let i = 0; i < spikes; i++) {
            graphics.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
            rot += step;
            graphics.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
            rot += step;
        }
        graphics.closePath();
        graphics.fillPath();

        graphics.generateTexture('particle', 8, 8);
        graphics.destroy();
    }


    createSplash(x, y, color = 0x00aaff) {
        const particles = this.add.particles('particle').setDepth(DEPTH.PROJECTILES);
        const emitter = particles.createEmitter({
            x: x,
            y: y,
            speed: {min: 50, max: 150},
            angle: {min: 240, max: 300},
            scale: {start: 3, end: 0},
            alpha: {start: 1, end: 0},
            lifespan: 600,
            gravityY: 200,
            quantity: 8,
            rotate: {start: 0, end: 360},
            tint: color
        });

        emitter.explode(8, x, y);

        this.time.delayedCall(700, () => {
            particles.destroy();
        });
    }

}
