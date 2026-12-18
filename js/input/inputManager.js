
import { defaultBindings } from './defaultBindings.js';

export class InputManager {
    constructor() {
        this.bindings = structuredClone(defaultBindings);

        this.heldInputs = new Set();
        this.pressedInputs = new Set();
        this.releasedInputs = new Set();

        this.activeInputs = new Map();

        this.enabled = true;

        this.initializeInput();
    }

    // ==================== INPUT FORMAT ====================
    getInputCode(event, code) {
        const modifiers = [];

        if (event.ctrlKey) modifiers.push("Ctrl");
        if (event.altKey) modifiers.push("Alt");
        if (event.shiftKey) modifiers.push("Shift");
        if (event.metaKey) modifiers.push("Meta");

        modifiers.push(code);

        return modifiers.join("+");
    }

    // ==================== INPUT PRESS ====================
    pressInput(physicalCode, inputCode) {
        if (!this.enabled ||
            this.activeInputs.has(physicalCode)) return;

        this.activeInputs.set(physicalCode, inputCode);
        this.heldInputs.add(inputCode);
        this.pressedInputs.add(inputCode);
    }

    // ==================== INPUT RELEASE ====================
    releaseInput(physicalCode) {
        const inputCode =
            this.activeInputs.get(physicalCode);

        if (!inputCode) return;

        this.activeInputs.delete(physicalCode);
        this.heldInputs.delete(inputCode);
        this.releasedInputs.add(inputCode);
    }

    // ==================== KEYBOARD AND MOUSE ====================
    initializeInput() {
        window.addEventListener("keydown", event => {
            if (!this.enabled || event.repeat) return;

            if (event.target instanceof HTMLElement &&
                (event.target.isContentEditable ||
                 ["INPUT", "TEXTAREA", "SELECT"]
                    .includes(event.target.tagName))) return;

            const inputCode =
                this.getInputCode(event, event.code);

            this.pressInput(event.code, inputCode);
        });

        window.addEventListener("keyup", event => {
            this.releaseInput(event.code);
        });

        window.addEventListener("mousedown", event => {
            if (!this.enabled ||
                !(event.target instanceof HTMLCanvasElement))
                return;

            const code = `Mouse${event.button}`;

            this.pressInput(
                code, this.getInputCode(event, code)
            );
        });

        window.addEventListener("mouseup", event => {
            this.releaseInput(`Mouse${event.button}`);
        });

        window.addEventListener("contextmenu", event => {
            if (this.enabled &&
                event.target instanceof HTMLCanvasElement) {
                event.preventDefault();
            }
        });

        window.addEventListener("blur", () => {
            this.clearInputs();
        });
    }

    // ==================== ACTION CHECKS ====================
    isHeld(action) {
        return (this.bindings[action] ?? []).some(
            input => this.heldInputs.has(input)
        );
    }

    isPressed(action) {
        return (this.bindings[action] ?? []).some(
            input => this.pressedInputs.has(input)
        );
    }

    isReleased(action) {
        return (this.bindings[action] ?? []).some(
            input => this.releasedInputs.has(input)
        );
    }

    // ==================== INPUT STATE ====================
    clearInputs() {
        this.activeInputs.clear();
        this.heldInputs.clear();
        this.pressedInputs.clear();
        this.releasedInputs.clear();
    }

    setEnabled(enabled) {
        this.enabled = enabled;

        if (!enabled) this.clearInputs();
    }

    endFrame() {
        this.pressedInputs.clear();
        this.releasedInputs.clear();
    }
}
