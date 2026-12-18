
import * as THREE from 'three';

export class Enemy extends THREE.Group {
    constructor(x, y, stats) {
        super();

        // ==================== PHYSICAL PROPERTIES ====================
        this.collisionType = "soft";
        this.collisionRadius = 0.4;
        this.mass = 1;
        this.pushResistance = 0.5;
        this.canBePushed = true;

        // ==================== ENVIRONMENTAL PROPERTIES ====================
        this.canPhaseThroughObstacles = false;
        this.canPhaseThroughBoundaries = false;

        this.position.set(x, y, 0.1);

        // Enemy attributes
        this.typeName = stats.name;
        this.level = stats.level;
        this.health = stats.health;
        this.maxHealth = stats.health;
        this.attack = stats.attack;
        this.defense = stats.defense;
        this.speed = stats.speed;

        // Combat attributes
        this.detectionRange = stats.detectionRange;
        this.attackRange = stats.attackRange;
        this.attackCooldown = 0;
        this.alive = true;

        // ==================== REWARDS ====================
        this.xpReward = stats.xpReward;
        this.goldReward = stats.goldReward;

        // Associated loot table
        this.lootTableId = stats.lootTableId ?? null;

        // Prevent duplicate reward distribution
        this.rewardsDistributed = false;

        this.createHealthBar();
    }

    // Create enemy health bar
    createHealthBar() {
        const background = new THREE.Mesh(
            new THREE.PlaneGeometry(0.9, 0.1),
            new THREE.MeshBasicMaterial({
                color: 0x333333
            })
        );

        background.position.set(0, 0.65, 0.02);
        this.add(background);

        this.healthBar = new THREE.Mesh(
            new THREE.PlaneGeometry(0.9, 0.1),
            new THREE.MeshBasicMaterial({
                color: 0xff4444
            })
        );

        this.healthBar.position.set(0, 0.65, 0.03);
        this.add(this.healthBar);
    }

    // Receive damage
    takeDamage(amount) {
        if (!this.alive) return;

        const damage = Math.max(1, amount - this.defense);

        this.health = Math.max(0, this.health - damage);
        this.updateHealthBar();

        if (this.health === 0) {
            this.alive = false;
        }
    }

    // Update health bar
    updateHealthBar() {
        const ratio = this.health / this.maxHealth;

        this.healthBar.scale.x = ratio;
        this.healthBar.position.x = -0.45 * (1 - ratio);
    }
}
 