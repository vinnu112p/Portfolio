import { useEffect, useRef } from 'react';
import { localMedia, media } from './media';

// One recording per 200 ms slot. See public/audio/CREDITS.txt.
const sound = media('audio/mechanical.wav');
const SLOT = .2;
const SPACE = 3;
const RELEASE = 4;

export function useKeySound(nearby: boolean) {
  const audio = useRef<AudioContext | null>(null);
  const samples = useRef<AudioBuffer | null>(null);
  const lastSound = useRef(-Infinity);

  useEffect(() => {
    if (!nearby || !window.AudioContext) return;
    const controller = new AbortController();
    // Decode before the first keypress without opening a live audio output.
    fetch(sound, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Audio unavailable');
        return response;
      })
      .catch(() => fetch(localMedia(sound), { signal: controller.signal }))
      .then(response => response.arrayBuffer())
      .then(data => new OfflineAudioContext(1, 1, 44100).decodeAudioData(data))
      .then(buffer => { if (!controller.signal.aborted) samples.current = buffer; })
      .catch(() => { /* The keyboard remains usable when audio is unavailable. */ });

    const unlock = () => {
      const ctx = audio.current;
      if (ctx?.state === 'suspended') void ctx.resume().catch(() => {});
    };
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', unlock, true);
    return () => {
      controller.abort();
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
      void audio.current?.close();
      audio.current = null;
    };
  }, [nearby]);

  return (index: number, hover = false) => {
    const buffer = samples.current;
    if (!buffer) return;
    const now = performance.now();
    if (hover && now - lastSound.current < 75) return;
    if (!audio.current) {
      try {
        audio.current = new AudioContext({ latencyHint: 'interactive' });
      } catch {
        return;
      }
    }
    const ctx = audio.current;
    if (ctx.state === 'suspended') {
      // Never queue a burst of old hovers for the first click.
      if (hover) return;
      void ctx.resume().catch(() => {});
    }
    lastSound.current = now;
    const rate = (index === 11 ? .91 : 1) + (Math.random() - .5) * .045;
    const strike = (slot: number, level: number, delay = 0) => {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = rate;
      const volume = ctx.createGain();
      volume.gain.value = level;
      source.connect(volume).connect(ctx.destination);
      source.start(ctx.currentTime + delay, slot * SLOT, SLOT);
    };
    strike(index === 11 ? SPACE : index % 3, hover ? .22 : .5);
    if (!hover) strike(RELEASE, .24, .115);
  };
}
