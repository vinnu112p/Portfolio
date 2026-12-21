import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';
import { Workshop, type Demo } from './Workshop';
import { MEDIA, matches, useIsCompact, useReducedMotion } from '../../lib/useMediaQuery';

interface ServicesProps {
  placeholderRef: React.RefObject<HTMLDivElement | null>;
  workshopHost: HTMLDivElement | null;
  onHeightChange: () => void;
}

interface AccordionItem {
  id: Demo;
  title: string;
  items: string[];
  techStack: string[];
}

export const Services: React.FC<ServicesProps> = ({ placeholderRef, onHeightChange, workshopHost }) => {
  const [selected, setSelected] = useState<Demo>(1);
  const [expanded, setExpanded] = useState(true);
  const interacted = useRef(false);
  const [preview, setPreview] = useState<Demo | null>(null);
  const containerRef = useRef<HTMLElement>(null);
  const compact = useIsCompact();
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(containerRef.current!);
    return () => observer.disconnect();
  }, []);

  const accordionItems: AccordionItem[] = [
    {
      id: 1,
      title: 'Full-Stack Applications',
      items: [
        'Responsive Frontend Development',
        'Backend API Development',
        'Authentication Systems',
        'Database Integration',
        'Deployment & Optimization'
      ],
      techStack: ['HTML', 'CSS', 'JavaScript', 'React', 'Flask', 'SQLAlchemy']
    },
    {
      id: 2,
      title: 'AI-Powered Products',
      items: [
        'Resume Analysis Systems',
        'AI Integrations',
        'Smart Recommendations',
        'Automation Workflows'
      ],
      techStack: ['Python', 'OpenAI APIs', 'Vector Databases']
    },
    {
      id: 3,
      title: 'Java & DSA Solutions',
      items: [
        'Object-Oriented Programming',
        'Collections Framework',
        'Problem Solving',
        'Data Structures',
        'Algorithms'
      ],
      techStack: ['Java', 'JDBC', 'DSA']
    },
    {
      id: 4,
      title: 'Modern Web Experiences',
      items: [
        'Interactive Websites',
        'Responsive Design',
        'GSAP Animations',
        'UI Engineering'
      ],
      techStack: ['HTML', 'CSS', 'JavaScript', 'GSAP', 'Tailwind CSS']
    }
  ];

  // Keep the selected demo when its row collapses or a temporary preview ends.
  const active = preview ?? selected;
  const toggleAccordion = (id: Demo) => {
    interacted.current = true;
    setSelected(id);
    setExpanded(!expanded || selected !== id);
  };

  // The previous panel can collapse above the user's tap. Measure after it settles.
  const revealWorkshop = () => {
    const button = containerRef.current?.querySelector('.services-btn[aria-expanded=true]');
    const screen = button?.nextElementSibling?.querySelector('.byte-workshop');
    if (!button || !screen) return;
    if (button.getBoundingClientRect().top < 76 || screen.getBoundingClientRect().bottom > innerHeight) {
      button.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' });
    }
  };

  useEffect(() => {
    if (reduced || !interacted.current) return;
    const timer = window.setTimeout(onHeightChange, 350);
    return () => window.clearTimeout(timer);
  }, [selected, expanded, compact, reduced, onHeightChange]);

  return (
    <section
      id="about" // Maintain ID for observers and navigation
      ref={containerRef}
      style={{
        padding: 'var(--section-padding, 120px 24px 140px)',
        borderTop: '1px solid var(--border-color)',
        backgroundColor: 'var(--bg-color)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        {/* Main Grid Wrapper */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.2fr 1fr',
            gap: '60px',
            alignItems: 'flex-start',
            textAlign: 'left',
          }}
          className="services-grid"
        >
          {/* Left Column - Services & Accordion */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div>
              <h2
                className="services-heading"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(2.5rem, 5.2vw, 4.2rem)', // Adjusted size to fit beautifully
                  lineHeight: 0.95,
                  fontWeight: 'bold',
                  color: 'var(--text-primary)',
                  margin: '0 0 20px',
                }}
              >
                WHAT I BUILD
              </h2>
            </div>

            {/* Accordion list */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {accordionItems.map((item) => {
                const isOpen = expanded && selected === item.id;
                const isHovered = preview === item.id;
                return (
                  <div
                    key={item.id}
                    onMouseEnter={() => { if (!matches(MEDIA.isTouch)) setPreview(item.id); }}
                    onMouseLeave={() => setPreview(null)}
                    className={`services-row ${isHovered ? 'is-hovered' : ''}`}
                    style={{
                      borderBottom: '1px solid var(--border-color)',
                      position: 'relative',
                    }}
                  >
                    <button
                      aria-expanded={isOpen}
                      onFocus={event => { if (event.target.matches(':focus-visible')) setPreview(item.id); }}
                      onBlur={() => setPreview(null)}
                      onClick={() => toggleAccordion(item.id)}
                      className="services-btn"
                      style={{
                        width: '100%',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: 'none',
                        border: 'none',
                        textAlign: 'left',
                        cursor: 'pointer',
                        fontFamily: 'var(--font-display)',
                        fontSize: '1.8rem',
                        letterSpacing: '0.05em',
                        position: 'relative',
                        zIndex: 1,
                      }}
                    >
                      <span>
                        {item.title}
                      </span>
                      <ChevronDown size={20} className="services-chevron" aria-hidden="true" />
                    </button>

                    {/* Collapsible content */}
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={reduced ? undefined : { height: 0, opacity: 0 }}
                          transition={{ duration: reduced ? 0 : 0.3, ease: 'easeInOut' }}
                          onAnimationComplete={compact ? target => {
                            if (typeof target === 'object' && 'height' in target && target.height === 'auto') {
                              requestAnimationFrame(revealWorkshop);
                            }
                          } : undefined}
                          style={{ overflow: 'hidden', position: 'relative', zIndex: 1 }}
                        >
                          {compact && <Workshop demo={item.id} playing={visible && !reduced} compact />}
                          <div style={{ padding: '4px 8px 20px' }}>
                            <ul
                              style={{
                                listStyle: 'none',
                                padding: 0,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '10px',
                                marginBottom: '20px',
                              }}
                            >
                              {item.items.map((bullet, idx) => (
                                <li
                                  key={idx}
                                  className="services-bullet"
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    fontSize: '0.95rem',
                                    color: 'var(--text-body)',
                                    fontFamily: 'var(--font-body)',
                                    transition: 'color 0.2s ease',
                                  }}
                                >
                                  <span
                                    className="services-check-circle"
                                    style={{
                                      width: '18px',
                                      height: '18px',
                                      borderRadius: '50%',
                                      backgroundColor: 'var(--exp-accent-dim-bullet, rgba(216,255,79,0.1))',
                                      border: '1px solid var(--accent)',
                                      display: 'flex',
                                      justifyContent: 'center',
                                      alignItems: 'center',
                                      flexShrink: 0,
                                      transition: 'background-color 0.2s ease, border-color 0.2s ease',
                                    }}
                                  >
                                    <Check size={10} strokeWidth={3} className="services-check-icon" style={{ color: 'var(--accent)', transition: 'color 0.2s ease' }} />
                                  </span>
                                  {bullet}
                                </li>
                              ))}
                            </ul>

                            {/* Tech Stack tags */}
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                              {item.techStack.map((tech, idx) => (
                                <span
                                  key={idx}
                                  className="services-tech-tag"
                                  style={{
                                    padding: '4px 12px',
                                    borderRadius: '9999px',
                                    backgroundColor: 'rgba(255,255,255,0.03)',
                                    border: '1px solid var(--border-color)',
                                    fontSize: '0.8rem',
                                    color: 'var(--text-secondary)',
                                    fontFamily: 'var(--font-body)',
                                    transition: 'background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease',
                                  }}
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column - Sticky Portrait Card Placeholder */}
          <div
            className="services-portrait-col"
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'flex-start',
              perspective: '1200px',
              width: '100%',
              height: '520px',
              paddingTop: '60px',
            }}
          >
            <div
              ref={placeholderRef}
              style={{
                width: '100%',
                maxWidth: '380px',
                height: '490px',
                borderRadius: '32px',
                overflow: 'hidden',
                position: 'relative',
              }}
              className="services-portrait-placeholder"
            >
              {!compact && reduced && <Workshop demo={active} playing={false} />}
            </div>
          </div>
        </div>
      </div>

      {workshopHost && !compact && createPortal(
        <Workshop demo={active} playing={visible} />, workshopHost
      )}

      <style>{`
        .services-btn {
          min-height: 48px;
          padding: 24px 0;
          gap: 16px;
          color: var(--text-primary);
          transition: color .2s ease;
        }
        .services-btn::before {
          content: '';
          position: absolute;
          inset: 4px -12px;
          border-radius: 14px;
          z-index: -1;
          background: color-mix(in srgb, var(--accent) 8%, transparent);
          opacity: 0;
          transition: opacity .22s ease;
        }
        .services-btn span { transition: transform .24s ease; }
        .services-chevron {
          flex: none;
          color: var(--text-secondary);
          transition: color .2s, transform .25s ease;
        }
        .services-btn[aria-expanded=true] .services-chevron { transform: rotate(180deg); }
        .services-btn[aria-expanded=true], .services-row.is-hovered .services-btn {
          color: var(--interactive-accent);
        }
        .services-btn[aria-expanded=true] .services-chevron,
        .services-row.is-hovered .services-chevron { color: inherit; }
        .services-row.is-hovered .services-btn::before { opacity: 1; }
        .services-row.is-hovered .services-btn span { transform: translateX(5px); }
        .services-btn:focus-visible { outline: 2px solid var(--interactive-accent); outline-offset: 2px; }
        @media (prefers-reduced-motion: reduce) {
          .services-btn, .services-btn span, .services-btn::before, .services-chevron { transition: none; }
          .services-row.is-hovered .services-btn span { transform: none; }
        }
        @media (max-width: 1023px) {
          .services-btn { padding-block: 12px; scroll-margin-top: 8px; }
          .services-portrait-col { display: none !important; }
          .services-grid { grid-template-columns: 1fr !important; }
        }
        .services-heading {
          white-space: nowrap;
        }
        @media (max-width: 1023px) {
          .services-heading {
            white-space: normal !important;
          }
        }
      `}</style>
    </section>
  );
};
