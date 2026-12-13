
import * as THREE from 'three';

// ==================== BASE WORLD ====================
export class World extends THREE.Group {
    constructor(id, name, size = 100) {
        super();

        // World identity
        this.worldId = id;
        this.name = name;
        this.size = size;
        this.halfSize = size / 2;

        // World properties
        this.element = null;
        this.boundaryType = "bounded";

        // World collections
        this.obstacles = [];
        this.spawnPoints = [];
        this.portals = [];

        // Default player spawn
        this.spawnPoint = new THREE.Vector2(0, 0);
    }

    // Register an environmental obstacle
    addObstacle(x, y, radius) {
        this.obstacles.push({ x, y, radius });
    }

    // Check environmental collisions
    checkCollision(x, y, radius = 0.4) {
        for (const obstacle of this.obstacles) {
            const distance = Math.hypot(
                x - obstacle.x,
                y - obstacle.y
            );

            if (distance < radius + obstacle.radius) {
                return true;
            }
        }

        return false;
    }

    // ==================== SURFACE SLIDING ====================
    moveWithSliding(position, dx, dy, radius = 0.4) {
        const distance = Math.hypot(dx, dy);

        if (distance === 0) return;

        // Small movement steps prevent collision skipping
        const steps = Math.max(
            1, Math.ceil(distance / 0.1)
        );

        const stepX = dx / steps;
        const stepY = dy / steps;

        for (let i = 0; i < steps; i++) {
            let moveX = stepX;
            let moveY = stepY;

            // Resolve contact with nearby obstacles
            for (const obstacle of this.obstacles) {
                const nextX = position.x + moveX;
                const nextY = position.y + moveY;

                const minimumDistance =
                    obstacle.radius + radius;

                if (Math.hypot(
                    nextX - obstacle.x,
                    nextY - obstacle.y
                ) >= minimumDistance) continue;

                // Calculate the obstacle's surface normal
                const ox = position.x - obstacle.x;
                const oy = position.y - obstacle.y;

                const length = Math.hypot(ox, oy);

                if (length < 0.0001) continue;

                const nx = ox / length;
                const ny = oy / length;

                // Determine movement into the surface
                const dot = moveX * nx + moveY * ny;

                // Apply angle-dependent surface resistance
                if (dot < 0) {
                    const movementLength = Math.hypot(moveX, moveY);

                    const impact = THREE.MathUtils.clamp(
                        -dot / movementLength, 0, 1
                    );

                    // Remove inward movement
                    moveX -= dot * nx;
                    moveY -= dot * ny;

                    // Increase resistance during direct contact
                    const resistance = Math.pow(1 - impact, 1.5);

                    moveX *= resistance;
                    moveY *= resistance;
                }

            }

            const next = {
                x: position.x + moveX,
                y: position.y + moveY
            };

            this.constrainPosition(next, radius);

            if (!this.checkCollision(
                next.x, next.y, radius
            )) {
                position.x = next.x;
                position.y = next.y;
            }
        }
    }

    // Restrict movement within world boundaries
    constrainPosition(position, radius = 0.5) {
        const limit = this.halfSize - radius;

        position.x = THREE.MathUtils.clamp(
            position.x, -limit, limit
        );

        position.y = THREE.MathUtils.clamp(
            position.y, -limit, limit
        );
    }

    // Initialize world content
    generate() {
        // Implemented by individual worlds
    }

    // Update dynamic world objects
    update(delta) {
        // Future environmental animations and events
    }
}
