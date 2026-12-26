import { PlateSpec, ShapeType, DeficiencyType } from '../types';

export const STAGE_1_PLATES: PlateSpec[] = [
  {
    id: 'demo_2',
    category: 'demo',
    shape: ShapeType.CIRCLE,
    primaryColor: '#ec4899',
    bgColors: ['#eab308', '#ca8a04', '#facc15'],
    intendedFor: [],
    description: 'Demonstration plate - Magenta circle on sunny yellow.'
  },
  {
    id: 'vanish_rg_2',
    category: 'vanishing_rg',
    shape: ShapeType.SQUARE,
    primaryColor: '#cf5a60',
    bgColors: ['#618b76', '#527765', '#719c86'],
    intendedFor: [DeficiencyType.PROTAN, DeficiencyType.DEUTAN],
    description: 'Vanishing red-green square plate.'
  },
  {
    id: 'vanish_by_1',
    category: 'vanishing_by',
    shape: ShapeType.CLOUD,
    primaryColor: '#a855f7',
    bgColors: ['#eab308', '#ca8a04', '#d97706'],
    intendedFor: [DeficiencyType.TRITAN],
    description: 'Tritan vanishing cloud plate.'
  },
  {
    id: 'vanish_rg_1',
    category: 'vanishing_rg',
    shape: ShapeType.HEART,
    primaryColor: '#e06b53',
    bgColors: ['#6b8e5c', '#5e7d50', '#7a9e6b'],
    intendedFor: [DeficiencyType.PROTAN, DeficiencyType.DEUTAN],
    description: 'Red-Green vanishing plate with Heart.'
  },
  {
    id: 'class_protan_1',
    category: 'classification_protan',
    shape: ShapeType.TRIANGLE,
    primaryColor: '#b83b3b',
    bgColors: ['#63855a', '#54724c', '#729569'],
    intendedFor: [DeficiencyType.PROTAN],
    description: 'Protanope classification plate with Triangle.'
  },
  {
    id: 'demo_1',
    category: 'demo',
    shape: ShapeType.STAR,
    primaryColor: '#f97316',
    bgColors: ['#38bdf8', '#0284c7', '#0369a1'],
    intendedFor: [],
    description: 'Demonstration plate - Clear orange star on blue dots.'
  },
  {
    id: 'class_deutan_1',
    category: 'classification_deutan',
    shape: ShapeType.HEART,
    primaryColor: '#5fa776',
    bgColors: ['#c97a5b', '#b56d50', '#d6896c'],
    intendedFor: [DeficiencyType.DEUTAN],
    description: 'Deutan classification heart plate.'
  }
];

export const getScrambledPlates = (): PlateSpec[] => {
  const buttonOrder: ShapeType[] = [
    ShapeType.STAR,
    ShapeType.HEART,
    ShapeType.CIRCLE,
    ShapeType.TRIANGLE,
    ShapeType.SQUARE,
    ShapeType.CLOUD,
  ];

  const shuffle = (arr: PlateSpec[]): PlateSpec[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  for (let attempt = 0; attempt < 25; attempt++) {
    const candidate = shuffle(STAGE_1_PLATES);

    // Ensure no two adjacent plates have the same secret shape (e.g. the two HEART plates)
    const hasAdjacentDuplicate = candidate.some(
      (p, idx) => idx > 0 && p.shape === candidate[idx - 1].shape
    );

    // Avoid starting with STAR (button #1) or matching >= 2 sequential button positions
    const matchesButtonOrderCount = candidate.filter(
      (p, idx) => idx < buttonOrder.length && p.shape === buttonOrder[idx]
    ).length;

    if (!hasAdjacentDuplicate && candidate[0].shape !== ShapeType.STAR && matchesButtonOrderCount <= 1) {
      return candidate;
    }
  }

  return [...STAGE_1_PLATES];
};
