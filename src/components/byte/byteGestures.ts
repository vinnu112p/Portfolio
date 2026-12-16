type Position = { x: number; y: number };
type Sample = Position & { time: number };
type Guide = {
  position: () => Position & { size: number };
  place: (x: number, y: number) => void;
  pause: () => void;
  resume: () => void;
};

const tossLines = ['Did you see that landing?', 'I think I lost a bit.', 'Ten out of ten for airtime.', 'Again? Higher this time.'];
const dizzyLines = ['Which way is up?', 'My pixels are still spinning.', 'I need a second…'];
const limit = (value: number, max: number) => Math.min(Math.max(0, max), Math.max(0, value));

// Count deliberate reversals, independent of pointer sampling rate or screen axes.
function shakeDetector(start: Sample) {
  let anchor = start;
  let previous = { x: 0, y: 0 };
  let lastTurn = -Infinity;
  return (point: Sample) => {
    const dx = point.x - anchor.x, dy = point.y - anchor.y;
    const length = Math.hypot(dx, dy);
    if (length < 22) return false;
    const elapsed = point.time - anchor.time;
    if (elapsed > 220 || length < elapsed * .23) lastTurn = -Infinity;
    const reversed = (dx * previous.x + dy * previous.y) / length < -.55;
    const shaken = reversed && point.time - lastTurn < 380;
    if (reversed) lastTurn = point.time;
    previous = { x: dx / length, y: dy / length };
    anchor = point;
    return shaken;
  };
}

export function byteGestures(host: HTMLElement, reduced: boolean, guide: Guide) {
  const button = host.querySelector<HTMLButtonElement>('.byte-trigger')!;
  const speech = host.querySelector<HTMLElement>('.byte-hint')!;
  let grip: { id: number; start: Sample; origin: Position; detect: ReturnType<typeof shakeDetector> } | undefined;
  let samples: Sample[] = [];
  let dragged = false, startled = false;
  let animation = 0, returnTimer = 0, moodTimer = 0;
  let line = 0;

  function stop() {
    cancelAnimationFrame(animation);
    clearTimeout(returnTimer);
    clearTimeout(moodTimer);
    delete host.dataset.play;
    delete host.dataset.face;
    button.style.removeProperty('rotate');
  }

  function release() {
    if (grip) {
      dragged = true;
      if (button.hasPointerCapture(grip.id)) button.releasePointerCapture(grip.id);
      grip = undefined;
    }
    if (!host.dataset.play) return;
    stop();
    guide.resume();
  }

  function react(thrown: boolean) {
    host.dataset.play = 'landed';
    host.dataset.face = startled ? 'dizzy' : 'happy';
    const lines = startled ? dizzyLines : tossLines;
    speech.textContent = thrown && startled ? 'Shaken and airborne?' : lines[line++ % lines.length];
    button.style.removeProperty('rotate');
    returnTimer = window.setTimeout(release, 1900);
  }

  function toss(vx: number, vy: number) {
    host.dataset.play = 'air';
    host.dataset.face = startled ? 'alert' : 'surprised';
    const { x, y, size } = guide.position();
    const right = Math.max(0, innerWidth - size - 6);
    const floor = Math.max(0, innerHeight - size - 18);
    const gravity = Math.max(1750, innerHeight * 3.4);
    let px = x, py = Math.min(y, floor);
    // Give a sideways flick from a low perch enough airtime to clear the floor.
    if (floor - py < size && Math.abs(vy) < 240) vy = -Math.sqrt(gravity * size * 1.6);
    let last = performance.now();
    let bounces = 0;
    function advance(now: number) {
      const dt = limit((now - last) / 1000, .04);
      last = now;
      vy += gravity * dt;
      px += vx * dt;
      py += vy * dt;
      if (px < 6 || px > right) {
        px = Math.max(6, Math.min(right, px));
        vx *= -.56;
      }
      if (py < 4) {
        py = 4;
        vy = Math.abs(vy) * .45;
      }
      if (py >= floor) {
        py = floor;
        bounces++;
        vy *= -.39;
        vx *= .66;
      }
      guide.place(px, py);
      button.style.rotate = Math.max(-32, Math.min(32, vx * .024)) + 'deg';
      if (py === floor && (bounces >= 3 || Math.abs(vy) < 130)) react(true);
      else animation = requestAnimationFrame(advance);
    }
    animation = requestAnimationFrame(advance);
  }

  function down(event: PointerEvent) {
    if (grip || !event.isPrimary || event.button !== 0) return;
    const start = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    button.setPointerCapture(event.pointerId);
    stop();
    guide.pause();
    host.dataset.play = 'held';
    grip = { id: event.pointerId, start, origin: guide.position(), detect: shakeDetector(start) };
    samples = [start];
    dragged = false;
    startled = false;
  }

  function move(event: PointerEvent) {
    if (!grip || grip.id !== event.pointerId) return;
    const { start, origin, detect } = grip;
    const dx = event.clientX - start.x, dy = event.clientY - start.y;
    if (!dragged && Math.hypot(dx, dy) < 7) return;
    dragged = true;
    const point = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    const { size } = guide.position();
    guide.place(limit(origin.x + dx, innerWidth - size), limit(origin.y + dy, innerHeight - size));
    samples.push(point);
    while (samples.length > 2 && point.time - samples[0].time > 100) samples.shift();
    if (!reduced) button.style.rotate = Math.max(-18, Math.min(18, (point.x - samples[0].x) * .2)) + 'deg';
    if (detect(point)) {
      startled = true;
      host.dataset.face = 'alert';
      clearTimeout(moodTimer);
      moodTimer = window.setTimeout(() => {
        startled = false;
        delete host.dataset.face;
      }, 1100);
    }
  }

  function up(event: PointerEvent) {
    if (event.pointerId !== grip?.id) return;
    grip = undefined;
    clearTimeout(moodTimer);
    const first = samples[0], last = samples[samples.length - 1];
    const dt = Math.max(16, Math.min(120, event.timeStamp - first.time));
    const vx = (last.x - first.x) * 1000 / dt, vy = (last.y - first.y) * 1000 / dt;
    const speed = Math.hypot(vx, vy);
    const thrown = dragged && event.timeStamp - last.time < 80 && speed > 430;
    if (thrown && !reduced) {
      const scale = Math.min(1, 2300 / speed);
      toss(vx * scale, vy * scale);
    } else if (startled || thrown) {
      const { x, y, size } = guide.position();
      host.dataset.play = 'landed';
      guide.place(x, Math.max(24, Math.min(y, innerHeight - size - 24)));
      react(thrown);
    } else release();
  }

  function click(event: MouseEvent) {
    if (dragged && event.detail > 0) {
      event.preventDefault();
      event.stopPropagation();
    } else release();
  }
  function cancel(event: PointerEvent) {
    if (event.pointerId === grip?.id) release();
  }
  const controller = new AbortController();
  const { signal } = controller;
  button.addEventListener('pointerdown', down, { signal });
  button.addEventListener('pointermove', move, { signal });
  button.addEventListener('pointerup', up, { signal });
  button.addEventListener('pointercancel', cancel, { signal });
  button.addEventListener('lostpointercapture', cancel, { signal });
  button.addEventListener('click', click, { signal, capture: true });
  window.addEventListener('blur', release, { signal });
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape') release();
  }, { signal });
  window.addEventListener('resize', release, { signal });
  window.addEventListener('scroll', () => {
    if (!grip && host.dataset.play === 'landed') release();
  }, { signal });
  return () => {
    controller.abort();
    if (grip && button.hasPointerCapture(grip.id)) button.releasePointerCapture(grip.id);
    stop();
  };
}
