
import { Item } from '../item.js';

// ==================== WEAPON DEFINITIONS ====================
export const weapons = [

    // Starter sword
    new Item({
        id: "wooden_sword",
        name: "Wooden Sword",
        description: "A simple wooden training sword.",
        type: "weapon",
        rarity: "common",
        requiredLevel: 1,
        value: 5,
        weight: 1,
        equipmentSlot: "mainHand",
        stats: {
            attack: 2
        }
    }),

    // Iron sword
    new Item({
        id: "iron_sword",
        name: "Iron Sword",
        description: "A reliable sword forged from iron.",
        type: "weapon",
        rarity: "common",
        requiredLevel: 1,
        value: 25,
        weight: 2,
        equipmentSlot: "mainHand",
        stats: {
            attack: 5
        }
    }),

    // Slime blade
    new Item({
        id: "slime_blade",
        name: "Slime Blade",
        description: "A blade infused with concentrated slime energy.",
        type: "weapon",
        rarity: "uncommon",
        requiredLevel: 3,
        value: 75,
        weight: 1.5,
        equipmentSlot: "mainHand",
        stats: {
            attack: 10
        }
    })

];
