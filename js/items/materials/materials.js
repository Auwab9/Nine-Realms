
import { Item } from '../item.js';

// ==================== MATERIAL DEFINITIONS ====================
export const materials = [

    // Common slime material
    new Item({
        id: "slime_gel",
        name: "Slime Gel",
        description: "A gelatinous substance obtained from slimes.",
        type: "material",
        rarity: "common",
        value: 2,
        weight: 0.1,
        stackable: true,
        maxStack: 99
    }),

    // Concentrated slime material
    new Item({
        id: "condensed_slime_gel",
        name: "Condensed Slime Gel",
        description: "A dense gelatinous substance with enhanced properties.",
        type: "material",
        rarity: "uncommon",
        value: 10,
        weight: 0.2,
        stackable: true,
        maxStack: 99
    }),

    // Rare slime material
    new Item({
        id: "slime_core",
        name: "Slime Core",
        description: "A concentrated source of slime energy.",
        type: "material",
        rarity: "rare",
        value: 50,
        weight: 0.3,
        stackable: true,
        maxStack: 20
    }),

    // Wood
    new Item({
        id: "wood",
        name: "Wood",
        description: "A basic resource used in crafting and construction.",
        type: "material",
        rarity: "common",
        value: 2,
        weight: 0.5,
        stackable: true,
        maxStack: 99
    }),

    // Iron ore
    new Item({
        id: "iron_ore",
        name: "Iron Ore",
        description: "Unrefined ore containing iron.",
        type: "material",
        rarity: "common",
        value: 5,
        weight: 1,
        stackable: true,
        maxStack: 99
    }),

    // Medicinal herb
    new Item({
        id: "medicinal_herb",
        name: "Medicinal Herb",
        description: "A plant commonly used in medicinal preparations.",
        type: "material",
        rarity: "common",
        value: 3,
        weight: 0.05,
        stackable: true,
        maxStack: 99
    })

];
