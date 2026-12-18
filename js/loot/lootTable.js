
// ==================== LOOT TABLE ====================
export class LootTable {
    constructor(id, entries = []) {
        this.id = id;
        this.entries = [];

        for (const entry of entries) {
            this.addEntry(entry);
        }
    }

    // ==================== LOOT REGISTRATION ====================
    addEntry({
        itemId,
        chance = 1,
        minQuantity = 1,
        maxQuantity = minQuantity
    }) {
        // Validate drop probability
        if (!Number.isFinite(chance) ||
            chance < 0 || chance > 1) {
            throw new Error(
                `Invalid drop chance: ${itemId}`
            );
        }

        // Validate quantity range
        if (!Number.isInteger(minQuantity) ||
            !Number.isInteger(maxQuantity) ||
            minQuantity < 1 ||
            maxQuantity < minQuantity) {
            throw new Error(
                `Invalid loot quantity: ${itemId}`
            );
        }

        this.entries.push({
            itemId,
            chance,
            minQuantity,
            maxQuantity
        });
    }

    // ==================== LOOT RETRIEVAL ====================
    getEntries() {
        return this.entries.map(entry => ({ ...entry }));
    }

    getEntry(itemId) {
        const entry = this.entries.find(
            entry => entry.itemId === itemId
        );

        return entry ? { ...entry } : null;
    }

    removeEntry(itemId) {
        this.entries = this.entries.filter(
            entry => entry.itemId !== itemId
        );
    }
}
