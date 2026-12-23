import {
  GAME_WIDTH,
  GAME_HEIGHT,
  PLAYFIELD_BOTTOM,
  PLAYER_SHIPS,
  ENEMY_TYPES,
  getBossForSector,
} from './config.js?v=4.1';

export class Player {
  constructor(shipId = 'vanguard') {
    const cfg = PLAYER_SHIPS[shipId] || PLAYER_SHIPS.vanguard;
    this.cfg = cfg;
    this.x = GAME_WIDTH / 2;
    this.y = PLAYFIELD_BOTTOM - 72;
    this.width = cfg.width;
    this.height = cfg.height;
    this.vx = 0;
    this.vy = 0;
    this.tilt = 0;

    this.lives = cfg.lives;
    this.weaponLevel = 1; // 1..4
    this.fireTimer = 0;

    // Classic Phoenix signature energy shield
    this.shieldActive = false;
    this.shieldTimer = 0;
    this.shieldCooldownTimer = 0;

    // Photon Torpedo Salvo charge (0..100)
    this.torpedoCharge = 45;

    // Hangar upgrade modifiers (persist across sectors within a run!)
    this.damageBonusMult = 1.0;
    this.shieldCooldownMult = 1.0;
    this.shieldDurationBonus = 0;
    this.torpedoGainMult = 1.0;

    // Wingman Starfleet Escort Shuttles
    this.wingmen = []; // [{ side: -1|1, x, y, timer, maxTimer, alive }]

    // Respawn / invulnerability
    this.invulnTimer = 2.0;
    this.alive = true;
    this.respawnTimer = 0;
    this.hitFlash = 0;
    this.muzzleFlash = 0;
  }

  get canUseShield() {
    return this.alive && !this.shieldActive && this.shieldCooldownTimer <= 0;
  }

  get shieldChargeRatio() {
    const dur = this.cfg.shieldDuration + this.shieldDurationBonus;
    const cd = Math.max(2.2, this.cfg.shieldCooldown * this.shieldCooldownMult);
    if (this.shieldActive) {
      return Math.max(0, this.shieldTimer / dur);
    }
    if (this.shieldCooldownTimer <= 0) return 1;
    return Math.max(0, 1 - this.shieldCooldownTimer / cd);
  }

  activateShield() {
    if (!this.canUseShield) return false;
    this.shieldActive = true;
    this.shieldTimer = this.cfg.shieldDuration + this.shieldDurationBonus;
    this.shieldCooldownTimer = Math.max(2.2, this.cfg.shieldCooldown * this.shieldCooldownMult);
    return true;
  }

  addTorpedoCharge(amount) {
    this.torpedoCharge = Math.min(100, this.torpedoCharge + amount * this.torpedoGainMult);
  }

  activateWingmen(duration = 20) {
    this.wingmen = [
      { side: -1, x: this.x - 62, y: this.y + 38, timer: duration, maxTimer: duration, alive: true },
      { side: 1, x: this.x + 62, y: this.y + 38, timer: duration, maxTimer: duration, alive: true },
    ];
  }

  update(dt, input, options = {}) {
    const leftRightOnly = Boolean(options.leftRightOnly);
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt * 5);
    if (this.muzzleFlash > 0) this.muzzleFlash = Math.max(0, this.muzzleFlash - dt * 11);

    if (!this.alive) {
      this.respawnTimer -= dt;
      if (this.respawnTimer <= 0 && this.lives > 0) {
        this.alive = true;
        this.x = GAME_WIDTH / 2;
        this.y = PLAYFIELD_BOTTOM - (leftRightOnly ? 92 : 72);
        this.invulnTimer = 2.6;
        this.shieldActive = false;
        this.shieldCooldownTimer = 0;
      }
      return;
    }

    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.fireTimer > 0) this.fireTimer = Math.max(0, this.fireTimer - dt);

    if (this.shieldActive) {
      this.shieldTimer -= dt;
      if (this.shieldTimer <= 0) {
        this.shieldActive = false;
      }
    } else if (this.shieldCooldownTimer > 0) {
      this.shieldCooldownTimer = Math.max(0, this.shieldCooldownTimer - dt);
    }

    let dx = 0;
    let dy = 0;
    if (input.left) dx -= 1;
    if (input.right) dx += 1;
    if (!leftRightOnly && input.up) dy -= 1;
    if (!leftRightOnly && input.down) dy += 1;

    if (input.analogX) dx = input.analogX;
    if (!leftRightOnly && input.analogY) dy = input.analogY;

    const mag = Math.hypot(dx, dy);
    if (mag > 1) {
      dx /= mag;
      dy /= mag;
    }

    const speed = this.cfg.speed * (leftRightOnly ? 1.18 : 1);
    if (input.touchDeltaX || (!leftRightOnly && input.touchDeltaY)) {
      const moveX = input.touchDeltaX;
      const moveY = leftRightOnly ? 0 : input.touchDeltaY;
      this.x += moveX;
      this.y += moveY;
      this.vx = moveX / Math.max(0.008, dt);
      this.vy = moveY / Math.max(0.008, dt);
      const targetTilt = Math.max(-0.28, Math.min(0.28, moveX * 0.018));
      this.tilt += (targetTilt - this.tilt) * Math.min(1, dt * 16);
    } else {
      this.vx = dx * speed;
      this.vy = dy * speed * 0.75;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      const targetTilt = dx * (leftRightOnly ? 0.24 : 0.16);
      this.tilt += (targetTilt - this.tilt) * Math.min(1, dt * 14);
    }

    const padX = this.width * 0.55 + 14;
    this.x = Math.max(padX, Math.min(GAME_WIDTH - padX, this.x));
    if (leftRightOnly) {
      const targetY = PLAYFIELD_BOTTOM - 92;
      this.y += (targetY - this.y) * Math.min(1, dt * 8);
    } else {
      this.y = Math.max(PLAYFIELD_BOTTOM - 260, Math.min(PLAYFIELD_BOTTOM - 64, this.y));
    }

    // Update Wingman Escort Shuttles smoothly flanking the player ship
    if (this.wingmen.length > 0) {
      for (const w of this.wingmen) {
        if (!w.alive) continue;
        w.timer -= dt;
        if (w.timer <= 0) {
          w.alive = false;
          continue;
        }
        const tx = Math.max(24, Math.min(GAME_WIDTH - 24, this.x + w.side * 60));
        const ty = this.y + 18;
        w.x += (tx - w.x) * Math.min(1, dt * 11);
        w.y += (ty - w.y) * Math.min(1, dt * 11);
      }
      this.wingmen = this.wingmen.filter((w) => w.alive);
    }
  }

  createPhaserShots() {
    this.muzzleFlash = 1.0;
    const shots = [];
    const dmg = (this.cfg.damageMult || 1) * this.damageBonusMult;
    const col = this.cfg.phaserColor;
    const speed = -880;
    const noseY = this.y - this.height * 0.44;

    if (this.weaponLevel === 1) {
      shots.push(new Projectile(this.x - 13, noseY + 6, 0, speed, dmg, col, 'player_phaser'));
      shots.push(new Projectile(this.x + 13, noseY + 6, 0, speed, dmg, col, 'player_phaser'));
    } else if (this.weaponLevel === 2) {
      shots.push(new Projectile(this.x, noseY - 4, 0, speed * 1.05, dmg * 1.15, '#9bf7ff', 'player_phaser'));
      shots.push(new Projectile(this.x - 20, noseY + 10, -45, speed * 0.98, dmg, col, 'player_phaser'));
      shots.push(new Projectile(this.x + 20, noseY + 10, 45, speed * 0.98, dmg, col, 'player_phaser'));
    } else if (this.weaponLevel === 3) {
      shots.push(new Projectile(this.x - 9, noseY - 2, 0, speed * 1.08, dmg * 1.15, '#aef9ff', 'player_phaser'));
      shots.push(new Projectile(this.x + 9, noseY - 2, 0, speed * 1.08, dmg * 1.15, '#aef9ff', 'player_phaser'));
      shots.push(new Projectile(this.x - 24, noseY + 12, -110, speed * 0.96, dmg, col, 'player_phaser'));
      shots.push(new Projectile(this.x + 24, noseY + 12, 110, speed * 0.96, dmg, col, 'player_phaser'));
    } else {
      // Level 4 Overdrive
      shots.push(new Projectile(this.x, noseY - 8, 0, speed * 1.14, dmg * 1.4, '#ffd86b', 'player_heavy'));
      shots.push(new Projectile(this.x - 16, noseY + 4, -35, speed * 1.06, dmg * 1.1, '#8ff5ff', 'player_phaser'));
      shots.push(new Projectile(this.x + 16, noseY + 4, 35, speed * 1.06, dmg * 1.1, '#8ff5ff', 'player_phaser'));
      shots.push(new Projectile(this.x - 28, noseY + 14, -155, speed * 0.96, dmg, col, 'player_phaser'));
      shots.push(new Projectile(this.x + 28, noseY + 14, 155, speed * 0.96, dmg, col, 'player_phaser'));
    }
    // Synchronized Wingman Escort Shuttle mini-phasers!
    for (const w of this.wingmen) {
      if (w.alive) {
        shots.push(new Projectile(w.x, w.y - 18, 0, speed * 1.04, dmg * 0.62, '#d29bff', 'player_phaser'));
      }
    }
    return shots;
  }

  createPhotonSalvo() {
    if (this.torpedoCharge < 100 || !this.alive) return null;
    this.torpedoCharge = 0;
    const count = 6;
    const torpedoes = [];
    for (let i = 0; i < count; i++) {
      const spread = (i - (count - 1) / 2) * 0.34;
      const vx = Math.sin(spread) * 280;
      const vy = -Math.cos(spread) * 460;
      torpedoes.push(
        new Projectile(
          this.x + (i - (count - 1) / 2) * 10,
          this.y - this.height * 0.3,
          vx,
          vy,
          5.5 * (this.cfg.damageMult || 1) * this.damageBonusMult,
          '#ff9b3d',
          'player_torpedo'
        )
      );
    }
    return torpedoes;
  }
}

export class Enemy {
  constructor(typeId, homeX, homeY, sector = 1, hpMult = 1, options = {}) {
    const cfg = ENEMY_TYPES[typeId] || ENEMY_TYPES.emerald_raptor;
    this.cfg = cfg;
    this.typeId = cfg.id;
    this.homeX = homeX;
    this.homeY = homeY;
    this.entryPattern = options.entryPattern || 'drop';
    this.pincerT = 0;
    this.pincerDelay = options.entryDelay || 0;
    this.pincerSide = homeX < GAME_WIDTH * 0.5 ? -1 : 1;
    if (this.entryPattern === 'pincer') {
      this.x = this.pincerSide < 0 ? -75 : GAME_WIDTH + 75;
      this.y = 85 + (homeY - 130) * 0.45;
    } else {
      this.x = homeX;
      this.y = -90 - Math.random() * 140;
    }
    this.width = cfg.width;
    this.height = cfg.height;

    const hpScale = (1 + (sector - 1) * 0.32) * hpMult;
    this.maxHp = Math.max(1, Math.round(cfg.hp * hpScale));
    this.hp = this.maxHp;

    // Crimson Falcon Phoenix-style regenerating wing shield
    this.regenShield = cfg.hasRegenShield ? Math.max(1, Math.round(3 * hpScale)) : 0;
    this.maxRegenShield = this.regenShield;
    this.shieldRegenCooldown = 0;

    this.state = 'entering'; // entering | formation | diving | returning | snake
    this.enterSpeed = 340 + Math.random() * 110;
    this.diveTime = 0;
    this.diveOriginX = homeX;
    this.diveOriginY = homeY;
    this.diveDir = Math.random() < 0.5 ? -1 : 1;
    this.diveAmp = 110 + Math.random() * 120;
    this.diveTargetX = GAME_WIDTH / 2;

    // Classic Phoenix serpentine mini-fighter battalion fields
    this.snakeTime = 0;
    this.snakeOriginX = homeX;
    this.snakeDir = 1;
    this.snakeAmp = 185;
    this.snakeSpeedY = 160;
    this.isSnakeMini = false;

    this.fireTimer = 1.8 + Math.random() * cfg.fireRate * 1.8;
    this.hitFlash = 0;
    this.alpha = 1;
    this.angle = 0;
    this.alive = true;
    this.phase = Math.random() * Math.PI * 2;
  }

  startDive(playerX) {
    if (this.state !== 'formation') return;
    this.state = 'diving';
    this.diveTime = 0;
    this.diveOriginX = this.x;
    this.diveOriginY = this.y;
    this.diveTargetX = playerX;
    this.diveDir = playerX >= this.x ? 1 : -1;
  }

  takeDamage(amount) {
    this.hitFlash = 1;
    if (this.regenShield > 0) {
      this.regenShield -= amount;
      this.shieldRegenCooldown = 4.5;
      if (this.regenShield < 0) {
        this.hp += this.regenShield;
        this.regenShield = 0;
      }
      if (this.hp <= 0) {
        this.alive = false;
        return 'killed';
      }
      return 'shield';
    }
    this.hp -= amount;
    if (this.hp <= 0) {
      this.alive = false;
      return 'killed';
    }
    return 'hit';
  }

  update(dt, formOffsetX, formOffsetY, sector, playerX, spawnShot, pacing = {}) {
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt * 6);
    this.phase += dt * 3.1;

    // Regenerating Phoenix wing-shield for Crimson Falcons
    if (this.cfg.hasRegenShield && this.regenShield < this.maxRegenShield) {
      this.shieldRegenCooldown -= dt;
      if (this.shieldRegenCooldown <= 0) {
        this.regenShield = Math.min(this.maxRegenShield, this.regenShield + dt * 1.1);
      }
    }

    const slotX = this.homeX + formOffsetX;
    const slotY = this.homeY + formOffsetY + Math.sin(this.phase) * 7;

    if (this.state === 'entering') {
      if (this.entryPattern === 'pincer') {
        if (this.pincerDelay > 0) {
          this.pincerDelay -= dt;
          return;
        }
        this.pincerT = Math.min(1, this.pincerT + dt * 0.72);
        const t = this.pincerT;
        const ease = 1 - Math.pow(1 - t, 3);
        const startX = this.pincerSide < 0 ? -75 : GAME_WIDTH + 75;
        const startY = 85 + (this.homeY - 130) * 0.45;
        const swoopX = Math.sin(t * Math.PI) * -this.pincerSide * 135;
        const swoopY = Math.sin(t * Math.PI) * 165;
        const nx = startX + (slotX - startX) * ease + swoopX * (1 - t * 0.5);
        const ny = startY + (slotY - startY) * ease + swoopY;
        this.angle = Math.max(-0.55, Math.min(0.55, (nx - this.x) * 0.04));
        this.x = nx;
        this.y = ny;
        if (this.pincerT >= 1) {
          this.x = slotX;
          this.y = slotY;
          this.state = 'formation';
          this.angle = 0;
        }
      } else {
        const dx = slotX - this.x;
        const dy = slotY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 10) {
          this.x = slotX;
          this.y = slotY;
          this.state = 'formation';
          this.angle = 0;
        } else {
          const step = Math.min(dist, this.enterSpeed * dt);
          this.x += (dx / dist) * step;
          this.y += (dy / dist) * step;
        }
      }
    } else if (this.state === 'formation') {
      this.x += (slotX - this.x) * Math.min(1, dt * 8);
      this.y += (slotY - this.y) * Math.min(1, dt * 8);
      this.angle *= 0.85;
      this.alpha += (1 - this.alpha) * Math.min(1, dt * 6);
    } else if (this.state === 'snake') {
      // Classic Phoenix serpentine S-curve battalion descending from the Mothership!
      this.snakeTime += dt;
      const prevX = this.x;
      const prevY = this.y;
      this.y += this.snakeSpeedY * dt;
      const rawX = this.snakeOriginX + Math.sin(this.snakeTime * 3.4) * this.snakeAmp * this.snakeDir;
      this.x = Math.max(42, Math.min(GAME_WIDTH - 42, rawX));
      this.angle = Math.max(-0.62, Math.min(0.62, (this.x - prevX) / Math.max(1, this.y - prevY) * 0.55));
      this.alpha = 1;
      if (this.y > GAME_HEIGHT + 60) {
        this.alive = false;
      }
    } else if (this.state === 'diving') {
      this.diveTime += dt;
      const speedMult = (1 + (sector - 1) * 0.14) * (pacing.diveSpeedMult || 1);
      const vy = this.cfg.diveSpeed * speedMult;
      const prevX = this.x;
      const prevY = this.y;

      this.y += vy * dt;
      const sway = Math.sin(this.diveTime * 3.1) * this.diveAmp * this.diveDir;
      const homeBlend = Math.min(1, this.diveTime * 0.45);
      const targetX = this.diveOriginX * (1 - homeBlend) + this.diveTargetX * homeBlend + sway * 0.55;
      this.x += (targetX - this.x) * Math.min(1, dt * 2.8);
      this.x = Math.max(44, Math.min(GAME_WIDTH - 44, this.x));

      this.angle = Math.max(-0.45, Math.min(0.45, (this.x - prevX) / Math.max(1, this.y - prevY) * 0.4));

      // Romulan-inspired Jade Sovereign partial cloak shimmer on dive
      if (this.cfg.cloakOnDive) {
        const cloakWave = 0.34 + 0.25 * Math.sin(this.diveTime * 7);
        this.alpha += (cloakWave - this.alpha) * Math.min(1, dt * 6);
      }

      if (this.y > GAME_HEIGHT + 70) {
        this.y = -75;
        this.x = slotX;
        this.state = 'returning';
        this.alpha = 1;
      }
    } else if (this.state === 'returning') {
      const dx = slotX - this.x;
      const dy = slotY - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 10) {
        this.x = slotX;
        this.y = slotY;
        this.state = 'formation';
        this.angle = 0;
      } else {
        const step = Math.min(dist, 310 * dt);
        this.x += (dx / dist) * step;
        this.y += (dy / dist) * step;
      }
      this.alpha += (1 - this.alpha) * Math.min(1, dt * 6);
    } else if (this.state === 'snake') {
      // Classic Phoenix serpentine S-curve battalion descending from the Mothership!
      this.snakeTime += dt;
      const prevX = this.x;
      const prevY = this.y;
      this.y += this.snakeSpeedY * dt;
      const rawX = this.snakeOriginX + Math.sin(this.snakeTime * 3.4) * this.snakeAmp * this.snakeDir;
      this.x = Math.max(42, Math.min(GAME_WIDTH - 42, rawX));
      this.angle = Math.max(-0.62, Math.min(0.62, (this.x - prevX) / Math.max(1, this.y - prevY) * 0.55));
      this.alpha = 1;
      if (this.y > GAME_HEIGHT + 60) {
        this.alive = false;
      }
    }

    // Firing logic (respects global pacing gate so Level 1 is never bullet-hell!)
    const sectorFireScale = Math.max(0.55, 1 - (sector - 1) * 0.08) * (pacing.fireRateMult || 1);
    this.fireTimer -= dt * (this.state === 'diving' ? 1.55 : 1);
    if (
      this.fireTimer <= 0 &&
      this.state !== 'entering' &&
      this.y > 70 &&
      this.y < GAME_HEIGHT - 220
    ) {
      if (!pacing.canFire || pacing.canFire()) {
        this.fireTimer = (this.cfg.fireRate * sectorFireScale) * (0.85 + Math.random() * 0.65);
        this._fire(playerX, spawnShot, pacing);
      } else {
        // Wait briefly if another ship just fired
        this.fireTimer = 0.35 + Math.random() * 0.45;
      }
    }
  }

  _fire(playerX, spawnShot, pacing = {}) {
    const speed = this.cfg.shotSpeed * (pacing.shotSpeedMult || 1);
    const col = this.cfg.shotColor;
    const muzzleY = this.y + this.height * 0.42;

    // On early waves (singleShotOnly), keep attacks cleanly readable single plasma bolts
    if (pacing.singleShotOnly) {
      const aimX = (playerX - this.x) * (this.state === 'diving' ? 0.22 : 0.08);
      const vx = Math.max(-80, Math.min(80, aimX));
      spawnShot(new Projectile(this.x, muzzleY, vx, speed, 1, col, 'enemy_plasma'));
      return;
    }

    if (this.cfg.beamBurst) {
      // Obsidian Monolith: twin green cutting bolts + aimed central core shot
      spawnShot(new Projectile(this.x - 16, muzzleY, 0, speed * 1.12, 1, col, 'enemy_beam'));
      spawnShot(new Projectile(this.x + 16, muzzleY, 0, speed * 1.12, 1, col, 'enemy_beam'));
      const dx = playerX - this.x;
      const dy = Math.max(180, PLAYFIELD_BOTTOM - 80 - muzzleY);
      const len = Math.hypot(dx, dy);
      spawnShot(new Projectile(this.x, muzzleY, (dx / len) * speed * 0.88, (dy / len) * speed * 0.88, 1, '#98ff66', 'enemy_orb'));
    } else if (this.cfg.spreadShot && this.state === 'diving') {
      for (const ang of [-0.22, 0, 0.22]) {
        spawnShot(
          new Projectile(
            this.x,
            muzzleY,
            Math.sin(ang) * speed,
            Math.cos(ang) * speed,
            1,
            col,
            'enemy_plasma'
          )
        );
      }
    } else if (this.cfg.twinShot) {
      spawnShot(new Projectile(this.x - 18, muzzleY - 4, 0, speed, 1, col, 'enemy_plasma'));
      spawnShot(new Projectile(this.x + 18, muzzleY - 4, 0, speed, 1, col, 'enemy_plasma'));
    } else {
      const aimX = (playerX - this.x) * (this.state === 'diving' ? 0.30 : 0.12);
      const vx = Math.max(-115, Math.min(115, aimX));
      spawnShot(new Projectile(this.x, muzzleY, vx, speed, 1, col, 'enemy_plasma'));
    }
  }
}

export class BossMothership {
  constructor(sector = 1) {
    const cfg = getBossForSector(sector);
    this.cfg = cfg;
    this.sector = sector;
    this.x = GAME_WIDTH / 2;
    this.y = -245;
    this.targetY = 236;
    this.width = cfg.width;
    this.height = cfg.height;

    const loopMult = 1 + Math.floor((sector - 1) / 6) * 0.45;
    this.maxCoreHp = Math.ceil(cfg.baseCoreHp * loopMult);
    this.coreHp = this.maxCoreHp;
    this.coreRadius = 74;
    this.coreHitFlash = 0;

    // 4 Destructible Wing Turrets (Phase 2!) — positioned cleanly below outer hull edge for all 6 Bosses
    this.turrets = [
      { ox: -188, oy: 94, hp: Math.ceil(cfg.turretHp * loopMult), maxHp: Math.ceil(cfg.turretHp * loopMult), alive: true, flash: 0 },
      { ox: -112, oy: 112, hp: Math.ceil(cfg.turretHp * loopMult), maxHp: Math.ceil(cfg.turretHp * loopMult), alive: true, flash: 0 },
      { ox: 112, oy: 112, hp: Math.ceil(cfg.turretHp * loopMult), maxHp: Math.ceil(cfg.turretHp * loopMult), alive: true, flash: 0 },
      { ox: 188, oy: 94, hp: Math.ceil(cfg.turretHp * loopMult), maxHp: Math.ceil(cfg.turretHp * loopMult), alive: true, flash: 0 },
    ];

    // Classic Phoenix Lower Armor Barrier (9 orange blocks — Phase 1!)
    this.armorBlocks = [];
    const blockCount = cfg.armorBlocks;
    const blockW = 42;
    const totalW = blockCount * blockW;
    for (let i = 0; i < blockCount; i++) {
      this.armorBlocks.push({
        ox: -totalW / 2 + i * blockW + blockW / 2,
        oy: 126,
        w: blockW - 4,
        h: 18,
        hp: Math.ceil(5 * loopMult),
        maxHp: Math.ceil(5 * loopMult),
        alive: true,
        flash: 0,
      });
    }

    // Classic Phoenix Rotating Conveyor Shield Belt (14 blocks — Phase 1!)
    this.beltSegments = [];
    const beltCount = cfg.beltSegments;
    this.beltSpan = 480;
    this.beltStep = this.beltSpan / beltCount;
    for (let i = 0; i < beltCount; i++) {
      this.beltSegments.push({
        pos: i * this.beltStep,
        w: this.beltStep - 6,
        h: 14,
        oy: 154,
        hp: Math.ceil(4 * loopMult),
        maxHp: Math.ceil(4 * loopMult),
        alive: true,
        flash: 0,
      });
    }
    this.beltSpeed = 62 + (sector - 1) * 14;

    this.time = 0;
    this.battleTime = 0;
    this.entering = true;
    this.entranceSpeed = 48; // ~9.7s slow epic descent synced to Boss theme buildup!
    this.phase = 1;          // 1 = shields+armor | 2 = turrets | 3 = corpus+core

    this.fireTimer = 1.4;
    this.burstTimer = 4.2;

    // Classic Phoenix serpentine mini-fighter battalion launcher
    this.battalionTimer = 2.8;
    this.snakeQueue = 0;
    this.snakeSpawnTick = 0;
    this.snakeDir = 1;
    this.snakeOriginX = GAME_WIDTH / 2;
    this.snakeType = 'emerald_raptor';

    this.alive = true;
    this.dying = false;
    this.deathTimer = 0;

    // Boss Superlaser Beam (unlocks from Sector 7+ / Round 3+ or Boss-Rush!)
    this.hasSuperlaser = sector >= 7;
    this.superlaser = {
      state: 'idle', // idle | charging | firing
      timer: 7.2,
      chargeDur: 1.85,
      fireDur: 1.25,
      width: 56,
      hitPlayer: false,
    };
  }

  get shieldsRemaining() {
    return (
      this.beltSegments.reduce((n, s) => n + (s.alive ? 1 : 0), 0) +
      this.armorBlocks.reduce((n, b) => n + (b.alive ? 1 : 0), 0)
    );
  }

  get totalShieldsCount() {
    return this.beltSegments.length + this.armorBlocks.length;
  }

  get turretsRemaining() {
    return this.turrets.reduce((n, t) => n + (t.alive ? 1 : 0), 0);
  }

  refreshPhase() {
    const prev = this.phase;
    if (this.shieldsRemaining > 0) this.phase = 1;
    else if (this.turretsRemaining > 0) this.phase = 2;
    else this.phase = 3;
    return this.phase !== prev ? this.phase : 0;
  }

  getBeltSegmentWorldRect(seg) {
    const wx = this.x - this.beltSpan / 2 + seg.pos;
    const wy = this.y + seg.oy;
    return { x: wx, y: wy, w: seg.w, h: seg.h };
  }

  update(dt, playerX, spawnShot, spawnSnakeShip, spawnExplosion, onEntranceComplete, superlaserCb = null) {
    this.time += dt;
    if (this.coreHitFlash > 0) this.coreHitFlash = Math.max(0, this.coreHitFlash - dt * 5);

    if (this.dying) {
      this.deathTimer -= dt;
      if (this.deathTimer <= 0) {
        this.alive = false;
      }
      return;
    }

    // Slow, majestic ~9.7s cinematic descent from top of screen
    if (this.entering) {
      this.y += this.entranceSpeed * dt;
      // Gently animate conveyor belt already powering up during descent
      for (const seg of this.beltSegments) {
        seg.pos = (seg.pos + this.beltSpeed * 0.45 * dt) % this.beltSpan;
      }
      if (this.y >= this.targetY) {
        this.y = this.targetY;
        this.entering = false;
        if (onEntranceComplete) onEntranceComplete();
      }
      return;
    }

    this.battleTime += dt;

    // Horizontal patrol + subtle classic Phoenix downward pressure (slows down while firing Superlaser!)
    const swaySpeed = 0.48 + (this.sector - 1) * 0.08;
    const targetPatrolX = GAME_WIDTH / 2 + Math.sin(this.battleTime * swaySpeed) * 135;
    if (this.superlaser.state === 'firing') {
      this.x += (targetPatrolX - this.x) * Math.min(1, dt * 0.6);
    } else {
      this.x = targetPatrolX;
    }
    this.y = Math.min(335, this.targetY + this.battleTime * 0.8);

    // Boss Superlaser State Machine (active in Phase 2 & 3 on Round 3+ / Boss-Rush!)
    if (this.hasSuperlaser && this.phase >= 2) {
      const sl = this.superlaser;
      sl.timer -= dt;
      if (sl.state === 'idle' && sl.timer <= 0) {
        sl.state = 'charging';
        sl.timer = sl.chargeDur;
        sl.hitPlayer = false;
        if (superlaserCb && superlaserCb.onCharge) superlaserCb.onCharge();
      } else if (sl.state === 'charging' && sl.timer <= 0) {
        sl.state = 'firing';
        sl.timer = sl.fireDur;
        if (superlaserCb && superlaserCb.onFire) superlaserCb.onFire();
      } else if (sl.state === 'firing' && sl.timer <= 0) {
        sl.state = 'idle';
        sl.timer = Math.max(5.5, 8.2 - this.sector * 0.2);
        if (!sl.hitPlayer && superlaserCb && superlaserCb.onSurvived) superlaserCb.onSurvived();
      }
    }

    // Animate conveyor shield belt
    for (const seg of this.beltSegments) {
      seg.pos = (seg.pos + this.beltSpeed * dt) % this.beltSpan;
      if (seg.flash > 0) seg.flash = Math.max(0, seg.flash - dt * 6);
    }
    for (const blk of this.armorBlocks) {
      if (blk.flash > 0) blk.flash = Math.max(0, blk.flash - dt * 6);
    }
    for (const t of this.turrets) {
      if (t.flash > 0) t.flash = Math.max(0, t.flash - dt * 6);
    }

    // Turret fire (active in Phase 1 & 2 while turrets live)
    this.fireTimer -= dt;
    if (this.fireTimer <= 0) {
      const aliveTurrets = this.turrets.filter((t) => t.alive);
      this.fireTimer = Math.max(0.6, 1.3 - (this.sector - 1) * 0.12);
      if (aliveTurrets.length > 0) {
        const shooter = aliveTurrets[Math.floor(Math.random() * aliveTurrets.length)];
        const sx = this.x + shooter.ox;
        const sy = this.y + shooter.oy + 14;
        const dx = playerX - sx;
        const dy = Math.max(200, PLAYFIELD_BOTTOM - 80 - sy);
        const len = Math.hypot(dx, dy);
        const spd = 370 + this.sector * 22;
        spawnShot(new Projectile(sx, sy, (dx / len) * spd, (dy / len) * spd, 1, this.cfg.turretColor || '#ff6347', 'enemy_orb'));
      }
    }

    // Core radial plasma fan burst (intensifies in Phase 3!)
    this.burstTimer -= dt;
    if (this.burstTimer <= 0) {
      const baseWait = this.phase === 3 ? 2.8 : 4.3;
      this.burstTimer = Math.max(2.1, baseWait - this.sector * 0.22);
      const count = (this.phase === 3 ? 7 : 5) + Math.min(3, this.sector - 1);
      const spread = 0.92;
      for (let i = 0; i < count; i++) {
        const ang = -spread / 2 + (spread * i) / (count - 1);
        spawnShot(
          new Projectile(
            this.x,
            this.y + 70,
            Math.sin(ang) * 335,
            Math.cos(ang) * 335,
            1,
            this.cfg.shotColor || '#ffae42',
            'enemy_plasma'
          )
        );
      }
    }

    // Classic Phoenix Serpentine Mini-Fighter Battalion Spawner!
    if (this.snakeQueue > 0) {
      this.snakeSpawnTick -= dt;
      if (this.snakeSpawnTick <= 0) {
        this.snakeSpawnTick = 0.25;
        this.snakeQueue -= 1;
        spawnSnakeShip(this.x, this.y + 88, this.snakeOriginX, this.snakeDir, this.snakeType);
      }
    } else {
      this.battalionTimer -= dt;
      if (this.battalionTimer <= 0) {
        this.battalionTimer = Math.max(6.2, 8.8 - this.sector * 0.45);
        this.snakeQueue = 5 + Math.min(3, this.sector - 1);
        this.snakeSpawnTick = 0;
        this.snakeDir = Math.random() < 0.5 ? -1 : 1;
        this.snakeOriginX = Math.max(230, Math.min(GAME_WIDTH - 230, this.x));
        const pool = this.cfg.snakePool || ['emerald_raptor', 'verdant_warbird', 'starhawk_raider', 'emerald_phoenix'];
        this.snakeType = pool[Math.floor(Math.random() * pool.length)];
      }
    }
  }
}

export class Projectile {
  constructor(x, y, vx, vy, damage, color, kind) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.damage = damage;
    this.color = color;
    this.kind = kind; // player_phaser | player_heavy | player_torpedo | enemy_plasma | enemy_beam | enemy_orb
    this.alive = true;
    this.age = 0;
    this.radius = kind === 'player_torpedo' ? 8 : kind === 'enemy_orb' ? 7 : 5;
  }

  get isPlayer() {
    return this.kind.startsWith('player_');
  }

  update(dt, enemies, boss) {
    this.age += dt;
    if (this.kind === 'player_torpedo') {
      // Gentle homing toward nearest living enemy or boss core
      let target = null;
      let bestDist = Infinity;
      for (const e of enemies) {
        if (!e.alive || e.y < 10) continue;
        const d = Math.hypot(e.x - this.x, e.y - this.y);
        if (d < bestDist) {
          bestDist = d;
          target = e;
        }
      }
      if (!target && boss && boss.alive && !boss.dying && !boss.entering) {
        // Smart phase-aware homing for Photon Torpedoes!
        if (boss.phase === 1) {
          for (const seg of boss.beltSegments) {
            if (seg.alive) {
              const r = boss.getBeltSegmentWorldRect(seg);
              const d = Math.hypot(r.x - this.x, r.y - this.y);
              if (d < bestDist) { bestDist = d; target = { x: r.x, y: r.y }; }
            }
          }
          if (!target) {
            for (const blk of boss.armorBlocks) {
              if (blk.alive) {
                const bx = boss.x + blk.ox, by = boss.y + blk.oy;
                const d = Math.hypot(bx - this.x, by - this.y);
                if (d < bestDist) { bestDist = d; target = { x: bx, y: by }; }
              }
            }
          }
        } else if (boss.phase === 2) {
          for (const t of boss.turrets) {
            if (t.alive) {
              const tx = boss.x + t.ox, ty = boss.y + t.oy;
              const d = Math.hypot(tx - this.x, ty - this.y);
              if (d < bestDist) { bestDist = d; target = { x: tx, y: ty }; }
            }
          }
        } else {
          target = { x: boss.x, y: boss.y + 10 };
        }
      }
      if (target) {
        const dx = target.x - this.x;
        const dy = target.y - this.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        const desiredVx = (dx / len) * 650;
        const desiredVy = (dy / len) * 650;
        this.vx += (desiredVx - this.vx) * Math.min(1, dt * 6.5);
        this.vy += (desiredVy - this.vy) * Math.min(1, dt * 6.5);
      }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (this.y < -60 || this.y > GAME_HEIGHT + 60 || this.x < -60 || this.x > GAME_WIDTH + 60) {
      this.alive = false;
    }
  }
}

export class PowerUp {
  constructor(x, y, cfg) {
    this.x = x;
    this.y = y;
    this.cfg = cfg;
    this.vy = 135;
    this.radius = 18;
    this.alive = true;
    this.phase = Math.random() * Math.PI * 2;
  }

  update(dt) {
    this.phase += dt * 4.5;
    this.y += this.vy * dt;
    if (this.y > GAME_HEIGHT + 30) this.alive = false;
  }
}

// Golden Alien Treasure Supply Freighter zooming across top of sector!
export class TreasureConvoy {
  constructor(sector = 1) {
    this.dir = Math.random() < 0.5 ? 1 : -1;
    this.x = this.dir > 0 ? -70 : GAME_WIDTH + 70;
    this.y = 94;
    this.vx = this.dir * (162 + Math.min(48, sector * 5));
    this.width = 96;
    this.height = 46;
    this.maxHp = 10 + Math.min(12, Math.floor(sector * 1.4));
    this.hp = this.maxHp;
    this.hitFlash = 0;
    this.phase = 0;
    this.alive = true;
    this.escaped = false;
    this.score = 1500;
  }

  takeDamage(amount) {
    this.hitFlash = 1;
    this.hp -= amount;
    if (this.hp <= 0) {
      this.alive = false;
      return 'killed';
    }
    return 'hit';
  }

  update(dt) {
    this.phase += dt * 6;
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt * 6);
    this.x += this.vx * dt;
    this.y = 94 + Math.sin(this.phase * 0.6) * 7;
    if ((this.dir > 0 && this.x > GAME_WIDTH + 90) || (this.dir < 0 && this.x < -90)) {
      this.alive = false;
      this.escaped = true;
    }
  }
}

// Shootable 3D Voronoi-Faceted Asteroid for Asteroid-Belt Combat Waves!
export class CombatAsteroid {
  constructor(sector = 1) {
    this.radius = 28 + Math.random() * 18;
    this.x = 70 + Math.random() * (GAME_WIDTH - 140);
    this.y = -this.radius - 30;
    this.vx = (Math.random() - 0.5) * 95;
    this.vy = 165 + Math.random() * 105 + Math.min(60, sector * 5);
    this.rot = Math.random() * Math.PI * 2;
    this.vRot = (Math.random() - 0.5) * 2.6;
    this.spriteIdx = Math.floor(Math.random() * 8);
    this.maxHp = Math.max(3, Math.round(this.radius * 0.13 + sector * 0.25));
    this.hp = this.maxHp;
    this.hitFlash = 0;
    this.alive = true;
  }

  takeDamage(amount) {
    this.hitFlash = 1;
    this.hp -= amount;
    if (this.hp <= 0) {
      this.alive = false;
      return 'killed';
    }
    return 'hit';
  }

  update(dt) {
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt * 6);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.rot += this.vRot * dt;
    if (this.x < this.radius && this.vx < 0) this.vx = -this.vx;
    if (this.x > GAME_WIDTH - this.radius && this.vx > 0) this.vx = -this.vx;
    if (this.y - this.radius > GAME_HEIGHT + 40) this.alive = false;
  }
}

export class Particle {
  constructor(x, y, vx, vy, size, color, life) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.size = size;
    this.color = color;
    this.life = life;
    this.maxLife = life;
  }

  update(dt) {
    this.life -= dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vx *= 0.96;
    this.vy *= 0.96;
  }
}

export class Shockwave {
  constructor(x, y, maxRadius, color, duration = 0.42) {
    this.x = x;
    this.y = y;
    this.maxRadius = maxRadius;
    this.color = color;
    this.life = duration;
    this.maxLife = duration;
  }

  update(dt) {
    this.life -= dt;
  }
}

export class FloatingText {
  constructor(x, y, text, color = '#ffffff', size = 16) {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.size = size;
    this.life = 1.0;
    this.maxLife = 1.0;
  }

  update(dt) {
    this.life -= dt;
    this.y -= 42 * dt;
  }
}

// Slow, cinematic ~2.35s Starfleet Warp-Core Breach & Hull Destruction sequence!
export class PlayerDestructionFX {
  constructor(x, y, cfg) {
    this.x = x;
    this.y = y;
    this.cfg = cfg;
    this.elapsed = 0;
    this.duration = 2.35;
    this.detonated = false;

    // Pre-generate 24 fine tumbling micro hull shards for slow zero-G scatter
    this.shards = [];
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const spd = 38 + Math.random() * 120;
      this.shards.push({
        x: (Math.random() - 0.5) * cfg.width * 0.42,
        y: (Math.random() - 0.5) * cfg.height * 0.42,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 5.2,
        size: 2.2 + Math.random() * 3.4,
        glow: i % 3 === 0 ? '#4be4ff' : '#ffae42',
      });
    }

    // Layered slow-billowing plasma fireball puffs
    this.clouds = [];
    for (let i = 0; i < 14; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.random() * 28;
      this.clouds.push({
        ox: Math.cos(ang) * dist,
        oy: Math.sin(ang) * dist,
        vx: Math.cos(ang) * (18 + Math.random() * 44),
        vy: Math.sin(ang) * (18 + Math.random() * 44),
        maxR: 26 + Math.random() * 46,
        delay: Math.random() * 0.28,
        hue: i % 4 === 0 ? 'cyan' : i % 2 === 0 ? 'gold' : 'crimson',
      });
    }

    // Hull breach mini-bursts during Phase 1 (0..0.55s)
    this.breaches = [
      { t: 0.05, ox: -16, oy: -10, r: 24, color: '#ffae42' },
      { t: 0.18, ox: 18, oy: 12, r: 28, color: '#4be4ff' },
      { t: 0.31, ox: -12, oy: 20, r: 30, color: '#ff6e40' },
      { t: 0.43, ox: 10, oy: -18, r: 34, color: '#8ef5ff' },
    ];
  }

  get alive() {
    return this.elapsed < this.duration;
  }

  update(dt, onDetonate, spawnSpark) {
    this.elapsed += dt;

    // Phase 1: crackling hull sparks before main warp-core detonation at 0.55s
    if (this.elapsed < 0.55) {
      if (Math.random() < dt * 28 && spawnSpark) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 140;
        spawnSpark(
          this.x + (Math.random() - 0.5) * 32,
          this.y + (Math.random() - 0.5) * 36,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd,
          2 + Math.random() * 3,
          Math.random() < 0.5 ? '#4be4ff' : '#ffd86b',
          0.35 + Math.random() * 0.35
        );
      }
      return;
    }

    // Trigger massive warp-core detonation right at 0.55s!
    if (!this.detonated) {
      this.detonated = true;
      if (onDetonate) onDetonate();
    }

    // Phase 2 & 3: Slow zero-gravity drift of hull shards and plasma clouds
    for (const s of this.shards) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.985;
      s.vy *= 0.985;
      s.rot += s.vRot * dt;
      if (this.elapsed < 1.65 && Math.random() < dt * 6 && spawnSpark) {
        spawnSpark(
          this.x + s.x,
          this.y + s.y,
          (Math.random() - 0.5) * 28,
          (Math.random() - 0.5) * 28,
          1.8 + Math.random() * 2.2,
          s.glow,
          0.35 + Math.random() * 0.35
        );
      }
    }

    for (const c of this.clouds) {
      const ct = this.elapsed - 0.55 - c.delay;
      if (ct > 0) {
        c.ox += c.vx * dt;
        c.oy += c.vy * dt;
        c.vx *= 0.97;
        c.vy *= 0.97;
      }
    }
  }
}

// Cinematic 4.2-second Boss Mothership Destruction:
// Stage 1 (0.0s..1.8s): Cascading deck explosions across 14 hull spots + glowing molten fracture cracks!
// Stage 2 (1.8s..4.2s): Massive reactor detonation + Mothership splits into 6 real tumbling wreckage sections!
export class BossDestructionFX {
  constructor(x, y, cfg) {
    this.x = x;
    this.y = y;
    this.cfg = cfg;
    this.elapsed = 0;
    this.breakTime = 1.85;
    this.duration = 4.3;
    this.broken = false;

    const hw = cfg.width * 0.5;
    const hh = cfg.height * 0.5;

    // 14 staggered explosions across different parts of the Mothership hull (0.05s .. 1.75s)
    this.deckBlasts = [
      { t: 0.04, ox: -165, oy: 42, r: 54, col: '#ffae42', fired: false },
      { t: 0.18, ox: 140, oy: -28, r: 60, col: cfg.coreGlow || '#ffd86b', fired: false },
      { t: 0.34, ox: -60, oy: -55, r: 58, col: '#ff6e40', fired: false },
      { t: 0.49, ox: 195, oy: 36, r: 64, col: '#ffae42', fired: false },
      { t: 0.64, ox: -205, oy: -18, r: 62, col: cfg.shotColor || '#ff8833', fired: false },
      { t: 0.78, ox: 72, oy: 64, r: 68, col: '#ff5e4d', fired: false },
      { t: 0.94, ox: -118, oy: 66, r: 66, col: '#ffd86b', fired: false },
      { t: 1.09, ox: 25, oy: -72, r: 72, col: '#ffae42', fired: false },
      { t: 1.24, ox: 162, oy: 12, r: 74, col: cfg.coreGlow || '#ffd86b', fired: false },
      { t: 1.38, ox: -145, oy: -42, r: 76, col: '#ff6e40', fired: false },
      { t: 1.52, ox: -35, oy: 32, r: 84, col: '#ffe285', fired: false },
      { t: 1.66, ox: 48, oy: -18, r: 88, col: '#ffffff', fired: false },
    ];

    // 6 real fractured hull pieces (3 columns x 2 rows) that separate & drift apart at t = 1.85s!
    const colSplits = [-hw, -hw * 0.32, hw * 0.32, hw];
    const rowSplits = [-hh, 4, hh];
    this.pieces = [];
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const x0 = colSplits[c];
        const x1 = colSplits[c + 1];
        const y0 = rowSplits[r];
        const y1 = rowSplits[r + 1];
        const cx = (x0 + x1) * 0.5;
        const cy = (y0 + y1) * 0.5;
        const dirX = cx / Math.max(40, hw);
        const dirY = (cy / Math.max(40, hh)) + (r === 0 ? -0.35 : 0.42);
        const speed = 42 + Math.random() * 38;
        this.pieces.push({
          // Clip polygon in boss-local sprite space (slightly jagged fracture seam!)
          poly: [
            { x: x0, y: y0 },
            { x: (x0 + x1) * 0.5, y: y0 + (r === 1 ? -14 : 0) },
            { x: x1, y: y0 },
            { x: x1 + (c < 2 ? 12 : 0), y: (y0 + y1) * 0.5 },
            { x: x1, y: y1 },
            { x: (x0 + x1) * 0.5, y: y1 + (r === 0 ? 14 : 0) },
            { x: x0, y: y1 },
            { x: x0 + (c > 0 ? -12 : 0), y: (y0 + y1) * 0.5 },
          ],
          cx,
          cy,
          dx: 0,
          dy: 0,
          vx: dirX * speed * 1.45 + (Math.random() - 0.5) * 18,
          vy: dirY * speed * 1.15 + (Math.random() - 0.5) * 16,
          rot: 0,
          vRot: (c === 0 ? -1 : c === 2 ? 1 : (Math.random() < 0.5 ? -1 : 1)) * (0.28 + Math.random() * 0.36),
          burnTimer: 0.25 + Math.random() * 0.5,
        });
      }
    }

    // 42 fine glowing micro-debris shards
    this.shards = [];
    for (let i = 0; i < 42; i++) {
      const ang = (i / 42) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const spd = 48 + Math.random() * 145;
      this.shards.push({
        x: (Math.random() - 0.5) * cfg.width * 0.55,
        y: (Math.random() - 0.5) * cfg.height * 0.45,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 5.0,
        size: 2.4 + Math.random() * 4.0,
        glow: i % 3 === 0 ? (cfg.coreGlow || '#ffd86b') : '#ff9a3c',
      });
    }

    // Slow billowing central plasma clouds after breakup
    this.clouds = [];
    for (let i = 0; i < 18; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.random() * 68;
      this.clouds.push({
        ox: Math.cos(ang) * dist,
        oy: Math.sin(ang) * dist,
        vx: Math.cos(ang) * (22 + Math.random() * 55),
        vy: Math.sin(ang) * (22 + Math.random() * 55),
        maxR: 42 + Math.random() * 68,
        delay: Math.random() * 0.36,
        hue: i % 3 === 0 ? 'accent' : i % 2 === 0 ? 'gold' : 'crimson',
      });
    }
  }

  get alive() {
    return this.elapsed < this.duration;
  }

  update(dt, { onDeckBlast, onBreakup, spawnSpark }) {
    this.elapsed += dt;

    // Stage 1: Trigger staggered explosions across different parts of the Mothership!
    for (const b of this.deckBlasts) {
      if (!b.fired && this.elapsed >= b.t) {
        b.fired = true;
        if (onDeckBlast) onDeckBlast(this.x + b.ox, this.y + b.oy, b.col, b.r);
      }
    }

    if (this.elapsed < this.breakTime) {
      if (Math.random() < dt * 34 && spawnSpark) {
        const sx = this.x + (Math.random() - 0.5) * this.cfg.width * 0.72;
        const sy = this.y + (Math.random() - 0.5) * this.cfg.height * 0.6;
        const ang = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 145;
        spawnSpark(sx, sy, Math.cos(ang) * spd, Math.sin(ang) * spd, 2 + Math.random() * 3, '#ffd86b', 0.4 + Math.random() * 0.35);
      }
      return;
    }

    // Stage 2: Main Reactor Breakup Moment at t = 1.85s!
    if (!this.broken) {
      this.broken = true;
      if (onBreakup) onBreakup(this.x, this.y, this.cfg.coreGlow || '#ffd86b');
    }

    // Drift & tumble the 6 broken Mothership wreckage sections slowly apart!
    for (const pc of this.pieces) {
      pc.dx += pc.vx * dt;
      pc.dy += pc.vy * dt;
      pc.vx *= 0.988;
      pc.vy *= 0.988;
      pc.rot += pc.vRot * dt;

      // Secondary flickering hull explosions on drifting wreckage chunks!
      pc.burnTimer -= dt;
      if (pc.burnTimer <= 0 && this.elapsed < this.duration - 0.7) {
        pc.burnTimer = 0.35 + Math.random() * 0.55;
        if (onDeckBlast) {
          onDeckBlast(
            this.x + pc.cx + pc.dx + (Math.random() - 0.5) * 38,
            this.y + pc.cy + pc.dy + (Math.random() - 0.5) * 30,
            '#ff9a3c',
            36
          );
        }
      }
    }

    for (const s of this.shards) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.985;
      s.vy *= 0.985;
      s.rot += s.vRot * dt;
    }

    for (const c of this.clouds) {
      const ct = this.elapsed - this.breakTime - c.delay;
      if (ct > 0) {
        c.ox += c.vx * dt;
        c.oy += c.vy * dt;
        c.vx *= 0.97;
        c.vy *= 0.97;
      }
    }
  }
}
