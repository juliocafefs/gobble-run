// All sound is synthesised with WebAudio oscillators and noise: no audio files,
// nothing to load. The context is created lazily on the first user gesture, and
// every effect is a short scheduled blip, warble or thud shaped by hand.

export function createAudio() {
  let context = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return true;
    }
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return false;
    context = new Ctor();
    master = context.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(context.destination);
    return true;
  }

  /** One oscillator note with an exponential decay envelope. */
  function tone({ freq = 440, end = null, type = 'sine', at = 0, dur = 0.15, vol = 0.5, curve = 0.001 }) {
    if (!ensure()) return;
    const t0 = context.currentTime + at;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (end !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(30, end), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(curve, t0 + dur);
    osc.connect(gain).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  /** A burst of filtered noise, for thuds and wing rustle. */
  function noise({ at = 0, dur = 0.12, vol = 0.4, freq = 800 }) {
    if (!ensure()) return;
    const t0 = context.currentTime + at;
    const length = Math.max(1, Math.floor(context.sampleRate * dur));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const gain = context.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    source.connect(filter).connect(gain).connect(master);
    source.start(t0);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    isMuted() {
      return muted;
    },
    /** The turkey's two-syllable gobble: a fast warbling chirp, twice. */
    gobble() {
      for (let syllable = 0; syllable < 2; syllable += 1) {
        const base = syllable * 0.16;
        for (let i = 0; i < 5; i += 1) {
          tone({ freq: 620 + Math.sin(i * 2.4) * 190, type: 'square', at: base + i * 0.028, dur: 0.045, vol: 0.16 });
        }
      }
    },
    jump() {
      tone({ freq: 340, end: 660, type: 'sine', dur: 0.13, vol: 0.3 });
    },
    flap() {
      noise({ dur: 0.14, vol: 0.25, freq: 1400 });
      tone({ freq: 520, end: 760, type: 'triangle', dur: 0.1, vol: 0.18 });
    },
    duck() {
      tone({ freq: 300, end: 170, type: 'sine', dur: 0.09, vol: 0.2 });
    },
    corn() {
      tone({ freq: 880, type: 'sine', dur: 0.07, vol: 0.32 });
      tone({ freq: 1318, type: 'sine', at: 0.055, dur: 0.1, vol: 0.3 });
    },
    golden() {
      [784, 988, 1175, 1568].forEach((freq, i) => tone({ freq, type: 'triangle', at: i * 0.06, dur: 0.12, vol: 0.3 }));
    },
    pie() {
      [523, 659, 784].forEach((freq, i) => tone({ freq, type: 'sine', at: i * 0.07, dur: 0.14, vol: 0.32 }));
    },
    thud() {
      noise({ dur: 0.18, vol: 0.5, freq: 420 });
      tone({ freq: 130, end: 55, type: 'sine', dur: 0.2, vol: 0.5 });
    },
    caught() {
      tone({ freq: 392, type: 'triangle', dur: 0.16, vol: 0.3 });
      tone({ freq: 330, type: 'triangle', at: 0.15, dur: 0.16, vol: 0.3 });
      tone({ freq: 262, end: 196, type: 'triangle', at: 0.3, dur: 0.34, vol: 0.32 });
    },
    escaped() {
      [523, 659, 784, 1047, 784, 1047].forEach((freq, i) => tone({ freq, type: 'triangle', at: i * 0.09, dur: 0.16, vol: 0.3 }));
    },
    click() {
      tone({ freq: 700, end: 500, type: 'sine', dur: 0.05, vol: 0.2 });
    },
  };
}
