import React, { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';

interface WhatsAppFloatingButtonProps {
  whatsappNumber: string;
}

export const WhatsAppFloatingButton: React.FC<WhatsAppFloatingButtonProps> = ({
  whatsappNumber,
}) => {
  const [showTooltip, setShowTooltip] = useState(true);

  const defaultMessage = encodeURIComponent(
    'Hello The Paraclete Print Shop, I would like to make an enquiry about printing services and prices.'
  );

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
      {/* Tooltip prompt */}
      {showTooltip && (
        <div className="relative mb-2 bg-white text-neutral-900 border border-neutral-200 text-xs px-3.5 py-2 rounded-xl shadow-xl flex items-center gap-2 max-w-[220px] animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div>
            <p className="font-semibold text-neutral-900 leading-tight">Need printing help?</p>
            <p className="text-[11px] text-neutral-500">Chat with us on WhatsApp</p>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowTooltip(false);
            }}
            className="text-neutral-400 hover:text-neutral-600 p-0.5 rounded-full"
            aria-label="Dismiss chat prompt"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          {/* Arrow */}
          <div className="absolute -bottom-1.5 right-6 w-3 h-3 bg-white border-r border-b border-neutral-200 rotate-45" />
        </div>
      )}

      {/* WhatsApp Action Button */}
      <a
        href={`https://wa.me/${(whatsappNumber || '2349027771959').replace(/\D/g, '')}?text=${defaultMessage}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp with The Paraclete Print Shop"
        className="group flex items-center gap-2 px-4 py-3 bg-[#138A43] hover:bg-[#0f6e35] text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 active:scale-95"
      >
        <MessageCircle className="w-6 h-6 fill-white text-[#138A43] group-hover:scale-110 transition-transform" />
        <span className="hidden sm:inline-block font-semibold text-xs tracking-wide">
          Chat on WhatsApp
        </span>
      </a>
    </div>
  );
};
