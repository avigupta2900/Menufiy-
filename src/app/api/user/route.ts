import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import type { Preferences } from '@/lib/types'

export async function GET() {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (profileError && profileError.code !== 'PGRST116') {
      return NextResponse.json(
        { error: 'Failed to fetch profile' },
        { status: 500 }
      )
    }

    // Get user preferences
    const { data: preferences, error: preferencesError } = await supabase
      .from('preferences')
      .select('*')
      .eq('profile_id', user.id)
      .single()

    if (preferencesError && preferencesError.code !== 'PGRST116') {
      return NextResponse.json(
        { error: 'Failed to fetch preferences' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      profile: profile || { id: user.id, email: user.email },
      preferences: preferences || null
    })

  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Update or create preferences
    const preferencesData: Omit<Preferences, 'id' | 'created_at' | 'updated_at'> = {
      profile_id: user.id,
      fitness_goal: body.fitness_goal || null,
      dietary_restrictions: body.dietary_restrictions || [],
      allergens: body.allergens || [],
      preferred_cuisines: body.preferred_cuisines || [],
      calories_per_meal: body.calories_per_meal || 600,
      calories_per_day: body.calories_per_day || 2000,
      email_notifications: body.email_notifications ?? true,
      weekly_reports: body.weekly_reports ?? false
    }

    const { data: preferences, error: preferencesError } = await supabase
      .from('preferences')
      .upsert(preferencesData, {
        onConflict: 'profile_id'
      })
      .select()
      .single()

    if (preferencesError) {
      console.error('Preferences update error:', preferencesError)
      return NextResponse.json(
        { error: 'Failed to update preferences' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: 'Preferences updated successfully',
      preferences
    })

  } catch (error) {
    console.error('Update user error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
