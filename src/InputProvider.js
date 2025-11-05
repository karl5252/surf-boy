// InputProvider.js

export class BaseInputProvider {
    constructor(scene) {
        this.scene = scene
        this.scheme = 'arrows'
        console.debug('InputProvider using scheme:', this.scheme)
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
        super(scene)
        this.setupKeys()

        // Track firing state
        this.lastFireState = false;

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

    getIntent() {
        // Movement
        let moveX = 0
        let moveY = 0

        if (this.moveKeys.left.isDown) moveX -= 1
        if (this.moveKeys.right.isDown) moveX += 1
        if (this.moveKeys.up.isDown) moveY -= 1
        if (this.moveKeys.down.isDown) moveY += 1

        const currentFireState = this.fireKey.isDown;

        // Detect new press (just pressed this frame)
        const firePressed = currentFireState && !this.lastFireState;

        this.lastFireState = currentFireState;

        return {
            moveX,
            moveY,
            fire: firePressed,
        }
    }

    disableInput(timeMs) {
        // for given time just ignore input
        this.inputDisabledUntil = this.scene.time.now + timeMs;
    }
}
