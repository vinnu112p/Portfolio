import { featuredProjects } from '../projects/projectData';
import { media, retryLocalSvgImage } from '../../lib/media';
import type { Demo } from './workshopDemos';

const nexhr = featuredProjects.find(project => project.id === 'nexhr')!;
const planora = featuredProjects.find(project => project.id === 'planora')!;
const ragPreview = media('images/projects/rag.webp');

export function WorkshopScreen({ demo }: { demo: Demo }) {
  return <g key={demo} className="workshop-example" fill="#f1f1ef" fontFamily="var(--font-body)">
    <rect width="520" height="284" rx="6" fill="#101112" />
    {demo === 1 && <LandingPage image={nexhr.preview.image} />}
    {demo === 2 && <Retrieval />}
    {demo === 3 && <Sort />}
    {demo === 4 && <LandingPage image={planora.preview.image} />}
  </g>;
}

function LandingPage({ image }: { image: string }) {
  return <image href={image} onError={retryLocalSvgImage} width="520" height="284" preserveAspectRatio="xMidYMin slice" opacity=".95" />;
}

function Retrieval() {
  return <>
    <image href={ragPreview} onError={retryLocalSvgImage} width="520" height="284" preserveAspectRatio="xMidYMid slice" />
    <text x="20" y="36" fontWeight="600" fontSize="25" letterSpacing="-1">RAG Pipeline</text>
    <text x="21" y="59" fontSize="15" fill="#b8beba">Document search</text>
    <g className="workshop-flow" stroke="#d5fa9c" strokeWidth="3" strokeLinecap="round"
      strokeDasharray="6 94" fill="none">
      <path pathLength="100" d="M128 220L195 185Q204 180 191 173L170 162Q155 154 175 146L232 119" />
      <path pathLength="100" d="M232 119L342 162 340 123 451 65" />
    </g>
  </>;
}

function Sort() {
  const values = [5, 2, 8, 3, 7, 4, 6, 1];
  const passes = [2, 4, 8].map(size => values.flatMap((_, i) =>
    i % size === 0 ? values.slice(i, i + size).sort((a, b) => a - b) : []));
  return <>
    <text x="28" y="47" fontWeight="600" fontSize="31" letterSpacing="-1.1">Merge sort</text>
    <text x="492" y="44" textAnchor="end" fill="#bcbfc2" fontSize="19">Java</text>
    <path d="M28 68H492" stroke="#353638" />
    {values.map((v, i) => <g key={v} transform={'translate(' + (32 + i * 58) + ' 0)'}>
      <g className="workshop-sort" style={{
        '--pair': (passes[0].indexOf(v) - i) * 58 + 'px',
        '--half': (passes[1].indexOf(v) - i) * 58 + 'px',
        '--sorted': (passes[2].indexOf(v) - i) * 58 + 'px',
      } as React.CSSProperties}>
        <rect width="44" y={218 - v * 16} height={v * 16} rx="4" fill="#ddd6c5" opacity={.24 + v * .09} />
        <text x="22" y="251" textAnchor="middle" fontSize="21">{v}</text>
      </g>
    </g>)}
  </>;
}
