// src/game/entities/Player.js
import {KeyboardInputProvider} from '../InputProvider.js'
import {FlipFlop} from "./FlipFlop.js";
import {DEPTH} from "../game/constants/Depth.js";
import {logger} from "../utils/Logger.js";

export class Player {
    constructor(scene, x, y) {
        this.scene = scene;

        // Create sprite
        this.sprite = scene.add.sprite(x, y, 'sprites', 'SurfBoy_paddling0.png').setDepth(DEPTH.PLAYER);

        // Player owns its input
        this.inputProvider = new KeyboardInputProvider(scene);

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

        // Invulnerability system
        this.isInvulnerable = false;
        this.invulnerabilityTimer = null;
        this.blinkTimer = null;

        // Animation state
        this.isPlayingDeathAnimation = false;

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

        this.handleSpeed(intent);
        this.handleVerticalMovement(intent);
        this.handleShooting(intent);
        this.updateMovementAnimation();
        this.clampPosition();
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
                });
            } else if (currentAnim !== 'paddle') {
                this.sprite.play('paddle');
                this.lastSpeedState = 'paddle';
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
                });
            } else if (currentAnim !== 'swim') {
                this.sprite.play('swim');
                this.lastSpeedState = 'swim';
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
            this.speed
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
        // eslint-disable-next-line no-undef
        this.sprite.y = Phaser.Math.Clamp(this.sprite.y, 380, 580);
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

        this.speed = Math.max(this.speed - 2, this.minSpeed); // Bigger penalty

        // Become invulnerable during death animation
        this.isInvulnerable = true;

        // Disable input during death animation
        this.inputProvider.disableInput(2500);

        this.playDeathAnimation();
    }

    playDeathAnimation() {
        this.isPlayingDeathAnimation = true;

        const fallRepeat = Math.floor(this.speed / 2);

        // Land/fall animation
        this.sprite.play('land');
        this.sprite.anims.currentAnim.repeat = fallRepeat;

        this.sprite.once('animationcomplete', () => {
            // Trip animation
            this.sprite.play('trip');

            this.sprite.once('animationcomplete', () => {
                // Drowning animation (loose)
                this.sprite.play('loose');

                // After drowning, recover with invulnerability
                this.scene.time.delayedCall(1500, () => {
                    this.recoverFromDamage();
                });
            });
        });
    }

    recoverFromDamage() {
        logger.info('Player recovering from damage');

        // Stop drowning animation
        this.sprite.stop();

        // Return to appropriate movement state
        this.isPlayingDeathAnimation = false;

        if (this.speed < 5) {
            this.sprite.play('paddle');
            this.lastSpeedState = 'paddle';
        } else {
            this.sprite.play('swim');
            this.lastSpeedState = 'swim';
        }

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
}