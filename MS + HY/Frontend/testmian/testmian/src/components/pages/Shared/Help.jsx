import React from 'react'
import Card from '../../layout/Card.jsx'
import { useAuth } from '../../../contexts/AuthContext.jsx'

export default function Help() {
  const { user } = useAuth()
  const isSuperAdmin = user?.role === 'superadmin'
  const isAdmin = user?.role === 'admin'

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Help & Documentation</h1>
      
      <Card>
        <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100 mb-4">Application Overview</h2>
        <p className="text-slate-600 dark:text-slate-400">
          Testmian is a comprehensive assessment and hiring platform designed to streamline quiz management, 
          candidate evaluations, and analytics. This documentation provides essential information for all user roles.
        </p>
      </Card>

      {isSuperAdmin && (
        <Card>
          <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100 mb-4">SuperAdmin Features & Navigation</h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-medium text-slate-800 dark:text-slate-200 mb-2">Dashboard Overview</h3>
              <p className="text-slate-600 dark:text-slate-400">
                The SuperAdmin Dashboard provides a comprehensive overview of system activities, including total admins, active candidates, and quizzes.
              </p>
            </div>
            
            <div>
              <h3 className="text-xl font-medium text-slate-800 dark:text-slate-200 mb-2">Navigation Options</h3>
              <ul className="list-disc list-inside text-slate-600 dark:text-slate-400 mt-2 ml-4 space-y-2">
                <li><strong>SuperAdmin Dashboard:</strong> Central hub for system monitoring and analytics</li>
                <li><strong>Invite Admin:</strong> Create and send invitations to new Admin users</li>
                <li><strong>Admin Area:</strong> Access all Admin-level features for direct management</li>
                <li><strong>Profile:</strong> Manage your personal account settings and preferences</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-xl font-medium text-slate-800 dark:text-slate-200 mb-2">Key Responsibilities</h3>
              <ul className="list-disc list-inside text-slate-600 dark:text-slate-400 mt-2 ml-4 space-y-2">
                <li>Manage Admin user accounts and permissions</li>
                <li>Oversee all system activities and analytics</li>
                <li>Approve password reset requests from Admin users</li>
                <li>Access comprehensive system reports</li>
                <li>Maintain system configuration and settings</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-xl font-medium text-slate-800 dark:text-slate-200 mb-2">Feature Details</h3>
              <div className="mt-3 space-y-4">
                <div className="border-l-4 border-primary-500 pl-4 py-1">
                  <h4 className="font-medium text-slate-700 dark:text-slate-300">Invite Admin</h4>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">
                    Create new Admin accounts by sending email invitations. You can specify the role and permissions for each invited user.
                  </p>
                </div>
                
                <div className="border-l-4 border-blue-500 pl-4 py-1">
                  <h4 className="font-medium text-slate-700 dark:text-slate-300">Admin Search</h4>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">
                    Search and manage existing Admin accounts. View account status, role assignments, and activity history.
                  </p>
                </div>
                
                <div className="border-l-4 border-green-500 pl-4 py-1">
                  <h4 className="font-medium text-slate-700 dark:text-slate-300">System Analytics</h4>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">
                    Monitor system-wide performance metrics, user activity trends, and platform utilization statistics.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {isAdmin && (
        <Card>
          <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100 mb-4">Admin Features & Navigation</h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-medium text-slate-800 dark:text-slate-200 mb-2">Dashboard Overview</h3>
              <p className="text-slate-600 dark:text-slate-400">
                The Admin Dashboard provides quick access to key functions, including recent quizzes, candidate management, and performance analytics.
              </p>
            </div>
            
            <div>
              <h3 className="text-xl font-medium text-slate-800 dark:text-slate-200 mb-2">Navigation Options</h3>
              <ul className="list-disc list-inside text-slate-600 dark:text-slate-400 mt-2 ml-4 space-y-2">
                <li><strong>Admin Dashboard:</strong> Central hub for daily administrative tasks</li>
                <li><strong>Quizzes:</strong> Create, manage, and monitor all quiz activities</li>
                <li><strong>Categories:</strong> Organize questions by topic or subject area</li>
                <li><strong>Question Bank:</strong> Create, edit, and manage question repository</li>
                <li><strong>Assign Quiz:</strong> Send quizzes to candidates via email invitations</li>
                <li><strong>Quiz Analytics:</strong> Review performance metrics and generate reports</li>
                <li><strong>Profile:</strong> Manage your personal account settings and preferences</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-xl font-medium text-slate-800 dark:text-slate-200 mb-2">Key Responsibilities</h3>
              <ul className="list-disc list-inside text-slate-600 dark:text-slate-400 mt-2 ml-4 space-y-2">
                <li>Create and manage quizzes and assessments</li>
                <li>Invite and manage candidate accounts</li>
                <li>Monitor quiz progress and results</li>
                <li>Generate candidate performance reports</li>
                <li>Maintain question bank and categories</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-xl font-medium text-slate-800 dark:text-slate-200 mb-2">Feature Details</h3>
              <div className="mt-3 space-y-4">
                <div className="border-l-4 border-primary-500 pl-4 py-1">
                  <h4 className="font-medium text-slate-700 dark:text-slate-300">Quizzes</h4>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">
                    Create new quizzes, edit existing ones, and monitor their status. Each quiz can be configured with time limits, descriptions, and assigned questions.
                  </p>
                </div>
                
                <div className="border-l-4 border-blue-500 pl-4 py-1">
                  <h4 className="font-medium text-slate-700 dark:text-slate-300">Categories</h4>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">
                    Organize questions by creating and managing categories. This helps in filtering and searching questions efficiently.
                  </p>
                </div>
                
                <div className="border-l-4 border-green-500 pl-4 py-1">
                  <h4 className="font-medium text-slate-700 dark:text-slate-300">Question Bank</h4>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">
                    Create, edit, and manage all questions. Supports multiple question types (MCQ) and difficulty levels (Beginner, Intermediate, Advanced).
                  </p>
                </div>
                
                <div className="border-l-4 border-yellow-500 pl-4 py-1">
                  <h4 className="font-medium text-slate-700 dark:text-slate-300">Assign Quiz</h4>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">
                    Send quizzes to candidates by entering their email addresses. Customize invitation messages and track completion status.
                  </p>
                </div>
                
                <div className="border-l-4 border-purple-500 pl-4 py-1">
                  <h4 className="font-medium text-slate-700 dark:text-slate-300">Quiz Analytics</h4>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">
                    View detailed performance metrics, including average scores, completion rates, and question-level analysis.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Common sections for all users */}
      <Card>
        <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100 mb-4">Authentication System</h2>
        <div className="space-y-4">
          <div>
            <h3 className="text-xl font-medium text-slate-800 dark:text-slate-200">Login Process</h3>
            <ol className="list-decimal list-inside text-slate-600 dark:text-slate-400 mt-2 ml-4 space-y-1">
              <li>Select your user role (Admin or Super Admin)</li>
              <li>Enter your registered email address</li>
              <li>Provide your account password</li>
              <li>Click "Sign in" to access your dashboard</li>
            </ol>
          </div>
          
          <div>
            <h3 className="text-xl font-medium text-slate-800 dark:text-slate-200">Password Reset Workflow</h3>
            <div className="mt-2">
              <p className="text-slate-600 dark:text-slate-400">
                <strong>Admin Users:</strong> Password reset requires Super Admin approval. 
                Click "Forgot Password" on the login screen to initiate the request process.
              </p>
              <p className="text-slate-600 dark:text-slate-400 mt-2">
                <strong>Super Admin Users:</strong> Direct password reset capability. 
                Click "Forgot Password" to immediately receive a reset link.
              </p>
            </div>
          </div>
          
          <div>
            <h3 className="text-xl font-medium text-slate-800 dark:text-slate-200">Theme Preferences</h3>
            <p className="text-slate-600 dark:text-slate-400 mt-2">
              Toggle between light and dark mode using the theme switcher in the navigation bar. 
              System will remember your preference across sessions.
            </p>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100 mb-4">Quiz Management System</h2>
        <div className="space-y-4">
          <div>
            <h3 className="text-xl font-medium text-slate-800 dark:text-slate-200">Quiz Creation Process</h3>
            <ol className="list-decimal list-inside text-slate-600 dark:text-slate-400 mt-2 ml-4 space-y-1">
              <li>Navigate to the "Quizzes" section in your dashboard</li>
              <li>Click "Create Quiz" to begin the process</li>
              <li>Configure quiz settings (title, description, time limit)</li>
              <li>Add questions from the question bank or create new ones</li>
              <li>Preview and publish the quiz for candidate access</li>
            </ol>
          </div>
          
          <div>
            <h3 className="text-xl font-medium text-slate-800 dark:text-slate-200">Question Types</h3>
            <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg">
                <h4 className="font-medium text-slate-700 dark:text-slate-300">MCQ (Multiple Choice Question)</h4>
                <p className="text-slate-600 dark:text-slate-400 mt-1">Single correct answer format with multiple options.</p>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-xl font-medium text-slate-800 dark:text-slate-200">Difficulty Classification</h3>
            <div className="mt-2 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg">
                <h4 className="font-medium text-slate-700 dark:text-slate-300">Beginner</h4>
                <p className="text-slate-600 dark:text-slate-400 mt-1">Foundational level questions for basic assessment.</p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg">
                <h4 className="font-medium text-slate-700 dark:text-slate-300">Intermediate</h4>
                <p className="text-slate-600 dark:text-slate-400 mt-1">Moderate complexity questions for experienced candidates.</p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg">
                <h4 className="font-medium text-slate-700 dark:text-slate-300">Advanced</h4>
                <p className="text-slate-600 dark:text-slate-400 mt-1">High complexity questions for expert level assessment.</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100 mb-4">Candidate Management</h2>
        <div className="space-y-4">
          <div>
            <h3 className="text-xl font-medium text-slate-800 dark:text-slate-200">Candidate Invitation</h3>
            <ol className="list-decimal list-inside text-slate-600 dark:text-slate-400 mt-2 ml-4 space-y-1">
              <li>Access the "Invite Candidate" section from your dashboard</li>
              <li>Enter candidate information (name and email address)</li>
              <li>Select the appropriate quiz to assign</li>
              <li>Send invitation via automated email system</li>
            </ol>
          </div>
          
          <div>
            <h3 className="text-xl font-medium text-slate-800 dark:text-slate-200">Progress Monitoring</h3>
            <p className="text-slate-600 dark:text-slate-400 mt-2">
              Track candidate assessment progress through real-time dashboard updates. 
              View completion status, time utilization, and preliminary results during active sessions.
            </p>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100 mb-4">Analytics and Reporting</h2>
        <div className="space-y-4">
          <div>
            <h3 className="text-xl font-medium text-slate-800 dark:text-slate-200">Quiz Performance Analytics</h3>
            <ul className="list-disc list-inside text-slate-600 dark:text-slate-400 mt-2 ml-4 space-y-1">
              <li>Aggregate attempt statistics and average score metrics</li>
              <li>Question-level performance analysis with accuracy rates</li>
              <li>Time distribution patterns across assessment sections</li>
              <li>Pass/fail ratio calculations and trend analysis</li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-xl font-medium text-slate-800 dark:text-slate-200">Candidate Performance Reports</h3>
            <ul className="list-disc list-inside text-slate-600 dark:text-slate-400 mt-2 ml-4 space-y-1">
              <li>Detailed score breakdowns with section-wise analysis</li>
              <li>Competency strength and improvement area identification</li>
              <li>Time management efficiency metrics</li>
              <li>Comparative performance benchmarking</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  )
}