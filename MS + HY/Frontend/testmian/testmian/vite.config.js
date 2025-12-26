import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react({
    jsxRuntime: 'automatic'
  })],
  resolve: {
    alias: {
      'react': 'react',
      'react-dom': 'react-dom'
    }
  },
  server: {
    port: 5173, // Frontend server port - must match the port in email links
    open: true,
    proxy: {
      // Handle auth endpoints - route directly to auth service
      '/api/auth': {
        target: 'http://localhost:8082', // Auth service
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, ''), // /api/auth/validate-magic-link -> /auth/validate-magic-link
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log('Proxying auth request to backend:', req.method, req.url);
          });
        }
      },
      // Handle category endpoints - route to auth service
      '/api/categories': {
        target: 'http://localhost:8082', // Auth service
        changeOrigin: true,
        secure: false
        // Keep /api prefix - CategoryController expects /api/categories
      },
      // Handle question endpoints - route to auth service
      '/api/questions': {
        target: 'http://localhost:8082', // Auth service
        changeOrigin: true,
        secure: false
        // Keep /api prefix - QuestionController expects /api/questions
      },
      // Handle question type endpoints - route to auth service
      '/api/question-types': {
        target: 'http://localhost:8082', // Auth service
        changeOrigin: true,
        secure: false
        // Keep /api prefix - QuestionTypeController expects /api/question-types
      },
      // Handle difficulty endpoints - route to auth service
      '/api/difficulties': {
        target: 'http://localhost:8082', // Auth service
        changeOrigin: true,
        secure: false
        // Keep /api prefix - DifficultyController expects /api/difficulties
      },
      // Handle option endpoints - route to auth service
      '/api/options': {
        target: 'http://localhost:8082', // Auth service
        changeOrigin: true,
        secure: false
        // Keep /api prefix - OptionController expects /api/options
      },
      // Handle user endpoints - route to auth service
      '/api/users': {
        target: 'http://localhost:8082', // Auth service
        changeOrigin: true,
        secure: false
        // Keep /api prefix - UserServiceController expects /api/users
      },
      // Handle candidate endpoints - route to auth service
      '/api/candidates': {
        target: 'http://localhost:8081', // Auth service
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, '') // /api/candidates -> /candidates
      },
      // Handle super admin endpoints - route to auth service
      '/api/super-admin': {
        target: 'http://localhost:8082', // Auth service
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, '') // /api/super-admin/admins -> /super-admin/admins
      },
      // Handle quiz-related endpoints - route to quiz service
      '/api/quizzes': {
        target: 'http://localhost:8083', // Quiz service - FIXED: Changed from 8082 to 8083
        changeOrigin: true,
        secure: false
        // Don't rewrite path - quiz service expects /api/quizzes
      },
      '/api/assignments': {
        target: 'http://localhost:8083', // Quiz service (assignments are part of quiz service) - FIXED: Changed from 8082 to 8083
        changeOrigin: true,
        secure: false
        // Don't rewrite path - quiz service expects /api/assignments
      },
      '/api/candidate': {
        target: 'http://localhost:8083', // Quiz service (candidate endpoints are part of quiz service) - FIXED: Changed from 8082 to 8083
        changeOrigin: true,
        secure: false
        // Don't rewrite path - quiz service expects /api/candidate
      },
      // Handle quiz attempt endpoints - route to quiz attempt service
      '/api/attempts': {
        target: 'http://localhost:8084', // Quiz attempt service (port 8084)
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, '') // /api/attempts -> /attempts
      },
      '/api/attempt': {
        target: 'http://localhost:8084', // Quiz attempt service (for violation endpoints)
        changeOrigin: true,
        secure: false
        // Keep /api prefix - QuizMonitoringController expects /api/attempt/{id}/violation
      },
      '/api/quiz-monitoring': {
        target: 'http://localhost:8084', // Quiz attempt service (monitoring is part of attempt service)
        changeOrigin: true,
        secure: false
        // Keep /api prefix - QuizMonitoringController expects /api
      },
      '/api/quiz-policies': {
        target: 'http://localhost:8084', // Quiz attempt service (policies are part of attempt service)
        changeOrigin: true,
        secure: false
        // Keep /api prefix - QuizPolicyController expects /api/quiz-policies
      },
      '/api/quiz-timer': {
        target: 'http://localhost:8084', // Quiz attempt service (timer is part of attempt service)
        changeOrigin: true,
        secure: false
        // Keep /api prefix - QuizTimerController expects /api/quiz-timer
      },
      '/api/analytics': {
        target: 'http://localhost:8084', // Quiz attempt service (analytics is part of attempt service)
        changeOrigin: true,
        secure: false
        // Keep /api prefix - AnalyticsController expects /api/analytics
      },
      '/api/scores': {
        target: 'http://localhost:8084', // Quiz attempt service (scores are part of attempt service)
        changeOrigin: true,
        secure: false
        // Keep /api prefix - ScoreController expects /api/scores
      },
      // All other /api routes go to quiz service as fallback
      '/api': {
        target: 'http://localhost:8083', // Quiz service as default - FIXED: Changed from 8082 to 8083
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
})


