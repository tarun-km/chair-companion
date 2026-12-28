// Original drawings as inline SVG, so they work offline and stay sharp. MIT, like the rest of the app.
(function (root) {
  const svg = (box, body, cls) => `<svg viewBox="${box}" class="${cls || 'art'}" focusable="false">${body}</svg>`;
  const line = (x1, y1, x2, y2, cls) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/>`;

  // A measuring arrow: end ticks, guides back to the body, and a halo so it reads over the drawing.
  function dim(x1, y1, x2, y2) {
    const across = y1 === y2;
    const tick = (x, y) => (across ? line(x, y - 11, x, y + 11, 'dim') : line(x - 11, y, x + 11, y, 'dim'));
    return line(x1, y1, x2, y2, 'halo') + line(x1, y1, x2, y2, 'dim') + tick(x1, y1) + tick(x2, y2);
  }

  // Side view: sitting on a firm bench, everything at right angles. Seat surface at y=170.
  const bench = '<rect x="62" y="170" width="106" height="16" rx="5" class="wood"/><path d="M78 186v68M152 186v68" class="woodline"/>';
  const side = `${bench}<path d="M20 256h280" class="ground"/>
    <path d="M106 150L106 78" class="body torso"/><path d="M104 156L194 156" class="body thigh"/>
    <path d="M196 158L196 238" class="body calf"/><path d="M194 247L222 247" class="body shoe"/>
    <circle cx="110" cy="36" r="20" class="skin"/><path d="M91 33a20 20 0 0 1 37-7c-12 4-24 1-31 14z" class="hair"/>
    <path d="M108 82L122 120L158 134" class="body arm"/>`;
  const front = `<rect x="82" y="170" width="156" height="16" rx="5" class="wood"/><path d="M98 186v68M222 186v68" class="woodline"/>
    <path d="M20 256h280" class="ground"/><rect x="124" y="62" width="72" height="92" rx="26" class="fillbody"/>
    <path d="M136 162L136 240M184 162L184 240" class="body calf"/><path d="M132 248h10M178 248h10" class="body shoe"/>
    <rect x="114" y="138" width="92" height="38" rx="19" class="fillthigh"/>
    <circle cx="160" cy="36" r="20" class="skin"/><path d="M140 36a20 20 0 0 1 40 0c-10-9-28-11-40 0z" class="hair"/>
    <path d="M128 80L112 116L140 132M192 80L208 116L180 132" class="body arm"/>
    <rect x="102" y="112" width="11" height="64" rx="3" class="book"/><rect x="207" y="112" width="11" height="64" rx="3" class="book"/>`;
  const book = '<rect x="80" y="104" width="11" height="66" rx="3" class="book"/>';

  const MEASURE = {
    hip: front + dim(114, 157, 206, 157),
    thigh: side + book + line(182, 170, 182, 206, 'guide') + line(91, 170, 91, 206, 'guide') + dim(91, 206, 182, 206),
    calf: side + line(186, 170, 256, 170, 'guide') + dim(256, 170, 256, 255),
    blade: side + line(90, 92, 48, 92, 'guide') + '<circle cx="96" cy="92" r="6" class="spot"/>' + dim(42, 92, 42, 170),
    ribs: side + line(90, 120, 48, 120, 'guide') + '<circle cx="96" cy="120" r="6" class="spot"/>' + dim(42, 120, 42, 170),
    cushion: side.replace(bench, '<rect x="62" y="190" width="106" height="16" rx="5" class="wood"/><path d="M78 206v48M152 206v48" class="woodline"/><rect x="66" y="169" width="106" height="21" rx="8" class="cushion"/>') + line(172, 170, 256, 170, 'guide') + line(172, 190, 256, 190, 'guide') + dim(256, 170, 256, 190),
    prep: side + '<rect x="238" y="206" width="54" height="11" rx="3" class="book"/><rect x="234" y="219" width="62" height="11" rx="3" class="book"/><circle cx="262" cy="180" r="19" class="tape"/><circle cx="262" cy="180" r="7" class="tapehole"/><path d="M243 180v22h-22" class="tapeline"/>',
  };

  const spokes = (cx, cy, r) => [0, 30, 60, 90, 120, 150].map((a) => {
    const x = Math.cos((a * Math.PI) / 180) * r;
    const y = Math.sin((a * Math.PI) / 180) * r;
    return `<path d="M${(cx - x).toFixed(1)} ${(cy - y).toFixed(1)}L${(cx + x).toFixed(1)} ${(cy + y).toFixed(1)}" class="spoke"/>`;
  }).join('');

  const chair = `<path d="M70 66L86 72L92 150" class="tube"/><path d="M88 146H190" class="seat"/>
    <path d="M190 146L214 214H238" class="tube"/><path d="M94 112H156V146" class="tube"/><path d="M176 148V186" class="tube"/>
    ${spokes(112, 174, 54)}<circle cx="112" cy="174" r="56" class="tyre"/><circle cx="112" cy="174" r="46" class="rim"/><circle cx="112" cy="174" r="7" class="hub"/>
    <circle cx="178" cy="208" r="20" class="castor"/><circle cx="178" cy="208" r="4" class="hub"/>`;

  // Care and problem pictures: 96 x 96, thick lines, one idea each.
  const wheel = '<circle cx="48" cy="48" r="32" class="i"/><circle cx="48" cy="48" r="5" class="ifill"/>';
  const ICON = {
    tyres: '<circle cx="34" cy="60" r="26" class="i"/><circle cx="34" cy="60" r="15" class="i thin"/><path d="M84 16L58 40c-4 4 2 11 7 7l25-20" class="i hot"/>',
    brakes: '<circle cx="36" cy="58" r="26" class="i"/><circle cx="36" cy="58" r="5" class="ifill"/><path d="M58 38L82 14M52 30l14 16" class="i hot"/>',
    cushion: '<rect x="12" y="40" width="72" height="26" rx="12" class="i"/><path d="M24 53h48" class="i thin"/><path d="M30 28v-12M48 28v-16M66 28v-12" class="i hot"/>',
    wash: '<path d="M20 44h56l-7 38H27z" class="i"/><path d="M28 44c0-26 40-26 40 0" class="i thin"/><path d="M36 14c-6 8 6 8 0 0zM58 12c-7 9 7 9 0 0z" class="i hot"/>',
    oil: '<path d="M16 46h38v34H16z" class="i"/><path d="M24 46V32h18v14M54 54l24-20" class="i"/><path d="M80 48c-9 13 9 13 0 0z" class="i hot"/>',
    bolts: '<path d="M30 18l17 10v20L30 58 13 48V28z" class="i"/><circle cx="30" cy="38" r="7" class="i thin"/><path d="M48 52l30 28" class="i hot wide"/>',
    spokes: `<circle cx="48" cy="48" r="34" class="i"/><path d="M48 14v68M14 48h68M24 24l48 48" class="i thin"/><path d="M72 24L24 72" class="i hot"/>`,
    frame: '<path d="M22 14l6 44h42l8 24M28 58v24" class="i"/><path d="M46 46l8 10-8 6 8 12" class="i hot"/>',
    brake: '<circle cx="36" cy="58" r="26" class="i"/><path d="M60 40L84 16" class="i"/><path d="M62 58l20 20M82 58L62 78" class="i hot"/>',
    crack: '<path d="M10 48h30M58 48h28" class="i wide"/><path d="M42 26l10 14-10 10 12 20" class="i hot"/>',
    wobble: `${wheel}<path d="M8 30c-5 12-5 24 0 36M88 30c5 12 5 24 0 36" class="i hot"/>`,
    torn: '<rect x="14" y="26" width="68" height="44" rx="8" class="i"/><path d="M48 26l-7 12 12 8-10 10 6 14" class="i hot"/>',
    flat: '<path d="M22 76A32 32 0 1 1 74 76z" class="i"/><circle cx="48" cy="54" r="5" class="ifill"/><path d="M10 86h76" class="i hot"/>',
    spoke: '<circle cx="48" cy="48" r="34" class="i"/><path d="M48 14v68M14 48h68" class="i thin"/><path d="M24 24l12 12M46 44l8 12M60 62l12 10" class="i hot"/>',
    pull: '<path d="M48 84V56c0-20 8-24 28-24" class="i hot"/><path d="M64 18l14 14-14 14" class="i hot"/><path d="M22 84V14" class="i thin dash"/>',
    squeak: `<circle cx="36" cy="58" r="26" class="i"/><circle cx="36" cy="58" r="5" class="ifill"/><path d="M62 30c8 6 12 12 14 22M70 16c10 8 16 18 18 32" class="i hot"/>`,
    footrest: '<path d="M30 12v44l14 16" class="i"/><path d="M36 76h44" class="i wide"/><path d="M60 40v18M52 52l8 9 8-9" class="i hot"/>',
    chair: '<path d="M22 12h10l6 38h30l8 28h12" class="i"/><circle cx="42" cy="64" r="22" class="i"/><circle cx="74" cy="82" r="7" class="i"/>',
    home: '<path d="M14 46L48 16l34 30M24 40v40h48V40" class="i"/>',
    size: '<rect x="8" y="32" width="80" height="32" rx="5" class="i"/><path d="M24 32v14M40 32v18M56 32v14M72 32v18" class="i"/>',
    care: '<path d="M60 14a22 22 0 0 0-20 30L14 70a9 9 0 0 0 13 13l26-26a22 22 0 0 0 28-28L67 43 54 30z" class="i"/>',
    listen: '<path d="M14 38v20h14l20 18V20L28 38z" class="i"/><path d="M62 34c7 8 7 20 0 28M74 22c14 15 14 37 0 52" class="i"/>',
    settings: '<path d="M12 28h72M12 68h72" class="i"/><circle cx="34" cy="28" r="10" class="i knob"/><circle cx="62" cy="68" r="10" class="i knob"/>',
    gift: '<path d="M14 40h68v42H14zM10 24h76v16H10zM48 24v58" class="i"/><path d="M48 24c-24 0-20-18-8-14 6 2 8 14 8 14s2-12 8-14c12-4 16 14-8 14" class="i"/>',
    fit: '<circle cx="48" cy="48" r="36" class="i"/><path d="M32 49l12 12 22-24" class="i hot"/>',
    alert: '<path d="M48 12L88 82H8z" class="i"/><path d="M48 38v20M48 69v2" class="i hot"/>',
  };

  const api = {
    measure: (kind) => svg('0 0 320 270', MEASURE[kind]),
    chair: () => svg('40 50 220 190', chair, 'art chairart'),
    icon: (name) => svg('0 0 96 96', ICON[name] || ICON.chair, 'icon'),
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Art = api;
})(typeof self !== 'undefined' ? self : globalThis);
