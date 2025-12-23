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
  const [phoneError, setPhoneError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // For phone field, only allow numeric input
    if (name === 'phone') {
      const numericValue = value.replace(/\D/g, '');
      setFormData({
        ...formData,
        [name]: numericValue
      });
      // Clear phone error when typing
      if (phoneError) setPhoneError('');
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate all fields
    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim()) {
      setError('Please fill in all fields');
      return;
    }

    // Validate phone number is exactly 10 digits
    if (formData.phone.length !== 10) {
      setPhoneError('Mobile number must be exactly 10 digits');
      return;
    }

    setLoading(true);
    setError('');
    setPhoneError('');

    try {
      const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
      const response = await fetch(`${BACKEND_URL}/api/candidates`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          register_number: formData.register_number || formData.phone // Use phone as register number if empty
        })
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
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col">
      {/* Header with centered logo */}
      <div className="bg-black py-3">
        <div className="flex justify-center">
          <img 
            src="https://customer-assets.emergentagent.com/job_situation-test-ui/artifacts/cby1thqq_logo21.webp" 
            alt="BluBridge Logo" 
            className="h-10"
          />
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex items-start justify-center pt-6 px-4">
        <div className="w-full max-w-2xl bg-white rounded-lg border border-gray-200 p-8">
          {/* Header */}
          <h1 className="text-xl font-semibold text-gray-800 mb-4">
            Round 2: Situational
          </h1>

          {/* Test Details */}
          <ul className="text-gray-700 text-sm mb-4 space-y-1">
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Questions: 6 (all multiple-choice)</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Time Limit: 10 minutes (single attempt)</span>
            </li>
          </ul>

          {/* Instructions */}
          <div className="mb-6">
            <h2 className="font-medium text-gray-800 mb-2">Instructions:</h2>
            <ul className="text-gray-600 text-sm space-y-2">
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Stay on this tab. Opening any other tab or window triggers instant auto-submission and you will not be able to continue.</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>No external help (notes, calculators, phones, AI tools, or collaboration).</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Use the assigned desktop browser only (Chrome or Firefox, latest version).</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Do not refresh or reload the page—answers may be lost and the test may auto-submit.</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Close all other applications and silence notifications.</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Have a blank sheet of paper and one pen/pencil if you need scratch work.</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>When ready, click Start Test. The timer begins immediately.</span>
              </li>
            </ul>
          </div>

          {/* Good luck message */}
          <p className="text-gray-800 font-medium mb-6">Good luck!</p>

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

            {/* <div>
              <label className="block text-gray-700 text-sm mb-1">Register Number</label>
              <input
                type="text"
                name="register_number"
                value={formData.register_number}
                onChange={handleChange}
                placeholder="Register Number"
                className="w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-[#00acc1]"
              />
            </div> */}

            <div>
              <label className="block text-gray-700 text-sm mb-1">Phone</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Phone"
                maxLength={10}
                className="w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:border-[#00acc1]"
              />
              {phoneError && (
                <p className="text-red-500 text-sm mt-1">{phoneError}</p>
              )}
            </div>

            {error && (
              <p className="text-red-500 text-sm text-center">{error}</p>
            )}

            <div className="flex justify-center pt-2">
              <button
                type="submit"
                disabled={loading}
                className="px-12 py-3 bg-[#00acc1] text-white font-medium rounded hover:bg-[#0097a7] transition-colors disabled:opacity-50"
              >
                {loading ? 'Please wait...' : 'Start'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Timer indicator at bottom right */}
      <div className="fixed bottom-4 right-4 bg-[#00acc1] text-white px-4 py-2 rounded text-sm font-medium">
        00:10:00
      </div>
    </div>
  );
};

export default RegistrationForm;
