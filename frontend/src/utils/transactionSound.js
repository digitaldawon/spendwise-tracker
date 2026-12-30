const SOUND_KEY = "spendwise-transaction-sound";

let audioContext = null;

export function isTransactionSoundEnabled() {
  try {
    return localStorage.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setTransactionSoundEnabled(enabled) {
  try {
    localStorage.setItem(
      SOUND_KEY,
      enabled ? "on" : "off"
    );
  } catch {
    // Storage may be unavailable.
  }
}

export function prepareTransactionSound() {
  if (!isTransactionSoundEnabled()) return;

  try {
    const AudioContext =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContext) return;

    if (!audioContext || audioContext.state === "closed") {
      audioContext = new AudioContext();
    }

    if (audioContext.state === "suspended") {
      void audioContext.resume().catch(() => {});
    }
  } catch {
    // Sound must never interrupt a transaction.
  }
}

export function playTransactionSound() {
  if (
    !isTransactionSoundEnabled() ||
    !audioContext ||
    audioContext.state !== "running"
  ) {
    return;
  }

  try {
    const context = audioContext;
    const now = context.currentTime;

    [0, 0.065].forEach((offset, index) => {
      const start = now + offset;

      [1740, 2870, 4160].forEach((frequency, harmonic) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();

        const duration = 0.12 + harmonic * 0.025;
        const volume = 0.035 / (harmonic + 1) / (index + 1);

        oscillator.type = "sine";
        oscillator.frequency.value = frequency * (index ? 0.94 : 1);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(
          volume,
          start + 0.003
        );
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          start + duration
        );

        oscillator.connect(gain);
        gain.connect(context.destination);

        oscillator.start(start);
        oscillator.stop(start + duration + 0.01);

        oscillator.onended = () => {
          oscillator.disconnect();
          gain.disconnect();
        };
      });
    });
  } catch {
    // Sound playback failure does not affect saving.
  }
}
