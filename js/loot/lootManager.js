
import { slimeLoot } from './tables/enemies/slimeLoot.js';

// ==================== LOOT MANAGER ====================
export class LootManager {
    constructor(itemDatabase) {
        this.itemDatabase = itemDatabase;
        this.lootTables = new Map();

        this.registerTable(slimeLoot);
    }

    // ==================== LOOT REGISTRATION ====================
    registerTable(table) {
        if (this.lootTables.has(table.id)) {
            throw new Error(
                `Duplicate loot table: ${table.id}`
            );
        }

        // Validate registered items
        for (const entry of table.getEntries()) {
            if (!this.itemDatabase.hasItem(entry.itemId)) {
                throw new Error(
                    `Unknown loot item: ${entry.itemId}`
                );
            }
        }

        this.lootTables.set(table.id, table);
    }

    getTable(id) {
        return this.lootTables.get(id) || null;
    }

    // ==================== LOOT GENERATION ====================
    generateLoot(tableId) {
        const table = this.getTable(tableId);

        if (!table) return [];

        const loot = [];

        for (const entry of table.getEntries()) {

            // Independent drop probability
            if (Math.random() >= entry.chance) continue;

            // Random quantity within defined range
            const quantity = Math.floor(
                Math.random() *
                (entry.maxQuantity - entry.minQuantity + 1)
            ) + entry.minQuantity;

            loot.push({
                itemId: entry.itemId,
                quantity: quantity
            });
        }

        return loot;
    }
}
