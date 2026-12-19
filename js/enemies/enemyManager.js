
import * as THREE from 'three';
import { Slime } from './slime.js';

export class EnemyManager {
    constructor(world, player, playerStats, checkCollision, lootManager, groundLootManager, 
        onLootCollected = null) {
        this.world = world;
        this.player = player;
        this.playerStats = playerStats;
        this.checkCollision = checkCollision;
        this.lootManager = lootManager;
        this.groundLootManager = groundLootManager;
        this.onLootCollected = onLootCollected;
        this.enemies = [];
        this.respawnQueue = [];
        this.respawnDelay = 10;

        this.respawnRadius = 4;
        this.minimumPlayerDistance = 3;
        this.minimumEnemyDistance = 1;
        this.safeZoneRadius = 6;

        this.respawnRetryDelay = 0.5;
        
        // Enemy collision settings
        this.separationSpeed = 6;
        this.separationPadding = 0.05;

        // Player pushing settings
        this.playerPushSpeed = 2.5;
        this.maximumPushSpeed = 3.5;

        // Enemy pushing settings
        this.enemyPushSpeed = 1.5;
        this.maximumPlayerDisplacementSpeed = 2.5;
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

    // ==================== SAFE ENTITY MOVEMENT ====================
    moveEntitySafely(entity, dx, dy) {
        const radius =
            entity.collisionRadius ?? entity.radius ?? 0.4;

        // Entities capable of phasing through obstacles
        if (entity.canPhaseThroughObstacles) {
            entity.position.x += dx;
            entity.position.y += dy;

            this.world.constrainPosition(
                entity.position, radius
            );

            return;
        }

        // Shared environmental collision and sliding
        this.world.moveWithSliding(
            entity.position,
            dx,
            dy,
            radius
        );
    }

    // ==================== PLAYER-ENEMY CONTACT ====================
    resolvePlayerContact(delta) {
        if (!this.playerStats.isAlive()) return;

        const player = this.player;

        let playerPushX = 0;
        let playerPushY = 0;

        for (const enemy of this.enemies) {
            if (!enemy.alive ||
                enemy.collisionType === "spectral") continue;

            let dx = enemy.position.x - player.position.x;
            let dy = enemy.position.y - player.position.y;

            const distance = Math.hypot(dx, dy);

            const minimumDistance =
                player.radius +
                (enemy.collisionRadius ?? 0.4) +
                this.separationPadding;

            if (distance >= minimumDistance) continue;

            // Normalize contact direction
            if (distance < 0.0001) {
                const angle = player.getFacingAngle();

                dx = Math.cos(angle);
                dy = Math.sin(angle);
            } else {
                dx /= distance;
                dy /= distance;
            }

            const overlap = minimumDistance - distance;

            const mass = Math.max(enemy.mass ?? 1, 0.1);

            const resistance = THREE.MathUtils.clamp(
                enemy.pushResistance ?? 0.5, 0, 1
            );

            // Determine whether the player is pushing
            const intent = player.moveIntent;

            const effort = THREE.MathUtils.clamp(
                intent ? intent.x * dx + intent.y * dy : 0,
                0, 1
            );

            // Enemy pushes the player
            const enemyForce =
                this.enemyPushSpeed * mass *
                (0.5 + resistance) *
                (1 - effort * 0.75);

            const playerDisplacement = Math.min(
                overlap, enemyForce * delta
            );

            // Accumulate pressure from multiple enemies
            playerPushX -= dx * playerDisplacement;
            playerPushY -= dy * playerDisplacement;

            // Player pushes the enemy
            if (enemy.canBePushed !== false && effort > 0) {
                const pushSpeed = Math.min(
                    this.maximumPushSpeed,
                    this.playerPushSpeed *
                    (1 - resistance) / mass
                );

                const enemyDisplacement = Math.min(
                    overlap - playerDisplacement,
                    pushSpeed * effort * delta
                );

                this.moveEntitySafely(
                    enemy,
                    dx * enemyDisplacement,
                    dy * enemyDisplacement
                );
            }
        }

        // Limit combined displacement
        const totalPush = Math.hypot(
            playerPushX, playerPushY
        );

        const maximumPush =
            this.maximumPlayerDisplacementSpeed * delta;

        if (totalPush > maximumPush && totalPush > 0) {
            playerPushX *= maximumPush / totalPush;
            playerPushY *= maximumPush / totalPush;
        }

        // Move the player while respecting obstacles
        this.moveEntitySafely(
            player, playerPushX, playerPushY
        );

        this.world.constrainPosition(player.position);
    }

    // ==================== ENEMY SEPARATION ====================
    separateEnemies(delta) {
        for (let i = 0; i < this.enemies.length; i++) {
            const a = this.enemies[i];

            if (!a.alive ||
                a.collisionType === "spectral") continue;

            for (let j = i + 1; j < this.enemies.length; j++) {
                const b = this.enemies[j];

                if (!b.alive ||
                    b.collisionType === "spectral") continue;

                let dx = b.position.x - a.position.x;
                let dy = b.position.y - a.position.y;

                const distance = Math.hypot(dx, dy);

                const minimumDistance =
                    (a.collisionRadius ?? 0.4) +
                    (b.collisionRadius ?? 0.4) +
                    this.separationPadding;

                if (distance >= minimumDistance) continue;

                // Handle completely overlapping enemies
                if (distance < 0.0001) {
                    dx = 1;
                    dy = 0;
                } else {
                    dx /= distance;
                    dy /= distance;
                }

                const overlap = minimumDistance - distance;

                const separation = Math.min(
                    overlap, this.separationSpeed * delta
                );

                // Physical resistance
                const weightA = a.canBePushed === false ? 0 :
                    (1 - (a.pushResistance ?? 0.5)) /
                    Math.max(a.mass ?? 1, 0.1);

                const weightB = b.canBePushed === false ? 0 :
                    (1 - (b.pushResistance ?? 0.5)) /
                    Math.max(b.mass ?? 1, 0.1);

                const totalWeight = weightA + weightB;

                if (totalWeight <= 0) continue;

                const moveA = separation * weightA / totalWeight;
                const moveB = separation * weightB / totalWeight;

                this.moveEntitySafely(
                    a, -dx * moveA, -dy * moveA
                );

                this.moveEntitySafely(
                    b, dx * moveB, dy * moveB
                );
            }
        }
    }

    // ==================== PATH VALIDATION ====================
    isNavigationPathClear(enemy, from, to) {
        const radius = enemy.collisionRadius ?? 0.4;
        const limit = this.world.halfSize - radius;

        if (Math.abs(to.x) > limit ||
            Math.abs(to.y) > limit) return false;

        if (enemy.canPhaseThroughObstacles) return true;

        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const lengthSquared = dx * dx + dy * dy;

        for (const obstacle of this.world.obstacles) {
            const t = Math.max(0, Math.min(1,
                ((obstacle.x - from.x) * dx +
                (obstacle.y - from.y) * dy) /
                (lengthSquared || 1)
            ));

            const x = from.x + dx * t;
            const y = from.y + dy * t;

            if (Math.hypot(
                x - obstacle.x,
                y - obstacle.y
            ) < obstacle.radius + radius) return false;
        }

        return true;
    }

    // ==================== A* PATHFINDING ====================
    findNavigationPath(enemy, target) {
        const start = {
            x: enemy.position.x,
            y: enemy.position.y
        };

        const spacing = 0.5;
        const margin = 4;

        const minX = Math.min(start.x, target.x) - margin;
        const maxX = Math.max(start.x, target.x) + margin;
        const minY = Math.min(start.y, target.y) - margin;
        const maxY = Math.max(start.y, target.y) + margin;

        const heuristic = (x, y) =>
            Math.hypot(target.x - x, target.y - y);

        const open = [{
            ...start,
            ix: 0, iy: 0,
            g: 0,
            f: heuristic(start.x, start.y),
            parent: null
        }];

        const best = new Map([["0,0", 0]]);

        // Limit search complexity
        for (let count = 0;
            open.length && count < 500;
            count++) {

            let index = 0;

            for (let i = 1; i < open.length; i++) {
                if (open[i].f < open[index].f)
                    index = i;
            }

            const node = open.splice(index, 1)[0];

            if (node.g >
                best.get(`${node.ix},${node.iy}`)) continue;

            // Finish when a direct route becomes available
            if (this.isNavigationPathClear(
                enemy, node, target
            )) {
                const path = [target];

                for (let n = node; n.parent; n = n.parent) {
                    path.push({ x: n.x, y: n.y });
                }

                return path.reverse();
            }

            // Search neighboring positions
            for (let dx = -1; dx <= 1; dx++) {
                for (let dy = -1; dy <= 1; dy++) {
                    if (dx === 0 && dy === 0) continue;

                    const ix = node.ix + dx;
                    const iy = node.iy + dy;

                    const x = start.x + ix * spacing;
                    const y = start.y + iy * spacing;

                    if (x < minX || x > maxX ||
                        y < minY || y > maxY) continue;

                    const key = `${ix},${iy}`;

                    const g = node.g +
                        spacing * Math.hypot(dx, dy);

                    if (g >= (best.get(key) ?? Infinity))
                        continue;

                    if (!this.isNavigationPathClear(
                        enemy, node, { x, y }
                    )) continue;

                    best.set(key, g);

                    open.push({
                        x, y, ix, iy, g,
                        f: g + heuristic(x, y),
                        parent: node
                    });
                }
            }
        }

        return [];
    }

    // ==================== ENEMY NAVIGATION ====================
    moveEnemyTowardPlayer(enemy, dx, dy, step, delta) {
        const distance = Math.hypot(dx, dy);

        if (distance < 0.0001 || step <= 0) return;

        const target = {
            x: this.player.position.x,
            y: this.player.position.y
        };

        // Always prefer direct movement when possible
        if (this.isNavigationPathClear(
            enemy, enemy.position, target
        )) {
            enemy.navigationPath = [];
            enemy.navigationCooldown = 0;

            this.moveEntitySafely(
                enemy,
                dx / distance * step,
                dy / distance * step
            );

            return;
        }

        enemy.navigationCooldown = Math.max(
            0, (enemy.navigationCooldown ?? 0) - delta
        );

        const previousTarget = enemy.navigationTarget;

        const targetMoved = !previousTarget ||
            Math.hypot(
                target.x - previousTarget.x,
                target.y - previousTarget.y
            ) >= 0.75;

        const pathBlocked = enemy.navigationPath?.length &&
            !this.isNavigationPathClear(
                enemy,
                enemy.position,
                enemy.navigationPath[0]
            );

        // Recalculate when necessary
        if (enemy.navigationCooldown === 0 &&
            (!enemy.navigationPath?.length ||
            targetMoved || pathBlocked)) {

            enemy.navigationPath =
                this.findNavigationPath(enemy, target);

            enemy.navigationTarget = target;
            enemy.navigationCooldown = 0.35;
        }

        const path = enemy.navigationPath;

        if (!path?.length) return;

        // Skip unnecessary intermediate waypoints
        while (path.length > 1 &&
            this.isNavigationPathClear(
                enemy, enemy.position, path[1]
            )) {
            path.shift();
        }

        const waypoint = path[0];

        if (!this.isNavigationPathClear(
            enemy, enemy.position, waypoint
        )) return;

        const wx = waypoint.x - enemy.position.x;
        const wy = waypoint.y - enemy.position.y;
        const remaining = Math.hypot(wx, wy);

        if (remaining < 0.03) {
            path.shift();
            return;
        }

        const movement = Math.min(step, remaining);

        this.moveEntitySafely(
            enemy,
            wx / remaining * movement,
            wy / remaining * movement
        );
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
            
            // Pursue the player until physical contact
            const contactDistance =
                this.player.radius +
                (enemy.collisionRadius ?? 0.4) - 0.05;

            const stopDistance =
                enemy.collisionType === "spectral"
                    ? enemy.attackRange
                    : Math.min(enemy.attackRange, contactDistance);

            
            // Only pursue within detection range
            if (distance <= enemy.detectionRange &&
                distance > stopDistance) {
                const step = Math.min(
                    enemy.speed * delta,
                    distance - stopDistance
                );
                this.moveEnemyTowardPlayer(
                    enemy, dx, dy, step, delta
                );
            } else {
                enemy.navigationPath = [];
                enemy.navigationCooldown = 0;
            }
        }

        this.removeDefeatedEnemies();
        this.resolvePlayerContact(delta);
        this.separateEnemies(delta);
        this.updateRespawns(delta);
    }

    // ==================== ENEMY REWARDS ====================
    distributeRewards(enemy) {
        if (enemy.alive || enemy.rewardsDistributed) return;

        enemy.rewardsDistributed = true;

        // Guaranteed rewards
        this.playerStats.xp += enemy.xpReward;
        this.playerStats.gold += enemy.goldReward;

        // Generate randomized item rewards
        if (!enemy.lootTableId) return;

        const drops = this.lootManager.generateLoot(
            enemy.lootTableId
        );

        let totalCollected = 0;

        for (const drop of drops) {
            let remaining = drop.quantity;

            // Automatic loot collection
            if (this.player.autoLoot &&
                this.playerStats.isAlive()) {

                const collected = this.player.inventory.addItem(
                    drop.itemId, remaining
                );

                remaining -= collected;
                totalCollected += collected;
            }

            // Manual loot or inventory overflow
            if (remaining > 0) {
                this.groundLootManager.spawnLoot(
                    drop.itemId,
                    remaining,
                    enemy.position.x,
                    enemy.position.y,
                    this.player.playerId
                );
            }
        }

        // Notify successful automatic collection
        if (totalCollected > 0) {
            this.onLootCollected?.(totalCollected);
        }
    }

    // Remove defeated enemies and distribute rewards
    removeDefeatedEnemies() {
        this.enemies = this.enemies.filter(enemy => {
            if (enemy.alive) return true;

            // this.playerStats.xp += enemy.xpReward; /*Remove*/
            // this.playerStats.gold += enemy.goldReward; /*Remove*/
            this.distributeRewards(enemy);
                        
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
 