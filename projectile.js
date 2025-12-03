import * as THREE from 'three';
import { CONFIG } from './config.js';

export class Projectile {
  constructor(position, direction, owner, color) {
    this.owner = owner;
    this.velocity = direction.clone().multiplyScalar(CONFIG.WEAPON.PROJECTILE_SPEED);
    this.lifetime = CONFIG.WEAPON.PROJECTILE_LIFETIME;
    this.active = true;

    // Create projectile mesh (glowing sphere)
    const geometry = new THREE.SphereGeometry(0.15, 8, 8);
    const material = new THREE.MeshBasicMaterial({ 
      color: color,
      emissive: color,
      emissiveIntensity: 1
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(position);

    // Add a point light for glow effect
    this.light = new THREE.PointLight(color, 1, 3);
    this.mesh.add(this.light);

    // Trail effect
    this.trailGeometry = new THREE.BufferGeometry();
    this.trailPositions = [];
    this.maxTrailLength = 10;
    
    const trailMaterial = new THREE.LineBasicMaterial({ 
      color: color,
      transparent: true,
      opacity: 0.6
    });
    this.trail = new THREE.Line(this.trailGeometry, trailMaterial);
  }

  update(deltaTime, scene) {
    if (!this.active) return;

    // Apply gravity to projectile
    this.velocity.y -= CONFIG.WEAPON.PROJECTILE_GRAVITY * deltaTime;

    // Update position
    this.mesh.position.x += this.velocity.x * deltaTime;
    this.mesh.position.y += this.velocity.y * deltaTime;
    this.mesh.position.z += this.velocity.z * deltaTime;

    // Update trail
    this.trailPositions.push(this.mesh.position.clone());
    if (this.trailPositions.length > this.maxTrailLength) {
      this.trailPositions.shift();
    }
    
    const positions = new Float32Array(this.trailPositions.length * 3);
    this.trailPositions.forEach((pos, i) => {
      positions[i * 3] = pos.x;
      positions[i * 3 + 1] = pos.y;
      positions[i * 3 + 2] = pos.z;
    });
    this.trailGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Decrease lifetime
    this.lifetime -= deltaTime * 1000;
    if (this.lifetime <= 0) {
      this.destroy(scene);
      return;
    }

    // Check collision with ground
    if (this.mesh.position.y < 0) {
      this.destroy(scene);
      return;
    }

    // Check collision with walls
    const bounds = CONFIG.ARENA.SIZE / 2;
    if (Math.abs(this.mesh.position.x) > bounds || Math.abs(this.mesh.position.z) > bounds) {
      this.destroy(scene);
      return;
    }
  }

  checkPlayerCollision(player) {
    if (!this.active || player === this.owner || player.isDead) {
      return false;
    }

    const distance = this.mesh.position.distanceTo(player.mesh.position);
    if (distance < 0.6) { // Collision radius
      return true;
    }
    return false;
  }

  destroy(scene) {
    this.active = false;
    scene.remove(this.mesh);
    scene.remove(this.trail);
  }
}
