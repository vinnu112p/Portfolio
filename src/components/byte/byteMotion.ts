import gsap from 'gsap';
import { byteGestures } from './byteGestures';

// Landing points are measured from the actual text or card, including sticky stages.
const stops = [
  ['.hero-right [data-decode], .compact-hero-portrait', 'I’m Byte. Ask me about Vinayak’s work.'],
  ['#about h2', 'Pick a category and watch my screen.'],
  ['#about-me h2', 'You can grab his résumé here.'],
  ['#experience h2', 'Shritu was client work. Take a look.'],
  ['#project-nexhr', 'Try Interact to explore NexHR.'],
  ['#project-goalflow', 'Watch a manager approve a goal.'],
  ['#project-planora', 'Plan a trip and split the budget.'],
  ['#project-algopush', 'LeetCode to GitHub in one click.'],
  ['#other-projects-title', 'Five smaller builds, each with a short demo.'],
  ['#project-booyah-web', 'This one opens with a game trailer.'],
  ['#project-rag-pipeline', 'This pipeline finds answers in documents.'],
  ['#project-code-reviewer', 'Gemini helps explain the bugs.'],
  ['#project-claimpilot', 'Follow a claim through ServiceNow.'],
  ['#project-resume-analyzer', 'Compare a résumé with a job listing.'],
  ['#tool-heading', 'Pick a key to see where he used it.'],
  ['#achievements-title', 'Look for the top 1% networking result.'],
  ['.achievements-progress', 'Use the arrows to browse the awards.'],
  ['#badges h2', 'These credentials can be verified.'],
  ['#learning-heading', 'He’s taking React further with Next.js.'],
  ['#contact h2', 'Tell Vinayak what you’re working on.'],
];

type Landing = { element: HTMLElement; hint: string; text: Range | null; stage: Element | null };

export function guideMotion(host: HTMLElement, reduced: boolean) {
  const face = host.querySelector<HTMLElement>('.byte-face')!;
  const speech = host.querySelector<HTMLElement>('.byte-hint')!;
  const figure = host.querySelector<HTMLElement>('.byte-figure')!;
  const seen = new Set<HTMLElement>();
  const points: Landing[] = [];
  const visible = new Set<Element>();
  let current: Landing | undefined;
  let frame = 0;
  let timeout = 0;
  let settleUntil = 0;
  let x = 0, y = 0;
  let ready = false;
  let returning = false;
  let measured = false;
  let size = host.offsetWidth;
  let flight: gsap.core.Timeline | undefined;
  const hop = { progress: 1, lift: 0, fromX: 0, fromY: 0 };
  const clamp = gsap.utils.clamp;
  const observer = new IntersectionObserver(entries => {
    measured = true;
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    update();
  });
  for (const [selector, hint] of stops) {
    const element = document.querySelector<HTMLElement>(selector);
    if (!element) continue;
    const text = element.matches('h2, [data-decode]') ? document.createRange() : null;
    text?.selectNodeContents(element);
    points.push({ element, hint, text, stage: element.closest('.featured-project-view') });
    observer.observe(element);
  }

  const hide = () => {
    clearTimeout(timeout);
    timeout = 0;
    host.removeAttribute('data-speaking');
  };
  const speak = () => {
    timeout = 0;
    if (!current || host.querySelector('[aria-expanded="true"]')) return;
    seen.add(current.element);
    host.setAttribute('data-speaking', '');
    timeout = window.setTimeout(hide, 3900);
  };

  function jump(nx: number, ny: number) {
    flight?.kill();
    hop.fromX = ready ? x : nx;
    hop.fromY = ready ? y : ny + 14;
    const distance = Math.hypot(nx - hop.fromX, ny - hop.fromY);
    const duration = clamp(.48, .84, distance / 1150);
    const lift = Math.min(clamp(28, 105, distance * .18), Math.max(0, Math.min(ny, hop.fromY) - 45));
    const lean = clamp(-14, 14, (nx - hop.fromX) / 20);
    hop.progress = 0;
    hop.lift = 0;
    flight = gsap.timeline({ onUpdate: requestDraw });
    flight.to(figure, { scaleY: .83, scaleX: 1.09, rotation: -lean / 3, duration: .1 }, 0)
      .to(hop, { progress: 1, duration, ease: 'sine.inOut' }, .1)
      .to(hop, { lift, duration: duration * .5, ease: 'sine.out' }, .1)
      .to(hop, { lift: 0, duration: duration * .5, ease: 'sine.in' }, .1 + duration / 2)
      .to(figure, { scaleY: 1.06, scaleX: .96, rotation: lean, duration: duration * .45 }, .1)
      .to(figure, { rotation: 0, scaleY: .86, scaleX: 1.12, duration: .13 }, .04 + duration)
      .to(figure, { scaleX: 1, scaleY: 1, duration: .33, ease: 'back.out(2)' }, .17 + duration);
  }

  function draw() {
    frame = 0;
    if (host.dataset.play || (!measured && !reduced)) return;
    const w = innerWidth, h = innerHeight;
    const small = w < 600;
    const safe = w < 1024 ? 68 : 82;
    let next: Landing | undefined;
    let dx = w - size - (small ? 10 : 26);
    let dy = h - size - (small ? 20 : 38);
    let score = Infinity;
    let bubbleOutside = false;
    if (!reduced) for (const point of points) {
      if (!visible.has(point.element)) continue;
      if (point.stage && point.element.dataset.selected !== 'true') continue;
      // The live preview slides inside its stage. Keep Byte on the steady edge.
      const rect = point.text?.getClientRects()[0] ?? (point.stage ?? point.element).getBoundingClientRect();
      const top = rect.top + (point.text ? rect.height * .22 : 0);
      const galleryCard = point.element.classList.contains('other-card');
      if (top < safe + size - 6 || top > h * (galleryCard ? .67 : .94)) continue;
      const rank = point === points[0] && scrollY < 10 ? 0 :
        Math.abs(top - h * .4) - (point === current ? h * .15 : 0);
      if (rank >= score) continue;
      score = rank;
      next = point;
      dx = clamp(10, w - size - 10, rect.right - size - Math.min(rect.width * .15, 85));
      dy = top - size + 2;
      // Short laptop screens have narrower preview cards and wide side gutters.
      bubbleOutside = !!point.stage && rect.width < 890 && w - dx - size >= 210;
    }
    if (!ready || returning || next !== current) {
      hide();
      current = next;
      if (next) {
        speech.textContent = next.hint;
        host.dataset.perch = next.element.id || next.element.className || 'title';
      } else {
        delete host.dataset.perch;
        speech.textContent = 'Ask me something or drag me.';
      }
      if (!reduced && (!returning || Math.hypot(dx - x, dy - y) > 2)) jump(dx, dy);
      else {
        hop.progress = 1;
        hop.lift = 0;
      }
      returning = false;
      ready = true;
    }
    place(hop.fromX + (dx - hop.fromX) * hop.progress,
      hop.fromY + (dy - hop.fromY) * hop.progress - hop.lift, bubbleOutside);
    if (current && !seen.has(current.element) && !timeout && hop.progress === 1 && performance.now() >= settleUntil) {
      timeout = window.setTimeout(speak, 180);
    }
    // The staggered gallery finishes sliding after scrolling has stopped.
    const tail = current?.element.classList.contains('other-card') ? 680 : 0;
    if (performance.now() < settleUntil + tail) requestDraw();
  }
  function place(left: number, top: number, bubbleOutside = false) {
    x = left;
    y = top;
    host.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
    const side = !bubbleOutside && x > (innerWidth - size) / 2 ? 'left' : 'right';
    if (side !== host.dataset.side) host.dataset.side = side;
    const room = Math.floor((side === 'left' ? x : innerWidth - x - size) - 24) + 'px';
    if (host.style.getPropertyValue('--room') !== room) host.style.setProperty('--room', room);
  }
  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function update() {
    hide();
    settleUntil = performance.now() + 220;
    requestDraw();
  }
  const look = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || host.dataset.play) return;
    face.style.transform = `translate(${clamp(-3, 3, (e.clientX - x - size / 2) / 55)}px, ${clamp(-2, 2, (e.clientY - y - size / 2) / 65)}px)`;
  };
  const detachGestures = byteGestures(host, reduced, {
    position: () => ({ x, y, size }),
    place,
    pause: () => {
      hide();
      flight?.kill();
      gsap.set(figure, { clearProps: 'transform' });
      face.style.removeProperty('transform');
    },
    resume: () => {
      returning = true;
      update();
    },
  });
  const resize = new ResizeObserver(() => {
    size = host.offsetWidth;
    update();
  });
  resize.observe(host);
  resize.observe(document.body);
  window.addEventListener('resize', update);
  window.addEventListener('scroll', update, { passive: true });
  if (!reduced) window.addEventListener('pointermove', look);
  host.addEventListener('click', hide);
  return () => {
    detachGestures();
    hide();
    flight?.kill();
    observer.disconnect();
    resize.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', update);
    window.removeEventListener('scroll', update);
    window.removeEventListener('pointermove', look);
    host.removeEventListener('click', hide);
  };
}
