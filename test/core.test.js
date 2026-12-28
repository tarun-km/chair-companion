// Run with: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../app/core/sizing.js');
const C = require('../app/core/care.js');
const B = require('../app/core/board.js');
const { STRINGS, LANGS } = require('../app/strings.js');

const body = { hip: 40, thighL: 46, thighR: 45, calfL: 42, calfR: 42, back: 40, backType: 'blade', cushion: 5 };
const size = S.chairSize(body);
const now = new Date(2026, 11, 28, 10).getTime();
const DAY = 86400000;

test('WHO worked examples: hip 380 / thigh 400, hip 420 / thigh 460 (mm)', () => {
  const a = S.chairSize({ ...body, hip: 38, thighL: 40, thighR: 40, cushion: 0 });
  assert.deepEqual([a.width, a.depthMin, a.depthMax], [38, 34, 37]);
  const b = S.chairSize({ ...body, hip: 42, thighL: 46, thighR: 46, cushion: 0 });
  assert.deepEqual([b.width, b.depthMin, b.depthMax], [42, 40, 43]);
});

test('seat depth uses the shorter leg', () => {
  assert.deepEqual([size.depthMin, size.depthMax], [39, 42]);
  assert.equal(size.legsDiffer, false);
  assert.equal(S.chairSize({ ...body, thighL: 48 }).legsDiffer, true);
});

test('cushion height moves footrest and backrest, because chairs are measured from the seat', () => {
  assert.equal(size.footL, 37);
  assert.equal(size.back, 45);
});

test('an incomplete body gives no size', () => {
  assert.equal(S.chairSize({ ...body, hip: undefined }), null);
});

test('readings: missing, inches by mistake, too far apart, good', () => {
  assert.equal(S.checkReadings('hip', NaN, 40).reason, 'missing');
  assert.equal(S.checkReadings('hip', 16, 16).reason, 'range');
  assert.equal(S.checkReadings('hip', 40, 41.1).reason, 'repeat');
  assert.deepEqual(S.checkReadings('hip', 40.1, 41.1), { ok: true, value: 40.6 });
});

test('numbers: comma and Indian digits are read, text is refused', () => {
  assert.equal(S.parseCm(' 42,5 '), 42.5);
  assert.equal(S.parseCm('४२.५'), 42.5);
  assert.equal(S.parseCm('೪೨'), 42);
  assert.equal(S.parseCm('௪௨'), 42);
  for (const bad of ['', '4 2', '-3', '40cm', '1e2', null]) assert.ok(Number.isNaN(S.parseCm(bad)));
});

test('safety: a sore or not sitting upright stops self-measuring', () => {
  const fine = { sore: false, upright: true, numb: false, child: false };
  assert.equal(S.safety(fine).level, 'ok');
  assert.equal(S.safety({ ...fine, sore: true }).level, 'stop');
  assert.equal(S.safety({ ...fine, upright: false }).level, 'stop');
  assert.equal(S.safety({ ...fine, numb: true }).level, 'caution');
  assert.equal(S.safety({ ...fine, child: true }).level, 'caution');
  assert.equal(S.safety({ sore: false }).complete, false);
});

test('matching: boundaries of width and depth', () => {
  const v = (width, depth) => S.matchChair(size, { width, depth });
  assert.equal(v(40, 42).verdict, 'fit');
  assert.equal(v(42.5, 39).verdict, 'fit');
  assert.deepEqual(v(42.6, 40), { verdict: 'ask', reasons: ['bitWide'] });
  assert.deepEqual(v(45.1, 40), { verdict: 'no', reasons: ['wide'] });
  assert.deepEqual(v(39.9, 40), { verdict: 'no', reasons: ['narrow'] });
  assert.deepEqual(v(41, 42.1), { verdict: 'no', reasons: ['deep'] });
  assert.deepEqual(v(41, 38), { verdict: 'ask', reasons: ['bitShort'] });
  assert.deepEqual(v(41, 35.9), { verdict: 'no', reasons: ['short'] });
});

test('matching: never says "fits" without both sizes', () => {
  assert.equal(S.matchChair(size, { width: 41 }).verdict, 'unknown');
  assert.equal(S.matchChair(null, { width: 41, depth: 40 }).verdict, 'unknown');
  assert.deepEqual(S.matchChair(size, { width: 41, depth: 40, footMin: 40, footMax: 50 }).reasons, ['footrest']);
});

test('care: due dates count calendar days', () => {
  const weekly = C.TASKS[0];
  assert.equal(C.status(weekly, undefined, now).state, 'never');
  assert.deepEqual(C.status(weekly, now, now), { state: 'ok', days: 7 });
  assert.deepEqual(C.status(weekly, now - 6 * DAY, now), { state: 'ok', days: 1 });
  assert.deepEqual(C.status(weekly, now - 9 * DAY, now), { state: 'due', days: 2 });
  assert.equal(C.dueTasks({}, now).length, C.TASKS.length);
});

test('care: every home fix points to a real task', () => {
  const ids = C.TASKS.map((t) => t.id);
  C.PROBLEMS.filter((p) => p.action === 'home').forEach((p) => assert.ok(ids.includes(p.task), p.id));
});

test('calendar: one repeating event per task, lines within 75 bytes', () => {
  const ics = C.calendar({ tyres: now }, now, () => 'टायर, हवा; जाँच '.repeat(5));
  assert.equal(ics.match(/BEGIN:VEVENT/g).length, C.TASKS.length);
  assert.match(ics, /DTSTART:20270104T090000/);
  assert.match(ics, /DTSTART:20261229T090000/);
  assert.ok(ics.includes('\\,') && ics.includes('\\;'));
  ics.split('\r\n').forEach((l) => assert.ok(Buffer.byteLength(l) <= 75));
});

const offer = {
  id: 'abc', width: 41, depth: 40, place: 'मैसूर', folds: true, partner: '',
  checks: { brakes: true, frame: true, wheels: true, seat: true, footrests: false },
};

test('offers: unsafe or unsized chairs cannot be sent', () => {
  assert.deepEqual(B.problems(offer), []);
  assert.deepEqual(B.problems({ ...offer, width: null, checks: { ...offer.checks, brakes: false } }), ['width', 'brakes']);
});

test('offer code survives being sent inside a message', () => {
  assert.deepEqual(B.decode('Hello!\n' + B.encode(offer) + '\nThanks'), B.clean(offer));
});

test('bad codes are refused and unknown fields dropped', () => {
  assert.equal(B.decode('CHAIR1.!!!'), null);
  assert.equal(B.decode('hello'), null);
  assert.equal(B.decode(B.encode({ ...offer, checks: {} })), null);
  assert.equal('evil' in B.clean({ ...offer, evil: '<script>' }), false);
});

test('board: best match first, filters work', () => {
  const chairs = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/data/chairs.json'), 'utf8'));
  assert.ok(chairs.every((c) => c.demo === true), 'shipped listings must be marked demo');
  chairs.forEach((c) => assert.deepEqual(B.problems(c), []));
  const all = B.browse(chairs, size);
  assert.equal(all.length, chairs.length);
  assert.equal(all[0].match.verdict, 'fit');
  assert.equal(all.at(-1).match.verdict, 'no');
  assert.ok(B.browse(chairs, size, { onlyFit: true }).every((x) => x.match.verdict !== 'no'));
  assert.ok(B.browse(chairs, size, { place: 'Bengaluru' }).every((x) => x.chair.place === 'Bengaluru'));
});

test('strings: every language is complete with the same placeholders', () => {
  const holes = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
  Object.entries(STRINGS).forEach(([key, row]) => {
    assert.equal(row.length, LANGS.length, key);
    row.forEach((s, i) => {
      assert.ok(s && s.trim(), `${key} ${LANGS[i].code}`);
      assert.equal(holes(s), holes(row[0]), `${key} ${LANGS[i].code}`);
    });
  });
});

test('strings: every key the app asks for exists', () => {
  const src = fs.readFileSync(path.join(__dirname, '../app/app.js'), 'utf8');
  const used = [...src.matchAll(/\bt\('([\w.]+)'/g)].map((m) => m[1]);
  assert.ok(used.length > 50);
  used.forEach((k) => assert.ok(STRINGS[k], k));
  const need = [];
  C.TASKS.forEach(({ id }) => ['name', 'why', '1', '2', '3'].forEach((p) => need.push(`care.${id}.${p}`)));
  C.PROBLEMS.forEach(({ id }) => need.push(`fix.${id}`, `fix.${id}.do`));
  B.CHECKS.forEach((id) => need.push(`check.${id}`));
  need.forEach((k) => assert.ok(STRINGS[k], k));
});

test('offline list names every file the app ships', () => {
  const app = path.join(__dirname, '../app');
  const sw = fs.readFileSync(path.join(app, 'sw.js'), 'utf8');
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  walk(app).map((f) => path.relative(app, f).replace(/\\/g, '/'))
    .filter((f) => !/^(sw\.js|README\.md|fonts\/LICENSE.*)$/.test(f))
    .forEach((f) => assert.ok(sw.includes(`'${f}'`), f));
});
