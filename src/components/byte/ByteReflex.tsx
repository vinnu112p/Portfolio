import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ByteCharacter } from './ByteCharacter';

const goal = 5;
const duration = 10_000;
const center = { x: 50, y: 50 };

function nextPosition({ x, y }: typeof center) {
  // Offset both axes so each jump takes Byte out from under the last tap.
  return { x: (x + 30 + Math.random() * 40) % 100, y: (y + 25 + Math.random() * 50) % 100 };
}

export function CatchByte() {
  const [position, setPosition] = useState(center);
  const [score, setScore] = useState(0);
  const [seconds, setSeconds] = useState(duration / 1000);
  const [deadline, setDeadline] = useState(0);
  const won = score === goal;
  const playing = deadline > 0 && !won && seconds > 0;

  useEffect(() => {
    if (!playing) return;
    const clock = window.setInterval(() => {
      setSeconds(Math.max(0, Math.ceil((deadline - performance.now()) / 1000)));
    }, 100);
    return () => clearInterval(clock);
  }, [playing, deadline]);

  useEffect(() => {
    if (!playing) return;
    const jump = window.setTimeout(() => setPosition(nextPosition(position)), 1200 - 130 * score);
    return () => clearTimeout(jump);
  }, [playing, position, score]);

  function start() {
    setScore(0);
    setSeconds(duration / 1000);
    setPosition(center);
    setDeadline(performance.now() + duration);
  }

  function catchByte() {
    if (performance.now() >= deadline) return;
    setScore(score + 1);
    setPosition(nextPosition(position));
  }

  return <>
    <div className="byte-round-info" role="status" data-won={won}>
      <span>{score} / {goal} caught</span><strong>{seconds}s</strong>
    </div>
    <div className="byte-arena byte-chase">
      {playing ? <button type="button" className="byte-target" aria-label="Catch Byte" autoFocus
        style={{ left: position.x + '%', top: position.y + '%',
          transform: 'translate(-' + position.x + '%, -' + position.y + '%)' }}
        data-face={score % 2 ? 'surprised' : 'happy'}
        onKeyDown={event => { if (event.repeat) event.preventDefault(); }}
        onPointerDown={event => { if (event.isPrimary && event.button === 0) catchByte(); }}
        onClick={event => { if (!event.detail) catchByte(); }}>
        <ByteCharacter />
      </button> : <div className="byte-round" data-face={won ? 'dizzy' : deadline ? 'happy' : undefined}>
        <ByteCharacter />
        <p role="status">{won ? 'You got me!' : deadline ? 'Too slow, human.' : 'Catch me 5 times in 10 seconds.'}</p>
        <button type="button" className="byte-replay" autoFocus={!!deadline} onClick={start}
          onKeyDown={event => { if (event.repeat) event.preventDefault(); }}>
          {deadline ? 'Play again' : 'Start'}
        </button>
      </div>}
    </div>
  </>;
}

const bestKey = 'byte.blink.bestMs';
function readBest() {
  try {
    const time = Number(localStorage.getItem(bestKey));
    if (Number.isFinite(time) && time > 0) return time;
  } catch { /* Storage is optional. */ }
}

type Phase = 'ready' | 'waiting' | 'go' | 'early' | 'done';

export function DontBlink() {
  const [phase, setPhase] = useState<Phase>('ready');
  const [result, setResult] = useState(0);
  const [best, setBest] = useState(readBest);
  const openedAt = useRef(0);

  useEffect(() => {
    if (phase !== 'waiting') return;
    const timer = window.setTimeout(() => setPhase('go'), 1400 + Math.random() * 2400);
    return () => clearTimeout(timer);
  }, [phase]);

  useLayoutEffect(() => {
    if (phase === 'go') openedAt.current = performance.now();
  }, [phase]);

  function react() {
    if (phase === 'waiting') return setPhase('early');
    if (phase !== 'go') return setPhase('waiting');
    const time = Math.max(1, Math.round(performance.now() - openedAt.current));
    setResult(time);
    setPhase('done');
    if (!best || time < best) {
      setBest(time);
      try { localStorage.setItem(bestKey, String(time)); } catch { /* Keep this session's score. */ }
    }
  }

  const labels = { ready: 'Tap to start', waiting: 'Wait for it…', go: 'Tap now!', early: 'Too soon!', done: result + ' ms' };
  return <>
    <div className="byte-round-info"><span>Personal best</span><strong>{best ? best + ' ms' : '—'}</strong></div>
    <button type="button" className="byte-arena byte-blink-pad" data-phase={phase}
      data-face={phase === 'early' ? 'alert' : phase === 'done' ? 'happy' : undefined}
      data-won={phase === 'done' && result === best}
      onPointerDown={event => { if (event.isPrimary && event.button === 0) react(); }}
      onClick={event => { if (!event.detail) react(); }}
      onKeyDown={event => { if (event.repeat) event.preventDefault(); }}>
      <ByteCharacter />
      <strong role="status">{labels[phase]}</strong>
      <span>{phase === 'early' || phase === 'done' ? 'Tap to try again' : 'Tap when my eyes open.'}</span>
    </button>
  </>;
}
