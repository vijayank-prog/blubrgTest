import React from 'react';
import { CheckCircle, AlertTriangle } from 'lucide-react';

const FinishPage = ({ answers, onRestart, questions, autoSubmitted }) => {
  const totalQuestions = questions ? questions.length : 6;
  const answeredQuestions = Object.keys(answers).length;

  return (
    <div className="min-h-screen bg-[#f5f5f5] flex flex-col">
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
      
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-sm max-w-xl w-full p-8 text-center">
        {/* Icon */}
        <div className="flex justify-center mb-6">
          {autoSubmitted ? (
            <div className="w-20 h-20 rounded-full bg-[#fff3e0] flex items-center justify-center">
              <AlertTriangle className="w-12 h-12 text-[#ff9800]" />
            </div>
          ) : (
            <div className="w-20 h-20 rounded-full bg-[#e8f5e9] flex items-center justify-center">
              <CheckCircle className="w-12 h-12 text-[#4caf50]" />
            </div>
          )}
        </div>
        
        {/* Title */}
        <h1 className="text-2xl font-semibold text-gray-800 mb-2">
          {autoSubmitted ? 'Test Auto-Submitted' : 'Test Completed!'}
        </h1>
        
        {/* Subtitle */}
        <p className="text-gray-600 mb-8">
          {autoSubmitted 
            ? 'Your test was automatically submitted due to tab switching or window focus change.'
            : 'Thank you for completing the Situational Judgement Test'
          }
        </p>
        
        {/* Summary Box */}
        <div className="bg-[#f5f5f5] rounded-lg p-6 mb-8">
          <h2 className="font-medium text-gray-700 mb-4">Summary</h2>
          <div className="space-y-3 text-left">
            <div className="flex justify-between">
              <span className="text-gray-600">Questions Answered:</span>
              <span className="font-medium text-gray-800">{answeredQuestions} / {totalQuestions}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Submission Type:</span>
              <span className={`font-medium ${autoSubmitted ? 'text-orange-600' : 'text-green-600'}`}>
                {autoSubmitted ? 'Auto-submitted' : 'Manual'}
              </span>
            </div>
          </div>
        </div>
        
        {/* Answers Review */}
        <div className="bg-[#f5f5f5] rounded-lg p-6 mb-8">
          <h2 className="font-medium text-gray-700 mb-4">Your Selections</h2>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="font-medium text-gray-600">Question</div>
            <div className="font-medium text-gray-600">Most Effective</div>
            <div className="font-medium text-gray-600">Least Effective</div>
            {Array.from({ length: totalQuestions }).map((_, index) => {
              const answer = answers[index] || { mostEffective: '-', leastEffective: '-' };
              return (
                <React.Fragment key={index}>
                  <div className="text-gray-800">Q{index + 1}</div>
                  <div className="text-[#00acc1] font-medium">{answer.mostEffective || '-'}</div>
                  <div className="text-[#e65100] font-medium">{answer.leastEffective || '-'}</div>
                </React.Fragment>
              );
            })}
          </div>
        </div>
        
        {/* Message */}
        <p className="text-gray-500 text-sm">
          You may close this window now.
        </p>
        </div>
      </div>
    </div>
  );
};

export default FinishPage;
