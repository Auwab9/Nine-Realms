
// ==================== SPAWN POINT ====================
export class SpawnPoint {
    constructor({
        id,
        name,
        worldId,
        instanceId = null,
        x = 0,
        y = 0,
        z = 0.1,
        type = "regional",
        ownerId = null,
        premiumRequired = false,
        enabled = true
    }) {
        // Identity
        this.id = id;
        this.name = name;

        // Location
        this.worldId = worldId;
        this.instanceId = instanceId;
        this.position = { x, y, z };

        // Classification
        this.type = type;

        // Access permissions
        this.ownerId = ownerId;
        this.premiumRequired = premiumRequired;
        this.enabled = enabled;
    }

    // ==================== ACCESS CONTROL ====================
    canAccess(player) {
        if (!this.enabled) return false;

        if (this.ownerId !== null &&
            this.ownerId !== player.playerId) {
            return false;
        }

        if (this.premiumRequired &&
            !player.isPremium) {
            return false;
        }

        return true;
    }

    // ==================== LOCATION ====================
    getPosition() {
        return { ...this.position };
    }
}
