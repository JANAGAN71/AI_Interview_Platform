import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    Home,
    Mic,
    FileText,
    BarChart2,
    Settings,
    LogOut,
    ChevronRight,
    Play,
    Upload,
    TrendingUp,
    Award,
    Calendar,
    Activity
} from 'lucide-react';

const Dashboard = () => {
    const navigate = useNavigate();

    const [user, setUser] = useState({ name: '', email: '' });
    const [sessions, setSessions] = useState([]);
    const [stats, setStats] = useState({
        totalSessions: 0,
        averageScore: 0,
        bestScore: 0,
        streak: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/');
            return;
        }

        // Try to get user from localStorage first for immediate display
        const localUser = localStorage.getItem('user');
        if (localUser) {
            try {
                setUser(JSON.parse(localUser));
            } catch (e) {
                console.error("Failed to parse user from local storage", e);
            }
        }

        const fetchData = async () => {
            try {
                const headers = { Authorization: `Bearer ${token}` };

                // Use Promise.allSettled to handle potential missing endpoints gracefully
                const [profileRes, sessionsRes, statsRes] = await Promise.allSettled([
                    axios.get('http://localhost:3000/api/users/profile', { headers }),
                    axios.get('http://localhost:3000/api/sessions', { headers }),
                    axios.get('http://localhost:3000/api/analytics/summary', { headers })
                ]);

                if (profileRes.status === 'fulfilled') {
                    setUser(profileRes.value.data);
                }

                if (sessionsRes.status === 'fulfilled') {
                    setSessions(sessionsRes.value.data);
                } else {
                    // Mock data fallback if endpoint doesn't exist yet
                    setSessions([
                        { _id: '1', role: 'Frontend Developer', difficulty: 'Medium', date: new Date(Date.now() - 86400000 * 2).toISOString(), score: 82 },
                        { _id: '2', role: 'React Engineer', difficulty: 'Hard', date: new Date(Date.now() - 86400000 * 5).toISOString(), score: 65 },
                        { _id: '3', role: 'JavaScript Basics', difficulty: 'Easy', date: new Date(Date.now() - 86400000 * 8).toISOString(), score: 95 },
                        { _id: '4', role: 'System Design', difficulty: 'Hard', date: new Date(Date.now() - 86400000 * 12).toISOString(), score: 45 }
                    ]);
                }

                if (statsRes.status === 'fulfilled') {
                    setStats(statsRes.value.data);
                } else {
                    // Mock stats fallback
                    setStats({
                        totalSessions: 12,
                        averageScore: 78,
                        bestScore: 95,
                        streak: 3
                    });
                }
            } catch (error) {
                console.error("Error fetching dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    const getInitials = (name) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;

        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const getScoreColor = (score) => {
        if (score > 75) return 'bg-green-100 text-green-700 border-green-200';
        if (score >= 50) return 'bg-yellow-100 text-yellow-700 border-yellow-200';
        return 'bg-red-100 text-red-700 border-red-200';
    };

    const getDifficultyColor = (diff) => {
        const d = diff?.toLowerCase() || '';
        if (d === 'easy') return 'bg-blue-100 text-blue-700';
        if (d === 'hard') return 'bg-red-100 text-red-700';
        return 'bg-orange-100 text-orange-700';
    };

    return (
        <div className="flex h-screen bg-[#F8F7F4] font-sans">

            {/* LEFT SIDEBAR */}
            <aside className="w-[240px] bg-white border-r border-gray-100 fixed h-full flex flex-col justify-between z-10 shadow-sm">
                <div>
                    {/* Logo */}
                    <div className="p-6 pb-8">
                        <h1 className="text-[#0F6E56] font-bold text-2xl tracking-tight">CruiseInterview</h1>
                    </div>

                    {/* Navigation Links */}
                    <nav className="px-4 space-y-1.5">
                        <a href="#" className="flex items-center px-3 py-2.5 bg-teal-50 text-teal-700 rounded-lg font-medium transition-colors">
                            <Home className="w-5 h-5 mr-3" />
                            Dashboard
                        </a>
                        <button onClick={() => navigate('/setup')} className="w-full flex items-center px-3 py-2.5 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-colors">
                            <Mic className="w-5 h-5 mr-3" />
                            New Interview
                        </button>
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

                {/* User Footer */}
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
            <main className="ml-[240px] flex-1 overflow-y-auto p-8">
                <div className="max-w-6xl mx-auto space-y-8">

                    {/* SECTION 1 - Header */}
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 delay-75">
                            <h2 className="text-2xl font-semibold text-gray-800">
                                Hello, {user?.name ? user.name.split(' ')[0] : 'there'} 👋
                            </h2>
                            <p className="text-gray-500 mt-1">Ready for today's practice interview?</p>
                        </div>
                        <button
                            onClick={() => navigate('/setup')}
                            className="bg-[#0F6E56] text-white px-6 py-2.5 rounded-xl font-medium hover:bg-[#085041] transition-colors shadow-sm hover:shadow-md active:scale-[0.98] animate-in fade-in duration-500"
                        >
                            Start New Interview
                        </button>
                    </div>

                    {/* SECTION 2 - Stats Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {loading ? (
                            Array(4).fill(0).map((_, i) => (
                                <div key={i} className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 animate-pulse">
                                    <div className="w-10 h-10 bg-gray-200 rounded-lg mb-4"></div>
                                    <div className="w-16 h-8 bg-gray-200 rounded mb-2"></div>
                                    <div className="w-24 h-4 bg-gray-200 rounded"></div>
                                </div>
                            ))
                        ) : (
                            <>
                                <div className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200 p-6 border border-gray-100 group animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
                                    <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                        <Activity className="w-5 h-5 text-[#0F6E56]" />
                                    </div>
                                    <div className="text-3xl font-bold text-gray-900">{stats.totalSessions}</div>
                                    <div className="text-sm text-gray-500 font-medium mt-1">Total Sessions</div>
                                </div>

                                <div className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200 p-6 border border-gray-100 group animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150">
                                    <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                        <BarChart2 className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <div className="text-3xl font-bold text-gray-900">{stats.averageScore}%</div>
                                    <div className="text-sm text-gray-500 font-medium mt-1">Average Score</div>
                                </div>

                                <div className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200 p-6 border border-gray-100 group animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
                                    <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                        <Award className="w-5 h-5 text-purple-600" />
                                    </div>
                                    <div className="text-3xl font-bold text-gray-900">{stats.bestScore}%</div>
                                    <div className="text-sm text-gray-500 font-medium mt-1">Best Score</div>
                                </div>

                                <div className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200 p-6 border border-gray-100 group animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300">
                                    <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                        <Calendar className="w-5 h-5 text-orange-600" />
                                    </div>
                                    <div className="text-3xl font-bold text-gray-900">{stats.streak}</div>
                                    <div className="text-sm text-gray-500 font-medium mt-1">Day Streak</div>
                                </div>
                            </>
                        )}
                    </div>

                    {/* SECTION 3 - Main Layout (Two columns) */}
                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

                        {/* LEFT COLUMN (60%) */}
                        <div className="lg:col-span-3 space-y-4 animate-in fade-in duration-500 delay-300">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-gray-900">Recent Interviews</h3>
                                <button className="text-sm text-[#0F6E56] font-medium hover:underline">View all</button>
                            </div>

                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                                {loading ? (
                                    <div className="p-6 space-y-4">
                                        {Array(3).fill(0).map((_, i) => (
                                            <div key={i} className="flex items-center justify-between animate-pulse">
                                                <div className="flex items-center space-x-4">
                                                    <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                                                    <div className="space-y-2">
                                                        <div className="w-32 h-4 bg-gray-200 rounded"></div>
                                                        <div className="w-20 h-3 bg-gray-200 rounded"></div>
                                                    </div>
                                                </div>
                                                <div className="w-24 h-8 bg-gray-200 rounded"></div>
                                            </div>
                                        ))}
                                    </div>
                                ) : sessions.length > 0 ? (
                                    <ul className="divide-y divide-gray-50">
                                        {sessions.slice(0, 5).map((session) => (
                                            <li key={session._id} className="p-5 hover:bg-gray-50 transition-colors flex items-center justify-between group">
                                                <div className="flex items-center space-x-4">
                                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${getDifficultyColor(session.difficulty).replace('text-', 'text-opacity-80 ').replace('bg-', 'bg-opacity-50 bg-')}`}>
                                                        <Mic className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <h4 className="text-sm font-semibold text-gray-900">{session.role || 'Technical Interview'}</h4>
                                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${getDifficultyColor(session.difficulty)}`}>
                                                                {session.difficulty || 'Medium'}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-gray-500 mt-1">{formatDate(session.date)}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <div className={`px-3 py-1 rounded-full text-xs font-bold border ${getScoreColor(session.score)}`}>
                                                        {session.score}%
                                                    </div>
                                                    <button
                                                        onClick={() => navigate(`/feedback/${session._id}`)}
                                                        className="text-gray-400 hover:text-[#0F6E56] transition-colors p-2"
                                                        title="View Report"
                                                    >
                                                        <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                                    </button>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <div className="p-10 flex flex-col items-center justify-center text-center">
                                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                                            <Mic className="w-8 h-8 text-gray-300" />
                                        </div>
                                        <p className="text-gray-900 font-medium mb-1">No interviews yet</p>
                                        <p className="text-gray-500 text-sm mb-4">Start your first practice session to get AI feedback.</p>
                                        <button
                                            onClick={() => navigate('/setup')}
                                            className="text-[#0F6E56] font-medium hover:underline text-sm"
                                        >
                                            Start Interview →
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* RIGHT COLUMN (40%) */}
                        <div className="lg:col-span-2 space-y-4 animate-in fade-in duration-500 delay-500">
                            <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>

                            <div className="space-y-3">
                                {/* Action 1 */}
                                <button
                                    onClick={() => navigate('/setup')}
                                    className="w-full bg-teal-50 hover:bg-teal-100 transition-colors rounded-xl p-4 flex items-center justify-between group border border-teal-100"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                                            <Play className="w-5 h-5 text-teal-600" />
                                        </div>
                                        <div className="text-left">
                                            <p className="font-semibold text-teal-900">Start Technical Interview</p>
                                            <p className="text-xs text-teal-700">Practice coding & system design</p>
                                        </div>
                                    </div>
                                    <ChevronRight className="w-5 h-5 text-teal-600 group-hover:translate-x-1 transition-transform" />
                                </button>

                                {/* Action 2 */}
                                <button onClick={() => navigate('/resume')} className="w-full bg-purple-50 hover:bg-purple-100 transition-colors rounded-xl p-4 flex items-center justify-between group border border-purple-100">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                                            <Upload className="w-5 h-5 text-purple-600" />
                                        </div>
                                        <div className="text-left">
                                            <p className="font-semibold text-purple-900">Upload Resume</p>
                                            <p className="text-xs text-purple-700">Tailor questions to your profile</p>
                                        </div>
                                    </div>
                                    <ChevronRight className="w-5 h-5 text-purple-600 group-hover:translate-x-1 transition-transform" />
                                </button>

                                {/* Action 3 */}
                                <button onClick={() => navigate('/analytics')} className="w-full bg-blue-50 hover:bg-blue-100 transition-colors rounded-xl p-4 flex items-center justify-between group border border-blue-100">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                                            <TrendingUp className="w-5 h-5 text-blue-600" />
                                        </div>
                                        <div className="text-left">
                                            <p className="font-semibold text-blue-900">View Analytics</p>
                                            <p className="text-xs text-blue-700">Track your progress over time</p>
                                        </div>
                                    </div>
                                    <ChevronRight className="w-5 h-5 text-blue-600 group-hover:translate-x-1 transition-transform" />
                                </button>
                            </div>

                        </div>

                    </div>
                </div>
            </main>

        </div>
    );
};

export default Dashboard;
