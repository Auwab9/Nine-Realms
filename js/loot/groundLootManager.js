
import { GroundLoot } from './groundLoot.js';

export class GroundLootManager {
    constructor(world, itemDatabase) {
        this.world = world;
        this.itemDatabase = itemDatabase;
        this.drops = [];
    }

    // ==================== SPAWN LOOT ====================
    spawnLoot(itemId, quantity, x, y, ownerId = null) {
        const item = this.itemDatabase.getItem(itemId);

        if (!item ||
            !Number.isInteger(quantity) ||
            quantity <= 0 ||
            !Number.isFinite(x) ||
            !Number.isFinite(y)) return null;

        const loot = new GroundLoot(
            item, quantity, x, y, ownerId
        );

        this.world.add(loot);
        this.drops.push(loot);

        return loot;
    }

    // ==================== NEARBY LOOT ====================
    getNearbyLoot(player) {
        return this.drops
            .filter(loot => loot.canCollect(player))
            .sort((a, b) =>
                a.position.distanceToSquared(player.position) -
                b.position.distanceToSquared(player.position)
            );
    }

    // ==================== COLLECT LOOT ====================
    collectLoot(player, loot) {
        if (!this.drops.includes(loot)) return 0;

        const collected = loot.collect(player);

        if (loot.collected) {
            this.removeLoot(loot);
        }

        return collected;
    }

    // ==================== COLLECT NEAREST ====================
    collectNearest(player) {
        const nearby = this.getNearbyLoot(player);

        if (nearby.length === 0) return 0;

        return this.collectLoot(player, nearby[0]);
    }

    // ==================== COLLECT ALL NEARBY ====================
    collectNearby(player) {
        let total = 0;

        for (const loot of this.getNearbyLoot(player)) {
            total += this.collectLoot(player, loot);
        }

        return total;
    }

    // ==================== REMOVE LOOT ENTITY ====================
    removeLoot(loot) {
        const index = this.drops.indexOf(loot);

        if (index === -1 ||
            !loot.collected ||
            loot.quantity !== 0) return false;

        this.drops.splice(index, 1);
        loot.dispose();

        return true;
    }

    // ==================== LOOT INFORMATION ====================
    getAllLoot() {
        return [...this.drops];
    }

    getLootCount() {
        return this.drops.length;
    }
}
