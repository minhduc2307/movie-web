let sharedAudioCtx = null;

/**
 * Synthesizes a subtle two-tone pop chime via Web Audio API without external audio files.
 * Silently no-ops if audio is blocked or unsupported by the browser.
 */
export const playMessagePop = () => {
    if (typeof window === "undefined") return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
        if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
            sharedAudioCtx = new AudioCtx();
        }
        if (sharedAudioCtx.state === "suspended") {
            void sharedAudioCtx.resume().catch(() => {});
        }

        const now = sharedAudioCtx.currentTime;
        const osc = sharedAudioCtx.createOscillator();
        const gain = sharedAudioCtx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.055);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.05, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

        osc.connect(gain);
        gain.connect(sharedAudioCtx.destination);

        osc.start(now);
        osc.stop(now + 0.14);
    } catch {
        // Ignore audio context errors when autoplay policy blocks playback
    }
};
