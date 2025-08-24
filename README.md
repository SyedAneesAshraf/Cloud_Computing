# ChronoLeap - Data Science Platform

ChronoLeap is a cloud-native data science platform that implements Git-like version control for datasets. It provides data scientists with powerful tools to upload, transform, and analyze CSV datasets while maintaining complete version history and enabling real-time collaboration.

## 🚀 Features

### Core Functionality
- **Dataset Version Control**: Git-like commits, branches, and merging for datasets
- **Data Transformations**: Filter, sort, add/remove columns with full history tracking
- **Time Travel**: Navigate through dataset versions with visual timeline
- **Real-time Collaboration**: Multiple users can work simultaneously with live updates
- **Data Visualization**: Interactive charts and statistical analysis

### Authentication & Security
- JWT-based authentication with refresh tokens
- OAuth integration (Google, GitHub)
- Role-based access control (Admin, Collaborator, Viewer)
- Email verification and password reset

### Technical Features
- **Immutable Storage**: Content-addressable storage with SHA-256 hashing
- **Performance**: Virtual scrolling for large datasets, Redis caching
- **Cloud-Native**: Microservices architecture with Docker containers
- **Real-time**: WebSocket connections for live collaboration

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend │    │  Node.js Backend │    │   PostgreSQL    │
│   (TypeScript)   │◄──►│   (Express)      │◄──►│   Database      │
│   Port: 3000     │    │   Port: 3001     │    │   Port: 5432    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
        │                        │                        │
        │                        ▼                        │
        │              ┌─────────────────┐                │
        │              │      Redis      │                │
        │              │     Cache       │                │
        │              │   Port: 6379    │                │
        │              └─────────────────┘                │
        │                        │                        │
        └────────────────────────▼────────────────────────┘
                        ┌─────────────────┐
                        │   MinIO S3      │
                        │  File Storage   │
                        │   Port: 9000    │
                        └─────────────────┘
```

## 📁 Project Structure

```
chronoleap/
├── frontend/                     # React TypeScript frontend
│   ├── src/
│   │   ├── components/          # React components
│   │   │   ├── auth/           # Authentication components
│   │   │   ├── dashboard/      # Dashboard and project list
│   │   │   ├── data/           # Data grid and visualization
│   │   │   ├── version/        # Version control UI
│   │   │   └── common/         # Shared components
│   │   ├── contexts/           # React contexts
│   │   ├── hooks/              # Custom React hooks
│   │   ├── services/           # API service layer
│   │   ├── utils/              # Utility functions
│   │   └── types/              # TypeScript type definitions
│   ├── package.json
│   └── vite.config.ts
├── backend/                      # Node.js Express backend
│   ├── src/
│   │   ├── controllers/        # Route controllers
│   │   ├── middleware/         # Express middleware
│   │   ├── models/             # Data models
│   │   ├── routes/             # API routes
│   │   ├── services/           # Business logic
│   │   ├── utils/              # Utility functions
│   │   ├── database/           # Database connection and migrations
│   │   └── types/              # TypeScript interfaces
│   └── package.json
├── database/
│   └── init/                   # Database initialization scripts
├── docker-compose.yml          # Docker orchestration
├── .env.example               # Environment variables template
└── README.md                  # This file
```

## 🛠️ Quick Start

### Prerequisites
- Node.js 18+ and npm 9+
- Docker and Docker Compose
- Git

### 1. Clone the Repository
```bash
git clone <repository-url>
cd chronoleap
```

### 2. Set Up Environment Variables
```bash
cp .env.example .env
# Edit .env with your configuration
```

### 3. Start with Docker (Recommended)
```bash
# Build and start all services
docker-compose up -d

# Check if services are running
docker-compose ps
```

This will start:
- Frontend on http://localhost:3000
- Backend API on http://localhost:3001
- PostgreSQL on localhost:5432
- Redis on localhost:6379
- MinIO S3 on http://localhost:9000

### 4. Manual Setup (Development)

#### Backend Setup
```bash
cd backend
npm install
npm run migrate      # Run database migrations
npm run seed         # Seed initial data
npm run dev          # Start development server
```

#### Frontend Setup
```bash
cd frontend
npm install
npm run dev          # Start development server
```

## 📊 Database Schema

### Core Tables
- **users**: User accounts and authentication
- **projects**: Data science projects
- **branches**: Version control branches
- **commits**: Dataset versions with metadata
- **transformations**: Applied data transformations
- **comments**: Collaboration and annotations

### Key Relationships
```sql
users (1) ──── (many) projects
projects (1) ──── (many) branches
branches (1) ──── (many) commits
commits (1) ──── (many) transformations
commits (1) ──── (many) comments
```

## 🔑 API Endpoints

### Authentication
```
POST /api/auth/register         # User registration
POST /api/auth/login           # User login
POST /api/auth/refresh         # Refresh access token
POST /api/auth/logout          # User logout
POST /api/auth/forgot-password # Password reset request
POST /api/auth/reset-password  # Password reset confirmation
```

### Projects
```
GET    /api/projects           # List user projects
POST   /api/projects           # Create new project
GET    /api/projects/:id       # Get project details
PUT    /api/projects/:id       # Update project
DELETE /api/projects/:id       # Delete project
```

### Data Management
```
POST   /api/data/upload        # Upload CSV file
GET    /api/data/:commitId     # Get dataset by commit
POST   /api/data/transform     # Apply transformation
GET    /api/data/preview/:commitId # Preview dataset
```

### Version Control
```
GET    /api/versions/:projectId/branches    # List branches
POST   /api/versions/:projectId/branches    # Create branch
GET    /api/versions/:branchId/commits      # List commits
POST   /api/versions/:branchId/commits      # Create commit
GET    /api/versions/commits/:id            # Get commit details
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test                # Run all tests
npm run test:coverage   # Run with coverage
```

### Frontend Tests
```bash
cd frontend
npm test                # Run all tests
npm run test:ui         # Run with UI
npm run test:coverage   # Run with coverage
```

## 🚀 Deployment

### Production Build
```bash
# Build frontend
cd frontend
npm run build

# Build backend
cd ../backend
npm run build
```

### Docker Production
```bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Deploy to production
docker-compose -f docker-compose.prod.yml up -d
```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/chronoleap
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
AWS_S3_BUCKET=chronoleap-data
SMTP_HOST=smtp.gmail.com
FRONTEND_URL=http://localhost:3000
```

#### Frontend (.env.local)
```env
VITE_API_URL=http://localhost:3001
VITE_WS_URL=ws://localhost:3001
```

## 📈 Performance Considerations

### Frontend Optimizations
- Virtual scrolling for large datasets (react-virtual)
- Code splitting with React.lazy()
- Memoization with React.memo and useMemo
- Debounced search and filtering

### Backend Optimizations
- Database connection pooling
- Redis caching for frequently accessed data
- Compression middleware
- Rate limiting
- Async file processing

### Data Storage
- Content-addressable storage prevents duplication
- Parquet format for efficient column storage
- S3 multipart uploads for large files

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a pull request

### Development Guidelines
- Follow TypeScript strict mode
- Use ESLint and Prettier for code formatting
- Write tests for new features
- Update documentation for API changes

## 🐛 Troubleshooting

### Common Issues

#### Database Connection Failed
```bash
# Check if PostgreSQL is running
docker-compose ps

# Reset database
docker-compose down -v
docker-compose up -d postgres
cd backend && npm run migrate
```

#### Frontend Build Errors
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### Port Already in Use
```bash
# Find and kill process using port 3000/3001
lsof -ti:3000 | xargs kill -9
lsof -ti:3001 | xargs kill -9
```

## 📚 Additional Resources

- [API Documentation](./docs/api.md)
- [Database Schema](./docs/schema.md)
- [Deployment Guide](./docs/deployment.md)
- [Contributing Guidelines](./CONTRIBUTING.md)

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- React team for the amazing framework
- PostgreSQL for robust data storage
- Docker for containerization
- All open-source contributors

---

**ChronoLeap** - Making data science collaboration as easy as Git! 🚀
