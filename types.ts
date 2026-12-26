export type Language = 'en' | 'es' | 'nl';

export enum TestScreen {
  SETUP = 'SETUP',
  INTRO = 'INTRO',
  STAGE1 = 'STAGE1', // Hidden shape plates
  STAGE2 = 'STAGE2', // Color-by-symbol matching
  REWARD = 'REWARD', // Celebration for kid
  PARENT_GATE = 'PARENT_GATE',
  RESULTS = 'RESULTS',
  PHOTO_FILTER = 'PHOTO_FILTER'
}

export enum ShapeType {
  STAR = 'STAR',
  CIRCLE = 'CIRCLE',
  HEART = 'HEART',
  SQUARE = 'SQUARE',
  TRIANGLE = 'TRIANGLE',
  CLOUD = 'CLOUD',
  NOTHING = 'NOTHING'
}

export enum DeficiencyType {
  NORMAL = 'NORMAL',
  PROTAN = 'PROTAN',     // Red-weak / Red-blind
  DEUTAN = 'DEUTAN',     // Green-weak / Green-blind
  TRITAN = 'TRITAN',     // Blue-yellow weak
  INCONCLUSIVE = 'INCONCLUSIVE'
}

export interface PlateSpec {
  id: string;
  category: 'demo' | 'vanishing_rg' | 'vanishing_by' | 'classification_protan' | 'classification_deutan';
  shape: ShapeType;
  primaryColor: string; // Hex for figure
  bgColors: string[];   // Hex array for background dots
  intendedFor: DeficiencyType[]; // If user has one of these, they might miss it
  description: string;
}

export interface Stage1Response {
  plateId: string;
  correctShape: ShapeType;
  selectedShape: ShapeType;
  passed: boolean;
  timestamp: number;
}

export interface SymbolColorPair {
  id: string;
  symbol: string; // e.g. "★", "▲", "●", "♥", "◆", "✦"
  nameKey: string;
  hex: string;
}

export interface DrawingPath {
  id: string;
  d: string;
  symbol: string;
  fillColorId: string; // maps to a SymbolColorPair id
  labelX: number;
  labelY: number;
}

export interface DrawingTemplate {
  id: string;
  nameEn: string;
  nameEs: string;
  nameNl: string;
  theme: string;
  paths: DrawingPath[];
  palette: SymbolColorPair[];
  viewBox: string;
}

export interface Stage2MatchRecord {
  drawingId: string;
  pathId: string;
  targetSymbol: string;
  expectedHex: string;
  placedHex: string;
  isFirstAttempt: boolean;
}

export interface ScreeningReport {
  primaryDeficiency: DeficiencyType;
  confidence: 'High' | 'Moderate' | 'Low' | 'Needs Retest';
  severityScore: number; // 0 to 1 (0 = none, 1 = strong dichromacy signs)
  stage1Errors: number;
  stage1Total: number;
  stage2ConfusionErrors: {
    redGreen: number;
    blueYellow: number;
  };
  details: string;
  timestamp: number;
}
