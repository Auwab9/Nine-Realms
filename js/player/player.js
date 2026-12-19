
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
        
        // Independent consumable cooldowns
        this.itemCooldowns = new Map();

        // Multiplayer properties
        this.isLocalPlayer = false;
        this.pvpEnabled = false;

        // Account permissions
        this.isPremium = false;

        // Spawn preferences
        this.preferredSpawnId = null;
        this.lastCheckpointId = null;
        this.instanceId = null;

        this.autoRespawn = false;

        // ==================== LOOT PREFERENCES ====================
        this.autoLoot = true;
        this.lootPickupRange = 2;

        // Death penalty settings
        this.deathPenaltiesEnabled = false;

        // Combat state
        this.attackCooldown = 0;
        this.attackRange = 1.8;
        this.attackDelay = 0.4;
        this.slashTimer = 0;

        // Movement states
        this.isSprinting = false;
        this.sprintMultiplier = 1.5;

        this.autoRunEnabled = true;
        this.isAutoRunning = false;

        // Quick sprint preferences and state
        this.quickSprintMode = "omnidirectional";
        this.quickSprintAction = null;

        // Crouching state
        this.isCrouching = false;
        this.crouchMultiplier = 0.5;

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

    // ==================== CONSUMABLE COOLDOWNS ====================
    getItemCooldownKey(item) {
        return item.cooldownGroup
            ? `group:${item.cooldownGroup}`
            : `item:${item.id}`;
    }

    getItemCooldown(itemId) {
        const item = this.inventory.itemDatabase.getItem(itemId);

        if (!item) return 0;

        return this.itemCooldowns.get(
            this.getItemCooldownKey(item)
        ) ?? 0;
    }

    // ==================== CONSUMABLE USAGE ====================
    useItem(itemId) {
        const item = this.inventory.itemDatabase.getItem(itemId);

        // Validate item and player requirements
        if (!item ||
            !item.isConsumable() ||
            !item.canUse(this) ||
            !this.inventory.hasItem(itemId)) {
            return false;
        }

        // Prevent usage during cooldown
        if (this.getItemCooldown(itemId) > 0)
            return false;

        const healing = item.effects.heal ?? 0;

        // Prevent wasting healing items at full health
        if (!Number.isFinite(healing) ||
            healing <= 0 ||
            this.stats.health >= this.stats.maxHealth) {
            return false;
        }

        // Consume one item
        if (!this.inventory.removeItem(itemId, 1))
            return false;

        // Apply healing
        this.stats.heal(healing);

        // Activate cooldown
        if (item.cooldown > 0) {
            this.itemCooldowns.set(
                this.getItemCooldownKey(item),
                item.cooldown
            );
        }

        return true;
    }

    // ==================== COOLDOWN UPDATE ====================
    updateItemCooldowns(delta) {
        for (const [key, remaining] of this.itemCooldowns) {
            const time = Math.max(0, remaining - delta);

            if (time === 0) {
                this.itemCooldowns.delete(key);
            } else {
                this.itemCooldowns.set(key, time);
            }
        }
    }

    // ==================== RESPAWN ====================
    respawn(x = 0, y = 0) {
        this.position.set(x, y, 0.1);
        this.rotation.z = 0;

        this.stats.restoreHealth();

        // Reset movement states
        this.isSprinting = false;
        this.isAutoRunning = false;
        this.quickSprintAction = null;
        this.isCrouching = false;

        this.visible = true;
        this.respawnTimer = 0;
        this.attackCooldown = 0;
        this.slashTimer = 0;
        this.slash.visible = false;
    }
}
