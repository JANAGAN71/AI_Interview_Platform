import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import {
  Bot,
  Send,
  MicOff,
  PhoneMissed,
  CheckCircle2,
  AlertCircle,
  Menu,
  Info,
  X
} from 'lucide-react';

const getFriendlyTypeName = (type) => {
  const t = type?.toLowerCase() || '';
  if (t === 'technical') return 'Technical Coding';
  if (t === 'system_design') return 'System Design';
  if (t === 'behavioral') return 'Behavioral (STAR)';
  if (t === 'hr_culture') return 'HR / Culture Fit';
  return type || 'Interview';
};

const renderInlineMarkdown = (text, isAi) => {
  if (!text) return null;

  // Split by bold (**text**) and inline code (`code`)
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);

  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={index} className={`font-bold ${isAi ? 'text-gray-900' : 'text-white font-extrabold'}`}>
          {part.slice(2, -2)}
        </strong>
      );
    } else if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={index}
          className={`px-1.5 py-0.5 mx-0.5 rounded font-mono text-xs border ${
            isAi
              ? 'bg-gray-100 text-red-600 border-gray-200'
              : 'bg-black/20 text-teal-200 border-white/10'
          }`}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
};

const renderFormattedMessage = (text, isAi) => {
  if (!text) return null;

  // Split by code blocks (```language ... ```)
  const parts = text.split(/(```[\s\S]*?```)/g);

  return parts.map((part, index) => {
    if (part.startsWith('```') && part.endsWith('```')) {
      const content = part.slice(3, -3).trim();
      const newlineIndex = content.indexOf('\n');
      let language = '';
      let code = content;
      if (newlineIndex !== -1) {
        const langCandidate = content.substring(0, newlineIndex).trim();
        if (langCandidate.length < 15 && !langCandidate.includes(' ')) {
          language = langCandidate;
          code = content.substring(newlineIndex + 1);
        }
      }

      return (
        <div
          key={index}
          className="my-3 rounded-xl overflow-hidden border border-gray-700 bg-[#1E1E1E] text-gray-100 font-mono text-xs shadow-md"
        >
          <div className="bg-[#2D2D2D] px-4 py-2 text-[10px] text-gray-400 font-sans border-b border-gray-800 flex justify-between items-center select-none">
            <span>{language.toUpperCase() || 'CODE'}</span>
            <button
              onClick={() => navigator.clipboard.writeText(code)}
              className="hover:text-white transition-colors cursor-pointer font-medium px-2 py-0.5 rounded hover:bg-white/10"
            >
              Copy
            </button>
          </div>
          <pre className="p-4 overflow-x-auto whitespace-pre scrolling-touch">
            <code>{code}</code>
          </pre>
        </div>
      );
    } else {
      // Split inline text by lines to preserve multi-paragraph layouts nicely
      const lines = part.split('\n');
      return lines.map((line, lineIdx) => (
        <React.Fragment key={`${index}-${lineIdx}`}>
          {renderInlineMarkdown(line, isAi)}
          {lineIdx < lines.length - 1 && <br />}
        </React.Fragment>
      ));
    }
  });
};

const InterviewRoom = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // States
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [sessionData, setSessionData] = useState({
    type: 'technical',
    role: 'Frontend Engineer',
    difficulty: 'Medium',
    questionCount: 8
  });
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [currentQuestionText, setCurrentQuestionText] = useState("Let's begin by introducing yourself.");
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState({ name: 'User' });
  const [interviewData, setInterviewData] = useState([]);

  // Prevent leaving
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (!isComplete) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isComplete]);

  // Load User & Session Data
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }

    const localUser = localStorage.getItem('user');
    if (localUser) {
      try { setUser(JSON.parse(localUser)); } catch (e) { console.error(e); }
    }

    const fetchSessionAndQuestions = async () => {
      let currentSessionData = null;
      try {
        const response = await axios.get(`http://localhost:3000/api/sessions/${sessionId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        currentSessionData = {
          ...response.data,
          role: response.data.jobRole || response.data.role || 'Unknown Role',
          type: response.data.interviewType || response.data.type || 'Technical',
          difficulty: response.data.difficulty || 'Medium',
          questionCount: response.data.questionCount || 5
        };
        setSessionData(currentSessionData);
      } catch (err) {
        console.error('Failed to load session, using fallback data:', err);
        currentSessionData = { type: 'Technical', role: 'Frontend Engineer', difficulty: 'Medium', questionCount: 5 };
        setSessionData(currentSessionData);
      }

      try {
        const res = await axios.post('http://localhost:3000/api/questions/generate', {
          role: currentSessionData.role,
          difficulty: currentSessionData.difficulty,
          topic: currentSessionData.type || 'Technical',
          company: currentSessionData.company || ''
        }, { headers: { Authorization: `Bearer ${token}` } });

        const generatedQs = res.data.data.slice(0, currentSessionData.questionCount || 5);
        setQuestions(generatedQs);

        if (generatedQs.length > 0) {
          setCurrentQuestionText(generatedQs[0].text);
          setMessages([
            {
              id: Date.now().toString(),
              role: 'ai',
              text: `Hello! I'm Cruise, your AI interviewer today. We'll be doing a ${getFriendlyTypeName(currentSessionData.type)} interview for the ${currentSessionData.role} position. I'll ask you ${generatedQs.length} questions. Take your time with each answer.\n\nLet's begin! 🎯\n\nHere is your first question:\n${generatedQs[0].text}`,
              timestamp: new Date().toISOString()
            }
          ]);
        }
      } catch (err) {
        console.error('Failed to generate questions:', err);
        setMessages([
          {
            id: Date.now().toString(),
            role: 'ai',
            text: `Hello! I'm Cruise, your AI interviewer today. I'm having trouble fetching your questions right now, but we'll be doing a ${getFriendlyTypeName(currentSessionData.type)} interview for the ${currentSessionData.role} position.`,
            timestamp: new Date().toISOString()
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    const tokenFromStorage = localStorage.getItem('token');
    if (tokenFromStorage) {
      fetchSessionAndQuestions();
    }
  }, [sessionId, navigate]);

  // Timer
  useEffect(() => {
    if (isComplete || loading) return;
    const timer = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isComplete, loading]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Textarea auto-resize
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [inputText]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const getTimerColor = (seconds) => {
    if (seconds > 1800) return 'text-red-500'; // 30 min
    if (seconds > 1200) return 'text-orange-500'; // 20 min
    return 'text-gray-800';
  };

  const getInitials = (name) => {
    return name ? name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U';
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || isTyping) return;

    const newMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputText.trim(),
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, newMessage]);
    setInputText('');
    setIsTyping(true);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        'http://localhost:3000/api/interview/evaluate',
        {
          role: sessionData.role || 'Frontend Engineer',
          experience: 'Mid-level',
          difficulty: sessionData.difficulty || 'Medium',
          question: currentQuestionText,
          candidateAnswer: newMessage.text
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const evaluation = response.data.data;

      const newInterviewData = [...interviewData, {
        question: currentQuestionText,
        candidateAnswer: newMessage.text,
        evaluation: evaluation
      }];
      setInterviewData(newInterviewData);

      const nextQNum = currentQuestion + 1;
      const isDone = nextQNum > questions.length;

      let replyText = "Thank you for your answer.";
      if (!isDone && questions[nextQNum - 1]) {
        replyText += `\n\nNext Question:\n${questions[nextQNum - 1].text}`;
      } else if (isDone) {
        replyText += `\n\nThat concludes our interview! Great job. Generating your report now...`;
      }

      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'ai',
        text: replyText,
        timestamp: new Date().toISOString()
      }]);

      if (!isDone) {
        setCurrentQuestion(nextQNum);
        setCurrentQuestionText(questions[nextQNum - 1].text);
      } else {
        setIsComplete(true);
        try {
          const reportRes = await axios.post(
            'http://localhost:3000/api/interview/report',
            {
              role: sessionData.role || 'Frontend Engineer',
              experience: 'Mid-level',
              interviewType: sessionData.type || 'technical',
              company: sessionData.company || '',
              interviewData: newInterviewData
            },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          setTimeout(() => {
            navigate(`/feedback/${sessionId}`, { state: { interviewData: newInterviewData, report: reportRes.data.data } });
          }, 3000);
        } catch (e) {
          console.error("Error generating report", e);
          setTimeout(() => {
            navigate(`/feedback/${sessionId}`, { state: { interviewData: newInterviewData } });
          }, 3000);
        }
      }

    } catch (err) {
      console.error("Error sending message:", err);

      let errorMessage = "I'm having trouble connecting to the network right now. Could you please repeat that?";
      if (err.response?.data?.details?.includes('429') || err.response?.data?.details?.includes('quota')) {
        errorMessage = "I'm sorry, but we've hit the Gemini API rate limit or quota. Please wait a moment and try sending your answer again.";
      }

      // Restore the user's input so they don't have to retype it
      setInputText(newMessage.text);

      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'ai',
        text: errorMessage,
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleEndInterview = async () => {
    setIsComplete(true);
    try {
      const token = localStorage.getItem('token');
      const reportRes = await axios.post(
        'http://localhost:3000/api/interview/report',
        {
          role: sessionData.role || 'Frontend Engineer',
          experience: 'Mid-level',
          interviewType: sessionData.type || 'technical',
          company: sessionData.company || '',
          interviewData: interviewData
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTimeout(() => {
        navigate(`/feedback/${sessionId}`, { state: { interviewData, report: reportRes.data.data } });
      }, 3000);
    } catch (e) {
      console.error("Error ending session", e);
      setTimeout(() => {
        navigate(`/feedback/${sessionId}`, { state: { interviewData } });
      }, 3000);
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-[#F8F7F4] font-sans">
        <div className="w-12 h-12 border-4 border-[#0F6E56] border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-600 font-semibold animate-pulse">Preparing your interview room...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen max-h-screen bg-[#F8F7F4] font-sans overflow-hidden relative">

      {/* COMPLETION OVERLAY */}
      {isComplete && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in duration-500">
          <div className="bg-white rounded-2xl shadow-xl p-10 text-center max-w-md w-full border border-gray-100 animate-in zoom-in-95 duration-500">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Interview Complete! 🎉</h2>
            <p className="text-gray-500 mb-8">Great job! Your feedback report is being generated...</p>
            <div className="flex justify-center">
              <div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE BACKDROP */}
      {showSidebar && (
        <div
          onClick={() => setShowSidebar(false)}
          className="fixed inset-0 bg-black/40 z-30 lg:hidden animate-in fade-in duration-300"
        />
      )}

      {/* LEFT PANEL */}
      <aside
        className={`fixed lg:relative inset-y-0 left-0 w-80 lg:w-[35%] lg:min-w-[320px] lg:max-w-[400px] bg-white border-r border-gray-100 flex flex-col justify-between shadow-[2px_0_10px_rgba(0,0,0,0.02)] lg:shadow-none z-40 lg:z-10 transition-transform duration-300 ease-in-out h-full max-h-full overflow-hidden ${
          showSidebar ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top Section */}
        <div className="p-8 flex-1 overflow-y-auto relative">
          {/* Close button on mobile */}
          <button
            onClick={() => setShowSidebar(false)}
            className="lg:hidden absolute top-6 right-6 w-8 h-8 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-500 hover:text-gray-800 transition"
            title="Close panel"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="mb-8 pr-8 lg:pr-0">
            <h1 className="text-[#0F6E56] font-bold text-2xl tracking-tight">CruiseInterview</h1>
            <div className="mt-3 inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 capitalize">
              {getFriendlyTypeName(sessionData.type)} • {sessionData.difficulty}
            </div>
          </div>

          {/* Interviewer Card */}
          <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 mb-8">
            <div className="flex flex-col items-center">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-teal-400 to-[#0F6E56] flex items-center justify-center shadow-md">
                  <Bot className="w-10 h-10 text-white" />
                </div>
                <div className="absolute bottom-0 right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full">
                  <div className="w-full h-full bg-green-500 rounded-full animate-ping opacity-75"></div>
                </div>
              </div>
              <h2 className="text-lg font-bold text-gray-900 mt-4">Cruise</h2>
              <p className="text-sm text-gray-500">AI Interviewer</p>
              <div className="mt-2 flex items-center text-xs text-green-600 font-medium bg-green-50 px-3 py-1 rounded-full">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-2"></span>
                Interview in progress
              </div>
            </div>
          </div>

          {/* Progress Section */}
          <div className="mb-8">
            <div className="flex justify-between text-sm mb-2 font-medium">
              <span className="text-gray-700">Question {currentQuestion} of {sessionData.questionCount || 5}</span>
              <span className="text-teal-600">
                {sessionData.questionCount ? Math.round((currentQuestion / sessionData.questionCount) * 100) : 0}%
              </span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
              <div
                className="bg-[#0F6E56] h-2 rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${sessionData.questionCount ? (currentQuestion / sessionData.questionCount) * 100 : 0}%`
                }}
              ></div>
            </div>
          </div>

          {/* Current Question Box */}
          <div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Current Question</div>
            <div className="bg-[#E1F5EE] border-l-[3px] border-[#0F6E56] p-4 rounded-r-xl">
              <p className="text-sm text-[#0a4d3c] italic font-medium leading-relaxed whitespace-pre-wrap">
                "{currentQuestionText}"
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="p-8 border-t border-gray-100 bg-white shrink-0">
          <div className="text-center mb-6">
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Time Elapsed</div>
            <div className={`text-4xl font-light tracking-tight tabular-nums ${getTimerColor(timeElapsed)}`}>
              {formatTime(timeElapsed)}
            </div>
          </div>

          {showEndConfirm ? (
            <div className="bg-red-50 rounded-xl p-4 border border-red-100 animate-in fade-in slide-in-from-bottom-2 duration-200">
              <div className="flex items-start mb-3">
                <AlertCircle className="w-5 h-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800 font-medium">Are you sure? Your progress will be saved and feedback generated.</p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowEndConfirm(false)}
                  className="flex-1 bg-white border border-gray-200 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
                >
                  Continue
                </button>
                <button
                  onClick={handleEndInterview}
                  className="flex-1 bg-red-500 text-white py-2 rounded-lg text-sm font-medium hover:bg-red-600 transition"
                >
                  End & Get Feedback
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowEndConfirm(true)}
              className="w-full border border-red-300 text-red-500 py-2.5 rounded-xl font-medium hover:bg-red-50 transition-colors cursor-pointer"
            >
              End Interview
            </button>
          )}
        </div>
      </aside>

      {/* RIGHT PANEL - CHAT AREA */}
      <main className="flex-1 flex flex-col h-full max-h-full bg-[#F8F7F4] overflow-hidden">

        {/* Top Bar */}
        <header className="bg-white border-b border-gray-100 px-6 md:px-8 py-4 flex justify-between items-center shadow-sm z-10 shrink-0">
          <div className="flex items-center space-x-3 truncate">
            {/* Mobile menu toggle */}
            <button
              onClick={() => setShowSidebar(true)}
              className="lg:hidden w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition flex-shrink-0 cursor-pointer"
              title="View info"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="truncate">
              <h2 className="font-semibold text-gray-800 truncate max-w-[200px] md:max-w-md">
                {getFriendlyTypeName(sessionData.type)} · {sessionData.role}
              </h2>
              <p className="text-xs text-gray-500 font-medium mt-0.5 capitalize">{sessionData.difficulty} Difficulty</p>
            </div>
          </div>
          <div className="flex items-center space-x-3 shrink-0">
            <button className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition cursor-pointer">
              <MicOff className="w-5 h-5" />
            </button>
            <button
              onClick={() => setShowEndConfirm(true)}
              className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-500 hover:bg-red-100 hover:text-red-600 transition cursor-pointer"
              title="End call"
            >
              <PhoneMissed className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-6 scroll-smooth">
          {messages.map((msg, index) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
            >

              {/* Sender Label */}
              <div className={`flex items-center mb-1.5 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                {msg.role === 'ai' ? (
                  <div className="w-6 h-6 rounded-full bg-teal-500 flex items-center justify-center mr-2 shadow-sm">
                    <Bot className="w-3.5 h-3.5 text-white" />
                  </div>
                ) : (
                  <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center ml-2 shadow-sm text-[10px] font-bold text-gray-600">
                    {getInitials(user?.name)}
                  </div>
                )}
                <span className="text-[11px] font-medium text-gray-400">
                  {msg.role === 'ai' ? 'Cruise · AI Interviewer' : 'You'}
                </span>
              </div>

              {/* Message Bubble */}
              <div
                className={`max-w-[85%] md:max-w-[75%] px-5 py-3.5 shadow-sm text-sm leading-relaxed ${
                  msg.role === 'ai'
                    ? 'bg-white border border-gray-100 text-gray-800 rounded-2xl rounded-tl-none'
                    : 'bg-[#0F6E56] text-white rounded-2xl rounded-tr-none'
                }`}
              >
                {renderFormattedMessage(msg.text, msg.role === 'ai')}
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex flex-col items-start animate-in fade-in duration-300">
              <div className="flex items-center mb-1.5">
                <div className="w-6 h-6 rounded-full bg-teal-500 flex items-center justify-center mr-2 shadow-sm">
                  <Bot className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-[11px] font-medium text-gray-400">Cruise is typing...</span>
              </div>
              <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-none px-5 py-4 shadow-sm w-fit">
                <div className="flex space-x-1.5 items-center justify-center h-2">
                  <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} className="h-4" />
        </div>

        {/* INPUT BAR */}
        <footer className="bg-white border-t border-gray-200 px-4 md:px-8 py-4 shrink-0">
          <div className="max-w-4xl mx-auto relative flex items-end">
            <textarea
              ref={textareaRef}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isTyping || isComplete}
              placeholder="Type your answer here... (Press Enter to send, Shift+Enter for new line)"
              className="w-full border border-gray-200 rounded-2xl pl-5 pr-14 py-3.5 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none bg-gray-50 focus:bg-white transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed text-sm text-gray-800"
              rows={1}
              style={{ minHeight: '52px', maxHeight: '120px' }}
            />

            <div className="absolute right-3 bottom-2 flex items-center">
              <button
                onClick={handleSendMessage}
                disabled={!inputText.trim() || isTyping || isComplete}
                className="w-9 h-9 rounded-full bg-[#0F6E56] hover:bg-[#085041] text-white flex items-center justify-center transition-colors shadow-sm disabled:opacity-50 disabled:bg-gray-300 disabled:cursor-not-allowed transform active:scale-95 cursor-pointer"
              >
                <Send className="w-4 h-4 ml-0.5" />
              </button>
            </div>

            <div className="absolute -top-6 right-2 text-[10px] font-medium text-gray-400 select-none">
              {inputText.length} chars
            </div>
          </div>
        </footer>

      </main>
    </div>
  );
};

export default InterviewRoom;
