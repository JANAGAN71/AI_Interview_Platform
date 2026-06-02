import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AuthPage from './pages/AuthPage';

import Dashboard from './pages/Dashboard';
import InterviewSetup from './pages/InterviewSetup';
import InterviewRoom from './pages/InterviewRoom';
import Feedback from './pages/Feedback';
import Analytics from './pages/Analytics';
import ResumeUpload from './pages/ResumeUpload';
import Settings from './pages/Settings';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<AuthPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/setup" element={<InterviewSetup />} />
        <Route path="/interview/:sessionId" element={<InterviewRoom />} />
        <Route path="/feedback/:sessionId" element={<Feedback />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/resume" element={<ResumeUpload />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Router>
  );
}

export default App;
