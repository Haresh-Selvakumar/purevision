import React from 'react';
import { LENS_TINTS } from '../data/catalog';
import { FrameColorway, FrameShape, LensTintId } from '../types/eyewear';

interface FrameIllustrationProps {
  shape: FrameShape;
  colorway: FrameColorway;
  tintId: LensTintId;
}

const SHAPE_PATHS: Record<FrameShape, { left: string; right: string; bridge: string; brow?: string }> = {
  wayfarer: {
    left: 'M24 38 C24 30, 32 28, 56 28 C80 28, 88 32, 88 44 C88 64, 78 76, 56 76 C36 76, 26 64, 24 38 Z',
    right: 'M196 38 C196 30, 188 28, 164 28 C140 28, 132 32, 132 44 C132 64, 142 76, 164 76 C184 76, 194 64, 196 38 Z',
    bridge: 'M86 38 C98 31, 122 31, 134 38'
  },
  round: {
    left: 'M58 26 A26 26 0 1 0 58 78 A26 26 0 1 0 58 26 Z',
    right: 'M162 26 A26 26 0 1 0 162 78 A26 26 0 1 0 162 26 Z',
    bridge: 'M84 44 C98 35, 122 35, 136 44'
  },
  aviator: {
    left: 'M26 32 C34 26, 78 26, 90 36 C94 56, 84 82, 58 82 C34 82, 22 60, 26 32 Z',
    right: 'M194 32 C186 26, 142 26, 130 36 C126 56, 136 82, 162 82 C186 82, 198 60, 194 32 Z',
    bridge: 'M89 40 C102 36, 118 36, 131 40',
    brow: 'M62 27 L158 27'
  },
  'cat-eye': {
    left: 'M18 28 C34 26, 78 32, 88 44 C88 64, 74 74, 54 74 C32 74, 22 54, 18 28 Z',
    right: 'M202 28 C186 26, 142 32, 132 44 C132 64, 146 74, 166 74 C188 74, 198 54, 202 28 Z',
    bridge: 'M87 42 C100 35, 120 35, 133 42'
  },
  geometric: {
    left: 'M32 30 L76 28 L90 42 L84 70 L60 78 L34 72 L24 50 Z',
    right: 'M188 30 L144 28 L130 42 L136 70 L160 78 L186 72 L196 50 Z',
    bridge: 'M88 40 C100 34, 120 34, 132 40'
  },
  rimless: {
    left: 'M26 36 C32 30, 82 30, 88 40 C90 58, 82 70, 56 70 C32 70, 24 56, 26 36 Z',
    right: 'M194 36 C188 30, 138 30, 132 40 C130 58, 138 70, 164 70 C188 70, 196 56, 194 36 Z',
    bridge: 'M88 41 C100 35, 120 35, 132 41'
  }
};

export const FrameIllustration: React.FC<FrameIllustrationProps> = ({ shape, colorway, tintId }) => {
  const paths = SHAPE_PATHS[shape];
  const tint = LENS_TINTS[tintId] ?? LENS_TINTS['clear-ar'];
  const strokeWidth = shape === 'rimless' ? 0 : shape === 'aviator' ? 3.2 : 5.2;

  return (
    <svg
      viewBox="0 0 220 104"
      className="w-full h-full"
      style={{ maxInlineSize: '240px', filter: 'drop-shadow(0 12px 14px rgba(15, 35, 30, 0.16))' }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`lens-${shape}-${colorway.id}-${tintId}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.58" />
          <stop offset="42%" stopColor={tint.hex} stopOpacity={Math.max(0.24, tint.opacity)} />
          <stop offset="100%" stopColor={tint.hex} stopOpacity={Math.min(0.88, tint.opacity + 0.16)} />
        </linearGradient>
      </defs>

      {/* Subtle temple silhouettes */}
      <path d="M12 40 L26 40" stroke={colorway.templeHex} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M194 40 L208 40" stroke={colorway.templeHex} strokeWidth="3.2" strokeLinecap="round" />

      {/* Lenses */}
      <path
        d={paths.left}
        fill={`url(#lens-${shape}-${colorway.id}-${tintId})`}
        stroke={shape === 'rimless' ? colorway.metalHex : colorway.frameHex}
        strokeWidth={shape === 'rimless' ? 1.2 : strokeWidth}
        strokeLinejoin="round"
      />
      <path
        d={paths.right}
        fill={`url(#lens-${shape}-${colorway.id}-${tintId})`}
        stroke={shape === 'rimless' ? colorway.metalHex : colorway.frameHex}
        strokeWidth={shape === 'rimless' ? 1.2 : strokeWidth}
        strokeLinejoin="round"
      />

      {/* Specular lens glint */}
      <path d="M40 36 L52 64" stroke="#ffffff" strokeWidth="2.5" strokeOpacity="0.38" strokeLinecap="round" />
      <path d="M144 36 L156 64" stroke="#ffffff" strokeWidth="2.5" strokeOpacity="0.38" strokeLinecap="round" />

      {/* Bridge & optional aviator brow */}
      <path
        d={paths.bridge}
        fill="none"
        stroke={shape === 'rimless' || shape === 'aviator' ? colorway.metalHex : colorway.frameHex}
        strokeWidth={shape === 'rimless' || shape === 'aviator' ? 3 : 4.6}
        strokeLinecap="round"
      />
      {paths.brow && (
        <path d={paths.brow} fill="none" stroke={colorway.metalHex} strokeWidth="2.6" strokeLinecap="round" />
      )}

      {/* Gold/Metal Hinge Pins */}
      <circle cx="24" cy="40" r="2.2" fill={colorway.metalHex} />
      <circle cx="196" cy="40" r="2.2" fill={colorway.metalHex} />
    </svg>
  );
};
