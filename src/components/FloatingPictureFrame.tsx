import React, { useState } from 'react';
import { Sparkles, Heart } from 'lucide-react';

interface FloatingPictureFrameProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'header';
  className?: string;
  onClick?: () => void;
  showBadge?: boolean;
  customImageUrl?: string;
  title?: string;
  subtitle?: string;
  plaqueText?: string;
  badgeText?: string;
}

export const FloatingPictureFrame: React.FC<FloatingPictureFrameProps> = ({
  size = 'md',
  className = '',
  onClick,
  showBadge = true,
  customImageUrl = '',
  title = 'Family Portrait',
  subtitle = 'Museum Glass Finish',
  plaqueText = 'The Paraclete Print',
  badgeText = 'Frames',
}) => {
  const [imageError, setImageError] = useState(false);

  // Dimension styles
  const sizeClasses = {
    sm: 'w-12 h-14',
    md: 'w-14 h-18 sm:w-16 sm:h-20',
    header: 'w-14 h-[68px] sm:w-16 sm:h-[78px]',
    lg: 'w-36 h-44 sm:w-44 sm:h-56',
    xl: 'w-52 h-64 sm:w-64 sm:h-80',
  }[size];

  const hasCustomImage = Boolean(customImageUrl && !imageError);
  const floatAnimClass = size === 'header' ? 'animate-float-gentle' : 'animate-float';

  return (
    <div 
      className={`relative inline-block select-none cursor-pointer group ${className}`}
      onClick={onClick}
      title="Personalized Picture Frames — Click to customize & order"
    >
      {/* Brass wall hanging ring / cord on top */}
      <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none z-20">
        <div className="w-3 h-3 rounded-full border-2 border-amber-500/80 bg-neutral-900 shadow-sm" />
        <div className="w-0.5 h-1 bg-amber-600" />
      </div>

      {/* Main Hovering Frame Container with up and down floating animation */}
      <div className={`${floatAnimClass} transition-all duration-300 ease-out group-hover:-translate-y-1.5 group-hover:scale-105 group-hover:rotate-1`}>
        {/* Outer Wooden Timber & Bevel Frame */}
        <div 
          className={`${sizeClasses} rounded-md bg-[#1a0e08] p-1 sm:p-1.5 shadow-xl border-2 sm:border-[3px] border-[#2b160a] ring-1 ring-amber-500/30 flex flex-col items-center justify-center relative overflow-hidden transition-shadow group-hover:shadow-[0_20px_40px_-12px_rgba(215,25,32,0.25)]`}
          style={{
            backgroundImage: 'radial-gradient(circle at 50% 0%, #3e1f10 0%, #150b06 100%)',
          }}
        >
          {/* Subtle gold inner accent lip */}
          <div className="absolute inset-1 border border-amber-500/40 rounded-sm pointer-events-none z-10" />

          {/* White archival picture matting */}
          <div className="w-full h-full bg-[#faf8f5] p-1 sm:p-1.5 rounded-xs shadow-inner flex flex-col items-center justify-center relative overflow-hidden">
            
            {/* The Photo / Artwork Inside */}
            <div className="relative w-full h-full rounded-xs overflow-hidden bg-gradient-to-tr from-amber-700 via-rose-600 to-indigo-950 flex flex-col justify-between p-1.5 sm:p-2 text-white shadow-sm">
              
              {/* If Admin uploaded a custom image, display it inside the frame */}
              {hasCustomImage ? (
                <img
                  src={customImageUrl}
                  alt={title}
                  className="absolute inset-0 w-full h-full object-cover"
                  onError={() => setImageError(true)}
                />
              ) : (
                /* Default artistic print presentation */
                <>
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-300/20 via-transparent to-black/60 pointer-events-none" />
                  
                  {/* Photo Subject Center */}
                  <div className="my-auto text-center relative z-10 space-y-0.5">
                    <div className="w-6 h-6 sm:w-10 sm:h-10 rounded-full bg-gradient-to-tr from-amber-400 to-rose-400 p-0.5 mx-auto shadow-md">
                      <div className="w-full h-full rounded-full bg-neutral-900 flex items-center justify-center text-[10px] sm:text-xs font-black text-amber-300">
                        ₦
                      </div>
                    </div>
                    <p className="text-[7px] sm:text-[10px] font-black uppercase tracking-tight text-white leading-tight drop-shadow-md line-clamp-1">
                      {title}
                    </p>
                    {subtitle && (
                      <p className="text-[6px] sm:text-[8px] text-amber-100 font-mono drop-shadow hidden sm:block line-clamp-1">
                        {subtitle}
                      </p>
                    )}
                  </div>
                </>
              )}

              {/* Top tag / heart overlay */}
              <div className="flex items-center justify-between text-[7px] sm:text-[9px] font-mono uppercase tracking-wider relative z-10 text-amber-200">
                <span className="flex items-center gap-0.5 font-bold drop-shadow">
                  <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-300" />
                  HD Frame
                </span>
                <Heart className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-rose-400 text-rose-400 drop-shadow" />
              </div>

              {/* Bottom Gold Plaque Representation */}
              {plaqueText && (
                <div className="relative z-10 bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 text-neutral-900 rounded-[2px] py-0.5 px-1 text-[5px] sm:text-[8px] font-mono font-bold text-center tracking-widest shadow uppercase border border-amber-400/80 truncate">
                  {plaqueText}
                </div>
              )}

              {/* Museum Glass Diagonal Glare Reflection */}
              <div className="absolute -top-12 -left-12 w-24 h-48 sm:w-36 sm:h-64 bg-gradient-to-r from-transparent via-white/30 to-transparent rotate-45 pointer-events-none transform group-hover:translate-x-12 transition-transform duration-700" />
            </div>
          </div>
        </div>

        {/* Floating Shadow beneath frame that scales as it hovers */}
        <div className="w-3/4 mx-auto h-2 bg-neutral-900/20 rounded-full blur-sm mt-1.5 transform group-hover:scale-75 group-hover:opacity-40 transition-all duration-300" />
      </div>

      {/* Floating badge if enabled */}
      {showBadge && size !== 'sm' && (
        <div className="absolute -bottom-1 -right-2 bg-[#D71920] text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-lg border border-white flex items-center gap-1 animate-pulse pointer-events-none">
          <span>{badgeText || 'Frames'}</span>
        </div>
      )}
    </div>
  );
};
