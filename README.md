# Modern TypeScript Monorepo using pnpm

A production-ready TypeScript monorepo template featuring Express.js API, React frontend, and shared common library. Built with modern development practices, Docker containerization, and MongoDB integration.

## 🏗️ Architecture

This monorepo contains 3 main projects:

- **`packages/common`** - Shared TypeScript library for types, utilities, and common functionality
- **`apps/express-api`** - RESTful API built with Express.js, TypeScript, and MongoDB
- **`apps/web-app`** - React frontend application built with Vite and TypeScript

## 🚀 Features

- **🔧 Modern Tooling**: TypeScript, ESLint, Prettier, Commitlint
- **📦 Package Management**: pnpm workspaces for efficient dependency management
- **🐳 Docker Ready**: Complete Docker setup for development and production
- **🗄️ Database**: MongoDB integration with Mongoose ODM
- **🔒 Security**: JWT authentication, helmet, CORS, rate limiting
- **📊 Monitoring**: Health checks, structured logging
- **🔄 Development**: Hot reloading, nodemon, TypeScript compilation
- **🧪 Testing**: Jest test framework setup
- **📋 Code Quality**: ESLint, TypeScript strict mode, consistent formatting

## 🗂️ Project Structure

```
├── apps/
│   ├── express-api/                 # Backend API
│   │   ├── src/
│   │   │   ├── config/             # Configuration files
│   │   │   ├── controllers/        # Route controllers
│   │   │   ├── middleware/         # Express middleware
│   │   │   ├── models/             # Mongoose models
│   │   │   ├── routes/             # API routes
│   │   │   ├── services/           # Business logic
│   │   │   ├── types/              # TypeScript types
│   │   │   ├── utils/              # Utility functions
│   │   │   ├── validators/         # Input validation schemas
│   │   │   └── index.ts            # Application entry point
│   │   ├── docker-compose.yml      # Production Docker setup
│   │   ├── docker-compose.dev.yml  # Development Docker setup
│   │   ├── Dockerfile              # Production image
│   │   ├── Dockerfile.dev          # Development image
│   │   └── rest/                   # API test files
│   └── web-app/                    # Frontend React app
│       ├── src/
│       │   ├── app/                # App configuration
│       │   ├── components/         # Reusable components
│       │   ├── hooks/              # Custom React hooks
│       │   ├── pages/              # Page components
│       │   ├── routes/             # React Router setup
│       │   ├── styles/             # Global styles
│       │   └── utils/              # Frontend utilities
│       └── vite.config.ts          # Vite configuration
├── packages/
│   └── common/                     # Shared library
│       └── src/                    # Shared types and utilities
├── pnpm-workspace.yaml             # pnpm workspace configuration
└── package.json                    # Root package configuration
```

## 🛠️ Prerequisites

- **Node.js** >= 18.0.0
- **pnpm** >= 8.0.0
- **Docker** >= 20.0.0
- **Docker Compose** >= 2.0.0

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd typescript-monorepo
pnpm install
```

### 2. Environment Setup

Create environment files for the Express API:

```bash
cd apps/express-api

# Development environment
cp .env.template .env.development

# Production environment
cp .env.template .env
```

Edit the environment variables:

```bash
# .env.development
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://admin:password123@mongodb:27017/node-api-dev?authSource=admin
JWT_SECRET=dev-jwt-secret-key
JWT_EXPIRES_IN=1d
LOG_LEVEL=debug
CORS_ORIGIN=*
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=1000
```

### 3. Development with Docker

**Start the complete development environment:**

```bash
cd apps/express-api
docker-compose -f docker-compose.dev.yml up --build
```

**Or start services individually:**

```bash
# MongoDB only
docker-compose -f docker-compose.dev.yml up mongodb

# API with hot reloading
docker-compose -f docker-compose.dev.yml up api
```

**Access the services:**

- **API**: http://localhost:3000
- **MongoDB**: localhost:27017
- **Health Check**: http://localhost:3000/health

### 4. Development without Docker

```bash
# Start MongoDB with Docker
cd apps/express-api
docker-compose -f docker-compose.dev.yml up mongodb

# Install dependencies and start API
pnpm install
pnpm dev

# Start React app (in another terminal)
cd apps/web-app
pnpm dev
```

## 🐳 Docker Commands

### Development Environment

```bash
# Start all services
docker-compose -f docker-compose.dev.yml up --build

# Start in background
docker-compose -f docker-compose.dev.yml up -d --build

# View logs
docker-compose -f docker-compose.dev.yml logs -f api
docker-compose -f docker-compose.dev.yml logs -f mongodb

# Stop services
docker-compose -f docker-compose.dev.yml down

# Clean up (removes volumes)
docker-compose -f docker-compose.dev.yml down -v
```

### Production Environment

```bash
# Build and start
docker-compose up --build -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Useful Docker Commands

```bash
# Connect to MongoDB shell
docker-compose exec mongodb mongosh -u admin -p password123

# Execute commands in API container
docker-compose exec api sh

# Clean Docker system
docker system prune -af
docker volume prune -f
```

## 📦 Package Scripts

### Root Level Scripts

```bash
# Install all dependencies
pnpm install

# Build all packages
pnpm build

# Run tests across all packages
pnpm test

# Lint all code
pnpm lint

# Format all code
pnpm format
```

### Express API Scripts

```bash
cd apps/express-api

# Development with hot reload
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Run tests
pnpm test

# Clean build directory
pnpm clean
```

### React App Scripts

```bash
cd apps/web-app

# Start development server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview
```

## 🗄️ Database Management

### MongoDB Connection

The Express API connects to MongoDB using the connection string format:

```
mongodb://username:password@host:port/database?authSource=admin
```

### Database Operations

```bash
# Backup database
docker-compose exec mongodb mongodump -u admin -p password123 --authenticationDatabase admin

# Restore database
docker-compose exec mongodb mongorestore -u admin -p password123 --authenticationDatabase admin

# Connect to database
mongosh "mongodb://admin:password123@localhost:27017/node-api-dev?authSource=admin"
```

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Run tests for specific package
pnpm --filter express-api test
pnpm --filter web-app test
pnpm --filter common test

# Run tests in watch mode
pnpm --filter express-api test --watch
```

## 📋 Code Quality

### ESLint Configuration

The monorepo uses a shared ESLint configuration with TypeScript support:

```bash
# Lint all code
pnpm lint

# Fix auto-fixable issues
pnpm lint --fix
```

### Prettier Configuration

Automatic code formatting across all packages:

```bash
# Format all code
pnpm format

# Check formatting
pnpm format --check
```

### Git Hooks

Commitlint ensures conventional commit messages:

```bash
# Valid commit message examples
git commit -m "feat: add user authentication"
git commit -m "fix: resolve database connection issue"
git commit -m "docs: update API documentation"
```

## 🚀 Deployment

### Production Build

```bash
# Build all packages
pnpm build

# Build for production with Docker
docker-compose up --build -d
```

### Environment Variables

Ensure all production environment variables are properly configured:

```bash
# Required environment variables
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb://username:password@mongodb:27017/database
JWT_SECRET=your-secure-secret-key
CORS_ORIGIN=https://yourdomain.com
```

## 🔧 Configuration

### pnpm Workspace

The workspace configuration in `pnpm-workspace.yaml`:

```yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

### TypeScript Configuration

Each package has its own `tsconfig.json` extending from shared configurations.

### Docker Configuration

- **Dockerfile**: Multi-stage production build
- **Dockerfile.dev**: Development with hot reloading
- **docker-compose.yml**: Production orchestration
- **docker-compose.dev.yml**: Development orchestration

## 📊 Monitoring and Health Checks

### Health Endpoint

The API provides comprehensive health monitoring:

```bash
curl http://localhost:3000/health
```

Response includes:

- Service status
- Database connectivity
- Memory usage
- Uptime information

### Logging

Structured logging with different levels:

- **Development**: Debug level with detailed output
- **Production**: Info level with structured JSON logs

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Make your changes following the coding standards
4. Run tests: `pnpm test`
5. Commit using conventional commits: `git commit -m "feat: add new feature"`
6. Push to your branch: `git push origin feature/new-feature`
7. Create a Pull Request

## 📝 API Documentation

### Available Endpoints

- `GET /health` - Health check endpoint
- `GET /api/jobs` - Get all jobs
- `POST /api/jobs` - Create new job
- `GET /api/jobs/:id` - Get job by ID
- `PUT /api/jobs/:id` - Update job
- `DELETE /api/jobs/:id` - Delete job

### Testing APIs

Use the REST client files in `apps/express-api/rest/` for testing endpoints.

## 🛡️ Security Features

- **JWT Authentication** - Secure token-based authentication
- **Rate Limiting** - Prevents abuse with configurable limits
- **CORS Protection** - Cross-origin resource sharing controls
- **Helmet.js** - Security headers middleware
- **Input Validation** - Request validation with Zod schemas
- **Password Hashing** - bcrypt for secure password storage

## 🔍 Troubleshooting

### Common Issues

**Docker build fails with node_modules conflict:**

```bash
# Clean Docker completely
docker system prune -af
docker volume prune -f

# Rebuild
docker-compose -f docker-compose.dev.yml up --build
```

**MongoDB connection issues:**

```bash
# Check MongoDB logs
docker-compose logs mongodb

# Verify connection string
curl http://localhost:3000/health
```

**Port already in use:**

```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>
```

## 📚 Tech Stack

### Backend (Express API)

- **Express.js** - Web framework
- **TypeScript** - Type-safe JavaScript
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication tokens
- **bcrypt** - Password hashing
- **Helmet** - Security middleware
- **Morgan** - HTTP request logger
- **CORS** - Cross-origin resource sharing
- **Zod** - Schema validation

### Frontend (React App)

- **React** - UI library
- **TypeScript** - Type-safe JavaScript
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing

### Development Tools

- **pnpm** - Package manager
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Jest** - Testing framework
- **Nodemon** - Development auto-restart
- **Docker** - Containerization

### Monitoring & DevOps

- **Docker Compose** - Multi-container orchestration
- **Health Checks** - Service monitoring
- **Structured Logging** - Application logging
- **Git Hooks** - Code quality enforcement

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [troubleshooting section](#-troubleshooting)
2. Search existing [issues](link-to-issues)
3. Create a new [issue](link-to-new-issue) with detailed information

---

**Happy coding! 🚀**
