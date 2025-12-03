import * as THREE from 'three';
import { CONFIG } from './config.js';

export class Player {
  constructor(id, name, color, spawnPos, keyBindings) {
    this.id = id;
    this.name = name;
    this.color = color;
    this.spawnPos = spawnPos;
    this.keyBindings = keyBindings;

    // Stats
    this.health = CONFIG.PLAYER.MAX_HEALTH;
    this.kills = 0;
    this.deaths = 0;
    this.ammo = CONFIG.WEAPON.AMMO_MAX;
    this.isReloading = false;
    this.isDead = false;
    this.respawnTimer = 0;

    // Physics
    this.velocity = new THREE.Vector3();
    this.isOnGround = true;
    this.isSprinting = false;

    // Shooting
    this.canShoot = true;
    this.lastShotTime = 0;

    // Input
    this.keys = {};
    this.mouseMovement = { x: 0, y: 0 };
    this.isPointerLocked = false;

    // Camera angles
    this.rotationY = 0; // Horizontal rotation
    this.rotationX = 0; // Vertical rotation (pitch)

    // Create player mesh (invisible in first-person, but used for collision)
    this.mesh = new THREE.Group();
    this.mesh.position.copy(spawnPos);
    
    // Collision body (cylinder)
    const bodyGeometry = new THREE.CylinderGeometry(0.4, 0.4, 1.8, 8);
    const bodyMaterial = new THREE.MeshStandardMaterial({ 
      color: color,
      transparent: true,
      opacity: 0 // Invisible since we're in FP
    });
    this.body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    this.body.position.y = 0.9; // Center of cylinder
    this.mesh.add(this.body);

    // Add a small indicator above player (for debugging/reference)
    const indicatorGeometry = new THREE.SphereGeometry(0.2, 8, 8);
    const indicatorMaterial = new THREE.MeshBasicMaterial({ color: color });
    this.indicator = new THREE.Mesh(indicatorGeometry, indicatorMaterial);
    this.indicator.position.y = 2;
    this.mesh.add(this.indicator);

    this.setupInput();
  }

  setupInput() {
    // Keyboard
    document.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      
      // Reload
      if (e.code === this.keyBindings.reload && !this.isReloading && this.ammo < CONFIG.WEAPON.AMMO_MAX) {
        this.reload();
      }
    });

    document.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
  }

  handleMouseMovement(movementX, movementY, sensitivity) {
    if (!this.isPointerLocked || this.isDead) return;

    this.rotationY -= movementX * sensitivity;
    this.rotationX -= movementY * sensitivity;

    // Clamp vertical rotation
    this.rotationX = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, this.rotationX));
  }

  update(deltaTime) {
    if (this.isDead) {
      this.respawnTimer -= deltaTime * 1000;
      if (this.respawnTimer <= 0) {
        this.respawn();
      }
      return;
    }

    // Movement
    this.updateMovement(deltaTime);

    // Shooting
    if (this.keys[this.keyBindings.shoot] && this.canShoot && !this.isReloading && this.ammo > 0) {
      this.shoot();
    }

    // Sprint
    this.isSprinting = this.keys[this.keyBindings.sprint] && !this.isDead;
  }

  updateMovement(deltaTime) {
    // Gravity
    if (this.mesh.position.y > 0.9) {
      this.velocity.y -= CONFIG.PLAYER.GRAVITY * deltaTime;
      this.isOnGround = false;
    } else {
      this.velocity.y = Math.max(0, this.velocity.y);
      this.mesh.position.y = 0.9;
      this.isOnGround = true;
    }

    // Jump
    if (this.keys[this.keyBindings.jump] && this.isOnGround) {
      this.velocity.y = CONFIG.PLAYER.JUMP_FORCE;
      this.isOnGround = false;
    }

    // Horizontal movement
    let moveX = 0;
    let moveZ = 0;

    const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.rotationY);
    const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.rotationY);

    let moveSpeed = CONFIG.PLAYER.MOVE_SPEED;
    if (this.isSprinting) {
      moveSpeed *= CONFIG.PLAYER.SPRINT_MULTIPLIER;
    }

    if (this.keys[this.keyBindings.forward]) {
      moveX += forward.x;
      moveZ += forward.z;
    }
    if (this.keys[this.keyBindings.backward]) {
      moveX -= forward.x;
      moveZ -= forward.z;
    }
    if (this.keys[this.keyBindings.left]) {
      moveX -= right.x;
      moveZ -= right.z;
    }
    if (this.keys[this.keyBindings.right]) {
      moveX += right.x;
      moveZ += right.z;
    }

    const moveDirection = new THREE.Vector3(moveX, 0, moveZ);
    if (moveDirection.lengthSq() > 0) {
      moveDirection.normalize();
    }

    this.velocity.x = moveDirection.x * moveSpeed;
    this.velocity.z = moveDirection.z * moveSpeed;

    // Apply velocity
    this.mesh.position.x += this.velocity.x * deltaTime;
    this.mesh.position.y += this.velocity.y * deltaTime;
    this.mesh.position.z += this.velocity.z * deltaTime;

    // Keep player in bounds
    const bounds = CONFIG.ARENA.SIZE / 2 - 1;
    this.mesh.position.x = Math.max(-bounds, Math.min(bounds, this.mesh.position.x));
    this.mesh.position.z = Math.max(-bounds, Math.min(bounds, this.mesh.position.z));
  }

  shoot() {
    this.canShoot = false;
    this.ammo--;
    this.lastShotTime = Date.now();

    setTimeout(() => {
      this.canShoot = true;
    }, CONFIG.WEAPON.FIRE_RATE);

    // Auto-reload when empty
    if (this.ammo <= 0) {
      this.reload();
    }

    return this.getShootData();
  }

  getShootData() {
    // Calculate shooting direction
    const direction = new THREE.Vector3(0, 0, -1);
    direction.applyAxisAngle(new THREE.Vector3(1, 0, 0), this.rotationX);
    direction.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.rotationY);

    const spawnPos = this.mesh.position.clone();
    spawnPos.y += CONFIG.PLAYER.EYE_HEIGHT;

    return {
      position: spawnPos,
      direction: direction,
      owner: this
    };
  }

  reload() {
    if (this.isReloading) return;
    
    this.isReloading = true;
    setTimeout(() => {
      this.ammo = CONFIG.WEAPON.AMMO_MAX;
      this.isReloading = false;
    }, CONFIG.WEAPON.RELOAD_TIME);
  }

  takeDamage(amount, attacker) {
    if (this.isDead) return;

    this.health -= amount;
    
    if (this.health <= 0) {
      this.health = 0;
      this.die(attacker);
    }
  }

  die(killer) {
    this.isDead = true;
    this.deaths++;
    this.respawnTimer = CONFIG.PLAYER.RESPAWN_TIME;
    
    if (killer && killer !== this) {
      killer.kills++;
    }
  }

  respawn() {
    this.isDead = false;
    this.health = CONFIG.PLAYER.MAX_HEALTH;
    this.ammo = CONFIG.WEAPON.AMMO_MAX;
    this.isReloading = false;
    this.mesh.position.copy(this.spawnPos);
    this.velocity.set(0, 0, 0);
  }

  getCameraPosition() {
    return new THREE.Vector3(
      this.mesh.position.x,
      this.mesh.position.y + CONFIG.PLAYER.EYE_HEIGHT,
      this.mesh.position.z
    );
  }
}
