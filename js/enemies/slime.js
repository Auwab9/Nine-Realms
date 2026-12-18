
import * as THREE from 'three';
import { Enemy } from './enemy.js';

export class Slime extends Enemy {
    constructor(x, y) {
        super(x, y, {
            name: "Slime",
            level: 1,
            health: 30,
            attack: 8,
            defense: 0,
            speed: 2,
            detectionRange: 6,
            attackRange: 0.9,
            xpReward: 25,
            goldReward: 5,
            lootTableId: "slime"
        });
        
        // Slime physical properties
        this.collisionType = "soft";
        this.collisionRadius = 0.4;
        this.mass = 0.5;
        this.pushResistance = 0.2;

        this.createAppearance();
    }

    // Create slime appearance
    createAppearance() {
        const body = new THREE.Mesh(
            new THREE.CircleGeometry(0.45, 24),
            new THREE.MeshBasicMaterial({
                color: 0x9b59b6
            })
        );

        this.add(body);

        // Create eyes
        for (const offset of [-0.15, 0.15]) {
            const eye = new THREE.Mesh(
                new THREE.CircleGeometry(0.07, 12),
                new THREE.MeshBasicMaterial({
                    color: 0xffffff
                })
            );

            eye.position.set(offset, 0.1, 0.01);
            this.add(eye);
        }
    }
}
 