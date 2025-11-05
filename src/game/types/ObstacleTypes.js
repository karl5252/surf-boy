// src/game/types/ObstacleTypes.js
export const ObstacleTypes = {
    SeagullFloat: {
        frames: ['SeagullFloat0.png', 'SeagullFloat1.png', 'SeagullFloat2.png'],
        frameRate: 4,
        harmful: true,
        damage: 1,
        hitpoints: 1,
        dynamicCollider: false,
        colliders: {
            default: {width: 50, height: 15, offsetX: 0, offsetY: 15, enabled: true}
        }
    },

    SeagullFly: {
        frames: ['SeagullFly0.png', 'SeagullFly1.png', 'SeagullFly2.png'],
        frameRate: 6,
        harmful: true,
        damage: 1,
        hitpoints: 3,
        dynamicCollider: false,
        colliders: {
            default: {width: 50, height: 30, enabled: true}
        }
    },

    Sub: {
        frames: ['Sub_move1.png', 'Sub_move2.png', 'Sub_move1.png'],
        frameRate: 3,
        harmful: true,
        damage: 1,
        hitpoints: 8,
        dynamicCollider: false,
        colliders: {
            default: {width: 60, height: 25, offsetY: 60, enabled: true}
        }
    },

    Buoy: {
        frames: ['Buoy0.png', 'Buoy1.png'],
        harmful: true,
        damage: 1,
        hitpoints: 4,
        dynamicCollider: false,
        colliders: {
            default: {width: 30, height: 45, enabled: true}
        }
    },

    Seaweed: {
        frames: ['Seaweed0.png', 'Seaweed1.png'],
        frameRate: 5,
        harmful: true,
        damage: 1,
        hitpoints: 1,
        dynamicCollider: false,
        colliders: {
            default: {height: 20, enabled: true}
        }
    },

    Shark: {
        frames: ['Shark0.png', 'Shark1.png'],
        frameRate: 4,
        harmful: true,
        damage: 1,
        hitpoints: 4,
        dynamicCollider: false,
        colliders: {
            default: {width: 55, height: 40, enabled: true}
        }
    },

    Ball: {
        frames: ['Ball0.png', 'Ball1.png'],
        frameRate: 6,
        harmful: true,
        damage: 1,
        hitpoints: 2,
        dynamicCollider: false,
        colliders: {
            default: {width: 50, height: 40, enabled: true}
        }
    },

    WindSurfer: {
        frames: ['WindSurfer0.png', 'WindSurfer1.png', 'WindSurfer2.png', 'WindSurfer3.png', 'WindSurfer4.png'],
        frameRate: 3,
        harmful: true,
        damage: 2,
        hitpoints: 6,
        dynamicCollider: false,
        colliders: {
            default: {width: 60, height: 40, enabled: true}
        }
    },

    Wave: {
        frames: ['Wave0.png', 'Wave1.png', 'Wave2.png', 'Wave3.png', 'Wave4.png', 'Wave5.png', 'Wave5.png', 'Wave4.png',
            'Wave3.png', 'Wave2.png', 'Wave1.png', 'Wave0.png'],
        frameRate: 3,
        harmful: false,
        hitpoints: 3,
        powerup: true, // Tide boost!
        dynamicCollider: false,
        colliders: {
            default: {width: 40, height: 40, enabled: true}
        }
    }
};