"use client";

import { useState } from "react";
import Link from "next/link";

interface SavedDish {
  id: string;
  name: string;
  restaurantName: string;
  restaurantId: string;
  price: string;
  calories?: number;
  recommendation: "recommended" | "caution" | "avoid";
  savedAt: string;
}

interface SavedRestaurant {
  id: string;
  name: string;
  cuisine: string;
  address: string;
  rating: number;
  matchPercentage: number;
  savedAt: string;
}

interface SearchHistory {
  id: string;
  query: string;
  location: string;
  timestamp: string;
  resultsCount: number;
}

// Mock data
const mockSavedDishes: SavedDish[] = [
  {
    id: "1",
    name: "Grilled Salmon with Quinoa",
    restaurantName: "Green Garden Bistro",
    restaurantId: "1",
    price: "$24.99",
    calories: 520,
    recommendation: "recommended",
    savedAt: "2024-01-15"
  },
  {
    id: "2",
    name: "Mediterranean Chicken Bowl",
    restaurantName: "Green Garden Bistro", 
    restaurantId: "1",
    price: "$18.99",
    calories: 680,
    recommendation: "recommended",
    savedAt: "2024-01-14"
  }
];

const mockSavedRestaurants: SavedRestaurant[] = [
  {
    id: "1",
    name: "Green Garden Bistro",
    cuisine: "Mediterranean",
    address: "123 Main St, Downtown",
    rating: 4.5,
    matchPercentage: 95,
    savedAt: "2024-01-15"
  },
  {
    id: "2",
    name: "Healthy Bowl Co",
    cuisine: "American", 
    address: "456 Oak Ave, Midtown",
    rating: 4.2,
    matchPercentage: 88,
    savedAt: "2024-01-10"
  }
];

const mockSearchHistory: SearchHistory[] = [
  {
    id: "1",
    query: "Mediterranean restaurants",
    location: "Downtown",
    timestamp: "2024-01-15 14:30",
    resultsCount: 12
  },
  {
    id: "2", 
    query: "Healthy breakfast",
    location: "Midtown",
    timestamp: "2024-01-14 09:15",
    resultsCount: 8
  }
];

export default function FavoritesPage() {
  const [activeTab, setActiveTab] = useState<"dishes" | "restaurants" | "history">("dishes");
  const [savedDishes, setSavedDishes] = useState<SavedDish[]>(mockSavedDishes);
  const [savedRestaurants, setSavedRestaurants] = useState<SavedRestaurant[]>(mockSavedRestaurants);
  const [searchHistory, setSearchHistory] = useState<SearchHistory[]>(mockSearchHistory);

  const removeDish = (dishId: string) => {
    setSavedDishes(savedDishes.filter(dish => dish.id !== dishId));
  };

  const removeRestaurant = (restaurantId: string) => {
    setSavedRestaurants(savedRestaurants.filter(restaurant => restaurant.id !== restaurantId));
  };

  const clearHistory = () => {
    setSearchHistory([]);
  };

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case "recommended": return "bg-green-100 text-green-800";
      case "caution": return "bg-yellow-100 text-yellow-800";
      case "avoid": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getRecommendationIcon = (recommendation: string) => {
    switch (recommendation) {
      case "recommended": return "✅";
      case "caution": return "⚠️";
      case "avoid": return "❌";
      default: return "❓";
    }
  };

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
              <Link href="/search" className="text-gray-600 hover:text-green-600 transition-colors">
                Search
              </Link>
              <Link href="/settings" className="text-gray-600 hover:text-green-600 transition-colors">
                Settings
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Favorites & History</h1>
          <p className="text-gray-600">Manage your saved dishes, restaurants, and search history</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-8">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab("dishes")}
              className={`px-6 py-4 font-medium ${
                activeTab === "dishes"
                  ? "text-green-600 border-b-2 border-green-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Saved Dishes ({savedDishes.length})
            </button>
            <button
              onClick={() => setActiveTab("restaurants")}
              className={`px-6 py-4 font-medium ${
                activeTab === "restaurants"
                  ? "text-green-600 border-b-2 border-green-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Saved Restaurants ({savedRestaurants.length})
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`px-6 py-4 font-medium ${
                activeTab === "history"
                  ? "text-green-600 border-b-2 border-green-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Search History ({searchHistory.length})
            </button>
          </div>

          <div className="p-6">
            {/* Saved Dishes Tab */}
            {activeTab === "dishes" && (
              <div>
                {savedDishes.length > 0 ? (
                  <div className="space-y-4">
                    {savedDishes.map((dish) => (
                      <div key={dish.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h3 className="text-lg font-semibold text-gray-900">{dish.name}</h3>
                              <div className="flex items-center space-x-3">
                                <span className={`px-2 py-1 rounded text-sm font-medium ${getRecommendationColor(dish.recommendation)}`}>
                                  {getRecommendationIcon(dish.recommendation)} {dish.recommendation}
                                </span>
                                <span className="font-bold text-gray-900">{dish.price}</span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                              <Link 
                                href={`/restaurant/${dish.restaurantId}`}
                                className="text-green-600 hover:text-green-700 font-medium"
                              >
                                {dish.restaurantName}
                              </Link>
                              {dish.calories && <span>{dish.calories} calories</span>}
                              <span>Saved {dish.savedAt}</span>
                            </div>
                          </div>
                          <div className="flex space-x-2 ml-4">
                            <Link
                              href={`/restaurant/${dish.restaurantId}`}
                              className="px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors text-sm"
                            >
                              View Menu
                            </Link>
                            <button
                              onClick={() => removeDish(dish.id)}
                              className="px-3 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors text-sm"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-gray-400 text-6xl mb-4">🍽️</div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No saved dishes yet</h3>
                    <p className="text-gray-600 mb-4">Start exploring menus and save your favorite dishes!</p>
                    <Link
                      href="/search"
                      className="inline-flex items-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Find Restaurants
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Saved Restaurants Tab */}
            {activeTab === "restaurants" && (
              <div>
                {savedRestaurants.length > 0 ? (
                  <div className="space-y-4">
                    {savedRestaurants.map((restaurant) => (
                      <div key={restaurant.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h3 className="text-lg font-semibold text-gray-900">{restaurant.name}</h3>
                              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                                {restaurant.matchPercentage}% match
                              </span>
                            </div>
                            <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                              <span className="bg-gray-100 px-2 py-1 rounded">{restaurant.cuisine}</span>
                              <span className="flex items-center">⭐ {restaurant.rating}</span>
                              <span>Saved {restaurant.savedAt}</span>
                            </div>
                            <p className="text-gray-600">{restaurant.address}</p>
                          </div>
                          <div className="flex space-x-2 ml-4">
                            <Link
                              href={`/restaurant/${restaurant.id}`}
                              className="px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors text-sm"
                            >
                              View Menu
                            </Link>
                            <button
                              onClick={() => removeRestaurant(restaurant.id)}
                              className="px-3 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors text-sm"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-gray-400 text-6xl mb-4">🏪</div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No saved restaurants yet</h3>
                    <p className="text-gray-600 mb-4">Save restaurants you love for quick access!</p>
                    <Link
                      href="/search"
                      className="inline-flex items-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Find Restaurants
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Search History Tab */}
            {activeTab === "history" && (
              <div>
                {searchHistory.length > 0 ? (
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">Recent Searches</h3>
                      <button
                        onClick={clearHistory}
                        className="px-3 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors text-sm"
                      >
                        Clear All
                      </button>
                    </div>
                    <div className="space-y-3">
                      {searchHistory.map((search) => (
                        <div key={search.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-center">
                            <div>
                              <h4 className="font-medium text-gray-900">&ldquo;{search.query}&rdquo;</h4>
                              <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                                <span>📍 {search.location}</span>
                                <span>{search.resultsCount} results</span>
                                <span>{search.timestamp}</span>
                              </div>
                            </div>
                            <button className="px-3 py-2 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors text-sm">
                              Search Again
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-gray-400 text-6xl mb-4">🔍</div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No search history</h3>
                    <p className="text-gray-600 mb-4">Your searches will appear here for easy access.</p>
                    <Link
                      href="/search"
                      className="inline-flex items-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Start Searching
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
