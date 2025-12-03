// Game configuration and constants

export const CONFIG = {
  // Player settings
  PLAYER: {
    MOVE_SPEED: 8,
    SPRINT_MULTIPLIER: 1.6,
    JUMP_FORCE: 12,
    GRAVITY: 35,
    EYE_HEIGHT: 0.8,
    MAX_HEALTH: 100,
    RESPAWN_TIME: 3000, // ms
  },

  // Weapon settings
  WEAPON: {
    DAMAGE: 25,
    FIRE_RATE: 300, // ms between shots
    PROJECTILE_SPEED: 40,
    PROJECTILE_LIFETIME: 3000, // ms
    PROJECTILE_GRAVITY: 15,
    AMMO_MAX: 30,
    RELOAD_TIME: 2000, // ms
  },

  // Arena settings
  ARENA: {
    SIZE: 50,
    WALL_HEIGHT: 8,
    PLATFORM_HEIGHT: 3,
  },

  // Colors
  COLORS: {
    PLAYER1: 0x00aaff,
    PLAYER2: 0xff4444,
    ARENA_WALL: 0x4499ff,
    ARENA_FLOOR: 0x88bbff,
    PLATFORM: 0x5588cc,
    PROJECTILE1: 0xffff00,
    PROJECTILE2: 0xff8800,
  },

  // Spawn positions
  SPAWNS: {
    PLAYER1: { x: -20, y: 1, z: -20 },
    PLAYER2: { x: 20, y: 1, z: 20 },
  }
};
