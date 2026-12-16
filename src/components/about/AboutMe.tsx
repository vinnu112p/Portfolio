import React from 'react';
import { ASSETS } from '../../lib/assetsConfig';
import { retryLocalImage } from '../../lib/media';
import { ResumeDownload } from './ResumeDownload';

interface AboutMeProps {
  placeholderRef: React.RefObject<HTMLDivElement | null>;
  theme: 'dark' | 'light';
}

export const AboutMe: React.FC<AboutMeProps> = ({ placeholderRef, theme }) => {
  const stats = [
    { value: '2+', label: 'Years Learning & Building' },
    { value: '10+', label: 'Projects Completed' },
    { value: '100+', label: 'Hours of Development' }
  ];

  const skills = [
    'Frontend Development',
    'Backend Development',
    'Java Development',
    'AI Applications',
    'Database Design',
    'Problem Solving'
  ];

  return (
    <section
      id="about-me"
      style={{
        padding: 'var(--section-padding, 120px 24px 140px)',
        borderTop: '1px solid var(--border-color)',
        backgroundColor: 'var(--bg-color)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.2fr 1fr',
            gap: '60px',
            alignItems: 'flex-start',
            textAlign: 'left',
          }}
          className="aboutme-grid"
        >
          {/* Left Column - Content */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {/* Header & Bio */}
            <div>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(3.2rem, 6vw, 4.8rem)',
                  lineHeight: 0.95,
                  fontWeight: 'bold',
                  color: 'var(--text-primary)',
                  margin: '0 0 20px',
                }}
              >
                ABOUT ME
              </h2>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  fontSize: '1.15rem',
                  lineHeight: '1.6',
                  color: 'var(--text-body)',
                  fontFamily: 'var(--font-body)',
                  fontWeight: 300,
                }}
              >
                <p>
                  I'm Vinayak, a computer science student. I designed web and mobile interfaces
                  for Shritu Technology and built GoalFlow to help teams track their goals.
                </p>
                <p>
                  I also compete in programming contests and work on tools for other developers.
                </p>
              </div>
            </div>

            {/* Stats Row */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '20px',
                borderTop: '1px solid var(--border-color)',
                borderBottom: '1px solid var(--border-color)',
                padding: '24px 0',
              }}
              className="aboutme-stats"
            >
              {stats.map((stat, idx) => (
                <div key={idx}>
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 'clamp(2.8rem, 5vw, 4.2rem)',
                      color: 'var(--accent)',
                      lineHeight: '1',
                      fontWeight: 'bold',
                      display: 'block',
                    }}
                  >
                    {stat.value}
                  </span>
                  <span
                    style={{
                      fontSize: '0.85rem',
                      color: 'var(--text-secondary)',
                      fontWeight: 500,
                      lineHeight: '1.3',
                      display: 'block',
                      marginTop: '4px',
                    }}
                  >
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Skills Badges */}
            <div>
              <h3
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  marginBottom: '16px',
                }}
              >
                Core Skills
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {skills.map((skill, idx) => (
                  <span
                    key={idx}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '9999px',
                      backgroundColor: 'rgba(255,255,255,0.03)',
                      border: '1px solid var(--border-color)',
                      fontSize: '0.85rem',
                      color: 'var(--text-secondary)',
                      fontFamily: 'var(--font-body)',
                    }}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <ResumeDownload />
          </div>

          {/* Right Column - Sticky Portrait Card Placeholder */}
          <div
            className="aboutme-portrait-col"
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
              className="aboutme-portrait-placeholder"
            >
              {/* Mobile portrait fallback */}
              <img
                src={ASSETS.hero[theme]}
                onError={retryLocalImage}
                loading="lazy"
                alt="Portrait preview"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center 20%',
                }}
                className="mobile-portrait-fallback"
              />
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 1024px) {
          .mobile-portrait-fallback {
            display: none !important;
          }
        }
        @media (max-width: 1023px) {
          .aboutme-portrait-placeholder {
            border: 1px solid var(--border-color) !important;
            box-shadow: 0 12px 24px rgba(0,0,0,0.2) !important;
          }
          .aboutme-grid {
            grid-template-columns: 1fr !important;
            gap: 48px !important;
          }
          .aboutme-portrait-placeholder {
            max-width: 320px !important;
            height: 410px !important;
            margin: 0 auto !important;
          }
        }
        @media (max-width: 767px) {
          .aboutme-portrait-col {
            display: none !important;
          }
          .aboutme-grid {
            gap: 24px !important;
          }
        }
      `}</style>
    </section>
  );
};
