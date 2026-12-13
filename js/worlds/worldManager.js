
import { StartingRegion } from './regions/startingRegion.js';

// ==================== WORLD MANAGER ====================
export class WorldManager {
    constructor(scene) {
        this.scene = scene;
        this.worlds = new Map();
        this.activeWorld = null;

        // Register available worlds
        this.registerWorld(
            "starting_region",
            () => new StartingRegion()
        );
    }

    // Register a world
    registerWorld(id, factory) {
        this.worlds.set(id, {
            factory: factory,
            instance: null
        });
    }

    // Load or switch worlds
    loadWorld(id) {
        const entry = this.worlds.get(id);

        if (!entry) {
            console.warn(`World not found: ${id}`);
            return null;
        }

        // Generate world only when first visited
        if (!entry.instance) {
            entry.instance = entry.factory();
        }

        // Remove the previous world from the scene
        if (this.activeWorld) {
            this.scene.remove(this.activeWorld);
        }

        // Activate the requested world
        this.activeWorld = entry.instance;
        this.scene.add(this.activeWorld);

        return this.activeWorld;
    }

    // Retrieve active world
    getActiveWorld() {
        return this.activeWorld;
    }

    // Check collisions in active world
    checkCollision(x, y, radius = 0.4) {
        return this.activeWorld
            ? this.activeWorld.checkCollision(x, y, radius)
            : false;
    }

    // ==================== SURFACE SLIDING ====================
    moveWithSliding(position, dx, dy, radius = 0.4) {
        const world = this.getActiveWorld();

        if (!world) return;

        world.moveWithSliding(position, dx, dy, radius);
    }

    // Apply active world boundaries
    constrainPosition(position, radius = 0.5) {
        if (this.activeWorld) {
            this.activeWorld.constrainPosition(
                position, radius
            );
        }
    }

    // Update active world
    update(delta) {
        if (this.activeWorld) {
            this.activeWorld.update(delta);
        }
    }
}
