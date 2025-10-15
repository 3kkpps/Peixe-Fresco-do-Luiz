import React from 'react';
import { ShoppingCartIcon } from './icons/ShoppingCartIcon';

interface CartButtonProps {
  itemCount: number;
  onClick: () => void;
}

export const CartButton: React.FC<CartButtonProps> = ({ itemCount, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 bg-accent-primary text-white w-16 h-16 md:w-20 md:h-20 rounded-full shadow-lg flex items-center justify-center z-50 transform transition-transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-red-400/50 animate-fade-in-scale"
      aria-label={`Ver carrinho com ${itemCount} itens`}
    >
      <ShoppingCartIcon className="w-8 h-8 md:w-10 md:h-10" />
      {itemCount > 0 && (
        <span className="absolute -top-1 -right-1 bg-urgent-red text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center border-2 border-white">
          {itemCount}
        </span>
      )}
      <style>{`
        @keyframes fade-in-scale {
          from { opacity: 0; transform: scale(0.5); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in-scale { animation: fade-in-scale 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>
    </button>
  );
};
