import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AnalyticsCard from '../../analytics/AnalyticsCard.jsx';
import Card from '../../layout/Card.jsx';
import Button from '../../common/Button.jsx';
import ChartComponent from '../../analytics/ChartComponent.jsx';
import ViolationDistributionChart from '../../analytics/ViolationDistributionChart.jsx';
import WeeklyParticipationChart from '../../analytics/WeeklyParticipationChart.jsx';
import { getCandidatesWithStatus, getAdminDashboardMetadata } from '../../../api/analyticsService.js';
import LoadingSpinner from '../../common/LoadingSpinner.jsx';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [metadata, setMetadata] = useState({
    activeQuizzes: 0,
    totalCandidates: 0,
    averageScore: 0,
    totalViolations: 0
  });
  const [loading, setLoading] = useState(true);

  // Load dashboard data from API
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch candidates with status and scores
        const candidatesData = await getCandidatesWithStatus();
        console.log('Candidates data received:', candidatesData);
        
        if (Array.isArray(candidatesData) && candidatesData.length > 0) {
          setCandidates(candidatesData.map(candidate => ({
            id: candidate.id || candidate.userId || candidate.candidate_id || String(Math.random()),
            name: candidate.name || candidate.fullName || 'Unknown',
            fullName: candidate.fullName || candidate.name || 'Unknown',
            email: candidate.email || '',
            status: candidate.status || 'INACTIVE',
            score: candidate.score != null ? `${candidate.score}%` : 'N/A'
          })));
        } else {
          console.warn('No candidates data received or empty array');
          setCandidates([]);
        }

        // Fetch dashboard metadata
        const metadataData = await getAdminDashboardMetadata();
        setMetadata({
          activeQuizzes: metadataData.activeQuizzes || 0,
          totalCandidates: metadataData.totalCandidates || 0,
          averageScore: metadataData.averageScore || 0,
          totalViolations: metadataData.totalViolations || 0
        });
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        // Set empty data on error
        setCandidates([]);
        setMetadata({
          activeQuizzes: 0,
          totalCandidates: 0,
          averageScore: 0,
          totalViolations: 0
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  //search term.
  // Filter candidates based on search term
  const filteredCandidates = candidates.filter(candidate => {
    if (!candidate) return false;
    
    const name = candidate.name || candidate.fullName || '';
    const email = candidate.email || '';
    const searchLower = searchTerm.toLowerCase();
    
    return (
      (name && typeof name === 'string' && name.toLowerCase().includes(searchLower)) ||
      (email && typeof email === 'string' && email.toLowerCase().includes(searchLower))
    );
  });

  // Function to get status badge class
  const getStatusBadgeClass = (status) => {
    switch (status?.toUpperCase()) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'INACTIVE':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const handleCandidateClick = (candidateId) => {
    navigate(`/admin/student/${candidateId}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size={40} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <AnalyticsCard label="Active Quizzes" value={metadata.activeQuizzes.toString()} />
        <AnalyticsCard label="Total Candidates" value={metadata.totalCandidates.toString()} />
        <AnalyticsCard label="Avg Score" value={`${metadata.averageScore.toFixed(1)}%`} />
        <AnalyticsCard label="Violations" value={metadata.totalViolations.toString()} />
      </div>
      
      {/* Search Candidate Section */}
      <Card>
        <div className="mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">Search Candidates</h3>
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Search by name or email..."
              className="rounded-lg border border-slate-300 bg-white/70 px-3 py-2 text-sm text-slate-800 shadow-soft dark:bg-slate-700/70 dark:border-slate-600 dark:text-slate-100"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        {/* //display the candidates in a table. */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
            <thead className="bg-white/60 dark:bg-slate-700/60">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">Name</th>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">Email</th>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">Status</th>
                <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white/40 dark:divide-slate-700 dark:bg-slate-800/40">
              {filteredCandidates.map((candidate) => (
                <tr 
                  key={candidate.id} 
                  className="hover:bg-white/70 dark:hover:bg-slate-700/70 cursor-pointer"
                  onClick={() => handleCandidateClick(candidate.id)}
                >
                  <td className="px-4 py-2 text-sm text-slate-800 dark:text-slate-100">{candidate.name || candidate.fullName || 'N/A'}</td>
                  <td className="px-4 py-2 text-sm text-slate-700 dark:text-slate-300">{candidate.email || 'N/A'}</td>
                  <td className="px-4 py-2 text-sm text-slate-700 dark:text-slate-300">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(candidate.status)}`}>
                      {candidate.status || 'INACTIVE'}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-sm text-slate-700 dark:text-slate-300">
                    {candidate.score || 'N/A'}
                  </td>
                </tr>
              ))}
              {filteredCandidates.length === 0 && (
                <tr>
                  <td className="px-4 py-4 text-sm text-slate-600 dark:text-slate-400" colSpan={4}>No candidates found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
      
      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <ChartComponent title="Weekly Participation Rate">
          <WeeklyParticipationChart />
        </ChartComponent>
        
        <ChartComponent title="Violation Distribution">
          <ViolationDistributionChart />
        </ChartComponent>
      </div>
      
    </div>
  );
}