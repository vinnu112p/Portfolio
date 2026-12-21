import { memo, useEffect } from 'react';
import { Experience } from './components/experience/Experience';
import { Projects } from './components/projects/Projects';
import { Skills } from './components/skills/Skills';
import { Achievements } from './components/achievements/Achievements';
import { BadgeShowcase } from './components/achievements/BadgeShowcase';
import { CurrentFocus } from './components/experience/CurrentFocus';
import { Contact } from './components/contact/Contact';

// Load the sections below the portrait scroll sequence in one request. Notify
// the navigation and Byte once the anchors and pinned tracks are in the DOM.
export default memo(function PortfolioSections({ theme, onReady }: {
  theme: 'dark' | 'light';
  onReady: () => void;
}) {
  useEffect(onReady, [onReady]);

  return <>
    <Experience />
    <Projects />
    <Skills theme={theme} />
    <Achievements />
    <BadgeShowcase theme={theme} />
    <CurrentFocus />
    <Contact theme={theme} />
  </>;
});
