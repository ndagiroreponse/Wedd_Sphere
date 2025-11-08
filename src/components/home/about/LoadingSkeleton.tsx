import React, { JSX } from "react";

/**
 * Loading skeleton component for About Us page
 * @component
 * @returns {JSX.Element} Loading skeleton component
 */
export const LoadingSkeleton: React.FC = (): JSX.Element => {
  return (
    <div className="min-h-screen bg-white" aria-label="Loading content">
      {/* Hero Skeleton */}
      <div className="h-screen bg-gray-200 animate-pulse" />

      {/* About Section Skeleton */}
      <div className="py-16 lg:py-24 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="h-12 bg-gray-300 rounded-lg animate-pulse mb-12 mx-auto w-64" />
            <div className="space-y-4">
              <div className="h-6 bg-gray-300 rounded animate-pulse" />
              <div className="h-6 bg-gray-300 rounded animate-pulse w-5/6" />
              <div className="h-6 bg-gray-300 rounded animate-pulse w-4/6" />
              <div className="h-24 bg-gray-300 rounded-2xl animate-pulse mt-8" />
            </div>
          </div>
        </div>
      </div>

      {/* Mission & Vision Skeleton */}
      <div className="py-16 lg:py-24 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-12 bg-gray-300 rounded-lg animate-pulse mb-16 mx-auto w-80" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="bg-gray-100 p-8 rounded-2xl animate-pulse"
              >
                <div className="w-16 h-16 bg-gray-300 rounded-full mx-auto mb-6" />
                <div className="h-8 bg-gray-300 rounded mb-4 w-3/4 mx-auto" />
                <div className="h-4 bg-gray-300 rounded mb-2" />
                <div className="h-4 bg-gray-300 rounded w-5/6" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Core Values Skeleton */}
      <div className="py-16 lg:py-24 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-12 bg-gray-300 rounded-lg animate-pulse mb-16 mx-auto w-64" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="bg-white p-6 rounded-xl shadow-sm animate-pulse"
              >
                <div className="w-12 h-12 bg-gray-300 rounded-full mx-auto mb-4" />
                <div className="h-6 bg-gray-300 rounded mb-3 w-3/4 mx-auto" />
                <div className="h-4 bg-gray-300 rounded w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Impact Skeleton */}
      <div className="py-16 lg:py-24 bg-gray-300 animate-pulse">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-12 bg-gray-400 rounded-lg mb-16 mx-auto w-48" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="text-center">
                <div className="w-16 h-16 bg-gray-400 rounded-full mx-auto mb-4" />
                <div className="h-12 bg-gray-400 rounded mb-2 w-24 mx-auto" />
                <div className="h-6 bg-gray-400 rounded w-32 mx-auto" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Skeleton */}
      <div className="py-16 lg:py-24 bg-gray-800">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="h-12 bg-gray-600 rounded-lg animate-pulse mb-8" />
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <div className="h-14 bg-gray-600 rounded-full w-48 animate-pulse" />
              <div className="h-14 bg-gray-600 rounded-full w-48 animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
