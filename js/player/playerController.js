
import * as THREE from 'three';

// ==================== PLAYER CONTROLLER ====================
export class PlayerController {
    constructor(player, worldManager, inputManager) {
        this.player = player;
        this.worldManager = worldManager;
        this.inputManager = inputManager;

        this.keys = {};
        this.movement = new THREE.Vector2();

        this.player.moveIntent = this.movement;

        this.initializeInput();
    }

    // ==================== KEYBOARD INPUT ====================
    initializeInput() {
        window.addEventListener("keydown", event => {
            this.keys[event.code] = true;

            if (["ArrowUp", "ArrowDown", "ArrowLeft",
                 "ArrowRight", "Space"].includes(event.code)) {
                event.preventDefault();
            }
        });

        window.addEventListener("keyup", event => {
            this.keys[event.code] = false;
        });

        window.addEventListener("blur", () => {
            this.keys = {};
        });
    }

    // ==================== ENEMY COLLISION ====================
    getMovementMultiplier(nextX, nextY, enemies) {
        const player = this.player;
        let multiplier = 1;

        for (const enemy of enemies) {
            if (!enemy.alive ||
                enemy.collisionType === "spectral") continue;

            const minimumDistance =
                player.radius +
                (enemy.collisionRadius ?? 0.4) + 0.05;

            const currentDistance = Math.hypot(
                player.position.x - enemy.position.x,
                player.position.y - enemy.position.y
            );

            const nextDistance = Math.hypot(
                nextX - enemy.position.x,
                nextY - enemy.position.y
            );

            // Resist movement into an enemy
            if (nextDistance < minimumDistance &&
                nextDistance < currentDistance) {

                const resistance = THREE.MathUtils.clamp(
                    enemy.pushResistance ?? 0.5, 0, 1
                );

                multiplier = Math.min(
                    multiplier,
                    0.6 - resistance * 0.35
                );
            }
        }

        // Prevent complete immobilization
        return Math.max(0.25, multiplier);
    }

    // ==================== MOVEMENT ====================
    updateMovement(delta, enemies) {
        const player = this.player;

        if (!player.stats.isAlive()) return;

        this.movement.set(0, 0);

        if (this.keys["KeyW"] || this.keys["ArrowUp"])
            this.movement.y += 1;

        if (this.keys["KeyS"] || this.keys["ArrowDown"])
            this.movement.y -= 1;

        if (this.keys["KeyA"] || this.keys["ArrowLeft"])
            this.movement.x -= 1;

        if (this.keys["KeyD"] || this.keys["ArrowRight"])
            this.movement.x += 1;

        if (this.movement.lengthSq() > 0) {
            this.movement.normalize();

            
            let nextX = player.position.x +
                this.movement.x * player.stats.speed * delta;

            let nextY = player.position.y +
                this.movement.y * player.stats.speed * delta;

            // Apply enemy movement resistance
            const multiplier = this.getMovementMultiplier(
                nextX, nextY, enemies
            );

            nextX = player.position.x +
                this.movement.x * player.stats.speed *
                delta * multiplier;

            nextY = player.position.y +
                this.movement.y * player.stats.speed *
                delta * multiplier;
            
            // Environmental collision and surface sliding
            this.worldManager.moveWithSliding(
                player.position,
                nextX - player.position.x,
                nextY - player.position.y,
                player.radius
            );

            player.faceDirection(
                this.movement.x,
                this.movement.y
            );
        }

        this.worldManager.constrainPosition(
            player.position
        );
    }

    // ==================== COMBAT ====================
    updateCombat(delta, enemies) {
        const player = this.player;

        player.attackCooldown = Math.max(
            0, player.attackCooldown - delta
        );

        player.slashTimer = Math.max(
            0, player.slashTimer - delta
        );

        player.slash.visible = player.slashTimer > 0;

        player.slash.material.opacity =
            0.65 * player.slashTimer / 0.15;

        if (!player.stats.isAlive()) return;

        if (this.keys["Space"] &&
            player.attackCooldown === 0) {

            player.attackCooldown = player.attackDelay;
            player.slashTimer = 0.15;
            player.slash.visible = true;
            player.slash.material.opacity = 0.65;

            const facing = player.getFacingAngle();

            for (const enemy of enemies) {
                if (!enemy.alive) continue;

                const dx = enemy.position.x -
                    player.position.x;

                const dy = enemy.position.y -
                    player.position.y;

                const distance = Math.hypot(dx, dy);

                if (distance > player.attackRange) continue;

                const angle = Math.atan2(dy, dx);

                const difference = Math.atan2(
                    Math.sin(angle - facing),
                    Math.cos(angle - facing)
                );

                if (Math.abs(difference) <= Math.PI / 3) {
                    enemy.takeDamage(player.stats.attack);
                }
            }
        }
    }

    // ==================== CONTROLLER UPDATE ====================
    update(delta, enemies) {
        this.updateMovement(delta, enemies);
        this.updateCombat(delta, enemies);
    }
}
