// InputProvider.js

import {logger} from "./utils/Logger.js";

export class BaseInputProvider {
    constructor(scene) {
        this.scene = scene
        this.scheme = 'arrows'
        logger.debug('InputProvider using scheme:', this.scheme)
    }

    getIntent() {
        // Override in child classes
        return {
            moveX: 0,
            moveY: 0,
            fire: false,

        }
    }
}

export class KeyboardInputProvider extends BaseInputProvider {
    constructor(scene) {
        super(scene);
        this.setupKeys();
        this.lastFireState = false;
        this.inputDisabledUntil = 0;
    }

    disableInput(timeMs) {
        this.inputDisabledUntil = this.scene.time.now + timeMs;
    }

    getIntent() {
        // short-circuit when disabled
        if (this.inputDisabledUntil && this.scene.time.now < this.inputDisabledUntil) {
            // keep lastFireState roughly in sync so we don't "just press" after unlock
            this.lastFireState = this.fireKey.isDown;
            return {moveX: 0, moveY: 0, fire: false, disabled: true};
        }

        let moveX = 0, moveY = 0;
        if (this.moveKeys.left.isDown) moveX -= 1;
        if (this.moveKeys.right.isDown) moveX += 1;
        if (this.moveKeys.up.isDown) moveY -= 1;
        if (this.moveKeys.down.isDown) moveY += 1;

        const currentFireState = this.fireKey.isDown;
        const firePressed = currentFireState && !this.lastFireState;
        this.lastFireState = currentFireState;

        return {moveX, moveY, fire: firePressed, disabled: false};
    }

    setupKeys() {
        // Movement keys based on scheme
        if (this.scheme === 'wasd') {
            this.moveKeys = {
                // eslint-disable-next-line no-undef
                left: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
                right: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
                up: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
                down: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S)
            }

            // WASD action keys
            this.fireKey = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)

        } else {
            // Default arrow key scheme
            this.moveKeys = {
                left: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
                right: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
                up: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
                down: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN)
            }

            // Arrow keys action keys
            this.fireKey = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)

        }

        console.debug(`Keyboard controls setup for ${this.scheme} scheme`)
    }

}

export class TouchInputProvider extends BaseInputProvider {
    constructor(scene) {
        super(scene);
        this.centerX = scene.cameras.main.width / 2;
        this.currentIntent = {moveX: 0, moveY: 0, fire: false};
        this.inputDisabledUntil = 0;

        // Touch state
        this.touchStart = null;
        this.pipGraphic = null;

        this.setupTouchEvents();
        this.createTouchOverlays();

        logger.info('Touch controls initialized');
    }

    disableInput(timeMs) {
        this.inputDisabledUntil = this.scene.time.now + timeMs;
        this.stopMovement();
    }

    setupTouchEvents() {
        this.scene.input.on('pointerdown', (pointer) => {
            // Skip if input disabled
            if (this.scene.time.now < this.inputDisabledUntil) return;

            if (pointer.x < this.centerX) {
                // Left side - movement
                this.touchStart = {x: pointer.x, y: pointer.y};
                this.showPip(pointer.x, pointer.y);
                this.updateMovementDirection(pointer);
            } else {
                // Right side - fire
                this.currentIntent.fire = true;
            }
        });

        this.scene.input.on('pointermove', (pointer) => {
            if (pointer.isDown && pointer.x < this.centerX && this.touchStart) {
                this.updateMovementDirection(pointer);
                this.updatePip(pointer.x, pointer.y);
            }
        });

        this.scene.input.on('pointerup', (pointer) => {
            if (pointer.x < this.centerX) {
                this.stopMovement();
            }
        });
    }

    updateMovementDirection(pointer) {
        if (!this.touchStart) return;

        const deltaX = pointer.x - this.touchStart.x;
        const deltaY = pointer.y - this.touchStart.y;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

        if (distance > 20) { // Lower threshold for responsiveness
            // Determine primary direction
            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                // Horizontal movement (most important for Surf Boy!)
                this.currentIntent.moveX = deltaX > 0 ? 1 : -1;
                this.currentIntent.moveY = 0;
            } else {
                // Vertical movement
                this.currentIntent.moveX = 0;
                this.currentIntent.moveY = deltaY > 0 ? 1 : -1;
            }
        }
    }

    stopMovement() {
        this.currentIntent.moveX = 0;
        this.currentIntent.moveY = 0;
        this.touchStart = null;
        this.hidePip();
    }

    getIntent() {
        // Skip if input disabled
        if (this.scene.time.now < this.inputDisabledUntil) {
            return {moveX: 0, moveY: 0, fire: false, disabled: true};
        }

        const intent = {...this.currentIntent};
        this.currentIntent.fire = false; // Reset fire after reading
        return intent;
    }

    createTouchOverlays() {
        const {width, height} = this.scene.cameras.main;

        // Left half - movement (subtle dark overlay)
        this.movementOverlay = this.scene.add.rectangle(
            width * 0.25, height * 0.5,
            width * 0.5, height,
            0x000000, 0.15
        ).setOrigin(0.5).setDepth(1000).setScrollFactor(0);

        // Right half - fire (subtle red overlay)
        this.fireOverlay = this.scene.add.rectangle(
            width * 0.75, height * 0.5,
            width * 0.5, height,
            0xff0000, 0.1
        ).setOrigin(0.5).setDepth(1000).setScrollFactor(0);

        // Text labels
        this.scene.add.text(width * 0.13, height * 0.93, 'MOVE', {
            fontSize: '18px',
            fontFamily: 'Courier New, monospace',
            fill: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3,
            alpha: 0.7
        }).setOrigin(0.5).setDepth(1001).setScrollFactor(0);

        this.scene.add.text(width * 0.87, height * 0.93, 'FIRE', {
            fontSize: '18px',
            fontFamily: 'Courier New, monospace',
            fill: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3,
            alpha: 0.7
        }).setOrigin(0.5).setDepth(1001).setScrollFactor(0);
    }

    showPip(x, y) {
        // Magenta pip! 🎮
        if (this.pipGraphic) this.pipGraphic.destroy();

        this.pipGraphic = this.scene.add.circle(x, y, 30, 0xff00ff, 0.5)
            .setDepth(1002)
            .setScrollFactor(0);
    }

    updatePip(x, y) {
        if (this.pipGraphic) {
            this.pipGraphic.setPosition(x, y);
        }
    }

    hidePip() {
        if (this.pipGraphic) {
            this.pipGraphic.destroy();
            this.pipGraphic = null;
        }
    }

    destroy() {
        this.hidePip();
        if (this.movementOverlay) this.movementOverlay.destroy();
        if (this.fireOverlay) this.fireOverlay.destroy();
    }
}
