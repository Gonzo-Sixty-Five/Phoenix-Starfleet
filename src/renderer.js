import { GAME_WIDTH, GAME_HEIGHT } from './config.js?v=4.0';
import { assets } from './assets.js?v=4.0';
import { getAsteroidBank } from './wormhole.js?v=4.0';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = 1;
    this.configureHiDPI();
    window.addEventListener('resize', () => this.configureHiDPI());
  }

  configureHiDPI() {
    const targetDpr = Math.min(window.devicePixelRatio || 1, 2);
    if (this.dpr === targetDpr && this.canvas.width === Math.round(GAME_WIDTH * targetDpr)) {
      return;
    }
    this.dpr = targetDpr;
    this.canvas.width = Math.round(GAME_WIDTH * targetDpr);
    this.canvas.height = Math.round(GAME_HEIGHT * targetDpr);
    this.ctx.setTransform(targetDpr, 0, 0, targetDpr, 0, 0);
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';
  }

  render(state) {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.save();

    if (state.shake > 0.2) {
      const sx = (Math.random() - 0.5) * state.shake * 2;
      const sy = (Math.random() - 0.5) * state.shake * 2;
      ctx.translate(sx, sy);
    }

    // 1. Deep space parallax background OR 3D Quantum Slipstream Wormhole!
    if (state.wormhole) {
      state.wormhole.draw(ctx, state.time);
    } else {
      state.background.draw(ctx);
    }

    // 2. Boss Mothership (or 4.2s cinematic multi-explosion breakup!)
    if (state.boss && state.boss.alive && !state.boss.dying) {
      this._drawBoss(ctx, state.boss, state.time);
      if (state.boss.hasSuperlaser && state.boss.superlaser.state !== 'idle') {
        this._drawBossSuperlaser(ctx, state.boss, state.time);
      }
    }
    if (state.bossDestruction && state.bossDestruction.alive) {
      this._drawBossDestruction(ctx, state.bossDestruction);
    }

    // 2b. Combat Asteroids (for Asteroid-Belt waves) & Golden Treasure Convoy!
    if (state.combatAsteroids && state.combatAsteroids.length > 0) {
      this._drawCombatAsteroids(ctx, state.combatAsteroids);
    }
    if (state.treasureConvoy && state.treasureConvoy.alive) {
      this._drawTreasureConvoy(ctx, state.treasureConvoy, state.time);
    }

    // 3. Enemies
    for (const enemy of state.enemies) {
      if (enemy.alive) this._drawEnemy(ctx, enemy, state.time);
    }

    // 4. Power-ups
    for (const p of state.powerUps) {
      if (p.alive) this._drawPowerUp(ctx, p, state.time);
    }

    // 5. Projectiles
    for (const proj of state.projectiles) {
      if (proj.alive) this._drawProjectile(ctx, proj);
    }

    // 6. Player ship + Wingman Shuttles (or slow cinematic destruction FX!)
    if (state.player && state.player.alive) {
      this._drawPlayer(ctx, state.player, state.time, Boolean(state.wormhole));
      if (state.player.wingmen && state.player.wingmen.length > 0 && !state.wormhole) {
        this._drawWingmen(ctx, state.player.wingmen, state.time);
      }
    }
    if (state.playerDestruction && state.playerDestruction.alive) {
      this._drawPlayerDestruction(ctx, state.playerDestruction);
    }

    // 7. Shockwaves & Additive Particles
    for (const sw of state.shockwaves) {
      this._drawShockwave(ctx, sw);
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const pt of state.particles) {
      this._drawParticle(ctx, pt);
    }
    ctx.restore();

    // 8. Floating combat text
    for (const ft of state.floatingTexts) {
      this._drawFloatingText(ctx, ft);
    }

    // 9. Wave banner, Combo Multiplier Badge & Medal Toast
    if (state.combo && state.combo.mult > 1 && state.combo.timer > 0) {
      this._drawComboBadge(ctx, state.combo, state.time);
    }
    if (state.banner && state.banner.timer > 0) {
      this._drawBanner(ctx, state.banner);
    }
    if (state.medalToast && state.medalToast.timer > 0) {
      this._drawMedalToast(ctx, state.medalToast);
    }

    // 10. Vignette
    this._drawVignette(ctx);

    // 11. Screen flash
    if (state.screenFlash > 0.01) {
      ctx.fillStyle = state.screenFlashColor || `rgba(255, 110, 90, ${state.screenFlash * 0.45})`;
      ctx.globalAlpha = Math.min(0.65, state.screenFlash);
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  _drawVignette(ctx) {
    const grad = ctx.createRadialGradient(
      GAME_WIDTH * 0.5,
      GAME_HEIGHT * 0.5,
      GAME_WIDTH * 0.36,
      GAME_WIDTH * 0.5,
      GAME_HEIGHT * 0.5,
      GAME_HEIGHT * 0.66
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(1, 'rgba(1, 3, 10, 0.38)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  }

  _drawPlayer(ctx, player, time, inWarp = false) {
    if (player.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0 && !player.shieldActive) {
      return;
    }

    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.tilt);

    const under = ctx.createRadialGradient(0, 8, 6, 0, 8, player.width * (inWarp ? 1.15 : 0.9));
    under.addColorStop(0, inWarp ? 'rgba(95, 240, 255, 0.42)' : 'rgba(75, 228, 255, 0.22)');
    under.addColorStop(1, 'rgba(75, 228, 255, 0)');
    ctx.fillStyle = under;
    ctx.beginPath();
    ctx.arc(0, 8, player.width * (inWarp ? 1.15 : 0.9), 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const t of player.cfg.thrusters) {
      const flicker = 0.82 + 0.32 * Math.sin(time * 46 + t.x);
      const baseLen = inWarp ? 128 : 26;
      const len = (baseLen + Math.abs(player.vy) * 0.04) * flicker;
      const grad = ctx.createLinearGradient(t.x, t.y - 2, t.x, t.y + len);
      grad.addColorStop(0, 'rgba(235, 254, 255, 1.0)');
      grad.addColorStop(0.32, inWarp ? 'rgba(95, 240, 255, 0.96)' : 'rgba(75, 228, 255, 0.78)');
      grad.addColorStop(0.68, inWarp ? 'rgba(155, 98, 255, 0.52)' : 'rgba(30, 110, 255, 0.28)');
      grad.addColorStop(1, 'rgba(30, 110, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(t.x - (inWarp ? 11.5 : 7.5), t.y - 2);
      ctx.lineTo(t.x + (inWarp ? 11.5 : 7.5), t.y - 2);
      ctx.lineTo(t.x, t.y + len);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Aerodynamic Quantum Slipstream Bow-Wave wrapping around the ship prow in Warp Mode!
    if (inWarp) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const bowR = Math.max(player.width, player.height) * 0.62;
      const pulse = 0.88 + 0.12 * Math.sin(time * 28);

      const bowGlow = ctx.createRadialGradient(0, -player.height * 0.34, 4, 0, -player.height * 0.22, bowR * 1.15);
      bowGlow.addColorStop(0, 'rgba(225, 254, 255, 0.42)');
      bowGlow.addColorStop(0.55, 'rgba(75, 228, 255, 0.16)');
      bowGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bowGlow;
      ctx.beginPath();
      ctx.arc(0, -player.height * 0.18, bowR * 1.15, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fill();

      // Swept slipstream aerodynamic shockwave cone around prow
      ctx.strokeStyle = `rgba(115, 244, 255, ${0.78 * pulse})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-player.width * 0.78, player.height * 0.28);
      ctx.quadraticCurveTo(0, -player.height * 0.96, player.width * 0.78, player.height * 0.28);
      ctx.stroke();

      ctx.strokeStyle = `rgba(235, 254, 255, ${0.88 * pulse})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-player.width * 0.62, player.height * 0.10);
      ctx.quadraticCurveTo(0, -player.height * 0.84, player.width * 0.62, player.height * 0.10);
      ctx.stroke();
      ctx.restore();
    }

    if (player.muzzleFlash > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = player.muzzleFlash;
      const ny = -player.height * 0.44;
      const mf = ctx.createRadialGradient(0, ny, 2, 0, ny, 28);
      mf.addColorStop(0, '#ffffff');
      mf.addColorStop(0.45, player.cfg.phaserColor);
      mf.addColorStop(1, 'rgba(75, 228, 255, 0)');
      ctx.fillStyle = mf;
      ctx.beginPath();
      ctx.arc(0, ny, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const img = assets.get(player.cfg.sprite);
    if (img) {
      ctx.shadowColor = 'rgba(75, 228, 255, 0.42)';
      ctx.shadowBlur = 16;
      ctx.drawImage(img, -player.width / 2, -player.height / 2, player.width, player.height);
      ctx.shadowBlur = 0;
    }

    if (player.shieldActive) {
      const r = Math.max(player.width, player.height) * 0.64;
      const pulse = 0.9 + 0.1 * Math.sin(time * 24);
      const endingBlink = player.shieldTimer < 0.6 ? (Math.floor(time * 20) % 2 === 0 ? 0.42 : 1) : 1;

      const grad = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r);
      grad.addColorStop(0, 'rgba(75, 228, 255, 0.03)');
      grad.addColorStop(0.72, `rgba(75, 228, 255, ${0.26 * endingBlink})`);
      grad.addColorStop(1, `rgba(170, 252, 255, ${0.9 * endingBlink})`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(175, 252, 255, ${0.92 * endingBlink})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, r * pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.rotate(time * 2.8);
      ctx.strokeStyle = `rgba(77, 255, 158, ${0.72 * endingBlink})`;
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 6; i++) {
        const a0 = (i * Math.PI) / 3 + 0.14;
        const a1 = a0 + 0.62;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.92, a0, a1);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  _drawPlayerDestruction(ctx, fx) {
    const t = fx.elapsed;
    ctx.save();
    ctx.translate(fx.x, fx.y);

    // PHASE 1 (0.0s .. 0.60s): Failing hull shaking, white-hot overload & staggered hull breaches
    if (t < 0.62) {
      const p1 = Math.min(1, t / 0.55);
      const jx = (Math.random() - 0.5) * (4 + p1 * 10);
      const jy = (Math.random() - 0.5) * (4 + p1 * 10);
      const img = assets.get(fx.cfg.sprite);
      if (img) {
        ctx.save();
        ctx.translate(jx, jy);
        ctx.globalAlpha = t > 0.55 ? Math.max(0, 1 - (t - 0.55) / 0.07) : 1;
        ctx.filter = `brightness(${1 + p1 * 2.8}) saturate(${1 + p1 * 0.8})`;
        ctx.drawImage(img, -fx.cfg.width / 2, -fx.cfg.height / 2, fx.cfg.width, fx.cfg.height);
        ctx.filter = 'none';
        ctx.restore();
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const coreR = 14 + p1 * 48;
      const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, coreR);
      cg.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      cg.addColorStop(0.35, 'rgba(110, 240, 255, 0.85)');
      cg.addColorStop(0.75, 'rgba(255, 165, 65, 0.35)');
      cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, Math.PI * 2);
      ctx.fill();

      for (const b of fx.breaches) {
        const bt = t - b.t;
        if (bt > 0 && bt < 0.34) {
          const prog = bt / 0.34;
          const br = b.r * (0.4 + prog * 1.15);
          const ba = 1 - prog;
          const bg = ctx.createRadialGradient(b.ox, b.oy, 1, b.ox, b.oy, br);
          bg.addColorStop(0, `rgba(255,255,255,${ba})`);
          bg.addColorStop(0.45, b.color);
          bg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = ba;
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.arc(b.ox, b.oy, br, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // PHASE 2 & 3 (0.55s .. 2.35s): Slow volumetric fireball + 3D Praxis warp ring + tumbling hull shards
    if (t >= 0.55) {
      const dt2 = t - 0.55;
      const p2 = Math.min(1, dt2 / (fx.duration - 0.55));
      const easeOut = 1 - Math.pow(1 - p2, 2.4);

      const shardAlpha = Math.max(0, 1 - Math.pow(p2, 1.8));
      ctx.save();
      ctx.globalAlpha = shardAlpha;
      for (const s of fx.shards) {
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.fillStyle = '#c2d6eb';
        ctx.strokeStyle = s.glow;
        ctx.lineWidth = 0.9;
        ctx.shadowColor = s.glow;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.moveTo(0, -s.size);
        ctx.lineTo(s.size * 0.75, s.size * 0.65);
        ctx.lineTo(-s.size * 0.65, s.size * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const c of fx.clouds) {
        const ct = dt2 - c.delay;
        if (ct <= 0) continue;
        const cp = Math.min(1, ct / 1.5);
        const radius = c.maxR * (0.28 + Math.sin(Math.min(1, cp * 1.35) * Math.PI * 0.5) * 0.92);
        const alpha = Math.max(0, (1 - cp) * 0.78);
        const grad = ctx.createRadialGradient(c.ox, c.oy, radius * 0.08, c.ox, c.oy, radius);
        if (c.hue === 'cyan') {
          grad.addColorStop(0, `rgba(230, 254, 255, ${alpha})`);
          grad.addColorStop(0.42, `rgba(75, 228, 255, ${alpha * 0.8})`);
          grad.addColorStop(1, 'rgba(15, 90, 220, 0)');
        } else if (c.hue === 'gold') {
          grad.addColorStop(0, `rgba(255, 252, 215, ${alpha})`);
          grad.addColorStop(0.38, `rgba(255, 178, 66, ${alpha * 0.85})`);
          grad.addColorStop(0.75, `rgba(255, 85, 25, ${alpha * 0.4})`);
          grad.addColorStop(1, 'rgba(120, 20, 0, 0)');
        } else {
          grad.addColorStop(0, `rgba(255, 220, 160, ${alpha * 0.85})`);
          grad.addColorStop(0.45, `rgba(255, 80, 45, ${alpha * 0.75})`);
          grad.addColorStop(1, 'rgba(80, 10, 15, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(c.ox, c.oy, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (dt2 < 1.1) {
        const fp = dt2 / 1.1;
        const fAlpha = Math.pow(1 - fp, 1.7);
        const fRad = 45 + fp * 140;
        const fg = ctx.createRadialGradient(0, 0, 4, 0, 0, fRad);
        fg.addColorStop(0, `rgba(255, 255, 255, ${fAlpha})`);
        fg.addColorStop(0.32, `rgba(170, 248, 255, ${fAlpha * 0.82})`);
        fg.addColorStop(0.68, `rgba(255, 175, 70, ${fAlpha * 0.42})`);
        fg.addColorStop(1, 'rgba(255, 70, 20, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(0, 0, fRad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Iconic 3D-tilted Praxis-style Warp Shockwave Ring expanding slowly!
      const ringAlpha = Math.max(0, Math.pow(1 - p2, 1.35));
      const rx = 28 + easeOut * 220;
      const ry = rx * 0.42;
      ctx.save();
      ctx.rotate(-0.24);
      ctx.strokeStyle = `rgba(115, 242, 255, ${ringAlpha * 0.95})`;
      ctx.lineWidth = Math.max(1.5, 11 * (1 - p2));
      ctx.shadowColor = '#4be4ff';
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 204, 102, ${ringAlpha * 0.8})`;
      ctx.lineWidth = Math.max(1, 5.5 * (1 - p2));
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 0.72, ry * 0.72, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const sphereR = 24 + easeOut * 170;
      ctx.strokeStyle = `rgba(255, 175, 85, ${ringAlpha * 0.55})`;
      ctx.lineWidth = Math.max(1, 4.5 * (1 - p2));
      ctx.beginPath();
      ctx.arc(0, 0, sphereR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    }

    ctx.restore();
  }

  _drawEnemy(ctx, enemy, time) {
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    ctx.rotate(enemy.angle);
    ctx.globalAlpha = enemy.alpha;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const flameLen = (enemy.state === 'diving' ? 24 : 13) * (0.82 + 0.26 * Math.sin(time * 36 + enemy.phase));
    const ty = -enemy.height * 0.44;
    const tGrad = ctx.createLinearGradient(0, ty, 0, ty - flameLen);
    tGrad.addColorStop(0, '#ffffff');
    tGrad.addColorStop(0.35, enemy.cfg.shotColor);
    tGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = tGrad;
    ctx.beginPath();
    ctx.moveTo(-7, ty + 2);
    ctx.lineTo(7, ty + 2);
    ctx.lineTo(0, ty - flameLen);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const img = assets.get(enemy.cfg.sprite);
    if (img) {
      if (enemy.hitFlash > 0.1) {
        ctx.filter = `brightness(${1 + enemy.hitFlash * 1.45})`;
      }
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = 10;
      ctx.drawImage(img, -enemy.width / 2, -enemy.height / 2, enemy.width, enemy.height);
      ctx.shadowBlur = 0;
      ctx.filter = 'none';
    }

    if (enemy.regenShield > 0.1) {
      const ratio = enemy.regenShield / enemy.maxRegenShield;
      const r = Math.max(enemy.width, enemy.height) * 0.55;
      ctx.strokeStyle = `rgba(255, 120, 215, ${0.38 + ratio * 0.48})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r + Math.sin(time * 10 + enemy.phase) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (enemy.maxHp >= 4 && enemy.hp < enemy.maxHp) {
      const bw = enemy.width * 0.65;
      const by = -enemy.height / 2 - 11;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fillRect(-bw / 2, by, bw, 4.5);
      ctx.fillStyle = enemy.hp / enemy.maxHp > 0.4 ? '#4dff9e' : '#ff5e6c';
      ctx.fillRect(-bw / 2, by, bw * Math.max(0, enemy.hp / enemy.maxHp), 4.5);
    }

    ctx.restore();
  }

  _drawBoss(ctx, boss, time) {
    ctx.save();

    const img = assets.get(boss.cfg.sprite);
    if (img) {
      ctx.save();
      ctx.translate(boss.x, boss.y);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const tx of [-78, -36, 36, 78]) {
        const fl = 28 + 10 * Math.sin(time * 28 + tx);
        const tg = ctx.createLinearGradient(tx, -boss.height * 0.44, tx, -boss.height * 0.44 - fl);
        tg.addColorStop(0, 'rgba(255, 240, 190, 0.9)');
        tg.addColorStop(0.45, 'rgba(255, 130, 45, 0.55)');
        tg.addColorStop(1, 'rgba(255, 60, 0, 0)');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.moveTo(tx - 11, -boss.height * 0.42);
        ctx.lineTo(tx + 11, -boss.height * 0.42);
        ctx.lineTo(tx, -boss.height * 0.44 - fl);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      if (boss.coreHitFlash > 0.1) {
        ctx.filter = `brightness(${1 + boss.coreHitFlash * 0.85})`;
      }
      ctx.shadowColor = 'rgba(255, 145, 45, 0.42)';
      ctx.shadowBlur = 28;
      ctx.drawImage(img, -boss.width / 2, -boss.height / 2, boss.width, boss.height);
      ctx.shadowBlur = 0;
      ctx.filter = 'none';

      const corePulse = 0.88 + 0.18 * Math.sin(time * 9);
      const coreGrad = ctx.createRadialGradient(0, 6, 8, 0, 6, boss.coreRadius * 1.35 * corePulse);
      coreGrad.addColorStop(0, `rgba(255, 250, 200, ${0.48 + boss.coreHitFlash * 0.4})`);
      coreGrad.addColorStop(0.55, 'rgba(255, 160, 40, 0.28)');
      coreGrad.addColorStop(1, 'rgba(255, 80, 0, 0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(0, 6, boss.coreRadius * 1.35 * corePulse, 0, Math.PI * 2);
      ctx.fill();

      // Phase-aware visual indicators on Boss!
      // Phase 3: Pulsing golden target lock on the exposed Reactor Core!
      if (boss.phase === 3 && !boss.dying && !boss.entering) {
        ctx.save();
        ctx.translate(0, 8);
        ctx.rotate(time * 1.6);
        ctx.strokeStyle = `rgba(255, 224, 102, ${0.65 + 0.35 * Math.sin(time * 12)})`;
        ctx.lineWidth = 3.0;
        ctx.setLineDash([14, 10]);
        ctx.beginPath();
        ctx.arc(0, 0, boss.coreRadius * 0.92, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      } else if (!boss.dying) {
        // Protective cyan energy shield dome over the core during Phase 1 & 2
        ctx.save();
        ctx.strokeStyle = 'rgba(75, 228, 255, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 8, boss.coreRadius * 0.85, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      for (const t of boss.turrets) {
        if (!t.alive) {
          ctx.fillStyle = 'rgba(15, 10, 12, 0.85)';
          ctx.beginPath();
          ctx.arc(t.ox, t.oy, 14, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        const turretOpen = boss.phase === 2 && !boss.entering;
        if (turretOpen) {
          // Pulsing target ring showing Bordkanonen are NOW VULNERABLE!
          ctx.save();
          ctx.translate(t.ox, t.oy);
          ctx.rotate(-time * 2.2);
          ctx.strokeStyle = `rgba(255, 94, 108, ${0.65 + 0.35 * Math.sin(time * 11)})`;
          ctx.lineWidth = 2.6;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.arc(0, 0, 22, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
        ctx.strokeStyle = t.flash > 0.1
          ? '#ffffff'
          : turretOpen
            ? 'rgba(255, 110, 80, 0.95)'
            : 'rgba(120, 195, 240, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(t.ox, t.oy, 15, 0, Math.PI * 2);
        ctx.stroke();

        if (turretOpen) {
          const r = t.hp / t.maxHp;
          ctx.fillStyle = 'rgba(0,0,0,0.75)';
          ctx.fillRect(t.ox - 16, t.oy - 26, 32, 4.5);
          ctx.fillStyle = '#ff6b57';
          ctx.fillRect(t.ox - 16, t.oy - 26, 32 * r, 4.5);
        }
      }

      for (const blk of boss.armorBlocks) {
        if (!blk.alive) continue;
        const hpRatio = blk.hp / blk.maxHp;
        ctx.fillStyle = blk.flash > 0.1
          ? '#fff3cc'
          : hpRatio > 0.5
            ? 'rgba(225, 115, 48, 0.94)'
            : 'rgba(195, 56, 56, 0.94)';
        ctx.strokeStyle = '#ffd685';
        ctx.lineWidth = 1.4;
        this._roundRect(ctx, blk.ox - blk.w / 2, blk.oy - blk.h / 2, blk.w, blk.h, 4);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.save();
    for (const seg of boss.beltSegments) {
      if (!seg.alive) continue;
      const rect = boss.getBeltSegmentWorldRect(seg);
      const hpRatio = seg.hp / seg.maxHp;
      ctx.shadowColor = 'rgba(75, 228, 255, 0.85)';
      ctx.shadowBlur = 12;
      ctx.fillStyle = seg.flash > 0.1
        ? '#ffffff'
        : hpRatio > 0.5
          ? 'rgba(65, 228, 255, 0.9)'
          : 'rgba(255, 180, 75, 0.9)';
      ctx.strokeStyle = '#d4fcff';
      ctx.lineWidth = 1.3;
      this._roundRect(ctx, rect.x - rect.w / 2, rect.y - rect.h / 2, rect.w, rect.h, 5);
      ctx.fill();
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    ctx.restore();

    ctx.restore();
  }

  _drawBossDestruction(ctx, fx) {
    const t = fx.elapsed;
    const img = assets.get(fx.cfg.sprite);
    const hw = fx.cfg.width * 0.5;
    const hh = fx.cfg.height * 0.5;
    ctx.save();
    ctx.translate(fx.x, fx.y);

    // STAGE 1 (0.0s .. 1.85s): Mothership shuddering, cascading deck blasts & glowing molten fracture lines!
    if (t < fx.breakTime) {
      const p1 = Math.min(1, t / fx.breakTime);
      const jx = (Math.random() - 0.5) * (3 + p1 * 14);
      const jy = (Math.random() - 0.5) * (3 + p1 * 14);
      ctx.save();
      ctx.translate(jx, jy);
      ctx.rotate(Math.sin(t * 22) * 0.018 * p1);
      if (img) {
        ctx.filter = `brightness(${1 + p1 * 1.4}) contrast(${1 + p1 * 0.35})`;
        ctx.drawImage(img, -hw, -hh, fx.cfg.width, fx.cfg.height);
        ctx.filter = 'none';
      }

      // Glowing molten fracture cracks spreading across the hull from the core!
      if (p1 > 0.2) {
        const crackP = (p1 - 0.2) / 0.8;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(255, 224, 120, ${0.45 + crackP * 0.55})`;
        ctx.shadowColor = fx.cfg.coreGlow || '#ffae42';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 2 + crackP * 4.5;
        const lines = [
          [0, 0, -hw * 0.32, -hh * 0.9],
          [0, 0, hw * 0.32, -hh * 0.9],
          [0, 0, -hw * 0.92, 8],
          [0, 0, hw * 0.92, 8],
          [0, 0, -hw * 0.35, hh * 0.9],
          [0, 0, hw * 0.35, hh * 0.9],
        ];
        for (const [x0, y0, x1, y1] of lines) {
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          const mx = x0 + (x1 - x0) * 0.5 * crackP + (Math.random() - 0.5) * 8;
          const my = y0 + (y1 - y0) * 0.5 * crackP + (Math.random() - 0.5) * 8;
          ctx.lineTo(mx, my);
          ctx.lineTo(x0 + (x1 - x0) * crackP, y0 + (y1 - y0) * crackP);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Central core going critical right before breakup
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const coreR = 32 + p1 * 105;
      const cg = ctx.createRadialGradient(0, 6, 4, 0, 6, coreR);
      cg.addColorStop(0, `rgba(255, 255, 255, ${0.55 + p1 * 0.45})`);
      cg.addColorStop(0.4, fx.cfg.coreGlow || '#ffd86b');
      cg.addColorStop(0.75, 'rgba(255, 110, 35, 0.35)');
      cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 6, coreR, 0, Math.PI * 2);
      ctx.fill();

      // Active deck blast fireballs
      for (const b of fx.deckBlasts) {
        const bt = t - b.t;
        if (bt > 0 && bt < 0.65) {
          const bp = bt / 0.65;
          const br = b.r * (0.35 + Math.sin(Math.min(1, bp * 1.4) * Math.PI * 0.5) * 1.0);
          const ba = 1 - bp;
          const bg = ctx.createRadialGradient(b.ox, b.oy, 2, b.ox, b.oy, br);
          bg.addColorStop(0, `rgba(255, 255, 240, ${ba})`);
          bg.addColorStop(0.45, b.col);
          bg.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.globalAlpha = ba;
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.arc(b.ox, b.oy, br, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      ctx.restore();
    }

    // STAGE 2 (1.85s .. 4.3s): Mothership breaks apart into 6 tumbling HD wreckage chunks + huge shockwave!
    if (t >= fx.breakTime) {
      const dt2 = t - fx.breakTime;
      const p2 = Math.min(1, dt2 / (fx.duration - fx.breakTime));
      const easeOut = 1 - Math.pow(1 - p2, 2.3);

      // 1. Draw the 6 broken Mothership wreckage sections drifting & rotating apart!
      const pieceAlpha = Math.max(0, 1 - Math.pow(p2, 1.85));
      if (img && pieceAlpha > 0.01) {
        for (const pc of fx.pieces) {
          ctx.save();
          ctx.globalAlpha = pieceAlpha;
          ctx.translate(pc.cx + pc.dx, pc.cy + pc.dy);
          ctx.rotate(pc.rot);
          ctx.translate(-pc.cx, -pc.cy);

          ctx.beginPath();
          pc.poly.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.closePath();
          ctx.save();
          ctx.clip();
          // Gradually char wreckage darker as it cools and fades
          ctx.filter = `brightness(${Math.max(0.32, 1.35 - p2 * 1.1)})`;
          ctx.drawImage(img, -hw, -hh, fx.cfg.width, fx.cfg.height);
          ctx.filter = 'none';
          ctx.restore();

          // Glowing molten fracture edges along the torn seams
          if (p2 < 0.72) {
            ctx.strokeStyle = `rgba(255, 174, 66, ${(1 - p2 / 0.72) * 0.85})`;
            ctx.lineWidth = 2.4;
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      // 2. Fine spinning micro-debris shards
      const shardAlpha = Math.max(0, 1 - Math.pow(p2, 1.7));
      ctx.save();
      ctx.globalAlpha = shardAlpha;
      for (const s of fx.shards) {
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.fillStyle = '#c8d6e5';
        ctx.strokeStyle = s.glow;
        ctx.lineWidth = 0.9;
        ctx.shadowColor = s.glow;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.moveTo(0, -s.size);
        ctx.lineTo(s.size * 0.75, s.size * 0.65);
        ctx.lineTo(-s.size * 0.65, s.size * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // 3. Slow billowing volumetric fireball clouds + central blinding bloom + 3D Praxis shockwave ring!
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const c of fx.clouds) {
        const ct = dt2 - c.delay;
        if (ct <= 0) continue;
        const cp = Math.min(1, ct / 1.95);
        const radius = c.maxR * (0.3 + Math.sin(Math.min(1, cp * 1.3) * Math.PI * 0.5) * 1.0);
        const alpha = Math.max(0, (1 - cp) * 0.78);
        const grad = ctx.createRadialGradient(c.ox, c.oy, radius * 0.08, c.ox, c.oy, radius);
        if (c.hue === 'accent') {
          grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
          grad.addColorStop(0.45, fx.cfg.coreGlow || '#ffd86b');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        } else if (c.hue === 'gold') {
          grad.addColorStop(0, `rgba(255, 252, 220, ${alpha})`);
          grad.addColorStop(0.4, `rgba(255, 178, 66, ${alpha * 0.85})`);
          grad.addColorStop(0.75, `rgba(255, 85, 25, ${alpha * 0.4})`);
          grad.addColorStop(1, 'rgba(120, 20, 0, 0)');
        } else {
          grad.addColorStop(0, `rgba(255, 220, 160, ${alpha * 0.85})`);
          grad.addColorStop(0.45, `rgba(255, 70, 40, ${alpha * 0.75})`);
          grad.addColorStop(1, 'rgba(80, 10, 15, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(c.ox, c.oy, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (dt2 < 1.3) {
        const fp = dt2 / 1.3;
        const fAlpha = Math.pow(1 - fp, 1.6);
        const fRad = 70 + fp * 210;
        const fg = ctx.createRadialGradient(0, 0, 6, 0, 0, fRad);
        fg.addColorStop(0, `rgba(255, 255, 255, ${fAlpha})`);
        fg.addColorStop(0.35, `rgba(255, 232, 150, ${fAlpha * 0.85})`);
        fg.addColorStop(0.7, `rgba(255, 130, 45, ${fAlpha * 0.45})`);
        fg.addColorStop(1, 'rgba(255, 50, 0, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(0, 0, fRad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Colossal 3D-tilted Praxis Shockwave Ring!
      const ringAlpha = Math.max(0, Math.pow(1 - p2, 1.3));
      const rx = 45 + easeOut * 360;
      const ry = rx * 0.40;
      ctx.save();
      ctx.rotate(-0.2);
      ctx.strokeStyle = fx.cfg.coreGlow || '#ffd86b';
      ctx.globalAlpha = ringAlpha * 0.92;
      ctx.lineWidth = Math.max(2, 14 * (1 - p2));
      ctx.shadowColor = fx.cfg.coreGlow || '#ffd86b';
      ctx.shadowBlur = 28;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = ringAlpha * 0.72;
      ctx.lineWidth = Math.max(1, 5.5 * (1 - p2));
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 0.78, ry * 0.78, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    }

    ctx.restore();
  }

  _drawProjectile(ctx, p) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    if (p.kind === 'player_torpedo') {
      const grad = ctx.createLinearGradient(p.x, p.y, p.x - p.vx * 0.08, p.y - p.vy * 0.08);
      grad.addColorStop(0, 'rgba(255, 200, 90, 0.88)');
      grad.addColorStop(1, 'rgba(255, 80, 20, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 0.08, p.y - p.vy * 0.08);
      ctx.stroke();
    }

    ctx.translate(p.x, p.y);
    const ang = Math.atan2(p.vy, p.vx) + Math.PI / 2;
    ctx.rotate(ang);

    if (p.kind === 'player_phaser' || p.kind === 'player_heavy') {
      const len = p.kind === 'player_heavy' ? 34 : 26;
      const w = p.kind === 'player_heavy' ? 6.5 : 4.2;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = p.color;
      this._roundRect(ctx, -w / 2, -len / 2, w, len, w / 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      this._roundRect(ctx, -w * 0.25, -len * 0.38, w * 0.5, len * 0.76, w * 0.25);
      ctx.fill();
    } else if (p.kind === 'player_torpedo') {
      ctx.shadowColor = '#ff8822';
      ctx.shadowBlur = 20;
      const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, 12.5);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, '#ffe066');
      grad.addColorStop(0.7, '#ff6a2b');
      grad.addColorStop(1, 'rgba(255, 60, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'enemy_beam') {
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 16;
      ctx.fillStyle = p.color;
      this._roundRect(ctx, -2.8, -17, 5.6, 34, 2.8);
      ctx.fill();
      ctx.fillStyle = '#eaffef';
      ctx.fillRect(-1.1, -13, 2.2, 26);
    } else if (p.kind === 'enemy_orb') {
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 16;
      const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, 9.5);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.45, p.color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 12;
      ctx.fillStyle = p.color;
      this._roundRect(ctx, -2.8, -10, 5.6, 20, 2.8);
      ctx.fill();
      ctx.fillStyle = '#fff5f0';
      ctx.fillRect(-1.1, -6, 2.2, 12);
    }

    ctx.restore();
  }

  _drawPowerUp(ctx, p, time) {
    ctx.save();
    ctx.translate(p.x, p.y);
    const pulse = 1 + 0.1 * Math.sin(p.phase);
    ctx.scale(pulse, pulse);

    ctx.save();
    ctx.rotate(time * 2.2);
    ctx.strokeStyle = p.cfg.color;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, p.radius + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.shadowColor = p.cfg.color;
    ctx.shadowBlur = 18;

    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      const px = Math.cos(a) * p.radius;
      const py = Math.sin(a) * p.radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(7, 16, 32, 0.94)';
    ctx.fill();
    ctx.strokeStyle = p.cfg.color;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = p.cfg.color;
    ctx.font = '800 13px "SF Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.cfg.label, 0, 1);

    ctx.restore();
  }

  _drawShockwave(ctx, sw) {
    const t = 1 - sw.life / sw.maxLife;
    const r = Math.max(2, sw.maxRadius * t);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.max(0, (1 - t) * 0.85);
    ctx.strokeStyle = sw.color;
    ctx.lineWidth = Math.max(1, 5.5 * (1 - t));
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  _drawParticle(ctx, pt) {
    const a = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = pt.color;
    const r = Math.max(0.8, pt.size * a);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawFloatingText(ctx, ft) {
    const a = Math.max(0, ft.life / ft.maxLife);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = `800 ${ft.size}px "SF Mono", ui-monospace, monospace`;
    ctx.textAlign = 'center';
    ctx.fillStyle = ft.color;
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowBlur = 6;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  _drawBanner(ctx, banner) {
    const alpha = Math.min(1, banner.timer * 1.4, (banner.duration - banner.timer) * 3.5);
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    const cy = GAME_HEIGHT * 0.44;

    const grad = ctx.createLinearGradient(0, cy - 54, GAME_WIDTH, cy - 54);
    grad.addColorStop(0, 'rgba(6, 16, 36, 0)');
    grad.addColorStop(0.2, banner.isBoss ? 'rgba(44, 8, 16, 0.88)' : 'rgba(8, 22, 48, 0.88)');
    grad.addColorStop(0.8, banner.isBoss ? 'rgba(44, 8, 16, 0.88)' : 'rgba(8, 22, 48, 0.88)');
    grad.addColorStop(1, 'rgba(6, 16, 36, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, cy - 52, GAME_WIDTH, 104);

    ctx.strokeStyle = banner.isBoss ? 'rgba(255, 94, 108, 0.7)' : 'rgba(75, 228, 255, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(80, cy - 52);
    ctx.lineTo(GAME_WIDTH - 80, cy - 52);
    ctx.moveTo(80, cy + 52);
    ctx.lineTo(GAME_WIDTH - 80, cy + 52);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = banner.isBoss ? '#ff5e6c' : '#ffae42';
    ctx.font = '800 13px "SF Mono", ui-monospace, monospace';
    ctx.fillText(banner.eyebrow, GAME_WIDTH / 2, cy - 22);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 30px "Avenir Next", system-ui, sans-serif';
    ctx.fillText(banner.title, GAME_WIDTH / 2, cy + 12);

    ctx.fillStyle = '#9ec4e8';
    ctx.font = '600 14px "Avenir Next", system-ui, sans-serif';
    ctx.fillText(banner.subtitle, GAME_WIDTH / 2, cy + 36);
    ctx.restore();
  }

  _drawWingmen(ctx, wingmen, time) {
    for (const w of wingmen) {
      if (!w.alive) continue;
      const blink = w.timer < 3.0 ? (Math.floor(time * 14) % 2 === 0 ? 0.45 : 1) : 1;
      ctx.save();
      ctx.translate(w.x, w.y);
      ctx.globalAlpha = blink;

      // Twin mini-nacelle ion flames
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const fl = 14 + Math.sin(time * 40 + w.side) * 4;
      for (const tx of [-7, 7]) {
        const g = ctx.createLinearGradient(tx, 10, tx, 10 + fl);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.45, '#c47bff');
        g.addColorStop(1, 'rgba(75, 228, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(tx - 3, 10);
        ctx.lineTo(tx + 3, 10);
        ctx.lineTo(tx, 10 + fl);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Sleek Starfleet Type-11 Escort Shuttle silhouette
      ctx.shadowColor = 'rgba(196, 123, 255, 0.7)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#c8dff4';
      ctx.strokeStyle = '#62eaff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(13, 6);
      ctx.lineTo(9, 13);
      ctx.lineTo(-9, 13);
      ctx.lineTo(-13, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing bridge canopy & crimson nacelles
      ctx.fillStyle = '#4be4ff';
      ctx.beginPath();
      ctx.ellipse(0, -4, 4, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff5470';
      ctx.fillRect(-11, 2, 3, 9);
      ctx.fillRect(8, 2, 3, 9);
      ctx.restore();
    }
  }

  _drawTreasureConvoy(ctx, convoy, time) {
    ctx.save();
    ctx.translate(convoy.x, convoy.y);

    // Golden-cyan quantum aura
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, 64);
    aura.addColorStop(0, 'rgba(255, 232, 130, 0.42)');
    aura.addColorStop(0.55, 'rgba(75, 228, 255, 0.18)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 64, 0, Math.PI * 2);
    ctx.fill();

    // Rear engine flare
    const ex = -convoy.dir * 46;
    const eg = ctx.createRadialGradient(ex, 0, 2, ex, 0, 26);
    eg.addColorStop(0, '#ffffff');
    eg.addColorStop(0.45, '#4be4ff');
    eg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(ex, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Armored Golden Supply Freighter Hull
    ctx.scale(convoy.dir, 1);
    ctx.fillStyle = convoy.hitFlash > 0.2 ? '#ffffff' : '#d89b38';
    ctx.strokeStyle = '#fff1a8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(46, 0);
    ctx.lineTo(24, -18);
    ctx.lineTo(-34, -18);
    ctx.lineTo(-46, -8);
    ctx.lineTo(-46, 8);
    ctx.lineTo(-34, 18);
    ctx.lineTo(24, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing cargo pods
    for (const px of [-20, -2, 16]) {
      ctx.fillStyle = Math.sin(time * 12 + px) > 0 ? '#5ceeff' : '#ffe680';
      ctx.fillRect(px - 6, -9, 12, 18);
    }
    ctx.restore();

    // Compact health bar above convoy
    const bw = 64;
    const ratio = Math.max(0, convoy.hp / convoy.maxHp);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillRect(convoy.x - bw / 2, convoy.y - 31, bw, 5);
    ctx.fillStyle = '#ffd86b';
    ctx.fillRect(convoy.x - bw / 2, convoy.y - 31, bw * ratio, 5);
  }

  _drawCombatAsteroids(ctx, asteroids) {
    const bank = getAsteroidBank();
    for (const a of asteroids) {
      if (!a.alive) continue;
      const spr = bank ? bank.large[a.spriteIdx % bank.large.length] : null;
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.rot);
      if (a.hitFlash > 0.2) {
        ctx.filter = 'brightness(2.2)';
      }
      if (spr) {
        const r = a.radius * 1.18;
        ctx.drawImage(spr.canvas, -r, -r, r * 2, r * 2);
      } else {
        ctx.fillStyle = '#888';
        ctx.beginPath();
        ctx.arc(0, 0, a.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.filter = 'none';
      ctx.restore();
    }
  }

  _drawBossSuperlaser(ctx, boss, time) {
    const sl = boss.superlaser;
    const sx = boss.x;
    const sy = boss.y + 68;
    const beamCol = boss.cfg.coreGlow || '#52ff8a';

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (sl.state === 'charging') {
      const prog = Math.min(1, 1 - sl.timer / sl.chargeDur);
      const pulse = 0.55 + 0.45 * Math.sin(time * 34);

      // Clear vertical telegraph corridor so player can cleanly dodge!
      const corW = sl.width * (0.55 + prog * 0.45);
      ctx.fillStyle = `rgba(255, 70, 95, ${(0.08 + prog * 0.16) * pulse})`;
      ctx.fillRect(sx - corW / 2, sy, corW, GAME_HEIGHT - sy);

      ctx.strokeStyle = `rgba(255, 110, 120, ${0.55 + prog * 0.45})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.moveTo(sx - sl.width / 2, sy);
      ctx.lineTo(sx - sl.width / 2, GAME_HEIGHT);
      ctx.moveTo(sx + sl.width / 2, sy);
      ctx.lineTo(sx + sl.width / 2, GAME_HEIGHT);
      ctx.stroke();
      ctx.setLineDash([]);

      // Gathering superlaser charge orb at boss emitter
      const orbR = 16 + prog * 44;
      const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, orbR);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.42, beamCol);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, orbR, 0, Math.PI * 2);
      ctx.fill();
    } else if (sl.state === 'firing') {
      const fade = Math.min(1, sl.timer * 4.5);
      const jitter = 0.92 + 0.16 * Math.sin(time * 62);
      const w = sl.width * jitter;

      // Outer plasma glow column
      const bg = ctx.createLinearGradient(sx - w * 1.1, 0, sx + w * 1.1, 0);
      bg.addColorStop(0, 'rgba(0, 0, 0, 0)');
      bg.addColorStop(0.25, beamCol);
      bg.addColorStop(0.5, '#ffffff');
      bg.addColorStop(0.75, beamCol);
      bg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalAlpha = fade * 0.95;
      ctx.fillStyle = bg;
      ctx.fillRect(sx - w * 1.1, sy, w * 2.2, GAME_HEIGHT - sy);

      // Blazing white inner core
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx - w * 0.28, sy, w * 0.56, GAME_HEIGHT - sy);

      // Emitter flare
      const fg = ctx.createRadialGradient(sx, sy, 6, sx, sy, 74);
      fg.addColorStop(0, '#ffffff');
      fg.addColorStop(0.5, beamCol);
      fg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(sx, sy, 74, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawComboBadge(ctx, combo, time) {
    const x = GAME_WIDTH - 92;
    const y = 96;
    const pulse = 1 + 0.06 * Math.sin(time * 16);
    const ratio = Math.max(0, Math.min(1, combo.timer / combo.maxTimer));
    const col = combo.mult >= 5 ? '#ff5e8a' : combo.mult >= 4 ? '#ffae42' : combo.mult >= 3 ? '#ffd86b' : '#4be4ff';

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = 'rgba(6, 14, 30, 0.84)';
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    this._roundRect(ctx, -64, -22, 128, 44, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = col;
    ctx.font = '900 18px "SF Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`×${combo.mult} KOMBO`, 0, -2);

    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(-50, 9, 100, 5);
    ctx.fillStyle = col;
    ctx.fillRect(-50, 9, 100 * ratio, 5);
    ctx.restore();
  }

  _drawMedalToast(ctx, toast) {
    const alpha = Math.min(1, toast.timer * 2.2, (toast.duration - toast.timer) * 4);
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    const w = 370;
    const h = 62;
    const x = (GAME_WIDTH - w) / 2;
    const y = 122;

    ctx.fillStyle = 'rgba(18, 22, 42, 0.94)';
    ctx.strokeStyle = '#ffd86b';
    ctx.lineWidth = 2;
    this._roundRect(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd86b';
    ctx.font = '800 11px "SF Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('🏅 ORDEN FREIGESCHALTET', GAME_WIDTH / 2, y + 20);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 16px "Avenir Next", system-ui, sans-serif';
    ctx.fillText(`${toast.medal.icon}  ${toast.medal.title}`, GAME_WIDTH / 2, y + 44);
    ctx.restore();
  }

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
