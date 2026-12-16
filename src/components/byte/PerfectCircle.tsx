import { useRef, useState, type PointerEvent } from 'react';
import { ByteCharacter } from './ByteCharacter';
import { circleScore, type Point } from './circleScore';

export function PerfectCircle() {
  const stroke = useRef<Point[]>([]);
  const line = useRef<SVGPolylineElement>(null);
  const activePointer = useRef<number | null>(null);
  const [score, setScore] = useState<number | null>();

  function draw(event: PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) * 240 / rect.width - 120;
    const y = (event.clientY - rect.top) * 240 / rect.height - 120;
    if (Math.max(Math.abs(x), Math.abs(y)) > 120) {
      activePointer.current = null;
      event.currentTarget.releasePointerCapture(event.pointerId);
      setScore(null);
      return;
    }
    const last = stroke.current.at(-1);
    if (last && Math.hypot(last.x - x, last.y - y) < 1) return;
    stroke.current.push({ x, y });
    const point = event.currentTarget.createSVGPoint();
    point.x = x;
    point.y = y;
    line.current?.points.appendItem(point);
  }

  function start(event: PointerEvent<SVGSVGElement>) {
    if (!event.isPrimary || event.button !== 0 || activePointer.current !== null) return;
    activePointer.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    stroke.current = [];
    line.current?.points.clear();
    setScore(undefined);
    draw(event);
  }

  const won = score != null && score >= 90;
  return <>
    <div className="byte-round-info" role="status" data-won={won}>
      <span>{score === undefined ? 'Draw a circle around me.' : score === null ? 'Close the loop around me.' :
        won ? 'That’s a steady hand!' : 'Draw again to beat it.'}</span>
      <strong>{score == null ? '' : score + '%'}</strong>
    </div>
    <div className="byte-arena byte-circle-pad" data-face={won ? 'happy' : score === null ? 'surprised' : undefined}>
      <ByteCharacter />
      <svg viewBox="-120 -120 240 240" aria-label="Draw one loop around Byte with your finger or mouse" role="img"
        onPointerDown={start}
        onPointerMove={event => { if (activePointer.current === event.pointerId) draw(event); }}
        onPointerUp={event => {
          if (activePointer.current !== event.pointerId) return;
          draw(event);
          if (activePointer.current !== null) setScore(circleScore(stroke.current));
          activePointer.current = null;
        }}
        onLostPointerCapture={event => {
          if (activePointer.current !== event.pointerId) return;
          activePointer.current = null;
          setScore(null);
        }}>
        <polyline ref={line} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </>;
}
