# Comprehensive Backend & Frontend API Usage Analysis

**Generated:** 2025-01-XX  
**Purpose:** Identify all unused backend APIs and services for removal

---

## A. FRONTEND_USED_ENDPOINTS

### Complete List of All APIs Used by Frontend

#### 1. Authentication Service (Port 8082)
| Method | Endpoint | Frontend File | Status |
|--------|----------|---------------|--------|
| POST | `/auth/login` | `authService.js` | ✅ Used |
| POST | `/auth/accept-invite` | `authService.js` | ✅ Used |
| POST | `/auth/reset-password` | `authService.js` | ✅ Used |
| POST | `/auth/request-password-reset` | `authService.js` | ✅ Used |
| GET | `/auth/validate-magic-link?token={token}` | `authService.js` | ✅ Used |
| POST | `/auth/magic-link/activate` | `authService.js` | ✅ Used |
| POST | `/auth/magic-link/reset-password` | `authService.js` | ✅ Used |
| POST | `/auth/magic-link/request` | `authService.js` | ✅ Used |
| POST | `/auth/magic-link/validate` | `authService.js` | ✅ Used |
| GET | `/auth/session` | `authService.js` | ✅ Used |
| POST | `/auth/update-name` | `authService.js` | ✅ Used |
| GET | `/auth/user/{userId}` | `userProfileService.js` | ✅ Used |
| POST | `/auth/register` | `authService.js` | ✅ Used |

#### 2. Quiz Service (Port 8083)
| Method | Endpoint | Frontend File | Status |
|--------|----------|---------------|--------|
| GET | `/api/quizzes` | `quizService.js` | ✅ Used |
| GET | `/api/quizzes/{id}` | `quizService.js` | ✅ Used |
| GET | `/api/quizzes/{id}/archived-questions` | `quizService.js` | ✅ Used |
| GET | `/api/quizzes/{id}/questions` | `quizService.js` | ✅ Used |
| GET | `/api/quizzes/{id}/details` | `quizService.js` | ✅ Used |
| POST | `/api/quizzes` | `quizService.js` | ✅ Used |
| PUT | `/api/quizzes/{id}` | `quizService.js` | ✅ Used |
| DELETE | `/api/quizzes/{id}` | `quizService.js` | ✅ Used |
| POST | `/api/quizzes/{id}/restore` | `quizService.js` | ✅ Used |
| POST | `/api/quizzes/{quizId}/questions` | `quizService.js` | ✅ Used |
| PUT | `/api/quizzes/{quizId}/questions/{questionId}` | `quizService.js` | ✅ Used |
| DELETE | `/api/quizzes/{quizId}/questions/{questionId}` | `quizService.js` | ✅ Used |
| GET | `/api/quizzes/{quizId}/questions/{questionId}` | `quizService.js` | ✅ Used |
| POST | `/api/quizzes/{quizId}/questions/{questionId}/restore` | `quizService.js` | ✅ Used |
| POST | `/api/quizzes/{quizId}/questions/auto-select` | `quizService.js` | ✅ Used |
| GET | `/api/assignments/validate-magic-link?token={token}` | `quizService.js` | ✅ Used |

#### 3. Assignment Service (Quiz Service - Port 8083)
| Method | Endpoint | Frontend File | Status |
|--------|----------|---------------|--------|
| POST | `/api/assignments` | `assignmentService.js` | ✅ Used |
| GET | `/api/assignments/quiz/{quizId}` | `assignmentService.js` | ✅ Used |
| GET | `/api/assignments/candidate/{candidateId}` | `assignmentService.js` | ✅ Used |
| GET | `/api/assignments/deleted` | `assignmentService.js` | ✅ Used |
| GET | `/api/assignments/{assignmentId}` | `assignmentService.js` | ✅ Used |
| GET | `/api/assignments/link/{uniqueLink}` | `assignmentService.js` | ✅ Used |
| DELETE | `/api/assignments/{assignmentId}` | `assignmentService.js` | ✅ Used |
| PATCH | `/api/assignments/{assignmentId}/restore` | `assignmentService.js` | ✅ Used |
| POST | `/api/assignments/assign-by-email` | `assignmentService.js` | ✅ Used |
| PUT | `/api/assignments/{assignmentId}` | `assignmentService.js` | ✅ Used |
| GET | `/api/assignments/quiz/{quizId}/assignments` | `assignmentService.js` | ✅ Used |
| GET | `/api/assignments/all` | `assignmentService.js` | ✅ Used |
| GET | `/api/assignments/my/{candidateId}` | `assignmentService.js` | ✅ Used |
| GET | `/api/assignments/validate/{assignmentId}` | `assignmentService.js` | ✅ Used |
| GET | `/api/assignments/{assignmentId}/questions` | `assignmentService.js` | ✅ Used |
| GET | `/api/candidate/assignments` | `assignmentService.js` | ✅ Used |

#### 4. Quiz Attempt Service (Port 8084)
| Method | Endpoint | Frontend File | Status |
|--------|----------|---------------|--------|
| POST | `/attempts/start-by-assignment?assignmentId={id}&candidateId={id}` | `attemptService.js` | ✅ Used |
| POST | `/attempts/answer` | `attemptService.js` | ✅ Used |
| POST | `/attempts/submit/{attemptId}` | `attemptService.js` | ✅ Used |
| GET | `/attempts/{attemptId}/status` | `attemptService.js` | ✅ Used |
| GET | `/attempts/{attemptId}/questions` | `attemptService.js`, `CandidateAttemptDetails.jsx`, `AttemptDetailsModal.jsx` | ✅ Used |
| GET | `/attempts/{attemptId}/timer` | `attemptService.js` | ✅ Used |
| POST | `/attempts/{attemptId}/snapshot` | `attemptService.js` | ✅ Used |
| POST | `/attempt/{attemptId}/violation` | `attemptService.js` | ✅ Used |
| POST | `/attempt/{attemptId}/violation/snapshot` | `attemptService.js` | ✅ Used |
| GET | `/quiz-monitoring/violations/{attemptId}` | `attemptService.js`, `CandidateAttemptDetails.jsx`, `AttemptDetailsModal.jsx` | ✅ Used |
| GET | `/quiz-monitoring/status/{attemptId}` | `attemptService.js` | ✅ Used |
| GET | `/violations/**` | (Static file serving) | ✅ Used |

#### 5. Quiz Policy Service (Quiz Attempt Service - Port 8084)
| Method | Endpoint | Frontend File | Status |
|--------|----------|---------------|--------|
| GET | `/api/quiz-policies/quiz/{quizId}` | `attemptService.js` | ✅ Used |
| PUT | `/api/quiz-policies/quiz/{quizId}` | `attemptService.js` | ✅ Used |
| GET | `/api/quiz-policies/exists/{quizId}` | `attemptService.js` | ✅ Used |
| POST | `/api/quiz-policies/default/{quizId}` | `attemptService.js` | ✅ Used |

#### 6. Quiz Timer Service (Quiz Attempt Service - Port 8084)
| Method | Endpoint | Frontend File | Status |
|--------|----------|---------------|--------|
| GET | `/api/quiz-timer/{attemptId}/remaining` | `attemptService.js` | ✅ Used |
| GET | `/api/quiz-timer/{attemptId}/status` | `attemptService.js` | ✅ Used |
| GET | `/api/quiz-timer/{attemptId}/has-timed-out` | `attemptService.js` | ✅ Used |

#### 7. Analytics Service (Quiz Attempt Service - Port 8084)
| Method | Endpoint | Frontend File | Status |
|--------|----------|---------------|--------|
| GET | `/api/analytics/dashboard-overview` | `analyticsService.js` | ✅ Used |
| GET | `/api/analytics/latest-test-records` | `analyticsService.js` | ✅ Used |
| GET | `/api/analytics/candidate/{candidateId}/analytics` | `analyticsService.js` | ✅ Used |
| GET | `/api/analytics/question-analysis` | `analyticsService.js` | ✅ Used |
| GET | `/api/analytics/quiz-attempts/daily` | `analyticsService.js` | ✅ Used |
| GET | `/api/analytics/quiz-attempts/weekly` | `analyticsService.js` | ✅ Used |
| GET | `/api/analytics/quiz-attempts/peak-hours` | `analyticsService.js` | ✅ Used |

#### 8. Score Service (Quiz Attempt Service - Port 8084)
| Method | Endpoint | Frontend File | Status |
|--------|----------|---------------|--------|
| GET | `/api/scores/attempt/{attemptId}` | `analyticsService.js` | ✅ Used |
| GET | `/api/scores/candidate/{candidateId}` | `analyticsService.js` | ✅ Used |
| GET | `/api/scores/quiz/{quizId}` | `analyticsService.js` | ✅ Used |
| GET | `/api/scores/attempt/{attemptId}/summary` | `analyticsService.js` | ✅ Used |
| GET | `/api/scores/leaderboard/quiz/{quizId}` | `analyticsService.js` | ✅ Used |
| GET | `/api/scores/leaderboard/candidate/{candidateId}` | `analyticsService.js` | ✅ Used |

#### 9. Question Service (Question Bank Service - Port 8081)
| Method | Endpoint | Frontend File | Status |
|--------|----------|---------------|--------|
| GET | `/api/questions` | `questionService.js` | ✅ Used |
| GET | `/api/questions/{id}` | `questionService.js` | ✅ Used |
| POST | `/api/questions` | `questionService.js` | ✅ Used |
| PUT | `/api/questions/{id}` | `questionService.js` | ✅ Used |
| DELETE | `/api/questions/{id}` | `questionService.js` | ✅ Used |
| PATCH | `/api/questions/{id}/restore` | `questionService.js` | ✅ Used |
| GET | `/api/questions/{questionId}/options` | `questionService.js` | ✅ Used |
| POST | `/api/questions/import` | `questionService.js` | ✅ Used |
| **POST** | **`/api/questions/batch`** | **`questionService.js`** | **✅ EXCLUDED FROM DELETION** |
| GET | `/api/questions/count-by-category` | `questionService.js` | ✅ Used |

#### 10. Option Service (Question Bank Service - Port 8081)
| Method | Endpoint | Frontend File | Status |
|--------|----------|---------------|--------|
| GET | `/api/options/{questionId}` | `optionService.js` | ✅ Used |
| POST | `/api/options/{questionId}` | `optionService.js` | ✅ Used |
| PUT | `/api/options/{id}` | `optionService.js` | ✅ Used |
| DELETE | `/api/options/{id}` | `optionService.js` | ✅ Used |
| PATCH | `/api/options/{id}/restore` | `optionService.js` | ✅ Used |
| GET | `/api/options/{optionId}/validate` | `optionService.js` | ✅ Used |

#### 11. Category Service (Question Bank Service - Port 8081)
| Method | Endpoint | Frontend File | Status |
|--------|----------|---------------|--------|
| GET | `/api/categories` | `categoryService.js` | ✅ Used |
| GET | `/api/categories/{id}` | `categoryService.js` | ✅ Used |
| POST | `/api/categories` | `categoryService.js` | ✅ Used |
| PUT | `/api/categories/{id}` | `categoryService.js` | ✅ Used |
| DELETE | `/api/categories/{id}` | `categoryService.js` | ✅ Used |
| PATCH | `/api/categories/{id}/restore` | `categoryService.js` | ✅ Used |

#### 12. Difficulty Service (Question Bank Service - Port 8081)
| Method | Endpoint | Frontend File | Status |
|--------|----------|---------------|--------|
| GET | `/api/difficulties` | `difficultyService.js` | ✅ Used |

#### 13. Question Type Service (Question Bank Service - Port 8081)
| Method | Endpoint | Frontend File | Status |
|--------|----------|---------------|--------|
| GET | `/api/question-types` | `questionService.js` | ✅ Used |

#### 14. Candidate Service (Auth Service - Port 8082)
| Method | Endpoint | Frontend File | Status |
|--------|----------|---------------|--------|
| GET | `/candidates` | `candidateService.js` | ✅ Used |
| DELETE | `/candidates/{candidateId}` | `candidateService.js` | ✅ Used |
| PUT | `/candidates/{candidateId}/restore` | `candidateService.js` | ✅ Used |

#### 15. SuperAdmin Service (Auth Service - Port 8082)
| Method | Endpoint | Frontend File | Status |
|--------|----------|---------------|--------|
| GET | `/super-admin/admins` | `adminService.js` | ✅ Used |
| POST | `/super-admin/invite-admin` | `adminService.js` | ✅ Used |
| DELETE | `/super-admin/delete-admin/{id}` | `adminService.js` | ✅ Used |
| PUT | `/super-admin/restore-admin/{id}` | `adminService.js` | ✅ Used |
| POST | `/super-admin/send-admin-forgot-link` | `adminService.js` | ✅ Used |

#### 16. Test Service (Quiz Attempt Service - Port 8084)
| Method | Endpoint | Frontend File | Status |
|--------|----------|---------------|--------|
| GET | `/test/ping` | `analyticsService.js` | ✅ Used |
| GET | `/test/attempts` | `analyticsService.js` | ✅ Used |

---

## B. ALL_BACKEND_ENDPOINTS

### Complete List of All Backend API Endpoints

#### Quiz Attempt Service (Port 8084)

**AnalyticsController:**
- ✅ `GET /api/analytics/dashboard-overview` - Used by frontend
- ✅ `GET /api/analytics/candidate/{candidateId}/analytics` - Used by frontend
- ✅ `GET /api/analytics/latest-test-records` - Used by frontend
- ✅ `GET /api/analytics/question-analysis` - Used by frontend
- ✅ `GET /api/analytics/quiz-attempts/daily` - Used by frontend
- ✅ `GET /api/analytics/quiz-attempts/weekly` - Used by frontend
- ✅ `GET /api/analytics/quiz-attempts/peak-hours` - Used by frontend

**QuizAttemptController:**
- ⚠️ `POST /attempts/start` - **NOT USED BY FRONTEND** (frontend uses `/start-by-assignment`)
- ✅ `POST /attempts/start-by-assignment` - Used by frontend
- ✅ `POST /attempts/answer` - Used by frontend
- ✅ `POST /attempts/submit/{attemptId}` - Used by frontend
- ✅ `GET /attempts/{attemptId}/status` - Used by frontend
- ✅ `GET /attempts/{attemptId}/questions` - Used by frontend
- ✅ `GET /attempts/{attemptId}/timer` - Used by frontend
- ⚠️ `GET /attempts/{attemptId}/quiz-questions` - **NOT USED BY FRONTEND**
- ⚠️ `GET /attempts/{attemptId}/questions/{questionIndex}` - **NOT USED BY FRONTEND**
- ⚠️ `GET /attempts/{attemptId}/questions/status` - **NOT USED BY FRONTEND**
- ✅ `POST /attempts/{attemptId}/snapshot` - Used by frontend

**QuizMonitoringController:**
- ✅ `POST /api/attempt/{attemptId}/violation` - Used by frontend
- ✅ `POST /api/attempt/{attemptId}/violation/snapshot` - Used by frontend
- ✅ `GET /api/quiz-monitoring/violations/{attemptId}` - Used by frontend
- ✅ `GET /api/quiz-monitoring/status/{attemptId}` - Used by frontend
- ✅ `GET /api/violations/**` - Used by frontend (static file serving)

**QuizPolicyController:**
- ⚠️ `POST /api/quiz-policies` - **NOT USED BY FRONTEND**
- ✅ `GET /api/quiz-policies/quiz/{quizId}` - Used by frontend
- ✅ `PUT /api/quiz-policies/quiz/{quizId}` - Used by frontend
- ⚠️ `DELETE /api/quiz-policies/{policyId}` - **NOT USED BY FRONTEND**
- ⚠️ `GET /api/quiz-policies` - **NOT USED BY FRONTEND**
- ✅ `GET /api/quiz-policies/exists/{quizId}` - Used by frontend
- ✅ `POST /api/quiz-policies/default/{quizId}` - Used by frontend

**QuizTimerController:**
- ✅ `GET /api/quiz-timer/{attemptId}/remaining` - Used by frontend
- ✅ `GET /api/quiz-timer/{attemptId}/status` - Used by frontend
- ✅ `GET /api/quiz-timer/{attemptId}/has-timed-out` - Used by frontend

**ScoreController:**
- ✅ `GET /api/scores/attempt/{attemptId}` - Used by frontend
- ✅ `GET /api/scores/candidate/{candidateId}` - Used by frontend
- ✅ `GET /api/scores/quiz/{quizId}` - Used by frontend
- ✅ `GET /api/scores/attempt/{attemptId}/summary` - Used by frontend
- ✅ `GET /api/scores/leaderboard/quiz/{quizId}` - Used by frontend
- ✅ `GET /api/scores/leaderboard/candidate/{candidateId}` - Used by frontend

**TestController:**
- ✅ `GET /test/ping` - Used by frontend
- ✅ `GET /test/attempts` - Used by frontend

#### Quiz Service (Port 8083)

**QuizController:**
- ✅ `GET /api/quizzes` - Used by frontend
- ✅ `GET /api/quizzes/{id}` - Used by frontend
- ✅ `POST /api/quizzes` - Used by frontend
- ✅ `PUT /api/quizzes/{id}` - Used by frontend
- ✅ `DELETE /api/quizzes/{id}` - Used by frontend
- ✅ `POST /api/quizzes/{id}/restore` - Used by frontend
- ✅ `GET /api/quizzes/{id}/archived-questions` - Used by frontend
- ⚠️ `GET /api/quizzes/{id}/summary` - **NOT USED BY FRONTEND** (used internally)
- ⚠️ `GET /api/quizzes/count` - **NOT USED BY FRONTEND** (used internally)
- ✅ `GET /api/quizzes/{quizId}/details` - Used by frontend

**AssignmentController:**
- ✅ `POST /api/assignments` - Used by frontend
- ✅ `GET /api/assignments/quiz/{quizId}` - Used by frontend
- ✅ `GET /api/assignments/candidate/{candidateId}` - Used by frontend
- ✅ `GET /api/assignments/deleted` - Used by frontend
- ✅ `GET /api/assignments/{assignmentId}` - Used by frontend
- ✅ `PUT /api/assignments/{assignmentId}` - Used by frontend
- ✅ `DELETE /api/assignments/{assignmentId}` - Used by frontend
- ✅ `PATCH /api/assignments/{assignmentId}/restore` - Used by frontend
- ✅ `POST /api/assignments/assign-by-email` - Used by frontend
- ✅ `GET /api/assignments/quiz/{quizId}/assignments` - Used by frontend
- ✅ `GET /api/assignments/all` - Used by frontend
- ✅ `GET /api/assignments/my/{candidateId}` - Used by frontend
- ✅ `GET /api/assignments/validate/{assignmentId}` - Used by frontend (and internally)
- ✅ `GET /api/assignments/{assignmentId}/questions` - Used by frontend (and internally)
- ✅ `GET /api/assignments/validate-magic-link` - Used by frontend

**QuizQuestionController:**
- ✅ `GET /api/quizzes/{quizId}/questions` - Used by frontend
- ✅ `POST /api/quizzes/{quizId}/questions` - Used by frontend
- ✅ `PUT /api/quizzes/{quizId}/questions/{questionId}` - Used by frontend
- ✅ `DELETE /api/quizzes/{quizId}/questions/{questionId}` - Used by frontend
- ✅ `GET /api/quizzes/{quizId}/questions/{questionId}` - Used by frontend
- ✅ `POST /api/quizzes/{quizId}/questions/{questionId}/restore` - Used by frontend
- ✅ `POST /api/quizzes/{quizId}/questions/auto-select` - Used by frontend

**CandidateController (quiz-service):**
- ⚠️ `GET /api/candidate/assignments` - **NOT USED BY FRONTEND** (returns empty list, placeholder)

#### Auth Service (Port 8082)

**AuthController:**
- ✅ `POST /auth/login` - Used by frontend
- ✅ `GET /auth/session` - Used by frontend
- ✅ `POST /auth/accept-invite` - Used by frontend
- ✅ `POST /auth/reset-password` - Used by frontend
- ✅ `POST /auth/request-password-reset` - Used by frontend
- ✅ `GET /auth/validate-magic-link` - Used by frontend
- ✅ `POST /auth/magic-link/activate` - Used by frontend
- ✅ `POST /auth/magic-link/reset-password` - Used by frontend
- ✅ `POST /auth/update-name` - Used by frontend
- ✅ `GET /auth/user/{userId}` - Used by frontend (and internally)

**CandidateController (auth-service):**
- ✅ `GET /candidates` - Used by frontend
- ✅ `POST /candidates/create` - Used by frontend (via `candidateService.js`)
- ✅ `POST /candidates/internal-create` - Used internally
- ✅ `POST /candidates/batch-create` - Used by frontend (via `candidateService.js`)
- ✅ `GET /candidates/{candidateId}` - Used by frontend (via `candidateService.js`)
- ✅ `GET /candidates/{candidateId}/user` - Used internally
- ✅ `GET /candidates/by-email/{email}` - Used internally
- ✅ `DELETE /candidates/{candidateId}` - Used by frontend
- ✅ `PUT /candidates/{candidateId}/restore` - Used by frontend

**SuperAdminController:**
- ✅ `POST /super-admin/create-user` - Used by frontend (via `adminService.js`)
- ✅ `POST /super-admin/invite-admin` - Used by frontend
- ✅ `DELETE /super-admin/delete-admin/{id}` - Used by frontend
- ✅ `PUT /super-admin/restore-admin/{id}` - Used by frontend
- ✅ `POST /super-admin/send-admin-forgot-link` - Used by frontend
- ✅ `GET /super-admin/admins` - Used by frontend

**UserServiceController:**
- ⚠️ `GET /api/users/validate` - **NOT USED BY FRONTEND** (used internally)
- ⚠️ `GET /api/users/{userId}/basic` - **NOT USED BY FRONTEND** (used internally)
- ⚠️ `GET /api/users/{userId}/email` - **NOT USED BY FRONTEND** (used internally)
- ⚠️ `GET /api/users/{userId}/active` - **NOT USED BY FRONTEND** (used internally)
- ⚠️ `GET /api/users/{userId}/role` - **NOT USED BY FRONTEND** (used internally)
- ⚠️ `GET /api/users/validate-batch` - **NOT USED BY FRONTEND** (used internally)
- ⚠️ `GET /api/users/count` - **NOT USED BY FRONTEND** (used internally)

**QuestionController:**
- ✅ `GET /api/questions` - Used by frontend
- ✅ `GET /api/questions/{id}` - Used by frontend
- ✅ `POST /api/questions` - Used by frontend
- ✅ `PUT /api/questions/{id}` - Used by frontend
- ✅ `DELETE /api/questions/{id}` - Used by frontend
- ✅ `PATCH /api/questions/{id}/restore` - Used by frontend
- ✅ `GET /api/questions/{questionId}/options` - Used by frontend (and internally)
- ✅ `POST /api/questions/import` - Used by frontend
- ✅ `POST /api/questions/batch` - **EXCLUDED FROM DELETION** (used internally)
- ⚠️ `POST /api/questions/check-archived` - **NOT USED BY FRONTEND** (used internally)
- ⚠️ `GET /api/questions/count` - **NOT USED BY FRONTEND** (used internally)
- ✅ `GET /api/questions/count-by-category` - Used by frontend
- ⚠️ `POST /api/questions/auto-select` - **NOT USED BY FRONTEND** (used internally)

**OptionController:**
- ✅ `GET /api/options/{questionId}` - Used by frontend
- ✅ `POST /api/options/{questionId}` - Used by frontend
- ✅ `PUT /api/options/{id}` - Used by frontend
- ✅ `DELETE /api/options/{id}` - Used by frontend
- ✅ `PATCH /api/options/{id}/restore` - Used by frontend
- ✅ `GET /api/options/{optionId}/validate` - Used by frontend (and internally)

**CategoryController:**
- ✅ `GET /api/categories` - Used by frontend
- ✅ `GET /api/categories/{id}` - Used by frontend
- ✅ `POST /api/categories` - Used by frontend
- ✅ `PUT /api/categories/{id}` - Used by frontend
- ✅ `DELETE /api/categories/{id}` - Used by frontend
- ✅ `PATCH /api/categories/{id}/restore` - Used by frontend

**DifficultyController:**
- ✅ `GET /api/difficulties` - Used by frontend
- ⚠️ `POST /api/difficulties` - **NOT USED BY FRONTEND**

**QuestionTypeController:**
- ✅ `GET /api/question-types` - Used by frontend
- ⚠️ `POST /api/question-types` - **NOT USED BY FRONTEND**

---

## C. INTERNAL_USAGE_REPORT

### Endpoints Used Internally (Service-to-Service Communication)

#### Quiz Attempt Service → Quiz Service
- ✅ `GET /api/assignments/validate/{assignmentId}` - Called by `ServiceCommunicationService.validateAssignment()`
- ✅ `GET /api/assignments/link/{uniqueLink}` - Called by `ServiceCommunicationService.validateAssignmentByUniqueLink()`
- ✅ `GET /api/assignments/{assignmentId}/questions` - Called by `ServiceCommunicationService.getQuizQuestionIds()`
- ✅ `GET /api/assignments/{assignmentId}` - Called by `ServiceCommunicationService.getAssignmentById()`
- ✅ `GET /api/quizzes/{quizId}/details` - Called by `ServiceCommunicationService.getQuizDetails()`
- ✅ `GET /api/quizzes/{id}/summary` - Called by `ServiceCommunicationService.getQuizSummaryFromCreationService()`
- ✅ `GET /api/quizzes/count` - Called by `ServiceCommunicationService.getTotalQuizzesCount()`

#### Quiz Attempt Service → Question Bank Service
- ✅ `GET /api/questions/{questionId}` - Called by `ServiceCommunicationService.getQuestionDetails()`
- ✅ `GET /api/questions/{questionId}/options` - Called by `ServiceCommunicationService.getQuestionOptions()`
- ✅ `GET /api/options/{optionId}/validate` - Called by `ServiceCommunicationService.validateOption()`
- ✅ `POST /api/questions/batch` - Called by `ServiceCommunicationService.getQuestionsByIds()` (**EXCLUDED**)
- ✅ `POST /api/questions/check-archived` - Called by `ServiceCommunicationService.checkQuestionsArchivedStatus()`
- ✅ `GET /api/questions/count` - Called by `ServiceCommunicationService.getTotalQuestionsCount()`

#### Quiz Attempt Service → Auth Service
- ✅ `GET /auth/user/{candidateId}` - Called by `ServiceCommunicationService.getCandidateInfo()`
- ✅ `GET /api/users/count?role=CANDIDATE` - Called by `ServiceCommunicationService.getTotalCandidatesCount()`

#### Quiz Service → Question Bank Service
- ✅ `POST /api/questions/auto-select` - Called by `QuizQuestionService.autoSelectQuestions()`
- ✅ `POST /api/questions/check-archived` - Called by `AssignmentService.hasArchivedQuestions()`

#### Quiz Service → Auth Service
- ✅ `GET /candidates/{candidateId}/user` - Called by `AssignmentService.getCandidateInfoFromAuthService()`
- ✅ `GET /auth/user/{userId}` - Called by `AssignmentService.getCandidateInfoFromAuthService()`
- ✅ `POST /candidates/internal-create` - Called by `AssignmentService.createCandidateForQuizAssignment()`
- ✅ `GET /candidates/by-email/{email}` - Called by `AssignmentService.getCandidateByEmail()`

#### Auth Service Internal
- ✅ `GET /api/users/validate` - Used internally for validation
- ✅ `GET /api/users/{userId}/basic` - Used internally for user info
- ✅ `GET /api/users/{userId}/email` - Used internally for email retrieval
- ✅ `GET /api/users/{userId}/active` - Used internally for active status
- ✅ `GET /api/users/{userId}/role` - Used internally for role retrieval
- ✅ `GET /api/users/validate-batch` - Used internally for batch validation
- ✅ `GET /api/users/count` - Used internally for analytics

---

## D. UNUSED_BACKEND_ENDPOINTS

### Endpoints NOT Used by Frontend AND NOT Used Internally

#### Quiz Attempt Service
1. ⚠️ `POST /attempts/start` - **UNUSED**
   - Frontend uses `/start-by-assignment` instead
   - Not called internally
   - **Status:** Safe to delete

2. ⚠️ `GET /attempts/{attemptId}/quiz-questions` - **UNUSED**
   - Not called by frontend
   - Not called internally
   - **Status:** Safe to delete

3. ⚠️ `GET /attempts/{attemptId}/questions/{questionIndex}` - **UNUSED**
   - Not called by frontend
   - Not called internally
   - **Status:** Safe to delete

4. ⚠️ `GET /attempts/{attemptId}/questions/status` - **UNUSED**
   - Not called by frontend
   - Not called internally
   - **Status:** Safe to delete

5. ⚠️ `POST /api/quiz-policies` - **UNUSED**
   - Not called by frontend
   - Not called internally
   - **Status:** Safe to delete

6. ⚠️ `DELETE /api/quiz-policies/{policyId}` - **UNUSED**
   - Not called by frontend
   - Not called internally
   - **Status:** Safe to delete

7. ⚠️ `GET /api/quiz-policies` - **UNUSED**
   - Not called by frontend
   - Not called internally
   - **Status:** Safe to delete

#### Quiz Service
8. ⚠️ `GET /api/candidate/assignments` - **UNUSED**
   - Returns empty list, placeholder endpoint
   - Not called by frontend
   - Not called internally
   - **Status:** Safe to delete

#### Auth Service
9. ⚠️ `POST /api/difficulties` - **UNUSED**
   - Not called by frontend
   - Not called internally
   - **Status:** Safe to delete

10. ⚠️ `POST /api/question-types` - **UNUSED**
    - Not called by frontend
    - Not called internally
    - **Status:** Safe to delete

---

## E. DELETION_CANDIDATES

### Summary of Unused Code to Remove

#### Controller Methods to Remove:
1. `QuizAttemptController.startQuizAttempt()` - `/attempts/start` endpoint
2. `QuizAttemptController.getQuizQuestions()` - `/attempts/{attemptId}/quiz-questions` endpoint
3. `QuizAttemptController.getQuestionByIndex()` - `/attempts/{attemptId}/questions/{questionIndex}` endpoint
4. `QuizAttemptController.getQuestionStatus()` - `/attempts/{attemptId}/questions/status` endpoint
5. `QuizPolicyController.createPolicy()` - `POST /api/quiz-policies` endpoint
6. `QuizPolicyController.deletePolicy()` - `DELETE /api/quiz-policies/{policyId}` endpoint
7. `QuizPolicyController.getAllPolicies()` - `GET /api/quiz-policies` endpoint
8. `CandidateController.getMyAssignments()` (quiz-service) - `GET /api/candidate/assignments` endpoint
9. `DifficultyController.create()` - `POST /api/difficulties` endpoint
10. `QuestionTypeController.create()` - `POST /api/question-types` endpoint

#### Service Methods to Check:
- Check if `QuizAttemptService` has methods that are only called by the removed endpoints above
- Check if `QuizPolicyService` has methods that are only called by the removed endpoints above

#### Files to Review:
- `MS + HY/quiz_app/quiz_app/src/main/java/com/testmian/quiz_app/controller/QuizAttemptController.java`
- `MS + HY/quiz_app/quiz_app/src/main/java/com/testmian/quiz_app/controller/QuizPolicyController.java`
- `MS + HY/my_quiz_app/3rd-2/3rd/quiz-service/src/main/java/com/example/quiz/controller/CandidateController.java`
- `MS + HY/QuizAccessControl (SpringBoot)-MS/src/main/java/com/testmian/quiz_app/controller/DifficultyController.java`
- `MS + HY/QuizAccessControl (SpringBoot)-MS/src/main/java/com/testmian/quiz_app/controller/QuestionTypeController.java`

---

## F. CONFIRMATION REQUEST

### Summary of Unused Code Identified:

**10 unused controller endpoints** that are:
- ❌ NOT used by frontend
- ❌ NOT used internally by other services
- ✅ Safe to delete

**AnalyticsService Status:**
- ✅ All methods in `AnalyticsService` are used by controller endpoints
- ✅ No unused service methods found

### What Will Be Preserved:

✅ All frontend-used endpoints  
✅ All internal service-to-service endpoints  
✅ `/api/questions/batch` (POST) and all its dependencies  
✅ All service methods used by preserved endpoints  
✅ All repositories, DTOs, and models used by preserved code  

---

## ⚠️ CONFIRMATION REQUEST

**Do you want me to remove all unused backend API code and service methods?**

This will:
- ✅ Remove 10 unused controller endpoints:
  1. `POST /attempts/start`
  2. `GET /attempts/{attemptId}/quiz-questions`
  3. `GET /attempts/{attemptId}/questions/{questionIndex}`
  4. `GET /attempts/{attemptId}/questions/status`
  5. `POST /api/quiz-policies`
  6. `DELETE /api/quiz-policies/{policyId}`
  7. `GET /api/quiz-policies`
  8. `GET /api/candidate/assignments` (quiz-service)
  9. `POST /api/difficulties`
  10. `POST /api/question-types`
- ✅ Remove associated service methods if they're only used by these endpoints
- ✅ Clean up unused imports and dead code
- ✅ Preserve all frontend-used APIs
- ✅ Preserve all internal service-to-service APIs
- ✅ Preserve `/api/questions/batch` and all its dependencies

**Please confirm to proceed with deletion.**

