
import * as THREE from 'three';

// ==================== PLAYER CONTROLLER ====================
export class PlayerController {
    constructor(player, worldManager) {
        this.player = player;
        this.worldManager = worldManager;

        this.keys = {};
        this.movement = new THREE.Vector2();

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

    // ==================== MOVEMENT ====================
    updateMovement(delta) {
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

            const nextX = player.position.x +
                this.movement.x * player.stats.speed * delta;

            const nextY = player.position.y +
                this.movement.y * player.stats.speed * delta;

            // Horizontal collision
            if (!this.worldManager.checkCollision(
                nextX, player.position.y, player.radius
            )) {
                player.position.x = nextX;
            }

            // Vertical collision
            if (!this.worldManager.checkCollision(
                player.position.x, nextY, player.radius
            )) {
                player.position.y = nextY;
            }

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
        this.updateMovement(delta);
        this.updateCombat(delta, enemies);
    }
}
