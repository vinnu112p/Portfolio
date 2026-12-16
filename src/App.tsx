import { useState, useEffect, useRef, useCallback, memo } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { Byte } from './components/byte/Byte';
import { PortfolioIntro } from './components/layout/PortfolioIntro';
import { Navbar } from './components/layout/Navbar';
import { useLenis } from './lib/useLenis';
import { MEDIA, matches, useIsCompact, useIsTouch, useReducedMotion } from './lib/useMediaQuery';
import { Analytics } from '@vercel/analytics/react';
import { ASSETS } from './lib/assetsConfig';
import { retryLocalImage } from './lib/media';
import { Hero } from './components/hero/Hero';
import { Services } from './components/hero/Services';
import { AboutMe } from './components/about/AboutMe';
import { Experience } from './components/experience/Experience';
import { Projects } from './components/projects/Projects';
import { Skills } from './components/skills/Skills';
import { Achievements } from './components/achievements/Achievements';
import { BadgeShowcase } from './components/achievements/BadgeShowcase';
import { CurrentFocus } from './components/experience/CurrentFocus';
import { Contact } from './components/contact/Contact';
import { GrainyBackground } from './components/layout/GrainyBackground';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Identifies the ScrollTrigger this component owns, so cleanup stays scoped. */
const CARD_TRIGGER_ID = 'app-portrait-card-trigger';

const MemoHero = memo(Hero);
const MemoServices = memo(Services);
const MemoAboutMe = memo(AboutMe);
const MemoExperience = memo(Experience);
const MemoProjects = memo(Projects);
const MemoSkills = memo(Skills);
const MemoAchievements = memo(Achievements);
const MemoBadgeShowcase = memo(BadgeShowcase);
const MemoCurrentFocus = memo(CurrentFocus);
const MemoContact = memo(Contact);

function App() {
  useLenis();

  const isCompact = useIsCompact();
  const isTouch = useIsTouch();
  const reducedMotion = useReducedMotion();

  // A full-screen animated canvas is never worth it on a phone-sized viewport,
  // on a touch device, or for someone who asked for less motion. Derived from
  // the media hooks so it re-evaluates when the viewport changes.
  const showGrain = !isCompact && !isTouch && !reducedMotion;

  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [activeSection, setActiveSection] = useState<string>('home');
  const [showIntro, setShowIntro] = useState(() => !reducedMotion && !window.location.hash && window.scrollY === 0);
  const isLoading = showIntro && !reducedMotion;
  const finishIntro = useCallback(() => setShowIntro(false), []);
  const [isHiRemoved, setIsHiRemoved] = useState<boolean>(false);
  const [isHeroHovered, setIsHeroHovered] = useState<boolean>(false);

  // Scroll Progress Bar logic
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  // Refs for 3-placeholder ScrollTrigger transition
  const heroPlaceholderRef = useRef<HTMLDivElement>(null);
  const servicesPlaceholderRef = useRef<HTMLDivElement>(null);
  const [workshopHost, setWorkshopHost] = useState<HTMLDivElement | null>(null);
  const aboutPlaceholderRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);

  // Sync theme with body/document. The cross-fade class is only present while a
  // switch is actually happening — see the note on .theme-switching in index.css.
  const isFirstThemePaint = useRef(true);
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);

    if (isFirstThemePaint.current) {
      isFirstThemePaint.current = false;
      return;
    }

    root.classList.add('theme-switching');
    const timer = window.setTimeout(() => root.classList.remove('theme-switching'), 450);
    return () => window.clearTimeout(timer);
  }, [theme]);

  // Scroll after the gallery has measured its pinned sections.
  useEffect(() => {
    if (isLoading || !window.location.hash || window.scrollY !== 0) return;
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target) return;

    const frame = requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [isLoading]);

  // Listen for scroll to fade out/in the 'Hi' badge in the hero section.
  // Reads are coalesced into a rAF so a fast wheel spin cannot queue up dozens
  // of layout reads ahead of the next paint.
  useEffect(() => {
    let frame = 0;
    let removed: boolean | null = null;

    const handleScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const next = window.scrollY > 80;
        if (next !== removed) {
          removed = next;
          setIsHiRemoved(next);
        }
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Update the cursor directly so pointer movement never re-renders the page.
  useEffect(() => {
    if (isLoading || isTouch || isCompact || reducedMotion) return;

    const cursor = cursorRef.current;
    if (!cursor) return;

    gsap.set(cursor, { x: -100, y: -100 });

    const xTo = gsap.quickTo(cursor, 'x', { duration: 0.3, ease: 'power3.out' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: 0.3, ease: 'power3.out' });

    const handleMouseMove = (e: MouseEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
    };

    const handleMouseOver = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return;
      const control = e.target.closest('a, button, [role="button"], input, textarea, select');
      cursor.classList.toggle('state-pointer', Boolean(control));
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseover', handleMouseOver, { passive: true });

    return () => {
      xTo.tween.kill();
      yTo.tween.kill();
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, [isLoading, isTouch, isCompact, reducedMotion]);

  // Intersection Observer for active section highlighting
  useEffect(() => {
    if (isLoading) return;

    const sections = ['home', 'about', 'about-me', 'experience', 'projects', 'skills', 'achievements', 'current-focus', 'contact'];
    const observers = sections.map((sectionId) => {
      const element = document.getElementById(sectionId);
      if (!element) return null;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveSection(
              sectionId === 'about-me' ? 'about' :
                sectionId === 'current-focus' ? 'focus' :
                  sectionId
            );
          }
        },
        {
          rootMargin: '-50% 0px -50% 0px',
        }
      );

      observer.observe(element);
      return { observer, element };
    });

    return () => {
      observers.forEach((obs) => {
        if (obs) {
          obs.observer.unobserve(obs.element);
        }
      });
    };
  }, [isLoading]);

  // ScrollTrigger card layout transition setup (using native sticky track layout)
  const initScrollTrigger = useCallback(() => {
    if (matches(MEDIA.isCompact) || matches(MEDIA.prefersReducedMotion)) {
      ScrollTrigger.getById(CARD_TRIGGER_ID)?.kill();
      if (cardRef.current) gsap.set(cardRef.current, { clearProps: 'transform' });
      // Expanding a service also changes the start of the mobile galleries.
      ScrollTrigger.refresh();
      return;
    }

    if (
      !heroPlaceholderRef.current ||
      !servicesPlaceholderRef.current ||
      !aboutPlaceholderRef.current ||
      !wrapperRef.current ||
      !cardRef.current
    ) {
      return;
    }

    const wrapperRect = wrapperRef.current.getBoundingClientRect();
    const wrapperHeight = wrapperRect.height;
    const totalScroll = wrapperHeight - window.innerHeight;

    if (totalScroll <= 0) return;

    // Kill existing ScrollTriggers created by App.tsx to avoid duplication
    ScrollTrigger.getById(CARD_TRIGGER_ID)?.kill();

    // Calculate vertical scroll landmarks based on centers of placeholders
    const wrapperTop = wrapperRect.top + window.scrollY;
    const wrapperCenterX = wrapperRect.left + wrapperRect.width / 2;

    const servicesRect = servicesPlaceholderRef.current.getBoundingClientRect();
    const servicesCenterX = servicesRect.left + servicesRect.width / 2;
    const servicesCenterY = servicesRect.top + window.scrollY + servicesRect.height / 2;
    const S_services = servicesCenterY - wrapperTop - window.innerHeight / 2;

    const aboutRect = aboutPlaceholderRef.current.getBoundingClientRect();
    const aboutCenterY = aboutRect.top + window.scrollY + aboutRect.height / 2;
    const S_about = aboutCenterY - wrapperTop - window.innerHeight / 2;

    // Dynamically calculate horizontal translation to align centers perfectly
    // The placeholder centers are in the right columns, which places the card further to the right.
    const translationX = servicesCenterX - wrapperCenterX;

    // Position card initially at center of the viewport (aligns with Hero centered placeholder)
    gsap.set(cardRef.current, {
      position: 'relative',
      x: 0,
      y: 0,
      z: 0,
      width: '100%',
      height: '100%',
      rotationZ: 0,
      rotationY: 0,
      rotationX: 0,
      opacity: 1,
      transformPerspective: 1200,
    });

    // Relative timeline progress positions (clamped 0 to 1)
    const p_services = Math.max(0.05, Math.min(0.95, S_services / totalScroll));
    const p_about = Math.max(p_services + 0.1, Math.min(0.98, S_about / totalScroll));

    // Create scroll-linked timeline
    const tl = gsap.timeline({
      scrollTrigger: {
        id: CARD_TRIGGER_ID,
        trigger: wrapperRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
      },
    });

    tl.duration(1.0);

    // Phase 1: Hero → Services (0 → p_services)
    // Translate right + flip 180° continuously
    tl.to(cardRef.current, {
      x: translationX,
      rotationZ: -6,
      rotationY: 166, // 180° flip - 14° tilt to face left
      rotationX: 4,
      transformPerspective: 1200,
      duration: p_services,
      ease: 'none',
    }, 0);

    // Z-depth lift during Phase 1
    tl.to(cardRef.current, {
      z: 120,
      duration: p_services * 0.5,
      ease: 'none',
    }, 0);
    tl.to(cardRef.current, {
      z: 0,
      duration: p_services * 0.5,
      ease: 'none',
    }, p_services * 0.5);


    // Phase 2: Services → About Me (p_services → p_about)
    // Flip another 180° continuously — NO PAUSE between sections
    tl.to(cardRef.current, {
      x: translationX,
      rotationZ: -6,
      rotationY: 346, // 360° - 14° tilt to face left
      rotationX: 4,
      transformPerspective: 1200,
      duration: p_about - p_services,
      ease: 'none',
    }, p_services);

    // Z-depth lift during Phase 2
    tl.to(cardRef.current, {
      z: 120,
      duration: (p_about - p_services) * 0.5,
      ease: 'none',
    }, p_services);
    tl.to(cardRef.current, {
      z: 0,
      duration: (p_about - p_services) * 0.5,
      ease: 'none',
    }, p_services + (p_about - p_services) * 0.5);

    // Phase 3: Stay pinned in About Me — card remains visible, no fade out
    tl.to(cardRef.current, {
      duration: 1.0 - p_about,
      ease: 'none',
    }, p_about);

    // Force ScrollTrigger index refresh
    ScrollTrigger.refresh();
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(initScrollTrigger, 50);

    // Debounce the rebuild. Every rebuild reads layout and calls
    // ScrollTrigger.refresh(), and resize fires continuously while a window is
    // dragged or the device toolbar animates open — rebuilding on each event
    // meant dozens of full layout passes back to back.
    let resizeTimer: number;
    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(initScrollTrigger, 200);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      window.clearTimeout(timeoutId);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      // Leave the scroll triggers owned by other sections active.
      ScrollTrigger.getById(CARD_TRIGGER_ID)?.kill();
    };
  }, [initScrollTrigger, reducedMotion, isCompact]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <>
      {/* Sleek Horizontal Scroll Progress Bar & Track */}
      <div
        className="scroll-progress-track"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '2px',
          backgroundColor: 'var(--border-color)',
          zIndex: 99999,
          pointerEvents: 'none',
        }}
      />
      <motion.div
        className="scroll-progress-bar"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '2px',
          backgroundColor: 'var(--accent)',
          transformOrigin: '0%',
          scaleX,
          zIndex: 100000,
          pointerEvents: 'none',
        }}
      />

      {!isTouch && !isCompact && !reducedMotion && (
        <div ref={cursorRef} className="custom-cursor" aria-hidden="true" />
      )}

      <div className="grain-overlay" />

      {/* Animated Grainy Canvas Background (dark mode, desktop, motion allowed) */}
      {theme === 'dark' && showGrain && <GrainyBackground />}

      {isLoading && <PortfolioIntro onDone={finishIntro} />}

      {/* Keep the page mounted so the portrait, fonts and sections load during the intro. */}
      <div inert={isLoading}>
          <Navbar activeSection={activeSection} setActiveSection={setActiveSection} theme={theme} onToggleTheme={toggleTheme} />
          {!isLoading && <Byte />}

          {/* Global Floating Theme Toggle Button (Centered Bottom, Reduced Size) */}
          {!isCompact && !isTouch && <div
            style={{
              position: 'fixed',
              bottom: '30px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 999, // below footer which has 99999
            }}
            className="global-theme-toggle"
          >
            <button
              onClick={toggleTheme}
              aria-label="Toggle Light/Dark Theme"
              style={{
                width: '36px',
                height: '20px',
                borderRadius: '9999px',
                backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
                border: '1px solid var(--border-color)',
                position: 'relative',
                cursor: 'pointer',
                outline: 'none',
                padding: '2px',
                display: 'flex',
                alignItems: 'center',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                backdropFilter: 'blur(8px)',
              }}
            >
              <motion.div
                layout
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                style={{
                  width: '14px',
                  height: '14px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent)',
                  position: 'absolute',
                  left: theme === 'dark' ? 'calc(100% - 17px)' : '3px',
                }}
              />
            </button>
          </div>}

          {/* Scroll-Linked Animation Wrapper (Hero + Services + AboutMe) */}
          <div ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>

            {/* Absolute container that tracks the scroll-story height.
                Not rendered at all below the desktop breakpoint — CSS used to
                display:none it, which still paid for the DOM, the 3D layers and
                the intro GSAP timeline on every phone. */}
            {!isCompact && (
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  pointerEvents: 'none',
                  zIndex: 100,
                }}
              >
                {/* Sticky container pinned to viewport */}
                <div
                  style={{
                    position: reducedMotion ? 'absolute' : 'sticky',
                    width: '100%',
                    top: 0,
                    height: '100vh',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {/* Stacking wrapper to keep the badge outside the 3D transformed card but aligned with it */}
                  <div
                    style={{
                      position: 'relative',
                      width: 'var(--portrait-width, 380px)',
                      height: 'var(--portrait-height, 490px)',
                      zIndex: 100,
                    }}
                    onMouseEnter={() => setIsHeroHovered(true)}
                    onMouseLeave={() => setIsHeroHovered(false)}
                  >
                    {/* Global Transitioning Portrait Card (Double-Sided) */}
                    <div
                      ref={cardRef}
                      className="shared-portrait-card"
                      style={{
                        pointerEvents: 'auto',
                        transformStyle: 'preserve-3d',
                        width: '100%',
                        height: '100%',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                      }}
                    >
                      {/* Front face */}
                      <div className="card-face card-face-front">
                        <img
                          src={ASSETS.hero[theme]}
                          onError={retryLocalImage}
                          alt="Vinayak Patel"
                          fetchPriority="high"
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            objectPosition: 'center 20%',
                          }}
                        />
                      </div>

                      <div className="card-face card-face-back" ref={setWorkshopHost} />

                      {/* 3D Extrusion Thickness Layers (forms the physical depth rim).
                        Halved from 12 to 6: each one is a full-size layer inside a
                        preserve-3d context, so every layer is re-rasterised on each
                        frame of the flip. Six reads identically at this scale and
                        costs half the raster work. The inset shadow now lives only
                        on the innermost layer — it was invisible on the others. */}
                      {Array.from({ length: 6 }).map((_, idx) => (
                        <div
                          key={idx}
                          className="card-thickness-layer"
                          style={{
                            position: 'absolute',
                            inset: 0,
                            backgroundColor: theme === 'light' ? '#dedede' : '#141416',
                            borderRadius: '32px',
                            transform: `translateZ(${-3 + idx * 1.08}px)`,
                            pointerEvents: 'none',
                            border: theme === 'light'
                              ? '1px solid rgba(0, 0, 0, 0.04)'
                              : '1px solid rgba(255, 255, 255, 0.015)',
                            boxShadow: idx === 0
                              ? (theme === 'light'
                                ? '0 0 10px rgba(0, 0, 0, 0.05) inset'
                                : '0 0 15px rgba(0, 0, 0, 0.3) inset')
                              : undefined,
                          }}
                        />
                      ))}
                    </div>

                    {/* Repositioned Draggable green badge with solid hand print icon */}
                    <AnimatePresence>
                      {!isHiRemoved && (
                        <motion.div
                          className="hi-badge-container"
                          initial={{ opacity: 1, scale: 1 }}
                          exit={{
                            opacity: 0,
                            scale: 0.7,
                            transition: { duration: 0.5, ease: 'easeInOut' }
                          }}
                          style={{
                            position: 'absolute',
                            bottom: '-38px',
                            left: '-26px',
                            zIndex: 200, // Rendered cleanly with deliberate sticker depth
                            pointerEvents: 'auto',
                          }}
                        >
                          <motion.div
                            drag
                            dragConstraints={{ left: -120, right: 120, top: -120, bottom: 200 }}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            style={{
                              width: '96px',
                              height: '96px',
                              borderRadius: '50%',
                              backgroundColor: 'var(--accent)',
                              border: '4px solid var(--bg-html)',
                              display: 'flex',
                              justifyContent: 'center',
                              alignItems: 'center',
                              cursor: 'grab',
                              boxShadow: '0 12px 28px rgba(0, 0, 0, 0.35), 0 0 0 1px var(--border-color)',
                            }}
                          >
                            <div style={{
                              fontFamily: 'var(--font-body)',
                              fontSize: '1.8rem',
                              fontWeight: 700,
                              color: 'var(--accent-text)',
                              display: 'flex',
                              justifyContent: 'center',
                              alignItems: 'center',
                              width: '100%',
                              height: '100%',
                              position: 'relative',
                              userSelect: 'none',
                            }}>
                              <AnimatePresence mode="wait">
                                {isHeroHovered ? (
                                  <motion.div
                                    key="hand"
                                    initial={{ scale: 0.5, rotate: -30, opacity: 0 }}
                                    animate={{
                                      scale: 1,
                                      rotate: [0, -15, 15, -15, 15, 0],
                                      opacity: 1
                                    }}
                                    exit={{ scale: 0.5, rotate: 30, opacity: 0 }}
                                    transition={{ duration: 0.45, ease: 'easeOut' }}
                                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                  >
                                    {/* Waving hand print SVG (matches Hero page hand icon exactly) */}
                                    <svg width="40" height="40" viewBox="0 0 24 24" fill="var(--accent-text)" xmlns="http://www.w3.org/2000/svg">
                                      <path d="M12 2c-.55 0-1 .45-1 1v7.15l-1.38-.92c-.55-.36-1.29-.29-1.76.18-.47.47-.54 1.21-.18 1.76l3.37 5.05c1.45 2.17 3.88 3.46 6.5 3.46h.45c1.1 0 2-.9 2-2V9c0-.55-.45-1-1-1s-1 .45-1 1v2h-1V6.5c0-.55-.45-1-1-1s-1 .45-1 1V11h-1V4.5c0-.55-.45-1-1-1s-1 .45-1 1V11h-1V4.5c0-.55-.45-1-1-1s-1 .45-1 1V2z" />
                                    </svg>
                                  </motion.div>
                                ) : (
                                  <motion.span
                                    key="text"
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.8, opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                  >
                                    Hi
                                  </motion.span>
                                )}
                              </AnimatePresence>
                            </div>
                          </motion.div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            )}

            <MemoHero placeholderRef={heroPlaceholderRef} theme={theme} />
            <MemoServices placeholderRef={servicesPlaceholderRef} onHeightChange={initScrollTrigger}
              workshopHost={reducedMotion ? null : workshopHost} />
            <MemoAboutMe placeholderRef={aboutPlaceholderRef} theme={theme} />
          </div>

          <MemoExperience />
          <MemoProjects />
          <MemoSkills theme={theme} />
          <MemoAchievements />
          <MemoBadgeShowcase theme={theme} />
          <MemoCurrentFocus />
          <MemoContact theme={theme} />
      </div>

      <Analytics />
    </>
  );
}

export default App;
