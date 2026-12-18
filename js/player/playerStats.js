
// ==================== PLAYER STATISTICS ====================
export class PlayerStats {
    constructor() {
        // Progression
        this.level = 1;
        this.xp = 0;
        this.xpRequired = 100;
        this.gold = 0;

        // Health
        this.health = 100;
        this.baseMaxHealth = 100;

        // Base combat attributes
        this.baseSpeed = 5;
        this.baseAttack = 10;
        this.baseDefense = 5;

        // Character development
        this.skillPoints = 0;
        this.attributePoints = 0;

        // Equipment reference
        this.equipment = null;
    }

    // ==================== EQUIPMENT BONUSES ====================
    setEquipment(equipment) {
        this.equipment = equipment;
        this.clampHealth();
    }

    getEquipmentBonus(stat) {
        if (!this.equipment) return 0;

        return this.equipment.getStatBonuses()[stat] ?? 0;
    }

    // ==================== EFFECTIVE STATISTICS ====================
    get maxHealth() {
        return this.baseMaxHealth +
            this.getEquipmentBonus("maxHealth");
    }

    get speed() {
        return this.baseSpeed +
            this.getEquipmentBonus("speed");
    }

    get attack() {
        return this.baseAttack +
            this.getEquipmentBonus("attack");
    }

    get defense() {
        return this.baseDefense +
            this.getEquipmentBonus("defense");
    }

    // ==================== PROGRESSION ====================
    updateProgression() {
        while (this.xp >= this.xpRequired) {
            this.xp -= this.xpRequired;
            this.level++;

            this.xpRequired = Math.floor(
                this.xpRequired * 1.5
            );

            // Permanent base attribute growth
            this.baseMaxHealth += 20;
            this.baseAttack += 5;
            this.baseDefense += 2;

            // Award development points
            this.skillPoints += 1;
            this.attributePoints += 3;

            // Full health recovery upon leveling up
            this.health = this.maxHealth;
        }
    }

    // ==================== HEALTH MANAGEMENT ====================
    heal(amount) {
        this.health = Math.min(
            this.maxHealth,
            this.health + amount
        );
    }

    takeDamage(amount) {
        const damage = Math.max(1, amount - this.defense);

        this.health = Math.max(0, this.health - damage);

        return damage;
    }

    restoreHealth() {
        this.health = this.maxHealth;
    }

    clampHealth() {
        this.health = Math.max(
            0, Math.min(this.health, this.maxHealth)
        );
    }

    isAlive() {
        return this.health > 0;
    }
}
