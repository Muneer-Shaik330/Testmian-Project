import React from 'react';
import { useNavigate } from 'react-router-dom';
import AnalyticsCard from '../../analytics/AnalyticsCard.jsx';
import Card from '../../layout/Card.jsx';
import Button from '../../common/Button.jsx';
import Modal from '../../common/Modal.jsx';
import InputField from '../../common/InputField.jsx';
import { useEffect, useState } from 'react';
import ChartComponent from '../../analytics/ChartComponent.jsx';
import { getAllAdmins } from '../../../api/adminService.js';
import { deleteAdmin, restoreAdmin } from '../../../api/userService.js';
import { getAllCandidates, deleteCandidate, restoreCandidate } from '../../../api/candidateService.js';
import { getQuizzes } from '../../../api/quizService.js';
import Pagination from '../../shared/Pagination.jsx';
import ConfirmDialog from '../../common/ConfirmDialog.jsx';
import { toast } from 'react-toastify';


export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  const [admins, setAdmins] = useState([]);
  const [students, setStudents] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [openInvite, setOpenInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('admin');
  const [adminSearchTerm, setAdminSearchTerm] = useState('');
  const [studentSearchTerm, setStudentSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteError, setInviteError] = useState('');
  const [loading, setLoading] = useState(true);
  const [adminPage, setAdminPage] = useState(1);
  const [candidatePage, setCandidatePage] = useState(1);
  const itemsPerPage = 10;
  
  // Confirmation dialog state
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    type: 'delete',
    title: '',
    message: '',
    onConfirm: null,
    loading: false
  });

  const fetchAdmins = async () => {
    try {
      // Fetch admins from backend API (including deleted)
      const apiAdmins = await getAllAdmins(true);
      
      // Map backend data to frontend format
      const mappedAdmins = apiAdmins.map(admin => ({
        id: admin.userId,
        name: admin.fullName,
        email: admin.email,
        role: admin.roleName?.toLowerCase() || 'admin',
        status: admin.status?.toLowerCase() || 'active',
        isInvited: admin.isInvited,
        inviteStatus: admin.inviteStatus
      }));
      
      setAdmins(mappedAdmins);
    } catch (error) {
      console.error('Failed to fetch admins from backend:', error);
      toast.error('Failed to fetch admins');
      setAdmins([]);
    }
  };

  const fetchCandidates = async () => {
    try {
      // Fetch candidates from backend API (including deleted)
      const apiCandidates = await getAllCandidates(true);
      
      // Map backend data to frontend format
      const mappedCandidates = apiCandidates.map(candidate => ({
        id: candidate.userId,
        name: candidate.fullName,
        email: candidate.email,
        role: candidate.roleName?.toLowerCase() || 'candidate',
        status: candidate.status?.toLowerCase() || 'active'
      }));
      
      setStudents(mappedCandidates);
    } catch (error) {
      console.error('Failed to fetch candidates from backend:', error);
      toast.error('Failed to fetch candidates');
      setStudents([]);
    }
  };

  const fetchQuizzes = async () => {
    try {
      // Fetch quizzes from backend API
      const apiQuizzes = await getQuizzes(false); // Don't include deleted
      
      // Map backend data to frontend format
      const mappedQuizzes = Array.isArray(apiQuizzes) ? apiQuizzes.map(quiz => ({
        id: quiz.quizId || quiz.id,
        title: quiz.quizTitle || quiz.title,
        duration: quiz.durationMinutes || quiz.duration,
        totalQuestions: quiz.totalQuestions || 0
      })) : [];
      
      setQuizzes(mappedQuizzes);
    } catch (error) {
      console.error('Failed to fetch quizzes from backend:', error);
      toast.error('Failed to fetch quizzes');
      setQuizzes([]);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await Promise.all([fetchAdmins(), fetchCandidates(), fetchQuizzes()]);
      setLoading(false);
    };

    fetchData();
  }, []);

  // Reset pagination when search terms change
  useEffect(() => {
    setAdminPage(1);
  }, [adminSearchTerm]);

  useEffect(() => {
    setCandidatePage(1);
  }, [studentSearchTerm]);

  // Filter candidates based on search term
  const filteredStudents = students.filter(candidate =>
    candidate.name.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
    candidate.email.toLowerCase().includes(studentSearchTerm.toLowerCase())
  );

  // Paginate filtered candidates
  const totalCandidatePages = Math.ceil(filteredStudents.length / itemsPerPage);
  const startCandidateIndex = (candidatePage - 1) * itemsPerPage;
  const endCandidateIndex = startCandidateIndex + itemsPerPage;
  const paginatedCandidates = filteredStudents.slice(startCandidateIndex, endCandidateIndex);

  const sendInvite = async () => {
    setInviteLoading(true);
    setInviteError('');
    
    try {
      // Close the modal and reset form
      setOpenInvite(false);
      setInviteEmail('');
      setInviteRole('admin');
      
      // Refresh admins list to include new invite
      await fetchAdmins();
      
      toast.success(`Invite sent to ${inviteEmail}`);
    } catch (error) {
      console.error('Failed to invite admin:', error);
      setInviteError('Failed to send invite. Please try again.');
    } finally {
      setInviteLoading(false);
    }
  };

  // Filter admins based on search term
  const filteredAdmins = admins.filter(admin =>
    admin.name.toLowerCase().includes(adminSearchTerm.toLowerCase()) ||
    admin.email.toLowerCase().includes(adminSearchTerm.toLowerCase())
  );

  // Paginate filtered admins
  const totalAdminPages = Math.ceil(filteredAdmins.length / itemsPerPage);
  const startAdminIndex = (adminPage - 1) * itemsPerPage;
  const endAdminIndex = startAdminIndex + itemsPerPage;
  const paginatedAdmins = filteredAdmins.slice(startAdminIndex, endAdminIndex);

  // Function to get status badge class for candidates
  const getCandidateStatusBadgeClass = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'inactive':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  // Function to get status badge class for admins
  const getAdminStatusBadgeClass = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'inactive':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  // Function to format admin status for display
  const formatAdminStatus = (status) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'Active';
      case 'inactive':
        return 'Inactive';
      case 'pending':
        return 'Pending';
      default:
        return status || 'Unknown';
    }
  };

  // Handle admin delete
  const handleDeleteAdmin = (adminId, adminName) => {
    setConfirmDialog({
      open: true,
      type: 'delete',
      title: 'Delete Admin',
      message: `Are you sure you want to delete "${adminName}"? This action can be undone by restoring the admin later.`,
      confirmText: 'Delete',
      onConfirm: async () => {
        setConfirmDialog(prev => ({ ...prev, loading: true }));
        try {
          await deleteAdmin(adminId);
          toast.success('Admin deleted successfully');
          await fetchAdmins(); // Refresh the list
          setConfirmDialog({ open: false, type: 'delete', title: '', message: '', onConfirm: null, loading: false });
        } catch (error) {
          console.error('Failed to delete admin:', error);
          toast.error(error.message || 'Failed to delete admin');
          setConfirmDialog(prev => ({ ...prev, loading: false }));
        }
      },
      loading: false
    });
  };

  // Handle admin restore
  const handleRestoreAdmin = (adminId, adminName) => {
    setConfirmDialog({
      open: true,
      type: 'restore',
      title: 'Restore Admin',
      message: `Are you sure you want to restore "${adminName}"? The admin will be able to access the system again.`,
      confirmText: 'Restore',
      onConfirm: async () => {
        setConfirmDialog(prev => ({ ...prev, loading: true }));
        try {
          await restoreAdmin(adminId);
          toast.success('Admin restored successfully');
          await fetchAdmins(); // Refresh the list
          setConfirmDialog({ open: false, type: 'restore', title: '', message: '', onConfirm: null, loading: false });
        } catch (error) {
          console.error('Failed to restore admin:', error);
          toast.error(error.message || 'Failed to restore admin');
          setConfirmDialog(prev => ({ ...prev, loading: false }));
        }
      },
      loading: false
    });
  };

  // Handle candidate delete
  const handleDeleteCandidate = (candidateId, candidateName) => {
    setConfirmDialog({
      open: true,
      type: 'delete',
      title: 'Delete Candidate',
      message: `Are you sure you want to delete "${candidateName}"? This action can be undone by restoring the candidate later.`,
      confirmText: 'Delete',
      onConfirm: async () => {
        setConfirmDialog(prev => ({ ...prev, loading: true }));
        try {
          await deleteCandidate(candidateId);
          toast.success('Candidate deleted successfully');
          await fetchCandidates(); // Refresh the list
          setConfirmDialog({ open: false, type: 'delete', title: '', message: '', onConfirm: null, loading: false });
        } catch (error) {
          console.error('Failed to delete candidate:', error);
          toast.error(error.message || 'Failed to delete candidate');
          setConfirmDialog(prev => ({ ...prev, loading: false }));
        }
      },
      loading: false
    });
  };

  // Handle candidate restore
  const handleRestoreCandidate = (candidateId, candidateName) => {
    setConfirmDialog({
      open: true,
      type: 'restore',
      title: 'Restore Candidate',
      message: `Are you sure you want to restore "${candidateName}"? The candidate will be able to access the system again.`,
      confirmText: 'Restore',
      onConfirm: async () => {
        setConfirmDialog(prev => ({ ...prev, loading: true }));
        try {
          await restoreCandidate(candidateId);
          toast.success('Candidate restored successfully');
          await fetchCandidates(); // Refresh the list
          setConfirmDialog({ open: false, type: 'restore', title: '', message: '', onConfirm: null, loading: false });
        } catch (error) {
          console.error('Failed to restore candidate:', error);
          toast.error(error.message || 'Failed to restore candidate');
          setConfirmDialog(prev => ({ ...prev, loading: false }));
        }
      },
      loading: false
    });
  };

  const handleStudentClick = (studentId) => {
    navigate(`/admin/student/${studentId}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-600 dark:text-slate-400">Loading dashboard data...</div>
      </div>
    );
  }

  // Calculate active candidates (not deleted)
  const activeCandidates = students.filter(c => c.status === 'active');
  const activeCandidatesCount = activeCandidates.length;
  const activeCandidatesNames = activeCandidates.slice(0, 5).map(c => c.name).join(', ');
  const remainingCandidates = activeCandidatesCount > 5 ? ` +${activeCandidatesCount - 5} more` : '';

  // Get total quizzes count
  const totalQuizzes = quizzes.length;
  const quizTitles = quizzes.slice(0, 5).map(q => q.title).join(', ');
  const remainingQuizzes = totalQuizzes > 5 ? ` +${totalQuizzes - 5} more` : '';

  // Calculate active admins (not deleted)
  const activeAdmins = admins.filter(a => a.status === 'active');
  const activeAdminsCount = activeAdmins.length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <AnalyticsCard label="Total Admins" value={activeAdminsCount.toString()} />
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-4 shadow-soft">
          <div className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Active Candidates</div>
          <div className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
            {activeCandidatesCount}
          </div>
          {activeCandidatesCount > 0 && (
            <div className="text-xs text-slate-500 dark:text-slate-400 truncate" title={activeCandidates.map(c => c.name).join(', ')}>
              {activeCandidatesNames}{remainingCandidates}
            </div>
          )}
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-4 shadow-soft">
          <div className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Quizzes Scheduled</div>
          <div className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
            {totalQuizzes}
          </div>
          {totalQuizzes > 0 && (
            <div className="text-xs text-slate-500 dark:text-slate-400 truncate" title={quizzes.map(q => q.title).join(', ')}>
              {quizTitles}{remainingQuizzes}
            </div>
          )}
        </div>
      </div>
      
      {/* Search Admin Section */}
      <Card>
        <div className="mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">All Admins</h3>
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Search by name or email..."
              className="rounded-lg border border-slate-300 bg-white/70 px-3 py-2 text-sm text-slate-800 shadow-soft dark:bg-slate-700/70 dark:border-slate-600 dark:text-slate-100"
              value={adminSearchTerm}
              onChange={(e) => setAdminSearchTerm(e.target.value)}
            />
            <Button onClick={() => navigate('/superadmin/invite-admin')}>Invite Admin</Button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
            <thead className="bg-white/60 dark:bg-slate-700/60">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">Name</th>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">Email</th>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">Role</th>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">Status</th>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white/40 dark:divide-slate-700 dark:bg-slate-800/40">
              {paginatedAdmins.map((admin) => {
                const isDeleted = admin.status === 'inactive';
                return (
                  <tr
                    key={admin.id}
                    className={`hover:bg-white/70 dark:hover:bg-slate-700/70 ${isDeleted ? 'opacity-60' : ''}`}
                  >
                    <td className={`px-4 py-2 text-sm ${isDeleted ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-100'}`}>
                      {admin.name}
                    </td>
                    <td className={`px-4 py-2 text-sm ${isDeleted ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-700 dark:text-slate-300'}`}>
                      {admin.email}
                    </td>
                    <td className={`px-4 py-2 text-sm capitalize ${isDeleted ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-700 dark:text-slate-300'}`}>
                      {admin.role}
                    </td>
                    <td className="px-4 py-2 text-sm text-slate-700 dark:text-slate-300">
                      <span className={`px-2 py-1 rounded-full text-xs ${getAdminStatusBadgeClass(admin.status)}`}>
                        {formatAdminStatus(admin.status)}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-sm">
                      <div className="flex items-center gap-2">
                        {isDeleted ? (
                          <button
                            onClick={() => handleRestoreAdmin(admin.id, admin.name)}
                            className="px-3 py-1 text-xs font-medium text-green-700 bg-green-100 rounded hover:bg-green-200 dark:bg-green-900/30 dark:text-green-300 dark:hover:bg-green-900/50"
                          >
                            Restore
                          </button>
                        ) : (
                          <button
                            onClick={() => handleDeleteAdmin(admin.id, admin.name)}
                            className="px-3 py-1 text-xs font-medium text-red-700 bg-red-100 rounded hover:bg-red-200 dark:bg-red-900/30 dark:text-red-300 dark:hover:bg-red-900/50"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paginatedAdmins.length === 0 && filteredAdmins.length === 0 && (
                <tr>
                  <td className="px-4 py-4 text-sm text-slate-600 dark:text-slate-400" colSpan={5}>No admins found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          page={adminPage}
          totalPages={totalAdminPages}
          onChange={setAdminPage}
        />
      </Card>
      
      {/* Search Candidate Section */}
      <Card>
        <div className="mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">All Candidates</h3>
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Search by name or email..."
              className="rounded-lg border border-slate-300 bg-white/70 px-3 py-2 text-sm text-slate-800 shadow-soft dark:bg-slate-700/70 dark:border-slate-600 dark:text-slate-100"
              value={studentSearchTerm}
              onChange={(e) => setStudentSearchTerm(e.target.value)}
            />
            <Button onClick={() => navigate('/admin/assign-quiz')}>Assign Quiz</Button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
            <thead className="bg-white/60 dark:bg-slate-700/60">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">Name</th>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">Email</th>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">Role</th>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">Status</th>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white/40 dark:divide-slate-700 dark:bg-slate-800/40">
              {paginatedCandidates.map((student) => {
                const isDeleted = student.status === 'inactive';
                return (
                  <tr
                    key={student.id}
                    className={`hover:bg-white/70 dark:hover:bg-slate-700/70 ${isDeleted ? 'opacity-60' : ''} ${selectedStudent?.id === student.id ? 'bg-primary-50 dark:bg-primary-900/30' : ''}`}
                  >
                    <td 
                      className={`px-4 py-2 text-sm ${isDeleted ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-100'} ${!isDeleted ? 'cursor-pointer' : ''}`}
                      onClick={() => !isDeleted && handleStudentClick(student.id)}
                    >
                      {student.name}
                    </td>
                    <td 
                      className={`px-4 py-2 text-sm ${isDeleted ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-700 dark:text-slate-300'} ${!isDeleted ? 'cursor-pointer' : ''}`}
                      onClick={() => !isDeleted && handleStudentClick(student.id)}
                    >
                      {student.email}
                    </td>
                    <td 
                      className={`px-4 py-2 text-sm capitalize ${isDeleted ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-700 dark:text-slate-300'} ${!isDeleted ? 'cursor-pointer' : ''}`}
                      onClick={() => !isDeleted && handleStudentClick(student.id)}
                    >
                      {student.role}
                    </td>
                    <td 
                      className={`px-4 py-2 text-sm text-slate-700 dark:text-slate-300 ${!isDeleted ? 'cursor-pointer' : ''}`}
                      onClick={() => !isDeleted && handleStudentClick(student.id)}
                    >
                      <span className={`px-2 py-1 rounded-full text-xs ${getCandidateStatusBadgeClass(student.status)}`}>
                        {student.status === 'active' ? 'Active' : student.status || 'Unknown'}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-sm" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-2">
                        {isDeleted ? (
                          <button
                            onClick={() => handleRestoreCandidate(student.id, student.name)}
                            className="px-3 py-1 text-xs font-medium text-green-700 bg-green-100 rounded hover:bg-green-200 dark:bg-green-900/30 dark:text-green-300 dark:hover:bg-green-900/50"
                          >
                            Restore
                          </button>
                        ) : (
                          <button
                            onClick={() => handleDeleteCandidate(student.id, student.name)}
                            className="px-3 py-1 text-xs font-medium text-red-700 bg-red-100 rounded hover:bg-red-200 dark:bg-red-900/30 dark:text-red-300 dark:hover:bg-red-900/50"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paginatedCandidates.length === 0 && filteredStudents.length === 0 && (
                <tr>
                  <td className="px-4 py-4 text-sm text-slate-600 dark:text-slate-400" colSpan={5}>No candidates found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          page={candidatePage}
          totalPages={totalCandidatePages}
          onChange={setCandidatePage}
        />
      </Card>
      
      {/* Student Detail View */}
      {selectedStudent && (
        <Card>
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-4">Candidate Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Name</p>
              <p className="text-slate-800 dark:text-slate-100">{selectedStudent.name}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Email</p>
              <p className="text-slate-800 dark:text-slate-100">{selectedStudent.email}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Role</p>
              <p className="text-slate-800 dark:text-slate-100 capitalize">{selectedStudent.role}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Status</p>
              <p className="text-slate-800 dark:text-slate-100">
                <span className={`px-2 py-1 rounded-full text-xs ${getCandidateStatusBadgeClass(selectedStudent.status)}`}>
                  {selectedStudent.status === 'active' ? 'Active' : selectedStudent.status || 'Unknown'}
                </span>
              </p>
            </div>
          </div>
        </Card>
      )}
      
      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={confirmDialog.open}
        type={confirmDialog.type}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText={confirmDialog.confirmText}
        onConfirm={confirmDialog.onConfirm || (() => {})}
        onCancel={() => setConfirmDialog({ open: false, type: 'delete', title: '', message: '', onConfirm: null, loading: false })}
        loading={confirmDialog.loading}
      />
      
      <Modal
        open={openInvite}
        title="Invite Admin"
        onClose={() => setOpenInvite(false)}
        onConfirm={sendInvite}
        confirmText={inviteLoading ? "Sending..." : "Send Invite"}
        confirmDisabled={inviteLoading}
      >
        <div className="space-y-3">
          <InputField 
            label="Email" 
            type="email" 
            value={inviteEmail} 
            onChange={(e) => setInviteEmail(e.target.value)} 
            required 
          />
          <label className="block space-y-1.5">
            <span className="text-sm text-slate-700 dark:text-slate-300">Role</span>
            <select
              className="w-full rounded-lg border border-slate-300 bg-white/70 px-3 py-2 text-slate-800 shadow-soft dark:bg-slate-700/70 dark:border-slate-600 dark:text-slate-100"
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
            >
              <option value="admin">Admin</option>
              <option value="superadmin">SuperAdmin</option>
            </select>
          </label>
          {inviteError && (
            <div className="text-sm text-red-600 dark:text-red-400">{inviteError}</div>
          )}
        </div>
      </Modal>
    </div>
  );
}