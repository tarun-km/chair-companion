// Body measurements -> chair size -> does this chair match? (MOB-099, MOB-093)
// Pure functions, all lengths in centimetres.
//
// DRAFT: must be reviewed by a wheelchair service professional.
// Rules marked WHO come from the WHO Wheelchair Service Training Package,
// Basic level, reference manual p. 48-49 and 62-64. Rules marked OURS are
// project assumptions. See docs/mvp/03-solution.md.
(function (root) {
  const RULES = {
    depthGapMin: 3,        // WHO: seat depth = thigh length less 3 to 6 cm
    depthGapMax: 6,
    repeatTolerance: 1,    // OURS: two readings must agree within 1 cm
    legDifference: 1,      // OURS: a bigger left/right difference triggers "check the pelvis is level"
    widthGood: 2.5,        // OURS: WHO says only that the seat "should fit closely"
    widthAsk: 5,           // OURS
    depthShortAsk: 3,      // OURS
  };

  // OURS: outside these, the reading is probably a mistake (often inches read as cm).
  const LIMITS = {
    hip: [20, 75], thighL: [25, 70], thighR: [25, 70],
    calfL: [20, 65], calfR: [20, 65], ribs: [15, 60], blade: [25, 65], cushion: [0, 15],
  };

  const round1 = (n) => Math.round(n * 10) / 10;
  const toInches = (cm) => Math.round((cm / 2.54) * 2) / 2; // chairs are sold in half inches

  // Accepts "42", "42.5", "42,5" and Devanagari, Kannada or Tamil digits.
  function parseCm(text) {
    const s = String(text == null ? '' : text).trim()
      .replace(/[\u0966-\u096F]/g, (d) => d.charCodeAt(0) - 0x0966)
      .replace(/[\u0CE6-\u0CEF]/g, (d) => d.charCodeAt(0) - 0x0CE6)
      .replace(/[\u0BE6-\u0BEF]/g, (d) => d.charCodeAt(0) - 0x0BE6)
      .replace(',', '.');
    return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
  }

  // -> { ok, value } or { ok: false, reason: 'missing' | 'range' | 'repeat' }
  function checkReadings(kind, a, b) {
    if (!Number.isFinite(a) || !Number.isFinite(b)) return { ok: false, reason: 'missing' };
    const [min, max] = LIMITS[kind];
    if (Math.min(a, b) < min || Math.max(a, b) > max) return { ok: false, reason: 'range' };
    if (round1(Math.abs(a - b)) > RULES.repeatTolerance) return { ok: false, reason: 'repeat' };
    return { ok: true, value: round1((a + b) / 2) };
  }

  // Answers are true / false / undefined.
  // stop: do not size at home. caution: size, but a professional must confirm before use.
  function safety(a) {
    const stop = [];
    const caution = [];
    if (a.sore === true) stop.push('sore');
    if (a.upright === false) stop.push('upright');
    if (a.numb === true) caution.push('numb');
    if (a.child === true) caution.push('child');
    const complete = ['sore', 'upright', 'numb', 'child'].every((k) => typeof a[k] === 'boolean');
    return { complete, stop, caution, level: stop.length ? 'stop' : caution.length ? 'caution' : 'ok' };
  }

  // body: { hip, thighL, thighR, calfL, calfR, back, backType: 'ribs' | 'blade', cushion }
  function chairSize(body) {
    const need = ['hip', 'thighL', 'thighR', 'calfL', 'calfR', 'back', 'cushion'];
    if (!need.every((k) => Number.isFinite(body[k]))) return null;
    const thigh = Math.min(body.thighL, body.thighR);              // WHO: use the shorter side
    return {
      width: body.hip,                                             // WHO: seat width = hip width
      depthMin: round1(thigh - RULES.depthGapMax),
      depthMax: round1(thigh - RULES.depthGapMin),
      footL: round1(body.calfL - body.cushion),                    // WHO measures from the cushion top;
      footR: round1(body.calfR - body.cushion),                    // chairs are measured from the seat
      back: round1(body.back + body.cushion),
      cushion: body.cushion,
      backType: body.backType,
      legsDiffer: Math.abs(body.thighL - body.thighR) > RULES.legDifference
        || Math.abs(body.calfL - body.calfR) > RULES.legDifference,
    };
  }

  // -> { verdict: 'fit' | 'ask' | 'no' | 'unknown', reasons: [key] }
  function matchChair(size, chair) {
    if (!size) return { verdict: 'unknown', reasons: [] };
    const w = chair.width;
    const d = chair.depth;
    if (!Number.isFinite(w) || !Number.isFinite(d)) return { verdict: 'unknown', reasons: ['noSize'] };
    const no = [];
    const ask = [];
    if (w < size.width) no.push('narrow');
    else if (w > round1(size.width + RULES.widthAsk)) no.push('wide');
    else if (w > round1(size.width + RULES.widthGood)) ask.push('bitWide');
    if (d > size.depthMax) no.push('deep');
    else if (d < round1(size.depthMin - RULES.depthShortAsk)) no.push('short');
    else if (d < size.depthMin) ask.push('bitShort');
    if (Number.isFinite(chair.footMin) && Number.isFinite(chair.footMax)) {
      const outside = [size.footL, size.footR].some((f) => f < chair.footMin || f > chair.footMax);
      if (outside) ask.push('footrest');
    }
    if (no.length) return { verdict: 'no', reasons: no };
    if (ask.length) return { verdict: 'ask', reasons: ask };
    return { verdict: 'fit', reasons: [] };
  }

  const api = { RULES, LIMITS, round1, toInches, parseCm, checkReadings, safety, chairSize, matchChair };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Sizing = api;
})(typeof self !== 'undefined' ? self : globalThis);
