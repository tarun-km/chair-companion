// Run with: node --test app/test/
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../sizing.js');

test('recommend averages two agreeing readings and applies allowances', () => {
  const r = S.recommend({ hipReadings: [40, 40.6], thighReadings: [45, 45] });
  assert.equal(r.ok, true);
  assert.equal(r.hipWidthCm, 40.3);
  assert.equal(r.thighLengthCm, 45);
  assert.deepEqual(r.seatWidth, { minCm: 42.8, maxCm: 45.3 });
  assert.deepEqual(r.seatDepth, { minCm: 38, maxCm: 40 });
});

test('missing readings are reported per field', () => {
  const r = S.recommend({ hipReadings: [40, NaN], thighReadings: [45, 45] });
  assert.equal(r.ok, false);
  assert.deepEqual(r.problems, [{ field: 'hip', reason: 'missing' }]);
});

test('readings more than 1 cm apart ask for a re-measure', () => {
  const r = S.recommend({ hipReadings: [40, 42], thighReadings: [45, 45] });
  assert.equal(r.ok, false);
  assert.deepEqual(r.problems, [{ field: 'hip', reason: 'repeat' }]);
});

test('readings exactly 1 cm apart are accepted', () => {
  const r = S.recommend({ hipReadings: [40, 41], thighReadings: [45, 45] });
  assert.equal(r.ok, true);
});

test('implausible readings are rejected as out of range', () => {
  const r = S.recommend({ hipReadings: [4, 4], thighReadings: [400, 400] });
  assert.equal(r.ok, false);
  assert.deepEqual(r.problems.map((p) => p.reason), ['range', 'range']);
});

test('a chair inside both ranges fits', () => {
  const rec = S.recommend({ hipReadings: [40, 40], thighReadings: [45, 45] });
  assert.deepEqual(S.fitsChair(rec, { seatWidthCm: 44, seatDepthCm: 39 }), { fits: true, reasons: [] });
});

test('chairs that are too narrow, wide, short or deep are explained', () => {
  const rec = S.recommend({ hipReadings: [40, 40], thighReadings: [45, 45] });
  assert.deepEqual(S.fitsChair(rec, { seatWidthCm: 40, seatDepthCm: 36 }).reasons, ['too-narrow', 'too-short']);
  assert.deepEqual(S.fitsChair(rec, { seatWidthCm: 50, seatDepthCm: 45 }).reasons, ['too-wide', 'too-deep']);
});

test('chairs with unknown size never claim to fit', () => {
  const rec = S.recommend({ hipReadings: [40, 40], thighReadings: [45, 45] });
  const v = S.fitsChair(rec, { title: 'x' });
  assert.equal(v.fits, false);
  assert.deepEqual(v.reasons, ['width-unknown', 'depth-unknown']);
});

test('no valid measurement means no fit verdict', () => {
  assert.deepEqual(S.fitsChair(null, { seatWidthCm: 44, seatDepthCm: 39 }), { fits: false, reasons: ['no-measurement'] });
});
