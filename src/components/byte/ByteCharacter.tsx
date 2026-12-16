import { useId } from 'react';

export function ByteCharacter() {
  const id = useId();
  const shell = 'url(#' + id + '-shell)';
  return (
    <svg className="byte-figure" viewBox="0 0 80 80" aria-hidden="true">
      <defs>
        <linearGradient id={id + '-shell'} x2=".18" y2="1">
          <stop stopColor="var(--byte-highlight)" />
          <stop offset=".55" stopColor="var(--byte-shell)" />
          <stop offset="1" stopColor="var(--byte-shade)" />
        </linearGradient>
        <linearGradient id={id + '-glass'} x2=".3" y2="1">
          <stop stopColor="#35373b" /><stop offset="1" stopColor="#101114" />
        </linearGradient>
      </defs>
      <ellipse cx="40" cy="78" rx="26" ry="2" fill="#080909" opacity=".45" />
      <g stroke="#111215" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path className="byte-legs" d="M29 59v15m22-15v15" stroke="#888" strokeWidth="5" />
        <path className="byte-feet" d="M32 72q-11-4-13 4q0 3 13 2zM48 72q11-4 13 4q0 3-13 2z" fill={shell} />
        <g className="byte-shell">
          <path d="M40 22l5-12" stroke="var(--byte-metal, #85868a)" strokeWidth="4" />
          <circle cx="46" cy="8" r="5" fill="var(--accent)" />
          <g className="byte-left-hand">
            <path d="M17 43Q6 45 6 57" stroke="var(--byte-metal, #85868a)" strokeWidth="5" fill="none" />
            <circle cx="7" cy="58" r="5" fill="var(--accent)" />
          </g>
          <g className="byte-hand">
            <path d="M63 43Q74 45 74 57" stroke="var(--byte-metal, #85868a)" strokeWidth="5" fill="none" />
            <circle cx="73" cy="58" r="5" fill="var(--accent)" />
          </g>
          <path d="M14 31Q15 19 27 18Q40 16 53 18Q65 19 66 31L69 52Q70 64 58 65H22Q10 64 11 52Z" fill={shell} />
          <rect x="17" y="25" width="46" height="31" rx="12" fill={'url(#' + id + '-glass)'} />
          <path d="M22 35Q23 29 30 29h15" stroke="white" opacity=".18" fill="none" strokeWidth="1.8" />
          <g className="byte-face" stroke="none" fill="var(--byte-eyes)">
            <g className="byte-eyes">
              <rect x="28" y="34" width="6" height="11" rx="3" />
              <rect x="46" y="34" width="6" height="11" rx="3" />
            </g>
            <path d="M36 47q4 4 8 0" stroke="var(--byte-eyes)" strokeWidth="2" fill="none" />
          </g>
          <g className="byte-reaction" stroke="var(--byte-eyes)" strokeWidth="3.2" fill="none">
            <g className="byte-alert" fill="var(--byte-eyes)" stroke="none">
              <path d="M36 33Q36 30 40 30T44 33L42.5 43Q40 45 37.5 43Z" />
              <circle cx="40" cy="48" r="3" />
            </g>
            <g className="byte-surprised">
              <circle cx="30" cy="38" r="3.5" /><circle cx="50" cy="38" r="3.5" />
              <ellipse cx="40" cy="47" rx="2.4" ry="3" />
            </g>
            <path className="byte-dizzy" d="M25 34l8 8m0-8-8 8m22-8 8 8m0-8-8 8M34 49l4-3 4 3 4-3" />
            <path className="byte-happy" d="M24 40q5-10 10 0m12 0q5-10 10 0M35 46q5 7 10 0" />
          </g>
          <path d="M36 60h8" strokeWidth="2" opacity=".6" />
        </g>
      </g>
    </svg>
  );
}
