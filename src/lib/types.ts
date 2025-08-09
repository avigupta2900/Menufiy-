export type FitnessGoal = "weight_loss" | "muscle_gain" | "maintenance";

export type DietaryRestriction = 
  | "vegan" 
  | "vegetarian" 
  | "keto" 
  | "paleo" 
  | "gluten_free" 
  | "dairy_free" 
  | "halal" 
  | "kosher" 
  | "low_carb" 
  | "low_sodium";

export type Allergen = 
  | "nuts" 
  | "dairy" 
  | "eggs" 
  | "soy" 
  | "shellfish" 
  | "fish" 
  | "wheat" 
  | "sesame";

export type Cuisine = 
  | "american" 
  | "italian" 
  | "mexican" 
  | "asian" 
  | "indian" 
  | "mediterranean" 
  | "thai" 
  | "japanese" 
  | "chinese" 
  | "middle_eastern";

export type Recommendation = "recommended" | "caution" | "avoid";

export type AnalysisSource = "menu" | "paste" | "pdf";

export interface Profile {
  id: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface Preferences {
  id: string;
  profile_id: string;
  fitness_goal: FitnessGoal | null;
  dietary_restrictions: DietaryRestriction[];
  allergens: Allergen[];
  preferred_cuisines: Cuisine[];
  calories_per_meal: number;
  calories_per_day: number;
  email_notifications: boolean;
  weekly_reports: boolean;
  created_at: string;
  updated_at: string;
}

export interface SavedRestaurant {
  id: string;
  profile_id: string;
  restaurant_id: string;
  restaurant_name: string;
  cuisine: string | null;
  address: string | null;
  rating: number | null;
  price_range: string | null;
  match_percentage: number | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface SavedDish {
  id: string;
  profile_id: string;
  restaurant_id: string;
  dish_id: string;
  dish_name: string;
  restaurant_name: string;
  price: string | null;
  calories: number | null;
  recommendation: Recommendation | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface Analysis {
  id: string;
  profile_id: string;
  restaurant_id: string;
  source: AnalysisSource;
  input_hash: string;
  output_json: Record<string, unknown>;
  created_at: string;
}

export interface SearchHistory {
  id: string;
  profile_id: string;
  query: string;
  location: string | null;
  filters_json: Record<string, unknown>;
  results_count: number;
  created_at: string;
}

export interface NutritionCache {
  id: string;
  item_hash: string;
  fdc_id: string | null;
  nutrients_json: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

// API Response Types
export interface Restaurant {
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

export interface MenuDish {
  id: string;
  name: string;
  description: string;
  price: string;
  category: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  recommendation: Recommendation;
  aiNotes?: string;
  modifications?: string[];
}

export interface AIRecommendationRequest {
  userPreferences: {
    fitness_goal: FitnessGoal;
    dietary_restrictions: DietaryRestriction[];
    allergens: Allergen[];
    calories_per_meal: number;
  };
  menuItems: Array<{
    name: string;
    description: string;
    category: string;
  }>;
}

export interface AIRecommendationResponse {
  recommendations: Array<{
    item: string;
    recommendation: Recommendation;
    reasoning: string;
    modifications?: string[];
    nutritionScore?: number;
  }>;
}

// Database utility types
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Profile, 'id' | 'created_at' | 'updated_at'>>;
      };
      preferences: {
        Row: Preferences;
        Insert: Omit<Preferences, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Preferences, 'id' | 'profile_id' | 'created_at' | 'updated_at'>>;
      };
      saved_restaurants: {
        Row: SavedRestaurant;
        Insert: Omit<SavedRestaurant, 'id' | 'created_at'>;
        Update: Partial<Omit<SavedRestaurant, 'id' | 'profile_id' | 'created_at'>>;
      };
      saved_dishes: {
        Row: SavedDish;
        Insert: Omit<SavedDish, 'id' | 'created_at'>;
        Update: Partial<Omit<SavedDish, 'id' | 'profile_id' | 'created_at'>>;
      };
      analyses: {
        Row: Analysis;
        Insert: Omit<Analysis, 'id' | 'created_at'>;
        Update: Partial<Omit<Analysis, 'id' | 'profile_id' | 'created_at'>>;
      };
      search_history: {
        Row: SearchHistory;
        Insert: Omit<SearchHistory, 'id' | 'created_at'>;
        Update: Partial<Omit<SearchHistory, 'id' | 'profile_id' | 'created_at'>>;
      };
      cache_nutrition: {
        Row: NutritionCache;
        Insert: Omit<NutritionCache, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<NutritionCache, 'id' | 'created_at' | 'updated_at'>>;
      };
    };
  };
};
