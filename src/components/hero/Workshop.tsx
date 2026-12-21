import { memo, useEffect, useRef, useState } from 'react';
import { media, retryLocalSvgImage } from '../../lib/media';
import { WorkshopScreen } from './WorkshopScreen';
import { demos, type Demo } from './workshopDemos';
import './Workshop.css';

export type { Demo };
const studio = media('images/byte-studio.webp', 760);

export const Workshop = memo(function Workshop({ demo, playing, compact = false }: {
  demo: Demo; playing: boolean; compact?: boolean;
}) {
  const screen = useRef<SVGSVGElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const target = screen.current;
    if (!target) return;
    // The desktop screen faces away until the user scrolls to Services.
    // SVG images don't support the native lazy-loading attribute.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setReady(true);
      observer.disconnect();
    }, { rootMargin: compact ? '96px' : '-1px' });
    observer.observe(compact ? target : (document.getElementById('about') ?? target));
    return () => observer.disconnect();
  }, [compact]);

  // Monitor and face positions use the native coordinates of the studio photograph.
  return <svg ref={screen} className="byte-workshop" data-playing={playing} data-compact={compact}
    role="img" aria-label={'Byte at his desk demonstrating ' + demos[demo].title + ' — ' + demos[demo].detail}
    viewBox={compact ? '0 138 1122 1080' : '0 0 1122 1402'} preserveAspectRatio="none">
    {ready && <>
      <image href={studio} onError={retryLocalSvgImage} width="1122" height="1402" />
      <svg x="42" y="234" width="1038" height="566" viewBox="0 0 520 284" preserveAspectRatio="none">
        <WorkshopScreen demo={demo} />
      </svg>
      <g transform="translate(902 981)" fill="var(--studio-eyes)">
        <g className="studio-look">
          <g className="studio-blink">
            <rect x="-50" y="-29" width="22" height="42" rx="11" />
            <rect x="28" y="-29" width="22" height="42" rx="11" />
          </g>
          <path d="M-14 26q14 13 28 0" fill="none" stroke="var(--studio-eyes)" strokeLinecap="round" strokeWidth="7" />
        </g>
      </g>
    </>}
  </svg>;
});
