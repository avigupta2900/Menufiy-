"use client";

import { useState } from "react";
import Link from "next/link";

interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  address: string;
  rating: number;
  priceRange: string;
  matchPercentage: number;
  distance: string;
  imageUrl?: string;
}

// Mock data - will be replaced with API calls
const mockRestaurants: Restaurant[] = [
  {
    id: "1",
    name: "Green Garden Bistro",
    cuisine: "Mediterranean",
    address: "123 Main St, Downtown",
    rating: 4.5,
    priceRange: "$$",
    matchPercentage: 95,
    distance: "0.3 mi"
  },
  {
    id: "2", 
    name: "Healthy Bowl Co",
    cuisine: "American",
    address: "456 Oak Ave, Midtown",
    rating: 4.2,
    priceRange: "$",
    matchPercentage: 88,
    distance: "0.7 mi"
  },
  {
    id: "3",
    name: "Spice Route",
    cuisine: "Indian",
    address: "789 Pine St, Downtown",
    rating: 4.7,
    priceRange: "$$",
    matchPercentage: 82,
    distance: "1.2 mi"
  }
];

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("");
  const [cuisineFilter, setCuisineFilter] = useState("");
  const [priceFilter, setPriceFilter] = useState("");
  const [minMatchPercentage, setMinMatchPercentage] = useState(0);
  const [restaurants, setRestaurants] = useState<Restaurant[]>(mockRestaurants);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async () => {
    setIsLoading(true);
    // TODO: Implement actual API call to Foursquare
    await new Promise(resolve => setTimeout(resolve, 1000)); // Mock delay
    setRestaurants(mockRestaurants);
    setIsLoading(false);
  };

  const filteredRestaurants = restaurants.filter(restaurant => {
    return (
      (!cuisineFilter || restaurant.cuisine.toLowerCase().includes(cuisineFilter.toLowerCase())) &&
      (!priceFilter || restaurant.priceRange === priceFilter) &&
      restaurant.matchPercentage >= minMatchPercentage
    );
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <Link href="/" className="flex items-center">
              <span className="text-2xl font-bold text-green-600">🍽️ Menu Mindful</span>
            </Link>
            <div className="hidden md:flex space-x-8">
              <Link href="/favorites" className="text-gray-600 hover:text-green-600 transition-colors">
                Favorites
              </Link>
              <Link href="/settings" className="text-gray-600 hover:text-green-600 transition-colors">
                Settings
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Find Restaurants Near You</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <input
              type="text"
              placeholder="Restaurant name or cuisine"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
            />
            <input
              type="text"
              placeholder="Location (address, city, zip)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
            />
          </div>
          
          <button
            onClick={handleSearch}
            disabled={isLoading}
            className="w-full md:w-auto bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors font-semibold disabled:opacity-50"
          >
            {isLoading ? "Searching..." : "Search Restaurants"}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Filters</h2>
              
              {/* Cuisine Filter */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cuisine Type
                </label>
                <select
                  value={cuisineFilter}
                  onChange={(e) => setCuisineFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                >
                  <option value="">All Cuisines</option>
                  <option value="american">American</option>
                  <option value="italian">Italian</option>
                  <option value="mexican">Mexican</option>
                  <option value="asian">Asian</option>
                  <option value="indian">Indian</option>
                  <option value="mediterranean">Mediterranean</option>
                  <option value="thai">Thai</option>
                </select>
              </div>

              {/* Price Filter */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price Range
                </label>
                <select
                  value={priceFilter}
                  onChange={(e) => setPriceFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                >
                  <option value="">Any Price</option>
                  <option value="$">$ (Under $15)</option>
                  <option value="$$">$$ ($15-30)</option>
                  <option value="$$$">$$$ ($30-50)</option>
                  <option value="$$$$">$$$$ ($50+)</option>
                </select>
              </div>

              {/* Match Percentage Filter */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum Match: {minMatchPercentage}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={minMatchPercentage}
                  onChange={(e) => setMinMatchPercentage(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>0%</span>
                  <span>100%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-3">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                {filteredRestaurants.length} restaurants found
              </h2>
              <select className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none">
                <option>Sort by Match %</option>
                <option>Sort by Distance</option>
                <option>Sort by Rating</option>
                <option>Sort by Price</option>
              </select>
            </div>

            <div className="space-y-6">
              {filteredRestaurants.map((restaurant) => (
                <div key={restaurant.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                  <div className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-xl font-semibold text-gray-900">{restaurant.name}</h3>
                          <div className="flex items-center space-x-2">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                              restaurant.matchPercentage >= 90 
                                ? "bg-green-100 text-green-800"
                                : restaurant.matchPercentage >= 80
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-red-100 text-red-800"
                            }`}>
                              {restaurant.matchPercentage}% match
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                          <span className="bg-gray-100 px-2 py-1 rounded">{restaurant.cuisine}</span>
                          <span>{restaurant.priceRange}</span>
                          <span className="flex items-center">
                            ⭐ {restaurant.rating}
                          </span>
                          <span>📍 {restaurant.distance}</span>
                        </div>
                        
                        <p className="text-gray-600 mb-4">{restaurant.address}</p>
                        
                        <Link
                          href={`/restaurant/${restaurant.id}`}
                          className="inline-flex items-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                        >
                          View Menu Analysis
                          <svg className="ml-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredRestaurants.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">🍽️</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No restaurants found</h3>
                <p className="text-gray-600">Try adjusting your search criteria or filters.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
