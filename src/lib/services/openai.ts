import OpenAI from 'openai';
import type { AIRecommendationRequest, AIRecommendationResponse, Preferences } from '@/lib/types';

interface AnalysisResult {
  item: string;
  recommendation: 'recommended' | 'caution' | 'avoid';
  reasoning: string;
  modifications?: string[];
  nutritionScore: number; // 1-10
  allergenWarnings?: string[];
  dietaryCompatibility: boolean;
}

interface MenuAnalysisResponse {
  summary: {
    totalItems: number;
    recommended: number;
    caution: number;
    avoid: number;
    overallScore: number;
  };
  recommendations: AnalysisResult[];
  generalAdvice: string;
}

class OpenAIService {
  private client: OpenAI;
  private isConfigured: boolean;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    this.isConfigured = !!apiKey;
    
    if (apiKey) {
      this.client = new OpenAI({
        apiKey: apiKey,
      });
    } else {
      console.warn('OpenAI API key not configured');
      // Create a dummy client to avoid TypeScript errors
      this.client = {} as OpenAI;
    }
  }

  async analyzeMenuForUser(
    menuItems: Array<{ name: string; description: string; category: string; price?: string; calories?: number }>,
    userPreferences: Preferences
  ): Promise<MenuAnalysisResponse> {
    if (!this.isConfigured) {
      console.warn('OpenAI not configured, using fallback analysis');
      return this.fallbackAnalysis(menuItems, userPreferences);
    }

    try {
      const prompt = this.buildAnalysisPrompt(menuItems, userPreferences);
      
      const completion = await this.client.chat.completions.create({
        model: "gpt-4o-mini", // Using the cost-effective model as specified
        messages: [
          {
            role: "system",
            content: `You are a nutrition expert and dietary consultant. Analyze restaurant menu items based on user preferences and provide structured recommendations. Always respond with valid JSON matching the expected schema.`
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3, // Lower temperature for more consistent analysis
        max_tokens: 2000
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error('No response from OpenAI');
      }

      const analysis: MenuAnalysisResponse = JSON.parse(response);
      return this.validateAndCleanAnalysis(analysis, menuItems);
      
    } catch (error) {
      console.error('OpenAI analysis error:', error);
      return this.fallbackAnalysis(menuItems, userPreferences);
    }
  }

  async analyzeMenuItems(request: AIRecommendationRequest): Promise<AIRecommendationResponse> {
    if (!this.isConfigured) {
      console.warn('OpenAI not configured, using fallback recommendations');
      return this.fallbackRecommendations(request);
    }

    try {
      const prompt = this.buildRecommendationPrompt(request);
      
      const completion = await this.client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a nutrition expert. Analyze menu items and provide recommendations based on user dietary preferences and fitness goals. Respond only with valid JSON."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3,
        max_tokens: 1500
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error('No response from OpenAI');
      }

      return JSON.parse(response) as AIRecommendationResponse;
      
    } catch (error) {
      console.error('OpenAI recommendation error:', error);
      return this.fallbackRecommendations(request);
    }
  }

  async generateMenuModifications(
    dishName: string, 
    description: string, 
    userRestrictions: string[]
  ): Promise<string[]> {
    if (!this.isConfigured) {
      return this.fallbackModifications(description, userRestrictions);
    }

    try {
      const prompt = `
        Suggest 3-5 practical modifications for this dish to make it suitable for someone with these dietary requirements:
        
        Dish: ${dishName}
        Description: ${description}
        Dietary Requirements: ${userRestrictions.join(', ')}
        
        Provide specific, actionable modifications that a customer could reasonably request at a restaurant.
        Respond with a JSON object: {"modifications": ["modification 1", "modification 2", ...]}
      `;

      const completion = await this.client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        temperature: 0.4,
        max_tokens: 300
      });

      const response = completion.choices[0]?.message?.content;
      if (response) {
        const parsed = JSON.parse(response);
        return parsed.modifications || [];
      }
      
      return this.fallbackModifications(description, userRestrictions);
      
    } catch (error) {
      console.error('OpenAI modifications error:', error);
      return this.fallbackModifications(description, userRestrictions);
    }
  }

  private buildAnalysisPrompt(
    menuItems: Array<{ name: string; description: string; category: string; price?: string; calories?: number }>,
    userPreferences: Preferences
  ): string {
    return `
      Analyze these menu items for a user with the following preferences:
      
      Fitness Goal: ${userPreferences.fitness_goal}
      Dietary Restrictions: ${userPreferences.dietary_restrictions?.join(', ') || 'None'}
      Allergens to Avoid: ${userPreferences.allergens?.join(', ') || 'None'}
      Target Calories per Meal: ${userPreferences.calories_per_meal}
      
      Menu Items:
      ${menuItems.map((item, i) => 
        `${i + 1}. ${item.name} (${item.category})
        Description: ${item.description}
        ${item.calories ? `Calories: ${item.calories}` : ''}
        ${item.price ? `Price: ${item.price}` : ''}`
      ).join('\n\n')}
      
      For each item, analyze based on the user's goals and restrictions. Respond with this exact JSON structure:
      {
        "summary": {
          "totalItems": number,
          "recommended": number,
          "caution": number, 
          "avoid": number,
          "overallScore": number (1-10)
        },
        "recommendations": [
          {
            "item": "item name",
            "recommendation": "recommended|caution|avoid",
            "reasoning": "clear explanation why",
            "modifications": ["suggested change 1", "suggested change 2"],
            "nutritionScore": number (1-10),
            "allergenWarnings": ["warning if applicable"],
            "dietaryCompatibility": boolean
          }
        ],
        "generalAdvice": "overall recommendation for this menu"
      }
    `;
  }

  private buildRecommendationPrompt(request: AIRecommendationRequest): string {
    return `
      Analyze these menu items for a user with these preferences:
      
      Fitness Goal: ${request.userPreferences.fitness_goal}
      Dietary Restrictions: ${request.userPreferences.dietary_restrictions.join(', ')}
      Allergens: ${request.userPreferences.allergens.join(', ')}
      Target Calories: ${request.userPreferences.calories_per_meal} per meal
      
      Menu Items:
      ${request.menuItems.map((item, i) => 
        `${i + 1}. ${item.name} - ${item.description} (Category: ${item.category})`
      ).join('\n')}
      
      Respond with this JSON structure:
      {
        "recommendations": [
          {
            "item": "item name",
            "recommendation": "recommended|caution|avoid", 
            "reasoning": "explanation",
            "modifications": ["modification 1", "modification 2"],
            "nutritionScore": number (1-10)
          }
        ]
      }
    `;
  }

  private fallbackAnalysis(
    menuItems: Array<{ name: string; description: string; category: string; calories?: number }>,
    userPreferences: Preferences
  ): MenuAnalysisResponse {
    const recommendations: AnalysisResult[] = menuItems.map(item => {
      let recommendation: 'recommended' | 'caution' | 'avoid' = 'recommended';
      let reasoning = 'This item appears suitable for your dietary goals.';
      let nutritionScore = 7;
      const allergenWarnings: string[] = [];
      const modifications: string[] = [];

      // Check allergens
      if (userPreferences.allergens) {
        for (const allergen of userPreferences.allergens) {
          if (item.description.toLowerCase().includes(allergen.toLowerCase())) {
            recommendation = 'avoid';
            reasoning = `Contains ${allergen} - allergen alert!`;
            nutritionScore = 1;
            allergenWarnings.push(`Contains ${allergen}`);
          }
        }
      }

      // Check dietary restrictions
      if (userPreferences.dietary_restrictions && recommendation !== 'avoid') {
        for (const restriction of userPreferences.dietary_restrictions) {
          const desc = item.description.toLowerCase();
          
          if (restriction === 'vegan' && (desc.includes('meat') || desc.includes('dairy') || desc.includes('cheese'))) {
            recommendation = 'avoid';
            reasoning = 'Contains animal products - not suitable for vegan diet.';
            nutritionScore = 2;
          } else if (restriction === 'vegetarian' && desc.includes('meat')) {
            recommendation = 'avoid';
            reasoning = 'Contains meat - not suitable for vegetarian diet.';
            nutritionScore = 2;
          } else if (restriction === 'keto' && (desc.includes('bread') || desc.includes('pasta') || desc.includes('rice'))) {
            recommendation = 'caution';
            reasoning = 'High carb content may not align with ketogenic diet.';
            nutritionScore = 4;
            modifications.push('Ask about low-carb substitutions');
          }
        }
      }

      // Check calories if available
      if (item.calories && userPreferences.calories_per_meal) {
        if (item.calories > userPreferences.calories_per_meal * 1.5) {
          if (recommendation === 'recommended') {
            recommendation = 'caution';
            reasoning = `High calorie content (${item.calories} cal) exceeds your target.`;
            nutritionScore = Math.max(nutritionScore - 2, 3);
            modifications.push('Consider sharing this dish', 'Ask for half portion');
          }
        }
      }

      // Add general modifications
      if (recommendation === 'recommended' || recommendation === 'caution') {
        if (item.description.toLowerCase().includes('fried')) {
          modifications.push('Ask for grilled instead of fried');
        }
        if (item.description.toLowerCase().includes('sauce')) {
          modifications.push('Request sauce on the side');
        }
      }

      return {
        item: item.name,
        recommendation,
        reasoning,
        modifications: modifications.length > 0 ? modifications : undefined,
        nutritionScore,
        allergenWarnings: allergenWarnings.length > 0 ? allergenWarnings : undefined,
        dietaryCompatibility: recommendation !== 'avoid'
      };
    });

    const summary = {
      totalItems: menuItems.length,
      recommended: recommendations.filter(r => r.recommendation === 'recommended').length,
      caution: recommendations.filter(r => r.recommendation === 'caution').length,
      avoid: recommendations.filter(r => r.recommendation === 'avoid').length,
      overallScore: Math.round(recommendations.reduce((sum, r) => sum + r.nutritionScore, 0) / recommendations.length)
    };

    return {
      summary,
      recommendations,
      generalAdvice: summary.recommended > summary.avoid 
        ? 'This menu has several good options for your dietary goals. Focus on the recommended items and consider the suggested modifications.'
        : 'This menu may be challenging for your dietary restrictions. Look for items that can be modified or consider asking about substitutions.'
    };
  }

  private fallbackRecommendations(request: AIRecommendationRequest): AIRecommendationResponse {
    const recommendations = request.menuItems.map(item => {
      let recommendation: 'recommended' | 'caution' | 'avoid' = 'recommended';
      let reasoning = 'Appears suitable for your goals';
      let nutritionScore = 7;

      // Simple rule-based analysis
      const desc = item.description.toLowerCase();
      
      // Check allergens
      for (const allergen of request.userPreferences.allergens) {
        if (desc.includes(allergen.toLowerCase())) {
          recommendation = 'avoid';
          reasoning = `Contains ${allergen}`;
          nutritionScore = 1;
          break;
        }
      }

      // Check dietary restrictions
      if (recommendation !== 'avoid') {
        for (const restriction of request.userPreferences.dietary_restrictions) {
          if (restriction === 'vegan' && (desc.includes('meat') || desc.includes('cheese'))) {
            recommendation = 'avoid';
            reasoning = 'Contains animal products';
            nutritionScore = 2;
          }
        }
      }

      return {
        item: item.name,
        recommendation,
        reasoning,
        nutritionScore
      };
    });

    return { recommendations };
  }

  private fallbackModifications(description: string, restrictions: string[]): string[] {
    const modifications: string[] = [];
    const desc = description.toLowerCase();

    if (desc.includes('fried')) {
      modifications.push('Ask for grilled instead of fried');
    }
    if (desc.includes('sauce') || desc.includes('dressing')) {
      modifications.push('Request sauce/dressing on the side');
    }
    if (desc.includes('cheese') && restrictions.includes('dairy-free')) {
      modifications.push('No cheese');
    }
    if (desc.includes('bread') && restrictions.includes('gluten-free')) {
      modifications.push('Substitute bread with lettuce wrap');
    }

    return modifications;
  }

  private validateAndCleanAnalysis(analysis: MenuAnalysisResponse, originalItems: Array<{ name: string }>): MenuAnalysisResponse {
    // Ensure all required fields are present and valid
    if (!analysis.summary) {
      analysis.summary = {
        totalItems: originalItems.length,
        recommended: 0,
        caution: 0,
        avoid: 0,
        overallScore: 5
      };
    }

    if (!analysis.recommendations) {
      analysis.recommendations = [];
    }

    if (!analysis.generalAdvice) {
      analysis.generalAdvice = 'Review the recommendations for each item.';
    }

    return analysis;
  }
}

export const openaiService = new OpenAIService();
export default openaiService;
