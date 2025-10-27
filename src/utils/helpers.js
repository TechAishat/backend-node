exports.calculateGDP = (population, exchangeRate) => {
  if (!population || !exchangeRate) return 0;
  const randomFactor = Math.floor(Math.random() * 1001) + 1000; // 1000-2000
  return Math.round((population * randomFactor) / exchangeRate);
};

exports.formatCountryData = (country, exchangeRates = {}) => {
  try {
    const currencyCode = country.currencies ? Object.keys(country.currencies)[0] : 'USD';
    const exchangeRate = exchangeRates[currencyCode] || 1;
    const population = country.population || 0;
    
    return {
      name: country.name?.common || 'Unknown',
      officialName: country.name?.official || '',
      region: country.region || 'Unknown',
      subregion: country.subregion || '',
      capital: Array.isArray(country.capital) ? country.capital[0] : 'N/A',
      population,
      currency: currencyCode,
      gdp: calculateGDP(population, exchangeRate),
      flag: country.flags?.png || '',
      languages: country.languages ? Object.values(country.languages) : [],
      timezones: country.timezones || []
    };
  } catch (error) {
    console.error('❌ Error formatting country data:', error.message);
    return null;
  }
};
