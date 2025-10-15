import React from 'react';

interface ProductFiltersProps {
  categories: string[];
  activeCategory: string;
  setActiveCategory: (category: string) => void;
}

export const ProductFilters: React.FC<ProductFiltersProps> = ({ categories, activeCategory, setActiveCategory }) => {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {categories.map(category => (
        <button
          key={category}
          onClick={() => setActiveCategory(category)}
          className={`px-4 py-2 rounded-full font-bold text-sm transition-colors duration-200
            ${activeCategory === category 
              ? 'bg-marine-blue text-white shadow-md' 
              : 'bg-white text-marine-blue hover:bg-gray-100'
            }`
          }
        >
          {category}
        </button>
      ))}
    </div>
  );
};