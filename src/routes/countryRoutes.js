const express = require('express');
const router = express.Router();
const countryController = require('../controllers/countryController');

/**
 * @swagger
 * tags:
 *   name: Countries
 *   description: Country data management
 */

/**
 * @swagger
 * /api/countries/refresh:
 *   post:
 *     summary: Refresh countries data from external APIs
 *     tags: [Countries]
 *     responses:
 *       200:
 *         description: Countries data refreshed successfully
 *       500:
 *         description: Failed to refresh countries data
 */
router.post('/countries/refresh', countryController.refreshCountries);

/**
 * @swagger
 * /api/countries:
 *   get:
 *     summary: Get all countries with optional filtering and sorting
 *     tags: [Countries]
 *     parameters:
 *       - in: query
 *         name: region
 *         schema:
 *           type: string
 *         description: Filter by region (e.g., 'Africa', 'Europe')
 *       - in: query
 *         name: currency
 *         schema:
 *           type: string
 *         description: Filter by currency code (e.g., 'USD', 'EUR')
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *         description: Sort by field and direction (e.g., 'name_asc', 'population_desc')
 *     responses:
 *       200:
 *         description: List of countries
 *       500:
 *         description: Failed to fetch countries
 */
router.get('/countries', countryController.getCountries);

/**
 * @swagger
 * /api/countries/{name}:
 *   get:
 *     summary: Get a country by name
 *     tags: [Countries]
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *         description: Name of the country to retrieve
 *     responses:
 *       200:
 *         description: Country data
 *       404:
 *         description: Country not found
 *       500:
 *         description: Failed to fetch country
 */
router.get('/countries/:name', countryController.getCountryByName);

/**
 * @swagger
 * /api/countries/{name}:
 *   delete:
 *     summary: Delete a country by name
 *     tags: [Countries]
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *         description: Name of the country to delete
 *     responses:
 *       200:
 *         description: Country deleted successfully
 *       404:
 *         description: Country not found
 *       500:
 *         description: Failed to delete country
 */
router.delete('/countries/:name', countryController.deleteCountry);

/**
 * @swagger
 * /api/status:
 *   get:
 *     summary: Get API status and statistics
 *     tags: [Countries]
 *     responses:
 *       200:
 *         description: API status information
 *       500:
 *         description: Failed to get status
 */
router.get('/status', countryController.getStatus);

/**
 * @swagger
 * /api/countries/image:
 *   get:
 *     summary: Get a summary image of countries data
 *     tags: [Countries]
 *     responses:
 *       200:
 *         description: Summary image
 *         content:
 *           image/png:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Summary image not found
 *       500:
 *         description: Failed to generate summary image
 */
router.get('/countries/image', countryController.getCountryImage);

module.exports = router;
