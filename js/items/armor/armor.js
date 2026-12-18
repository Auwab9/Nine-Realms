
import { Item } from '../item.js';

// ==================== ARMOR DEFINITIONS ====================
export const armor = [

    // Starter clothing
    new Item({
        id: "cloth_tunic",
        name: "Cloth Tunic",
        description: "Simple clothing offering minimal protection.",
        type: "armor",
        rarity: "common",
        requiredLevel: 1,
        value: 5,
        weight: 0.5,
        equipmentSlot: "chest",
        stats: {
            defense: 1
        }
    }),

    // Leather armor
    new Item({
        id: "leather_armor",
        name: "Leather Armor",
        description: "Lightweight armor offering flexible protection.",
        type: "armor",
        rarity: "common",
        requiredLevel: 1,
        value: 30,
        weight: 2,
        equipmentSlot: "chest",
        stats: {
            defense: 3
        }
    }),

    // Iron armor
    new Item({
        id: "iron_armor",
        name: "Iron Armor",
        description: "Heavy armor forged from iron.",
        type: "armor",
        rarity: "common",
        requiredLevel: 3,
        value: 80,
        weight: 5,
        equipmentSlot: "chest",
        stats: {
            defense: 7
        }
    }),

    // Slime armor
    new Item({
        id: "slime_armor",
        name: "Slime Armor",
        description: "Flexible armor reinforced with slime material.",
        type: "armor",
        rarity: "uncommon",
        requiredLevel: 3,
        value: 100,
        weight: 2.5,
        equipmentSlot: "chest",
        stats: {
            defense: 5
        }
    })

];
