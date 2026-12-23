import {
  GAME_WIDTH,
  GAME_HEIGHT,
  SECTORS_PER_ROUND,
  TOTAL_CAMPAIGN_SECTORS,
  PLAYER_SHIPS,
  BOSS_ROSTER,
  DIFFICULTY_MODES,
  getWavesForSector,
  getBossForSector,
  POWERUP_TYPES,
  HANGAR_UPGRADES,
} from './config.js?v=4.2';
import { assets } from './assets.js?v=4.2';
import { sound } from './audio.js?v=4.2';
import { StarfieldBackground } from './background.js?v=4.2';
import { GamepadManager } from './gamepad.js?v=4.2';
import { SlipstreamWormhole } from './wormhole.js?v=4.2';
import { MedalManager, MEDAL_CATALOG } from './medals.js?v=4.2';
import {
  Player,
  Enemy,
  BossMothership,
  PowerUp,
  TreasureConvoy,
  CombatAsteroid,
  Particle,
  Shockwave,
  FloatingText,
  PlayerDestructionFX,
  BossDestructionFX,
} from './entities.js?v=4.2';
import { Renderer } from './renderer.js?v=4.2';

const HIGHSCORE_KEY = 'phoenix_starfleet_highscore_v1';
const PREFS_KEY = 'phoenix_starfleet_prefs_v1';

class PhoenixStarfleetGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.renderer = new Renderer(this.canvas);
    this.background = new StarfieldBackground();
    this.gamepad = new GamepadManager();

    // DOM elements
    this.gameShell = document.getElementById('game-shell');
    this.elScore = document.getElementById('hud-score');
    this.elHighscore = document.getElementById('hud-highscore');
    this.elWave = document.getElementById('hud-wave');
    this.elLives = document.getElementById('hud-lives');
    this.elShieldBar = document.getElementById('shield-bar');
    this.elShieldStatus = document.getElementById('shield-status');
    this.elWeaponPips = document.getElementById('weapon-pips');
    this.elTorpedoBar = document.getElementById('torpedo-bar');
    this.elTorpedoStatus = document.getElementById('torpedo-status');
    this.elBossHud = document.getElementById('boss-hud');
    this.elBossBadge = document.getElementById('boss-badge');
    this.elBossName = document.getElementById('boss-name');
    this.elBossCoreBar = document.getElementById('boss-core-bar');
    this.elAudioHint = document.getElementById('audio-hint');

    // App-Store Screen 1 (Splash) & Screen 2 (Tabbed Menu) DOM refs
    this.overlaySplash = document.getElementById('overlay-splash');
    this.overlayMenu = document.getElementById('overlay-menu');
    this.overlayPause = document.getElementById('overlay-pause');
    this.overlayGameOver = document.getElementById('overlay-gameover');
    this.overlayHangar = document.getElementById('overlay-hangar');

    this.elSplashHighscore = document.getElementById('splash-highscore');
    this.elMenuHighscore = document.getElementById('menu-highscore');
    this.btnSplashAudio = document.getElementById('splash-audio-btn');
    this.btnSplashShipShowcase = document.getElementById('splash-ship-showcase');
    this.elSplashShipImg = document.getElementById('splash-ship-img');
    this.elSplashShipName = document.getElementById('splash-ship-name');
    this.elSplashShipRole = document.getElementById('splash-ship-role');
    this.elSplashMedalsText = document.getElementById('splash-medals-text');
    this.btnSplashPlay = document.getElementById('btn-splash-play');
    this.elSplashPlaySub = document.getElementById('splash-play-sub');
    this.btnOpenMenu = document.getElementById('btn-open-menu');
    this.btnSplashBossRush = document.getElementById('btn-splash-bossrush');
    this.btnMenuBack = document.getElementById('btn-menu-back');

    this.elSpotlightImg = document.getElementById('spotlight-img');
    this.elSpotlightName = document.getElementById('spotlight-name');
    this.elSpotlightRole = document.getElementById('spotlight-role');
    this.elSpotlightLives = document.getElementById('spotlight-lives');
    this.elSpotSpeed = document.getElementById('spot-speed');
    this.elSpotFire = document.getElementById('spot-fire');
    this.elSpotShield = document.getElementById('spot-shield');
    this.elMissionPreview = document.getElementById('mission-preview-card');
    this.elMenuLoadoutText = document.getElementById('menu-loadout-text');
    this.btnModeWarp = document.getElementById('mode-card-warp');
    this.btnModeBossRush = document.getElementById('mode-card-bossrush');
    this.elMedalsProgLabel = document.getElementById('medals-progress-label');
    this.elMedalsProgFill = document.getElementById('medals-progress-fill');
    this.btnMenuAutofire = document.getElementById('menu-toggle-autofire');
    this.btnMenuMusic = document.getElementById('menu-toggle-music');
    this.btnMenuSfx = document.getElementById('menu-toggle-sfx');

    this.shipSelector = document.getElementById('ship-selector');
    this.difficultySelector = document.getElementById('difficulty-selector');
    this.sectorSelector = document.getElementById('sector-selector');
    this.elHangarCredits = document.getElementById('hangar-credits');
    this.elHangarGrid = document.getElementById('hangar-grid');
    this.btnHangarContinue = document.getElementById('btn-hangar-continue');
    this.elMedalsCount = document.getElementById('medals-count');
    this.elMedalsGrid = document.getElementById('medals-grid');

    this.medals = new MedalManager();

    this.btnStart = document.getElementById('btn-start');
    this.btnResume = document.getElementById('btn-resume');
    this.btnQuit = document.getElementById('btn-quit');
    this.btnRetry = document.getElementById('btn-retry');
    this.btnMenu = document.getElementById('btn-menu');
    this.btnAutofire = document.getElementById('btn-autofire');
    this.btnMusic = document.getElementById('btn-music');
    this.btnMute = document.getElementById('btn-mute');
    this.btnPause = document.getElementById('btn-pause');
    this.elPadBadge = document.getElementById('pad-badge');
    this.btnTouchShield = document.getElementById('touch-shield');
    this.btnTouchTorpedo = document.getElementById('touch-torpedo');

    // Game state + load saved favorite ship & difficulty
    this.mode = 'title'; // title | playing | paused | hangar | gameover
    let savedPrefs = {};
    try {
      savedPrefs = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {};
    } catch (_) {}
    this.selectedShipId = PLAYER_SHIPS[savedPrefs.shipId] ? savedPrefs.shipId : 'vanguard';
    this.difficultyId = DIFFICULTY_MODES[savedPrefs.difficultyId] ? savedPrefs.difficultyId : 'normal';
    this.startOption = '1'; // '1'..'12' | 'warp' | 'bossrush'
    this.activeMenuTab = 'fleet';
    this.bossRush = false;
    this.bossRushIndex = 0;
    this.autoFire = true;
    this.score = 0;
    this.highscore = Number(localStorage.getItem(HIGHSCORE_KEY) || 0);
    this.kills = 0;
    this.sector = 1;
    this.waveIndex = 0; // 0..4 (loops with sector++)
    this.nextWaveTimer = 0;
    this.globalEnemyFireTimer = 1.5;

    // v4.0 Combo, Hangar Credits, Convoys, Combat Asteroids & Medals
    this.comboCount = 0;
    this.comboMult = 1;
    this.comboTimer = 0;
    this.comboMaxTimer = 4.2;
    this.maxCombo = 1;
    this.credits = 0;
    this.hangarLevels = {};
    this.pendingWingmen = false;
    this.treasureConvoy = null;
    this.convoyTimer = 99;
    this.convoySpawnedThisWave = false;
    this.combatAsteroids = [];
    this.asteroidWaveTimer = 2.0;
    this.medalToast = null;

    this.player = null;
    this.playerDestruction = null;
    this.bossDestruction = null;
    this.enemies = [];
    this.boss = null;
    this.wormhole = null;
    this.projectiles = [];
    this.powerUps = [];
    this.particles = [];
    this.shockwaves = [];
    this.floatingTexts = [];
    this.banner = null;

    this.formTime = 0;
    this.diveTimer = 2.0;
    this.time = 0;
    this.shake = 0;
    this.screenFlash = 0;
    this.screenFlashColor = '';

    this.input = {
      left: false,
      right: false,
      up: false,
      down: false,
      fire: false,
      analogX: 0,
      analogY: 0,
      touchDeltaX: 0,
      touchDeltaY: 0,
    };

    // Touch drag tracking state
    this.activeTouchId = null;
    this.lastTouchX = 0;
    this.lastTouchY = 0;
    this.lastTapTime = 0;

    this._buildShipSelector();
    this._buildDifficultySelector();
    this._buildSectorSelector();
    this._bindEvents();
    this._syncLoadoutUI();
    this._renderMedalsGrid();
    this._updateStaticHud();

    this.lastTime = performance.now();
    this._init();
  }

  async _init() {
    await assets.loadAll();
    this._updateStaticHud();
    sound.onMusicStateChange = ({ autoplayBlocked, musicMuted }) => {
      if (this.elAudioHint) {
        this.elAudioHint.classList.toggle('hidden', !autoplayBlocked || musicMuted || this.mode !== 'title');
      }
    };
    sound.startMusic('title', 'main', false);
    requestAnimationFrame((t) => this._loop(t));
  }

  _buildShipSelector() {
    this.shipSelector.innerHTML = '';
    Object.values(PLAYER_SHIPS).forEach((ship) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `ship-card ${ship.id === this.selectedShipId ? 'selected' : ''}`;
      card.dataset.shipId = ship.id;
      card.innerHTML = `
        <img src="${ship.sprite}" alt="${ship.name}" />
        <div class="ship-name">${ship.name}</div>
        <div class="ship-role">${ship.role}</div>
        <div class="ship-stats">
          <div class="mini-stat"><span>TEMPO</span><div class="mini-bar"><div class="mini-fill" style="width:${ship.stats.speed}%"></div></div></div>
          <div class="mini-stat"><span>FEUER</span><div class="mini-bar"><div class="mini-fill" style="width:${ship.stats.firepower}%"></div></div></div>
          <div class="mini-stat"><span>SCHILD</span><div class="mini-bar"><div class="mini-fill" style="width:${ship.stats.shield}%"></div></div></div>
        </div>
      `;
      card.addEventListener('click', () => {
        sound.unlock();
        sound.playHit();
        this.selectedShipId = ship.id;
        this._savePrefs();
        this.shipSelector.querySelectorAll('.ship-card').forEach((el) => {
          el.classList.toggle('selected', el.dataset.shipId === ship.id);
        });
        this._syncLoadoutUI();
      });
      this.shipSelector.appendChild(card);
    });
  }

  _buildDifficultySelector() {
    this.difficultySelector.innerHTML = '';
    Object.values(DIFFICULTY_MODES).forEach((mode) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `diff-pill ${mode.id === this.difficultyId ? 'selected' : ''}`;
      btn.dataset.diffId = mode.id;
      btn.textContent = mode.label;
      btn.addEventListener('click', () => {
        sound.unlock();
        sound.playHit();
        this.difficultyId = mode.id;
        this._savePrefs();
        this.difficultySelector.querySelectorAll('.diff-pill').forEach((el) => {
          el.classList.toggle('selected', el.dataset.diffId === mode.id);
        });
        this._syncLoadoutUI();
      });
      this.difficultySelector.appendChild(btn);
    });
  }

  _buildSectorSelector() {
    if (!this.sectorSelector) return;
    this.sectorSelector.innerHTML = '';

    // Organize all 12 Sectors cleanly into 4 Große Runden (3 sectors each)
    const roundNames = [
      'RUNDE 1 · GRENZRAUM',
      'RUNDE 2 · TIEFER RAUM',
      'RUNDE 3 · SUPERLASER-ZONE',
      'RUNDE 4 · OMEGA-FINALE',
    ];
    for (let r = 0; r < 4; r++) {
      const grp = document.createElement('div');
      grp.className = 'round-group';
      const title = document.createElement('div');
      title.className = 'round-title';
      title.textContent = roundNames[r];
      const row = document.createElement('div');
      row.className = 'round-btns';
      for (let k = 1; k <= 3; k++) {
        const s = r * 3 + k;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `sector-tile${String(s) === this.startOption ? ' selected' : ''}`;
        btn.dataset.startId = String(s);
        btn.textContent = s === 6 || s === 12 ? `S${s} ★` : `S${s}`;
        btn.addEventListener('click', () => {
          sound.unlock();
          sound.playHit();
          this._selectStartOption(String(s));
        });
        row.appendChild(btn);
      }
      grp.appendChild(title);
      grp.appendChild(row);
      this.sectorSelector.appendChild(grp);
    }

    // Special Mode Cards (Quantum Slipstream & Boss-Rush)
    [this.btnModeWarp, this.btnModeBossRush].forEach((btn) => {
      if (!btn) return;
      btn.addEventListener('click', () => {
        sound.unlock();
        sound.playHit();
        this._selectStartOption(btn.dataset.startId);
      });
    });

    this._refreshMedalCounter();
  }

  _selectStartOption(id) {
    this.startOption = id;
    if (this.sectorSelector) {
      this.sectorSelector.querySelectorAll('.sector-tile').forEach((el) => {
        el.classList.toggle('selected', el.dataset.startId === id);
      });
    }
    if (this.btnModeWarp) this.btnModeWarp.classList.toggle('selected', id === 'warp');
    if (this.btnModeBossRush) this.btnModeBossRush.classList.toggle('selected', id === 'bossrush');
    this._syncLoadoutUI();
  }

  _savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({
        shipId: this.selectedShipId,
        difficultyId: this.difficultyId,
      }));
    } catch (_) {}
  }

  _syncLoadoutUI() {
    const ship = PLAYER_SHIPS[this.selectedShipId] || PLAYER_SHIPS.vanguard;
    const diff = DIFFICULTY_MODES[this.difficultyId] || DIFFICULTY_MODES.normal;

    // 1. Splash Hero Ship Showcase
    if (this.elSplashShipImg) this.elSplashShipImg.src = ship.sprite;
    if (this.elSplashShipName) this.elSplashShipName.textContent = ship.name;
    if (this.elSplashShipRole) this.elSplashShipRole.textContent = `${ship.role} · Tippen zum Wechseln`;

    // 2. Fleet Tab Spotlight Card
    if (this.elSpotlightImg) this.elSpotlightImg.src = ship.sprite;
    if (this.elSpotlightName) this.elSpotlightName.textContent = ship.name;
    if (this.elSpotlightRole) this.elSpotlightRole.textContent = ship.role;
    if (this.elSpotlightLives) this.elSpotlightLives.textContent = `${ship.lives + (diff.extraLives || 0)} SCHIFFE`;
    if (this.elSpotSpeed) this.elSpotSpeed.style.width = `${ship.stats.speed}%`;
    if (this.elSpotFire) this.elSpotFire.style.width = `${ship.stats.firepower}%`;
    if (this.elSpotShield) this.elSpotShield.style.width = `${ship.stats.shield}%`;

    // 3. Active Mission Label & Preview Card
    let missionLabel = `Sektor ${this.startOption}`;
    let previewHtml = '';
    if (this.startOption === 'warp') {
      missionLabel = 'Quantum-Slipstream';
      previewHtml = '<strong>⚡ QUANTUM-SLIPSTREAM</strong><br/>Top-Down Hochgeschwindigkeitsflug durch den Energiekern – Asteroiden ausweichen, weiße Lichter &amp; +1 Leben sammeln, danach ins Trockendock!';
    } else if (this.startOption === 'bossrush') {
      missionLabel = 'Boss-Rush (7 Bosse)';
      previewHtml = '<strong>⚔ BOSS-RUSH MARATHON</strong><br/>Stelle dich allen 7 einzigartigen Mutterschiffen direkt hintereinander mit Phaser Stufe 3 &amp; voller Kampfbereitschaft!';
    } else {
      const secNum = Math.max(1, Number(this.startOption) || 1);
      const waves = getWavesForSector(secNum);
      const boss = getBossForSector(secNum);
      const hasSuperlaser = secNum >= 7;
      previewHtml = `<strong>SEKTOR ${secNum} · ${waves[0].title}</strong><br/>Endgegner: ${boss.name}${hasSuperlaser ? ' · ⚠ SUPERLASER AKTIV' : ''}`;
    }

    if (this.elMissionPreview) this.elMissionPreview.innerHTML = previewHtml;
    if (this.elSplashPlaySub) this.elSplashPlaySub.textContent = `${missionLabel} · ${diff.label}`;
    if (this.elMenuLoadoutText) this.elMenuLoadoutText.textContent = `${ship.name} · ${missionLabel} · ${diff.label}`;
  }

  _switchMenuTab(tabName) {
    this.activeMenuTab = tabName;
    document.querySelectorAll('.menu-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    document.querySelectorAll('.menu-tab-pane').forEach((pane) => {
      pane.classList.toggle('active', pane.id === `tab-${tabName}`);
    });
    if (tabName === 'medals') this._renderMedalsGrid();
  }

  _refreshMedalCounter() {
    const label = `${this.medals.count}/${this.medals.total}`;
    if (this.elMedalsCount) this.elMedalsCount.textContent = label;
    if (this.elSplashMedalsText) this.elSplashMedalsText.textContent = `🏅 ${label} ORDEN`;
    if (this.elMedalsProgLabel) this.elMedalsProgLabel.textContent = `${this.medals.count} / ${this.medals.total}`;
    if (this.elMedalsProgFill) {
      this.elMedalsProgFill.style.width = `${Math.round((this.medals.count / Math.max(1, this.medals.total)) * 100)}%`;
    }
  }

  _renderMedalsGrid() {
    if (!this.elMedalsGrid) return;
    this.elMedalsGrid.innerHTML = '';
    MEDAL_CATALOG.forEach((m) => {
      const has = this.medals.has(m.id);
      const card = document.createElement('div');
      card.className = `medal-card${has ? ' unlocked' : ''}`;
      card.innerHTML = `
        <div class="medal-icon">${has ? m.icon : '🔒'}</div>
        <div>
          <div class="medal-title">${m.title}</div>
          <div class="medal-desc">${m.desc}</div>
        </div>
      `;
      this.elMedalsGrid.appendChild(card);
    });
    this._refreshMedalCounter();
  }

  _unlockMedal(id) {
    const medal = this.medals.unlock(id);
    if (!medal) return;
    sound.playMedalUnlock();
    this.medalToast = { medal, timer: 3.4, duration: 3.4 };
    this._refreshMedalCounter();
  }

  _bindEvents() {
    // Unlock audio + start active theme smoothly on first interaction (required by Safari/iOS)
    const unlockOnce = () => {
      sound.unlock();
      if (!sound.musicMuted) {
        const musicMode =
          this.mode === 'playing' && this.wormhole
            ? 'slipstream'
            : this.mode === 'playing' && this.boss && this.boss.alive
              ? (this.boss.entering ? 'boss_intro' : 'boss')
              : this.mode;
        sound.setMusicMode(musicMode);
      }
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });
    if (this.elAudioHint) {
      this.elAudioHint.addEventListener('click', () => unlockOnce());
    }

    window.addEventListener('keydown', (e) => {
      sound.unlock();
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.input.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.input.right = true;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') this.input.up = true;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') this.input.down = true;
      if (e.code === 'Space') this.input.fire = true;

      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyE') {
        if (this.mode === 'playing') this._tryActivateShield();
      }
      if (e.code === 'KeyF') {
        if (this.mode === 'playing') this._tryFireTorpedo();
      }
      if (e.code === 'KeyP' || e.code === 'Escape') {
        if (this.mode === 'playing') this.pauseGame();
        else if (this.mode === 'paused') this.resumeGame();
      }
      if (e.code === 'KeyM') {
        this._toggleMute();
      }
      if (e.code === 'KeyB') {
        this._toggleMusic();
      }
      if (e.code === 'KeyQ') {
        this._toggleAutoFire();
      }
      if (e.code === 'Enter' && this.mode === 'title') {
        this.startNewGame();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.input.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.input.right = false;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') this.input.up = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') this.input.down = false;
      if (e.code === 'Space') this.input.fire = false;
    });

    this.btnStart.addEventListener('click', () => {
      sound.unlock();
      this.startNewGame();
    });
    if (this.btnSplashPlay) {
      this.btnSplashPlay.addEventListener('click', () => {
        sound.unlock();
        this.startNewGame();
      });
    }
    if (this.btnOpenMenu) {
      this.btnOpenMenu.addEventListener('click', () => {
        sound.unlock();
        sound.playHit();
        this.openMainMenu('fleet');
      });
    }
    if (this.btnSplashShipShowcase) {
      this.btnSplashShipShowcase.addEventListener('click', () => {
        sound.unlock();
        sound.playHit();
        this.openMainMenu('fleet');
      });
    }
    if (this.btnSplashBossRush) {
      this.btnSplashBossRush.addEventListener('click', () => {
        sound.unlock();
        this._selectStartOption('bossrush');
        this.startNewGame();
      });
    }
    if (this.btnMenuBack) {
      this.btnMenuBack.addEventListener('click', () => {
        sound.playHit();
        this.showTitle();
      });
    }
    if (this.btnSplashAudio) {
      this.btnSplashAudio.addEventListener('click', () => {
        sound.unlock();
        this._toggleMusic();
      });
    }
    document.querySelectorAll('.menu-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.unlock();
        sound.playHit();
        this._switchMenuTab(btn.dataset.tab);
      });
    });
    if (this.btnMenuAutofire) this.btnMenuAutofire.addEventListener('click', () => this._toggleAutoFire());
    if (this.btnMenuMusic) {
      this.btnMenuMusic.addEventListener('click', () => {
        sound.unlock();
        this._toggleMusic();
      });
    }
    if (this.btnMenuSfx) {
      this.btnMenuSfx.addEventListener('click', () => {
        sound.unlock();
        this._toggleMute();
      });
    }

    this.btnRetry.addEventListener('click', () => {
      sound.unlock();
      this.startNewGame();
    });
    this.btnResume.addEventListener('click', () => this.resumeGame());
    this.btnQuit.addEventListener('click', () => this.showTitle());
    this.btnMenu.addEventListener('click', () => this.openMainMenu('fleet'));
    if (this.btnHangarContinue) {
      this.btnHangarContinue.addEventListener('click', () => {
        sound.unlock();
        sound.playHit();
        this._continueFromHangar();
      });
    }
    this.btnAutofire.addEventListener('click', () => this._toggleAutoFire());
    this.btnMusic.addEventListener('click', () => {
      sound.unlock();
      this._toggleMusic();
    });
    this.btnMute.addEventListener('click', () => {
      sound.unlock();
      this._toggleMute();
    });
    this.btnPause.addEventListener('click', () => {
      if (this.mode === 'playing') this.pauseGame();
      else if (this.mode === 'paused') this.resumeGame();
    });

    // Touch / Quick-action buttons (Shield & Photon Salvo)
    const bindActionBtn = (el, fn) => {
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        sound.unlock();
        if (this.mode === 'playing') fn();
      });
    };
    bindActionBtn(this.btnTouchShield, () => this._tryActivateShield());
    bindActionBtn(this.btnTouchTorpedo, () => this._tryFireTorpedo());

    // 1:1 Relative Finger-Drag Steering + Double-Tap Shield on Canvas
    this.canvas.addEventListener('touchstart', (e) => {
      sound.unlock();
      if (this.mode !== 'playing') return;
      e.preventDefault();
      if (this.activeTouchId === null && e.changedTouches.length > 0) {
        const t = e.changedTouches[0];
        this.activeTouchId = t.identifier;
        this.lastTouchX = t.clientX;
        this.lastTouchY = t.clientY;

        const now = performance.now();
        if (now - this.lastTapTime < 280) {
          this._tryActivateShield();
          this.lastTapTime = 0;
        } else {
          this.lastTapTime = now;
        }
      }
    }, { passive: false });

    this.canvas.addEventListener('touchmove', (e) => {
      if (this.mode !== 'playing' || this.activeTouchId === null) return;
      e.preventDefault();
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = (GAME_WIDTH / Math.max(1, rect.width)) * 1.24;
      const scaleY = (GAME_HEIGHT / Math.max(1, rect.height)) * 1.24;
      for (const t of e.changedTouches) {
        if (t.identifier === this.activeTouchId) {
          this.input.touchDeltaX += (t.clientX - this.lastTouchX) * scaleX;
          this.input.touchDeltaY += (t.clientY - this.lastTouchY) * scaleY;
          this.lastTouchX = t.clientX;
          this.lastTouchY = t.clientY;
          break;
        }
      }
    }, { passive: false });

    const endTouch = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.activeTouchId) {
          this.activeTouchId = null;
          break;
        }
      }
    };
    this.canvas.addEventListener('touchend', endTouch, { passive: true });
    this.canvas.addEventListener('touchcancel', endTouch, { passive: true });
  }

  _toggleAutoFire() {
    this.autoFire = !this.autoFire;
    this.btnAutofire.classList.toggle('active', this.autoFire);
    if (this.btnMenuAutofire) {
      this.btnMenuAutofire.textContent = `AUTO-FEUER: ${this.autoFire ? 'AN' : 'AUS'}`;
      this.btnMenuAutofire.classList.toggle('active', this.autoFire);
    }
  }

  _toggleMute() {
    const muted = sound.toggleMute();
    this.btnMute.textContent = muted ? 'AUS' : 'SFX';
    this.btnMute.classList.toggle('active', !muted);
    if (this.btnMenuSfx) {
      this.btnMenuSfx.textContent = `EFFEKTE: ${muted ? 'AUS' : 'AN'}`;
      this.btnMenuSfx.classList.toggle('active', !muted);
    }
  }

  _toggleMusic() {
    const muted = sound.toggleMusic();
    this.btnMusic.textContent = muted ? 'AUS' : 'BGM';
    this.btnMusic.classList.toggle('active', !muted);
    if (this.btnSplashAudio) this.btnSplashAudio.classList.toggle('muted', muted);
    if (this.btnMenuMusic) {
      this.btnMenuMusic.textContent = `MUSIK: ${muted ? 'AUS' : 'AN'}`;
      this.btnMenuMusic.classList.toggle('active', !muted);
    }
  }

  showTitle() {
    this.mode = 'title';
    sound.setMusicMode('title');
    if (this.gameShell) this.gameShell.classList.add('in-menu');
    if (this.overlaySplash) this.overlaySplash.classList.remove('hidden');
    if (this.overlayMenu) this.overlayMenu.classList.add('hidden');
    this.overlayPause.classList.add('hidden');
    this.overlayGameOver.classList.add('hidden');
    if (this.overlayHangar) this.overlayHangar.classList.add('hidden');
    this.elBossHud.classList.add('hidden');
    this._syncLoadoutUI();
    this._updateStaticHud();
    this._refreshMedalCounter();
  }

  openMainMenu(tab = 'fleet') {
    this.mode = 'title';
    sound.setMusicMode('title');
    if (this.gameShell) this.gameShell.classList.add('in-menu');
    if (this.overlaySplash) this.overlaySplash.classList.add('hidden');
    if (this.overlayMenu) this.overlayMenu.classList.remove('hidden');
    this.overlayPause.classList.add('hidden');
    this.overlayGameOver.classList.add('hidden');
    if (this.overlayHangar) this.overlayHangar.classList.add('hidden');
    this.elBossHud.classList.add('hidden');
    this._syncLoadoutUI();
    this._updateStaticHud();
    this._switchMenuTab(tab);
  }

  pauseGame() {
    this.mode = 'paused';
    sound.setMusicMode('paused');
    this.overlayPause.classList.remove('hidden');
  }

  resumeGame() {
    this.mode = 'playing';
    const musicMode = this.wormhole
      ? 'slipstream'
      : this.boss && this.boss.alive
        ? (this.boss.entering ? 'boss_intro' : 'boss')
        : 'playing';
    sound.setMusicMode(musicMode);
    this.overlayPause.classList.add('hidden');
  }

  startNewGame() {
    this.score = 0;
    this.kills = 0;
    const isDirectWarp = this.startOption === 'warp';
    this.bossRush = this.startOption === 'bossrush';
    this.bossRushIndex = 0;
    this.sector = isDirectWarp ? 0 : this.bossRush ? 1 : Math.max(1, Number(this.startOption) || 1);
    this.waveIndex = 0;
    this.nextWaveTimer = 0;

    // Reset v4.0 run progression
    this.comboCount = 0;
    this.comboMult = 1;
    this.comboTimer = 0;
    this.maxCombo = 1;
    this.credits = isDirectWarp ? 250 : 0;
    this.hangarLevels = {};
    this.pendingWingmen = false;
    this.treasureConvoy = null;
    this.combatAsteroids = [];
    this.medalToast = null;

    const diff = DIFFICULTY_MODES[this.difficultyId] || DIFFICULTY_MODES.normal;
    this.player = new Player(this.selectedShipId);
    this.player.lives += diff.extraLives || 0;
    if (this.bossRush) {
      this.player.weaponLevel = 3;
      this.player.lives = Math.max(4, this.player.lives);
      this.player.torpedoCharge = 65;
    } else if (this.sector >= 8) {
      this.player.weaponLevel = 4;
    } else if (this.sector >= 5) {
      this.player.weaponLevel = 3;
    } else if (this.sector >= 3) {
      this.player.weaponLevel = 2;
    }

    this.playerDestruction = null;
    this.bossDestruction = null;
    this._lastWeaponLevel = -1;
    this.enemies = [];
    this.boss = null;
    this.wormhole = null;
    this.projectiles = [];
    this.powerUps = [];
    this.particles = [];
    this.shockwaves = [];
    this.floatingTexts = [];

    this.mode = 'playing';
    sound.setMusicMode('playing');
    if (this.gameShell) this.gameShell.classList.remove('in-menu');
    if (this.overlaySplash) this.overlaySplash.classList.add('hidden');
    if (this.overlayMenu) this.overlayMenu.classList.add('hidden');
    this.overlayPause.classList.add('hidden');
    this.overlayGameOver.classList.add('hidden');
    if (this.overlayHangar) this.overlayHangar.classList.add('hidden');
    this.elBossHud.classList.add('hidden');

    if (isDirectWarp) {
      this.startWormhole();
    } else if (this.bossRush) {
      this._startBossRushStage();
    } else {
      this._startWave();
    }
    this._updateHud();
  }

  _startBossRushStage() {
    const bossSector = this.bossRushIndex + 1;
    this.sector = bossSector;
    this.waveIndex = 4;
    this.enemies = [];
    this.boss = new BossMothership(bossSector);
    // Activate Superlaser from Boss #4 onward in Boss-Rush!
    this.boss.hasSuperlaser = this.bossRushIndex >= 3;
    this.bossDestruction = null;
    this.wormhole = null;
    this.treasureConvoy = null;
    this.combatAsteroids = [];
    this.globalEnemyFireTimer = 1.4;

    this.background.setSector(bossSector);
    this.background.triggerWarp(1.0);
    this.elBossHud.classList.remove('hidden');
    sound.setMusicMode('boss_intro');
    sound.playBossAlarm();
    this.banner = {
      eyebrow: `BOSS-RUSH // MUTTERSCHIFF ${bossSector}/${BOSS_ROSTER.length}`,
      title: this.boss.cfg.name,
      subtitle: this.boss.hasSuperlaser
        ? 'ACHTUNG: Superlaser-Strahl aktiv! Durchbreche alle 3 Phasen!'
        : '1. Schilde & Panzerung  ·  2. Bordkanonen  ·  3. Korpus & Kern!',
      timer: 4.5,
      duration: 4.5,
      isBoss: true,
    };
    this._updateHud();
  }

  _openHangar() {
    this.mode = 'hangar';
    this.wormhole = null;
    this.elBossHud.classList.add('hidden');
    sound.setMusicMode('hangar');
    this._renderHangarUI();
    if (this.overlayHangar) this.overlayHangar.classList.remove('hidden');
  }

  _renderHangarUI() {
    if (!this.elHangarGrid || !this.elHangarCredits) return;
    this.elHangarCredits.textContent = `${this.credits} CR`;
    const nextSec = this.sector + 1;
    if (this.btnHangarContinue) {
      this.btnHangarContinue.textContent = `WEITER ZU SEKTOR ${nextSec}`;
    }
    this.elHangarGrid.innerHTML = '';
    HANGAR_UPGRADES.forEach((upg) => {
      const lvl = this.hangarLevels[upg.id] || 0;
      const isMax = lvl >= upg.maxLevel || (upg.id === 'hull_ship' && this.player.lives >= 6);
      const isPending = upg.id === 'wingman_pack' && this.pendingWingmen;
      const cost = upg.cost + (upg.maxLevel <= 5 ? lvl * 180 : 0);
      const canAfford = this.credits >= cost && !isMax && !isPending;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'hangar-card';
      card.disabled = !canAfford;
      card.innerHTML = `
        <div class="hangar-head" style="color:${upg.accent}">
          <span>${upg.icon} ${upg.name}</span>
          <span>${upg.maxLevel <= 5 ? `${lvl}/${upg.maxLevel}` : isPending ? 'BEREIT' : ''}</span>
        </div>
        <div class="hangar-desc">${upg.desc}</div>
        <div class="hangar-foot">
          <span>${isMax ? 'MAXIMAL' : isPending ? 'AUSGERÜSTET' : `${cost} CR`}</span>
          <span>${canAfford ? 'KAUFEN →' : ''}</span>
        </div>
      `;
      card.addEventListener('click', () => {
        if (!canAfford) return;
        this.credits -= cost;
        this.hangarLevels[upg.id] = lvl + 1;
        sound.playPowerUp();
        if (upg.id === 'phaser_amp') {
          this.player.damageBonusMult += 0.15;
          this.player.weaponLevel = Math.min(4, this.player.weaponLevel + 1);
        } else if (upg.id === 'shield_cap') {
          this.player.shieldCooldownMult *= 0.82;
          this.player.shieldDurationBonus += 0.4;
        } else if (upg.id === 'photon_core') {
          this.player.torpedoGainMult += 0.30;
        } else if (upg.id === 'wingman_pack') {
          this.pendingWingmen = true;
        } else if (upg.id === 'hull_ship') {
          this.player.lives = Math.min(6, this.player.lives + 1);
        }
        this._renderHangarUI();
        this._updateHud();
      });
      this.elHangarGrid.appendChild(card);
    });
  }

  _continueFromHangar() {
    if (this.overlayHangar) this.overlayHangar.classList.add('hidden');
    this.mode = 'playing';
    this.waveIndex = 0;
    this.sector += 1;
    this._startWave();
    if (this.pendingWingmen && this.player) {
      this.pendingWingmen = false;
      this.player.activateWingmen(24);
      this.floatingTexts.push(new FloatingText(this.player.x, this.player.y - 52, 'FLÜGELMANN-ESKORTE AKTIV!', '#c47bff', 16));
    }
  }

  _startWave() {
    const sectorWaves = getWavesForSector(this.sector);
    const def = sectorWaves[this.waveIndex];
    const diff = DIFFICULTY_MODES[this.difficultyId] || DIFFICULTY_MODES.normal;
    this.enemies = [];
    this.boss = null;
    this.bossDestruction = null;
    this.wormhole = null;
    this.treasureConvoy = null;
    this.convoySpawnedThisWave = false;
    this.convoyTimer = def.type === 'formation' && def.wave >= 2 ? (5.5 + Math.random() * 5.0) : 999;
    this.combatAsteroids = [];
    this.asteroidWaveTimer = 1.6;
    this.formTime = 0;
    this.diveTimer = def.firstDiveDelay || 2.5;
    this.globalEnemyFireTimer = 1.6;

    this.background.setSector(this.sector);
    this.background.triggerWarp(1.0);

    const roundNum = Math.floor((this.sector - 1) / SECTORS_PER_ROUND) + 1;
    const roundSector = ((this.sector - 1) % SECTORS_PER_ROUND) + 1;

    if (def.type === 'boss') {
      this.boss = new BossMothership(this.sector);
      this.elBossHud.classList.remove('hidden');
      sound.setMusicMode('boss_intro');
      sound.playBossAlarm();
      this.banner = {
        eyebrow: `RUNDE ${roundNum} · BOSS ${roundSector}/${SECTORS_PER_ROUND} // ANFLUG`,
        title: this.boss.cfg.name,
        subtitle: def.subtitle,
        timer: 4.8,
        duration: 4.8,
        isBoss: true,
      };
    } else {
      this.elBossHud.classList.add('hidden');
      sound.setMusicMode('playing');
      sound.playWaveFanfare();
      this.banner = {
        eyebrow: `RUNDE ${roundNum} · SEKTOR ${this.sector} // WELLE ${def.wave}`,
        title: def.title,
        subtitle: def.subtitle,
        timer: 2.6,
        duration: 2.6,
        isBoss: false,
      };

      let spawnOrder = 0;
      for (const row of def.rows) {
        const marginX = row.count <= 4 ? 175 : 115;
        const usableW = GAME_WIDTH - marginX * 2;
        const step = row.count > 1 ? usableW / (row.count - 1) : 0;
        for (let i = 0; i < row.count; i++) {
          const hx = row.count > 1 ? marginX + i * step : GAME_WIDTH / 2;
          this.enemies.push(
            new Enemy(row.type, hx, row.y, this.sector, diff.enemyHpMult, {
              entryPattern: def.entryPattern || 'drop',
              entryDelay: def.entryPattern === 'pincer' ? spawnOrder * 0.11 : 0,
            })
          );
          spawnOrder += 1;
        }
      }
    }
    this._updateHud();
  }

  startWormhole() {
    const completedRound = Math.max(1, Math.floor(this.sector / SECTORS_PER_ROUND));
    this.enemies = [];
    this.boss = null;
    this.projectiles = [];
    this.powerUps = [];
    this.wormhole = new SlipstreamWormhole(completedRound);
    this.elBossHud.classList.remove('hidden');
    sound.setMusicMode('slipstream');
    sound.playWarpEntry();
    this.screenFlash = 0.65;
    this.screenFlashColor = 'rgba(130, 245, 255, 0.58)';
    this.banner = {
      eyebrow: `RUNDE ${completedRound} GESCHAFFT // QUANTUM-SLIPSTREAM`,
      title: 'WARP-WURMLOCH',
      subtitle: 'Waffen offline! Nur mit ← / → (oder Finger) den Asteroiden ausweichen!',
      timer: 3.6,
      duration: 3.6,
      isBoss: false,
    };
    this._updateHud();
  }

  _tryActivateShield() {
    if (this.player && this.player.activateShield()) {
      sound.playShieldActivate();
      this.shockwaves.push(new Shockwave(this.player.x, this.player.y, 82, '#4be4ff', 0.35));
    }
  }

  _tryFireTorpedo() {
    if (!this.player || this.wormhole) return;
    const salvo = this.player.createPhotonSalvo();
    if (salvo) {
      this.projectiles.push(...salvo);
      sound.playTorpedo();
      this.shake = Math.max(this.shake, 5);
      this.floatingTexts.push(new FloatingText(this.player.x, this.player.y - 54, 'PHOTON-SALVE!', '#ffae42', 15));
    }
  }

  _spawnExplosion(x, y, color = '#ff9a3c', count = 24, ringRadius = 52) {
    this.shockwaves.push(new Shockwave(x, y, ringRadius, color, 0.38));
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 65 + Math.random() * 280;
      const col = i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? color : '#ffd86b';
      this.particles.push(
        new Particle(
          x + (Math.random() - 0.5) * 10,
          y + (Math.random() - 0.5) * 10,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd,
          2 + Math.random() * 4,
          col,
          0.28 + Math.random() * 0.45
        )
      );
    }
  }

  _spawnHitSparks(x, y, color = '#4be4ff', count = 7) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 160;
      this.particles.push(new Particle(x, y, Math.cos(ang) * spd, Math.sin(ang) * spd, 2 + Math.random() * 2, color, 0.16 + Math.random() * 0.18));
    }
  }

  _maybeDropPowerUp(x, y, chance) {
    if (Math.random() > chance) return;
    const roll = Math.random();
    let cfg = POWERUP_TYPES.phaser;
    if (roll < 0.36) cfg = POWERUP_TYPES.phaser;
    else if (roll < 0.60) cfg = POWERUP_TYPES.torpedo;
    else if (roll < 0.76) cfg = POWERUP_TYPES.shield;
    else if (roll < 0.90) cfg = POWERUP_TYPES.wingman;
    else cfg = POWERUP_TYPES.life;
    this.powerUps.push(new PowerUp(x, y, cfg));
  }

  _registerKill() {
    this.kills += 1;
    this.comboCount += 1;
    this.comboTimer = this.comboMaxTimer;
    const prevMult = this.comboMult;
    this.comboMult =
      this.comboCount >= 24 ? 5 : this.comboCount >= 14 ? 4 : this.comboCount >= 7 ? 3 : this.comboCount >= 3 ? 2 : 1;
    if (this.comboMult > this.maxCombo) this.maxCombo = this.comboMult;
    if (this.comboMult >= 4) this._unlockMedal('combo_x4');
    if (this.comboMult >= 5) this._unlockMedal('combo_x5');
    if (this.comboMult > prevMult && this.player) {
      this.floatingTexts.push(new FloatingText(this.player.x, this.player.y - 62, `KOMBO ×${this.comboMult}!`, '#ffd86b', 17));
    }
  }

  _addScore(pts, x, y, color = '#9ff5ff', applyCombo = false) {
    const finalPts = applyCombo ? Math.round(pts * this.comboMult) : Math.round(pts);
    this.score += finalPts;
    if (this.score >= 100000) this._unlockMedal('score_100k');
    if (this.score > this.highscore) {
      this.highscore = this.score;
      localStorage.setItem(HIGHSCORE_KEY, String(this.highscore));
    }
    if (x !== undefined && y !== undefined) {
      const label = applyCombo && this.comboMult > 1 ? `+${finalPts} (×${this.comboMult})` : `+${finalPts}`;
      this.floatingTexts.push(new FloatingText(x, y, label, color, 14));
    }
  }

  _damagePlayer() {
    if (!this.player || !this.player.alive || this.player.invulnTimer > 0) return;
    if (this.player.shieldActive) {
      sound.playShieldDeflect();
      return;
    }

    sound.playPlayerDeath();
    this.playerDestruction = new PlayerDestructionFX(this.player.x, this.player.y, this.player.cfg);
    this.shake = 7;
    this.screenFlash = 0.25;
    this.screenFlashColor = 'rgba(100, 230, 255, 0.35)';

    this.player.lives -= 1;
    this.player.weaponLevel = Math.max(1, this.player.weaponLevel - 1);
    this.player.alive = false;
    this.player.respawnTimer = 2.45;
    // Taking a hit resets the active combo streak
    this.comboCount = 0;
    this.comboMult = 1;
    this.comboTimer = 0;

    if (this.player.lives <= 0) {
      setTimeout(() => {
        if (this.mode === 'playing') this._triggerGameOver();
      }, 2450);
    }
  }

  _triggerGameOver(victory = false) {
    this.mode = 'gameover';
    sound.setMusicMode(victory ? 'title' : 'gameover');
    const elEyebrow = document.getElementById('go-eyebrow');
    const elTitle = document.getElementById('go-title');
    if (elEyebrow) elEyebrow.textContent = victory ? 'MISSION ERFOLGREICH' : 'SCHIFF VERLOREN';
    if (elTitle) {
      elTitle.textContent = victory ? 'SIEG DER STERNENFLOTTE!' : 'GAME OVER';
      elTitle.classList.toggle('danger-text', !victory);
    }
    document.getElementById('go-score').textContent = this.score.toLocaleString('de-DE');
    document.getElementById('go-wave').textContent = this.bossRush
      ? `BOSS ${Math.min(BOSS_ROSTER.length, this.bossRushIndex + 1)}/${BOSS_ROSTER.length}`
      : `${this.sector} – ${this.waveIndex + 1}`;
    document.getElementById('go-kills').textContent = String(this.kills);
    const elCombo = document.getElementById('go-combo');
    if (elCombo) elCombo.textContent = `×${this.maxCombo}`;
    document.getElementById('go-newhigh').classList.toggle('hidden', this.score < this.highscore || this.score === 0);
    this.overlayGameOver.classList.remove('hidden');
  }

  _loop(now) {
    const dt = Math.min(0.033, (now - this.lastTime) / 1000);
    this.lastTime = now;

    this.time += dt;
    this.background.update(dt);

    // Poll Bluetooth / USB Gamepad
    const pad = this.gamepad.poll();
    this.elPadBadge.classList.toggle('hidden', !pad.connected);
    this.input.analogX = pad.ax;
    this.input.analogY = pad.ay;
    if (pad.connected) {
      if (this.mode === 'title' && pad.startPressed) {
        sound.unlock();
        this.startNewGame();
      } else if (this.mode === 'gameover' && pad.startPressed) {
        sound.unlock();
        this.startNewGame();
      } else if (this.mode === 'playing') {
        if (pad.shieldPressed) this._tryActivateShield();
        if (pad.torpedoPressed) this._tryFireTorpedo();
        if (pad.pausePressed) this.pauseGame();
      } else if (this.mode === 'paused' && pad.pausePressed) {
        this.resumeGame();
      }
    }

    if (this.mode === 'playing') {
      this._updatePlaying(dt, pad.fire);
    }
    this.input.touchDeltaX = 0;
    this.input.touchDeltaY = 0;

    this.renderer.render({
      background: this.background,
      wormhole: this.mode === 'title' ? null : this.wormhole,
      player: this.mode === 'title' ? null : this.player,
      playerDestruction: this.mode === 'title' ? null : this.playerDestruction,
      bossDestruction: this.mode === 'title' ? null : this.bossDestruction,
      enemies: this.enemies,
      boss: this.boss,
      treasureConvoy: this.treasureConvoy,
      combatAsteroids: this.combatAsteroids,
      projectiles: this.projectiles,
      powerUps: this.powerUps,
      particles: this.particles,
      shockwaves: this.shockwaves,
      floatingTexts: this.floatingTexts,
      banner: this.banner,
      combo: { mult: this.comboMult, timer: this.comboTimer, maxTimer: this.comboMaxTimer },
      medalToast: this.medalToast,
      shake: this.shake,
      screenFlash: this.screenFlash,
      screenFlashColor: this.screenFlashColor,
      time: this.time,
    });

    requestAnimationFrame((t) => this._loop(t));
  }

  _updatePlaying(dt, padFire = false) {
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 26);
    if (this.screenFlash > 0) this.screenFlash = Math.max(0, this.screenFlash - dt * 2.2);
    if (this.banner && this.banner.timer > 0) this.banner.timer -= dt;
    if (this.medalToast && this.medalToast.timer > 0) this.medalToast.timer -= dt;
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.comboCount = 0;
        this.comboMult = 1;
      }
    }

    // 1. Player update + slow destruction FX
    const inWormhole = Boolean(this.wormhole);
    this.player.update(dt, this.input, { leftRightOnly: inWormhole });
    if (this.playerDestruction && this.playerDestruction.alive) {
      this.playerDestruction.update(
        dt,
        () => {
          this.shake = 18;
          this.screenFlash = 0.62;
          this.screenFlashColor = 'rgba(180, 245, 255, 0.52)';
          this._spawnExplosion(this.playerDestruction.x, this.playerDestruction.y, '#ffae42', 44, 155);
          this.shockwaves.push(new Shockwave(this.playerDestruction.x, this.playerDestruction.y, 195, '#4be4ff', 0.95));
        },
        (x, y, vx, vy, size, col, life) => {
          this.particles.push(new Particle(x, y, vx, vy, size, col, life));
        }
      );
    }

    // 1b. Quantum Slipstream / Warp Wormhole Asteroid-Dodge Mode (weapons offline!)
    if (inWormhole) {
      this.wormhole.update(dt, this.player, {
        onDodgeScore: (pts) => this._addScore(pts),
        onAsteroidShatter: (ax, ay) => {
          sound.playExplosion('small');
          this._spawnExplosion(ax, ay, '#4be4ff', 22, 65);
          this._addScore(200, ax, ay, '#4be4ff');
          this.shake = Math.max(this.shake, 5);
        },
        onPlayerHit: (ax, ay) => {
          this._spawnExplosion(ax, ay, '#ff9a3c', 26, 72);
          this._damagePlayer();
        },
        onOrbCollect: (ox, oy) => {
          sound.playWarpOrb();
          this.credits += 120;
          this.shockwaves.push(new Shockwave(ox, oy, 58, '#e8fbff', 0.35));
          this._addScore(300, ox, oy, '#ffd86b');
          this.floatingTexts.push(new FloatingText(ox, oy - 22, '+120 CR', '#80f4ff', 12));
        },
        onLifeCollect: (ox, oy) => {
          sound.playPowerUp();
          this.credits += 150;
          this.shockwaves.push(new Shockwave(ox, oy, 84, '#4dff9e', 0.48));
          this.shockwaves.push(new Shockwave(ox, oy, 56, '#ff6699', 0.34));
          this._spawnHitSparks(ox, oy, '#4dff9e', 14);
          if (this.player.lives < 6) {
            this.player.lives += 1;
            this.floatingTexts.push(new FloatingText(ox, oy - 14, '+1 RAUMSCHIFF!', '#4dff9e', 19));
          } else {
            this.player.shieldCooldownTimer = 0;
            this._addScore(1000, ox, oy - 14, '#4dff9e');
            this.floatingTexts.push(new FloatingText(ox, oy - 36, 'MAX SCHIFFE · +1000!', '#ffd86b', 16));
          }
        },
        onNearMiss: (nx, ny) => {
          sound.playHit();
          this.credits += 60;
          this._spawnHitSparks(nx, ny, '#72f4ff', 6);
          this._addScore(150, nx, ny, '#72f4ff');
          this.floatingTexts.push(new FloatingText(nx, ny - 22, 'KNAPP! +60 CR', '#72f4ff', 13));
        },
        onComplete: ({ flawless }) => {
          sound.playWarpEntry();
          this.screenFlash = 0.78;
          this.screenFlashColor = 'rgba(195, 250, 255, 0.72)';
          const bonus = flawless ? 2500 : 1200;
          this.credits += flawless ? 400 : 250;
          this._addScore(bonus, GAME_WIDTH / 2, 420, '#ffd86b');
          if (flawless) {
            this._unlockMedal('slipstream_ace');
            if (this.player.lives < 6) {
              this.player.lives += 1;
              this.floatingTexts.push(new FloatingText(GAME_WIDTH / 2, 385, 'FEHLERFREI! +1 SCHIFF!', '#4dff9e', 20));
            }
          }
          // Open Starfleet Hangar Drydock so player can spend Slipstream Credits!
          this._openHangar();
        },
      });

      for (const pt of this.particles) pt.update(dt);
      for (const sw of this.shockwaves) sw.update(dt);
      for (const ft of this.floatingTexts) ft.update(dt);
      this.particles = this.particles.filter((pt) => pt.life > 0);
      this.shockwaves = this.shockwaves.filter((sw) => sw.life > 0);
      this.floatingTexts = this.floatingTexts.filter((ft) => ft.life > 0);
      this._updateHud();
      return;
    }

    const wantsFire = this.input.fire || padFire || this.autoFire;
    if (this.player.alive && wantsFire && this.player.fireTimer <= 0) {
      this.player.fireTimer = this.player.cfg.fireCooldown;
      this.projectiles.push(...this.player.createPhaserShots());
      const isAutoOnly = this.autoFire && !this.input.fire && !padFire;
      sound.playPhaser(this.player.weaponLevel, isAutoOnly);
    }

    // 2. Formation & Enemies
    const sectorWaves = getWavesForSector(this.sector);
    const def = sectorWaves[this.waveIndex];
    const diff = DIFFICULTY_MODES[this.difficultyId] || DIFFICULTY_MODES.normal;
    this.formTime += dt;
    const formOffsetX = Math.sin(this.formTime * (0.85 + (this.sector - 1) * 0.12)) * 56;
    const formOffsetY = Math.sin(this.formTime * 0.55) * 12;

    if (this.globalEnemyFireTimer > 0) {
      this.globalEnemyFireTimer = Math.max(0, this.globalEnemyFireTimer - dt);
    }

    if (def.type === 'formation') {
      this.diveTimer -= dt;
      const divers = this.enemies.filter((e) => e.alive && e.state === 'diving').length;
      const maxDivers = def.maxDivers + Math.floor((this.sector - 1) * 0.7);
      if (this.diveTimer <= 0 && divers < maxDivers) {
        const candidates = this.enemies.filter((e) => e.alive && e.state === 'formation');
        if (candidates.length > 0) {
          const chosen = candidates[Math.floor(Math.random() * candidates.length)];
          chosen.startDive(this.player.x);
          const baseDive = def.diveInterval * diff.enemyFireRate;
          this.diveTimer = Math.max(0.75, baseDive - (this.sector - 1) * 0.2);
        }
      }

      // Golden Treasure Convoy Event (once during Waves 2-4!)
      if (!this.convoySpawnedThisWave && !this.bossRush) {
        this.convoyTimer -= dt;
        if (this.convoyTimer <= 0 && this.enemies.length >= 2) {
          this.convoySpawnedThisWave = true;
          this.treasureConvoy = new TreasureConvoy(this.sector);
          sound.playConvoyAlert();
          this.floatingTexts.push(new FloatingText(GAME_WIDTH / 2, 128, '★ SCHATZSCHIFF GESICHTET! ★', '#ffd86b', 18));
        }
      }

      // Asteroid-Belt Combat Wave Spawner!
      if (def.asteroidBelt && this.enemies.length > 0) {
        this.asteroidWaveTimer -= dt;
        if (this.asteroidWaveTimer <= 0 && this.combatAsteroids.length < 5) {
          this.asteroidWaveTimer = Math.max(1.15, 2.0 - this.sector * 0.06);
          this.combatAsteroids.push(new CombatAsteroid(this.sector));
        }
      }
    }

    // Update Treasure Convoy
    if (this.treasureConvoy && this.treasureConvoy.alive) {
      this.treasureConvoy.update(dt);
    }

    // Update Combat Asteroids (shootable & dodgeable!)
    for (const ast of this.combatAsteroids) {
      if (!ast.alive) continue;
      ast.update(dt);
      if (this.player.alive) {
        const dist = Math.hypot(ast.x - this.player.x, ast.y - this.player.y);
        const hitR = ast.radius * 0.78 + (this.player.shieldActive ? 50 : this.player.width * 0.30);
        if (dist < hitR) {
          ast.alive = false;
          if (this.player.shieldActive) {
            sound.playExplosion('small');
            this._spawnExplosion(ast.x, ast.y, '#4be4ff', 18, 52);
            this._addScore(150, ast.x, ast.y, '#4be4ff', true);
          } else {
            this._spawnExplosion(ast.x, ast.y, '#ff9a3c', 22, 60);
            this._damagePlayer();
          }
        }
      }
    }
    this.combatAsteroids = this.combatAsteroids.filter((a) => a.alive);

    const activeEnemyShots = () => this.projectiles.reduce((n, pr) => n + (pr.alive && !pr.isPlayer ? 1 : 0), 0);
    const maxEnemyShots = Math.max(
      1,
      Math.round(((def.maxEnemyShots || 5) + (this.sector - 1) * 2) * diff.maxEnemyShotsMult)
    );
    const globalShotPause = Math.max(
      0.22,
      ((def.globalShotCooldown || 0.75) * diff.enemyFireRate) - (this.sector - 1) * 0.08
    );

    const enemyPacing = {
      shotSpeedMult: (def.shotSpeedMult || 1) * diff.enemyShotSpeed,
      diveSpeedMult: (def.diveSpeedMult || 1) * diff.diveSpeedMult,
      fireRateMult: diff.enemyFireRate,
      singleShotOnly: Boolean(def.singleShotOnly && this.sector === 1),
      canFire: () => this.globalEnemyFireTimer <= 0 && activeEnemyShots() < maxEnemyShots,
    };

    const spawnEnemyShot = (proj) => {
      this.projectiles.push(proj);
      this.globalEnemyFireTimer = globalShotPause;
      const kind = proj.kind === 'enemy_beam' ? 'beam' : proj.kind === 'enemy_orb' ? 'orb' : 'plasma';
      sound.playEnemyShot(kind);
    };

    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      enemy.update(dt, formOffsetX, formOffsetY, this.sector, this.player.x, spawnEnemyShot, enemyPacing);

      // Enemy colliding with player
      if (this.player.alive) {
        const dist = Math.hypot(enemy.x - this.player.x, enemy.y - this.player.y);
        const hitDist = (enemy.width * 0.35) + (this.player.shieldActive ? 54 : this.player.width * 0.32);
        if (dist < hitDist) {
          if (this.player.shieldActive) {
            enemy.alive = false;
            this._registerKill();
            sound.playExplosion('small');
            this._spawnExplosion(enemy.x, enemy.y, '#4be4ff', 22, 55);
            this._addScore(enemy.cfg.score, enemy.x, enemy.y, '#4dff9e', true);
            this.player.addTorpedoCharge(12);
          } else {
            this._damagePlayer();
            enemy.takeDamage(3);
            if (!enemy.alive) {
              this._spawnExplosion(enemy.x, enemy.y, enemy.cfg.shotColor, 20, 48);
            }
          }
        }
      }
    }

    // 3. Boss Mothership update (slow ~9.7s epic descent + serpentine battalions + Round 3+ Superlaser!)
    if (this.boss && this.boss.alive) {
      this.boss.update(
        dt,
        this.player.x,
        spawnEnemyShot,
        (sx, sy, originX, dir, type) => {
          if (this.enemies.filter((e) => e.alive).length < 10) {
            const mini = new Enemy(type, originX, sy, this.sector, 0.45);
            mini.width = Math.round(mini.width * 0.62);
            mini.height = Math.round(mini.height * 0.62);
            mini.hp = 1;
            mini.maxHp = 1;
            mini.regenShield = 0;
            mini.x = sx;
            mini.y = sy;
            mini.state = 'snake';
            mini.isSnakeMini = true;
            mini.snakeTime = 0;
            mini.snakeOriginX = originX;
            mini.snakeDir = dir;
            mini.snakeAmp = 175;
            mini.snakeSpeedY = 165 + (this.sector - 1) * 14;
            mini.fireTimer = 1.1 + Math.random() * 1.4;
            this.enemies.push(mini);
          }
        },
        (rx, ry, col, cnt) => this._spawnExplosion(rx, ry, col, cnt, 70),
        () => {
          sound.setMusicMode('boss');
          this.shake = 7;
          this.floatingTexts.push(new FloatingText(this.boss.x, this.boss.y + 165, 'PHASE 1: SCHILDE DURCHBRECHEN!', '#4be4ff', 17));
        },
        {
          onCharge: () => {
            sound.playSuperlaserCharge();
            this.floatingTexts.push(new FloatingText(this.boss.x, this.boss.y + 165, '⚠ SUPERLASER LÄDT! AUSWEICHEN!', '#ff5e6c', 18));
          },
          onFire: () => {
            sound.playSuperlaserFire();
            this.shake = Math.max(this.shake, 12);
          },
          onSurvived: () => {
            this._unlockMedal('superlaser_dodger');
          },
        }
      );

      // Boss Superlaser Beam Collision Check
      if (
        this.boss.hasSuperlaser &&
        this.boss.superlaser.state === 'firing' &&
        this.player.alive &&
        this.player.y > this.boss.y + 68 &&
        Math.abs(this.player.x - this.boss.x) < this.boss.superlaser.width * 0.5 + this.player.width * 0.24
      ) {
        if (this.player.shieldActive) {
          sound.playShieldDeflect();
          this._spawnHitSparks(this.player.x, this.player.y - 24, '#4be4ff', 4);
        } else {
          this.boss.superlaser.hitPlayer = true;
          this._damagePlayer();
        }
      }
    }

    // 3b. Cinematic 4.2s Boss Mothership Breakup FX!
    if (this.bossDestruction && this.bossDestruction.alive) {
      this.bossDestruction.update(dt, {
        onDeckBlast: (bx, by, col, rad) => {
          this._spawnExplosion(bx, by, col, 18, rad);
          this.shake = Math.max(this.shake, 6);
        },
        onBreakup: (bx, by, col) => {
          this.shake = 22;
          this.screenFlash = 0.82;
          this.screenFlashColor = 'rgba(255, 224, 130, 0.65)';
          this._spawnExplosion(bx, by, col, 85, 260);
          this.shockwaves.push(new Shockwave(bx, by, 310, '#ffffff', 0.95));
          this.floatingTexts.push(new FloatingText(bx, by - 50, 'MUTTERSCHIFF ZERSTÖRT!', '#ffd86b', 24));
        },
        spawnSpark: (x, y, vx, vy, size, col, life) => {
          this.particles.push(new Particle(x, y, vx, vy, size, col, life));
        },
      });
    }

    // 4. Projectiles & Collisions
    for (const p of this.projectiles) {
      if (!p.alive) continue;
      p.update(dt, this.enemies, this.boss);
      if (!p.alive) continue;

      if (p.isPlayer) {
        this._checkPlayerProjectileHits(p);
      } else if (this.player.alive) {
        // Wingman Escort Shuttles can intercept enemy fire!
        let interceptedByWingman = false;
        for (const w of this.player.wingmen) {
          if (w.alive && Math.hypot(p.x - w.x, p.y - w.y) < 20 + p.radius) {
            p.alive = false;
            w.alive = false;
            interceptedByWingman = true;
            sound.playExplosion('small');
            this._spawnExplosion(w.x, w.y, '#c47bff', 16, 40);
            this.floatingTexts.push(new FloatingText(w.x, w.y - 16, 'SHUTTLE ABGEFANGEN!', '#c47bff', 12));
            break;
          }
        }
        if (interceptedByWingman) continue;

        const dist = Math.hypot(p.x - this.player.x, p.y - this.player.y);
        if (this.player.shieldActive && dist < 56) {
          p.alive = false;
          sound.playShieldDeflect();
          this._spawnHitSparks(p.x, p.y, '#4be4ff', 8);
          this._addScore(25);
          this.player.addTorpedoCharge(4);
        } else if (dist < this.player.width * 0.30 + p.radius) {
          p.alive = false;
          this._damagePlayer();
        }
      }
    }

    // 5. Power-ups
    for (const pu of this.powerUps) {
      if (!pu.alive) continue;
      pu.update(dt);
      if (this.player.alive && Math.hypot(pu.x - this.player.x, pu.y - this.player.y) < 42) {
        pu.alive = false;
        sound.playPowerUp();
        this._applyPowerUp(pu);
      }
    }

    // 6. Cleanup & FX updates
    for (const pt of this.particles) pt.update(dt);
    for (const sw of this.shockwaves) sw.update(dt);
    for (const ft of this.floatingTexts) ft.update(dt);

    this.enemies = this.enemies.filter((e) => e.alive);
    this.projectiles = this.projectiles.filter((p) => p.alive);
    this.powerUps = this.powerUps.filter((pu) => pu.alive);
    this.particles = this.particles.filter((pt) => pt.life > 0);
    this.shockwaves = this.shockwaves.filter((sw) => sw.life > 0);
    this.floatingTexts = this.floatingTexts.filter((ft) => ft.life > 0);

    // 7. Wave completion check (Campaign 12 Sectors OR Boss-Rush!)
    const waveCleared = this.bossRush
      ? (!this.boss || !this.boss.alive)
      : def.type === 'boss'
        ? (!this.boss || !this.boss.alive)
        : this.enemies.length === 0;

    if (waveCleared && this.player.lives > 0) {
      if (this.nextWaveTimer <= 0) {
        this.nextWaveTimer = 1.95;
      } else {
        this.nextWaveTimer -= dt;
        if (this.nextWaveTimer <= 0) {
          if (this.bossRush) {
            this.bossRushIndex += 1;
            if (this.bossRushIndex >= BOSS_ROSTER.length) {
              this._addScore(15000, GAME_WIDTH / 2, 380, '#ffd86b');
              this._unlockMedal('boss_rush_hero');
              this._triggerGameOver(true);
              return;
            }
            // Brief tactical recharge between Boss-Rush fights!
            this.player.shieldCooldownTimer = 0;
            this.player.addTorpedoCharge(50);
            if ((this.bossRushIndex === 3 || this.bossRushIndex === 6) && this.player.lives < 6) {
              this.player.lives += 1;
              this.floatingTexts.push(new FloatingText(GAME_WIDTH / 2, 420, '+1 BONUS-SCHIFF!', '#4dff9e', 18));
            }
            this._startBossRushStage();
            return;
          }

          this.waveIndex += 1;
          if (this.waveIndex >= sectorWaves.length) {
            if (this.sector === TOTAL_CAMPAIGN_SECTORS) {
              this._unlockMedal('sector_12_clear');
            }
            if (this.sector % SECTORS_PER_ROUND === 0) {
              this.startWormhole();
              return;
            }
            this.waveIndex = 0;
            this.sector += 1;
          }
          this._startWave();
        }
      }
    }

    this._updateHud();
  }

  _checkPlayerProjectileHits(p) {
    // 0a. Golden Treasure Convoy check!
    if (this.treasureConvoy && this.treasureConvoy.alive) {
      const c = this.treasureConvoy;
      if (Math.abs(p.x - c.x) < c.width * 0.52 + p.radius && Math.abs(p.y - c.y) < c.height * 0.55 + p.radius) {
        p.alive = false;
        const res = c.takeDamage(p.damage);
        if (res === 'killed') {
          this._registerKill();
          this.credits += 150;
          sound.playExplosion('medium');
          this._spawnExplosion(c.x, c.y, '#ffd86b', 42, 95);
          this.shake = Math.max(this.shake, 8);
          this._addScore(c.score, c.x, c.y, '#ffd86b', true);
          this.floatingTexts.push(new FloatingText(c.x, c.y - 26, 'SCHATZSCHIFF ZERSTÖRT! +150 CR', '#ffd86b', 16));
          this._unlockMedal('treasure_hunter');
          // Guaranteed twin rare power-ups!
          this.powerUps.push(new PowerUp(c.x - 26, c.y, POWERUP_TYPES.wingman));
          this.powerUps.push(new PowerUp(c.x + 26, c.y, this.player.weaponLevel < 4 ? POWERUP_TYPES.phaser : POWERUP_TYPES.torpedo));
        } else {
          sound.playHit();
          this._spawnHitSparks(p.x, p.y, '#ffd86b', 7);
        }
        return;
      }
    }

    // 0b. Combat Asteroids check (Asteroid-Belt waves!)
    for (const ast of this.combatAsteroids) {
      if (!ast.alive) continue;
      if (Math.hypot(p.x - ast.x, p.y - ast.y) < ast.radius + p.radius) {
        p.alive = false;
        const res = ast.takeDamage(p.damage);
        if (res === 'killed') {
          sound.playExplosion('small');
          this._spawnExplosion(ast.x, ast.y, '#72f4ff', 18, 48);
          this._addScore(120, ast.x, ast.y, '#72f4ff', true);
          this.player.addTorpedoCharge(5);
        } else {
          sound.playHit();
          this._spawnHitSparks(p.x, p.y, '#d8d0c4', 5);
        }
        return;
      }
    }

    // Check regular enemies first
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (
        Math.abs(p.x - e.x) < e.width * 0.44 + p.radius &&
        Math.abs(p.y - e.y) < e.height * 0.44 + p.radius
      ) {
        p.alive = false;
        const res = e.takeDamage(p.damage);
        if (res === 'killed') {
          this._registerKill();
          sound.playExplosion(e.maxHp >= 8 ? 'medium' : 'small');
          this._spawnExplosion(e.x, e.y, e.cfg.shotColor, e.maxHp >= 8 ? 30 : 20, e.maxHp >= 8 ? 64 : 46);
          this.shake = Math.max(this.shake, e.maxHp >= 8 ? 6 : 2.5);
          this._addScore(e.cfg.score * Math.min(4, this.sector), e.x, e.y, '#9ff5ff', true);
          this.player.addTorpedoCharge(e.maxHp >= 8 ? 16 : 9);
          this._maybeDropPowerUp(e.x, e.y, e.cfg.dropChance);
        } else if (res === 'shield') {
          sound.playShieldDeflect();
          this._spawnHitSparks(p.x, p.y, '#ff78d2', 7);
        } else {
          sound.playHit();
          this._spawnHitSparks(p.x, p.y, p.color, 6);
        }
        return;
      }
    }

    // Check Phoenix Dreadnought Boss — Strict 3-Phase Battle!
    // Phase 1: ALL blue conveyor shields & orange armor blocks must be destroyed first
    // Phase 2: ALL 4 wing turrets (Bordkanonen) must be destroyed next
    // Phase 3: ONLY NOW do the Mothership Corpus & Golden Reactor Core take damage!
    if (!this.boss || !this.boss.alive || this.boss.dying) return;
    const boss = this.boss;

    // During slow epic entrance, energy shield deflects early fire cleanly
    if (boss.entering) {
      if (
        Math.abs(p.x - boss.x) < boss.width * 0.45 &&
        Math.abs(p.y - boss.y) < boss.height * 0.55
      ) {
        p.alive = false;
        sound.playShieldDeflect();
        this._spawnHitSparks(p.x, p.y, '#4be4ff', 5);
      }
      return;
    }

    // 1. Blue Conveyor Shield Belt (Phase 1 target — Phasers & Torpedoes both damage it)
    for (const seg of boss.beltSegments) {
      if (!seg.alive) continue;
      const rect = boss.getBeltSegmentWorldRect(seg);
      if (
        Math.abs(p.x - rect.x) < rect.w / 2 + p.radius &&
        Math.abs(p.y - rect.y) < rect.h / 2 + p.radius
      ) {
        p.alive = false;
        seg.hp -= p.damage;
        seg.flash = 1;
        if (seg.hp <= 0) {
          seg.alive = false;
          sound.playExplosion('small');
          this._spawnExplosion(rect.x, rect.y, '#4be4ff', 14, 34);
          this._addScore(150, rect.x, rect.y, '#4be4ff');
          this._checkBossPhaseAdvance(boss);
        } else {
          sound.playShieldDeflect();
          this._spawnHitSparks(p.x, p.y, '#4be4ff', 6);
        }
        return;
      }
    }

    // 2. Orange Lower Hull Armor Barrier (Phase 1 target)
    for (const blk of boss.armorBlocks) {
      if (!blk.alive) continue;
      const bx = boss.x + blk.ox;
      const by = boss.y + blk.oy;
      if (
        Math.abs(p.x - bx) < blk.w / 2 + p.radius &&
        Math.abs(p.y - by) < blk.h / 2 + p.radius
      ) {
        p.alive = false;
        blk.hp -= p.damage;
        blk.flash = 1;
        if (blk.hp <= 0) {
          blk.alive = false;
          sound.playExplosion('small');
          this._spawnExplosion(bx, by, '#ff9a3c', 16, 38);
          this._addScore(200, bx, by, '#ffae42');
          this._checkBossPhaseAdvance(boss);
        } else {
          sound.playHit();
          this._spawnHitSparks(p.x, p.y, '#ffae42', 6);
        }
        return;
      }
    }

    // 3. Wing Turrets / Bordkanonen (vulnerable ONLY in Phase 2 once all shields are gone!)
    for (const t of boss.turrets) {
      if (!t.alive) continue;
      const tx = boss.x + t.ox;
      const ty = boss.y + t.oy;
      if (Math.hypot(p.x - tx, p.y - ty) < 34 + p.radius) {
        p.alive = false;
        if (boss.phase < 2) {
          sound.playShieldDeflect();
          this._spawnHitSparks(p.x, p.y, '#4be4ff', 6);
          return;
        }
        t.hp -= p.damage;
        t.flash = 1;
        if (t.hp <= 0) {
          t.alive = false;
          sound.playExplosion('medium');
          this._spawnExplosion(tx, ty, '#ff5e6c', 28, 60);
          this.shake = Math.max(this.shake, 7);
          this._addScore(500 * this.sector, tx, ty, '#ffd86b');
          this.player.addTorpedoCharge(26);
          this._checkBossPhaseAdvance(boss);
        } else {
          sound.playHit();
          this._spawnHitSparks(p.x, p.y, '#ff6b57', 7);
        }
        return;
      }
    }

    // 4. Central Golden Reactor Core & Exposed Corpus (vulnerable ONLY in Phase 3!)
    // CRITICAL FIX: In Phase 2, NEVER let the hull shield box intercept upward shots
    // heading straight toward a living turret above the lower hull edge (e.g. Solaris Overlord)!
    const headingToTurret =
      boss.phase === 2 &&
      boss.turrets.some(
        (t) => t.alive && Math.abs(p.x - (boss.x + t.ox)) <= 44 && p.y > boss.y + t.oy - 12
      );
    if (headingToTurret) return;

    const coreDist = Math.hypot(p.x - boss.x, p.y - (boss.y + 8));
    if (coreDist < boss.coreRadius + p.radius) {
      p.alive = false;
      if (boss.phase < 3) {
        sound.playShieldDeflect();
        this._spawnHitSparks(p.x, p.y, '#4be4ff', 6);
        return;
      }
      this._damageBossCore(boss, p.damage * 1.35, p.x, p.y, true);
      return;
    }

    if (
      Math.abs(p.x - boss.x) < boss.width * 0.45 &&
      Math.abs(p.y - boss.y) < boss.height * 0.38
    ) {
      p.alive = false;
      if (boss.phase < 3) {
        sound.playShieldDeflect();
        this._spawnHitSparks(p.x, p.y, '#4be4ff', 5);
        return;
      }
      this._damageBossCore(boss, p.damage * 0.85, p.x, p.y, false);
    }
  }

  _checkBossPhaseAdvance(boss) {
    const newPhase = boss.refreshPhase();
    if (newPhase === 2) {
      sound.playPhaseUnlock();
      this.shake = Math.max(this.shake, 9);
      this.shockwaves.push(new Shockwave(boss.x, boss.y + 90, 210, '#ff5e6c', 0.6));
      this.floatingTexts.push(new FloatingText(boss.x, boss.y + 145, 'PHASE 2: BORDKANONEN ZERSTÖREN!', '#ff6b57', 18));
    } else if (newPhase === 3) {
      sound.playPhaseUnlock();
      this.shake = Math.max(this.shake, 11);
      this.shockwaves.push(new Shockwave(boss.x, boss.y + 8, 240, '#ffd86b', 0.72));
      this.floatingTexts.push(new FloatingText(boss.x, boss.y + 135, 'PHASE 3: KORPUS & KERN OFFEN!', '#ffd86b', 19));
    }
  }

  _damageBossCore(boss, amount, hitX, hitY, isCritical) {
    boss.coreHp -= amount;
    boss.coreHitFlash = isCritical ? 1.0 : 0.6;
    sound.playHit();
    this._spawnHitSparks(hitX, hitY, isCritical ? '#ffd86b' : '#ff9a3c', isCritical ? 10 : 6);
    this.player.addTorpedoCharge(isCritical ? 3.5 : 2.0);

    if (boss.coreHp <= 0) {
      boss.coreHp = 0;
      boss.dying = true;
      boss.deathTimer = 4.35;
      this.bossDestruction = new BossDestructionFX(boss.x, boss.y, boss.cfg);
      this.enemies = []; // clear escorts
      this.projectiles = this.projectiles.filter((pr) => pr.isPlayer);
      sound.playExplosion('boss');
      this.shake = 10;
      this.credits += 150;
      this._addScore(boss.cfg.score * Math.min(4, this.sector), boss.x, boss.y, '#ffd86b');
      this.floatingTexts.push(new FloatingText(boss.x, boss.y - 45, 'KERNKRITISCH! +150 CR', '#ffae42', 20));
      this._unlockMedal('first_boss');
      if (boss.cfg.id === 'boss_hegemony_dreadnought') this._unlockMedal('hegemony_slayer');
    }
  }

  _applyPowerUp(pu) {
    const type = pu.cfg.id;
    if (type === 'phaser') {
      if (this.player.weaponLevel < 4) {
        this.player.weaponLevel += 1;
        this.floatingTexts.push(new FloatingText(this.player.x, this.player.y - 46, `PHASER STUFE ${this.player.weaponLevel}!`, '#4be4ff', 16));
      } else {
        this._addScore(500, this.player.x, this.player.y - 46, '#ffd86b');
      }
    } else if (type === 'shield') {
      this.player.shieldCooldownTimer = 0;
      this.player.activateShield();
      this.floatingTexts.push(new FloatingText(this.player.x, this.player.y - 46, 'SCHILD AKTIV!', '#4dff9e', 16));
    } else if (type === 'torpedo') {
      this.player.addTorpedoCharge(55);
      this.floatingTexts.push(new FloatingText(this.player.x, this.player.y - 46, '+PHOTON-ENERGIE!', '#ffae42', 16));
    } else if (type === 'wingman') {
      this.player.activateWingmen(20);
      this.floatingTexts.push(new FloatingText(this.player.x, this.player.y - 46, 'FLÜGELMANN-SHUTTLES!', '#c47bff', 16));
    } else if (type === 'life') {
      this.player.lives = Math.min(6, this.player.lives + 1);
      this.floatingTexts.push(new FloatingText(this.player.x, this.player.y - 46, '+1 RAUMSCHIFF!', '#ff6685', 16));
    }
  }

  _updateStaticHud() {
    const hsStr = String(this.highscore).padStart(6, '0');
    this.elHighscore.textContent = hsStr;
    if (this.elSplashHighscore) this.elSplashHighscore.textContent = hsStr;
    if (this.elMenuHighscore) this.elMenuHighscore.textContent = hsStr;
    this.btnMute.classList.toggle('active', !sound.muted);
  }

  _updateHud() {
    this.elScore.textContent = String(this.score).padStart(6, '0');
    this.elHighscore.textContent = String(this.highscore).padStart(6, '0');
    this.elWave.textContent = this.wormhole
      ? 'WARP'
      : this.bossRush
        ? `BR ${this.bossRushIndex + 1}/${BOSS_ROSTER.length}`
        : `${this.sector} – ${this.waveIndex + 1}`;

    if (!this.player) return;

    // Lives icons
    const targetLives = Math.max(0, this.player.lives);
    if (this.elLives.childElementCount !== targetLives) {
      this.elLives.innerHTML = '';
      for (let i = 0; i < targetLives; i++) {
        const icon = document.createElement('img');
        icon.src = this.player.cfg.sprite;
        icon.className = 'life-icon';
        icon.alt = 'Leben';
        this.elLives.appendChild(icon);
      }
    }

    // Shield bar
    const sRatio = this.player.shieldChargeRatio;
    this.elShieldBar.style.width = `${Math.round(sRatio * 100)}%`;
    this.elShieldBar.classList.toggle('active-pulse', this.player.shieldActive);
    this.elShieldStatus.textContent = this.player.shieldActive
      ? 'AKTIV'
      : this.player.canUseShield
        ? 'BEREIT'
        : `${Math.ceil(this.player.shieldCooldownTimer)}s`;

    // Weapon pips (only update DOM when level changes)
    if (this._lastWeaponLevel !== this.player.weaponLevel) {
      this._lastWeaponLevel = this.player.weaponLevel;
      this.elWeaponPips.innerHTML = '';
      for (let i = 1; i <= 4; i++) {
        const pip = document.createElement('div');
        pip.className = `weapon-pip ${i <= this.player.weaponLevel ? 'lit' : ''}`;
        this.elWeaponPips.appendChild(pip);
      }
    }

    // Torpedo bar + floating action button states
    const tPct = Math.round(this.player.torpedoCharge);
    this.elTorpedoBar.style.width = `${tPct}%`;
    this.elTorpedoStatus.textContent = tPct >= 100 ? 'BEREIT [F]' : `${tPct}%`;

    this.btnTouchShield.classList.toggle('ready', this.player.canUseShield);
    this.btnTouchShield.classList.toggle('active-now', this.player.shieldActive);
    this.btnTouchTorpedo.classList.toggle('ready', tPct >= 100);

    // Slipstream Wormhole progress HUD OR Boss HUD
    if (this.wormhole) {
      const rem = Math.ceil(this.wormhole.remainingSeconds);
      this.elBossCoreBar.classList.remove('phase-2');
      this.elBossCoreBar.classList.add('phase-1');
      this.elBossCoreBar.style.width = `${Math.round((1 - this.wormhole.progress) * 100)}%`;
      if (this.elBossBadge) this.elBossBadge.textContent = 'QUANTUM-SLIPSTREAM // NUR AUSWEICHEN';
      if (this.elBossName) this.elBossName.textContent = `WURMLOCH · NOCH ${rem}s`;
    } else if (this.boss && this.boss.alive) {
      const b = this.boss;
      this.elBossCoreBar.classList.remove('phase-1', 'phase-2');
      if (b.entering) {
        this.elBossCoreBar.style.width = '100%';
        this.elBossCoreBar.classList.add('phase-1');
        if (this.elBossBadge) this.elBossBadge.textContent = 'ANFLUG // MUTTERSCHIFF';
        if (this.elBossName) this.elBossName.textContent = b.cfg.name;
      } else if (b.phase === 1) {
        const rem = b.shieldsRemaining;
        const tot = b.totalShieldsCount;
        this.elBossCoreBar.style.width = `${(rem / Math.max(1, tot)) * 100}%`;
        this.elBossCoreBar.classList.add('phase-1');
        if (this.elBossBadge) this.elBossBadge.textContent = `PHASE 1 // SCHILDE (${rem}/${tot})`;
        if (this.elBossName) this.elBossName.textContent = b.cfg.name;
      } else if (b.phase === 2) {
        const remT = b.turretsRemaining;
        const totT = b.turrets.length;
        const hpSum = b.turrets.reduce((s, t) => s + (t.alive ? t.hp : 0), 0);
        const hpMax = b.turrets.reduce((s, t) => s + t.maxHp, 0);
        this.elBossCoreBar.style.width = `${(hpSum / Math.max(1, hpMax)) * 100}%`;
        this.elBossCoreBar.classList.add('phase-2');
        if (this.elBossBadge) this.elBossBadge.textContent = `PHASE 2 // BORDKANONEN (${remT}/${totT})`;
        if (this.elBossName) this.elBossName.textContent = b.cfg.name;
      } else {
        const pct = Math.max(0, (b.coreHp / b.maxCoreHp) * 100);
        this.elBossCoreBar.style.width = `${pct}%`;
        if (this.elBossBadge) this.elBossBadge.textContent = 'PHASE 3 // KORPUS & KERN OFFEN';
        if (this.elBossName) this.elBossName.textContent = `${b.cfg.name} · ${Math.ceil(pct)}%`;
      }
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__phoenixGame = new PhoenixStarfleetGame();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => { });
  }
});
