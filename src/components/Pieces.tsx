import React from 'react';

interface PieceProps {
  className?: string;
}

/**
 * White Sheep piece modeled directly on Lichess's iconic cburnett SVG style
 * (45x45 viewBox, crisp #141414 1.5px strokes, pure white fill, chess pedestal).
 */
export const SheepPieceSvg: React.FC<PieceProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 45 45"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Subtle drop shadow matching Lichess piece depth */}
    <ellipse cx="22.5" cy="40.2" rx="13.5" ry="2.2" fill="rgba(0,0,0,0.22)" />

    {/* Chess pedestal base */}
    <path
      d="M11 38.5 C11 36.2, 13.5 34.5, 16 34.2 L29 34.2 C31.5 34.5, 34 36.2, 34 38.5 Z"
      fill="#ffffff"
      stroke="#141414"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M13.5 35.8 L31.5 35.8"
      stroke="#141414"
      strokeWidth="1"
      strokeLinecap="round"
    />

    {/* Fluffy wool body & crown */}
    <path
      d="M14.2 34.2
         C10.5 33.8, 8.8 30.2, 10.6 27.1
         C7.6 25.6, 7.2 21.4, 9.8 19.1
         C8.7 15.6, 11.4 12.2, 15 12.4
         C16.4 9.1, 20.4 7.7, 23.6 9.3
         C26.7 7.8, 30.6 9.4, 31.6 12.6
         C35.1 12.6, 37.3 16.1, 35.8 19.3
         C38.1 21.7, 37.5 25.7, 34.5 27.2
         C36.2 30.3, 34.4 33.8, 30.8 34.2 Z"
      fill="#ffffff"
      stroke="#141414"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Soft lower wool shading */}
    <path
      d="M12.5 32.3 C16 33.7, 29 33.7, 32.5 32.3 C33.5 30.7, 33 29, 31.8 28.4 C28 30.8, 17 30.8, 13.2 28.4 C12 29, 11.5 30.7, 12.5 32.3 Z"
      fill="#e5e5e5"
    />

    {/* Decorative inner wool curls */}
    <path
      d="M15.8 14.3 C17.3 12.8, 20.1 12.8, 21.4 14.2"
      stroke="#141414"
      strokeWidth="1.1"
      strokeLinecap="round"
    />
    <path
      d="M24.2 14.1 C25.7 12.7, 28.5 12.9, 29.7 14.5"
      stroke="#141414"
      strokeWidth="1.1"
      strokeLinecap="round"
    />

    {/* Drooping sheep ears */}
    <path
      d="M14.3 20.5 C10.4 19.5, 9.2 22.8, 11.8 24.4 C13.2 25.1, 14.7 24.1, 15.2 22.8"
      fill="#f4f4f4"
      stroke="#141414"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M30.7 20.5 C34.6 19.5, 35.8 22.8, 33.2 24.4 C31.8 25.1, 30.3 24.1, 29.8 22.8"
      fill="#f4f4f4"
      stroke="#141414"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Sheep face */}
    <path
      d="M15.5 21.5
         C15.5 17.8, 18.6 16.4, 22.5 16.4
         C26.4 16.4, 29.5 17.8, 29.5 21.5
         C29.5 25.8, 26.6 29.6, 22.5 29.6
         C18.4 29.6, 15.5 25.8, 15.5 21.5 Z"
      fill="#ffffff"
      stroke="#141414"
      strokeWidth="1.45"
      strokeLinejoin="round"
    />

    {/* Forehead wool tuft */}
    <path
      d="M17.2 18.2 C18.5 16.3, 21.2 16.3, 22.5 17.7 C23.8 16.3, 26.5 16.3, 27.8 18.2 C26.4 19.3, 24.1 19.3, 22.5 18.5 C20.9 19.3, 18.6 19.3, 17.2 18.2 Z"
      fill="#ffffff"
      stroke="#141414"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />

    {/* Eyes */}
    <circle cx="19.3" cy="22.4" r="1.25" fill="#141414" />
    <circle cx="25.7" cy="22.4" r="1.25" fill="#141414" />
    <circle cx="19.7" cy="22.0" r="0.38" fill="#ffffff" />
    <circle cx="26.1" cy="22.0" r="0.38" fill="#ffffff" />

    {/* Snout / Y-nose */}
    <path
      d="M21 25.4 L22.5 26.7 L24 25.4 M22.5 26.7 L22.5 28.0"
      stroke="#141414"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Black Wolf piece modeled directly on Lichess's iconic cburnett Black Knight
 * (45x45 viewBox, crisp black silhouette with sharp white interior vector contours).
 */
export const WolfPieceSvg: React.FC<PieceProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 45 45"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Subtle drop shadow */}
    <ellipse cx="22.5" cy="40.3" rx="14" ry="2.2" fill="rgba(0,0,0,0.28)" />

    {/* Pedestal base */}
    <path
      d="M9.5 38.8 C9.5 36.2, 12.2 34.4, 15.2 34.1 L30.2 34.1 C33.2 34.4, 35.5 36.2, 35.5 38.8 Z"
      fill="#1b1b1b"
      stroke="#0a0a0a"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Wolf head, ears, snout & tufted neck silhouette (facing left like Lichess Knight) */}
    <path
      d="M14.8 34.1
         C15.5 30.2, 18.2 27.6, 20.6 25.4
         L17.4 25.8
         C14.8 26.0, 12.5 25.6, 10.6 24.4
         L9.6 23.0
         L12.6 21.8
         L9.0 21.3
         C8.4 20.1, 8.7 18.6, 10.1 17.8
         L15.4 15.2
         L17.8 11.4
         L17.5 6.8
         L22.2 10.2
         L25.4 9.5
         L28.6 6.2
         L29.6 11.6
         C33.4 14.3, 35.4 18.8, 35.0 24.2
         L32.8 25.3
         L34.4 27.6
         C33.4 30.5, 31.8 32.6, 30.2 34.1 Z"
      fill="#1b1b1b"
      stroke="#0a0a0a"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Signature cburnett white interior line details */}
    {/* Pedestal highlight line */}
    <path
      d="M12.2 36.6 L32.8 36.6"
      stroke="#ececec"
      strokeWidth="1.15"
      strokeLinecap="round"
    />

    {/* Inner ear highlights */}
    <path
      d="M19.0 11.3 L19.1 8.8 L21.1 10.5"
      stroke="#ececec"
      strokeWidth="1.05"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M26.5 11.2 L27.9 8.6 L28.4 11.6"
      stroke="#ececec"
      strokeWidth="1.05"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Fierce angled wolf eye */}
    <path
      d="M17.8 16.5 L21.4 15.6 L19.9 17.6 Z"
      fill="#ffffff"
    />

    {/* Snout ridge & nostril */}
    <path
      d="M10.4 19.2 L12.0 18.8"
      stroke="#ececec"
      strokeWidth="1.15"
      strokeLinecap="round"
    />
    {/* Jaw & fang line */}
    <path
      d="M12.6 22.0 L18.2 21.8 L20.4 20.5"
      stroke="#ececec"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14.2 22.1 L14.8 23.6 L15.7 22.0"
      fill="#ffffff"
    />

    {/* Back mane / ruff fur accent (signature cburnett knight dorsal line) */}
    <path
      d="M29.4 13.8 C32.0 16.5, 33.1 20.0, 32.4 23.8 M30.2 26.2 C29.8 28.6, 28.6 30.8, 27.0 32.6"
      stroke="#ececec"
      strokeWidth="1.15"
      strokeLinecap="round"
    />
    {/* Cheek ruff tuft */}
    <path
      d="M22.2 23.6 C24.0 23.2, 25.4 21.8, 26.2 20.2"
      stroke="#ececec"
      strokeWidth="1.05"
      strokeLinecap="round"
    />
  </svg>
);
