
// ==================== INVENTORY ====================
export class Inventory {
    constructor(itemDatabase, capacity = 30) {
        this.itemDatabase = itemDatabase;
        this.capacity = capacity;
        this.slots = Array(capacity).fill(null);
    }

    // ==================== ADD ITEMS ====================
    addItem(itemId, quantity = 1) {
        const item = this.itemDatabase.getItem(itemId);

        if (!item || !Number.isInteger(quantity) ||
            quantity < 1) return 0;

        let remaining = quantity;

        // Fill existing stacks
        if (item.stackable) {
            for (const slot of this.slots) {
                if (!slot || slot.itemId !== itemId)
                    continue;

                const space = item.maxStack - slot.quantity;
                const amount = Math.min(space, remaining);

                slot.quantity += amount;
                remaining -= amount;

                if (remaining === 0) return quantity;
            }
        }

        // Fill empty inventory slots
        for (let i = 0; i < this.slots.length; i++) {
            if (this.slots[i] !== null) continue;

            const amount = Math.min(
                item.maxStack, remaining
            );

            this.slots[i] = {
                itemId,
                quantity: amount
            };

            remaining -= amount;

            if (remaining === 0) break;
        }

        return quantity - remaining;
    }

    // ==================== REMOVE ITEMS ====================
    removeItem(itemId, quantity = 1) {
        if (!Number.isInteger(quantity) ||
            quantity < 1) return false;

        if (!this.hasItem(itemId, quantity))
            return false;

        let remaining = quantity;

        for (let i = 0; i < this.slots.length; i++) {
            const slot = this.slots[i];

            if (!slot || slot.itemId !== itemId)
                continue;

            const amount = Math.min(
                slot.quantity, remaining
            );

            slot.quantity -= amount;
            remaining -= amount;

            if (slot.quantity === 0)
                this.slots[i] = null;

            if (remaining === 0) break;
        }

        return true;
    }

    // ==================== ITEM QUANTITY ====================
    getQuantity(itemId) {
        return this.slots.reduce((total, slot) =>
            total + (
                slot?.itemId === itemId
                    ? slot.quantity : 0
            ), 0
        );
    }

    hasItem(itemId, quantity = 1) {
        return this.getQuantity(itemId) >= quantity;
    }

    // ==================== INVENTORY RETRIEVAL ====================
    getSlot(index) {
        const slot = this.slots[index];

        return slot ? { ...slot } : null;
    }

    getSlots() {
        return this.slots.map(
            slot => slot ? { ...slot } : null
        );
    }

    getUsedSlots() {
        return this.slots.filter(Boolean).length;
    }

    getFreeSlots() {
        return this.capacity - this.getUsedSlots();
    }

    isFull() {
        return this.getFreeSlots() === 0;
    }

    // ==================== SLOT VALIDATION ====================
    isValidSlot(index) {
        return Number.isInteger(index) &&
            index >= 0 &&
            index < this.capacity;
    }

    // ==================== MOVE, SWAP AND MERGE ====================
    moveItem(fromIndex, toIndex) {
        if (!this.isValidSlot(fromIndex) ||
            !this.isValidSlot(toIndex) ||
            fromIndex === toIndex) return false;

        const from = this.slots[fromIndex];
        const to = this.slots[toIndex];

        if (!from) return false;

        // Move into an empty slot
        if (!to) {
            this.slots[toIndex] = from;
            this.slots[fromIndex] = null;
            return true;
        }

        const item = this.itemDatabase.getItem(from.itemId);

        // Merge compatible stacks
        if (from.itemId === to.itemId && item?.stackable) {
            const space = item.maxStack - to.quantity;

            if (space <= 0) return false;

            const amount = Math.min(space, from.quantity);

            to.quantity += amount;
            from.quantity -= amount;

            if (from.quantity === 0) {
                this.slots[fromIndex] = null;
            }

            return true;
        }

        // Swap different items
        this.slots[fromIndex] = to;
        this.slots[toIndex] = from;

        return true;
    }

    // ==================== SPLIT STACK ====================
    splitStack(fromIndex, toIndex, quantity) {
        if (!this.isValidSlot(fromIndex) ||
            !this.isValidSlot(toIndex) ||
            fromIndex === toIndex) return false;

        const from = this.slots[fromIndex];

        if (!from || this.slots[toIndex] !== null)
            return false;

        const item = this.itemDatabase.getItem(from.itemId);

        if (!item?.stackable) return false;

        if (!Number.isInteger(quantity) ||
            quantity <= 0 ||
            quantity >= from.quantity) return false;

        this.slots[toIndex] = {
            itemId: from.itemId,
            quantity
        };

        from.quantity -= quantity;

        return true;
    }

    // ==================== INVENTORY WEIGHT ====================
    getTotalWeight() {
        let weight = 0;

        for (const slot of this.slots) {
            if (!slot) continue;

            const item = this.itemDatabase.getItem(
                slot.itemId
            );

            if (item) {
                weight += item.weight * slot.quantity;
            }
        }

        return weight;
    }
}
