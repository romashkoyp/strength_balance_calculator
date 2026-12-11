'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const app = require('../app.js');
const i18n = require('../i18n.js');

test('Biomechanical balance math and +-1 kg tolerance', () => {
  const res = app.buildArmAssessment(
    { biceps: 40, sidePressure: 30, wrist: 48.5, fingers: 55 },
    { mode: 'biomech', gender: 'men', weight: 85 }
  );

  assert.equal(res.avgBase, 35);
  assert.equal(res.upperArmTarget, 40);
  assert.equal(res.targetWrist, 49);
  assert.equal(res.targetFingers, 53.9);

  assert.equal(app.assessMetric(res.biceps, res.targets.biceps).status, 'balanced');
  assert.equal(app.assessMetric(res.sidePressure, res.targets.sidePressure).status, 'below');
  assert.equal(app.assessMetric(res.sidePressure, res.targets.sidePressure).delta, -10);
  assert.equal(app.assessMetric(res.wrist, res.targets.wrist).status, 'balanced');
  assert.equal(app.assessMetric(res.fingers, res.targets.fingers).status, 'above');
});

test('formatDisplayDate formats ISO YYYY-MM-DD as DD.MM.YYYY', () => {
  assert.equal(app.formatDisplayDate('2026-12-08'), '08.12.2026');
  assert.equal(app.formatDisplayDate('2026-01-05'), '05.01.2026');
});

test('Men competitive weight class boundaries', () => {
  assert.equal(app.getWeightCategory('men', 79.9).label, 'Under 80 kg');
  assert.equal(app.getWeightCategory('men', 80).label, 'Under 90 kg');
  assert.equal(app.getWeightCategory('men', 89.9).label, 'Under 90 kg');
  assert.equal(app.getWeightCategory('men', 90).label, 'Under 100 kg');
  assert.equal(app.getWeightCategory('men', 99.9).label, 'Under 100 kg');
  assert.equal(app.getWeightCategory('men', 100).label, '100+ kg');
});

test('Women SKVL competitive weight class boundaries', () => {
  assert.equal(app.getWeightCategory('women', 56.9).label, 'Under 57 kg');
  assert.equal(app.getWeightCategory('women', 57).label, 'Under 63 kg');
  assert.equal(app.getWeightCategory('women', 62.9).label, 'Under 63 kg');
  assert.equal(app.getWeightCategory('women', 63).label, 'Under 70 kg');
  assert.equal(app.getWeightCategory('women', 70).label, 'Under 78 kg');
  assert.equal(app.getWeightCategory('women', 78).label, '78+ kg');

  const comp = app.buildArmAssessment(
    { biceps: 28, sidePressure: 27, wrist: 39, fingers: 43 },
    { mode: 'competitive', gender: 'women', weight: 61 }
  );
  assert.equal(comp.category.label, 'Under 63 kg');
  assert.equal(app.assessMetric(comp.biceps, comp.targets.biceps).status, 'balanced');
  assert.equal(app.assessMetric(comp.wrist, comp.targets.wrist).status, 'balanced');
  assert.equal(app.assessMetric(comp.fingers, comp.targets.fingers).status, 'balanced');
});

test('compareSnapshots computes exact totals and per-lift deltas', () => {
  const comp = app.compareSnapshots(
    {
      id: 's1__left',
      sessionId: 's1',
      arm: 'left',
      date: '2026-12-01',
      shortLabel: '01.12.2026 L',
      values: { biceps: 40, sidePressure: 36, wrist: 52, fingers: 56 }
    },
    {
      id: 's1__right',
      sessionId: 's1',
      arm: 'right',
      date: '2026-12-01',
      shortLabel: '01.12.2026 R',
      values: { biceps: 42, sidePressure: 40, wrist: 56, fingers: 60 }
    }
  );

  assert.equal(comp.totalA, 184);
  assert.equal(comp.totalB, 198);
  assert.equal(comp.totalDeltaKg, 14);
  assert.equal(comp.metrics[0].deltaKg, 2);
});

test('pickDefaultPair selects Right: Latest vs Prev first when available', () => {
  const sessions = [
    {
      id: 's1',
      date: '2026-10-01',
      bodyWeight: 85,
      gender: 'men',
      right: { biceps: 46, sidePressure: 44, wrist: 65, fingers: 71 },
      left: { biceps: 44, sidePressure: 42, wrist: 62, fingers: 68 },
      createdAt: '2026-10-01T10:00:00Z'
    },
    {
      id: 's2',
      date: '2026-12-01',
      bodyWeight: 85,
      gender: 'men',
      right: { biceps: 50, sidePressure: 48, wrist: 70, fingers: 77 },
      left: { biceps: 47, sidePressure: 45, wrist: 66, fingers: 73 },
      createdAt: '2026-12-01T10:00:00Z'
    }
  ];

  const options = app.buildSnapshotOptions(sessions, null);
  const [a, b] = app.pickDefaultPair(options);
  assert.equal(a, 's1__right');
  assert.equal(b, 's2__right');
});

test('buildArmSeries and filterArmSeries handle sorting and range filters', () => {
  const sessions = Array.from({ length: 14 }, (_, idx) => {
    const day = String(idx + 1).padStart(2, '0');
    return {
      id: `s_${idx}`,
      date: `2026-11-${day}`,
      bodyWeight: 85,
      gender: 'men',
      right: { biceps: 40 + idx, sidePressure: 38 + idx, wrist: 54 + idx, fingers: 60 + idx },
      left: idx % 2 === 0 ? { biceps: 38 + idx, sidePressure: 36 + idx, wrist: 52 + idx, fingers: 58 + idx } : null,
      createdAt: `2026-11-${day}T10:00:00Z`
    };
  });

  const rightSeries = app.buildArmSeries(sessions, 'right');
  assert.equal(rightSeries.points.length, 14);
  assert.equal(rightSeries.points[0].displayDate, '01.11.2026');

  assert.equal(app.filterArmSeries(rightSeries, { range: '6' }).length, 6);
  assert.equal(app.filterArmSeries(rightSeries, { range: '12' }).length, 12);
  assert.equal(app.filterArmSeries(rightSeries, { range: 'all' }).length, 14);
  const custom = app.filterArmSeries(rightSeries, { range: 'custom', fromDate: '2026-11-05', toDate: '2026-11-08' });
  assert.equal(custom.length, 4);
  assert.equal(custom[0].date, '2026-11-05');
  assert.equal(custom[3].date, '2026-11-08');
});

test('resolveDynamicsTarget resolves off, balanced, and competitive targets', () => {
  const points = [
    {
      date: '2026-11-01',
      displayDate: '01.11.2026',
      bodyWeight: 61.5,
      gender: 'women',
      values: { biceps: 27, sidePressure: 25, wrist: 35, fingers: 40 }
    }
  ];

  assert.equal(app.resolveDynamicsTarget(points, 'wrist', 'off'), null);

  const balanced = app.resolveDynamicsTarget(points, 'wrist', 'balanced');
  assert.equal(balanced.kind, 'single');
  assert.equal(balanced.value, 36.4);

  const comp = app.resolveDynamicsTarget(points, 'wrist', 'competitive');
  assert.equal(comp.kind, 'range');
  assert.equal(comp.min, 36.4);
  assert.equal(comp.max, 42);

  const noBwPoints = [{ ...points[0], bodyWeight: null }];
  const missing = app.resolveDynamicsTarget(noBwPoints, 'wrist', 'competitive');
  assert.equal(missing.kind, 'missing');
});

test('SVG renderers output smooth area curve, DD.MM.YYYY labels, and dashed target lines', () => {
  const comp = app.compareSnapshots(
    { id: 'a', sessionId: 's1', arm: 'left', date: '2026-12-01', shortLabel: '01.12.2026 L', values: { biceps: 40, sidePressure: 38, wrist: 52, fingers: 58 } },
    { id: 'b', sessionId: 's1', arm: 'right', date: '2026-12-01', shortLabel: '01.12.2026 R', values: { biceps: 42, sidePressure: 40, wrist: 55, fingers: 60 } }
  );
  const pairSvg = app.renderPairedDeltaSVG(comp);
  assert.match(pairSvg, /<svg viewBox="0 0 420/);

  const points = [
    { date: '2026-10-01', displayDate: '01.10.2026', bodyWeight: 85, gender: 'men', values: { biceps: 45, sidePressure: 44, wrist: 62, fingers: 68 } },
    { date: '2026-11-01', displayDate: '01.11.2026', bodyWeight: 85, gender: 'men', values: { biceps: 47, sidePressure: 45, wrist: 64, fingers: 70 } },
    { date: '2026-12-01', displayDate: '01.12.2026', bodyWeight: 85, gender: 'men', values: { biceps: 49, sidePressure: 47, wrist: 66, fingers: 72 } }
  ];
  const targetInfo = app.resolveDynamicsTarget(points, 'biceps', 'competitive');
  const dynSvg = app.renderDynamicsSVG(points, 'biceps', targetInfo, 'right');

  assert.match(dynSvg, /<linearGradient id="dynAreaGrad"/);
  assert.match(dynSvg, /<path d="M .* C .* fill="none"/);
  assert.match(dynSvg, /01\.10\.2026/);
  assert.match(dynSvg, />kg<\/text>/);
  assert.match(dynSvg, /stroke-dasharray="6 4"/);
  assert.match(dynSvg, /text-anchor="start"[^>]*>Competitive \(Men · Under 90 kg\): 50–55 kg<\/text>/);
});

test('parseAndValidateImport accepts all 4 example JSON files and rejects invalid payloads', () => {
  const examplesDir = path.join(__dirname, '..', 'examples');
  const files = ['man-competitive.json', 'man-biomech.json', 'woman-competitive.json', 'woman-biomech.json'];

  for (const file of files) {
    const raw = fs.readFileSync(path.join(examplesDir, file), 'utf8');
    const parsed = app.parseAndValidateImport(raw);
    assert.ok(parsed.sessions.length >= 4, `${file} should have >=4 sessions`);
  }

  assert.throws(() => app.parseAndValidateImport('{bad json'), /not valid JSON/);
  assert.throws(() => app.parseAndValidateImport('{}'), /missing "sessions"/);
  assert.throws(
    () =>
      app.parseAndValidateImport(
        JSON.stringify({
          sessions: [{ date: '2026-12-01', right: { biceps: 300, sidePressure: 40, wrist: 50, fingers: 60 } }]
        })
      ),
    /exceeds 250/
  );
});

test('hasAnyDraftInput detects entered weight, lifts, or editingId', () => {
  const empty = { editingId: null, weight: '', right: { biceps: '', sidePressure: '', wrist: '', fingers: '' }, left: { biceps: '', sidePressure: '', wrist: '', fingers: '' } };
  assert.equal(app.hasAnyDraftInput(empty), false);
  assert.equal(app.hasAnyDraftInput({ ...empty, weight: '80' }), true);
  assert.equal(app.hasAnyDraftInput({ ...empty, right: { ...empty.right, biceps: '40' } }), true);
  assert.equal(app.hasAnyDraftInput({ ...empty, left: { ...empty.left, fingers: '50' } }), true);
  assert.equal(app.hasAnyDraftInput({ ...empty, editingId: 'sess_1' }), true);
});

test('mergeSessions and replaceSessions handle IDs and timestamps cleanly', () => {
  const existing = [
    { id: 'a', date: '2026-10-01', bodyWeight: 85, gender: 'men', right: { biceps: 40, sidePressure: 40, wrist: 56, fingers: 61 }, left: null, updatedAt: '2026-10-01T10:00:00Z' },
    { id: 'local_only', date: '2026-10-15', bodyWeight: 85, gender: 'men', right: { biceps: 41, sidePressure: 41, wrist: 57, fingers: 62 }, left: null, updatedAt: '2026-10-15T10:00:00Z' }
  ];
  const incoming = [
    { id: 'a', date: '2026-10-01', bodyWeight: 85, gender: 'men', right: { biceps: 42, sidePressure: 40, wrist: 56, fingers: 61 }, left: null, updatedAt: '2026-10-02T10:00:00Z' },
    { id: 'b', date: '2026-11-01', bodyWeight: 85, gender: 'men', right: { biceps: 43, sidePressure: 42, wrist: 59, fingers: 65 }, left: null, updatedAt: '2026-11-01T10:00:00Z' }
  ];

  const merged = app.mergeSessions(existing, incoming);
  assert.equal(merged.addedCount, 1);
  assert.equal(merged.updatedCount, 1);
  assert.equal(merged.sessions.length, 3);
  assert.equal(merged.sessions.find((s) => s.id === 'a').right.biceps, 42);
  assert.ok(merged.sessions.find((s) => s.id === 'local_only'));

  const replaced = app.replaceSessions(incoming);
  assert.equal(replaced.length, 2);
  assert.equal(replaced.find((s) => s.id === 'local_only'), undefined);
});

test('parseRouteHash resolves all 4 routes, normalizes casing/slashes, and defaults unknown hashes to measure', () => {
  assert.deepEqual(app.parseRouteHash('#/measure'), {
    route: 'measure',
    tabId: 'tab-measure',
    canonicalHash: '#/measure',
    isValid: true
  });
  assert.deepEqual(app.parseRouteHash('#/compare'), {
    route: 'compare',
    tabId: 'tab-compare',
    canonicalHash: '#/compare',
    isValid: true
  });
  assert.deepEqual(app.parseRouteHash('#history/'), {
    route: 'history',
    tabId: 'tab-history',
    canonicalHash: '#/history',
    isValid: true
  });
  assert.deepEqual(app.parseRouteHash('#/ABOUT'), {
    route: 'about',
    tabId: 'tab-about',
    canonicalHash: '#/about',
    isValid: true
  });
  assert.deepEqual(app.parseRouteHash(''), {
    route: 'measure',
    tabId: 'tab-measure',
    canonicalHash: '#/measure',
    isValid: false
  });
  assert.deepEqual(app.parseRouteHash('#/nonexistent'), {
    route: 'measure',
    tabId: 'tab-measure',
    canonicalHash: '#/measure',
    isValid: false
  });
});

test('detectInitialLanguage respects stored preference, auto-detects Finnish, and falls back to English', () => {
  assert.equal(i18n.detectInitialLanguage('en', ['fi-FI']), 'en');
  assert.equal(i18n.detectInitialLanguage('fi', ['en-US']), 'fi');
  assert.equal(i18n.detectInitialLanguage(null, ['en-US', 'fi-FI']), 'fi');
  assert.equal(i18n.detectInitialLanguage('', ['fi']), 'fi');
  assert.equal(i18n.detectInitialLanguage(null, ['sv-SE', 'en-GB']), 'en');
  assert.equal(i18n.detectInitialLanguage(null, []), 'en');
});

test('TRANSLATIONS.en and TRANSLATIONS.fi have identical non-empty keys', () => {
  const enKeys = Object.keys(i18n.TRANSLATIONS.en).sort();
  const fiKeys = Object.keys(i18n.TRANSLATIONS.fi).sort();
  assert.deepEqual(fiKeys, enKeys);

  for (const key of enKeys) {
    assert.equal(typeof i18n.TRANSLATIONS.en[key], 'string');
    assert.ok(i18n.TRANSLATIONS.en[key].trim().length > 0, `Empty EN string for ${key}`);
    assert.equal(typeof i18n.TRANSLATIONS.fi[key], 'string');
    assert.ok(i18n.TRANSLATIONS.fi[key].trim().length > 0, `Empty FI string for ${key}`);
  }
});

test('Finnish localization formats validation, assessment, snapshots, and dynamics SVG cleanly', () => {
  const partial = app.validateArmValues({ biceps: 40, sidePressure: '', wrist: 50, fingers: 55 }, 'Oikea käsi', 'fi');
  assert.equal(partial.state, 'partial');
  assert.equal(partial.errors[0], 'Oikea käsi: Sivupaine puuttuu.');

  const metric = app.assessMetric(40, { value: 45 }, 'fi');
  assert.equal(metric.label, 'tavoite 45 kg');

  const points = [
    { date: '2026-10-01', displayDate: '01.10.2026', bodyWeight: 85, gender: 'men', values: { biceps: 45, sidePressure: 44, wrist: 62, fingers: 68 } },
    { date: '2026-12-01', displayDate: '01.12.2026', bodyWeight: 85, gender: 'men', values: { biceps: 49, sidePressure: 47, wrist: 66, fingers: 72 } }
  ];
  const targetInfo = app.resolveDynamicsTarget(points, 'biceps', 'competitive', { lang: 'fi' });
  assert.equal(targetInfo.label, 'Kilpa (Miehet · Alle 90 kg): 50–55 kg');

  const dynSvg = app.renderDynamicsSVG(points, 'biceps', targetInfo, 'right', 'fi');
  assert.match(dynSvg, /Oikea käsi · Hauis/);
  assert.match(dynSvg, /Kilpa \(Miehet · Alle 90 kg\): 50–55 kg/);

  const options = app.buildSnapshotOptions([
    {
      id: 's1',
      date: '2026-12-01',
      bodyWeight: 85,
      gender: 'men',
      right: { biceps: 45, sidePressure: 44, wrist: 62, fingers: 68 },
      left: { biceps: 43, sidePressure: 42, wrist: 60, fingers: 66 }
    }
  ], null, 'fi');
  assert.equal(options[0].shortLabel, '01.12.2026 O');
  assert.equal(options[1].shortLabel, '01.12.2026 V');

  const comp = app.compareSnapshots(options[1], options[0], 'fi');
  assert.equal(comp.metrics[0].label, 'Hauis');
  assert.equal(comp.metrics[1].label, 'Sivupaine');
});
