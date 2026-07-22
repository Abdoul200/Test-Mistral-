/**
 * ============================================
 * SYNTHWAVE SUNSET ARENA - 2D BROWSER FIGHTING GAME
 * ============================================
 * Art Direction: Synthwave Sunset Arena
 * - Neon-drenched duel under a dying sun
 * - Warm accents (pink/red) for impact/damage
 * - Cool tones (blue/purple) for environment
 * - Procedural vector animation via Canvas 2D API
 * - No external dependencies - vanilla JS only
 * ============================================
 */

// ============================================
// CONFIGURATION
// ============================================
const CONFIG = {
    // Canvas settings
    canvasWidth: 1024,
    canvasHeight: 576,
    
    // Game settings
    targetFPS: 60,
    gravity: 0.8,
    friction: 0.85,
    
    // Character settings
    playerSpeed: 5,
    enemySpeed: 4,
    dashSpeed: 12,
    dashDuration: 15, // frames
    
    // Combat settings
    attackCooldown: 300, // ms
    abilityCooldown: 1000, // ms
    hitStopDuration: 80, // ms
    
    // Colors (matching CSS palette)
    colors: {
        bgFar: '#0a0e2a',
        bgMid: '#1a103d',
        bgClose: '#2a1e5c',
        hero: '#ff2a6d',
        enemy: '#05d9e8',
        vfxHit: '#f9f002',
        vfxAbility: '#d300c5',
        white: '#ffffff'
    }
};

// ============================================
// GAME STATE
// ============================================
const GameState = {
    MENU: 'menu',
    COUNTDOWN: 'countdown',
    PLAYING: 'playing',
    VICTORY: 'victory',
    DEFEAT: 'defeat'
};

// ============================================
// CHARACTER STATES
// ============================================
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

// ============================================
// ABILITY TYPES
// ============================================
const AbilityType = {
    SLASH: 'slash',
    SHOCKWAVE: 'shockwave',
    DASH_ATTACK: 'dashAttack'
};

// ============================================
// PARTICLE TYPES
// ============================================
const ParticleType = {
    HIT_SPARK: 'hitSpark',
    DUST: 'dust',
    ENERGY: 'energy',
    SHOCKWAVE: 'shockwave'
};

// ============================================
// MAIN GAME CLASS
// ============================================
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Set canvas size
        this.canvas.width = CONFIG.canvasWidth;
        this.canvas.height = CONFIG.canvasHeight;
        
        // Game state
        this.state = GameState.MENU;
        this.lastTime = 0;
        this.deltaTime = 0;
        this.frameCount = 0;
        
        // Game objects
        this.player = null;
        this.enemy = null;
        this.particleSystem = null;
        this.uiManager = null;
        this.inputHandler = null;
        
        // Camera
        this.camera = { x: 0, y: 0, shake: 0, shakeIntensity: 0 };
        
        // Countdown
        this.countdown = 3;
        this.countdownTimer = 0;
        
        // Parallax background
        this.bgLayers = [
            { speed: 0.1, y: 0 },
            { speed: 0.3, y: 0 },
            { speed: 0.5, y: 0 }
        ];
        
        // Initialize
        this.init();
    }
    
    init() {
        // Create game objects
        this.particleSystem = new ParticleSystem(this);
        this.inputHandler = new InputHandler(this);
        this.uiManager = new UIManager(this);
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Start game loop
        this.gameLoop(0);
    }
    
    setupEventListeners() {
        // Menu buttons
        document.getElementById('startButton').addEventListener('click', () => {
            this.startGame();
        });
        
        document.getElementById('restartButton').addEventListener('click', () => {
            this.resetGame();
        });
        
        document.getElementById('restartButton2').addEventListener('click', () => {
            this.resetGame();
        });
        
        // Window resize
        window.addEventListener('resize', () => this.handleResize());
    }
    
    handleResize() {
        // Keep canvas at fixed size for now
        // Could add responsive scaling here
    }
    
    startGame() {
        // Hide menu
        document.getElementById('mainMenu').classList.add('hidden');
        
        // Create characters
        this.player = new Player(this, 200, 300, 50, 100);
        this.enemy = new Enemy(this, 700, 300, 50, 100);
        
        // Reset UI
        this.uiManager.reset();
        
        // Start countdown
        this.state = GameState.COUNTDOWN;
        this.countdown = 3;
        document.getElementById('countdown').classList.remove('hidden');
        document.getElementById('hud').classList.remove('hidden');
    }
    
    resetGame() {
        // Hide victory/defeat screens
        document.getElementById('victoryScreen').classList.add('hidden');
        document.getElementById('defeatScreen').classList.add('hidden');
        
        // Reset characters
        if (this.player) {
            this.player.health = this.player.maxHealth;
            this.player.state = CharacterState.IDLE;
            this.player.x = 200;
            this.player.y = 300;
            this.player.vx = 0;
            this.player.vy = 0;
        }
        
        if (this.enemy) {
            this.enemy.health = this.enemy.maxHealth;
            this.enemy.state = CharacterState.IDLE;
            this.enemy.x = 700;
            this.enemy.y = 300;
            this.enemy.vx = 0;
            this.enemy.vy = 0;
        }
        
        // Reset UI
        this.uiManager.reset();
        
        // Start countdown
        this.state = GameState.COUNTDOWN;
        this.countdown = 3;
        document.getElementById('countdown').classList.remove('hidden');
    }
    
    gameLoop(timestamp) {
        // Calculate delta time
        this.deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;
        
        // Cap delta time to prevent spiral of death
        if (this.deltaTime > 1000) this.deltaTime = 16;
        
        // Update
        this.update(this.deltaTime);
        
        // Render
        this.render();
        
        // Continue loop
        requestAnimationFrame((t) => this.gameLoop(t));
    }
    
    update(deltaTime) {
        this.frameCount++;
        
        // Update camera shake
        if (this.camera.shake > 0) {
            this.camera.shake -= 0.5;
            this.camera.shakeIntensity *= 0.9;
        }
        
        // Update parallax background
        this.bgLayers.forEach(layer => {
            layer.y += 0.1 * layer.speed;
            if (layer.y >= CONFIG.canvasHeight) {
                layer.y = 0;
            }
        });
        
        // State-specific updates
        switch (this.state) {
            case GameState.COUNTDOWN:
                this.updateCountdown(deltaTime);
                break;
            case GameState.PLAYING:
                this.updatePlaying(deltaTime);
                break;
        }
        
        // Update UI
        this.uiManager.update(deltaTime);
    }
    
    updateCountdown(deltaTime) {
        this.countdownTimer += deltaTime;
        
        if (this.countdownTimer > 1000) {
            this.countdownTimer = 0;
            this.countdown--;
            
            const countdownEl = document.getElementById('countdownValue');
            countdownEl.textContent = this.countdown;
            
            // Play sound effect (visual pulse)
            this.addCameraShake(5, 2);
            
            if (this.countdown <= 0) {
                this.state = GameState.PLAYING;
                document.getElementById('countdown').classList.add('hidden');
                
                // Start intro animation
                if (this.player) this.player.state = CharacterState.IDLE;
                if (this.enemy) this.enemy.state = CharacterState.IDLE;
            }
        }
    }
    
    updatePlaying(deltaTime) {
        // Update characters
        if (this.player) this.player.update(deltaTime);
        if (this.enemy) this.enemy.update(deltaTime);
        
        // Update particles
        if (this.particleSystem) this.particleSystem.update(deltaTime);
        
        // Check for victory/defeat
        if (this.player && this.player.health <= 0) {
            this.state = GameState.DEFEAT;
            document.getElementById('defeatScreen').classList.remove('hidden');
            document.getElementById('hud').classList.add('hidden');
        } else if (this.enemy && this.enemy.health <= 0) {
            this.state = GameState.VICTORY;
            document.getElementById('victoryScreen').classList.remove('hidden');
            document.getElementById('hud').classList.add('hidden');
        }
    }
    
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Apply camera shake
        const shakeX = Math.sin(this.frameCount * 0.2) * this.camera.shakeIntensity;
        const shakeY = Math.cos(this.frameCount * 0.3) * this.camera.shakeIntensity;
        
        // Draw parallax background
        this.drawParallaxBackground();
        
        // Save context for camera shake
        this.ctx.save();
        this.ctx.translate(shakeX, shakeY);
        
        // Draw characters
        if (this.player) this.player.draw(this.ctx);
        if (this.enemy) this.enemy.draw(this.ctx);
        
        // Draw particles
        if (this.particleSystem) this.particleSystem.draw(this.ctx);
        
        // Restore context
        this.ctx.restore();
    }
    
    drawParallaxBackground() {
        // Far background (stars)
        this.ctx.fillStyle = CONFIG.colors.bgFar;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw some stars
        this.ctx.fillStyle = CONFIG.colors.white;
        for (let i = 0; i < 100; i++) {
            const x = (i * 17) % this.canvas.width;
            const y = this.bgLayers[0].y + (i * 13) % this.canvas.height;
            const size = Math.random() < 0.1 ? 2 : 1;
            this.ctx.fillRect(x, y, size, size);
        }
        
        // Mid background (gradient)
        const midGradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        midGradient.addColorStop(0, CONFIG.colors.bgMid);
        midGradient.addColorStop(1, CONFIG.colors.bgClose);
        this.ctx.fillStyle = midGradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Close background (city silhouette)
        this.ctx.fillStyle = CONFIG.colors.bgClose;
        this.ctx.globalAlpha = 0.5;
        
        // Draw city silhouette
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.canvas.height * 0.7);
        for (let x = 0; x < this.canvas.width; x += 20) {
            const height = 50 + Math.sin(x * 0.02 + this.bgLayers[2].y * 0.01) * 30;
            this.ctx.lineTo(x, this.canvas.height * 0.7 - height);
        }
        this.ctx.lineTo(this.canvas.width, this.canvas.height * 0.7);
        this.ctx.lineTo(0, this.canvas.height * 0.7);
        this.ctx.closePath();
        this.ctx.fill();
        
        this.ctx.globalAlpha = 1;
        
        // Sunset glow
        const sunsetGradient = this.ctx.createRadialGradient(
            this.canvas.width * 0.5, this.canvas.height * 0.3, 0,
            this.canvas.width * 0.5, this.canvas.height * 0.3, this.canvas.height
        );
        sunsetGradient.addColorStop(0, `rgba(255, 42, 109, 0.2)`);
        sunsetGradient.addColorStop(0.5, `rgba(255, 123, 0, 0.1)`);
        sunsetGradient.addColorStop(1, 'transparent');
        
        this.ctx.fillStyle = sunsetGradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    addCameraShake(duration, intensity) {
        this.camera.shake = Math.max(this.camera.shake, duration);
        this.camera.shakeIntensity = Math.max(this.camera.shakeIntensity, intensity);
    }
    
    spawnParticle(type, x, y, color = CONFIG.colors.white, size = 5) {
        if (this.particleSystem) {
            this.particleSystem.addParticle(type, x, y, color, size);
        }
    }
    
    showFloatingText(text, x, y, type = 'damage') {
        this.uiManager.showFloatingText(text, x, y, type);
    }
}

// ============================================
// INPUT HANDLER
// ============================================
class InputHandler {
    constructor(game) {
        this.game = game;
        this.keys = {};
        this.mouse = { x: 0, y: 0, left: false, right: false };
        
        this.setupListeners();
    }
    
    setupListeners() {
        // Keyboard
        window.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            
            // Prevent default for game keys
            if (['w', 'a', 's', 'd', ' ', 'Shift', 'q', 'e', 'r'].includes(e.key)) {
                e.preventDefault();
            }
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
        
        // Mouse
        this.game.canvas.addEventListener('mousemove', (e) => {
            const rect = this.game.canvas.getBoundingClientRect();
            this.mouse.x = e.clientX - rect.left;
            this.mouse.y = e.clientY - rect.top;
        });
        
        this.game.canvas.addEventListener('mousedown', (e) => {
            if (e.button === 0) this.mouse.left = true;
            if (e.button === 2) this.mouse.right = true;
        });
        
        this.game.canvas.addEventListener('mouseup', (e) => {
            if (e.button === 0) this.mouse.left = false;
            if (e.button === 2) this.mouse.right = false;
        });
        
        // Prevent context menu on right click
        this.game.canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
    }
    
    isKeyDown(key) {
        return this.keys[key.toLowerCase()] || false;
    }
    
    isMouseLeftDown() {
        return this.mouse.left;
    }
    
    isMouseRightDown() {
        return this.mouse.right;
    }
    
    getMousePosition() {
        return { x: this.mouse.x, y: this.mouse.y };
    }
    
    getMouseDirection(fromX, fromY) {
        const dx = this.mouse.x - fromX;
        const dy = this.mouse.y - fromY;
        const length = Math.sqrt(dx * dx + dy * dy);
        
        return {
            x: length > 0 ? dx / length : 0,
            y: length > 0 ? dy / length : 0,
            angle: length > 0 ? Math.atan2(dy, dx) : 0
        };
    }
}

// ============================================
// PARTICLE SYSTEM
// ============================================
class ParticleSystem {
    constructor(game) {
        this.game = game;
        this.particles = [];
    }
    
    addParticle(type, x, y, color, size) {
        const particle = {
            type: type,
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 4,
            vy: (Math.random() - 0.5) * 4 - 2,
            life: 1,
            maxLife: 1,
            size: size,
            color: color,
            rotation: 0,
            rotationSpeed: (Math.random() - 0.5) * 0.2,
            gravity: 0.1,
            fade: true
        };
        
        // Customize based on type
        switch (type) {
            case ParticleType.HIT_SPARK:
                particle.maxLife = 0.5;
                particle.vx *= 8;
                particle.vy *= 8;
                particle.gravity = 0.2;
                break;
            case ParticleType.DUST:
                particle.maxLife = 0.8;
                particle.vx *= 2;
                particle.vy = -Math.abs(particle.vy);
                particle.gravity = 0.1;
                break;
            case ParticleType.ENERGY:
                particle.maxLife = 1.2;
                particle.vx *= 3;
                particle.fade = false;
                particle.size *= 1.5;
                break;
            case ParticleType.SHOCKWAVE:
                particle.maxLife = 0.6;
                particle.vx = 0;
                particle.vy = 0;
                particle.size = 0;
                particle.targetSize = size;
                break;
        }
        
        this.particles.push(particle);
    }
    
    update(deltaTime) {
        const dt = deltaTime / 16; // Normalize to ~60fps
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            
            p.life -= dt / 1000;
            
            if (p.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }
            
            // Update position
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            
            // Apply gravity
            p.vy += p.gravity * dt;
            
            // Update rotation
            p.rotation += p.rotationSpeed * dt;
            
            // Update size for shockwave
            if (p.type === ParticleType.SHOCKWAVE) {
                p.size = p.targetSize * (1 - p.life / p.maxLife);
            }
        }
    }
    
    draw(ctx) {
        for (const p of this.particles) {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            
            // Calculate alpha based on life
            const alpha = p.fade ? p.life / p.maxLife : 1;
            
            switch (p.type) {
                case ParticleType.HIT_SPARK:
                    ctx.fillStyle = p.color;
                    ctx.globalAlpha = alpha;
                    ctx.beginPath();
                    ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
                    ctx.fill();
                    
                    // Add glow
                    ctx.fillStyle = p.color;
                    ctx.globalAlpha = alpha * 0.5;
                    ctx.beginPath();
                    ctx.arc(0, 0, p.size, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                    
                case ParticleType.DUST:
                    ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.6})`;
                    ctx.beginPath();
                    ctx.arc(0, 0, p.size * 0.4, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                    
                case ParticleType.ENERGY:
                    ctx.strokeStyle = p.color;
                    ctx.lineWidth = p.size * 0.3;
                    ctx.globalAlpha = alpha;
                    ctx.beginPath();
                    ctx.arc(0, 0, p.size * 0.6, 0, Math.PI * 2);
                    ctx.stroke();
                    break;
                    
                case ParticleType.SHOCKWAVE:
                    ctx.strokeStyle = p.color;
                    ctx.lineWidth = p.size * 0.1;
                    ctx.globalAlpha = alpha * 0.5;
                    ctx.beginPath();
                    ctx.arc(0, 0, p.size, 0, Math.PI * 2);
                    ctx.stroke();
                    break;
            }
            
            ctx.restore();
            ctx.globalAlpha = 1;
        }
    }
}

// ============================================
// CHARACTER BASE CLASS
// ============================================
class Character {
    constructor(game, x, y, width, height) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        
        // Health
        this.maxHealth = 100;
        this.health = this.maxHealth;
        
        // Movement
        this.vx = 0;
        this.vy = 0;
        this.speed = 5;
        this.facingRight = true;
        
        // Combat
        this.attackCooldown = 0;
        this.abilityCooldown = 0;
        this.isAttacking = false;
        this.isBlocking = false;
        this.comboCount = 0;
        
        // State machine
        this.state = CharacterState.IDLE;
        this.stateFrame = 0;
        this.stateDuration = 0;
        
        // Animation
        this.animationFrame = 0;
        this.animationSpeed = 0.2;
        
        // Colors
        this.primaryColor = CONFIG.colors.hero;
        this.secondaryColor = CONFIG.colors.white;
        
        // Hitbox
        this.hitbox = { x: 0, y: 0, width: width * 0.6, height: height * 0.8 };
        
        // Invincibility frames
        this.iFrames = 0;
    }
    
    update(deltaTime) {
        const dt = deltaTime / 16;
        
        // Update cooldowns
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);
        this.abilityCooldown = Math.max(0, this.abilityCooldown - dt);
        this.iFrames = Math.max(0, this.iFrames - dt);
        
        // State machine
        this.updateState(dt);
        
        // Update position
        this.updatePosition(dt);
        
        // Update animation
        this.updateAnimation(dt);
        
        // Update hitbox
        this.updateHitbox();
    }
    
    updateState(dt) {
        // To be overridden by subclasses
    }
    
    updatePosition(dt) {
        // Apply friction
        this.vx *= CONFIG.friction;
        this.vy *= CONFIG.friction;
        
        // Apply gravity
        this.vy += CONFIG.gravity * dt;
        
        // Apply velocity
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        
        // Keep on screen
        this.x = Math.max(this.width * 0.5, Math.min(this.game.canvas.width - this.width * 0.5, this.x));
        this.y = Math.max(this.height * 0.5, Math.min(this.game.canvas.height - this.height * 0.5, this.y));
    }
    
    updateAnimation(dt) {
        this.animationFrame += this.animationSpeed * dt;
    }
    
    updateHitbox() {
        this.hitbox.x = this.x - this.hitbox.width * 0.5;
        this.hitbox.y = this.y - this.hitbox.height * 0.5;
    }
    
    draw(ctx) {
        // To be overridden by subclasses
    }
    
    takeDamage(amount, directionX = 0, directionY = 0) {
        if (this.iFrames > 0 || this.state === CharacterState.BLOCK) {
            // Blocked or invincible
            if (this.state === CharacterState.BLOCK) {
                // Play block effect
                this.game.spawnParticle(ParticleType.HIT_SPARK, this.x, this.y - this.height * 0.5, this.secondaryColor, 3);
                this.game.addCameraShake(5, 1);
            }
            return false;
        }
        
        this.health = Math.max(0, this.health - amount);
        this.iFrames = 30; // ~0.5 seconds
        
        // Set state to hit stun
        this.state = CharacterState.HIT_STUN;
        this.stateFrame = 0;
        this.stateDuration = 20; // frames
        
        // Knockback
        this.vx = directionX * 8;
        this.vy = directionY * 4 - 3;
        
        // Play hit effects
        this.game.spawnParticle(ParticleType.HIT_SPARK, this.x, this.y - this.height * 0.3, CONFIG.colors.vfxHit, 5);
        this.game.addCameraShake(10, 3);
        
        // Show damage text
        this.game.showFloatingText(Math.round(amount), this.x, this.y - this.height * 0.5, 'damage');
        
        return true;
    }
    
    // Helper to get animation frame
    getAnimFrame(maxFrames) {
        return Math.floor(this.animationFrame) % maxFrames;
    }
    
    // Helper to draw a centered rectangle
    drawRect(ctx, x, y, width, height, color) {
        ctx.fillStyle = color;
        ctx.fillRect(x - width * 0.5, y - height * 0.5, width, height);
    }
    
    // Helper to draw a centered circle
    drawCircle(ctx, x, y, radius, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // Check if attacking
    isAttacking() {
        return [CharacterState.ATTACK_WINDUP, CharacterState.ATTACK_ACTIVE].includes(this.state);
    }
}

// ============================================
// PLAYER CLASS
// ============================================
class Player extends Character {
    constructor(game, x, y, width, height) {
        super(game, x, y, width, height);
        
        this.speed = CONFIG.playerSpeed;
        this.primaryColor = CONFIG.colors.hero;
        this.secondaryColor = CONFIG.colors.vfxAbility;
        
        // Abilities
        this.abilities = {
            q: { type: AbilityType.SLASH, cooldown: 800, ready: true },
            e: { type: AbilityType.SHOCKWAVE, cooldown: 1200, ready: true },
            r: { type: AbilityType.DASH_ATTACK, cooldown: 1500, ready: true }
        };
        
        // Dash
        this.isDashing = false;
        this.dashFrame = 0;
    }
    
    updateState(dt) {
        const input = this.game.inputHandler;
        
        // Handle dash
        if (this.isDashing) {
            this.dashFrame++;
            if (this.dashFrame >= CONFIG.dashDuration) {
                this.isDashing = false;
                this.state = CharacterState.IDLE;
            }
            return;
        }
        
        // Handle hit stun
        if (this.state === CharacterState.HIT_STUN) {
            this.stateFrame++;
            if (this.stateFrame >= this.stateDuration) {
                this.state = CharacterState.IDLE;
            }
            return;
        }
        
        // Handle attack states
        if (this.state === CharacterState.ATTACK_WINDUP) {
            this.stateFrame++;
            if (this.stateFrame >= 5) { // Windup frames
                this.state = CharacterState.ATTACK_ACTIVE;
                this.stateFrame = 0;
                
                // Check for hit
                this.checkAttackHit();
            }
            return;
        }
        
        if (this.state === CharacterState.ATTACK_ACTIVE) {
            this.stateFrame++;
            if (this.stateFrame >= 3) { // Active frames
                this.state = CharacterState.ATTACK_RECOVERY;
                this.stateFrame = 0;
            }
            return;
        }
        
        if (this.state === CharacterState.ATTACK_RECOVERY) {
            this.stateFrame++;
            if (this.stateFrame >= 10) { // Recovery frames
                this.state = CharacterState.IDLE;
            }
            return;
        }
        
        if (this.state === CharacterState.BLOCK) {
            if (!input.isMouseRightDown()) {
                this.state = CharacterState.IDLE;
            }
            return;
        }
        
        // Handle movement
        let moving = false;
        if (input.isKeyDown('a') || input.isKeyDown('ArrowLeft')) {
            this.vx = -this.speed;
            this.facingRight = false;
            moving = true;
        } else if (input.isKeyDown('d') || input.isKeyDown('ArrowRight')) {
            this.vx = this.speed;
            this.facingRight = true;
            moving = true;
        }
        
        if (input.isKeyDown('w') || input.isKeyDown('ArrowUp')) {
            this.vy = -this.speed;
            moving = true;
        } else if (input.isKeyDown('s') || input.isKeyDown('ArrowDown')) {
            this.vy = this.speed;
            moving = true;
        }
        
        // Handle dash
        if ((input.isKeyDown(' ') || input.isKeyDown('Shift')) && !this.isDashing && this.state !== CharacterState.ATTACK_WINDUP) {
            const mouseDir = input.getMouseDirection(this.x, this.y);
            this.vx = mouseDir.x * CONFIG.dashSpeed;
            this.vy = mouseDir.y * CONFIG.dashSpeed * 0.5;
            this.isDashing = true;
            this.dashFrame = 0;
            this.state = CharacterState.DASH;
            this.game.spawnParticle(ParticleType.DUST, this.x, this.y + this.height * 0.4, this.primaryColor, 4);
            this.game.addCameraShake(8, 2);
            return;
        }
        
        // Handle block
        if (input.isMouseRightDown() && this.state !== CharacterState.ATTACK_WINDUP) {
            this.state = CharacterState.BLOCK;
            return;
        }
        
        // Handle attacks
        if (input.isMouseLeftDown() && this.attackCooldown <= 0 && !this.isAttacking() && !this.isDashing) {
            this.attackCooldown = CONFIG.attackCooldown / 16;
            this.state = CharacterState.ATTACK_WINDUP;
            this.stateFrame = 0;
            this.isAttacking = true;
            
            // Face toward mouse
            const mousePos = input.getMousePosition();
            this.facingRight = mousePos.x > this.x;
            
            // Spawn attack particles
            this.game.spawnParticle(ParticleType.ENERGY, this.x + (this.facingRight ? this.width * 0.4 : -this.width * 0.4), this.y, this.primaryColor, 3);
            
            return;
        }
        
        // Handle abilities
        if (this.state !== CharacterState.ATTACK_WINDUP && this.state !== CharacterState.ATTACK_ACTIVE) {
            if (input.isKeyDown('q') && this.abilities.q.ready) {
                this.useAbility('q');
            } else if (input.isKeyDown('e') && this.abilities.e.ready) {
                this.useAbility('e');
            } else if (input.isKeyDown('r') && this.abilities.r.ready) {
                this.useAbility('r');
            }
        }
        
        // Update state based on movement
        if (moving) {
            if (this.state !== CharacterState.ATTACK_WINDUP && this.state !== CharacterState.ATTACK_ACTIVE && this.state !== CharacterState.DASH) {
                this.state = CharacterState.WALK;
            }
            
            // Spawn dust particles
            if (Math.random() < 0.1) {
                this.game.spawnParticle(
                    ParticleType.DUST, 
                    this.x + (this.facingRight ? this.width * 0.3 : -this.width * 0.3), 
                    this.y + this.height * 0.4, 
                    this.primaryColor, 
                    2
                );
            }
        } else {
            if (this.state !== CharacterState.ATTACK_WINDUP && this.state !== CharacterState.ATTACK_ACTIVE && this.state !== CharacterState.BLOCK && this.state !== CharacterState.DASH) {
                this.state = CharacterState.IDLE;
            }
        }
    }
    
    checkAttackHit() {
        if (!this.game.enemy) return;
        
        // Simple hit detection
        const enemy = this.game.enemy;
        const directionX = this.facingRight ? 1 : -1;
        
        // Check if enemy is in attack range
        const distance = Math.abs(this.x - enemy.x);
        const attackRange = this.width * 0.8;
        
        if (distance < attackRange && 
            Math.abs(this.y - enemy.y) < this.height * 0.8 &&
            enemy.state !== CharacterState.HIT_STUN) {
            
            // Calculate damage
            const damage = 10 + this.comboCount * 2;
            this.comboCount = Math.min(9, this.comboCount + 1);
            
            // Apply damage
            const hitDirectionX = this.facingRight ? 1 : -1;
            const hitDirectionY = (enemy.y - this.y) / Math.max(1, Math.abs(enemy.y - this.y));
            
            if (enemy.takeDamage(damage, hitDirectionX, hitDirectionY)) {
                // Hit confirmed
                this.game.showFloatingText(Math.round(damage), enemy.x, enemy.y - enemy.height * 0.5, 'damage');
                
                // Add hit stop
                this.game.addCameraShake(15, 5);
                
                // Spawn hit particles
                for (let i = 0; i < 5; i++) {
                    this.game.spawnParticle(
                        ParticleType.HIT_SPARK,
                        enemy.x + (Math.random() - 0.5) * enemy.width * 0.5,
                        enemy.y - enemy.height * 0.3 + (Math.random() - 0.5) * enemy.height * 0.2,
                        CONFIG.colors.vfxHit,
                        3
                    );
                }
            }
        } else {
            this.comboCount = 0;
        }
        
        // Reset ability readiness
        Object.keys(this.abilities).forEach(key => {
            if (!this.abilities[key].ready) {
                this.abilities[key].ready = true;
            }
        });
    }
    
    useAbility(key) {
        const ability = this.abilities[key];
        if (!ability.ready) return;
        
        ability.ready = false;
        this.abilityCooldown = ability.cooldown / 16;
        
        switch (ability.type) {
            case AbilityType.SLASH:
                this.state = CharacterState.ABILITY_CAST;
                this.stateFrame = 0;
                this.stateDuration = 30; // frames
                
                // Face toward mouse
                const mousePos = this.game.inputHandler.getMousePosition();
                this.facingRight = mousePos.x > this.x;
                
                // Spawn slash effect
                const slashX = this.x + (this.facingRight ? this.width * 0.5 : -this.width * 0.5);
                const slashY = this.y;
                
                for (let i = 0; i < 10; i++) {
                    this.game.spawnParticle(
                        ParticleType.ENERGY,
                        slashX + (this.facingRight ? 1 : -1) * i * 10,
                        slashY - 20 + (Math.random() - 0.5) * 30,
                        CONFIG.colors.vfxAbility,
                        4
                    );
                }
                
                // Check for hit in a line
                setTimeout(() => {
                    if (this.game.enemy) {
                        const enemy = this.game.enemy;
                        const directionX = this.facingRight ? 1 : -1;
                        const distance = Math.abs(this.x - enemy.x);
                        const range = this.width * 1.5;
                        
                        if (distance < range && Math.abs(this.y - enemy.y) < this.height * 0.8) {
                            const damage = 20;
                            const hitDirectionX = directionX;
                            const hitDirectionY = (enemy.y - this.y) / Math.max(1, Math.abs(enemy.y - this.y));
                            
                            if (enemy.takeDamage(damage, hitDirectionX, hitDirectionY)) {
                                this.game.showFloatingText(Math.round(damage), enemy.x, enemy.y - enemy.height * 0.5, 'damage');
                                this.game.addCameraShake(20, 8);
                            }
                        }
                    }
                }, 200);
                break;
                
            case AbilityType.SHOCKWAVE:
                this.state = CharacterState.ABILITY_CAST;
                this.stateFrame = 0;
                this.stateDuration = 40;
                
                // Spawn shockwave
                this.game.spawnParticle(ParticleType.SHOCKWAVE, this.x, this.y, CONFIG.colors.vfxAbility, 50);
                
                // Check for hit in radius
                setTimeout(() => {
                    if (this.game.enemy) {
                        const enemy = this.game.enemy;
                        const distance = Math.sqrt(
                            Math.pow(this.x - enemy.x, 2) + 
                            Math.pow(this.y - enemy.y, 2)
                        );
                        const range = 150;
                        
                        if (distance < range) {
                            const damage = 25;
                            const hitDirectionX = (enemy.x - this.x) / Math.max(1, distance);
                            const hitDirectionY = (enemy.y - this.y) / Math.max(1, distance);
                            
                            if (enemy.takeDamage(damage, hitDirectionX, hitDirectionY)) {
                                this.game.showFloatingText(Math.round(damage), enemy.x, enemy.y - enemy.height * 0.5, 'damage');
                                this.game.addCameraShake(25, 10);
                            }
                        }
                    }
                }, 300);
                break;
                
            case AbilityType.DASH_ATTACK:
                this.isDashing = true;
                this.dashFrame = 0;
                this.state = CharacterState.DASH;
                
                const mouseDir = this.game.inputHandler.getMouseDirection(this.x, this.y);
                this.vx = mouseDir.x * CONFIG.dashSpeed * 1.5;
                this.vy = mouseDir.y * CONFIG.dashSpeed * 0.75;
                
                // Spawn dash particles
                for (let i = 0; i < 5; i++) {
                    this.game.spawnParticle(
                        ParticleType.DUST,
                        this.x,
                        this.y,
                        this.primaryColor,
                        4
                    );
                }
                
                // Check for hit during dash
                const checkHit = () => {
                    if (this.game.enemy && this.isDashing) {
                        const enemy = this.game.enemy;
                        const distance = Math.sqrt(
                            Math.pow(this.x - enemy.x, 2) + 
                            Math.pow(this.y - enemy.y, 2)
                        );
                        const range = this.width * 0.7;
                        
                        if (distance < range) {
                            const damage = 30;
                            const hitDirectionX = (enemy.x - this.x) / Math.max(1, distance);
                            const hitDirectionY = (enemy.y - this.y) / Math.max(1, distance);
                            
                            if (enemy.takeDamage(damage, hitDirectionX, hitDirectionY)) {
                                this.game.showFloatingText(Math.round(damage), enemy.x, enemy.y - enemy.height * 0.5, 'damage');
                                this.game.addCameraShake(20, 8);
                                this.isDashing = false;
                                this.state = CharacterState.IDLE;
                            }
                        }
                    }
                    
                    if (this.isDashing) {
                        requestAnimationFrame(checkHit);
                    }
                };
                
                requestAnimationFrame(checkHit);
                break;
        }
    }
    
    draw(ctx) {
        // Save context
        ctx.save();
        
        // Flip if facing left
        if (!this.facingRight) {
            ctx.translate(this.x, this.y);
            ctx.scale(-1, 1);
            ctx.translate(-this.x, -this.y);
        }
        
        // Draw body
        this.drawCharacterBody(ctx);
        
        // Draw weapon/ability effects based on state
        this.drawCharacterEffects(ctx);
        
        // Restore context
        ctx.restore();
    }
    
    drawCharacterBody(ctx) {
        const bodyX = this.x;
        const bodyY = this.y - this.height * 0.3;
        
        // Apply squash and stretch based on state
        let squash = 1;
        let stretchY = 1;
        
        if (this.state === CharacterState.ATTACK_WINDUP) {
            squash = 0.9;
            stretchY = 1.1;
        } else if (this.state === CharacterState.ATTACK_ACTIVE) {
            squash = 1.1;
            stretchY = 0.9;
        } else if (this.state === CharacterState.HIT_STUN) {
            squash = 0.8;
            stretchY = 1.2;
        } else if (this.state === CharacterState.DASH) {
            squash = 0.7;
            stretchY = 1.3;
        }
        
        const width = this.width * squash;
        const height = this.height * stretchY;
        
        // Draw main body
        ctx.fillStyle = this.primaryColor;
        ctx.beginPath();
        ctx.roundRect(bodyX - width * 0.4, bodyY - height * 0.4, width * 0.8, height * 0.6, 10);
        ctx.fill();
        
        // Draw head
        ctx.fillStyle = this.secondaryColor;
        ctx.beginPath();
        ctx.arc(bodyX, bodyY - height * 0.4, width * 0.2, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw arms
        let armOffsetX = width * 0.4;
        let armOffsetY = 0;
        
        if (this.state === CharacterState.ATTACK_WINDUP || this.state === CharacterState.ATTACK_ACTIVE) {
            armOffsetX = width * 0.6;
            armOffsetY = -height * 0.2;
        } else if (this.state === CharacterState.BLOCK) {
            armOffsetX = width * 0.3;
            armOffsetY = height * 0.1;
        }
        
        // Left arm
        ctx.fillStyle = this.primaryColor;
        ctx.beginPath();
        ctx.moveTo(bodyX - width * 0.2, bodyY - height * 0.2);
        ctx.lineTo(bodyX - width * 0.2 - armOffsetX, bodyY - height * 0.2 + armOffsetY);
        ctx.lineWidth = width * 0.15;
        ctx.strokeStyle = this.primaryColor;
        ctx.stroke();
        
        // Right arm
        ctx.beginPath();
        ctx.moveTo(bodyX + width * 0.2, bodyY - height * 0.2);
        ctx.lineTo(bodyX + width * 0.2 + armOffsetX, bodyY - height * 0.2 + armOffsetY);
        ctx.stroke();
        
        // Draw legs
        let legOffset = 0;
        if (this.state === CharacterState.WALK) {
            legOffset = Math.sin(this.animationFrame * 2) * width * 0.1;
        }
        
        ctx.beginPath();
        ctx.moveTo(bodyX - width * 0.2, bodyY + height * 0.2);
        ctx.lineTo(bodyX - width * 0.2 - legOffset, bodyY + height * 0.4);
        ctx.moveTo(bodyX + width * 0.2, bodyY + height * 0.2);
        ctx.lineTo(bodyX + width * 0.2 + legOffset, bodyY + height * 0.4);
        ctx.stroke();
        
        // Draw weapon (simple sword)
        if (this.state === CharacterState.ATTACK_WINDUP || this.state === CharacterState.ATTACK_ACTIVE) {
            const swordLength = width * 0.8;
            const swordX = bodyX + (this.facingRight ? width * 0.4 : -width * 0.4);
            const swordY = bodyY - height * 0.1;
            
            ctx.strokeStyle = CONFIG.colors.vfxHit;
            ctx.lineWidth = width * 0.08;
            ctx.beginPath();
            ctx.moveTo(bodyX + (this.facingRight ? width * 0.2 : -width * 0.2), bodyY);
            ctx.lineTo(swordX + (this.facingRight ? swordLength : -swordLength), swordY);
            ctx.stroke();
            
            // Sword glow
            ctx.strokeStyle = CONFIG.colors.vfxHit;
            ctx.globalAlpha = 0.5;
            ctx.lineWidth = width * 0.15;
            ctx.beginPath();
            ctx.moveTo(bodyX + (this.facingRight ? width * 0.2 : -width * 0.2), bodyY);
            ctx.lineTo(swordX + (this.facingRight ? swordLength * 0.8 : -swordLength * 0.8), swordY);
            ctx.stroke();
            ctx.globalAlpha = 1;
        }
        
        // Draw block shield
        if (this.state === CharacterState.BLOCK) {
            ctx.fillStyle = CONFIG.colors.vfxAbility;
            ctx.globalAlpha = 0.7;
            ctx.beginPath();
            ctx.roundRect(
                bodyX - width * 0.4, 
                bodyY - height * 0.3, 
                width * 0.8, 
                height * 0.4, 
                5
            );
            ctx.fill();
            ctx.globalAlpha = 1;
        }
        
        // Draw dash trail
        if (this.state === CharacterState.DASH) {
            ctx.fillStyle = this.primaryColor;
            ctx.globalAlpha = 0.3 + Math.sin(this.dashFrame * 0.5) * 0.2;
            ctx.beginPath();
            ctx.arc(bodyX, bodyY, width * 0.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        }
        
        // Draw health bar above character
        if (this.health < this.maxHealth) {
            const barWidth = width * 0.8;
            const barHeight = 5;
            const barX = bodyX - barWidth * 0.5;
            const barY = bodyY - height * 0.5 - 10;
            
            // Background
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(barX, barY, barWidth, barHeight);
            
            // Health
            ctx.fillStyle = CONFIG.colors.hero;
            ctx.fillRect(barX, barY, barWidth * (this.health / this.maxHealth), barHeight);
        }
    }
    
    drawCharacterEffects(ctx) {
        // Draw ability-specific effects
        if (this.state === CharacterState.ABILITY_CAST) {
            const frame = Math.floor(this.stateFrame / 2);
            
            switch (this.abilities.q.type) {
                case AbilityType.SLASH:
                    if (frame < 10) {
                        ctx.strokeStyle = CONFIG.colors.vfxAbility;
                        ctx.lineWidth = 3;
                        ctx.globalAlpha = 0.5 + Math.sin(frame) * 0.3;
                        
                        const startX = this.x + (this.facingRight ? this.width * 0.5 : -this.width * 0.5);
                        const endX = startX + (this.facingRight ? 100 : -100);
                        
                        ctx.beginPath();
                        ctx.moveTo(startX, this.y - 30);
                        ctx.lineTo(endX, this.y);
                        ctx.stroke();
                        
                        ctx.globalAlpha = 1;
                    }
                    break;
            }
        }
    }
}

// ============================================
// ENEMY CLASS
// ============================================
class Enemy extends Character {
    constructor(game, x, y, width, height) {
        super(game, x, y, width, height);
        
        this.speed = CONFIG.enemySpeed;
        this.primaryColor = CONFIG.colors.enemy;
        this.secondaryColor = CONFIG.colors.vfxHit;
        
        // AI state
        this.aiState = 'approach';
        this.aiTimer = 0;
        this.decisionRange = 200;
        this.attackRange = 100;
        this.retreatRange = 50;
        
        // Attack timing
        this.attackWindup = 0;
        this.attackActive = false;
    }
    
    updateState(dt) {
        // Handle hit stun
        if (this.state === CharacterState.HIT_STUN) {
            this.stateFrame++;
            if (this.stateFrame >= this.stateDuration) {
                this.state = CharacterState.IDLE;
            }
            return;
        }
        
        // Handle attack states
        if (this.state === CharacterState.ATTACK_WINDUP) {
            this.attackWindup++;
            if (this.attackWindup >= 10) { // Windup frames
                this.state = CharacterState.ATTACK_ACTIVE;
                this.attackActive = true;
                this.attackWindup = 0;
                
                // Check for hit
                this.checkAttackHit();
            }
            return;
        }
        
        if (this.state === CharacterState.ATTACK_ACTIVE) {
            this.stateFrame++;
            if (this.stateFrame >= 5) { // Active frames
                this.state = CharacterState.ATTACK_RECOVERY;
                this.stateFrame = 0;
                this.attackActive = false;
            }
            return;
        }
        
        if (this.state === CharacterState.ATTACK_RECOVERY) {
            this.stateFrame++;
            if (this.stateFrame >= 15) { // Recovery frames
                this.state = CharacterState.IDLE;
            }
            return;
        }
        
        if (this.state === CharacterState.BLOCK) {
            this.aiTimer += dt;
            if (this.aiTimer > 30) { // Block for ~0.5 seconds
                this.state = CharacterState.IDLE;
                this.aiTimer = 0;
            }
            return;
        }
        
        // AI decision making
        this.aiTimer += dt;
        
        if (this.aiTimer > 60) { // Make decision every ~1 second
            this.aiTimer = 0;
            this.makeDecision();
        }
        
        // Execute current AI state
        this.executeAI(dt);
    }
    
    makeDecision() {
        if (!this.game.player) return;
        
        const distance = Math.abs(this.x - this.game.player.x);
        const playerAttacking = this.game.player.isAttacking();
        
        // If player is attacking, consider blocking
        if (playerAttacking && distance < this.attackRange * 1.5 && Math.random() < 0.6) {
            this.aiState = 'block';
            return;
        }
        
        // If close enough, attack
        if (distance < this.attackRange && Math.random() < 0.7) {
            this.aiState = 'attack';
            return;
        }
        
        // If too close, retreat
        if (distance < this.retreatRange && Math.random() < 0.5) {
            this.aiState = 'retreat';
            return;
        }
        
        // Otherwise, approach
        this.aiState = 'approach';
    }
    
    executeAI(dt) {
        if (!this.game.player) return;
        
        const player = this.game.player;
        const distance = Math.abs(this.x - player.x);
        const directionX = player.x < this.x ? -1 : 1;
        
        switch (this.aiState) {
            case 'approach':
                // Move toward player
                this.vx = directionX * this.speed;
                
                // Face player
                this.facingRight = directionX > 0;
                
                // Randomly walk or idle
                if (Math.random() < 0.02) {
                    this.state = Math.random() < 0.5 ? CharacterState.WALK : CharacterState.IDLE;
                }
                break;
                
            case 'retreat':
                // Move away from player
                this.vx = -directionX * this.speed * 0.8;
                this.state = CharacterState.WALK;
                break;
                
            case 'attack':
                if (this.attackCooldown <= 0 && this.state !== CharacterState.ATTACK_WINDUP) {
                    this.attackCooldown = CONFIG.attackCooldown / 16;
                    this.state = CharacterState.ATTACK_WINDUP;
                    this.stateFrame = 0;
                    this.attackWindup = 0;
                    
                    // Telegraph attack with particles
                    this.game.spawnParticle(
                        ParticleType.ENERGY,
                        this.x + (this.facingRight ? this.width * 0.4 : -this.width * 0.4),
                        this.y - this.height * 0.2,
                        this.primaryColor,
                        4
                    );
                }
                break;
                
            case 'block':
                this.state = CharacterState.BLOCK;
                this.aiState = 'approach'; // After blocking, go back to approach
                break;
        }
        
        // Add some random movement variation
        if (this.state === CharacterState.WALK && Math.random() < 0.05) {
            this.vy = (Math.random() - 0.5) * this.speed;
        }
    }
    
    checkAttackHit() {
        if (!this.game.player) return;
        
        const player = this.game.player;
        const directionX = this.facingRight ? 1 : -1;
        
        // Check if player is in attack range
        const distance = Math.abs(this.x - player.x);
        const attackRange = this.width * 0.8;
        
        if (distance < attackRange && 
            Math.abs(this.y - player.y) < this.height * 0.8 &&
            player.state !== CharacterState.HIT_STUN &&
            player.state !== CharacterState.BLOCK) {
            
            // Calculate damage
            const damage = 10;
            
            // Apply damage
            const hitDirectionX = directionX;
            const hitDirectionY = (player.y - this.y) / Math.max(1, Math.abs(player.y - this.y));
            
            if (player.takeDamage(damage, hitDirectionX, hitDirectionY)) {
                // Hit confirmed
                this.game.showFloatingText(Math.round(damage), player.x, player.y - player.height * 0.5, 'damage');
                
                // Add hit stop
                this.game.addCameraShake(15, 5);
                
                // Spawn hit particles
                for (let i = 0; i < 5; i++) {
                    this.game.spawnParticle(
                        ParticleType.HIT_SPARK,
                        player.x + (Math.random() - 0.5) * player.width * 0.5,
                        player.y - player.height * 0.3 + (Math.random() - 0.5) * player.height * 0.2,
                        CONFIG.colors.vfxHit,
                        3
                    );
                }
            }
        }
    }
    
    draw(ctx) {
        // Save context
        ctx.save();
        
        // Flip if facing left
        if (!this.facingRight) {
            ctx.translate(this.x, this.y);
            ctx.scale(-1, 1);
            ctx.translate(-this.x, -this.y);
        }
        
        // Draw body
        this.drawCharacterBody(ctx);
        
        // Restore context
        ctx.restore();
    }
    
    drawCharacterBody(ctx) {
        const bodyX = this.x;
        const bodyY = this.y - this.height * 0.3;
        
        // Apply squash and stretch based on state
        let squash = 1;
        let stretchY = 1;
        
        if (this.state === CharacterState.ATTACK_WINDUP) {
            squash = 0.9;
            stretchY = 1.1;
        } else if (this.state === CharacterState.ATTACK_ACTIVE) {
            squash = 1.1;
            stretchY = 0.9;
        } else if (this.state === CharacterState.HIT_STUN) {
            squash = 0.8;
            stretchY = 1.2;
        }
        
        const width = this.width * squash;
        const height = this.height * stretchY;
        
        // Draw main body
        ctx.fillStyle = this.primaryColor;
        ctx.beginPath();
        ctx.roundRect(bodyX - width * 0.4, bodyY - height * 0.4, width * 0.8, height * 0.6, 10);
        ctx.fill();
        
        // Draw head
        ctx.fillStyle = this.secondaryColor;
        ctx.beginPath();
        ctx.arc(bodyX, bodyY - height * 0.4, width * 0.2, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw arms
        let armOffsetX = width * 0.4;
        let armOffsetY = 0;
        
        if (this.state === CharacterState.ATTACK_WINDUP || this.state === CharacterState.ATTACK_ACTIVE) {
            armOffsetX = width * 0.6;
            armOffsetY = -height * 0.2;
        } else if (this.state === CharacterState.BLOCK) {
            armOffsetX = width * 0.3;
            armOffsetY = height * 0.1;
        }
        
        // Left arm
        ctx.fillStyle = this.primaryColor;
        ctx.beginPath();
        ctx.moveTo(bodyX - width * 0.2, bodyY - height * 0.2);
        ctx.lineTo(bodyX - width * 0.2 - armOffsetX, bodyY - height * 0.2 + armOffsetY);
        ctx.lineWidth = width * 0.15;
        ctx.strokeStyle = this.primaryColor;
        ctx.stroke();
        
        // Right arm
        ctx.beginPath();
        ctx.moveTo(bodyX + width * 0.2, bodyY - height * 0.2);
        ctx.lineTo(bodyX + width * 0.2 + armOffsetX, bodyY - height * 0.2 + armOffsetY);
        ctx.stroke();
        
        // Draw legs
        let legOffset = 0;
        if (this.state === CharacterState.WALK) {
            legOffset = Math.sin(this.animationFrame * 2) * width * 0.1;
        }
        
        ctx.beginPath();
        ctx.moveTo(bodyX - width * 0.2, bodyY + height * 0.2);
        ctx.lineTo(bodyX - width * 0.2 - legOffset, bodyY + height * 0.4);
        ctx.moveTo(bodyX + width * 0.2, bodyY + height * 0.2);
        ctx.lineTo(bodyX + width * 0.2 + legOffset, bodyY + height * 0.4);
        ctx.stroke();
        
        // Draw weapon (simple claw)
        if (this.state === CharacterState.ATTACK_WINDUP || this.state === CharacterState.ATTACK_ACTIVE) {
            const clawLength = width * 0.5;
            const clawX = bodyX + (this.facingRight ? width * 0.4 : -width * 0.4);
            const clawY = bodyY - height * 0.1;
            
            ctx.strokeStyle = CONFIG.colors.vfxHit;
            ctx.lineWidth = width * 0.1;
            ctx.beginPath();
            ctx.moveTo(bodyX + (this.facingRight ? width * 0.2 : -width * 0.2), bodyY);
            
            // Draw three claws
            for (let i = -1; i <= 1; i++) {
                ctx.moveTo(bodyX + (this.facingRight ? width * 0.2 : -width * 0.2), bodyY);
                ctx.lineTo(
                    clawX + (this.facingRight ? clawLength : -clawLength), 
                    clawY + i * width * 0.15
                );
            }
            ctx.stroke();
        }
        
        // Draw block shield
        if (this.state === CharacterState.BLOCK) {
            ctx.fillStyle = CONFIG.colors.vfxAbility;
            ctx.globalAlpha = 0.7;
            ctx.beginPath();
            ctx.roundRect(
                bodyX - width * 0.4, 
                bodyY - height * 0.3, 
                width * 0.8, 
                height * 0.4, 
                5
            );
            ctx.fill();
            ctx.globalAlpha = 1;
        }
        
        // Draw health bar above character
        if (this.health < this.maxHealth) {
            const barWidth = width * 0.8;
            const barHeight = 5;
            const barX = bodyX - barWidth * 0.5;
            const barY = bodyY - height * 0.5 - 10;
            
            // Background
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(barX, barY, barWidth, barHeight);
            
            // Health
            ctx.fillStyle = CONFIG.colors.enemy;
            ctx.fillRect(barX, barY, barWidth * (this.health / this.maxHealth), barHeight);
        }
    }
}

// ============================================
// UI MANAGER
// ============================================
class UIManager {
    constructor(game) {
        this.game = game;
        this.combo = 0;
        this.comboTimer = 0;
        this.maxComboTimer = 100; // ~1.6 seconds
    }
    
    reset() {
        this.combo = 0;
        this.comboTimer = 0;
        this.updateHealthBars();
        this.updateAbilityCooldowns();
    }
    
    update(deltaTime) {
        const dt = deltaTime / 16;
        
        // Update combo timer
        if (this.combo > 0) {
            this.comboTimer += dt;
            if (this.comboTimer >= this.maxComboTimer) {
                this.combo = 0;
                this.comboTimer = 0;
                this.updateComboCounter();
            }
        }
        
        // Update health bars
        this.updateHealthBars();
        
        // Update ability cooldowns
        this.updateAbilityCooldowns();
    }
    
    updateHealthBars() {
        if (!this.game.player || !this.game.enemy) return;
        
        // Player health
        const playerHealthPercent = (this.game.player.health / this.game.player.maxHealth) * 100;
        const playerHealthEl = document.getElementById('playerHealth');
        const playerHealthGhostEl = document.getElementById('playerHealthGhost');
        const playerHealthValueEl = document.getElementById('playerHealthValue');
        
        playerHealthEl.style.width = `${playerHealthPercent}%`;
        playerHealthValueEl.textContent = `${Math.round(this.game.player.health)}%`;
        
        // Animate ghost bar (damage trail)
        const currentGhostWidth = parseFloat(playerHealthGhostEl.style.width || '100');
        if (currentGhostWidth > playerHealthPercent) {
            playerHealthGhostEl.style.width = `${Math.max(playerHealthPercent, currentGhostWidth - 1)}%`;
        } else {
            playerHealthGhostEl.style.width = `${playerHealthPercent}%`;
        }
        
        // Enemy health
        const enemyHealthPercent = (this.game.enemy.health / this.game.enemy.maxHealth) * 100;
        const enemyHealthEl = document.getElementById('enemyHealth');
        const enemyHealthGhostEl = document.getElementById('enemyHealthGhost');
        const enemyHealthValueEl = document.getElementById('enemyHealthValue');
        
        enemyHealthEl.style.width = `${enemyHealthPercent}%`;
        enemyHealthValueEl.textContent = `${Math.round(this.game.enemy.health)}%`;
        
        // Animate ghost bar
        const currentEnemyGhostWidth = parseFloat(enemyHealthGhostEl.style.width || '100');
        if (currentEnemyGhostWidth > enemyHealthPercent) {
            enemyHealthGhostEl.style.width = `${Math.max(enemyHealthPercent, currentEnemyGhostWidth - 1)}%`;
        } else {
            enemyHealthGhostEl.style.width = `${enemyHealthPercent}%`;
        }
    }
    
    updateAbilityCooldowns() {
        if (!this.game.player) return;
        
        const player = this.game.player;
        
        // Update Q ability
        const qCooldownEl = document.querySelector('#abilityQ .cooldown-circle');
        if (qCooldownEl) {
            const cooldownPercent = Math.min(100, (player.abilities.q.cooldown - player.abilityCooldown * 16) / player.abilities.q.cooldown * 100);
            const circumference = 2 * Math.PI * 45;
            const offset = circumference - (cooldownPercent / 100) * circumference;
            qCooldownEl.style.strokeDashoffset = offset;
            qCooldownEl.style.stroke = player.abilities.q.ready ? 'rgba(255, 255, 255, 0.3)' : CONFIG.colors.vfxAbility;
        }
        
        // Update E ability
        const eCooldownEl = document.querySelector('#abilityE .cooldown-circle');
        if (eCooldownEl) {
            const cooldownPercent = Math.min(100, (player.abilities.e.cooldown - player.abilityCooldown * 16) / player.abilities.e.cooldown * 100);
            const circumference = 2 * Math.PI * 45;
            const offset = circumference - (cooldownPercent / 100) * circumference;
            eCooldownEl.style.strokeDashoffset = offset;
            eCooldownEl.style.stroke = player.abilities.e.ready ? 'rgba(255, 255, 255, 0.3)' : CONFIG.colors.vfxAbility;
        }
        
        // Update R ability
        const rCooldownEl = document.querySelector('#abilityR .cooldown-circle');
        if (rCooldownEl) {
            const cooldownPercent = Math.min(100, (player.abilities.r.cooldown - player.abilityCooldown * 16) / player.abilities.r.cooldown * 100);
            const circumference = 2 * Math.PI * 45;
            const offset = circumference - (cooldownPercent / 100) * circumference;
            rCooldownEl.style.strokeDashoffset = offset;
            rCooldownEl.style.stroke = player.abilities.r.ready ? 'rgba(255, 255, 255, 0.3)' : CONFIG.colors.vfxAbility;
        }
    }
    
    updateComboCounter() {
        const comboValueEl = document.getElementById('comboValue');
        if (comboValueEl) {
            comboValueEl.textContent = this.combo;
        }
    }
    
    showFloatingText(text, x, y, type = 'damage') {
        const container = document.getElementById('floatingTextContainer');
        if (!container) return;
        
        const textEl = document.createElement('div');
        textEl.className = `floating-text ${type}`;
        textEl.textContent = text;
        
        // Position relative to canvas
        const rect = this.game.canvas.getBoundingClientRect();
        textEl.style.left = `${x + rect.left}px`;
        textEl.style.top = `${y + rect.top}px`;
        
        container.appendChild(textEl);
        
        // Remove after animation
        setTimeout(() => {
            textEl.remove();
        }, 800);
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
// Add roundRect to CanvasRenderingContext2D
CanvasRenderingContext2D.prototype.roundRect = function(x, y, width, height, radius) {
    this.beginPath();
    this.moveTo(x + radius, y);
    this.lineTo(x + width - radius, y);
    this.quadraticCurveTo(x + width, y, x + width, y + radius);
    this.lineTo(x + width, y + height - radius);
    this.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    this.lineTo(x + radius, y + height);
    this.quadraticCurveTo(x, y + height, x, y + height - radius);
    this.lineTo(x, y + radius);
    this.quadraticCurveTo(x, y, x + radius, y);
    this.closePath();
};

// ============================================
// INITIALIZE GAME
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    // Initialize game when page loads
    window.game = new Game();
});
