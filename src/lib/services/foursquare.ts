import axios from 'axios';
import type { Restaurant } from '@/lib/types';

interface FoursquarePlace {
  fsq_id: string;
  name: string;
  location: {
    address?: string;
    locality?: string;
    region?: string;
    country?: string;
    formatted_address?: string;
  };
  categories: Array<{
    id: number;
    name: string;
    short_name: string;
  }>;
  rating?: number;
  price?: number;
  distance?: number;
  photos?: Array<{
    prefix: string;
    suffix: string;
    width: number;
    height: number;
  }>;
}

interface FoursquareSearchResponse {
  results: FoursquarePlace[];
  context: {
    geo_bounds: {
      circle: {
        center: {
          latitude: number;
          longitude: number;
        };
        radius: number;
      };
    };
  };
}

class FoursquareService {
  private apiKey: string;
  private baseURL = 'https://api.foursquare.com/v3';

  constructor() {
    this.apiKey = process.env.FOURSQUARE_API_KEY || '';
    if (!this.apiKey) {
      console.warn('Foursquare API key not configured');
    }
  }

  private getHeaders() {
    return {
      'Authorization': this.apiKey,
      'Accept': 'application/json',
    };
  }

  async searchPlaces(
    query: string, 
    location: string, 
    options: {
      limit?: number;
      radius?: number; // in meters
      categories?: string; // comma-separated category IDs
      minRating?: number;
    } = {}
  ): Promise<Restaurant[]> {
    if (!this.apiKey) {
      throw new Error('Foursquare API key not configured');
    }

    try {
      const params = new URLSearchParams({
        query: query || 'restaurant',
        near: location,
        limit: (options.limit || 20).toString(),
        radius: (options.radius || 5000).toString(), // 5km default
        fields: 'fsq_id,name,location,categories,rating,price,distance,photos',
        ...options.categories && { categories: options.categories }
      });

      const response = await axios.get<FoursquareSearchResponse>(
        `${this.baseURL}/places/search?${params}`,
        { headers: this.getHeaders() }
      );

      return this.transformToRestaurants(response.data.results);
    } catch (error) {
      console.error('Foursquare API error:', error);
      // Return empty array instead of throwing to allow fallback to mock data
      return [];
    }
  }

  async getPlaceDetails(placeId: string): Promise<FoursquarePlace | null> {
    if (!this.apiKey) {
      throw new Error('Foursquare API key not configured');
    }

    try {
      const response = await axios.get<FoursquarePlace>(
        `${this.baseURL}/places/${placeId}`,
        { 
          headers: this.getHeaders(),
          params: {
            fields: 'fsq_id,name,location,categories,rating,price,distance,photos,hours,website,tel'
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Foursquare place details error:', error);
      return null;
    }
  }

  private transformToRestaurants(places: FoursquarePlace[]): Restaurant[] {
    return places.map((place) => {
      const primaryCategory = place.categories?.[0];
      const cuisine = primaryCategory?.name || 'Restaurant';
      
      // Convert Foursquare price (1-4) to our price range format
      const priceRange = this.convertPrice(place.price);
      
      // Format address
      const address = place.location.formatted_address || 
                     [place.location.address, place.location.locality, place.location.region]
                       .filter(Boolean)
                       .join(', ') || 
                     'Address unavailable';

      // Get image URL if available
      const imageUrl = place.photos?.[0] 
        ? `${place.photos[0].prefix}300x200${place.photos[0].suffix}`
        : undefined;

      return {
        id: place.fsq_id,
        name: place.name,
        cuisine: this.categorizeCuisine(cuisine),
        address,
        rating: place.rating || 0,
        priceRange,
        matchPercentage: 0, // Will be calculated separately based on user preferences
        distance: place.distance ? `${(place.distance / 1000).toFixed(1)} km` : 'Unknown',
        imageUrl
      };
    });
  }

  private convertPrice(price?: number): string {
    if (!price) return '$';
    switch (price) {
      case 1: return '$';
      case 2: return '$$';
      case 3: return '$$$';
      case 4: return '$$$$';
      default: return '$';
    }
  }

  private categorizeCuisine(categoryName: string): string {
    const name = categoryName.toLowerCase();
    
    // Map Foursquare categories to our standardized cuisine types
    if (name.includes('mediterranean')) return 'Mediterranean';
    if (name.includes('italian')) return 'Italian';
    if (name.includes('mexican') || name.includes('latin')) return 'Mexican';
    if (name.includes('chinese')) return 'Chinese';
    if (name.includes('japanese') || name.includes('sushi')) return 'Japanese';
    if (name.includes('thai')) return 'Thai';
    if (name.includes('indian')) return 'Indian';
    if (name.includes('middle eastern') || name.includes('lebanese') || name.includes('persian')) return 'Middle Eastern';
    if (name.includes('american') || name.includes('burger') || name.includes('bbq')) return 'American';
    if (name.includes('asian')) return 'Asian';
    
    // Default fallback
    return categoryName;
  }

  // Get restaurant categories for filtering
  static getRestaurantCategories(): string {
    // Foursquare category IDs for restaurants
    return [
      '13065', // Food & Dining
      '13003', // Bar
      '13032', // Brewery
      '13033', // Cocktail Bar
      '13034', // Coffee Shop
      '13065', // Restaurant
    ].join(',');
  }
}

export const foursquareService = new FoursquareService();
export default foursquareService;
