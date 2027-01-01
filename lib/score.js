// Weeks start on Monday, 00:00 UTC.
export function weekStart(now = Date.now()) {
  const d = new Date(now);
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d;
}

// 10 points at your own level, 1 more or less for every 50 rating, from 1 to 30.
// Scoring against your own rating lets a beginner compete with a strong coder.
export function pointsFor(problemRating, userRating) {
  const mine = Math.max(800, userRating || 800);
  return Math.min(30, Math.max(1, 10 + Math.round((problemRating - mine) / 50)));
}

export function weekScore(subs, userRating, now = Date.now()) {
  const from = weekStart(now) / 1000, first = new Map();
  for (const s of subs) {
    const p = s.problem;
    if (s.verdict !== 'OK' || !p?.contestId || p.contestId >= 100000) continue; // gym is not counted
    if ((s.author?.members?.length || 1) > 1) continue; // team solves are not counted
    const k = p.name; // the same problem can appear in two divisions
    if (!first.has(k) || s.creationTimeSeconds < first.get(k).creationTimeSeconds) first.set(k, s);
  }
  let points = 0, solved = 0;
  for (const s of first.values()) {
    if (s.creationTimeSeconds < from) continue;
    solved++;
    // New problems have no rating for a while, so count them as at your level.
    points += s.problem.rating ? pointsFor(s.problem.rating, userRating) : 10;
  }
  return { points, solved };
}
