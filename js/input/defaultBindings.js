
// ==================== DEFAULT KEYBINDINGS ====================
export const defaultBindings = {
    // Movement
    moveForward: ["KeyW", "ArrowUp"],
    moveBackward: ["KeyS", "ArrowDown"],
    moveLeft: ["KeyA", "ArrowLeft"],
    moveRight: ["KeyD", "ArrowRight"],
    sprint: ["ShiftLeft", "ShiftRight"],
    crouch: ["ControlLeft", "ControlRight"],
    
    // Menus
    systemMenu: ["Escape"],
    gameMenu: ["Tab"],
    map: ["KeyM"],
    inventory: ["KeyI"],

    // Looting
    collectItem: ["KeyE"],
    toggleAutoLoot: ["Shift+KeyE"],
    collectAll: ["Shift+KeyI"],
    dropItem: ["KeyQ"],

    // Combat and usage
    attack: ["Mouse0", "KeyK", "KeyF", "Space"],
    use: ["Mouse2"],
    reload: ["KeyR"]
};
