-- Enable Row Level Security
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
    id uuid REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    email text UNIQUE NOT NULL,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- User preferences table
CREATE TABLE IF NOT EXISTS public.preferences (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    profile_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    fitness_goal text CHECK (fitness_goal IN ('weight_loss', 'muscle_gain', 'maintenance')),
    dietary_restrictions text[] DEFAULT '{}',
    allergens text[] DEFAULT '{}',
    preferred_cuisines text[] DEFAULT '{}',
    calories_per_meal integer DEFAULT 600,
    calories_per_day integer DEFAULT 2000,
    email_notifications boolean DEFAULT true,
    weekly_reports boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(profile_id)
);

-- Saved restaurants table
CREATE TABLE IF NOT EXISTS public.saved_restaurants (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    profile_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    restaurant_id text NOT NULL,
    restaurant_name text NOT NULL,
    cuisine text,
    address text,
    rating real,
    price_range text,
    match_percentage integer,
    metadata jsonb DEFAULT '{}',
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(profile_id, restaurant_id)
);

-- Saved dishes table
CREATE TABLE IF NOT EXISTS public.saved_dishes (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    profile_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    restaurant_id text NOT NULL,
    dish_id text NOT NULL,
    dish_name text NOT NULL,
    restaurant_name text NOT NULL,
    price text,
    calories integer,
    recommendation text CHECK (recommendation IN ('recommended', 'caution', 'avoid')),
    metadata jsonb DEFAULT '{}',
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(profile_id, dish_id, restaurant_id)
);

-- Menu analyses table (cache AI analyses)
CREATE TABLE IF NOT EXISTS public.analyses (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    profile_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    restaurant_id text NOT NULL,
    source text CHECK (source IN ('menu', 'paste', 'pdf')) NOT NULL,
    input_hash text NOT NULL,
    output_json jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Search history table
CREATE TABLE IF NOT EXISTS public.search_history (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    profile_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    query text NOT NULL,
    location text,
    filters_json jsonb DEFAULT '{}',
    results_count integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Nutrition cache table
CREATE TABLE IF NOT EXISTS public.cache_nutrition (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    item_hash text UNIQUE NOT NULL,
    fdc_id text,
    nutrients_json jsonb DEFAULT '{}',
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_dishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.search_history ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Profiles: Users can only see and update their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Preferences: Users can only see and update their own preferences
CREATE POLICY "Users can view own preferences" ON public.preferences
    FOR SELECT USING (auth.uid() = profile_id);

CREATE POLICY "Users can update own preferences" ON public.preferences
    FOR UPDATE USING (auth.uid() = profile_id);

CREATE POLICY "Users can insert own preferences" ON public.preferences
    FOR INSERT WITH CHECK (auth.uid() = profile_id);

-- Saved restaurants: Users can only see and update their own saved restaurants
CREATE POLICY "Users can view own saved restaurants" ON public.saved_restaurants
    FOR SELECT USING (auth.uid() = profile_id);

CREATE POLICY "Users can insert own saved restaurants" ON public.saved_restaurants
    FOR INSERT WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Users can update own saved restaurants" ON public.saved_restaurants
    FOR UPDATE USING (auth.uid() = profile_id);

CREATE POLICY "Users can delete own saved restaurants" ON public.saved_restaurants
    FOR DELETE USING (auth.uid() = profile_id);

-- Saved dishes: Users can only see and update their own saved dishes
CREATE POLICY "Users can view own saved dishes" ON public.saved_dishes
    FOR SELECT USING (auth.uid() = profile_id);

CREATE POLICY "Users can insert own saved dishes" ON public.saved_dishes
    FOR INSERT WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Users can update own saved dishes" ON public.saved_dishes
    FOR UPDATE USING (auth.uid() = profile_id);

CREATE POLICY "Users can delete own saved dishes" ON public.saved_dishes
    FOR DELETE USING (auth.uid() = profile_id);

-- Analyses: Users can only see their own analyses
CREATE POLICY "Users can view own analyses" ON public.analyses
    FOR SELECT USING (auth.uid() = profile_id);

CREATE POLICY "Users can insert own analyses" ON public.analyses
    FOR INSERT WITH CHECK (auth.uid() = profile_id);

-- Search history: Users can only see their own search history
CREATE POLICY "Users can view own search history" ON public.search_history
    FOR SELECT USING (auth.uid() = profile_id);

CREATE POLICY "Users can insert own search history" ON public.search_history
    FOR INSERT WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Users can delete own search history" ON public.search_history
    FOR DELETE USING (auth.uid() = profile_id);

-- Functions to automatically create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
    INSERT INTO public.profiles (id, email)
    VALUES (new.id, new.email);
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically create profile on user signup
CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers
CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.preferences
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.cache_nutrition
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();
