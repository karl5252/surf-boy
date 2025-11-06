// src/game/entities/Player.js
import {KeyboardInputProvider, TouchInputProvider} from '../InputProvider.js'
import {FlipFlop} from "./FlipFlop.js";
import {DEPTH} from "../game/constants/Depth.js";
import {logger} from "../utils/Logger.js";
import {EventBus} from "../EventBus.js";
import {EventNames} from "../events/EventNames.js";
import {DeviceDetection} from "../utils/DeviceDetection.js";

export class Player {
    constructor(scene, x, y) {
        this.scene = scene;

        // Create sprite
        this.sprite = scene.add.sprite(x, y, 'sprites', 'SurfBoy_paddling0.png').setDepth(DEPTH.PLAYER);

        // Smart input detection

        this.inputProvider = null;
        if (DeviceDetection.isMobile(scene.sys.game)) {
            this.inputProvider = new TouchInputProvider(scene);
            logger.info('Touch controls enabled');
        } else {
            this.inputProvider = new KeyboardInputProvider(scene);
            logger.info('Keyboard controls enabled');
        }

        // Speed system
        this.speed = 2;
        this.maxSpeed = 10;
        this.minSpeed = 0.5;
        this.isTransitioning = false; // Track if we're in a transition animation
        this.lastSpeedState = 'paddle'; // 'paddle' or 'swim'

        // Shooting cooldown
        this.canShoot = true;
        this.shootCooldown = 500; // ms between shots
        scene.physics.add.existing(this.sprite);

        // Jumping
        this.isJumping = false;
        this.jumpTween = null;

        // Invulnerability system
        this.isInvulnerable = false;
        this.invulnerabilityTimer = null;
        this.blinkTimer = null;

        // Animation state
        this.isPlayingDeathAnimation = false;

        // Collider configs
        this.colliderConfigs = {
            paddle: {
                width: 40,
                height: 30,
                offsetX: 10,
                offsetY: 35
            },
            swim: {
                width: 50,
                height: 50,
                offsetX: 5,
                offsetY: 8
            }
        };
        this.updateCollider('paddle');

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
            frameRate: 4,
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
            frameRate: 4,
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
            repeat: 2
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
            frameRate: 3,
            repeat: -1
        });

        this.scene.anims.create({
            key: 'celebrate',
            frames: this.scene.anims.generateFrameNames('sprites', {
                prefix: 'SurfBoy_celebration',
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

        if (this.isPlayingDeathAnimation) {
            return;
        }

        if (this.isJumping) {
            // Only allow horizontal movement during jump
            if (intent.moveX !== 0) {
                const speedRatio = (this.speed - this.minSpeed) / (this.maxSpeed - this.minSpeed);
                const targetX = 200 + speedRatio * 150;
                this.sprite.x += (targetX - this.sprite.x) * 0.05; // Slower adjustment
            }
            this.clampPosition(); // Still clamp X!
            return;
        }

        this.handleSpeed(intent);
        this.handleVerticalMovement(intent);
        this.handleShooting(intent);
        this.updateMovementAnimation();
        this.clampPosition();
    }

    increaseMaxSpeed(amount) {
        this.maxSpeed = Math.min(this.maxSpeed + amount, 20); // Cap at 20
        logger.info('Player max speed increased!', {newMax: this.maxSpeed});
    }

    handleSpeed(intent) {
        // Store if player is actively paddling
        this.isActivelyPaddling = intent.moveX > 0;

        // Adjust speed based on input
        if (intent.moveX > 0) this.speed = Math.min(this.speed + 0.1, this.maxSpeed); // Was 0.2
        else if (intent.moveX < 0) this.speed = Math.max(this.speed - 0.3, this.minSpeed);
        else this.speed = Math.max(this.speed - 0.05, this.minSpeed);

        // Determine target position based on speed
        const speedRatio = (this.speed - this.minSpeed) / (this.maxSpeed - this.minSpeed);
        const targetX = 200 + speedRatio * 150;
        this.sprite.x += (targetX - this.sprite.x) * 0.1;
    }

    updateMovementAnimation() {
        const currentAnim = this.sprite.anims.currentAnim?.key;

        // Don't interrupt special animations or transitions
        if (['throw_flipflop', 'jump', 'land', 'trip'].includes(currentAnim) || this.isTransitioning) {
            return;
        }

        const SPEED_THRESHOLD = 5;  // was 3

        if (this.speed < SPEED_THRESHOLD) {
            // Slow - should be paddling
            if (this.lastSpeedState === 'swim') {
                // Transition from swim to paddle - play recover in reverse
                this.isTransitioning = true;
                this.sprite.play('recover');
                this.sprite.anims.reverse();

                this.sprite.once('animationcomplete', () => {
                    this.isTransitioning = false;
                    this.sprite.play('paddle');
                    this.updatePaddleSpeed(); // Set initial speed
                    this.lastSpeedState = 'paddle';
                    this.updateCollider('paddle');

                });
            } else if (currentAnim !== 'paddle') {
                this.sprite.play('paddle');
                this.lastSpeedState = 'paddle';
                this.updateCollider('paddle');

            }

            // Update paddle animation speed
            this.updatePaddleSpeed();

        } else {
            // Fast - should be swimming (or is it sailing...)
            if (this.lastSpeedState === 'paddle') {
                // Transition from paddle to swim - play recover forward
                this.isTransitioning = true;
                this.sprite.play('recover');

                this.sprite.once('animationcomplete', () => {
                    this.isTransitioning = false;
                    this.sprite.play('swim');
                    this.lastSpeedState = 'swim';
                    this.updateCollider('swim');
                });
            } else if (currentAnim !== 'swim') {
                this.sprite.play('swim');
                this.lastSpeedState = 'swim';
                this.updateCollider('swim');
            }
        }
    }

    updatePaddleSpeed() {
        if (this.sprite.anims.currentAnim?.key !== 'paddle') return;

        if (this.isActivelyPaddling) {
            this.sprite.anims.timeScale = 3; // 3x speed = frantic
        } else {
            this.sprite.anims.timeScale = 0.5; // 0.5x speed = lazy
        }
    }

    handleVerticalMovement(intent) {
        this.sprite.y += intent.moveY * 5;
    }

    handleShooting(intent) {
        if (intent.fire && this.canShoot) {
            if (this.scene.sfx?.throw) {
                this.scene.sfx.throw.play();
            }
            this.throwFlipFlop();

            this.canShoot = false;
            this.scene.time.delayedCall(this.shootCooldown, () => {
                this.canShoot = true;
            });
        }
    }

    throwFlipFlop() {
        logger.info('Throwing flip flop!');
        this.sprite.play('throw_flipflop');
        this.sprite.once('animationcomplete', () => {
            this.sprite.play('swim');
        });

        // Create projectile
        const flipFlop = new FlipFlop(
            this.scene,
            this.sprite.x + 30, // Spawn in front of player
            this.sprite.y,
            2
        );

        // Add to scene's projectiles array
        if (!this.scene.projectiles) {
            this.scene.projectiles = [];
        }
        this.scene.projectiles.push(flipFlop);
        this.scene.projectilesGroup.add(flipFlop.sprite);
        flipFlop.startMoving();
    }

    clampPosition() {

        // eslint-disable-next-line no-undef
        this.sprite.x = Phaser.Math.Clamp(this.sprite.x, 50, 750);

        // Don't clamp Y during jump
        if (!this.isJumping) {
            // eslint-disable-next-line no-undef
            this.sprite.y = Phaser.Math.Clamp(this.sprite.y, 380, 580);
        }
    }

    getSpeed() {
        return this.speed;
    }

    takeDamage() {
        // Can't take damage if invulnerable or already dying
        if (this.isInvulnerable || this.isPlayingDeathAnimation) {
            return;
        }

        logger.info('Player taking damage', {
            currentSpeed: this.speed,
            wasInvulnerable: this.isInvulnerable
        });

        EventBus.emit(EventNames.PLAYER_HIT);

        // Small speed reduction on hit
        this.speed = Math.max(this.speed - 1, this.minSpeed);

        // Become invulnerable during death animation
        this.isInvulnerable = true;

        this.sprite.body.checkCollision.none = true; // should not collide during death


        // Disable input during death animation
        this.inputProvider.disableInput(2500);

        this.updateCollider('paddle');

        this.playDeathAnimation();
    }

    playDeathAnimation() {
        if (this.scene.sfx?.loose) {
            this.scene.sfx.loose.play();
        }
        this.isPlayingDeathAnimation = true;

        // Land/fall animation - still moving, slowing down
        this.sprite.play('land');

        // Gradual slowdown during land/fall
        this.scene.tweens.add({
            targets: this,
            speed: this.minSpeed * 0.8, // to adjust
            duration: 1000,
            ease: 'Quad.easeOut'
        });

        this.sprite.once('animationcomplete', () => {
            // Trip animation - still slowing
            this.sprite.play('trip');

            this.sprite.once('animationcomplete', () => {
                // NOW stop completely for drowning
                this.speed = 0;
                this.sprite.body.setVelocity(0, 0);

                // Drowning animation (loose) - STOPPED
                this.sprite.play('loose');

                // After drowning, recover with invulnerability
                this.scene.time.delayedCall(1500, () => {
                    this.recoverFromDamage();
                });
            });
        });
    }

    catchWave() {
        // Can't catch wave while jumping or dying
        if (this.isJumping || this.isPlayingDeathAnimation) {
            return;
        }

        logger.info('Caught a wave!', {currentSpeed: this.speed});
        if (this.scene.sfx?.wavecatch) {
            this.scene.sfx.wavecatch.play();
        }

        this.isJumping = true;

        // Speed boost
        const originalSpeed = this.speed;
        this.speed = Math.min(this.speed + 3, this.maxSpeed); // Big boost!

        // Disable collisions during jump
        this.sprite.body.checkCollision.none = true;

        // Play jump animation
        this.sprite.play('jump');

        // Arc jump movement (parabola)
        const startY = this.sprite.y;
        const peakY = startY - 80; // Jump height

        // Up arc
        this.jumpTween = this.scene.tweens.add({
            targets: this.sprite,
            y: peakY,
            duration: 400,
            ease: 'Quad.easeOut',
            onComplete: () => {
                // At peak, start falling
                this.sprite.play('land');

                // Down arc
                this.jumpTween = this.scene.tweens.add({
                    targets: this.sprite,
                    y: startY,
                    duration: 400,
                    ease: 'Quad.easeIn',
                    onComplete: () => {
                        this.landFromJump(originalSpeed);
                    }
                });
            }
        });
    }

    landFromJump(originalSpeed) {
        logger.info('Landed from jump');

        this.isJumping = false;

        // Re-enable collisions
        this.sprite.body.checkCollision.none = false;

        // Speed gradually returns to normal + bonus
        const targetSpeed = Math.min(originalSpeed + 1.5, this.maxSpeed);

        this.scene.tweens.add({
            targets: this,
            speed: targetSpeed,
            duration: 1000,
            ease: 'Linear'
        });

        // Return to appropriate animation
        if (this.speed < 5) {
            if (this.scene.sfx?.surf) {
                this.scene.sfx.surf.stop();
            }
            if (this.scene.sfx?.paddle) {
                this.scene.sfx.paddle.play();
            }
            this.sprite.play('paddle');
            this.lastSpeedState = 'paddle';
        } else {
            if (this.scene.sfx?.paddle) {
                this.scene.sfx.paddle.stop();
            }
            if (this.scene.sfx?.surf) {
                this.scene.sfx.surf.play();
            }
            this.sprite.play('swim');
            this.lastSpeedState = 'swim';
        }
    }

    recoverFromDamage() {
        logger.info('Player recovering from damage');

        // Stop drowning animation
        this.sprite.stop();

        // Reset speed to minimum
        this.speed = this.minSpeed;

        // Return to appropriate movement state
        this.isPlayingDeathAnimation = false;

        this.sprite.play('paddle');
        this.lastSpeedState = 'paddle';

        this.sprite.body.checkCollision.none = false; // Re-enable collisions

        // Start invulnerability period with blinking
        this.startInvulnerabilityPeriod(2000); // 2 seconds invulnerable
    }

    startInvulnerabilityPeriod(duration) {
        this.isInvulnerable = true;

        // Clear any existing timers
        if (this.invulnerabilityTimer) {
            this.invulnerabilityTimer.remove();
        }
        if (this.blinkTimer) {
            this.blinkTimer.remove();
        }

        // Blink effect
        this.blinkTimer = this.scene.time.addEvent({
            delay: 100, // Blink every 100ms
            callback: () => {
                this.sprite.alpha = this.sprite.alpha === 1 ? 0.3 : 1;
            },
            repeat: (duration / 100) - 1 // Number of blinks
        });

        // End invulnerability
        this.invulnerabilityTimer = this.scene.time.delayedCall(duration, () => {
            this.endInvulnerability();
        });

        logger.info('Invulnerability started', {duration});
    }

    endInvulnerability() {
        this.isInvulnerable = false;

        // Stop blinking
        if (this.blinkTimer) {
            this.blinkTimer.remove();
            this.blinkTimer = null;
        }

        // Ensure sprite is fully visible
        this.sprite.setAlpha(1);

        logger.info('Invulnerability ended');
    }

    updateCollider(state) {
        const config = this.colliderConfigs[state];

        if (config && this.sprite.body) {
            this.sprite.body.setSize(config.width, config.height);
            this.sprite.body.setOffset(config.offsetX, config.offsetY);

            logger.debug('Player collider updated', {
                state,
                width: config.width,
                height: config.height
            });
        }
    }
}