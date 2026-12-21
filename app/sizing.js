// Sizing and fit logic for Chair Companion (MOB-099, MOB-093).
// Pure functions, no DOM, so they can be tested with Node.
//
// IMPORTANT: the allowances below are starting values written from general
// wheelchair-seating practice (ISWP measuring guides). They are NOT a
// prescription. They must be checked against the ISWP guide by a
// wheelchair service professional before anyone relies on the output.
// Change them only here.
(function (root) {
  const ALLOWANCE = {
    // Seat width = hip width + extra. Range 2.5 to 5 cm; we show the range.
    widthExtraMinCm: 2.5,
    widthExtraMaxCm: 5,
    // Seat depth = thigh length minus a gap. The seat should stop about
    // 2 to 3 finger-widths before the back of the knee.
    depthGapMinCm: 5,
    depthGapMaxCm: 7,
  };

  // Plausible seated measurements for adults (cm). Outside these, ask to re-measure.
  const LIMITS = {
    hipWidthCm: [20, 80],
    thighLengthCm: [25, 80],
  };

  // Two readings of the same measurement must agree within this (cm),
  // otherwise the helper measures again. Matches the project's 1 cm success bar.
  const REPEAT_TOLERANCE_CM = 1;

  function round1(n) {
    return Math.round(n * 10) / 10;
  }

  // readings: array of numbers (cm), typically two.
  // Returns { ok, value, reason } where reason is a key: 'missing' | 'range' | 'repeat'.
  function consolidate(readings, limits) {
    const nums = (readings || []).map(Number).filter((n) => Number.isFinite(n));
    if (nums.length < 2) return { ok: false, reason: 'missing' };
    const lo = Math.min(...nums);
    const hi = Math.max(...nums);
    if (lo < limits[0] || hi > limits[1]) return { ok: false, reason: 'range' };
    if (hi - lo > REPEAT_TOLERANCE_CM) return { ok: false, reason: 'repeat' };
    return { ok: true, value: round1((lo + hi) / 2) };
  }

  // input: { hipReadings: [cm, cm], thighReadings: [cm, cm] }
  // Returns { ok, problems: [{field, reason}], seatWidth, seatDepth }
  function recommend(input) {
    const hip = consolidate(input.hipReadings, LIMITS.hipWidthCm);
    const thigh = consolidate(input.thighReadings, LIMITS.thighLengthCm);
    const problems = [];
    if (!hip.ok) problems.push({ field: 'hip', reason: hip.reason });
    if (!thigh.ok) problems.push({ field: 'thigh', reason: thigh.reason });
    if (problems.length) return { ok: false, problems };

    return {
      ok: true,
      problems: [],
      hipWidthCm: hip.value,
      thighLengthCm: thigh.value,
      seatWidth: {
        minCm: round1(hip.value + ALLOWANCE.widthExtraMinCm),
        maxCm: round1(hip.value + ALLOWANCE.widthExtraMaxCm),
      },
      seatDepth: {
        minCm: round1(thigh.value - ALLOWANCE.depthGapMaxCm),
        maxCm: round1(thigh.value - ALLOWANCE.depthGapMinCm),
      },
    };
  }

  // A used chair fits when its seat width and depth fall inside the recommended ranges.
  // chair: { seatWidthCm, seatDepthCm }. Returns { fits, reasons: [key] }.
  function fitsChair(rec, chair) {
    if (!rec || !rec.ok) return { fits: false, reasons: ['no-measurement'] };
    const reasons = [];
    const w = Number(chair.seatWidthCm);
    const d = Number(chair.seatDepthCm);
    if (!Number.isFinite(w)) reasons.push('width-unknown');
    else if (w < rec.seatWidth.minCm) reasons.push('too-narrow');
    else if (w > rec.seatWidth.maxCm) reasons.push('too-wide');
    if (!Number.isFinite(d)) reasons.push('depth-unknown');
    else if (d < rec.seatDepth.minCm) reasons.push('too-short');
    else if (d > rec.seatDepth.maxCm) reasons.push('too-deep');
    return { fits: reasons.length === 0, reasons };
  }

  const api = { ALLOWANCE, LIMITS, REPEAT_TOLERANCE_CM, consolidate, recommend, fitsChair };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Sizing = api;
})(typeof self !== 'undefined' ? self : globalThis);
