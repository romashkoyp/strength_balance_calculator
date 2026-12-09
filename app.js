(function (root) {
  'use strict';

  const STORAGE_KEY = 'sbc_state_v1';
  const DRAFT_KEY = 'sbc_draft_v1';
  const SCHEMA_VERSION = 1;
  const MAX_KG = 250;

  const LIFTS = [
    { key: 'biceps', label: 'Biceps', short: 'Biceps', color: '#15803d' },
    { key: 'sidePressure', label: 'Side Pressure', short: 'Side', color: '#dc2626' },
    { key: 'wrist', label: 'Wrist', short: 'Wrist', color: '#d97706' },
    { key: 'fingers', label: 'Fingers', short: 'Fingers', color: '#2563eb' }
  ];

  const STANDARDS = {
    men: [
      {
        label: 'Under 80 kg',
        maxWeight: 80,
        biceps: { min: 45, max: 50 },
        sidePressure: { min: 45, max: 50 },
        wrist: { min: 63, max: 70 },
        fingers: { min: 69.3, max: 77 }
      },
      {
        label: 'Under 90 kg',
        maxWeight: 90,
        biceps: { min: 50, max: 55 },
        sidePressure: { min: 50, max: 55 },
        wrist: { min: 70, max: 77 },
        fingers: { min: 77, max: 84.7 }
      },
      {
        label: 'Under 100 kg',
        maxWeight: 100,
        biceps: { min: 55, max: 60 },
        sidePressure: { min: 55, max: 60 },
        wrist: { min: 77, max: 84 },
        fingers: { min: 84.7, max: 92.4 }
      },
      {
        label: '100+ kg',
        maxWeight: Infinity,
        biceps: { min: 60, minOnly: true },
        sidePressure: { min: 60, minOnly: true },
        wrist: { min: 84, minOnly: true },
        fingers: { min: 92.4, minOnly: true }
      }
    ],
    women: [
      {
        label: 'Under 57 kg',
        maxWeight: 57,
        biceps: { min: 22, max: 26 },
        sidePressure: { min: 22, max: 26 },
        wrist: { min: 30.8, max: 36.4 },
        fingers: { min: 33.9, max: 40.0 }
      },
      {
        label: 'Under 63 kg',
        maxWeight: 63,
        biceps: { min: 26, max: 30 },
        sidePressure: { min: 26, max: 30 },
        wrist: { min: 36.4, max: 42.0 },
        fingers: { min: 40.0, max: 46.2 }
      },
      {
        label: 'Under 70 kg',
        maxWeight: 70,
        biceps: { min: 30, max: 35 },
        sidePressure: { min: 30, max: 35 },
        wrist: { min: 42.0, max: 49.0 },
        fingers: { min: 46.2, max: 53.9 }
      },
      {
        label: 'Under 78 kg',
        maxWeight: 78,
        biceps: { min: 35, max: 40 },
        sidePressure: { min: 35, max: 40 },
        wrist: { min: 49.0, max: 56.0 },
        fingers: { min: 53.9, max: 61.6 }
      },
      {
        label: '78+ kg',
        maxWeight: Infinity,
        biceps: { min: 40, minOnly: true },
        sidePressure: { min: 40, minOnly: true },
        wrist: { min: 56.0, minOnly: true },
        fingers: { min: 61.6, minOnly: true }
      }
    ]
  };

  function round1(value) {
    return +Number(value).toFixed(1);
  }

  function escapeHtml(text) {
    return String(text ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function todayIsoDate() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function isValidIsoDate(str) {
    if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
    const [y, m, d] = str.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }

  function formatDisplayDate(isoDate) {
    if (!isValidIsoDate(isoDate)) return String(isoDate || '');
    const [y, m, d] = isoDate.split('-');
    return `${d}.${m}.${y}`;
  }

  function getWeightCategory(gender, weight) {
    if (!Number.isFinite(weight) || weight <= 0) return null;
    const list = STANDARDS[gender === 'women' ? 'women' : 'men'];
    return list.find((cat) => weight < cat.maxWeight) || list[list.length - 1];
  }

  function parseNumericField(raw) {
    if (raw == null) return NaN;
    if (typeof raw === 'number') return Number.isFinite(raw) ? raw : NaN;
    const trimmed = String(raw).trim();
    if (trimmed === '') return NaN;
    const num = Number(trimmed);
    return Number.isFinite(num) ? num : NaN;
  }

  function validateArmValues(armObj, armLabel = 'Arm') {
    if (!armObj) return { state: 'empty', errors: [] };

    const rawEntries = LIFTS.map((lift) => ({
      lift,
      raw: armObj[lift.key],
      num: parseNumericField(armObj[lift.key])
    }));

    const filledCount = rawEntries.filter((e) => {
      if (e.raw == null) return false;
      return String(e.raw).trim() !== '';
    }).length;

    if (filledCount === 0) {
      return { state: 'empty', errors: [] };
    }

    const errors = [];
    for (const entry of rawEntries) {
      const isBlank = entry.raw == null || String(entry.raw).trim() === '';
      if (isBlank) {
        errors.push(`${armLabel} ${entry.lift.label} is missing.`);
      } else if (!Number.isFinite(entry.num) || entry.num <= 0) {
        errors.push(`${armLabel} ${entry.lift.label} must be greater than 0 kg.`);
      } else if (entry.num > MAX_KG) {
        errors.push(`${armLabel} ${entry.lift.label} exceeds ${MAX_KG} kg.`);
      }
    }

    if (filledCount < LIFTS.length) {
      return { state: 'partial', errors };
    }
    if (errors.length > 0) {
      return { state: 'invalid', errors };
    }

    return {
      state: 'valid',
      errors: [],
      values: {
        biceps: round1(rawEntries[0].num),
        sidePressure: round1(rawEntries[1].num),
        wrist: round1(rawEntries[2].num),
        fingers: round1(rawEntries[3].num)
      }
    };
  }

  function resolveTargets(mode, category, upperArmTarget, targetWrist, targetFingers) {
    if (mode === 'competitive' && category) {
      return {
        biceps: category.biceps,
        sidePressure: category.sidePressure,
        wrist: category.wrist,
        fingers: category.fingers
      };
    }

    return {
      biceps: { value: upperArmTarget },
      sidePressure: { value: upperArmTarget },
      wrist: { value: targetWrist },
      fingers: { value: targetFingers }
    };
  }

  function buildArmAssessment(armValues, options = {}) {
    const mode = options.mode === 'competitive' ? 'competitive' : 'biomech';
    const gender = options.gender === 'women' ? 'women' : 'men';
    const weight = Number.isFinite(options.weight) ? options.weight : NaN;
    const category = Number.isFinite(weight) ? getWeightCategory(gender, weight) : null;

    const avgBase = round1((armValues.biceps + armValues.sidePressure) / 2);
    const upperArmTarget = round1(Math.max(armValues.biceps, armValues.sidePressure));
    const targetWrist = round1(avgBase * 1.4);
    const targetFingers = round1(targetWrist * 1.1);

    return {
      ...armValues,
      mode,
      gender,
      weight,
      category,
      avgBase,
      upperArmTarget,
      targetWrist,
      targetFingers,
      targets: resolveTargets(mode, category, upperArmTarget, targetWrist, targetFingers)
    };
  }

  function assessMetric(actual, target) {
    if (target.value != null) {
      const delta = round1(actual - target.value);
      if (Math.abs(delta) <= 1) {
        return { status: 'balanced', delta, label: `target ${target.value} kg` };
      }
      return {
        status: delta > 0 ? 'above' : 'below',
        delta,
        label: `target ${target.value} kg`
      };
    }

    if (target.minOnly) {
      const delta = round1(actual - target.min);
      if (delta > 0) return { status: 'balanced', delta, label: `>${target.min} kg` };
      return { status: 'below', delta, label: `>${target.min} kg` };
    }

    if (actual < target.min) {
      return { status: 'below', delta: round1(actual - target.min), label: `${target.min}-${target.max} kg` };
    }
    if (actual > target.max) {
      return { status: 'above', delta: round1(actual - target.max), label: `${target.min}-${target.max} kg` };
    }
    return { status: 'balanced', delta: 0, label: `${target.min}-${target.max} kg` };
  }

  function formatSigned(val, unit = '') {
    const rounded = round1(val);
    if (rounded > 0) return `+${rounded}${unit}`;
    return `${rounded}${unit}`;
  }

  function compareSnapshots(snapA, snapB) {
    if (!snapA || !snapB || !snapA.values || !snapB.values) return null;

    const metrics = LIFTS.map((lift) => {
      const a = round1(snapA.values[lift.key]);
      const b = round1(snapB.values[lift.key]);
      const deltaKg = round1(b - a);
      const deltaPct = a > 0 ? round1(((b - a) / a) * 100) : 0;
      return {
        key: lift.key,
        label: lift.label,
        short: lift.short,
        color: lift.color,
        a,
        b,
        deltaKg,
        deltaPct
      };
    });

    const totalA = round1(metrics.reduce((acc, m) => acc + m.a, 0));
    const totalB = round1(metrics.reduce((acc, m) => acc + m.b, 0));
    const totalDeltaKg = round1(totalB - totalA);
    const totalDeltaPct = totalA > 0 ? round1(((totalB - totalA) / totalA) * 100) : 0;

    return {
      snapA,
      snapB,
      metrics,
      totalA,
      totalB,
      totalDeltaKg,
      totalDeltaPct
    };
  }

  function sortSessionsChronologically(sessions) {
    return [...sessions].sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      const ca = a.createdAt || '';
      const cb = b.createdAt || '';
      if (ca !== cb) return ca < cb ? -1 : 1;
      return String(a.id).localeCompare(String(b.id));
    });
  }

  function buildArmSeries(sessions, arm) {
    const targetArm = arm === 'left' ? 'left' : 'right';
    const points = sortSessionsChronologically(sessions)
      .filter((s) => s && s[targetArm] && Number.isFinite(s[targetArm].biceps))
      .map((s) => ({
        sessionId: s.id,
        date: s.date,
        displayDate: formatDisplayDate(s.date),
        bodyWeight: s.bodyWeight,
        gender: s.gender,
        values: { ...s[targetArm] }
      }));

    return { arm: targetArm, points };
  }

  function filterArmSeries(series, options = {}) {
    if (!series || !Array.isArray(series.points)) return [];
    const points = series.points;
    const range = options.range || '6';

    if (range === '6') return points.slice(-6);
    if (range === '12') return points.slice(-12);
    if (range === 'custom') {
      const from = isValidIsoDate(options.fromDate) ? options.fromDate : '';
      const to = isValidIsoDate(options.toDate) ? options.toDate : '';
      return points.filter((p) => (!from || p.date >= from) && (!to || p.date <= to));
    }
    return points;
  }

  function resolveDynamicsTarget(points, liftKey, targetMode, options = {}) {
    if (!targetMode || targetMode === 'off' || !points || points.length === 0) {
      return null;
    }

    const latest = points[points.length - 1];
    if (targetMode === 'balanced') {
      const assessment = buildArmAssessment(latest.values, { mode: 'biomech' });
      const target = assessment.targets[liftKey];
      return {
        kind: 'single',
        value: target.value,
        label: `Balanced: ${target.value} kg`
      };
    }

    if (targetMode === 'competitive') {
      const withWeight = [...points].reverse().find((p) => Number.isFinite(p.bodyWeight) && p.bodyWeight > 0);
      const bw = withWeight
        ? withWeight.bodyWeight
        : (Number.isFinite(options.fallbackWeight) && options.fallbackWeight > 0 ? options.fallbackWeight : NaN);
      const gender = withWeight ? (withWeight.gender === 'women' ? 'women' : 'men') : (options.gender === 'women' ? 'women' : 'men');
      const category = getWeightCategory(gender, bw);

      if (!category) {
        return {
          kind: 'missing',
          message: 'Add body weight to a measurement to show the Competitive target line.'
        };
      }

      const target = category[liftKey];
      const gLabel = gender === 'women' ? 'Women' : 'Men';
      if (target.minOnly) {
        return {
          kind: 'single',
          value: target.min,
          label: `Competitive (${gLabel} · ${category.label}): >${target.min} kg`
        };
      }
      return {
        kind: 'range',
        min: target.min,
        max: target.max,
        label: `Competitive (${gLabel} · ${category.label}): ${target.min}–${target.max} kg`
      };
    }

    return null;
  }

  function buildSnapshotOptions(sessions, draft) {
    const options = [];
    const chronological = sortSessionsChronologically(sessions).reverse();

    if (draft) {
      const rightValid = validateArmValues(draft.right, 'Right');
      const leftValid = validateArmValues(draft.left, 'Left');
      const draftDate = isValidIsoDate(draft.date) ? draft.date : todayIsoDate();
      const displayDraftDate = formatDisplayDate(draftDate);
      if (rightValid.state === 'valid') {
        options.push({
          id: 'draft__right',
          sessionId: 'draft',
          arm: 'right',
          date: draftDate,
          bodyWeight: parseNumericField(draft.weight),
          label: `Draft (${displayDraftDate}) · Right`,
          shortLabel: 'Draft R',
          values: rightValid.values
        });
      }
      if (leftValid.state === 'valid') {
        options.push({
          id: 'draft__left',
          sessionId: 'draft',
          arm: 'left',
          date: draftDate,
          bodyWeight: parseNumericField(draft.weight),
          label: `Draft (${displayDraftDate}) · Left`,
          shortLabel: 'Draft L',
          values: leftValid.values
        });
      }
    }

    for (const s of chronological) {
      const displayDate = formatDisplayDate(s.date);
      const weightText = Number.isFinite(s.bodyWeight) ? ` · ${s.bodyWeight} kg` : '';
      if (s.right) {
        options.push({
          id: `${s.id}__right`,
          sessionId: s.id,
          arm: 'right',
          date: s.date,
          bodyWeight: s.bodyWeight,
          label: `${displayDate} · Right${weightText}`,
          shortLabel: `${displayDate} R`,
          values: { ...s.right }
        });
      }
      if (s.left) {
        options.push({
          id: `${s.id}__left`,
          sessionId: s.id,
          arm: 'left',
          date: s.date,
          bodyWeight: s.bodyWeight,
          label: `${displayDate} · Left${weightText}`,
          shortLabel: `${displayDate} L`,
          values: { ...s.left }
        });
      }
    }

    return options;
  }

  function findPresetIds(options) {
    const rights = options.filter((o) => o.arm === 'right');
    const lefts = options.filter((o) => o.arm === 'left');

    let lrPair = null;
    const bySession = new Map();
    for (const opt of options) {
      if (!bySession.has(opt.sessionId)) bySession.set(opt.sessionId, {});
      bySession.get(opt.sessionId)[opt.arm] = opt;
    }
    for (const pair of bySession.values()) {
      if (pair.left && pair.right) {
        lrPair = [pair.left.id, pair.right.id];
        break;
      }
    }

    return {
      rightPrev: rights.length >= 2 ? [rights[1].id, rights[0].id] : null,
      leftPrev: lefts.length >= 2 ? [lefts[1].id, lefts[0].id] : null,
      lr: lrPair
    };
  }

  function pickDefaultPair(options) {
    if (options.length < 2) return ['', ''];
    const presets = findPresetIds(options);
    if (presets.rightPrev) return presets.rightPrev;
    if (presets.leftPrev) return presets.leftPrev;
    if (presets.lr) return presets.lr;
    return [options[1].id, options[0].id];
  }

  /* ===== Pure SVG Renderers ===== */

  function renderPairedDeltaSVG(comp) {
    if (!comp) return '';

    const W = 420;
    const rowH = 58;
    const topPad = 32;
    const H = topPad + comp.metrics.length * rowH + 8;
    const xStart = 8;
    const xEnd = 412;
    const maxBarW = 330;

    const allVals = comp.metrics.flatMap((m) => [m.a, m.b]);
    const maxVal = Math.max(...allVals, 10) * 1.12;

    const labelA = escapeHtml(comp.snapA.shortLabel || 'A');
    const labelB = escapeHtml(comp.snapB.shortLabel || 'B');

    let rowsSvg = '';
    comp.metrics.forEach((m, idx) => {
      const y = topPad + idx * rowH;
      const wA = Math.max(4, (m.a / maxVal) * maxBarW);
      const wB = Math.max(4, (m.b / maxVal) * maxBarW);
      const barBColor = m.deltaKg >= 0 ? '#15803d' : '#b45309';
      const deltaColor = m.deltaKg > 0 ? '#15803d' : (m.deltaKg < 0 ? '#b91c1c' : '#5f6b7c');
      const deltaText = `${formatSigned(m.deltaKg, ' kg')} (${formatSigned(m.deltaPct, '%')})`;

      rowsSvg += `
        <g>
          ${idx > 0 ? `<line x1="${xStart}" y1="${y - 4}" x2="${xEnd}" y2="${y - 4}" stroke="#eef3f8" stroke-width="1" />` : ''}
          <text x="${xStart}" y="${y + 13}" class="svg-lift" font-weight="700" fill="#18212f" font-family="DM Sans, sans-serif">${escapeHtml(m.label)}</text>
          <text x="${xEnd}" y="${y + 13}" text-anchor="end" class="svg-delta" font-weight="600" fill="${deltaColor}" font-family="DM Mono, monospace">${escapeHtml(deltaText)}</text>
          <rect x="${xStart}" y="${y + 20}" width="${wA.toFixed(1)}" height="11" rx="4" fill="#cbd5e1" />
          <text x="${(xStart + wA + 6).toFixed(1)}" y="${y + 29}" class="svg-value" fill="#5f6b7c" font-family="DM Mono, monospace">${m.a} kg</text>
          <rect x="${xStart}" y="${y + 35}" width="${wB.toFixed(1)}" height="13" rx="4" fill="${barBColor}" />
          <text x="${(xStart + wB + 6).toFixed(1)}" y="${y + 45}" class="svg-value" font-weight="600" fill="#18212f" font-family="DM Mono, monospace">${m.b} kg</text>
        </g>`;
    });

    return `
      <div class="svg-frame">
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Paired comparison chart between ${labelA} and ${labelB}">
          <g>
            <rect x="8" y="8" width="12" height="12" rx="3" fill="#cbd5e1" />
            <text x="25" y="18" class="svg-legend" fill="#5f6b7c" font-family="DM Mono, monospace">A: ${labelA}</text>
            <rect x="204" y="8" width="12" height="12" rx="3" fill="#15803d" />
            <text x="221" y="18" class="svg-legend" fill="#18212f" font-weight="600" font-family="DM Mono, monospace">B: ${labelB}</text>
          </g>
          ${rowsSvg}
        </svg>
      </div>`;
  }

  /**
   * Fritsch-Carlson monotone cubic Hermite interpolation -> smooth SVG path without overshoot.
   */
  function buildSmoothPath(coords) {
    const n = coords.length;
    if (n === 0) return '';
    if (n === 1) return `M ${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)}`;
    if (n === 2) {
      return `M ${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)} L ${coords[1].x.toFixed(1)},${coords[1].y.toFixed(1)}`;
    }

    const dx = [];
    const dy = [];
    const slope = [];
    for (let i = 0; i < n - 1; i++) {
      const h = coords[i + 1].x - coords[i].x;
      dx.push(h);
      dy.push(coords[i + 1].y - coords[i].y);
      slope.push(h !== 0 ? (coords[i + 1].y - coords[i].y) / h : 0);
    }

    const tangents = new Array(n).fill(0);
    tangents[0] = slope[0];
    tangents[n - 1] = slope[n - 2];

    for (let i = 1; i < n - 1; i++) {
      if (slope[i - 1] * slope[i] <= 0) {
        tangents[i] = 0;
      } else {
        const w1 = 2 * dx[i] + dx[i - 1];
        const w2 = dx[i] + 2 * dx[i - 1];
        tangents[i] = (w1 + w2) / (w1 / slope[i - 1] + w2 / slope[i]);
      }
    }

    let d = `M ${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) {
      const h = dx[i];
      const cp1x = coords[i].x + h / 3;
      const cp1y = coords[i].y + (tangents[i] * h) / 3;
      const cp2x = coords[i + 1].x - h / 3;
      const cp2y = coords[i + 1].y - (tangents[i + 1] * h) / 3;
      d += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${coords[i + 1].x.toFixed(1)},${coords[i + 1].y.toFixed(1)}`;
    }
    return d;
  }

  function renderDynamicsSVG(points, liftKey, targetInfo, armLabel = 'right') {
    if (!points || points.length === 0) return '';

    const lift = LIFTS.find((l) => l.key === liftKey) || LIFTS[0];
    const W = 420;
    const H = 248;
    const pad = { top: 38, right: 14, bottom: 34, left: 38 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const vals = points.map((p) => p.values[lift.key]);
    const scaleCandidates = [...vals];
    if (targetInfo && targetInfo.kind === 'single') {
      scaleCandidates.push(targetInfo.value);
    } else if (targetInfo && targetInfo.kind === 'range') {
      scaleCandidates.push(targetInfo.min, targetInfo.max);
    }

    let minY = Math.min(...scaleCandidates);
    let maxY = Math.max(...scaleCandidates);
    const span = Math.max(maxY - minY, 6);
    minY = Math.max(0, Math.floor((minY - span * 0.2) / 5) * 5);
    maxY = Math.ceil((maxY + span * 0.22) / 5) * 5;
    if (maxY <= minY) maxY = minY + 10;

    const xFor = (i) => {
      if (points.length === 1) return pad.left + plotW / 2;
      return pad.left + (i / (points.length - 1)) * plotW;
    };
    const yFor = (val) => pad.top + ((maxY - val) / (maxY - minY)) * plotH;

    let gridSvg = '';
    const gridSteps = 4;
    for (let s = 0; s <= gridSteps; s++) {
      const val = minY + ((maxY - minY) * s) / gridSteps;
      const y = yFor(val);
      gridSvg += `
        <line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${W - pad.right}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-dasharray="3 3" stroke-width="1" />
        <text x="${pad.left - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="svg-axis" fill="#7a8699" font-family="DM Mono, monospace">${round1(val)}</text>`;
    }

    let targetSvg = '';
    if (targetInfo && targetInfo.kind === 'single') {
      const ty = yFor(targetInfo.value);
      targetSvg = `
        <line x1="${pad.left}" y1="${ty.toFixed(1)}" x2="${W - pad.right}" y2="${ty.toFixed(1)}" stroke="#334155" stroke-width="1.6" stroke-dasharray="6 4" />
        <text x="${pad.left + 4}" y="${Math.max(32, ty - 6).toFixed(1)}" class="svg-target" text-anchor="start" font-weight="600" fill="#334155" font-family="DM Mono, monospace">${escapeHtml(targetInfo.label)}</text>`;
    } else if (targetInfo && targetInfo.kind === 'range') {
      const yTop = yFor(targetInfo.max);
      const yBot = yFor(targetInfo.min);
      targetSvg = `
        <rect x="${pad.left}" y="${yTop.toFixed(1)}" width="${plotW}" height="${Math.max(1, yBot - yTop).toFixed(1)}" fill="#334155" fill-opacity="0.07" />
        <line x1="${pad.left}" y1="${yTop.toFixed(1)}" x2="${W - pad.right}" y2="${yTop.toFixed(1)}" stroke="#334155" stroke-width="1.5" stroke-dasharray="6 4" />
        <line x1="${pad.left}" y1="${yBot.toFixed(1)}" x2="${W - pad.right}" y2="${yBot.toFixed(1)}" stroke="#334155" stroke-width="1.5" stroke-dasharray="6 4" />
        <text x="${pad.left + 4}" y="${Math.max(32, yTop - 6).toFixed(1)}" class="svg-target" text-anchor="start" font-weight="600" fill="#334155" font-family="DM Mono, monospace">${escapeHtml(targetInfo.label)}</text>`;
    }

    const coords = points.map((p, i) => ({
      x: xFor(i),
      y: yFor(p.values[lift.key]),
      val: p.values[lift.key],
      displayDate: p.displayDate || formatDisplayDate(p.date)
    }));

    const linePath = buildSmoothPath(coords);
    const baseLineY = (pad.top + plotH).toFixed(1);
    let areaSvg = '';
    let strokeSvg = '';
    if (coords.length > 1) {
      const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)},${baseLineY} L ${coords[0].x.toFixed(1)},${baseLineY} Z`;
      areaSvg = `<path d="${areaPath}" fill="url(#dynAreaGrad)" />`;
      strokeSvg = `<path d="${linePath}" class="svg-curve" fill="none" stroke="${lift.color}" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round" />`;
    }

    const minVal = Math.min(...vals);
    const maxVal = Math.max(...vals);
    const labelSet = new Set();
    if (coords.length <= 8) {
      coords.forEach((_, i) => labelSet.add(i));
    } else {
      labelSet.add(0);
      labelSet.add(coords.length - 1);
      labelSet.add(vals.indexOf(minVal));
      labelSet.add(vals.lastIndexOf(maxVal));
    }

    let dotsSvg = '';
    coords.forEach((c, i) => {
      dotsSvg += `<circle class="svg-dot" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.5" fill="#ffffff" stroke="${lift.color}" stroke-width="2.4" />`;
      if (labelSet.has(i)) {
        let valAnchor = 'middle';
        let valX = c.x;
        if (i === 0 && coords.length > 1) {
          valAnchor = 'start';
          valX = c.x + 2;
        } else if (i === coords.length - 1 && coords.length > 1) {
          valAnchor = 'end';
          valX = c.x - 2;
        }
        dotsSvg += `<text x="${valX.toFixed(1)}" y="${Math.max(14, c.y - 10).toFixed(1)}" text-anchor="${valAnchor}" class="svg-value" font-weight="600" fill="#18212f" font-family="DM Mono, monospace">${c.val}</text>`;
      }
    });

    const labelStride = coords.length <= 4 ? 1 : Math.ceil(coords.length / 3);
    let xLabelsSvg = '';
    coords.forEach((c, i) => {
      if (i % labelStride === 0 || i === coords.length - 1) {
        const anchor = i === 0 && coords.length > 1 ? 'start' : (i === coords.length - 1 && coords.length > 1 ? 'end' : 'middle');
        xLabelsSvg += `<text x="${c.x.toFixed(1)}" y="${H - 10}" text-anchor="${anchor}" class="svg-date" fill="#5f6b7c" font-family="DM Mono, monospace">${escapeHtml(c.displayDate)}</text>`;
      }
    });

    const headerLabel = `${armLabel === 'left' ? 'Left' : 'Right'} Arm · ${lift.label}`;

    return `
      <div class="svg-frame">
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeHtml(headerLabel)} dynamics chart">
          <defs>
            <linearGradient id="dynAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${lift.color}" stop-opacity="0.24" />
              <stop offset="100%" stop-color="${lift.color}" stop-opacity="0.02" />
            </linearGradient>
          </defs>
          <text x="${pad.left - 6}" y="18" text-anchor="end" class="svg-axis" font-weight="600" fill="#5f6b7c" font-family="DM Mono, monospace">kg</text>
          <circle cx="${pad.left + 5}" cy="14" r="4.5" fill="${lift.color}" />
          <text x="${pad.left + 15}" y="18" class="svg-title" font-weight="600" fill="#18212f" font-family="DM Mono, monospace">${escapeHtml(headerLabel)}</text>
          ${gridSvg}
          ${targetSvg}
          ${areaSvg}
          ${strokeSvg}
          ${dotsSvg}
          ${xLabelsSvg}
        </svg>
      </div>`;
  }

  /* ===== JSON Import / Export / Merge ===== */

  function sanitizeSession(raw, idx) {
    if (!raw || typeof raw !== 'object') {
      throw new Error(`Session #${idx + 1} is not a valid object.`);
    }

    const date = isValidIsoDate(raw.date) ? raw.date : null;
    if (!date) {
      throw new Error(`Session #${idx + 1} has an invalid date (expected YYYY-MM-DD).`);
    }

    const gender = raw.gender === 'women' ? 'women' : 'men';
    let bodyWeight = null;
    if (raw.bodyWeight != null && raw.bodyWeight !== '') {
      const bw = Number(raw.bodyWeight);
      if (!Number.isFinite(bw) || bw <= 0 || bw > MAX_KG) {
        throw new Error(`Session ${formatDisplayDate(date)} has invalid body weight.`);
      }
      bodyWeight = round1(bw);
    }

    const rightCheck = validateArmValues(raw.right, 'Right');
    const leftCheck = validateArmValues(raw.left, 'Left');

    if (rightCheck.state === 'partial' || rightCheck.state === 'invalid') {
      throw new Error(`Session ${formatDisplayDate(date)}: ${rightCheck.errors[0]}`);
    }
    if (leftCheck.state === 'partial' || leftCheck.state === 'invalid') {
      throw new Error(`Session ${formatDisplayDate(date)}: ${leftCheck.errors[0]}`);
    }
    if (rightCheck.state !== 'valid' && leftCheck.state !== 'valid') {
      throw new Error(`Session ${formatDisplayDate(date)} must include at least one complete arm (Right or Left).`);
    }

    const nowIso = new Date().toISOString();
    return {
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `sess_${Date.now()}_${idx}`,
      date,
      bodyWeight,
      gender,
      right: rightCheck.state === 'valid' ? rightCheck.values : null,
      left: leftCheck.state === 'valid' ? leftCheck.values : null,
      createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : nowIso,
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : nowIso
    };
  }

  function parseAndValidateImport(jsonText) {
    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      throw new Error('File is not valid JSON.');
    }

    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.sessions)) {
      throw new Error('Invalid backup format: missing "sessions" array.');
    }

    const sessions = parsed.sessions.map((item, idx) => sanitizeSession(item, idx));
    const preferences = {
      mode: parsed.preferences && parsed.preferences.mode === 'competitive' ? 'competitive' : 'biomech',
      gender: parsed.preferences && parsed.preferences.gender === 'women' ? 'women' : 'men'
    };

    return {
      schemaVersion: SCHEMA_VERSION,
      exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : null,
      preferences,
      sessions
    };
  }

  function mergeSessions(existingSessions, incomingSessions) {
    const map = new Map();
    for (const s of existingSessions) {
      map.set(s.id, s);
    }

    let addedCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;

    for (const inc of incomingSessions) {
      const cur = map.get(inc.id);
      if (!cur) {
        map.set(inc.id, inc);
        addedCount++;
      } else if ((inc.updatedAt || '') > (cur.updatedAt || '')) {
        map.set(inc.id, inc);
        updatedCount++;
      } else {
        skippedCount++;
      }
    }

    return {
      sessions: Array.from(map.values()),
      addedCount,
      updatedCount,
      skippedCount
    };
  }

  function replaceSessions(incomingSessions) {
    return incomingSessions.map((s) => ({ ...s }));
  }

  /* ===== Browser UI Controller ===== */

  function createEmptyArmDraft() {
    return { biceps: '', sidePressure: '', wrist: '', fingers: '' };
  }

  function createDefaultDraft(prefs) {
    return {
      editingId: null,
      mode: prefs.mode || 'biomech',
      gender: prefs.gender || 'men',
      date: todayIsoDate(),
      weight: '',
      activeArm: 'right',
      right: createEmptyArmDraft(),
      left: createEmptyArmDraft()
    };
  }

  function hasAnyDraftInput(d) {
    if (!d) return false;
    if (d.editingId) return true;
    if (String(d.weight ?? '').trim() !== '') return true;
    for (const armKey of ['right', 'left']) {
      const arm = d[armKey];
      if (!arm) continue;
      for (const lift of LIFTS) {
        if (String(arm[lift.key] ?? '').trim() !== '') return true;
      }
    }
    return false;
  }

  function initBrowserApp() {
    if (typeof document === 'undefined') return;

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          return { schemaVersion: SCHEMA_VERSION, preferences: { mode: 'biomech', gender: 'men' }, sessions: [] };
        }
        const parsed = parseAndValidateImport(raw);
        return {
          schemaVersion: SCHEMA_VERSION,
          preferences: parsed.preferences,
          sessions: parsed.sessions
        };
      } catch {
        return { schemaVersion: SCHEMA_VERSION, preferences: { mode: 'biomech', gender: 'men' }, sessions: [] };
      }
    }

    function saveState(nextState) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          schemaVersion: SCHEMA_VERSION,
          preferences: nextState.preferences,
          sessions: nextState.sessions
        }));
      } catch {
        // Ignore quota / private mode storage errors
      }
    }

    function loadDraft(prefs) {
      try {
        const raw = localStorage.getItem(DRAFT_KEY);
        if (!raw) return createDefaultDraft(prefs);
        const parsed = JSON.parse(raw);
        return {
          ...createDefaultDraft(prefs),
          ...parsed,
          right: { ...createEmptyArmDraft(), ...(parsed.right || {}) },
          left: { ...createEmptyArmDraft(), ...(parsed.left || {}) }
        };
      } catch {
        return createDefaultDraft(prefs);
      }
    }

    function saveDraft(d) {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
      } catch {
        // Ignore storage errors
      }
    }

    let state = loadState();
    let draft = loadDraft(state.preferences);
    let compareSubview = 'pair';
    let dynamicsArm = 'right';
    let dynamicsMetric = 'biceps';
    let dynamicsTargetMode = 'off';
    let dynamicsRange = '6';
    let dynamicsFromDate = '';
    let dynamicsToDate = '';
    let selectedSnapAId = '';
    let selectedSnapBId = '';
    let pendingImport = null;
    let pendingDeleteId = null;
    let toastTimer = null;

    // Elements
    const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
    const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

    const editingBanner = document.getElementById('editingBanner');
    const editingBannerText = document.getElementById('editingBannerText');
    const cancelEditBtn = document.getElementById('cancelEditBtn');
    const measureForm = document.getElementById('measureForm');

    const modeBiomechBtn = document.getElementById('modeBiomech');
    const modeCompetitiveBtn = document.getElementById('modeCompetitive');
    const genderRow = document.getElementById('genderRow');
    const genderMenBtn = document.getElementById('genderMen');
    const genderWomenBtn = document.getElementById('genderWomen');

    const sessionDateInput = document.getElementById('sessionDate');
    const weightInput = document.getElementById('weight');
    const weightLabel = document.getElementById('weightLabel');

    const armRightBtn = document.getElementById('armRightBtn');
    const armLeftBtn = document.getElementById('armLeftBtn');
    const dotRight = document.getElementById('dotRight');
    const dotLeft = document.getElementById('dotLeft');

    const liftInputs = {
      biceps: document.getElementById('biceps'),
      sidePressure: document.getElementById('sidePressure'),
      wrist: document.getElementById('wrist'),
      fingers: document.getElementById('fingers')
    };

    const inputError = document.getElementById('inputError');
    const saveSessionBtn = document.getElementById('saveSessionBtn');
    const clearDraftBtn = document.getElementById('clearDraftBtn');

    const assessmentSection = document.getElementById('assessmentSection');
    const assessmentTitle = document.getElementById('assessmentTitle');
    const assessmentBadge = document.getElementById('assessmentBadge');
    const statsEl = document.getElementById('stats');

    // Compare elements
    const subviewPairBtn = document.getElementById('subviewPair');
    const subviewDynamicsBtn = document.getElementById('subviewDynamics');
    const pairView = document.getElementById('pairView');
    const dynamicsView = document.getElementById('dynamicsView');

    const dynArmSelect = document.getElementById('dynArmSelect');
    const dynMetricSelect = document.getElementById('dynMetricSelect');
    const dynTargetSelect = document.getElementById('dynTargetSelect');
    const dynRangeSelect = document.getElementById('dynRangeSelect');
    const customRangeRow = document.getElementById('customRangeRow');
    const dynDateFromInput = document.getElementById('dynDateFrom');
    const dynDateToInput = document.getElementById('dynDateTo');
    const dynamicsTargetHint = document.getElementById('dynamicsTargetHint');
    const dynamicsChartContainer = document.getElementById('dynamicsChartContainer');

    const pairPresetSelect = document.getElementById('pairPresetSelect');
    const swapPairBtn = document.getElementById('swapPairBtn');
    const selectSnapA = document.getElementById('selectSnapA');
    const selectSnapB = document.getElementById('selectSnapB');
    const pairChartContainer = document.getElementById('pairChartContainer');

    // History elements
    const historyCount = document.getElementById('historyCount');
    const exportJsonBtn = document.getElementById('exportJsonBtn');
    const importJsonInput = document.getElementById('importJsonInput');
    const historyList = document.getElementById('historyList');

    const importDialog = document.getElementById('importDialog');
    const importDialogSummary = document.getElementById('importDialogSummary');
    const deleteDialog = document.getElementById('deleteDialog');
    const deleteDialogSummary = document.getElementById('deleteDialogSummary');
    const guideDialog = document.getElementById('guideDialog');
    const guideDialogTitle = document.getElementById('guideDialogTitle');
    const guideDialogImg = document.getElementById('guideDialogImg');
    const guideDialogDesc = document.getElementById('guideDialogDesc');
    const toastEl = document.getElementById('toast');

    function showToast(msg) {
      toastEl.textContent = msg;
      toastEl.classList.add('is-visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastEl.classList.remove('is-visible');
      }, 3000);
    }

    function activateTab(tabId) {
      tabs.forEach((tab) => {
        const selected = tab.id === tabId;
        tab.setAttribute('aria-selected', selected ? 'true' : 'false');
      });
      panels.forEach((panel) => {
        const isMatch = panel.getAttribute('aria-labelledby') === tabId;
        panel.hidden = !isMatch;
        if (isMatch) panel.setAttribute('tabindex', '0');
        else panel.removeAttribute('tabindex');
      });
      if (tabId === 'tab-compare') {
        renderCompareTab();
      } else if (tabId === 'tab-history') {
        renderHistoryList();
      }
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activateTab(tab.id));
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const dir = e.key === 'ArrowRight' ? 1 : -1;
          const next = tabs[(idx + dir + tabs.length) % tabs.length];
          next.focus();
          activateTab(next.id);
        }
      });
    });

    function syncFormFromDraft() {
      const isCompetitive = draft.mode === 'competitive';
      modeBiomechBtn.classList.toggle('active', !isCompetitive);
      modeBiomechBtn.setAttribute('aria-pressed', String(!isCompetitive));
      modeCompetitiveBtn.classList.toggle('active', isCompetitive);
      modeCompetitiveBtn.setAttribute('aria-pressed', String(isCompetitive));

      genderRow.classList.toggle('hidden', !isCompetitive);
      const isWomen = draft.gender === 'women';
      genderMenBtn.classList.toggle('active', !isWomen);
      genderMenBtn.setAttribute('aria-pressed', String(!isWomen));
      genderWomenBtn.classList.toggle('active', isWomen);
      genderWomenBtn.setAttribute('aria-pressed', String(isWomen));

      weightLabel.textContent = isCompetitive ? 'Body Weight *' : 'Body Weight';
      sessionDateInput.value = draft.date || todayIsoDate();
      weightInput.value = draft.weight ?? '';

      const isRight = draft.activeArm !== 'left';
      armRightBtn.classList.toggle('active', isRight);
      armRightBtn.setAttribute('aria-pressed', String(isRight));
      armLeftBtn.classList.toggle('active', !isRight);
      armLeftBtn.setAttribute('aria-pressed', String(!isRight));

      const activeValues = isRight ? draft.right : draft.left;
      for (const lift of LIFTS) {
        liftInputs[lift.key].value = activeValues[lift.key] ?? '';
      }

      editingBanner.classList.toggle('hidden', !draft.editingId);
      if (draft.editingId) {
        editingBannerText.textContent = `Editing saved session (${formatDisplayDate(draft.date)})`;
        saveSessionBtn.textContent = 'Update';
      } else {
        saveSessionBtn.textContent = 'Save';
      }

      updateArmIndicators();
      updateActionButtons();
      renderLiveAssessment();
    }

    function updateActionButtons() {
      const active = hasAnyDraftInput(draft);
      saveSessionBtn.disabled = !active;
      clearDraftBtn.disabled = !active;
    }

    function updateArmIndicators() {
      const rightValid = validateArmValues(draft.right, 'Right').state === 'valid';
      const leftValid = validateArmValues(draft.left, 'Left').state === 'valid';
      dotRight.classList.toggle('is-filled', rightValid);
      dotLeft.classList.toggle('is-filled', leftValid);
    }

    function renderStat(label, actual, target) {
      const targetMax = target.value != null ? target.value : (target.max != null ? target.max : target.min);
      const cap = Math.max(actual, targetMax, target.min || 0) * 1.3;
      const actualPct = Math.min((actual / cap) * 100, 100);
      const result = assessMetric(actual, target);
      const color = result.status === 'below' ? 'red' : 'green';
      const noteClass = result.status === 'below' ? 'note-red' : 'note-green';
      const actualClass = result.status === 'below' ? 'stat-actual-low' : 'stat-actual-ok';

      let noteText = 'Balanced';
      if (result.status === 'above') noteText = `Above target by ${Math.abs(result.delta)} kg`;
      if (result.status === 'below') noteText = `Below target by ${Math.abs(result.delta)} kg`;

      const idealLinePct = target.value != null ? (target.value / cap) * 100 : null;
      const rangeMinPct = target.min != null ? (target.min / cap) * 100 : null;
      const rangeMaxPct = target.max != null ? (target.max / cap) * 100 : null;

      return `
        <div class="stat">
          <div class="stat-header">
            <span class="stat-name">${escapeHtml(label)}</span>
            <span>
              <span class="${actualClass}">${round1(actual)} kg</span>
              <span> / ${escapeHtml(result.label)}</span>
            </span>
          </div>
          <div class="track">
            ${rangeMinPct != null && rangeMaxPct != null ? `<div class="range-zone" style="left:${rangeMinPct}%;width:${rangeMaxPct - rangeMinPct}%"></div>` : ''}
            ${idealLinePct != null ? `<div class="ideal-line" style="left:${idealLinePct}%"></div>` : ''}
            <div class="bar ${color}" style="width:${actualPct}%"></div>
          </div>
          <div class="stat-note ${noteClass}">${escapeHtml(noteText)}</div>
        </div>`;
    }

    function showError(msg) {
      if (!msg) {
        inputError.classList.add('hidden');
        inputError.textContent = '';
      } else {
        inputError.classList.remove('hidden');
        inputError.textContent = msg;
      }
    }

    function renderLiveAssessment() {
      const activeKey = draft.activeArm === 'left' ? 'left' : 'right';
      const armLabel = activeKey === 'right' ? 'Right Arm' : 'Left Arm';
      const armCheck = validateArmValues(draft[activeKey], armLabel);
      const weightNum = parseNumericField(draft.weight);

      let weightErr = '';
      if (draft.mode === 'competitive') {
        if (String(draft.weight ?? '').trim() === '') {
          weightErr = '';
        } else if (!Number.isFinite(weightNum) || weightNum <= 0 || weightNum > MAX_KG) {
          weightErr = `Body weight must be between 1 and ${MAX_KG} kg.`;
        }
      } else if (String(draft.weight ?? '').trim() !== '' && (!Number.isFinite(weightNum) || weightNum <= 0 || weightNum > MAX_KG)) {
        weightErr = `Body weight must be between 1 and ${MAX_KG} kg.`;
      }

      if (weightErr) {
        showError(weightErr);
        assessmentSection.classList.add('hidden');
        return;
      }

      if (armCheck.state === 'invalid') {
        showError(armCheck.errors[0]);
        assessmentSection.classList.add('hidden');
        return;
      }

      showError('');

      if (armCheck.state !== 'valid' || (draft.mode === 'competitive' && !Number.isFinite(weightNum))) {
        assessmentSection.classList.add('hidden');
        return;
      }

      const data = buildArmAssessment(armCheck.values, {
        mode: draft.mode,
        gender: draft.gender,
        weight: weightNum
      });

      assessmentSection.classList.remove('hidden');
      assessmentTitle.textContent = `Balance Assessment — ${armLabel}`;
      if (data.mode === 'competitive' && data.category) {
        const gLabel = data.gender === 'women' ? 'Women' : 'Men';
        assessmentBadge.textContent = `${gLabel} · ${data.category.label}`;
      } else {
        assessmentBadge.textContent = 'Biomechanical';
      }

      statsEl.innerHTML =
        renderStat('Biceps', data.biceps, data.targets.biceps) +
        renderStat('Side Pressure', data.sidePressure, data.targets.sidePressure) +
        renderStat('Wrist', data.wrist, data.targets.wrist) +
        renderStat('Fingers', data.fingers, data.targets.fingers);
    }

    // Form Listeners
    modeBiomechBtn.addEventListener('click', () => {
      draft.mode = 'biomech';
      state.preferences.mode = 'biomech';
      saveState(state);
      saveDraft(draft);
      syncFormFromDraft();
    });

    modeCompetitiveBtn.addEventListener('click', () => {
      draft.mode = 'competitive';
      state.preferences.mode = 'competitive';
      saveState(state);
      saveDraft(draft);
      syncFormFromDraft();
    });

    genderMenBtn.addEventListener('click', () => {
      draft.gender = 'men';
      state.preferences.gender = 'men';
      saveState(state);
      saveDraft(draft);
      syncFormFromDraft();
    });

    genderWomenBtn.addEventListener('click', () => {
      draft.gender = 'women';
      state.preferences.gender = 'women';
      saveState(state);
      saveDraft(draft);
      syncFormFromDraft();
    });

    armRightBtn.addEventListener('click', () => {
      draft.activeArm = 'right';
      saveDraft(draft);
      syncFormFromDraft();
    });

    armLeftBtn.addEventListener('click', () => {
      draft.activeArm = 'left';
      saveDraft(draft);
      syncFormFromDraft();
    });

    sessionDateInput.addEventListener('input', () => {
      draft.date = sessionDateInput.value;
      saveDraft(draft);
    });

    weightInput.addEventListener('input', () => {
      draft.weight = weightInput.value;
      saveDraft(draft);
      updateActionButtons();
      renderLiveAssessment();
    });

    LIFTS.forEach((lift) => {
      liftInputs[lift.key].addEventListener('input', () => {
        const armKey = draft.activeArm === 'left' ? 'left' : 'right';
        draft[armKey][lift.key] = liftInputs[lift.key].value;
        saveDraft(draft);
        updateArmIndicators();
        updateActionButtons();
        renderLiveAssessment();
      });
    });

    clearDraftBtn.addEventListener('click', () => {
      draft = createDefaultDraft(state.preferences);
      saveDraft(draft);
      showError('');
      syncFormFromDraft();
      showToast('Inputs cleared');
    });

    cancelEditBtn.addEventListener('click', () => {
      draft = createDefaultDraft(state.preferences);
      saveDraft(draft);
      showError('');
      syncFormFromDraft();
    });

    measureForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const dateVal = (draft.date || '').trim();
      if (!isValidIsoDate(dateVal)) {
        showError('Please choose a valid measurement date.');
        sessionDateInput.focus();
        return;
      }

      const weightRaw = String(draft.weight ?? '').trim();
      const weightNum = parseNumericField(weightRaw);
      if (draft.mode === 'competitive' && !weightRaw) {
        showError('Body weight is required in Competitive Standards mode.');
        weightInput.focus();
        return;
      }
      if (weightRaw && (!Number.isFinite(weightNum) || weightNum <= 0 || weightNum > MAX_KG)) {
        showError(`Body weight must be between 1 and ${MAX_KG} kg.`);
        weightInput.focus();
        return;
      }

      const rightCheck = validateArmValues(draft.right, 'Right arm');
      const leftCheck = validateArmValues(draft.left, 'Left arm');

      if (rightCheck.state === 'partial' || rightCheck.state === 'invalid') {
        showError(rightCheck.errors[0]);
        return;
      }
      if (leftCheck.state === 'partial' || leftCheck.state === 'invalid') {
        showError(leftCheck.errors[0]);
        return;
      }
      if (rightCheck.state !== 'valid' && leftCheck.state !== 'valid') {
        showError('Enter all 4 lifts for at least one arm (Right or Left) before saving.');
        liftInputs.biceps.focus();
        return;
      }

      showError('');
      const nowIso = new Date().toISOString();

      if (draft.editingId) {
        const idx = state.sessions.findIndex((s) => s.id === draft.editingId);
        const existing = idx >= 0 ? state.sessions[idx] : null;
        const updatedSession = {
          id: draft.editingId,
          date: dateVal,
          bodyWeight: weightRaw ? round1(weightNum) : null,
          gender: draft.gender === 'women' ? 'women' : 'men',
          right: rightCheck.state === 'valid' ? rightCheck.values : null,
          left: leftCheck.state === 'valid' ? leftCheck.values : null,
          createdAt: existing ? existing.createdAt : nowIso,
          updatedAt: nowIso
        };
        if (idx >= 0) state.sessions[idx] = updatedSession;
        else state.sessions.push(updatedSession);
        saveState(state);
        showToast('Session updated');
      } else {
        const newSession = {
          id: `sess_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          date: dateVal,
          bodyWeight: weightRaw ? round1(weightNum) : null,
          gender: draft.gender === 'women' ? 'women' : 'men',
          right: rightCheck.state === 'valid' ? rightCheck.values : null,
          left: leftCheck.state === 'valid' ? leftCheck.values : null,
          createdAt: nowIso,
          updatedAt: nowIso
        };
        state.sessions.push(newSession);
        saveState(state);
        showToast('Measurement saved to device');
      }

      draft = createDefaultDraft(state.preferences);
      saveDraft(draft);
      syncFormFromDraft();
    });

    /* ===== Compare & History Rendering ===== */

    function renderCompareTab() {
      const isPair = compareSubview === 'pair';
      subviewPairBtn.classList.toggle('active', isPair);
      subviewPairBtn.setAttribute('aria-pressed', String(isPair));
      subviewDynamicsBtn.classList.toggle('active', !isPair);
      subviewDynamicsBtn.setAttribute('aria-pressed', String(!isPair));

      pairView.classList.toggle('hidden', !isPair);
      dynamicsView.classList.toggle('hidden', isPair);

      if (isPair) {
        renderPairView();
      } else {
        renderDynamicsView();
      }
    }

    function renderDynamicsView() {
      const isRight = dynamicsArm === 'right';
      dynArmSelect.value = dynamicsArm;
      dynMetricSelect.value = dynamicsMetric;
      dynTargetSelect.value = dynamicsTargetMode;
      dynRangeSelect.value = dynamicsRange;

      customRangeRow.classList.toggle('hidden', dynamicsRange !== 'custom');

      const series = buildArmSeries(state.sessions, dynamicsArm);
      if (series.points.length === 0) {
        dynamicsTargetHint.classList.add('hidden');
        dynamicsChartContainer.innerHTML = `<div class="empty-state">No saved ${isRight ? 'Right' : 'Left'} arm measurements yet. Save a measurement on the Measure tab or import a JSON backup.</div>`;
        return;
      }

      // Initialize custom dates nicely on first switch to Custom
      if (dynamicsRange === 'custom' && !dynamicsFromDate && !dynamicsToDate) {
        dynamicsFromDate = series.points[0].date;
        dynamicsToDate = series.points[series.points.length - 1].date;
        dynDateFromInput.value = dynamicsFromDate;
        dynDateToInput.value = dynamicsToDate;
      }

      const filteredPoints = filterArmSeries(series, {
        range: dynamicsRange,
        fromDate: dynamicsFromDate,
        toDate: dynamicsToDate
      });

      if (filteredPoints.length === 0) {
        dynamicsTargetHint.classList.add('hidden');
        dynamicsChartContainer.innerHTML = '<div class="empty-state">No measurements found in this date range. Adjust the From/To dates above.</div>';
        return;
      }

      const targetInfo = resolveDynamicsTarget(filteredPoints, dynamicsMetric, dynamicsTargetMode, {
        fallbackWeight: parseNumericField(draft.weight),
        gender: state.preferences.gender
      });

      if (targetInfo && targetInfo.kind === 'missing') {
        dynamicsTargetHint.textContent = targetInfo.message;
        dynamicsTargetHint.classList.remove('hidden');
      } else {
        dynamicsTargetHint.classList.add('hidden');
      }

      dynamicsChartContainer.innerHTML = renderDynamicsSVG(filteredPoints, dynamicsMetric, targetInfo, dynamicsArm);
    }

    function syncPresetDropdown(presets) {
      const optRightPrev = pairPresetSelect.querySelector('option[value="rightPrev"]');
      const optLeftPrev = pairPresetSelect.querySelector('option[value="leftPrev"]');
      const optLR = pairPresetSelect.querySelector('option[value="lr"]');

      if (optRightPrev) optRightPrev.disabled = !presets.rightPrev;
      if (optLeftPrev) optLeftPrev.disabled = !presets.leftPrev;
      if (optLR) optLR.disabled = !presets.lr;

      const matches = (pair) => Boolean(pair && selectedSnapAId === pair[0] && selectedSnapBId === pair[1]);
      if (matches(presets.rightPrev)) pairPresetSelect.value = 'rightPrev';
      else if (matches(presets.leftPrev)) pairPresetSelect.value = 'leftPrev';
      else if (matches(presets.lr)) pairPresetSelect.value = 'lr';
      else pairPresetSelect.value = 'custom';
    }

    function renderPairView() {
      const options = buildSnapshotOptions(state.sessions, draft);
      if (options.length < 2) {
        selectSnapA.innerHTML = '';
        selectSnapB.innerHTML = '';
        pairChartContainer.innerHTML = '<div class="empty-state">Save at least two arm measurements (for example Left &amp; Right, or two dates) to compare them side by side.</div>';
        pairPresetSelect.disabled = true;
        swapPairBtn.disabled = true;
        syncPresetDropdown({});
        return;
      }

      const presets = findPresetIds(options);
      pairPresetSelect.disabled = false;
      swapPairBtn.disabled = false;

      const validIds = new Set(options.map((o) => o.id));
      if (!validIds.has(selectedSnapAId) || !validIds.has(selectedSnapBId)) {
        const [defA, defB] = pickDefaultPair(options);
        selectedSnapAId = defA;
        selectedSnapBId = defB;
      }

      const optsHtml = options.map((o) => `<option value="${escapeHtml(o.id)}">${escapeHtml(o.label)}</option>`).join('');
      selectSnapA.innerHTML = optsHtml;
      selectSnapB.innerHTML = optsHtml;
      selectSnapA.value = selectedSnapAId;
      selectSnapB.value = selectedSnapBId;

      syncPresetDropdown(presets);

      const snapA = options.find((o) => o.id === selectedSnapAId);
      const snapB = options.find((o) => o.id === selectedSnapBId);
      const comp = compareSnapshots(snapA, snapB);
      pairChartContainer.innerHTML = comp ? renderPairedDeltaSVG(comp) : '';
    }

    function formatArmRow(label, vals) {
      if (!vals) return '';
      return `
        <div class="history-arm-box">
          <div class="history-arm-title">${escapeHtml(label)}</div>
          <div>B: ${vals.biceps} · S: ${vals.sidePressure} · W: ${vals.wrist} · F: ${vals.fingers} kg</div>
        </div>`;
    }

    function renderHistoryList() {
      const sorted = sortSessionsChronologically(state.sessions).reverse();
      historyCount.textContent = String(sorted.length);

      if (sorted.length === 0) {
        historyList.innerHTML = '<div class="empty-state">No saved sessions on this device yet.</div>';
        return;
      }

      historyList.innerHTML = sorted.map((s) => {
        const bw = Number.isFinite(s.bodyWeight) ? `${s.bodyWeight} kg` : 'BW —';
        const genderLabel = s.gender === 'women' ? 'Women' : 'Men';
        return `
          <article class="history-item">
            <div class="history-item-top">
              <div>
                <div class="history-date">${escapeHtml(formatDisplayDate(s.date))}</div>
                <div class="history-meta">${escapeHtml(bw)} · ${escapeHtml(genderLabel)}</div>
              </div>
              <div class="history-actions">
                <button type="button" class="btn btn-secondary btn-sm" data-action="edit-session" data-id="${escapeHtml(s.id)}">Load / Edit</button>
                <button type="button" class="btn btn-danger btn-sm" data-action="delete-session" data-id="${escapeHtml(s.id)}">Delete</button>
              </div>
            </div>
            <div class="history-arms">
              ${formatArmRow('Right Arm', s.right)}
              ${formatArmRow('Left Arm', s.left)}
            </div>
          </article>`;
      }).join('');
    }

    // Compare listeners
    subviewPairBtn.addEventListener('click', () => {
      compareSubview = 'pair';
      renderCompareTab();
    });

    subviewDynamicsBtn.addEventListener('click', () => {
      compareSubview = 'dynamics';
      renderCompareTab();
    });

    dynArmSelect.addEventListener('change', () => {
      dynamicsArm = dynArmSelect.value === 'left' ? 'left' : 'right';
      renderDynamicsView();
    });

    dynMetricSelect.addEventListener('change', () => {
      dynamicsMetric = dynMetricSelect.value || 'biceps';
      renderDynamicsView();
    });

    dynTargetSelect.addEventListener('change', () => {
      dynamicsTargetMode = dynTargetSelect.value || 'off';
      renderDynamicsView();
    });

    dynRangeSelect.addEventListener('change', () => {
      dynamicsRange = dynRangeSelect.value || '6';
      renderDynamicsView();
    });

    dynDateFromInput.addEventListener('input', () => {
      dynamicsFromDate = dynDateFromInput.value;
      renderDynamicsView();
    });

    dynDateToInput.addEventListener('input', () => {
      dynamicsToDate = dynDateToInput.value;
      renderDynamicsView();
    });

    selectSnapA.addEventListener('change', () => {
      selectedSnapAId = selectSnapA.value;
      renderPairView();
    });

    selectSnapB.addEventListener('change', () => {
      selectedSnapBId = selectSnapB.value;
      renderPairView();
    });

    swapPairBtn.addEventListener('click', () => {
      const tmp = selectedSnapAId;
      selectedSnapAId = selectedSnapBId;
      selectedSnapBId = tmp;
      renderPairView();
    });

    pairPresetSelect.addEventListener('change', () => {
      const val = pairPresetSelect.value;
      const presets = findPresetIds(buildSnapshotOptions(state.sessions, draft));
      if (val === 'rightPrev' && presets.rightPrev) {
        [selectedSnapAId, selectedSnapBId] = presets.rightPrev;
        renderPairView();
      } else if (val === 'leftPrev' && presets.leftPrev) {
        [selectedSnapAId, selectedSnapBId] = presets.leftPrev;
        renderPairView();
      } else if (val === 'lr' && presets.lr) {
        [selectedSnapAId, selectedSnapBId] = presets.lr;
        renderPairView();
      }
    });

    historyList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-id');
      const session = state.sessions.find((s) => s.id === id);
      if (!session) return;

      if (action === 'edit-session') {
        draft = {
          editingId: session.id,
          mode: state.preferences.mode || 'biomech',
          gender: session.gender || 'men',
          date: session.date,
          weight: session.bodyWeight != null ? String(session.bodyWeight) : '',
          activeArm: session.right ? 'right' : 'left',
          right: session.right ? {
            biceps: String(session.right.biceps),
            sidePressure: String(session.right.sidePressure),
            wrist: String(session.right.wrist),
            fingers: String(session.right.fingers)
          } : createEmptyArmDraft(),
          left: session.left ? {
            biceps: String(session.left.biceps),
            sidePressure: String(session.left.sidePressure),
            wrist: String(session.left.wrist),
            fingers: String(session.left.fingers)
          } : createEmptyArmDraft()
        };
        saveDraft(draft);
        syncFormFromDraft();
        activateTab('tab-measure');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (action === 'delete-session') {
        pendingDeleteId = id;
        deleteDialogSummary.textContent = `Delete session from ${formatDisplayDate(session.date)}? This cannot be undone.`;
        deleteDialog.showModal();
      }
    });

    /* ===== Export / Import JSON & Native Dialogs ===== */

    exportJsonBtn.addEventListener('click', () => {
      try {
        const payload = {
          schemaVersion: SCHEMA_VERSION,
          exportedAt: new Date().toISOString(),
          preferences: state.preferences,
          sessions: state.sessions
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const now = new Date();
        const dateStr = now.toISOString().split('T')[0];
        const timeStr = now.toTimeString().split(' ')[0].replace(/:/g, '-');
        const link = document.createElement('a');
        link.href = url;
        link.download = `strength-balance-${dateStr}_${timeStr}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast(`Exported ${state.sessions.length} session(s)`);
      } catch {
        showToast('Export failed on this browser.');
      }
    });

    importJsonInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;

      try {
        const text = await file.text();
        pendingImport = parseAndValidateImport(text);
        const exportedHint = pendingImport.exportedAt ? ` (exported ${formatDisplayDate(pendingImport.exportedAt.slice(0, 10))})` : '';
        importDialogSummary.textContent = `Found ${pendingImport.sessions.length} valid session(s)${exportedHint}. Merge new/updated sessions with your current ${state.sessions.length} session(s), or replace everything?`;
        importDialog.showModal();
      } catch (err) {
        showToast(err.message || 'Invalid backup file.');
      }
    });

    importDialog.addEventListener('close', () => {
      const action = importDialog.returnValue;
      importDialog.returnValue = '';
      if (!pendingImport) return;

      if (action === 'merge') {
        const res = mergeSessions(state.sessions, pendingImport.sessions);
        state.sessions = res.sessions;
        saveState(state);
        renderHistoryList();
        showToast(`Merged: ${res.addedCount} added, ${res.updatedCount} updated`);
      } else if (action === 'replace') {
        state.sessions = replaceSessions(pendingImport.sessions);
        state.preferences = { ...pendingImport.preferences };
        saveState(state);
        draft.mode = state.preferences.mode;
        draft.gender = state.preferences.gender;
        saveDraft(draft);
        syncFormFromDraft();
        renderHistoryList();
        showToast(`Restored ${state.sessions.length} session(s)`);
      }
      pendingImport = null;
    });

    deleteDialog.addEventListener('close', () => {
      const action = deleteDialog.returnValue;
      deleteDialog.returnValue = '';
      if (action === 'delete' && pendingDeleteId) {
        state.sessions = state.sessions.filter((s) => s.id !== pendingDeleteId);
        if (draft.editingId === pendingDeleteId) {
          draft = createDefaultDraft(state.preferences);
          saveDraft(draft);
          syncFormFromDraft();
        }
        saveState(state);
        renderHistoryList();
        showToast('Session deleted');
      }
      pendingDeleteId = null;
    });

    if (guideDialog) {
      document.querySelectorAll('.guide-trigger[data-guide]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.dataset.guide;
          const slot = document.querySelector(`#panel-about [data-guide-slot="${key}"]`);
          if (!slot) return;
          const titleEl = slot.querySelector('h3');
          const descEl = slot.querySelector('p');
          const imgEl = slot.querySelector('img');
          guideDialogTitle.textContent = titleEl ? titleEl.textContent : '';
          guideDialogDesc.textContent = descEl ? descEl.textContent : '';
          if (imgEl) {
            guideDialogImg.src = imgEl.getAttribute('src') || '';
            guideDialogImg.alt = imgEl.getAttribute('alt') || '';
          }
          guideDialog.showModal();
        });
      });

      guideDialog.addEventListener('close', () => {
        guideDialog.returnValue = '';
      });
    }

    // Progressive light-dismiss fallback when closedby="any" is unsupported
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      for (const dlg of document.querySelectorAll('dialog[closedby="any"]')) {
        let pressedOutside = false;
        dlg.addEventListener('pointerdown', (e) => {
          pressedOutside = outside(e, dlg);
        });
        dlg.addEventListener('pointerup', (e) => {
          if (pressedOutside && outside(e, dlg)) dlg.close();
        });
      }
    }

    // Dynamic footer year
    const footerYearEl = document.getElementById('footerYear');
    if (footerYearEl) {
      footerYearEl.textContent = String(new Date().getFullYear());
    }

    // Initial render
    syncFormFromDraft();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initBrowserApp);
    } else {
      initBrowserApp();
    }
  }

  const exportsObj = {
    LIFTS,
    STANDARDS,
    round1,
    isValidIsoDate,
    formatDisplayDate,
    getWeightCategory,
    validateArmValues,
    hasAnyDraftInput,
    buildArmAssessment,
    assessMetric,
    compareSnapshots,
    sortSessionsChronologically,
    buildArmSeries,
    filterArmSeries,
    resolveDynamicsTarget,
    buildSmoothPath,
    buildSnapshotOptions,
    pickDefaultPair,
    renderPairedDeltaSVG,
    renderDynamicsSVG,
    parseAndValidateImport,
    mergeSessions,
    replaceSessions
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportsObj;
  } else {
    root.StrengthBalanceApp = exportsObj;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
