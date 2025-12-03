import * as THREE from 'three';
import { CONFIG } from './config.js';

export class Arena {
  constructor(scene) {
    this.scene = scene;
    this.buildArena();
  }

  buildArena() {
    const size = CONFIG.ARENA.SIZE;
    const wallHeight = CONFIG.ARENA.WALL_HEIGHT;

    // Floor
    const floorGeometry = new THREE.BoxGeometry(size, 0.5, size);
    const floorMaterial = new THREE.MeshStandardMaterial({ 
      color: CONFIG.COLORS.ARENA_FLOOR,
      metalness: 0.3,
      roughness: 0.7
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.position.y = -0.25;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Walls
    const wallMaterial = new THREE.MeshStandardMaterial({ 
      color: CONFIG.COLORS.ARENA_WALL,
      metalness: 0.2,
      roughness: 0.6
    });

    // North wall
    const northWall = new THREE.Mesh(
      new THREE.BoxGeometry(size, wallHeight, 1),
      wallMaterial
    );
    northWall.position.set(0, wallHeight / 2, -size / 2);
    northWall.castShadow = true;
    this.scene.add(northWall);

    // South wall
    const southWall = new THREE.Mesh(
      new THREE.BoxGeometry(size, wallHeight, 1),
      wallMaterial
    );
    southWall.position.set(0, wallHeight / 2, size / 2);
    southWall.castShadow = true;
    this.scene.add(southWall);

    // East wall
    const eastWall = new THREE.Mesh(
      new THREE.BoxGeometry(1, wallHeight, size),
      wallMaterial
    );
    eastWall.position.set(size / 2, wallHeight / 2, 0);
    eastWall.castShadow = true;
    this.scene.add(eastWall);

    // West wall
    const westWall = new THREE.Mesh(
      new THREE.BoxGeometry(1, wallHeight, size),
      wallMaterial
    );
    westWall.position.set(-size / 2, wallHeight / 2, 0);
    westWall.castShadow = true;
    this.scene.add(westWall);

    // Add some platforms for vertical gameplay
    this.addPlatforms();

    // Add decorative elements
    this.addDecorations();
  }

  addPlatforms() {
    const platformMaterial = new THREE.MeshStandardMaterial({ 
      color: CONFIG.COLORS.PLATFORM,
      metalness: 0.4,
      roughness: 0.5
    });

    // Center elevated platform
    const centerPlatform = new THREE.Mesh(
      new THREE.BoxGeometry(8, 0.5, 8),
      platformMaterial
    );
    centerPlatform.position.set(0, CONFIG.ARENA.PLATFORM_HEIGHT, 0);
    centerPlatform.castShadow = true;
    centerPlatform.receiveShadow = true;
    this.scene.add(centerPlatform);

    // Corner platforms
    const cornerPositions = [
      { x: -15, z: -15 },
      { x: 15, z: -15 },
      { x: -15, z: 15 },
      { x: 15, z: 15 }
    ];

    cornerPositions.forEach(pos => {
      const platform = new THREE.Mesh(
        new THREE.BoxGeometry(6, 0.5, 6),
        platformMaterial
      );
      platform.position.set(pos.x, CONFIG.ARENA.PLATFORM_HEIGHT * 0.6, pos.z);
      platform.castShadow = true;
      platform.receiveShadow = true;
      this.scene.add(platform);
    });

    // Side platforms
    const sidePlatforms = [
      { x: 0, z: -18, width: 10, depth: 4 },
      { x: 0, z: 18, width: 10, depth: 4 },
      { x: -18, z: 0, width: 4, depth: 10 },
      { x: 18, z: 0, width: 4, depth: 10 }
    ];

    sidePlatforms.forEach(plat => {
      const platform = new THREE.Mesh(
        new THREE.BoxGeometry(plat.width, 0.5, plat.depth),
        platformMaterial
      );
      platform.position.set(plat.x, CONFIG.ARENA.PLATFORM_HEIGHT * 1.2, plat.z);
      platform.castShadow = true;
      platform.receiveShadow = true;
      this.scene.add(platform);
    });
  }

  addDecorations() {
    // Add some pillars/columns
    const pillarMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x3366aa,
      metalness: 0.5,
      roughness: 0.4
    });

    const pillarPositions = [
      { x: -10, z: -10 },
      { x: 10, z: -10 },
      { x: -10, z: 10 },
      { x: 10, z: 10 }
    ];

    pillarPositions.forEach(pos => {
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.7, 6, 8),
        pillarMaterial
      );
      pillar.position.set(pos.x, 3, pos.z);
      pillar.castShadow = true;
      this.scene.add(pillar);

      // Add a glowing top
      const pillarTop = new THREE.Mesh(
        new THREE.CylinderGeometry(0.6, 0.5, 0.3, 8),
        new THREE.MeshBasicMaterial({ 
          color: 0x00ffff,
          emissive: 0x00ffff,
          emissiveIntensity: 0.5
        })
      );
      pillarTop.position.set(pos.x, 6.2, pos.z);
      this.scene.add(pillarTop);

      // Add point light on pillar
      const light = new THREE.PointLight(0x00ffff, 0.5, 8);
      light.position.set(pos.x, 6.5, pos.z);
      this.scene.add(light);
    });
  }
}
