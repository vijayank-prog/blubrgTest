import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const QuestionsPanel = ({ credentials }) => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    scenario: '',
    options: { A: '', B: '', C: '', D: '' }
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

  const handleAdd = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/admin/questions`, {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setShowAddForm(false);
        setFormData({ scenario: '', options: { A: '', B: '', C: '', D: '' } });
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
      options: { ...question.options }
    });
  };

  const handleUpdate = async (questionId) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/admin/questions/${questionId}`, {
        method: 'PUT',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setEditingId(null);
        setFormData({ scenario: '', options: { A: '', B: '', C: '', D: '' } });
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
    setShowAddForm(false);
    setFormData({ scenario: '', options: { A: '', B: '', C: '', D: '' } });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Questions</h2>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#00acc1] text-white rounded hover:bg-[#0097a7] transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Question
        </button>
      </div>

      {/* Add Question Form */}
      {showAddForm && (
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h3 className="font-medium text-gray-700 mb-4">Add New Question</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Scenario</label>
              <textarea
                value={formData.scenario}
                onChange={(e) => setFormData({ ...formData, scenario: e.target.value })}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-[#00acc1]"
                placeholder="Enter the scenario/question..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              {['A', 'B', 'C', 'D'].map((opt) => (
                <div key={opt}>
                  <label className="block text-sm text-gray-600 mb-1">Option {opt}</label>
                  <textarea
                    value={formData.options[opt]}
                    onChange={(e) => setFormData({
                      ...formData,
                      options: { ...formData.options, [opt]: e.target.value }
                    })}
                    rows={2}
                    className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-[#00acc1]"
                    placeholder={`Enter option ${opt}...`}
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleAdd}
                className="flex items-center gap-2 px-4 py-2 bg-[#00acc1] text-white rounded hover:bg-[#0097a7] transition-colors"
              >
                <Save className="w-4 h-4" />
                Save Question
              </button>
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
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center text-gray-500">Loading...</div>
        ) : questions.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center text-gray-500">
            No questions found. Click &quot;Add Question&quot; to create one.
          </div>
        ) : (
          questions.map((question, index) => (
            <div key={question.id} className="bg-white rounded-lg shadow-sm p-6">
              {editingId === question.id ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Scenario</label>
                    <textarea
                      value={formData.scenario}
                      onChange={(e) => setFormData({ ...formData, scenario: e.target.value })}
                      rows={4}
                      className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-[#00acc1]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {['A', 'B', 'C', 'D'].map((opt) => (
                      <div key={opt}>
                        <label className="block text-sm text-gray-600 mb-1">Option {opt}</label>
                        <textarea
                          value={formData.options[opt]}
                          onChange={(e) => setFormData({
                            ...formData,
                            options: { ...formData.options, [opt]: e.target.value }
                          })}
                          rows={2}
                          className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-[#00acc1]"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUpdate(question.id)}
                      className="flex items-center gap-2 px-4 py-2 bg-[#00acc1] text-white rounded hover:bg-[#0097a7] transition-colors"
                    >
                      <Save className="w-4 h-4" />
                      Save
                    </button>
                    <button
                      onClick={handleCancel}
                      className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-600 rounded hover:bg-gray-50 transition-colors"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="font-medium text-gray-800">Question {index + 1}</h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(question)}
                        className="p-2 text-[#00acc1] hover:bg-[#e0f7fa] rounded transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(question.id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-gray-700 mb-4">{question.scenario}</p>
                  <div className="grid grid-cols-2 gap-4">
                    {Object.entries(question.options).map(([key, value]) => (
                      <div key={key} className="bg-gray-50 p-3 rounded">
                        <span className="font-medium text-[#00acc1]">{key}:</span>
                        <span className="text-gray-600 ml-2">{value}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default QuestionsPanel;
