import React, { useEffect, useRef } from 'react';
import { motion as motionFramer, useMotionValue as useMotionValueFramer, useTransform as useTransformFramer } from 'framer-motion';
import { gsap } from 'gsap';
import { ArrowDownRight } from 'lucide-react';
import { useIsCompact, useReducedMotion } from '../../lib/useMediaQuery';
import './Hero.css';
import { ASSETS } from '../../lib/assetsConfig';
import { retryLocalImage } from '../../lib/media';
import { portraitSizes, portraitSrcSet } from '../../lib/portraits';

interface HeroProps {
  placeholderRef: React.RefObject<HTMLDivElement | null>;
  theme: 'dark' | 'light';
}

const bio = 'I build web apps and developer tools, from trip planning with Planora to syncing LeetCode solutions with AlgoPush.';

export function Hero(props: HeroProps) {
  const compact = useIsCompact();
  if (!compact) return <DesktopHero {...props} />;

  return (
    <section id="home" className="compact-hero" aria-labelledby="hero-title">
      <div className="compact-hero-copy">
        <p className="compact-hero-name">Vinayak Patel</p>
        <h1 id="hero-title"><span data-decode>Full-stack</span><br /><span data-decode>developer</span></h1>
        <p className="compact-hero-bio">{bio}</p>
        <a className="hero-project-link" href="#projects">
          View projects <ArrowDownRight size={18} aria-hidden="true" />
        </a>
      </div>
      <img
        className="compact-hero-portrait"
        src={ASSETS.hero[props.theme]}
        srcSet={portraitSrcSet[props.theme]}
        sizes={portraitSizes}
        onError={retryLocalImage}
        alt="Vinayak Patel"
        width="380"
        height="490"
        fetchPriority="high"
      />
    </section>
  );
}

const DesktopHero: React.FC<HeroProps> = ({ placeholderRef }) => {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const digitalRef = useRef<HTMLDivElement>(null);
  const designerRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const descRef = useRef<HTMLDivElement>(null);

  // Parallax mouse effect values using framer motion
  const mouseX = useMotionValueFramer(0);
  const mouseY = useMotionValueFramer(0);

  // Map mouse movement to subtle translations
  const textX = useTransformFramer(mouseX, [-500, 500], [-15, 15]);
  const textY = useTransformFramer(mouseY, [-500, 500], [-15, 15]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const width = window.innerWidth;
      const height = window.innerHeight;
      const x = clientX - width / 2;
      const y = clientY - height / 2;
      mouseX.set(x);
      mouseY.set(y);
    };

    const hero = containerRef.current;
    hero?.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => hero?.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  useEffect(() => {
    if (reducedMotion) return;
    const tl = gsap.timeline({ defaults: { ease: 'power4.out', duration: 1.2 } });

    tl.fromTo(
      [nameRef.current, digitalRef.current],
      { y: 60, opacity: 0 },
      { y: 0, opacity: 1, stagger: 0.15 }
    );

    tl.fromTo(
      [designerRef.current, descRef.current],
      { y: 60, opacity: 0 },
      { y: 0, opacity: 1, stagger: 0.15 },
      '-=0.8'
    );
    return () => { tl.revert(); };
  }, [reducedMotion]);

  return (
    <section
      id="home"
      ref={containerRef}
      className="hero-section"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        padding: '120px 24px 80px',
        overflow: 'hidden',
      }}
    >
      {/* Main Grid Wrapper matching image layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 380px 1fr',
          alignItems: 'center',
          width: '100%',
          maxWidth: '1400px', // Expanded layout width to give columns more breathing room
          zIndex: 1,
          gap: '20px',
        }}
        className="hero-grid"
      >
        {/* Left text column */}
        <motionFramer.div
          style={{
            x: textX,
            y: textY,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end', // Aligned to the right to anchor next to the card
            justifyContent: 'center',
            textAlign: 'right',
            paddingRight: '35px', // Exact symmetric gap from the card (matches paddingLeft on right)
          }}
          className="hero-left"
        >
          <div style={{ position: 'relative', display: 'inline-block' }}>
            {/* Name - Absolutely positioned above FULLSTACK on desktop, starts at leftmost edge */}
            <div 
              ref={nameRef} 
              className="hero-name-wrapper"
              style={{ 
                position: 'absolute', 
                bottom: '100%', 
                left: '15px', // Shifted slightly right to align perfectly with the "F" in FULLSTACK
                marginBottom: '12px',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
              }}
            >
              <h1
                id="hero-title"
                style={{
                  fontSize: 'clamp(1.6rem, 3.2vw, 2.4rem)', // Increased size
                  fontWeight: 700, // Antonio bold weight
                  letterSpacing: '0.08em',
                  color: 'var(--accent)',
                  fontFamily: 'var(--font-display)', // Antonio font
                  textTransform: 'uppercase',
                  margin: 0,
                  lineHeight: 1.1,
                }}
              >
                Vinayak Patel
              </h1>
            </div>
            {/* FULLSTACK */}
            <div ref={digitalRef} style={{ overflow: 'hidden' }}>
              <div
                data-decode
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(4.2rem, 7.8vw, 6.8rem)', // Increased size
                  lineHeight: 0.9,
                  fontWeight: 700, // Antonio bold weight
                  color: 'var(--text-primary)',
                  margin: 0,
                  padding: '0.05em 0', // Prevents clipping at top and bottom
                  letterSpacing: '0.01em',
                  whiteSpace: 'nowrap',
                }}
              >
                FULLSTACK
              </div>
            </div>
          </div>
        </motionFramer.div>

        {/* Center column - Portrait Image Placeholder */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '490px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
          className="hero-center"
        >
          <div
            ref={placeholderRef}
            style={{
              width: '100%',
              height: '100%',
              borderRadius: '32px',
              overflow: 'hidden',
              position: 'relative',
            }}
            className="hero-portrait-placeholder"
          >
          </div>
        </div>

        {/* Right text column */}
        <motionFramer.div
          style={{
            x: textX,
            y: textY,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            justifyContent: 'center',
            textAlign: 'left',
            paddingLeft: '35px', // Pulled closer to the card boundary
            paddingRight: '15px', // Prevents screen overflow
          }}
          className="hero-right"
        >
          <div style={{ position: 'relative', width: '100%' }}>
            {/* DEVELOPER */}
            <div ref={designerRef} style={{ overflow: 'hidden' }}>
              <div
                data-decode
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(4.2rem, 7.8vw, 6.8rem)', // Increased size
                  lineHeight: 0.9,
                  fontWeight: 700, // Antonio bold weight
                  color: 'var(--text-primary)',
                  margin: 0,
                  padding: '0.05em 0', // Prevents clipping at top and bottom
                  letterSpacing: '0.01em',
                  whiteSpace: 'nowrap',
                }}
              >
                DEVELOPER
              </div>
            </div>
            {/* Description - Absolutely positioned below DEVELOPER on desktop */}
            <div 
              ref={descRef} 
              className="hero-desc-wrapper"
              style={{ 
                position: 'absolute', 
                top: '100%', 
                left: '38%', // Starts under the second 'E' of DEVELOPER
                width: '62%', // Aligns right edge with 'R' of DEVELOPER (38% + 62% = 100%)
                marginTop: '16px',
                overflow: 'hidden',
              }}
            >
              <p
                style={{
                  color: 'var(--text-body)',
                  fontSize: '1.15rem',
                  lineHeight: '1.5',
                  margin: 0,
                  fontFamily: 'var(--font-body)',
                }}
              >
                {bio}
              </p>
            </div>
          </div>
        </motionFramer.div>
      </div>

      {/* Global CSS overrides for the layout grid responsiveness */}
      <style>{`
        /* Narrow desktop — the 3-column layout is still in use here, just
           tighter. Below 1024px the layout collapses to a single column, so
           this must not reach down into that range. */
        @media (min-width: 1024px) and (max-width: 1279px) {
          .hero-section {
            overflow: visible !important;
          }
          .hero-grid {
            grid-template-columns: 1fr 240px 1fr !important;
            gap: 8px !important;
            padding: 0 8px !important;
          }
          .hero-right {
            padding-left: 6px !important;
            padding-right: 6px !important;
            overflow: visible !important;
          }
          .hero-left {
            padding-right: 6px !important;
            overflow: visible !important;
          }
          .hero-center {
            max-width: 240px !important;
            height: 360px !important;
          }
          .hero-portrait-placeholder {
            max-width: 240px !important;
            height: 360px !important;
          }
          .hero-section .hero-left div div div,
          .hero-section .hero-right div div div {
            font-size: clamp(2.6rem, 4.2vw, 3.8rem) !important;
          }
          .hero-section .hero-left .hero-name-wrapper,
          .hero-section .hero-right .hero-desc-wrapper {
            position: static !important;
            width: auto !important;
            text-align: center !important;
            margin: 8px 0 0 !important;
          }
        }

      `}</style>
    </section>
  );
};
