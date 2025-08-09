# 🍽️ Menu Mindful - Setup Instructions

## Environment Configuration

To fully utilize all features of Menu Mindful, you'll need to obtain API keys from the following services. The app will work with mock data if keys are not provided.

### Required for Core Functionality

#### 1. Supabase (Database & Authentication)
- Visit [Supabase](https://supabase.com)
- Create a new project
- Go to Settings > API
- Copy the values to your `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

**Database Setup:**
1. In your Supabase project, go to SQL Editor
2. Copy and run the contents of `src/lib/database.sql`
3. This will create all necessary tables and security policies

### Optional API Keys (Enable Real Data)

#### 2. Foursquare Places API (Restaurant Search)
- Visit [Foursquare for Developers](https://developer.foursquare.com/)
- Create an account and new app
- Copy your API key:

```env
FOURSQUARE_API_KEY=your_foursquare_api_key
```

#### 3. Documenu API (Menu Data)
- Visit [Documenu API](https://documenu.com/api)
- Sign up for a developer account
- Get your API key:

```env
DOCUMENU_API_KEY=your_documenu_api_key
```

#### 4. USDA FoodData Central API (Nutrition Data)
- Visit [USDA FoodData Central](https://fdc.nal.usda.gov/api-guide.html)
- Request an API key (free)
- Add to your environment:

```env
USDA_API_KEY=your_usda_api_key
```

#### 5. OpenAI API (AI Analysis)
- Visit [OpenAI Platform](https://platform.openai.com/)
- Create an account and get your API key
- Add to your environment:

```env
OPENAI_API_KEY=your_openai_api_key
```

### Application Configuration

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Getting Started

1. **Copy environment template:**
   ```bash
   cp .env.example .env.local
   ```

2. **Add your API keys to `.env.local`**

3. **Install dependencies:**
   ```bash
   npm install
   ```

4. **Set up the database:**
   - Create your Supabase project
   - Run the SQL from `src/lib/database.sql`
   - Add your Supabase credentials to `.env.local`

5. **Start the development server:**
   ```bash
   npm run dev
   ```

6. **Check system health:**
   Visit `http://localhost:3000/api/health` to see which services are configured

## Service Status

The app uses a graceful degradation approach:

- **✅ Supabase**: Required for user accounts and preferences
- **🔄 Foursquare**: Falls back to mock restaurant data
- **🔄 Documenu**: Falls back to mock menu data  
- **🔄 USDA**: Falls back to estimated nutrition data
- **🔄 OpenAI**: Falls back to rule-based recommendations

## API Rate Limits

All services have free tiers with the following approximate limits:

- **Foursquare**: 1,000 requests/day (free tier)
- **Documenu**: 1,000 requests/month (free tier)
- **USDA**: Unlimited (government service)
- **OpenAI**: $5 free credit for new accounts

## Features by Configuration Level

### Minimum (Supabase Only)
- ✅ User authentication
- ✅ Preferences storage
- ✅ Mock restaurant search
- ✅ Mock menu analysis
- ✅ Basic recommendations

### Partial Configuration
- ✅ Real restaurant data (with Foursquare)
- ✅ Real menu data (with Documenu)
- ✅ Accurate nutrition info (with USDA)
- ✅ AI-powered analysis (with OpenAI)

### Full Configuration
- ✅ Complete real-time restaurant and menu data
- ✅ Sophisticated AI dietary analysis
- ✅ Accurate nutritional information
- ✅ Personalized recommendations

## Troubleshooting

1. **Build errors**: Run `npm run build` to check for issues
2. **API errors**: Check `/api/health` endpoint for service status
3. **Database issues**: Verify Supabase connection and table creation
4. **Rate limits**: Monitor usage in respective API dashboards

## Security Notes

- Never commit `.env.local` to version control
- Use environment variables for all sensitive data
- Supabase RLS (Row Level Security) is enabled for data protection
- API keys are validated server-side only
