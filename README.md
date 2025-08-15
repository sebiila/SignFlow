# SignFlow - Digital PDF signing and managing platform

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
[![Express](https://img.shields.io/badge/Express-4.18-red.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-5.0+-green.svg)](https://mongodb.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Architecture Overview](#architecture-overview)
- [Features](#features)
- [Setup Instructions](#setup-instructions)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Deployment Guide](#deployment-guide)
- [Folder Structure](#folder-structure)
- [Assumptions Made](#assumptions-made)
- [Design Decisions](#design-decisions)
- [Contributing Guidelines](#contributing-guidelines)
- [License](#license)

## 🎯 Project Overview

SignFlow is a comprehensive digital document signing platform that enables secure and efficient document workflows. The application provides a complete solution for document management, digital signatures, and workflow automation.

### Purpose

- **Streamline document signing processes** for businesses and individuals
- **Ensure security and authenticity** of digital signatures
- **Provide role-based access control** for document management
- **Enable real-time PDF rendering** and signature placement
- **Support document workflow tracking** from upload to verification

### Main Features

- **User Authentication & Authorization**: JWT-based authentication with role-based access
- **Document Upload & Management**: PDF file upload with metadata tracking
- **Digital Signature Capture**: Canvas-based signature drawing and placement
- **Document Assignment**: Assign documents to specific signers by email
- **Workflow Management**: Track document status (Draft → Uploaded → Assigned → Signed → Verified/Rejected)
- **Real-time PDF Rendering**: Multi-page PDF viewing with navigation
- **Audit Trail**: Complete activity logging and tracking

## 🏗️ Architecture Overview

SignFlow follows a **monorepo structure** with separate folders for client and server components, enabling independent development and deployment while maintaining code cohesion.

### Technology Stack

#### Frontend (Client)

- **Framework**: React 18 with Vite for fast development
- **Routing**: React Router DOM for client-side navigation
- **Styling**: Tailwind CSS for utility-first styling
- **PDF Handling**: React-PDF with PDF.js for PDF rendering
- **HTTP Client**: Axios for API communication
- **Signature Capture**: React Signature Canvas for digital signature drawing
- **State Management**: React Context API for authentication state

#### Backend (Server)

- **Runtime**: Node.js 18+ with ES modules
- **Framework**: Express.js for RESTful API
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT with access and refresh tokens
- **File Upload**: Multer for multipart form handling
- **PDF Storage**: PDF buffer storage in MongoDB
- **Cloud Storage**: Cloudinary for backup and CDN capabilities
- **Documentation**: Swagger/OpenAPI 3.0
- **Security**: Helmet, CORS, rate limiting, HPP protection
- **Logging**: Pino for structured logging
- **Testing**: Jest with Supertest

### Architecture Pattern

- **RESTful API Design**: Stateless API endpoints
- **MVC Pattern**: Model-View-Controller separation
- **Middleware Architecture**: Modular middleware for security and validation
- **Role-Based Access Control**: UPLOADER and SIGNER roles
- **Document-Centric Design**: Documents as the central entity

## ✨ Features

### User Roles & Capabilities

#### Uploader Role

- Create and upload PDF documents
- Assign documents to signers by email
- Track document status and progress
- Verify or reject signed documents
- View signed documents dashboard
- Add rejection reasons with notes

#### Signer Role

- View pending document assignments
- Render multi-page PDFs with navigation
- Draw digital signatures on canvas
- Place signatures on specific pages
- Submit signed documents
- View signed and rejected documents history
- Drag signatures to any position on PDF
- Add signatures to multiple pages
- Preview signatures before placement

### Core Functionality

- **Multi-page PDF Support**: Navigate through all PDF pages
- **Signature Positioning**: Place signatures at specific coordinates
- **Real-time Preview**: Preview signatures before applying
- **Status Tracking**: Complete workflow status management
- **Error Handling**: Graceful error handling with user feedback
- **Responsive Design**: Works on desktop and mobile devices

### Signed PDF Features

- **Cloudinary Storage**: Signed PDFs automatically uploaded to Cloudinary
- **Thumbnail Generation**: Automatic thumbnail creation for document previews
- **PDF Viewer**: Full-featured PDF viewer with zoom and navigation
- **Verification Workflow**: Uploader can verify or reject signed documents
- **Rejection Reasons**: Detailed rejection feedback for signers
- **Document Security**: View-only access with proper authorization

## 🚀 Setup Instructions

### Prerequisites

- **Node.js**: Version 18.0.0 or higher
- **npm**: Version 8.0.0 or higher
- **MongoDB**: Version 5.0 or higher (local or cloud)
- **Git**: For cloning the repository

### Step-by-Step Setup

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd SignFlow
   ```

2. **Set up the Backend Server**

   ```bash
   cd server
   npm install
   cp env.example .env
   # Configure your .env file (see Environment Variables section)
   ```

3. **Set up the Frontend Client**

   ```bash
   cd ../client
   npm install
   ```

4. **Start MongoDB**

   ```bash
   # Local MongoDB
   mongod

   # Or use MongoDB Atlas (cloud)
   # Update MONGO_URI in server/.env
   ```

5. **Start the Backend Server**

   ```bash
   cd ../server
   npm run dev
   ```

6. **Start the Frontend Client**

   ```bash
   cd ../client
   npm run dev
   ```

7. **Access the Application**
   - **Frontend**: http://localhost:3000
   - **Backend API**: http://localhost:4000
   - **API Documentation**: http://localhost:4000/api/v1/docs

## 🔧 Environment Variables

### Backend Environment Variables

Create a `.env` file in the `server/` directory:

```env
# Server Configuration
PORT=4000
NODE_ENV=development

# MongoDB Configuration
MONGO_URI=mongodb://localhost:27017/signflow

# JWT Configuration
JWT_ACCESS_SECRET=your_super_secret_access_key_change_in_production
JWT_REFRESH_SECRET=your_super_secret_refresh_key_change_in_production
ACCESS_TOKEN_EXPIRES=15m
REFRESH_TOKEN_EXPIRES=7d

# Cloudinary Configuration (Optional)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# CORS Configuration
CORS_ORIGIN=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# File Upload Limits
MAX_FILE_SIZE=20971520
ALLOWED_MIME_TYPES=application/pdf

# Logging
LOG_LEVEL=info
```

### Frontend Environment Variables

Create a `.env` file in the `client/` directory:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:4000/api/v1

# Development Configuration
VITE_DEV_MODE=true
```

## 🏃‍♂️ Running the Application

### Development Mode

#### Backend Server

```bash
cd server
npm run dev          # Start with nodemon (auto-restart)
npm start           # Start production server
```

#### Frontend Client

```bash
cd client
npm run dev         # Start Vite development server
npm run build       # Build for production
npm run preview     # Preview production build
```

### Production Mode

#### Backend

```bash
cd server
npm start           # Start production server
```

#### Frontend

```bash
cd client
npm run build       # Build optimized production files
# Serve the dist/ folder with your web server
```

### Running Both Together

You can run both client and server simultaneously using separate terminal windows or use a process manager like `concurrently`:

```bash
# Terminal 1 - Backend
cd server && npm run dev

# Terminal 2 - Frontend
cd client && npm run dev
```

## 📚 API Documentation

### Swagger Documentation

The API documentation is automatically generated using Swagger/OpenAPI 3.0 and is available at:

- **Local Development**: http://localhost:4000/api/v1/docs
- **Production**: https://your-domain.com/api/v1/docs

### Features

- **Interactive Testing**: Try API endpoints directly from the documentation
- **Request/Response Examples**: Real-world usage examples
- **Authentication**: JWT Bearer token authentication
- **Schema Definitions**: Complete data model documentation
- **Error Codes**: All possible response codes and messages

### Authentication

The API uses JWT Bearer token authentication:

1. **Register/Login** to get access and refresh tokens
2. **Include token** in Authorization header:
   ```
   Authorization: Bearer <access_token>
   ```
3. **Refresh token** when access token expires

### API Endpoints

#### Authentication

- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - User logout

#### Documents

- `POST /api/v1/documents` - Create document
- `POST /api/v1/documents/upload/:id` - Upload PDF file
- `POST /api/v1/documents/:id/assign` - Assign to signer
- `POST /api/v1/documents/:id/sign` - Sign document
- `GET /api/v1/documents` - List documents
- `GET /api/v1/documents/signed` - Get signed documents
- `GET /api/v1/documents/rejected` - Get rejected documents
- `GET /api/v1/documents/:id/pdf` - Download PDF
- `GET /api/v1/documents/:id` - Get document details
- `POST /api/v1/documents/:id/verify` - Verify/reject document

#### Users

- `GET /api/v1/users/me` - Get current user profile

## 🧪 Testing

### Backend Testing

```bash
cd server

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- --testNamePattern="auth"
```

### Frontend Testing

```bash
cd client

# Run linting
npm run lint

# Fix linting issues
npm run lint -- --fix
```

### Test Coverage

The backend includes comprehensive test coverage for:

- Authentication endpoints
- Document management
- File upload functionality
- Error handling
- Middleware validation

## 🚀 Deployment Guide

### Backend Deployment

#### Option 1: Render (Recommended)

1. **Connect your GitHub repository** to Render
2. **Create a new Web Service**
3. **Configure environment variables** in Render dashboard
4. **Set build command**: `npm install`
5. **Set start command**: `npm start`
6. **Deploy automatically** on push to main branch

#### Option 2: Heroku

1. **Install Heroku CLI**
2. **Create Heroku app**:
   ```bash
   heroku create your-signflow-app
   ```
3. **Set environment variables**:
   ```bash
   heroku config:set MONGO_URI=your_mongodb_uri
   heroku config:set JWT_ACCESS_SECRET=your_secret
   # ... other variables
   ```
4. **Deploy**:
   ```bash
   git push heroku main
   ```

#### Option 3: Docker

```bash
cd server
npm run docker:build
npm run docker:run
```

### Frontend Deployment

#### Option 1: Vercel (Recommended)

1. **Connect your GitHub repository** to Vercel
2. **Set build command**: `npm run build`
3. **Set output directory**: `dist`
4. **Configure environment variables**
5. **Deploy automatically** on push to main branch

#### Option 2: Netlify

1. **Connect your GitHub repository** to Netlify
2. **Set build command**: `npm run build`
3. **Set publish directory**: `dist`
4. **Configure environment variables**
5. **Deploy automatically**

#### Option 3: Static Hosting

```bash
cd client
npm run build
# Upload dist/ folder to your web server
```

### Environment Variables for Production

#### Backend Production Variables

```env
NODE_ENV=production
PORT=4000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/signflow
JWT_ACCESS_SECRET=your_production_secret_key
JWT_REFRESH_SECRET=your_production_refresh_secret
CORS_ORIGIN=https://your-frontend-domain.com
```

#### Frontend Production Variables

```env
VITE_API_BASE_URL=https://your-backend-domain.com/api/v1
```

## 📁 Folder Structure

```
SignFlow/
├── client/                          # React frontend application
│   ├── public/                      # Static assets
│   │   └── pdf.worker.min.js        # PDF.js worker file
│   ├── src/
│   │   ├── components/              # Reusable React components
│   │   │   ├── Navbar.jsx           # Navigation component
│   │   │   ├── ProtectedRoute.jsx   # Route protection
│   │   │   ├── signer/              # Signer-specific components
│   │   │   │   ├── PendingDocuments.jsx
│   │   │   │   ├── SignDocument.jsx
│   │   │   │   ├── SignedDocuments.jsx
│   │   │   │   ├── RejectedDocuments.jsx
│   │   │   │   └── SignerDashboard.jsx
│   │   │   └── uploader/            # Uploader-specific components
│   │   │       ├── MyDocuments.jsx
│   │   │       ├── SignedDocuments.jsx
│   │   │       ├── UploaderDashboard.jsx
│   │   │       └── UploadNewDocument.jsx
│   │   ├── contexts/                # React Context providers
│   │   │   └── AuthContext.jsx      # Authentication state
│   │   ├── pages/                   # Page components
│   │   │   ├── Home.jsx             # Landing page
│   │   │   ├── Login.jsx            # Login page
│   │   │   ├── Register.jsx         # Registration page
│   │   │   ├── Signer.jsx           # Signer layout
│   │   │   └── Uploader.jsx         # Uploader layout
│   │   ├── services/                # API service layer
│   │   │   └── api.js               # Axios configuration
│   │   ├── hooks/                   # Custom React hooks
│   │   ├── utils/                   # Utility functions
│   │   ├── App.jsx                  # Main application component
│   │   ├── main.jsx                 # Application entry point
│   │   └── index.css                # Global styles
│   ├── package.json                 # Dependencies and scripts
│   ├── vite.config.js               # Vite configuration
│   ├── tailwind.config.js           # Tailwind CSS configuration
│   ├── postcss.config.js            # PostCSS configuration
│   └── README.md                    # Client documentation
├── server/                          # Express.js backend API
│   ├── src/
│   │   ├── auth/                    # Authentication module
│   │   │   ├── auth.controller.js   # Auth business logic
│   │   │   ├── auth.routes.js       # Auth routes
│   │   │   ├── jwt.js               # JWT utilities
│   │   │   └── middlewares/         # Auth middlewares
│   │   │       ├── requireAuth.js   # Authentication middleware
│   │   │       └── requireRole.js   # Role-based access control
│   │   ├── documents/               # Document management
│   │   │   ├── document.controller.js # Document business logic
│   │   │   ├── document.model.js    # Document schema
│   │   │   └── document.routes.js   # Document routes
│   │   ├── users/                   # User management
│   │   │   ├── user.controller.js   # User business logic
│   │   │   ├── user.model.js        # User schema
│   │   │   └── user.routes.js       # User routes
│   │   ├── assignments/             # Document assignments
│   │   │   ├── assignment.model.js  # Assignment schema
│   │   │   └── assignment.routes.js # Assignment routes
│   │   ├── signatures/              # Signature management
│   │   │   ├── signature.model.js   # Signature schema
│   │   │   └── signature.routes.js  # Signature routes
│   │   ├── audit/                   # Audit logging
│   │   │   ├── audit.model.js       # Audit schema
│   │   │   └── audit.routes.js      # Audit routes
│   │   ├── config/                  # Configuration files
│   │   │   ├── db.js                # Database configuration
│   │   │   ├── env.js               # Environment variables
│   │   │   ├── logger.js            # Logging configuration
│   │   │   └── cloudinary.js        # Cloudinary configuration
│   │   ├── core/                    # Core utilities
│   │   │   ├── errors/              # Error handling
│   │   │   │   ├── ApiError.js      # Custom error class
│   │   │   │   └── errorHandler.js  # Global error handler
│   │   │   ├── security/            # Security utilities
│   │   │   │   ├── cors.js          # CORS configuration
│   │   │   │   └── rateLimit.js     # Rate limiting
│   │   │   └── utils/               # Utility functions
│   │   │       └── asyncHandler.js  # Async error wrapper
│   │   ├── docs/                    # API documentation
│   │   │   ├── swagger.js           # Swagger configuration
│   │   │   └── swagger-ui.js        # Swagger UI setup
│   │   ├── app.js                   # Express app configuration
│   │   └── server.js                # Server entry point
│   ├── test/                        # Test files
│   │   └── setup.js                 # Test setup
│   ├── scripts/                     # Utility scripts
│   ├── package.json                 # Dependencies and scripts
│   ├── env.example                  # Environment variables template
│   ├── docker-compose.yml           # Docker Compose configuration
│   ├── Dockerfile                   # Docker configuration
│   ├── jest.config.js               # Jest configuration
│   └── README.md                    # Server documentation
└── README.md                        # Main overview (this file)
```

## 🤔 Assumptions Made

### Technical Assumptions

1. **Authentication Method**: JWT-based authentication with access and refresh tokens
2. **File Storage Approach**: PDFs stored as buffers in MongoDB with Cloudinary as backup
3. **Database Choice**: MongoDB for flexible document storage and scalability
4. **API Design**: RESTful API with JSON responses
5. **Frontend Framework**: React with modern hooks and functional components
6. **Build Tool**: Vite for faster development experience

### User Experience Assumptions

1. **Desktop-First Design**: Primary design for desktop users with responsive mobile support
2. **Role-Based Access**: Two distinct user roles (UPLOADER, SIGNER) for clear separation
3. **PDF Format**: Primary document format for signing workflows
4. **Real-time Rendering**: PDF rendering happens in real-time without server processing
5. **Signature Capture**: Canvas-based signature drawing for natural feel

### Security Assumptions

1. **HTTPS in Production**: All production deployments use HTTPS
2. **Environment Variables**: Sensitive data stored in environment variables
3. **Input Validation**: Comprehensive validation on both client and server
4. **Rate Limiting**: Protection against abuse and DDoS attacks
5. **CORS Configuration**: Restrictive CORS for security

## 🎨 Design Decisions

### Architecture Decisions

#### Monorepo Structure

- **Why**: Easier code sharing, unified versioning, and simplified deployment
- **Alternative Considered**: Separate repositories for client and server
- **Decision**: Monorepo for better development experience and code cohesion

#### Express.js Backend

- **Why**: Simplicity, extensive middleware ecosystem, and proven reliability
- **Alternative Considered**: Fastify, Koa, or NestJS
- **Decision**: Express.js for its simplicity and extensive documentation

#### MongoDB Database

- **Why**: Flexible document storage, scalability, and JSON-like data structure
- **Alternative Considered**: PostgreSQL, MySQL
- **Decision**: MongoDB for its flexibility with document-centric data

#### JWT Authentication

- **Why**: Stateless authentication, scalability, and industry standard
- **Alternative Considered**: Session-based authentication
- **Decision**: JWT for better scalability and stateless design

### Frontend Decisions

#### React with Vite

- **Why**: Fast development experience, modern tooling, and excellent developer experience
- **Alternative Considered**: Create React App, Next.js
- **Decision**: React with Vite for faster builds and better performance

#### Tailwind CSS

- **Why**: Utility-first approach, rapid development, and consistent design system
- **Alternative Considered**: Styled Components, Material-UI, Bootstrap
- **Decision**: Tailwind CSS for rapid UI development and design consistency

#### React-PDF

- **Why**: Robust PDF rendering capabilities and active maintenance
- **Alternative Considered**: PDF.js directly, react-pdf-viewer
- **Decision**: React-PDF for its comprehensive PDF handling features

### Security Decisions

#### PDF Buffer Storage

- **Why**: Better control over file access, no external dependencies for file serving
- **Alternative Considered**: Direct Cloudinary URLs, S3 storage
- **Decision**: MongoDB buffer storage with Cloudinary backup

#### Role-Based Access Control

- **Why**: Clear separation of concerns and security boundaries
- **Alternative Considered**: Permission-based system
- **Decision**: Simple role-based system for better user experience

## 🤝 Contributing Guidelines

### Getting Started

1. **Fork the repository**
2. **Create a feature branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make your changes** and commit them:
   ```bash
   git commit -m "feat: add new feature description"
   ```
4. **Push to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```
5. **Create a Pull Request**

### Branch Naming Conventions

- `feature/feature-name` - New features
- `bugfix/bug-description` - Bug fixes
- `hotfix/urgent-fix` - Critical fixes
- `docs/documentation-update` - Documentation changes
- `refactor/code-improvement` - Code refactoring

### Commit Message Format

Use conventional commit format:

```
type(scope): description

[optional body]

[optional footer]
```

Types:

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

### Code Style

#### Backend

- Use ESLint configuration
- Follow Express.js best practices
- Use async/await for asynchronous operations
- Implement proper error handling

#### Frontend

- Use ESLint configuration
- Follow React best practices
- Use functional components with hooks
- Implement proper TypeScript (if applicable)

### Testing

- Write tests for new features
- Ensure all tests pass before submitting PR
- Maintain or improve test coverage

### Pull Request Process

1. **Update documentation** if needed
2. **Add tests** for new functionality
3. **Ensure all tests pass**
4. **Update environment variables** if needed
5. **Provide clear description** of changes
6. **Link related issues** if applicable

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

### MIT License Summary

- ✅ **Commercial Use**: Allowed
- ✅ **Modification**: Allowed
- ✅ **Distribution**: Allowed
- ✅ **Private Use**: Allowed
- ⚠️ **Liability**: Limited
- ⚠️ **Warranty**: Limited

---

## 🆘 Support

If you encounter any issues or have questions:

1. **Check the documentation** in `client/README.md` and `server/README.md`
2. **Review the API documentation** at http://localhost:4000/api/v1/docs
3. **Check existing issues** in the repository
4. **Create a new issue** with detailed information

## 🙏 Acknowledgments

- **React Team** for the amazing frontend framework
- **Express.js Team** for the robust backend framework
- **MongoDB Team** for the flexible database solution
- **Vite Team** for the fast build tool
- **Tailwind CSS Team** for the utility-first CSS framework

---

**Note**: This application is designed for educational and commercial use. Make sure to configure proper security measures for production deployments.
