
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
    }

    // Spawn a slime
    spawnSlime(x, y) {
        const enemy = new Slime(x, y);

        this.world.add(enemy);
        this.enemies.push(enemy);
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
            if (this.checkCollision(x, y)) continue;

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
            this.respawnQueue.push({
                x: enemy.position.x,
                y: enemy.position.y,
                timer: this.respawnDelay
            });
            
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

    // Respawn defeated enemies
    updateRespawns(delta) {
        this.respawnQueue = this.respawnQueue.filter(entry => {
            entry.timer -= delta;

            if (entry.timer > 0) return true;

            // Avoid spawning directly beside the player
            const distance = Math.hypot(
                entry.x - this.player.position.x,
                entry.y - this.player.position.y
            );

            if (distance < 3) return true;

            this.spawnSlime(entry.x, entry.y);

            return false;
        });
    }

}
 