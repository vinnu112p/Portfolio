import { ASSETS } from '../../lib/assetsConfig';
import { media } from '../../lib/media';

export interface FeaturedProject {
  id: 'nexhr' | 'goalflow' | 'planora' | 'algopush';
  title: string;
  preview: { image: string; mobile: string; alt: string };
  repository: string;
  demo?: string;
}

const account = ASSETS.contact.github;
const projectImage = (name: string) => media(`images/projects/${name}.webp`);

export const featuredProjects: FeaturedProject[] = [
  {
    id: 'nexhr',
    title: 'NexHR',
    preview: {
      image: media('images/projects/nexhr.png'),
      mobile: media('images/projects/nexhr-mobile.webp'),
      alt: 'NexHR payroll platform',
    },
    repository: `${account}/NexHR`,
    demo: 'https://nexhr-platform.vercel.app/',
  },
  {
    id: 'goalflow',
    title: 'GoalFlow',
    preview: {
      image: media('images/projects/goalflow.png'),
      mobile: media('images/projects/goalflow-mobile.webp'),
      alt: 'GoalFlow goal tracking platform',
    },
    repository: `${account}/GoalFlow`,
    demo: 'https://goal-flows.vercel.app/',
  },
  {
    id: 'planora',
    title: 'Planora',
    preview: {
      image: media('images/projects/planora.webp'),
      mobile: media('images/projects/planora-mobile.webp'),
      alt: 'Planora travel planning website',
    },
    repository: `${account}/Planora`,
    demo: 'https://goplanora.vercel.app/',
  },
  {
    id: 'algopush',
    title: 'AlgoPush',
    preview: {
      image: media('images/projects/algopush.webp'),
      mobile: media('images/projects/algopush-mobile.webp'),
      alt: 'AlgoPush, a browser extension that syncs LeetCode solutions to GitHub',
    },
    repository: `${account}/AlgoPush`,
    demo: 'https://algopush.vercel.app/',
  },
];

export interface OtherProject {
  id: string;
  title: string;
  description?: string;
  image: string;
  video?: string;
  href: string;
}

export const otherProjects: OtherProject[] = [
  {
    id: 'booyah-web',
    title: 'Booyah Web',
    image: projectImage('booyah'),
    video: media('videos/booyah.mp4'),
    href: 'https://booyah-web.vercel.app/',
  },
  {
    id: 'rag-pipeline',
    title: 'RAG Pipeline',
    description: 'Ask a question and get an answer grounded in passages from your documents.',
    image: projectImage('rag-pipeline'),
    video: media('videos/rag.mp4'),
    href: `${account}/RAG`,
  },
  {
    id: 'code-reviewer',
    title: 'Code Reviewer',
    description: 'Paste in code to find bugs, see why they happen, and review suggested fixes.',
    image: projectImage('code-reviewer-preview'),
    video: media('videos/codereviewer.mp4'),
    href: `${account}/Code_Reviewer`,
  },
  {
    id: 'claimpilot',
    title: 'ClaimPilot',
    description: 'Track motor insurance claims in ServiceNow from the first report to settlement.',
    image: projectImage('claimpilot-video-poster'),
    video: media('videos/claimpilot.mp4'),
    href: `${account}/ClaimPilot`,
  },
  {
    id: 'resume-analyzer',
    title: 'Resume Analyzer',
    description: 'Compare a résumé with a job description to spot matching skills and gaps.',
    image: projectImage('resume-analyzer-video-poster'),
    video: media('videos/resumeanalyzer.mp4'),
    href: `${account}/Resume_Analyzer`,
  },
];
