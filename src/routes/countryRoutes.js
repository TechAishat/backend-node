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
 *         description: Filter countries by region (e.g., 'africa', 'europe')
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [population_asc, population_desc]
 *         description: Sort countries by population
 *     responses:
 *       200:
 *         description: List of countries
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                 count:
 *                   type: integer
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Country'
 *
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
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Country'
 *       404:
 *         description: Country not found
 *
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
 *
 * components:
 *   schemas:
 *     Country:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         capital:
 *           type: string
 *         region:
 *           type: string
 *         subregion:
 *           type: string
 *         population:
 *           type: integer
 *         flag:
 *           type: string
 *         currency_code:
 *           type: string
 *         currency_name:
 *           type: string
 *         currency_symbol:
 *           type: string
 *         exchange_rate:
 *           type: number
 *         last_refreshed_at:
 *           type: string
 *           format: date-time
 */

// Define routes
router.get('/', countryController.getAllCountries);
router.get('/:name', countryController.getCountryByName);
router.post('/refresh', countryController.refreshCountries);
router.delete('/:name', countryController.deleteCountry);

module.exports = router;