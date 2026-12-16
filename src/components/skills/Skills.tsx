import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, FolderClosed, FolderOpen, Volume2, VolumeX } from 'lucide-react';
import { useReducedMotion } from '../../lib/useMediaQuery';
import { useKeySound } from '../../lib/useKeySound';
import { toolFolders, toolProjects } from './toolData';
import type { Tool } from './toolData';
import type { mountKeyboard } from './toolKeyboard';
import './Skills.css';

function Logo({ tool }: { tool: Tool }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={tool.icon.path} fillRule="evenodd" />
    </svg>
  );
}

function ToolInfo({ tool }: { tool: Tool }) {
  return (
    <div className="tool-info" aria-live="polite" aria-atomic="true">
      <div key={tool.name} className="tool-info-body">
        <h3><Logo tool={tool} />{tool.name}</h3>
        <p>{tool.description}</p>
        {tool.projects && <h4>Used in</h4>}
        <div className="tool-examples">
          {tool.projects?.map(id => {
            const project = toolProjects.find(item => item.id === id);
            return project && (
              <a key={id} href={project.href} target="_blank" rel="noreferrer">
                {project.title}<ArrowUpRight size={17} aria-hidden="true" />
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function Skills({ theme }: { theme: string }) {
  const [folder, setFolder] = useState(0);
  const [selected, setSelected] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const [pressed, setPressed] = useState(-1);
  const [sound, setSound] = useState(true);
  const [nearby, setNearby] = useState(false);
  const board = useRef<HTMLDivElement>(null);
  const model = useRef<ReturnType<typeof mountKeyboard> | null>(null);
  const release = useRef<number | undefined>(undefined);
  const reduced = useReducedMotion();
  const playSound = useKeySound(nearby);
  const { tools } = toolFolders[folder];
  const active = preview ?? selected;
  const accent = theme === 'light' ? '#5b65f2' : '#d6f672';

  useEffect(() => {
    const host = board.current;
    if (!host) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNearby(true);
        observer.disconnect();
      }
    }, { rootMargin: '600px' });
    observer.observe(host);
    const visibility = new IntersectionObserver(([entry]) => {
      host.toggleAttribute('data-tools-visible', entry.isIntersecting);
    });
    visibility.observe(host);
    return () => {
      observer.disconnect();
      visibility.disconnect();
      window.clearTimeout(release.current);
    };
  }, []);

  useEffect(() => {
    const host = board.current;
    if (!nearby || !host) return;
    let disposed = false;
    import('./toolKeyboard').then(({ mountKeyboard }) => {
      if (disposed) return;
      const keyboard = mountKeyboard(host);
      model.current = keyboard;
      const current = host.querySelector<HTMLButtonElement>('[data-active="true"]');
      keyboard.update(Number(current?.dataset.index ?? 0), -1, getComputedStyle(host).getPropertyValue('--accent').trim(), true);
    }).catch(() => {
      // CSS keycaps keep the entire keyboard usable without WebGL.
    });
    return () => {
      disposed = true;
      model.current?.dispose();
      model.current = null;
    };
  }, [nearby]);

  useEffect(() => {
    model.current?.update(active, pressed, accent, reduced);
  }, [active, pressed, accent, reduced]);

  const press = (index: number) => {
    setPressed(index);
    window.clearTimeout(release.current);
    release.current = window.setTimeout(() => setPressed(-1), 115);
    if (index === 10 ? !sound : sound) playSound(index);
  };

  const hover = (event: PointerEvent, index: number) => {
    if (event.pointerType !== 'mouse') return;
    setPreview(index < tools.length ? index : null);
    if (sound) playSound(index, true);
  };

  const changeFolder = (index: number) => {
    setFolder(index);
    setPreview(null);
    setSelected(0);
    press(11);
  };

  const select = (index: number, physicalKey = index) => {
    setPreview(null);
    setSelected(index);
    press(physicalKey);
  };

  const keyboardNavigation = (event: KeyboardEvent<HTMLDivElement>) => {
    const directions: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 5, ArrowUp: -5 };
    const step = directions[event.key];
    if (!step || event.altKey || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    const focused = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-index]');
    const index = (Number(focused?.dataset.index ?? selected) + step + tools.length) % tools.length;
    select(index);
    board.current?.querySelector<HTMLButtonElement>(`[data-index="${index}"]`)?.focus({ preventScroll: true });
  };

  return (
    <section id="skills" className="tool-section" aria-labelledby="tool-heading">
      <div className="container">
        <h2 id="tool-heading">TOOLS I USE</h2>
        <div className="tool-workspace">
          <div className="tool-console">
            <div className="tool-board" ref={board} onKeyDown={keyboardNavigation}
              role="group" aria-label={`${toolFolders[folder].name} tools and keyboard controls`}>
              <div className="tool-plane">
                <div className="tool-folders" role="group" aria-label="Tool categories">
                  {toolFolders.map((item, i) => {
                    const Folder = i === folder ? FolderOpen : FolderClosed;
                    return (
                      <button type="button" key={item.name} aria-pressed={i === folder}
                        onPointerEnter={event => hover(event, 11)} onClick={() => changeFolder(i)}>
                        <Folder size={17} aria-hidden="true" />{item.name}
                      </button>
                    );
                  })}
                </div>

                <div className="tool-keys" onPointerLeave={() => setPreview(null)}>
                  {tools.map((tool, i) => (
                    <button type="button" key={i} className="tool-key" data-index={i}
                      data-active={i === active} data-down={i === pressed}
                      aria-pressed={i === selected} aria-label={tool.name}
                      onPointerEnter={event => hover(event, i)}
                      onFocus={event => { if (event.target.matches(':focus-visible')) setPreview(i); }}
                      onBlur={() => setPreview(null)}
                      onClick={() => select(i)}>
                      <span className="key-legend" key={tool.name}>
                        <Logo tool={tool} /><span>{tool.name}</span>
                      </span>
                    </button>
                  ))}
                  <button type="button" className="tool-key utility-key" data-down={pressed === 10}
                    onPointerEnter={event => hover(event, 10)}
                    aria-label="Key sounds" title={sound ? 'Mute key sounds' : 'Enable key sounds'}
                    aria-pressed={sound} onClick={() => { setSound(!sound); press(10); }}>
                    <span className="key-legend">{sound ? <Volume2 /> : <VolumeX />}</span>
                  </button>
                  <button type="button" className="tool-key utility-key tool-space" data-down={pressed === 11}
                    onPointerEnter={event => hover(event, 11)}
                    onClick={() => changeFolder((folder + 1) % toolFolders.length)} aria-label="Next folder">
                    <span className="key-legend">Next folder</span>
                  </button>
                  {[-1, 1].map((direction, i) => (
                    <button type="button" key={direction} className="tool-key utility-key"
                      onPointerEnter={event => hover(event, 12 + i)}
                      data-down={pressed === 12 + i} aria-label={i ? 'Next tool' : 'Previous tool'}
                      onClick={() => select((selected + direction + tools.length) % tools.length, 12 + i)}>
                      <span className="key-legend">{i ? <ArrowRight /> : <ArrowLeft />}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <ToolInfo tool={tools[active]} />
        </div>
      </div>
    </section>
  );
}
