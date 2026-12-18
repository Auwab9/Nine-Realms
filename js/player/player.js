
import * as THREE from 'three';
import { PlayerStats } from './playerStats.js';
import { Inventory } from '../inventory/inventory.js';
import { Equipment } from '../inventory/equipment.js';

// ==================== PLAYER ENTITY ====================
export class Player extends THREE.Group {
    constructor(id, name, itemDatabase, x = 0, y = 0) {
        super();

        // Player identity
        this.playerId = id;
        this.playerName = name;
        this.characterClass = "classless";
        this.worldId = "starting_region";

        // Independent player statistics
        this.stats = new PlayerStats();

        // Independent inventory and equipment
        this.inventory = new Inventory(itemDatabase);
        this.equipment = new Equipment(this, this.inventory);

        // Connect equipment to character statistics
        this.stats.setEquipment(this.equipment);

        // Multiplayer properties
        this.isLocalPlayer = false;
        this.pvpEnabled = false;

        // Account permissions
        this.isPremium = false;

        // Spawn preferences
        this.preferredSpawnId = null;
        this.lastCheckpointId = null;
        this.instanceId = null;

        this.autoRespawn = true;

        // Death penalty settings
        this.deathPenaltiesEnabled = false;

        // Combat state
        this.attackCooldown = 0;
        this.attackRange = 1.8;
        this.attackDelay = 0.4;
        this.slashTimer = 0;

        // Respawn state
        this.respawnTimer = 0;

        // Player dimensions and position
        this.radius = 0.4;
        this.position.set(x, y, 0.1);

        this.createAppearance();
        this.createSlashEffect();
    }

    // ==================== APPEARANCE ====================
    createAppearance() {
        this.body = new THREE.Mesh(
            new THREE.CircleGeometry(this.radius, 32),
            new THREE.MeshBasicMaterial({
                color: 0x4682b4
            })
        );

        this.add(this.body);

        // Direction indicator
        this.direction = new THREE.Mesh(
            new THREE.CircleGeometry(0.13, 16),
            new THREE.MeshBasicMaterial({
                color: 0xffd700
            })
        );

        this.direction.position.set(0, 0.28, 0.01);
        this.add(this.direction);
    }

    // ==================== COMBAT EFFECT ====================
    createSlashEffect() {
        this.slash = new THREE.Mesh(
            new THREE.RingGeometry(
                0.5, this.attackRange, 32, 1,
                Math.PI / 6, Math.PI * 2 / 3
            ),
            new THREE.MeshBasicMaterial({
                color: 0xffdd88,
                transparent: true,
                opacity: 0.65,
                side: THREE.DoubleSide
            })
        );

        this.slash.position.z = 0.05;
        this.slash.visible = false;

        this.add(this.slash);
    }

    // ==================== PLAYER DIRECTION ====================
    faceDirection(x, y) {
        if (x === 0 && y === 0) return;

        this.rotation.z =
            Math.atan2(y, x) - Math.PI / 2;
    }

    getFacingAngle() {
        return this.rotation.z + Math.PI / 2;
    }

    // ==================== RESPAWN ====================
    respawn(x = 0, y = 0) {
        this.position.set(x, y, 0.1);
        this.rotation.z = 0;

        this.stats.restoreHealth();

        this.visible = true;
        this.respawnTimer = 0;
        this.attackCooldown = 0;
        this.slashTimer = 0;
        this.slash.visible = false;
    }
}
