import { lazy, memo, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUp, ArrowUpRight, Gamepad2, MessageCircle, X } from 'lucide-react';
import { useIsCompact, useReducedMotion } from '../../lib/useMediaQuery';
import { answerQuestion, navigateTo } from './byteGuide';
import { guideMotion } from './byteMotion';
import type { ByteMode } from './ByteGames';
import { ByteCharacter } from './ByteCharacter';
import { ASSETS } from '../../lib/assetsConfig';
import './Byte.css';

const ByteGames = lazy(() => import('./ByteGames').then(module => ({ default: module.ByteGames })));
const prompts = ['Which projects use AI?', 'What did Vinayak build for clients?', 'Where did he use React?'];
function gameRequest(query: string): ByteMode | undefined {
  const q = query.toLowerCase();
  if (/\bcatch (byte|me)\b/.test(q)) return 'catch';
  if (/\b(don['’]?t blink|reaction (time|test)|blink)\b/.test(q)) return 'blink';
  if (/\b(perfect circle|draw (a )?circle|circle game)\b/.test(q)) return 'circle';
  if (/\brps\b|rock[\s,/-]+paper|paper[\s,/-]+scissors?/.test(q)) return 'rps';
  if (/\bguess\b.*\bnumber\b|number guessing/.test(q)) return 'guess';
  if (/^(play|games?|let['’]?s play)[!?. ]*$|\b(play|mini|quick)\s+(a\s+)?(mini\s*)?games?\b|\bwhat games\b/.test(q)) return 'play';
}

export const Byte = memo(function Byte() {
  const host = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const reduced = useReducedMotion();
  const compact = useIsCompact();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<ByteMode>('ask');
  const [question, setQuestion] = useState('');
  const answer = question ? answerQuestion(question) : null;

  useEffect(() => {
    if (host.current) return guideMotion(host.current, reduced);
  }, [compact, reduced]);

  function ask(text: string) {
    if (!text.trim()) return;
    const game = gameRequest(text.trim());
    setMode(game ?? 'ask');
    setQuestion(game ? '' : text.trim());
    if (input.current) input.current.value = '';
  }

  return (
    <>
      <div className="byte-guide" ref={host}>
        <span aria-hidden="true" className="byte-hint" />
        <button type="button" className="byte-trigger" aria-label="Ask Byte about Vinayak or play a game" aria-expanded={open}
          aria-description="Drag to pick up Byte, shake to surprise him or flick to throw."
          aria-haspopup="dialog" aria-controls="byte-panel"
          onClick={() => {
            setOpen(true);
            panel.current?.showModal();
            if (!compact) input.current?.focus();
          }}>
          <ByteCharacter />
        </button>
      </div>
      <dialog ref={panel} id="byte-panel" aria-labelledby="byte-title" data-lenis-prevent
        onClose={() => setOpen(false)} onClick={e => {
          if (e.target === panel.current) panel.current.close();
        }}>
        <div className="byte-content">
          <header>
            <ByteCharacter />
            <div><h2 id="byte-title">Byte</h2><p>Vinayak’s portfolio guide</p></div>
            <button type="button" aria-label="Close Byte" onClick={() => panel.current?.close()}><X size={19} /></button>
          </header>
          <div className="byte-modes" role="group" aria-label="Choose a mode">
            <button type="button" aria-pressed={mode === 'ask'} onClick={() => setMode('ask')}><MessageCircle size={17} /> Ask</button>
            <button type="button" aria-pressed={mode !== 'ask'} onClick={() => setMode('play')}><Gamepad2 size={19} /> Play</button>
          </div>
          {mode === 'ask' ? <>
            {answer ? <div role="status" className="byte-answer">
              <p className="byte-question">{question}</p>
              <p>{answer.text}</p>
              <div className="byte-actions">
                {answer.actions.map(({ label, target }) => target === ASSETS.resume
                  ? <a key={target} href={target} download="RESUME_VINAYAK.pdf">{label} <ArrowUpRight size={15} /></a>
                  : /^(https:|mailto:|tel:)/.test(target)
                  ? <a key={target} href={target} target="_blank" rel="noreferrer">{label} <ArrowUpRight size={15} /></a>
                  : <button key={target} type="button" onClick={() => {
                    panel.current?.close();
                    navigateTo(target, reduced);
                  }}>{label} <ArrowRight size={15} /></button>)}
              </div>
              <button type="button" className="byte-reset" onClick={() => setQuestion('')}>More questions</button>
            </div> : <div className="byte-list">
              {prompts.map(prompt => <button type="button" key={prompt} onClick={() => ask(prompt)}>{prompt}<ArrowUpRight size={16} /></button>)}
            </div>}
            {!answer && <div className="byte-shortcuts">
              <a href={ASSETS.resume} download="RESUME_VINAYAK.pdf">Résumé</a>
              <a href={ASSETS.contact.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
              <button type="button" onClick={() => ask('Contact')}>Contact</button>
            </div>}
            <form onSubmit={e => { e.preventDefault(); ask(input.current?.value ?? ''); }}>
              <input ref={input} type="text" aria-label="Ask a question about Vinayak" autoComplete="off"
                maxLength={180} placeholder="Ask about Vinayak…" />
              <button type="submit" aria-label="Send question"><ArrowUp size={20} /></button>
            </form>
          </> : open && (
            <Suspense fallback={<p role="status">Loading games…</p>}>
              <ByteGames mode={mode} select={setMode} />
            </Suspense>
          )}
        </div>
      </dialog>
    </>
  );
});
