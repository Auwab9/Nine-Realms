
import { Item } from '../item.js';

// ==================== ARMOR DEFINITIONS ====================
export const armor = [

    // Starter armor
    new Item({
        id: "cloth_tunic",
        name: "Cloth Tunic",
        description: "A simple tunic made from woven cloth.",
        type: "armor",
        rarity: "common",
        requiredLevel: 1,
        value: 10,
        weight: 0.5,
        equipmentSlot: "chest",
        stats: {
            defense: 2
        }
    }),

    // Leather armor
    new Item({
        id: "leather_armor",
        name: "Leather Armor",
        description: "Lightweight armor made from hardened leather.",
        type: "armor",
        rarity: "common",
        requiredLevel: 1,
        value: 35,
        weight: 2,
        equipmentSlot: "chest",
        stats: {
            defense: 5
        }
    }),

    // Iron armor
    new Item({
        id: "iron_chestplate",
        name: "Iron Chestplate",
        description: "A sturdy chestplate forged from iron.",
        type: "armor",
        rarity: "uncommon",
        requiredLevel: 3,
        value: 100,
        weight: 5,
        equipmentSlot: "chest",
        stats: {
            defense: 10
        }
    })

];
