import * as THREE from 'three';


// ==================== SCENE ====================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x182820);

// ==================== CAMERA ====================
const viewSize = 20;
const aspect = window.innerWidth / window.innerHeight;

const camera = new THREE.OrthographicCamera(
    -viewSize * aspect / 2,
     viewSize * aspect / 2,
     viewSize / 2,
    -viewSize / 2,
     0.1,
     100
);

camera.position.set(0, 0, 20);
camera.lookAt(0, 0, 0);

// ==================== RENDERER ====================
const renderer = new THREE.WebGLRenderer({ antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

document.getElementById("game-container")
    .appendChild(renderer.domElement);

// ==================== WORLD ====================
const world = new THREE.Group();
scene.add(world);

// Grass terrain
const terrain = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 100),
    new THREE.MeshBasicMaterial({ color: 0x426b35 })
);

world.add(terrain);

// Temporary terrain grid
const grid = new THREE.GridHelper(100, 100, 0x304e29, 0x385c30);
grid.rotation.x = Math.PI / 2;
grid.position.z = 0.01;
world.add(grid);

// ==================== TERRAIN VARIATION ====================
function createPath(x, y, width, height) {
    const path = new THREE.Mesh(
        new THREE.PlaneGeometry(width, height),
        new THREE.MeshBasicMaterial({ color: 0x9c8054 })
    );

    path.position.set(x, y, 0.02);
    world.add(path);
}

// Main crossroads
createPath(0, 0, 3, 100);
createPath(0, 0, 100, 3);

// Starting area
const clearing = new THREE.Mesh(
    new THREE.CircleGeometry(4, 48),
    new THREE.MeshBasicMaterial({ color: 0xb49a70 })
);

clearing.position.set(0, 0, 0.03);
world.add(clearing);

// Hide the temporary grid
grid.visible = false;

// ==================== ENVIRONMENT ====================
const obstacles = [];

// Create a tree
function createTree(x, y) {
    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CircleGeometry(0.25, 12),
        new THREE.MeshBasicMaterial({ color: 0x654321 })
    );

    const leaves = new THREE.Mesh(
        new THREE.CircleGeometry(0.9, 24),
        new THREE.MeshBasicMaterial({ color: 0x20552b })
    );

    const canopy = new THREE.Mesh(
        new THREE.CircleGeometry(0.65, 24),
        new THREE.MeshBasicMaterial({ color: 0x347a36 })
    );

    trunk.position.z = 0.01;
    leaves.position.z = 0.02;
    canopy.position.set(-0.15, 0.2, 0.03);

    tree.add(trunk, leaves, canopy);
    tree.position.set(x, y, 0.05);

    world.add(tree);

    obstacles.push({ x, y, radius: 0.8 });
}

// Create a rock
function createRock(x, y) {
    const rock = new THREE.Mesh(
        new THREE.CircleGeometry(0.5, 7),
        new THREE.MeshBasicMaterial({ color: 0x858b91 })
    );

    rock.position.set(x, y, 0.05);
    rock.scale.set(1.3, 0.8, 1);
    rock.rotation.z = Math.random() * Math.PI;

    world.add(rock);

    obstacles.push({ x, y, radius: 0.65 });
}

// Generate environmental objects
for (let i = 0; i < 120; i++) {
    const x = THREE.MathUtils.randFloat(-47, 47);
    const y = THREE.MathUtils.randFloat(-47, 47);

    // Keep the player's starting area clear
    if (Math.hypot(x, y) < 5 ||
    Math.abs(x) < 2.5 ||
    Math.abs(y) < 2.5) continue;

    createTree(x, y);
}

for (let i = 0; i < 60; i++) {
    const x = THREE.MathUtils.randFloat(-47, 47);
    const y = THREE.MathUtils.randFloat(-47, 47);

    if (Math.hypot(x, y) < 5 ||
    Math.abs(x) < 2.5 ||
    Math.abs(y) < 2.5) continue;

    createRock(x, y);
}

// ==================== PLAYER ====================
const player = new THREE.Group();

// Character body
const playerBody = new THREE.Mesh(
    new THREE.CircleGeometry(0.4, 32),
    new THREE.MeshBasicMaterial({ color: 0x4682b4 })
);

player.add(playerBody);

// Direction indicator
const playerDirection = new THREE.Mesh(
    new THREE.CircleGeometry(0.13, 16),
    new THREE.MeshBasicMaterial({ color: 0xffd700 })
);

playerDirection.position.set(0, 0.28, 0.01);
player.add(playerDirection);

// Starting position
player.position.set(0, 0, 0.1);
world.add(player);

// Player attributes
const playerStats = {
    level: 1,
    health: 100,
    maxHealth: 100,
    xp: 0,
    xpRequired: 100,
    gold: 0,
    speed: 5,
    attack: 10,
    defense: 5
};

// ==================== KEYBOARD INPUT ====================
const keys = {};

window.addEventListener("keydown", (event) => {
    keys[event.code] = true;

    if (["ArrowUp", "ArrowDown", "ArrowLeft",
         "ArrowRight", "Space"].includes(event.code)) {
        event.preventDefault();
    }
});

window.addEventListener("keyup", (event) => {
    keys[event.code] = false;
});

// Prevent movement from getting stuck
window.addEventListener("blur", () => {
    Object.keys(keys).forEach(key => keys[key] = false);
});

// ==================== PLAYER MOVEMENT ====================
const movement = new THREE.Vector2();
const clock = new THREE.Clock();

function updatePlayer(delta) {
    movement.set(0, 0);

    if (keys["KeyW"] || keys["ArrowUp"])
        movement.y += 1;

    if (keys["KeyS"] || keys["ArrowDown"])
        movement.y -= 1;

    if (keys["KeyA"] || keys["ArrowLeft"])
        movement.x -= 1;

    if (keys["KeyD"] || keys["ArrowRight"])
        movement.x += 1;

    if (movement.lengthSq() > 0) {
        movement.normalize();
        
        // Calculate proposed position
        const nextX = player.position.x +
            movement.x * playerStats.speed * delta;

        const nextY = player.position.y +
            movement.y * playerStats.speed * delta;

        // Horizontal collision detection
        if (!checkCollision(nextX, player.position.y)) {
            player.position.x = nextX;
        }

        // Vertical collision detection
        if (!checkCollision(player.position.x, nextY)) {
            player.position.y = nextY;
        }

        // Rotate toward movement direction
        player.rotation.z =
            Math.atan2(movement.y, movement.x) - Math.PI / 2;
    }

    // Keep player within world boundaries
    player.position.x = THREE.MathUtils.clamp(
        player.position.x, -49.5, 49.5
    );

    player.position.y = THREE.MathUtils.clamp(
        player.position.y, -49.5, 49.5
    );
}

// ==================== CAMERA TRACKING ====================
const cameraSmoothness = 8;

function updateCamera(delta) {
    const smooth = 1 - Math.exp(-cameraSmoothness * delta);

    camera.position.x = THREE.MathUtils.lerp(
        camera.position.x,
        player.position.x,
        smooth
    );

    camera.position.y = THREE.MathUtils.lerp(
        camera.position.y,
        player.position.y,
        smooth
    );
}

// ==================== WINDOW RESIZE ====================
window.addEventListener("resize", () => {
    const aspect = window.innerWidth / window.innerHeight;

    camera.left = -viewSize * aspect / 2;
    camera.right = viewSize * aspect / 2;
    camera.top = viewSize / 2;
    camera.bottom = -viewSize / 2;

    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// ==================== COLLISION DETECTION ====================
const playerRadius = 0.4;

function checkCollision(x, y) {
    for (const obstacle of obstacles) {
        const distance = Math.hypot(
            x - obstacle.x,
            y - obstacle.y
        );

        if (distance < playerRadius + obstacle.radius) {
            return true;
        }
    }

    return false;
}

// ==================== GAME LOOP ====================
function animate() {
    requestAnimationFrame(animate);

    // Calculate elapsed time between frames
    const delta = Math.min(clock.getDelta(), 0.05);

    // Update gameplay
    updatePlayer(delta);
    updateCamera(delta);

    // Render the scene
    renderer.render(scene, camera);
}

animate();

 