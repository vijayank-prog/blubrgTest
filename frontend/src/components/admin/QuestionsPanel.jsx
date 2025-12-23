import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, Save, X, List, Eye } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const QuestionsPanel = ({ credentials }) => {
  const [activeTab, setActiveTab] = useState('list'); // 'list' or 'add'
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [viewingQuestion, setViewingQuestion] = useState(null);
  const [formData, setFormData] = useState({
    scenario: '',
    options: ['', '', '', '']
  });

  const authHeader = 'Basic ' + btoa(credentials.username + ':' + credentials.password);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/admin/questions`, {
        headers: { 'Authorization': authHeader }
      });

      if (response.ok) {
        const data = await response.json();
        setQuestions(data);
      }
    } catch (err) {
      console.error('Failed to fetch questions:', err);
    } finally {
      setLoading(false);
    }
  }, [authHeader]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const handleAddOption = () => {
    setFormData({
      ...formData,
      options: [...formData.options, '']
    });
  };

  const handleRemoveOption = (index) => {
    if (formData.options.length <= 2) return; // Minimum 2 options
    const newOptions = formData.options.filter((_, i) => i !== index);
    setFormData({ ...formData, options: newOptions });
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  const handleAdd = async () => {
    // Filter out empty options
    const filteredOptions = formData.options.filter(opt => opt.trim() !== '');
    
    if (!formData.scenario.trim() || filteredOptions.length < 2) {
      alert('Please enter a scenario and at least 2 answer options');
      return;
    }

    try {
      const response = await fetch(`${BACKEND_URL}/api/admin/questions`, {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          scenario: formData.scenario,
          options: filteredOptions
        })
      });

      if (response.ok) {
        setFormData({ scenario: '', options: ['', '', '', ''] });
        setActiveTab('list');
        fetchQuestions();
      }
    } catch (err) {
      console.error('Failed to add question:', err);
    }
  };

  const handleEdit = (question) => {
    setEditingId(question.id);
    setFormData({
      scenario: question.scenario,
      options: [...question.options]
    });
    setActiveTab('add');
  };

  const handleUpdate = async () => {
    const filteredOptions = formData.options.filter(opt => opt.trim() !== '');
    
    if (!formData.scenario.trim() || filteredOptions.length < 2) {
      alert('Please enter a scenario and at least 2 answer options');
      return;
    }

    try {
      const response = await fetch(`${BACKEND_URL}/api/admin/questions/${editingId}`, {
        method: 'PUT',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          scenario: formData.scenario,
          options: filteredOptions
        })
      });

      if (response.ok) {
        setEditingId(null);
        setFormData({ scenario: '', options: ['', '', '', ''] });
        setActiveTab('list');
        fetchQuestions();
      }
    } catch (err) {
      console.error('Failed to update question:', err);
    }
  };

  const handleDelete = async (questionId) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;

    try {
      const response = await fetch(`${BACKEND_URL}/api/admin/questions/${questionId}`, {
        method: 'DELETE',
        headers: { 'Authorization': authHeader }
      });

      if (response.ok) {
        fetchQuestions();
      }
    } catch (err) {
      console.error('Failed to delete question:', err);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({ scenario: '', options: ['', '', '', ''] });
    setActiveTab('list');
  };

  const handleView = (question) => {
    setViewingQuestion(question);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Questions</h2>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        <button
          onClick={() => { setActiveTab('add'); setEditingId(null); setFormData({ scenario: '', options: ['', '', '', ''] }); }}
          className={`flex items-center gap-2 px-6 py-3 font-medium border-b-2 transition-colors ${
            activeTab === 'add'
              ? 'border-[#00acc1] text-[#00acc1]'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Plus className="w-4 h-4" />
          Add Question
        </button>
        <button
          onClick={() => setActiveTab('list')}
          className={`flex items-center gap-2 px-6 py-3 font-medium border-b-2 transition-colors ${
            activeTab === 'list'
              ? 'border-[#00acc1] text-[#00acc1]'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <List className="w-4 h-4" />
          Questions List
        </button>
      </div>

      {/* Add/Edit Question Form */}
      {activeTab === 'add' && (
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h3 className="font-medium text-gray-700 mb-4">
            {editingId ? 'Edit Question' : 'Add New Question'}
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Question/Scenario</label>
              <textarea
                value={formData.scenario}
                onChange={(e) => setFormData({ ...formData, scenario: e.target.value })}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-[#00acc1]"
                placeholder="Enter the question or scenario..."
              />
            </div>
            
            <div>
              <label className="block text-sm text-gray-600 mb-2">Answer Options</label>
              <div className="space-y-3">
                {formData.options.map((opt, index) => (
                  <div key={index} className="flex gap-2">
                    <span className="flex items-center justify-center w-8 h-10 bg-[#e0f7fa] text-[#00acc1] font-medium rounded">
                      {index + 1}
                    </span>
                    <textarea
                      value={opt}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                      rows={2}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-[#00acc1]"
                      placeholder={`Enter option ${index + 1}...`}
                    />
                    {formData.options.length > 2 && (
                      <button
                        onClick={() => handleRemoveOption(index)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                onClick={handleAddOption}
                className="mt-3 flex items-center gap-2 px-4 py-2 text-[#00acc1] hover:bg-[#e0f7fa] rounded transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Option
              </button>
            </div>

            <div className="flex gap-2 pt-4">
              {editingId ? (
                <button
                  onClick={handleUpdate}
                  className="flex items-center gap-2 px-4 py-2 bg-[#00acc1] text-white rounded hover:bg-[#0097a7] transition-colors"
                >
                  <Save className="w-4 h-4" />
                  Update Question
                </button>
              ) : (
                <button
                  onClick={handleAdd}
                  className="flex items-center gap-2 px-4 py-2 bg-[#00acc1] text-white rounded hover:bg-[#0097a7] transition-colors"
                >
                  <Save className="w-4 h-4" />
                  Save Question
                </button>
              )}
              <button
                onClick={handleCancel}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-600 rounded hover:bg-gray-50 transition-colors"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Questions List */}
      {activeTab === 'list' && (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading...</div>
          ) : questions.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No questions found. Click &quot;Add Question&quot; tab to create one.
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 w-12">#</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Question</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 w-24">Options</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600 w-32">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {questions.map((question, index) => (
                  <tr key={question.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-600">{index + 1}</td>
                    <td className="px-4 py-3 text-sm text-gray-800">
                      {question.scenario.length > 100 
                        ? question.scenario.substring(0, 100) + '...' 
                        : question.scenario}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{question.options.length}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleView(question)}
                          className="p-2 text-blue-500 hover:bg-blue-50 rounded transition-colors"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(question)}
                          className="p-2 text-[#00acc1] hover:bg-[#e0f7fa] rounded transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(question.id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* View Question Modal */}
      {viewingQuestion && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800">Question Details</h3>
              <button
                onClick={() => setViewingQuestion(null)}
                className="p-2 hover:bg-gray-100 rounded transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-600 mb-2">Scenario</label>
                <p className="text-gray-800 bg-gray-50 p-4 rounded">{viewingQuestion.scenario}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">
                  Answer Options ({viewingQuestion.options.length})
                </label>
                <div className="space-y-2">
                  {viewingQuestion.options.map((opt, index) => (
                    <div key={index} className="flex gap-3 p-3 bg-gray-50 rounded">
                      <span className="flex items-center justify-center w-6 h-6 bg-[#00acc1] text-white text-sm font-medium rounded">
                        {index + 1}
                      </span>
                      <p className="flex-1 text-gray-700">{opt}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionsPanel;
