import {DEPTH} from "../game/constants/Depth.js";
import {EventBus} from "../EventBus.js";
import {EventNames} from "../events/EventNames.js";
import {logger} from "../utils/Logger.js";

export class GameUI {
    constructor(scene) {
        this.scene = scene;
        this.uiRoot = this.scene.add.container(0, 0)
            .setScrollFactor(0)
            .setDepth(DEPTH.HUD);

        // inital state
        this.score = 0;
        this.distance = 0;
        this.lives = 3;
        this.speed = 0;
        this.pauseOverlay = null;

        // bind listeners
        this.bindEventHandlers();

        // create UI
        this.createUI();
        this.registerEventListeners();
    }

    createUI() {
        const {width, height} = this.scene.scale;

        // Score
        this.scoreText = this.scene.add.text(20, 20, 'SCORE: 0', {
            fontSize: '24px',
            fontFamily: 'Courier New, monospace',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4
        });
        this.uiRoot.add(this.scoreText);

        // Distance
        this.distanceText = this.scene.add.text(width / 2, 20, 'DISTANCE: 0m', {
            fontSize: '24px',
            fontFamily: 'Courier New, monospace',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5, 0);
        this.uiRoot.add(this.distanceText);

        // Lives
        this.livesContainer = this.scene.add.container(width - 20, 20);
        this.heartSprites = [];

        const heartSpacing = 40; // Space between hearts
        for (let i = 0; i < 3; i++) {
            const heart = this.scene.add.sprite(-i * heartSpacing, 0, 'sprites', 'Heart_full.png')
                .setOrigin(1, 0)
                .setScale(1.2);

            this.heartSprites.push(heart);
            this.livesContainer.add(heart);
        }

        this.uiRoot.add(this.livesContainer);

        // Speed indicator
        this.speedText = this.scene.add.text(20, 60, 'SPEED: 0', {
            fontSize: '18px',
            fontFamily: 'Courier New, monospace',
            color: '#00ff00',
            stroke: '#000000',
            strokeThickness: 3
        });
        this.uiRoot.add(this.speedText);

    }

    bindEventHandlers() {
        // Bind methods so it will have correct 'this' context
        this.boundUpdateDistance = (data) => this.updateDistance(data);
        this.boundUpdateScore = (data) => this.updateScore(data);
        this.boundUpdateLives = (data) => this.updateLives(data);
        this.boundUpdateSpeed = (data) => this.updateSpeed(data);
        this.boundShowWaveBonus = (data) => this.showWaveBonus(data);
        this.boundShowPause = () => this.showPauseOverlay();
        this.boundHidePause = () => this.hidePauseOverlay();
        this.boundGameOver = (data) => this.showGameOver(data);
    }

    registerEventListeners() {
        EventBus.on(EventNames.DISTANCE_UPDATED, this.boundUpdateDistance);
        EventBus.on(EventNames.SCORE_UPDATED, this.boundUpdateScore);
        EventBus.on(EventNames.PLAYER_LIVES_CHANGED, this.boundUpdateLives);
        EventBus.on(EventNames.SPEED_UPDATED, this.boundUpdateSpeed);
        EventBus.on(EventNames.WAVE_CAUGHT, this.boundShowWaveBonus);
        EventBus.on(EventNames.PAUSE_ON, this.boundShowPause);
        EventBus.on(EventNames.PAUSE_OFF, this.boundHidePause);
        EventBus.on(EventNames.GAME_OVER, this.boundGameOver);
    }

    updateDistance(data) {
        this.distance = Math.floor(data.distance);
        this.distanceText.setText(`DISTANCE: ${this.distance}m`);

        // Distance contributes to score
        this.score += 1;
        this.scoreText.setText(`SCORE: ${this.score}`);
    }

    updateScore(data) {
        this.score = data.score;
        this.scoreText.setText(`SCORE: ${this.score}`);

        // Flash effect
        this.scene.tweens.add({
            targets: this.scoreText,
            scale: 1.2,
            duration: 100,
            yoyo: true
        });
    }

    updateLives(data) {
        if (!data) {
            logger.warn('updateLives called with undefined data');
            return;
        }

        this.lives = Math.max(0, data.lives || this.lives - 1);

        // Update heart sprites
        for (let i = 0; i < this.heartSprites.length; i++) {
            const heart = this.heartSprites[i];

            if (i < this.lives) {
                heart.setFrame('Heart_full.png');
            } else {
                heart.setFrame('Heart_empty.png');
            }
        }

        // Flash effect when losing a life
        if (data.lives < this.lives) {
            this.scene.tweens.add({
                targets: this.livesContainer,
                alpha: 0.3,
                duration: 100,
                yoyo: true,
                repeat: 2
            });
        }
    }

    updateSpeed(data) {
        this.speedText.setText(`SPEED: ${data.speed.toFixed(1)}`);
    }

    showWaveBonus(data) {
        const {width, height} = this.scene.scale;

        const bonus = this.scene.add.text(width / 2, height / 2 - 50, '+50 WAVE BONUS!', {
            fontSize: '32px',
            fontFamily: 'Courier New, monospace',
            color: '#ffff00',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5).setScrollFactor(0).setDepth(DEPTH.NOTIFICATIONS + 10);

        this.scene.tweens.add({
            targets: bonus,
            y: height / 2 - 100,
            alpha: 0,
            duration: 1000,
            ease: 'Quad.easeOut',
            onComplete: () => bonus.destroy()
        });

        this.score += 50;
        this.scoreText.setText(`SCORE: ${this.score}`);
    }

    showPauseOverlay() {
        if (this.pauseOverlay) return;

        const {width, height} = this.scene.scale;

        const bg = this.scene.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7)
            .setScrollFactor(0).setDepth(DEPTH.OVERLAY + 100);

        const title = this.scene.add.text(width / 2, height / 2 - 40, 'PAUSED', {
            fontSize: '64px',
            fontFamily: 'Arial Black',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 8
        }).setOrigin(0.5).setScrollFactor(0).setDepth(DEPTH.OVERLAY + 101);

        const instructions = this.scene.add.text(width / 2, height / 2 + 40,
            'Press ESC to Resume | Q to Quit', {
                fontSize: '20px',
                fontFamily: 'Arial',
                color: '#cccccc'
            }).setOrigin(0.5).setScrollFactor(0).setDepth(DEPTH.OVERLAY + 101);

        // Pulse animation
        this.scene.tweens.add({
            targets: title,
            alpha: 0.6,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        this.pauseOverlay = {bg, title, instructions};
    }

    hidePauseOverlay() {
        if (!this.pauseOverlay) return;

        const {bg, title, instructions} = this.pauseOverlay;

        this.scene.tweens.killTweensOf(title);
        bg.destroy();
        title.destroy();
        instructions.destroy();

        this.pauseOverlay = null;
    }

    showGameOver(data) {
        if (!data) {
            logger.error('showGameOver called with no data');
            return;
        }
        const {width, height} = this.scene.scale;

        this.scene.add.rectangle(width / 2, height / 2, 600, 400, 0x000000, 0.9)
            .setScrollFactor(0).setDepth(DEPTH.INFO + 200);

        this.scene.add.text(width / 2, height / 2 - 80, 'GAME OVER', {
            fontSize: '64px',
            fontFamily: 'Courier New, monospace',
            color: '#ff0000',
            stroke: '#000000',
            strokeThickness: 6
        }).setOrigin(0.5).setScrollFactor(0).setDepth(DEPTH.INFO + 201);

        this.scene.add.text(width / 2, height / 2,
            `FINAL SCORE: ${this.score}`, {
                fontSize: '32px',
                fontFamily: 'Courier New, monospace',
                color: '#ffffff'
            }).setOrigin(0.5).setScrollFactor(0).setDepth(DEPTH.INFO + 201);

        this.scene.add.text(width / 2, height / 2 + 40,
            `DISTANCE: ${this.distance}m`, {
                fontSize: '24px',
                fontFamily: 'Courier New, monospace',
                color: '#ffffff'
            }).setOrigin(0.5).setScrollFactor(0).setDepth(DEPTH.INFO + 201);

        const restart = this.scene.add.text(width / 2, height / 2 + 120,
            'Press Q to return to Main Menu', {
                fontSize: '20px',
                fontFamily: 'Courier New, monospace',
                color: '#aaaaaa'
            }).setOrigin(0.5).setScrollFactor(0).setDepth(DEPTH.INFO + 201);

        // Pulse restart text
        this.scene.tweens.add({
            targets: restart,
            alpha: 0.3,
            duration: 800,
            yoyo: true,
            repeat: -1
        });
        if (data.isNewBest) {
            const trophyFrame = 'trophy.png';
            const textObj = this.scene.add.text(0, 0, 'NEW BEST!', {
                fontSize: '36px',
                fontFamily: 'Courier New, monospace',
                color: '#ffff00',
                stroke: '#000000',
                strokeThickness: 4
            }).setOrigin(0.5);

            const trophyLeft = this.scene.add.sprite(0, 0, 'sprites', trophyFrame).setScale(1 / 3).setOrigin(0.5);
            const trophyRight = this.scene.add.sprite(0, 0, 'sprites', trophyFrame).setScale(1 / 3).setOrigin(0.5);

            const padding = 8;
            const trophyWidth = trophyLeft.displayWidth;
            const textWidth = textObj.width;

            trophyLeft.x = -(textWidth / 2) - padding - trophyWidth / 2;
            trophyRight.x = (textWidth / 2) + padding + trophyWidth / 2;

            const newBestText = this.scene.add.container(width / 2, height / 2 - 120, [trophyLeft, textObj, trophyRight])
                .setScrollFactor(0)
                .setDepth(DEPTH.DEBUG_INFO + 201);

            // Pulse animation
            this.scene.tweens.add({
                targets: newBestText,
                scale: 1.1,
                duration: 500,
                yoyo: true,
                repeat: -1
            });
        }

    }

    destroy() {
        // Remove all event listeners
        EventBus.off(EventNames.DISTANCE_UPDATED, this.boundUpdateDistance);
        EventBus.off(EventNames.SCORE_UPDATED, this.boundUpdateScore);
        EventBus.off(EventNames.PLAYER_LIVES_CHANGED, this.boundUpdateLives);
        EventBus.off(EventNames.SPEED_UPDATED, this.boundUpdateSpeed);
        EventBus.off(EventNames.WAVE_CAUGHT, this.boundShowWaveBonus);
        EventBus.off(EventNames.PAUSE_ON, this.boundShowPause);
        EventBus.off(EventNames.PAUSE_OFF, this.boundHidePause);
        EventBus.off(EventNames.GAME_OVER, this.boundGameOver);

        // Cleanup pause overlay
        this.hidePauseOverlay();

        // Destroy UI root
        if (this.uiRoot) {
            this.uiRoot.destroy();
            this.uiRoot = null;
        }

        this.scene = null;
    }

}
