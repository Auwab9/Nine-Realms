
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
        this.activeTab = tabId;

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
