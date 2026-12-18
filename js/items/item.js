
// ==================== ITEM ====================
export class Item {
    constructor({
        id,
        name,
        description = "",
        type = "miscellaneous",
        rarity = "common",
        requiredLevel = 1,
        value = 0,
        weight = 0,
        stackable = false,
        maxStack = 1,
        unique = false,
        tradeable = true,
        sellable = true,
        droppable = true,
        equipmentSlot = null,
        stats = {},
        effects = {},
        cooldown = 0,
        cooldownGroup = null,
        icon = null
    }) {
        // Identity
        this.id = id;
        this.name = name;
        this.description = description;

        // Classification
        this.type = type;
        this.rarity = rarity;
        this.unique = unique;

        // Requirements
        this.requiredLevel = requiredLevel;

        // Economy
        this.value = value;
        this.weight = weight;

        // Inventory properties
        this.stackable = stackable;
        this.maxStack = stackable ? maxStack : 1;

        // Permissions
        this.tradeable = tradeable;
        this.sellable = sellable;
        this.droppable = droppable;

        // Equipment and effects
        this.equipmentSlot = equipmentSlot;
        this.stats = { ...stats };
        this.effects = { ...effects };

        // Cooldown properties (seconds)
        this.cooldown = cooldown;
        this.cooldownGroup = cooldownGroup;

        // Appearance
        this.icon = icon;
    }

    // ==================== ITEM VALIDATION ====================
    canUse(player) {
        return player.stats.isAlive() &&
            player.stats.level >= this.requiredLevel;
    }

    isEquippable() {
        return this.equipmentSlot !== null;
    }

    isConsumable() {
        return this.type === "consumable";
    }

    // ==================== ITEM INFORMATION ====================
    getRarityColor() {
        const colors = {
            common: "#939393",
            uncommon: "#42b96c",
            rare: "#4895ef",
            epic: "#a855f7",
            legendary: "#e8aa38",
            mythic: "#e44f55",
            divine: "#e4d7a2"
        };

        return colors[this.rarity] || colors.common;
    }
}
