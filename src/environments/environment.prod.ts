/* export const environment = {
  production: true,
  API_URL_BASE: 'https://api.ghotel.hospedyn.com',//https://api.oinquilino.ao/',//'https://inquilinoapi.azurewebsites.net',//'https://api-gescola.azurewebsites.net',// 'https://api-gescola.benysys.com', //'http://www.intranet.api.local',//'https://gescola-001-site1.htempurl.com', // 'https://api-gescola.benysys.com',
 //API_URL_BASE: 'https://localhost:44313', 'http://www.api.gescola.com',//
 //API_URL_BASE: 'http://gescolar.local', 'http://www.recibo.api.com',//
  API_RECIBO_URL_BASE: 'https://report.uala1.hospedyn.com',// 'https://recibo.oinquilino.ao',// 'https://recibo.benysys.com',// 'http://www.intranet.recibo.local',  //'http://recibo.local', //'https://gescola-001-site1.htempurl.com' ,//'http://recibo.benysys.com', //'http://recibo.local',
 // reportServer: 'http://www.recibo.api.com',//'https://recibo.benysys.com', //'http://recibo.local',// 'https://gescola-001-site1.htempurl.com', //'http://recibo.benysys.com', //  'http://recibo.local',  //'https://localhost:44369', //
  serverUrl: '/api',
  API_URL_PATH: '/api'
}; */


function getDynamicDomain(): string {
  const hostname = window.location.hostname;
  const subdomain = hostname.split('.')[0];

  // Domain mapping based on subdomain
  const domainMap: { [key: string]: string } = {
    'uala1': 'https://report.uala1.hospedyn.com',
    'uala2': 'https://report.uala2.hospedyn.com',
    '127': 'https://report.uala2.hospedyn.com'
  };

  // Return specific domain or default pattern
  return domainMap[subdomain] || `https://${subdomain}.ghotel.hospedyn.com`;
}

function gethostname(): string {
  const hostname = window.location.hostname;
  const subdomain = hostname.split('.')[0];

  // Domain mapping based on subdomain
  const domainMap: { [key: string]: string } = {
    'uala1': 'https://uala1.ghotel.hospedyn.com',
    'uala2': 'https://uala2.ghotel.hospedyn.com',
    'localhost': 'http://localhost:5055'
  };

  // Return specific domain or default pattern
  return domainMap[subdomain] || `https://${subdomain}.ghotel.hospedyn.com`;
}

/**
 * Environment configuration object
 */
export const environment = {
  // 🏗️ Build Configuration
  production: false,

  // 🌐 API Base URLs
  API_URL_BASE: gethostname(),
  API_RECIBO_URL_BASE: getDynamicDomain(),
  API_URL_TENANT: window.location.hostname,

  // 🛣️ API Paths
  serverUrl: '/api',
  API_URL_PATH: '/api',

  // 🤖 AI Integration
  GEMINI_API_KEY: 'AIzaSyCir1c_xyQBiK38S8HgfxCK_E6MzUZ4Exk', // Google AI Studio API Key


};
