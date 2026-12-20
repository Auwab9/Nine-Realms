
import * as THREE from 'three';

// ==================== PLAYER CONTROLLER ====================
export class PlayerController {
    constructor(player, worldManager, inputManager) {
        this.player = player;
        this.worldManager = worldManager;
        this.inputManager = inputManager;

        this.movement = new THREE.Vector2();

        this.player.moveIntent = this.movement;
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

    // ==================== CROUCHING ====================
    updateCrouching() {
        const player = this.player;

        // Toggle crouching
        if (this.inputManager.isPressed("crouch")) {
            player.isCrouching = !player.isCrouching;

            if (player.isCrouching) {
                player.quickSprintAction = null;
            }

            return;
        }

        // Require a deliberate hold to exit crouching
        const manualSprint = this.inputManager.isLongHeld("sprint", true);

        // Sprinting exits crouching
        if (manualSprint ||
            player.quickSprintAction !== null) {
            player.isCrouching = false;
        }
    }

    // ==================== QUICK SPRINT ====================
    updateQuickSprint() {
        const player = this.player;

        const allowedActions =
            player.quickSprintMode === "omnidirectional"
                ? [
                    "moveForward",
                    "moveBackward",
                    "moveLeft",
                    "moveRight"
                ]
                : player.quickSprintMode === "forward"
                    ? ["moveForward"]
                    : [];

        // End quick sprint when its initiating input is released
        if (player.quickSprintAction &&
            (!allowedActions.includes(player.quickSprintAction) ||
            !this.inputManager.isHeld(
                player.quickSprintAction, true
            ))) {
            player.quickSprintAction = null;
        }

        // Detect a new quick sprint
        for (const action of allowedActions) {
            if (this.inputManager.isDoublePressed(action) &&
                this.inputManager.isHeld(action, true)) {
                player.quickSprintAction = action;
                break;
            }
        }
    }

    // ==================== MOVEMENT ====================
    updateMovement(delta, enemies) {
        const player = this.player;
        
        this.movement.set(0, 0);

        player.isSprinting = false;

        if (!player.stats.isAlive()) {
            player.isAutoRunning = false;
            player.quickSprintAction = null;
            player.isCrouching = false;
            return;
        }
        
        const gameplayAllowed = this.inputManager.isGameplayInputAllowed();

        if (gameplayAllowed) {
            this.updateQuickSprint();
        } else {
            player.quickSprintAction = null;
        }

        // Read manual movement inputs
        const forward = gameplayAllowed &&
            this.inputManager.isHeld("moveForward", true);
        const backward = gameplayAllowed &&
            this.inputManager.isHeld("moveBackward", true);
        const left = gameplayAllowed &&
            this.inputManager.isHeld("moveLeft", true);
        const right = gameplayAllowed &&
            this.inputManager.isHeld("moveRight", true);
        const hasManualMovement =
            forward || backward || left || right;

        // Toggle auto-run using double-tap        
        if (gameplayAllowed &&
            player.autoRunEnabled &&
            this.inputManager.isDoublePressed("sprint")) {
            player.isAutoRunning = !player.isAutoRunning;
        }

        // Cancel auto-run when manual movement is detected
        if (!player.autoRunEnabled || hasManualMovement) {
            player.isAutoRunning = false;
        }

        // Apply manual movement
        if (forward) this.movement.y += 1;
        if (backward) this.movement.y -= 1;
        if (left) this.movement.x -= 1;
        if (right) this.movement.x += 1;

        if (gameplayAllowed) {
            this.updateCrouching();
        }

        // Apply automatic forward movement
        if (player.isAutoRunning) {
            const facing = player.getFacingAngle();

            this.movement.set(
                Math.cos(facing),
                Math.sin(facing)
            );
        }
        
        if (this.movement.lengthSq() > 0) {
            this.movement.normalize();

            // Manual or quick sprint activation
            player.isSprinting = gameplayAllowed &&
                !player.isCrouching &&
                (this.inputManager.isHeld("sprint", true) ||
                player.quickSprintAction !== null);

            // Determine movement speed multiplier
            let speedMultiplier = 1;

            if (player.isCrouching) {
                speedMultiplier = player.crouchMultiplier;
            } else if (player.isSprinting) {
                speedMultiplier = player.sprintMultiplier;
            }

            // Calculate adjusted movement speed
            const movementSpeed = player.stats.speed * speedMultiplier;

            let nextX = player.position.x +
                this.movement.x * movementSpeed * delta;

            let nextY = player.position.y +
                this.movement.y * movementSpeed * delta;

            // Apply enemy movement resistance
            const multiplier = this.getMovementMultiplier(
                nextX, nextY, enemies
            );

            nextX = player.position.x +
                this.movement.x * movementSpeed *
                delta * multiplier;

            nextY = player.position.y +
                this.movement.y * movementSpeed *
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

        if (!this.inputManager.isGameplayInputAllowed())
            return;
        
        if ((this.inputManager.isHeld("attack") ||
            this.inputManager.isPressed("attack")) &&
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
