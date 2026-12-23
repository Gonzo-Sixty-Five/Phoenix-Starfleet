// Standard HTML5 Gamepad API manager (supports PlayStation, Xbox, Backbone, MFi, 8BitDo on iOS/iPadOS/macOS)
export class GamepadManager {
  constructor() {
    this.connected = false;
    this.prevButtons = {};
    window.addEventListener('gamepadconnected', () => {
      this.connected = true;
    });
    window.addEventListener('gamepaddisconnected', () => {
      this.connected = this._findActivePad() !== null;
    });
  }

  _findActivePad() {
    if (!navigator.getGamepads) return null;
    const pads = navigator.getGamepads();
    for (const p of pads) {
      if (p && p.connected) return p;
    }
    return null;
  }

  poll() {
    const pad = this._findActivePad();
    this.connected = Boolean(pad);
    if (!pad) {
      this.prevButtons = {};
      return {
        connected: false,
        ax: 0,
        ay: 0,
        fire: false,
        shieldPressed: false,
        torpedoPressed: false,
        pausePressed: false,
        startPressed: false,
      };
    }

    const btn = (idx) => Boolean(pad.buttons[idx] && pad.buttons[idx].pressed);
    const justPressed = (key, down) => {
      const was = Boolean(this.prevButtons[key]);
      this.prevButtons[key] = down;
      return down && !was;
    };

    // Analog stick + D-pad
    let ax = pad.axes[0] || 0;
    let ay = pad.axes[1] || 0;
    if (Math.abs(ax) < 0.16) ax = 0;
    if (Math.abs(ay) < 0.16) ay = 0;

    if (btn(14)) ax = -1; // D-pad left
    if (btn(15)) ax = 1;  // D-pad right
    if (btn(12)) ay = -1; // D-pad up
    if (btn(13)) ay = 1;  // D-pad down

    const fire = btn(0) || btn(7); // A/Cross or R2
    const shieldDown = btn(1) || btn(4) || btn(6); // B/Circle or L1/L2
    const torpedoDown = btn(2) || btn(5); // X/Square or R1
    const pauseDown = btn(9); // Start/Options
    const confirmDown = btn(0) || btn(9);

    return {
      connected: true,
      ax: Math.max(-1, Math.min(1, ax)),
      ay: Math.max(-1, Math.min(1, ay)),
      fire,
      shieldPressed: justPressed('shield', shieldDown),
      torpedoPressed: justPressed('torpedo', torpedoDown),
      pausePressed: justPressed('pause', pauseDown),
      startPressed: justPressed('start', confirmDown),
    };
  }
}
