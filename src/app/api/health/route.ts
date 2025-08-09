import { NextResponse } from 'next/server';
import { configService } from '@/lib/config';
import { createClient } from '@/lib/supabase/server';

async function testDatabaseConnection(): Promise<{ status: string; details?: string }> {
  try {
    if (!configService.isServiceConfigured('supabase')) {
      return { status: 'not_configured', details: 'Supabase credentials missing' };
    }

    const supabase = await createClient();
    const { data, error } = await supabase.from('profiles').select('count', { count: 'exact', head: true });
    
    if (error) {
      return { status: 'error', details: error.message };
    }

    return { status: 'healthy', details: `Connected (${data?.length || 0} profiles)` };
  } catch (error) {
    return { status: 'error', details: error instanceof Error ? error.message : 'Unknown error' };
  }
}

async function testExternalAPIs() {
  const results = {
    foursquare: configService.getServiceStatus('foursquare'),
    documenu: configService.getServiceStatus('documenu'),
    usda: configService.getServiceStatus('usda'),
    openai: configService.getServiceStatus('openai')
  };

  // For configured services, we could add actual API test calls here
  // but for now we'll just return configuration status to avoid rate limits

  return results;
}

export async function GET() {
  try {
    const [dbHealth, apiStatuses] = await Promise.all([
      testDatabaseConnection(),
      testExternalAPIs()
    ]);

    const config = configService.getConfig();
    const configValidation = configService.validateConfig();

    const healthStatus = {
      status: configValidation.isValid ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      environment: process.env.NODE_ENV,
      services: {
        api: 'online',
        database: dbHealth,
        ...apiStatuses
      },
      endpoints: {
        auth: {
          signup: '/api/auth/signup',
          login: '/api/auth/login',
          logout: '/api/auth/logout',
          callback: '/auth/callback'
        },
        user: '/api/user',
        restaurants: '/api/restaurants',
        menu: '/api/restaurant/[id]',
        recommendations: '/api/recommendations',
        health: '/api/health'
      },
      configuration: {
        summary: configService.getConfigSummary(),
        validation: configValidation,
        appUrl: config.app.url
      },
      features: {
        authentication: configService.isServiceConfigured('supabase'),
        restaurantSearch: configService.isServiceConfigured('foursquare'),
        menuRetrieval: configService.isServiceConfigured('documenu'),
        nutritionData: configService.isServiceConfigured('usda'),
        aiRecommendations: configService.isServiceConfigured('openai'),
        mockDataFallback: true
      }
    };

    const statusCode = configValidation.isValid ? 200 : 206; // 206 = Partial Content for degraded mode
    return NextResponse.json(healthStatus, { status: statusCode });
    
  } catch (error) {
    console.error('Health check error:', error);
    return NextResponse.json(
      { 
        status: 'error', 
        message: 'Health check failed',
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
