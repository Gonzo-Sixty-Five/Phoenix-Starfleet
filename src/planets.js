// Photorealistic 3D Ray-Shaded Offscreen Planet Renderer (v1.7)
// Pre-renders 512x512 HD planets with per-pixel 3D sphere normals, multi-octave fBM turbulence,
// bump-mapped terrain & craters, Fresnel Rayleigh atmosphere scattering, night-side city lights,
// and Cassini-style translucent rings with true planet-on-ring shadow projection.

function hash3(x, y, z) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function valueNoise3D(x, y, z) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const xf = smoothstep(x - xi);
  const yf = smoothstep(y - yi);
  const zf = smoothstep(z - zi);

  const c000 = hash3(xi, yi, zi);
  const c100 = hash3(xi + 1, yi, zi);
  const c010 = hash3(xi, yi + 1, zi);
  const c110 = hash3(xi + 1, yi + 1, zi);
  const c001 = hash3(xi, yi, zi + 1);
  const c101 = hash3(xi + 1, yi, zi + 1);
  const c011 = hash3(xi, yi + 1, zi + 1);
  const c111 = hash3(xi + 1, yi + 1, zi + 1);

  const x00 = lerp(c000, c100, xf);
  const x10 = lerp(c010, c110, xf);
  const x01 = lerp(c001, c101, xf);
  const x11 = lerp(c011, c111, xf);

  const y0 = lerp(x00, x10, yf);
  const y1 = lerp(x01, x11, yf);
  return lerp(y0, y1, zf);
}

function fbm3D(x, y, z, octaves = 5) {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    value += amp * valueNoise3D(x * freq, y * freq, z * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2.04;
  }
  return value / norm;
}

function clamp255(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

export const PLANET_PRESETS = [
  {
    id: 'terran',
    type: 'terran',
    seed: 17.3,
    lightDir: [-0.66, -0.44, 0.61],
    atmoColor: [82, 185, 255],
    hasRing: false,
    hasMoon: true,
    moonOffset: { x: -1.42, y: -0.62, r: 0.20 },
  },
  {
    id: 'saturn_ice',
    type: 'gas_giant',
    seed: 42.7,
    lightDir: [-0.62, -0.46, 0.63],
    atmoColor: [115, 220, 255],
    bandColors: [
      [28, 66, 118],
      [62, 134, 192],
      [158, 214, 240],
      [212, 232, 242],
      [96, 152, 198],
      [42, 82, 138],
    ],
    stormColor: [232, 246, 255],
    hasRing: true,
    ringTilt: -0.34,
    ringPalette: [192, 224, 242],
    hasMoon: false,
  },
  {
    id: 'desert_amber',
    type: 'rocky',
    seed: 91.4,
    lightDir: [0.64, -0.42, 0.64],
    atmoColor: [255, 168, 92],
    lowColor: [68, 32, 20],
    midColor: [164, 86, 44],
    highColor: [232, 178, 120],
    hasRing: true,
    ringTilt: 0.28,
    ringPalette: [232, 192, 146],
    hasMoon: true,
    moonOffset: { x: -1.52, y: -0.58, r: 0.19 },
  },
  {
    id: 'jade_giant',
    type: 'gas_giant',
    seed: 131.8,
    lightDir: [-0.58, -0.50, 0.64],
    atmoColor: [78, 245, 192],
    bandColors: [
      [14, 58, 64],
      [28, 118, 108],
      [98, 204, 176],
      [172, 242, 214],
      [44, 136, 126],
      [20, 74, 86],
    ],
    stormColor: [210, 255, 238],
    hasRing: true,
    ringTilt: -0.26,
    ringPalette: [148, 238, 210],
    hasMoon: false,
  },
  {
    id: 'amethyst_giant',
    type: 'gas_giant',
    seed: 189.2,
    lightDir: [0.62, -0.45, 0.64],
    atmoColor: [192, 118, 255],
    bandColors: [
      [34, 18, 66],
      [78, 38, 134],
      [148, 86, 206],
      [216, 168, 245],
      [108, 52, 162],
      [48, 22, 92],
    ],
    stormColor: [242, 210, 255],
    hasRing: true,
    ringTilt: 0.31,
    ringPalette: [218, 178, 248],
    hasMoon: true,
    moonOffset: { x: 1.44, y: -0.60, r: 0.18 },
  },
  {
    id: 'volcanic_forge',
    type: 'rocky',
    seed: 243.6,
    lightDir: [-0.65, -0.42, 0.63],
    atmoColor: [255, 108, 68],
    lowColor: [24, 16, 20],
    midColor: [94, 42, 34],
    highColor: [255, 146, 62],
    hasRing: false,
    hasMoon: true,
    moonOffset: { x: -1.46, y: -0.56, r: 0.21 },
  },
];

function sampleBandPalette(bands, t) {
  const scaled = Math.max(0, Math.min(0.9999, t)) * (bands.length - 1);
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  const a = bands[idx];
  const b = bands[Math.min(bands.length - 1, idx + 1)];
  return [lerp(a[0], b[0], frac), lerp(a[1], b[1], frac), lerp(a[2], b[2], frac)];
}

function renderMoonCanvas(size, lightDir, seed) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  const data = img.data;
  const half = size * 0.5;
  const r = size * 0.44;
  const [lx, ly, lz] = lightDir;

  for (let py = 0; py < size; py++) {
    const dy = (py - half) / r;
    for (let px = 0; px < size; px++) {
      const dx = (px - half) / r;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1) continue;
      const dz = Math.sqrt(1 - d2);

      // Cratered dusty lunar surface
      const h0 = fbm3D(dx * 3.6 + seed, dy * 3.6 + seed, dz * 3.6, 4);
      const crater = Math.abs(fbm3D(dx * 7.2 + seed * 2, dy * 7.2, dz * 7.2, 3) - 0.5);
      const shade = 0.72 + h0 * 0.36 - (crater < 0.08 ? (0.08 - crater) * 2.2 : 0);

      const ndotl = Math.max(0, dx * lx + dy * ly + dz * lz);
      const lit = 0.04 + Math.pow(ndotl, 0.85) * 1.05;
      const edgeAA = Math.min(1, (1 - Math.sqrt(d2)) * r * 0.9);

      const idx = (py * size + px) * 4;
      data[idx] = clamp255(188 * shade * lit);
      data[idx + 1] = clamp255(184 * shade * lit);
      data[idx + 2] = clamp255(178 * shade * lit);
      data[idx + 3] = clamp255(edgeAA * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function renderPlanetCanvas(preset, texSize = 520) {
  const c = document.createElement('canvas');
  c.width = texSize;
  c.height = texSize;
  const ctx = c.getContext('2d');

  // Normalize light direction
  const lLen = Math.hypot(...preset.lightDir);
  const lx = preset.lightDir[0] / lLen;
  const ly = preset.lightDir[1] / lLen;
  const lz = preset.lightDir[2] / lLen;

  const half = texSize * 0.5;
  // Keep radius at 21% of texSize so rings (2.0x radius) and atmosphere NEVER clip the texture edge!
  const radius = texSize * 0.21;

  // 1. Soft outer atmospheric halo behind sphere (lit side stronger than dark side)
  const atmo = preset.atmoColor;
  const haloX = half + lx * radius * 0.22;
  const haloY = half + ly * radius * 0.22;
  const haloGrad = ctx.createRadialGradient(haloX, haloY, radius * 0.84, half, half, radius * 1.42);
  haloGrad.addColorStop(0, `rgba(${atmo[0]}, ${atmo[1]}, ${atmo[2]}, 0.36)`);
  haloGrad.addColorStop(0.45, `rgba(${atmo[0]}, ${atmo[1]}, ${atmo[2]}, 0.12)`);
  haloGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(half, half, radius * 1.42, 0, Math.PI * 2);
  ctx.fill();

  // 2. Per-pixel 3D ray-shaded sphere surface
  const sphereCanvas = document.createElement('canvas');
  sphereCanvas.width = texSize;
  sphereCanvas.height = texSize;
  const sCtx = sphereCanvas.getContext('2d');
  const img = sCtx.createImageData(texSize, texSize);
  const data = img.data;
  const seed = preset.seed;

  // Halfway vector for subtle ocean specular reflection
  const hx = lx;
  const hy = ly;
  const hz = lz + 1;
  const hLen = Math.hypot(hx, hy, hz);
  const hnx = hx / hLen;
  const hny = hy / hLen;
  const hnz = hz / hLen;

  const minP = Math.max(0, Math.floor(half - radius - 2));
  const maxP = Math.min(texSize - 1, Math.ceil(half + radius + 2));

  for (let py = minP; py <= maxP; py++) {
    const ny = (py - half) / radius;
    for (let px = minP; px <= maxP; px++) {
      const nx = (px - half) / radius;
      const d2 = nx * nx + ny * ny;
      if (d2 > 1.0) continue;

      const nz = Math.sqrt(1.0 - d2);
      const dist = Math.sqrt(d2);
      const edgeAA = Math.min(1, (1.0 - dist) * radius * 0.9);

      // Slight axial tilt for realistic bands/poles
      const tilt = 0.22;
      const sx = nx * Math.cos(tilt) - ny * Math.sin(tilt);
      const sy = nx * Math.sin(tilt) + ny * Math.cos(tilt);
      const sz = nz;

      let r = 0, g = 0, b = 0;
      let spec = 0;
      let bumpX = 0, bumpY = 0;
      let nightLight = 0;

      if (preset.type === 'terran') {
        const cont = fbm3D(sx * 2.3 + seed, sy * 2.3 + seed, sz * 2.3, 5);
        const detail = fbm3D(sx * 6.5 + seed * 1.7, sy * 6.5, sz * 6.5, 3);
        const pole = Math.abs(sy) + (detail - 0.5) * 0.16;

        if (pole > 0.83) {
          // Polar ice caps
          r = 228; g = 240; b = 248;
        } else if (cont < 0.505) {
          // Deep to coastal sapphire ocean
          const depth = Math.max(0, Math.min(1, (cont - 0.30) / 0.205));
          r = lerp(8, 28, depth);
          g = lerp(26, 98, depth);
          b = lerp(74, 166, depth);
          spec = 0.36; // sunlight glint on water!
        } else {
          // Continents: lush forests, arid plains, mountain ridges
          const elev = Math.min(1, (cont - 0.505) / 0.32);
          const arid = fbm3D(sx * 3.8 + 12, sy * 3.8 - 8, sz * 3.8, 3);
          if (elev > 0.62) {
            r = lerp(128, 224, (elev - 0.62) / 0.38);
            g = lerp(122, 226, (elev - 0.62) / 0.38);
            b = lerp(112, 232, (elev - 0.62) / 0.38);
          } else if (arid > 0.56 && Math.abs(sy) < 0.55) {
            r = lerp(172, 208, detail);
            g = lerp(142, 168, detail);
            b = lerp(92, 114, detail);
          } else {
            r = lerp(34, 82, detail);
            g = lerp(92, 134, detail);
            b = lerp(46, 68, detail);
          }
          bumpX = (detail - 0.5) * 0.24;
          bumpY = (cont - 0.55) * 0.22;

          // Subtle coastal city lights visible only on the night side!
          if (elev < 0.35) {
            const city = fbm3D(sx * 16 + seed, sy * 16, sz * 16, 2);
            if (city > 0.71) nightLight = (city - 0.71) * 4.5;
          }
        }

        // Swirling white atmospheric clouds
        const warp = fbm3D(sx * 2.8 + 4, sy * 2.8, sz * 2.8, 3);
        const cloud = fbm3D(sx * 4.0 + warp * 1.4, sy * 5.6 + warp * 0.9, sz * 4.0 + 9.2, 4);
        const cloudCov = Math.max(0, Math.min(1, (cloud - 0.53) * 3.2));
        if (cloudCov > 0.01) {
          r = lerp(r, 242, cloudCov * 0.88);
          g = lerp(g, 247, cloudCov * 0.90);
          b = lerp(b, 255, cloudCov * 0.92);
          spec *= (1 - cloudCov);
          nightLight *= (1 - cloudCov * 0.8);
        }
      } else if (preset.type === 'gas_giant') {
        // Turbulent zonal wind bands + giant oval storm vortex
        const turb = fbm3D(sx * 3.1 + seed, sy * 5.2, sz * 3.1, 5);
        const fine = fbm3D(sx * 7.5 + turb * 1.8, sy * 12.0, sz * 7.5, 3);
        const bandCoord = sy * 0.5 + 0.5 + (turb - 0.5) * 0.16 + (fine - 0.5) * 0.04;
        const wave = 0.5 + 0.5 * Math.sin(bandCoord * Math.PI * 6.2);
        const [br, bg, bb] = sampleBandPalette(preset.bandColors, bandCoord * 0.65 + wave * 0.35);
        r = br; g = bg; b = bb;

        // Great oval anticyclonic storm spot
        const stormDx = (sx - 0.18) / 0.24;
        const stormDy = (sy - 0.22) / 0.11;
        const sd = stormDx * stormDx + stormDy * stormDy;
        if (sd < 1.0) {
          const sw = Math.pow(1 - sd, 1.4) * (0.65 + 0.35 * Math.sin(Math.sqrt(sd) * 14));
          r = lerp(r, preset.stormColor[0], sw * 0.72);
          g = lerp(g, preset.stormColor[1], sw * 0.72);
          b = lerp(b, preset.stormColor[2], sw * 0.72);
        }
        bumpY = (fine - 0.5) * 0.12;
      } else {
        // Cratered rocky / canyon desert world with crisp terrain bump shading
        const h = fbm3D(sx * 2.8 + seed, sy * 2.8 + seed, sz * 2.8, 5);
        const ridge = Math.abs(fbm3D(sx * 5.8 + seed, sy * 5.8, sz * 5.8, 4) - 0.5);
        const crater = fbm3D(sx * 9.5 + 3.1, sy * 9.5 - 2.4, sz * 9.5, 2);
        const tVal = Math.max(0, Math.min(1, h * 0.85 + (0.25 - ridge) * 0.4));
        if (tVal < 0.5) {
          const u = tVal * 2;
          r = lerp(preset.lowColor[0], preset.midColor[0], u);
          g = lerp(preset.lowColor[1], preset.midColor[1], u);
          b = lerp(preset.lowColor[2], preset.midColor[2], u);
        } else {
          const u = (tVal - 0.5) * 2;
          r = lerp(preset.midColor[0], preset.highColor[0], u);
          g = lerp(preset.midColor[1], preset.highColor[1], u);
          b = lerp(preset.midColor[2], preset.highColor[2], u);
        }
        bumpX = (crater - 0.5) * 0.38;
        bumpY = (ridge - 0.25) * 0.42;
      }

      // True 3D directional sunlight + smooth atmospheric terminator
      const bnx = nx + bumpX;
      const bny = ny + bumpY;
      const bnz = nz;
      const bLen = Math.hypot(bnx, bny, bnz);
      const rawDot = (bnx * lx + bny * ly + bnz * lz) / bLen;
      const geomDot = nx * lx + ny * ly + nz * lz;

      // Soft twilight scattering across the terminator
      const diffuse = Math.max(0, rawDot);
      const twilight = Math.max(0, Math.min(1, (geomDot + 0.14) / 0.28));
      const lighting = 0.032 + Math.pow(diffuse, 0.88) * 1.08;

      // Ring shadow cast across planet's equator if planet has rings!
      let ringShadow = 1.0;
      if (preset.hasRing && geomDot > -0.05) {
        const bandY = Math.abs(ny * Math.cos(preset.ringTilt) - nx * Math.sin(preset.ringTilt) - 0.10);
        if (bandY < 0.14 && bandY > 0.025) {
          ringShadow = 0.62 + 0.38 * Math.abs((bandY - 0.08) / 0.06);
        }
      }

      // Ocean specular highlight
      const ndoth = Math.max(0, (bnx * hnx + bny * hny + bnz * hnz) / bLen);
      const specGlow = spec * Math.pow(ndoth, 28) * twilight;

      // Rayleigh Fresnel atmospheric rim glow (strongest at grazing angles on sunlit limb!)
      const fresnel = Math.pow(1.0 - nz, 3.2);
      const rimStrength = fresnel * (0.14 + 0.92 * twilight);

      let outR = r * lighting * ringShadow + specGlow * 235 + atmo[0] * rimStrength * 0.95;
      let outG = g * lighting * ringShadow + specGlow * 245 + atmo[1] * rimStrength * 0.95;
      let outB = b * lighting * ringShadow + specGlow * 255 + atmo[2] * rimStrength * 1.05;

      // Warm twilight horizon tint along the day/night terminator
      const termBand = Math.exp(-Math.pow((geomDot - 0.02) * 8.5, 2));
      outR += termBand * 28;
      outG += termBand * 12;

      // Golden city lights glowing softly on the night side of M-class worlds!
      if (nightLight > 0 && geomDot < 0.02) {
        const nightMask = Math.max(0, Math.min(1, (-geomDot + 0.02) / 0.25));
        outR += nightLight * nightMask * 195;
        outG += nightLight * nightMask * 145;
        outB += nightLight * nightMask * 65;
      }

      const idx = (py * texSize + px) * 4;
      data[idx] = clamp255(outR);
      data[idx + 1] = clamp255(outG);
      data[idx + 2] = clamp255(outB);
      data[idx + 3] = clamp255(edgeAA * 255);
    }
  }
  sCtx.putImageData(img, 0, 0);

  // 3. Composite Back Rings -> Planet Sphere -> Front Rings (with realistic Cassini gap & planet shadow!)
  const drawRingHalf = (isFront) => {
    if (!preset.hasRing) return;
    ctx.save();
    ctx.translate(half, half);
    ctx.rotate(preset.ringTilt);
    const [rr, rg, rb] = preset.ringPalette;
    const innerR = radius * 1.24;
    const outerR = radius * 2.02;
    const tiltRatio = 0.27;

    // Multi-layered translucent ice/dust ring bands + dark Cassini division
    const bands = 22;
    for (let i = 0; i < bands; i++) {
      const f = i / (bands - 1);
      // Cassini gap around f = 0.62..0.72
      if (f > 0.60 && f < 0.72) continue;
      const rMid = lerp(innerR, outerR, f);
      const density =
        (f < 0.14 ? f / 0.14 : 1) *
        (f > 0.88 ? (1 - f) / 0.12 : 1) *
        (0.22 + 0.32 * Math.abs(Math.sin(f * 21.5 + seed)));
      const bright = 0.78 + 0.28 * Math.sin(f * 34);
      ctx.strokeStyle = `rgba(${clamp255(rr * bright)}, ${clamp255(rg * bright)}, ${clamp255(rb * bright)}, ${(density * 0.72).toFixed(3)})`;
      ctx.lineWidth = (outerR - innerR) / bands + 0.8;
      ctx.beginPath();
      if (isFront) {
        ctx.ellipse(0, 0, rMid, rMid * tiltRatio, 0, 0, Math.PI);
      } else {
        ctx.ellipse(0, 0, rMid, rMid * tiltRatio, 0, Math.PI, Math.PI * 2);
      }
      ctx.stroke();
    }

    // Cast planet's dark shadow across the rear rings opposite the light source!
    if (!isFront) {
      const shadowSide = lx < 0 ? 1 : -1;
      const grad = ctx.createLinearGradient(0, -outerR * tiltRatio, shadowSide * outerR * 0.95, -outerR * tiltRatio);
      grad.addColorStop(0, 'rgba(2, 4, 12, 0.82)');
      grad.addColorStop(0.55, 'rgba(2, 4, 12, 0.68)');
      grad.addColorStop(1, 'rgba(2, 4, 12, 0)');
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = grad;
      ctx.fillRect(shadowSide > 0 ? 0 : -outerR, -outerR * tiltRatio - 10, outerR, outerR * tiltRatio + 20);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
  };

  drawRingHalf(false);
  ctx.drawImage(sphereCanvas, 0, 0);
  drawRingHalf(true);

  const moonCanvas = preset.hasMoon ? renderMoonCanvas(96, [lx, ly, lz], preset.seed + 5.1) : null;
  return { canvas: c, moonCanvas, preset };
}

export class PlanetAtlas {
  constructor() {
    this.cache = new Map();
  }

  get(index) {
    const preset = PLANET_PRESETS[index % PLANET_PRESETS.length];
    if (!this.cache.has(preset.id)) {
      this.cache.set(preset.id, renderPlanetCanvas(preset, 520));
    }
    return this.cache.get(preset.id);
  }
}
