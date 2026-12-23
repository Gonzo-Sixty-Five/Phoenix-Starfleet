import { PLAYER_SHIPS, ENEMY_TYPES, BOSS_ROSTER } from './config.js?v=4.4';

class AssetManager {
  constructor() {
    this.images = new Map();
    this.loaded = false;
  }

  async loadAll() {
    const paths = new Set();
    Object.values(PLAYER_SHIPS).forEach((s) => paths.add(s.sprite));
    Object.values(ENEMY_TYPES).forEach((e) => paths.add(e.sprite));
    BOSS_ROSTER.forEach((b) => paths.add(b.sprite));

    const tasks = [...paths].map(
      (src) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            this.images.set(src, img);
            resolve();
          };
          img.onerror = () => {
            console.warn('Could not load sprite:', src);
            resolve();
          };
          img.src = src;
        })
    );

    await Promise.all(tasks);
    this.loaded = true;
  }

  get(path) {
    return this.images.get(path) || null;
  }
}

export const assets = new AssetManager();
