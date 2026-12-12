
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
