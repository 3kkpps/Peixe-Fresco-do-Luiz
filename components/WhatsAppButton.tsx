import React from 'react';
import { WhatsAppIcon } from './icons/WhatsAppIcon';

interface WhatsAppButtonProps {
  phoneNumber: string;
  message: string;
}

export const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({ phoneNumber, message }) => {
  const whatsappUrl = `https://api.whatsapp.com/send?phone=${phoneNumber}&text=${encodeURIComponent(message)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group fixed bottom-6 left-6 bg-whatsapp-green text-white h-14 px-6 rounded-full shadow-lg flex items-center justify-center gap-3 z-50 transform transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-green-400/50 animate-fade-in-scale"
      aria-label="Entrar em contato pelo WhatsApp"
    >
      <WhatsAppIcon className="w-7 h-7" />
      <span className="font-bold text-base">
        Fale Conosco
      </span>
      <style>{`
        @keyframes fade-in-scale {
          from { opacity: 0; transform: scale(0.5); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in-scale { animation: fade-in-scale 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>
    </a>
  );
};
