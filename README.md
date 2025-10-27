# HNG Stage 2 Backend Project

A RESTful API for managing country information, built with Node.js and Express for the HNG Stage 2 task.

## Features

- Fetch and store country data from external APIs
- Filter and sort countries by various criteria
- Rate limiting for API protection
- CORS enabled for cross-origin requests
- JSON file-based storage (no database required)

## API Endpoints

### Get All Countries
```
GET /api/countries
```

### Get Specific Country
```
GET /api/countries/:name
```

### Refresh Countries Data
```
POST /api/countries/refresh
```

### Filter Countries
```
GET /api/countries?region=:region
GET /api/countries?sort=population_asc
GET /api/countries?sort=population_desc
```

### Delete a Country
```
DELETE /api/countries/:name
```

## Local Development

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/hng-backend.git
   cd hng-backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file with your environment variables:
   ```env
   PORT=3000
   NODE_ENV=development
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

## Deployment

This project is deployed on Railway. You can access the live API at:

```
https://backend-node-production-xxxx.up.railway.app/api/countries
```

## Environment Variables

- `PORT` - Port to run the server (default: 3000)
- `NODE_ENV` - Environment (development/production)

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Contact

Your Name - [@your_twitter](https://twitter.com/your_twitter)

Project Link: [https://github.com/your-username/hng-backend](https://github.com/your-username/hng-backend)
