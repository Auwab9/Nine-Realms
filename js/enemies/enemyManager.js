
import * as THREE from 'three';
import { Slime } from './slime.js';

export class EnemyManager {
    constructor(world, player, playerStats, checkCollision) {
        this.world = world;
        this.player = player;
        this.playerStats = playerStats;
        this.checkCollision = checkCollision;
        this.enemies = [];
        this.respawnQueue = [];
        this.respawnDelay = 10;

        this.respawnRadius = 4;
        this.minimumPlayerDistance = 3;
        this.minimumEnemyDistance = 1;
        this.safeZoneRadius = 6;

        this.respawnRetryDelay = 0.5;
    }

    // ==================== SPAWN SLIME ====================
    spawnSlime(x, y, homeX = x, homeY = y,
            respawnType = "zone") {
        const enemy = new Slime(x, y);

        // Preserve original spawn location
        enemy.spawnPoint = {
            x: homeX,
            y: homeY
        };

        enemy.respawnType = respawnType;

        this.world.add(enemy);
        this.enemies.push(enemy);

        return enemy;
    }

    // Populate the world
    spawnEnemies() {
        this.spawnSlime(0, 7);
        this.spawnSlime(7, 0);
        this.spawnSlime(-7, 0);
        this.spawnSlime(0, -7);

        for (let i = 0; i < 30; i++) {
            const x = THREE.MathUtils.randFloat(-45, 45);
            const y = THREE.MathUtils.randFloat(-45, 45);
            
            if (Math.hypot(x, y) < 8) continue;
            if (!this.isValidSpawn(x, y)) continue;

            this.spawnSlime(x, y);
        }
    }

    // Update all enemies
    update(delta) {
        for (const enemy of this.enemies) {
            if (!enemy.alive) continue;

            enemy.attackCooldown = Math.max(
                0, enemy.attackCooldown - delta
            );

            if (this.playerStats.health <= 0) continue;

            const dx = this.player.position.x -
                enemy.position.x;

            const dy = this.player.position.y -
                enemy.position.y;

            const distance = Math.hypot(dx, dy);

            // Attack the player
            if (distance <= enemy.attackRange) {
                if (enemy.attackCooldown === 0) {
                    const damage = Math.max(
                        1, enemy.attack - this.playerStats.defense
                    );

                    this.playerStats.health = Math.max(
                        0, this.playerStats.health - damage
                    );

                    enemy.attackCooldown = 1;
                }
            }

            // Pursue the player
            else if (distance <= enemy.detectionRange) {
                const nextX = enemy.position.x +
                    (dx / distance) * enemy.speed * delta;

                const nextY = enemy.position.y +
                    (dy / distance) * enemy.speed * delta;

                if (!this.checkCollision(nextX, enemy.position.y)) {
                    enemy.position.x = nextX;
                }

                if (!this.checkCollision(enemy.position.x, nextY)) {
                    enemy.position.y = nextY;
                }
            }
        }

        this.removeDefeatedEnemies();
        this.updateRespawns(delta);
    }

    // Remove defeated enemies and distribute rewards
    removeDefeatedEnemies() {
        this.enemies = this.enemies.filter(enemy => {
            if (enemy.alive) return true;

            this.playerStats.xp += enemy.xpReward;
            this.playerStats.gold += enemy.goldReward;
                        
            // Schedule enemy respawn
            if (enemy.respawnType !== "none") {
                this.respawnQueue.push({
                    x: enemy.spawnPoint.x,
                    y: enemy.spawnPoint.y,
                    type: enemy.respawnType,
                    timer: this.respawnDelay
                });
            }
            
            this.world.remove(enemy);

            enemy.traverse(object => {
                if (object.isMesh) {
                    object.geometry.dispose();
                    object.material.dispose();
                }
            });

            return false;
        });
    }

    // Validate enemy spawn location
    isValidSpawn(x, y) {
        // Reject invalid coordinates
        if (!Number.isFinite(x) ||
            !Number.isFinite(y)) return false;

        const limit = this.world.halfSize - 0.5;

        // World boundaries
        if (Math.abs(x) > limit ||
            Math.abs(y) > limit) return false;

        // Starting area spawn protection
        if (Math.hypot(x, y) < this.safeZoneRadius)
            return false;

        // Environmental obstacles
        if (this.checkCollision(x, y)) return false;

        // Player proximity
        if (Math.hypot(
            x - this.player.position.x,
            y - this.player.position.y
        ) < this.minimumPlayerDistance) return false;

        // Other enemies
        for (const enemy of this.enemies) {
            if (!enemy.alive) continue;

            if (Math.hypot(
                x - enemy.position.x,
                y - enemy.position.y
            ) < this.minimumEnemyDistance) return false;
        }

        return true;
    }

    // Determine enemy respawn location
    findRespawnPosition(data) {
        if (data.type === "none") return null;

        if (data.type === "fixed") {
            return this.isValidSpawn(data.x, data.y)
                ? { x: data.x, y: data.y }
                : null;
        }

        for (let i = 0; i < 20; i++) {
            let x, y;

            if (data.type === "random") {
                const limit = this.world.halfSize - 0.5;

                x = THREE.MathUtils.randFloat(-limit, limit);
                y = THREE.MathUtils.randFloat(-limit, limit);
            } else {
                // Random position within original spawn zone
                const angle = Math.random() * Math.PI * 2;
                const radius = Math.sqrt(Math.random())
                    * this.respawnRadius;

                x = data.x + Math.cos(angle) * radius;
                y = data.y + Math.sin(angle) * radius;
            }

            if (this.isValidSpawn(x, y)) {
                return { x, y };
            }
        }

        return null;
    }

    // Respawn defeated enemies
    updateRespawns(delta) {
        this.respawnQueue = this.respawnQueue.filter(entry => {
            entry.timer -= delta;

            if (entry.timer > 0) return true;

            const position = this.findRespawnPosition(entry);

            // Retry later if no safe location is available
            if (!position) {
                entry.timer = this.respawnRetryDelay;
                return true;
            }

            this.spawnSlime(
                position.x,
                position.y,
                entry.x,
                entry.y,
                entry.type
            );

            return false;
        });
    }

}
 