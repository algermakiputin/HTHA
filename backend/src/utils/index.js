// Helper to compute relation to average (CommonJS)
function relationToAvg(price, avg) {
  if (avg === null || avg === undefined) return "no-avg";
  const p = Number(price);
  const a = Number(avg);
  const EPS = 0.01;
  if (Math.abs(p - a) <= EPS) return "equal";
  return p > a ? "above" : "below";
}

module.exports = { relationToAvg };
