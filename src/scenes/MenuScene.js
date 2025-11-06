// src/game/scenes/MenuScene.js
import Phaser from 'phaser';

export default class MenuScene extends Phaser.Scene {
    constructor() {
        super('menu');
    }

    create() {
        this.topScore = this.loadTopScore();

        // Black background
        this.cameras.main.setBackgroundColor(0x000000);

        // Title "SURF BOY" with retro arcade style
        this.createAnimatedTitle();

        // "PUSH START" text
        this.createPushStart();

        // Top Score display
        this.createTopScore();

        // Copyright text
        this.createCopyright();

        // Version
        this.createVersionText();

        // Start game on SPACE or ENTER
        this.input.keyboard.once('keydown-SPACE', () => this.startGame());
        this.input.keyboard.once('keydown-ENTER', () => this.startGame());
        // Also start game on pointer down (click/tap)
        this.input.once('pointerdown', () => this.startGame());

        this.events.on('wake', this.onSceneWake, this);

    }


    createAnimatedTitle() {
        const centerX = 400;
        const titleY = 150;
        const initScale = 0.5;


        // Create title sprite
        this.titleSprite = this.add.sprite(centerX, titleY, 'title', 'SurfBoyTitle0-0.png');
        this.titleSprite.setOrigin(0.5).setScale(initScale);

        // Create animation
        if (!this.anims.exists('title_animate')) {
            this.anims.create({
                key: 'title_animate',
                frames: this.anims.generateFrameNames('title', {
                    prefix: 'SurfBoyTitle0-',
                    start: 0,
                    end: 9,
                    zeroPad: 0,
                    suffix: '.png'
                }),
                frameRate: 4,
                repeat: -1
            });
        }

        // Play animation
        this.titleSprite.play('title_animate');

    }

    createPushStart() {
        const centerX = 400;
        const startY = 300;

        const pushStart = this.add.text(centerX, startY, 'PUSH START', {
            fontSize: '32px',
            fontFamily: 'Courier New, monospace',
            color: '#4ade80', // Green
            stroke: '#000000',
            strokeThickness: 4,
            align: 'center'
        });
        pushStart.setOrigin(0.5);

        // Blinking animation
        this.tweens.add({
            targets: pushStart,
            alpha: 0,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Linear'
        });
    }

    createTopScore() {
        const centerX = 400;
        const scoreY = 370;

        // "TOP SCORE" label
        const topScoreLabel = this.add.text(centerX - 100, scoreY, 'TOP SCORE', {
            fontSize: '20px',
            fontFamily: 'Courier New, monospace',
            color: '#22d3ee', // Cyan
            stroke: '#000000',
            strokeThickness: 3
        });
        topScoreLabel.setOrigin(0.5);

        // Score value (padded with zeros)
        const scoreText = this.formatScore(this.topScore);
        this.topScoreValue = this.add.text(centerX + 100, scoreY, scoreText, {
            fontSize: '20px',
            fontFamily: 'Courier New, monospace',
            color: '#fb923c', // Orange
            stroke: '#000000',
            strokeThickness: 3
        });
        this.topScoreValue.setOrigin(0.5);
    }

    createCopyright() {
        const centerX = 400;
        const copyrightY = 550;

        const copyright = this.add.text(centerX, copyrightY, '© 2025    WEE GAMES    ITCH.IO GAME JAM', {
            fontSize: '16px',
            fontFamily: 'Courier New, monospace',
            color: '#9ca3af', // Gray
            align: 'center'
        });
        copyright.setOrigin(0.5);
    }

    formatScore(score) {
        // Pad with zeros (arcade style)
        return score.toString().padStart(10, '0');
    }

    loadTopScore() {
        const saved = localStorage.getItem('surfboy_topscore');
        return saved ? parseInt(saved) : 0;
    }

    startGame() {
        // Fade out and start game
        this.cameras.main.fadeOut(500, 0, 0, 0);

        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('game');
        });
    }

    createVersionText() {
        // add version text at bottom right
        // read buildInfo.json via import.meta.env.VITE_APP_VERSION
        const centerX = 780;
        const versionY = 580;

        const version = import.meta.env.VITE_APP_VERSION || 'dev';

        const versionText = this.add.text(centerX, versionY, `v${version}`, {
            fontSize: '14px',
            fontFamily: 'Courier New, monospace',
            color: '#6b7280', // Dark Gray
            align: 'right'
        });
        versionText.setOrigin(1, 0.5);

    }

    onSceneWake() {
        // Reload top score from storage
        this.topScore = this.loadTopScore();

        // Update the display
        this.updateTopScoreDisplay();
    }

    updateTopScoreDisplay() {
        // If you stored reference to the text object
        if (this.topScoreValue) {
            const scoreText = this.formatScore(this.topScore);
            this.topScoreValue.setText(scoreText);
        }
    }

    shutdown() {
        this.events.off('wake', this.onSceneWake, this);
    }
}