import React, { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import Navbar from './components/layout/Navbar.jsx'
import Sidebar from './components/layout/Sidebar.jsx'
import ProtectedRoute from './routes/ProtectedRoute.jsx'
import ErrorBoundary from './components/pages/Shared/ErrorBoundary.jsx'
import NotFound from './components/pages/Shared/NotFound.jsx'

// SuperAdmin
import LoginContainer from './components/pages/Auth/LoginContainer.jsx'
import SuperAdminDashboard from './components/pages/SuperAdmin/SuperAdminDashboard.jsx'
import InviteAdmin from './components/pages/SuperAdmin/InviteAdmin.jsx'
import InviteCandidate from './components/pages/SuperAdmin/InviteCandidate.jsx'
import PasswordResetRequest from './components/pages/SuperAdmin/PasswordResetRequest.jsx'

// Admin
import AdminRegister from './components/pages/Admin/AdminRegister.jsx'
import ResetPassword from './components/pages/Admin/ResetPassword.jsx'
import Activate from './components/pages/Admin/Activate.jsx'
import AdminDashboard from './components/pages/Admin/AdminDashboard.jsx'
import AdminInviteCandidate from './components/pages/Admin/AdminInviteCandidate.jsx'
import QuizDashboard from './components/pages/Admin/QuizDashboard.jsx'
import CreateQuiz from './components/pages/Admin/CreateQuiz.jsx'
import EditQuiz from './components/pages/Admin/EditQuiz.jsx'
import QuizPreview from './components/pages/Admin/QuizPreview.jsx'
import AssignQuiz from './components/pages/Admin/AssignQuiz.jsx'
import QuizAnalytics from './components/pages/Admin/QuizAnalytics.jsx'
import CandidateAnalytics from './components/pages/Admin/CandidateAnalytics.jsx'
import CandidateAttemptDetails from './components/pages/Admin/CandidateAttemptDetails.jsx'
import StudentDetails from './components/pages/Admin/StudentDetails.jsx'
import QuestionSettings from './components/pages/Admin/QuestionSettings.jsx'
import ViewProfile from './components/pages/Shared/ViewProfile.jsx'
import Help from './components/pages/Shared/Help.jsx'

// Question Bank
import CategoryList from './components/pages/QuestionBank/CategoryList.jsx'
import CategoryForm from './components/pages/QuestionBank/CategoryForm.jsx'
import CategoryPreview from './components/pages/QuestionBank/CategoryPreview.jsx'
import DifficultyList from './components/pages/QuestionBank/DifficultyList.jsx'
import QuestionTypeList from './components/pages/QuestionBank/QuestionTypeList.jsx'
import QuestionList from './components/pages/QuestionBank/QuestionList.jsx'
import QuestionForm from './components/pages/QuestionBank/QuestionForm.jsx'
import ExcelImport from './components/pages/QuestionBank/ExcelImport.jsx'
import QuestionPreview from './components/pages/QuestionBank/QuestionPreview.jsx'

// Candidate
import CandidateLogin from './components/pages/Candidate/CandidateLogin.jsx'
import QuizDetails from './components/pages/Candidate/QuizDetails.jsx'
import CandidateTerms from './components/pages/Candidate/CandidateTerms.jsx'
import QuizPage from './components/pages/Candidate/QuizPage.jsx'
import ThankYouPage from './components/pages/Candidate/ThankYouPage.jsx'

import { QuestionProvider } from './contexts/QuestionContext.jsx'
import { CategoryProvider } from './contexts/CategoryContext.jsx'
import { AuthProvider } from './contexts/AuthContext.jsx'

function AppShell({ children }) {
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-[1400px] px-4 md:px-6 lg:px-8">
        <div className="grid grid-cols-12 gap-6 py-6">
          <div className="hidden md:block md:col-span-3 lg:col-span-2">
            <div className="sticky top-24">
              <Sidebar />
            </div>
          </div>
          <main className="col-span-12 md:col-span-9 lg:col-span-10">{children}</main>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <QuestionProvider>
          <CategoryProvider>
              <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<LoginContainer />} />
                {/* Legacy routes -> redirect to unified login */}
                <Route path="/admin/login" element={<Navigate to="/login" replace />} />
                <Route path="/superadmin/login" element={<Navigate to="/login" replace />} />

                {/* SuperAdmin */}
                <Route
                  path="/superadmin/dashboard"
                  element={
                    <ProtectedRoute role="superadmin">
                      <AppShell>
                        <SuperAdminDashboard />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/superadmin/invite-admin"
                  element={
                    <ProtectedRoute role="superadmin">
                      <AppShell>
                        <InviteAdmin />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/superadmin/invite-candidate"
                  element={
                    <ProtectedRoute role="superadmin">
                      <AppShell>
                        <InviteCandidate />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/superadmin/profile"
                  element={
                    <ProtectedRoute role="superadmin">
                      <AppShell>
                        <ViewProfile />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/superadmin/password-reset-request"
                  element={
                    <ProtectedRoute role="superadmin">
                      <AppShell>
                        <PasswordResetRequest />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />

                {/* Admin Auth */}
                <Route path="/admin/register" element={<AdminRegister />} />
                <Route path="/activate" element={<Activate />} />
                <Route path="/reset-password" element={<ResetPassword />} />

                {/* Admin App */}
                <Route
                  path="/admin/dashboard"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <AdminDashboard />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/invite-candidate"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <AdminInviteCandidate />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/quizzes"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <QuizDashboard />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/quizzes/new"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <CreateQuiz />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/quizzes/:id/edit"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <EditQuiz />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/quizzes/:id/preview"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <QuizPreview />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/assign-quiz"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <AssignQuiz />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/candidate-analytics"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <CandidateAnalytics />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/profile"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <ViewProfile />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/quiz-analytics"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <QuizAnalytics />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/attempt/:attemptId"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <CandidateAttemptDetails />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/analytics/quiz/:quizId"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <QuizAnalytics />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/analytics/candidate/:id"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <CandidateAnalytics />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
             
                {/* Student Details */}
                <Route
                  path="/admin/student/:id"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <StudentDetails />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />

                {/* Question Bank */}
                <Route
                  path="/admin/question-settings"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <QuestionSettings />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/categories"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <CategoryList />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/categories/new"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <CategoryForm />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/categories/:id/edit"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <CategoryForm />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/categories/:id/preview"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <CategoryPreview />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/difficulties"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <DifficultyList />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/question-types"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <QuestionTypeList />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/questions"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <QuestionList />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/questions/new"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <QuestionForm />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/questions/:id/edit"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <QuestionForm />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/questions/:id/preview"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <QuestionPreview />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/questions/import"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <div className="max-w-4xl">
                          <div className="mb-6">
                            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Import Questions</h1>
                            <p className="text-slate-600 dark:text-slate-400 mt-2">Upload an Excel file to import multiple questions at once.</p>
                          </div>
                          <ExcelImport onImportComplete={() => window.location.reload()} />
                        </div>
                      </AppShell>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/help"
                  element={
                    <ProtectedRoute role="admin">
                      <AppShell>
                        <Help />
                      </AppShell>
                    </ProtectedRoute>
                  }
                />

                {/* Candidate */}
                <Route path="/candidate-login" element={<CandidateLogin />} />
                <Route path="/candidate/login" element={<CandidateLogin />} />
                <Route path="/quiz-details" element={<QuizDetails />} />
                <Route path="/candidate-terms" element={<CandidateTerms />} />
                <Route path="/candidate/terms" element={<CandidateTerms />} />
                <Route path="/candidate/thank-you" element={<ThankYouPage />} />
                <Route path="/candidate/quiz/:id" element={<QuizPage />} />
                <Route path="/start-quiz" element={<QuizPage />} />
                <Route path="/thank-you" element={<ThankYouPage />} />

                {/* 404 */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </CategoryProvider>
          </QuestionProvider>
      </AuthProvider>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </ErrorBoundary>
  )
}