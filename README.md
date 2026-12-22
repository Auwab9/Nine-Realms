# Nine-Realms

# Alamatis'

**CS460 — Computer Graphics | Fall 2026**

**Developer:** Auwab-Rabby Reza

## Description

Alamatis' is a browser-based, top-down action role-playing game (ARPG) developed using JavaScript, HTML, CSS, WebGL, and Three.js.

The project aims to establish the foundation for an expandable fantasy role-playing game featuring exploration, combat, character progression, equipment, skills, resource collection, and interconnected realms.

The current version introduces a playable starting region where players can explore the environment, fight enemies, collect loot, earn experience, level up, and interact with foundational gameplay systems.

This submission represents an ongoing development milestone rather than the final version of the game.

## Live Demonstration

- [Play Alamatis'](https://auwab9.github.io/Nine-Realms/)
- [GitHub Repository](https://github.com/Auwab9/Nine-Realms/)

## Installation

The game can be played directly through GitHub Pages without installing additional software.

To run the project locally:

1. Clone or download the Nine-Realms repository.
2. Open the project folder in Visual Studio Code.
3. Install the Live Server extension if necessary.
4. Open `index.html` using Live Server.
5. Play the game in a modern browser with WebGL support.

Three.js version 0.180.0 is loaded through a CDN, so an internet connection is required.

## Usage

The player begins in a procedurally populated starting region containing trees, rocks, pathways, and hostile slimes.

Players can explore the environment, defeat enemies, collect items, and improve their character through experience and level progression.

### Controls

| Input | Action |
|---|---|
| W, A, S, D / Arrow Keys | Movement |
| Hold Shift | Sprint |
| Double-tap Shift | Toggle auto-run |
| Double-tap and hold a movement key | Quick sprint |
| Ctrl | Toggle crouching |
| Left Mouse Button / K / F / Space | Attack |
| E | Collect nearest item |
| Shift + E | Toggle automatic looting |
| Shift + I | Collect all nearby items |
| Esc | Open System Menu or close active menu |
| Tab | Toggle Game Menu |
| M | Open or toggle Map tab |
| I | Open or toggle Inventory tab |

Additional controls for item usage, dropping items, and reloading have been reserved for future gameplay functionality.

## Implemented Features

### World and Exploration

- Top-down environment rendered using Three.js.
- Currently randomized placement of trees and rocks.
- Terrain, crossroads, and a protected starting zone.
- World boundaries and environmental collision detection.
- Collision-aware movement and surface sliding.
- Smooth player-following camera.

### Player Movement

- Eight-directional keyboard movement.
- Normalized diagonal movement.
- Directional character rotation.
- Sprinting and quick sprinting.
- Automatic movement based on player facing.
- Crouching with reduced movement speed.
- Input detection supporting press, hold, tap, and double-tap events.

### Combat and Enemies

- Directional melee attacks.
- Attack range and angular hit detection.
- Attack cooldowns.
- Animated slash effects.
- Enemy management and slime enemies.
- Enemy collision resistance.
- Health, attack, and defense statistics.

### Character Progression

- Experience points and leveling.
- Gold rewards.
- Increasing character attributes.
- Skill and attribute point foundations.
- Health restoration upon leveling up.

### Items, Inventory, and Loot

- Centralized item database.
- Weapons, armor, accessories, consumables, and materials.
- Slot-based inventory with stackable items.
- Inventory capacity management.
- Internal equipment and stat bonus systems.
- Ground loot visualization.
- Enemy loot tables.
- Manual and automatic loot collection.

### Death and Respawning

- Player death detection.
- Death screen interface.
- Respawn countdown.
- Manual and automatic respawn options.
- Spawn point and respawn management systems.

### User Interface

- Player statistics HUD.
- Health, experience, gold, and inventory indicators.
- Loot notifications and nearby item indicators.
- System Menu and Game Menu foundations.
- Keyboard shortcuts and clickable menu navigation.
- Responsive menu layouts.
- Input contexts that restrict manual gameplay controls while menus are open.

The individual Game Menu tabs and advanced settings interfaces remain under development.

## Graphics Rendering

The project incorporates several computer graphics concepts through Three.js and WebGL.

### Geometric Modeling

The environment, player, enemies, and visual effects are constructed using geometric primitives such as planes, circles, and ring segments.

These primitives are combined to represent more complex objects, including trees, rocks, characters, and attack effects.

### Geometric Transformations

Translation, rotation, and scaling are used throughout the project to position objects, represent character direction, vary environmental objects, and update movement.

### Scene Graph and Hierarchical Modeling

Three.js groups organize related graphical objects into hierarchical structures. Character bodies, direction indicators, attack effects, and environmental components can therefore be transformed together.

### Orthographic Projection

An orthographic camera provides a consistent top-down perspective without perspective-based changes in object size.

The camera follows the player smoothly and updates its projection when the browser window is resized.

### Animation and Interpolation

The game uses a continuous animation loop with delta-time-based updates.

Linear interpolation and exponential smoothing are used for camera movement, while timed updates control movement, combat effects, and gameplay interactions.

### Materials and Transparency

Colored mesh materials distinguish environmental objects, characters, and enemies.

Transparency and changing opacity are used to create temporary melee attack effects. HTML and CSS overlays provide additional interface elements.

### Procedural Environment Generation

Randomized coordinates and transformations generate environmental variation while protecting the starting area and major pathways from obstruction.

### Collision Detection

Distance-based collision checks, world boundaries, movement resistance, and surface sliding connect the graphical environment with gameplay interactions.

## Visuals

The current graphical presentation uses a stylized, top-down environment composed of geometric shapes.

The playable demonstration showcases environmental exploration, character movement, enemy interactions, combat effects, loot collection, and the user interface.

## Project Architecture

The project follows a modular architecture that separates rendering, gameplay, input handling, and user interface responsibilities.

| Directory | Responsibility |
|---|---|
| `css/` | Interface styling |
| `js/player/` | Player entities, movement, and statistics |
| `js/enemies/` | Enemy entities and management |
| `js/combat/` | Combat system foundations |
| `js/worlds/` | World and environment management |
| `js/input/` | Input detection and keybindings |
| `js/inventory/` | Inventory and equipment systems |
| `js/items/` | Item definitions and database |
| `js/loot/` | Loot tables and ground loot management |
| `js/spawn/` | Spawn and respawn management |
| `js/ui/` | Menu management |
| `assets/` | Reserved directories for future game assets |

This separation is intended to support continued development and expansion without requiring the entire game to be rewritten.

## Future Improvements

- Expanded realms, regions, and environments.
- Additional enemies, bosses, and non-player characters.
- Improved character models, textures, and animations.
- Advanced combat, dodging, blocking, and parrying.
- Character classes, abilities, and skill trees.
- Interactive inventory and equipment interfaces.
- Quests, objectives, and world maps.
- Configurable controls and interface opacity.
- Audio, music, and graphical settings.
- Improved lighting and visual effects.
- Gamepad and mobile input support.
- Persistent character progression.
- Multiplayer functionality.

## Known Limitations and Troubleshooting

The current version is an early playable prototype.

- Several menus contain placeholder content.
- Equipment and inventory functionality is primarily implemented internally rather than through a complete graphical interface.
- The System Menu does not yet pause world simulation in Solo Mode.
- Advanced combat mechanics and multiplayer functionality are not yet implemented.
- Keyboard and mouse are the currently supported gameplay input methods.
- Refreshing the page resets the current gameplay session.

If the game does not load, verify that WebGL is supported, the internet connection is active, and the project is being served through GitHub Pages or a local HTTP server.

The inventory can also be inspected for development purposes by entering `debugInventory()` in the browser developer console.

## Author and Acknowledgements

**Auwab-Rabby Reza** — Project development, game design, programming, and implementation.

Special thanks to Yaman for discussions and ideas during the project's development and conceptual planning.

### Technologies and Resources

- [Three.js](https://threejs.org/) — JavaScript graphics library used for rendering, geometry, transformations, scene management, and camera functionality.
- [Three.js Documentation](https://threejs.org/docs/) — Graphics library reference.
- HTML, CSS, JavaScript, and WebGL — Core browser technologies.
- GitHub and GitHub Pages — Source code hosting and deployment.
- AI AntiGravity/OpenAi — AI-assisted development, including architectural planning, code generation, debugging, implementation guidance, and documentation.

The project's gameplay design draws inspiration from fantasy role-playing, action role-playing, and massively multiplayer online role-playing games. These inspirations guide the project's conceptual direction.

## License

The repository includes the Apache License 2.0 that is given by default in Github. See the `LICENSE` file for details.

## Development Status

This version was prepared for the Fall 2026 CS460 final project submission. Development is intended to continue beyond the course submission.