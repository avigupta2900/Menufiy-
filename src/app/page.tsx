import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <span className="text-2xl font-bold text-green-600">🍽️ Menu Mindful</span>
            </div>
            <div className="hidden md:flex space-x-8">
              <Link href="/search" className="text-gray-600 hover:text-green-600 transition-colors">
                Find Restaurants
              </Link>
              <Link href="/favorites" className="text-gray-600 hover:text-green-600 transition-colors">
                Favorites
              </Link>
              <Link href="/settings" className="text-gray-600 hover:text-green-600 transition-colors">
                Settings
              </Link>
            </div>
            <div className="flex space-x-4">
              <Link
                href="/onboarding"
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Make Informed Food Choices with
            <span className="text-green-600 block">AI-Powered Recommendations</span>
          </h1>
          <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
            Get personalized menu recommendations based on your dietary restrictions and fitness goals. 
            Our AI analyzes restaurant menus to help you eat smarter, not harder.
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-12">
            <div className="flex flex-col sm:flex-row gap-4">
              <input
                type="text"
                placeholder="Find restaurants near you..."
                className="flex-1 px-6 py-4 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
              <button className="bg-green-600 text-white px-8 py-4 rounded-lg hover:bg-green-700 transition-colors font-semibold">
                Search
              </button>
            </div>
          </div>

          {/* Quick Menu Upload */}
          <div className="bg-white rounded-xl shadow-lg p-8 mb-16 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Quick Menu Analysis
            </h2>
            <p className="text-gray-600 mb-6">
              Have a menu you want analyzed? Paste it here or upload a file for instant AI recommendations.
            </p>
            <div className="space-y-4">
              <textarea
                placeholder="Paste your menu here..."
                className="w-full h-32 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none resize-none"
              />
              <div className="flex flex-col sm:flex-row gap-4">
                <button className="flex-1 bg-gray-100 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-200 transition-colors">
                  Upload PDF/Image
                </button>
                <button className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors">
                  Analyze Menu
                </button>
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="text-center">
            <Link
              href="/onboarding"
              className="inline-flex items-center bg-green-600 text-white px-8 py-4 rounded-lg hover:bg-green-700 transition-colors text-lg font-semibold"
            >
              Get Started with Your Preferences
              <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Features Section */}
        <div className="mt-24 grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🎯</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Personalized Recommendations</h3>
            <p className="text-gray-600">
              Get meal suggestions tailored to your fitness goals, dietary restrictions, and preferences.
            </p>
          </div>
          <div className="text-center">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🤖</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">AI-Powered Analysis</h3>
            <p className="text-gray-600">
              Our AI analyzes nutritional content and suggests modifications for optimal health outcomes.
            </p>
          </div>
          <div className="text-center">
            <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📍</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Local Restaurant Search</h3>
            <p className="text-gray-600">
              Find nearby restaurants and get menu analysis with match percentages for your goals.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}