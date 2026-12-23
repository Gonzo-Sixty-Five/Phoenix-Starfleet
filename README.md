# PHOENIX: STARFLEET HD v3.5

Retina-HD-Arcade-Shoot-'em-Up inspiriert vom 1980er-Klassiker *Phoenix* – mit 55 handgefertigten HD-Raumschiffen (6 Spieler-Klassen, 42 Gegner-Klassen, 7 einzigartige Mutterschiffe), Top-Down-HD-Quantum-Slipstream-Level, realistischen 3D-Planeten, eigenem Orchester-Soundtrack sowie Vollbild-PWA-Unterstützung für **iPhone & iPad** (Touch-Steuerung, Bluetooth-Controller & Offline-Cache).

## Online spielen (GitHub Pages)

- **Direkt im Browser / iPhone Safari:** https://gonzo-sixty-five.github.io/Phoenix-Starfleet/
- **Als iPhone-App installieren:** Link in **Safari** öffnen → **Teilen-Symbol** → **„Zum Home-Bildschirm“** antippen.

## Lokal starten

```bash
python3 -m http.server 8765
```

Danach im Browser `http://localhost:8765/` öffnen.

## Steuerung

- **iPhone / iPad (Touch):** Finger beliebig über das Spielfeld ziehen (1:1-Relativsteuerung, damit der Finger das Schiff nicht verdeckt), **Doppeltipp** oder **SCHILD**-Button für Deflektorschild, **PHOTON**-Button für Photon-Salve.
- **Bluetooth-Controller (PS5 DualSense, Xbox, Backbone, MFi):** Linker Stick / D-Pad = Steuern, **B / Kreis / L1** = Schild, **X / Quadrat / R1** = Photon-Salve, **Start / Options** = Pause.
- **Tastatur:** `←/→` oder `A/D` (und `↑/↓` / `W/S`) = Steuern, `Shift` / `E` = Deflektorschild, `F` = Photon-Salve, `Space` = Phaser (`Q` schaltet Auto-Feuer um), `P` = Pause, `M` = Ton.
