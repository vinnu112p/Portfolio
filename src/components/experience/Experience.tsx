import React, { useRef, useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Check } from 'lucide-react';

interface TimelineEntry {
  title: string;
  content: React.ReactNode;
}

/* ─── Aceternity-inspired Timeline (vanilla CSS, portfolio theme) ─── */

const Timeline: React.FC<{ data: TimelineEntry[] }> = ({ data }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (containerRef.current) {
      setHeight(containerRef.current.scrollHeight);
    }
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 80%', 'end 50%'],
  });

  const heightTransform = useTransform(scrollYProgress, [0, 1], [0, height]);
  const opacityTransform = useTransform(scrollYProgress, [0, 0.1], [0, 1]);

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      {data.map((item, index) => (
        <div
          key={index}
          style={{
            display: 'flex',
            gap: '40px',
            paddingBottom: index === data.length - 1 ? '0' : '80px',
            position: 'relative',
          }}
          className="timeline-row"
        >
          {/* Left column: sticky date label + dot */}
          <div
            style={{
              position: 'sticky',
              top: '120px',
              alignSelf: 'flex-start',
              zIndex: 10,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              minWidth: '140px',
            }}
            className="timeline-sticky-label"
          >
            {/* Glowing dot */}
            <div
              style={{
                width: '14px',
                height: '14px',
                borderRadius: '50%',
                backgroundColor: 'var(--accent)',
                boxShadow: '0 0 12px var(--accent), 0 0 24px var(--exp-accent-dim-border)',
                border: '2px solid var(--bg-color)',
                position: 'relative',
                zIndex: 2,
              }}
            />
            {/* Date text */}
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.4rem, 3vw, 2rem)',
                color: 'var(--text-primary)',
                marginTop: '16px',
                whiteSpace: 'nowrap',
                letterSpacing: '0.04em',
              }}
            >
              {item.title}
            </h3>
          </div>

          {/* Right column: content */}
          <div style={{ flex: 1, paddingTop: '4px' }}>
            {/* Mobile-only date header */}
            <h3
              className="timeline-mobile-title"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.6rem',
                color: 'var(--text-primary)',
                marginBottom: '24px',
                display: 'none',
              }}
            >
              {item.title}
            </h3>
            {item.content}
          </div>
        </div>
      ))}

      {/* Animated scroll beam line */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: '69px', /* center of the 140px sticky label */
          width: '2px',
          height: `${height}px`,
          background: 'var(--border-color)',
          overflow: 'hidden',
        }}
        className="timeline-beam-track"
      >
        <motion.div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: heightTransform,
            opacity: opacityTransform,
            background: 'linear-gradient(to bottom, var(--accent), var(--exp-accent-dim), transparent)',
            borderRadius: '9999px',
          }}
        />
      </div>
    </div>
  );
};

/* ─── Experience Section ─── */

export const Experience: React.FC = () => {
  const fadeUp = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  };

  const responsibilities = [
    "Designed the company's main website landing page for a modern corporate presence.",
    "Designed and structured the Shritu EasyOps product page layout.",
    "Developed the user interface and user flows for the company's mobile application.",
    "Created the interface for the Shritu Fusion page (other services by the company, currently under development).",
    "Conducted research on AI integration and intelligent automation opportunities."
  ];

  const contributions = [
    "Delivered production-ready high-fidelity web and mobile layouts.",
    "Created custom interactive templates for new services under development (Fusion).",
    "Provided technical research and designs for future AI feature integrations."
  ];



  const timelineData: TimelineEntry[] = [
    {
      title: '2026',
      content: (
        <div>
          {/* Role & Company */}
          <motion.div {...fadeUp}>
            <div
              style={{
                display: 'inline-block',
                padding: '4px 14px',
                borderRadius: '9999px',
                backgroundColor: 'var(--exp-accent-dim-bg)',
                border: '1px solid var(--exp-accent-dim-border)',
                marginBottom: '12px',
              }}
            >
              <span
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: 'var(--accent)',
                  fontFamily: 'var(--font-body)',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                }}
              >
                Freelance Developer
              </span>
            </div>
            <h4
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.6rem, 3vw, 2.4rem)',
                color: 'var(--text-primary)',
                margin: '0 0 8px',
                letterSpacing: '0.03em',
              }}
            >
              Shritu Technology Pvt Ltd
            </h4>
          </motion.div>

          {/* Description */}
          <motion.p
            {...fadeUp}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number], delay: 0.1 }}
            style={{
              fontSize: '1.05rem',
              lineHeight: '1.7',
              color: 'var(--text-body)',
              fontFamily: 'var(--font-body)',
              fontWeight: 300,
              marginBottom: '32px',
              maxWidth: '640px',
            }}
          >
            I worked on <a href="https://shritu.com/" target="_blank" rel="noreferrer" style={{ color: 'var(--accent)', textDecoration: 'underline', textUnderlineOffset: '3px' }}>Shritu’s website</a>, product pages, and mobile interface. I also researched where automation could help the team.
          </motion.p>

          {/* Responsibilities */}
          <motion.div {...fadeUp} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number], delay: 0.15 }}>
            <h5
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '1rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                marginBottom: '16px',
                letterSpacing: '0.02em',
              }}
            >
              Responsibilities
            </h5>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '32px' }}>
              {responsibilities.map((item, idx) => (
                <li
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    fontSize: '0.95rem',
                    color: 'var(--text-body)',
                    fontFamily: 'var(--font-body)',
                  }}
                >
                  <span
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--exp-accent-dim-bullet)',
                      border: '1px solid var(--accent)',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Check size={11} strokeWidth={3} style={{ color: 'var(--accent)' }} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Key Contributions Block */}
          <motion.div
            {...fadeUp}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number], delay: 0.2 }}
            style={{
              backgroundColor: 'var(--exp-accent-dim-card)',
              border: '1px solid var(--exp-accent-dim-card-border)',
              borderRadius: '16px',
              padding: '24px',
              marginBottom: '40px',
            }}
          >
            <h5
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '1rem',
                fontWeight: 600,
                color: 'var(--accent)',
                marginBottom: '16px',
                letterSpacing: '0.02em',
              }}
            >
              Key Contributions
            </h5>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {contributions.map((item, idx) => (
                <li
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '0.9rem',
                    color: 'var(--text-body)',
                    fontFamily: 'var(--font-body)',
                  }}
                >
                  <span style={{ color: 'var(--accent)', fontSize: '0.85rem' }}>✦</span>
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>



        </div>
      ),
    },
  ];

  return (
    <section
      id="experience"
      style={{
        padding: 'var(--section-padding, 120px 24px 140px)',
        borderTop: '1px solid var(--border-color)',
        backgroundColor: 'var(--bg-color)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div className="container">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
          style={{ marginBottom: 'var(--section-heading-gap, 80px)', maxWidth: '600px' }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(3rem, 6vw, 4.5rem)',
              lineHeight: 0.95,
              fontWeight: 'bold',
              color: 'var(--text-primary)',
              margin: '0 0 20px',
            }}
          >
            PROFESSIONAL EXPERIENCE
          </h2>
        </motion.div>

        {/* Timeline */}
        <Timeline data={timelineData} />
      </div>

      {/* Responsive overrides */}
      <style>{`
        @media (max-width: 767px) {
          .timeline-sticky-label {
            display: none !important;
          }
          .timeline-mobile-title {
            display: block !important;
          }
          .timeline-row {
            gap: 0 !important;
            padding-left: 24px !important;
          }
          .timeline-beam-track {
            left: 6px !important;
          }
        }
      `}</style>
    </section>
  );
};
