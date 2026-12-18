
// ==================== EQUIPMENT ====================
export class Equipment {
    constructor(player, inventory) {
        this.player = player;
        this.inventory = inventory;
        this.itemDatabase = inventory.itemDatabase;

        this.slots = {
            mainHand: null,
            offHand: null,

            head: null,
            chest: null,
            gloves: null,
            legs: null,
            feet: null,

            ring1: null,
            ring2: null,
            necklace: null,
            earring1: null,
            earring2: null,
            bracelet1: null,
            bracelet2: null,
            charm: null,
            artifact: null
        };
    }

    // ==================== COMPATIBLE SLOTS ====================
    getCompatibleSlots(item) {
        switch (item.equipmentSlot) {
            case "ring":
                return ["ring1", "ring2"];

            case "earring":
                return ["earring1", "earring2"];

            case "bracelet":
                return ["bracelet1", "bracelet2"];

            default:
                return Object.hasOwn(
                    this.slots, item.equipmentSlot
                ) ? [item.equipmentSlot] : [];
        }
    }

    // ==================== EQUIP ITEM ====================
    equip(itemId, targetSlot = null) {
        const item = this.itemDatabase.getItem(itemId);

        if (!item || !item.isEquippable() ||
            !item.canUse(this.player) ||
            item.stackable ||
            !this.inventory.hasItem(itemId)) {
            return false;
        }

        const compatible = this.getCompatibleSlots(item);

        if (compatible.length === 0) return false;

        // Prefer an empty compatible slot
        if (targetSlot === null) {
            targetSlot = compatible.find(
                slot => this.slots[slot] === null
            );

            if (!targetSlot) {
                // Multiple occupied slots require selection
                if (compatible.length > 1) return false;

                targetSlot = compatible[0];
            }
        }

        if (!compatible.includes(targetSlot))
            return false;

        const previousItem = this.slots[targetSlot];

        // Remove new equipment from inventory
        if (!this.inventory.removeItem(itemId, 1))
            return false;

        // Return previous equipment to inventory
        if (previousItem) {
            if (this.inventory.addItem(previousItem, 1) !== 1) {
                this.inventory.addItem(itemId, 1);
                return false;
            }
        }

        this.slots[targetSlot] = itemId;
        
        // Validate health after equipment changes
        this.player.stats.clampHealth();
        
        return true;
    }

    // ==================== UNEQUIP ITEM ====================
    unequip(slot) {
        if (!Object.hasOwn(this.slots, slot))
            return false;

        const itemId = this.slots[slot];

        if (!itemId) return false;

        // Prevent item loss when inventory is full
        if (this.inventory.addItem(itemId, 1) !== 1)
            return false;

        this.slots[slot] = null;

        // Validate health after equipment removal
        this.player.stats.clampHealth();

        return true;
    }

    // ==================== EQUIPMENT RETRIEVAL ====================
    getEquipped(slot) {
        if (!Object.hasOwn(this.slots, slot))
            return null;

        return this.itemDatabase.getItem(
            this.slots[slot]
        );
    }

    getSlots() {
        return { ...this.slots };
    }

    // ==================== EQUIPMENT BONUSES ====================
    getStatBonuses() {
        const bonuses = {};

        for (const itemId of Object.values(this.slots)) {
            if (!itemId) continue;

            const item = this.itemDatabase.getItem(itemId);

            if (!item) continue;

            for (const [stat, value] of
                Object.entries(item.stats)) {

                if (!Number.isFinite(value)) continue;

                bonuses[stat] =
                    (bonuses[stat] ?? 0) + value;
            }
        }

        return bonuses;
    }

    // ==================== EQUIPMENT WEIGHT ====================
    getTotalWeight() {
        let weight = 0;

        for (const itemId of Object.values(this.slots)) {
            if (!itemId) continue;

            const item = this.itemDatabase.getItem(itemId);

            if (item) weight += item.weight;
        }

        return weight;
    }
}
