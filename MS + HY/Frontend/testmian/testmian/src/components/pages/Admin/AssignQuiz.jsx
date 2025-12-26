import React, { useState, useEffect } from 'react';
import FormContainer from '../../shared/FormContainer.jsx';
import SelectField from '../../common/SelectField.jsx';
import InputField from '../../common/InputField.jsx';
import Button from '../../common/Button.jsx';
import Toast from '../../common/Toast.jsx';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext.jsx';
import { getAllCandidates } from '../../../api/candidateService.js';
import { getQuizzes as apiGetQuizzes, assignQuizToCandidateByEmail } from '../../../api';
import { getQuizPolicy, createQuizPolicy, updateQuizPolicy, checkQuizPolicyExists } from '../../../api/attemptService.js';
import { Shield, AlertTriangle, ArrowLeft, Save } from 'lucide-react';
import { toast } from 'react-toastify';

export default function AssignQuiz() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [candidates, setCandidates] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [quiz, setQuiz] = useState(null);
  const [candidateEmails, setCandidateEmails] = useState(['']); // Array to hold multiple emails
  const [invitationMessage, setInvitationMessage] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [quizPolicy, setQuizPolicy] = useState(null);
  const [loadingPolicy, setLoadingPolicy] = useState(false);
  
  // Policy form state
  const [maxWarnings, setMaxWarnings] = useState(3);
  const [allowBacktracking, setAllowBacktracking] = useState(true);
  const [savingPolicy, setSavingPolicy] = useState(false);
  
  // Time window state
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  

  // Load candidates and quizzes from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Try to fetch candidates from API
        const apiCandidates = await getAllCandidates();
        if (Array.isArray(apiCandidates)) {
          setCandidates(apiCandidates);
        }
      } catch (error) {
        console.warn('Failed to fetch candidates from API:', error);
      }

      try {
        // Try to fetch quizzes from API - use forAssignment=true to get all non-deleted quizzes
        const apiQuizzes = await apiGetQuizzes(false, true); // includeDeleted=false, forAssignment=true
        
        // Transform API data to match expected format
        // API returns quizId, but we need id for consistency
        // Show all non-deleted quizzes (both active and inactive) for assignment
        const transformedQuizzes = Array.isArray(apiQuizzes) 
          ? apiQuizzes
              .filter(q => q && q.deletedAt == null) // Only filter out deleted quizzes
              .map(q => ({
                id: q.quizId || q.id, // Use quizId from API or fallback to id
                quizId: q.quizId || q.id,
                title: q.title || q.name,
                name: q.name || q.title,
                description: q.description,
                durationMinutes: q.durationMinutes,
                isActive: q.isActive,
                deleted: q.deletedAt != null || q.deleted === true
              }))
          : [];
        
        setQuizzes(transformedQuizzes);
        
        // Set default values
        if (transformedQuizzes.length > 0) {
          setCandidateEmails(['']);
        }
        
        // Check if a quiz ID was passed in the URL
        const queryParams = new URLSearchParams(location.search);
        const quizId = queryParams.get('quizId');
        
        if (quizId && transformedQuizzes.length > 0) {
          // If a quiz ID was passed, select that quiz
          const quizIdNum = typeof quizId === 'string' ? parseInt(quizId, 10) : quizId;
          const selectedQuiz = transformedQuizzes.find(q => {
            const qId = typeof q.id === 'string' ? parseInt(q.id, 10) : q.id;
            return qId === quizIdNum;
          });
          if (selectedQuiz) {
            setQuiz(selectedQuiz);
          } else if (transformedQuizzes.length > 0) {
            setQuiz(transformedQuizzes[0]);
          }
        } else if (transformedQuizzes.length > 0) {
          // Otherwise, select the first quiz
          setQuiz(transformedQuizzes[0]);
        }
        


        // Set default invitation message
        if (transformedQuizzes.length > 0) {
          const defaultQuiz = quizId ? 
            transformedQuizzes.find(q => {
              const qId = typeof q.id === 'string' ? parseInt(q.id, 10) : q.id;
              const searchId = typeof quizId === 'string' ? parseInt(quizId, 10) : quizId;
              return qId === searchId;
            }) || transformedQuizzes[0] : 
            transformedQuizzes[0];
          setInvitationMessage(`You have been invited to take the quiz: ${defaultQuiz?.title || defaultQuiz?.name || 'Untitled Quiz'}`);
        }
        


        // Set default time window (start now, end 7 days from now)
        const now = new Date();
        const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        setStartTime(now.toISOString().slice(0, 16)); // Format: YYYY-MM-DDTHH:mm
        setEndTime(sevenDaysLater.toISOString().slice(0, 16));
      } catch (error) {
        console.error('Failed to fetch quizzes from API:', error);
        setError('Failed to load quizzes. Please try again.');
      }
    };

    fetchData();
  }, [location.search]);


  
  // Fetch quiz policy when quiz changes
  useEffect(() => {
    const fetchQuizPolicy = async () => {
      if (!quiz || !quiz.id) {
        setQuizPolicy(null);
        // Reset to defaults
        setMaxWarnings(3);
        setAllowBacktracking(true);
        return;
      }

      setLoadingPolicy(true);
      try {
        const policyResponse = await getQuizPolicy(quiz.id);
        if (policyResponse && policyResponse.policy) {
          const policy = policyResponse.policy;
          setQuizPolicy(policy);
          // Load policy values into form
          setMaxWarnings(policy.maxWarningsBeforeAutoSubmit ?? policy.maxWarnings ?? 3);
          setAllowBacktracking(policy.allowBacktracking ?? true);
        } else {
          setQuizPolicy(null);
          // Reset to defaults if no policy exists
          setMaxWarnings(3);
          setAllowBacktracking(true);
        }
      } catch (error) {
        console.warn('Failed to fetch quiz policy:', error);
        setQuizPolicy(null);
        // Reset to defaults on error
        setMaxWarnings(3);
        setAllowBacktracking(true);
      } finally {
        setLoadingPolicy(false);
      }
    };

    fetchQuizPolicy();
  }, [quiz]);



   const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    // Filter out empty emails
    const validEmails = candidateEmails.filter(email => email.trim() !== '');
    if (validEmails.length === 0) {
      setMsg('Please enter at least one valid email address');
      setLoading(false);
      return;
    }
    
    if (!quiz || !quiz.id) {
      setError('Please select a quiz');
      setLoading(false);
      return;
    }
    
    
    // Validate time window
    if (!startTime || !endTime) {
      setError('Please set both start time and end time');
      setLoading(false);
      return;
    }
    
    const start = new Date(startTime);
    const end = new Date(endTime);
    const now = new Date();
    
    if (end <= start) {
      setError('End time must be after start time');
      setLoading(false);
      return;
    }
    
    const minDuration = 5 * 60 * 1000; // 5 minutes in milliseconds
    if (end.getTime() - start.getTime() < minDuration) {
      setError('End time must be at least 5 minutes after start time');
      setLoading(false);
      return;
    }
    
    if (end <= now) {
      setError('End time must be in the future');
      setLoading(false);
      return;
    }

    try {
      // Save/update policy before assigning quiz
      try {
        const existsResponse = await checkQuizPolicyExists(quiz.id);
        const policyExists = existsResponse?.policyExists || false;

        const policyData = {
          quizId: typeof quiz.id === 'string' ? parseInt(quiz.id, 10) : quiz.id,
          maxWarnings: maxWarnings,
          allowBacktracking: allowBacktracking,
          createdBy: user?.id || null
        };

        if (policyExists) {
          await updateQuizPolicy(quiz.id, {
            maxWarnings: maxWarnings,
            allowBacktracking: allowBacktracking
          });
        } else {
          await createQuizPolicy(policyData);
        }
      } catch (policyErr) {
        console.warn('Failed to save policy, continuing with assignment:', policyErr);
        // Don't block assignment if policy save fails
      }

      // Format times for API (ISO format: yyyy-MM-ddTHH:mm:ss)
      const startTimeISO = new Date(startTime).toISOString().slice(0, 19);
      const endTimeISO = new Date(endTime).toISOString().slice(0, 19);
      
      // For each valid email, assign the quiz (candidate will be created automatically)
      const assignmentPromises = validEmails.map(async (email) => {
        try {
          // Use assign-by-email endpoint which creates candidate if doesn't exist
          await assignQuizToCandidateByEmail(
            quiz.id, 
            email.trim(), 
            user?.id || 1, // Use user ID or default to 1
            startTimeISO,
            endTimeISO
          );
        } catch (err) {
          console.error(`Failed to assign quiz to ${email}:`, err);
          throw err; // Re-throw to be caught by Promise.all
        }
      });
      
      // Wait for all assignments to complete
      await Promise.all(assignmentPromises);
      
      
      setMsg(`Magic links sent to ${validEmails.length} candidate(s) for ${quiz.title || quiz.name}`);
      
      // Clear email fields after successful assignment
      setCandidateEmails(['']);
    } catch (err) {
      console.error('Failed to assign quiz via API:', err);
      setError(err.message || 'Failed to assign quiz. Please try again.');
    } finally {
      setLoading(false);
    }
  };


  
  const handleQuizChange = (value) => {
    if (!value) return;
    
    // Convert value to number if needed for comparison
    const quizId = typeof value === 'string' ? parseInt(value, 10) : value;
    const selected = quizzes.find((q) => {
      const qId = typeof q.id === 'string' ? parseInt(q.id, 10) : q.id;
      return qId === quizId;
    });
    
    if (selected) {
      setQuiz(selected);
      // Update invitation message when quiz changes
      setInvitationMessage(`You have been invited to take the quiz: ${selected.title || selected.name || 'Untitled Quiz'}`);
    } else if (quizzes.length > 0) {
      // Fallback to first quiz if not found
      setQuiz(quizzes[0]);
      setInvitationMessage(`You have been invited to take the quiz: ${quizzes[0].title || quizzes[0].name || 'Untitled Quiz'}`);
    }
  };

  // Handle email input changes
  const handleEmailChange = (index, value) => {
    const newEmails = [...candidateEmails];
    newEmails[index] = value;
    setCandidateEmails(newEmails);
  };

  // Add a new email field
  const addEmailField = () => {
    setCandidateEmails([...candidateEmails, '']);
  };

  // Remove an email field
  const removeEmailField = (index) => {
    if (candidateEmails.length > 1) {
      const newEmails = [...candidateEmails];
      newEmails.splice(index, 1);
      setCandidateEmails(newEmails);
    }
  };

  // Save/Update quiz policy
  const handleSavePolicy = async () => {
    if (!quiz || !quiz.id) {
      toast.error('Please select a quiz first');
      return;
    }

    setSavingPolicy(true);
    try {
      // Check if policy exists
      const existsResponse = await checkQuizPolicyExists(quiz.id);
      const policyExists = existsResponse?.policyExists || false;

      const policyData = {
        quizId: typeof quiz.id === 'string' ? parseInt(quiz.id, 10) : quiz.id,
        maxWarnings: maxWarnings,
        allowBacktracking: allowBacktracking,
        createdBy: user?.id || null
      };

      let response;
      if (policyExists) {
        // Update existing policy
        response = await updateQuizPolicy(quiz.id, {
          maxWarnings: maxWarnings,
          allowBacktracking: allowBacktracking
        });
        toast.success('Quiz policy updated successfully');
      } else {
        // Create new policy
        response = await createQuizPolicy(policyData);
        toast.success('Quiz policy created successfully');
      }

      // Refresh policy display
      if (response && response.policy) {
        setQuizPolicy(response.policy);
      } else {
        // Re-fetch to get updated policy
        const policyResponse = await getQuizPolicy(quiz.id);
        if (policyResponse && policyResponse.policy) {
          setQuizPolicy(policyResponse.policy);
        }
      }
    } catch (err) {
      console.error('Failed to save quiz policy:', err);
      toast.error(err.message || 'Failed to save quiz policy. Please try again.');
    } finally {
      setSavingPolicy(false);
    }
  };

 

  const handleBack = () => {
    // Check if came from quizzes section
    const queryParams = new URLSearchParams(location.search);
    const quizId = queryParams.get('quizId');
    
    if (quizId) {
      navigate(`/admin/quizzes`);
    } else {
      navigate(-1);
    }
  }; 

  return (
    <FormContainer title="Assign Quiz to Candidate">
      <form onSubmit={submit}>
        <div className="mb-4">
          <Button type="button" variant="outline" onClick={handleBack}>
            Back
          </Button>
        </div>
        
        {msg && (
          <div className="mb-4 rounded-md bg-green-50 p-4 text-sm text-green-700 dark:bg-green-900/30 dark:text-green-200">
            {msg}
          </div>
        )}
        
        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-200">
            {error}
          </div>
        )}
        
        
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <SelectField
            label="Select Quiz"
            value={quiz?.id ? String(quiz.id) : ''}
            onChange={(e) => {
              const selectedValue = e.target.value;
              if (selectedValue) {
                handleQuizChange(selectedValue);
              }
            }}
            options={quizzes
              .filter(q => q && (q.id !== undefined && q.id !== null) || (q.quizId !== undefined && q.quizId !== null))
              .map((q) => {
                const quizId = q.id || q.quizId;
                return {
                  value: String(quizId),
                  label: q.title || q.name || `Quiz ${quizId}`
                };
              })}
            required
          />
          
          <InputField
            label="Invitation Message"
            value={invitationMessage}
            onChange={(e) => setInvitationMessage(e.target.value)}
            required
          />
        </div>
        
        <div className="mt-4">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Candidate Emails
          </label>
          {candidateEmails.map((email, index) => (
            <div key={index} className="mt-2 flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => handleEmailChange(index, e.target.value)}
                className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-primary-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 sm:text-sm"
                placeholder="candidate@example.com"
                required={index === 0}
              />
              {candidateEmails.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeEmailField(index)}
                  className="rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:bg-red-900/30 dark:text-red-200 dark:hover:bg-red-800/50"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={addEmailField}
            className="mt-2 text-sm text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300"
          >
            + Add Another Email
          </button>
        </div>
        
        {/* Time Window Configuration */}
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">
            Quiz Time Window
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Start Time <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-primary-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 sm:text-sm"
                required
              />
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                When the quiz becomes available
              </p>                                                                                                                                
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                End Time <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                min={startTime || undefined}
                className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-primary-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 sm:text-sm"
                required
              />
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                When the quiz window closes (must be at least 5 minutes after start)
              </p>
            </div>
          </div>
        </div>

        {/* Quiz Policy Configuration Section */}
        {quiz && (
          <div className="mt-6">
            <div className="rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                  <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                    Quiz Policies Configuration
                  </h3>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleSavePolicy}
                  disabled={savingPolicy || loadingPolicy}
                >
                  {savingPolicy ? (
                    <span className="flex items-center gap-2">
                      <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Saving...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Save className="w-4 h-4" />
                      Save Policy
                    </span>
                  )}
                </Button>
              </div>

              {loadingPolicy ? (
                <div className="flex items-center justify-center py-8">
                  <div className="text-slate-600 dark:text-slate-400">Loading policies...</div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Max Warnings Input */}
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                      <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      Max Warnings Before Auto-Submit
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      value={maxWarnings}
                      onChange={(e) => setMaxWarnings(parseInt(e.target.value) || 0)}
                      className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-primary-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 sm:text-sm"
                      placeholder="3"
                    />
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Quiz will automatically submit after this many warnings (0-10)
                    </p>
                  </div>

                  {/* Allow Backtracking Toggle */}
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                      <ArrowLeft className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      Allow Backtracking
                    </label>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setAllowBacktracking(!allowBacktracking)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                          allowBacktracking ? 'bg-primary-600' : 'bg-slate-300 dark:bg-slate-600'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            allowBacktracking ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                      <span className={`text-sm font-medium ${
                        allowBacktracking 
                          ? 'text-green-600 dark:text-green-400' 
                          : 'text-red-600 dark:text-red-400'
                      }`}>
                        {allowBacktracking ? 'Enabled' : 'Disabled'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Candidates {allowBacktracking ? 'can' : 'cannot'} go back to previous questions during the quiz
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        
        <div className="mt-6">
          <Button type="submit" disabled={loading}>
            {loading ? 'Sending Invitations...' : 'Send Invitations'}
          </Button>
        </div>
      </form>
    </FormContainer>
  );
}