
import { weapons } from './weapons/weapons.js';
import { armor } from './armor/armor.js';
import { consumables } from './consumables/consumables.js';
import { accessories } from './accessories/accessories.js';
import { materials } from './materials/materials.js';

// ==================== ITEM DATABASE ====================
export class ItemDatabase {
    constructor() {
        this.items = new Map();

        this.registerItems(weapons);
        this.registerItems(armor);
        this.registerItems(consumables);
        this.registerItems(accessories);
        this.registerItems(materials);
    }

    // ==================== ITEM REGISTRATION ====================
    registerItem(item) {
        if (this.items.has(item.id)) {
            throw new Error(`Duplicate item ID: ${item.id}`);
        }

        this.items.set(item.id, item);
    }

    registerItems(items) {
        for (const item of items) {
            this.registerItem(item);
        }
    }

    // ==================== ITEM RETRIEVAL ====================
    getItem(id) {
        return this.items.get(id) || null;
    }

    hasItem(id) {
        return this.items.has(id);
    }

    getAllItems() {
        return Array.from(this.items.values());
    }

    // ==================== ITEM FILTERING ====================
    getItemsByType(type) {
        return this.getAllItems().filter(
            item => item.type === type
        );
    }

    getItemsByRarity(rarity) {
        return this.getAllItems().filter(
            item => item.rarity === rarity
        );
    }

    getUniqueItems() {
        return this.getAllItems().filter(
            item => item.unique
        );
    }

    getItemCount() {
        return this.items.size;
    }
}
