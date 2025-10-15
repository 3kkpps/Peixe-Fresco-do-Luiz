import React from 'react';

export const ProductCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-lg shadow-elegant overflow-hidden animate-pulse flex flex-col md:flex-row min-h-[240px] md:min-h-[180px]">
      {/* Image Skeleton */}
      <div className="w-full h-48 md:w-1/3 bg-gray-200 flex-shrink-0"></div>
      
      {/* Content Skeleton */}
      <div className="w-full md:w-2/3 p-4 flex flex-col flex-grow">
        {/* Text Skeleton */}
        <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
        <div className="space-y-2 flex-grow">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
        </div>
        
        {/* Actions Skeleton */}
        <div className="mt-auto pt-4 flex items-end justify-between gap-4">
          <div>
            <div className="h-6 bg-gray-200 rounded w-24 mb-1"></div>
            <div className="h-4 bg-gray-200 rounded w-16"></div>
          </div>
          <div className="flex items-center gap-3">
              <div className="h-12 bg-gray-200 rounded-lg w-32"></div>
              <div className="h-12 bg-gray-200 rounded-lg w-32"></div>
          </div>
        </div>
      </div>
    </div>
  );
};