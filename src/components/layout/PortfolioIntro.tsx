import { useLayoutEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import './PortfolioIntro.css';

const symbols = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ<>/{}+=*#%';
const randomGlyph = () => symbols[Math.floor(Math.random() * symbols.length)];

// Sample every row before reusing one, keeping neighbouring letters apart.
function scatterRows(count: number) {
  const rows = Array.from({ length: count }, (_, i) => i);
  let pool: number[] = [];
  let last = -2;
  return () => {
    if (!pool.length) pool = gsap.utils.shuffle([...rows]);
    const next = pool.findIndex(row => Math.abs(row - last) > 1);
    last = pool.splice(next < 0 ? 0 : next, 1)[0];
    return last;
  };
}

function createField(field: HTMLElement, words: HTMLElement[]) {
  const { width, height } = field.getBoundingClientRect();
  const stacked = words[0].parentElement === words[1].parentElement;
  const columns = stacked ? 12 : 19;
  const rows = Math.max(4, Math.min(18, 2 * Math.round(height / (width / columns) / 2)));
  field.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;
  field.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
  field.style.fontSize = `${Math.min(width / columns * .86, height / rows * .78)}px`;

  const noise: HTMLElement[] = [];
  const letters: { node: HTMLElement; word: HTMLElement; index: number }[] = [];
  const fragment = document.createDocumentFragment();
  // Scatter in left/right halves on desktop and top/bottom halves on phones.
  // Keep the horizontal reading order so letters can't cross on their way home.
  words.forEach((word, line) => {
    const text = word.textContent.toUpperCase();
    const rowCount = stacked ? rows / 2 : rows;
    const pickRow = scatterRows(rowCount);
    const columnCount = stacked ? columns : Math.floor(columns / 2);
    const columnStart = stacked || !line ? 0 : columns - columnCount;
    const rowStart = stacked ? line * rowCount : 0;
    Array.from(text).forEach((char, index) => {
      const node = document.createElement('span');
      const col = columnStart + Math.floor((index + .5) * columnCount / text.length);
      node.style.gridColumn = String(col + 1);
      node.style.gridRow = String(rowStart + pickRow() + 1);
      node.textContent = char;
      node.className = 'decode-letter';
      fragment.append(node);
      letters.push({ node, word, index });
    });
  });
  // Grid auto-placement fills the remaining cells around the real headline.
  for (let i = letters.length; i < rows * columns; i++) {
    const node = document.createElement('span');
    node.textContent = randomGlyph();
    node.className = 'decode-noise';
    node.style.opacity = String(.09 + Math.random() * .29);
    fragment.append(node);
    noise.push(node);
  }
  field.replaceChildren(fragment);
  return { noise, letters, stacked };
}

// Measure both text runs just before the move, after the hero font has had time
// to load. Range preserves the hero's kerning and the mobile line break.
function measureDestinations(letters: ReturnType<typeof createField>['letters']) {
  const range = document.createRange();
  return letters.map(({ node, word, index }) => {
    range.selectNodeContents(node);
    const from = range.getBoundingClientRect();
    const text = word.firstChild!;
    range.setStart(text, index);
    range.setEnd(text, index + 1);
    const to = range.getBoundingClientRect();
    const scale = parseFloat(getComputedStyle(word).fontSize) / parseFloat(getComputedStyle(node).fontSize);
    const box = node.getBoundingClientRect();
    return {
      x: to.left - box.left - (from.left - box.left) * scale,
      y: to.top - box.top - (from.top - box.top) * scale,
      scale,
    };
  });
}

export function PortfolioIntro({ onDone }: { onDone: () => void }) {
  const overlay = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = overlay.current;
    const field = root?.querySelector<HTMLElement>('.decode-field');
    const digits = root?.querySelector<HTMLElement>('.intro-percent span');
    const words = Array.from(document.querySelectorAll<HTMLElement>('#home [data-decode]'));
    if (!root || !field || !digits || words.length !== 2) {
      onDone();
      return;
    }

    const { noise, letters, stacked } = createField(field, words);
    const glyphs = letters.map(({ node }) => node);
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ onComplete: onDone });
      const progress = { value: 0 };
      const alignAt = 2.2;
      const glide = 1.45;
      const ripple = stacked ? 0 : .19;
      const alignedAt = alignAt + glide;
      const revealAt = alignedAt - .52;
      const accent = getComputedStyle(root).getPropertyValue('--accent').trim();
      timeline.to(progress, {
        value: 100, duration: revealAt, ease: 'sine.inOut',
        onUpdate: () => { digits.textContent = String(Math.round(progress.value)).padStart(2, '0'); },
      }, 0);
      timeline.to('.intro-progress', { scaleX: 1, duration: revealAt, ease: 'sine.inOut' }, 0);

      timeline.from(field, { opacity: 0, scale: 1.025, duration: .78, ease: 'power2.out' }, 0);
      for (let tick = 1; tick <= 12; tick++) {
        timeline.call(() => {
          for (let i = tick % 9; i < noise.length; i += 9) noise[i].textContent = randomGlyph();
        }, [], tick * .15);
      }
      timeline.to(glyphs, {
        opacity: 1, color: accent, duration: .42, ease: 'sine.inOut',
        stagger: { amount: 1.27, from: 'random' },
      }, .36);
      timeline.to(noise, {
        opacity: 0, filter: 'blur(5px)', duration: 1.02, ease: 'sine.inOut',
        stagger: { amount: .56, from: 'random' },
      }, 1.25);

      let targets: ReturnType<typeof measureDestinations>;
      timeline.call(() => { targets = measureDestinations(letters); }, [], alignAt - .1);
      // On desktop, bring the letters to the baseline in a soft ripple. The
      // stacked layout moves both lines together to preserve their spacing.
      timeline.to(glyphs, {
        y: i => targets[i].y, duration: glide - ripple, ease: 'sine.inOut',
        stagger: { amount: ripple, from: 'edges' },
      }, alignAt);
      timeline.to(glyphs, {
        x: i => targets[i].x, scale: i => targets[i].scale,
        duration: glide, ease: 'sine.inOut', force3D: false,
      }, alignAt);
      timeline.to(glyphs, {
        color: '#fff', duration: .52, ease: 'sine.inOut', stagger: { amount: .24, from: 'edges' },
      }, alignedAt - .85);

      // Keep one title fully opaque throughout the handoff.
      timeline.fromTo(words, { opacity: 0 }, { opacity: 1, duration: .15 }, alignedAt);
      timeline.to(field, { opacity: 0, duration: .22 }, alignedAt + .15);
      timeline.to('.intro-backdrop', { opacity: 0, duration: .88, ease: 'sine.inOut' }, revealAt);
      timeline.to('.intro-header, .intro-footer, .intro-progress', { opacity: 0, duration: .26 }, revealAt - .06);
    }, root);

    const skip = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onDone();
    };
    // A breakpoint change replaces the destination words, so show the new layout directly.
    const width = window.innerWidth;
    const resize = () => { if (window.innerWidth !== width) onDone(); };
    window.addEventListener('keydown', skip);
    window.addEventListener('resize', resize);
    return () => {
      context.revert();
      field.replaceChildren();
      window.removeEventListener('keydown', skip);
      window.removeEventListener('resize', resize);
    };
  }, [onDone]);

  return (
    <div className="portfolio-intro" ref={overlay} data-lenis-prevent>
      <div className="intro-backdrop" aria-hidden="true" />
      <div className="decode-field" aria-hidden="true" />
      <div className="intro-header">
        <button type="button" onClick={onDone}>Skip intro <ArrowRight size={17} aria-hidden="true" /></button>
      </div>
      <div className="intro-footer">
        <p>Making sense of the chaos.</p>
        <span className="intro-percent" aria-hidden="true"><span>00</span>%</span>
      </div>
      <div className="intro-progress" aria-hidden="true" />
    </div>
  );
}
