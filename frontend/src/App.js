import React, { useState, useCallback } from 'react';
import './App.css';
import LandingPage from './components/LandingPage';
import QuestionPage from './components/QuestionPage';
import FinishPage from './components/FinishPage';
import { testData } from './data/mockData';

function App() {
  const [currentView, setCurrentView] = useState('landing'); // 'landing', 'question', 'finish'
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isTimed, setIsTimed] = useState(true);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(testData.timeInMinutes * 60);
  const [startTime, setStartTime] = useState(null);

  const handleStartTest = (timed) => {
    setIsTimed(timed);
    setCurrentView('question');
    setCurrentQuestionIndex(0);
    setAnswers({});
    setTimeRemaining(testData.timeInMinutes * 60);
    setStartTime(Date.now());
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < testData.totalQuestions - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handleFinish = useCallback(() => {
    setCurrentView('finish');
  }, []);

  const handleClose = () => {
    if (window.confirm('Are you sure you want to close the test? Your progress will be lost.')) {
      setCurrentView('landing');
      setCurrentQuestionIndex(0);
      setAnswers({});
    }
  };

  const handleRestart = () => {
    setCurrentView('landing');
    setCurrentQuestionIndex(0);
    setAnswers({});
    setTimeRemaining(testData.timeInMinutes * 60);
  };

  const getTimeUsed = () => {
    if (!startTime) return 0;
    return Math.floor((Date.now() - startTime) / 1000);
  };

  return (
    <div className="App">
      {currentView === 'landing' && (
        <LandingPage onStartTest={handleStartTest} />
      )}
      
      {currentView === 'question' && (
        <QuestionPage
          questionIndex={currentQuestionIndex}
          onBack={handleBack}
          onNext={handleNext}
          onFinish={handleFinish}
          onClose={handleClose}
          isTimed={isTimed}
          answers={answers}
          setAnswers={setAnswers}
          timeRemaining={timeRemaining}
          setTimeRemaining={setTimeRemaining}
        />
      )}
      
      {currentView === 'finish' && (
        <FinishPage
          answers={answers}
          onRestart={handleRestart}
          timeUsed={getTimeUsed()}
          isTimed={isTimed}
        />
      )}
    </div>
  );
}

export default App;
