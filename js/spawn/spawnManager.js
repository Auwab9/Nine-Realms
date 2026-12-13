
import { SpawnPoint } from './spawnPoint.js';

// ==================== SPAWN MANAGER ====================
export class SpawnManager {
    constructor(worldManager) {
        this.worldManager = worldManager;
        this.spawnPoints = new Map();

        this.registerDefaultSpawns();
    }

    // ==================== DEFAULT SPAWN POINTS ====================
    registerDefaultSpawns() {
        this.registerSpawn({
            id: "central_crossroads",
            name: "Central Crossroads",
            worldId: "starting_region",
            x: 0,
            y: 0,
            type: "initial"
        });
    }

    // ==================== SPAWN REGISTRATION ====================
    registerSpawn(data) {
        const spawn = new SpawnPoint(data);

        this.spawnPoints.set(spawn.id, spawn);

        return spawn;
    }

    removeSpawn(id) {
        return this.spawnPoints.delete(id);
    }

    // ==================== SPAWN RETRIEVAL ====================
    getSpawn(id) {
        return this.spawnPoints.get(id) || null;
    }

    getWorldSpawns(worldId) {
        return Array.from(this.spawnPoints.values())
            .filter(spawn => spawn.worldId === worldId);
    }

    getAccessibleSpawns(player) {
        return Array.from(this.spawnPoints.values())
            .filter(spawn => spawn.canAccess(player));
    }

    // ==================== SPAWN VALIDATION ====================
    isValidSpawn(spawn, player) {
        if (!spawn || !spawn.canAccess(player)) {
            return false;
        }

        if (!this.worldManager.worlds.has(spawn.worldId)) {
            return false;
        }

        // Private instances are not implemented yet
        if (spawn.instanceId !== null) {
            return false;
        }

        const world = this.worldManager.getActiveWorld();

        if (world && world.worldId === spawn.worldId) {
            const { x, y } = spawn.position;

            if (world.checkCollision(x, y, player.radius)) {
                return false;
            }

            const limit = world.halfSize - player.radius;

            if (Math.abs(x) > limit ||
                Math.abs(y) > limit) {
                return false;
            }
        }

        return true;
    }

    // ==================== INITIAL SPAWN ====================
    getInitialSpawn(player) {
        const spawn = this.getSpawn("central_crossroads");

        return this.isValidSpawn(spawn, player)
            ? spawn
            : null;
    }

    // ==================== REGIONAL SPAWN ====================
    getRegionalSpawn(worldId, player) {
        return this.getWorldSpawns(worldId).find(spawn =>
            ["regional", "realm", "initial"].includes(spawn.type) &&
            this.isValidSpawn(spawn, player)
        ) || null;
    }

    // ==================== FALLBACK SPAWN ====================
    getFallbackSpawn(player) {
        return this.getRegionalSpawn(player.worldId, player)
            || this.getInitialSpawn(player);
    }
}
