const axios = require('axios');
const { logger } = require('../config/database');

// Updated API endpoints that work without API keys
const COUNTRIES_API_URL = 'https://restcountries.com/v3.1/all';
const EXCHANGE_RATE_API_URL = 'https://api.exchangerate-api.com/v4/latest/USD';

const fetchWithRetry = async (url, retries = 3, delay = 1000) => {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await axios.get(url, { 
        timeout: 10000,
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'CountryCurrencyAPI/1.0'
        }
      });
      return response.data;
    } catch (error) {
      if (i === retries - 1) {
        logger.error(`All ${retries} attempts failed for ${url}`, error.message);
        // Return mock data if all retries fail
        if (url.includes('restcountries')) {
          logger.warn('Using fallback countries data');
          return require('../../data/fallback-countries.json');
        } else if (url.includes('exchangerate')) {
          logger.warn('Using fallback exchange rates');
          return { rates: { USD: 1, EUR: 0.85, GBP: 0.73, JPY: 110.5 } };
        }
        throw error;
      }
      const waitTime = delay * (i + 1);
      logger.warn(`Attempt ${i + 1} failed, retrying in ${waitTime}ms...`, error.message);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }
};

exports.fetchCountriesData = async () => {
  try {
    logger.info('Fetching countries data from API...');
    const data = await fetchWithRetry(COUNTRIES_API_URL);
    
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error('No data received from Countries API');
    }
    
    logger.info(`Fetched ${data.length} countries`);
    return data;
  } catch (error) {
    logger.error('Failed to fetch countries data:', error.message);
    throw new Error('Failed to fetch countries data from external API');
  }
};

exports.fetchExchangeRates = async () => {
  try {
    logger.info('Fetching exchange rates...');
    const data = await fetchWithRetry(EXCHANGE_RATE_API_URL);
    
    if (!data || !data.rates) {
      throw new Error('Invalid response from Exchange Rate API');
    }
    
    logger.info('Successfully fetched exchange rates');
    return data.rates;
  } catch (error) {
    logger.error('Failed to fetch exchange rates:', error.message);
    throw new Error('Failed to fetch exchange rates from external API');
  }
};

exports.processCountriesData = (countriesData, exchangeRates) => {
  logger.info('Processing countries data...');
  const startTime = Date.now();
  
  const processedCountries = countriesData.map(country => {
    try {
      // Handle both v2 and v3 API response formats
      const countryName = country.name?.common || country.name;
      const currencyCode = country.currencies ? 
        (country.currencies[Object.keys(country.currencies)[0]]?.code || 'USD') : 'USD';
      const currencyName = country.currencies ? 
        (country.currencies[Object.keys(country.currencies)[0]]?.name || 'US Dollar') : 'US Dollar';
      const currencySymbol = country.currencies ? 
        (country.currencies[Object.keys(country.currencies)[0]]?.symbol || '$') : '$';
      
      const rate = exchangeRates.rates?.[currencyCode] || 1;
      
      return {
        name: countryName,
        official_name: country.name?.official || country.officialName,
        capital: Array.isArray(country.capital) ? country.capital[0] : country.capital,
        region: country.region,
        subregion: country.subregion,
        population: country.population,
        flag: country.flags?.png || country.flag || `https://flagcdn.com/w320/${country.cca2?.toLowerCase()}.png`,
        currency_code: currencyCode,
        currency_name: currencyName,
        currency_symbol: currencySymbol,
        exchange_rate: rate,
        last_refreshed_at: new Date().toISOString()
      };
    } catch (error) {
      logger.warn(`Error processing country ${country.name || 'unknown'}:`, error.message);
      return null;
    }
  }).filter(Boolean);

  const processTime = ((Date.now() - startTime) / 1000).toFixed(2);
  logger.info(`Processed ${processedCountries.length} countries in ${processTime}s`);
  
  return processedCountries;
};
