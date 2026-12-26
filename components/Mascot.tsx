import React from 'react';

interface MascotProps {
  emotion?: 'happy' | 'thinking' | 'cheering' | 'waving';
  className?: string;
  size?: number;
}

export const Mascot: React.FC<MascotProps> = ({ emotion = 'happy', className = '', size = 120 }) => {
  return (
    <div className={'relative inline-block ' + className} style={{ width: size, height: size }}>
      <svg
        viewBox="0 0 160 160"
        className="w-full h-full drop-shadow-md transition-transform duration-300 hover:scale-105"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="80" cy="80" r="70" fill="url(#mascotGlow)" opacity="0.4" />
        <path
          d="M 35 110 C 20 110, 10 95, 20 80 C 25 72, 38 75, 36 85 C 34 92, 28 92, 28 88"
          stroke="#10b981"
          strokeWidth="10"
          strokeLinecap="round"
          fill="none"
        />
        <ellipse cx="78" cy="95" rx="42" ry="32" fill="#10b981" />
        <ellipse cx="80" cy="100" rx="30" ry="20" fill="#34d399" />
        <path d="M 60 66 Q 66 54 74 64 Q 80 52 88 64 Q 94 54 100 66" fill="#059669" />
        <circle cx="106" cy="80" r="30" fill="#10b981" />
        <circle cx="112" cy="74" r="15" fill="#ffffff" stroke="#047857" strokeWidth="2.5" />
        <circle
          cx={emotion === 'thinking' ? 116 : 113}
          cy={emotion === 'thinking' ? 70 : 74}
          r="8"
          fill="#0284c7"
        />
        <circle cx={emotion === 'thinking' ? 118 : 115} cy="71" r="2.8" fill="#ffffff" />
        {emotion === 'cheering' ? (
          <path d="M 106 94 Q 118 106 128 92" stroke="#065f46" strokeWidth="3" strokeLinecap="round" fill="none" />
        ) : (
          <path d="M 108 92 Q 116 99 124 90" stroke="#065f46" strokeWidth="3" strokeLinecap="round" fill="none" />
        )}
        <circle cx="98" cy="88" r="5" fill="#f43f5e" opacity="0.45" />
        <path
          d={
            emotion === 'waving' || emotion === 'cheering'
              ? 'M 100 115 C 105 130, 115 130, 125 110'
              : 'M 95 115 C 100 130, 110 132, 115 125'
          }
          stroke="#059669"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path d="M 55 115 C 50 128, 42 128, 40 120" stroke="#059669" strokeWidth="6" strokeLinecap="round" />
        <defs>
          <radialGradient id="mascotGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>
    </div>
  );
};
