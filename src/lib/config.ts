// Environment configuration and validation

export interface APIConfig {
  supabase: {
    url: string;
    anonKey: string;
    serviceRoleKey?: string;
  };
  foursquare: {
    apiKey: string;
  };
  documenu: {
    apiKey: string;
  };
  usda: {
    apiKey: string;
  };
  openai: {
    apiKey: string;
  };
  app: {
    url: string;
  };
}

export class ConfigService {
  private static instance: ConfigService;
  private config: APIConfig;

  private constructor() {
    this.config = {
      supabase: {
        url: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
        anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
        serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
      },
      foursquare: {
        apiKey: process.env.FOURSQUARE_API_KEY || '',
      },
      documenu: {
        apiKey: process.env.DOCUMENU_API_KEY || '',
      },
      usda: {
        apiKey: process.env.USDA_API_KEY || '',
      },
      openai: {
        apiKey: process.env.OPENAI_API_KEY || '',
      },
      app: {
        url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      },
    };
  }

  public static getInstance(): ConfigService {
    if (!ConfigService.instance) {
      ConfigService.instance = new ConfigService();
    }
    return ConfigService.instance;
  }

  public getConfig(): APIConfig {
    return this.config;
  }

  public isServiceConfigured(service: keyof APIConfig): boolean {
    switch (service) {
      case 'supabase':
        return !!(this.config.supabase.url && this.config.supabase.anonKey);
      case 'foursquare':
        return !!this.config.foursquare.apiKey;
      case 'documenu':
        return !!this.config.documenu.apiKey;
      case 'usda':
        return !!this.config.usda.apiKey;
      case 'openai':
        return !!this.config.openai.apiKey;
      case 'app':
        return !!this.config.app.url;
      default:
        return false;
    }
  }

  public getServiceStatus(service: keyof APIConfig): 'configured' | 'missing' | 'partial' {
    if (this.isServiceConfigured(service)) {
      return 'configured';
    }

    // Check for partial configuration
    if (service === 'supabase') {
      if (this.config.supabase.url || this.config.supabase.anonKey) {
        return 'partial';
      }
    }

    return 'missing';
  }

  public validateConfig(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Required for basic functionality
    if (!this.config.supabase.url) {
      errors.push('NEXT_PUBLIC_SUPABASE_URL is required');
    }
    if (!this.config.supabase.anonKey) {
      errors.push('NEXT_PUBLIC_SUPABASE_ANON_KEY is required');
    }

    // Optional but recommended for full functionality
    const optionalServices = ['foursquare', 'documenu', 'usda', 'openai'] as const;
    const missingOptional = optionalServices.filter(service => !this.isServiceConfigured(service));
    
    if (missingOptional.length > 0) {
      errors.push(`Optional services not configured: ${missingOptional.join(', ')} (app will use mock data)`);
    }

    return {
      isValid: !errors.some(error => error.includes('required')),
      errors
    };
  }

  public getConfigSummary() {
    return {
      supabase: this.getServiceStatus('supabase'),
      foursquare: this.getServiceStatus('foursquare'),
      documenu: this.getServiceStatus('documenu'),
      usda: this.getServiceStatus('usda'),
      openai: this.getServiceStatus('openai'),
      app: this.getServiceStatus('app'),
    };
  }
}

// Singleton instance
export const configService = ConfigService.getInstance();

// Helper functions for backwards compatibility
export const isServiceConfigured = (service: keyof APIConfig): boolean => {
  return configService.isServiceConfigured(service);
};

export const getConfig = (): APIConfig => {
  return configService.getConfig();
};

// Environment-specific configurations
export const isDevelopment = process.env.NODE_ENV === 'development';
export const isProduction = process.env.NODE_ENV === 'production';
export const isTesting = process.env.NODE_ENV === 'test';

// API endpoints and configuration
export const API_ENDPOINTS = {
  FOURSQUARE_BASE: 'https://api.foursquare.com/v3',
  DOCUMENU_BASE: 'https://api.documenu.com/v2',
  USDA_BASE: 'https://api.nal.usda.gov/fdc/v1',
  OPENAI_BASE: 'https://api.openai.com/v1',
} as const;

// Rate limiting and retry configuration
export const API_CONFIG = {
  REQUEST_TIMEOUT: 10000, // 10 seconds
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000, // 1 second
  BATCH_SIZE: 5,
  RATE_LIMIT_DELAY: 200, // 200ms between batch requests
} as const;
