export function sepsisRisk(vitals) {
  const score =
    (vitals.hr > 120) +
    (vitals.bpSys < 90) +
    (vitals.temp > 38.5) +
    (vitals.rr > 24);
  return { score, risk: score >= 3 ? "high" : score === 2 ? "medium" : "low" };
}
