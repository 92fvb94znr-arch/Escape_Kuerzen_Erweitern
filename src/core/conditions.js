// Auswertung deklarativer Bedingungen aus den Spieldaten. Es wird nie Text als Code ausgeführt.
export function check(cond, s) {
  if (!cond) return true;
  if (cond.all) return cond.all.every((c) => check(c, s));
  if (cond.any) return cond.any.some((c) => check(c, s));
  if (cond.has) return s.inventory.includes(cond.has);
  if (cond.notHas) return !s.inventory.includes(cond.notHas);
  if (cond.solved) return s.solved.includes(cond.solved);
  if (cond.notSolved) return !s.solved.includes(cond.notSolved);
  if (cond.found) return s.found.includes(cond.found);
  if (cond.notFound) return !s.found.includes(cond.notFound);
  return true;
}
