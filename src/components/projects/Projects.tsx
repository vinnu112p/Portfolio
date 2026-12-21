import { useCallback, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, BriefcaseBusiness, Code2, Compass, GitPullRequest, Pause, Play, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getLenis } from '../../lib/useLenis';
import { useReducedMotion } from '../../lib/useMediaQuery';
import { localMedia, media, retryLocalImage } from '../../lib/media';
import { featuredProjects, otherProjects } from './projectData';
import type { OtherProject } from './projectData';
import './Projects.css';

const ProjectOrb = lazy(() => import('./ProjectOrb'));
const orbPreview = media('images/projects/orb.webp');

gsap.registerPlugin(ScrollTrigger);

const showcaseMedia = '(min-height: 620px) and (prefers-reduced-motion: no-preference)';
const finalHold = 0.18;
const transitionStart = 0.08;
const transitionDuration = 1 - 2 * transitionStart;

const projectIcons = { nexhr: BriefcaseBusiness, goalflow: Target, planora: Compass, algopush: GitPullRequest };
const projectEase = gsap.parseEase('sine.inOut');

function scrollToProject(trigger: ScrollTrigger, index: number) {
  const fraction = index / (featuredProjects.length - 1);
  const y = trigger.start + (trigger.end - trigger.start) * fraction;
  const lenis = getLenis();
  const distance = Math.abs(fraction - trigger.progress);
  if (lenis) lenis.scrollTo(y, { duration: 0.45 + distance * 0.7, easing: projectEase });
  else window.scrollTo({ top: y, behavior: 'smooth' });
}

function LivePreview({ url, title }: { url: string; title: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <iframe className="featured-live-preview" src={url} title={`${title} live website`}
      data-loaded={loaded}
      sandbox="allow-scripts allow-same-origin allow-forms"
      referrerPolicy="strict-origin-when-cross-origin" onLoad={() => setLoaded(true)} />
  );
}

function FeaturedProjects() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef<ScrollTrigger | null>(null);
  const currentRef = useRef(0);
  const [current, setCurrent] = useState(0);
  const [interactive, setInteractive] = useState(false);
  const [nearby, setNearby] = useState(false);

  useEffect(() => {
    const gallery = viewRef.current;
    if (!gallery) return;
    const observer = new IntersectionObserver(([entry]) => {
      gallery.classList.toggle('in-view', entry.isIntersecting);
      if (entry.isIntersecting) setNearby(true);
      if (!entry.isIntersecting) setInteractive(false);
    }, { rootMargin: '700px' });
    observer.observe(gallery);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const view = viewRef.current;
    if (!section || !view) return;

    const media = gsap.matchMedia();
    media.add(showcaseMedia, () => {
      section.dataset.cinema = 'true';
      const last = featuredProjects.length - 1;
      section.style.setProperty('--stack-length', String(last + finalHold));
      const cleanup = () => {
        section.style.removeProperty('--stack-length');
        delete section.dataset.cinema;
      };
      // Reserve the full sticky track for anchor navigation before measuring
      // or animating the offscreen cards.
      if (!nearby) return cleanup;

      const cards = Array.from(view.querySelectorAll<HTMLElement>('.featured-card'));
      const stage = view.closest<HTMLElement>('.featured-project-stage')!;
      const travel = () => Math.ceil(stage.getBoundingClientRect().bottom - view.getBoundingClientRect().top) + 2;
      const stack = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' } });
      gsap.set(cards, { force3D: true });
      gsap.set(cards.slice(1), { visibility: 'hidden' });
      cards.slice(1).forEach((incoming, chapter) => {
        const outgoing = cards[chapter];
        const start = chapter + transitionStart;
        // Each chapter has a short rest at both ends, even when played backwards.
        stack
          .fromTo(incoming, { y: travel }, {
            y: 0, duration: transitionDuration, immediateRender: false,
          }, start)
          .set(incoming, { visibility: 'visible' }, start)
          .fromTo(outgoing, { scale: 1, opacity: 1 }, {
            scale: 0.84, opacity: 0, duration: transitionDuration, immediateRender: false,
          }, start)
          .fromTo(outgoing.querySelector('.featured-soft'), { opacity: 0 }, {
            opacity: 1, duration: transitionDuration * 0.65, immediateRender: false,
          }, start + 0.1)
          .set(outgoing, { visibility: 'hidden' }, chapter + 1);
      });

      stack.eventCallback('onUpdate', () => {
        const active = Math.round(stack.time());
        if (currentRef.current !== active) {
          currentRef.current = active;
          setCurrent(active);
          setInteractive(false);
        }
      });

      // Lenis already interpolates desktop input. Only smooth native touch deltas.
      const trigger = ScrollTrigger.create({
        id: 'featured-project-showcase',
        trigger: section,
        animation: stack,
        scrub: window.matchMedia('(pointer: coarse)').matches ? 0.16 : true,
        invalidateOnRefresh: true,
        start: 'top top',
        // Leave the last project fully visible before the sticky stage releases.
        end: () => `+=${(section.offsetHeight - stage.offsetHeight) * last / (last + finalHold)}`,
      });
      positionRef.current = trigger;
      stack.progress(trigger.progress);
      currentRef.current = Math.round(stack.time());
      setCurrent(currentRef.current);
      setInteractive(false);

      // The compact header and preceding sections can reflow after GSAP's resize pass.
      const layout = new ResizeObserver(() => {
        const top = section.getBoundingClientRect().top + window.scrollY;
        if (Math.abs(top - trigger.start) > 1) trigger.refresh();
      });
      layout.observe(document.body);

      return () => {
        layout.disconnect();
        positionRef.current = null;
        cleanup();
      };
    });

    return () => media.revert();
  }, [nearby]);

  const selectProject = (index: number) => {
    setInteractive(false);
    const trigger = positionRef.current;
    if (!trigger) {
      currentRef.current = index;
      setCurrent(index);
      return;
    }
    scrollToProject(trigger, index);
  };

  return (
    <section id="projects" className="featured-projects" ref={sectionRef} aria-labelledby="projects-title"
      data-pending={!nearby || undefined}>
      <div className="featured-project-stage">
        <div className="work-shell work-header">
          <h2 id="projects-title">FEATURED PROJECTS</h2>
        </div>
        <div className="featured-project-gallery">
          <div className="featured-project-view" ref={viewRef}>
            {featuredProjects.map((project, index) => (
              <article className="featured-card" id={`project-${project.id}`} key={project.id}
                data-selected={current === index} aria-label={project.title} inert={current !== index}>
                <div className="featured-card-media">
                  <div className="featured-card-content">
                    <picture>
                      <source media="(max-width: 767px)" srcSet={project.preview.mobile} />
                      <img src={project.preview.image} alt={project.preview.alt} onError={retryLocalImage} loading="lazy" decoding="async" />
                    </picture>
                    {index < featuredProjects.length - 1 && (
                      <picture className="featured-soft" aria-hidden="true">
                        <source media="(max-width: 767px)" srcSet={project.preview.mobile} />
                        <img src={project.preview.image} alt="" onError={retryLocalImage} loading="lazy" decoding="async" />
                      </picture>
                    )}
                    {interactive && current === index && project.demo && (
                      <LivePreview url={project.demo} title={project.title} />
                    )}
                  </div>
                </div>
                <div className="featured-project-caption">
                  <h3>
                    <a href={project.demo ?? project.repository} target="_blank" rel="noreferrer">
                      {project.title} <ArrowUpRight size={20} aria-hidden="true" />
                    </a>
                  </h3>
                  {project.demo && (
                    <div className="preview-actions">
                      <button type="button" aria-pressed={current === index && interactive} aria-controls={`project-${project.id}`}
                        onClick={() => setInteractive(value => !value)}>
                        {current === index && interactive ? 'Exit preview' : 'Interact'}
                      </button>
                      <a href={project.repository} target="_blank" rel="noreferrer"
                        aria-label={`${project.title} source code`} title="Source code">
                        <Code2 size={18} aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
          <nav className="project-index" aria-label="Featured project selector">
            {featuredProjects.map((project, index) => {
              const Icon = projectIcons[project.id];
              return (
                <button type="button" key={project.id} onClick={() => selectProject(index)}
                  aria-label={project.title} title={project.title} aria-controls={`project-${project.id}`}
                  aria-current={index === current ? 'true' : undefined}>
                  <Icon size={17} aria-hidden="true" />
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </section>
  );
}

function ProjectVideo({ video, poster, title }: { video: string; poster: string; title: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const visible = useRef(false);
  const manualPreference = useRef<boolean | null>(null);
  const reducedMotion = useReducedMotion();
  const [playing, setPlaying] = useState(false);

  const play = useCallback((element: HTMLVideoElement) => {
    if (!element.hasAttribute('src')) element.src = video;
    void element.play().catch(() => setPlaying(false));
  }, [video]);

  useEffect(() => {
    const element = videoRef.current;
    if (!element) return;
    manualPreference.current = null;

    // preload="none" only applies to video data. Fetch the poster on approach.
    const posterObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      element.poster = poster;
      posterObserver.disconnect();
    }, { rootMargin: '600px' });
    posterObserver.observe(element);

    const observer = new IntersectionObserver(([entry]) => {
      visible.current = entry.intersectionRatio >= 0.35;
      if (!visible.current) {
        if (reducedMotion) manualPreference.current = null;
        element.pause();
      } else if (manualPreference.current ?? !reducedMotion) {
        play(element);
      } else {
        element.pause();
      }
    }, { threshold: 0.35 });
    observer.observe(element);

    return () => {
      posterObserver.disconnect();
      observer.disconnect();
      element.pause();
    };
  }, [reducedMotion, play, poster]);

  return (
    <>
      <video ref={videoRef} preload="none" muted loop playsInline aria-hidden="true"
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onError={({ currentTarget }) => {
          setPlaying(false);
          const fallback = localMedia(currentTarget.src);
          if (fallback === currentTarget.src) return;
          currentTarget.src = fallback;
          if (visible.current && (manualPreference.current ?? !reducedMotion)) play(currentTarget);
        }} />
      <button type="button" className="project-video-toggle"
        aria-label={`${playing ? 'Pause' : 'Play'} ${title} preview`}
        onClick={() => {
          const element = videoRef.current;
          if (!element) return;
          manualPreference.current = element.paused;
          if (element.paused) play(element);
          else element.pause();
        }}>
        {playing ? <Pause size={19} aria-hidden="true" /> : <Play size={19} aria-hidden="true" />}
      </button>
    </>
  );
}

function OtherCard({ project }: { project: OtherProject }) {
  const reducedMotion = useReducedMotion();
  const wide = project.id === 'booyah-web';
  const id = `project-${project.id}`;
  const content = (
    <>
      <div className="other-card-media">
        {project.video ? (
          <ProjectVideo video={project.video} poster={project.image} title={project.title} />
        ) : (
          <img src={project.image} alt="" onError={retryLocalImage} width="1152" height="720" loading="lazy" decoding="async" />
        )}
      </div>
      <a className="other-card-caption" href={project.href} target="_blank" rel="noreferrer"
        aria-label={`Visit ${project.title}${wide ? '' : ' on GitHub'}`} aria-description={project.description}>
        <h3>{project.id === 'claimpilot' ? <>Claim<wbr />Pilot</> : project.title}</h3>
        <ArrowUpRight aria-hidden="true" />
      </a>
    </>
  );

  if (!wide) return <article className="other-card" id={id}>{content}</article>;

  return (
    <motion.article className="other-card other-card--wide" id={id}
      initial={reducedMotion ? false : { opacity: 0, y: 44 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.13 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}>
      {content}
    </motion.article>
  );
}

function OtherProjects() {
  const introRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [approached, setApproached] = useState(false);
  const [gridNearby, setGridNearby] = useState(false);

  useEffect(() => {
    if (reducedMotion || gridNearby || !gridRef.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setGridNearby(true);
    }, { rootMargin: '800px' });
    observer.observe(gridRef.current);
    return () => observer.disconnect();
  }, [reducedMotion, gridNearby]);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid || reducedMotion || !gridNearby) return;

    const context = gsap.context(() => {
      const cards = grid.querySelectorAll<HTMLElement>('.other-card:not(.other-card--wide)');
      const reveals = Array.from(cards, (card, index) => {
        // Horizontal movement leaves the card's vertical trigger position stable.
        return gsap.fromTo(card, {
          xPercent: index % 2 === 0 ? -55 : 55,
          opacity: 0,
          pointerEvents: 'none',
        }, {
          xPercent: 0,
          opacity: 1,
          pointerEvents: 'auto',
          ease: 'sine.inOut',
          scrollTrigger: {
            trigger: card,
            start: 'top 86%',
            end: 'top 39%',
            scrub: 0.85,
          },
        });
      });

      // Sections above the gallery can reflow after the viewport resize event.
      const measureTop = () => Math.round(grid.getBoundingClientRect().top + window.scrollY);
      let top = measureTop();
      const layout = new ResizeObserver(() => {
        const nextTop = measureTop();
        if (top === nextTop) return;
        top = nextTop;
        reveals.forEach(reveal => reveal.scrollTrigger?.refresh());
      });
      layout.observe(document.body);
      return () => layout.disconnect();
    }, grid);

    return () => context.revert();
  }, [reducedMotion, gridNearby]);

  useEffect(() => {
    if (reducedMotion || approached || !introRef.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setApproached(true);
      observer.disconnect();
    }, { rootMargin: '96px' });
    observer.observe(introRef.current);
    return () => observer.disconnect();
  }, [approached, reducedMotion]);

  return (
    <section id="other-projects" className="other-projects" aria-labelledby="other-projects-title">
      <div className="work-shell project-interlude" ref={introRef}>
        <div className="project-orb" aria-hidden="true">
          <img className="project-orb-fallback" alt="" src={orbPreview} onError={retryLocalImage} loading="lazy" />
          {approached && !reducedMotion && <Suspense fallback={null}><ProjectOrb /></Suspense>}
        </div>
        <div className="project-interlude-copy">
          <h2 id="other-projects-title">Other projects</h2>
          <p>A Free Fire fan site and tools for document search, code review, résumé feedback, and insurance claims.</p>
          <a className="work-jump" href="#project-booyah-web">Explore the gallery <ArrowDownRight size={17} aria-hidden="true" /></a>
        </div>
      </div>
      <div className="work-shell other-project-grid" ref={gridRef}>
        {otherProjects.map(project => <OtherCard project={project} key={project.id} />)}
      </div>
    </section>
  );
}

export function Projects() {
  return (
    <div className="projects-showcase">
      <FeaturedProjects />
      <OtherProjects />
    </div>
  );
}
