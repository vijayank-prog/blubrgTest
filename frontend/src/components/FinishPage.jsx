import React from 'react';
import { CheckCircle } from 'lucide-react';
import { testData } from '../data/mockData';

const FinishPage = ({ answers, onRestart, timeUsed, isTimed }) => {
  const totalQuestions = testData.totalQuestions;
  const answeredQuestions = Object.keys(answers).length;
  
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins} minutes ${secs} seconds`;
  };

  return (
    <div className="min-h-screen bg-[#f0f0f0] flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-sm max-w-xl w-full p-8 text-center">
        {/* Success Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-[#e8f5e9] flex items-center justify-center">
            <CheckCircle className="w-12 h-12 text-[#4caf50]" />
          </div>
        </div>
        
        {/* Title */}
        <h1 className="text-2xl font-semibold text-gray-800 mb-2">
          Test Completed!
        </h1>
        
        {/* Subtitle */}
        <p className="text-gray-600 mb-8">
          Thank you for completing the {testData.title}
        </p>
        
        {/* Summary Box */}
        <div className="bg-[#f5f5f5] rounded-lg p-6 mb-8">
          <h2 className="font-medium text-gray-700 mb-4">Summary</h2>
          <div className="space-y-3 text-left">
            <div className="flex justify-between">
              <span className="text-gray-600">Questions Answered:</span>
              <span className="font-medium text-gray-800">{answeredQuestions} / {totalQuestions}</span>
            </div>
            {isTimed && (
              <div className="flex justify-between">
                <span className="text-gray-600">Time Used:</span>
                <span className="font-medium text-gray-800">{formatTime(timeUsed)}</span>
              </div>
            )}
          </div>
        </div>
        
        {/* Answers Review */}
        <div className="bg-[#f5f5f5] rounded-lg p-6 mb-8">
          <h2 className="font-medium text-gray-700 mb-4">Your Selections</h2>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="font-medium text-gray-600">Question</div>
            <div className="font-medium text-gray-600">Most Effective</div>
            <div className="font-medium text-gray-600">Least Effective</div>
            {testData.questions.map((_, index) => {
              const answer = answers[index] || { mostEffective: '-', leastEffective: '-' };
              return (
                <React.Fragment key={index}>
                  <div className="text-gray-800">Q{index + 1}</div>
                  <div className="text-[#00838f] font-medium">{answer.mostEffective || '-'}</div>
                  <div className="text-[#e65100] font-medium">{answer.leastEffective || '-'}</div>
                </React.Fragment>
              );
            })}
          </div>
        </div>
        
        {/* Restart Button */}
        <button
          onClick={onRestart}
          className="px-6 py-3 bg-[#00838f] text-white font-medium rounded hover:bg-[#006064] transition-colors"
        >
          Take Another Test
        </button>
      </div>
    </div>
  );
};

export default FinishPage;
