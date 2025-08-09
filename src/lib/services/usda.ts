import axios from 'axios';
import crypto from 'crypto-js';

interface USDAFoodSearchResult {
  totalHits: number;
  currentPage: number;
  totalPages: number;
  foods: USDAFood[];
}

interface USDAFood {
  fdcId: number;
  description: string;
  scientificName?: string;
  commonNames?: string;
  additionalDescriptions?: string;
  dataType: string;
  foodCategory?: string;
  publishedDate?: string;
  brandOwner?: string;
  ingredients?: string;
  servingSize?: number;
  servingSizeUnit?: string;
  householdServingFullText?: string;
  foodNutrients?: USDANutrient[];
}

interface USDANutrient {
  nutrientId: number;
  nutrientName: string;
  nutrientNumber: string;
  unitName: string;
  value: number;
  rank?: number;
  indentLevel?: number;
  foodNutrientDerivationId?: number;
  foodNutrientDerivationCode?: string;
  foodNutrientDerivationDescription?: string;
  foodNutrientSourceId?: number;
  foodNutrientSourceCode?: string;
  foodNutrientSourceDescription?: string;
}

interface NutritionData {
  fdcId: number;
  description: string;
  calories?: number;
  protein?: number; // grams
  carbs?: number; // grams  
  fat?: number; // grams
  fiber?: number; // grams
  sugar?: number; // grams
  sodium?: number; // mg
  cholesterol?: number; // mg
  servingSize?: number;
  servingSizeUnit?: string;
  confidence: number; // 0-1, how well the search matched
}

class USDAService {
  private apiKey: string;
  private baseURL = 'https://api.nal.usda.gov/fdc/v1';

  constructor() {
    this.apiKey = process.env.USDA_API_KEY || '';
    if (!this.apiKey) {
      console.warn('USDA API key not configured');
    }
  }

  private getItemHash(itemName: string): string {
    return crypto.SHA256(itemName.toLowerCase().trim()).toString();
  }

  async searchFood(query: string, pageSize: number = 5): Promise<USDAFood[]> {
    if (!this.apiKey) {
      console.warn('USDA API key not configured, returning empty results');
      return [];
    }

    try {
      const response = await axios.post<USDAFoodSearchResult>(
        `${this.baseURL}/foods/search`,
        {
          query: this.cleanFoodQuery(query),
          dataType: ['Foundation', 'SR Legacy', 'Survey (FNDDS)', 'Branded'],
          pageSize,
          pageNumber: 1,
          sortBy: 'dataType.keyword',
          sortOrder: 'asc'
        },
        {
          params: { api_key: this.apiKey },
          headers: { 'Content-Type': 'application/json' }
        }
      );

      return response.data?.foods || [];
    } catch (error) {
      console.error('USDA search error:', error);
      return [];
    }
  }

  async getFoodDetails(fdcId: number): Promise<USDAFood | null> {
    if (!this.apiKey) {
      console.warn('USDA API key not configured, returning null');
      return null;
    }

    try {
      const response = await axios.get<USDAFood>(
        `${this.baseURL}/food/${fdcId}`,
        {
          params: { 
            api_key: this.apiKey,
            nutrients: '203,204,205,208,269,291,307,601' // Protein, Fat, Carbs, Calories, Sugar, Fiber, Sodium, Cholesterol
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('USDA food details error:', error);
      return null;
    }
  }

  async getNutritionData(itemName: string, description?: string): Promise<NutritionData | null> {
    const searchTerm = description ? `${itemName} ${description}` : itemName;
    const foods = await this.searchFood(searchTerm, 3);

    if (foods.length === 0) {
      return null;
    }

    // Find the best match
    const bestMatch = this.findBestMatch(foods, itemName, description);
    if (!bestMatch) {
      return null;
    }

    return this.extractNutritionData(bestMatch, itemName);
  }

  private findBestMatch(foods: USDAFood[], itemName: string, description?: string): USDAFood | null {
    if (foods.length === 0) return null;

    const searchTerms = [
      itemName.toLowerCase(),
      ...(description ? description.toLowerCase().split(' ') : [])
    ];

    let bestMatch = foods[0];
    let bestScore = 0;

    for (const food of foods) {
      const score = this.calculateMatchScore(food, searchTerms);
      if (score > bestScore) {
        bestScore = score;
        bestMatch = food;
      }
    }

    return bestScore > 0.3 ? bestMatch : foods[0]; // Fallback to first result if no good match
  }

  private calculateMatchScore(food: USDAFood, searchTerms: string[]): number {
    const description = food.description.toLowerCase();
    const brandOwner = food.brandOwner?.toLowerCase() || '';
    const ingredients = food.ingredients?.toLowerCase() || '';
    
    let score = 0;
    const totalTerms = searchTerms.length;

    for (const term of searchTerms) {
      if (description.includes(term)) score += 1;
      if (brandOwner.includes(term)) score += 0.5;
      if (ingredients.includes(term)) score += 0.3;
    }

    return totalTerms > 0 ? score / totalTerms : 0;
  }

  private extractNutritionData(food: USDAFood, _originalName: string): NutritionData {
    const nutrients = food.foodNutrients || [];
    
    const nutritionData: NutritionData = {
      fdcId: food.fdcId,
      description: food.description,
      servingSize: food.servingSize,
      servingSizeUnit: food.servingSizeUnit,
      confidence: 0.8 // Default confidence
    };

    // Extract key nutrients by their nutrient IDs
    for (const nutrient of nutrients) {
      switch (nutrient.nutrientId) {
        case 1008: // Energy (calories)
        case 2048: // Energy (kcal)
          nutritionData.calories = Math.round(nutrient.value);
          break;
        case 1003: // Protein
          nutritionData.protein = Math.round(nutrient.value * 100) / 100;
          break;
        case 1005: // Carbohydrate
        case 1050: // Carbohydrate, by difference
          nutritionData.carbs = Math.round(nutrient.value * 100) / 100;
          break;
        case 1004: // Total lipid (fat)
          nutritionData.fat = Math.round(nutrient.value * 100) / 100;
          break;
        case 1079: // Fiber, total dietary
          nutritionData.fiber = Math.round(nutrient.value * 100) / 100;
          break;
        case 2000: // Sugars, total
          nutritionData.sugar = Math.round(nutrient.value * 100) / 100;
          break;
        case 1093: // Sodium, Na
          nutritionData.sodium = Math.round(nutrient.value);
          break;
        case 1253: // Cholesterol
          nutritionData.cholesterol = Math.round(nutrient.value);
          break;
      }
    }

    return nutritionData;
  }

  private cleanFoodQuery(query: string): string {
    // Remove common restaurant terms and clean up the query
    return query
      .toLowerCase()
      .replace(/\b(grilled|fried|baked|roasted|sauteed|steamed|fresh|organic|house|signature|chef's|special)\b/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Cache methods for efficiency
  getCacheKey(itemName: string): string {
    return this.getItemHash(itemName);
  }

  // Batch search for multiple items
  async batchNutritionLookup(items: Array<{ name: string; description?: string }>): Promise<Map<string, NutritionData | null>> {
    const results = new Map<string, NutritionData | null>();
    
    // Process in batches to avoid rate limiting
    const batchSize = 5;
    for (let i = 0; i < items.length; i += batchSize) {
      const batch = items.slice(i, i + batchSize);
      
      const batchPromises = batch.map(async (item) => {
        const data = await this.getNutritionData(item.name, item.description);
        return { key: item.name, data };
      });

      const batchResults = await Promise.allSettled(batchPromises);
      
      batchResults.forEach((result) => {
        if (result.status === 'fulfilled') {
          results.set(result.value.key, result.value.data);
        }
      });

      // Small delay between batches to be respectful to the API
      if (i + batchSize < items.length) {
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    }

    return results;
  }
}

export const usdaService = new USDAService();
export default usdaService;
