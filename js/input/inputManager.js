
import { defaultBindings } from './defaultBindings.js';

export class InputManager {
    constructor() {
        this.bindings = structuredClone(defaultBindings);

        this.heldInputs = new Set();
        this.pressedInputs = new Set();
        this.releasedInputs = new Set();

        this.activeInputs = new Map();

        // Double-tap detection
        this.doubleTapWindow = 250;
        this.lastPressTimes = new Map();
        this.doublePressedInputs = new Set();

        // Tap and hold detection
        this.holdThreshold = 250;
        this.pressStartTimes = new Map();
        this.tappedInputs = new Set();

        this.enabled = true;

        // Input context
        this.inputContext = "gameplay";

        this.validContexts = new Set([
            "gameplay",
            "systemMenu",
            "gameMenu"
        ]);

        this.initializeInput();
    }

    // ==================== INPUT FORMAT ====================
    getInputCode(event, code) {
        const modifiers = [];

        if (event.ctrlKey && !code.startsWith("Control"))
            modifiers.push("Ctrl");
        if (event.altKey && !code.startsWith("Alt"))
            modifiers.push("Alt");
        if (event.shiftKey && !code.startsWith("Shift"))
            modifiers.push("Shift");
        if (event.metaKey && !code.startsWith("Meta"))
            modifiers.push("Meta");

        modifiers.push(code);

        return modifiers.join("+");
    }

    // ==================== BINDING DETECTION ====================
    isBound(inputCode) {
        return Object.values(this.bindings).some(
            inputs => inputs.includes(inputCode)
        );
    }

    // ==================== INPUT PRESS ====================
    pressInput(physicalCode, inputCode) {
        if (!this.enabled ||
            this.activeInputs.has(physicalCode)) return;

        this.activeInputs.set(physicalCode, inputCode);
        this.heldInputs.add(inputCode);
        this.pressedInputs.add(inputCode);

        // Detect double-tap
        const now = performance.now();
        this.pressStartTimes.set(physicalCode, now);
        const lastPress = this.lastPressTimes.get(inputCode);

        if (lastPress !== undefined &&
            now - lastPress <= this.doubleTapWindow) {
            this.doublePressedInputs.add(inputCode);
            this.lastPressTimes.delete(inputCode);
        } else {
            this.lastPressTimes.set(inputCode, now);
        }
    }

    // ==================== INPUT RELEASE ====================
    releaseInput(physicalCode) {
        const inputCode =
            this.activeInputs.get(physicalCode);

        if (!inputCode) return;

        // Detect a short tap
        const startTime = this.pressStartTimes.get(physicalCode);

        if (startTime !== undefined &&
            performance.now() - startTime < this.holdThreshold) {
            this.tappedInputs.add(inputCode);
        }

        this.pressStartTimes.delete(physicalCode);

        this.activeInputs.delete(physicalCode);
        this.heldInputs.delete(inputCode);
        this.releasedInputs.add(inputCode);
    }

    // ==================== KEYBOARD AND MOUSE ====================
    initializeInput() {
        window.addEventListener("keydown", event => {
            if (!this.enabled) return;

            if (event.target instanceof HTMLElement &&
                (event.target.isContentEditable ||
                event.target.closest(
                    "input, textarea, select, button, a"
                ))) return;

            const inputCode =
                this.getInputCode(event, event.code);

            if (this.isBound(inputCode)) {
                event.preventDefault();
            }

            if (event.repeat) return;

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
            const inputCode = this.getInputCode(event, code);

            if (this.isBound(inputCode)) {
                event.preventDefault();
            }

            this.pressInput(code, inputCode);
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
    isHeld(action, ignoreModifiers = false) {
        const bindings = this.bindings[action] ?? [];

        if (!ignoreModifiers) {
            return bindings.some(
                input => this.heldInputs.has(input)
            );
        }

        return bindings.some(input => {
            if (input.includes("+")) {
                return this.heldInputs.has(input);
            }

            return this.activeInputs.has(input);
        });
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

    // Check whether an action was double-pressed
    isDoublePressed(action) {
        return (this.bindings[action] ?? []).some(
            input => this.doublePressedInputs.has(input)
        );
    }

    // Check whether an action was tapped
    isTapped(action) {
        return (this.bindings[action] ?? []).some(
            input => this.tappedInputs.has(input)
        );
    }

    // Get the longest active hold duration in milliseconds
    getHeldDuration(action, ignoreModifiers = false) {
        const bindings = this.bindings[action] ?? [];
        const now = performance.now();

        let duration = 0;

        for (const [physicalCode, inputCode] of this.activeInputs) {
            const matches = bindings.some(input =>
                input === inputCode ||
                (ignoreModifiers &&
                    !input.includes("+") &&
                    input === physicalCode)
            );

            if (!matches) continue;

            const startTime = this.pressStartTimes.get(physicalCode);

            if (startTime !== undefined) {
                duration = Math.max(duration, now - startTime);
            }
        }

        return duration;
    }

    // Check whether an action has been deliberately held
    isLongHeld(action, ignoreModifiers = false) {
        return this.isHeld(action, ignoreModifiers) &&
            this.getHeldDuration(action, ignoreModifiers) >=
                this.holdThreshold;
    }

    // Configure hold sensitivity
    setHoldThreshold(milliseconds) {
        if (!Number.isFinite(milliseconds) ||
            milliseconds <= 0) return false;

        this.holdThreshold = milliseconds;

        return true;
    }

    // Configure double-tap sensitivity
    setDoubleTapWindow(milliseconds) {
        if (!Number.isFinite(milliseconds) ||
            milliseconds <= 0) return false;

        this.doubleTapWindow = milliseconds;
        this.lastPressTimes.clear();
        this.doublePressedInputs.clear();

        return true;
    }

    // ==================== KEYBINDING MANAGEMENT ====================
    getBindings(action) {
        return [...(this.bindings[action] ?? [])];
    }

    getAllBindings() {
        return structuredClone(this.bindings);
    }

    getBindingConflict(action, inputCode) {
        for (const [otherAction, inputs] of
            Object.entries(this.bindings)) {
            if (otherAction !== action &&
                inputs.includes(inputCode)) {
                return otherAction;
            }
        }

        return null;
    }

    addBinding(action, inputCode) {
        if (!Object.hasOwn(this.bindings, action) ||
            typeof inputCode !== "string" ||
            !inputCode.trim()) return false;

        if (this.getBindingConflict(action, inputCode))
            return false;

        if (this.bindings[action].includes(inputCode))
            return false;

        this.bindings[action].push(inputCode);
        this.clearInputs();

        return true;
    }

    removeBinding(action, inputCode) {
        if (!Object.hasOwn(this.bindings, action))
            return false;

        const index = this.bindings[action].indexOf(inputCode);

        if (index === -1) return false;

        this.bindings[action].splice(index, 1);
        this.clearInputs();

        return true;
    }

    replaceBinding(action, oldInput, newInput) {
        if (!Object.hasOwn(this.bindings, action) ||
            typeof newInput !== "string" ||
            !newInput.trim()) return false;

        const index = this.bindings[action].indexOf(oldInput);

        if (index === -1) return false;
        if (oldInput === newInput) return true;

        if (this.getBindingConflict(action, newInput) ||
            this.bindings[action].includes(newInput))
            return false;

        this.bindings[action][index] = newInput;
        this.clearInputs();

        return true;
    }

    // ==================== RESET KEYBINDINGS ====================
    resetBinding(action) {
        if (!Object.hasOwn(defaultBindings, action))
            return false;

        for (const input of defaultBindings[action]) {
            if (this.getBindingConflict(action, input))
                return false;
        }

        this.bindings[action] = [...defaultBindings[action]];
        this.clearInputs();

        return true;
    }

    resetAllBindings() {
        this.bindings = structuredClone(defaultBindings);
        this.clearInputs();
    }

    // ==================== INPUT CONTEXT ====================
    setInputContext(context) {
        if (!this.validContexts.has(context))
            return false;

        if (this.inputContext === context)
            return true;

        this.clearInputs();
        this.inputContext = context;

        return true;
    }

    getInputContext() {
        return this.inputContext;
    }

    isGameplayInputAllowed() {
        return this.enabled &&
            this.inputContext === "gameplay";
    }

    isMenuInputAllowed() {
        return this.enabled;
    }

    // ==================== INPUT STATE ====================    
    clearInputs() {
        this.activeInputs.clear();
        this.heldInputs.clear();
        this.pressedInputs.clear();
        this.releasedInputs.clear();

        this.lastPressTimes.clear();
        this.doublePressedInputs.clear();

        this.pressStartTimes.clear();
        this.tappedInputs.clear();
    }

    setEnabled(enabled) {
        this.enabled = enabled;

        if (!enabled) this.clearInputs();
    }

    endFrame() {
        this.pressedInputs.clear();
        this.releasedInputs.clear();
        this.doublePressedInputs.clear();
        this.tappedInputs.clear();
    }
}
