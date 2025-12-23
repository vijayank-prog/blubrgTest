import React, { useState, useEffect, useCallback } from 'react';
import { Search, Download, Calendar, Mail, Phone, RefreshCw, X, User, Clock, FileText } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const CandidatesPanel = ({ credentials }) => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [candidateDetail, setCandidateDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [filters, setFilters] = useState({
    fromDate: '',
    toDate: '',
    phone: '',
    email: ''
  });

  const authHeader = 'Basic ' + btoa(credentials.username + ':' + credentials.password);

  const fetchCandidates = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.fromDate) params.append('from_date', filters.fromDate);
      if (filters.toDate) params.append('to_date', filters.toDate);
      if (filters.phone) params.append('phone', filters.phone);
      if (filters.email) params.append('email', filters.email);

      const response = await fetch(`${BACKEND_URL}/api/admin/candidates?${params}`, {
        headers: { 'Authorization': authHeader }
      });

      if (response.ok) {
        const data = await response.json();
        setCandidates(data);
      }
    } catch (err) {
      console.error('Failed to fetch candidates:', err);
    } finally {
      setLoading(false);
    }
  }, [authHeader, filters]);

  useEffect(() => {
    fetchCandidates();
  }, [fetchCandidates]);

  const fetchCandidateDetail = async (candidateId) => {
    setDetailLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/admin/candidates/${candidateId}`, {
        headers: { 'Authorization': authHeader }
      });

      if (response.ok) {
        const data = await response.json();
        setCandidateDetail(data);
      }
    } catch (err) {
      console.error('Failed to fetch candidate detail:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleRowClick = (candidate) => {
    setSelectedCandidate(candidate);
    fetchCandidateDetail(candidate.id);
  };

  const handleCloseDetail = () => {
    setSelectedCandidate(null);
    setCandidateDetail(null);
  };

  const handleSearch = () => {
    fetchCandidates();
  };

  const handleClearFilters = () => {
    setFilters({ fromDate: '', toDate: '', phone: '', email: '' });
  };

  const handleExport = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.fromDate) params.append('from_date', filters.fromDate);
      if (filters.toDate) params.append('to_date', filters.toDate);
      if (filters.phone) params.append('phone', filters.phone);
      if (filters.email) params.append('email', filters.email);

      const response = await fetch(`${BACKEND_URL}/api/admin/candidates/export?${params}`, {
        headers: { 'Authorization': authHeader }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'candidates.csv';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        a.remove();
      }
    } catch (err) {
      console.error('Failed to export:', err);
    }
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return '-';
    try {
      const date = new Date(dateStr);
      return date.toLocaleString();
    } catch {
      return dateStr;
    }
  };

  const getAnswerForQuestion = (answers, questionIndex) => {
    if (!answers || !answers[questionIndex]) return null;
    return answers[questionIndex];
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Candidates</h2>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 bg-[#00acc1] text-white rounded hover:bg-[#0097a7] transition-colors"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <h3 className="font-medium text-gray-700 mb-4">Search & Filter</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">From Date</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="date"
                value={filters.fromDate}
                onChange={(e) => setFilters({ ...filters, fromDate: e.target.value })}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-[#00acc1]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">To Date</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="date"
                value={filters.toDate}
                onChange={(e) => setFilters({ ...filters, toDate: e.target.value })}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-[#00acc1]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">Phone</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={filters.phone}
                onChange={(e) => setFilters({ ...filters, phone: e.target.value })}
                placeholder="Search by phone"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-[#00acc1]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={filters.email}
                onChange={(e) => setFilters({ ...filters, email: e.target.value })}
                placeholder="Search by email"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-[#00acc1]"
              />
            </div>
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <button
            onClick={handleSearch}
            className="flex items-center gap-2 px-4 py-2 bg-[#00acc1] text-white rounded hover:bg-[#0097a7] transition-colors"
          >
            <Search className="w-4 h-4" />
            Search
          </button>
          <button
            onClick={handleClearFilters}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-600 rounded hover:bg-gray-50 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Clear
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : candidates.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No candidates found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Email</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Phone</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Register No.</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Test Start</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Test End</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Auto-Submit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {candidates.map((candidate) => (
                  <tr 
                    key={candidate.id} 
                    className="hover:bg-[#e0f7fa] cursor-pointer transition-colors"
                    onClick={() => handleRowClick(candidate)}
                  >
                    <td className="px-4 py-3 text-sm text-gray-800 font-medium">{candidate.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{candidate.email}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{candidate.phone}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{candidate.register_number}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{formatDateTime(candidate.test_start_time)}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{formatDateTime(candidate.test_end_time)}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        candidate.auto_submitted
                          ? 'bg-orange-100 text-orange-700'
                          : candidate.test_end_time
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-600'
                      }`}>
                        {candidate.auto_submitted ? 'Yes' : candidate.test_end_time ? 'No' : '-'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Candidate Detail Modal */}
      {selectedCandidate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
              <h3 className="text-lg font-semibold text-gray-800">Candidate Details</h3>
              <button
                onClick={handleCloseDetail}
                className="p-2 hover:bg-gray-100 rounded transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            {detailLoading ? (
              <div className="p-8 text-center text-gray-500">Loading...</div>
            ) : candidateDetail ? (
              <div className="p-6">
                {/* Candidate Info */}
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <h4 className="flex items-center gap-2 font-medium text-gray-700 mb-4">
                    <User className="w-5 h-5" />
                    Candidate Information
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-gray-500">Name</label>
                      <p className="font-medium text-gray-800">{candidateDetail.candidate.name}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Email</label>
                      <p className="font-medium text-gray-800">{candidateDetail.candidate.email}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Phone</label>
                      <p className="font-medium text-gray-800">{candidateDetail.candidate.phone}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Register Number</label>
                      <p className="font-medium text-gray-800">{candidateDetail.candidate.register_number}</p>
                    </div>
                  </div>
                </div>

                {/* Test Timing */}
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <h4 className="flex items-center gap-2 font-medium text-gray-700 mb-4">
                    <Clock className="w-5 h-5" />
                    Test Timing
                  </h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm text-gray-500">Test Start Time</label>
                      <p className="font-medium text-gray-800">
                        {formatDateTime(candidateDetail.candidate.test_start_time)}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Test End Time</label>
                      <p className="font-medium text-gray-800">
                        {formatDateTime(candidateDetail.candidate.test_end_time)}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Auto-Submitted</label>
                      <p className={`font-medium ${
                        candidateDetail.candidate.auto_submitted ? 'text-orange-600' : 'text-green-600'
                      }`}>
                        {candidateDetail.candidate.auto_submitted ? 'Yes' : 'No'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Question-wise Responses */}
                <div>
                  <h4 className="flex items-center gap-2 font-medium text-gray-700 mb-4">
                    <FileText className="w-5 h-5" />
                    Question-wise Responses
                  </h4>
                  <div className="space-y-4">
                    {candidateDetail.questions.map((question, index) => {
                      const answer = getAnswerForQuestion(candidateDetail.candidate.answers, index);
                      return (
                        <div key={question.id} className="bg-gray-50 rounded-lg p-4">
                          <div className="flex items-start gap-3 mb-3">
                            <span className="flex items-center justify-center w-7 h-7 bg-[#00acc1] text-white text-sm font-medium rounded flex-shrink-0">
                              {index + 1}
                            </span>
                            <p className="text-gray-800 text-sm">{question.scenario}</p>
                          </div>
                          
                          <div className="ml-10">
                            <p className="text-sm text-gray-500 mb-2">Candidate&apos;s Selection:</p>
                            {answer ? (
                              <div className="space-y-2">
                                {answer.mostEffective && (
                                  <div className="flex items-center gap-2">
                                    <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded">
                                      Most Effective
                                    </span>
                                    <span className="text-sm text-gray-700">
                                      Option {answer.mostEffective}: {question.options[['A', 'B', 'C', 'D'].indexOf(answer.mostEffective)] || question.options[parseInt(answer.mostEffective) - 1] || '-'}
                                    </span>
                                  </div>
                                )}
                                {answer.leastEffective && (
                                  <div className="flex items-center gap-2">
                                    <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded">
                                      Least Effective
                                    </span>
                                    <span className="text-sm text-gray-700">
                                      Option {answer.leastEffective}: {question.options[['A', 'B', 'C', 'D'].indexOf(answer.leastEffective)] || question.options[parseInt(answer.leastEffective) - 1] || '-'}
                                    </span>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <p className="text-sm text-gray-400 italic">Not answered</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};

export default CandidatesPanel;
