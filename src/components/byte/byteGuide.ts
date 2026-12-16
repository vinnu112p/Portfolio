import { getLenis } from '../../lib/useLenis';
import { ASSETS } from '../../lib/assetsConfig';
import { featuredProjects, otherProjects } from '../projects/projectData';
import { toolFolders } from '../skills/toolData';

type Action = { label: string; target: string };
export type Answer = { text: string; actions: Action[] };
const action = (label: string, target: string): Action => ({ label, target });
const resume = action('Download résumé', ASSETS.resume);
const contact = action('Contact Vinayak', 'contact');
const overview = action('Featured projects', 'projects');
const profile = ASSETS.contact;
const linkedin = action('LinkedIn', profile.linkedin);
const github = action('GitHub', profile.github);
const email = action('Email Vinayak', 'mailto:' + profile.email);

const summaries = {
  nexhr: 'NexHR brings employee records, attendance and payroll together. It uses TypeScript and PostgreSQL.',
  goalflow: 'GoalFlow helps teams track goals. You can follow a task from submission to a manager’s approval in the live demo.',
  planora: 'Planora is a React trip planner for itineraries, shared budgets and checklists.',
  algopush: 'AlgoPush is a browser extension that sends accepted LeetCode solutions to GitHub.',
};
const projects = [
  ...featuredProjects.map(p => ({ ...p, summary: summaries[p.id], url: p.demo ?? p.repository })),
  ...otherProjects.map(p => ({ ...p, summary: p.description ?? 'Booyah Web is a motion-led Free Fire landing page.', url: p.href })),
];
const projectLink = (id: string) => action(projects.find(p => p.id === id)!.title, 'project-' + id);
const topics: [RegExp, string, Action[]][] = [
  [/\b(byte|who are you|what can you do)\b/, 'I’m Byte, Vinayak’s portfolio guide. I can find a project, show where he used a tool, or point you to his résumé.', [overview, action('Tools', 'skills'), resume]],
  [/\b(learning|next|goals)\b/, 'Vinayak plans to learn Next.js for Planora, Framer for ClaimPilot’s form and GitHub Actions for NexHR’s API tests.', [action('Learning plans', 'current-focus')]],
  [/\b(hire|hiring|available|availability|contact|internships?|opportunities|reach|collaborate|job)\b/, 'Vinayak is open to work. Send him the role or project details through the contact form or connect directly.', [contact, email, linkedin]],
  [/\b(resume|cv)\b/, 'Here’s Vinayak’s résumé. You can also jump to his freelance work.', [resume, action('Experience', 'experience')]],
  [/\b(ai|llms?|artificial intelligence|machine learning)\b/, 'RAG Pipeline finds passages to answer questions. Code Reviewer explains bugs, and Resume Analyzer checks a résumé against a job description.', [projectLink('rag-pipeline'), projectLink('code-reviewer'), projectLink('resume-analyzer')]],
  [/\b(front ?end|ui|design)\b/, 'Try Planora’s trip planner for React work or ClaimPilot for a Figma-to-ServiceNow workflow.', [action('Frontend keys', 'tools-0'), projectLink('planora'), projectLink('claimpilot')]],
  [/\b(back ?end|apis?|database|sql)\b/, 'NexHR connects attendance and payroll in PostgreSQL. Code Reviewer uses Express endpoints to send code to Gemini.', [action('Backend keys', 'tools-1'), projectLink('nexhr'), projectLink('code-reviewer')]],
  [/\b(clients?|experience|worked|freelance|shritu|professional)\b/, 'At Shritu Technology, Vinayak designed web and mobile interfaces, including the EasyOps product page.', [action('See experience', 'experience'), action('Visit Shritu', 'https://shritu.com/')]],
  [/\b(stack|skills?|tools?|languages?|technologies|tech|keyboard)\b/, 'Pick a keyboard folder to see the tools Vinayak uses and which projects they power.', toolFolders.map((folder, i) => action(folder.name, 'tools-' + i))],
  [/\b(projects?|work|built|demos?|portfolio|best|showcase)\b/, 'Explore four live projects, from payroll software to a browser extension. Pick one and I’ll take you there.', featuredProjects.map(p => projectLink(p.id))],
  [/^(hi|hello|hey|vinayak( patel)?|about)( byte)?$|\b(who is|about) (vinayak|him)|\b(student|education|study|background|college)\b/, 'Vinayak is a final-year computer science student. He builds full-stack apps, AI tools and browser extensions.', [action('About Vinayak', 'about-me'), overview, resume]],
];

export function answerQuestion(query: string): Answer {
  const q = query.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const compact = q.replaceAll(' ', '');
  if (/\bframer\b(?! motion)/.test(q)) return {
    text: 'Vinayak plans to use Framer to turn his Figma designs for ClaimPilot into a responsive claims form.',
    actions: [action('Learning plans', 'current-focus'), projectLink('claimpilot')],
  };
  if (/\b(age|aged|how old|years old|birthday|birth date|date of birth|born|dob)\b/.test(q)) {
    return { text: 'Vinayak hasn’t listed his age here. He’s a final-year computer science student.', actions: [action('About Vinayak', 'about-me'), contact] };
  }
  if (/\blinked? ?in\b/.test(q)) return { text: 'Here’s Vinayak Patel’s LinkedIn profile.', actions: [linkedin] };
  if (/\b(e ?mail|gmail)\b/.test(q)) return { text: 'You can reach Vinayak at ' + profile.email + '.', actions: [email, contact] };
  if (/\b(phone|mobile number|contact number|call him)\b/.test(q)) {
    return { text: 'Vinayak lists ' + profile.phone + ' for calls.', actions: [action('Call Vinayak', 'tel:' + profile.phone.replaceAll(' ', '')), contact] };
  }
  if (/\b(socials?|connect|instagram|insta|twitter|x profile)\b/.test(q)) {
    return { text: 'These are Vinayak’s public profiles.', actions: [linkedin, github, action('Instagram', profile.instagram), action('X', profile.x)] };
  }
  const project = projects.find(p => compact.includes(p.id.replaceAll('-', ''))) ??
    (/\brag\b/.test(q) ? projects.find(p => p.id === 'rag-pipeline') : undefined);
  const wantsCode = /\b(git ?hub|repos?|repositor(y|ies)|source code)\b/.test(q);
  if (wantsCode && project) {
    const repo = 'repository' in project ? project.repository : project.url.includes('github.com') ? project.url : null;
    return repo ? { text: 'Here’s the repository for ' + project.title + '.', actions: [action('View source', repo)] }
      : { text: 'I only have the live site for ' + project.title + '.', actions: [action('Live demo', project.url), github] };
  }
  if (wantsCode && !/\b(use|used|skills?|actions)\b/.test(q)) {
    return { text: 'You’ll find Vinayak’s public repositories on GitHub as vinnu112p.', actions: [github] };
  }
  if (project) return {
    text: project.summary,
    actions: [action('Show ' + project.title, 'project-' + project.id),
      action(project.url.includes('github.com') ? 'Repository' : 'Live demo', project.url)],
  };
  if (/\b(certificates?|credentials?|achievements?|badges?|certifications?|nptel|csa|cad)\b/.test(q)) return {
    text: 'Vinayak ranked in the top 1% in the NPTEL computer networks exam. His ServiceNow credentials cover system administration and application development.',
    actions: [action('Achievements', 'achievements'), action('Verified badges', 'badges')],
  };
  for (const [folder, group] of toolFolders.entries()) {
    const tool = group.tools.find(t => new RegExp('\\b' + t.name.toLowerCase().replace('.', ' ?') + '\\b').test(q));
    if (tool) return {
      text: 'Vinayak on ' + tool.name + ' — “' + tool.description + '”',
      actions: [action('Show ' + tool.name, 'tools-' + folder + '-' + group.tools.indexOf(tool)), ...(tool.projects ?? []).map(projectLink), ...(tool.name === 'GitHub' ? [github] : [])],
    };
  }
  const match = topics.find(([pattern]) => pattern.test(q));
  if (match) return { text: match[1], actions: match[2] };
  return { text: 'I couldn’t find that in the portfolio. Try a project name, a tool like Python, or ask about freelance work.', actions: [overview, contact] };
}

export function navigateTo(target: string, reduced: boolean) {
  const [, folder, key] = target.split('-');
  const section = document.getElementById(target.startsWith('tools-') ? 'skills' : target);
  if (!section) return;
  if (target.startsWith('tools-')) {
    section.querySelectorAll<HTMLButtonElement>('.tool-folders button')[Number(folder)]?.click();
    if (key) section.querySelectorAll<HTMLButtonElement>('.tool-key')[Number(key)]?.click();
  }
  const featured = section.closest<HTMLElement>('#projects');
  if (featured && target !== 'projects') {
    const button = featured.querySelector<HTMLButtonElement>('.project-index [aria-controls="' + target + '"]');
    button?.click();
    if (featured.hasAttribute('data-cinema')) return;
  }
  const destination = featured ?? section;
  const lenis = getLenis();
  // Leave room above the heading for the navigation and Byte's landing.
  const offset = destination.matches('#projects, #achievements') ? 0 :
    destination.matches('.other-card') ? (innerWidth < 1024 ? -132 : -168) : -76;
  if (lenis && !reduced) lenis.scrollTo(destination, { offset });
  else window.scrollTo({ top: destination.getBoundingClientRect().top + scrollY + offset, behavior: reduced ? 'instant' : 'smooth' });
}
