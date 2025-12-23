import React, { useState } from 'react';

const RegistrationForm = ({ onStart }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    register_number: '',
    phone: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate all fields
    if (!formData.name.trim() || !formData.email.trim() || !formData.register_number.trim() || !formData.phone.trim()) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
      const response = await fetch(`${BACKEND_URL}/api/candidates`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error('Failed to register');
      }

      const candidate = await response.json();
      onStart(candidate);
    } catch (err) {
      setError('Failed to register. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-start pt-8 px-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <h1 className="text-xl font-semibold text-center text-gray-800 mb-6">
          Round 2: Situational
        </h1>

        {/* Test Details */}
        <ul className="text-gray-700 text-sm mb-4 list-disc list-inside">
          <li>Questions: 6 (all multiple-choice)</li>
          <li>Time Limit: 10 minutes (single attempt)</li>
        </ul>

        {/* Instructions */}
        <div className="mb-6">
          <h2 className="text-center font-medium text-gray-800 mb-3">Instructions:</h2>
          <ul className="text-gray-600 text-sm space-y-2 list-disc list-inside">
            <li>Stay on this tab. Opening any other tab or window triggers instant auto-submission and you will not be able to continue.</li>
            <li>No external help (notes, calculators, phones, AI tools, or collaboration).</li>
            <li>Use the assigned desktop browser only (Chrome or Firefox, latest version).</li>
            <li>Do not refresh or reload the page—answers may be lost and the test may auto-submit.</li>
            <li>Close all other applications and silence notifications.</li>
            <li>Have a blank sheet of paper and one pen/pencil if you need scratch work.</li>
            <li>When ready, click Start Test. The timer begins immediately.</li>
          </ul>
        </div>

        {/* Good luck message */}
        <h2 className="text-xl font-semibold text-center text-gray-800 mb-8">Good luck!</h2>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 text-sm mb-1">Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Name"
              className="w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-[#00acc1]"
            />
          </div>

          <div>
            <label className="block text-gray-700 text-sm mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email"
              className="w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-[#00acc1]"
            />
          </div>

          <div>
            <label className="block text-gray-700 text-sm mb-1">Register Number</label>
            <input
              type="text"
              name="register_number"
              value={formData.register_number}
              onChange={handleChange}
              placeholder="Register Number"
              className="w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-[#00acc1]"
            />
          </div>

          <div>
            <label className="block text-gray-700 text-sm mb-1">Phone</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Phone"
              className="w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-[#00acc1]"
            />
          </div>

          {error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}

          <div className="flex justify-center pt-4">
            <button
              type="submit"
              disabled={loading}
              className="px-12 py-3 bg-[#00acc1] text-white font-medium rounded hover:bg-[#0097a7] transition-colors disabled:opacity-50"
            >
              {loading ? 'Please wait...' : 'Start'}
            </button>
          </div>
        </form>

        {/* Timer indicator */}
        <div className="fixed bottom-4 right-4 bg-[#00acc1] text-white px-3 py-2 rounded text-sm">
          00:10:00
        </div>
      </div>
    </div>
  );
};

export default RegistrationForm;
