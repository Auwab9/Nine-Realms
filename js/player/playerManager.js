
import { Player } from './player.js';
import { PlayerController } from './playerController.js';

// ==================== PLAYER MANAGER ====================
export class PlayerManager {
    constructor(worldManager) {
        this.worldManager = worldManager;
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

        const player = new Player(id, name, x, y);

        player.worldId = world.worldId;

        world.add(player);
        this.players.set(id, player);

        return player;
    }

    // ==================== LOCAL PLAYER ====================
    createLocalPlayer(id, name) {
        if (this.localPlayer) return this.localPlayer;

        const world = this.worldManager.getActiveWorld();

        const player = this.createPlayer(
            id,
            name,
            world.spawnPoint.x,
            world.spawnPoint.y
        );

        player.isLocalPlayer = true;

        this.localPlayer = player;

        this.localController = new PlayerController(
            player,
            this.worldManager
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

    // ==================== PLAYER RESPAWNING ====================
    updateRespawn(player, delta) {
        if (player.stats.isAlive()) return;

        player.visible = false;
        player.respawnTimer += delta;

        if (player.respawnTimer >= 3) {
            const world =
                this.worldManager.getActiveWorld();

            player.respawn(
                world.spawnPoint.x,
                world.spawnPoint.y
            );
        }
    }

    // ==================== PLAYER UPDATE ====================
    update(delta, enemies) {
        if (!this.localPlayer) return;

        this.localController.update(delta, enemies);
    }

    updateProgression(delta) {
        if (!this.localPlayer) return;

        this.localPlayer.stats.updateProgression();

        this.updateRespawn(this.localPlayer, delta);
    }
}
