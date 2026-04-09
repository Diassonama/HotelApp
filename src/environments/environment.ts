
/**
 * 🏨 Hotel Management System - Environment Configuration
 *
 * This file can be replaced during build by using the `fileReplacements` array.
 * `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
 * The list of file replacements can be found in `angular.json`.
 *
 * @version 2.0.0
 * @author Hotel System Team
 * @since 2025-09-12
 */

/**
 * Environment Domain Configuration
 * Manages dynamic domain resolution based on hostname
 */
class EnvironmentConfig {
  private static getSubdomain(): string {
    return window.location.hostname.split('.')[0];
  }

  /**
   * Get API base URL based on current subdomain
   * @returns API base URL for the current environment
   */
  static getApiBaseUrl(): string {
    const subdomain = this.getSubdomain();

    const apiUrlMap: { [key: string]: string } = {
      'uala1': 'https://uala1.ghotel.hospedyn.com',
      'uala2': 'https://uala2.ghotel.hospedyn.com',
      'localhost': 'http://localhost:5055',
      '127': 'http://localhost:5055'
    };

    return apiUrlMap[subdomain] || `https://${subdomain}.ghotel.hospedyn.com`;
  }

  /**
   * Get report server URL based on current subdomain
   * @returns Report server URL for the current environment
   */
  static getReportUrl(): string {
    const subdomain = this.getSubdomain();

    const reportUrlMap: { [key: string]: string } = {
      'uala1': 'https://report.uala1.hospedyn.com',
      'uala2': 'https://report.uala2.hospedyn.com',
      'localhost': 'https://report.uala2.hospedyn.com',
      '127': 'https://report.uala2.hospedyn.com'
    };

    return reportUrlMap[subdomain] || `https://report.${subdomain}.ghotel.hospedyn.com`;
  }

  /**
   * Check if running in development mode
   * @returns true if localhost or 127.x.x.x
   */
  static isDevelopment(): boolean {
    const subdomain = this.getSubdomain();
    return ['localhost', '127'].includes(subdomain);
  }
}

/**
 * Environment configuration object
 */
export const environment = {
  // 🏗️ Build Configuration
  production: false,

  // 🌐 API Base URLs
  API_URL_BASE: EnvironmentConfig.getApiBaseUrl(),
  API_RECIBO_URL_BASE: EnvironmentConfig.getReportUrl(),
  API_URL_TENANT: window.location.hostname,

  // 🛣️ API Paths
  serverUrl: '/api',
  API_URL_PATH: '/api',

  // 🤖 AI Integration
  GEMINI_API_KEY: 'AIzaSyCir1c_xyQBiK38S8HgfxCK_E6MzUZ4Exk', // Google AI Studio API Key

  // 🔧 Environment Helpers
  isDevelopment: !EnvironmentConfig.isDevelopment(),

  // 📊 Debug Information
  debug: {
    subdomain: window.location.hostname.split('.')[0],
    hostname: window.location.hostname,
    timestamp: new Date().toISOString()
  }
};


