
import * as THREE from 'three';

// ==================== GROUND LOOT ENTITY ====================
export class GroundLoot extends THREE.Group {
    constructor(item, quantity, x, y, ownerId = null) {
        super();

        // Item properties
        this.itemId = item.id;
        this.itemName = item.name;
        this.rarity = item.rarity;
        this.quantity = quantity;

        // Ownership
        this.ownerId = ownerId;

        // Loot state
        this.collected = false;

        // World position
        this.position.set(x, y, 0.12);

        this.createAppearance(item);
    }

    // ==================== APPEARANCE ====================
    createAppearance(item) {
        const color = item.getRarityColor();

        this.body = new THREE.Mesh(
            new THREE.CircleGeometry(0.18, 4),
            new THREE.MeshBasicMaterial({
                color
            })
        );

        this.add(this.body);

        // Rarity indicator
        this.glow = new THREE.Mesh(
            new THREE.RingGeometry(0.22, 0.30, 24),
            new THREE.MeshBasicMaterial({
                color,
                transparent: true,
                opacity: 0.45
            })
        );

        this.add(this.glow);
    }

    // ==================== COLLECTION VALIDATION ====================
    canCollect(player) {
        if (this.collected ||
            this.quantity <= 0 ||
            !player.stats.isAlive()) return false;

        // Validate ownership
        if (this.ownerId !== null &&
            this.ownerId !== player.playerId) return false;

        // Validate pickup distance
        const distance = Math.hypot(
            player.position.x - this.position.x,
            player.position.y - this.position.y
        );

        return distance <= player.lootPickupRange;
    }

    // ==================== COLLECT LOOT ====================
    collect(player) {
        if (!this.canCollect(player)) return 0;

        const added = player.inventory.addItem(
            this.itemId, this.quantity
        );

        this.quantity -= added;

        if (this.quantity === 0) {
            this.collected = true;
        }

        return added;
    }

    // ==================== RESOURCE CLEANUP ====================
    dispose() {
        this.removeFromParent();

        this.traverse(object => {
            if (object.isMesh) {
                object.geometry.dispose();
                object.material.dispose();
            }
        });
    }
}
