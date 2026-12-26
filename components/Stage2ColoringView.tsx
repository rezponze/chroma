import React, { useEffect, useMemo, useState } from 'react';
import { DrawingTemplate, Language, SymbolColorPair } from '../types';
import { sound } from '../services/soundEffects';
import { getT } from '../services/translations';
import { RotateCcw } from 'lucide-react';

interface Stage2ColoringViewProps {
  drawing: DrawingTemplate;
  filledPaths: Record<string, string>;
  onFillPath: (pathId: string, colorPair: SymbolColorPair) => void;
  onResetDrawing: () => void;
  lang: Language;
}

export const Stage2ColoringView: React.FC<Stage2ColoringViewProps> = ({
  drawing,
  filledPaths,
  onFillPath,
  onResetDrawing,
  lang,
}) => {
  const t = getT(lang);
  const hasAnyFilled = Object.keys(filledPaths).length > 0;
  const drawingTitle =
    lang === 'es' ? drawing.nameEs : lang === 'nl' ? drawing.nameNl : drawing.nameEn;
  const legendItems = useMemo(
    () => drawing.palette.filter((item) => Boolean(item.symbol)),
    [drawing]
  );

  const pickerColors = useMemo(() => {
    const items = [...drawing.palette];
    let seed = drawing.id.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 17);
    for (let i = items.length - 1; i > 0; i--) {
      seed = (seed * 16807) % 2147483647;
      const j = seed % (i + 1);
      const tmp = items[i];
      items[i] = items[j];
      items[j] = tmp;
    }
    return items;
  }, [drawing]);

  const [selectedColor, setSelectedColor] = useState<SymbolColorPair | null>(
    pickerColors[0] || null
  );
  const [draggingColor, setDraggingColor] = useState<SymbolColorPair | null>(null);

  useEffect(() => {
    setSelectedColor(pickerColors[0] || null);
  }, [pickerColors]);

  const handlePaletteSelect = (item: SymbolColorPair) => {
    setSelectedColor(item);
    sound.playPop();
  };

  const handlePathClick = (pathId: string) => {
    if (selectedColor) {
      onFillPath(pathId, selectedColor);
    }
  };

  const handleDragStart = (e: React.DragEvent, item: SymbolColorPair) => {
    setDraggingColor(item);
    setSelectedColor(item);
    e.dataTransfer.setData('text/plain', item.id);
  };

  const handleDropOnPath = (e: React.DragEvent, pathId: string) => {
    e.preventDefault();
    if (draggingColor) {
      onFillPath(pathId, draggingColor);
      setDraggingColor(null);
    }
  };

  return (
    <div className="w-full flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-8 max-w-6xl mx-auto px-2">
      <div className="bg-slate-800/90 backdrop-blur rounded-2xl p-4 border border-slate-700/80 shadow-lg w-full lg:w-52 flex-shrink-0">
        <h4 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-3 text-center">
          {t.step1SymbolCode} ({legendItems.length})
        </h4>
        <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-1 gap-2.5">
          {legendItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-2.5 bg-slate-900/70 p-2 rounded-xl border border-slate-700"
            >
              <div
                className="w-7 h-7 rounded-lg shadow-inner flex-shrink-0 border border-white/20"
                style={{ backgroundColor: item.hex }}
              />
              <span className="text-xl font-bold font-kid text-amber-300">
                {item.symbol}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="relative bg-slate-800/60 rounded-3xl p-4 border border-slate-700 shadow-2xl flex-1 flex items-center justify-center max-w-[480px] aspect-square">
        <div className="absolute top-3 left-4 bg-slate-900/85 px-3 py-1 rounded-full text-xs font-kid font-bold text-amber-300 border border-slate-700/70">
          {drawingTitle}
        </div>
        {hasAnyFilled && (
          <button
            type="button"
            onClick={onResetDrawing}
            className="absolute top-3 right-4 bg-slate-900/90 hover:bg-rose-500/20 text-slate-300 hover:text-rose-200 px-3 py-1 rounded-full text-xs font-kid font-bold border border-slate-700 hover:border-rose-400/60 flex items-center gap-1.5 transition active:scale-95 cursor-pointer z-10"
            title={t.resetDrawing}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.resetDrawing}</span>
          </button>
        )}

        <svg
          viewBox={drawing.viewBox}
          className="w-full h-full max-h-[440px] drop-shadow-xl"
        >
          <circle cx="250" cy="250" r="225" fill="#1e293b" opacity="0.6" />

          {drawing.paths.map((p) => {
            const currentFill = filledPaths[p.id] || '#334155';
            const isFilled = Boolean(filledPaths[p.id]);

            return (
              <g
                key={p.id}
                className="cursor-pointer transition-transform duration-150 hover:scale-[1.01]"
                onClick={() => handlePathClick(p.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDropOnPath(e, p.id)}
              >
                <path
                  d={p.d}
                  fill={currentFill}
                  stroke="#0f172a"
                  strokeWidth="6"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  className="transition-colors duration-300 filter drop-shadow"
                />

                {!isFilled && (
                  <g pointerEvents="none">
                    <circle
                      cx={p.labelX}
                      cy={p.labelY}
                      r="16"
                      fill="#0f172a"
                      opacity="0.85"
                    />
                    <text
                      x={p.labelX}
                      y={p.labelY + 6}
                      textAnchor="middle"
                      fill="#fcd34d"
                      fontSize="18"
                      fontWeight="bold"
                      fontFamily="Fredoka, sans-serif"
                    >
                      {p.symbol}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        <div className="absolute bottom-2 bg-slate-900/80 px-4 py-1 rounded-full text-xs text-slate-300 border border-slate-700/60">
          {t.tapColorHint}
        </div>
      </div>

      <div className="bg-slate-800/90 backdrop-blur rounded-2xl p-4 border border-slate-700/80 shadow-lg w-full lg:w-56 flex-shrink-0">
        <h4 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-3 text-center">
          {t.step2PickColor} ({pickerColors.length} {t.shadesLabel})
        </h4>
        <div className="grid grid-cols-5 lg:grid-cols-2 justify-items-center items-center gap-2.5">
          {pickerColors.map((item) => {
            const isSelected = selectedColor?.id === item.id;
            return (
              <button
                key={item.id}
                draggable
                onDragStart={(e) => handleDragStart(e, item)}
                onClick={() => handlePaletteSelect(item)}
                aria-label={'Select color ' + item.hex}
                className={
                  'relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-md cursor-pointer ' +
                  (isSelected
                    ? 'ring-4 ring-white ring-offset-2 ring-offset-slate-900 scale-105'
                    : 'border-2 border-white/20')
                }
                style={{ backgroundColor: item.hex }}
              >
                {isSelected && (
                  <span className="w-3 h-3 rounded-full bg-white shadow-md animate-ping" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
