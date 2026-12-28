// Used-chair board: offers, partner review, sorting (MOB-093).
(function (root) {
  const Sizing = typeof module !== 'undefined' && module.exports ? require('./sizing.js') : root.Sizing;

  const CHECKS = ['brakes', 'frame', 'wheels', 'seat', 'footrests'];
  const MUST_PASS = ['brakes', 'frame', 'wheels']; // unsafe without these: repair before listing
  const PREFIX = 'CHAIR1.';
  const RANK = { fit: 0, ask: 1, unknown: 2, no: 3 };

  const num = (v, min, max) => (typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : null);
  const text = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

  // Keep known fields only, whatever the source. Never trust a pasted code.
  function clean(raw) {
    const r = raw && typeof raw === 'object' ? raw : {};
    const checks = {};
    CHECKS.forEach((k) => { checks[k] = !!(r.checks && r.checks[k] === true); });
    return {
      id: text(r.id, 40).replace(/[^\w-]/g, ''),
      width: num(r.width, 20, 75),
      depth: num(r.depth, 20, 70),
      footMin: num(r.footMin, 10, 70),
      footMax: num(r.footMax, 10, 70),
      folds: r.folds === true,
      place: text(r.place, 60),
      partner: text(r.partner, 80),
      demo: r.demo === true,
      checks,
    };
  }

  // -> list of problem keys; empty means it can go to a partner
  function problems(offer) {
    const c = clean(offer);
    const out = [];
    if (c.width === null) out.push('width');
    if (c.depth === null) out.push('depth');
    if (!c.place) out.push('place');
    MUST_PASS.forEach((k) => { if (!c.checks[k]) out.push(k); });
    return out;
  }

  function encode(offer) {
    const bytes = new TextEncoder().encode(JSON.stringify(clean(offer)));
    return PREFIX + btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  // Finds a code anywhere in a pasted message. -> offer, or null
  function decode(message) {
    const m = /CHAIR1\.([\w-]+)/.exec(String(message || ''));
    if (!m) return null;
    try {
      const bytes = Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), (ch) => ch.charCodeAt(0));
      const offer = clean(JSON.parse(new TextDecoder().decode(bytes)));
      offer.demo = false;
      return offer.id && !problems(offer).length ? offer : null;
    } catch (e) { return null; }
  }

  // Best match first. filter: { place, onlyFit }
  function browse(chairs, size, filter) {
    const f = filter || {};
    return chairs
      .map((chair) => ({ chair, match: Sizing.matchChair(size, chair) }))
      .filter((x) => (!f.place || x.chair.place === f.place)
        && (!f.onlyFit || !size || x.match.verdict === 'fit' || x.match.verdict === 'ask'))
      .sort((a, b) => RANK[a.match.verdict] - RANK[b.match.verdict]
        || (size ? Math.abs(a.chair.width - size.width) - Math.abs(b.chair.width - size.width) : 0));
  }

  const exportBoard = (chairs) => JSON.stringify(chairs.map(clean), null, 2) + '\n';

  const api = { CHECKS, MUST_PASS, clean, problems, encode, decode, browse, exportBoard };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Board = api;
})(typeof self !== 'undefined' ? self : globalThis);
