import { useLayoutEffect, useRef, useState } from 'react';
import type { FocusEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Award, BadgeCheck, Trophy } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getLenis } from '../../lib/useLenis';
import './Achievements.css';

gsap.registerPlugin(ScrollTrigger);

interface Achievement {
  id: string;
  category: string;
  year: string;
  title: string;
  mark: string;
  description: string;
  verificationUrl?: string;
}

const achievements: Achievement[] = [
  {
    id: 'nptel',
    category: 'NPTEL certification',
    year: '2025',
    title: 'Computer Network and Internet Protocol',
    mark: 'Top 1%',
    description: 'National ranking in the NPTEL certification exam.',
  },
  {
    id: 'csa',
    category: 'ServiceNow',
    year: '2026',
    title: 'Certified System Administrator',
    mark: 'CSA',
    description: 'User management, workflows and platform configuration.',
    verificationUrl: 'https://www.credly.com/badges/a4359819-b0ae-451c-b903-869d075bc673/public_url',
  },
  {
    id: 'cad',
    category: 'ServiceNow',
    year: '2026',
    title: 'Certified Application Developer',
    mark: 'CAD',
    description: 'App development with Studio, Flow Designer and scripts.',
    verificationUrl: 'https://www.credly.com/badges/74453dcb-f292-4eaa-970a-f532ebb346f0/public_url',
  },
  {
    id: 'infinity-coderz',
    category: 'University coding contest',
    year: '2025',
    title: 'Infinity Coderz',
    mark: 'Winner',
    description: 'Parul University’s annual coding competition.',
  },
  {
    id: 'code-breakerz',
    category: 'University coding contest',
    year: '2026',
    title: 'Code Breakerz',
    mark: 'Winner',
    description: 'Timed coding competition with 100+ participants.',
  },
];

export function Achievements() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const previousRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const scrollGallery = useRef<((target: number | HTMLElement) => void) | null>(null);
  const [nearby, setNearby] = useState(false);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const backdrop = backdropRef.current;
    const bar = barRef.current;
    const previous = previousRef.current;
    const next = nextRef.current;
    if (!section || !viewport || !track || !backdrop || !bar || !previous || !next) return;

    const media = gsap.matchMedia();
    media.add({
      all: 'all',
      compact: '(max-width: 1023px)',
      desktop: '(min-width: 1024px) and (min-height: 680px)',
      tall: '(min-height: 620px)',
      reduced: '(prefers-reduced-motion: reduce)',
    }, context => {
      const { compact, desktop, tall, reduced } = context.conditions!;
      const cards = Array.from(track.children) as HTMLLIElement[];
      const updateControls = (progress: number) => {
        previous.setAttribute('aria-disabled', String(progress < 0.002));
        next.setAttribute('aria-disabled', String(progress > 0.998));
        bar.style.transform = `scaleX(${(1 + progress * (cards.length - 1)) / cards.length})`;
      };

      // Short screens and reduced motion keep native horizontal scrolling.
      if (reduced || !(desktop || (compact && tall))) {
        if (!compact) return;
        section.dataset.nativeGallery = 'true';
        const update = () => updateControls(viewport.scrollLeft / Math.max(1, viewport.scrollWidth - viewport.clientWidth));
        scrollGallery.current = target => {
          if (typeof target !== 'number') return;
          const step = cards[1].offsetLeft - cards[0].offsetLeft;
          viewport.scrollTo({
            left: (Math.round(viewport.scrollLeft / step) + target) * step,
            behavior: reduced ? 'instant' : 'smooth',
          });
        };
        const resize = new ResizeObserver(update);
        resize.observe(viewport);
        viewport.addEventListener('scroll', update, { passive: true });
        update();
        return () => {
          resize.disconnect();
          viewport.removeEventListener('scroll', update);
          scrollGallery.current = null;
          delete section.dataset.nativeGallery;
          viewport.scrollLeft = 0;
        };
      }

      section.dataset.scrollGallery = 'true';
      const trackDistance = () => Math.max(track.scrollWidth - viewport.clientWidth, 1);
      const reserveSpace = (distance: number) => {
        const length = Math.ceil(distance * (compact ? 1.3 : 1));
        section.style.setProperty('--achievement-scroll-length', `${length}px`);
        return length;
      };
      // Reserve scroll space after layout. Delay GSAP's style reads and
      // listeners until the user approaches the gallery from either direction.
      if (!nearby && !window.location.hash) {
        const resize = new ResizeObserver(() => reserveSpace(trackDistance()));
        resize.observe(track);
        resize.observe(viewport);
        const observer = new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting) setNearby(true);
        }, { rootMargin: '1000px' });
        observer.observe(section);
        return () => {
          resize.disconnect();
          observer.disconnect();
          delete section.dataset.scrollGallery;
          section.style.removeProperty('--achievement-scroll-length');
        };
      }
      const panels = cards.map(card => card.firstElementChild as HTMLElement);
      const clampProgress = gsap.utils.clamp(0, 1);
      const playhead = { progress: 0 };
      let width = 0;
      let distance = 0;
      let scrollLength = 0;
      let step = 0;
      let centers: number[] = [];

      const measure = () => {
        width = viewport.clientWidth;
        distance = trackDistance();
        step = compact ? distance / (cards.length - 1) : cards[1].offsetLeft - cards[0].offsetLeft;
        centers = cards.map(card => card.offsetLeft + card.offsetWidth / 2);
        scrollLength = reserveSpace(distance);
      };

      const render = () => {
        const x = distance * playhead.progress;
        track.style.transform = `translate3d(${-x}px, 0, 0)`;
        backdrop.style.transform = `translate3d(${-width * 0.32 * playhead.progress}px, 0, 0)`;
        updateControls(playhead.progress);

        centers.forEach((center, index) => {
          // Each panel follows its own arc as it crosses the fixed focal point.
          const phase = (width * 0.52 - (center - x)) / step;
          const jump = Math.sin(Math.PI * clampProgress((phase + 0.52) / 0.88)) ** 1.65;
          const settle = Math.sin(Math.PI * clampProgress((phase - 0.36) / 0.30));
          const lift = compact ? -12 * jump + 2 * settle : -42 * jump + 6 * settle;
          const pitch = compact ? 0 : 3 * jump;
          const yaw = compact ? 0 : (phase * 10 - 5) * jump;
          const roll = compact ? 0 : ((phase + 0.3) * 5 - 2) * jump;
          const panel = panels[index];
          panel.style.transform =
            `translate3d(0, ${lift}px, 0) rotateX(${pitch}deg) rotateY(${yaw}deg) rotateZ(${roll}deg)`;
          panel.style.setProperty('--card-lift', String(jump));
        });
      };

      measure();
      const tween = gsap.to(playhead, {
        progress: 1,
        ease: 'none',
        onUpdate: render,
        scrollTrigger: {
          id: 'achievements-gallery',
          trigger: section,
          start: 'top top',
          end: () => `+=${scrollLength}`,
          scrub: compact ? 0.22 : true,
          // Settle on a readable card after a phone scroll without projecting
          // the velocity of a flick through the remaining cards.
          snap: compact ? {
            snapTo: 1 / (cards.length - 1),
            inertia: false,
            directional: false,
            delay: 0.16,
            duration: { min: 0.14, max: 0.32 },
            ease: 'power2.out',
          } : undefined,
          onRefreshInit: measure,
          onRefresh: render,
          onToggle: self => {
            section.toggleAttribute('data-pinned', self.isActive);
          },
        },
      });
      render();

      const trigger = tween.scrollTrigger;
      if (trigger) {
        scrollGallery.current = target => {
          const focusCard = typeof target !== 'number' ? target.closest('li') : null;
          const cardIndex = focusCard ? cards.indexOf(focusCard) : -1;

          if (typeof target !== 'number') {
            const bounds = target.getBoundingClientRect();
            const clip = viewport.getBoundingClientRect();
            const withinGallery = window.scrollY >= trigger.start && window.scrollY <= trigger.end;
            if (withinGallery && bounds.left >= clip.left + 12 && bounds.right <= clip.right - 12) return;
            if (cardIndex === -1) return;
          }

          const current = trigger.progress * distance;
          const offset = typeof target === 'number'
            ? (compact ? Math.round(current / step) * step : current) + target * step
            : centers[cardIndex] - width / 2;
          const progress = gsap.utils.clamp(0, 1, offset / distance);
          const scrollY = trigger.start + (trigger.end - trigger.start) * progress;
          const lenis = getLenis();

          if (typeof target === 'number') {
            if (target < 0 ? trigger.progress <= .002 : trigger.progress >= .998) return;
            if (lenis) lenis.scrollTo(scrollY, { duration: 0.65 });
            else window.scrollTo({ top: scrollY, behavior: 'smooth' });
          } else {
            lenis?.scrollTo(scrollY, { immediate: true });
            if (!lenis) window.scrollTo({ top: scrollY, behavior: 'instant' });
            ScrollTrigger.update();
            tween.progress(progress);
          }
        };
      }

      const resize = new ResizeObserver(() => {
        if (width !== viewport.clientWidth || distance !== trackDistance()) {
          ScrollTrigger.refresh();
        }
      });
      resize.observe(viewport);
      resize.observe(track);

      // A deliberate sideways swipe uses the same destination as the arrows.
      // Vertical touch scrolling and pinch zoom stay with the browser.
      let startX: number | undefined;
      const startSwipe = (event: PointerEvent) => {
        startX = event.isPrimary && event.pointerType === 'touch' ? event.clientX : undefined;
      };
      const endSwipe = (event: PointerEvent) => {
        if (startX === undefined || !event.isPrimary) return;
        const dx = event.clientX - startX;
        startX = undefined;
        if (Math.abs(dx) > 42) scrollGallery.current?.(dx < 0 ? 1 : -1);
      };
      viewport.addEventListener('pointerdown', startSwipe);
      viewport.addEventListener('pointerup', endSwipe);

      return () => {
        viewport.removeEventListener('pointerdown', startSwipe);
        viewport.removeEventListener('pointerup', endSwipe);
        resize.disconnect();
        scrollGallery.current = null;
        delete section.dataset.scrollGallery;
        section.removeAttribute('data-pinned');
        section.style.removeProperty('--achievement-scroll-length');
        track.style.removeProperty('transform');
        backdrop.style.removeProperty('transform');
        bar.style.removeProperty('transform');
        panels.forEach(panel => {
          panel.style.removeProperty('transform');
          panel.style.removeProperty('--card-lift');
        });
      };
    });

    return () => media.revert();
  }, [nearby]);

  const revealFocusedLink = (event: FocusEvent<HTMLOListElement>) => {
    if (event.target instanceof HTMLAnchorElement) scrollGallery.current?.(event.target);
  };

  return (
    <section id="achievements" ref={sectionRef} className="achievements" aria-labelledby="achievements-title">
      <div className="achievements-stage">
        <div className="achievements-backdrop" aria-hidden="true">
          <div className="achievements-arc" ref={backdropRef} />
        </div>
        <div className="achievements-header">
          <h2 id="achievements-title">Achievements &amp; credentials</h2>
          <p>Coding competition wins, a national exam result, and verified ServiceNow certifications.</p>
        </div>

        <div className="achievements-viewport" ref={viewportRef}>
          <ol className="achievements-track" id="achievement-cards" ref={trackRef} onFocusCapture={revealFocusedLink}>
            {achievements.map(achievement => (
              <li className="achievement-item" key={achievement.id}>
                <article className={`achievement-card${achievement.id === 'nptel' ? ' achievement-card--featured' : ''}`}>
                  <time dateTime={achievement.year}>{achievement.year}</time>
                  <span className="achievement-mark">{achievement.mark}</span>
                  <div className="achievement-copy">
                    <h3>{achievement.title}</h3>
                    <p>{achievement.description}</p>
                  </div>
                  <div className="achievement-meta">
                    {achievement.verificationUrl ? <BadgeCheck aria-hidden="true" /> :
                      achievement.id === 'nptel' ? <Award aria-hidden="true" /> : <Trophy aria-hidden="true" />}
                    <span>{achievement.category}</span>
                    {achievement.verificationUrl && (
                      <a href={achievement.verificationUrl} target="_blank" rel="noopener noreferrer"
                        aria-label={`Verify ServiceNow ${achievement.title} on Credly`}>
                        Credly <ArrowUpRight size={15} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </div>

        <div className="achievements-controls">
          <span className="achievements-scroll-hint">Scroll to explore</span>
          <span className="achievements-swipe-hint">Swipe to explore</span>
          <div className="achievements-progress" aria-hidden="true"><div ref={barRef} /></div>
          <div className="achievements-arrows">
            <button ref={previousRef} type="button" aria-label="Previous achievement" aria-controls="achievement-cards"
              onClick={() => scrollGallery.current?.(-1)}>
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
            <button ref={nextRef} type="button" aria-label="Next achievement" aria-controls="achievement-cards"
              onClick={() => scrollGallery.current?.(1)}>
              <ArrowRight size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
