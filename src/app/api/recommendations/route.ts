import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import type { AIRecommendationRequest, AIRecommendationResponse } from '@/lib/types'

// Mock OpenAI API call - will be replaced with actual OpenAI integration
async function analyzeMenuWithAI(request: AIRecommendationRequest): Promise<AIRecommendationResponse> {
  // TODO: Implement actual OpenAI API call
  // This would send the user preferences and menu items to ChatGPT
  // and get structured recommendations back
  
  const { userPreferences, menuItems } = request
  
  // Mock AI analysis based on preferences
  const recommendations = menuItems.map(item => {
    let recommendation: "recommended" | "caution" | "avoid" = "recommended"
    let reasoning = "This item aligns well with your goals."
    let nutritionScore = 8
    const modifications: string[] = []

    // Fitness goal analysis
    if (userPreferences.fitness_goal === 'weight_loss') {
      if (item.description.toLowerCase().includes('fried') || 
          item.description.toLowerCase().includes('cheese') ||
          item.description.toLowerCase().includes('cream')) {
        recommendation = "caution"
        reasoning = "High calorie content may not align with weight loss goals."
        nutritionScore = 5
        modifications.push("Ask for grilled instead of fried", "Request sauce on the side")
      }
    }

    if (userPreferences.fitness_goal === 'muscle_gain') {
      if (item.description.toLowerCase().includes('protein') ||
          item.description.toLowerCase().includes('chicken') ||
          item.description.toLowerCase().includes('salmon') ||
          item.description.toLowerCase().includes('beef')) {
        recommendation = "recommended"
        reasoning = "High protein content supports muscle building goals."
        nutritionScore = 9
      }
    }

    // Dietary restrictions analysis
    if (userPreferences.dietary_restrictions.includes('vegan')) {
      if (item.description.toLowerCase().includes('meat') ||
          item.description.toLowerCase().includes('dairy') ||
          item.description.toLowerCase().includes('cheese') ||
          item.description.toLowerCase().includes('chicken') ||
          item.description.toLowerCase().includes('fish')) {
        recommendation = "avoid"
        reasoning = "Contains animal products - not suitable for vegan diet."
        nutritionScore = 1
      }
    }

    if (userPreferences.dietary_restrictions.includes('keto')) {
      if (item.description.toLowerCase().includes('bread') ||
          item.description.toLowerCase().includes('pasta') ||
          item.description.toLowerCase().includes('rice') ||
          item.description.toLowerCase().includes('potato')) {
        recommendation = "avoid"
        reasoning = "High carb content not suitable for ketogenic diet."
        nutritionScore = 2
      }
    }

    // Allergen analysis
    userPreferences.allergens.forEach(allergen => {
      if (item.description.toLowerCase().includes(allergen)) {
        recommendation = "avoid"
        reasoning = `Contains ${allergen} - allergen alert!`
        nutritionScore = 1
      }
    })

    return {
      item: item.name,
      recommendation,
      reasoning,
      modifications: modifications.length > 0 ? modifications : undefined,
      nutritionScore
    }
  })

  return { recommendations }
}

export async function POST(request: NextRequest) {
  try {
    const body: AIRecommendationRequest = await request.json()
    
    const { userPreferences, menuItems } = body
    
    if (!userPreferences || !menuItems || !Array.isArray(menuItems)) {
      return NextResponse.json(
        { error: 'User preferences and menu items are required' },
        { status: 400 }
      )
    }

    const supabase = await createClient()
    
    // Verify user authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get AI recommendations
    const aiResponse = await analyzeMenuWithAI(body)

    // TODO: In production, you would call OpenAI API like this:
    /*
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })

    const prompt = `
    You are a nutrition expert helping users make informed food choices.
    
    User Preferences:
    - Fitness Goal: ${userPreferences.fitness_goal}
    - Dietary Restrictions: ${userPreferences.dietary_restrictions.join(', ')}
    - Allergens: ${userPreferences.allergens.join(', ')}
    - Target Calories per Meal: ${userPreferences.calories_per_meal}
    
    Menu Items:
    ${menuItems.map((item, i) => `${i + 1}. ${item.name}: ${item.description}`).join('\n')}
    
    For each menu item, provide:
    1. Recommendation (recommended/caution/avoid)
    2. Reasoning (why this recommendation)
    3. Suggested modifications (if any)
    4. Nutrition score (1-10)
    
    Respond in JSON format matching the AIRecommendationResponse interface.
    `

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" }
    })

    const aiResponse = JSON.parse(completion.choices[0].message.content)
    */

    return NextResponse.json(aiResponse)

  } catch (error) {
    console.error('AI recommendation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
