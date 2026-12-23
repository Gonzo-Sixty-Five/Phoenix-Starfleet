import { GAME_WIDTH, GAME_HEIGHT } from './config.js?v=4.0';
import { PlanetAtlas } from './planets.js?v=4.0';

const SECTOR_THEMES = [
  {
    skyTop: '#020510',
    skyMid: '#040b1d',
    skyBot: '#02040b',
    nebulaA: 'rgba(24, 118, 230, 0.14)',
    nebulaB: 'rgba(130, 48, 210, 0.11)',
    nebulaC: 'rgba(20, 185, 200, 0.10)',
  },
  {
    skyTop: '#07040f',
    skyMid: '#120a1d',
    skyBot: '#03030a',
    nebulaA: 'rgba(230, 128, 38, 0.12)',
    nebulaB: 'rgba(170, 42, 128, 0.11)',
    nebulaC: 'rgba(70, 130, 235, 0.10)',
  },
  {
    skyTop: '#02090c',
    skyMid: '#04161a',
    skyBot: '#020409',
    nebulaA: 'rgba(30, 205, 135, 0.12)',
    nebulaB: 'rgba(95, 55, 220, 0.11)',
    nebulaC: 'rgba(40, 155, 215, 0.10)',
  },
];

export class StarfieldBackground {
  constructor() {
    this.sector = 1;
    this.planetAtlas = new PlanetAtlas();
    this.layers = [
      this._createStars(95, 18, 1.0, 0.48, ['#b5d5ff', '#d6e4ff', '#ffe5c4']),
      this._createStars(62, 46, 1.6, 0.76, ['#dff2ff', '#a8e6ff', '#fff2d6']),
      this._createStars(28, 105, 2.3, 0.96, ['#ffffff', '#c5f4ff', '#ffe8a8']),
    ];
    this.nebulae = [
      { x: 185, y: 240, r: 340, slot: 'nebulaA', speed: 11 },
      { x: 730, y: 630, r: 370, slot: 'nebulaB', speed: 8.5 },
      { x: 440, y: 920, r: 310, slot: 'nebulaC', speed: 13 },
      { x: 640, y: 120, r: 260, slot: 'nebulaA', speed: 10 },
    ];
    this.planet = {
      index: 0,
      x: 590,
      y: 340,
      size: 460,
      speed: 5.5,
    };
    this.meteors = [];
    this.meteorTimer = 3.5;
    this.time = 0;
    this.warpBoost = 0;
  }

  setSector(sector) {
    this.sector = Math.max(1, sector);
    this.planet.index = (this.sector - 1) % 4;
  }

  _getTheme() {
    return SECTOR_THEMES[(this.sector - 1) % SECTOR_THEMES.length];
  }

  _createStars(count, speed, size, alpha, palette) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * GAME_WIDTH,
        y: Math.random() * GAME_HEIGHT,
        speed: speed * (0.72 + Math.random() * 0.56),
        size: size * (0.65 + Math.random() * 0.65),
        alpha,
        color: palette[i % palette.length],
        twinkle: Math.random() * Math.PI * 2,
        sparkle: i % 9 === 0,
      });
    }
    return arr;
  }

  triggerWarp(strength = 1) {
    this.warpBoost = Math.max(this.warpBoost, strength);
  }

  update(dt) {
    this.time += dt;
    this.warpBoost = Math.max(0, this.warpBoost - dt * 1.1);
    const speedMult = 1 + this.warpBoost * 5.6;

    // Distant drifting photorealistic planet (always kept 100% inside left/right screen bounds!)
    this.planet.y += this.planet.speed * dt * (1 + this.warpBoost * 3.0);
    if (this.planet.y - this.planet.size * 0.55 > GAME_HEIGHT) {
      this.planet.size = 420 + Math.random() * 80;
      const safeMargin = this.planet.size * 0.48 + 26;
      this.planet.y = -this.planet.size * 0.55;
      this.planet.x = safeMargin + Math.random() * Math.max(40, GAME_WIDTH - safeMargin * 2);
      this.planet.index = (this.planet.index + 1) % 4;
    }

    for (const neb of this.nebulae) {
      neb.y += neb.speed * dt * (1 + this.warpBoost * 2.6);
      if (neb.y - neb.r > GAME_HEIGHT) {
        neb.y = -neb.r;
        neb.x = 110 + Math.random() * (GAME_WIDTH - 220);
      }
    }

    for (const layer of this.layers) {
      for (const s of layer) {
        s.y += s.speed * dt * speedMult;
        if (s.y > GAME_HEIGHT + 16) {
          s.y = -16;
          s.x = Math.random() * GAME_WIDTH;
        }
      }
    }

    // Occasional distant shooting star
    this.meteorTimer -= dt;
    if (this.meteorTimer <= 0) {
      this.meteorTimer = 4.0 + Math.random() * 5.5;
      const fromLeft = Math.random() < 0.5;
      this.meteors.push({
        x: fromLeft ? -20 : GAME_WIDTH + 20,
        y: 60 + Math.random() * 420,
        vx: (fromLeft ? 1 : -1) * (420 + Math.random() * 260),
        vy: 180 + Math.random() * 140,
        life: 0.9,
        maxLife: 0.9,
      });
    }
    for (const m of this.meteors) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.life -= dt;
    }
    this.meteors = this.meteors.filter((m) => m.life > 0);
  }

  draw(ctx) {
    const theme = this._getTheme();

    // 1. Deep space base gradient
    const bg = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    bg.addColorStop(0, theme.skyTop);
    bg.addColorStop(0.52, theme.skyMid);
    bg.addColorStop(1, theme.skyBot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // 2. Layered volumetric nebulae
    for (const neb of this.nebulae) {
      const grad = ctx.createRadialGradient(neb.x, neb.y, 12, neb.x, neb.y, neb.r);
      grad.addColorStop(0, theme[neb.slot]);
      grad.addColorStop(0.55, theme[neb.slot].replace(/0\.\d+\)/, '0.04)'));
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(neb.x, neb.y, neb.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Distant background stars behind planet (layer 0)
    const streakLen = this.warpBoost * 32;
    this._drawStarLayer(ctx, this.layers[0], streakLen);

    // 4. Photorealistic 3D ray-shaded planet + orbiting moon (always fully inside viewport!)
    const entry = this.planetAtlas.get(this.planet.index);
    if (entry) {
      const s = this.planet.size;
      ctx.drawImage(entry.canvas, this.planet.x - s * 0.5, this.planet.y - s * 0.5, s, s);
      if (entry.moonCanvas && entry.preset.moonOffset) {
        const mo = entry.preset.moonOffset;
        const radius = s * 0.21;
        const mSize = radius * mo.r * 2.4;
        // Place moon toward the screen center so it never clips off the edge
        const inwardSign = this.planet.x > GAME_WIDTH * 0.5 ? -1 : 1;
        const mx = this.planet.x + inwardSign * Math.abs(mo.x) * radius + Math.sin(this.time * 0.12) * 10;
        const my = this.planet.y + mo.y * radius + Math.cos(this.time * 0.12) * 4;
        ctx.drawImage(entry.moonCanvas, mx - mSize * 0.5, my - mSize * 0.5, mSize, mSize);
      }
    }

    // 5. Shooting stars + foreground parallax stars (layers 1 & 2)
    for (const m of this.meteors) {
      const a = Math.max(0, m.life / m.maxLife);
      const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 0.14, m.y - m.vy * 0.14);
      grad.addColorStop(0, `rgba(220, 248, 255, ${a * 0.85})`);
      grad.addColorStop(1, 'rgba(75, 228, 255, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * 0.14, m.y - m.vy * 0.14);
      ctx.stroke();
    }

    this._drawStarLayer(ctx, this.layers[1], streakLen);
    this._drawStarLayer(ctx, this.layers[2], streakLen);
    ctx.globalAlpha = 1;
  }

  _drawStarLayer(ctx, layer, streakLen) {
    for (const s of layer) {
      const pulse = 0.72 + 0.28 * Math.sin(this.time * 3.1 + s.twinkle);
      ctx.globalAlpha = s.alpha * pulse;
      ctx.fillStyle = s.color;
      if (streakLen > 2) {
        ctx.fillRect(s.x - s.size * 0.35, s.y - streakLen, s.size * 0.75, s.size + streakLen);
      } else {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.62, 0, Math.PI * 2);
        ctx.fill();
        if (s.sparkle && s.size > 1.7) {
          ctx.globalAlpha = s.alpha * pulse * 0.45;
          ctx.fillRect(s.x - s.size * 2.2, s.y - 0.5, s.size * 4.4, 1);
          ctx.fillRect(s.x - 0.5, s.y - s.size * 2.2, 1, s.size * 4.4);
        }
      }
    }
  }
}
