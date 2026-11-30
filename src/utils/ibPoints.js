/**
 * Shared IB Diploma scoring logic.
 *
 * Rules source (checked 2026-11-30):
 * https://www.ibo.org/about-the-ib/what-it-means-to-be-an-ib-student/recognizing-student-achievement/about-assessment/dp-passing-criteria/
 *
 * This module is deliberately free of DOM code so it can be unit-tested in
 * Node and imported by the Astro pages.
 */

export const MAX_POINTS = 45;
export const PASS_MARK = 24;
export const SUBJECT_GRADES = [0, 1, 2, 3, 4, 5, 6, 7];
export const CORE_GRADES = ['A', 'B', 'C', 'D', 'E', 'N'];

/** EE rows -> TOK columns. null = a failing condition (E or N in either). */
export const CORE_MATRIX = {
  A: { A: 3, B: 3, C: 2, D: 2, E: null, N: null },
  B: { A: 3, B: 2, C: 2, D: 1, E: null, N: null },
  C: { A: 2, B: 2, C: 1, D: 0, E: null, N: null },
  D: { A: 2, B: 1, C: 0, D: 0, E: null, N: null },
  E: { A: null, B: null, C: null, D: null, E: null, N: null },
  N: { A: null, B: null, C: null, D: null, E: null, N: null },
};

/**
 * @param {{ subjects: Array<{grade: number|string, level: string}>, ee: string, tok: string, cas: boolean }} input
 */
export function evaluateDiploma({ subjects, ee, tok, cas }) {
  const rows = subjects.map((s) => ({
    grade: s.grade === 'N' ? 0 : Number(s.grade) || 0,
    level: s.level,
    n: s.grade === 'N',
  }));

  const rawCore = CORE_MATRIX[ee]?.[tok];
  const coreFailing = rawCore == null;
  const corePoints = coreFailing ? 0 : rawCore;

  const subjectPoints = rows.reduce((sum, s) => sum + s.grade, 0);
  const total = subjectPoints + corePoints;

  const hl = rows.filter((s) => s.level === 'HL').map((s) => s.grade);
  const sl = rows.filter((s) => s.level === 'SL').map((s) => s.grade);
  const hlTop = hl.length === 4 ? [...hl].sort((a, b) => b - a).slice(0, 3) : hl;
  const hlPoints = hlTop.reduce((sum, g) => sum + g, 0);
  const slPoints = sl.reduce((sum, g) => sum + g, 0);
  const slTarget = sl.length === 2 ? 5 : 9;

  const gradedCount = rows.filter((s) => s.grade > 0).length;
  const nCount = rows.filter((s) => s.n).length;
  const ones = rows.filter((s) => s.grade === 1).length;
  const twos = rows.filter((s) => s.grade === 2).length;
  const lowGrades = rows.filter((s) => s.grade > 0 && s.grade <= 3).length;
  const validSplit = (hl.length === 3 && sl.length === 3) || (hl.length === 4 && sl.length === 2);
  const coreGradesAwarded = CORE_GRADES.includes(ee) && CORE_GRADES.includes(tok) && ee !== 'N' && tok !== 'N';
  const coreNoE = coreGradesAwarded && ee !== 'E' && tok !== 'E';

  const checks = [
    {
      id: 'graded',
      label: 'A grade in all six subjects',
      ok: gradedCount === 6 && nCount === 0,
      detail: `${gradedCount}/6 graded`,
      reason: nCount > 0
        ? `${nCount} subject(s) have N (no grade).`
        : `${6 - gradedCount} subject(s) still need a grade.`,
    },
    {
      id: 'no-n-core',
      label: 'No N in TOK or the EE',
      ok: coreGradesAwarded,
      detail: `${ee}/${tok}`,
      reason: 'An N means no grade was awarded for TOK or the EE.',
    },
    {
      id: 'points',
      label: 'At least 24 total points',
      ok: total >= PASS_MARK,
      detail: `${total}/${PASS_MARK}`,
      reason: `You need ${PASS_MARK - total} more point(s) to reach ${PASS_MARK}.`,
    },
    {
      id: 'no-one',
      label: 'No grade 1 in any subject',
      ok: ones === 0,
      detail: `${ones}`,
      reason: `${ones} subject(s) are grade 1; the diploma requires at least a 2 everywhere.`,
    },
    {
      id: 'two-twos',
      label: 'No more than two grade 2s',
      ok: twos <= 2,
      detail: `${twos}`,
      reason: `${twos} subjects are grade 2; the limit is two.`,
    },
    {
      id: 'three-low',
      label: 'No more than three grades of 3 or below',
      ok: lowGrades <= 3,
      detail: `${lowGrades}`,
      reason: `${lowGrades} subjects are grade 3 or below; the limit is three.`,
    },
    {
      id: 'hl',
      label: hl.length === 4 ? 'HL at least 12 points (best 3 of 4)' : 'HL at least 12 points',
      ok: hlPoints >= 12,
      detail: `${hlPoints}`,
      reason: `Your counting HL grades total ${hlPoints}; you need 12.`,
    },
    {
      id: 'sl',
      label: sl.length === 2 ? 'SL at least 5 points (two-SL rule)' : 'SL at least 9 points',
      ok: slPoints >= slTarget,
      detail: `${slPoints}`,
      reason: `Your SL grades total ${slPoints}; you need ${slTarget}.`,
    },
    {
      id: 'no-e',
      label: 'No E in TOK or the EE',
      ok: coreNoE,
      detail: `${ee}/${tok}`,
      reason: 'An E in either TOK or the EE is a failing condition, whatever your total.',
    },
    {
      id: 'cas',
      label: 'CAS requirements completed',
      ok: cas,
      detail: cas ? 'yes' : 'no',
      reason: 'CAS has no grade, but completion is required for the diploma.',
    },
    {
      id: 'split',
      label: 'Valid HL/SL split (3+3 or 4+2)',
      ok: validSplit,
      detail: `${hl.length}+${sl.length}`,
      reason: 'The DP allows three HL with three SL, or four HL with two SL.',
    },
  ];

  return {
    subjects: rows,
    subjectPoints,
    corePoints,
    coreFailing,
    total,
    hlPoints,
    slPoints,
    slTarget,
    checks,
    passed: checks.every((c) => c.ok),
  };
}

/**
 * Work out one possible route to a target total using predicted grades.
 * Student advice, not an IB rule: this is a planning aid, not a prediction.
 *
 * @param {{ subjects: Array<{grade: number|string, level: string}>, ee: string, tok: string, cas: boolean, target: number }} input
 */
export function computeTarget({ subjects, target, ee, tok, cas }) {
  const current = evaluateDiploma({ subjects, ee, tok, cas });
  const gap = target - current.total;

  if (!Number.isFinite(target) || target < 0 || target > MAX_POINTS) {
    return { valid: false, achievable: false, reason: `Enter a target between 0 and ${MAX_POINTS}.`, current };
  }

  const plan = current.subjects.map((s) => ({ ...s }));

  if (gap <= 0) {
    return { valid: true, achievable: true, gap: 0, plan, corePlan: { ee, tok, gain: 0 }, shortfall: 0, current };
  }

  // Raise subjects one step at a time, starting with the lowest grades.
  let remaining = gap;
  while (remaining > 0) {
    const candidates = plan.filter((s) => s.grade < 7).sort((a, b) => a.grade - b.grade);
    if (candidates.length === 0) break;
    candidates[0].grade += 1;
    remaining -= 1;
  }

  // If subjects alone cannot cover it, see how much the core could add.
  let corePlan = { ee, tok, gain: 0 };
  // We do not build a plan around an E or N core grade: that needs a retake
  // or a conversation with the coordinator, not a grade spreadsheet.
  if (remaining > 0 && !current.coreFailing) {
    for (const nextEE of ['A', 'B', 'C', 'D']) {
      for (const nextTok of ['A', 'B', 'C', 'D']) {
        const gain = (CORE_MATRIX[nextEE][nextTok] || 0) - current.corePoints;
        if (gain > corePlan.gain) corePlan = { ee: nextEE, tok: nextTok, gain };
      }
    }
    if (corePlan.gain > 0) remaining -= corePlan.gain;
  }

  const final = evaluateDiploma({
    subjects: plan.map((s) => ({ grade: s.grade, level: s.level })),
    ee: corePlan.ee,
    tok: corePlan.tok,
    cas,
  });

  return {
    valid: true,
    achievable: remaining <= 0,
    gap,
    plan,
    corePlan,
    shortfall: Math.max(0, remaining),
    final,
    current,
  };
}
