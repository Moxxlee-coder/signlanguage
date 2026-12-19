type Point = { x: number; y: number };
type Templates = Record<string, number[][]>;

// Use the same wrist origin, scaling and mirroring as scripts/prepare.py.
export function normalize(points: Point[], aspect: number) {
  const xy = points.flatMap((p) => [
    (p.x - points[0].x) * aspect,
    p.y - points[0].y,
  ]);
  let scale = 0;
  for (let i = 0; i < xy.length; i += 2)
    scale = Math.max(scale, Math.hypot(xy[i], xy[i + 1]));
  if (scale < 0.08) return [];
  const flip = xy[10] > xy[34];
  return xy.map((n, i) => (n * (flip && i % 2 === 0 ? -1000 : 1000)) / scale);
}

export function suggest(vector: number[], samples: Templates) {
  if (vector.length !== 42) return [];
  const ranked: { letter: string; distance: number }[] = [];
  for (const [letter, poses] of Object.entries(samples)) {
    if (letter === "J" || letter === "Z") continue; // require a moving hand
    const scores = poses
      .map((pose) => {
        let sum = 0;
        for (let i = 0; i < 42; i++) sum += (pose[i] - vector[i]) ** 2;
        return Math.sqrt(sum / 21);
      })
      .sort((a, b) => a - b);
    ranked.push({ letter, distance: (scores[0] + scores[1] + scores[2]) / 3 });
  }
  return ranked
    .sort((a, b) => a.distance - b.distance)
    .filter((x) => x.distance < 310)
    .slice(0, 3)
    .map((x) => x.letter);
}
