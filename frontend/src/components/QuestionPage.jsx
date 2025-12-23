import React, { useEffect, useMemo } from 'react';
import { Clock, ArrowLeft, ArrowRight } from 'lucide-react';

// RadioButton component defined outside to avoid re-creation on each render
const RadioButton = ({ selected, onClick, label }) => (
  <button
    onClick={onClick}
    className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all font-medium ${
      selected 
        ? 'border-[#00acc1] bg-[#00acc1] text-white' 
        : 'border-gray-300 bg-white text-gray-600 hover:border-gray-400'
    }`}
  >
    {label}
  </button>
);

const QuestionPage = ({ 
  questions,
  questionIndex, 
  onBack, 
  onNext, 
  onFinish, 
  onClose,
  answers,
  setAnswers,
  timeRemaining,
  setTimeRemaining,
  onTimeUp
}) => {
  const question = questions[questionIndex];
  const totalQuestions = questions.length;
  const isLastQuestion = questionIndex === totalQuestions - 1;
  const isFirstQuestion = questionIndex === 0;
  
  const currentAnswer = answers[questionIndex] || { mostEffective: null, leastEffective: null };
  
  const canProceed = currentAnswer.mostEffective !== null && currentAnswer.leastEffective !== null;

  // Normalize options to always be an array with labels
  const normalizedOptions = useMemo(() => {
    if (!question || !question.options) return [];
    
    // If options is an array (new format)
    if (Array.isArray(question.options)) {
      const labels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
      return question.options.map((opt, index) => ({
        label: labels[index] || String(index + 1),
        value: opt
      }));
    }
    
    // If options is an object (old format like {A: "...", B: "..."})
    return Object.entries(question.options).map(([key, value]) => ({
      label: key,
      value: value
    }));
  }, [question]);

  const optionLabels = normalizedOptions.map(opt => opt.label);

  // Format time as MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [setTimeRemaining, onTimeUp]);

  const handleSelection = (type, value) => {
    const newAnswer = { ...currentAnswer };
    
    // If selecting the same value for different type, swap them
    if (type === 'mostEffective') {
      if (newAnswer.leastEffective === value) {
        newAnswer.leastEffective = null;
      }
      newAnswer.mostEffective = value;
    } else {
      if (newAnswer.mostEffective === value) {
        newAnswer.mostEffective = null;
      }
      newAnswer.leastEffective = value;
    }
    
    setAnswers({
      ...answers,
      [questionIndex]: newAnswer
    });
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5]">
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
      
      {/* Top teal line */}
      <div className="h-1 bg-[#00acc1]"></div>
      
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-800">
            Situational Judgement Test 1
          </h1>
          
          {/* Timer */}
          <div className="flex items-center gap-2 text-gray-500">
            <Clock className="w-5 h-5" strokeWidth={1.5} />
            <span className="font-medium text-lg">
              {formatTime(timeRemaining)}
            </span>
          </div>
          
          {/* Question counter and Close */}
          <div className="flex items-center gap-4">
            <span className="text-gray-600">
              Question <span className="font-semibold">{questionIndex + 1}</span> of {totalQuestions}
            </span>
            <button
              onClick={onClose}
              className="px-4 py-2 border-2 border-[#00acc1] text-[#00acc1] font-medium rounded hover:bg-[#e0f7fa] transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex gap-6">
          {/* Left Column - Scenario and Options */}
          <div className="flex-1">
            {/* Scenario */}
            <div className="bg-white rounded-lg p-6 mb-6 shadow-sm">
              <p className="text-gray-700 leading-relaxed">
                {question.scenario}
              </p>
            </div>

            {/* Answer Options Grid */}
            <div className="grid grid-cols-2 gap-4">
              {normalizedOptions.map((option) => (
                <div
                  key={option.label}
                  className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm"
                >
                  <div className="px-4 py-2 border-b border-gray-100">
                    <span className="text-[#00acc1] font-semibold">{option.label}</span>
                  </div>
                  <div className="p-4">
                    <p className="text-gray-700 text-sm leading-relaxed">
                      {option.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column - Selection Panel */}
          <div className="w-80">
            {/* Instructions */}
            <div className="bg-[#e3f2fd] border border-[#bbdefb] rounded p-4 mb-6">
              <div className="flex gap-3">
                <div className="w-5 h-5 rounded-full bg-[#2196f3] flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-white text-xs font-bold">i</span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Choose one <strong>most effective</strong> and one <strong>least effective</strong> action to take in response to the situation. Please make sure you&apos;ve selected one of each before moving on.
                </p>
              </div>
            </div>

            {/* Most Effective Selection */}
            <div className="mb-6">
              <h3 className="font-medium text-gray-700 mb-3">Most effective</h3>
              <div className="flex gap-2 flex-wrap">
                {optionLabels.map((label) => (
                  <RadioButton
                    key={`most-${label}`}
                    selected={currentAnswer.mostEffective === label}
                    onClick={() => handleSelection('mostEffective', label)}
                    label={label}
                  />
                ))}
              </div>
            </div>

            {/* Least Effective Selection */}
            <div className="mb-8">
              <h3 className="font-medium text-gray-700 mb-3">Least effective</h3>
              <div className="flex gap-2 flex-wrap">
                {optionLabels.map((label) => (
                  <RadioButton
                    key={`least-${label}`}
                    selected={currentAnswer.leastEffective === label}
                    onClick={() => handleSelection('leastEffective', label)}
                    label={label}
                  />
                ))}
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex gap-3 justify-end">
              {!isFirstQuestion && (
                <button
                  onClick={onBack}
                  className="flex items-center gap-2 px-5 py-2.5 border-2 border-[#00acc1] text-[#00acc1] font-medium rounded hover:bg-[#e0f7fa] transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
              )}
              
              {isLastQuestion ? (
                <button
                  onClick={onFinish}
                  disabled={!canProceed}
                  className={`px-6 py-2.5 font-medium rounded transition-colors ${
                    canProceed
                      ? 'bg-[#00acc1] text-white hover:bg-[#0097a7]'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  Finish
                </button>
              ) : (
                <button
                  onClick={onNext}
                  disabled={!canProceed}
                  className={`flex items-center gap-2 px-5 py-2.5 font-medium rounded transition-colors ${
                    canProceed
                      ? 'bg-[#00acc1] text-white hover:bg-[#0097a7]'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  Next
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionPage;
