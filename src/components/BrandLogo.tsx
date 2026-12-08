import React, { useState } from 'react';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'compact' | 'light' | 'dark';
  customLogoUrl?: string;
  altText?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'full',
  customLogoUrl = '',
  altText = "The Paraclete Print Shop Int'l",
}) => {
  const [imageError, setImageError] = useState(false);

  // Dimensions
  const dimensions = {
    sm: { height: 36, width: 140, imgHeight: 'h-10 sm:h-12' },
    md: { height: 48, width: 180, imgHeight: 'h-14 sm:h-16' },
    lg: { height: 64, width: 240, imgHeight: 'h-16 sm:h-20' },
    xl: { height: 84, width: 310, imgHeight: 'h-20 sm:h-24' },
  }[size];

  // If custom logo image is provided and valid
  if (customLogoUrl && !imageError) {
    return (
      <div className={`inline-flex items-center select-none ${className}`}>
        <img
          src={customLogoUrl}
          alt={altText}
          className={`${dimensions.imgHeight} w-auto object-contain max-w-[220px] sm:max-w-[260px] rounded-xs`}
          onError={() => setImageError(true)}
        />
      </div>
    );
  }

  // Default Vector SVG Logo
  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <svg
        width={dimensions.width}
        height={dimensions.height}
        viewBox="0 0 280 88"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-auto max-h-full"
        aria-label={altText}
      >
        {/* Left red accent bar */}
        <rect x="0" y="24" width="4" height="40" fill="#D71920" rx="1" />
        
        {/* Right green accent bar */}
        <rect x="276" y="24" width="4" height="40" fill="#138A43" rx="1" />

        {/* LOGO ICON BOX (Red block with flying white dove) */}
        <rect
          x="18"
          y="6"
          width="50"
          height="48"
          rx="2"
          fill="#D71920"
        />

        {/* White Silhouette of Flying Dove (The Paraclete emblem) */}
        <g transform="translate(23, 11) scale(0.95)">
          <path
            d="M8 32 C12 28, 16 26, 21 27 C24 22, 29 17, 36 12 C35 15, 33 18, 30 21 C33 19, 36 18, 40 18 C37 21, 33 24, 29 27 C34 26, 38 26, 42 27 C36 30, 30 33, 24 33 C21 34, 18 36, 15 38 C13 36, 10 34, 8 32 Z"
            fill="white"
          />
          <path
            d="M21 27 C23 23, 26 19, 31 16 C30 18, 28 21, 26 24 C28 22, 31 20, 35 19 C31 22, 28 24, 25 27 C24 26.5, 22.5 26.8, 21 27 Z"
            fill="white"
          />
          {/* Beak & head details */}
          <circle cx="36" cy="13" r="2.2" fill="white" />
          <path d="M38 12.5 L42 13 L38 14.5 Z" fill="white" />
        </g>

        {/* GREEN OUTLINED BOX with "THE PARACLETE" */}
        <rect
          x="74"
          y="6"
          width="188"
          height="48"
          rx="2"
          fill="#FFFFFF"
          stroke="#138A43"
          strokeWidth="4"
        />

        {/* "THE PARACLETE" TEXT */}
        <text
          x="168"
          y="37"
          fontFamily="'Montserrat', 'Inter', -apple-system, sans-serif"
          fontWeight="900"
          fontSize="20"
          letterSpacing="0.04em"
          fill="#151515"
          textAnchor="middle"
        >
          THE PARACLETE
        </text>

        {/* "PRINT SHOP INT'L" TEXT UNDERNEATH */}
        <text
          x="149"
          y="74"
          fontFamily="'Montserrat', 'Inter', -apple-system, sans-serif"
          fontWeight="800"
          fontSize="15"
          letterSpacing="0.22em"
          fill="#151515"
          textAnchor="middle"
        >
          PRINT SHOP INT'L
        </text>
      </svg>
    </div>
  );
};
