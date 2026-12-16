import { ArrowUpRight } from 'lucide-react';
import { siReact, siNextdotjs, siFigma, siFramer, siGithub, siGithubactions } from 'simple-icons';
import './CurrentFocus.css';

const paths = [
  {
    from: siReact, next: siNextdotjs,
    goal: 'Show the trip details in Planora while the photos are still loading.',
    guide: 'https://nextjs.org/learn/dashboard-app/streaming',
  },
  {
    from: siFigma, next: siFramer,
    goal: 'Turn my ClaimPilot designs into a responsive claims form.',
    guide: 'https://www.framer.com/academy/lessons/framer-fundamentals-importing-from-figma-and-the-web',
  },
  {
    from: siGithub, next: siGithubactions,
    goal: 'Run NexHR’s API tests automatically on every pull request.',
    guide: 'https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs',
  },
];

export function CurrentFocus() {
  return (
    <section id="current-focus" className="learning"
      aria-labelledby="learning-heading">
      <div className="container">
        <h2 id="learning-heading">What I’m learning next</h2>
        <ul>
          {paths.map(({ from, next, goal, guide }) => (
            <li key={next.slug}>
              <a href={guide} target="_blank" rel="noreferrer" title={`Read the ${next.title} guide`}>
                <span className="learning-from">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={from.path} /></svg>
                  {from.title}
                </span>
                <span className="learning-connector" aria-hidden="true" />
                <span className="learning-next">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={next.path} /></svg>
                  {next.title}
                </span>
                <span className="learning-goal">{goal}</span>
                <ArrowUpRight className="learning-link" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
