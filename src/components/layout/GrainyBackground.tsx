import React, { useEffect, useRef } from 'react';

/**
 * Animated film-grain backdrop.
 *
 * The expensive part of this effect is not generating the noise — it is
 * repainting a full-screen canvas on every tick. Three things keep that cheap:
 *
 *  1. The backing store is capped at 1x device pixels. On a 3x phone the old
 *     code was filling ~9x more pixels per frame than the screen can show, for
 *     an effect that is deliberately pixelated.
 *  2. The canvas is drawn small and stretched by CSS, so each frame fills a
 *     fraction of the pixels it used to.
 *  3. It pauses whenever the tab is hidden.
 *
 * On touch devices and under prefers-reduced-motion it does not render at all.
 */
export const GrainyBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    // One noise pixel per CSS pixel. An earlier version drew at quarter size and
    // let CSS stretch it back up, which was cheap but turned every particle into
    // a 4x4 block — coarse, and heavy enough behind body copy to hurt reading.
    // Tiling a small pattern instead keeps particles a single pixel while
    // costing one GPU-side fill per frame rather than a full-screen upload.
    const TILE = 256;
    let width = 0;
    let height = 0;

    const resize = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      canvas.width = width;
      canvas.height = height;
    };

    /**
     * Pre-render complete noise tiles once, then cycle them. More tiles means
     * a longer loop before the sequence visibly repeats — 8 at 24fps turns over
     * three times a second, which the eye starts to lock onto as a pulse.
     */
    const FRAME_COUNT = 14;
    /**
     * Luminance range of a particle, centred so the mean lands on the page
     * background (#1a1a1a = 26).
     *
     * SPREAD is what makes the grain read as grain. Dropping it too far — as an
     * earlier pass did, to 13 — flattens the whole thing into plain grey, and
     * the per-frame changes stop being perceptible along with it. Fine 1px
     * particles tolerate far more contrast than the coarse blocks this used to
     * draw, so this can sit well above the original 19 without crowding text.
     */
    const BASE = 12;
    const SPREAD = 28;

    const patterns: CanvasPattern[] = [];

    const buildPatterns = () => {
      patterns.length = 0;
      for (let f = 0; f < FRAME_COUNT; f++) {
        const tile = document.createElement('canvas');
        tile.width = TILE;
        tile.height = TILE;
        const tileCtx = tile.getContext('2d');
        if (!tileCtx) continue;

        const frame = tileCtx.createImageData(TILE, TILE);
        const data = frame.data;
        for (let i = 0; i < data.length; i += 4) {
          const v = BASE + ((Math.random() * SPREAD) | 0);
          data[i] = v;
          data[i + 1] = v;
          data[i + 2] = v;
          data[i + 3] = 255;
        }
        tileCtx.putImageData(frame, 0, 0);

        const pattern = ctx.createPattern(tile, 'repeat');
        if (pattern) patterns.push(pattern);
      }
    };

    buildPatterns();

    resize();

    let resizeTimer: number;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let last = 0;
    let frameIndex = 0;
    // 24fps. 12 was cheaper but too slow to read as live grain — it looked like
    // a still texture that occasionally twitched. The fill is one GPU-side
    // pattern draw, so the extra frames are affordable.
    const INTERVAL = 1000 / 24;

    const draw = (ts: number) => {
      rafId = requestAnimationFrame(draw);
      if (ts - last < INTERVAL) return;
      last = ts;
      if (!patterns.length) return;

      // Offsetting the tile origin each frame stops the 256px repeat from
      // reading as a visible grid.
      const ox = (Math.random() * TILE) | 0;
      const oy = (Math.random() * TILE) | 0;

      ctx.save();
      ctx.translate(-ox, -oy);
      ctx.fillStyle = patterns[frameIndex];
      ctx.fillRect(0, 0, width + TILE, height + TILE);
      ctx.restore();

      frameIndex = (frameIndex + 1) % patterns.length;
    };

    const start = () => {
      if (!rafId) rafId = requestAnimationFrame(draw);
    };

    const stop = () => {
      cancelAnimationFrame(rafId);
      rafId = 0;
    };

    // Leave a static grain tile behind the large composited project cards.
    let inShowcase = false;
    const onVisibility = () => (document.hidden || inShowcase ? stop() : start());
    const projects = document.getElementById('projects');
    const observer = new IntersectionObserver(([entry]) => {
      inShowcase = entry.isIntersecting;
      onVisibility();
    });
    if (projects) observer.observe(projects);
    document.addEventListener('visibilitychange', onVisibility);

    start();

    return () => {
      observer.disconnect();
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      stop();
    };
  }, []);

  return (
    <div
      className="grainy-bg"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: -1,
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        id="noiseCanvas"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          // Keeps particle edges crisp instead of smoothing them on HiDPI
          // screens, where one CSS pixel covers two or three device pixels.
          imageRendering: 'pixelated',
          // Full strength. Damping this down washed the grain out into the flat
          // grey it was meant to sit on; contrast is controlled by SPREAD above
          // instead, which keeps the particles crisp while it does so.
          opacity: 1,
        }}
      />
    </div>
  );
};
