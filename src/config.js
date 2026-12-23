export const GAME_WIDTH = 900;
export const GAME_HEIGHT = 1040;
export const PLAYFIELD_TOP = 64;
export const PLAYFIELD_BOTTOM = 975;
export const SECTORS_PER_ROUND = 3; // 3 Bosses per Große Runde -> Slipstream Wormhole + Hangar!
export const TOTAL_CAMPAIGN_SECTORS = 12; // 4 Große Runden = 12 einzigartige Sektoren!

export const PLAYER_SHIPS = {
  vanguard: {
    id: 'vanguard',
    name: 'Vanguard-Klasse',
    role: 'Forschungskreuzer',
    sprite: 'assets/ships/player_vanguard_cruiser.png',
    width: 60,
    height: 98,
    speed: 440,
    fireCooldown: 0.165,
    shieldDuration: 2.6,
    shieldCooldown: 7.2,
    lives: 3,
    phaserColor: '#4be4ff',
    thrusters: [
      { x: -16, y: 42 },
      { x: 16, y: 42 },
    ],
    stats: { speed: 78, firepower: 80, shield: 86 },
  },
  aegis: {
    id: 'aegis',
    name: 'Aegis-Klasse',
    role: 'Taktische Eskorte',
    sprite: 'assets/ships/player_aegis_escort.png?v=2.1',
    width: 72,
    height: 80,
    speed: 515,
    fireCooldown: 0.138,
    shieldDuration: 2.1,
    shieldCooldown: 5.8,
    lives: 3,
    phaserColor: '#66f2ff',
    thrusters: [
      { x: -10, y: 36 },
      { x: 10, y: 36 },
    ],
    stats: { speed: 92, firepower: 86, shield: 76 },
  },
  nova: {
    id: 'nova',
    name: 'Nova-Klasse',
    role: 'Schwerer Abfangjäger',
    sprite: 'assets/ships/player_nova_interceptor.png?v=2.1',
    width: 72,
    height: 84,
    speed: 420,
    fireCooldown: 0.175,
    shieldDuration: 2.3,
    shieldCooldown: 6.8,
    lives: 4,
    phaserColor: '#7be8ff',
    damageMult: 1.24,
    thrusters: [
      { x: -13, y: 38 },
      { x: 13, y: 38 },
    ],
    stats: { speed: 74, firepower: 92, shield: 82 },
  },
  odyssey: {
    id: 'odyssey',
    name: 'Odyssey-Klasse',
    role: 'Langstrecken-Explorer',
    sprite: 'assets/ships/player_odyssey_explorer.png',
    width: 68,
    height: 94,
    speed: 550,
    fireCooldown: 0.128,
    shieldDuration: 2.4,
    shieldCooldown: 5.5,
    lives: 3,
    phaserColor: '#58f0ff',
    damageMult: 1.08,
    thrusters: [
      { x: -20, y: 40 },
      { x: 20, y: 40 },
    ],
    stats: { speed: 100, firepower: 90, shield: 84 },
  },
  valiant: {
    id: 'valiant',
    name: 'Valiant-Klasse',
    role: 'Angriffs-Kreuzer',
    sprite: 'assets/ships/player_valiant_cruiser.png',
    width: 76,
    height: 94,
    speed: 445,
    fireCooldown: 0.148,
    shieldDuration: 2.7,
    shieldCooldown: 6.0,
    lives: 4,
    phaserColor: '#62eaff',
    damageMult: 1.32,
    thrusters: [
      { x: -22, y: 40 },
      { x: 0, y: 42 },
      { x: 22, y: 40 },
    ],
    stats: { speed: 80, firepower: 100, shield: 90 },
  },
  titan: {
    id: 'titan',
    name: 'Titan-Klasse',
    role: 'Schwere Schlacht-Eskorte',
    sprite: 'assets/ships/player_titan_brawler.png',
    width: 72,
    height: 92,
    speed: 395,
    fireCooldown: 0.168,
    shieldDuration: 3.2,
    shieldCooldown: 5.2,
    lives: 5,
    phaserColor: '#86f2ff',
    damageMult: 1.35,
    thrusters: [
      { x: -12, y: 40 },
      { x: 12, y: 40 },
    ],
    stats: { speed: 68, firepower: 98, shield: 100 },
  },
};

export const DIFFICULTY_MODES = {
  easy: {
    id: 'easy',
    label: 'ENTSPANNT',
    enemyShotSpeed: 0.78,
    enemyFireRate: 1.45,
    maxEnemyShotsMult: 0.75,
    enemyHpMult: 0.85,
    diveSpeedMult: 0.82,
    extraLives: 1,
  },
  normal: {
    id: 'normal',
    label: 'ARCADE',
    enemyShotSpeed: 1.0,
    enemyFireRate: 1.0,
    maxEnemyShotsMult: 1.0,
    enemyHpMult: 1.0,
    diveSpeedMult: 1.0,
    extraLives: 0,
  },
  hard: {
    id: 'hard',
    label: 'VETERAN',
    enemyShotSpeed: 1.18,
    enemyFireRate: 0.72,
    maxEnemyShotsMult: 1.4,
    enemyHpMult: 1.2,
    diveSpeedMult: 1.15,
    extraLives: 0,
  },
};

// All 42 Distinct Enemy Ship Classes grouped by Alien Empire!
export const ENEMY_TYPES = {
  // --- SEKTOR 1: Phoenix / Raider / Klingon Frontier ---
  emerald_raptor: {
    id: 'emerald_raptor', name: 'Emerald Raptor', sprite: 'assets/ships/enemy_emerald_raptor.png',
    width: 66, height: 62, hp: 1, score: 150, shotColor: '#ff5d38', shotSpeed: 310, diveSpeed: 235, fireRate: 3.1, dropChance: 0.14,
  },
  verdant_warbird: {
    id: 'verdant_warbird', name: 'Verdant Warbird', sprite: 'assets/ships/enemy_verdant_warbird.png',
    width: 78, height: 76, hp: 2, score: 210, shotColor: '#66ff58', shotSpeed: 335, diveSpeed: 255, fireRate: 2.8, twinShot: true, dropChance: 0.18,
  },
  gilded_crescent: {
    id: 'gilded_crescent', name: 'Gilded Crescent', sprite: 'assets/ships/enemy_gilded_crescent.png',
    width: 72, height: 70, hp: 2, score: 220, shotColor: '#df6bff', shotSpeed: 330, diveSpeed: 225, fireRate: 2.8, twinShot: true, dropChance: 0.26,
  },
  rust_predator: {
    id: 'rust_predator', name: 'Rust Predator', sprite: 'assets/ships/enemy_rust_predator.png',
    width: 76, height: 92, hp: 3, score: 290, shotColor: '#58ff6a', shotSpeed: 365, diveSpeed: 270, fireRate: 2.35, twinShot: true, dropChance: 0.19,
  },
  iron_warhawk: {
    id: 'iron_warhawk', name: 'Iron Warhawk', sprite: 'assets/ships/enemy_iron_warhawk.png',
    width: 78, height: 78, hp: 4, score: 340, shotColor: '#ff3d4e', shotSpeed: 380, diveSpeed: 255, fireRate: 2.15, twinShot: true, dropChance: 0.18,
  },
  crimson_falcon: {
    id: 'crimson_falcon', name: 'Crimson Falcon', sprite: 'assets/ships/enemy_crimson_falcon.png',
    width: 88, height: 84, hp: 6, score: 480, shotColor: '#ff70c8', shotSpeed: 375, diveSpeed: 225, fireRate: 1.9, hasRegenShield: true, spreadShot: true, dropChance: 0.24,
  },
  emerald_phoenix: {
    id: 'emerald_phoenix', name: 'Emerald Seraph', sprite: 'assets/ships/enemy_emerald_phoenix.png',
    width: 78, height: 74, hp: 2, score: 220, shotColor: '#58ffd4', shotSpeed: 345, diveSpeed: 265, fireRate: 2.75, twinShot: true, dropChance: 0.18,
  },
  starhawk_raider: {
    id: 'starhawk_raider', name: 'Starhawk Raider', sprite: 'assets/ships/enemy_starhawk_raider.png',
    width: 76, height: 78, hp: 3, score: 280, shotColor: '#48dcff', shotSpeed: 375, diveSpeed: 295, fireRate: 2.3, twinShot: true, dropChance: 0.19,
  },
  horizon_disc: {
    id: 'horizon_disc', name: 'Horizon Diskus', sprite: 'assets/ships/enemy_horizon_disc.png',
    width: 84, height: 88, hp: 6, score: 460, shotColor: '#56e8ff', shotSpeed: 375, diveSpeed: 220, fireRate: 2.0, hasRegenShield: true, spreadShot: true, dropChance: 0.25,
  },

  // --- SEKTOR 2: Solaris Desert Scorpion Armada ---
  solaris_scout: {
    id: 'solaris_scout', name: 'Solaris Scout', sprite: 'assets/ships/enemy_solaris_scout.png',
    width: 72, height: 78, hp: 2, score: 230, shotColor: '#ffae42', shotSpeed: 350, diveSpeed: 265, fireRate: 2.6, twinShot: true, dropChance: 0.18,
  },
  solar_mantis: {
    id: 'solar_mantis', name: 'Solar Mantis', sprite: 'assets/ships/enemy_solar_mantis.png',
    width: 76, height: 82, hp: 3, score: 290, shotColor: '#ff7d26', shotSpeed: 360, diveSpeed: 270, fireRate: 2.35, spreadShot: true, dropChance: 0.19,
  },
  solaris_gunship: {
    id: 'solaris_gunship', name: 'Solaris Gunship', sprite: 'assets/ships/enemy_solaris_gunship.png',
    width: 78, height: 92, hp: 4, score: 360, shotColor: '#ff962e', shotSpeed: 375, diveSpeed: 250, fireRate: 2.1, twinShot: true, dropChance: 0.21,
  },
  ochre_scorpion: {
    id: 'ochre_scorpion', name: 'Ochre Scorpion', sprite: 'assets/ships/enemy_ochre_scorpion.png',
    width: 72, height: 94, hp: 4, score: 340, shotColor: '#ffbf38', shotSpeed: 365, diveSpeed: 245, fireRate: 2.25, twinShot: true, dropChance: 0.2,
  },
  solaris_scarab: {
    id: 'solaris_scarab', name: 'Solaris Scarab', sprite: 'assets/ships/enemy_solaris_scarab.png',
    width: 82, height: 96, hp: 6, score: 470, shotColor: '#ffb838', shotSpeed: 385, diveSpeed: 225, fireRate: 1.95, spreadShot: true, dropChance: 0.24,
  },
  solaris_behemoth: {
    id: 'solaris_behemoth', name: 'Solaris Behemoth', sprite: 'assets/ships/enemy_solaris_behemoth.png',
    width: 92, height: 102, hp: 9, score: 660, shotColor: '#ff8a24', shotSpeed: 405, diveSpeed: 195, fireRate: 1.75, hasRegenShield: true, beamBurst: true, dropChance: 0.3,
  },

  // --- SEKTOR 3: Imperial Quantum Warbird Armada ---
  imperial_dart: {
    id: 'imperial_dart', name: 'Imperial Dart', sprite: 'assets/ships/enemy_imperial_dart.png',
    width: 74, height: 70, hp: 2, score: 250, shotColor: '#48ffbe', shotSpeed: 365, diveSpeed: 285, fireRate: 2.5, cloakOnDive: true, dropChance: 0.18,
  },
  jade_sovereign: {
    id: 'jade_sovereign', name: 'Jade Sovereign', sprite: 'assets/ships/enemy_jade_sovereign.png',
    width: 78, height: 70, hp: 3, score: 300, shotColor: '#48ff9b', shotSpeed: 365, diveSpeed: 270, fireRate: 2.35, cloakOnDive: true, spreadShot: true, dropChance: 0.18,
  },
  imperial_striker: {
    id: 'imperial_striker', name: 'Imperial Striker', sprite: 'assets/ships/enemy_imperial_striker.png',
    width: 78, height: 84, hp: 4, score: 370, shotColor: '#58ffd4', shotSpeed: 380, diveSpeed: 265, fireRate: 2.1, twinShot: true, dropChance: 0.21,
  },
  imperial_bomber: {
    id: 'imperial_bomber', name: 'Imperial Bomber', sprite: 'assets/ships/enemy_imperial_bomber.png',
    width: 84, height: 80, hp: 5, score: 420, shotColor: '#3cffb8', shotSpeed: 385, diveSpeed: 240, fireRate: 1.95, spreadShot: true, dropChance: 0.22,
  },
  imperial_frigate: {
    id: 'imperial_frigate', name: 'Imperial Frigate', sprite: 'assets/ships/enemy_imperial_frigate.png',
    width: 82, height: 96, hp: 6, score: 490, shotColor: '#58ffec', shotSpeed: 395, diveSpeed: 225, fireRate: 1.85, twinShot: true, dropChance: 0.24,
  },
  imperial_valkyrie: {
    id: 'imperial_valkyrie', name: 'Imperial Valkyrie', sprite: 'assets/ships/enemy_imperial_valkyrie.png',
    width: 84, height: 96, hp: 7, score: 540, shotColor: '#4dff9e', shotSpeed: 400, diveSpeed: 235, fireRate: 1.8, cloakOnDive: true, spreadShot: true, dropChance: 0.26,
  },
  imperial_archon: {
    id: 'imperial_archon', name: 'Imperial Archon', sprite: 'assets/ships/enemy_imperial_archon.png',
    width: 94, height: 102, hp: 10, score: 720, shotColor: '#4dffcf', shotSpeed: 415, diveSpeed: 205, fireRate: 1.7, hasRegenShield: true, beamBurst: true, dropChance: 0.32,
  },

  // --- SEKTOR 4: Cybernetic Nexus Collective ---
  nexus_drone: {
    id: 'nexus_drone', name: 'Nexus Drone', sprite: 'assets/ships/enemy_nexus_drone.png',
    width: 72, height: 76, hp: 3, score: 290, shotColor: '#5cff6e', shotSpeed: 375, diveSpeed: 255, fireRate: 2.3, twinShot: true, dropChance: 0.19,
  },
  nexus_enforcer: {
    id: 'nexus_enforcer', name: 'Nexus Enforcer', sprite: 'assets/ships/enemy_nexus_enforcer.png',
    width: 72, height: 96, hp: 5, score: 410, shotColor: '#48ff7a', shotSpeed: 395, diveSpeed: 235, fireRate: 2.0, beamBurst: true, dropChance: 0.22,
  },
  nexus_cube: {
    id: 'nexus_cube', name: 'Nexus Cube', sprite: 'assets/ships/enemy_nexus_cube.png',
    width: 82, height: 96, hp: 8, score: 580, shotColor: '#3cff74', shotSpeed: 410, diveSpeed: 185, fireRate: 1.8, beamBurst: true, dropChance: 0.26,
  },
  obsidian_monolith: {
    id: 'obsidian_monolith', name: 'Obsidian Monolith', sprite: 'assets/ships/enemy_obsidian_monolith.png',
    width: 86, height: 94, hp: 9, score: 650, shotColor: '#3cff74', shotSpeed: 420, diveSpeed: 175, fireRate: 1.75, beamBurst: true, dropChance: 0.28,
  },
  bastion_fortress: {
    id: 'bastion_fortress', name: 'Bastion Festung', sprite: 'assets/ships/enemy_bastion_fortress.png',
    width: 90, height: 98, hp: 10, score: 740, shotColor: '#48dcff', shotSpeed: 425, diveSpeed: 170, fireRate: 1.7, beamBurst: true, dropChance: 0.3,
  },
  nexus_sphere: {
    id: 'nexus_sphere', name: 'Nexus Sphere', sprite: 'assets/ships/enemy_nexus_sphere.png',
    width: 88, height: 96, hp: 11, score: 780, shotColor: '#66ff7a', shotSpeed: 425, diveSpeed: 190, fireRate: 1.65, hasRegenShield: true, beamBurst: true, dropChance: 0.34,
  },

  // --- SEKTOR 5: Void Kraken Abyssal Armada ---
  void_stinger: {
    id: 'void_stinger', name: 'Void Stinger', sprite: 'assets/ships/enemy_void_stinger.png',
    width: 72, height: 86, hp: 3, score: 310, shotColor: '#c46bff', shotSpeed: 385, diveSpeed: 280, fireRate: 2.25, twinShot: true, dropChance: 0.2,
  },
  bronze_leviathan: {
    id: 'bronze_leviathan', name: 'Bronze Leviathan', sprite: 'assets/ships/enemy_bronze_leviathan.png',
    width: 68, height: 94, hp: 5, score: 430, shotColor: '#ff4db8', shotSpeed: 385, diveSpeed: 235, fireRate: 1.95, twinShot: true, dropChance: 0.24,
  },
  void_reaper: {
    id: 'void_reaper', name: 'Void Reaper', sprite: 'assets/ships/enemy_void_reaper.png',
    width: 76, height: 96, hp: 6, score: 490, shotColor: '#b85cff', shotSpeed: 395, diveSpeed: 250, fireRate: 1.9, spreadShot: true, dropChance: 0.24,
  },
  void_crescent: {
    id: 'void_crescent', name: 'Void Crescent', sprite: 'assets/ships/enemy_void_crescent.png',
    width: 90, height: 86, hp: 8, score: 620, shotColor: '#d075ff', shotSpeed: 405, diveSpeed: 220, fireRate: 1.75, hasRegenShield: true, spreadShot: true, dropChance: 0.28,
  },
  void_kraken: {
    id: 'void_kraken', name: 'Void Kraken', sprite: 'assets/ships/enemy_void_kraken.png',
    width: 98, height: 96, hp: 10, score: 800, shotColor: '#b85cff', shotSpeed: 410, diveSpeed: 195, fireRate: 1.68, beamBurst: true, dropChance: 0.34,
  },
  void_hydra: {
    id: 'void_hydra', name: 'Void Hydra', sprite: 'assets/ships/enemy_void_hydra.png',
    width: 96, height: 96, hp: 12, score: 920, shotColor: '#df6bff', shotSpeed: 420, diveSpeed: 190, fireRate: 1.6, hasRegenShield: true, beamBurst: true, dropChance: 0.38,
  },

  // --- SEKTOR 6: Iron Hegemony Imperial Fleet ---
  hegemony_fighter: {
    id: 'hegemony_fighter', name: 'Hegemony Fighter', sprite: 'assets/ships/enemy_hegemony_fighter.png',
    width: 72, height: 65, hp: 2, score: 260, shotColor: '#ff3e55', shotSpeed: 385, diveSpeed: 295, fireRate: 2.35, twinShot: true, dropChance: 0.19,
  },
  hegemony_shuttle: {
    id: 'hegemony_shuttle', name: 'Hegemony Shuttle', sprite: 'assets/ships/enemy_hegemony_shuttle.png',
    width: 82, height: 62, hp: 3, score: 320, shotColor: '#5ce8ff', shotSpeed: 380, diveSpeed: 265, fireRate: 2.25, twinShot: true, dropChance: 0.21,
  },
  hegemony_interceptor: {
    id: 'hegemony_interceptor', name: 'Hegemony Interceptor', sprite: 'assets/ships/enemy_hegemony_interceptor.png',
    width: 78, height: 70, hp: 4, score: 390, shotColor: '#ff3048', shotSpeed: 405, diveSpeed: 305, fireRate: 2.0, twinShot: true, dropChance: 0.22,
  },
  hegemony_striker: {
    id: 'hegemony_striker', name: 'Hegemony Striker', sprite: 'assets/ships/enemy_hegemony_striker.png',
    width: 86, height: 62, hp: 5, score: 450, shotColor: '#4dff9e', shotSpeed: 395, diveSpeed: 265, fireRate: 1.95, spreadShot: true, dropChance: 0.24,
  },
  hegemony_bomber: {
    id: 'hegemony_bomber', name: 'Hegemony Bomber', sprite: 'assets/ships/enemy_hegemony_bomber.png',
    width: 84, height: 68, hp: 7, score: 560, shotColor: '#ff6a38', shotSpeed: 395, diveSpeed: 230, fireRate: 1.85, spreadShot: true, dropChance: 0.26,
  },
  hegemony_gunship: {
    id: 'hegemony_gunship', name: 'Hegemony Gunship', sprite: 'assets/ships/enemy_hegemony_gunship.png',
    width: 90, height: 72, hp: 8, score: 640, shotColor: '#58e4ff', shotSpeed: 410, diveSpeed: 225, fireRate: 1.78, hasRegenShield: true, twinShot: true, dropChance: 0.28,
  },
  hegemony_vanguard: {
    id: 'hegemony_vanguard', name: 'Hegemony Vanguard', sprite: 'assets/ships/enemy_hegemony_vanguard.png',
    width: 88, height: 70, hp: 9, score: 740, shotColor: '#ff4258', shotSpeed: 420, diveSpeed: 245, fireRate: 1.7, beamBurst: true, dropChance: 0.31,
  },
  hegemony_frigate: {
    id: 'hegemony_frigate', name: 'Hegemony Frigate', sprite: 'assets/ships/enemy_hegemony_frigate.png',
    width: 98, height: 72, hp: 11, score: 880, shotColor: '#52ff8a', shotSpeed: 425, diveSpeed: 200, fireRate: 1.62, hasRegenShield: true, beamBurst: true, dropChance: 0.35,
  },
};

export const BOSS_ROSTER = [
  {
    id: 'boss_phoenix_dreadnought',
    name: 'PHOENIX DREADNOUGHT',
    sprite: 'assets/ships/boss_phoenix_dreadnought.png',
    width: 520, height: 282, baseCoreHp: 72, turretHp: 17, beltSegments: 14, armorBlocks: 9, score: 6500,
    shotColor: '#ffae42', turretColor: '#ff6347', coreGlow: '#ffd86b', beltColor: '#4be4ff',
    snakePool: ['emerald_raptor', 'verdant_warbird', 'rust_predator'],
  },
  {
    id: 'boss_solaris_overlord',
    name: 'SOLARIS OVERLORD',
    sprite: 'assets/ships/boss_solaris_overlord.png',
    width: 510, height: 322, baseCoreHp: 82, turretHp: 19, beltSegments: 14, armorBlocks: 9, score: 8000,
    shotColor: '#ffbf38', turretColor: '#ff7d26', coreGlow: '#ffae42', beltColor: '#ff9a3c',
    snakePool: ['solaris_scout', 'solar_mantis', 'solaris_gunship'],
  },
  {
    id: 'boss_imperial_warbird',
    name: 'IMPERIAL SUPER-WARBIRD',
    sprite: 'assets/ships/boss_imperial_warbird.png',
    width: 540, height: 306, baseCoreHp: 88, turretHp: 21, beltSegments: 14, armorBlocks: 9, score: 9500,
    shotColor: '#48ff9b', turretColor: '#58ffd4', coreGlow: '#58ffd4', beltColor: '#4dff9e',
    snakePool: ['imperial_dart', 'imperial_striker', 'jade_sovereign'],
  },
  {
    id: 'boss_nexus_collective',
    name: 'NEXUS COLLECTIVE',
    sprite: 'assets/ships/boss_nexus_collective.png',
    width: 544, height: 306, baseCoreHp: 96, turretHp: 23, beltSegments: 14, armorBlocks: 9, score: 11000,
    shotColor: '#3cff74', turretColor: '#98ff66', coreGlow: '#4dff9e', beltColor: '#3cff74',
    snakePool: ['nexus_drone', 'nexus_enforcer', 'nexus_cube'],
  },
  {
    id: 'boss_void_leviathan',
    name: 'VOID LEVIATHAN',
    sprite: 'assets/ships/boss_void_leviathan.png',
    width: 546, height: 316, baseCoreHp: 108, turretHp: 25, beltSegments: 14, armorBlocks: 9, score: 14000,
    shotColor: '#c46bff', turretColor: '#ff4db8', coreGlow: '#d580ff', beltColor: '#b85cff',
    snakePool: ['void_stinger', 'void_reaper', 'bronze_leviathan'],
  },
  {
    id: 'boss_hegemony_dreadnought',
    name: 'HEGEMONY DREADNOUGHT',
    sprite: 'assets/ships/boss_hegemony_dreadnought.png',
    width: 550, height: 330, baseCoreHp: 118, turretHp: 26, beltSegments: 14, armorBlocks: 9, score: 16500,
    shotColor: '#52ff8a', turretColor: '#ff4258', coreGlow: '#52ff8a', beltColor: '#5ce8ff',
    snakePool: ['hegemony_fighter', 'hegemony_interceptor', 'hegemony_shuttle'],
  },
  {
    id: 'boss_omega_citadel',
    name: 'OMEGA CITADEL',
    sprite: 'assets/ships/boss_nexus_citadel.png',
    width: 540, height: 300, baseCoreHp: 130, turretHp: 28, beltSegments: 14, armorBlocks: 9, score: 20000,
    shotColor: '#48ff9b', turretColor: '#ffae42', coreGlow: '#66ff9e', beltColor: '#4be4ff',
    snakePool: ['hegemony_fighter', 'imperial_dart', 'void_stinger', 'solaris_scout'],
  },
];

export const BOSS_CONFIG = BOSS_ROSTER[0];

export function getBossForSector(sector = 1) {
  return BOSS_ROSTER[(Math.max(1, sector) - 1) % BOSS_ROSTER.length];
}

// Distinct 5-Wave Faction Campaigns for EVERY Sector (3 Sectors = 1 Große Runde -> Slipstream Wormhole!)
const SECTOR_CAMPAIGNS = [
  // SEKTOR 1 (Runde 1, Boss 1: Phoenix Dreadnought)
  [
    {
      wave: 1, title: 'GRENZ-AUFKLÄRUNG', subtitle: 'Ruhiger Einstieg – Verdant Warbirds, Raptors & Gilded Crescents',
      type: 'formation',
      rows: [
        { type: 'gilded_crescent', count: 3, y: 150 },
        { type: 'verdant_warbird', count: 4, y: 236 },
        { type: 'emerald_raptor', count: 4, y: 318 },
      ],
      maxDivers: 1, diveInterval: 4.4, firstDiveDelay: 3.8, maxEnemyShots: 2, globalShotCooldown: 1.25,
      shotSpeedMult: 0.78, diveSpeedMult: 0.76, singleShotOnly: true,
    },
    {
      wave: 2, title: 'RAUBVOGEL-GESCHWADER', subtitle: 'Rust Predators, Iron Warhawks & Emerald Seraphs greifen an',
      type: 'formation',
      rows: [
        { type: 'rust_predator', count: 4, y: 148 },
        { type: 'iron_warhawk', count: 4, y: 242 },
        { type: 'emerald_phoenix', count: 5, y: 332 },
      ],
      maxDivers: 2, diveInterval: 3.1, firstDiveDelay: 2.5, maxEnemyShots: 4, globalShotCooldown: 0.88,
      shotSpeedMult: 0.88, diveSpeedMult: 0.86,
    },
    {
      wave: 3, title: 'PHÖNIX-SCHWINGEN', subtitle: 'Crimson Falcons, Starhawk Raiders & Horizon Diskus-Kreuzer',
      type: 'formation',
      rows: [
        { type: 'horizon_disc', count: 3, y: 146 },
        { type: 'crimson_falcon', count: 4, y: 244 },
        { type: 'starhawk_raider', count: 5, y: 336 },
      ],
      maxDivers: 2, diveInterval: 2.5, firstDiveDelay: 2.0, maxEnemyShots: 6, globalShotCooldown: 0.68,
      shotSpeedMult: 0.94, diveSpeedMult: 0.92,
    },
    {
      wave: 4, title: 'DREADNOUGHT-VORHUT', subtitle: 'Durchbreche die letzte Verteidigungslinie vor dem Mutterschiff!',
      type: 'formation',
      rows: [
        { type: 'crimson_falcon', count: 3, y: 142 },
        { type: 'rust_predator', count: 4, y: 240 },
        { type: 'iron_warhawk', count: 5, y: 334 },
      ],
      maxDivers: 3, diveInterval: 2.0, firstDiveDelay: 1.6, maxEnemyShots: 7, globalShotCooldown: 0.54,
      shotSpeedMult: 0.98, diveSpeedMult: 0.96,
    },
    {
      wave: 5, title: 'PHOENIX DREADNOUGHT', subtitle: '1. Schilde & Panzerung  ·  2. Bordkanonen  ·  3. Korpus & Kern!',
      type: 'boss', maxEnemyShots: 12, globalShotCooldown: 0.35,
    },
  ],

  // SEKTOR 2 (Runde 1, Boss 2: Solaris Overlord)
  [
    {
      wave: 1, title: 'SOLARIS-VORSTOSS', subtitle: 'Solaris Scouts & Solar Mantis aus dem Wüstensektor',
      type: 'formation',
      rows: [
        { type: 'solar_mantis', count: 4, y: 150 },
        { type: 'solaris_scout', count: 6, y: 242 },
      ],
      maxDivers: 2, diveInterval: 3.3, firstDiveDelay: 2.6, maxEnemyShots: 4, globalShotCooldown: 0.9,
      shotSpeedMult: 0.88, diveSpeedMult: 0.88,
    },
    {
      wave: 2, title: 'SKORPION-FORMATION', subtitle: 'Zangen-Einflug! Solaris Gunships & Ochre Scorpions flankieren dich',
      type: 'formation', entryPattern: 'pincer',
      rows: [
        { type: 'solaris_gunship', count: 4, y: 146 },
        { type: 'ochre_scorpion', count: 4, y: 246 },
        { type: 'solaris_scout', count: 5, y: 342 },
      ],
      maxDivers: 2, diveInterval: 2.7, firstDiveDelay: 2.2, maxEnemyShots: 5, globalShotCooldown: 0.72,
      shotSpeedMult: 0.94, diveSpeedMult: 0.92,
    },
    {
      wave: 3, title: 'SCARABÄUS-BRIGADE', subtitle: 'Schwere Solaris Scarabs & Gunships im Kreuzfeuer',
      type: 'formation',
      rows: [
        { type: 'solaris_scarab', count: 4, y: 148 },
        { type: 'solaris_gunship', count: 4, y: 252 },
        { type: 'solar_mantis', count: 5, y: 348 },
      ],
      maxDivers: 3, diveInterval: 2.2, firstDiveDelay: 1.8, maxEnemyShots: 7, globalShotCooldown: 0.58,
      shotSpeedMult: 0.98, diveSpeedMult: 0.96,
    },
    {
      wave: 4, title: 'SOLARIS-BEHEMOTHS', subtitle: 'Solaris Behemoths bewachen das Flaggschiff des Wüsten-Imperiums!',
      type: 'formation',
      rows: [
        { type: 'solaris_behemoth', count: 3, y: 146 },
        { type: 'solaris_scarab', count: 4, y: 254 },
        { type: 'ochre_scorpion', count: 4, y: 354 },
      ],
      maxDivers: 3, diveInterval: 1.95, firstDiveDelay: 1.6, maxEnemyShots: 8, globalShotCooldown: 0.5,
      shotSpeedMult: 1.02, diveSpeedMult: 1.0,
    },
    {
      wave: 5, title: 'SOLARIS OVERLORD', subtitle: '1. Schilde & Panzerung  ·  2. Bordkanonen  ·  3. Korpus & Kern!',
      type: 'boss', maxEnemyShots: 12, globalShotCooldown: 0.34,
    },
  ],

  // SEKTOR 3 (Runde 1, Boss 3: Imperial Super-Warbird -> danach Slipstream-Wurmloch!)
  [
    {
      wave: 1, title: 'TARNSCHIRM-ALARM', subtitle: 'Imperial Darts & Jade Sovereigns enttarnen sich!',
      type: 'formation',
      rows: [
        { type: 'jade_sovereign', count: 4, y: 152 },
        { type: 'imperial_dart', count: 6, y: 242 },
      ],
      maxDivers: 2, diveInterval: 2.9, firstDiveDelay: 2.4, maxEnemyShots: 5, globalShotCooldown: 0.82,
      shotSpeedMult: 0.92, diveSpeedMult: 0.92,
    },
    {
      wave: 2, title: 'IMPERIALE STRIKER', subtitle: 'Imperial Strikers & Bombers in geschlossener Formation',
      type: 'formation',
      rows: [
        { type: 'imperial_bomber', count: 4, y: 146 },
        { type: 'imperial_striker', count: 5, y: 244 },
        { type: 'imperial_dart', count: 5, y: 336 },
      ],
      maxDivers: 2, diveInterval: 2.4, firstDiveDelay: 2.0, maxEnemyShots: 6, globalShotCooldown: 0.66,
      shotSpeedMult: 0.96, diveSpeedMult: 0.95,
    },
    {
      wave: 3, title: 'ASTEROIDEN-HINTERHALT', subtitle: 'Asteroiden-Gefecht! Imperiale Fregatten lauern im Trümmergürtel!',
      type: 'formation', asteroidBelt: true,
      rows: [
        { type: 'imperial_valkyrie', count: 3, y: 146 },
        { type: 'imperial_frigate', count: 4, y: 250 },
        { type: 'imperial_bomber', count: 4, y: 348 },
      ],
      maxDivers: 3, diveInterval: 2.1, firstDiveDelay: 1.7, maxEnemyShots: 7, globalShotCooldown: 0.54,
      shotSpeedMult: 1.0, diveSpeedMult: 0.98,
    },
    {
      wave: 4, title: 'ARCHON-EHRENGARDE', subtitle: 'Imperial Archons sichern den Zugang zum Super-Warbird!',
      type: 'formation',
      rows: [
        { type: 'imperial_archon', count: 3, y: 146 },
        { type: 'imperial_valkyrie', count: 4, y: 256 },
        { type: 'imperial_striker', count: 4, y: 356 },
      ],
      maxDivers: 3, diveInterval: 1.85, firstDiveDelay: 1.5, maxEnemyShots: 8, globalShotCooldown: 0.48,
      shotSpeedMult: 1.04, diveSpeedMult: 1.02,
    },
    {
      wave: 5, title: 'IMPERIAL SUPER-WARBIRD', subtitle: 'Letzter Boss von Runde 1 – danach öffnet sich der Slipstream!',
      type: 'boss', maxEnemyShots: 13, globalShotCooldown: 0.33,
    },
  ],

  // SEKTOR 4 (Runde 2, Boss 4: Nexus Citadel)
  [
    {
      wave: 1, title: 'KOLLEKTIV-KONTAKT', subtitle: 'Nexus Drones & Starhawk Raiders im Delta-Quadranten',
      type: 'formation',
      rows: [
        { type: 'nexus_drone', count: 5, y: 152 },
        { type: 'starhawk_raider', count: 6, y: 244 },
      ],
      maxDivers: 2, diveInterval: 2.8, firstDiveDelay: 2.2, maxEnemyShots: 5, globalShotCooldown: 0.78,
      shotSpeedMult: 0.95, diveSpeedMult: 0.94,
    },
    {
      wave: 2, title: 'ASSIMILATIONS-GESCHWADER', subtitle: 'Zangen-Einflug! Nexus Enforcers & Horizon Diskus-Schiffe',
      type: 'formation', entryPattern: 'pincer',
      rows: [
        { type: 'nexus_enforcer', count: 4, y: 146 },
        { type: 'horizon_disc', count: 4, y: 248 },
        { type: 'nexus_drone', count: 5, y: 344 },
      ],
      maxDivers: 2, diveInterval: 2.3, firstDiveDelay: 1.9, maxEnemyShots: 7, globalShotCooldown: 0.62,
      shotSpeedMult: 0.98, diveSpeedMult: 0.96,
    },
    {
      wave: 3, title: 'KUBUS-PHALANX', subtitle: 'Nexus Cubes & Obsidian Monoliths mit Schneidstrahlen!',
      type: 'formation',
      rows: [
        { type: 'nexus_cube', count: 3, y: 146 },
        { type: 'obsidian_monolith', count: 3, y: 252 },
        { type: 'nexus_enforcer', count: 4, y: 354 },
      ],
      maxDivers: 3, diveInterval: 2.0, firstDiveDelay: 1.6, maxEnemyShots: 8, globalShotCooldown: 0.52,
      shotSpeedMult: 1.02, diveSpeedMult: 1.0,
    },
    {
      wave: 4, title: 'SPHÄREN-KOLLEKTIV', subtitle: 'Nexus Spheres & Bastion Festungen vor der Zitadelle!',
      type: 'formation',
      rows: [
        { type: 'nexus_sphere', count: 3, y: 146 },
        { type: 'bastion_fortress', count: 3, y: 254 },
        { type: 'nexus_cube', count: 3, y: 358 },
      ],
      maxDivers: 3, diveInterval: 1.8, firstDiveDelay: 1.5, maxEnemyShots: 9, globalShotCooldown: 0.46,
      shotSpeedMult: 1.05, diveSpeedMult: 1.03,
    },
    {
      wave: 5, title: 'NEXUS COLLECTIVE', subtitle: '1. Schilde & Panzerung  ·  2. Bordkanonen  ·  3. Korpus & Kern!',
      type: 'boss', maxEnemyShots: 13, globalShotCooldown: 0.32,
    },
  ],

  // SEKTOR 5 (Runde 2, Boss 5: Void Leviathan)
  [
    {
      wave: 1, title: 'RISS IM SUBRAUM', subtitle: 'Void Stingers & Bronze Leviathans strömen aus dem Abgrund',
      type: 'formation',
      rows: [
        { type: 'bronze_leviathan', count: 4, y: 148 },
        { type: 'void_stinger', count: 6, y: 246 },
      ],
      maxDivers: 2, diveInterval: 2.6, firstDiveDelay: 2.1, maxEnemyShots: 6, globalShotCooldown: 0.72,
      shotSpeedMult: 0.98, diveSpeedMult: 0.96,
    },
    {
      wave: 2, title: 'VOID-REAPER-SCHWARM', subtitle: 'Void Reapers & Stingers mit Violett-Plasma!',
      type: 'formation',
      rows: [
        { type: 'void_reaper', count: 4, y: 146 },
        { type: 'void_stinger', count: 5, y: 250 },
        { type: 'crimson_falcon', count: 4, y: 348 },
      ],
      maxDivers: 3, diveInterval: 2.2, firstDiveDelay: 1.8, maxEnemyShots: 7, globalShotCooldown: 0.58,
      shotSpeedMult: 1.02, diveSpeedMult: 1.0,
    },
    {
      wave: 3, title: 'ABGRUND-TRÜMMERFELD', subtitle: 'Asteroiden-Gefecht! Void Krakens & Crescents im Gesteinssturm!',
      type: 'formation', asteroidBelt: true,
      rows: [
        { type: 'void_kraken', count: 3, y: 148 },
        { type: 'void_crescent', count: 4, y: 256 },
        { type: 'void_reaper', count: 4, y: 356 },
      ],
      maxDivers: 3, diveInterval: 1.9, firstDiveDelay: 1.6, maxEnemyShots: 8, globalShotCooldown: 0.48,
      shotSpeedMult: 1.05, diveSpeedMult: 1.02,
    },
    {
      wave: 4, title: 'HYDRA-STURM', subtitle: 'Void Hydras kündigen den Void Leviathan an!',
      type: 'formation',
      rows: [
        { type: 'void_hydra', count: 3, y: 146 },
        { type: 'void_kraken', count: 3, y: 254 },
        { type: 'void_crescent', count: 4, y: 356 },
      ],
      maxDivers: 3, diveInterval: 1.75, firstDiveDelay: 1.4, maxEnemyShots: 9, globalShotCooldown: 0.44,
      shotSpeedMult: 1.08, diveSpeedMult: 1.05,
    },
    {
      wave: 5, title: 'VOID LEVIATHAN', subtitle: '1. Schilde & Panzerung  ·  2. Bordkanonen  ·  3. Korpus & Kern!',
      type: 'boss', maxEnemyShots: 14, globalShotCooldown: 0.3,
    },
  ],

  // SEKTOR 6 (Runde 2, Boss 6: Hegemony Dreadnought -> danach Slipstream-Wurmloch #2!)
  [
    {
      wave: 1, title: 'EISEN-IMPERIUM', subtitle: 'Hegemony Fighters & Shuttles rücken in Keilformation vor!',
      type: 'formation',
      rows: [
        { type: 'hegemony_shuttle', count: 4, y: 148 },
        { type: 'hegemony_fighter', count: 6, y: 242 },
      ],
      maxDivers: 2, diveInterval: 2.5, firstDiveDelay: 2.0, maxEnemyShots: 6, globalShotCooldown: 0.7,
      shotSpeedMult: 0.98, diveSpeedMult: 0.98,
    },
    {
      wave: 2, title: 'ABFANGBRIGADE', subtitle: 'Zangen-Einflug! Hegemony Interceptors & Strikers flankieren!',
      type: 'formation', entryPattern: 'pincer',
      rows: [
        { type: 'hegemony_striker', count: 4, y: 146 },
        { type: 'hegemony_interceptor', count: 5, y: 244 },
        { type: 'hegemony_fighter', count: 5, y: 336 },
      ],
      maxDivers: 3, diveInterval: 2.1, firstDiveDelay: 1.7, maxEnemyShots: 7, globalShotCooldown: 0.56,
      shotSpeedMult: 1.02, diveSpeedMult: 1.0,
    },
    {
      wave: 3, title: 'BELAGERUNGSFLOTTE', subtitle: 'Schwere Hegemony Gunships & Bombers unter Schirmschutz!',
      type: 'formation',
      rows: [
        { type: 'hegemony_gunship', count: 3, y: 146 },
        { type: 'hegemony_bomber', count: 4, y: 250 },
        { type: 'hegemony_interceptor', count: 5, y: 346 },
      ],
      maxDivers: 3, diveInterval: 1.9, firstDiveDelay: 1.5, maxEnemyShots: 8, globalShotCooldown: 0.48,
      shotSpeedMult: 1.05, diveSpeedMult: 1.02,
    },
    {
      wave: 4, title: 'DREADNOUGHT-GARDE', subtitle: 'Hegemony Frigates & Vanguards schützen den Sternen-Keil!',
      type: 'formation',
      rows: [
        { type: 'hegemony_frigate', count: 3, y: 146 },
        { type: 'hegemony_vanguard', count: 4, y: 252 },
        { type: 'hegemony_bomber', count: 4, y: 350 },
      ],
      maxDivers: 3, diveInterval: 1.75, firstDiveDelay: 1.4, maxEnemyShots: 9, globalShotCooldown: 0.44,
      shotSpeedMult: 1.08, diveSpeedMult: 1.04,
    },
    {
      wave: 5, title: 'HEGEMONY DREADNOUGHT', subtitle: 'Letzter Boss von Runde 2 – danach öffnet sich der Slipstream!',
      type: 'boss', maxEnemyShots: 14, globalShotCooldown: 0.3,
    },
  ],

  // SEKTOR 7 (Runde 3, Boss 7: Omega Citadel – Galaktische Koalition aller Imperien!)
  [
    {
      wave: 1, title: 'GALAKTISCHE KOALITION', subtitle: 'Eliteschiffe aller Imperien vereinen sich!',
      type: 'formation',
      rows: [
        { type: 'solaris_gunship', count: 4, y: 148 },
        { type: 'hegemony_interceptor', count: 4, y: 248 },
        { type: 'void_stinger', count: 5, y: 344 },
      ],
      maxDivers: 3, diveInterval: 2.3, firstDiveDelay: 1.9, maxEnemyShots: 7, globalShotCooldown: 0.62,
      shotSpeedMult: 1.02, diveSpeedMult: 1.0,
    },
    {
      wave: 2, title: 'STURMVORBOTE', subtitle: 'Imperial Valkyries, Hegemony Gunships & Nexus Enforcers',
      type: 'formation',
      rows: [
        { type: 'imperial_valkyrie', count: 3, y: 146 },
        { type: 'hegemony_gunship', count: 4, y: 252 },
        { type: 'nexus_enforcer', count: 4, y: 352 },
      ],
      maxDivers: 3, diveInterval: 2.0, firstDiveDelay: 1.6, maxEnemyShots: 8, globalShotCooldown: 0.52,
      shotSpeedMult: 1.05, diveSpeedMult: 1.02,
    },
    {
      wave: 3, title: 'ÜBERMACHT', subtitle: 'Nexus Spheres, Hegemony Vanguards & Solaris Behemoths',
      type: 'formation',
      rows: [
        { type: 'solaris_behemoth', count: 3, y: 146 },
        { type: 'nexus_sphere', count: 3, y: 254 },
        { type: 'hegemony_vanguard', count: 4, y: 356 },
      ],
      maxDivers: 3, diveInterval: 1.85, firstDiveDelay: 1.5, maxEnemyShots: 9, globalShotCooldown: 0.46,
      shotSpeedMult: 1.08, diveSpeedMult: 1.04,
    },
    {
      wave: 4, title: 'LETZTE BASTION', subtitle: 'Void Hydras, Hegemony Frigates & Imperial Archons!',
      type: 'formation',
      rows: [
        { type: 'void_hydra', count: 3, y: 146 },
        { type: 'hegemony_frigate', count: 3, y: 254 },
        { type: 'imperial_archon', count: 3, y: 358 },
      ],
      maxDivers: 4, diveInterval: 1.7, firstDiveDelay: 1.4, maxEnemyShots: 10, globalShotCooldown: 0.42,
      shotSpeedMult: 1.1, diveSpeedMult: 1.06,
    },
    {
      wave: 5, title: 'OMEGA CITADEL', subtitle: 'ACHTUNG: Superlaser-Strahl aktiv! Weiche dem Ladekorridor aus!',
      type: 'boss', maxEnemyShots: 14, globalShotCooldown: 0.3,
    },
  ],

  // SEKTOR 8 (Runde 3, Boss 8: Phoenix Dreadnought MK-II + Superlaser)
  [
    {
      wave: 1, title: 'SMARAGD-NEBEL', subtitle: 'Zangen-Einflug! Verdant Warbirds & Starhawk Raiders im Doppelangriff',
      type: 'formation', entryPattern: 'pincer',
      rows: [
        { type: 'starhawk_raider', count: 5, y: 146 },
        { type: 'verdant_warbird', count: 5, y: 244 },
        { type: 'rust_predator', count: 5, y: 338 },
      ],
      maxDivers: 3, diveInterval: 2.1, firstDiveDelay: 1.7, maxEnemyShots: 8, globalShotCooldown: 0.54,
      shotSpeedMult: 1.04, diveSpeedMult: 1.02,
    },
    {
      wave: 2, title: 'PHÖNIX-TRÜMMERSTURM', subtitle: 'Asteroiden-Gefecht! Crimson Falcons & Iron Warhawks im Felsenhagel',
      type: 'formation', asteroidBelt: true,
      rows: [
        { type: 'crimson_falcon', count: 4, y: 146 },
        { type: 'iron_warhawk', count: 5, y: 248 },
        { type: 'emerald_phoenix', count: 5, y: 344 },
      ],
      maxDivers: 3, diveInterval: 1.9, firstDiveDelay: 1.5, maxEnemyShots: 9, globalShotCooldown: 0.48,
      shotSpeedMult: 1.06, diveSpeedMult: 1.04,
    },
    {
      wave: 3, title: 'HORIZON-BELAGERUNG', subtitle: 'Horizon Diskus-Kreuzer & Bastion Festungen sperren den Sektor',
      type: 'formation',
      rows: [
        { type: 'bastion_fortress', count: 3, y: 146 },
        { type: 'horizon_disc', count: 4, y: 252 },
        { type: 'crimson_falcon', count: 4, y: 350 },
      ],
      maxDivers: 3, diveInterval: 1.8, firstDiveDelay: 1.5, maxEnemyShots: 9, globalShotCooldown: 0.46,
      shotSpeedMult: 1.08, diveSpeedMult: 1.05,
    },
    {
      wave: 4, title: 'KRIEGSFLOTTE MK-II', subtitle: 'Zangen-Einflug! Elite-Garde vor dem Phoenix Dreadnought MK-II',
      type: 'formation', entryPattern: 'pincer',
      rows: [
        { type: 'bastion_fortress', count: 3, y: 144 },
        { type: 'imperial_archon', count: 3, y: 252 },
        { type: 'horizon_disc', count: 4, y: 356 },
      ],
      maxDivers: 4, diveInterval: 1.7, firstDiveDelay: 1.4, maxEnemyShots: 10, globalShotCooldown: 0.42,
      shotSpeedMult: 1.1, diveSpeedMult: 1.06,
    },
    {
      wave: 5, title: 'PHOENIX DREADNOUGHT MK-II', subtitle: 'Superlaser-Upgrade aktiv! Erst Schilde, dann Kanonen, dann Kern!',
      type: 'boss', maxEnemyShots: 14, globalShotCooldown: 0.29,
    },
  ],

  // SEKTOR 9 (Runde 3, Boss 9: Solaris Overlord MK-II -> danach Slipstream #3!)
  [
    {
      wave: 1, title: 'WÜSTENSTURM-ANOMALIE', subtitle: 'Asteroiden-Gefecht! Solaris Gunships & Mantis im Sand-Gürtel',
      type: 'formation', asteroidBelt: true,
      rows: [
        { type: 'solaris_gunship', count: 4, y: 146 },
        { type: 'solar_mantis', count: 5, y: 248 },
        { type: 'ochre_scorpion', count: 5, y: 344 },
      ],
      maxDivers: 3, diveInterval: 2.0, firstDiveDelay: 1.6, maxEnemyShots: 8, globalShotCooldown: 0.5,
      shotSpeedMult: 1.06, diveSpeedMult: 1.04,
    },
    {
      wave: 2, title: 'GOLDENE ZANGE', subtitle: 'Zangen-Einflug! Solaris Scarabs & Hegemony Bombers',
      type: 'formation', entryPattern: 'pincer',
      rows: [
        { type: 'solaris_scarab', count: 4, y: 146 },
        { type: 'hegemony_bomber', count: 4, y: 252 },
        { type: 'solaris_gunship', count: 5, y: 348 },
      ],
      maxDivers: 3, diveInterval: 1.85, firstDiveDelay: 1.5, maxEnemyShots: 9, globalShotCooldown: 0.46,
      shotSpeedMult: 1.08, diveSpeedMult: 1.05,
    },
    {
      wave: 3, title: 'BEHEMOTH-PHALANX', subtitle: 'Schwere Solaris Behemoths & Obsidian Monoliths',
      type: 'formation',
      rows: [
        { type: 'solaris_behemoth', count: 3, y: 146 },
        { type: 'obsidian_monolith', count: 3, y: 254 },
        { type: 'solaris_scarab', count: 4, y: 356 },
      ],
      maxDivers: 4, diveInterval: 1.75, firstDiveDelay: 1.4, maxEnemyShots: 10, globalShotCooldown: 0.43,
      shotSpeedMult: 1.1, diveSpeedMult: 1.06,
    },
    {
      wave: 4, title: 'SONNEN-GARDE', subtitle: 'Asteroiden-Gefecht! Behemoths bewachen den Solaris Overlord MK-II',
      type: 'formation', asteroidBelt: true,
      rows: [
        { type: 'solaris_behemoth', count: 3, y: 144 },
        { type: 'hegemony_frigate', count: 3, y: 252 },
        { type: 'solaris_scarab', count: 4, y: 356 },
      ],
      maxDivers: 4, diveInterval: 1.68, firstDiveDelay: 1.35, maxEnemyShots: 10, globalShotCooldown: 0.4,
      shotSpeedMult: 1.12, diveSpeedMult: 1.08,
    },
    {
      wave: 5, title: 'SOLARIS OVERLORD MK-II', subtitle: 'Letzter Boss von Runde 3 – danach öffnet sich Slipstream #3!',
      type: 'boss', maxEnemyShots: 15, globalShotCooldown: 0.28,
    },
  ],

  // SEKTOR 10 (Runde 4, Boss 10: Imperial Super-Warbird MK-II)
  [
    {
      wave: 1, title: 'SCHATTEN-IMPERIUM', subtitle: 'Zangen-Einflug! Getarnte Imperial Valkyries & Darts aus dem Nichts',
      type: 'formation', entryPattern: 'pincer',
      rows: [
        { type: 'imperial_valkyrie', count: 4, y: 146 },
        { type: 'imperial_striker', count: 5, y: 248 },
        { type: 'imperial_dart', count: 6, y: 342 },
      ],
      maxDivers: 3, diveInterval: 1.9, firstDiveDelay: 1.5, maxEnemyShots: 9, globalShotCooldown: 0.46,
      shotSpeedMult: 1.08, diveSpeedMult: 1.06,
    },
    {
      wave: 2, title: 'TARN-ASTEROIDEN', subtitle: 'Asteroiden-Gefecht! Imperial Frigates & Jade Sovereigns',
      type: 'formation', asteroidBelt: true,
      rows: [
        { type: 'imperial_frigate', count: 4, y: 146 },
        { type: 'imperial_bomber', count: 4, y: 250 },
        { type: 'jade_sovereign', count: 5, y: 348 },
      ],
      maxDivers: 4, diveInterval: 1.75, firstDiveDelay: 1.4, maxEnemyShots: 10, globalShotCooldown: 0.42,
      shotSpeedMult: 1.1, diveSpeedMult: 1.07,
    },
    {
      wave: 3, title: 'ARCHON-LEGION', subtitle: 'Imperial Archons & Nexus Spheres unter schwerem Schirmschutz',
      type: 'formation',
      rows: [
        { type: 'imperial_archon', count: 3, y: 144 },
        { type: 'nexus_sphere', count: 3, y: 252 },
        { type: 'imperial_valkyrie', count: 4, y: 354 },
      ],
      maxDivers: 4, diveInterval: 1.68, firstDiveDelay: 1.35, maxEnemyShots: 10, globalShotCooldown: 0.4,
      shotSpeedMult: 1.12, diveSpeedMult: 1.08,
    },
    {
      wave: 4, title: 'IMPERIALE SCHATTENFLOTTE', subtitle: 'Zangen-Einflug! Die komplette Ehrengarde greift an!',
      type: 'formation', entryPattern: 'pincer',
      rows: [
        { type: 'imperial_archon', count: 4, y: 144 },
        { type: 'imperial_frigate', count: 4, y: 254 },
        { type: 'imperial_valkyrie', count: 4, y: 356 },
      ],
      maxDivers: 4, diveInterval: 1.62, firstDiveDelay: 1.3, maxEnemyShots: 11, globalShotCooldown: 0.38,
      shotSpeedMult: 1.14, diveSpeedMult: 1.1,
    },
    {
      wave: 5, title: 'IMPERIAL WARBIRD MK-II', subtitle: 'Quanten-Superlaser geladen – maximale Wachsamkeit!',
      type: 'boss', maxEnemyShots: 15, globalShotCooldown: 0.28,
    },
  ],

  // SEKTOR 11 (Runde 4, Boss 11: Void Leviathan MK-II)
  [
    {
      wave: 1, title: 'SUBRAUM-SINGULARITÄT', subtitle: 'Asteroiden-Gefecht! Void Reapers & Nexus Cubes aus dem Riss',
      type: 'formation', asteroidBelt: true,
      rows: [
        { type: 'nexus_cube', count: 4, y: 146 },
        { type: 'void_reaper', count: 5, y: 250 },
        { type: 'void_stinger', count: 5, y: 346 },
      ],
      maxDivers: 4, diveInterval: 1.8, firstDiveDelay: 1.45, maxEnemyShots: 10, globalShotCooldown: 0.43,
      shotSpeedMult: 1.1, diveSpeedMult: 1.08,
    },
    {
      wave: 2, title: 'ABGRUND-KOLLEKTIV', subtitle: 'Zangen-Einflug! Void Krakens & Obsidian Monoliths vereint',
      type: 'formation', entryPattern: 'pincer',
      rows: [
        { type: 'void_kraken', count: 3, y: 144 },
        { type: 'obsidian_monolith', count: 4, y: 252 },
        { type: 'void_crescent', count: 4, y: 354 },
      ],
      maxDivers: 4, diveInterval: 1.7, firstDiveDelay: 1.35, maxEnemyShots: 10, globalShotCooldown: 0.4,
      shotSpeedMult: 1.12, diveSpeedMult: 1.09,
    },
    {
      wave: 3, title: 'HYDRA-ASSIMILATION', subtitle: 'Void Hydras & Nexus Spheres erzeugen Kreuzfeuer!',
      type: 'formation',
      rows: [
        { type: 'void_hydra', count: 3, y: 144 },
        { type: 'nexus_sphere', count: 3, y: 254 },
        { type: 'void_kraken', count: 3, y: 358 },
      ],
      maxDivers: 4, diveInterval: 1.62, firstDiveDelay: 1.3, maxEnemyShots: 11, globalShotCooldown: 0.38,
      shotSpeedMult: 1.14, diveSpeedMult: 1.1,
    },
    {
      wave: 4, title: 'LEVIATHAN-ERWACHEN', subtitle: 'Asteroiden-Gefecht! Durchbreche die letzte Abgrund-Linie!',
      type: 'formation', asteroidBelt: true,
      rows: [
        { type: 'void_hydra', count: 4, y: 144 },
        { type: 'void_kraken', count: 4, y: 254 },
        { type: 'void_crescent', count: 4, y: 356 },
      ],
      maxDivers: 4, diveInterval: 1.56, firstDiveDelay: 1.25, maxEnemyShots: 11, globalShotCooldown: 0.36,
      shotSpeedMult: 1.16, diveSpeedMult: 1.12,
    },
    {
      wave: 5, title: 'VOID LEVIATHAN MK-II', subtitle: 'Violetter Superlaser-Strahl aktiv – weiche rechtzeitig aus!',
      type: 'boss', maxEnemyShots: 16, globalShotCooldown: 0.27,
    },
  ],

  // SEKTOR 12 (Runde 4, FINALE: Hegemony Dreadnought OMEGA -> Slipstream #4!)
  [
    {
      wave: 1, title: 'FINALES EISEN-BOLLWERK', subtitle: 'Zangen-Einflug! Hegemony Vanguards & Interceptors in Überzahl',
      type: 'formation', entryPattern: 'pincer',
      rows: [
        { type: 'hegemony_vanguard', count: 4, y: 146 },
        { type: 'hegemony_gunship', count: 4, y: 250 },
        { type: 'hegemony_interceptor', count: 5, y: 346 },
      ],
      maxDivers: 4, diveInterval: 1.75, firstDiveDelay: 1.4, maxEnemyShots: 10, globalShotCooldown: 0.42,
      shotSpeedMult: 1.12, diveSpeedMult: 1.08,
    },
    {
      wave: 2, title: 'KEIL-STURM IM TRÜMMERFELD', subtitle: 'Asteroiden-Gefecht! Hegemony Frigates & Bombers rücken vor!',
      type: 'formation', asteroidBelt: true,
      rows: [
        { type: 'hegemony_frigate', count: 3, y: 144 },
        { type: 'hegemony_bomber', count: 4, y: 252 },
        { type: 'hegemony_vanguard', count: 4, y: 354 },
      ],
      maxDivers: 4, diveInterval: 1.65, firstDiveDelay: 1.35, maxEnemyShots: 11, globalShotCooldown: 0.39,
      shotSpeedMult: 1.14, diveSpeedMult: 1.1,
    },
    {
      wave: 3, title: 'GALAKTISCHE ÜBERMACHT', subtitle: 'Elite-Flaggschiffe aller 6 Imperien greifen gemeinsam an!',
      type: 'formation', entryPattern: 'pincer',
      rows: [
        { type: 'hegemony_frigate', count: 3, y: 144 },
        { type: 'void_hydra', count: 3, y: 254 },
        { type: 'solaris_behemoth', count: 3, y: 358 },
      ],
      maxDivers: 4, diveInterval: 1.58, firstDiveDelay: 1.3, maxEnemyShots: 11, globalShotCooldown: 0.37,
      shotSpeedMult: 1.16, diveSpeedMult: 1.12,
    },
    {
      wave: 4, title: 'OMEGA-SCHILDWALL', subtitle: 'Letzte Welle der 12-Sektoren-Kampagne – gib alles!',
      type: 'formation', asteroidBelt: true,
      rows: [
        { type: 'hegemony_frigate', count: 4, y: 144 },
        { type: 'imperial_archon', count: 3, y: 254 },
        { type: 'nexus_sphere', count: 3, y: 358 },
      ],
      maxDivers: 5, diveInterval: 1.52, firstDiveDelay: 1.25, maxEnemyShots: 12, globalShotCooldown: 0.35,
      shotSpeedMult: 1.18, diveSpeedMult: 1.14,
    },
    {
      wave: 5, title: 'HEGEMONY DREADNOUGHT OMEGA', subtitle: 'Großes Finale von Sektor 12 – Superlaser & volle Feuerkraft!',
      type: 'boss', maxEnemyShots: 16, globalShotCooldown: 0.26,
    },
  ],
];

export const WAVE_DEFINITIONS = SECTOR_CAMPAIGNS[0];

export function getWavesForSector(sector = 1) {
  return SECTOR_CAMPAIGNS[(Math.max(1, sector) - 1) % SECTOR_CAMPAIGNS.length];
}

export const POWERUP_TYPES = {
  phaser: { id: 'phaser', label: 'P', title: 'PHASER UPGRADE', color: '#4be4ff' },
  shield: { id: 'shield', label: 'S', title: 'SCHILD VOLL', color: '#4dff9e' },
  torpedo: { id: 'torpedo', label: 'T', title: 'PHOTON-LADUNG', color: '#ffae42' },
  wingman: { id: 'wingman', label: 'W', title: 'FLÜGELMANN-SHUTTLES', color: '#c47bff' },
  life: { id: 'life', label: '+1', title: 'EXTRA-SCHIFF', color: '#ff6685' },
};

export const HANGAR_UPGRADES = [
  {
    id: 'phaser_amp',
    name: 'PHASER-ÜBERLADUNG',
    desc: '+15% Waffenschaden & +1 Phaser-Stufe',
    cost: 450,
    maxLevel: 3,
    icon: '⚡',
    accent: '#4be4ff',
  },
  {
    id: 'shield_cap',
    name: 'SCHILD-KONDENSATOR',
    desc: '-18% Schild-Abklingzeit & +0.4s Dauer',
    cost: 400,
    maxLevel: 3,
    icon: '◈',
    accent: '#4dff9e',
  },
  {
    id: 'photon_core',
    name: 'PHOTON-REAKTOR',
    desc: '+30% schnellere Photon-Salven-Ladung',
    cost: 400,
    maxLevel: 3,
    icon: '✦',
    accent: '#ffae42',
  },
  {
    id: 'wingman_pack',
    name: 'FLÜGELMANN-ESKORTE',
    desc: '2 Kampf-Shuttles starten im nächsten Sektor!',
    cost: 350,
    maxLevel: 99,
    icon: '▲',
    accent: '#c47bff',
  },
  {
    id: 'hull_ship',
    name: 'RESERVE-RAUMSCHIFF',
    desc: '+1 Extra-Schiff für deine Flotte (max. 6)',
    cost: 600,
    maxLevel: 99,
    icon: '+1',
    accent: '#ff6685',
  },
];
