import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import type { Restaurant } from '@/lib/types'
import { foursquareService } from '@/lib/services/foursquare'
import { configService } from '@/lib/config'

// Enhanced restaurant search with Foursquare integration and fallback
async function searchRestaurants(location: string, query?: string, options: {
  limit?: number;
  radius?: number;
  categories?: string;
  minRating?: number;
} = {}): Promise<Restaurant[]> {
  // Try Foursquare API first if configured
  if (configService.isServiceConfigured('foursquare')) {
    try {
      const restaurants = await foursquareService.searchPlaces(
        query || 'restaurant', 
        location, 
        {
          limit: options.limit || 20,
          radius: options.radius || 5000,
          categories: '13065', // Foursquare restaurant category ID
          minRating: options.minRating
        }
      );
      
      if (restaurants.length > 0) {
        console.log(`Found ${restaurants.length} restaurants via Foursquare API`);
        return restaurants;
      }
    } catch (error) {
      console.error('Foursquare API failed, falling back to mock data:', error);
    }
  }

  // Fallback to mock data
  console.log('Using mock restaurant data');
  return getMockRestaurants(location, query);
}

function getMockRestaurants(location: string, query?: string): Restaurant[] {
  const mockRestaurants: Restaurant[] = [
    {
      id: "mock_1",
      name: "Green Garden Bistro",
      cuisine: "Mediterranean",
      address: "123 Main St, " + location,
      rating: 4.5,
      priceRange: "$$",
      matchPercentage: 95,
      distance: "0.3 mi"
    },
    {
      id: "mock_2",
      name: "Healthy Bowl Co",
      cuisine: "American",
      address: "456 Oak Ave, " + location,
      rating: 4.2,
      priceRange: "$",
      matchPercentage: 88,
      distance: "0.7 mi"
    },
    {
      id: "mock_3",
      name: "Spice Route",
      cuisine: "Indian",
      address: "789 Pine St, " + location,
      rating: 4.7,
      priceRange: "$$",
      matchPercentage: 82,
      distance: "1.2 mi"
    },
    {
      id: "mock_4",
      name: "Fresh Sushi Bar",
      cuisine: "Japanese",
      address: "321 Oak Street, " + location,
      rating: 4.6,
      priceRange: "$$$",
      matchPercentage: 78,
      distance: "0.9 mi"
    },
    {
      id: "mock_5",
      name: "Casa Miguel",
      cuisine: "Mexican",
      address: "654 Elm Ave, " + location,
      rating: 4.3,
      priceRange: "$",
      matchPercentage: 85,
      distance: "1.1 mi"
    }
  ];

  // Filter by query if provided
  if (query) {
    return mockRestaurants.filter(restaurant => 
      restaurant.name.toLowerCase().includes(query.toLowerCase()) ||
      restaurant.cuisine.toLowerCase().includes(query.toLowerCase())
    );
  }

  return mockRestaurants;
}

function calculateMatchPercentage(restaurant: Restaurant, userPreferences: Record<string, unknown> | null): number {
  // TODO: Implement sophisticated matching algorithm based on:
  // - Cuisine preferences
  // - Dietary restrictions
  // - Previous ratings
  // - Distance factor
  
  // For now, return mock match percentage
  let baseScore = 70
  
  if (userPreferences && 
      'preferred_cuisines' in userPreferences && 
      Array.isArray(userPreferences.preferred_cuisines) &&
      userPreferences.preferred_cuisines.includes(restaurant.cuisine.toLowerCase())) {
    baseScore += 20
  }
  
  if (restaurant.rating >= 4.5) {
    baseScore += 10
  }
  
  return Math.min(baseScore, 100)
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const location = searchParams.get('location')
    const query = searchParams.get('query')
    const cuisine = searchParams.get('cuisine')
    const priceRange = searchParams.get('price')
    
    if (!location) {
      return NextResponse.json(
        { error: 'Location parameter is required' },
        { status: 400 }
      )
    }

    const supabase = await createClient()
    
    // Get current user for personalization
    const { data: { user } } = await supabase.auth.getUser()
    
    let userPreferences = null
    if (user) {
      const { data: preferences } = await supabase
        .from('preferences')
        .select('*')
        .eq('profile_id', user.id)
        .single()
      
      userPreferences = preferences
    }

    // Search restaurants using Foursquare API with fallback
    let restaurants = await searchRestaurants(location, query || undefined, {
      limit: 20,
      radius: 10000 // 10km radius
    })

    // Apply filters
    if (cuisine) {
      restaurants = restaurants.filter(r => 
        r.cuisine.toLowerCase() === cuisine.toLowerCase()
      )
    }

    if (priceRange) {
      restaurants = restaurants.filter(r => r.priceRange === priceRange)
    }

    // Calculate match percentages based on user preferences
    if (userPreferences) {
      restaurants = restaurants.map(restaurant => ({
        ...restaurant,
        matchPercentage: calculateMatchPercentage(restaurant, userPreferences)
      }))
    }

    // Sort by match percentage (highest first)
    restaurants.sort((a, b) => b.matchPercentage - a.matchPercentage)

    // Save search to history if user is logged in
    if (user) {
      await supabase
        .from('search_history')
        .insert({
          profile_id: user.id,
          query: query || '',
          location,
          filters_json: { cuisine, priceRange },
          results_count: restaurants.length
        })
    }

    return NextResponse.json({
      restaurants,
      total: restaurants.length,
      location,
      filters: { query, cuisine, priceRange }
    })

  } catch (error) {
    console.error('Restaurant search error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
