
import { Player } from './player.js';
import { PlayerController } from './playerController.js';

// ==================== PLAYER MANAGER ====================
export class PlayerManager {
    constructor(worldManager, spawnManager, respawnManager, itemDatabase, inputManager) {
    this.worldManager = worldManager;
    this.spawnManager = spawnManager;
    this.respawnManager = respawnManager;
    this.itemDatabase = itemDatabase;
    this.inputManager = inputManager;

    this.players = new Map();

    this.localPlayer = null;
    this.localController = null;
}

    // ==================== PLAYER CREATION ====================
    createPlayer(id, name, x = 0, y = 0) {
        if (this.players.has(id)) {
            return this.players.get(id);
        }

        const world = this.worldManager.getActiveWorld();

        if (!world) {
            throw new Error("No active world");
        }

        const player = new Player(id, name, this.itemDatabase, x, y);

        player.worldId = world.worldId;

        world.add(player);
        this.players.set(id, player);

        return player;
    }

    // ==================== LOCAL PLAYER ====================
    createLocalPlayer(id, name) {
        if (this.localPlayer) return this.localPlayer;

        const world = this.worldManager.getActiveWorld();
        const player = this.createPlayer(id, name);

        // Resolve initial spawn location
        const spawn = this.spawnManager.getInitialSpawn(player);

        if (!spawn || spawn.worldId !== world.worldId) {
            this.removePlayer(id);
            throw new Error("No valid initial spawn available");
        }

        const { x, y, z } = spawn.getPosition();

        player.position.set(x, y, z);
        player.worldId = spawn.worldId;
        player.instanceId = spawn.instanceId;

        player.isLocalPlayer = true;

        this.localPlayer = player;

        this.localController = new PlayerController(
            player,
            this.worldManager,
            this.inputManager
        );

        return player;
    }

    // ==================== PLAYER RETRIEVAL ====================
    getPlayer(id) {
        return this.players.get(id);
    }

    getLocalPlayer() {
        return this.localPlayer;
    }

    getAllPlayers() {
        return Array.from(this.players.values());
    }

    // ==================== PLAYER REMOVAL ====================
    removePlayer(id) {
        const player = this.players.get(id);

        if (!player || player.isLocalPlayer) return;

        player.removeFromParent();

        player.traverse(object => {
            if (object.isMesh) {
                object.geometry.dispose();
                object.material.dispose();
            }
        });

        this.players.delete(id);
    }

    // ==================== PLAYER UPDATE ====================
    update(delta, enemies) {
        // Update independent player cooldowns
        for (const player of this.players.values()) {
            player.updateItemCooldowns(delta);
        }

        // Update local player controls
        if (!this.localPlayer) return;

        this.localController.update(delta, enemies);
    }

    updateProgression(delta) {
        if (!this.localPlayer) return;

        this.localPlayer.stats.updateProgression();

        this.respawnManager.update(
            this.localPlayer, delta
        );
    }
}
