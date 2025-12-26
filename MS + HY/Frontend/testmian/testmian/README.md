# Testmian - Assessment & Hiring Platform

A comprehensive assessment and hiring platform built with modern web technologies. Testmian streamlines quiz management, candidate evaluations, and analytics with a clean, professional interface.

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Run tests
npm test

# 4. Build for production
npm run build
```

## 🛠️ Technology Stack

- **Framework**: Vite + React 18
- **Styling**: Tailwind CSS with dark mode support
- **Routing**: React Router v6
- **State Management**: React Context API
- **Forms**: React Hook Form
- **HTTP Client**: Axios
- **Testing**: Jest + React Testing Library + MSW
- **UI Components**: Custom component library with reusable elements

## 🎯 Key Features

### User Roles
- **Super Admin**: Full system access, admin management, and analytics
- **Admin**: Quiz creation, candidate management, and reporting

### Core Functionality
- **Quiz Management**: Create, edit, and organize quizzes with various question types
- **Question Bank**: Comprehensive question repository with categories and difficulty levels
- **Candidate Management**: Invite candidates and track assessment progress
- **Analytics Dashboard**: Detailed performance metrics and reporting
- **Role-based Access Control**: Secure authentication and authorization system
- **Responsive Design**: Works seamlessly across desktop and mobile devices

### UI/UX Highlights
- Clean, professional interface with light gradients and glass effects
- Dark/light mode toggle with system preference detection
- Intuitive navigation with sidebar and top app bar
- Real-time notifications system
- Form validation and error handling

## 📁 Project Structure

```
src/
├── api/                   # API service layer
│   ├── api.js            # Base Axios instance with JWT interceptors
│   ├── authService.js    # Authentication API services
│   ├── userService.js    # User management API services
│   ├── questionService.js # Question management API services
│   ├── categoryService.js # Category management API services
│   ├── difficultyService.js # Difficulty management API services
│   ├── optionService.js   # Option management API services
│   ├── quizService.js     # Quiz management API services
│   ├── assignmentService.js # Assignment management API services
│   ├── attemptService.js  # Quiz attempt management API services
│   ├── analyticsService.js # Analytics API services
│   └── index.js           # API service exports
├── components/
│   ├── analytics/      # Chart components
│   ├── common/         # Reusable UI components
│   ├── layout/         # Layout components (Card, Table, etc.)
│   ├── pages/          # Page components organized by feature
│   └── shared/         # Shared components
├── contexts/           # React context providers
├── hooks/              # Custom React hooks
├── routes/             # Route configuration
├── utils/              # Utility functions
└── __tests__/          # Test files
```

## 🧪 Testing

The project includes a comprehensive test suite using:
- Unit tests for components and hooks
- Integration tests for user flows
- Mock API testing with MSW

Run tests with:
```bash
npm test          # Run tests once
npm run test:watch # Run tests in watch mode
```

## 📝 Development Notes

- Uses in-memory storage for data persistence (no localStorage)
- API service layer provides real backend integration
- API calls are mocked in tests using MSW
- Responsive design follows mobile-first approach
- Accessibility features implemented throughout
- Code follows modern React best practices

## 🔧 Environment Setup

1. Node.js version 16 or higher
2. npm or yarn package manager
3. Code editor with ESLint and Prettier support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## 📄 License

This project is proprietary and confidential. All rights reserved.