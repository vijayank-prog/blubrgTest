import React, { useState } from 'react';
import { Users, FileQuestion, LogOut, Menu } from 'lucide-react';
import CandidatesPanel from './CandidatesPanel';
import QuestionsPanel from './QuestionsPanel';

const AdminDashboard = ({ credentials, onLogout }) => {
  const [activeTab, setActiveTab] = useState('candidates');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="min-h-screen bg-[#f5f5f5] flex">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-white shadow-lg transition-all duration-300`}>
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            {sidebarOpen && (
              <h1 className="text-lg font-semibold text-[#00acc1]">Admin Panel</h1>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded"
            >
              <Menu className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        <nav className="p-4 space-y-2">
          <button
            onClick={() => setActiveTab('candidates')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded transition-colors ${
              activeTab === 'candidates'
                ? 'bg-[#e0f7fa] text-[#00acc1]'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Users className="w-5 h-5" />
            {sidebarOpen && <span>Candidates</span>}
          </button>

          <button
            onClick={() => setActiveTab('questions')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded transition-colors ${
              activeTab === 'questions'
                ? 'bg-[#e0f7fa] text-[#00acc1]'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <FileQuestion className="w-5 h-5" />
            {sidebarOpen && <span>Questions</span>}
          </button>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <button
            onClick={onLogout}
            className={`w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded transition-colors ${sidebarOpen ? '' : 'justify-center'}`}
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
        {activeTab === 'candidates' && <CandidatesPanel credentials={credentials} />}
        {activeTab === 'questions' && <QuestionsPanel credentials={credentials} />}
      </div>
    </div>
  );
};

export default AdminDashboard;
