# StudentX360 Server
update for deployment 

A comprehensive backend server for StudentX360 platform built with Node.js, Express, and MongoDB.

## Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control
- **User Management**: Complete user CRUD operations with role management
- **Notification System**: Real-time notifications for users
- **API Documentation**: Swagger UI for API documentation
- **Docker Support**: Containerized development and production environments
- **Database**: MongoDB integration with Mongoose ODM
- **Logging**: Winston logger for application logs
- **Testing**: Jest for unit and integration tests
- **Code Quality**: ESLint, Prettier, and Husky for code quality

## Prerequisites

- [Node.js](https://nodejs.org/en/) (v14 or later)
- [MongoDB](https://www.mongodb.com/try/download/community) (v4.2 or later)
- [Bun](https://bun.sh/) (v1.1.18 or later)

## Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd student-x360-server
   ```

2. Install dependencies:

   ```bash
   bun install
   ```

3. Set up environment variables:

   ```bash
   cp .env.example .env
   ```

   Update the `.env` file with your configuration.

4. Start the development server:
   ```bash
   bun dev
   ```

## Docker Setup

### Development

```bash
bun docker:dev
```

### Production

```bash
bun docker:prod
```

### Testing

```bash
bun docker:test
```

## API Documentation

After starting the server, access the API documentation at:

```
http://localhost:5000/v1/docs
```

## Project Structure

```
src/
├── config/         # Application configuration
├── controllers/    # Route controllers
├── docs/           # Swagger documentation
├── middlewares/    # Custom middlewares
├── models/         # Mongoose models
├── routes/         # API routes
├── services/       # Business logic
├── utils/          # Utility functions
├── validations/    # Request validations
├── app.js          # Express app
└── index.js        # App entry point
```

## Available Scripts

- `bun start`: Start the production server with PM2
- `bun dev`: Start the development server with nodemon
- `bun test`: Run tests
- `bun coverage`: Generate test coverage report
- `bun lint`: Run ESLint
- `bun lint:fix`: Fix ESLint errors
- `bun prettier`: Check code formatting
- `bun prettier:fix`: Fix code formatting

## Contributing

1. Create a feature branch from `develop`
2. Make your changes
3. Run tests: `bun test`
4. Commit using conventional commits: `bun commit`
5. Push and create a pull request

## License

[MIT](LICENSE)
