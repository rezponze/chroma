import React, { useState, useRef, useEffect, useCallback } from 'react';
import { DeficiencyType, Language } from '../types';
import { applyCVDToImageData } from '../services/colorScience';
import { getT } from '../services/translations';
import { Camera, RefreshCw, Download, Sliders, Image as ImageIcon } from 'lucide-react';

interface PhotoFilterSimulatorProps {
  initialType: DeficiencyType;
  lang: Language;
}

const SAMPLES = {
  crayons:
    'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=800&q=80',
  apples:
    'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=800&q=80',
};

export const PhotoFilterSimulator: React.FC<PhotoFilterSimulatorProps> = ({
  initialType,
  lang,
}) => {
  const t = getT(lang);
  const [selectedType, setSelectedType] = useState<DeficiencyType>(
    initialType === DeficiencyType.NORMAL || initialType === DeficiencyType.INCONCLUSIVE
      ? DeficiencyType.DEUTAN
      : initialType
  );
  const [severity, setSeverity] = useState<number>(0.9);
  const [splitPos, setSplitPos] = useState<number>(50);
  const [imageSrc, setImageSrc] = useState<string>(SAMPLES.crayons);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const originalImageRef = useRef<HTMLImageElement | null>(null);

  const renderSimulatedImage = useCallback(() => {
    const img = originalImageRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas || !img.complete || img.naturalWidth === 0) return;

    setIsProcessing(true);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const maxDim = 800;
    let width = img.naturalWidth;
    let height = img.naturalHeight;
    if (width > maxDim || height > maxDim) {
      if (width > height) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
    }

    canvas.width = width;
    canvas.height = height;

    ctx.drawImage(img, 0, 0, width, height);

    const imgData = ctx.getImageData(0, 0, width, height);
    applyCVDToImageData(imgData, selectedType, severity);
    ctx.putImageData(imgData, 0, 0);

    setIsProcessing(false);
  }, [selectedType, severity]);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageSrc;
    img.onload = () => {
      originalImageRef.current = img;
      renderSimulatedImage();
    };
  }, [imageSrc, renderSimulatedImage]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setImageSrc(url);
    }
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'chroma-simulation-' + selectedType.toLowerCase() + '.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="bg-slate-800 rounded-3xl p-6 border border-slate-700 shadow-2xl max-w-4xl mx-auto text-white">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-700">
        <div>
          <h3 className="text-2xl font-bold font-sans text-amber-300 flex items-center gap-2">
            <Camera className="w-6 h-6 text-teal-400" />
            {t.filterTitle}
          </h3>
          <p className="text-sm text-slate-300 mt-1">{t.filterSubtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileUpload}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 px-4 py-2.5 rounded-xl font-semibold text-sm shadow-md transition-all active:scale-95"
          >
            <Camera className="w-4 h-4" />
            {t.uploadPhoto}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
        <div className="flex flex-wrap gap-2">
          {[
            { type: DeficiencyType.DEUTAN, label: 'Deutan (Green-Weak)' },
            { type: DeficiencyType.PROTAN, label: 'Protan (Red-Weak)' },
            { type: DeficiencyType.TRITAN, label: 'Tritan (Blue-Yellow)' },
          ].map((tab) => (
            <button
              key={tab.type}
              onClick={() => setSelectedType(tab.type)}
              className={
                'px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ' +
                (selectedType === tab.type
                  ? 'bg-amber-400 text-slate-900 shadow-md scale-105'
                  : 'bg-slate-700/80 text-slate-300 hover:bg-slate-600')
              }
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <ImageIcon className="w-3.5 h-3.5" />
          <button
            onClick={() => setImageSrc(SAMPLES.crayons)}
            className="hover:text-amber-300 underline"
          >
            {t.sampleToys}
          </button>
          <span>•</span>
          <button
            onClick={() => setImageSrc(SAMPLES.apples)}
            className="hover:text-amber-300 underline"
          >
            {t.sampleFruits}
          </button>
        </div>
      </div>

      <div className="relative mt-6 rounded-2xl overflow-hidden border-2 border-slate-700 bg-slate-950 aspect-[4/3] max-h-[460px] flex items-center justify-center">
        <img
          src={imageSrc}
          alt="Original view"
          className="absolute inset-0 w-full h-full object-contain"
        />

        <div
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ clipPath: 'inset(0 0 0 ' + splitPos + '%)' }}
        >
          <canvas ref={canvasRef} className="w-full h-full object-contain" />
        </div>

        <div
          className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize shadow-2xl flex items-center justify-center z-10"
          style={{ left: splitPos + '%' }}
        >
          <div className="w-8 h-8 rounded-full bg-slate-900 border-2 border-white shadow-xl flex items-center justify-center text-[10px] font-bold text-white">
            ⇹
          </div>
        </div>

        <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur px-3 py-1 rounded-md text-xs font-bold text-emerald-400 border border-slate-700">
          Standard Vision
        </div>
        <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur px-3 py-1 rounded-md text-xs font-bold text-amber-300 border border-slate-700">
          {'Simulated: ' + selectedType}
        </div>

        <input
          type="range"
          min="0"
          max="100"
          value={splitPos}
          onChange={(e) => setSplitPos(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
          aria-label="Before and after split slider"
        />
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-slate-700">
        <div className="w-full sm:w-72">
          <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
            <span className="flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-amber-400" />
              {t.severityLabel}
            </span>
            <span className="font-bold text-amber-400">
              {Math.round(severity * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0.2"
            max="1.0"
            step="0.05"
            value={severity}
            onChange={(e) => setSeverity(Number(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={renderSimulatedImage}
            disabled={isProcessing}
            className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-white px-3 py-2 rounded-lg bg-slate-700/80"
          >
            <RefreshCw className={'w-3.5 h-3.5 ' + (isProcessing ? 'animate-spin' : '')} />
            Refresh
          </button>

          <button
            onClick={handleDownload}
            className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-xl text-xs font-bold shadow transition-all"
          >
            <Download className="w-4 h-4 text-teal-400" />
            {t.downloadComparison}
          </button>
        </div>
      </div>
    </div>
  );
};
