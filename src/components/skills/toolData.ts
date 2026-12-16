import {
  siReact, siTypescript, siJavascript, siTailwindcss, siFigma, siVite,
  siNodedotjs, siExpress, siOpenjdk, siPostgresql, siDocker, siPostman, siRender,
  siPython, siGooglegemini, siLangchain, siMongodb, siMysql, siGit, siGithub, siVercel,
} from 'simple-icons';
import { featuredProjects, otherProjects } from '../projects/projectData';

export interface Tool {
  name: string;
  icon: { path: string };
  description: string;
  projects?: string[];
}

// Only show project links where there's an example in the gallery.
export const toolProjects = [
  ...featuredProjects.map(({ id, title, demo, repository }) => ({ id, title, href: demo ?? repository })),
  ...otherProjects,
];

// Stitch via asvg. Groq and OpenAI via Lobe Icons. See public/icon-credits.txt.
const stitch = { path: 'M6 8h12a4 4 0 0 1 0 8H6a4 4 0 0 1 0-8Zm4 5a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm4 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z' };
const serviceNow = { path: 'M1 13a11 11 0 1 1 22 0c0 7-4 9-7 7a8 8 0 0 0-8 0c-3 2-7 0-7-7ZM7 13a5 5 0 1 0 10 0a5 5 0 1 0-10 0Z' };
const groq = { path: 'M12.036 2c-3.853-.035-7 3-7.036 6.781-.035 3.782 3.055 6.872 6.908 6.907h2.42v-2.566h-2.292c-2.407.028-4.38-1.866-4.408-4.23-.029-2.362 1.901-4.298 4.308-4.326h.1c2.407 0 4.358 1.915 4.365 4.278v6.305c0 2.342-1.944 4.25-4.323 4.279a4.375 4.375 0 01-3.033-1.252l-1.851 1.818A7 7 0 0012.029 22h.092c3.803-.056 6.858-3.083 6.879-6.816v-6.5C18.907 4.963 15.817 2 12.036 2z' };
const openai = { path: 'M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z' };
const database = { path: 'M2 5a10 4 0 1 0 20 0A10 4 0 1 0 2 5Zm0 4q10 5 20 0v4q-10 6-20 0Zm0 7q10 5 20 0v4q-10 6-20 0Z' };

const git: Tool = { name: 'Git', icon: siGit, description: 'I work on changes in branches and check the diff before merging.', projects: ['planora', 'nexhr'] };
const github: Tool = { name: 'GitHub', icon: siGithub, description: 'AlgoPush sends accepted LeetCode solutions straight to a GitHub repository.', projects: ['algopush'] };

// Keep the last column fixed and fit eight folder-specific keys in the existing case.
function layout(top: [Tool, Tool, Tool, Tool], bottom: [Tool, Tool, Tool, Tool]) {
  return [...top, git, ...bottom, github];
}

export const toolFolders = [
  {
    name: 'Frontend',
    tools: layout([
      { name: 'React', icon: siReact, description: 'I built Planora’s trip planner with reusable components for itineraries, shared budgets and checklists.', projects: ['planora', 'code-reviewer'] },
      { name: 'TypeScript', icon: siTypescript, description: 'I use types to keep employee and payroll records consistent across NexHR.', projects: ['nexhr'] },
      { name: 'JavaScript', icon: siJavascript, description: 'I use JavaScript to send code from the editor to the review API and display the feedback.', projects: ['code-reviewer', 'planora'] },
      { name: 'Tailwind CSS', icon: siTailwindcss, description: 'I use responsive utilities to adapt Planora’s trip forms to small screens.', projects: ['planora'] },
    ], [
      { name: 'Figma', icon: siFigma, description: 'I laid out the steps for reporting an incident, adding photos and reviewing a claim on desktop and mobile.', projects: ['claimpilot'] },
      { name: 'Stitch', icon: stitch, description: 'I use Google Stitch to try a few screen layouts from a short brief before refining the design in Figma.' },
      { name: 'Vite', icon: siVite, description: 'I preview React changes locally and build the frontend for deployment.', projects: ['planora'] },
      { name: 'Vercel', icon: siVercel, description: 'I deploy my frontends on Vercel so visitors can try them directly.', projects: ['nexhr', 'goalflow'] },
    ]),
  },
  {
    name: 'Backend',
    tools: layout([
      { name: 'Node.js', icon: siNodedotjs, description: 'I run API calls on the server so model credentials stay out of the browser.', projects: ['code-reviewer', 'planora'] },
      { name: 'Express', icon: siExpress, description: 'I built REST endpoints that accept code and return review suggestions from Gemini.', projects: ['code-reviewer'] },
      { name: 'Java', icon: siOpenjdk, description: 'I use Java to practise algorithms and compare how different data structures handle the same problem.' },
      { name: 'PostgreSQL', icon: siPostgresql, description: 'I link employees, attendance and payroll records in relational tables.', projects: ['nexhr', 'planora'] },
    ], [
      { name: 'Docker', icon: siDocker, description: 'I package an app with its dependencies so I can run it in a clean environment.' },
      { name: 'Postman', icon: siPostman, description: 'I test API requests with valid and missing fields to check the response and error messages.' },
      { name: 'ServiceNow', icon: serviceNow, description: 'I use ServiceNow to track a claim from the incident report through inspection and settlement.', projects: ['claimpilot'] },
      { name: 'Render', icon: siRender, description: 'I host NexHR’s REST API and WebSocket server on Render.', projects: ['nexhr'] },
    ]),
  },
  {
    name: 'AI & Data',
    tools: layout([
      { name: 'Python', icon: siPython, description: 'I extract text from documents and split it into passages for search.', projects: ['rag-pipeline', 'resume-analyzer'] },
      { name: 'LangChain', icon: siLangchain, description: 'I connect document loading, embedding and retrieval so answers can reference the source text.', projects: ['rag-pipeline'] },
      { name: 'Gemini', icon: siGooglegemini, description: 'I use Gemini to review code for bugs and compare résumés with job descriptions.', projects: ['code-reviewer', 'resume-analyzer'] },
      { name: 'Groq', icon: groq, description: 'I send a question and the passages retrieved by my RAG pipeline to Groq to generate an answer.', projects: ['rag-pipeline'] },
    ], [
      { name: 'OpenAI', icon: openai, description: 'I use the OpenAI API to test how changes to a prompt affect the structure of a response.' },
      { name: 'SQL', icon: database, description: 'I join attendance and employee records to check the data behind a payroll run.', projects: ['nexhr'] },
      { name: 'MongoDB', icon: siMongodb, description: 'I use nested documents to store related data that can vary from record to record.' },
      { name: 'MySQL', icon: siMysql, description: 'I practise joins, grouping and subqueries to turn rows from related tables into reports.' },
    ]),
  },
];
