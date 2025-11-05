// src/game/types/ObstacleTypes.js
export const ObstacleTypes = {
    SeagullFloat: {
        frames: ['SeagullFloat0.png', 'SeagullFloat1.png', 'SeagullFloat2.png'],
        frameRate: 4,
        harmful: true,
        damage: 1,
        hitpoints: 1,
        points: 2,
        dynamicCollider: false,
        colliders: {
            default: {width: 50, height: 15, offsetX: 0, offsetY: 15, enabled: true}
        },
        movement: {
            type: 'straight' // Default - just moves left
        }
    },

    SeagullFly: {
        frames: ['SeagullFly0.png', 'SeagullFly1.png', 'SeagullFly2.png'],
        frameRate: 6,
        harmful: true,
        damage: 1,
        hitpoints: 3,
        points: 5,
        dynamicCollider: false,
        colliders: {
            default: {width: 50, height: 30, enabled: true}
        },
        movement: {
            type: 'erratic',
            amplitude: 80,      // How much it moves up/down
            changeInterval: 700 // How often it changes direction (ms)
        }
    },

    Sub: {
        frames: ['Sub_move1.png', 'Sub_move2.png', 'Sub_move1.png'],
        frameRate: 3,
        harmful: true,
        damage: 1,
        hitpoints: 8,
        points: 100,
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
        points: 5,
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
        points: 1,
        dynamicCollider: false,
        colliders: {
            default: {height: 20, enabled: true}
        },
        movement: {
            type: 'straight' // Default - just moves left
        }
    },

    Shark: {
        frames: ['Shark0.png', 'Shark1.png'],
        frameRate: 4,
        harmful: true,
        damage: 1,
        hitpoints: 4,
        points: 5,
        dynamicCollider: false,
        colliders: {
            default: {width: 55, height: 40, enabled: true}
        },
        movement: {
            type: 'straight' // Default - just moves left
        }
    },

    Ball: {
        frames: ['Ball0.png', 'Ball1.png'],
        frameRate: 2,
        harmful: true,
        damage: 1,
        hitpoints: 2,
        points: 1,
        dynamicCollider: false,
        colliders: {
            default: {width: 50, height: 40, enabled: true}
        },
        movement: {
            type: 'bounce',
            amplitude: 60,      // How high/low it bounces
            frequency: 2000     // How fast (ms per cycle)
        }
    },

    WindSurfer: {
        frames: ['WindSurfer0.png', 'WindSurfer1.png', 'WindSurfer2.png', 'WindSurfer3.png', 'WindSurfer4.png'],
        frameRate: 3,
        harmful: true,
        damage: 2,
        hitpoints: 6,
        points: 10,
        dynamicCollider: false,
        colliders: {
            default: {width: 60, height: 40, enabled: true}
        },
        movement: {
            type: 'erratic',
            amplitude: 60,      // How much it moves up/down
            changeInterval: 800 // How often it changes direction (ms)
        }
    },

    Wave: {
        frames: ['Wave0.png', 'Wave1.png', 'Wave2.png', 'Wave3.png', 'Wave4.png', 'Wave5.png', 'Wave5.png', 'Wave4.png',
            'Wave3.png', 'Wave2.png', 'Wave1.png', 'Wave0.png'],
        frameRate: 2,
        harmful: false,
        hitpoints: 3,
        points: 2,
        powerup: true, // Tide boost!
        dynamicCollider: true, // ← ENABLE dynamic collider!
        colliders: {
            'Wave0.png': {width: 40, height: 40, offsetX: 0, offsetY: 0, enabled: true},
            'Wave1.png': {width: 40, height: 30, offsetX: 0, offsetY: 5, enabled: true},
            'Wave2.png': {width: 40, height: 20, offsetX: 0, offsetY: 10, enabled: true},
            'Wave3.png': {width: 40, height: 15, offsetX: 0, offsetY: 12.5, enabled: true},
            'Wave4.png': {width: 40, height: 10, offsetX: 0, offsetY: 15, enabled: true},
            'Wave5.png': {width: 40, height: 5, offsetX: 0, offsetY: 17.5, enabled: false}, // Almost nothing or maybe disabled
            default: {width: 40, height: 40, enabled: true}
        },
        movement: {
            type: 'straight' // Default - just moves left
        }
    }
};