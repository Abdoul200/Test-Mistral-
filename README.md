# 🎮 Synthwave Sunset Arena - 2D Browser Fighting Game

A polished, single-player 2D fighting game built entirely with **vanilla HTML, CSS, and JavaScript** using the Canvas API. No external libraries, no build tools — just open `index.html` in your browser and fight!

---

## 🌅 **Art Direction: Synthwave Sunset Arena**

> *A neon-drenched duel under a dying sun, where warm accents clash with cool shadows.*

### Visual Concept
- **Color Palette**: Limited to 7 core colors for cohesive identity
  - Deep night blue (`#0a0e2a`) - Far background
  - Dark purple (`#1a103d`) - Mid background
  - Medium purple (`#2a1e5c`) - Close background
  - **Hero**: Neon pink (`#ff2a6d`) with orange gradient
  - **Enemy**: Electric blue (`#05d9e8`) with teal gradient
  - **VFX Hit**: Bright yellow (`#f9f002`)
  - **VFX Ability**: Vibrant purple (`#d300c5`)

- **Color Grading**: Subtle radial overlay with pink hue and vignette effect
- **Lighting**: Consistent light source with rim lighting on characters
- **Environment**: Multi-layer parallax background with city silhouette
- **Depth**: Atmospheric perspective through desaturation of distant layers

---

## 🎯 **Game Features**

### Core Gameplay
- ✅ Single-player vs AI opponent
- ✅ Smooth 60fps gameplay with delta-time based updates
- ✅ Responsive controls with mouse and keyboard
- ✅ Fair and readable AI behavior

### Character System
- ✅ **State Machine**: 10 distinct states (idle, walk, attack windup/active/recovery, hit stun, block, dash, ability cast, KO)
- ✅ **Animation Principles**: Anticipation, follow-through, squash & stretch applied to all actions
- ✅ **Visual Feedback**: Hit-stop, screen shake, particle effects
- ✅ **Procedural Animation**: Vector-drawn characters with keyframed transforms

### Combat Mechanics
- ✅ **Basic Attack**: Left mouse click, directed toward cursor
- ✅ **Block/Parry**: Right mouse click
- ✅ **3 Special Abilities** (Q, E, R): Each with unique animations, cooldowns, and VFX
  - **Q - Slash**: Linear energy slash attack
  - **E - Shockwave**: Radial area-of-effect attack
  - **R - Dash Attack**: Directional dash with damage on contact
- ✅ **Dash/Dodge**: Space or Shift key with i-frames
- ✅ **Combo System**: Hit counter with damage scaling

### Visual Effects
- ✅ **Particle System**: 4 particle types (hit sparks, dust, energy, shockwave)
- ✅ **Screen Shake**: On heavy hits and abilities
- ✅ **Hit-Stop**: Brief freeze frame on successful hits
- ✅ **Floating Damage Text**: Animated numbers with color coding
- ✅ **Health Bars**: Smooth "damage trail" animation

### AI Behavior
- ✅ **Approach**: Moves toward player at optimal range
- ✅ **Retreat**: Backs off when too close
- ✅ **Block**: Randomly blocks incoming attacks
- ✅ **Attack**: Telegraphs attacks with wind-up frames
- ✅ **Punish**: Attacks when player is vulnerable

### UI/UX
- ✅ **Main Menu**: Stylish intro with art direction description
- ✅ **Countdown**: 3-2-1 animation before fight starts
- ✅ **HUD**: Health bars, ability cooldowns, combo counter
- ✅ **Cooldown Indicators**: Radial fill animations
- ✅ **Victory/Defeat Screens**: Themed end screens

---

## 🕹️ **Controls**

| Action | Input |
|--------|-------|
| Move | WASD or Arrow Keys |
| Basic Attack | Left Mouse Click |
| Block/Parry | Right Mouse Click |
| Slash Ability | Q |
| Shockwave Ability | E |
| Dash Attack | R |
| Dash/Dodge | Space or Shift |

> **Note**: Character faces toward mouse cursor for directional attacks.

---

## 🚀 **How to Play**

### Quick Start
1. **Download** or clone this repository
2. **Open** `index.html` in any modern browser (Chrome, Firefox, Edge, Safari)
3. **Click** "FIGHT!" to begin
4. **Defeat** the AI opponent to win!

### Alternative Methods
- **GitHub Pages**: If deployed, just visit the live URL
- **Local Server**: Run `python -m http.server` and navigate to `localhost:8000`
- **VS Code**: Use the Live Server extension

---

## 📁 **Project Structure**

```
Synthwave-Sunset-Arena/
├── index.html      # Main HTML structure with canvas
├── style.css       # Complete styling with art direction
├── script.js       # All game logic and rendering
└── README.md        # This file
```

---

## 🔧 **Technical Details**

### Architecture
```
Game (Main Loop)
├── InputHandler    # Keyboard/Mouse input
├── ParticleSystem  # VFX particle management
├── UIManager       # HUD and menu rendering
├── Player          # Player character (extends Character)
└── Enemy           # AI opponent (extends Character)
    
Character (Base Class)
├── State Machine   # 10 states with transitions
├── Physics         # Movement, gravity, collision
├── Combat          # Health, damage, cooldowns
└── Rendering       # Procedural vector drawing
```

### Key Technologies
- **Canvas 2D API**: All rendering done via canvas
- **RequestAnimationFrame**: Single game loop with delta-time
- **CSS Custom Properties**: Color palette management
- **CSS Mix-Blend-Mode**: Color grading overlay
- **CSS Animations**: UI transitions and effects
- **Vanilla JS**: No dependencies, ES6 classes

### Performance
- Target: **60 FPS** on mid-range laptops
- Particle count: Capped for smooth performance
- Screen shake: Decaying intensity to prevent nausea
- Hit detection: Simple rectangle-based collision

---

## 🎨 **Animation Principles Applied**

| Principle | Implementation |
|-----------|----------------|
| **Anticipation** | 2-4 frame wind-up before attacks (squash) |
| **Follow-Through** | Recovery frames after attacks (vulnerability) |
| **Squash & Stretch** | Character distortion on impacts and jumps |
| **Hit-Stop** | 60-100ms freeze on successful hits |
| **Screen Shake** | Decaying camera shake on heavy hits |
| **Secondary Motion** | Dust particles on movement/landing |
| **Appeal** | Glowing effects, color-coded feedback |

---

## 📝 **Code Highlights**

### Art Direction in Code
```css
:root {
    --color-bg-far: #0a0e2a;
    --color-bg-mid: #1a103d;
    --color-accent-hero: #ff2a6d;
    --color-accent-enemy: #05d9e8;
    /* ... */
}
```

### State Machine
```javascript
const CharacterState = {
    IDLE: 'idle',
    WALK: 'walk',
    ATTACK_WINDUP: 'attackWindup',
    ATTACK_ACTIVE: 'attackActive',
    ATTACK_RECOVERY: 'attackRecovery',
    HIT_STUN: 'hitStun',
    BLOCK: 'block',
    DASH: 'dash',
    ABILITY_CAST: 'abilityCast',
    KO: 'ko'
};
```

### Particle System
```javascript
class ParticleSystem {
    addParticle(type, x, y, color, size) { /* ... */ }
    update(deltaTime) { /* ... */ }
    draw(ctx) { /* ... */ }
}
```

---

## 🐛 **Known Limitations**

- No sound effects (would require audio files)
- No sprite sheets (pure procedural animation)
- Simple AI (predictable patterns)
- No multiplayer support
- Basic collision detection

---

## 🔮 **Future Enhancements**

- [ ] Add sound effects and background music
- [ ] Implement sprite-based animation option
- [ ] Add more characters with different abilities
- [ ] Create multiple AI difficulty levels
- [ ] Add stage hazards and interactive elements
- [ ] Implement a scoring system
- [ ] Add local multiplayer (2 players)
- [ ] Create a stage select screen

---

## 📄 **License**

This project is open source and available for personal and educational use. Feel free to fork, modify, and learn from the code!

---

## 🙏 **Acknowledgments**

- Inspired by classic fighting games and modern indie titles
- Built with passion for game feel and visual craft
- Special thanks to the web development community

---

**Enjoy the fight!** 💥

*"The sunset awaits no warrior..."*
