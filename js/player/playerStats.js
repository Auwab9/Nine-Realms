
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
        this.maxHealth = 100;

        // Combat attributes
        this.speed = 5;
        this.attack = 10;
        this.defense = 5;

        // Character development
        this.skillPoints = 0;
        this.attributePoints = 0;
    }

    // ==================== PROGRESSION ====================
    updateProgression() {
        while (this.xp >= this.xpRequired) {
            this.xp -= this.xpRequired;
            this.level++;

            this.xpRequired = Math.floor(
                this.xpRequired * 1.5
            );

            // Attribute growth
            this.maxHealth += 20;
            this.attack += 5;
            this.defense += 2;

            // Award development points
            this.skillPoints += 1;
            this.attributePoints += 3;

            // Restore health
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

    isAlive() {
        return this.health > 0;
    }
}
