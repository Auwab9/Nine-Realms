
import * as THREE from 'three';
import { WorldManager } from './worlds/worldManager.js';
import { EnemyManager } from './enemies/enemyManager.js';
import { PlayerManager } from './player/playerManager.js';
import { SpawnManager } from './spawn/spawnManager.js';
import { RespawnManager } from './spawn/respawnManager.js';
import { ItemDatabase } from './items/itemDatabase.js';
import { LootManager } from './loot/lootManager.js';
import { GroundLootManager } from './loot/groundLootManager.js';
import { InputManager } from './input/inputManager.js';
import { MenuManager } from './ui/menuManager.js';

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

// ==================== INPUT MANAGEMENT ====================
const inputManager = new InputManager();

// ==================== MENU MANAGEMENT ====================
const menuManager = new MenuManager();

menuManager.registerMenu(
    "systemMenu",
    document.getElementById("system-menu")
);

menuManager.registerMenu(
    "gameMenu",
    document.getElementById("game-menu")
);

// ==================== WORLD MANAGEMENT ====================
const worldManager = new WorldManager(scene);
const world = worldManager.loadWorld("starting_region");

// ==================== SPAWN MANAGEMENT ====================
const spawnManager = new SpawnManager(worldManager);
const respawnManager = new RespawnManager(spawnManager);

// ==================== ITEM MANAGEMENT ====================
const itemDatabase = new ItemDatabase();

// ==================== LOOT MANAGEMENT ====================
const lootManager = new LootManager(itemDatabase);
const groundLootManager = new GroundLootManager(
    world, itemDatabase
);

// ==================== PLAYER MANAGEMENT ====================
const playerManager = new PlayerManager(
    worldManager,
    spawnManager,
    respawnManager,
    itemDatabase,
    inputManager
);

const player = playerManager.createLocalPlayer(
    "local_player", "Player"
);

const playerStats = player.stats;

// ==================== TEMPORARY INVENTORY DEBUG ====================
window.debugInventory = () => {
    const items = player.inventory.getSlots().filter(Boolean);

    console.table(items);

    console.log(
        "Used slots:", player.inventory.getUsedSlots(),
        "/", player.inventory.capacity
    );

    console.log(
        "Total items:",
        items.reduce((total, item) => total + item.quantity, 0)
    );
};

// ==================== ENEMY MANAGEMENT ====================
const enemyManager = new EnemyManager(
    world,
    player,
    playerStats,
    (x, y) => worldManager.checkCollision(x, y),
    lootManager,
    groundLootManager,
    collected => {
        showLootStatus(
            `Automatically collected ${collected} item(s)`
        );
    }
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

// ==================== LOOT CONTROLS ====================
const autoLootToggle =
    document.getElementById("auto-loot-toggle");

const nearbyLootText =
    document.getElementById("nearby-loot");

const lootStatus =
    document.getElementById("loot-status");

let lootStatusTimer = 0;

// ==================== LOOT NOTIFICATION ====================
function showLootStatus(message) {
    lootStatus.textContent = message;
    lootStatusTimer = 3;
}

// ==================== TOGGLE LOOT MODE ====================
function toggleAutoLoot() {
    if (!playerStats.isAlive()) return;

    player.autoLoot = !player.autoLoot;

    showLootStatus(
        player.autoLoot
            ? "Automatic looting enabled"
            : "Manual looting enabled"
    );
}

autoLootToggle.addEventListener("click", () => {
    toggleAutoLoot();
    autoLootToggle.blur();
});

// ==================== MANUAL COLLECTION ====================
function collectGroundLoot(collectAll = false) {
    if (!playerStats.isAlive()) return;

    const nearby = groundLootManager.getNearbyLoot(player);

    if (nearby.length === 0) {
        showLootStatus("No collectible loot nearby");
        return;
    }

    const collected = collectAll
        ? groundLootManager.collectNearby(player)
        : groundLootManager.collectNearest(player);

    showLootStatus(
        collected > 0
            ? `Collected ${collected} item(s)`
            : "Not enough inventory space"
    );
}

// ==================== LOOT INPUT ====================
function updateLootInput() {
    if (!playerStats.isAlive()) return;
    
    if (!inputManager.isGameplayInputAllowed())
        return;

    if (inputManager.isPressed("toggleAutoLoot")) {
        toggleAutoLoot();
    }

    if (inputManager.isPressed("collectItem")) {
        collectGroundLoot();
    }

    if (inputManager.isPressed("collectAll")) {
        collectGroundLoot(true);
    }
}

// ==================== LOOT HUD UPDATE ====================
function updateLootHUD(delta) {
    autoLootToggle.textContent =
        `Auto Loot: ${player.autoLoot ? "ON" : "OFF"}`;

    autoLootToggle.setAttribute(
        "aria-pressed", String(player.autoLoot)
    );

    autoLootToggle.disabled = !playerStats.isAlive();

    const nearby = groundLootManager.getNearbyLoot(player);

    nearbyLootText.hidden = nearby.length === 0;

    if (nearby.length > 0) {
        const nearest = nearby[0];

        nearbyLootText.textContent =
            `[E] ${nearest.itemName} ×${nearest.quantity}`;
    }

    lootStatusTimer = Math.max(
        0, lootStatusTimer - delta
    );

    if (lootStatusTimer === 0) {
        lootStatus.textContent = "";
    }
}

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

    document.getElementById("inventory-used").textContent =
        player.inventory.getUsedSlots();

    document.getElementById("inventory-capacity").textContent =
        player.inventory.capacity;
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

// ==================== MENU INTERFACE ====================
const systemMenu = document.getElementById("system-menu");
const gameMenu = document.getElementById("game-menu");

const gameMenuTabTitle =
    document.getElementById("game-menu-tab-title");

const gameMenuTabButtons =
    gameMenu.querySelectorAll("[data-tab]");

// ==================== TAB DISPLAY ====================
function updateGameMenuTab() {
    const activeTab = menuManager.getActiveTab();

    for (const button of gameMenuTabButtons) {
        const selected = button.dataset.tab === activeTab;

        button.classList.toggle("active", selected);

        button.setAttribute(
            "aria-pressed", String(selected)
        );

        if (selected) {
            gameMenuTabTitle.textContent =
                button.textContent.trim();
        }
    }
}

// ==================== MENU BUTTONS ====================
function closeActiveMenu() {
    menuManager.closeMenu();
    menuManager.syncInputContext(inputManager);

    if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
    }
}

systemMenu.querySelector('[data-action="resume"]')
    .addEventListener("click", closeActiveMenu);

gameMenu.querySelector('[data-action="close"]')
    .addEventListener("click", closeActiveMenu);

for (const button of gameMenuTabButtons) {
    button.addEventListener("click", () => {
        if (menuManager.selectTab(button.dataset.tab)) {
            updateGameMenuTab();
        }
    });
}

// ==================== MENU UPDATE ====================
function updateMenus() {
    if (!playerStats.isAlive()) {
        if (menuManager.isMenuOpen()) {
            closeActiveMenu();
        }
    } else {
        const changed = menuManager.updateInput(inputManager);

        if (changed) {
            if (document.activeElement instanceof HTMLElement) {
                document.activeElement.blur();
            }

            updateGameMenuTab();
        }
    }

    menuManager.syncInputContext(inputManager);
}

// ==================== GAME LOOP ====================
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);
    
    updateMenus();

    worldManager.update(delta);

    playerManager.update(delta, enemyManager.enemies);

    updateCamera(delta);

    enemyManager.update(delta);
    playerManager.updateProgression(delta);

    updateLootInput();

    // Continuous automatic ground loot collection
    if (player.autoLoot && playerStats.isAlive()) {
        const collected = groundLootManager.collectNearby(player);

        if (collected > 0) {
            showLootStatus(`Automatically collected ${collected} item(s)`);
        }
    }

    updateHUD();
    
    updateLootHUD(delta);
    
    updateDeathScreen();

    renderer.render(scene, camera);

    inputManager.endFrame();
}

animate();
