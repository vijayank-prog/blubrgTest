import React from 'react';
import { testData } from '../data/mockData';

const LandingPage = ({ onStartTest }) => {
  return (
    <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-sm max-w-2xl w-full p-8">
        {/* Title */}
        <h1 className="text-2xl font-semibold text-gray-800 text-center mb-1">
          {testData.title}
        </h1>
        
        {/* Subtitle */}
        <p className="text-gray-500 text-center mb-8 text-sm">
          {testData.totalQuestions} questions | {testData.timeInMinutes} minutes
        </p>
        
        {/* Instructions Box */}
        <div className="border border-gray-200 rounded p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-5 h-5 rounded-full border-2 border-gray-400 flex items-center justify-center">
              <span className="text-xs text-gray-500 font-medium">i</span>
            </div>
            <span className="font-medium text-gray-700">Instructions:</span>
          </div>
          
          <ul className="space-y-4">
            {testData.instructions.map((instruction, index) => (
              <li key={index} className="flex items-start gap-3 text-gray-600 text-sm leading-relaxed">
                <span className="text-gray-400 mt-0.5">•</span>
                <span>{instruction}</span>
              </li>
            ))}
          </ul>
        </div>
        
        {/* Buttons */}
        <div className="flex justify-center gap-3">
          <button
            onClick={() => onStartTest(true)}
            className="px-6 py-3 bg-[#00acc1] text-white font-medium rounded hover:bg-[#0097a7] transition-colors"
          >
            Timed test
          </button>
          <button
            onClick={() => onStartTest(false)}
            className="px-6 py-3 border-2 border-[#00acc1] text-[#00acc1] font-medium rounded hover:bg-[#e0f7fa] transition-colors"
          >
            Untimed test
          </button>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
