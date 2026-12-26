import React, { useState, useEffect } from 'react';
import {
  TestScreen,
  Language,
  ShapeType,
  Stage1Response,
  Stage2MatchRecord,
  SymbolColorPair,
  ScreeningReport,
  DeficiencyType,
  PlateSpec,
} from './types';
import { getScrambledPlates } from './data/platesData';
import { STAGE_2_DRAWINGS } from './data/drawingsData';
import { getT } from './services/translations';
import { sound } from './services/soundEffects';
import { evaluateScreening } from './services/scoringEngine';
import { Mascot } from './components/Mascot';
import { Stage1PlateView } from './components/Stage1PlateView';
import { Stage2ColoringView } from './components/Stage2ColoringView';
import { PhotoFilterSimulator } from './components/PhotoFilterSimulator';

import {
  Volume2,
  VolumeX,
  Languages,
  ShieldCheck,
  CheckCircle2,
  Eye,
  ArrowRight,
  Sparkles,
  Lock,
  RotateCcw,
  Star,
  Square,
  Circle as CircleIcon,
  Heart,
  Triangle,
  Cloud as CloudIcon,
  EyeOff,
} from 'lucide-react';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [screen, setScreen] = useState<TestScreen>(TestScreen.SETUP);

  const [plates, setPlates] = useState<PlateSpec[]>(() => getScrambledPlates());
  const [plateIndex, setPlateIndex] = useState<number>(0);
  const [stage1Responses, setStage1Responses] = useState<Stage1Response[]>([]);

  const [drawingIndex, setDrawingIndex] = useState<number>(0);
  const [filledPaths, setFilledPaths] = useState<Record<string, string>>({});
  const [stage2Matches, setStage2Matches] = useState<Stage2MatchRecord[]>([]);

  const [report, setReport] = useState<ScreeningReport | null>(null);

  const [gateAnswer, setGateAnswer] = useState<string>('');
  const [gateProblem] = useState<{ a: number; b: number }>({
    a: Math.floor(Math.random() * 5) + 3,
    b: Math.floor(Math.random() * 5) + 4,
  });

  const t = getT(lang);

  useEffect(() => {
    sound.soundEnabled = soundOn;
  }, [soundOn]);

  const handleStage1Answer = (selected: ShapeType) => {
    const currentPlate = plates[plateIndex];
    const passed = selected === currentPlate.shape;

    const response: Stage1Response = {
      plateId: currentPlate.id,
      correctShape: currentPlate.shape,
      selectedShape: selected,
      passed,
      timestamp: Date.now(),
    };

    const nextResponses = [...stage1Responses, response];
    setStage1Responses(nextResponses);

    if (plateIndex + 1 < plates.length) {
      sound.playPlateMagic();
      setPlateIndex(plateIndex + 1);
    } else {
      sound.playPlateMagic();
      setScreen(TestScreen.STAGE2);
    }
  };

  const handleStage2Fill = (pathId: string, colorPair: SymbolColorPair) => {
    const currentDrawing = STAGE_2_DRAWINGS[drawingIndex];
    const pathSpec = currentDrawing.paths.find((p) => p.id === pathId);
    if (!pathSpec) return;

    const targetColor = currentDrawing.palette.find(
      (c) => c.id === pathSpec.fillColorId
    );

    const record: Stage2MatchRecord = {
      drawingId: currentDrawing.id,
      pathId,
      targetSymbol: pathSpec.symbol,
      expectedHex: targetColor?.hex || '',
      placedHex: colorPair.hex,
      isFirstAttempt: !filledPaths[pathId],
    };

    const nextFilled = { ...filledPaths, [pathId]: colorPair.hex };
    const wasDrawingDone = currentDrawing.paths.every((p) => Boolean(filledPaths[p.id]));
    const isNowDrawingDone = currentDrawing.paths.every((p) => Boolean(nextFilled[p.id]));

    if (!wasDrawingDone && isNowDrawingDone) {
      sound.playDrawingMagic();
    } else {
      sound.playChime();
    }

    setStage2Matches((prev) => [...prev, record]);
    setFilledPaths(nextFilled);
  };

  const currentDrawing = STAGE_2_DRAWINGS[drawingIndex];
  const isDrawingDone = currentDrawing?.paths.every((p) => filledPaths[p.id]);

  const handleResetCurrentDrawing = () => {
    sound.playPop();
    setFilledPaths({});
    if (currentDrawing) {
      setStage2Matches((prev) =>
        prev.filter((m) => m.drawingId !== currentDrawing.id)
      );
    }
  };

  const handleNextDrawing = () => {
    if (drawingIndex + 1 < STAGE_2_DRAWINGS.length) {
      sound.playDrawingMagic();
      setDrawingIndex(drawingIndex + 1);
      setFilledPaths({});
    } else {
      sound.playDrawingMagic();
      const finalReport = evaluateScreening(stage1Responses, stage2Matches);
      setReport(finalReport);
      setScreen(TestScreen.REWARD);
    }
  };

  const handleUnlockParentGate = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(gateAnswer, 10) === gateProblem.a + gateProblem.b) {
      sound.playChime();
      setScreen(TestScreen.RESULTS);
    } else {
      sound.playPop();
      alert('Verification number incorrect. Please try again.');
    }
  };

  const resetProgress = () => {
    setPlates(getScrambledPlates());
    setPlateIndex(0);
    setDrawingIndex(0);
    setStage1Responses([]);
    setStage2Matches([]);
    setFilledPaths({});
    setReport(null);
    setGateAnswer('');
  };

  const handleRestart = () => {
    resetProgress();
    setScreen(TestScreen.SETUP);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between selection:bg-teal-500 selection:text-white">
      <header className="px-3 sm:px-4 py-3 bg-slate-900/90 backdrop-blur border-b border-slate-800 flex items-center justify-between sticky top-0 z-50">
        <div
          onClick={() => setScreen(TestScreen.SETUP)}
          className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 transition-opacity"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-400 via-emerald-400 to-amber-300 flex items-center justify-center shadow-md">
            <Sparkles className="w-5 h-5 text-slate-900" />
          </div>
          <span className="font-kid font-bold text-2xl tracking-wide bg-gradient-to-r from-teal-300 via-emerald-300 to-amber-200 bg-clip-text text-transparent">
            {t.appTitle}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            onClick={() => setSoundOn(!soundOn)}
            className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition"
            title="Sound Effects"
            aria-label="Toggle Sound Effects"
          >
            {soundOn ? <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-teal-400" /> : <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-slate-500" />}
          </button>

          <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl border border-slate-700/80">
            <Languages className="w-3.5 h-3.5 text-amber-400 ml-1.5 mr-0.5 hidden sm:inline" />
            {(['en', 'es', 'nl'] as Language[]).map((code) => (
              <button
                key={code}
                onClick={() => setLang(code)}
                className={
                  'px-2 py-1 rounded-lg text-xs font-bold transition cursor-pointer ' +
                  (lang === code
                    ? 'bg-teal-500 text-white shadow'
                    : 'text-slate-400 hover:text-white')
                }
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>

          {screen !== TestScreen.RESULTS && screen !== TestScreen.PHOTO_FILTER && (
            <button
              onClick={() => setScreen(TestScreen.PARENT_GATE)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-xs text-slate-400 hover:text-slate-200 transition border border-slate-700 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.parentPortal}</span>
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-3 sm:p-6 max-w-7xl mx-auto w-full">
        {screen === TestScreen.SETUP && (
          <div className="max-w-2xl w-full bg-slate-800/90 rounded-3xl p-6 sm:p-8 border border-slate-700 shadow-2xl text-center">
            <Mascot emotion="happy" size={130} className="mx-auto mb-2" />
            <h1 className="text-3xl sm:text-4xl font-kid font-bold text-amber-300">
              {t.appTitle}
            </h1>
            <p className="text-slate-300 text-sm mt-1">{t.tagline}</p>

            <div className="bg-slate-900/80 rounded-2xl p-5 my-6 text-left border border-slate-700/80">
              <h3 className="font-bold text-teal-400 text-sm uppercase tracking-wider mb-2 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                {t.screenSetupTitle}
              </h3>
              <p className="text-xs text-slate-400 mb-3">{t.screenSetupSubtitle}</p>
              <ul className="space-y-2.5 text-sm text-slate-200">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>{t.setupCheck1}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>{t.setupCheck2}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>{t.setupCheck3}</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-col items-center justify-center gap-3">
              <button
                onClick={() => {
                  resetProgress();
                  sound.playPlateMagic();
                  setScreen(TestScreen.STAGE1);
                }}
                className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 hover:from-emerald-600 hover:to-sky-600 rounded-2xl font-kid text-2xl font-bold shadow-lg shadow-teal-500/20 transition-transform active:scale-95 flex items-center justify-center gap-3 cursor-pointer"
              >
                <span>{t.setupReady}</span>
                <ArrowRight className="w-6 h-6" />
              </button>

              <button
                onClick={() => {
                  sound.playPop();
                  setScreen(TestScreen.PHOTO_FILTER);
                }}
                className="w-full sm:w-auto px-5 py-2.5 bg-slate-900/90 hover:bg-slate-700/90 text-slate-300 hover:text-white rounded-xl font-sans text-xs sm:text-sm font-semibold border border-slate-700 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Eye className="w-4 h-4 text-teal-400" />
                <span>{t.skipToSimulator}</span>
              </button>
            </div>
          </div>
        )}

        {screen === TestScreen.STAGE1 && (
          <div className="w-full max-w-3xl flex flex-col items-center">
            <div className="w-full flex items-center justify-between mb-4 px-2">
              <div className="flex items-center gap-2">
                <Mascot emotion="thinking" size={54} />
                <div>
                  <h2 className="text-lg sm:text-xl font-kid font-bold text-amber-300">
                    {t.stage1Title}
                  </h2>
                  <p className="text-xs text-slate-400">{t.stage1Narrate}</p>
                </div>
              </div>
              <div className="text-sm font-bold bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700 text-teal-300">
                {t.plateProgress} {plateIndex + 1} {t.of} {plates.length}
              </div>
            </div>

            <div className="my-2">
              <Stage1PlateView plate={plates[plateIndex]} />
            </div>

            <div className="w-full mt-6">
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-3">
                {[
                  { shape: ShapeType.STAR, label: t.shapeStar, icon: Star, color: 'text-amber-400' },
                  { shape: ShapeType.HEART, label: t.shapeHeart, icon: Heart, color: 'text-rose-400' },
                  { shape: ShapeType.CIRCLE, label: t.shapeCircle, icon: CircleIcon, color: 'text-sky-400' },
                  { shape: ShapeType.TRIANGLE, label: t.shapeTriangle, icon: Triangle, color: 'text-emerald-400' },
                  { shape: ShapeType.SQUARE, label: t.shapeSquare, icon: Square, color: 'text-purple-400' },
                  { shape: ShapeType.CLOUD, label: t.shapeCloud, icon: CloudIcon, color: 'text-teal-300' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.shape}
                      onClick={() => handleStage1Answer(item.shape)}
                      className="bg-slate-800 hover:bg-slate-700 active:scale-95 border-2 border-slate-700 hover:border-teal-400 rounded-2xl p-3 flex flex-col items-center justify-center gap-1.5 shadow-lg transition-all cursor-pointer"
                    >
                      <Icon className={'w-8 h-8 ' + item.color} />
                      <span className="text-xs font-kid font-bold text-slate-200">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex justify-center">
                <button
                  onClick={() => handleStage1Answer(ShapeType.NOTHING)}
                  className="bg-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 active:scale-95 border border-slate-700 rounded-full px-6 py-2.5 text-xs font-bold flex items-center gap-2 transition cursor-pointer"
                >
                  <EyeOff className="w-4 h-4 text-slate-400" />
                  <span>{t.iSeeNothing}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {screen === TestScreen.STAGE2 && (
          <div className="w-full flex flex-col items-center">
            <div className="w-full max-w-5xl flex items-center justify-between mb-3 px-2">
              <div className="flex items-center gap-2">
                <Mascot emotion="happy" size={54} />
                <div>
                  <h2 className="text-lg sm:text-xl font-kid font-bold text-amber-300">
                    {t.stage2Title}
                  </h2>
                  <p className="text-xs text-slate-400">{t.stage2Instruction}</p>
                </div>
              </div>
              <div className="text-sm font-bold bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700 text-teal-300">
                {drawingIndex + 1} / {STAGE_2_DRAWINGS.length}
              </div>
            </div>

            <Stage2ColoringView
              drawing={STAGE_2_DRAWINGS[drawingIndex]}
              filledPaths={filledPaths}
              onFillPath={handleStage2Fill}
              onResetDrawing={handleResetCurrentDrawing}
              lang={lang}
            />

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleResetCurrentDrawing}
                disabled={Object.keys(filledPaths).length === 0}
                className={
                  'px-5 py-3.5 rounded-2xl font-kid font-bold text-base shadow-lg flex items-center gap-2 transition-all border ' +
                  (Object.keys(filledPaths).length > 0
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600 active:scale-95 cursor-pointer'
                    : 'bg-slate-900/50 text-slate-600 border-slate-800 cursor-not-allowed')
                }
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.resetDrawing}</span>
              </button>

              <button
                onClick={handleNextDrawing}
                className={
                  'px-8 py-3.5 rounded-2xl font-kid font-bold text-lg shadow-lg flex items-center gap-2 transition-all active:scale-95 cursor-pointer ' +
                  (isDrawingDone
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white animate-bounce'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700')
                }
              >
                <span>
                  {isDrawingDone
                    ? t.continueToNext
                    : drawingIndex + 1 === STAGE_2_DRAWINGS.length
                    ? t.finishQuest
                    : t.continueToNext}
                </span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {screen === TestScreen.REWARD && (
          <div className="max-w-xl w-full bg-slate-800/90 rounded-3xl p-8 border border-slate-700 shadow-2xl text-center">
            <Mascot emotion="cheering" size={150} className="mx-auto mb-2 animate-bounce" />
            <h2 className="text-3xl sm:text-4xl font-kid font-bold text-amber-300">
              {t.rewardTitle}
            </h2>
            <p className="text-slate-300 text-sm mt-2">{t.rewardSubtitle}</p>

            <div className="bg-slate-900/80 rounded-2xl p-6 my-6 border border-slate-700 flex flex-col items-center">
              <div className="text-5xl mb-2">🏆 🎨 🌟</div>
              <p className="font-kid text-lg text-emerald-400 font-bold">
                Master Color Explorer Badge Earned!
              </p>
            </div>

            <button
              onClick={() => {
                sound.playPop();
                setScreen(TestScreen.PARENT_GATE);
              }}
              className="px-8 py-3.5 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 rounded-2xl font-kid text-xl font-bold text-white shadow-lg shadow-teal-500/20 active:scale-95 flex items-center justify-center gap-2 mx-auto cursor-pointer"
            >
              <Lock className="w-5 h-5" />
              <span>{t.parentGatePrompt}</span>
            </button>
          </div>
        )}

        {screen === TestScreen.PARENT_GATE && (
          <div className="max-w-md w-full bg-slate-800 rounded-3xl p-6 sm:p-8 border border-slate-700 shadow-2xl text-center">
            <div className="w-14 h-14 rounded-2xl bg-slate-700 text-amber-400 flex items-center justify-center mx-auto mb-4">
              <Lock className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold font-sans text-white">
              {t.parentGateChallenge}
            </h3>
            <p className="text-xs text-slate-400 mt-1 mb-6">
              Please enter the answer to view screening assessment metrics and optometry notes.
            </p>

            <form onSubmit={handleUnlockParentGate} className="space-y-4">
              <div className="text-2xl font-bold text-teal-300 font-sans tracking-widest bg-slate-900 p-4 rounded-xl border border-slate-700">
                {gateProblem.a + ' + ' + gateProblem.b + ' = ?'}
              </div>
              <input
                type="number"
                value={gateAnswer}
                onChange={(e) => setGateAnswer(e.target.value)}
                placeholder="Answer"
                className="w-full text-center text-xl font-bold p-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-teal-400"
                autoFocus
              />
              <button
                type="submit"
                className="w-full py-3.5 bg-teal-500 hover:bg-teal-600 font-bold rounded-xl text-white text-base shadow transition active:scale-95 cursor-pointer"
              >
                Unlock Report
              </button>
            </form>
          </div>
        )}

        {screen === TestScreen.RESULTS && report && (
          <div className="max-w-4xl w-full bg-slate-800/95 rounded-3xl p-6 sm:p-8 border border-slate-700 shadow-2xl">
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-xs text-amber-200 mb-6 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <span>{t.resultsDisclaimer}</span>
            </div>

            <div className="flex flex-col md:flex-row items-start justify-between gap-6 pb-6 border-b border-slate-700">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-400">
                  {t.resultsTitle}
                </span>
                <h2 className="text-3xl font-extrabold text-white mt-1">
                  {report.primaryDeficiency === DeficiencyType.NORMAL && 'Typical Color Perception'}
                  {report.primaryDeficiency === DeficiencyType.DEUTAN && 'Signs Consistent with Deuteran (Green-Weak)'}
                  {report.primaryDeficiency === DeficiencyType.PROTAN && 'Signs Consistent with Protan (Red-Weak)'}
                  {report.primaryDeficiency === DeficiencyType.TRITAN && 'Possible Tritan (Blue-Yellow) Variation'}
                  {report.primaryDeficiency === DeficiencyType.INCONCLUSIVE && 'Inconclusive Screening'}
                </h2>
                <p className="text-sm text-slate-300 mt-2 max-w-xl">
                  {report.primaryDeficiency === DeficiencyType.NORMAL && t.normalDesc}
                  {report.primaryDeficiency === DeficiencyType.DEUTAN && t.deutanDesc}
                  {report.primaryDeficiency === DeficiencyType.PROTAN && t.protanDesc}
                  {report.primaryDeficiency === DeficiencyType.TRITAN && t.tritanDesc}
                  {report.primaryDeficiency === DeficiencyType.INCONCLUSIVE && t.inconclusiveDesc}
                </p>
              </div>

              <div className="bg-slate-900/90 rounded-2xl p-4 border border-slate-700 flex flex-col items-center min-w-[140px]">
                <span className="text-xs text-slate-400 uppercase font-bold">
                  {t.confidenceLabel}
                </span>
                <span
                  className={
                    'text-xl font-bold mt-1 ' +
                    (report.confidence === 'High'
                      ? 'text-emerald-400'
                      : report.confidence === 'Moderate'
                      ? 'text-amber-400'
                      : 'text-slate-400')
                  }
                >
                  {report.confidence}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-6">
              <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-700/80">
                <span className="text-xs text-slate-400 block mb-1">
                  {t.stage1Score}
                </span>
                <div className="text-2xl font-bold text-white">
                  {(report.stage1Total - report.stage1Errors) + ' / ' + report.stage1Total}
                </div>
                <span className="text-[11px] text-slate-500">Correctly identified shapes</span>
              </div>

              <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-700/80">
                <span className="text-xs text-slate-400 block mb-1">
                  Red-Green Line Confusions
                </span>
                <div className="text-2xl font-bold text-amber-300">
                  {report.stage2ConfusionErrors.redGreen}
                </div>
                <span className="text-[11px] text-slate-500">Pairs matched by brightness</span>
              </div>

              <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-700/80">
                <span className="text-xs text-slate-400 block mb-1">
                  Blue-Yellow Line Confusions
                </span>
                <div className="text-2xl font-bold text-sky-400">
                  {report.stage2ConfusionErrors.blueYellow}
                </div>
                <span className="text-[11px] text-slate-500">Tritan pair swaps</span>
              </div>
            </div>

            <div className="bg-slate-900/80 rounded-2xl p-5 border border-slate-700 mb-8">
              <h4 className="text-sm font-bold text-teal-300 uppercase tracking-wider mb-2">
                {t.recommendationTitle}
              </h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-1.5 list-disc pl-5">
                <li>
                  Share this summary with your child’s pediatrician or a pediatric optometrist who can perform standardized physical tests (like Ishihara 24/38 plate book or CVTME under standard D65 illuminant).
                </li>
                <li>
                  Inform preschool / kindergarten teachers so learning materials (colored markers, sorting games) can be labeled with symbols or words.
                </li>
                <li>
                  Explore the camera filter below to see everyday toys through your child's perspective.
                </li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <button
                onClick={() => setScreen(TestScreen.PHOTO_FILTER)}
                className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 rounded-xl font-bold text-sm text-white shadow-lg flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>{t.seeThroughEyesBtn}</span>
              </button>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  onClick={handleRestart}
                  className="w-full sm:w-auto px-6 py-3.5 bg-slate-700 hover:bg-slate-600 rounded-xl font-semibold text-sm text-slate-200 flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t.backToHome}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {screen === TestScreen.RESULTS && !report && (
          <div className="max-w-xl w-full bg-slate-800/95 rounded-3xl p-6 sm:p-8 border border-slate-700 shadow-2xl text-center">
            <Mascot emotion="thinking" size={110} className="mx-auto mb-2" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">{t.noReportTitle}</h2>
            <p className="text-sm text-slate-300 mt-2 mb-6">{t.noReportDesc}</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={handleRestart}
                className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 rounded-xl font-bold text-sm text-white shadow-lg flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <span>{t.goToTest}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setScreen(TestScreen.PHOTO_FILTER)}
                className="w-full sm:w-auto px-6 py-3.5 bg-slate-700 hover:bg-slate-600 rounded-xl font-semibold text-sm text-slate-200 flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>{t.seeThroughEyesBtn}</span>
              </button>
            </div>
          </div>
        )}

        {screen === TestScreen.PHOTO_FILTER && (
          <div className="w-full">
            <div className="mb-4 flex items-center justify-between max-w-4xl mx-auto px-2">
              <button
                onClick={() => setScreen(report ? TestScreen.RESULTS : TestScreen.SETUP)}
                className="text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1.5 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 cursor-pointer"
              >
                {report ? t.backToReport : t.backToMenu}
              </button>
            </div>
            <PhotoFilterSimulator
              initialType={report?.primaryDeficiency || DeficiencyType.DEUTAN}
              lang={lang}
            />
          </div>
        )}
      </main>

      <footer className="px-4 py-3 text-center text-xs text-slate-500 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-center max-w-7xl mx-auto w-full gap-2">
        <span>Chroma • Designed for kids & parents • Educational screening helper (Not medical advice)</span>
      </footer>
    </div>
  );
}
