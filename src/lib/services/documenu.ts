import axios from 'axios';
import type { MenuDish } from '@/lib/types';

interface DocumenuRestaurant {
  restaurant_id: string;
  restaurant_name: string;
  restaurant_phone?: string;
  restaurant_website?: string;
  hours?: string;
  price_range?: string;
  price_range_100?: number;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
    formatted?: string;
  };
  geo?: {
    lat?: number;
    lon?: number;
  };
  cuisines?: string[];
  menus?: DocumenuMenu[];
}

interface DocumenuMenu {
  menu_name: string;
  menu_sections: DocumenuSection[];
}

interface DocumenuSection {
  section_name: string;
  menu_items: DocumenuMenuItem[];
}

interface DocumenuMenuItem {
  menu_item_name: string;
  menu_item_description?: string;
  menu_item_price?: string;
  menu_item_pricing?: Array<{
    priceString?: string;
    price?: number;
    currency?: string;
  }>;
  menu_item_calories?: number;
}

interface DocumenuSearchResponse {
  data: DocumenuRestaurant[];
  total: number;
  page: number;
  size: number;
}

class DocumenuService {
  private apiKey: string;
  private baseURL = 'https://api.documenu.com/v2';

  constructor() {
    this.apiKey = process.env.DOCUMENU_API_KEY || '';
    if (!this.apiKey) {
      console.warn('Documenu API key not configured');
    }
  }

  private getHeaders() {
    return {
      'X-API-KEY': this.apiKey,
      'Content-Type': 'application/json',
    };
  }

  async searchRestaurantByName(name: string, location?: string): Promise<DocumenuRestaurant[]> {
    if (!this.apiKey) {
      console.warn('Documenu API key not configured, returning empty results');
      return [];
    }

    try {
      const params = new URLSearchParams({
        restaurant_name: name,
        ...(location && { 'location': location }),
        size: '5', // Limit results
      });

      const response = await axios.get<DocumenuSearchResponse>(
        `${this.baseURL}/restaurants/search/name?${params}`,
        { headers: this.getHeaders() }
      );

      return response.data?.data || [];
    } catch (error) {
      console.error('Documenu search error:', error);
      return [];
    }
  }

  async searchRestaurantByPhone(phone: string): Promise<DocumenuRestaurant[]> {
    if (!this.apiKey) {
      console.warn('Documenu API key not configured, returning empty results');
      return [];
    }

    try {
      const response = await axios.get<DocumenuSearchResponse>(
        `${this.baseURL}/restaurants/search/phone/${encodeURIComponent(phone)}`,
        { headers: this.getHeaders() }
      );

      return response.data?.data || [];
    } catch (error) {
      console.error('Documenu phone search error:', error);
      return [];
    }
  }

  async getRestaurantMenu(restaurantId: string): Promise<MenuDish[]> {
    if (!this.apiKey) {
      console.warn('Documenu API key not configured, returning empty menu');
      return [];
    }

    try {
      const response = await axios.get<DocumenuRestaurant>(
        `${this.baseURL}/restaurant/${restaurantId}`,
        { headers: this.getHeaders() }
      );

      const restaurant = response.data;
      if (!restaurant?.menus) {
        return [];
      }

      return this.transformMenuToStandardFormat(restaurant.menus);
    } catch (error) {
      console.error('Documenu menu retrieval error:', error);
      return [];
    }
  }

  async findMenuByRestaurantDetails(restaurantName: string, phone?: string, address?: string): Promise<MenuDish[]> {
    let restaurants: DocumenuRestaurant[] = [];

    // Try phone search first (most accurate)
    if (phone) {
      restaurants = await this.searchRestaurantByPhone(phone);
    }

    // Fallback to name search
    if (restaurants.length === 0) {
      restaurants = await this.searchRestaurantByName(restaurantName, address);
    }

    if (restaurants.length === 0) {
      return [];
    }

    // Use the first match and get its menu
    const restaurant = restaurants[0];
    if (restaurant.menus && restaurant.menus.length > 0) {
      return this.transformMenuToStandardFormat(restaurant.menus);
    }

    // If no menus in the search result, fetch full restaurant details
    if (restaurant.restaurant_id) {
      return this.getRestaurantMenu(restaurant.restaurant_id);
    }

    return [];
  }

  private transformMenuToStandardFormat(menus: DocumenuMenu[]): MenuDish[] {
    const dishes: MenuDish[] = [];

    menus.forEach((menu) => {
      menu.menu_sections?.forEach((section) => {
        section.menu_items?.forEach((item, index) => {
          const price = this.extractPrice(item);
          
          dishes.push({
            id: `${section.section_name}_${index}_${item.menu_item_name}`.replace(/\s+/g, '_'),
            name: item.menu_item_name,
            description: item.menu_item_description || '',
            price: price,
            category: section.section_name,
            calories: item.menu_item_calories,
            recommendation: 'recommended', // Will be overridden by AI analysis
            aiNotes: undefined,
            modifications: undefined
          });
        });
      });
    });

    return dishes;
  }

  private extractPrice(item: DocumenuMenuItem): string {
    // Try menu_item_price first
    if (item.menu_item_price) {
      return item.menu_item_price;
    }

    // Try menu_item_pricing array
    if (item.menu_item_pricing && item.menu_item_pricing.length > 0) {
      const pricing = item.menu_item_pricing[0];
      if (pricing.priceString) {
        return pricing.priceString;
      }
      if (pricing.price && pricing.currency) {
        return `${pricing.currency}${pricing.price.toFixed(2)}`;
      }
      if (pricing.price) {
        return `$${pricing.price.toFixed(2)}`;
      }
    }

    return 'Price not available';
  }

  // Helper method to get Documenu restaurant info by Foursquare place
  async getMenuByFoursquarePlace(placeName: string, phone?: string, address?: string): Promise<MenuDish[]> {
    return this.findMenuByRestaurantDetails(placeName, phone, address);
  }
}

export const documenuService = new DocumenuService();
export default documenuService;
