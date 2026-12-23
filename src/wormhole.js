import { GAME_WIDTH, GAME_HEIGHT, PLAYFIELD_BOTTOM } from './config.js?v=4.0';

// ============================================================================
// TOP-DOWN HD QUANTUM SLIPSTREAM / WARP CONDUIT INTERMISSION LEVEL (v3.5)
// Photorealistic 3D Voronoi-faceted ray-shaded asteroids with regolith grit,
// dual-tier impact craters, lush aurora subspace conduit walls, glowing white
// slipstream score lights, guaranteed +1 LIFE quantum token & near-miss bonus!
// ============================================================================

function fract(x) {
  return x - Math.floor(x);
}

function hash2(x, y, seed) {
  return fract(Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123);
}

function valueNoise2(x, y, seed) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2(x, y, seed, octaves = 4) {
  let sum = 0;
  let amp = 0.52;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise2(x * freq, y * freq, seed + i * 19.3) * amp;
    freq *= 2.09;
    amp *= 0.49;
  }
  return sum;
}

// Fast 3x3 Worley / Voronoi cellular distance -> creates authentic sharp angular rock facets!
function voronoiRock(x, y, seed) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  let f1 = 9;
  let f2 = 9;
  for (let oy = -1; oy <= 1; oy++) {
    for (let ox = -1; ox <= 1; ox++) {
      const cx = ix + ox;
      const cy = iy + oy;
      const px = cx + hash2(cx, cy, seed) * 0.86 + 0.07;
      const py = cy + hash2(cx, cy, seed + 37.1) * 0.86 + 0.07;
      const d = Math.hypot(px - x, py - y);
      if (d < f1) {
        f2 = f1;
        f1 = d;
      } else if (d < f2) {
        f2 = d;
      }
    }
  }
  return { f1, edge: f2 - f1 };
}

// 4 realistic natural space-rock geologies (Iron-Nickel, Lunar Regolith, Oxidized Basalt, Dilithium Obsidian)
const ASTEROID_GEOLOGIES = [
  {
    // Charcoal Iron-Nickel Meteorite (realistic metallic dark grey + bright silver cleavage specular)
    dark: [18, 20, 26],
    mid: [72, 76, 84],
    lit: [164, 170, 180],
    specular: [215, 228, 245],
    vein: [90, 228, 255],
    veinStrength: 0.28,
    rimColor: 'rgba(115, 238, 255, 0.82)',
    emberColor: '#6ef0ff',
  },
  {
    // Dusty Lunar Regolith Boulder (warm stony grey-beige, heavily cratered!)
    dark: [26, 24, 22],
    mid: [98, 92, 84],
    lit: [186, 178, 166],
    specular: [235, 228, 215],
    vein: [255, 196, 128],
    veinStrength: 0.16,
    rimColor: 'rgba(255, 195, 118, 0.84)',
    emberColor: '#ffb85c',
  },
  {
    // Oxidized Rust-Basalt Space Rock (realistic iron-oxide brown/umber + hot fissure glints)
    dark: [28, 18, 16],
    mid: [96, 68, 56],
    lit: [178, 142, 120],
    specular: [240, 205, 175],
    vein: [255, 142, 52],
    veinStrength: 0.55,
    rimColor: 'rgba(255, 152, 74, 0.88)',
    emberColor: '#ff8a38',
  },
  {
    // Deep Subspace Obsidian + Subtle Cyan-Amethyst Mineral Crystal Seams
    dark: [16, 18, 30],
    mid: [62, 66, 88],
    lit: [148, 158, 188],
    specular: [200, 238, 255],
    vein: [110, 238, 255],
    veinStrength: 0.62,
    rimColor: 'rgba(130, 232, 255, 0.86)',
    emberColor: '#88e8ff',
  },
];

// Render a photorealistic 3D Voronoi-faceted, multi-cratered HD asteroid sprite onto an offscreen canvas
function renderAsteroidSprite(size, seed, geoIdx) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const data = img.data;

  const geo = ASTEROID_GEOLOGIES[geoIdx % ASTEROID_GEOLOGIES.length];
  const half = size * 0.5;
  const baseR = size * 0.415;

  // Elongated / chunky natural aspect eccentricity so rocks aren't uniform balls!
  const aspectX = 0.86 + hash2(seed, 1.1, 7) * 0.28;
  const aspectY = 0.86 + hash2(seed, 2.3, 13) * 0.28;

  // Multi-harmonic jagged silhouette outline
  const harm = [];
  for (let h = 2; h <= 8; h++) {
    harm.push({
      f: h,
      amp: (0.115 / Math.pow(h, 0.62)) * (0.55 + hash2(h, seed, 11) * 0.9),
      ph: hash2(h, seed, 29) * Math.PI * 2,
    });
  }

  // Tier 1: 4 major realistic impact craters (concave bowl + bright sunward rim + central peak on largest)
  const craters = [];
  for (let c = 0; c < 4; c++) {
    const ang = hash2(c, seed, 41) * Math.PI * 2;
    const dist = 0.12 + hash2(c, seed, 53) * 0.54;
    craters.push({
      x: Math.cos(ang) * dist,
      y: Math.sin(ang) * dist,
      r: 0.16 + hash2(c, seed, 67) * 0.17,
      depth: 0.34 + hash2(c, seed, 79) * 0.24,
      hasPeak: c === 0,
    });
  }
  // Tier 2: 8 tiny impact micro-pockmarks
  for (let c = 0; c < 8; c++) {
    const ang = hash2(c + 10, seed, 89) * Math.PI * 2;
    const dist = 0.18 + hash2(c + 10, seed, 97) * 0.64;
    craters.push({
      x: Math.cos(ang) * dist,
      y: Math.sin(ang) * dist,
      r: 0.055 + hash2(c + 10, seed, 103) * 0.055,
      depth: 0.18 + hash2(c + 10, seed, 109) * 0.12,
      hasPeak: false,
    });
  }

  // Primary directional light (crisp top-left slipstream light) + subtle bottom-right bounce
  const lx = -0.62;
  const ly = -0.58;
  const lz = 0.53;
  // Half-vector for realistic Blinn-Phong metallic/mineral micro-specular
  const hxV = lx;
  const hyV = ly;
  const hzV = lz + 1.0;
  const hLen = Math.hypot(hxV, hyV, hzV);
  const hnx = hxV / hLen;
  const hny = hyV / hLen;
  const hnz = hzV / hLen;

  const bx = 0.58;
  const by = 0.64;
  const bz = 0.50;

  const silhouetteRadius = (ang) => {
    let r = 1.0;
    for (let i = 0; i < harm.length; i++) {
      r += Math.cos(ang * harm[i].f + harm[i].ph) * harm[i].amp;
    }
    return r;
  };

  const sampleSurface = (sx, sy) => {
    // 1. Voronoi angular cleavage planes (chunky flat rock facets!)
    const vor = voronoiRock(sx * 2.15 + 3.4, sy * 2.15 + 2.1, seed + 17);
    const facet = Math.min(1, vor.edge * 1.45); // sharp creases at cell boundaries

    // 2. Macro boulder strata + fine stony regolith grit
    const macro = fbm2(sx * 2.4 + 4.1, sy * 2.4 + 2.7, seed, 3);
    const grit = fbm2(sx * 9.8 - 2.3, sy * 9.8 + 5.1, seed + 71, 3);

    let h = facet * 0.44 + macro * 0.42 + grit * 0.14;
    let craterAO = 1.0;

    // 3. Recessed 3D impact craters with raised outer rims & optional central rebound peak
    for (let i = 0; i < craters.length; i++) {
      const cr = craters[i];
      const d = Math.hypot(sx - cr.x, sy - cr.y) / cr.r;
      if (d < 1.34) {
        if (d < 0.84) {
          const t = d / 0.84;
          const bowl = 1 - t * t;
          h -= bowl * cr.depth;
          craterAO *= 1 - bowl * 0.32;
          if (cr.hasPeak && d < 0.28) {
            h += (1 - d / 0.28) * cr.depth * 0.28;
          }
        } else {
          const rim = Math.sin(((d - 0.84) / 0.50) * Math.PI);
          h += rim * cr.depth * 0.32;
        }
      }
    }
    return { h, facet, grit, craterAO };
  };

  const eps = 0.022;
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const dx = (px - half) / (baseR * aspectX);
      const dy = (py - half) / (baseR * aspectY);
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const edgeR = silhouetteRadius(ang);

      if (dist > edgeR + 0.03) continue;

      const u = dist / edgeR; // 0 center -> 1 silhouette rim
      const alpha = u <= 0.962 ? 1 : Math.max(0, 1 - (u - 0.962) / 0.052);
      if (alpha <= 0.005) continue;

      // 3D base ellipsoid normal + strong multi-scale bump perturbation
      const zSphere = Math.sqrt(Math.max(0.03, 1 - Math.min(0.97, u * u)));
      const s0 = sampleSurface(dx, dy);
      const sx1 = sampleSurface(dx + eps, dy).h;
      const sy1 = sampleSurface(dx, dy + eps).h;

      const bumpScale = 0.135;
      let nx = dx * 0.88 + ((s0.h - sx1) / eps) * bumpScale;
      let ny = dy * 0.88 + ((s0.h - sy1) / eps) * bumpScale;
      let nz = zSphere;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      // High-contrast realistic solar terminator shading (true day/night rock relief!)
      const ndl = nx * lx + ny * ly + nz * lz;
      const diff = Math.max(0, ndl);
      // Soft terminator wrap so shadow side shows deep space rock texture instead of flat black
      const wrapDiff = Math.max(0, (ndl + 0.18) / 1.18);
      const shadowSide = Math.pow(wrapDiff, 1.35);

      // Opposite subspace ambient bounce (cyan-violet conduit reflection on night side!)
      const bounce = Math.max(0, nx * bx + ny * by + nz * bz) * 0.24;

      // Metallic / mineral micro-specular glints on ridges & regolith grains
      const specBase = Math.max(0, nx * hnx + ny * hny + nz * hnz);
      const spec = Math.pow(specBase, 18) * (0.28 + s0.grit * 0.55) * diff;

      // Atmospheric slipstream Fresnel rim highlight
      const rim = Math.pow(1 - nz, 2.55);

      // Crevice & crater Ambient Occlusion
      const ao = (0.48 + 0.52 * Math.min(1, Math.max(0, s0.facet * 0.65 + s0.h * 0.45))) * s0.craterAO;

      // Blend realistic rock tone ramp + subtle stone speckle
      const speckle = (s0.grit - 0.5) * 26;
      const shade = Math.min(1, shadowSide * 0.96 + 0.06) * ao;
      let r, g, b;
      if (shade < 0.48) {
        const k = shade / 0.48;
        r = geo.dark[0] + (geo.mid[0] - geo.dark[0]) * k;
        g = geo.dark[1] + (geo.mid[1] - geo.dark[1]) * k;
        b = geo.dark[2] + (geo.mid[2] - geo.dark[2]) * k;
      } else {
        const k = (shade - 0.48) / 0.52;
        r = geo.mid[0] + (geo.lit[0] - geo.mid[0]) * k;
        g = geo.mid[1] + (geo.lit[1] - geo.mid[1]) * k;
        b = geo.mid[2] + (geo.lit[2] - geo.mid[2]) * k;
      }

      // Apply stone grain speckle + specular glints + cool slipstream edge bounce
      r += speckle + spec * geo.specular[0] * 0.52 + rim * 28 + bounce * 38;
      g += speckle + spec * geo.specular[1] * 0.52 + rim * 76 + bounce * 68;
      b += speckle + spec * geo.specular[2] * 0.52 + rim * 112 + bounce * 104;

      // Subtle glowing mineral veins embedded inside deep fracture lines
      if (geo.veinStrength > 0.1 && s0.facet < 0.14 && u < 0.86) {
        const vMask = Math.pow(1 - s0.facet / 0.14, 2.2) * geo.veinStrength;
        r = r * (1 - vMask) + geo.vein[0] * vMask + 28 * vMask;
        g = g * (1 - vMask) + geo.vein[1] * vMask + 28 * vMask;
        b = b * (1 - vMask) + geo.vein[2] * vMask + 28 * vMask;
      }

      const idx = (py * size + px) * 4;
      data[idx] = Math.max(0, Math.min(255, Math.round(r)));
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      data[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      data[idx + 3] = Math.round(alpha * 255);
    }
  }

  ctx.putImageData(img, 0, 0);
  return { canvas, geo };
}

// Module-level cached HD asteroid sprite atlas (8 unique 200px boulders + 4 small shards)
let CACHED_ASTEROID_BANK = null;
export function getAsteroidBank() {
  if (CACHED_ASTEROID_BANK) return CACHED_ASTEROID_BANK;
  const large = [];
  for (let i = 0; i < 8; i++) {
    large.push(renderAsteroidSprite(200, 13.7 + i * 27.3, i % ASTEROID_GEOLOGIES.length));
  }
  const small = [];
  for (let i = 0; i < 4; i++) {
    small.push(renderAsteroidSprite(72, 91.4 + i * 19.1, i % ASTEROID_GEOLOGIES.length));
  }
  CACHED_ASTEROID_BANK = { large, small };
  return CACHED_ASTEROID_BANK;
}

export class SlipstreamWormhole {
  constructor(roundCompleted = 1) {
    this.roundCompleted = roundCompleted;
    this.duration = 22.0; // 22 seconds of blistering top-down slipstream flight
    this.elapsed = 0;
    this.finished = false;
    this.hitCount = 0;
    this.orbsCollected = 0;
    this.lifeTokensCollected = 0;
    this.lifeTokenSpawned = false;
    this.speedScale = 1 + (roundCompleted - 1) * 0.12;
    this.scrollDist = 0;

    // Pre-build photorealistic 3D Voronoi-faceted asteroid atlas (cached globally)
    this.bank = typeof document !== 'undefined' ? getAsteroidBank() : null;

    // Multi-depth outer space stars & rushing warp streaks
    this.outerStars = [];
    for (let i = 0; i < 84; i++) {
      const layer = i % 3;
      this.outerStars.push({
        x: Math.random() * GAME_WIDTH,
        y: Math.random() * GAME_HEIGHT,
        speed: 440 + layer * 500 + Math.random() * 280,
        len: 12 + layer * 24 + Math.random() * 20,
        alpha: 0.26 + layer * 0.24,
        hue: i % 4 === 0 ? '#7df0ff' : i % 4 === 1 ? '#d09eff' : '#ffffff',
      });
    }

    // Blazing slipstream velocity streaks inside the conduit
    this.warpStreaks = [];
    for (let i = 0; i < 92; i++) {
      this.warpStreaks.push({
        lane: (Math.random() - 0.5) * 1.94,
        y: Math.random() * GAME_HEIGHT,
        speed: 1200 + Math.random() * 1250,
        len: 48 + Math.random() * 105,
        width: 1.0 + Math.random() * 2.1,
        alpha: 0.22 + Math.random() * 0.54,
        color: i % 4 === 0 ? '#6ef2ff' : i % 4 === 1 ? '#c486ff' : i % 4 === 2 ? '#58ffd6' : '#effeff',
      });
    }

    // Soft glowing bokeh quantum dust motes rushing past for luminous cinematic depth
    this.dustMotes = [];
    for (let i = 0; i < 28; i++) {
      this.dustMotes.push({
        lane: (Math.random() - 0.5) * 1.85,
        y: Math.random() * GAME_HEIGHT,
        r: 4 + Math.random() * 9,
        speed: 680 + Math.random() * 640,
        alpha: 0.14 + Math.random() * 0.24,
        color: i % 3 === 0 ? '#72f4ff' : i % 3 === 1 ? '#d28eff' : '#fff4c4',
      });
    }

    // Translucent subspace nebula wisps scrolling past outside & under the conduit
    this.nebulaWisps = [];
    for (let i = 0; i < 11; i++) {
      this.nebulaWisps.push({
        x: Math.random() * GAME_WIDTH,
        y: (i / 11) * (GAME_HEIGHT + 380) - 190,
        rx: 165 + Math.random() * 150,
        ry: 220 + Math.random() * 185,
        speed: 380 + Math.random() * 260,
        hue:
          i % 3 === 0
            ? 'rgba(38, 175, 255, 0.16)'
            : i % 3 === 1
              ? 'rgba(154, 72, 255, 0.15)'
              : 'rgba(42, 224, 196, 0.12)',
      });
    }

    // Deep parallax background HD debris rocks hurtling beneath the flight deck (non-colliding!)
    this.bgRocks = [];
    for (let i = 0; i < 12; i++) {
      this.bgRocks.push({
        lane: (Math.random() - 0.5) * 2.25,
        y: Math.random() * (GAME_HEIGHT + 220) - 110,
        speed: 410 + Math.random() * 250,
        size: 18 + Math.random() * 24,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 3.0,
        spriteIdx: i % 4,
      });
    }

    // Live ember sparks trailing off blazing asteroids
    this.embers = [];

    this.asteroids = [];
    this.orbs = [];
    this.spawnTimer = 1.45;
    this.orbTimer = 2.15;
    this.lastSafeLane = 2; // 0..4
  }

  get remainingSeconds() {
    return Math.max(0, this.duration - this.elapsed);
  }

  get progress() {
    return Math.min(1, this.elapsed / this.duration);
  }

  get warpFactor() {
    const enter = Math.min(1, 0.35 + (this.elapsed / 1.35) * 0.65);
    return enter * this.speedScale;
  }

  // Curving top-down Slipstream Conduit walls at screen coordinate y
  getConduitBounds(y) {
    const phase = this.scrollDist * 0.0022 - y * 0.0031;
    const center =
      GAME_WIDTH * 0.5 +
      Math.sin(phase) * 58 +
      Math.sin(phase * 0.47 + 1.3) * 26;
    const halfW =
      332 -
      Math.min(28, this.progress * 26) +
      Math.sin(phase * 1.45 + 0.7) * 20;
    return {
      center,
      left: Math.max(34, center - halfW),
      right: Math.min(GAME_WIDTH - 34, center + halfW),
      halfW,
    };
  }

  update(dt, player, callbacks) {
    this.elapsed += dt;
    const wf = this.warpFactor;
    const scrollSpd = 1320 * wf;
    this.scrollDist += scrollSpd * dt;

    // Softly guide player inside the curving slipstream walls
    if (player && player.alive) {
      const bounds = this.getConduitBounds(player.y);
      const minX = bounds.left + player.width * 0.55;
      const maxX = bounds.right - player.width * 0.55;
      if (player.x < minX) player.x = minX;
      if (player.x > maxX) player.x = maxX;
    }

    // Update outer stars
    for (const s of this.outerStars) {
      s.y += s.speed * wf * dt;
      if (s.y - s.len > GAME_HEIGHT) {
        s.y = -s.len - Math.random() * 60;
        s.x = Math.random() * GAME_WIDTH;
      }
    }

    // Update internal slipstream speed streaks
    for (const s of this.warpStreaks) {
      s.y += s.speed * wf * dt;
      if (s.y - s.len > GAME_HEIGHT) {
        s.y = -s.len - Math.random() * 90;
        s.lane = (Math.random() - 0.5) * 1.94;
      }
    }

    // Update glowing quantum bokeh dust motes
    for (const m of this.dustMotes) {
      m.y += m.speed * wf * dt;
      if (m.y - m.r > GAME_HEIGHT + 20) {
        m.y = -m.r - 20 - Math.random() * 80;
        m.lane = (Math.random() - 0.5) * 1.85;
      }
    }

    // Update nebula clouds
    for (const n of this.nebulaWisps) {
      n.y += n.speed * wf * dt;
      if (n.y - n.ry > GAME_HEIGHT + 80) {
        n.y = -n.ry - 80;
        n.x = Math.random() * GAME_WIDTH;
      }
    }

    // Update deep parallax under-debris rocks
    for (const r of this.bgRocks) {
      r.y += r.speed * wf * dt;
      r.rot += r.vRot * dt;
      if (r.y - r.size > GAME_HEIGHT + 40) {
        r.y = -r.size - 40 - Math.random() * 120;
        r.lane = (Math.random() - 0.5) * 2.25;
      }
    }

    // Update asteroid ember trail sparks
    for (const e of this.embers) {
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.life -= dt;
    }
    this.embers = this.embers.filter((e) => e.life > 0);

    // Spawn oncoming HD asteroids inside the conduit (stop 2.2s before exit!)
    if (this.elapsed < this.duration - 2.2) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnTimer = Math.max(0.36, (0.64 - this.progress * 0.14) / this.speedScale);

        const lanes = [-0.78, -0.39, 0, 0.39, 0.78];
        const step = Math.random() < 0.72 ? (Math.random() < 0.5 ? -1 : 1) : 0;
        const safeIdx = Math.max(0, Math.min(lanes.length - 1, this.lastSafeLane + step));
        this.lastSafeLane = safeIdx;

        const count =
          this.elapsed > 11 && Math.random() < 0.36
            ? 2
            : this.elapsed > 5.5 && Math.random() < 0.55
              ? 2
              : 1;
        const used = new Set([safeIdx]);
        const topBounds = this.getConduitBounds(0);

        for (let i = 0; i < count; i++) {
          let idx = Math.floor(Math.random() * lanes.length);
          let guard = 0;
          while (used.has(idx) && guard++ < 8) idx = (idx + 1) % lanes.length;
          used.add(idx);

          const normLane = lanes[idx] + (Math.random() - 0.5) * 0.11;
          const x = topBounds.center + normLane * (topBounds.halfW - 46);
          const radius = 33 + Math.random() * 21;
          const vy = (500 + Math.random() * 195) * this.speedScale;
          const vx = (Math.random() - 0.5) * 40;

          this.asteroids.push({
            x,
            y: -160 - i * 50,
            vx,
            vy,
            radius,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 2.9,
            spriteIdx: Math.floor(Math.random() * 8),
            nearMissed: false,
            alive: true,
          });
        }
      }

      // Guaranteed +1 LIFE Quantum Light-Token once around midpoint (~9.8s) along the safe lane!
      if (!this.lifeTokenSpawned && this.elapsed >= 9.8) {
        this.lifeTokenSpawned = true;
        const lanes = [-0.68, -0.34, 0, 0.34, 0.68];
        const topBounds = this.getConduitBounds(0);
        this.orbs.push({
          kind: 'life',
          x: topBounds.center + (lanes[this.lastSafeLane] || 0) * (topBounds.halfW - 58),
          y: -85,
          vy: 420 * this.speedScale, // slightly gentler speed so player can cleanly grab it!
          rot: 0,
          alive: true,
        });
        // Space out next regular orb slightly so the +1 Life light shines on its own
        this.orbTimer = Math.max(this.orbTimer, 2.2);
      }

      // Spawn radiant white Slipstream Bonus Lights along the safe lane
      this.orbTimer -= dt;
      if (this.orbTimer <= 0) {
        this.orbTimer = 2.25 + Math.random() * 1.15;
        const lanes = [-0.72, -0.36, 0, 0.36, 0.72];
        const topBounds = this.getConduitBounds(0);
        this.orbs.push({
          kind: 'score',
          x: topBounds.center + (lanes[this.lastSafeLane] || 0) * (topBounds.halfW - 55),
          y: -70,
          vy: 465 * this.speedScale,
          rot: 0,
          alive: true,
        });
      }
    }

    // Update Asteroids, Embers, Near-Misses & Player Collision
    for (const a of this.asteroids) {
      if (!a.alive) continue;
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      a.rot += a.vRot * dt;

      // Gently deflect off conduit walls
      const b = this.getConduitBounds(Math.max(0, Math.min(GAME_HEIGHT, a.y)));
      if (a.x < b.left + a.radius) {
        a.x = b.left + a.radius;
        a.vx = Math.abs(a.vx) + 28;
      } else if (a.x > b.right - a.radius) {
        a.x = b.right - a.radius;
        a.vx = -Math.abs(a.vx) - 28;
      }

      // Emit occasional superheated slipstream ember sparks behind flying rocks (capped at 60)
      if (a.y > -20 && a.y < GAME_HEIGHT && this.embers.length < 60 && Math.random() < 0.38) {
        const spr = this.bank ? this.bank.large[a.spriteIdx % this.bank.large.length] : null;
        const col = spr ? spr.geo.emberColor : '#6ef0ff';
        this.embers.push({
          x: a.x + (Math.random() - 0.5) * a.radius * 1.2,
          y: a.y - a.radius * 0.35,
          vx: (Math.random() - 0.5) * 45,
          vy: -140 - Math.random() * 120,
          r: 1.5 + Math.random() * 2.2,
          color: Math.random() < 0.35 ? '#ffffff' : col,
          life: 0.24 + Math.random() * 0.22,
          maxLife: 0.46,
        });
      }

      if (a.y - a.radius > GAME_HEIGHT + 40) {
        a.alive = false;
        if (callbacks.onDodgeScore) callbacks.onDodgeScore(40);
        continue;
      }

      if (player.alive) {
        const hitR = a.radius * 0.77 + (player.shieldActive ? 46 : player.width * 0.29);
        const dist = Math.hypot(a.x - player.x, a.y - player.y);
        if (dist < hitR) {
          a.alive = false;
          if (player.shieldActive) {
            if (callbacks.onAsteroidShatter) callbacks.onAsteroidShatter(a.x, a.y);
          } else {
            this.hitCount += 1;
            if (callbacks.onPlayerHit) callbacks.onPlayerHit(a.x, a.y);
          }
        } else if (!a.nearMissed && a.y > player.y + 8 && dist < hitR + 34) {
          // Exciting Near-Miss bonus when skimming right past a boulder!
          a.nearMissed = true;
          if (callbacks.onNearMiss) callbacks.onNearMiss((a.x + player.x) * 0.5, player.y - 20);
        }
      }
    }

    // Update White Slipstream Lights & +1 LIFE Token
    for (const o of this.orbs) {
      if (!o.alive) continue;
      o.y += o.vy * dt;
      o.rot += dt * (o.kind === 'life' ? 2.8 : 3.6);

      // Keep orbs gracefully inside curving conduit
      const b = this.getConduitBounds(Math.max(0, Math.min(GAME_HEIGHT, o.y)));
      o.x = Math.max(b.left + 44, Math.min(b.right - 44, o.x));

      if (o.y > GAME_HEIGHT + 50) {
        o.alive = false;
        continue;
      }
      const grabR = o.kind === 'life' ? 58 : 54;
      if (player.alive && Math.hypot(o.x - player.x, o.y - player.y) < grabR) {
        o.alive = false;
        if (o.kind === 'life') {
          this.lifeTokensCollected += 1;
          if (callbacks.onLifeCollect) callbacks.onLifeCollect(o.x, o.y);
        } else {
          this.orbsCollected += 1;
          if (callbacks.onOrbCollect) callbacks.onOrbCollect(o.x, o.y);
        }
      }
    }

    this.asteroids = this.asteroids.filter((a) => a.alive);
    this.orbs = this.orbs.filter((o) => o.alive);

    if (this.elapsed >= this.duration && !this.finished) {
      this.finished = true;
      if (callbacks.onComplete) {
        callbacks.onComplete({
          flawless: this.hitCount === 0,
          orbs: this.orbsCollected,
          lifeTokens: this.lifeTokensCollected,
        });
      }
    }
  }

  draw(ctx, time) {
    // 1. Deep Subspace Void Backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    bg.addColorStop(0, '#03081c');
    bg.addColorStop(0.5, '#070a26');
    bg.addColorStop(1, '#02030e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // 2. Lush Scrolling Subspace Nebula Clouds
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const n of this.nebulaWisps) {
      const g = ctx.createRadialGradient(n.x, n.y, 14, n.x, n.y, n.ry);
      g.addColorStop(0, n.hue);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(n.x, n.y, n.rx, n.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. High-Speed Outer Space Warp Stars
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const s of this.outerStars) {
      ctx.strokeStyle = s.hue;
      ctx.globalAlpha = s.alpha;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y - s.len);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Precompute smooth Conduit Wall Polylines for this frame
    const steps = 38;
    const leftPts = [];
    const rightPts = [];
    const centerPts = [];
    for (let i = 0; i <= steps; i++) {
      const y = -30 + (i / steps) * (GAME_HEIGHT + 60);
      const b = this.getConduitBounds(y);
      leftPts.push({ x: b.left, y });
      rightPts.push({ x: b.right, y });
      centerPts.push({ x: b.center, y, halfW: b.halfW });
    }

    // 4. Luminous Quantum Slipstream Conduit Interior (clipped cleanly between curving walls!)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(leftPts[0].x, leftPts[0].y);
    for (let i = 1; i <= steps; i++) ctx.lineTo(leftPts[i].x, leftPts[i].y);
    for (let i = steps; i >= 0; i--) ctx.lineTo(rightPts[i].x, rightPts[i].y);
    ctx.closePath();

    // Deep radiant subspace river gradient with iridescent teal-cyan center & royal violet margins
    const midB = centerPts[Math.floor(steps / 2)];
    const riverGrad = ctx.createLinearGradient(midB.x - midB.halfW, 0, midB.x + midB.halfW, 0);
    riverGrad.addColorStop(0, 'rgba(84, 28, 168, 0.78)');
    riverGrad.addColorStop(0.14, 'rgba(24, 62, 162, 0.62)');
    riverGrad.addColorStop(0.34, 'rgba(14, 110, 188, 0.50)');
    riverGrad.addColorStop(0.5, 'rgba(28, 152, 212, 0.46)');
    riverGrad.addColorStop(0.66, 'rgba(14, 110, 188, 0.50)');
    riverGrad.addColorStop(0.86, 'rgba(24, 62, 162, 0.62)');
    riverGrad.addColorStop(1, 'rgba(84, 28, 168, 0.78)');
    ctx.fillStyle = riverGrad;
    ctx.fill();

    // Clip all internal slipstream currents, aurora drapes, warp arches & streaks inside the conduit!
    ctx.clip();

    // 4a. Silky Aurora Plasma Curtains along left & right inner flanks
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const side of [-1, 1]) {
      const auroraPts = [];
      for (let i = 0; i <= steps; i++) {
        const c = centerPts[i];
        const shimmer = Math.sin(this.scrollDist * 0.0045 - c.y * 0.0085 + side * 1.9) * 28;
        const innerX = c.x + side * (c.halfW * 0.62) + shimmer;
        auroraPts.push({ x: innerX, y: c.y, wallX: side < 0 ? leftPts[i].x : rightPts[i].x });
      }
      ctx.beginPath();
      ctx.moveTo(auroraPts[0].wallX, auroraPts[0].y);
      for (let i = 1; i <= steps; i++) ctx.lineTo(auroraPts[i].wallX, auroraPts[i].y);
      for (let i = steps; i >= 0; i--) ctx.lineTo(auroraPts[i].x, auroraPts[i].y);
      ctx.closePath();

      const ag = ctx.createLinearGradient(
        side < 0 ? midB.x - midB.halfW : midB.x + midB.halfW,
        0,
        side < 0 ? midB.x - midB.halfW * 0.35 : midB.x + midB.halfW * 0.35,
        0
      );
      ag.addColorStop(0, 'rgba(190, 96, 255, 0.28)');
      ag.addColorStop(0.45, 'rgba(54, 226, 255, 0.16)');
      ag.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = ag;
      ctx.fill();
    }

    // 4b. Undulating Longitudinal Quantum Plasma Ribbons
    for (let s = 0; s < 11; s++) {
      const baseFrac = -0.86 + (s / 10) * 1.72;
      const mode = s % 3;
      ctx.strokeStyle =
        mode === 0
          ? 'rgba(78, 236, 255, 0.17)'
          : mode === 1
            ? 'rgba(170, 96, 255, 0.15)'
            : 'rgba(84, 255, 214, 0.12)';
      ctx.lineWidth = mode === 0 ? 5.5 : mode === 1 ? 8.5 : 3.5;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const c = centerPts[i];
        const wave = Math.sin(this.scrollDist * 0.0062 - c.y * 0.0115 + s * 1.3) * 22;
        const px = c.x + baseFrac * c.halfW + wave;
        if (i === 0) ctx.moveTo(px, c.y);
        else ctx.lineTo(px, c.y);
      }
      ctx.stroke();
    }

    // 4c. 3D Sweeping Arched Quantum Field Gates with Luminous Membrane Sheen & Wall Anchor Nodes!
    const gateSpacing = 172;
    const gateOffset = (this.scrollDist * 1.18) % gateSpacing;
    for (let gy = gateOffset - gateSpacing; gy < GAME_HEIGHT + gateSpacing; gy += gateSpacing) {
      const b = this.getConduitBounds(Math.max(0, Math.min(GAME_HEIGHT, gy)));
      const bow = 50;

      // Soft translucent plasma membrane trailing behind each curved field arch
      const memGrad = ctx.createLinearGradient(0, gy - bow, 0, gy + bow + 42);
      memGrad.addColorStop(0, 'rgba(130, 248, 255, 0.16)');
      memGrad.addColorStop(0.55, 'rgba(145, 92, 255, 0.06)');
      memGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = memGrad;
      ctx.beginPath();
      ctx.moveTo(b.left, gy + bow);
      ctx.quadraticCurveTo(b.center, gy - bow, b.right, gy + bow);
      ctx.lineTo(b.right, gy + bow + 44);
      ctx.quadraticCurveTo(b.center, gy - bow + 44, b.left, gy + bow + 44);
      ctx.closePath();
      ctx.fill();

      // Primary glowing arched warp-rib
      const grad = ctx.createLinearGradient(b.left, gy, b.right, gy);
      grad.addColorStop(0, 'rgba(210, 128, 255, 0.68)');
      grad.addColorStop(0.22, 'rgba(75, 228, 255, 0.42)');
      grad.addColorStop(0.5, 'rgba(230, 254, 255, 0.58)');
      grad.addColorStop(0.78, 'rgba(75, 228, 255, 0.42)');
      grad.addColorStop(1, 'rgba(210, 128, 255, 0.68)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(b.left, gy + bow);
      ctx.quadraticCurveTo(b.center, gy - bow, b.right, gy + bow);
      ctx.stroke();

      // Sparkling anchor flares where the arch connects to left & right conduit barriers
      for (const ax of [b.left + 3, b.right - 3]) {
        const ng = ctx.createRadialGradient(ax, gy + bow, 1, ax, gy + bow, 22);
        ng.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
        ng.addColorStop(0.45, 'rgba(110, 240, 255, 0.42)');
        ng.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = ng;
        ctx.beginPath();
        ctx.arc(ax, gy + bow, 22, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4d. Deep Parallax Under-Debris HD Shards (gives dramatic top-down depth!)
    if (this.bank) {
      ctx.globalCompositeOperation = 'source-over';
      for (const r of this.bgRocks) {
        const b = this.getConduitBounds(Math.max(0, Math.min(GAME_HEIGHT, r.y)));
        const rx = b.center + r.lane * b.halfW * 0.56;
        const spr = this.bank.small[r.spriteIdx];
        ctx.save();
        ctx.translate(rx, r.y);
        ctx.rotate(r.rot);
        ctx.globalAlpha = 0.34;
        ctx.drawImage(spr.canvas, -r.size, -r.size, r.size * 2, r.size * 2);
        ctx.restore();
      }
    }

    // 4e. Luminous Quantum Bokeh Dust Motes
    ctx.globalCompositeOperation = 'lighter';
    for (const m of this.dustMotes) {
      const b = this.getConduitBounds(Math.max(0, Math.min(GAME_HEIGHT, m.y)));
      const mx = b.center + m.lane * (b.halfW - 24);
      const mg = ctx.createRadialGradient(mx, m.y, 0.5, mx, m.y, m.r);
      mg.addColorStop(0, m.color);
      mg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalAlpha = m.alpha;
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4f. Needle-sharp Rushing Slipstream Speed Streaks inside conduit
    for (const s of this.warpStreaks) {
      const b = this.getConduitBounds(Math.max(0, Math.min(GAME_HEIGHT, s.y)));
      const sx = b.center + s.lane * (b.halfW - 14);
      const g = ctx.createLinearGradient(sx, s.y - s.len, sx, s.y);
      g.addColorStop(0, 'rgba(0, 0, 0, 0)');
      g.addColorStop(0.62, s.color);
      g.addColorStop(1, '#ffffff');
      ctx.strokeStyle = g;
      ctx.globalAlpha = s.alpha;
      ctx.lineWidth = s.width;
      ctx.beginPath();
      ctx.moveTo(sx, s.y - s.len);
      ctx.lineTo(sx, s.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    ctx.restore(); // end conduit clip

    // 5. 4-Stage Glowing Quantum Energy Walls (Left & Right Conduit Barriers + crackling arcs)
    const strokeWall = (pts, jitterAmp = 0, freq = 2.9) => {
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const j = jitterAmp > 0 ? Math.sin(time * 30 + i * freq + pts[i].x) * jitterAmp : 0;
        const px = pts[i].x + j;
        if (i === 0) ctx.moveTo(px, pts[i].y);
        else ctx.lineTo(px, pts[i].y);
      }
      ctx.stroke();
    };

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const pts of [leftPts, rightPts]) {
      ctx.strokeStyle = 'rgba(146, 72, 255, 0.28)';
      ctx.lineWidth = 48;
      strokeWall(pts);

      ctx.strokeStyle = 'rgba(54, 192, 255, 0.48)';
      ctx.lineWidth = 18;
      strokeWall(pts);

      ctx.strokeStyle = 'rgba(125, 246, 255, 0.88)';
      ctx.lineWidth = 5.8;
      strokeWall(pts);

      ctx.strokeStyle = 'rgba(242, 254, 255, 0.94)';
      ctx.lineWidth = 1.9;
      strokeWall(pts, 4.8, 3.1);

      // Subtle secondary crackling electric plasma tendril dancing along wall
      ctx.strokeStyle = 'rgba(204, 148, 255, 0.55)';
      ctx.lineWidth = 1.3;
      strokeWall(pts, 10.5, 5.7);
    }
    ctx.restore();

    // 6. Incoming Asteroid Radar Warning Chevrons at Top Edge
    for (const a of this.asteroids) {
      if (a.y < 10 && a.y > -220) {
        const urgency = 1 - Math.max(0, -a.y / 220);
        const pulse = 0.55 + 0.45 * Math.sin(time * 26);
        const wx = Math.max(58, Math.min(GAME_WIDTH - 58, a.x));
        const wy = 78;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const laneGrad = ctx.createLinearGradient(wx, wy, wx, wy + 170);
        laneGrad.addColorStop(0, `rgba(255, 138, 62, ${0.26 * urgency * pulse})`);
        laneGrad.addColorStop(1, 'rgba(255, 138, 62, 0)');
        ctx.fillStyle = laneGrad;
        ctx.fillRect(wx - a.radius * 0.55, wy, a.radius * 1.1, 170);

        ctx.strokeStyle = `rgba(255, 174, 66, ${(0.55 + urgency * 0.45) * pulse})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(wx - 15, wy - 6);
        ctx.lineTo(wx, wy + 9);
        ctx.lineTo(wx + 15, wy - 6);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 92, 92, ${urgency * pulse})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(wx - 9, wy - 14);
        ctx.lineTo(wx, wy - 4);
        ctx.lineTo(wx + 9, wy - 14);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 7. Radiant White Slipstream Score Lights & Guaranteed +1 LIFE Quantum Token!
    for (const o of this.orbs) {
      if (o.y < -45) continue;
      const isLife = o.kind === 'life';
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Sparkling upward comet tail
      const tailLen = isLife ? 96 : 74;
      const tail = ctx.createLinearGradient(o.x, o.y - tailLen, o.x, o.y);
      tail.addColorStop(0, 'rgba(255, 255, 255, 0)');
      tail.addColorStop(0.55, isLife ? 'rgba(255, 110, 165, 0.45)' : 'rgba(130, 240, 255, 0.35)');
      tail.addColorStop(1, isLife ? 'rgba(255, 245, 250, 0.88)' : 'rgba(255, 255, 255, 0.82)');
      ctx.fillStyle = tail;
      ctx.beginPath();
      ctx.moveTo(o.x - (isLife ? 13 : 10), o.y);
      ctx.lineTo(o.x + (isLife ? 13 : 10), o.y);
      ctx.lineTo(o.x, o.y - tailLen);
      ctx.closePath();
      ctx.fill();

      // Radiant luminous outer bloom
      const haloR = isLife ? 52 : 40;
      const glow = ctx.createRadialGradient(o.x, o.y, 4, o.x, o.y, haloR);
      glow.addColorStop(0, '#ffffff');
      glow.addColorStop(0.28, isLife ? '#ffd6e7' : '#fffdf0');
      glow.addColorStop(0.58, isLife ? 'rgba(77, 255, 158, 0.62)' : 'rgba(110, 240, 255, 0.48)');
      glow.addColorStop(0.82, isLife ? 'rgba(255, 92, 148, 0.36)' : 'rgba(255, 224, 120, 0.22)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(o.x, o.y, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Crisp 4-point white star-flare cross shimmer
      const flare = (isLife ? 34 : 26) * (0.9 + 0.14 * Math.sin(time * 18 + o.x));
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = isLife ? 2.4 : 1.8;
      ctx.beginPath();
      ctx.moveTo(o.x - flare, o.y);
      ctx.lineTo(o.x + flare, o.y);
      ctx.moveTo(o.x, o.y - flare);
      ctx.lineTo(o.x, o.y + flare);
      ctx.stroke();

      // Dual counter-rotating energy rings
      ctx.translate(o.x, o.y);
      ctx.save();
      ctx.rotate(o.rot);
      ctx.strokeStyle = isLife ? 'rgba(77, 255, 158, 0.95)' : 'rgba(255, 248, 210, 0.92)';
      ctx.lineWidth = isLife ? 2.6 : 2.1;
      ctx.beginPath();
      ctx.ellipse(0, 0, isLife ? 27 : 21, isLife ? 12 : 9.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.rotate(-o.rot * 1.35);
      ctx.strokeStyle = isLife ? 'rgba(255, 108, 162, 0.95)' : 'rgba(120, 245, 255, 0.88)';
      ctx.lineWidth = isLife ? 2.3 : 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, isLife ? 27 : 21, isLife ? 12 : 9.5, Math.PI * 0.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (isLife) {
        // Distinct pulsing circular core + crisp "+1" & "+1 LEBEN" callout so player never misses it!
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = 'rgba(14, 48, 38, 0.88)';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = '900 14px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('+1', 0, 1);

        ctx.fillStyle = '#80ffba';
        ctx.font = '800 10px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText('LEBEN', 0, 28);
      } else {
        // Bright dazzling white diamond core for score lights
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(0, -11);
        ctx.lineTo(9, 0);
        ctx.lineTo(0, 11);
        ctx.lineTo(-9, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 8. Live Superheated Asteroid Ember Sparks
    if (this.embers.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const e of this.embers) {
        const alpha = Math.max(0, e.life / e.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = e.color;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    // 9. Photorealistic 3D Voronoi-Faceted HD Asteroids with Ion Wakes & Superheated Bow-Shocks!
    for (const a of this.asteroids) {
      if (a.y + a.radius < -25) continue;
      const spr = this.bank ? this.bank.large[a.spriteIdx % this.bank.large.length] : null;
      const geo = spr ? spr.geo : ASTEROID_GEOLOGIES[0];

      // 9a. Subtle aerodynamic slipstream ion wake trailing ABOVE the rock
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const wakeLen = a.radius * 2.9;
      const wakeGrad = ctx.createLinearGradient(a.x, a.y - wakeLen, a.x, a.y + a.radius * 0.35);
      wakeGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      wakeGrad.addColorStop(0.55, 'rgba(75, 228, 255, 0.16)');
      wakeGrad.addColorStop(1, geo.rimColor);
      ctx.fillStyle = wakeGrad;
      ctx.beginPath();
      ctx.moveTo(a.x - a.radius * 0.78, a.y);
      ctx.lineTo(a.x + a.radius * 0.78, a.y);
      ctx.lineTo(a.x + a.radius * 0.14, a.y - wakeLen);
      ctx.lineTo(a.x - a.radius * 0.14, a.y - wakeLen);
      ctx.closePath();
      ctx.fill();

      // 9b. Crisp superheated bow-shock arc along the leading windward (bottom) rim
      ctx.strokeStyle = geo.rimColor;
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.arc(a.x, a.y + a.radius * 0.08, a.radius * 1.05, Math.PI * 0.16, Math.PI * 0.84);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(a.x, a.y + a.radius * 0.10, a.radius * 1.02, Math.PI * 0.24, Math.PI * 0.76);
      ctx.stroke();
      ctx.restore();

      // 9c. Crisp Photorealistic 3D Ray-Shaded HD Asteroid Sprite with subtle drop shadow for depth
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.rot);
      if (spr) {
        const drawR = a.radius * 1.2;
        ctx.shadowColor = 'rgba(0, 4, 18, 0.65)';
        ctx.shadowBlur = 14;
        ctx.drawImage(spr.canvas, -drawR, -drawR, drawR * 2, drawR * 2);
        ctx.shadowBlur = 0;
      } else {
        ctx.fillStyle = '#788090';
        ctx.beginPath();
        ctx.arc(0, 0, a.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 10. Cinematic Warp-Entry Bloom (first 1.3s) & Warp-Exit Portal Aperture (last 1.75s)
    if (this.elapsed < 1.3) {
      const p = 1 - this.elapsed / 1.3;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(
        GAME_WIDTH * 0.5,
        PLAYFIELD_BOTTOM - 92,
        10,
        GAME_WIDTH * 0.5,
        PLAYFIELD_BOTTOM - 92,
        GAME_HEIGHT * 0.8
      );
      g.addColorStop(0, `rgba(215, 254, 255, ${p * 0.65})`);
      g.addColorStop(0.45, `rgba(75, 228, 255, ${p * 0.3})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      ctx.restore();
    }

    const timeLeft = this.duration - this.elapsed;
    if (timeLeft < 1.75) {
      const p = Math.min(1, 1 - timeLeft / 1.75);
      const ease = p * p;
      const topC = this.getConduitBounds(80).center;
      const portalY = 80 + ease * (PLAYFIELD_BOTTOM - 220);
      const portalR = 60 + ease * 520;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pg = ctx.createRadialGradient(topC, portalY, portalR * 0.1, topC, portalY, portalR);
      pg.addColorStop(0, `rgba(255, 255, 255, ${0.45 + ease * 0.55})`);
      pg.addColorStop(0.38, `rgba(115, 245, 255, ${0.38 + ease * 0.45})`);
      pg.addColorStop(0.72, `rgba(162, 102, 255, ${0.22 + ease * 0.25})`);
      pg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(topC, portalY, portalR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
