import * as THREE from 'three';
import { Player } from './Player.js';
import { Projectile } from './Projectile.js';
import { Arena } from './Arena.js';
import { CONFIG } from './config.js';

class FPSGame {
  constructor() {
    this.projectiles = [];
    this.setupScene();
    this.setupPlayers();
    this.setupRenderers();
    this.setupLighting();
    this.createArena();
    this.setupHUD();
    
    this.clock = new THREE.Clock();
    this.animate();
  }

  setupScene() {
    // Create shared scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87ceeb);
    this.scene.fog = new THREE.Fog(0x87ceeb, 20, 60);
  }

  setupPlayers() {
    // Player 1 (Blue)
    this.player1 = new Player(
      1,
      'Player 1',
      CONFIG.COLORS.PLAYER1,
      new THREE.Vector3(CONFIG.SPAWNS.PLAYER1.x, CONFIG.SPAWNS.PLAYER1.y, CONFIG.SPAWNS.PLAYER1.z),
      {
        forward: 'KeyW',
        backward: 'KeyS',
        left: 'KeyA',
        right: 'KeyD',
        jump: 'Space',
        sprint: 'ShiftLeft',
        shoot: 'KeyF',
        reload: 'KeyR'
      }
    );

    // Player 2 (Red)
    this.player2 = new Player(
      2,
      'Player 2',
      CONFIG.COLORS.PLAYER2,
      new THREE.Vector3(CONFIG.SPAWNS.PLAYER2.x, CONFIG.SPAWNS.PLAYER2.y, CONFIG.SPAWNS.PLAYER2.z),
      {
        forward: 'ArrowUp',
        backward: 'ArrowDown',
        left: 'ArrowLeft',
        right: 'ArrowRight',
        jump: 'Numpad0',
        sprint: 'ShiftRight',
        shoot: 'Enter',
        reload: 'NumpadEnter'
      }
    );

    this.scene.add(this.player1.mesh);
    this.scene.add(this.player2.mesh);
  }

  setupRenderers() {
    const container = document.getElementById('renderers');

    // Player 1 view
    this.renderer1 = this.createRenderer();
    this.camera1 = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    
    const view1 = document.createElement('div');
    view1.className = 'player-view';
    view1.id = 'player1-view';
    view1.appendChild(this.renderer1.domElement);
    container.appendChild(view1);

    // Player 2 view
    this.renderer2 = this.createRenderer();
    this.camera2 = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    
    const view2 = document.createElement('div');
    view2.className = 'player-view';
    view2.id = 'player2-view';
    view2.appendChild(this.renderer2.domElement);
    container.appendChild(view2);

    // Setup pointer lock for each view
    this.setupPointerLock(view1, this.player1);
    this.setupPointerLock(view2, this.player2);

    // Handle window resize
    window.addEventListener('resize', () => this.onWindowResize());
    this.onWindowResize();
  }

  createRenderer() {
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    return renderer;
  }

  setupPointerLock(element, player) {
    element.addEventListener('click', () => {
      element.requestPointerLock();
    });

    document.addEventListener('pointerlockchange', () => {
      player.isPointerLocked = (document.pointerLockElement === element);
    });

    document.addEventListener('mousemove', (e) => {
      if (document.pointerLockElement === element) {
        player.handleMouseMovement(e.movementX, e.movementY, 0.002);
      }
    });
  }

  setupLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    // Directional light (sun)
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(20, 40, 15);
    dirLight.castShadow = true;
    dirLight.shadow.camera.left = -30;
    dirLight.shadow.camera.right = 30;
    dirLight.shadow.camera.top = 30;
    dirLight.shadow.camera.bottom = -30;
    dirLight.shadow.camera.near = 1;
    dirLight.shadow.camera.far = 100;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    this.scene.add(dirLight);

    // Hemisphere light for better ambient
    const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x4499ff, 0.4);
    this.scene.add(hemiLight);
  }

  createArena() {
    this.arena = new Arena(this.scene);
  }

  setupHUD() {
    // Player 1 HUD
    this.hud1 = this.createHUD('player1-view', this.player1);
    
    // Player 2 HUD
    this.hud2 = this.createHUD('player2-view', this.player2);
  }

  createHUD(viewId, player) {
    const view = document.getElementById(viewId);
    
    const hud = document.createElement('div');
    hud.className = 'hud';
    
    hud.innerHTML = `
      <div class="hud-top">
        <div>
          <div class="player-name">${player.name}</div>
          <div class="health-bar">
            <div class="health-fill" id="${viewId}-health-fill"></div>
            <div class="health-text" id="${viewId}-health-text">100</div>
          </div>
        </div>
        <div class="stats">
          <div class="stat-item">Kills: <span id="${viewId}-kills">0</span></div>
          <div class="stat-item">Deaths: <span id="${viewId}-deaths">0</span></div>
          <div class="stat-item">Ammo: <span id="${viewId}-ammo">30</span> / 30</div>
          <div class="stat-item" id="${viewId}-reload" style="color: #ffaa00; display: none;">RELOADING...</div>
        </div>
      </div>
      <div class="crosshair"></div>
      <div class="respawn-message" id="${viewId}-respawn" style="display: none;">
        RESPAWNING...<br>
        <span id="${viewId}-respawn-timer"></span>
      </div>
    `;
    
    view.appendChild(hud);
    
    return {
      healthFill: document.getElementById(`${viewId}-health-fill`),
      healthText: document.getElementById(`${viewId}-health-text`),
      kills: document.getElementById(`${viewId}-kills`),
      deaths: document.getElementById(`${viewId}-deaths`),
      ammo: document.getElementById(`${viewId}-ammo`),
      reload: document.getElementById(`${viewId}-reload`),
      respawn: document.getElementById(`${viewId}-respawn`),
      respawnTimer: document.getElementById(`${viewId}-respawn-timer`)
    };
  }

  updateHUD(hud, player) {
    // Health
    const healthPercent = (player.health / CONFIG.PLAYER.MAX_HEALTH) * 100;
    hud.healthFill.style.width = healthPercent + '%';
    hud.healthText.textContent = Math.ceil(player.health);
    
    if (healthPercent < 30) {
      hud.healthFill.classList.add('low');
    } else {
      hud.healthFill.classList.remove('low');
    }

    // Stats
    hud.kills.textContent = player.kills;
    hud.deaths.textContent = player.deaths;
    hud.ammo.textContent = player.ammo;

    // Reload indicator
    hud.reload.style.display = player.isReloading ? 'block' : 'none';

    // Respawn
    if (player.isDead) {
      hud.respawn.style.display = 'block';
      hud.respawnTimer.textContent = Math.ceil(player.respawnTimer / 1000) + 's';
    } else {
      hud.respawn.style.display = 'none';
    }
  }

  onWindowResize() {
    const container = document.getElementById('renderers');
    const width = container.clientWidth / 2;
    const height = container.clientHeight;

    this.camera1.aspect = width / height;
    this.camera1.updateProjectionMatrix();
    this.renderer1.setSize(width, height);

    this.camera2.aspect = width / height;
    this.camera2.updateProjectionMatrix();
    this.renderer2.setSize(width, height);
  }

  handleShooting(player) {
    const shootData = player.shoot();
    if (!shootData) return;

    const projectileColor = player.id === 1 ? CONFIG.COLORS.PROJECTILE1 : CONFIG.COLORS.PROJECTILE2;
    const projectile = new Projectile(
      shootData.position,
      shootData.direction,
      shootData.owner,
      projectileColor
    );

    this.projectiles.push(projectile);
    this.scene.add(projectile.mesh);
    this.scene.add(projectile.trail);
  }

  update(deltaTime) {
    // Update players
    const prevP1Ammo = this.player1.ammo;
    const prevP1CanShoot = this.player1.canShoot;
    
    this.player1.update(deltaTime);
    
    if (prevP1Ammo > this.player1.ammo && prevP1CanShoot) {
      this.handleShooting(this.player1);
    }

    const prevP2Ammo = this.player2.ammo;
    const prevP2CanShoot = this.player2.canShoot;
    
    this.player2.update(deltaTime);
    
    if (prevP2Ammo > this.player2.ammo && prevP2CanShoot) {
      this.handleShooting(this.player2);
    }

    // Update cameras
    this.updateCamera(this.camera1, this.player1);
    this.updateCamera(this.camera2, this.player2);

    // Update projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const projectile = this.projectiles[i];
      projectile.update(deltaTime, this.scene);

      if (!projectile.active) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Check collision with players
      if (projectile.checkPlayerCollision(this.player1)) {
        this.player1.takeDamage(CONFIG.WEAPON.DAMAGE, projectile.owner);
        projectile.destroy(this.scene);
        this.projectiles.splice(i, 1);
      } else if (projectile.checkPlayerCollision(this.player2)) {
        this.player2.takeDamage(CONFIG.WEAPON.DAMAGE, projectile.owner);
        projectile.destroy(this.scene);
        this.projectiles.splice(i, 1);
      }
    }

    // Update HUDs
    this.updateHUD(this.hud1, this.player1);
    this.updateHUD(this.hud2, this.player2);
  }

  updateCamera(camera, player) {
    const pos = player.getCameraPosition();
    camera.position.copy(pos);
    
    camera.rotation.order = 'YXZ';
    camera.rotation.x = player.rotationX;
    camera.rotation.y = player.rotationY;
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const deltaTime = Math.min(this.clock.getDelta(), 0.1); // Cap delta time
    
    this.update(deltaTime);

    // Render both views
    this.renderer1.render(this.scene, this.camera1);
    this.renderer2.render(this.scene, this.camera2);
  }
}

// Start the game
new FPSGame();
