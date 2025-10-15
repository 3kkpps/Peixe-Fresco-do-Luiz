import React, { useState } from 'react';
import type { Product } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { MinusIcon } from './icons/MinusIcon';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, quantity: number) => void;
}

const DESCRIPTION_PREVIEW_LENGTH = 120; // Chars to show before truncating

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  const [added, setAdded] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [isDescriptionExpanded, setDescriptionExpanded] = useState(false);

  const handleAddToCartClick = () => {
    onAddToCart(product, quantity);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      setQuantity(1); // Reset quantity after adding
    }, 1500);
  };

  const isDescriptionLong = product.description.length > DESCRIPTION_PREVIEW_LENGTH;

  return (
    <div className="bg-white rounded-lg shadow-elegant overflow-hidden transition-all duration-300 flex flex-col md:flex-row-reverse group">
      {/* Image Container: Top on mobile, right on desktop */}
      <div className="w-full h-48 md:w-2/5 md:h-auto flex-shrink-0">
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500 ease-in-out" 
        />
      </div>
      
      {/* Content Container */}
      <div className="w-full md:w-3/5 p-6 md:p-8 flex flex-col">
        <div className="flex-grow">
          <h3 className="text-3xl font-serif font-bold text-marine-blue">{product.name}</h3>
          <p className={`text-gray-700 mt-2 text-sm transition-all duration-300 ${!isDescriptionExpanded && isDescriptionLong ? 'line-clamp-3' : ''}`}>
            {product.description}
          </p>
           {isDescriptionLong && (
            <button 
              onClick={() => setDescriptionExpanded(!isDescriptionExpanded)} 
              className="text-marine-blue font-bold text-sm mt-1 hover:underline focus:outline-none"
              aria-expanded={isDescriptionExpanded}
            >
              {isDescriptionExpanded ? 'Ver menos' : 'Ver mais'}
            </button>
          )}
        </div>
        
        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          {/* Price Info */}
          <div>
            <p className="text-2xl font-bold text-text-dark font-sans">
              R$ {product.price.toFixed(2).replace('.', ',')}
            </p>
            <p className="text-sm text-gray-500">{product.weight}</p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Quantity Controls */}
            <div className="flex items-center bg-white border border-gray-200 rounded-lg">
              <button
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-l-lg transition-colors"
                aria-label="Diminuir quantidade"
              >
                <MinusIcon className="w-4 h-4" />
              </button>
              <span className="px-2 font-bold text-base text-text-dark w-8 text-center">{quantity}</span>
              <button
                onClick={() => setQuantity(q => q + 1)}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-r-lg transition-colors"
                aria-label="Aumentar quantidade"
              >
                <PlusIcon className="w-4 h-4" />
              </button>
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCartClick}
              disabled={added}
              className={`font-bold py-2 px-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-300
                ${added 
                  ? 'bg-green-500 text-white cursor-not-allowed' 
                  : 'bg-marine-blue text-white hover:bg-light-blue focus:ring-marine-blue/50'
                }`
              }
            >
              {added ? 'ADICIONADO ✔' : 'ADICIONAR'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};