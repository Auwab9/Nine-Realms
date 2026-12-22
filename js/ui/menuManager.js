
// ==================== MENU MANAGER ====================
export class MenuManager {
    constructor() {
        this.activeMenu = null;
        this.activeTab = null;

        this.menus = new Map();
    }

    // ==================== MENU REGISTRATION ====================
    registerMenu(menuId, element) {
        if (!menuId || !element ||
            this.menus.has(menuId)) {
            return false;
        }

        this.menus.set(menuId, element);
        element.hidden = true;

        return true;
    }

    // ==================== OPEN MENU ====================
    openMenu(menuId, tabId = null) {
        if (!this.menus.has(menuId)) return false;

        this.closeMenu();

        this.activeMenu = menuId;
        this.activeTab = menuId === "gameMenu"
            ? (tabId ?? "map")
            : null;

        this.menus.get(menuId).hidden = false;

        return true;
    }

    // ==================== CLOSE MENU ====================
    closeMenu() {
        if (this.activeMenu === null) return false;

        this.menus.get(this.activeMenu).hidden = true;

        this.activeMenu = null;
        this.activeTab = null;

        return true;
    }

    // ==================== TOGGLE MENU ====================
    toggleMenu(menuId, tabId = null) {
        if (this.activeMenu === menuId &&
            (tabId === null || this.activeTab === tabId)) {
            return this.closeMenu();
        }

        return this.openMenu(menuId, tabId);
    }

    // ==================== TAB SELECTION ====================
    selectTab(tabId) {
        if (this.activeMenu !== "gameMenu")
            return false;

        const menu = this.menus.get("gameMenu");

        const validTab = [...menu.querySelectorAll("[data-tab]")]
            .some(button => button.dataset.tab === tabId);

        if (!validTab) return false;

        this.activeTab = tabId;

        return true;
    }

    // ==================== MENU INPUT ====================
    updateInput(inputManager) {
        if (!inputManager.isMenuInputAllowed())
            return false;

        // System menu or close active menu
        if (inputManager.isPressed("systemMenu")) {
            return this.isMenuOpen()
                ? this.closeMenu()
                : this.openMenu("systemMenu");
        }

        // Toggle game menu
        if (inputManager.isPressed("gameMenu")) {
            return this.toggleMenu("gameMenu");
        }

        // Direct map access
        if (inputManager.isPressed("map")) {
            return this.toggleMenu("gameMenu", "map");
        }

        // Direct inventory access
        if (inputManager.isPressed("inventory")) {
            return this.toggleMenu("gameMenu", "inventory");
        }

        return false;
    }

    // ==================== INPUT CONTEXT SYNCHRONIZATION ====================
    syncInputContext(inputManager) {
        const context = this.activeMenu ?? "gameplay";

        return inputManager.setInputContext(context);
    }

    // ==================== MENU STATE ====================
    isMenuOpen(menuId = null) {
        return menuId === null
            ? this.activeMenu !== null
            : this.activeMenu === menuId;
    }

    getActiveMenu() {
        return this.activeMenu;
    }

    getActiveTab() {
        return this.activeTab;
    }
}
