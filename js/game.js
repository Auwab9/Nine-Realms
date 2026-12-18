
import * as THREE from 'three';
import { WorldManager } from './worlds/worldManager.js';
import { EnemyManager } from './enemies/enemyManager.js';
import { PlayerManager } from './player/playerManager.js';
import { SpawnManager } from './spawn/spawnManager.js';
import { RespawnManager } from './spawn/respawnManager.js';
import { ItemDatabase } from './items/itemDatabase.js';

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
     0.1, 100
);

camera.position.set(0, 0, 20);
camera.lookAt(0, 0, 0);

// ==================== RENDERER ====================
const renderer = new THREE.WebGLRenderer({ antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

document.getElementById("game-container")
    .appendChild(renderer.domElement);

// ==================== WORLD MANAGEMENT ====================
const worldManager = new WorldManager(scene);
const world = worldManager.loadWorld("starting_region");

// ==================== SPAWN MANAGEMENT ====================
const spawnManager = new SpawnManager(worldManager);
const respawnManager = new RespawnManager(spawnManager);

// ==================== ITEM MANAGEMENT ====================
const itemDatabase = new ItemDatabase();


// ==================== PLAYER MANAGEMENT ====================
const playerManager = new PlayerManager(
    worldManager,
    spawnManager,
    respawnManager,
    itemDatabase
);


const player = playerManager.createLocalPlayer(
    "local_player", "Player"
);

const playerStats = player.stats;

// ==================== ENEMY MANAGEMENT ====================
const enemyManager = new EnemyManager(
    world,
    player,
    playerStats,
    (x, y) => worldManager.checkCollision(x, y)
);

enemyManager.spawnEnemies();

// ==================== CAMERA TRACKING ====================
const cameraSmoothness = 8;

function updateCamera(delta) {
    const smooth = 1 - Math.exp(-cameraSmoothness * delta);

    camera.position.x = THREE.MathUtils.lerp(
        camera.position.x, player.position.x, smooth
    );

    camera.position.y = THREE.MathUtils.lerp(
        camera.position.y, player.position.y, smooth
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

// ==================== HUD UPDATE ====================
function updateHUD() {
    document.getElementById("level").textContent =
        playerStats.level;

    document.getElementById("health").textContent =
        Math.ceil(playerStats.health);

    document.getElementById("maxHealth").textContent =
        playerStats.maxHealth;

    document.getElementById("xp").textContent =
        playerStats.xp;

    document.getElementById("xpRequired").textContent =
        playerStats.xpRequired;

    document.getElementById("gold").textContent =
        playerStats.gold;
}

// ==================== DEATH SCREEN ====================
const deathScreen = document.getElementById("death-screen");
const respawnStatus = document.getElementById("respawn-status");
const respawnLocation = document.getElementById("respawn-location");
const autoRespawnToggle = document.getElementById("auto-respawn");
const respawnButton = document.getElementById("respawn-button");

// Synchronize automatic respawn preference
autoRespawnToggle.checked = player.autoRespawn;

autoRespawnToggle.addEventListener("change", () => {
    player.autoRespawn = autoRespawnToggle.checked;
});

// Manual respawn request
respawnButton.addEventListener("click", () => {
    respawnManager.requestRespawn(player);
    updateDeathScreen();
});

// Update death screen
function updateDeathScreen() {
    const isDead = !playerStats.isAlive();

    deathScreen.hidden = !isDead;

    if (!isDead) return;

    const remaining = Math.max(
        0,
        respawnManager.respawnDelay -
        player.respawnTimer
    );

    let spawn = respawnManager.resolveSpawn(player);

    // Cross-world respawning is not supported yet
    if (spawn && spawn.worldId !== player.worldId) {
        spawn = spawnManager.getRegionalSpawn(
            player.worldId, player
        );
    }

    respawnLocation.textContent =
        spawn ? spawn.name : "Unavailable";

    if (remaining > 0) {
        respawnStatus.textContent =
            `Respawn available in ${Math.ceil(remaining)} seconds`;
    } else if (!spawn) {
        respawnStatus.textContent =
            "Waiting for a valid respawn location";
    } else {
        respawnStatus.textContent =
            player.autoRespawn
                ? "Respawning..."
                : "Respawn available";
    }

    respawnButton.disabled =
        remaining > 0 || !spawn;
}

// ==================== GAME LOOP ====================
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    worldManager.update(delta);

    playerManager.update(delta, enemyManager.enemies);

    updateCamera(delta);

    enemyManager.update(delta);
    playerManager.updateProgression(delta);

    updateHUD();
    
    updateDeathScreen();

    renderer.render(scene, camera);
}

animate();
