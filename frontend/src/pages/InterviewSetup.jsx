import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import {
  Home,
  Mic,
  FileText,
  BarChart2,
  Settings,
  LogOut,
  Monitor,
  Server,
  Users,
  Briefcase,
  Check,
  ChevronRight,
  ChevronLeft,
  Loader2
} from 'lucide-react';

const InterviewSetup = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Sidebar user state
  const [user, setUser] = useState({ name: '', email: '' });

  // Wizard state
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedType, setSelectedType] = useState('');
  const [role, setRole] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [questionCount, setQuestionCount] = useState(8);
  const [useResume, setUseResume] = useState(false);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [resumes, setResumes] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Load user data on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }
    const localUser = localStorage.getItem('user');
    if (localUser) {
      try {
        setUser(JSON.parse(localUser));
      } catch (e) {
        console.error(e);
      }
    }

    // Mock load resumes
    setResumes([
      { id: '1', name: 'Frontend_Resume_2026.pdf' },
      { id: '2', name: 'Fullstack_General.pdf' }
    ]);

    // Auto-fill and jump to step 3 if resume is passed
    if (location.state?.resumeId) {
      setUseResume(true);
      setSelectedResumeId(location.state.resumeId);
      setSelectedType('technical');
      setRole(location.state.role || 'Software Engineer');
      setExperienceLevel('Mid-level');
      setDifficulty('Medium');
      setCurrentStep(3);
    }
  }, [navigate, location.state]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const interviewTypes = [
    {
      id: 'technical',
      title: 'Technical Coding',
      description: 'DSA, problem solving, code walkthrough',
      icon: <Monitor className="w-6 h-6 text-blue-600" />,
      color: 'bg-blue-100',
    },
    {
      id: 'system_design',
      title: 'System Design',
      description: 'Architecture, scalability, design patterns',
      icon: <Server className="w-6 h-6 text-purple-600" />,
      color: 'bg-purple-100',
    },
    {
      id: 'behavioral',
      title: 'Behavioral (STAR)',
      description: 'Situational, leadership, teamwork questions',
      icon: <Users className="w-6 h-6 text-orange-600" />,
      color: 'bg-orange-100',
    },
    {
      id: 'hr_culture',
      title: 'HR / Culture Fit',
      description: 'Values, motivation, career goals',
      icon: <Briefcase className="w-6 h-6 text-green-600" />,
      color: 'bg-green-100',
    }
  ];

  const handleStartInterview = async () => {
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const payload = {
        type: selectedType,
        role,
        experienceLevel,
        difficulty,
        questionCount,
        useResume,
        resumeId: useResume ? selectedResumeId : null
      };

      // Call backend to create session
      const response = await axios.post(
        'http://localhost:3000/api/interview/create',
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Assume the backend returns the created session ID
      const sessionId = response.data.sessionId || response.data._id || 'mock-session-id';

      // Navigate to the interview page
      navigate(`/interview/${sessionId}`);
    } catch (err) {
      console.error('Error starting interview:', err);
      // For demo purposes, navigate anyway if API fails, or show error. Let's just show error.
      setError(err.response?.data?.message || 'Failed to start interview. Please try again later.');
      // navigate('/interview/mock-session'); // Remove this in real production if strict
    } finally {
      setLoading(false);
    }
  };

  const isStep1Valid = selectedType !== '';
  const isStep2Valid = role.trim() !== '' && experienceLevel !== '' && difficulty !== '';

  const renderStepIndicator = () => {
    const steps = [
      { num: 1, label: 'Interview Type' },
      { num: 2, label: 'Configure' },
      { num: 3, label: 'Confirm & Start' }
    ];

    return (
      <div className="flex items-center justify-center mb-8">
        {steps.map((step, index) => {
          const isActive = currentStep === step.num;
          const isCompleted = currentStep > step.num;

          return (
            <React.Fragment key={step.num}>
              {/* Step Circle */}
              <div className="flex flex-col items-center relative">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-colors duration-300 z-10 ${isActive ? 'bg-[#0F6E56] text-white' :
                    isCompleted ? 'bg-[#0F6E56] text-white' :
                      'bg-gray-200 text-gray-500'
                    }`}
                >
                  {isCompleted ? <Check className="w-5 h-5" /> : step.num}
                </div>
                <span className={`absolute top-12 text-xs font-medium whitespace-nowrap ${isActive || isCompleted ? 'text-gray-900' : 'text-gray-400'
                  }`}>
                  {step.label}
                </span>
              </div>

              {/* Connecting Line */}
              {index < steps.length - 1 && (
                <div className={`w-24 h-1 mx-2 mt-[-20px] transition-colors duration-300 ${isCompleted ? 'bg-[#0F6E56]' : 'bg-gray-200'
                  }`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  const renderStep1 = () => (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-gray-800">What type of interview do you want to practice?</h2>
        <p className="text-gray-500 mt-2">Choose one to get started</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {interviewTypes.map((type) => {
          const isSelected = selectedType === type.id;
          return (
            <div
              key={type.id}
              onClick={() => setSelectedType(type.id)}
              className={`p-5 rounded-xl cursor-pointer transition-all duration-200 hover:scale-[1.02] border ${isSelected
                ? 'border-2 border-teal-500 bg-teal-50 shadow-sm'
                : 'border border-gray-200 bg-white hover:shadow-md'
                }`}
            >
              <div className={`w-12 h-12 rounded-full ${type.color} flex items-center justify-center mb-4`}>
                {type.icon}
              </div>
              <h3 className="font-semibold text-gray-800 mb-1">{type.title}</h3>
              <p className="text-sm text-gray-500">{type.description}</p>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-100">
        <button
          disabled={!isStep1Valid}
          onClick={() => setCurrentStep(2)}
          className="bg-[#0F6E56] text-white px-8 py-2.5 rounded-xl font-medium hover:bg-[#085041] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          Next <ChevronRight className="w-5 h-5 ml-1" />
        </button>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-gray-800">Configure your interview</h2>
        <p className="text-gray-500 mt-2">Customize the experience to match your target role</p>
      </div>

      <div className="space-y-6 mb-8">
        {/* Role */}
        <div>
          <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-2">
            Job Role / Domain
          </label>
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Frontend Engineer, Data Scientist"
            className="border border-gray-200 rounded-lg px-4 py-3 w-full focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
          />
        </div>

        {/* Experience Level */}
        <div>
          <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-2">
            Experience Level
          </label>
          <div className="grid grid-cols-3 gap-3">
            {['Fresher', 'Mid-level', 'Senior'].map((level) => (
              <button
                key={level}
                onClick={() => setExperienceLevel(level)}
                className={`py-3 rounded-lg font-medium transition-all ${experienceLevel === level
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty */}
        <div>
          <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-2">
            Difficulty
          </label>
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'Easy', color: 'bg-blue-500' },
              { id: 'Medium', color: 'bg-orange-500' },
              { id: 'Hard', color: 'bg-red-500' }
            ].map((diff) => (
              <button
                key={diff.id}
                onClick={() => setDifficulty(diff.id)}
                className={`py-3 rounded-lg font-medium transition-all ${difficulty === diff.id
                  ? `${diff.color} text-white shadow-sm`
                  : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
              >
                {diff.id}
              </button>
            ))}
          </div>
        </div>

        {/* Number of Questions */}
        <div>
          <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-2">
            Number of Questions
          </label>
          <div className="flex space-x-3">
            {[5, 8, 10].map((num) => (
              <button
                key={num}
                onClick={() => setQuestionCount(num)}
                className={`px-6 py-2 rounded-full font-medium transition-all ${questionCount === num
                  ? 'bg-gray-800 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        {/* Use Resume */}
        <div className="pt-2">
          <label className="flex items-center cursor-pointer">
            <div className="relative">
              <input
                type="checkbox"
                className="sr-only"
                checked={useResume}
                onChange={() => setUseResume(!useResume)}
              />
              <div className={`block w-12 h-6 rounded-full transition-colors ${useResume ? 'bg-[#0F6E56]' : 'bg-gray-300'}`}></div>
              <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${useResume ? 'transform translate-x-6' : ''}`}></div>
            </div>
            <div className="ml-3 font-medium text-gray-700">Tailor questions to my resume</div>
          </label>

          {useResume && (
            <div className="mt-4 animate-in fade-in slide-in-from-top-2 duration-200">
              <select
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="border border-gray-200 rounded-lg px-4 py-3 w-full focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
              >
                <option value="" disabled>Select a resume...</option>
                {resumes.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-between pt-4 border-t border-gray-100">
        <button
          onClick={() => setCurrentStep(1)}
          className="border border-gray-200 text-gray-600 px-6 py-2.5 rounded-xl hover:bg-gray-50 transition-colors flex items-center font-medium"
        >
          <ChevronLeft className="w-5 h-5 mr-1" /> Back
        </button>
        <button
          disabled={!isStep2Valid}
          onClick={() => setCurrentStep(3)}
          className="bg-[#0F6E56] text-white px-8 py-2.5 rounded-xl font-medium hover:bg-[#085041] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          Next <ChevronRight className="w-5 h-5 ml-1" />
        </button>
      </div>
    </div>
  );

  const renderStep3 = () => {
    const selectedTypeInfo = interviewTypes.find(t => t.id === selectedType);
    const resumeInfo = resumes.find(r => r.id === selectedResumeId);

    return (
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold text-gray-800">Ready to begin?</h2>
          <p className="text-gray-500 mt-2">Review your interview settings before we start</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6 text-sm border border-red-100">
            {error}
          </div>
        )}

        <div className="bg-gray-50 rounded-xl p-6 mb-8 border border-gray-100">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
            <div>
              <dt className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Interview Type</dt>
              <dd className="font-medium text-gray-900">{selectedTypeInfo?.title}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Role</dt>
              <dd className="font-medium text-gray-900">{role}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Experience</dt>
              <dd className="font-medium text-gray-900">{experienceLevel}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Difficulty</dt>
              <dd className="font-medium text-gray-900">{difficulty}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Questions</dt>
              <dd className="font-medium text-gray-900">{questionCount}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Resume</dt>
              <dd className="font-medium text-gray-900">
                {useResume && resumeInfo ? resumeInfo.name : 'Not using'}
              </dd>
            </div>
          </dl>
        </div>

        <div className="space-y-4">
          <button
            onClick={handleStartInterview}
            disabled={loading}
            className="bg-[#0F6E56] text-white w-full py-4 rounded-xl text-lg font-semibold hover:bg-[#085041] transition-all duration-200 hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {loading ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin mr-2" />
                Starting Interview...
              </>
            ) : (
              'Start Interview'
            )}
          </button>

          <div className="flex justify-between items-center">
            <button
              onClick={() => setCurrentStep(2)}
              disabled={loading}
              className="text-gray-500 hover:text-gray-800 transition-colors text-sm font-medium"
            >
              ← Back to edit
            </button>
            <p className="text-sm text-gray-400">You can end the interview anytime.</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-[#F8F7F4] font-sans">

      {/* LEFT SIDEBAR (Copied from Dashboard) */}
      <aside className="w-[240px] bg-white border-r border-gray-100 fixed h-full flex flex-col justify-between z-10 shadow-sm">
        <div>
          <div className="p-6 pb-8">
            <h1 className="text-[#0F6E56] font-bold text-2xl tracking-tight">CruiseInterview</h1>
          </div>

          <nav className="px-4 space-y-1.5">
            <button onClick={() => navigate('/dashboard')} className="w-full flex items-center px-3 py-2.5 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-colors">
              <Home className="w-5 h-5 mr-3" />
              Dashboard
            </button>
            <div className="flex items-center px-3 py-2.5 bg-teal-50 text-teal-700 rounded-lg font-medium transition-colors">
              <Mic className="w-5 h-5 mr-3" />
              New Interview
            </div>
            <button onClick={() => navigate('/resume')} className="w-full flex items-center px-3 py-2.5 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-colors">
              <FileText className="w-5 h-5 mr-3" />
              Resume
            </button>
            <button onClick={() => navigate('/analytics')} className="w-full flex items-center px-3 py-2.5 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-colors">
              <BarChart2 className="w-5 h-5 mr-3" />
              Analytics
            </button>
            <button onClick={() => navigate('/settings')} className="w-full flex items-center px-3 py-2.5 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-colors">
              <Settings className="w-5 h-5 mr-3" />
              Settings
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 truncate">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-teal-500 to-teal-300 text-white flex items-center justify-center font-semibold text-sm flex-shrink-0 shadow-sm">
                {getInitials(user?.name)}
              </div>
              <div className="truncate">
                <p className="text-sm font-medium text-gray-900 truncate">{user?.name || 'User'}</p>
                <p className="text-xs text-gray-500 truncate">{user?.email || 'user@example.com'}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="text-gray-400 hover:text-red-500 transition-colors p-1.5 rounded-md hover:bg-red-50"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="ml-[240px] flex-1 overflow-y-auto p-8 flex items-center justify-center">
        <div className="w-full max-w-[680px] mt-[-5%]"> {/* Adjust margin to vertically center nicely */}

          {renderStepIndicator()}

          <div className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100 min-h-[400px]">
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
          </div>

        </div>
      </main>

    </div>
  );
};

export default InterviewSetup;
