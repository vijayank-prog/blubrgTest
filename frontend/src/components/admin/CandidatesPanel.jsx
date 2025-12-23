import React, { useState, useEffect, useCallback } from 'react';
import { Search, Download, Calendar, Mail, Phone, RefreshCw } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const CandidatesPanel = ({ credentials }) => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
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
                  <tr key={candidate.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-800">{candidate.name}</td>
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
    </div>
  );
};

export default CandidatesPanel;
