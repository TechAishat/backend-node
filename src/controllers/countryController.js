const { 
  fetchCountriesData, 
  fetchExchangeRates,
  processCountriesData
} = require('../services/countryService');
const { logger } = require('../config/database');
const { generateSummaryImage } = require('../services/imageService');
const { readData, writeData } = require('../services/jsonStorage');

exports.refreshCountries = async (req, res) => {
  try {
    logger.info('Starting countries data refresh...');
    
    const [countriesData, exchangeRates] = await Promise.all([
      fetchCountriesData(),
      fetchExchangeRates()
    ]);

    const processedCountries = processCountriesData(countriesData, exchangeRates);
    
    // Save to JSON file
    await writeData(processedCountries);

    // Generate summary image
    await generateSummaryImage(processedCountries);

    logger.info(`Successfully refreshed data for ${processedCountries.length} countries`);
    
    res.json({
      status: 'success',
      message: 'Countries data refreshed successfully',
      count: processedCountries.length,
      lastRefreshed: new Date().toISOString()
    });

  } catch (error) {
    logger.error('Error refreshing countries:', error);
    res.status(500).json({ 
      status: 'error',
      error: 'Failed to refresh countries data',
      details: error.message
    });
  }
};

exports.getCountries = async (req, res) => {
  try {
    const { region, currency, sort } = req.query;
    let countries = await readData();

    // Apply filters
    if (region) {
      countries = countries.filter(country => 
        country.region?.toLowerCase() === region.toLowerCase()
      );
    }
    
    if (currency) {
      countries = countries.filter(country => 
        country.currency_code?.toLowerCase() === currency.toLowerCase()
      );
    }

    // Apply sorting
    if (sort) {
      const [field, direction] = sort.split('_');
      const dir = direction?.toUpperCase() === 'DESC' ? -1 : 1;
      
      countries.sort((a, b) => {
        if (a[field] < b[field]) return -1 * dir;
        if (a[field] > b[field]) return 1 * dir;
        return 0;
      });
    }

    res.json({
      status: 'success',
      count: countries.length,
      data: countries,
      lastRefreshed: countries.length > 0 ? countries[0].last_refreshed_at : null
    });
  } catch (error) {
    logger.error('Error fetching countries:', error);
    res.status(500).json({ 
      status: 'error',
      error: 'Failed to fetch countries',
      details: error.message
    });
  }
};

exports.getCountryByName = async (req, res) => {
  try {
    const countries = await readData();
    const country = countries.find(c => 
      c.name.toLowerCase() === req.params.name.toLowerCase()
    );

    if (!country) {
      return res.status(404).json({ 
        status: 'error',
        error: 'Country not found' 
      });
    }

    res.json(country);
  } catch (error) {
    logger.error(`Error fetching country ${req.params.name}:`, error);
    res.status(500).json({ 
      status: 'error',
      error: 'Failed to fetch country',
      details: error.message
    });
  }
};

exports.getStatus = async (req, res) => {
  try {
    const countries = await readData();
    const lastRefreshed = countries.length > 0 
      ? Math.max(...countries.map(c => new Date(c.last_refreshed_at).getTime())) 
      : null;

    res.json({
      status: 'success',
      total_countries: countries.length,
      last_refreshed_at: lastRefreshed ? new Date(lastRefreshed).toISOString() : null
    });
  } catch (error) {
    logger.error('Error getting status:', error);
    res.status(500).json({ 
      status: 'error',
      error: 'Failed to get status',
      details: error.message
    });
  }
};

exports.deleteCountry = async (req, res) => {
  try {
    const { name } = req.params;
    const countries = await readData();
    const initialLength = countries.length;
    
    const updatedCountries = countries.filter(
      country => country.name.toLowerCase() !== name.toLowerCase()
    );

    if (updatedCountries.length === initialLength) {
      return res.status(404).json({
        status: 'error',
        error: 'Country not found or already deleted'
      });
    }

    await writeData(updatedCountries);

    logger.info(`Successfully deleted country: ${name}`);
    res.json({
      status: 'success',
      message: 'Country deleted successfully'
    });
  } catch (error) {
    logger.error(`Error deleting country ${req.params.name}:`, error);
    res.status(500).json({
      status: 'error',
      error: 'Failed to delete country',
      details: error.message
    });
  }
};

exports.getCountryImage = async (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    
    const imagePath = path.join(__dirname, '../../public/images/summary.png');
    
    if (fs.existsSync(imagePath)) {
      res.sendFile(imagePath);
    } else {
      res.status(404).json({ 
        status: 'error',
        error: 'Summary image not found' 
      });
    }
  } catch (error) {
    logger.error('Error serving country image:', error);
    res.status(500).json({ 
      status: 'error',
      error: 'Failed to serve country image',
      details: error.message
    });
  }
};
