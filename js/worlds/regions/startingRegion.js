
import * as THREE from 'three';
import { World } from '../world.js';

export class StartingRegion extends World {
    constructor() {
        super("starting_region", "Starting Region", 100);

        this.element = null;
        this.boundaryType = "bounded";

        this.generate();
    }

    // ==================== WORLD GENERATION ====================
    generate() {
        this.createTerrain();
        this.createPaths();
        this.createEnvironment();
    }

    // ==================== TERRAIN ====================
    createTerrain() {
        const terrain = new THREE.Mesh(
            new THREE.PlaneGeometry(this.size, this.size),
            new THREE.MeshBasicMaterial({
                color: 0x426b35
            })
        );

        this.add(terrain);
    }

    // ==================== PATHS ====================
    createPath(x, y, width, height) {
        const path = new THREE.Mesh(
            new THREE.PlaneGeometry(width, height),
            new THREE.MeshBasicMaterial({
                color: 0x9c8054
            })
        );

        path.position.set(x, y, 0.02);
        this.add(path);
    }

    createPaths() {
        // Main crossroads
        this.createPath(0, 0, 3, this.size);
        this.createPath(0, 0, this.size, 3);

        // Starting clearing
        const clearing = new THREE.Mesh(
            new THREE.CircleGeometry(4, 48),
            new THREE.MeshBasicMaterial({
                color: 0xb49a70
            })
        );

        clearing.position.z = 0.03;
        this.add(clearing);
    }

    // ==================== TREES ====================
    createTree(x, y) {
        const tree = new THREE.Group();

        const trunk = new THREE.Mesh(
            new THREE.CircleGeometry(0.25, 12),
            new THREE.MeshBasicMaterial({
                color: 0x654321
            })
        );

        const leaves = new THREE.Mesh(
            new THREE.CircleGeometry(0.9, 24),
            new THREE.MeshBasicMaterial({
                color: 0x20552b
            })
        );

        const canopy = new THREE.Mesh(
            new THREE.CircleGeometry(0.65, 24),
            new THREE.MeshBasicMaterial({
                color: 0x347a36
            })
        );

        trunk.position.z = 0.01;
        leaves.position.z = 0.02;
        canopy.position.set(-0.15, 0.2, 0.03);

        tree.add(trunk, leaves, canopy);
        tree.position.set(x, y, 0.05);

        this.add(tree);
        this.addObstacle(x, y, 0.8);
    }

    // ==================== ROCKS ====================
    createRock(x, y) {
        const rock = new THREE.Mesh(
            new THREE.CircleGeometry(0.5, 7),
            new THREE.MeshBasicMaterial({
                color: 0x858b91
            })
        );

        rock.position.set(x, y, 0.05);
        rock.scale.set(1.3, 0.8, 1);
        rock.rotation.z = Math.random() * Math.PI;

        this.add(rock);
        this.addObstacle(x, y, 0.65);
    }

    // ==================== ENVIRONMENT ====================
    createEnvironment() {
        const limit = this.halfSize - 3;

        // Generate trees
        for (let i = 0; i < 120; i++) {
            const x = THREE.MathUtils.randFloat(-limit, limit);
            const y = THREE.MathUtils.randFloat(-limit, limit);

            if (this.isProtectedArea(x, y)) continue;

            this.createTree(x, y);
        }

        // Generate rocks
        for (let i = 0; i < 60; i++) {
            const x = THREE.MathUtils.randFloat(-limit, limit);
            const y = THREE.MathUtils.randFloat(-limit, limit);

            if (this.isProtectedArea(x, y)) continue;

            this.createRock(x, y);
        }
    }

    // Keep spawn area and paths unobstructed
    isProtectedArea(x, y) {
        return Math.hypot(x, y) < 5 ||
               Math.abs(x) < 2.5 ||
               Math.abs(y) < 2.5;
    }
}
