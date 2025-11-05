// src/game/scenes/MenuScene.js
import Phaser from 'phaser';

export default class MenuScene extends Phaser.Scene {
    constructor() {
        super('menu');
        this.topScore = this.loadTopScore();
    }

    create() {
        // Black background
        this.cameras.main.setBackgroundColor(0x000000);

        // Title "SURF BOY" with retro arcade style
        this.createTitle();

        // "PUSH START" text
        this.createPushStart();

        // Top Score display
        this.createTopScore();

        // Copyright text
        this.createCopyright();

        // Start game on SPACE or ENTER
        this.input.keyboard.once('keydown-SPACE', () => this.startGame());
        this.input.keyboard.once('keydown-ENTER', () => this.startGame());
    }

    createTitle() {
        const centerX = 400;
        const titleY = 150;

        // "SURF BOY" text with retro arcade font style
        const title = this.add.text(centerX, titleY, 'SURF BOY', {
            fontSize: '72px',
            fontFamily: 'Arial Black, sans-serif',
            color: '#a855f7', // Purple
            stroke: '#000000',
            strokeThickness: 8,
            align: 'center'
        });
        title.setOrigin(0.5);

        // Add glow effect by layering
        const titleGlow = this.add.text(centerX, titleY, 'SURF BOY', {
            fontSize: '72px',
            fontFamily: 'Arial Black, sans-serif',
            color: '#c084fc', // Lighter purple
            stroke: '#7c3aed',
            strokeThickness: 4,
            align: 'center'
        });
        titleGlow.setOrigin(0.5);
        titleGlow.setAlpha(0.5);

        // Pulsing animation
        this.tweens.add({
            targets: [title, titleGlow],
            scale: 1.05,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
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
        const topScoreValue = this.add.text(centerX + 100, scoreY, scoreText, {
            fontSize: '20px',
            fontFamily: 'Courier New, monospace',
            color: '#fb923c', // Orange
            stroke: '#000000',
            strokeThickness: 3
        });
        topScoreValue.setOrigin(0.5);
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
}