
import { Item } from '../item.js';

// ==================== ACCESSORY DEFINITIONS ====================
export const accessories = [

    // Copper ring
    new Item({
        id: "copper_ring",
        name: "Copper Ring",
        description: "A simple ring that enhances vitality.",
        type: "accessory",
        rarity: "common",
        requiredLevel: 1,
        value: 20,
        weight: 0.05,
        equipmentSlot: "ring",
        stats: {
            maxHealth: 10
        }
    }),

    // Silver necklace
    new Item({
        id: "silver_necklace",
        name: "Silver Necklace",
        description: "A necklace offering additional protection.",
        type: "accessory",
        rarity: "common",
        requiredLevel: 2,
        value: 40,
        weight: 0.1,
        equipmentSlot: "necklace",
        stats: {
            defense: 2
        }
    }),

    // Slime pendant
    new Item({
        id: "slime_pendant",
        name: "Slime Pendant",
        description: "A pendant containing concentrated slime energy.",
        type: "accessory",
        rarity: "uncommon",
        requiredLevel: 3,
        value: 80,
        weight: 0.15,
        equipmentSlot: "necklace",
        stats: {
            maxHealth: 20,
            defense: 1
        }
    }),

    // Ring of swiftness
    new Item({
        id: "ring_of_swiftness",
        name: "Ring of Swiftness",
        description: "A magical ring that enhances movement.",
        type: "accessory",
        rarity: "rare",
        requiredLevel: 5,
        value: 150,
        weight: 0.05,
        equipmentSlot: "ring",
        stats: {
            speed: 0.5
        }
    })

];
