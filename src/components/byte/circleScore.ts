export type Point = { x: number; y: number };

// Coordinates are relative to Byte in the centre of a 240-unit drawing pad.
export function circleScore(points: Point[]): number | null {
  if (points.length < 8) return null;
  const fullTurn = 2 * Math.PI;
  const first = points[0];
  const last = points[points.length - 1];
  let turn = 0;
  let travel = 0;
  let length = 0;
  let radiusSum = 0;
  let squareSum = 0;

  // Integrate along each line segment so pausing or slowing down doesn't
  // give that part of the stroke extra weight.
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const delta = Math.atan2(a.x * b.y - a.y * b.x, a.x * b.x + a.y * b.y);
    if (Math.abs(delta) > Math.PI / 2) return null;
    turn += delta;
    travel += Math.abs(delta);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const distance = Math.hypot(dx, dy);
    const steps = Math.ceil(distance / 3);
    length += distance;
    for (let j = 0; j < steps; j++) {
      const t = (j + 0.5) / steps;
      const r = Math.hypot(a.x + t * dx, a.y + t * dy);
      if (r < 18) return null;
      radiusSum += r * distance / steps;
      squareSum += r * r * distance / steps;
    }
  }

  const radius = radiusSum / length;
  const gap = Math.hypot(first.x - last.x, first.y - last.y) / radius;
  if (!length || radius < 32 || gap > 0.75 || Math.abs(Math.abs(turn) - fullTurn) > 0.8) return null;
  const variation = Math.sqrt(Math.max(0, squareSum / length - radius * radius)) / radius;
  const backtracking = (travel - Math.abs(turn)) / fullTurn;
  const excess = Math.max(0, (length / radius + gap) / fullTurn - 1);
  return Math.max(0, Math.round(100 - 170 * variation - 12 * gap - 45 * backtracking - 25 * excess));
}
