import {DEPTH} from "../game/constants/Depth.js";

export class GameUI {
    constructor(scene) {
        this.scene = scene;
        this.uiRoot = this.scene.add.container(0, 0)
            .setScrollFactor(0)
            .setDepth(DEPTH.HUD);

        this.createUI();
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
}
