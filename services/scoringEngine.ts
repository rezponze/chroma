import {
  Stage1Response,
  Stage2MatchRecord,
  ScreeningReport,
  DeficiencyType,
} from '../types';
import { STAGE_1_PLATES } from '../data/platesData';
import { getConfusingDeficiencies } from './colorScience';

// A finding needs 4 points, so coloring alone takes three mix-ups (or two plus a missed plate).
// One or two can easily be random slips at this age.
const STAGE_2_CONFUSION_POINTS = 1.5;

export const evaluateScreening = (
  stage1Responses: Stage1Response[],
  stage2Matches: Stage2MatchRecord[]
): ScreeningReport => {
  let stage1Errors = 0;
  let demoPassed = 0;
  let deutanScore = 0;
  let protanScore = 0;
  let tritanScore = 0;

  stage1Responses.forEach((res) => {
    const plate = STAGE_1_PLATES.find((p) => p.id === res.plateId);
    if (!plate) return;

    if (plate.category === 'demo') {
      if (res.passed) demoPassed++;
    } else {
      if (!res.passed) {
        stage1Errors++;
        if (plate.intendedFor.includes(DeficiencyType.DEUTAN)) deutanScore += 2;
        if (plate.intendedFor.includes(DeficiencyType.PROTAN)) protanScore += 2;
        if (plate.intendedFor.includes(DeficiencyType.TRITAN)) tritanScore += 3;
      }
    }
  });

  const s2Confusions = { redGreen: 0, blueYellow: 0 };

  // Judge the finished drawing: a later color replaces the earlier one, so corrected slips don't count.
  const finalMatches = new Map<string, Stage2MatchRecord>();
  stage2Matches.forEach((m) => finalMatches.set(m.drawingId + '/' + m.pathId, m));

  finalMatches.forEach((m) => {
    const deficiencies = getConfusingDeficiencies(m.expectedHex, m.placedHex);

    // These colors can't reliably separate the two red-green types, so a mix-up counts
    // toward both and the Stage 1 classification plates decide which one it is.
    if (deficiencies.includes(DeficiencyType.PROTAN) || deficiencies.includes(DeficiencyType.DEUTAN)) {
      protanScore += STAGE_2_CONFUSION_POINTS;
      deutanScore += STAGE_2_CONFUSION_POINTS;
      s2Confusions.redGreen++;
    }

    if (deficiencies.includes(DeficiencyType.TRITAN)) {
      tritanScore += STAGE_2_CONFUSION_POINTS;
      s2Confusions.blueYellow++;
    }
  });

  if (demoPassed < 1 && stage1Responses.length >= 3) {
    return {
      primaryDeficiency: DeficiencyType.INCONCLUSIVE,
      confidence: 'Needs Retest',
      severityScore: 0.1,
      stage1Errors,
      stage1Total: stage1Responses.length,
      stage2ConfusionErrors: s2Confusions,
      details: 'Demonstration controls were missed. Screen brightness was likely dim or child was fatigued.',
      timestamp: Date.now(),
    };
  }

  let primary = DeficiencyType.NORMAL;
  let confidence: 'High' | 'Moderate' | 'Low' | 'Needs Retest' = 'High';
  const maxScore = Math.max(deutanScore, protanScore, tritanScore);

  if (maxScore <= 2 && stage1Errors === 0) {
    primary = DeficiencyType.NORMAL;
    confidence = 'High';
  } else if (deutanScore >= protanScore && deutanScore >= tritanScore && deutanScore >= 4) {
    primary = DeficiencyType.DEUTAN;
    // A tie means red-green signs are present but the exact type is unclear.
    confidence = deutanScore >= 7 && deutanScore > protanScore ? 'High' : 'Moderate';
  } else if (protanScore > deutanScore && protanScore >= tritanScore && protanScore >= 4) {
    primary = DeficiencyType.PROTAN;
    confidence = protanScore >= 7 ? 'High' : 'Moderate';
  } else if (tritanScore >= 4) {
    primary = DeficiencyType.TRITAN;
    confidence = 'Moderate';
  } else {
    primary = DeficiencyType.NORMAL;
    confidence = 'Moderate';
  }

  const severityScore = Math.min(1.0, maxScore / 12);

  return {
    primaryDeficiency: primary,
    confidence,
    severityScore: Math.max(0.1, severityScore),
    stage1Errors,
    stage1Total: stage1Responses.length,
    stage2ConfusionErrors: s2Confusions,
    details: 'Evaluated ' + stage1Responses.length + ' dot plates and ' + finalMatches.size + ' matches.',
    timestamp: Date.now(),
  };
};
