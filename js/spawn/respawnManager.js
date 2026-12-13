
﻿// ==================== RESPAWN MANAGER ====================
export class RespawnManager {
    constructor(spawnManager) {
        this.spawnManager = spawnManager;
        this.respawnDelay = 3;
    }

    // ==================== RESPAWN PREFERENCE ====================
    setPreferredSpawn(player, spawnId) {
        const spawn = this.spawnManager.getSpawn(spawnId);

        if (!this.spawnManager.isValidSpawn(spawn, player)) {
            return false;
        }

        // Exclude travel-only destinations
        if (spawn.type === "portal") return false;

        player.preferredSpawnId = spawnId;

        return true;
    }

    clearPreferredSpawn(player) {
        player.preferredSpawnId = null;
    }

    // ==================== DESTINATION SELECTION ====================
    resolveSpawn(player) {
        // Attempt preferred respawn location
        const preferred = this.spawnManager.getSpawn(
            player.preferredSpawnId
        );

        if (this.spawnManager.isValidSpawn(preferred, player)) {
            return preferred;
        }

        // Attempt last activated checkpoint
        const checkpoint = this.spawnManager.getSpawn(
            player.lastCheckpointId
        );

        if (this.spawnManager.isValidSpawn(checkpoint, player)) {
            return checkpoint;
        }

        // Use a regional or initial spawn
        return this.spawnManager.getFallbackSpawn(player);
    }

    // ==================== RESPAWN ====================
    respawnPlayer(player) {
        let spawn = this.resolveSpawn(player);

        if (!spawn) return false;

        // Cross-world transfers are not implemented yet
        if (spawn.worldId !== player.worldId) {
            spawn = this.spawnManager.getRegionalSpawn(
                player.worldId, player
            );
        }

        if (!spawn) return false;

        const { x, y, z } = spawn.getPosition();

        player.respawn(x, y);
        player.position.z = z;

        return true;
    }

    // ==================== MANUAL RESPAWN ====================
    requestRespawn(player) {
        if (player.stats.isAlive()) return false;

        if (player.respawnTimer < this.respawnDelay) {
            return false;
        }

        return this.respawnPlayer(player);
    }

    // ==================== RESPAWN UPDATE ====================
    update(player, delta) {
        if (player.stats.isAlive()) return;

        player.visible = false;

        player.respawnTimer = Math.min(
            this.respawnDelay,
            player.respawnTimer + delta
        );

        // Automatic respawn
        if (player.autoRespawn &&
            player.respawnTimer >= this.respawnDelay) {
            this.requestRespawn(player);
        }
    }
}
