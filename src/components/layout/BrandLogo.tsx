/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  className?: string;
  label?: string;
}

/**
 * Official Embarque Viagem horizontal vector brand mark.
 * Reproduces the compass rose, soaring airplane, golden flight trail,
 * editorial serif "Embarque Viagem" lockup, and golden underline arc
 * with transparent background and Retina-sharp vector rendering.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  className = 'h-10 sm:h-11 w-auto',
  label = 'Embarque Viagem',
}) => {
  const primaryFill = variant === 'dark' ? '#FAF8F3' : '#16283F';
  const goldFill = variant === 'dark' ? '#C9A24B' : '#B8923B';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 560 156"
      fill="none"
      role="img"
      aria-label={label}
      className={className}
    >
      {/* Compass Ring: Top Gold Arc + Lower Primary Arcs */}
      <path
        d="M36 74 A48 48 0 0 1 78 29 M88 29 A48 48 0 0 1 128 58"
        stroke={goldFill}
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <path
        d="M37 86 A48 48 0 0 0 47 104 M58 117 A48 48 0 0 0 77 125 M89 125 A48 48 0 0 0 131 86"
        stroke={primaryFill}
        strokeWidth="5.2"
        strokeLinecap="round"
      />

      {/* Cardinal Compass Needles (Faceted Gold & Primary) */}
      <polygon points="83,8 76,55 83,52" fill={goldFill} />
      <polygon points="83,8 90,55 83,52" fill={primaryFill} />

      <polygon points="83,146 76,102 83,105" fill={primaryFill} />
      <polygon points="83,146 90,102 83,105" fill={goldFill} />

      <polygon points="14,79 62,73 59,79" fill={goldFill} />
      <polygon points="14,79 62,86 59,79" fill={primaryFill} />

      {/* Minor NW Compass Pointer */}
      <polygon points="48,46 70,63 63,70" fill={primaryFill} />

      {/* Sweeping Golden Flight Trail */}
      <path
        d="M30 92 C12 108 16 124 40 120 C58 116 74 106 89 96 L83 91 C68 100 52 108 38 111 C22 114 20 104 30 92 Z"
        fill={goldFill}
      />

      {/* Soaring Airplane */}
      <path
        d="M126 57 C132 54 137 56 135 61 C132 68 120 77 105 86 L101 114 L92 119 L87 96 L68 107 L69 115 L63 118 L60 110 L52 106 L58 101 L66 100 L83 86 L58 75 L67 70 L96 74 C109 65 119 60 126 57 Z"
        fill={primaryFill}
      />

      {/* Editorial Serif Wordmark */}
      <text
        x="148"
        y="102"
        fontFamily="'Libre Caslon Display', Georgia, 'Times New Roman', serif"
        fontSize="68"
        letterSpacing="-1.6"
      >
        <tspan fill={primaryFill}>Embarque</tspan>
        <tspan dx="3" fill={goldFill}>
          Viagem
        </tspan>
      </text>

      {/* Graceful Golden Underline Arc */}
      <path
        d="M214 134 C290 114 374 110 456 127 C376 119 294 121 214 134 Z"
        fill={goldFill}
      />
    </svg>
  );
};
