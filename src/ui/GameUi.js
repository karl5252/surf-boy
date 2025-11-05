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

    }
}
