
import { LootTable } from '../../lootTable.js';

// ==================== SLIME LOOT TABLE ====================
export const slimeLoot = new LootTable("slime", [

    // Common materials
    {
        itemId: "slime_gel",
        chance: 0.85,
        minQuantity: 1,
        maxQuantity: 3
    },

    // Uncommon materials
    {
        itemId: "condensed_slime_gel",
        chance: 0.20,
        minQuantity: 1,
        maxQuantity: 2
    },

    // Rare materials
    {
        itemId: "slime_core",
        chance: 0.03
    },

    // Weapons
    {
        itemId: "slime_blade",
        chance: 0.015
    },

    // Armor
    {
        itemId: "slime_armor",
        chance: 0.01
    },

    // Accessories
    {
        itemId: "slime_pendant",
        chance: 0.005
    }

]);
