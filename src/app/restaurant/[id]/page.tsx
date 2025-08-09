"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

interface MenuDish {
  id: string;
  name: string;
  description: string;
  price: string;
  category: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  recommendation: "recommended" | "caution" | "avoid";
  aiNotes?: string;
  modifications?: string[];
}

interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  address: string;
  rating: number;
  priceRange: string;
}

// Mock data - will be replaced with API calls
const mockRestaurant: Restaurant = {
  id: "1",
  name: "Green Garden Bistro",
  cuisine: "Mediterranean",
  address: "123 Main St, Downtown",
  rating: 4.5,
  priceRange: "$$"
};

const mockMenu: MenuDish[] = [
  {
    id: "1",
    name: "Grilled Salmon with Quinoa",
    description: "Fresh Atlantic salmon with herbed quinoa and roasted vegetables",
    price: "$24.99",
    category: "Main Courses",
    calories: 520,
    protein: 35,
    carbs: 28,
    fat: 18,
    recommendation: "recommended",
    aiNotes: "Excellent choice! High in protein and omega-3 fatty acids, perfect for your fitness goals.",
    modifications: ["Ask for extra vegetables", "Request sauce on the side"]
  },
  {
    id: "2",
    name: "Mediterranean Chicken Bowl",
    description: "Grilled chicken with hummus, feta, olives, and pita bread",
    price: "$18.99",
    category: "Main Courses", 
    calories: 680,
    protein: 42,
    carbs: 45,
    fat: 22,
    recommendation: "recommended",
    aiNotes: "Great protein source! Consider requesting extra vegetables for more fiber.",
    modifications: ["Extra vegetables", "Light on feta cheese"]
  },
  {
    id: "3",
    name: "Loaded Cheese Fries",
    description: "Crispy fries topped with cheddar, bacon, and sour cream",
    price: "$12.99",
    category: "Appetizers",
    calories: 890,
    protein: 18,
    carbs: 68,
    fat: 58,
    recommendation: "avoid",
    aiNotes: "High in calories and saturated fat. Consider sharing or choosing a lighter appetizer.",
    modifications: ["Share with table", "Request baked sweet potato fries instead"]
  },
  {
    id: "4",
    name: "Caesar Salad",
    description: "Romaine lettuce with parmesan, croutons, and caesar dressing",
    price: "$14.99",
    category: "Salads",
    calories: 420,
    protein: 12,
    carbs: 18,
    fat: 32,
    recommendation: "caution",
    aiNotes: "High in calories due to dressing. Consider dressing on the side.",
    modifications: ["Dressing on the side", "Add grilled chicken for protein"]
  }
];

export default function RestaurantPage() {
  const params = useParams();
  const restaurantId = params.id as string;
  
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menu, setMenu] = useState<MenuDish[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [recommendationFilter, setRecommendationFilter] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    // TODO: Fetch restaurant and menu data from API
    const loadData = async () => {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000)); // Mock delay
      setRestaurant(mockRestaurant);
      setMenu(mockMenu);
      setIsLoading(false);
    };
    loadData();
  }, [restaurantId]);

  const runAIAnalysis = async () => {
    setIsAnalyzing(true);
    // TODO: Call OpenAI API for menu analysis
    await new Promise(resolve => setTimeout(resolve, 2000)); // Mock delay
    setIsAnalyzing(false);
  };

  const filteredMenu = menu.filter(dish => {
    return (
      (!categoryFilter || dish.category === categoryFilter) &&
      (!recommendationFilter || dish.recommendation === recommendationFilter)
    );
  });

  const categories = [...new Set(menu.map(dish => dish.category))];
  
  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case "recommended": return "bg-green-100 text-green-800 border-green-200";
      case "caution": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "avoid": return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading restaurant menu...</p>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Restaurant not found</h1>
          <Link href="/search" className="text-green-600 hover:text-green-700">
            Back to search
          </Link>
        </div>
      </div>
    );
  }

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
        {/* Restaurant Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{restaurant.name}</h1>
              <div className="flex items-center space-x-4 text-gray-600">
                <span className="bg-gray-100 px-3 py-1 rounded">{restaurant.cuisine}</span>
                <span>{restaurant.priceRange}</span>
                <span className="flex items-center">⭐ {restaurant.rating}</span>
              </div>
              <p className="text-gray-600 mt-2">{restaurant.address}</p>
            </div>
            <div className="flex space-x-4">
              <button
                onClick={runAIAnalysis}
                disabled={isAnalyzing}
                className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {isAnalyzing ? "Analyzing..." : "Re-analyze Menu"}
              </button>
              <button className="bg-gray-100 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-200 transition-colors">
                Save Restaurant
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Filter Menu</h2>
              
              {/* Category Filter */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                >
                  <option value="">All Categories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              {/* Recommendation Filter */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  AI Recommendation
                </label>
                <select
                  value={recommendationFilter}
                  onChange={(e) => setRecommendationFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                >
                  <option value="">All Recommendations</option>
                  <option value="recommended">✅ Recommended</option>
                  <option value="caution">⚠️ Caution</option>
                  <option value="avoid">❌ Avoid</option>
                </select>
              </div>

              {/* Legend */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-gray-900 mb-3">Legend</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center">
                    <span className="mr-2">✅</span>
                    <span>Recommended for your goals</span>
                  </div>
                  <div className="flex items-center">
                    <span className="mr-2">⚠️</span>
                    <span>Consider with modifications</span>
                  </div>
                  <div className="flex items-center">
                    <span className="mr-2">❌</span>
                    <span>Best to avoid</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <div className="lg:col-span-3">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Menu Analysis ({filteredMenu.length} items)
              </h2>
            </div>

            <div className="space-y-6">
              {filteredMenu.map((dish) => (
                <div key={dish.id} className={`bg-white rounded-lg shadow-md border-l-4 ${
                  dish.recommendation === "recommended" ? "border-green-500" :
                  dish.recommendation === "caution" ? "border-yellow-500" : "border-red-500"
                }`}>
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-xl font-semibold text-gray-900">{dish.name}</h3>
                          <div className="flex items-center space-x-3">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getRecommendationColor(dish.recommendation)}`}>
                              {getRecommendationIcon(dish.recommendation)} {dish.recommendation.toUpperCase()}
                            </span>
                            <span className="text-lg font-bold text-gray-900">{dish.price}</span>
                          </div>
                        </div>
                        <p className="text-gray-600 mb-4">{dish.description}</p>
                      </div>
                    </div>

                    {/* Nutrition Info */}
                    {dish.calories && (
                      <div className="bg-gray-50 rounded-lg p-4 mb-4">
                        <h4 className="font-medium text-gray-900 mb-2">Nutrition (per serving)</h4>
                        <div className="grid grid-cols-4 gap-4 text-sm">
                          <div className="text-center">
                            <div className="font-semibold text-gray-900">{dish.calories}</div>
                            <div className="text-gray-600">Calories</div>
                          </div>
                          <div className="text-center">
                            <div className="font-semibold text-gray-900">{dish.protein}g</div>
                            <div className="text-gray-600">Protein</div>
                          </div>
                          <div className="text-center">
                            <div className="font-semibold text-gray-900">{dish.carbs}g</div>
                            <div className="text-gray-600">Carbs</div>
                          </div>
                          <div className="text-center">
                            <div className="font-semibold text-gray-900">{dish.fat}g</div>
                            <div className="text-gray-600">Fat</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* AI Notes */}
                    {dish.aiNotes && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                        <h4 className="font-medium text-blue-900 mb-2">🤖 AI Analysis</h4>
                        <p className="text-blue-800 text-sm">{dish.aiNotes}</p>
                      </div>
                    )}

                    {/* Modifications */}
                    {dish.modifications && dish.modifications.length > 0 && (
                      <div className="border-t pt-4">
                        <h4 className="font-medium text-gray-900 mb-2">💡 Suggested Modifications</h4>
                        <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                          {dish.modifications.map((mod, index) => (
                            <li key={index}>{mod}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex justify-between items-center mt-4 pt-4 border-t">
                      <button className="text-green-600 hover:text-green-700 font-medium">
                        ❤️ Save to Favorites
                      </button>
                      <div className="flex space-x-2">
                        <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm">
                          View Details
                        </button>
                        <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm">
                          Order Online
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredMenu.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">🍽️</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No menu items found</h3>
                <p className="text-gray-600">Try adjusting your filters.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
