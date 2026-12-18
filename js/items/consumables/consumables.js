
import { Item } from '../item.js';

// ==================== CONSUMABLE DEFINITIONS ====================
export const consumables = [

    // Minor health potion
    new Item({
        id: "minor_health_potion",
        name: "Minor Health Potion",
        description: "Restores a small amount of health.",
        type: "consumable",
        rarity: "common",
        requiredLevel: 1,
        value: 10,
        weight: 0.1,
        stackable: true,
        maxStack: 20,
        effects: {
            heal: 25
        }
    }),

    // Health potion
    new Item({
        id: "health_potion",
        name: "Health Potion",
        description: "Restores a moderate amount of health.",
        type: "consumable",
        rarity: "common",
        requiredLevel: 3,
        value: 25,
        weight: 0.15,
        stackable: true,
        maxStack: 20,
        effects: {
            heal: 50
        }
    }),

    // Greater health potion
    new Item({
        id: "greater_health_potion",
        name: "Greater Health Potion",
        description: "Restores a significant amount of health.",
        type: "consumable",
        rarity: "uncommon",
        requiredLevel: 5,
        value: 50,
        weight: 0.2,
        stackable: true,
        maxStack: 20,
        cooldown: 10,
        effects: {
            heal: 100
        }
    })

];
