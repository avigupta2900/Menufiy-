import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import type { MenuDish } from '@/lib/types'
import { documenuService } from '@/lib/services/documenu'
import { usdaService } from '@/lib/services/usda'
import { openaiService } from '@/lib/services/openai'
import { configService } from '@/lib/config'

// Enhanced menu retrieval with Documenu integration and nutrition enrichment
async function getRestaurantMenu(restaurantId: string, restaurantName?: string, phone?: string, address?: string): Promise<MenuDish[]> {
  // Try Documenu API first if configured
  if (configService.isServiceConfigured('documenu') && restaurantName) {
    try {
      const menuItems = await documenuService.findMenuByRestaurantDetails(restaurantName, phone, address);
      
      if (menuItems.length > 0) {
        console.log(`Found ${menuItems.length} menu items via Documenu API`);
        
        // Enrich with nutrition data if USDA is configured
        if (configService.isServiceConfigured('usda')) {
          await enrichMenuWithNutrition(menuItems);
        }
        
        return menuItems;
      }
    } catch (error) {
      console.error('Documenu API failed, falling back to mock data:', error);
    }
  }

  // Fallback to mock data
  console.log('Using mock menu data for restaurant:', restaurantId);
  return getMockMenu();
}

// Enrich menu items with nutrition data from USDA
async function enrichMenuWithNutrition(menuItems: MenuDish[]): Promise<void> {
  try {
    const nutritionRequests = menuItems.map(item => ({
      name: item.name,
      description: item.description
    }));

    const nutritionData = await usdaService.batchNutritionLookup(nutritionRequests);

    menuItems.forEach(item => {
      const nutrition = nutritionData.get(item.name);
      if (nutrition) {
        item.calories = nutrition.calories;
        item.protein = nutrition.protein;
        item.carbs = nutrition.carbs;
        item.fat = nutrition.fat;
      }
    });

    console.log(`Enriched ${menuItems.filter(item => item.calories).length} items with nutrition data`);
  } catch (error) {
    console.error('Nutrition enrichment failed:', error);
  }
}

function getMockMenu(): MenuDish[] {
  const mockMenu: MenuDish[] = [
    {
      id: "dish_1",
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
      id: "dish_2",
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
      id: "dish_3",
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
      id: "dish_4",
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

  return mockMenu;
}

// Fallback analysis when OpenAI is not available
async function getFallbackAnalysis(menuItems: MenuDish[], preferences: Record<string, unknown>): Promise<MenuDish[]> {
  return menuItems.map(item => {
    let recommendation: "recommended" | "caution" | "avoid" = "recommended"
    let aiNotes = "Rule-based analysis: This item appears suitable for your dietary goals."
    const modifications: string[] = []
    
    // Check allergens
    if (preferences.allergens && Array.isArray(preferences.allergens)) {
      for (const allergen of preferences.allergens) {
        if (typeof allergen === 'string' && item.description.toLowerCase().includes(allergen.toLowerCase())) {
          recommendation = "avoid"
          aiNotes = `Contains ${allergen} - allergen alert!`
          break
        }
      }
    }

    // Check dietary restrictions
    if (preferences.dietary_restrictions && Array.isArray(preferences.dietary_restrictions) && recommendation !== 'avoid') {
      for (const restriction of preferences.dietary_restrictions) {
        if (typeof restriction === 'string') {
          const desc = item.description.toLowerCase()
          
          if (restriction === 'vegan' && (desc.includes('meat') || desc.includes('dairy') || desc.includes('cheese'))) {
            recommendation = "avoid"
            aiNotes = "Contains animal products - not suitable for vegan diet."
          } else if (restriction === 'vegetarian' && desc.includes('meat')) {
            recommendation = "avoid"
            aiNotes = "Contains meat - not suitable for vegetarian diet."
          } else if (restriction === 'keto' && (desc.includes('bread') || desc.includes('pasta') || desc.includes('rice'))) {
            recommendation = "caution"
            aiNotes = "High carb content may not align with ketogenic diet."
            modifications.push('Ask about low-carb substitutions')
          }
        }
      }
    }

    // Check calories
    if (item.calories && typeof preferences.calories_per_meal === 'number') {
      if (item.calories > preferences.calories_per_meal * 1.5) {
        if (recommendation === 'recommended') {
          recommendation = "caution"
          aiNotes = `High calorie content (${item.calories} cal) exceeds your target.`
          modifications.push('Consider sharing this dish', 'Ask for half portion')
        }
      }
    }

    // Add general modifications
    if (recommendation !== 'avoid') {
      if (item.description.toLowerCase().includes('fried')) {
        modifications.push('Ask for grilled instead of fried')
      }
      if (item.description.toLowerCase().includes('sauce')) {
        modifications.push('Request sauce on the side')
      }
    }

    return {
      ...item,
      recommendation,
      aiNotes,
      modifications: modifications.length > 0 ? modifications : undefined
    }
  })
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: restaurantId } = await params
    const supabase = await createClient()
    
    // Get current user for personalization
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get user preferences for AI analysis
    const { data: preferences } = await supabase
      .from('preferences')
      .select('*')
      .eq('profile_id', user.id)
      .single()

    // Get restaurant menu (try to get restaurant details for better menu lookup)
    // In a real implementation, you'd get restaurant details from your database or Foursquare
    const menuItems = await getRestaurantMenu(restaurantId)

    // Check if we have a cached analysis
    const menuHash = JSON.stringify(menuItems.map(item => ({ name: item.name, description: item.description })))
    
    const { data: cachedAnalysis } = await supabase
      .from('analyses')
      .select('*')
      .eq('profile_id', user.id)
      .eq('restaurant_id', restaurantId)
      .eq('input_hash', menuHash)
      .single()

    let analyzedMenu = menuItems

    if (cachedAnalysis) {
      // Use cached analysis
      analyzedMenu = cachedAnalysis.output_json.analyzed_menu || menuItems
    } else if (preferences) {
      // Use OpenAI API for fresh analysis if configured
      if (configService.isServiceConfigured('openai')) {
        try {
          const analysis = await openaiService.analyzeMenuForUser(
            menuItems.map(item => ({
              name: item.name,
              description: item.description,
              category: item.category,
              price: item.price,
              calories: item.calories
            })),
            preferences
          );

          analyzedMenu = menuItems.map(item => {
            const recommendation = analysis.recommendations.find(r => r.item === item.name);
            if (recommendation) {
              return {
                ...item,
                recommendation: recommendation.recommendation,
                aiNotes: recommendation.reasoning,
                modifications: recommendation.modifications
              };
            }
            return item;
          });

          console.log('Used OpenAI for menu analysis');
        } catch (error) {
          console.error('OpenAI analysis failed, using fallback:', error);
          analyzedMenu = await getFallbackAnalysis(menuItems, preferences);
        }
      } else {
        // Fallback to rule-based analysis
        analyzedMenu = await getFallbackAnalysis(menuItems, preferences);
      }

      // Cache the analysis
      await supabase
        .from('analyses')
        .insert({
          profile_id: user.id,
          restaurant_id: restaurantId,
          source: 'menu',
          input_hash: menuHash,
          output_json: { analyzed_menu: analyzedMenu }
        })
    }

    return NextResponse.json({
      restaurantId,
      menu: analyzedMenu,
      analyzed: !!preferences,
      cached: !!cachedAnalysis
    })

  } catch (error) {
    console.error('Menu retrieval error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
