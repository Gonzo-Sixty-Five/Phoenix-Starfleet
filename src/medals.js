// Persistent Starfleet Medals / Auszeichnungen System (v4.0)

const MEDALS_KEY = 'phoenix_starfleet_medals_v1';

export const MEDAL_CATALOG = [
  { id: 'first_boss', icon: '★', title: 'Mutterschiff-Jäger', desc: 'Zerstöre dein erstes Mutterschiff.' },
  { id: 'combo_x4', icon: '⚡', title: 'Kombo-Ass', desc: 'Erreiche einen ×4 Kombo-Multiplikator.' },
  { id: 'combo_x5', icon: '🔥', title: 'Unaufhaltsam', desc: 'Erreiche den maximalen ×5 Kombo.' },
  { id: 'treasure_hunter', icon: '◈', title: 'Konvoi-Jäger', desc: 'Zerstöre ein goldenes Schatzschiff.' },
  { id: 'slipstream_ace', icon: '✦', title: 'Slipstream-Ass', desc: 'Meistere ein Wurmloch ohne Treffer.' },
  { id: 'hegemony_slayer', icon: '⚔', title: 'Eisen-Brecher', desc: 'Besiege den Hegemony Dreadnought.' },
  { id: 'superlaser_dodger', icon: '☄', title: 'Strahlentänzer', desc: 'Überlebe einen Boss-Superlaser ab Sektor 7.' },
  { id: 'boss_rush_hero', icon: '👑', title: 'Boss-Rush-Champion', desc: 'Besiege alle 7 Mutterschiffe im Boss-Rush.' },
  { id: 'sector_12_clear', icon: '🌌', title: 'Galaxis-Retter', desc: 'Schließe alle 12 Kampagnen-Sektoren ab.' },
  { id: 'score_100k', icon: '🏆', title: 'Flotten-Admiral', desc: 'Erreiche 100.000 Punkte in einem Flug.' },
];

export class MedalManager {
  constructor() {
    this.unlocked = new Set();
    this._load();
  }

  _load() {
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(MEDALS_KEY) : null;
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) arr.forEach((id) => this.unlocked.add(id));
      }
    } catch (_) {
      // Ignore storage errors in private mode
    }
  }

  _save() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(MEDALS_KEY, JSON.stringify([...this.unlocked]));
      }
    } catch (_) {
      // Ignore storage errors
    }
  }

  has(id) {
    return this.unlocked.has(id);
  }

  unlock(id) {
    if (this.unlocked.has(id)) return null;
    const def = MEDAL_CATALOG.find((m) => m.id === id);
    if (!def) return null;
    this.unlocked.add(id);
    this._save();
    return def;
  }

  get count() {
    return this.unlocked.size;
  }

  get total() {
    return MEDAL_CATALOG.length;
  }
}
