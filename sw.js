const CACHE_NAME = 'phoenix-starfleet-v4.4';
const PRECACHE_URLS = [
  './',
  './index.html',
  './style.css?v=4.4',
  './manifest.json',
  './src/main.js?v=4.4',
  './src/config.js?v=4.4',
  './src/assets.js?v=4.4',
  './src/audio.js?v=4.4',
  './src/background.js?v=4.4',
  './src/planets.js?v=4.4',
  './src/wormhole.js?v=4.4',
  './src/medals.js?v=4.4',
  './src/entities.js?v=4.4',
  './src/renderer.js?v=4.4',
  './src/gamepad.js?v=4.4',
  './assets/icon-512.png',
  './assets/apple-touch-icon.png',
  './assets/splash_keyart.jpg',
  './assets/phoenix_logo.png',
  './assets/audio/starfleet_theme.mp3',
  './assets/audio/boss_theme.mp3',
  './assets/audio/slipstream_theme.mp3',
  './assets/ships/player_vanguard_cruiser.png',
  './assets/ships/player_aegis_escort.png?v=2.1',
  './assets/ships/player_nova_interceptor.png?v=2.1',
  './assets/ships/player_odyssey_explorer.png',
  './assets/ships/player_valiant_cruiser.png',
  './assets/ships/player_titan_brawler.png',
  './assets/ships/enemy_emerald_raptor.png',
  './assets/ships/enemy_verdant_warbird.png',
  './assets/ships/enemy_emerald_phoenix.png',
  './assets/ships/enemy_crimson_falcon.png',
  './assets/ships/enemy_iron_warhawk.png',
  './assets/ships/enemy_rust_predator.png',
  './assets/ships/enemy_obsidian_monolith.png',
  './assets/ships/enemy_gilded_crescent.png',
  './assets/ships/enemy_jade_sovereign.png',
  './assets/ships/enemy_starhawk_raider.png',
  './assets/ships/enemy_horizon_disc.png',
  './assets/ships/enemy_bastion_fortress.png',
  './assets/ships/enemy_ochre_scorpion.png',
  './assets/ships/enemy_solar_mantis.png',
  './assets/ships/enemy_solaris_scout.png',
  './assets/ships/enemy_solaris_gunship.png',
  './assets/ships/enemy_solaris_scarab.png',
  './assets/ships/enemy_solaris_behemoth.png',
  './assets/ships/enemy_imperial_dart.png',
  './assets/ships/enemy_imperial_striker.png',
  './assets/ships/enemy_imperial_bomber.png',
  './assets/ships/enemy_imperial_frigate.png',
  './assets/ships/enemy_imperial_valkyrie.png',
  './assets/ships/enemy_imperial_archon.png',
  './assets/ships/enemy_nexus_drone.png',
  './assets/ships/enemy_nexus_enforcer.png',
  './assets/ships/enemy_nexus_cube.png',
  './assets/ships/enemy_nexus_sphere.png',
  './assets/ships/enemy_void_stinger.png',
  './assets/ships/enemy_void_reaper.png',
  './assets/ships/enemy_void_crescent.png',
  './assets/ships/enemy_void_hydra.png',
  './assets/ships/enemy_bronze_leviathan.png',
  './assets/ships/enemy_void_kraken.png',
  './assets/ships/enemy_hegemony_fighter.png',
  './assets/ships/enemy_hegemony_interceptor.png',
  './assets/ships/enemy_hegemony_bomber.png',
  './assets/ships/enemy_hegemony_vanguard.png',
  './assets/ships/enemy_hegemony_shuttle.png',
  './assets/ships/enemy_hegemony_striker.png',
  './assets/ships/enemy_hegemony_gunship.png',
  './assets/ships/enemy_hegemony_frigate.png',
  './assets/ships/boss_phoenix_dreadnought.png',
  './assets/ships/boss_solaris_overlord.png',
  './assets/ships/boss_imperial_warbird.png',
  './assets/ships/boss_nexus_collective.png',
  './assets/ships/boss_nexus_citadel.png',
  './assets/ships/boss_void_leviathan.png',
  './assets/ships/boss_hegemony_dreadnought.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
