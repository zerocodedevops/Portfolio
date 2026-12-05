// Síntesis de sonido de alarma sin dependencias de audio externas (Web Audio API nativa)
export function playAlertSound(type: 'critica' | 'alarma' | 'sabotaje' = 'alarma') {
  if (typeof window === 'undefined') return;
  try {
    const AudioContextClass = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'critica' || type === 'sabotaje') {
      // Tono de emergencia doble (880Hz -> 440Hz pulsado)
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.3);

      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

      osc.start(now);
      osc.stop(now + 0.35);
    } else {
      // Tono suave de notificación/alerta (587.33Hz D5 -> 880Hz A5)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.15);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

      osc.start(now);
      osc.stop(now + 0.4);
    }
  } catch (err) {
    console.warn('[Audio Alert] No se pudo reproducir la alerta sonora:', err);
  }
}
