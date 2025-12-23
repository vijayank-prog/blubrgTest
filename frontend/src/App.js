import React, { useState, useCallback, useEffect, useRef } from 'react';
import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import RegistrationForm from './components/RegistrationForm';
import QuestionPage from './components/QuestionPage';
import FinishPage from './components/FinishPage';
import AdminApp from './components/admin/AdminApp';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

function TestFlow() {
  const [currentView, setCurrentView] = useState('registration'); // 'registration', 'test', 'finish'
  const [candidate, setCandidate] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(10 * 60); // 10 minutes
  const [questions, setQuestions] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const hasSubmittedRef = useRef(false);
  const tabSwitchTimeoutRef = useRef(null);
  const candidateRef = useRef(null);
  const answersRef = useRef({});

  // Keep refs in sync with state
  useEffect(() => {
    candidateRef.current = candidate;
  }, [candidate]);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  // Auto submit function using refs to avoid stale closures
  const doAutoSubmit = useCallback(async () => {
    if (hasSubmittedRef.current || !candidateRef.current) return;
    hasSubmittedRef.current = true;
    setIsSubmitting(true);

    try {
      await fetch(`${BACKEND_URL}/api/test/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidate_id: candidateRef.current.id,
          answers: answersRef.current,
          auto_submitted: true
        })
      });
    } catch (err) {
      console.error('Auto-submit failed:', err);
    }

    setCurrentView('finish');
    setIsSubmitting(false);
  }, []);

  // Fetch questions from backend
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/questions`);
        if (response.ok) {
          const data = await response.json();
          setQuestions(data);
        }
      } catch (err) {
        console.error('Failed to fetch questions:', err);
      }
    };
    fetchQuestions();
  }, []);

  // Tab visibility change detection - auto-submit after 5 seconds
  useEffect(() => {
    if (currentView !== 'test' || hasSubmittedRef.current) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        // User switched tabs - start 5 second countdown
        tabSwitchTimeoutRef.current = setTimeout(() => {
          if (!hasSubmittedRef.current) {
            doAutoSubmit();
          }
        }, 5000);
      } else {
        // User came back - clear the timeout
        if (tabSwitchTimeoutRef.current) {
          clearTimeout(tabSwitchTimeoutRef.current);
          tabSwitchTimeoutRef.current = null;
        }
      }
    };

    const handleBlur = () => {
      // Window lost focus
      tabSwitchTimeoutRef.current = setTimeout(() => {
        if (!hasSubmittedRef.current) {
          doAutoSubmit();
        }
      }, 5000);
    };

    const handleFocus = () => {
      // Window regained focus
      if (tabSwitchTimeoutRef.current) {
        clearTimeout(tabSwitchTimeoutRef.current);
        tabSwitchTimeoutRef.current = null;
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      if (tabSwitchTimeoutRef.current) {
        clearTimeout(tabSwitchTimeoutRef.current);
      }
    };
  }, [currentView, doAutoSubmit]);

  const handleStart = async (candidateData) => {
    setCandidate(candidateData);
    candidateRef.current = candidateData;
    
    // Record test start time
    try {
      await fetch(`${BACKEND_URL}/api/test/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidate_id: candidateData.id })
      });
    } catch (err) {
      console.error('Failed to record start time:', err);
    }

    setCurrentView('test');
    setCurrentQuestionIndex(0);
    setAnswers({});
    answersRef.current = {};
    setTimeRemaining(10 * 60);
    hasSubmittedRef.current = false;
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handleFinish = useCallback(async () => {
    if (hasSubmittedRef.current || !candidateRef.current) return;
    hasSubmittedRef.current = true;

    try {
      await fetch(`${BACKEND_URL}/api/test/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidate_id: candidateRef.current.id,
          answers: answersRef.current,
          auto_submitted: false
        })
      });
    } catch (err) {
      console.error('Submit failed:', err);
    }

    setCurrentView('finish');
  }, []);

  const handleRestart = () => {
    setCurrentView('registration');
    setCandidate(null);
    candidateRef.current = null;
    setCurrentQuestionIndex(0);
    setAnswers({});
    answersRef.current = {};
    setTimeRemaining(10 * 60);
    hasSubmittedRef.current = false;
  };

  const handleSetAnswers = (newAnswers) => {
    setAnswers(newAnswers);
    answersRef.current = newAnswers;
  };

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="App">
      {currentView === 'registration' && (
        <RegistrationForm onStart={handleStart} />
      )}
      
      {currentView === 'test' && (
        <QuestionPage
          questions={questions}
          questionIndex={currentQuestionIndex}
          onBack={handleBack}
          onNext={handleNext}
          onFinish={handleFinish}
          onClose={doAutoSubmit}
          answers={answers}
          setAnswers={handleSetAnswers}
          timeRemaining={timeRemaining}
          setTimeRemaining={setTimeRemaining}
          onTimeUp={doAutoSubmit}
        />
      )}
      
      {currentView === 'finish' && (
        <FinishPage
          answers={answers}
          onRestart={handleRestart}
          questions={questions}
          autoSubmitted={hasSubmittedRef.current && isSubmitting}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TestFlow />} />
        <Route path="/admin/*" element={<AdminApp />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
